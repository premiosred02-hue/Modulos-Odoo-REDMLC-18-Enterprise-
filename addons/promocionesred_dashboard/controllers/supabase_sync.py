# -*- coding: utf-8 -*-
# ══════════════════════════════════════════════════════════════════════════════
# PREMIOSRED — Puente Supabase → Odoo (v4.2)
# Endpoint:  POST /api/premiosred/sync
# Tunnel URL: https://304q6hzg-8002.use2.devtunnels.ms/api/premiosred/sync
# Fuente:    Supabase Database Webhooks (pg_net extension)
# Autores:   PromocionesRed.com / Arqvi Dev
#
# RESILIENCIA:
#   Si Odoo procesa OK → pr.lead + pr.sale en Odoo
#   Si Odoo falla → datos YA están en Supabase (backup cloud)
#                → evento encolado en pr.sync.queue (retry cron 10min)
#
# Flujo blindado:
#   Supabase INSERT payments → Webhook POST → Odoo
#       → res.partner + pr.lead + pr.sale → account.move
#       → si falla: pr.sync.queue → cron reintenta → mismo resultado
# ══════════════════════════════════════════════════════════════════════════════

import json
import logging
from datetime import datetime

from odoo import http
from odoo.http import request, Response

_logger = logging.getLogger('premiosred.sync')

CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Webhook-Secret',
    'Content-Type': 'application/json; charset=utf-8',
}

# ── Token de seguridad compartido con Supabase Webhook ───────────────────────
# Cambiar este valor y replicarlo en Supabase → Database → Webhooks → Headers
WEBHOOK_SECRET = 'premiosred_supabase_sync_2026_secret'

# ── Nombre del COL por defecto para ventas online ────────────────────────────
DEFAULT_COL_NAME = 'Portal Online PremiosRed'

# ── Pack por defecto cuando Supabase no puede resolverlo ─────────────────────
DEFAULT_PACK_CODE = 'PTK'

# ── Canal para ventas que vienen del portal ───────────────────────────────────
ONLINE_CHANNEL = 'online'


def _verify_token(req):
    """Valida el token Bearer enviado por Supabase en la cabecera."""
    auth = req.httprequest.headers.get('X-Webhook-Secret', '')
    if auth != WEBHOOK_SECRET:
        _logger.warning('[Supabase Sync] Token inválido: %s', auth[:20])
        return False
    return True


def _json_resp(data, status=200):
    return Response(
        json.dumps(data, ensure_ascii=False, default=str),
        status=status,
        headers=CORS_HEADERS,
    )


