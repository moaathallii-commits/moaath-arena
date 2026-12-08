import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const WWW = path.join(ROOT, 'www');
const BUILD_FLAVOR = process.env.BUILD_FLAVOR || 'direct';
const VERSION_NAME = process.env.VERSION_NAME || '1.0.0';
const VERSION_CODE = process.env.VERSION_CODE || '200';
const CACHE_TAG = `ie-v${VERSION_NAME}-b${VERSION_CODE}-${Date.now().toString(36)}`;

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return false;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
  return true;
}

console.log(`[prepare_www] Building www/ for v${VERSION_NAME} (#${VERSION_CODE}, flavor=${BUILD_FLAVOR})`);

if (fs.existsSync(WWW)) {
  fs.rmSync(WWW, { recursive: true, force: true });
}
fs.mkdirSync(WWW, { recursive: true });

// Copy core web files
const filesToCopy = ['index.html', 'manifest.json', 'sw.js'];
for (const f of filesToCopy) {
  const src = path.join(ROOT, f);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(WWW, f));
  }
}

// Copy directories
const dirsToCopy = ['css', 'js', 'assets'];
for (const d of dirsToCopy) {
  const ok = copyRecursive(path.join(ROOT, d), path.join(WWW, d));
  if (!ok && d === 'assets') {
    console.warn('[prepare_www] WARNING: assets/ folder not found in repo root! Upload assets/ before final APK.');
  }
}

// Inject build metadata into www/js/config/build_meta.js for runtime flavor awareness
const buildMetaPath = path.join(WWW, 'js', 'config', 'build_meta.js');
fs.mkdirSync(path.dirname(buildMetaPath), { recursive: true });
fs.writeFileSync(
  buildMetaPath,
  `export const BUILD_META = Object.freeze({
` +
  `  versionName: ${JSON.stringify(VERSION_NAME)},
` +
  `  versionCode: ${Number(VERSION_CODE)},
` +
  `  flavor: ${JSON.stringify(BUILD_FLAVOR)},
` +
  `  cacheTag: ${JSON.stringify(CACHE_TAG)},
` +
  `  builtAt: ${JSON.stringify(new Date().toISOString())}
` +
  `});
`,
  'utf8'
);

// Auto-bump CACHE_VERSION in both root sw.js (optional) and www/sw.js
const wwwSwPath = path.join(WWW, 'sw.js');
if (fs.existsSync(wwwSwPath)) {
  let swText = fs.readFileSync(wwwSwPath, 'utf8');
  swText = swText.replace(/const CACHE_VERSION = '[^']+';/, `const CACHE_VERSION = '${CACHE_TAG}';`);
  fs.writeFileSync(wwwSwPath, swText, 'utf8');
  console.log(`[prepare_www] Updated www/sw.js CACHE_VERSION -> ${CACHE_TAG}`);
}

// Verify critical Phase 1 assets if assets/ exists
const critical = [
  'assets/muzzle_anchors.json',
  'assets/branding/app_icon_512.png',
  'assets/cars/car_std_01.webp',
  'assets/weapons_primary/wpn_pri_std_01.webp',
  'assets/weapons_side/wpn_side_std_01.webp',
  'assets/roads/road_01_desert.webp'
];
const missing = critical.filter((p) => !fs.existsSync(path.join(WWW, p)));
if (missing.length > 0) {
  console.warn('[prepare_www] Missing critical assets:', missing.join(', '));
} else {
  console.log('[prepare_www] All critical Phase 1 assets verified.');
}
