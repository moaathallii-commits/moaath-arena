// Anvil Towers (أبراج السندان) — Lightweight Offline-First Service Worker v2.5.0 (Build #129)
// Core App Shell precache < 3 MB + Resilient Runtime Cache-First for WebP/Audio assets
const CACHE_NAME = "anvil-towers-v2.5.0-b129";
const CORE_SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/branding/anvil_towers_icon_192.png",
  "./assets/branding/anvil_towers_icon.webp",
  "./assets/ui/anvil_ingot.png",
  "./assets/ui/forge_embers.png",
  "./assets/ui/glory_shard.png",
  "./js/moaath_arena_forge_hub.js",
  "./js/forge_catalog.js",
  "./js/local_cache_manager.js",
  "./js/forge_vfx_sfx.js",
  "./js/tower_weapon_engine.js",
  "./js/tower_ascent_map.js",
  "./js/extraction_tower_ui.js",
  "./js/blacksmith_voice_engine.js",
  "./js/blacksmith_3d_stage.js",
  "./js/blacksmith_voice_kb.js",
  "./js/blacksmith_rare_weapons_v250.js",
  "./js/forge_embers_wallet_v250.js",
  "./js/forge_workshop_ui.js",
  "./js/marketplace_ui.js",
  "./js/anvil_valley_hub_25d.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Resilient precache: a single missing file will NEVER block SW activation
      Promise.allSettled(CORE_SHELL_ASSETS.map((url) => cache.add(url).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event && event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Never intercept live API / Firebase / Telegram calls
  if (
    url.hostname.endsWith(".workers.dev") ||
    url.hostname.includes("firebaseio.com") ||
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("telegram.org")
  ) {
    return;
  }

  // Network-First for HTML navigations so updates propagate cleanly
  if (req.mode === "navigate" || url.pathname.endsWith(".html")) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  // Runtime Cache-First for all static JS/CSS/WebP/PNG/Audio assets
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && (res.type === "basic" || res.type === "cors")) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      });
    })
  );
});
