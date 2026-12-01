// Moaath Arena — Automated Capacitor www/ Builder & Integrity Checker
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WWW = path.join(ROOT, "www");

const EXCLUDE = new Set([
  ".git", ".github", "node_modules", "android", "ios", "www", "scripts", "worker",
  "database.rules.json", "package.json", "package-lock.json",
  "capacitor.config.json", "capacitor.config.ts",
  "README.md", "README.txt", "README_DEPLOY.md",
  "INDEX_HTML_SNIPPET.html", "UPLOAD_PATHS.txt"
]);

const REQUIRED_JS = [
  "js/moaath_arena_forge_hub.js",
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
const REQUIRED_ICONS = [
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

function verifyIntegrity() {
  const missing = [];
  for (const f of [...REQUIRED_JS, ...REQUIRED_ICONS]) {
    if (!fs.existsSync(path.join(ROOT, f))) missing.push(f);
  }
  if (missing.length) {
    console.error("[prepare_www] Missing required files:", missing.length);
    missing.slice(0, 15).forEach((m) => console.error("  -", m));
    process.exit(1);
  }
  console.log(`[prepare_www] Integrity OK: ${REQUIRED_JS.length} JS modules & ${REQUIRED_ICONS.length} WebP icons verified.`);
}

function copyRecursive(src, dst) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (EXCLUDE.has(entry) || entry.startsWith(".")) continue;
      copyRecursive(path.join(src, entry), path.join(dst, entry));
    }
  } else {
    fs.copyFileSync(src, dst);
  }
}

function stampServiceWorker() {
  const swPath = path.join(WWW, "sw.js");
  if (!fs.existsSync(swPath)) return;
  const stamp = `v1.6.0-b105-${Date.now()}`;
  let content = fs.readFileSync(swPath, "utf8");
  content = content.replace("{{SW_CACHE_VERSION}}", stamp);
  fs.writeFileSync(swPath, content, "utf8");
  console.log(`[prepare_www] Service Worker stamped: ${stamp}`);
}

verifyIntegrity();
fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });
for (const entry of fs.readdirSync(ROOT)) {
  if (EXCLUDE.has(entry) || entry.startsWith(".")) continue;
  copyRecursive(path.join(ROOT, entry), path.join(WWW, entry));
}
stampServiceWorker();
console.log("[prepare_www] www/ build directory ready for npx cap sync android.");
