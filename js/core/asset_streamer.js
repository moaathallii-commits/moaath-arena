/**
 * Infinite Evolution -- Progressive Background Asset Streamer (v2.5.9 #244)
 */
import { bus } from './event_bus.js';

export const REMOTE_ASSETS_CACHE = 'ie-remote-assets-v11';
const HASH_STORE_KEY = 'ie_remote_asset_hashes_v11';
const MODE_STORE_KEY = 'ie_bg_asset_mode_v1';

class AssetStreamer {
  constructor() {
    this.manifest = null;
    this.fileMap = new Map();
    this.hashes = this._loadHashes();
    this.inFlight = new Map();
    this.blobUrls = new Map();
    this.mode = localStorage.getItem(MODE_STORE_KEY) || 'auto';
    this.pausedByUser = false;
    this.pausedForRun = false;
    this.runningLoop = false;
    this.initialized = false;
    this.totalFiles = 0;
    this.doneFiles = 0;
    this.totalBytes = 0;
    this.doneBytes = 0;
    this.cdnBases = [];

    bus.on('run:start', () => { this.pausedForRun = true; this._emit(); });
    bus.on('run:end', () => {
      this.pausedForRun = false;
      this._emit();
      if (this.mode === 'auto' && !this.pausedByUser) this._pumpQueue();
    });
  }

  _loadHashes() {
    try { return JSON.parse(localStorage.getItem(HASH_STORE_KEY) || '{}') || {}; }
    catch { return {}; }
  }

  _saveHashes() {
    try { localStorage.setItem(HASH_STORE_KEY, JSON.stringify(this.hashes)); } catch {}
  }

  setMode(mode) {
    this.mode = mode === 'ondemand' ? 'ondemand' : 'auto';
    try { localStorage.setItem(MODE_STORE_KEY, this.mode); } catch {}
    if (this.mode === 'auto' && !this.pausedByUser && !this.pausedForRun) {
      this._pumpQueue();
    }
    this._emit();
  }

  togglePause() {
    if (this.mode === 'ondemand') {
      this.setMode('auto');
      this.pausedByUser = false;
      this._pumpQueue();
      return;
    }
    this.pausedByUser = !this.pausedByUser;
    if (!this.pausedByUser && !this.pausedForRun) this._pumpQueue();
    this._emit();
  }

  async init() {
    if (this.initialized) return this.getStatus();
    this.initialized = true;
    try { navigator.storage?.persist?.().catch(() => {}); } catch {}
    try {
      const res = await fetch('assets/remote_assets_manifest.json', { cache: 'no-store' });
      if (!res.ok) return this.getStatus();
      this.manifest = await res.json();
      this.cdnBases = Array.isArray(this.manifest?.cdnBases) ? this.manifest.cdnBases : [];
      const files = Array.isArray(this.manifest?.files) ? this.manifest.files : [];
      this.fileMap.clear();
      for (const f of files) {
        if (f && f.path) this.fileMap.set(f.path, f);
      }
      await this._recountCached();
      this._emit();
      if (this.mode === 'auto' && !this.pausedByUser && !this.pausedForRun && this.doneFiles < this.totalFiles) {
        setTimeout(() => this._pumpQueue(), 1200);
      }
    } catch {}
    return this.getStatus();
  }

  async _recountCached() {
    this.totalFiles = this.fileMap.size;
    this.totalBytes = 0;
    this.doneFiles = 0;
    this.doneBytes = 0;
    if (!this.totalFiles) return;
    let cache = null;
    try { if ('caches' in window) cache = await caches.open(REMOTE_ASSETS_CACHE); } catch {}
    for (const [rel, meta] of this.fileMap.entries()) {
      const sz = Number(meta.size || 0);
      this.totalBytes += sz;
      let isCached = false;
      if (cache && this.hashes[rel] === meta.hash) {
        try {
          const hit = await cache.match(new URL(rel, location.href).href);
          if (hit) isCached = true;
        } catch {}
      }
      meta._cached = isCached;
      if (isCached) {
        this.doneFiles += 1;
        this.doneBytes += sz;
      }
    }
  }

