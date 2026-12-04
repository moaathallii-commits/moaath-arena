/**
 * Anvil Towers (أبراج السندان) — Prepare Local Web Bundle (www/) for Capacitor Android APK
 * Version: 2.5.0 (Build #129)
 * - Excludes admin.html, worker/, and obsolete files for security & lean APK size
 * - Stamps APP_VERSION_CODE / APP_VERSION_NAME into arena_apk_updater.js
 * - Bundles local PixiJS into www/js/lib/pixi.min.js for instant offline start
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'www');
const VERSION_CODE = Math.max(1, parseInt(process.env.APP_VERSION_CODE || '129', 10) || 129);
const VERSION_NAME = String(process.env.APP_VERSION_NAME || '2.5.0').trim();

const EXCLUDE_DIRS = new Set([
  '.git', '.github', 'android', 'ios', 'node_modules', 'scripts', 'worker', 'www', '.vscode'
]);
const EXCLUDE_FILES = new Set([
  'admin.html', 'package.json', 'package-lock.json', 'capacitor.config.json', 'capacitor.config.ts',
  'README.md', 'README.txt', 'README_DEPLOY.md', '.gitignore', 'sw.js',
  'INDEX_HTML_SNIPPET.html', 'UPLOAD_PATHS.txt', 'database.rules.json', 'wrangler.toml'
]);
const ALLOWED_EXTS = new Set([
  '.html', '.js', '.css', '.json', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.mp3', '.wav', '.ogg', '.woff2'
]);

function copyRecursive(src, dst) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  fs.mkdirSync(dst, { recursive: true });

  for (const entry of entries) {
    const name = entry.name;
    const srcPath = path.join(src, name);
    const dstPath = path.join(dst, name);

    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(name)) continue;
      copyRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      if (EXCLUDE_FILES.has(name)) continue;
      if (name.endsWith('.zip') || name.endsWith('.apk') || name.endsWith('.keystore') || name.endsWith('.jks')) continue;
      const ext = path.extname(name).toLowerCase();
      if (!ALLOWED_EXTS.has(ext)) continue;
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

if (fs.existsSync(OUT_DIR)) {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
}
fs.mkdirSync(OUT_DIR, { recursive: true });
copyRecursive(ROOT, OUT_DIR);

const updaterPath = path.join(OUT_DIR, 'js', 'arena_apk_updater.js');
if (fs.existsSync(updaterPath)) {
  let txt = fs.readFileSync(updaterPath, 'utf8');
  txt = txt.replace(/const APP_VERSION_CODE\s*=\s*\d+;/, `const APP_VERSION_CODE = ${VERSION_CODE};`);
  txt = txt.replace(/const APP_VERSION_NAME\s*=\s*'[^']*';/, `const APP_VERSION_NAME = '${VERSION_NAME}';`);
  fs.writeFileSync(updaterPath, txt, 'utf8');
  console.log(`✅ Stamped arena_apk_updater.js -> v${VERSION_NAME} (#${VERSION_CODE})`);
}

const pixiSrc = path.join(ROOT, 'node_modules', 'pixi.js', 'dist', 'pixi.min.js');
if (fs.existsSync(pixiSrc)) {
  const libDir = path.join(OUT_DIR, 'js', 'lib');
  fs.mkdirSync(libDir, { recursive: true });
  fs.copyFileSync(pixiSrc, path.join(libDir, 'pixi.min.js'));
  console.log('✅ Bundled local PixiJS WebGL engine into www/js/lib/pixi.min.js');
}

const forgeAssetsDir = path.join(OUT_DIR, 'assets', 'forge');
const webpCount = fs.existsSync(forgeAssetsDir)
  ? fs.readdirSync(forgeAssetsDir).filter((f) => f.endsWith('.webp')).length
  : 0;
console.log(`✅ Forge WebP assets bundled in www/assets/forge/: ${webpCount}`);

if (fs.existsSync(path.join(OUT_DIR, 'admin.html'))) {
  fs.unlinkSync(path.join(OUT_DIR, 'admin.html'));
}
console.log(`✅ Prepared www/ bundle cleanly for Anvil Towers v${VERSION_NAME} (#${VERSION_CODE})`);
