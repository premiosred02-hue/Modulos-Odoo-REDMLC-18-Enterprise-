// ═══════════════════════════════════════════════════════════════════════════
// PREMIOSRED — OfflineStorageService.ts
// Sistema de almacenamiento offline usando IndexedDB
// Capa 0: cuando Supabase Y la DB local fallan, los datos se guardan aquí
// Al recuperar conexión → Background Sync los envía automáticamente
// ═══════════════════════════════════════════════════════════════════════════

const DB_NAME = 'premiosred_offline_v1';
const DB_VERSION = 1;
const STORE_PENDING = 'pending_sales';      // Ventas pendientes de enviar
const STORE_PROFILES = 'pending_profiles';  // Perfiles pendientes
const STORE_CACHE = 'app_cache';            // Cache de datos de la app (packs, campañas)

export interface PendingSale {
  id: string;             // UUID local generado offline
  timestamp: string;      // ISO 8601
  type: 'payment' | 'profile';
  email: string;
  phone?: string;
  pack_id?: string;
  pack_name?: string;
  amount?: number;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  attempts: number;
  payload: Record<string, any>; // Payload completo para reenviar
  error?: string;
}

class OfflineStorageService {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Tienda de ventas pendientes
        if (!db.objectStoreNames.contains(STORE_PENDING)) {
          const store = db.createObjectStore(STORE_PENDING, { keyPath: 'id' });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Tienda de perfiles pendientes
        if (!db.objectStoreNames.contains(STORE_PROFILES)) {
          db.createObjectStore(STORE_PROFILES, { keyPath: 'id' });
        }

        // Cache de datos de la app
        if (!db.objectStoreNames.contains(STORE_CACHE)) {
          db.createObjectStore(STORE_CACHE, { keyPath: 'key' });
        }
      };

      req.onsuccess = () => {
        this.db = req.result;
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }

  private async getDB(): Promise<IDBDatabase> {
    if (!this.db) await this.init();
    return this.db!;
  }

  /** Genera un ID único compatible con UUID v4 */
  generateId(): string {
    return 'offline-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  /** Guarda una venta pendiente en IndexedDB */
  async savePendingSale(data: Omit<PendingSale, 'id' | 'timestamp' | 'status' | 'attempts'>): Promise<PendingSale> {
    const db = await this.getDB();
    const record: PendingSale = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      status: 'pending',
      attempts: 0,
      ...data,
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING, 'readwrite');
      const store = tx.objectStore(STORE_PENDING);
      const req = store.add(record);
      req.onsuccess = () => resolve(record);
      req.onerror = () => reject(req.error);
    });
  }

  /** Lee todas las ventas pendientes */
  async getPendingSales(): Promise<PendingSale[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING, 'readonly');
      const store = tx.objectStore(STORE_PENDING);
      const index = store.index('status');
      const req = index.getAll('pending');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  /** Actualiza el estado de una venta */
  async updateSaleStatus(id: string, status: PendingSale['status'], error?: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING, 'readwrite');
      const store = tx.objectStore(STORE_PENDING);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const record = getReq.result;
        if (record) {
          record.status = status;
          record.attempts = (record.attempts || 0) + 1;
          if (error) record.error = error;
          const putReq = store.put(record);
          putReq.onsuccess = () => resolve();
          putReq.onerror = () => reject(putReq.error);
        } else {
          resolve();
        }
      };
      getReq.onerror = () => reject(getReq.error);
    });
  }

  /** Cache de datos de la app (packs, campañas) para servir offline */
  async cacheData(key: string, data: any): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_CACHE, 'readwrite');
      const store = tx.objectStore(STORE_CACHE);
      const req = store.put({ key, data, cached_at: new Date().toISOString() });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  /** Lee datos de la caché */
  async getCachedData<T>(key: string): Promise<T | null> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_CACHE, 'readonly');
      const store = tx.objectStore(STORE_CACHE);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result?.data ?? null);
      req.onerror = () => reject(req.error);
    });
  }

  /** Cuenta pendientes */
  async countPending(): Promise<number> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PENDING, 'readonly');
      const store = tx.objectStore(STORE_PENDING);
      const index = store.index('status');
      const req = index.count(IDBKeyRange.only('pending'));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
}

export const offlineStorage = new OfflineStorageService();
