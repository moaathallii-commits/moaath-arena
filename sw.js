/* Infinite Evolution Service Worker — Cache version auto-bumped by scripts/prepare_www.mjs */
const CACHE_VERSION = 'ie-v2.5.8-b243';
const CORE_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/fonts.css',
  './css/main.css',
  './css/d2_meta.css',
  './css/liveops_e1.css',
  './css/aaa_overhaul_v245.css',
  './css/story_v248.css',
  './css/v249_evolution.css',
  './css/endgame_e2.css',
  './css/v252_polish.css',
  './vendor/three/three.module.min.js',
  './js/main.js',
  './js/core/event_bus.js',
  './js/core/haptics.js',
  './js/config/build_meta.js',
  './js/config/i18n.js',
  './js/config/registry.js',
  './js/config/vfx_patterns_100.js',
  './js/config/catalog.js',
  './js/config/meta_d2.js',
  './js/config/liveops_e1.js',
  './js/config/endgame_e2.js',
  './js/config/story_lore.js',
  './js/config/enemy_evolution.js',
  './js/config/commanders.js',
  './js/net/api_client.js',
  './js/engine/asset_loader.js',
  './js/engine/audio_synth.js',
  './js/engine3d/three_bridge.js',
  './js/engine3d/model_loader.js',
  './js/engine3d/road_3d.js',
  './js/engine3d/evo_25_modular.js',
  './js/engine3d/vehicle_3d_factory.js',
  './js/engine3d/vfx_3d.js',
  './js/engine3d/game_3d.js',
  './js/engine3d/hangar_3d.js',
  './js/engine3d/crate_3d.js',
  './js/ui/hud_ui.js',
  './js/ui/garage_ui.js',
  './js/ui/commander_ui.js',
  './js/ui/shop_ui.js',
  './js/ui/referral_ui.js',
  './js/ui/d2_meta_ui.js',
  './js/ui/liveops_e1_ui.js',
  './js/ui/endgame_e2_ui.js',
  './js/ui/story_ui.js',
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
  if (url.pathname.startsWith('/api/') || url.hostname.includes('workers.dev')) return;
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
