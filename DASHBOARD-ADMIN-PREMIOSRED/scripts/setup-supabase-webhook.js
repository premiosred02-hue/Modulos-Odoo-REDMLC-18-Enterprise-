#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════════════
// PREMIOSRED — Setup Supabase Webhook → Odoo
// Configura automáticamente:
//   1. Webhook de Supabase (payments INSERT → Odoo /api/premiosred/sync)
//   2. Obtiene y muestra el service_role key
//   3. Verifica tablas existentes
//   4. Muestra el status de los últimos pagos
//
// USO:
//   node setup-supabase-webhook.js <SUPABASE_ACCESS_TOKEN>
//   
//   El SUPABASE_ACCESS_TOKEN se obtiene en:
//   https://supabase.com/dashboard/account/tokens
// ═══════════════════════════════════════════════════════════════════════════

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Cargar .env ───────────────────────────────────────────────────────────
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf-8');
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...rest] = trimmed.split('=');
      if (key && rest.length) process.env[key.trim()] = rest.join('=').trim();
    }
  });
}

// ── Config ────────────────────────────────────────────────────────────────
const PROJECT_REF = 'wdqcrtuwlsqbewwemjve';
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || `https://${PROJECT_REF}.supabase.co`;
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const ACCESS_TOKEN = process.argv[2] || process.env.SUPABASE_ACCESS_TOKEN;

// Odoo webhook URL (accesible desde Supabase Cloud en producción)
// Para dev local: usamos la IP host de Docker
const ODOO_WEBHOOK_URL = process.env.ODOO_WEBHOOK_URL || 'http://host.docker.internal:8002/api/premiosred/sync';
const ODOO_SECRET = 'premiosred_supabase_sync_2026_secret';

const MGMT_API = 'https://api.supabase.com/v1';

