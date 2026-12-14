import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const WWW = path.join(ROOT, 'www');
const BUILD_FLAVOR = process.env.BUILD_FLAVOR || 'direct';
const MIN_VERSION_CODE = 237;
const envVc = Number(process.env.VERSION_CODE || 0);
const VERSION_CODE = String(envVc >= MIN_VERSION_CODE ? envVc : MIN_VERSION_CODE);
const VERSION_NAME = (envVc >= MIN_VERSION_CODE && process.env.VERSION_NAME) ? process.env.VERSION_NAME : '2.5.2';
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

function isTexturedGlb(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (stat.size < 10240) return false;
    const fd = fs.openSync(filePath, 'r');
    try {
      const hdr = Buffer.alloc(20);
      fs.readSync(fd, hdr, 0, 20, 0);
      if (hdr.toString('ascii', 0, 4) !== 'glTF') return false;
      if (hdr.readUInt32LE(4) !== 2) return false;
      const jsonLen = hdr.readUInt32LE(12);
      if (hdr.toString('ascii', 16, 20) !== 'JSON' || jsonLen <= 0 || jsonLen > 2 * 1024 * 1024) return false;
      const jsonBuf = Buffer.alloc(jsonLen);
      fs.readSync(fd, jsonBuf, 0, jsonLen, 20);
      const gltf = JSON.parse(jsonBuf.toString('utf8'));
      return Array.isArray(gltf.images) && gltf.images.length > 0;
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return false;
  }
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

const wwwAudioDir = path.join(WWW, 'assets', 'audio');
if (fs.existsSync(wwwAudioDir)) {
  let prunedWav = 0;
  for (const fn of fs.readdirSync(wwwAudioDir)) {
    if (fn.toLowerCase().endsWith('.wav')) {
      const mp3Twin = path.join(wwwAudioDir, fn.replace(/\.wav$/i, '.mp3'));
      if (fs.existsSync(mp3Twin)) {
        fs.rmSync(path.join(wwwAudioDir, fn), { force: true });
        prunedWav++;
      }
    }
  }
  if (prunedWav > 0) console.log(`[prepare_www] Pruned ${prunedWav} legacy .wav audio file(s) replaced by Mono .mp3.`);
}

const threeSrcDir = path.join(ROOT, 'node_modules', 'three', 'build');
const threeDestDir = path.join(WWW, 'vendor', 'three');
if (fs.existsSync(threeSrcDir)) {
  copyRecursive(threeSrcDir, threeDestDir);
  const minPath = path.join(threeDestDir, 'three.module.min.js');
  const stdPath = path.join(threeDestDir, 'three.module.js');
  if (!fs.existsSync(minPath) && fs.existsSync(stdPath)) {
    fs.copyFileSync(stdPath, minPath);
  }
  const gltfSrc = path.join(ROOT, 'node_modules', 'three', 'examples', 'jsm', 'loaders', 'GLTFLoader.js');
  if (fs.existsSync(gltfSrc)) {
    let gltfCode = fs.readFileSync(gltfSrc, 'utf8');
    gltfCode = gltfCode.replace(/from\s+['"]three['"]/g, "from './three.module.min.js'");
    gltfCode = gltfCode.replace(/from\s+['"]\.\.\/utils\/BufferGeometryUtils\.js['"]/g, "from './BufferGeometryUtils.js'");
    fs.writeFileSync(path.join(threeDestDir, 'GLTFLoader.js'), gltfCode, 'utf8');
    const bguSrc = path.join(ROOT, 'node_modules', 'three', 'examples', 'jsm', 'utils', 'BufferGeometryUtils.js');
    if (fs.existsSync(bguSrc)) {
      let bguCode = fs.readFileSync(bguSrc, 'utf8');
      bguCode = bguCode.replace(/from\s+['"]three['"]/g, "from './three.module.min.js'");
      fs.writeFileSync(path.join(threeDestDir, 'BufferGeometryUtils.js'), bguCode, 'utf8');
    }
    console.log('[prepare_www] Bundled Three.js + GLTFLoader offline -> www/vendor/three/');
  } else {
    console.log('[prepare_www] Bundled Three.js offline -> www/vendor/three/');
  }
} else {
  console.warn('[prepare_www] WARNING: node_modules/three/build not found! Run npm install first.');
}

const modelsRoot = path.join(WWW, 'assets', 'models');
fs.mkdirSync(modelsRoot, { recursive: true });

const strayCarDir = path.join(modelsRoot, 'car');
if (fs.existsSync(strayCarDir)) {
  fs.rmSync(strayCarDir, { recursive: true, force: true });
}
const www2dCars = path.join(WWW, 'assets', 'cars');
if (fs.existsSync(www2dCars)) {
  for (const fn of fs.readdirSync(www2dCars)) {
    if (fn.toLowerCase().endsWith('.glb')) {
      fs.rmSync(path.join(www2dCars, fn), { force: true });
    }
  }
}

const modelManifest = {
  cars: {},
  drones: {},
  weapons: {},
  supports: {},
  bosses: {},
  raid_bosses: {},
  enemies: {},
  overcharge: {}
};

let glbCount = 0;
let skippedCount = 0;
for (const cat of Object.keys(modelManifest)) {
  const catDir = path.join(modelsRoot, cat);
  if (fs.existsSync(catDir) && fs.statSync(catDir).isDirectory()) {
    for (const file of fs.readdirSync(catDir)) {
      const fullPath = path.join(catDir, file);
      if (file.toLowerCase().endsWith('.glb')) {
        if (isTexturedGlb(fullPath)) {
          const id = file.replace(/\.glb$/i, '');
          modelManifest[cat][id] = `assets/models/${cat}/${file}`;
          glbCount++;
        } else {
          fs.rmSync(fullPath, { force: true });
          skippedCount++;
        }
      } else if (file.toLowerCase().endsWith('.gltf')) {
        const id = file.replace(/\.gltf$/i, '');
        modelManifest[cat][id] = `assets/models/${cat}/${file}`;
        glbCount++;
      }
    }
  }
}
fs.writeFileSync(path.join(modelsRoot, 'manifest.json'), JSON.stringify(modelManifest, null, 2) + '\n', 'utf8');
console.log(`[prepare_www] Generated assets/models/manifest.json (${glbCount} textured .glb active, ${skippedCount} untextured/broken pruned from www/).`);

const cairoFilesDir = path.join(ROOT, 'node_modules', '@fontsource', 'cairo', 'files');
const fontsDestDir = path.join(WWW, 'assets', 'fonts');
const cssFontsPath = path.join(WWW, 'css', 'fonts.css');
if (fs.existsSync(cairoFilesDir)) {
  fs.mkdirSync(fontsDestDir, { recursive: true });
  const wantedWeights = [400, 700, 800, 900];
  const fontRules = [];
  for (const w of wantedWeights) {
    for (const subset of ['arabic', 'latin']) {
      const fn = `cairo-${subset}-${w}-normal.woff2`;
      const src = path.join(cairoFilesDir, fn);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(fontsDestDir, fn));
        const unicodeRange = subset === 'arabic'
          ? 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0898-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FEFF'
          : 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
        fontRules.push(
          `@font-face {\n` +
          `  font-family: 'Cairo';\n` +
          `  font-style: normal;\n` +
          `  font-display: swap;\n` +
          `  font-weight: ${w};\n` +
          `  src: url('../assets/fonts/${fn}') format('woff2');\n` +
          `  unicode-range: ${unicodeRange};\n` +
          `}`
        );
      }
    }
  }
  fs.writeFileSync(cssFontsPath, fontRules.join('\n\n') + '\n', 'utf8');
  console.log(`[prepare_www] Bundled ${fontRules.length} offline Cairo .woff2 font faces.`);
}

const buildMetaPath = path.join(WWW, 'js', 'config', 'build_meta.js');
fs.mkdirSync(path.dirname(buildMetaPath), { recursive: true });
const metaLines = [
  'export const BUILD_META = Object.freeze({',
  `  versionName: ${JSON.stringify(VERSION_NAME)},`,
  `  versionCode: ${Number(VERSION_CODE)},`,
  `  flavor: ${JSON.stringify(BUILD_FLAVOR)},`,
  `  cacheTag: ${JSON.stringify(CACHE_TAG)},`,
  `  engine: 'three-3d-balance-cp-audio-v252',`,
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
