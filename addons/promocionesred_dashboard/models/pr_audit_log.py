# -*- coding: utf-8 -*-
# ── PREMIOSRED — Modelo pr.audit.log (Log de auditoría de cambios) ─────────
# Registra todas las operaciones CRUD críticas del sistema.
# Vault 80.00 TECH — RGPD Art. 30 (Registro de Actividades de Tratamiento)
from odoo import models, fields, api


AUDIT_ACTIONS = [
    ('create', '➕ Creación'),
    ('write',  '✏️ Modificación'),
    ('unlink', '🗑️ Eliminación'),
    ('login',  '🔐 Inicio de sesión'),
    ('logout', '🔓 Cierre de sesión'),
    ('export', '📤 Exportación de datos'),
    ('custom', '⚙️ Acción personalizada'),
]

AUDIT_MODELS = [
    ('pr.actor',   'Actor (COL/SUB/CCP/COM/ASE)'),
    ('pr.cupon',   'Cupón'),
    ('pr.pack',    'Pack'),
    ('pr.donacion', 'Donación'),
    ('pr.lead',    'Lead'),
    ('res.users',  'Usuario'),
]


class PrAuditLog(models.Model):
    _name = 'pr.audit.log'
    _description = 'Log de Auditoría PremiosRed (RGPD Art. 30)'
    _order = 'date desc'
    _rec_name = 'description'

    # Cuándo
    date = fields.Datetime(
        'Fecha y Hora',
        required=True,
        default=fields.Datetime.now,
        readonly=True,
    )

    # Quién
    user_id = fields.Many2one(
        'res.users',
        'Usuario',
        required=True,
        default=lambda self: self.env.user,
        readonly=True,
    )
    user_name = fields.Char(
        'Nombre Usuario',
        compute='_compute_user_name',
        store=True,
        readonly=True,
    )

    # Qué acción
    action = fields.Selection(
        AUDIT_ACTIONS,
        'Acción',
        required=True,
        readonly=True,
    )

    # En qué modelo/registro
    model_name = fields.Selection(
        AUDIT_MODELS,
        'Modelo',
        readonly=True,
    )
    model_name_raw = fields.Char(
        'Modelo (técnico)',
        readonly=True,
        help='Nombre técnico del modelo Odoo'
    )
    record_id = fields.Integer(
        'ID del Registro',
        readonly=True,
    )
    record_name = fields.Char(
        'Nombre del Registro',
        readonly=True,
    )

    # Descripción legible
    description = fields.Char(
        'Descripción',
        required=True,
        readonly=True,
    )

    # Cambios anteriores y nuevos (JSON)
    old_values = fields.Text(
        'Valores Anteriores (JSON)',
        readonly=True,
        help='Estado del registro ANTES del cambio'
    )
    new_values = fields.Text(
        'Valores Nuevos (JSON)',
        readonly=True,
        help='Estado del registro DESPUÉS del cambio'
    )

    # Trazabilidad técnica
    ip_address = fields.Char('IP del cliente', readonly=True)
    session_id = fields.Char('ID de sesión', readonly=True)

    @api.depends('user_id')
    def _compute_user_name(self):
        for r in self:
            r.user_name = r.user_id.name if r.user_id else 'Sistema'

    # ── API para crear logs ────────────────────────────────────────────────
    @api.model
    def log(self, action, model, record_id=None, record_name=None,
            description=None, old_values=None, new_values=None):
        """
        Registra una entrada de auditoría.
        Llamar desde hooks de CRUD en modelos críticos.

        Ejemplo:
            self.env['pr.audit.log'].log(
                action='write',
                model='pr.actor',
                record_id=actor.id,
                record_name=actor.name,
                description=f"Modificación de actor {actor.name}",
                old_values={'status': 'PENDIENTE'},
                new_values={'status': 'ACTIVO'},
            )
        """
        import json
        try:
            self.create({
                'action':        action,
                'model_name':    model if model in [m[0] for m in AUDIT_MODELS] else False,
                'model_name_raw': model,
                'record_id':     record_id or 0,
                'record_name':   record_name or '',
                'description':   description or f"{action} en {model}#{record_id}",
                'old_values':    json.dumps(old_values, default=str) if old_values else False,
                'new_values':    json.dumps(new_values, default=str) if new_values else False,
            })
        except Exception:
            pass  # El log nunca debe romper la operación principal

    # ── Datos para el frontend JS ─────────────────────────────────────────
    @api.model
    def get_audit_data(self, limit=100, model_filter=None):
        """Devuelve los últimos N logs para AuditView.js — llamado desde JS."""
        domain = []
        if model_filter:
            domain.append(('model_name_raw', '=', model_filter))

        logs = self.search(domain, limit=limit)
        return [{
            'id':          r.id,
            'date':        r.date.isoformat() if r.date else '',
            'user_name':   r.user_name or '',
            'action':      r.action or '',
            'model':       r.model_name_raw or '',
            'record_id':   r.record_id,
            'record_name': r.record_name or '',
            'description': r.description or '',
            'has_changes': bool(r.old_values or r.new_values),
        } for r in logs]

    @api.model
    def get_audit_stats(self):
        """KPIs de auditoría para el dashboard."""
        all_logs = self.search([])
        return {
            'total':       len(all_logs),
            'hoy':         len(all_logs.filtered(
                lambda r: r.date and r.date.date() == fields.Date.today()
            )),
            'por_accion': {
                action: len(all_logs.filtered(lambda r: r.action == action))
                for action, _ in AUDIT_ACTIONS
            },
        }