const colors = {
  reset: '\x1b[0m', green: '\x1b[32m', red: '\x1b[31m',
  yellow: '\x1b[33m', blue: '\x1b[34m', cyan: '\x1b[36m', bold: '\x1b[1m'
};
const log = {
  ok:   (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  err:  (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  head: (msg) => console.log(`\n${colors.bold}${colors.cyan}══ ${msg} ══${colors.reset}`),
};

async function mgmtFetch(endpoint, options = {}) {
  const url = `${MGMT_API}${endpoint}`;
  const resp = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await resp.text();
  try { return { ok: resp.ok, status: resp.status, data: JSON.parse(text) }; }
  catch { return { ok: resp.ok, status: resp.status, data: text }; }
}

async function supabaseFetch(endpoint, options = {}) {
  const url = `${SUPABASE_URL}${endpoint}`;
  const resp = await fetch(url, {
    ...options,
    headers: {
      'apikey': ANON_KEY,
      'Authorization': `Bearer ${ANON_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await resp.text();
  try { return { ok: resp.ok, status: resp.status, data: JSON.parse(text) }; }
  catch { return { ok: resp.ok, status: resp.status, data: text }; }
}

async function main() {
  console.log(`\n${colors.bold}${colors.cyan}
╔═══════════════════════════════════════════════════════════╗
║   PREMIOSRED — Configuración Supabase ↔ Odoo              ║
║   Proyecto: ${PROJECT_REF}        ║
╚═══════════════════════════════════════════════════════════╝${colors.reset}`);

  // ── Verificar credenciales ──────────────────────────────────────────────
  log.head('1. VERIFICAR CREDENCIALES');
  
  if (!ANON_KEY) {
    log.err('No se encontró VITE_SUPABASE_ANON_KEY en .env');
    process.exit(1);
  }
  log.ok(`Supabase URL: ${SUPABASE_URL}`);
  log.ok(`Anon key: ${ANON_KEY.substring(0, 20)}...`);

  if (!ACCESS_TOKEN) {
    log.err('No se proporcionó SUPABASE_ACCESS_TOKEN');
    log.warn('Uso: node setup-supabase-webhook.js <tu_token_personal>');
    log.warn('Obtén tu token en: https://supabase.com/dashboard/account/tokens');
    log.warn('\nEjecutando sin token — solo verificación con anon key...\n');
  } else {
    log.ok(`Access token: ${ACCESS_TOKEN.substring(0, 15)}...`);
  }

  // ── Verificar conexión básica ────────────────────────────────────────────
  log.head('2. VERIFICAR CONEXIÓN SUPABASE');
  
  try {
    // Ping REST API
    const pingResp = await supabaseFetch('/rest/v1/');
    log.info(`REST API status: ${pingResp.status}`);
    
    // Verificar tablas conocidas
    for (const table of ['campaigns', 'packs', 'profiles', 'payments']) {
      const r = await supabaseFetch(`/rest/v1/${table}?limit=1&select=count`);
      if (r.ok) {
        log.ok(`Tabla '${table}': accesible`);
      } else if (r.status === 401 || r.status === 403) {
        log.warn(`Tabla '${table}': protegida por RLS (normal)`);
      } else if (r.status === 404) {
        log.err(`Tabla '${table}': NO EXISTE`);
      } else {
        log.warn(`Tabla '${table}': status ${r.status}`);
      }
    }
  } catch (err) {
    log.err(`Error al conectar: ${err.message}`);
  }

  // ── Obtener service_role key (requiere access token) ────────────────────
  if (ACCESS_TOKEN) {
    log.head('3. OBTENER SERVICE ROLE KEY');
    
    const keysResp = await mgmtFetch(`/projects/${PROJECT_REF}/api-keys`);
    
    if (keysResp.ok && Array.isArray(keysResp.data)) {
      const serviceKey = keysResp.data.find(k => k.name === 'service_role');
      const anonKey = keysResp.data.find(k => k.name === 'anon');
      
      if (serviceKey) {
        log.ok('Service Role Key encontrada!');
        console.log(`\n${colors.bold}SERVICE_ROLE_KEY:${colors.reset}`);
        console.log(serviceKey.api_key);
        
        // Actualizar .env con el service role real
        const envContent = fs.readFileSync(envPath, 'utf-8');
        const updated = envContent.replace(
          /VITE_SUPABASE_SERVICE_ROLE_KEY=.*/,
          `VITE_SUPABASE_SERVICE_ROLE_KEY=${serviceKey.api_key}`
        );
        fs.writeFileSync(envPath, updated);
        log.ok('.env actualizado con service_role key real');
      }
      
      if (anonKey) {
        log.ok(`Anon Key confirmada: ${anonKey.api_key.substring(0, 20)}...`);
      }
    } else {
      log.err(`No se pudo obtener keys: ${JSON.stringify(keysResp.data)}`);
    }

    // ── Configurar Database Webhook ─────────────────────────────────────
    log.head('4. CONFIGURAR WEBHOOK payments → Odoo');
    
    // Primero listar hooks existentes
    const hooksResp = await mgmtFetch(`/projects/${PROJECT_REF}/database/hooks`);
    log.info(`Hooks existentes: ${JSON.stringify(hooksResp.data).substring(0, 100)}`);
    
    // Crear webhook via SQL (más universal)
    const hookSQL = `
      -- Verificar que pg_net esté disponible
      CREATE EXTENSION IF NOT EXISTS pg_net;
      
      -- Crear función trigger para Odoo sync
      CREATE OR REPLACE FUNCTION notify_odoo_on_payment()
      RETURNS TRIGGER AS $$
      DECLARE
        payload jsonb;
        odoo_url text := '${ODOO_WEBHOOK_URL}';
        odoo_secret text := '${ODOO_SECRET}';
      BEGIN
        payload := jsonb_build_object(
          'type', TG_OP,
          'table', TG_TABLE_NAME,
          'schema', TG_TABLE_SCHEMA,
          'record', row_to_json(NEW)::jsonb
        );
        
        -- Enviar a Odoo de forma async (pg_net)
        PERFORM net.http_post(
          url := odoo_url,
          body := payload::text,
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'X-Webhook-Secret', odoo_secret
          )::text
        );
        
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
      
      -- Crear trigger en payments
      DROP TRIGGER IF EXISTS trigger_notify_odoo_payment ON payments;
      CREATE TRIGGER trigger_notify_odoo_payment
        AFTER INSERT ON payments
        FOR EACH ROW
        EXECUTE FUNCTION notify_odoo_on_payment();
      
      -- Crear trigger en profiles  
      DROP TRIGGER IF EXISTS trigger_notify_odoo_profile ON profiles;
      CREATE TRIGGER trigger_notify_odoo_profile
        AFTER INSERT OR UPDATE ON profiles
        FOR EACH ROW
        EXECUTE FUNCTION notify_odoo_on_payment();
      
      SELECT 'Triggers creados correctamente' AS status;
    `;
    
    // Ejecutar SQL via Management API
    const sqlResp = await mgmtFetch(`/projects/${PROJECT_REF}/database/query`, {
      method: 'POST',
      body: JSON.stringify({ query: hookSQL }),
    });
    
    if (sqlResp.ok) {
      log.ok('Triggers pg_net creados en Supabase');
      console.log(JSON.stringify(sqlResp.data, null, 2));
    } else {
      log.err(`Error creando triggers: ${JSON.stringify(sqlResp.data)}`);
      log.warn('Intentando con Supabase Webhooks API...');
      
      // Alternative: Supabase webhooks endpoint
      const webhookPayload = {
        name: 'sync_payment_to_odoo',
        table_name: 'payments',
        schema_name: 'public',
        enabled: true,
        events: ['INSERT'],
        function_name: 'http_request',
        function_schema: 'supabase_functions',
        http_url: ODOO_WEBHOOK_URL,
        http_headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Secret': ODOO_SECRET,
        },
      };
      
      const whResp = await mgmtFetch(`/projects/${PROJECT_REF}/database/webhooks`, {
        method: 'POST',
        body: JSON.stringify(webhookPayload),
      });
      
      if (whResp.ok) {
        log.ok('Webhook creado via API');
      } else {
        log.err(`Webhook API también falló: ${JSON.stringify(whResp.data)}`);
      }
    }

    // ── Verificar último pago test.simon ────────────────────────────────
    log.head('5. VERIFICAR ÚLTIMO PAGO (test.simon)');
    
    const paymentsResp = await mgmtFetch(`/projects/${PROJECT_REF}/database/query`, {
      method: 'POST',
      body: JSON.stringify({ 
        query: `SELECT id, user_email, pack_name, amount, status, created_at 
                FROM payments 
                ORDER BY created_at DESC 
                LIMIT 10;` 
      }),
    });
    
    if (paymentsResp.ok) {
      log.ok('Últimos pagos en Supabase:');
      console.table(paymentsResp.data);
    }

    // ── Status final ─────────────────────────────────────────────────────
    log.head('6. RESUMEN FINAL');
    log.ok('Configuración completada');
    log.info(`Portal: http://localhost:3000`);
    log.info(`Edge Sync: http://localhost:3000/api/edge/health`);
    log.info(`Odoo: http://localhost:8002`);
    log.info(`Webhook Odoo: ${ODOO_WEBHOOK_URL}`);

  } else {
    log.head('3-6. OMITIDO (sin access token)');
    log.warn('Para configurar el webhook, ejecuta:');
    log.warn('  node setup-supabase-webhook.js <tu_personal_access_token>');
    log.warn('Obtén tu token en: https://supabase.com/dashboard/account/tokens');
  }
}

main().catch(err => {
  log.err(`Error fatal: ${err.message}`);
  console.error(err);
  process.exit(1);
});
