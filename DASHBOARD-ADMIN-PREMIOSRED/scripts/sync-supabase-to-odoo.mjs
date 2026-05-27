// ═══════════════════════════════════════════════════════════════════════════
// PREMIOSRED — Sincronización Manual Supabase → Odoo
// Lee odoo_sync_queue de Supabase y envía a Odoo :8002
//
// USO:
//   node sync-supabase-to-odoo.mjs
//   node sync-supabase-to-odoo.mjs --dry-run    (solo ver pendientes, no enviar)
// ═══════════════════════════════════════════════════════════════════════════

const SUPABASE_URL   = 'https://qkiirqqwteyjrglagpyt.supabase.co';
const SERVICE_KEY    = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFraWlycXF3dGV5anJnbGFncHl0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTg4MjM1MCwiZXhwIjoyMDk1NDU4MzUwfQ.HkPQCjCC69xiLORCjwqI3sKPOisYH9z3PvGRjQaFNV0';
const ODOO_URL       = 'http://localhost:8002';
const ODOO_SYNC      = `${ODOO_URL}/api/premiosred/sync`;
const ODOO_SECRET    = 'premiosred_supabase_sync_2026_secret';
const DRY_RUN        = process.argv.includes('--dry-run');

const c = {
  reset: '\x1b[0m', green: '\x1b[32m', red: '\x1b[31m',
  yellow: '\x1b[33m', cyan: '\x1b[36m', bold: '\x1b[1m'
};
const log = {
  ok:   (m) => console.log(`${c.green}✅ ${m}${c.reset}`),
  err:  (m) => console.log(`${c.red}❌ ${m}${c.reset}`),
  warn: (m) => console.log(`${c.yellow}⚠️  ${m}${c.reset}`),
  info: (m) => console.log(`${c.cyan}ℹ️  ${m}${c.reset}`),
  head: (m) => console.log(`\n${c.bold}${c.cyan}══ ${m} ══${c.reset}`),
};

async function sbFetch(path, opts = {}) {
  const r = await fetch(`${SUPABASE_URL}${path}`, {
    ...opts,
    headers: {
      'apikey': SERVICE_KEY,
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
    },
  });
  const txt = await r.text();
  try { return { ok: r.ok, status: r.status, data: JSON.parse(txt) }; }
  catch { return { ok: r.ok, status: r.status, data: txt }; }
}

async function checkOdoo() {
  try {
    const r = await fetch(`${ODOO_URL}/web/health`, { signal: AbortSignal.timeout(5000) });
    const txt = await r.text();
    return { up: r.ok, status: r.status, body: txt.substring(0, 100) };
  } catch (e) {
    return { up: false, error: e.message };
  }
}

async function checkSyncEndpoint() {
  try {
    const r = await fetch(`${ODOO_URL}/api/premiosred/health`, { signal: AbortSignal.timeout(5000) });
    const txt = await r.text();
    return { up: r.ok, status: r.status, body: txt.substring(0, 200) };
  } catch (e) {
    return { up: false, error: e.message };
  }
}

