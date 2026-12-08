import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const WWW = path.join(ROOT, 'www');
const BUILD_FLAVOR = process.env.BUILD_FLAVOR || 'direct';
const VERSION_NAME = process.env.VERSION_NAME || '1.2.0';
const VERSION_CODE = process.env.VERSION_CODE || '203';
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

for (const f of ['index.html', 'manifest.json', 'sw.js']) {
  const src = path.join(ROOT, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(WWW, f));
}

for (const d of ['css', 'js', 'assets']) {
  const ok = copyRecursive(path.join(ROOT, d), path.join(WWW, d));
  if (!ok && d === 'assets') {
    console.warn('[prepare_www] WARNING: assets/ folder not found in repo root!');
  }
}

const buildMetaPath = path.join(WWW, 'js', 'config', 'build_meta.js');
fs.mkdirSync(path.dirname(buildMetaPath), { recursive: true });
const metaLines = [
  'export const BUILD_META = Object.freeze({',
  `  versionName: ${JSON.stringify(VERSION_NAME)},`,
  `  versionCode: ${Number(VERSION_CODE)},`,
  `  flavor: ${JSON.stringify(BUILD_FLAVOR)},`,
  `  cacheTag: ${JSON.stringify(CACHE_TAG)},`,
  `  builtAt: ${JSON.stringify(new Date().toISOString())}`,
  '});',
  ''
].join('\n');
fs.writeFileSync(buildMetaPath, metaLines, 'utf8');

const wwwSwPath = path.join(WWW, 'sw.js');
if (fs.existsSync(wwwSwPath)) {
  let swText = fs.readFileSync(wwwSwPath, 'utf8');
  swText = swText.replace(/const CACHE_VERSION = '[^']+';/, `const CACHE_VERSION = '${CACHE_TAG}';`);
  fs.writeFileSync(wwwSwPath, swText, 'utf8');
  console.log(`[prepare_www] Updated www/sw.js CACHE_VERSION -> ${CACHE_TAG}`);
}
