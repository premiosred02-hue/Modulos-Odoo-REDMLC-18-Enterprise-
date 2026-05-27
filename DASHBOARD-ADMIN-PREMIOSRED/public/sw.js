// ═══════════════════════════════════════════════════════════════════════════
// PREMIOSRED — Service Worker (sw.js)
// PWA con soporte offline completo + Background Sync
//
// Capacidades:
//   1. Cache de assets estáticos (app funciona offline)
//   2. Cache de datos de la API (packs, campañas sirven offline)
//   3. Background Sync: envía ventas guardadas cuando vuelve conexión
//   4. Intercepta fetch y devuelve cache si no hay red
// ═══════════════════════════════════════════════════════════════════════════

const CACHE_NAME = 'premiosred-v1';
const SYNC_TAG = 'premiosred-offline-sync';

// Assets a cachear para modo offline
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/index.css',
  '/index.tsx',
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
];

// ── Instalación: precachea assets ─────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Precacheando assets...');
      return cache.addAll(STATIC_ASSETS.filter(url => !url.startsWith('https://cdn')));
    }).catch((err) => {
      console.warn('[SW] Error precacheando:', err);
    })
  );
  self.skipWaiting();
});

// ── Activación: limpia caches antiguas ───────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ── Intercepta fetch ─────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // No interceptar webhooks de Odoo ni Supabase API
  if (url.pathname.startsWith('/api/premiosred/') || url.hostname.includes('supabase')) {
    return; // Dejar pasar normalmente
  }

  // Para navegación: Network First → Cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((resp) => {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          return resp;
        })
        .catch(() => caches.match('/index.html').then(r => r || caches.match('/')))
    );
    return;
  }

  // Para assets estáticos: Cache First
  if (request.destination === 'script' || request.destination === 'style' || request.destination === 'image') {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(resp => {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          return resp;
        }).catch(() => cached || new Response('', { status: 503 }));
      })
    );
    return;
  }

  // Para API de datos (packs, campañas): Network First con cache fallback
  if (url.pathname.startsWith('/api/edge/') || url.pathname.includes('supabase')) {
    event.respondWith(
      fetch(request)
        .then((resp) => {
          if (resp.ok) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          }
          return resp;
        })
        .catch(() => {
          console.log('[SW] Sin red, sirviendo desde cache:', url.pathname);
          return caches.match(request).then(r => r || new Response(
            JSON.stringify({ error: 'offline', message: 'Sin conexión — datos en caché' }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          ));
        })
    );
  }
});

// ── Background Sync: envía ventas offline cuando vuelve la red ────────────
self.addEventListener('sync', (event) => {
  if (event.tag === SYNC_TAG) {
    console.log('[SW] 🔄 Background Sync activado — enviando ventas offline...');
    event.waitUntil(syncOfflineSales());
  }
});

async function syncOfflineSales() {
  try {
    // Abrir IndexedDB
    const db = await openIndexedDB();
    const pending = await getPendingSales(db);

    console.log(`[SW] ${pending.length} ventas pendientes de sincronizar`);

    for (const sale of pending) {
      let synced = false;

      // Intentar Edge API local primero (mismo servidor)
      try {
        const resp = await fetch('/api/edge/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: sale.type, payment: sale.payload }),
        });
        if (resp.ok) {
          await updateSaleStatus(db, sale.id, 'synced');
          synced = true;
          console.log('[SW] ✅ Venta sincronizada a Edge DB:', sale.id);
        }
      } catch { /* continuar */ }

      // Si Edge DB también falla → intentar Odoo directo
      if (!synced) {
        try {
          const resp = await fetch('/api/premiosred/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Webhook-Secret': 'premiosred_supabase_sync_2026_secret',
            },
            body: JSON.stringify({
              type: 'INSERT',
              table: 'payments',
              schema: 'public',
              record: sale.payload,
            }),
          });
          if (resp.ok) {
            await updateSaleStatus(db, sale.id, 'synced');
            synced = true;
          }
        } catch { /* mantener como pending */ }
      }

      if (!synced) {
        await updateSaleStatus(db, sale.id, 'pending', 'Reintento fallido en SW sync');
      }
    }
  } catch (err) {
    console.error('[SW] Error en Background Sync:', err);
  }
}

// ── Helpers IndexedDB para el Service Worker ─────────────────────────────
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('premiosred_offline_v1', 1);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('pending_sales')) {
        const store = db.createObjectStore('pending_sales', { keyPath: 'id' });
        store.createIndex('status', 'status', { unique: false });
      }
    };
  });
}

function getPendingSales(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pending_sales', 'readonly');
    const store = tx.objectStore('pending_sales');
    const index = store.index('status');
    const req = index.getAll('pending');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function updateSaleStatus(db, id, status, error = null) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pending_sales', 'readwrite');
    const store = tx.objectStore('pending_sales');
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const rec = getReq.result;
      if (rec) {
        rec.status = status;
        rec.attempts = (rec.attempts || 0) + 1;
        if (error) rec.error = error;
        store.put(rec);
      }
      resolve();
    };
    getReq.onerror = () => reject(getReq.error);
    tx.oncomplete = () => resolve();
  });
}