async function main() {
  console.log(`\n${c.bold}${c.cyan}
╔════════════════════════════════════════════════════╗
║   PREMIOSRED — Sync Supabase ↔ Odoo               ║
║   Proyecto: qkiirqqwteyjrglagpyt                  ║
${DRY_RUN ? '║   MODO: DRY-RUN (solo visualización)              ║' : '║   MODO: LIVE (enviando a Odoo)                    ║'}
╚════════════════════════════════════════════════════╝${c.reset}`);

  // ── 1. Verificar Odoo ────────────────────────────────────────────────────
  log.head('1. ESTADO DE ODOO :8002');
  const odooHealth = await checkOdoo();
  if (odooHealth.up) {
    log.ok(`Odoo UP → status ${odooHealth.status} | ${odooHealth.body}`);
  } else {
    log.err(`Odoo DOWN → ${odooHealth.error || `status ${odooHealth.status}`}`);
    log.warn('Necesitas reiniciar Odoo antes de sincronizar.');
    log.warn('Ejecuta en PowerShell (como Admin):');
    log.warn('  docker compose -f docker-compose.yml up -d odoo db');
    if (!DRY_RUN) {
      log.warn('\nUsando --dry-run ya que Odoo está caído...');
    }
  }

  const syncHealth = await checkSyncEndpoint();
  if (syncHealth.up) {
    log.ok(`Sync endpoint UP → ${syncHealth.body}`);
  } else {
    log.warn(`Sync endpoint: ${syncHealth.error || `status ${syncHealth.status}`}`);
    log.info('El módulo promocionesred_dashboard puede no estar instalado.');
  }

  // ── 2. Leer cola Supabase ────────────────────────────────────────────────
  log.head('2. COLA SUPABASE (odoo_sync_queue)');
  const qResp = await sbFetch('/rest/v1/odoo_sync_queue?status=eq.pending&order=created_at.asc&limit=50');

  if (!qResp.ok) {
    log.err(`Error leyendo cola: ${JSON.stringify(qResp.data)}`);
    return;
  }

  const queue = Array.isArray(qResp.data) ? qResp.data : [];
  log.info(`Registros pendientes: ${queue.length}`);

  if (queue.length === 0) {
    log.ok('No hay registros pendientes. Todo sincronizado.');
    return;
  }

  // Mostrar tabla
  console.log('\n   ID                                    | Email                          | Pack             | Amount');
  console.log('   ' + '-'.repeat(100));
  for (const item of queue) {
    const p = item.payload || {};
    console.log(`   ${item.id.substring(0,8)}... | ${(p.user_email || '-').padEnd(30)} | ${(p.pack_name || '-').padEnd(16)} | ${p.amount || 0}€`);
  }

  // ── 3. Leer también pagos directos ─────────────────────────────────────
  log.head('3. PAGOS EN SUPABASE (payments)');
  const pResp = await sbFetch('/rest/v1/payments?order=created_at.desc&limit=10');
  if (pResp.ok && Array.isArray(pResp.data)) {
    console.log('\n   Email                          | Pack             | Amount | Status    | Synced');
    console.log('   ' + '-'.repeat(80));
    for (const p of pResp.data) {
      console.log(`   ${(p.user_email || '-').padEnd(30)} | ${(p.pack_name || '-').padEnd(16)} | ${String(p.amount || 0).padEnd(6)} | ${(p.status || '-').padEnd(9)} | ${p.odoo_synced ? '✅' : '❌'}`);
    }
  }

  if (DRY_RUN || !odooHealth.up) {
    log.head('MODO DRY-RUN — No se envían datos a Odoo');
    log.info('Para sincronizar con Odoo activo: node sync-supabase-to-odoo.mjs');
    return;
  }

  // ── 4. Sincronizar a Odoo ────────────────────────────────────────────────
  log.head('4. SINCRONIZANDO → ODOO');
  let synced = 0, failed = 0;

  for (const item of queue) {
    const payload = {
      type: item.operation,
      table: item.table_name,
      schema: 'public',
      record: item.payload,
    };

    try {
      const resp = await fetch(ODOO_SYNC, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Secret': ODOO_SECRET,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      });

      const respText = await resp.text();
      let respData;
      try { respData = JSON.parse(respText); } catch { respData = respText; }

      if (resp.ok || resp.status === 200 || resp.status === 201) {
        // Marcar como done en Supabase
        await sbFetch(`/rest/v1/odoo_sync_queue?id=eq.${item.id}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify({ status: 'done', processed_at: new Date().toISOString(), attempts: (item.attempts || 0) + 1 }),
        });

        // Marcar odoo_synced en payments
        if (item.record_id) {
          await sbFetch(`/rest/v1/payments?id=eq.${item.record_id}`, {
            method: 'PATCH',
            headers: { 'Prefer': 'return=minimal' },
            body: JSON.stringify({ odoo_synced: true }),
          });
        }

        log.ok(`Sync OK: ${item.payload?.user_email} → ${item.payload?.pack_name} (${resp.status})`);
        if (typeof respData === 'object' && respData.lead_id) log.info(`  Odoo Lead ID: ${respData.lead_id}`);
        synced++;
      } else {
        log.err(`Sync FAIL: ${item.payload?.user_email} → HTTP ${resp.status} | ${respText.substring(0,200)}`);
        // Incrementar intentos
        await sbFetch(`/rest/v1/odoo_sync_queue?id=eq.${item.id}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify({ attempts: (item.attempts || 0) + 1, error_msg: `HTTP ${resp.status}: ${respText.substring(0,200)}` }),
        });
        failed++;
      }
    } catch (e) {
      log.err(`Error: ${item.payload?.user_email} → ${e.message}`);
      failed++;
    }
  }

  // ── 5. Resumen ────────────────────────────────────────────────────────────
  log.head('5. RESUMEN FINAL');
  log.ok(`Sincronizados: ${synced}`);
  failed > 0 ? log.err(`Fallidos: ${failed}`) : log.ok('Sin fallos');
  log.info(`Total procesados: ${synced + failed} de ${queue.length}`);

  if (synced > 0) {
    log.info('\n🔗 Verifica en Odoo:');
    log.info(`   Dashboard: ${ODOO_URL}/odoo/action-463`);
    log.info(`   Leads CRM: ${ODOO_URL}/odoo/crm`);
  }
}

main().catch(e => {
  log.err(`Error fatal: ${e.message}`);
  console.error(e);
});
