# -*- coding: utf-8 -*-
# ── PREMIOSRED — Modelo pr.sale (Registro de venta integrado con Odoo) ───────
# Puente entre la venta en el punto de venta COL y la contabilidad nativa Odoo
# Flujo: COL registra venta → sale.order + account.move → pr.commission
import logging
from odoo import models, fields, api
from odoo.exceptions import UserError, ValidationError

_logger = logging.getLogger('premiosred.sale')

SALE_STATUS = [
    ('draft',     'Borrador'),
    ('confirmed', 'Confirmado'),
    ('invoiced',  'Facturado'),
    ('paid',      'Cobrado'),
    ('cancelled', 'Cancelado'),
]

SALE_CHANNEL = [
    ('presencial', '🏪 Presencial (COL)'),
    ('asistida',   '📱 Asistida (SUB)'),
    ('online',     '🌐 Online'),
]


class PrSale(models.Model):
    _name        = 'pr.sale'
    _description = 'Venta de Pack PremiosRed'
    _order       = 'date desc, id desc'
    _rec_name    = 'name'

    # ── Identificación ───────────────────────────────────────────────────
    name         = fields.Char('Referencia', readonly=True, copy=False,
                               default='Nueva venta')
    date         = fields.Date('Fecha de venta', default=fields.Date.today,
                               required=True)
    status       = fields.Selection(SALE_STATUS, 'Estado', default='draft',
                                    required=True, tracking=True)
    channel      = fields.Selection(SALE_CHANNEL, 'Canal de venta',
                                    default='presencial', required=True)

    # ── Pack vendido ─────────────────────────────────────────────────────
    pack_id      = fields.Many2one('pr.pack', 'Pack', required=True,
                                   domain=[('pack_status', '=', 'active')])
    qty          = fields.Integer('Unidades', default=1, required=True)
    price_unit   = fields.Float('PVP/ud', related='pack_id.price',
                                readonly=True, digits=(10, 2), store=True)
    amount_total = fields.Float('Total venta (€)', compute='_compute_amounts',
                                store=True, digits=(12, 2))

    # ── Red de actores ───────────────────────────────────────────────────
    col_id       = fields.Many2one('pr.actor', 'COL (Punto de venta)',
                                   required=True,
                                   domain=[('actor_type', '=', 'COL'),
                                           ('status', '=', 'ACTIVO')])
    sub_id       = fields.Many2one('pr.actor', 'SUB (Asistente)',
                                   domain=[('actor_type', '=', 'SUB'),
                                           ('status', '=', 'ACTIVO')])
    ccp_id       = fields.Many2one('pr.actor', 'CCP/COM (Captador)',
                                   domain=[('actor_type', 'in',
                                            ['CCP', 'COM', 'ASE'])])

    # ── Cliente final ────────────────────────────────────────────────────
    customer_name  = fields.Char('Nombre cliente')
    customer_email = fields.Char('Email cliente')
    customer_phone = fields.Char('Teléfono cliente')
    customer_nif   = fields.Char('NIF/NIE cliente')
    partner_id     = fields.Many2one('res.partner', 'Contacto Odoo (cliente)',
                                     help='Partner de Odoo si el cliente está registrado')

    # ── Integración Odoo ─────────────────────────────────────────────────
    sale_order_id = fields.Many2one('sale.order', 'Pedido de venta',
                                    readonly=True, copy=False)
    invoice_id    = fields.Many2one('account.move', 'Factura emitida',
                                    readonly=True, copy=False,
                                    domain=[('move_type', '=', 'out_invoice')])
    invoice_state = fields.Selection(related='invoice_id.payment_state',
                                     string='Estado de pago',
                                     store=True, readonly=True)

    # ── Cupones generados ────────────────────────────────────────────────
    cupon_ids    = fields.One2many('pr.cupon', 'sale_id', 'Cupones generados')
    cupon_count  = fields.Integer('Cupones', compute='_compute_cupon_count')

    # ── Comisiones calculadas ────────────────────────────────────────────
    commission_ids    = fields.One2many('pr.commission', 'sale_id', 'Comisiones')
    commission_count  = fields.Integer('Comisiones', compute='_compute_commission_count')

    # ── Distribución económica ───────────────────────────────────────────
    commission_col    = fields.Float('Comisión COL (€)', compute='_compute_amounts',
                                     store=True, digits=(12, 2))
    commission_sub    = fields.Float('Comisión SUB (€)', compute='_compute_amounts',
                                     store=True, digits=(12, 2))
    commission_ccp    = fields.Float('Comisión CCP (€)', compute='_compute_amounts',
                                     store=True, digits=(12, 2))
    donation_amount   = fields.Float('Donación (€)', compute='_compute_amounts',
                                     store=True, digits=(12, 2))
    amount_redroyal   = fields.Float('PromocionesRed (€)', compute='_compute_amounts',
                                     store=True, digits=(12, 2))

    # ── Notas ────────────────────────────────────────────────────────────
    notes = fields.Text('Notas internas')

    # ─────────────────────────────────────────────────────────────────────
    # Computes
    # ─────────────────────────────────────────────────────────────────────
    @api.depends('qty', 'price_unit', 'pack_id', 'sub_id', 'ccp_id')
    def _compute_amounts(self):
        for r in self:
            total = (r.qty or 1) * (r.price_unit or 0)
            r.amount_total = total

            pack = r.pack_id
            don_pct = pack.donation_pct if pack else 2.0

            # Pool actores = 45% del total
            pool_actores = total * 0.45

            # Distribución dentro del pool
            if r.sub_id:
                # Venta asistida: COL 25% + SUB 20% (del total)
                r.commission_col = total * 0.25
                r.commission_sub = total * 0.20
            else:
                # Venta directa: COL 45%
                r.commission_col = total * 0.45
                r.commission_sub = 0.0

            # CCP/COM/ASE = 3% pasivo del total
            r.commission_ccp = total * 0.03 if r.ccp_id else 0.0

            # Donación = donation_pct del total
            r.donation_amount = total * (don_pct / 100.0)

            # Resto → PromocionesRed (REDROYAL SL)
            r.amount_redroyal = (total
                                 - r.commission_col
                                 - r.commission_sub
                                 - r.commission_ccp
                                 - r.donation_amount)

    @api.depends('cupon_ids')
    def _compute_cupon_count(self):
        for r in self:
            r.cupon_count = len(r.cupon_ids)

    @api.depends('commission_ids')
    def _compute_commission_count(self):
        for r in self:
            r.commission_count = len(r.commission_ids)

    # ─────────────────────────────────────────────────────────────────────
    # Validaciones
    # ─────────────────────────────────────────────────────────────────────
    @api.constrains('qty')
    def _check_qty(self):
        for r in self:
            if r.qty < 1:
                raise ValidationError('La cantidad debe ser al menos 1.')

    # ─────────────────────────────────────────────────────────────────────
    # Creación — genera referencia automática
    # ─────────────────────────────────────────────────────────────────────
    @api.model_create_multi
    def create(self, vals_list):
        for vals in vals_list:
            if vals.get('name', 'Nueva venta') == 'Nueva venta':
                today = fields.Date.today()
                count = self.search_count([('date', '=', today)]) + 1
                vals['name'] = f"VTA-{today.strftime('%Y%m%d')}-{count:04d}"
        return super().create(vals_list)

    # ─────────────────────────────────────────────────────────────────────
    # Acciones
    # ─────────────────────────────────────────────────────────────────────
    def action_confirm(self):
        """Confirma la venta y genera factura en Odoo."""
        for r in self:
            if r.status != 'draft':
                raise UserError(f'La venta {r.name} ya está confirmada.')
            if not r.pack_id.product_id:
                raise UserError(
                    f'El pack "{r.pack_id.name}" no tiene producto Odoo vinculado. '
                    f'Ve a Configuración > Packs y usa "Crear producto en Odoo".'
                )
            # Crear factura
            invoice = r._create_invoice()
            r.write({
                'status':     'invoiced',
                'invoice_id': invoice.id,
            })
            # Generar comisiones
            r._create_commissions()
        return True

    def action_confirm_and_invoice(self):
        """Confirma la venta Y valida la factura en un solo paso.
        Llamado desde el webhook de Supabase cuando el pago ya está en 'paid'.
        """
        self.action_confirm()
        for r in self:
            if r.invoice_id and r.invoice_id.state == 'draft':
                try:
                    r.invoice_id.action_post()
                    r.write({'status': 'invoiced'})
                except Exception as e:
                    _logger.warning('[Sale] No se pudo validar factura para %s: %s',
                                    r.name, e)
        return True

    def _create_invoice(self):
        """Crea account.move (out_invoice) en borrador."""
        self.ensure_one()
        # Partner: cliente si existe, sino COL como punto de venta
        partner = (self.partner_id
                   or (self.col_id.partner_id if self.col_id else False))

        if not partner:
            # Crear partner anónimo COL si no hay otro
            partner = self.col_id.partner_id or self._get_or_create_generic_partner()

        # IVA 21% — Servicio de entretenimiento (decisión negocio 2026-05)
        tax_21 = self.env['account.tax'].search([
            ('type_tax_use', '=', 'sale'),
            ('amount', '=', 21),
            ('company_id', '=', self.env.company.id),
        ], limit=1)
        tax_ids = [(6, 0, tax_21.ids)] if tax_21 else []

        # OPCION B: Facturar al COL (punto de venta) en nombre de REDROYAL
        # El COL agrega N ventas → 1 factura por COL al mes
        bill_partner = self.col_id.partner_id or self._get_or_create_generic_partner()

        move_vals = {
            'move_type':        'out_invoice',
            'partner_id':       bill_partner.id,
            'invoice_date':     self.date,
            'ref':              self.name,
            'narration':        f'Pack {self.pack_id.name} x{self.qty} — COL: {self.col_id.name}',
            'invoice_line_ids': [(0, 0, {
                'product_id':  self.pack_id.product_id.id if self.pack_id.product_id else False,
                'quantity':    self.qty,
                'price_unit':  self.price_unit,
                'name':        f'{self.pack_id.name} — COL {self.col_id.name}',
                'tax_ids':     tax_ids,
            })],
        }
        invoice = self.env['account.move'].create(move_vals)
        return invoice

    def _get_or_create_generic_partner(self):
        """Partner genérico para ventas sin cliente registrado."""
        partner = self.env['res.partner'].search([
            ('name', '=', 'Cliente PTK Anónimo')
        ], limit=1)
        if not partner:
            partner = self.env['res.partner'].create({
                'name': 'Cliente PTK Anónimo',
                'customer_rank': 1,
                'comment': 'Partner genérico para ventas PTK sin cliente registrado',
            })
        return partner

    def _create_commissions(self):
        """Genera registros pr.commission para cada actor implicado."""
        self.ensure_one()
        Commission = self.env['pr.commission']

        entries = []
        if self.col_id and self.commission_col > 0:
            entries.append({
                'sale_id':         self.id,
                'actor_id':        self.col_id.id,
                'commission_type': 'COL',
                'amount':          self.commission_col,
                'status':          'pending',
            })
        if self.sub_id and self.commission_sub > 0:
            entries.append({
                'sale_id':         self.id,
                'actor_id':        self.sub_id.id,
                'commission_type': 'SUB',
                'amount':          self.commission_sub,
                'status':          'pending',
            })
        if self.ccp_id and self.commission_ccp > 0:
            entries.append({
                'sale_id':         self.id,
                'actor_id':        self.ccp_id.id,
                'commission_type': 'CCP',
                'amount':          self.commission_ccp,
                'status':          'pending',
            })
        if entries:
            Commission.create(entries)

    def action_cancel(self):
        for r in self:
            if r.status == 'paid':
                raise UserError('No se puede cancelar una venta ya cobrada.')
            if r.invoice_id and r.invoice_id.state == 'posted':
                r.invoice_id.button_cancel()
            r.commission_ids.write({'status': 'cancelled'})
            r.status = 'cancelled'

    def action_view_invoice(self):
        self.ensure_one()
        return {
            'type':      'ir.actions.act_window',
            'name':      'Factura',
            'res_model': 'account.move',
            'res_id':    self.invoice_id.id,
            'views':     [(False, 'form')],
            'target':    'current',
        }

    def action_view_commissions(self):
        self.ensure_one()
        return {
            'type':      'ir.actions.act_window',
            'name':      'Comisiones de esta venta',
            'res_model': 'pr.commission',
            'views':     [(False, 'list'), (False, 'form')],
            'domain':    [('sale_id', '=', self.id)],
            'target':    'current',
        }

    # ── Métodos de dashboard ─────────────────────────────────────────────
    @api.model
    def get_sales_summary(self):
        """KPIs de ventas para el dashboard. Llamado desde JS."""
        sales = self.search([('status', '!=', 'cancelled')])
        return {
            'total_sales':    len(sales),
            'total_revenue':  sum(sales.mapped('amount_total')),
            'total_invoiced': len(sales.filtered(lambda s: s.invoice_id)),
            'total_paid':     len(sales.filtered(lambda s: s.status == 'paid')),
            'pending_amount': sum(
                s.amount_total for s in sales
                if s.status in ('confirmed', 'invoiced')
            ),
        }
