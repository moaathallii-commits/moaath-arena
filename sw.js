// Moaath Arena — Offline-First Service Worker (Auto-versioned by scripts/prepare_www.mjs)
const CACHE_NAME = "moaath-arena-forge-{{SW_CACHE_VERSION}}";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./admin.html",
  "js/moaath_arena_forge_hub.js",
  "js/forge_catalog.js",
  "js/local_cache_manager.js",
  "js/forge_vfx_sfx.js",
  "js/tower_weapon_engine.js",
  "js/extraction_tower_ui.js",
  "js/blacksmith_voice_kb.js",
  "js/forge_workshop_ui.js",
  "js/marketplace_ui.js",
  "js/admin_forge_liveops.js",
  "assets/forge/mat_scrap.webp",
  "assets/forge/mat_steel.webp",
  "assets/forge/mat_boss_shard.webp",
  "assets/forge/mat_energy_core.webp",
  "assets/forge/mat_protect_stone.webp",
  "assets/forge/mat_blueprint.webp",
  "assets/forge/wpn_iron_blade.webp",
  "assets/forge/wpn_copper_watch.webp",
  "assets/forge/wpn_spark_sword.webp",
  "assets/forge/wpn_bomb_hammer.webp",
  "assets/forge/wpn_hunter_dagger.webp",
  "assets/forge/wpn_tome_scepter.webp",
  "assets/forge/wpn_guardian_axe.webp",
  "assets/forge/wpn_chrono_blade.webp",
  "assets/forge/wpn_golden_sovereign.webp",
  "assets/forge/wpn_survivor_amulet.webp",
  "assets/forge/wpn_elem_fire.webp",
  "assets/forge/wpn_elem_ice.webp",
  "assets/forge/wpn_elem_lightning.webp",
  "assets/forge/wpn_elem_poison.webp",
  "assets/forge/wpn_elem_earth.webp",
  "assets/forge/wpn_elem_wind.webp",
  "assets/forge/wpn_elem_water.webp",
  "assets/forge/wpn_elem_nature.webp",
  "assets/forge/wpn_elem_light.webp",
  "assets/forge/wpn_elem_void.webp",
  "assets/forge/wpn_mythic_inferno.webp",
  "assets/forge/wpn_mythic_glacier.webp",
  "assets/forge/wpn_mythic_worldtree.webp",
  "assets/forge/wpn_mythic_celestial.webp",
  "assets/forge/tool_instant_extract.webp",
  "assets/forge/tool_bomb_detector.webp",
  "assets/forge/tool_chrono_vial.webp",
  "assets/forge/tool_field_oil.webp",
  "assets/forge/tool_arcane_charge.webp",
  "assets/forge/tool_master_temper.webp",
  "assets/forge/npc_legendary_blacksmith.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).then(() => self.skipWaiting())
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
  if (url.hostname.endsWith(".workers.dev") || url.hostname.includes("firebaseio.com")) return;
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone));
        }
        return res;
      });
    })
  );
});
