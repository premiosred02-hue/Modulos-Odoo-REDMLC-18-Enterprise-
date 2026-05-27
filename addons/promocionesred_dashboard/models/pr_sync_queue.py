# -*- coding: utf-8 -*-
# ══════════════════════════════════════════════════════════════════════════════
# PREMIOSRED — Cola de Sincronización (Resiliencia)
# pr.sync.queue: almacena eventos de Supabase que no pudieron procesarse
# cuando Odoo estaba caído o con error. Un cron los reintenta cada 10 min.
#
# Flujo blindado:
#   1. Supabase Webhook → Odoo → OK → registra en pr.lead/pr.sale
#   2. Si Odoo falla → datos YA están en Supabase (backup cloud)
#   3. Al reiniciarse → cron lee la cola → reintenta procesamiento
# ══════════════════════════════════════════════════════════════════════════════

import json
import logging
from datetime import datetime, timedelta
from odoo import models, fields, api
from odoo.exceptions import UserError

_logger = logging.getLogger('premiosred.queue')

STATUS_QUEUE = [
    ('pending',   '⏳ Pendiente'),
    ('processing','🔄 Procesando'),
    ('done',      '✅ Procesado'),
    ('failed',    '❌ Fallido'),
    ('skipped',   '⏭️ Ignorado'),
]

TABLE_TYPES = [
    ('payments',  '💳 Pago (payment)'),
    ('profiles',  '👤 Perfil (usuario)'),
    ('coupons',   '🎟️ Cupón'),
    ('other',     '📦 Otro'),
]


class PrSyncQueue(models.Model):
    _name = 'pr.sync.queue'
    _description = 'Cola de Sincronización Supabase → Odoo'
    _order = 'create_date desc'
    _rec_name = 'supa_id'

    # ── Identificación ─────────────────────────────────────────────────────
    supa_id     = fields.Char('ID Supabase', required=True, index=True)
    table_name  = fields.Selection(TABLE_TYPES, 'Tabla Supabase', required=True)
    event_type  = fields.Char('Tipo evento', default='INSERT')
    status      = fields.Selection(STATUS_QUEUE, 'Estado', default='pending',
                                   required=True, index=True)

    # ── Payload ───────────────────────────────────────────────────────────
    payload_raw = fields.Text('Payload JSON (record)', required=True,
                               help='JSON del campo "record" del webhook de Supabase')

    # ── Resultado ─────────────────────────────────────────────────────────
    result_json = fields.Text('Resultado', readonly=True)
    error_msg   = fields.Text('Error', readonly=True)
    attempts    = fields.Integer('Intentos', default=0)
    last_attempt= fields.Datetime('Último intento', readonly=True)
    processed_at= fields.Datetime('Procesado el', readonly=True)

    # ── Relaciones creadas ────────────────────────────────────────────────
    lead_id     = fields.Many2one('pr.lead',   'Lead creado', readonly=True)
    sale_id     = fields.Many2one('pr.sale',   'Venta creada', readonly=True)
    partner_id  = fields.Many2one('res.partner','Contacto creado', readonly=True)

    # ── Meta ──────────────────────────────────────────────────────────────
    source_ip   = fields.Char('IP Origen', readonly=True)
    notes       = fields.Text('Notas')

    @api.model
    def enqueue(self, table, event_type, record, source_ip=''):
        """
        Encola un evento de Supabase para reintento posterior.
        Llamar cuando el procesamiento principal falla.
        """
        supa_id = record.get('id', '') or str(datetime.utcnow().timestamp())
        # Evitar duplicados
        existing = self.search([
            ('supa_id', '=', supa_id),
            ('table_name', '=', table),
            ('status', 'in', ['pending', 'processing'])
        ], limit=1)
        if existing:
            return existing

        queue_item = self.create({
            'supa_id':      supa_id,
            'table_name':   table if table in dict(TABLE_TYPES) else 'other',
            'event_type':   event_type,
            'payload_raw':  json.dumps(record, ensure_ascii=False, default=str),
            'status':       'pending',
            'source_ip':    source_ip or '',
        })
        _logger.info('[Queue] Encolado: %s/%s id=%s (queue_id=%s)',
                     table, event_type, supa_id, queue_item.id)
        return queue_item

    @api.model
    def process_pending(self):
        """
        Cron: procesa eventos pendientes en la cola.
        Se ejecuta cada 10 minutos.
        Máximo 3 intentos por evento. Tras 3 fallos → estado 'failed'.
        """
        from odoo.addons.promocionesred_dashboard.controllers.supabase_sync import (
            SupabaseSyncController
        )
        ctrl = SupabaseSyncController()

        pending = self.search([
            ('status', '=', 'pending'),
            ('attempts', '<', 3),
        ], order='create_date asc', limit=50)

        _logger.info('[Queue Cron] Procesando %d eventos pendientes...', len(pending))

        for item in pending:
            item.write({'status': 'processing', 'attempts': item.attempts + 1,
                        'last_attempt': datetime.utcnow()})
            try:
                record = json.loads(item.payload_raw)
                env = self.env

                if item.table_name == 'payments':
                    result = ctrl._handle_payment(env, record)
                elif item.table_name == 'profiles':
                    result = ctrl._handle_profile(env, record)
                elif item.table_name == 'coupons':
                    result = ctrl._handle_coupon(env, record)
                else:
                    result = {'skipped': True, 'reason': 'Unknown table'}

                # Actualizar con el resultado
                update_vals = {
                    'status': 'done',
                    'result_json': json.dumps(result, default=str),
                    'processed_at': datetime.utcnow(),
                    'error_msg': False,
                }
                if result.get('lead_id'):
                    update_vals['lead_id'] = result['lead_id']
                if result.get('sale_id'):
                    update_vals['sale_id'] = result['sale_id']
                if result.get('partner_id'):
                    update_vals['partner_id'] = result['partner_id']

                item.write(update_vals)
                _logger.info('[Queue Cron] ✅ Procesado: %s/%s (queue_id=%s)',
                             item.table_name, item.supa_id, item.id)

            except Exception as e:
                error_str = str(e)
                _logger.warning('[Queue Cron] ❌ Error en queue_id=%s: %s', item.id, error_str)
                new_status = 'failed' if item.attempts >= 3 else 'pending'
                item.write({
                    'status': new_status,
                    'error_msg': error_str,
                })

        failed = self.search([('status', '=', 'failed')])
        if failed:
            _logger.warning('[Queue Cron] %d eventos en estado fallido.', len(failed))

        return True

    def action_retry(self):
        """Acción manual: reintentar eventos fallidos desde la UI."""
        for item in self:
            if item.status in ('failed', 'skipped'):
                item.write({'status': 'pending', 'attempts': 0, 'error_msg': False})
        return self.process_pending()

    def action_mark_done(self):
        """Marcar manualmente como procesado."""
        self.write({'status': 'done', 'processed_at': datetime.utcnow()})

    @api.model
    def get_queue_stats(self):
        """KPIs de la cola para el dashboard."""
        return {
            'pending': self.search_count([('status', '=', 'pending')]),
            'done':    self.search_count([('status', '=', 'done')]),
            'failed':  self.search_count([('status', '=', 'failed')]),
            'total':   self.search_count([]),
        }
