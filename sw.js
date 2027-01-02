/* Infinite Evolution Service Worker -- Lite APK + Persistent Progressive Asset Streaming (v2.5.9 #244) */
const CACHE_VERSION = 'ie-v6.0.13-horizon-strikes-sniper-b613';
const REMOTE_ASSETS_CACHE = 'ie-remote-assets-core';
const REMOTE_CDN_BASES = [
  'https://cdn.jsdelivr.net/gh/moaathallii-commits/moaath-arena@main/',
  'https://raw.githubusercontent.com/moaathallii-commits/moaath-arena/main/'
];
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
  './js/core/asset_streamer.js',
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
  './js/engine3d/post_fx.js',
  './js/engine3d/biome_shaders.js',
  './js/engine3d/env_kit_loader.js',
  './js/engine3d/sky_dome.js',
  './assets/roads/pbr_manifest.json',
  './vendor/three/postprocessing/EffectComposer.js',
  './vendor/three/postprocessing/RenderPass.js',
  './vendor/three/postprocessing/UnrealBloomPass.js',
  './vendor/three/postprocessing/ShaderPass.js',
  './vendor/three/postprocessing/OutputPass.js',
  './vendor/three/postprocessing/Pass.js',
  './vendor/three/postprocessing/MaskPass.js',
  './vendor/three/shaders/CopyShader.js',
  './vendor/three/shaders/LuminosityHighPassShader.js',
  './vendor/three/shaders/OutputShader.js',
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
  './assets/muzzle_anchors.json',
  './assets/models/manifest.json',
  './assets/remote_assets_manifest.json'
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
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== CACHE_VERSION && k !== REMOTE_ASSETS_CACHE)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

async function fetchFromCdnFallback(req, relAssetPath) {
  for (const base of REMOTE_CDN_BASES) {
    try {
      const r = await fetch(base + relAssetPath, { mode: 'cors' });
      if (r && r.ok) {
        const clone = r.clone();
        const rCache = await caches.open(REMOTE_ASSETS_CACHE);
        await rCache.put(req, clone);
        return r;
      }
    } catch {}
  }
  return new Response('Not found', { status: 404 });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/') || url.hostname.includes('workers.dev')) return;
  if (url.origin !== self.location.origin) return;

  const isAssetReq = url.pathname.includes('/assets/');
  event.respondWith((async () => {
    if (isAssetReq) {
      const rCache = await caches.open(REMOTE_ASSETS_CACHE);
      const rHit = await rCache.match(req);
      if (rHit) return rHit;
    }

    const sCache = await caches.open(CACHE_VERSION);
    const sHit = await sCache.match(req);
    if (sHit) return sHit;

    try {
      const res = await fetch(req);
      if (res && res.status === 200) {
        sCache.put(req, res.clone()).catch(() => {});
        return res;
      }
      if (isAssetReq && (!res || res.status === 404)) {
        const idx = url.pathname.indexOf('/assets/');
        const relPath = url.pathname.slice(idx + 1);
        return await fetchFromCdnFallback(req, relPath);
      }
      return res;
    } catch {
      if (isAssetReq) {
        const idx = url.pathname.indexOf('/assets/');
        const relPath = url.pathname.slice(idx + 1);
        return await fetchFromCdnFallback(req, relPath);
      }
      return new Response('Offline', { status: 503 });
    }
  })());
});
