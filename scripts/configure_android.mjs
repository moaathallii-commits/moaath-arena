import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ANDROID_DIR = path.join(ROOT, 'android');
const APP_DIR = path.join(ANDROID_DIR, 'app');
const VERSION_CODE = Number(process.env.VERSION_CODE || 200);
const VERSION_NAME = process.env.VERSION_NAME || '1.0.0';
const BUILD_FLAVOR = (process.env.BUILD_FLAVOR || 'direct').toLowerCase();
const APP_NAME = 'تطور لانهائي';
const SAFE_ADMOB_TEST_ID = 'ca-app-pub-3940256099942544~3347511713';
const ADMOB_APP_ID = (process.env.ADMOB_APP_ID || '').trim() || SAFE_ADMOB_TEST_ID;

if (!fs.existsSync(APP_DIR)) {
  console.log('[configure_android] android/app not present yet. Skipping.');
  process.exit(0);
}

console.log(`[configure_android] Configuring Android v${VERSION_NAME} (#${VERSION_CODE}) flavor=${BUILD_FLAVOR}`);

// 1. Update build.gradle versionCode & versionName (always >= 200 to prevent INSTALL_FAILED_VERSION_DOWNGRADE)
const gradlePath = path.join(APP_DIR, 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${VERSION_CODE}`);
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${VERSION_NAME}"`);
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log(`[configure_android] Updated build.gradle -> versionCode ${VERSION_CODE}, versionName "${VERSION_NAME}"`);
}

// 2. Update strings.xml app_name
const stringsPath = path.join(APP_DIR, 'src', 'main', 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let xml = fs.readFileSync(stringsPath, 'utf8');
  xml = xml.replace(/<string name="app_name">[^<]*<\/string>/, `<string name="app_name">${APP_NAME}</string>`);
  xml = xml.replace(/<string name="title_activity_main">[^<]*<\/string>/, `<string name="title_activity_main">${APP_NAME}</string>`);
  fs.writeFileSync(stringsPath, xml, 'utf8');
  console.log('[configure_android] Updated strings.xml');
}

// 3. Configure AndroidManifest.xml (portrait lock + safe AdMob meta-data ONLY for play flavor)
const manifestPath = path.join(APP_DIR, 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let mf = fs.readFileSync(manifestPath, 'utf8');
  mf = mf.replace(/\s*<meta-data\s+android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/g, '');
  if (BUILD_FLAVOR === 'play') {
    const metaTag = `\n        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${ADMOB_APP_ID}" />`;
    mf = mf.replace('</application>', `${metaTag}\n    </application>`);
    console.log('[configure_android] Injected AdMob APPLICATION_ID for play flavor');
  } else {
    console.log('[configure_android] Direct flavor: AdMob SDK meta-data omitted safely');
  }
  if (!mf.includes('android:screenOrientation=')) {
    mf = mf.replace(
      'android:name=".MainActivity"',
      'android:name=".MainActivity"\n            android:screenOrientation="portrait"'
    );
  }
  fs.writeFileSync(manifestPath, mf, 'utf8');
}

// 4. Set launch theme colors in colors.xml WITHOUT duplicating ic_launcher_background
const valuesDir = path.join(APP_DIR, 'src', 'main', 'res', 'values');
fs.mkdirSync(valuesDir, { recursive: true });

const colorsPath = path.join(valuesDir, 'colors.xml');
const colorsXml = [
  '<?xml version="1.0" encoding="utf-8"?>',
  '<resources>',
  '    <color name="colorPrimary">#070c18</color>',
  '    <color name="colorPrimaryDark">#070c18</color>',
  '    <color name="colorAccent">#f59e0b</color>',
  '</resources>',
  ''
].join('\n');
fs.writeFileSync(colorsPath, colorsXml, 'utf8');

// Update Capacitor's dedicated ic_launcher_background.xml directly to avoid Duplicate resources error
const launcherBgPath = path.join(valuesDir, 'ic_launcher_background.xml');
const launcherBgXml = [
  '<?xml version="1.0" encoding="utf-8"?>',
  '<resources>',
  '    <color name="ic_launcher_background">#070c18</color>',
  '</resources>',
  ''
].join('\n');
fs.writeFileSync(launcherBgPath, launcherBgXml, 'utf8');
console.log('[configure_android] Updated colors.xml and ic_launcher_background.xml safely');

// 5. Generate Android launcher icons from assets/branding/app_icon_512.png using sharp (if available)
const iconSrc = path.join(ROOT, 'assets', 'branding', 'app_icon_512.png');
if (fs.existsSync(iconSrc)) {
  try {
    const sharpMod = await import('sharp');
    const sharp = sharpMod.default;
    const densities = [
      { dir: 'mipmap-mdpi', size: 48 },
      { dir: 'mipmap-hdpi', size: 72 },
      { dir: 'mipmap-xhdpi', size: 96 },
      { dir: 'mipmap-xxhdpi', size: 144 },
      { dir: 'mipmap-xxxhdpi', size: 192 }
    ];
    for (const d of densities) {
      const outDir = path.join(APP_DIR, 'src', 'main', 'res', d.dir);
      fs.mkdirSync(outDir, { recursive: true });
      await sharp(iconSrc).resize(d.size, d.size).png().toFile(path.join(outDir, 'ic_launcher.png'));
      await sharp(iconSrc).resize(d.size, d.size).png().toFile(path.join(outDir, 'ic_launcher_round.png'));
      await sharp(iconSrc).resize(d.size, d.size).png().toFile(path.join(outDir, 'ic_launcher_foreground.png'));
    }
    console.log('[configure_android] Generated Android launcher icons from assets/branding/app_icon_512.png');
  } catch (err) {
    console.warn('[configure_android] sharp icon resize skipped:', err.message);
  }
} else {
  console.warn('[configure_android] assets/branding/app_icon_512.png not found — using default Capacitor icon.');
}
