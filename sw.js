/* Infinite Evolution Service Worker — Cache version auto-bumped by scripts/prepare_www.mjs */
const CACHE_VERSION = 'ie-v1.3.0-b204';
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/main.css',
  './js/main.js',
  './js/core/event_bus.js',
  './js/config/build_meta.js',
  './js/config/i18n.js',
  './js/config/registry.js',
  './js/config/vfx_patterns_100.js',
  './js/config/catalog.js',
  './js/config/commanders.js',
  './js/net/api_client.js',
  './js/engine/asset_loader.js',
  './js/engine/vfx_atlas.js',
  './js/engine/audio_synth.js',
  './js/engine/road_renderer.js',
  './js/engine/player_controller.js',
  './js/engine/weapon_system.js',
  './js/engine/enemy_director.js',
  './js/engine/boss_engine.js',
  './js/engine/game_loop.js',
  './js/ui/hud_ui.js',
  './js/ui/garage_ui.js',
  './js/ui/commander_ui.js',
  './js/ui/shop_ui.js',
  './js/ui/referral_ui.js',
  './js/ui/app_ui.js',
  './assets/muzzle_anchors.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => Promise.allSettled(CORE_SHELL.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/') || url.hostname.includes('workers.dev')) {
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
