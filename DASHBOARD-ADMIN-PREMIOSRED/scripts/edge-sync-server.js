// ═══════════════════════════════════════════════════════════════════════════
// PREMIOSRED — Edge Sync API (edge-sync-server.js)
// Servidor Express ultra-liviano dentro del contenedor portal
// Puerto: 3001 (interno, no expuesto)
//
// Funciones:
//   POST /api/edge/save     → Guarda en premiosred_edge_db (Postgres local)
//   GET  /api/edge/health   → Health check
//   GET  /api/edge/pending  → Lista registros sin sincronizar a Odoo
//   POST /api/edge/sync     → Fuerza sincronización de pendientes a Odoo
//
// Este servicio es el "offline buffer" entre la web y Odoo:
//   Web → Edge DB (siempre disponible en la misma red Docker)
//        → cron cada 5 min → Odoo 8002
// ═══════════════════════════════════════════════════════════════════════════

const express = require('express');
const { Pool } = require('pg');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(express.json());

// ── Configuración ─────────────────────────────────────────────────────────
const EDGE_DB = new Pool({
  host: process.env.EDGE_DB_HOST || 'premiosred_portal_db',
  port: 5432,
  database: process.env.EDGE_DB_NAME || 'premiosred_edge_db',
  user: process.env.EDGE_DB_USER || 'admin',
  password: process.env.EDGE_DB_PASS || 'admin_portal_2026',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

const ODOO_WEBHOOK = process.env.ODOO_WEBHOOK || 'http://odoo_18_enterprise_test:8069/api/premiosred/sync';
const ODOO_SECRET = process.env.ODOO_SECRET || 'premiosred_supabase_sync_2026_secret';

// ── Inicializar tablas en Edge DB ─────────────────────────────────────────
async function initDB() {
  try {
    // Tabla de ventas capturadas cuando Supabase no estaba disponible
    await EDGE_DB.query(`
      CREATE TABLE IF NOT EXISTS edge_payments (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        supa_id       TEXT UNIQUE,               -- ID que se usó en Supabase
        user_email    TEXT NOT NULL,
        user_phone    TEXT,
        pack_id       TEXT,
        pack_name     TEXT,
        amount        DECIMAL(10,2) DEFAULT 0,
        status        TEXT DEFAULT 'captured',   -- captured | synced_supabase | synced_odoo | failed
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        synced_at     TIMESTAMPTZ,
        payload       JSONB,
        error_msg     TEXT,
        attempts      INT DEFAULT 0
      );
    `);

    // Tabla de perfiles capturados
    await EDGE_DB.query(`
      CREATE TABLE IF NOT EXISTS edge_profiles (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        supa_id       TEXT UNIQUE,
        email         TEXT NOT NULL UNIQUE,
        phone         TEXT,
        name          TEXT,
        role          TEXT DEFAULT 'client',
        status        TEXT DEFAULT 'captured',
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        synced_odoo   BOOLEAN DEFAULT FALSE,
        payload       JSONB
      );
    `);

    // Tabla de log de sincronización
    await EDGE_DB.query(`
      CREATE TABLE IF NOT EXISTS edge_sync_log (
        id          SERIAL PRIMARY KEY,
        table_name  TEXT,
        record_id   TEXT,
        destination TEXT,   -- supabase | odoo
        result      TEXT,   -- ok | error
        detail      TEXT,
        created_at  TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    console.log('[EdgeDB] ✅ Tablas inicializadas correctamente');
  } catch (err) {
    console.error('[EdgeDB] ❌ Error inicializando tablas:', err.message);
  }
}

// ── Rutas CORS ────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ── Health Check ──────────────────────────────────────────────────────────
app.get('/api/edge/health', async (req, res) => {
  try {
    const { rows } = await EDGE_DB.query(`
      SELECT 
        (SELECT COUNT(*) FROM edge_payments WHERE status='captured') AS pending_payments,
        (SELECT COUNT(*) FROM edge_payments WHERE status='synced_odoo') AS synced_payments,
        NOW() AS db_time
    `);
    res.json({
      status: 'ok',
      service: 'PremiosRed Edge Sync API v1.0',
      db_connected: true,
      pending_payments: parseInt(rows[0].pending_payments),
      synced_payments: parseInt(rows[0].synced_payments),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({ status: 'error', db_connected: false, error: err.message });
  }
});

// ── Guardar venta/perfil en Edge DB ──────────────────────────────────────
app.post('/api/edge/save', async (req, res) => {
  const { type, payment, profile } = req.body;

  try {
    const results = {};

    if (payment || type === 'payment') {
      const p = payment;
      const supaId = p.id || `edge-${Date.now()}`;
      
      const { rows } = await EDGE_DB.query(`
        INSERT INTO edge_payments (supa_id, user_email, user_phone, pack_id, pack_name, amount, payload)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (supa_id) DO UPDATE SET payload = EXCLUDED.payload, attempts = edge_payments.attempts + 1
        RETURNING id, status
      `, [supaId, p.user_email || p.email, p.user_phone || p.phone, p.pack_id, p.pack_name, p.amount || 0, JSON.stringify(p)]);

      results.payment = rows[0];
      console.log(`[EdgeDB] ✅ Pago capturado: ${p.user_email} — ${p.pack_name} (${p.amount}€)`);
    }

    if (profile || type === 'profile') {
      const pr = profile || {};
      const email = pr.email || payment?.user_email;
      
      if (email) {
        const supaId = pr.id || `prof-${Date.now()}`;
        const { rows } = await EDGE_DB.query(`
          INSERT INTO edge_profiles (supa_id, email, phone, name, payload)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (email) DO UPDATE SET phone = EXCLUDED.phone, payload = EXCLUDED.payload
          RETURNING id
        `, [supaId, email, pr.phone || '', pr.name || email.split('@')[0], JSON.stringify(pr)]);
        results.profile = rows[0];
      }
    }

    // Intentar sincronizar a Odoo inmediatamente (no bloqueante)
    syncToOdoo(results.payment, 'payment').catch(err => 
      console.warn('[EdgeDB] Odoo sync fallido (se reintentará):', err.message)
    );

    res.json({ success: true, ...results, user: { email: payment?.user_email } });
  } catch (err) {
    console.error('[EdgeDB] Error guardando:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Sincronizar pendientes a Odoo ─────────────────────────────────────────
app.post('/api/edge/sync', async (req, res) => {
  const stats = await syncAllPendingToOdoo();
  res.json({ success: true, ...stats });
});

app.get('/api/edge/pending', async (req, res) => {
  try {
    const { rows } = await EDGE_DB.query(`
      SELECT id, user_email, pack_name, amount, status, created_at, attempts, error_msg
      FROM edge_payments 
      WHERE status != 'synced_odoo' 
      ORDER BY created_at DESC 
      LIMIT 100
    `);
    res.json({ count: rows.length, records: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Función: enviar a Odoo ────────────────────────────────────────────────
async function syncToOdoo(record, table = 'payments') {
  if (!record) return;
  
  try {
    // Obtener payload completo de la DB si es solo un ID
    let payload = record.payload || record;
    if (record.id && !record.payload) {
      const { rows } = await EDGE_DB.query('SELECT payload FROM edge_payments WHERE id=$1', [record.id]);
      payload = rows[0]?.payload || {};
    }

    const resp = await fetch(ODOO_WEBHOOK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Secret': ODOO_SECRET,
      },
      body: JSON.stringify({
        type: 'INSERT',
        table,
        schema: 'public',
        record: typeof payload === 'string' ? JSON.parse(payload) : payload,
      }),
      signal: AbortController.prototype.abort ? 
              (() => { const c = new AbortController(); setTimeout(() => c.abort(), 8000); return c.signal; })() : 
              undefined,
    });

    if (resp.ok) {
      if (record.id) {
        await EDGE_DB.query(
          'UPDATE edge_payments SET status=$1, synced_at=NOW() WHERE id=$2',
          ['synced_odoo', record.id]
        );
      }
      await EDGE_DB.query(
        'INSERT INTO edge_sync_log (table_name, record_id, destination, result) VALUES ($1,$2,$3,$4)',
        [table, record.id || 'unknown', 'odoo', 'ok']
      );
      console.log(`[EdgeSync] ✅ Sincronizado a Odoo: ${record.id}`);
      return true;
    }
  } catch (err) {
    console.warn(`[EdgeSync] ⚠️ Error enviando a Odoo: ${err.message}`);
    if (record.id) {
      await EDGE_DB.query(
        'UPDATE edge_payments SET attempts=attempts+1, error_msg=$1 WHERE id=$2',
        [err.message, record.id]
      ).catch(() => {});
    }
    return false;
  }
}

// ── Cron: sincronizar todos los pendientes ────────────────────────────────
async function syncAllPendingToOdoo() {
  const { rows } = await EDGE_DB.query(`
    SELECT id, payload FROM edge_payments 
    WHERE status = 'captured' AND attempts < 5
    ORDER BY created_at ASC
    LIMIT 50
  `);

  let synced = 0, failed = 0;
  for (const row of rows) {
    const ok = await syncToOdoo(row, 'payments');
    if (ok) synced++; else failed++;
  }

  console.log(`[EdgeSync Cron] ✅ Sincronizados: ${synced} | ❌ Fallidos: ${failed}`);
  return { synced, failed, total: rows.length };
}

// ── Arrancar servidor ─────────────────────────────────────────────────────
const PORT = process.env.EDGE_PORT || 3001;

initDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[EdgeSync] 🚀 API corriendo en puerto ${PORT}`);
    console.log(`[EdgeSync] 📡 Odoo webhook: ${ODOO_WEBHOOK}`);
  });

  // Cron interno: sincronizar a Odoo cada 5 minutos
  setInterval(async () => {
    try {
      await syncAllPendingToOdoo();
    } catch (err) {
      console.error('[EdgeSync Cron] Error:', err.message);
    }
  }, 5 * 60 * 1000); // 5 minutos
});
