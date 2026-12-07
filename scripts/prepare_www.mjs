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
const VERSION_CODE = Math.max(1, parseInt(process.env.APP_VERSION_CODE || '157', 10) || 129);
const VERSION_NAME = String(process.env.APP_VERSION_NAME || '4.1.1').trim();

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

  const LEGACY_REL_PATHS = new Set([
    'anime_ritaj.jpg', 'anime_zain.jpg', 'athlete.jpg', 'buddy.jpg', 'butler_farid.jpg',
    'chef.jpg', 'coach_sakhr.jpg', 'friend_fadi.jpg', 'friend_saad.jpg', 'grand_chef.jpg',
    'homemaker.jpg', 'lolo.jpg', 'noor.jpg', 'pastry.jpg', 'princess_layla.jpg',
    'saver.jpg', 'sheikh.jpg', 'anime_ryu.jpg', 'game_hill.png', 'game_shooter.png',
    'extraction_tower_ui.js', 'moaath_arena_forge_hub.js', 'tower_assets.js', 'tower_board.js',
    'js/arena_worker.js', 'js/game_cyber_shooter.js', 'js/game_hill_drive.js',
    'js/tower_match/arena_worker.js', 'js/tower_match/boss_5_frost.png',
    'js/tower_match/boss_6_shadow.png', 'js/tower_match/boss_7_cyber.png',
    'js/tower_match/boss_8_phoenix.png', 'js/tower_match/boss_9_chrono.png',
    // v2.7.0 (P2-2): Auto-exclude 36 legacy .jpg chars & evil guardians (-6.3 MB APK size!)
    'assets/chars/buddy.jpg',
    'assets/guardians/buddy_evil.jpg',
    'assets/chars/lolo.jpg',
    'assets/guardians/lolo_evil.jpg',
    'assets/chars/noor.jpg',
    'assets/guardians/noor_evil.jpg',
    'assets/chars/chef.jpg',
    'assets/guardians/chef_evil.jpg',
    'assets/chars/pastry.jpg',
    'assets/guardians/pastry_evil.jpg',
    'assets/chars/athlete.jpg',
    'assets/guardians/athlete_evil.jpg',
    'assets/chars/sheikh.jpg',
    'assets/guardians/sheikh_evil.jpg',
    'assets/chars/saver.jpg',
    'assets/guardians/saver_evil.jpg',
    'assets/chars/homemaker.jpg',
    'assets/guardians/homemaker_evil.jpg',
    'assets/chars/coach_sakhr.jpg',
    'assets/guardians/coach_sakhr_evil.jpg',
    'assets/chars/grand_chef.jpg',
    'assets/guardians/grand_chef_evil.jpg',
    'assets/chars/princess_layla.jpg',
    'assets/guardians/princess_layla_evil.jpg',
    'assets/chars/butler_farid.jpg',
    'assets/guardians/butler_farid_evil.jpg',
    'assets/chars/friend_fadi.jpg',
    'assets/guardians/friend_fadi_evil.jpg',
    'assets/chars/anime_zain.jpg',
    'assets/guardians/anime_zain_evil.jpg',
    'assets/chars/anime_ryu.jpg',
    'assets/guardians/anime_ryu_evil.jpg',
    'assets/chars/anime_ritaj.jpg',
    'assets/guardians/anime_ritaj_evil.jpg',
    'assets/chars/friend_saad.jpg',
    'assets/guardians/friend_saad_evil.jpg'
  ]);
  for (const entry of entries) {
    const name = entry.name;
    const srcPath = path.join(src, name);
    const dstPath = path.join(dst, name);
    const relPath = path.relative(ROOT, srcPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(name)) continue;
      copyRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      if (EXCLUDE_FILES.has(name) || LEGACY_REL_PATHS.has(relPath)) continue;
      if (name.endsWith('.zip') || name.endsWith('.apk') || name.endsWith('.keystore') || name.endsWith('.jks')) continue;
      const ext = path.extname(name).toLowerCase();
      if (!ALLOWED_EXTS.has(ext)) continue;
      const st = fs.statSync(srcPath);
      if (st.size <= 2) continue; // skip 1-byte placeholder files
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
const STORE_EDITION = String(process.env.STORE_EDITION || 'direct').trim().toLowerCase() === 'play' ? 'play' : 'direct';
const outIdxPath = path.join(OUT_DIR, 'index.html');
if (fs.existsSync(outIdxPath)) {
  let idxHtml = fs.readFileSync(outIdxPath, 'utf8');
  idxHtml = idxHtml.replace(/__BUILD_STORE_EDITION__/g, STORE_EDITION);
  fs.writeFileSync(outIdxPath, idxHtml, 'utf8');
  console.log(`✅ Stamped STORE_EDITION=${STORE_EDITION} into www/index.html`);
}
console.log(`✅ Prepared www/ bundle cleanly for Anvil Towers v${VERSION_NAME} (#${VERSION_CODE}, edition=${STORE_EDITION})`);
