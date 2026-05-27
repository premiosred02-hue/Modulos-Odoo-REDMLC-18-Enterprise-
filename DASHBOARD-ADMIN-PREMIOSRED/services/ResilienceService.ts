// ═══════════════════════════════════════════════════════════════════════════
// PREMIOSRED — ResilienceService.ts
// Orquestador de resiliencia: 4 capas de escritura redundante
//
// CAPA 0: IndexedDB (navegador) — funciona 100% offline
// CAPA 1: Supabase Cloud — primario
// CAPA 2: premiosred_edge_db (172.24.0.3) — DB local Docker
// CAPA 3: Odoo 18 Enterprise (:8002) — ERP + contabilidad
//
// Flujo de escritura:
//   1. Guarda en IndexedDB PRIMERO (instantáneo, nunca falla)
//   2. Intenta Supabase
//   3. Si falla → intenta API local (/api/edge/save)
//   4. Intenta Odoo directamente
//   5. Cuando recupera conexión → Background Sync envía todo
// ═══════════════════════════════════════════════════════════════════════════

import { supabase } from './supabaseClient';
import { offlineStorage, PendingSale } from './OfflineStorageService';

// ── Configuración de endpoints ────────────────────────────────────────────
const EDGE_API_URL = '/api/edge';           // API local dentro del portal (mismo nginx)
const ODOO_URL = 'http://localhost:8002';   // Odoo Enterprise (desde dentro de Docker: odoo:8069)
const ODOO_WEBHOOK = `${ODOO_URL}/api/premiosred/sync`;
const ODOO_WEBHOOK_SECRET = 'premiosred_supabase_sync_2026_secret';

// ── Detección de conectividad ─────────────────────────────────────────────
export const isOnline = (): boolean => navigator.onLine;

export const checkSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { error } = await supabase.from('packs').select('id').limit(1);
    return !error;
  } catch {
    return false;
  }
};

export const checkOdooConnection = async (): Promise<boolean> => {
  try {
    const resp = await fetch(`${ODOO_URL}/api/premiosred/health`, {
      signal: AbortSignal.timeout(5000)
    });
    return resp.ok;
  } catch {
    return false;
  }
};

export const checkEdgeConnection = async (): Promise<boolean> => {
  try {
    const resp = await fetch(`${EDGE_API_URL}/health`, {
      signal: AbortSignal.timeout(3000)
    });
    return resp.ok;
  } catch {
    return false;
  }
};

// ── Estado del sistema ────────────────────────────────────────────────────
export interface SystemStatus {
  online: boolean;
  supabase: boolean;
  odoo: boolean;
  edge: boolean;
  pending_offline: number;
}

export const getSystemStatus = async (): Promise<SystemStatus> => {
  const [sup, odoo, edge, pending] = await Promise.allSettled([
    checkSupabaseConnection(),
    checkOdooConnection(),
    checkEdgeConnection(),
    offlineStorage.countPending(),
  ]);

  return {
    online: isOnline(),
    supabase: sup.status === 'fulfilled' ? sup.value : false,
    odoo: odoo.status === 'fulfilled' ? odoo.value : false,
    edge: edge.status === 'fulfilled' ? edge.value : false,
    pending_offline: pending.status === 'fulfilled' ? pending.value : 0,
  };
};

// ── Función principal de compra resiliente ────────────────────────────────
export interface ResiliencePurchaseResult {
  success: boolean;
  saved_to: ('indexeddb' | 'supabase' | 'edge_db' | 'odoo')[];
  user?: any;
  offline_id?: string;
  error?: string;
}

