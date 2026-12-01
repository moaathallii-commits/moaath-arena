// Moaath Arena — Master Integration Hub v1.6.0 (Build #105)
(function (global) {
  "use strict";
  const WORKER_URL = "https://moaath-arena-forge-worker.moaathallii.workers.dev";
  const MODULE_LIST = [
    "js/forge_catalog.js",
    "js/local_cache_manager.js",
    "js/forge_vfx_sfx.js",
    "js/tower_weapon_engine.js",
    "js/extraction_tower_ui.js",
    "js/blacksmith_voice_kb.js",
    "js/forge_workshop_ui.js",
    "js/marketplace_ui.js",
    "js/admin_forge_liveops.js"
  ];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }

  const MoaathForgeHub = {
    version: "1.6.0",
    build: 105,
    catalogVersion: "2.0.0",
    workerUrl: WORKER_URL,
    ready: false,
    _idTokenProvider: null,
    setTokenProvider(fn) { this._idTokenProvider = fn; },
    async _getAuthHeaders() {
      const headers = { "Content-Type": "application/json" };
      if (typeof this._idTokenProvider === "function") {
        const token = await this._idTokenProvider();
        if (token) headers["Authorization"] = `Bearer ${token}`;
      } else if (global.firebase && global.firebase.auth && global.firebase.auth().currentUser) {
        const token = await global.firebase.auth().currentUser.getIdToken();
        if (token) headers["Authorization"] = `Bearer ${token}`;
      }
      return headers;
    },
    async apiGet(path) {
      const headers = await this._getAuthHeaders();
      const res = await fetch(`${this.workerUrl}${path}`, { method: "GET", headers });
      return res.json();
    },
    async apiPost(path, body = {}) {
      const headers = await this._getAuthHeaders();
      const res = await fetch(`${this.workerUrl}${path}`, {
        method: "POST", headers, body: JSON.stringify(body)
      });
      return res.json();
    },
    async checkHealth() {
      const res = await fetch(`${this.workerUrl}/api/health`);
      return res.json();
    },
    async init() {
      if (this.ready) return true;
      for (const mod of MODULE_LIST) await loadScript(mod);
      if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.init();
      if (global.MoaathLocalCache && global.FORGE_CATALOG) {
        global.MoaathLocalCache.preloadIcons(global.FORGE_CATALOG.getAllAssetPaths());
      }
      this.ready = true;
      global.dispatchEvent(new CustomEvent("moaath:forge:ready", { detail: { version: this.version, workerUrl: this.workerUrl } }));
      return true;
    }
  };

  global.MoaathForgeHub = MoaathForgeHub;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => MoaathForgeHub.init().catch(console.error));
  } else {
    MoaathForgeHub.init().catch(console.error);
  }
})(typeof window !== "undefined" ? window : globalThis);
