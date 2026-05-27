# -*- coding: utf-8 -*-
# ── PREMIOSRED — Modelo pr.commission (Comisiones de actores) ─────────────
# Registra comisiones pendientes de pago por cada venta confirmada.
# Flujo: pr.sale.action_confirm() → pr.commission → vendor bill → SEPA
from odoo import models, fields, api
from odoo.exceptions import UserError

COMMISSION_TYPE = [
    ('COL', '🏪 COL — Directa (45%)'),
    ('SUB', '📱 SUB — Asistida (20%)'),
    ('CCP', '🎯 CCP — Pasiva (3%)'),
    ('COM', '💼 COM — Pasiva (2%)'),
    ('ASE', '🤝 ASE — Pasiva (2%)'),
]

COMMISSION_STATUS = [
    ('pending',   '⏳ Pendiente'),
    ('approved',  '✅ Aprobada'),
    ('paid',      '💶 Pagada'),
    ('cancelled', '❌ Cancelada'),
]


class PrCommission(models.Model):
    _name        = 'pr.commission'
    _description = 'Comisión de actor PremiosRed'
    _order       = 'date desc, id desc'
    _rec_name    = 'display_name'

    # ── Vínculo con la venta ──────────────────────────────────────────────
    sale_id          = fields.Many2one('pr.sale', 'Venta origen',
                                       required=True, ondelete='cascade')
    date             = fields.Date('Fecha', related='sale_id.date', store=True)

    # ── Actor beneficiario ────────────────────────────────────────────────
    actor_id         = fields.Many2one('pr.actor', 'Actor', required=True)
    actor_type       = fields.Selection(related='actor_id.actor_type',
                                        string='Tipo actor', store=True)
    partner_id       = fields.Many2one(related='actor_id.partner_id',
                                       string='Contacto Odoo', store=True)

    # ── Comisión ──────────────────────────────────────────────────────────
    commission_type  = fields.Selection(COMMISSION_TYPE, 'Tipo comisión',
                                        required=True)
    amount           = fields.Float('Importe (€)', required=True, digits=(12, 2))
    status           = fields.Selection(COMMISSION_STATUS, 'Estado',
                                        default='pending', required=True, tracking=True)

    # ── Integración contable ──────────────────────────────────────────────
    bill_id          = fields.Many2one('account.move', 'Factura proveedor',
                                       readonly=True,
                                       domain=[('move_type', '=', 'in_invoice')],
                                       help='Vendor bill generada al pagar esta comisión')
    payment_date     = fields.Date('Fecha de pago', readonly=True)
    payment_ref      = fields.Char('Referencia SEPA', readonly=True)

    display_name     = fields.Char('Descripción', compute='_compute_display_name',
                                   store=True)

    @api.depends('actor_id', 'commission_type', 'amount', 'sale_id')
    def _compute_display_name(self):
        for r in self:
            actor  = r.actor_id.name or '?'
            tipo   = dict(COMMISSION_TYPE).get(r.commission_type, '')
            sale   = r.sale_id.name or ''
            importe = f"{r.amount:.2f}€"
            r.display_name = f"{actor} | {tipo} | {importe} | {sale}"

    # ── Getters para dashboard ────────────────────────────────────────────
    @api.model
    def get_commissions_summary(self):
        """KPIs de comisiones para el dashboard."""
        records = self.search([])
        pending = records.filtered(lambda c: c.status == 'pending')
        paid    = records.filtered(lambda c: c.status == 'paid')
        return {
            'total_pending':        len(pending),
            'amount_pending':       sum(pending.mapped('amount')),
            'total_paid':           len(paid),
            'amount_paid':          sum(paid.mapped('amount')),
            'actors_with_pending':  len(set(pending.mapped('actor_id').ids)),
        }

    # ── Generar vendor bill para un actor ────────────────────────────────
    def action_generate_bill(self):
        """Genera una vendor bill agrupando las comisiones seleccionadas."""
        pending = self.filtered(lambda c: c.status == 'pending')
        if not pending:
            raise UserError('No hay comisiones pendientes seleccionadas.')

        # Agrupar por actor
        actors = pending.mapped('actor_id')
        bills  = self.env['account.move']

        for actor in actors:
            actor_commissions = pending.filtered(lambda c: c.actor_id == actor)
            if not actor.partner_id:
                raise UserError(
                    f'El actor "{actor.name}" no tiene contacto Odoo vinculado. '
                    f'Ve a Configuración > Actores y usa "Crear contacto en Odoo".'
                )
            bill = self.env['account.move'].create({
                'move_type':    'in_invoice',
                'partner_id':   actor.partner_id.id,
                'invoice_date': fields.Date.today(),
                'ref':          f'Comisiones {actor.name} — {fields.Date.today().strftime("%Y-%m")}',
                'invoice_line_ids': [(0, 0, {
                    'name':      f'Comisión {dict(COMMISSION_TYPE).get(c.commission_type, "")} — {c.sale_id.name}',
                    'quantity':  1,
                    'price_unit': c.amount,
                }) for c in actor_commissions],
            })
            actor_commissions.write({
                'status':  'approved',
                'bill_id': bill.id,
            })
            bills |= bill

        return {
            'type':      'ir.actions.act_window',
            'name':      'Facturas de Comisiones Generadas',
            'res_model': 'account.move',
            'views':     [(False, 'list'), (False, 'form')],
            'domain':    [('id', 'in', bills.ids)],
            'target':    'current',
        }

    def action_mark_paid(self):
        """Marca comisiones como pagadas y registra fecha."""
        for r in self:
            if r.status not in ('pending', 'approved'):
                continue
            r.write({
                'status':       'paid',
                'payment_date': fields.Date.today(),
            })
