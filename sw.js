// Anvil Towers (أبراج السندان) — Production Offline-First Service Worker v4.1.1 (Build #157)
const CACHE_NAME = "anvil-towers-v411-b157";
const CORE_SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./privacy.html",
  "./css/anvil_main_v330.css",
  "./js/core/arena_app_core.js",
  "./js/core/arena_legacy_bridges.js",
  "./js/anvil_svg_icons_v330.js",
  "./js/anvil_i18n_v330.js",
  "./js/anvil_audio_studio_v330.js",
  "./js/anvil_ftue_v330.js",
  "./js/anvil_offline_queue_v341.js",
  "./js/anvil_caravan_season_v410.js",
  "./js/forge_catalog.js",
  "./js/moaath_arena_forge_hub.js",
  "./js/anvil_valley_hub_25d.js",
  "./js/extraction_tower_ui.js",
  "./js/tower_ascent_map.js",
  "./js/tower_weapon_engine.js",
  "./js/forge_workshop_ui.js",
  "./js/hero_room_ui_v3.js",
  "./js/anvil_thrones_ledger_v3.js",
  "./js/endless_survival_battle.js",
  "./js/anvil_share_card_v3.js",
  "./js/anvil_story_intro_v3.js",
  "./js/tower_roguelike_blessings_v3.js",
  "./js/blacksmith_voice_kb.js",
  "./js/skill_book_ui.js",
  "./js/tower_match/tower_engine.js",
  "./js/tower_match/tower_ui.js",
  "./js/tower_match/tower_pixi_board.js"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_SHELL_ASSETS.map((url) => cache.add(url).catch(() => null))
      );
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never cache Worker API or Firebase live endpoints
  if (
    url.hostname.includes("workers.dev") ||
    url.hostname.includes("firebaseio.com") ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  // Network-first for HTML navigation so updates arrive immediately
  if (req.mode === "navigate" || url.pathname.endsWith(".html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  // Stale-while-revalidate for JS / CSS / WebP assets (fast offline start + silent background refresh)
  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || netFetch;
    })
  );
});
