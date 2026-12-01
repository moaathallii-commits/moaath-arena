// Moaath Arena — Local Cache Manager (IndexedDB + localStorage fast boot)
(function (global) {
  "use strict";
  const DB_NAME = "MoaathArenaForgeCache";
  const STORE_NAME = "kv_store";
  const DB_VERSION = 1;

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in global)) return resolve(null);
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  const LocalCacheManager = {
    async set(key, value, ttlMs = 300000) {
      const payload = { value, expiresAt: Date.now() + ttlMs };
      try { localStorage.setItem("ma_cache_" + key, JSON.stringify(payload)); } catch (_) {}
      try {
        const db = await openDb();
        if (!db) return;
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(payload, key);
      } catch (_) {}
    },
    async get(key) {
      try {
        const raw = localStorage.getItem("ma_cache_" + key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.expiresAt > Date.now()) return parsed.value;
        }
      } catch (_) {}
      try {
        const db = await openDb();
        if (!db) return null;
        return await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => {
            const p = req.result;
            resolve(p && p.expiresAt > Date.now() ? p.value : null);
          };
          req.onerror = () => resolve(null);
        });
      } catch (_) { return null; }
    },
    preloadIcons(paths) {
      if (!Array.isArray(paths)) return;
      paths.forEach((src) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      });
    }
  };

  global.MoaathLocalCache = LocalCacheManager;
})(typeof window !== "undefined" ? window : globalThis);