export const resilientProcessPurchase = async (
  email: string,
  phone: string,
  packId: string,
  packName: string,
  amount: number
): Promise<ResiliencePurchaseResult> => {
  const saved_to: ResiliencePurchaseResult['saved_to'] = [];
  let user: any = null;
  let offlineId: string | undefined;

  const paymentPayload = {
    id: crypto.randomUUID?.() || `pay-${Date.now()}`,
    user_email: email,
    user_phone: phone,
    pack_id: packId,
    pack_name: packName,
    amount,
    status: 'paid',
    provider: 'portal_web',
    created_at: new Date().toISOString(),
  };

  const profilePayload = {
    id: crypto.randomUUID?.() || `prof-${Date.now()}`,
    email,
    phone,
    name: email.split('@')[0],
    role: 'client',
    status: 'active',
    created_at: new Date().toISOString(),
  };

  // ── CAPA 0: Guardar en IndexedDB SIEMPRE (instantáneo) ───────────────
  try {
    const localRecord = await offlineStorage.savePendingSale({
      type: 'payment',
      email,
      phone,
      pack_id: packId,
      pack_name: packName,
      amount,
      payload: paymentPayload,
    });
    offlineId = localRecord.id;
    saved_to.push('indexeddb');
    console.log('[PremiosRed] ✅ Guardado en IndexedDB:', localRecord.id);
  } catch (err) {
    console.warn('[PremiosRed] ⚠️ IndexedDB no disponible:', err);
  }

  // ── CAPA 1: Intentar Supabase ─────────────────────────────────────────
  try {
    // Crear/actualizar perfil
    const { error: profErr } = await supabase
      .from('profiles')
      .upsert({ email, phone, name: email.split('@')[0], role: 'client', status: 'active' });

    if (!profErr) {
      // Crear pago
      const { data: payData, error: payErr } = await supabase
        .from('payments')
        .insert(paymentPayload)
        .select()
        .single();

      if (!payErr) {
        saved_to.push('supabase');
        user = payData;
        // Marcar como synced en IndexedDB
        if (offlineId) {
          await offlineStorage.updateSaleStatus(offlineId, 'synced');
        }
        console.log('[PremiosRed] ✅ Guardado en Supabase');
      } else {
        throw payErr;
      }
    } else {
      throw profErr;
    }
  } catch (supaErr) {
    console.warn('[PremiosRed] ⚠️ Supabase no disponible:', supaErr);

    // ── CAPA 2: Intentar Edge DB local ─────────────────────────────────
    try {
      const resp = await fetch(`${EDGE_API_URL}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'payment',
          payment: paymentPayload,
          profile: profilePayload,
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (resp.ok) {
        const edgeData = await resp.json();
        saved_to.push('edge_db');
        user = edgeData.user || { email };
        console.log('[PremiosRed] ✅ Guardado en Edge DB local');
      } else {
        throw new Error(`Edge API: ${resp.status}`);
      }
    } catch (edgeErr) {
      console.warn('[PremiosRed] ⚠️ Edge DB no disponible:', edgeErr);
      // El dato está en IndexedDB — es suficiente por ahora
    }
  }

  // ── CAPA 3: Intentar Odoo directamente (paralelo) ─────────────────────
  // No bloqueante — el webhook de Supabase ya lo envía normalmente
  // Solo cuando Supabase falló para asegurar que Odoo reciba el dato
  if (!saved_to.includes('supabase')) {
    try {
      const odooResp = await fetch(ODOO_WEBHOOK, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Secret': ODOO_WEBHOOK_SECRET,
        },
        body: JSON.stringify({
          type: 'INSERT',
          table: 'payments',
          schema: 'public',
          record: paymentPayload,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (odooResp.ok) {
        saved_to.push('odoo');
        console.log('[PremiosRed] ✅ Enviado directamente a Odoo');
      }
    } catch (odooErr) {
      console.warn('[PremiosRed] ⚠️ Odoo no disponible directo:', odooErr);
    }
  }

  // Resultado final
  if (saved_to.length === 0) {
    return {
      success: false,
      saved_to,
      offline_id: offlineId,
      error: 'Todos los sistemas temporalmente no disponibles. Los datos se enviarán cuando se recupere la conexión.',
    };
  }

  // Construir user si no tenemos
  if (!user) {
    user = {
      id: offlineId || paymentPayload.id,
      email,
      phone,
      pack_id: packId,
      name: email.split('@')[0],
    };
  }

  return { success: true, saved_to, user, offline_id: offlineId };
};

// ── Sincronización de pendientes offline ──────────────────────────────────
export const syncPendingOffline = async (): Promise<number> => {
  const pending = await offlineStorage.getPendingSales();
  if (pending.length === 0) return 0;

  let synced = 0;
  for (const item of pending) {
    if (item.attempts >= 5) continue; // Abandonar después de 5 intentos

    try {
      // Intentar Supabase primero
      const { error } = await supabase.from('payments').upsert(item.payload);
      if (!error) {
        await offlineStorage.updateSaleStatus(item.id, 'synced');
        synced++;
        continue;
      }
    } catch { /* continuar con siguiente intento */ }

    try {
      // Intentar Edge DB
      const resp = await fetch(`${EDGE_API_URL}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: item.type, payment: item.payload }),
        signal: AbortSignal.timeout(5000),
      });
      if (resp.ok) {
        await offlineStorage.updateSaleStatus(item.id, 'synced');
        synced++;
        continue;
      }
    } catch { /* continuar */ }

    // Marcar intento fallido (permanecerá pending para siguiente ronda)
    await offlineStorage.updateSaleStatus(item.id, 'pending', 'Reintento fallido');
  }

  return synced;
};

// ── Inicialización automática: sync al recuperar conexión ────────────────
export const initResilienceListeners = (): void => {
  window.addEventListener('online', async () => {
    console.log('[PremiosRed] 🔄 Conexión restaurada — sincronizando datos offline...');
    const synced = await syncPendingOffline();
    if (synced > 0) {
      console.log(`[PremiosRed] ✅ Sincronizados ${synced} registros offline`);
    }
  });
};
