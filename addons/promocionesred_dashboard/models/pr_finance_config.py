# -*- coding: utf-8 -*-
# ── PREMIOSRED — Modelo pr.finance.config (Costes fijos editables en BD) ──
# Reemplaza las constantes hardcodeadas en FinanceView.js
# Vault 60.01 ESTRUCTURA-COSTES
from odoo import models, fields, api


CATEGORIA_CHOICES = [
    ('infraestructura', '🖥️ Infraestructura'),
    ('personal',        '👥 Personal'),
    ('operativo',       '📦 Operativo'),
    ('licencias',       '📜 Licencias'),
    ('pagos',           '💳 Pagos / Comisiones Plataforma'),
    ('legal',           '⚖️ Legal / Notarial'),
    ('marketing',       '📢 Marketing'),
]

ESTADO_CHOICES = [
    ('activo',      '✅ Activo'),
    ('pendiente',   '⏳ Pendiente'),
    ('planificado', '📅 Planificado'),
    ('variable',    '📊 Variable'),
    ('cancelado',   '❌ Cancelado'),
]


class PrFinanceConfig(models.Model):
    _name = 'pr.finance.config'
    _description = 'Configuración de Costes Fijos PremiosRed'
    _order = 'categoria, concepto'
    _rec_name = 'concepto'

    concepto   = fields.Char('Concepto', required=True)
    categoria  = fields.Selection(CATEGORIA_CHOICES, 'Categoría', required=True)
    estado     = fields.Selection(ESTADO_CHOICES, 'Estado', default='planificado', required=True)

    coste_mes     = fields.Float('Coste mensual (€)', digits=(10, 2), default=0.0)
    coste_anual   = fields.Float(
        'Coste anual (€)',
        compute='_compute_anual',
        store=True,
        digits=(10, 2)
    )

    # Para costes variables (ej: Stripe — depende de ventas)
    es_variable       = fields.Boolean('Es coste variable', default=False)
    base_calculo      = fields.Char(
        'Base de cálculo',
        help='Ej: "1.4% + 0.25€ por transacción Stripe"'
    )
    unidades_referencia = fields.Integer(
        'Unidades de referencia',
        help='Unidades sobre las que se calcula (ej: 1000 ventas)'
    )

    notas = fields.Text('Notas')
    activo = fields.Boolean('Activo', default=True)

    @api.depends('coste_mes')
    def _compute_anual(self):
        for r in self:
            r.coste_anual = r.coste_mes * 12

    # ── KPIs para FinanceView.js ─────────────────────────────────────────
    @api.model
    def get_costes_data(self):
        """Devuelve todos los costes para FinanceView. Llamado desde JS."""
        costes = self.search([('activo', '=', True)])
        return [{
            'id':                   c.id,
            'concepto':             c.concepto,
            'categoria':            c.categoria,
            'estado':               c.estado,
            'mes':                  c.coste_mes,
            'anual':                c.coste_anual,
            'es_variable':          c.es_variable,
            'base_calculo':         c.base_calculo or '',
            'unidades_referencia':  c.unidades_referencia,
            'notas':                c.notas or '',
        } for c in costes]

    @api.model
    def get_costes_resumen(self):
        """Totales por categoría para KPIs cabecera."""
        costes = self.search([('activo', '=', True)])
        result = {}
        for c in costes:
            cat = c.categoria
            if cat not in result:
                result[cat] = {'mes': 0.0, 'anual': 0.0, 'items': 0}
            result[cat]['mes']   += c.coste_mes
            result[cat]['anual'] += c.coste_anual
            result[cat]['items'] += 1
        return {
            'por_categoria': result,
            'total_fijo_mes':   sum(
                c.coste_mes for c in costes if c.categoria != 'pagos'
            ),
            'total_variable_mes': sum(
                c.coste_mes for c in costes if c.categoria == 'pagos'
            ),
            'total_mes': sum(c.coste_mes for c in costes),
            'total_anual': sum(c.coste_anual for c in costes),
        }