class SupabaseSyncController(http.Controller):
    """
    Controlador que recibe webhooks de Supabase y los convierte en registros
    nativos de Odoo: pr.lead, pr.sale, res.partner, pr.commission.
    """

    # ── Preflight CORS ─────────────────────────────────────────────────────
    @http.route(['/api/premiosred/sync', '/api/premiosred/health'],
                type='http', auth='public', methods=['OPTIONS'], csrf=False)
    def sync_options(self, **kwargs):
        return Response('', status=204, headers=CORS_HEADERS)

    # ── Endpoint principal ─────────────────────────────────────────────────
    @http.route('/api/premiosred/sync', type='http', auth='public',
                methods=['POST'], csrf=False, website=True, save_session=False)
    def sync_from_supabase(self, **kwargs):
        """
        Recibe el payload del webhook de Supabase.
        El payload tiene la estructura estándar de Supabase Webhooks:
        {
            "type": "INSERT",
            "table": "payments" | "profiles" | "coupons",
            "record": { ... campos de la fila nueva ... },
            "schema": "public",
            "old_record": null
        }
        """
        # 1. Verificar token de seguridad
        if not _verify_token(request):
            return _json_resp({'error': 'Unauthorized'}, status=401)

        # 2. Parsear body JSON
        try:
            raw = request.httprequest.data
            payload = json.loads(raw)
        except Exception as e:
            _logger.error('[Supabase Sync] JSON inválido: %s', e)
            return _json_resp({'error': 'Invalid JSON'}, status=400)

        event_type = payload.get('type', '')    # INSERT | UPDATE | DELETE
        table      = payload.get('table', '')   # payments | profiles | coupons
        record     = payload.get('record', {})  # Fila nueva

        _logger.info('[Supabase Sync] Evento: %s en tabla: %s | ID: %s',
                     event_type, table, record.get('id', '?'))

        # 3. Despachar según tabla
        try:
            env = request.env(user=1)  # Usar superusuario para crear registros

            if table == 'payments' and event_type == 'INSERT':
                result = self._handle_payment(env, record)
            elif table == 'profiles' and event_type == 'INSERT':
                result = self._handle_profile(env, record)
            elif table == 'coupons' and event_type == 'INSERT':
                result = self._handle_coupon(env, record)
            else:
                result = {'skipped': True, 'reason': f'No handler for {event_type}/{table}'}
                _logger.info('[Supabase Sync] Sin handler: %s/%s', event_type, table)

            return _json_resp({'success': True, 'result': result})

        except Exception as e:
            _logger.exception('[Supabase Sync] Error procesando evento %s/%s: %s',
                              event_type, table, e)
            # ── RESILIENCIA: Encolar para reintento ──────────────────────
            try:
                source_ip = request.httprequest.remote_addr or ''
                env_su = request.env(user=1)
                env_su['pr.sync.queue'].enqueue(table, event_type, record, source_ip)
                _logger.info('[Supabase Sync] Evento encolado para reintento: %s/%s',
                             event_type, table)
                # Devolver 200 a Supabase para que NO reintente (ya lo manejamos)
                return _json_resp({
                    'success': False,
                    'queued': True,
                    'error': str(e),
                    'message': 'Evento encolado. El cron reintentará en 10 minutos.'
                })
            except Exception as queue_err:
                _logger.error('[Supabase Sync] No se pudo encolar: %s', queue_err)
                # Devolver 500 para que Supabase reintente el webhook
                return _json_resp({'error': str(e), 'table': table}, status=500)

    # ── Health check ────────────────────────────────────────────────────────
    @http.route('/api/premiosred/health', type='http', auth='public',
                methods=['GET'], csrf=False, website=True)
    def health_check(self, **kwargs):
        # Cuenta registros para confirmar conexión con DB
        try:
            leads_count = request.env['pr.lead'].sudo().search_count([])
            sales_count = request.env['pr.sale'].sudo().search_count([])
            db_ok = True
        except Exception:
            leads_count = sales_count = -1
            db_ok = False
        return _json_resp({
            'status': 'ok',
            'service': 'PremiosRed Supabase Sync v4.2',
            'odoo_version': '18.0',
            'db_connected': db_ok,
            'pr_leads': leads_count,
            'pr_sales': sales_count,
            'timestamp': datetime.utcnow().isoformat()
        })

    # ══════════════════════════════════════════════════════════════════════
    # HANDLERS
    # ══════════════════════════════════════════════════════════════════════

    def _handle_payment(self, env, record):
        """
        Procesa un pago confirmado desde Supabase.
        Crea: res.partner (cliente) + pr.sale (venta) + pr.lead (prospecto)
        El pr.sale se confirmará si el pago está en estado 'paid'.

        Estructura esperada del record (tabla 'payments'):
            id, user_id, pack_id, amount, status, provider,
            created_at, pack_name, user_email, user_phone
        """
        supa_payment_id = record.get('id', '')
        user_email      = record.get('user_email') or record.get('email', '')
        user_phone      = record.get('user_phone') or record.get('phone', '')
        pack_id_supa    = record.get('pack_id', '')
        pack_name       = record.get('pack_name', '')      # nombre del pack
        amount          = record.get('amount', 0.0)
        pay_status      = record.get('status', 'pending')  # paid | pending | failed
        created_at      = record.get('created_at', '')

        _logger.info('[Payment] Email: %s | Pack: %s | Status: %s | Amount: %s€',
                     user_email, pack_name, pay_status, amount)

        # ── 1. Buscar o crear res.partner ─────────────────────────────────
        partner = self._get_or_create_partner(env, user_email, user_phone, record)

        # ── 2. Crear pr.lead (siempre, como prospecto CLI) ────────────────
        lead = self._create_lead_from_payment(env, record, partner)

        # ── 3. Buscar el pack en Odoo ─────────────────────────────────────
        pack = self._resolve_pack(env, pack_name, pack_id_supa)

        # ── 4. Buscar el COL por defecto "Portal Online" ──────────────────
        col = self._get_default_col(env)

        # ── 5. Crear pr.sale ──────────────────────────────────────────────
        sale = None
        if pack and col:
            sale = self._create_sale(env, partner, pack, col, record)
        else:
            _logger.warning('[Payment] No se pudo crear pr.sale: pack=%s col=%s',
                            pack, col)

        return {
            'partner_id': partner.id if partner else None,
            'partner_name': partner.name if partner else None,
            'lead_id': lead.id if lead else None,
            'sale_id': sale.id if sale else None,
            'sale_name': sale.name if sale else None,
            'pack_found': bool(pack),
            'col_found': bool(col),
            'payment_supa_id': supa_payment_id,
        }

    def _handle_profile(self, env, record):
        """
        Procesa un registro de nuevo usuario desde Supabase (tabla 'profiles').
        Crea un pr.lead como prospecto CLI para capturar el contacto.

        Estructura esperada:
            id, email, name, phone, city, role, status, created_at
        """
        email  = record.get('email', '')
        name   = record.get('name', '') or email.split('@')[0]
        phone  = record.get('phone', '')
        city   = record.get('city', '')
        role   = record.get('role', 'client')

        if not email:
            return {'skipped': True, 'reason': 'No email in profile'}

        # Verificar si ya existe un lead con este email
        existing = env['pr.lead'].search([('email', '=', email)], limit=1)
        if existing:
            _logger.info('[Profile] Lead ya existe: %s (id=%s)', email, existing.id)
            return {'skipped': True, 'lead_id': existing.id, 'reason': 'Already exists'}

        # Determinar tipo de lead según rol
        lead_type = 'CLI'
        if role in ('col', 'collaborator'):
            lead_type = 'COL'
        elif role in ('admin', 'super-admin'):
            return {'skipped': True, 'reason': 'Admin user, not a lead'}

        lead = env['pr.lead'].create({
            'name': name or email,
            'lead_type': lead_type,
            'email': email,
            'phone': phone,
            'city': city,
            'status': 'Enviado',
            'observation': f'Auto-creado desde registro portal Supabase. Supabase ID: {record.get("id", "")}',
        })

        # Crear también res.partner para tener el contacto en Odoo
        partner = self._get_or_create_partner(env, email, phone, record)

        _logger.info('[Profile] Lead creado: %s (id=%s)', email, lead.id)
        return {
            'lead_id': lead.id,
            'lead_name': lead.name,
            'lead_type': lead_type,
            'partner_id': partner.id if partner else None,
        }

    def _handle_coupon(self, env, record):
        """
        Procesa la inserción de un cupón en Supabase.
        Sincroniza con pr.cupon de Odoo.
        """
        coupon_code = record.get('code', '') or record.get('id', '')[:8].upper()
        user_email  = record.get('user_email', '')
        pack_name   = record.get('pack_name', '')
        status_supa = record.get('status', 'active')

        # Buscar la venta relacionada en Odoo por email del cliente
        sale = None
        if user_email:
            sale = env['pr.sale'].search(
                [('customer_email', '=', user_email)],
                order='id desc', limit=1
            )

        # Mapear status de Supabase → Odoo (CUPON_STATUS: available/used/expired)
        status_map = {
            'active':   'available',
            'used':     'used',
            'expired':  'expired',
        }

        # Crear pr.cupon si no existe
        existing_cupon = env['pr.cupon'].search([('code', '=', coupon_code)], limit=1)
        if existing_cupon:
            return {'skipped': True, 'cupon_id': existing_cupon.id, 'reason': 'Already exists'}

        # pr.cupon requiere pack_id — resolver pack
        pack = self._resolve_pack(env, pack_name)
        if not pack:
            _logger.warning('[Coupon] No hay pack disponible para cupon %s, ignorado.', coupon_code)
            return {'skipped': True, 'reason': 'No active pack found'}

        # Obtener email de usuario para campo required user_email
        effective_email = user_email or 'portal@premiosred.com'

        cupon_vals = {
            'code':       coupon_code,
            'status':     status_map.get(status_supa, 'available'),
            'pack_id':    pack.id,
            'user_email': effective_email,
        }
        if sale:
            cupon_vals['sale_id'] = sale.id

        cupon = env['pr.cupon'].create(cupon_vals)
        _logger.info('[Coupon] Cupón creado: %s (id=%s)', coupon_code, cupon.id)
        return {'cupon_id': cupon.id, 'code': coupon_code}

    # ══════════════════════════════════════════════════════════════════════
    # HELPERS
    # ══════════════════════════════════════════════════════════════════════

    def _get_or_create_partner(self, env, email, phone, record):
        """Busca un res.partner por email, o lo crea si no existe."""
        if not email:
            return None

        partner = env['res.partner'].search([('email', '=', email)], limit=1)
        if partner:
            return partner

        name = (record.get('name') or record.get('user_name') or
                email.split('@')[0]).title()
        city = record.get('city', '')

        vals = {
            'name': name,
            'email': email,
            'phone': phone or '',
            'city': city or '',
            'customer_rank': 1,
            'comment': f'Auto-creado desde portal PremiosRed (Supabase). Supa ID: {record.get("id", "")[:12]}',
        }
        partner = env['res.partner'].create(vals)
        _logger.info('[Partner] Creado: %s <%s> (id=%s)', name, email, partner.id)
        return partner

    def _create_lead_from_payment(self, env, record, partner):
        """Crea un pr.lead de tipo CLI a partir de un pago."""
        email    = record.get('user_email') or record.get('email', '')
        phone    = record.get('user_phone') or record.get('phone', '')
        pack_nm  = record.get('pack_name', 'Pack Portal')
        amount   = record.get('amount', 0.0)

        if not email:
            return None

        # No crear duplicado
        existing = env['pr.lead'].search([('email', '=', email)], limit=1)
        if existing:
            _logger.info('[Lead] Ya existe: %s', email)
            return existing

        name = (record.get('name') or record.get('user_name') or
                email.split('@')[0]).title()

        lead = env['pr.lead'].create({
            'name': name or email,
            'lead_type': 'CLI',
            'email': email,
            'phone': phone,
            'status': 'Enviado',
            'pack_price': float(amount) if amount else 0.0,
            'observation': (
                f'Auto-creado desde pago portal PremiosRed.\n'
                f'Pack: {pack_nm} | Importe: {amount}€\n'
                f'Supabase Payment ID: {record.get("id", "")}'
            ),
        })
        _logger.info('[Lead] Creado desde pago: %s (id=%s)', email, lead.id)
        return lead

    def _resolve_pack(self, env, pack_name, pack_id_supa=''):
        """Busca el pr.pack en Odoo por nombre o código."""
        if not pack_name:
            # Buscar pack por defecto
            pack = env['pr.pack'].search(
                [('pack_status', '=', 'active')],
                order='id asc', limit=1
            )
            if pack:
                _logger.info('[Pack] Usando pack por defecto: %s', pack.name)
            return pack

        # Buscar por nombre exacto o aproximado
        pack = env['pr.pack'].search(
            [('name', 'ilike', pack_name), ('pack_status', '=', 'active')],
            limit=1
        )
        if pack:
            return pack

        # Buscar por código
        pack = env['pr.pack'].search(
            [('code', 'ilike', pack_name[:6])],
            limit=1
        )
        if pack:
            return pack

        # Fallback: cualquier pack activo
        pack = env['pr.pack'].search(
            [('pack_status', '=', 'active')],
            order='id asc', limit=1
        )
        if pack:
            _logger.warning('[Pack] Pack "%s" no encontrado. Usando fallback: %s',
                            pack_name, pack.name)
        return pack

    def _get_default_col(self, env):
        """
        Busca el COL 'Portal Online PremiosRed' o lo crea automáticamente.
        Este COL es el titular de todas las ventas digitales del portal.
        """
        col = env['pr.actor'].search(
            [('actor_type', '=', 'COL'),
             ('name', 'ilike', 'Portal Online')],
            limit=1
        )
        if col:
            return col

        # Existe algún COL activo?
        col = env['pr.actor'].search(
            [('actor_type', '=', 'COL'), ('status', '=', 'ACTIVO')],
            limit=1
        )
        if col:
            _logger.info('[COL] Usando COL existente: %s', col.name)
            return col

        # Crear el COL "Portal Online" automáticamente
        _logger.info('[COL] Creando COL "Portal Online PremiosRed"...')
        # Buscar o crear partner para el COL
        partner = env['res.partner'].search(
            [('name', 'ilike', 'Portal Online PremiosRed')], limit=1
        )
        if not partner:
            partner = env['res.partner'].create({
                'name': 'Portal Online PremiosRed',
                'email': 'portal@premiosred.com',
                'customer_rank': 0,
                'supplier_rank': 1,
                'company_type': 'company',
            })

        col = env['pr.actor'].create({
            'name': 'Portal Online PremiosRed',
            'actor_type': 'COL',
            'status': 'ACTIVO',
            'email': 'portal@premiosred.com',
            'partner_id': partner.id,
            'commission_pct': 0.0,  # El portal no cobra comisión física
        })
        _logger.info('[COL] Portal Online creado: id=%s', col.id)
        return col

    def _create_sale(self, env, partner, pack, col, record):
        """
        Crea pr.sale desde datos de Supabase.
        Si el pago está en 'paid', confirma y genera factura automáticamente.
        """
        email     = record.get('user_email') or record.get('email', '')
        phone     = record.get('user_phone') or record.get('phone', '')
        amount    = float(record.get('amount', 0.0))
        pay_status = record.get('status', 'pending')
        supa_id   = record.get('id', '')[:20]

        # Evitar duplicados por Supabase payment ID
        existing = env['pr.sale'].search(
            [('notes', 'ilike', supa_id)],
            limit=1
        )
        if existing:
            _logger.info('[Sale] Ya existe venta para payment %s: %s',
                         supa_id, existing.name)
            return existing

        sale_vals = {
            'pack_id': pack.id,
            'qty': 1,
            'col_id': col.id,
            'channel': ONLINE_CHANNEL,
            'customer_email': email,
            'customer_phone': phone,
            'partner_id': partner.id if partner else False,
            'status': 'draft',
            'notes': (
                f'Venta automática desde portal PremiosRed.\n'
                f'Supabase Payment ID: {supa_id}\n'
                f'Amount Supabase: {amount}€ | Status: {pay_status}'
            ),
        }

        sale = env['pr.sale'].create(sale_vals)
        _logger.info('[Sale] Creada: %s (id=%s)', sale.name, sale.id)

        # Si el pago ya está confirmado → confirmar y facturar
        if pay_status == 'paid':
            try:
                sale.action_confirm_and_invoice()
                _logger.info('[Sale] Confirmada y facturada: %s', sale.name)
            except Exception as e:
                _logger.warning('[Sale] No se pudo confirmar automáticamente: %s', e)

        return sale