  isRemote(relPath) {
    if (!relPath) return false;
    const clean = String(relPath).replace(/^\.?\//, '');
    return this.fileMap.has(clean);
  }

  async ensureAsset(relPath) {
    const clean = String(relPath || '').replace(/^\.?\//, '');
    const meta = this.fileMap.get(clean);
    if (!meta) return clean;
    if (meta._cached) return clean;
    if (this.inFlight.has(clean)) return this.inFlight.get(clean);

    const task = (async () => {
      const localUrl = new URL(clean, location.href).href;
      let cache = null;
      try { if ('caches' in window) cache = await caches.open(REMOTE_ASSETS_CACHE); } catch {}
      if (cache && this.hashes[clean] === meta.hash) {
        const hit = await cache.match(localUrl);
        if (hit) {
          if (!meta._cached) {
            meta._cached = true;
            this.doneFiles += 1;
            this.doneBytes += Number(meta.size || 0);
            this._emit();
          }
          return clean;
        }
      }

      const bases = this.cdnBases.length
        ? this.cdnBases
        : ['https://cdn.jsdelivr.net/gh/moaathallii-commits/moaath-arena@main/'];
      let fetchedRes = null;
      for (let attempt = 0; attempt < 2 && !fetchedRes; attempt++) {
        for (const base of bases) {
          const remoteUrl = base + clean + (meta.hash ? `?v=${meta.hash}` : '');
          try {
            const ctrl = new AbortController();
            const tmr = setTimeout(() => ctrl.abort(), 55000);
            let r = null;
            try {
              r = await fetch(remoteUrl, { mode: 'cors', cache: 'default', signal: ctrl.signal });
            } finally {
              clearTimeout(tmr);
            }
            if (r && r.ok) { fetchedRes = r; break; }
          } catch {}
        }
      }
      if (!fetchedRes) return null;

      const blob = await fetchedRes.blob();
      if (cache) {
        try {
          const headers = new Headers({
            'Content-Type': fetchedRes.headers.get('Content-Type') || 'application/octet-stream',
            'X-IE-Hash': meta.hash || ''
          });
          await cache.put(localUrl, new Response(blob, { status: 200, headers }));
        } catch {}
      }
      if (!this.blobUrls.has(clean)) {
        try { this.blobUrls.set(clean, URL.createObjectURL(blob)); } catch {}
      }
      this.hashes[clean] = meta.hash || '1';
      this._saveHashes();
      if (!meta._cached) {
        meta._cached = true;
        this.doneFiles += 1;
        this.doneBytes += Number(meta.size || 0);
        this._emit();
      }
      return clean;
    })().finally(() => {
      this.inFlight.delete(clean);
    });

    this.inFlight.set(clean, task);
    return task;
  }

  async resolveModelUrl(relPath) {
    const clean = String(relPath || '').replace(/^\.?\//, '');
    if (!this.fileMap.has(clean)) return relPath;
    if (this.blobUrls.has(clean)) return this.blobUrls.get(clean);
    const localUrl = new URL(clean, location.href).href;
    try {
      if ('caches' in window) {
        const cache = await caches.open(REMOTE_ASSETS_CACHE);
        const hit = await cache.match(localUrl);
        if (hit) {
          const b = await hit.blob();
          const u = URL.createObjectURL(b);
          this.blobUrls.set(clean, u);
          return u;
        }
      }
    } catch {}
    const ok = await this.ensureAsset(clean);
    if (!ok) return relPath;
    if (this.blobUrls.has(clean)) return this.blobUrls.get(clean);
    try {
      const cache = await caches.open(REMOTE_ASSETS_CACHE);
      const hit = await cache.match(localUrl);
      if (hit) {
        const u = URL.createObjectURL(await hit.blob());
        this.blobUrls.set(clean, u);
        return u;
      }
    } catch {}
    return relPath;
  }

  async _pumpQueue() {
    if (this.runningLoop || !this.totalFiles) return;
    if (this.mode !== 'auto' || this.pausedByUser || this.pausedForRun) return;
    this.runningLoop = true;
    this._emit();
    try {
      const pending = Array.from(this.fileMap.values())
        .filter((f) => !f._cached)
        .sort((a, b) => (a.p || 3) - (b.p || 3));
      let idx = 0;
      const worker = async () => {
        while (idx < pending.length) {
          if (this.mode !== 'auto' || this.pausedByUser || this.pausedForRun || !navigator.onLine) return;
          const item = pending[idx++];
          if (!item || item._cached) continue;
          await this.ensureAsset(item.path);
          await new Promise((r) => setTimeout(r, 90));
        }
      };
      await Promise.all([worker(), worker()]);
    } finally {
      this.runningLoop = false;
      this._emit();
    }
  }

  getStatus() {
    const pct = this.totalBytes > 0
      ? Math.min(100, Math.round((this.doneBytes / this.totalBytes) * 100))
      : (this.totalFiles > 0 ? Math.min(100, Math.round((this.doneFiles / this.totalFiles) * 100)) : 100);
    return {
      hasRemote: this.totalFiles > 0,
      mode: this.mode,
      pausedByUser: this.pausedByUser,
      pausedForRun: this.pausedForRun,
      active: this.runningLoop,
      totalFiles: this.totalFiles,
      doneFiles: this.doneFiles,
      totalBytes: this.totalBytes,
      doneBytes: this.doneBytes,
      pct,
      ready: this.totalFiles === 0 || this.doneFiles >= this.totalFiles
    };
  }

  _emit() {
    bus.emit('assets:progress', this.getStatus());
  }
}

export const assetStreamer = new AssetStreamer();
