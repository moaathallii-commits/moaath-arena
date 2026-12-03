/**
 * Anvil Towers (أبراج السندان) — Automated Web & Android Capacitor Branding Script
 * Run inside GitHub Actions before `./gradlew assembleRelease`:
 *   node scripts/apply_anvil_branding.mjs
 *
 * Updates:
 * - capacitor.config.json appName -> "أبراج السندان"
 * - android/app/src/main/res/values/strings.xml -> app_name & title_activity_main = "أبراج السندان"
 * - android/app/src/main/res/mipmap-* launcher icons from assets/branding/anvil_towers_icon_1024.png
 * - manifest.json name/short_name/icons if present
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const APP_NAME_AR = 'أبراج السندان';
const APP_NAME_FULL = 'أبراج السندان — Anvil Towers';
const ICON_SRC = path.join(ROOT, 'assets', 'branding', 'anvil_towers_icon_1024.png');

// 1. Update capacitor.config.json (keeps appId intact so existing installs update cleanly!)
const capPath = path.join(ROOT, 'capacitor.config.json');
if (fs.existsSync(capPath)) {
  try {
    const cfg = JSON.parse(fs.readFileSync(capPath, 'utf8'));
    cfg.appName = APP_NAME_AR;
    fs.writeFileSync(capPath, JSON.stringify(cfg, null, 2), 'utf8');
    console.log('✅ Updated capacitor.config.json appName ->', APP_NAME_AR);
  } catch (e) {
    console.warn('⚠️ Failed to update capacitor.config.json:', e.message);
  }
}

// 2. Update manifest.json if present
const mfPath = path.join(ROOT, 'manifest.json');
if (fs.existsSync(mfPath)) {
  try {
    const mf = JSON.parse(fs.readFileSync(mfPath, 'utf8'));
    mf.name = APP_NAME_FULL;
    mf.short_name = APP_NAME_AR;
    mf.icons = [
      { src: './assets/branding/anvil_towers_icon_192.png', sizes: '192x192', type: 'image/png' },
      { src: './assets/branding/anvil_towers_icon_512.png', sizes: '512x512', type: 'image/png' }
    ];
    fs.writeFileSync(mfPath, JSON.stringify(mf, null, 2), 'utf8');
    console.log('✅ Updated manifest.json ->', APP_NAME_FULL);
  } catch (e) {
    console.warn('⚠️ Failed to update manifest.json:', e.message);
  }
}

// 3. Update Android strings.xml
const stringsPath = path.join(ROOT, 'android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let xml = fs.readFileSync(stringsPath, 'utf8');
  xml = xml.replace(/<string name="app_name">[^<]*<\/string>/g, `<string name="app_name">${APP_NAME_AR}</string>`);
  xml = xml.replace(/<string name="title_activity_main">[^<]*<\/string>/g, `<string name="title_activity_main">${APP_NAME_AR}</string>`);
  fs.writeFileSync(stringsPath, xml, 'utf8');
  console.log('✅ Updated Android strings.xml ->', APP_NAME_AR);
}

// 4. Replace Android mipmap launcher icons (uses ImageMagick `convert` or Python Pillow in GitHub Actions Ubuntu runner)
const resDir = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
if (fs.existsSync(resDir) && fs.existsSync(ICON_SRC)) {
  const sizes = {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192
  };
  let resizedVia = '';
  for (const [folder, px] of Object.entries(sizes)) {
    const outDir = path.join(resDir, folder);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    for (const fileName of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
      const target = path.join(outDir, fileName);
      try {
        execSync(`python3 -c "from PIL import Image; im=Image.open('${ICON_SRC}'); im.resize((${px},${px}), Image.LANCZOS).save('${target}')"`, { stdio: 'ignore' });
        resizedVia = 'python3+Pillow';
      } catch (_) {
        try {
          execSync(`convert "${ICON_SRC}" -resize ${px}x${px} "${target}"`, { stdio: 'ignore' });
          resizedVia = 'ImageMagick';
        } catch (_) {
          fs.copyFileSync(ICON_SRC, target);
          resizedVia = 'direct-copy';
        }
      }
    }
  }
  // Remove adaptive XML wrappers if they override our clean full-art icon with white background
  const anydpi = path.join(resDir, 'mipmap-anydpi-v26');
  if (fs.existsSync(anydpi)) {
    fs.rmSync(anydpi, { recursive: true, force: true });
  }
  console.log(`✅ Installed Anvil Towers Android launcher icons across all mipmap densities (${resizedVia}).`);
}
