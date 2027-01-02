import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ANDROID_DIR = path.join(ROOT, 'android');
const APP_DIR = path.join(ANDROID_DIR, 'app');
const MIN_VC = 617;
const envVc = Number(process.env.VERSION_CODE || 0);
const VERSION_CODE = envVc >= MIN_VC ? envVc : MIN_VC;
const VERSION_NAME = (envVc >= MIN_VC && process.env.VERSION_NAME) ? process.env.VERSION_NAME : '6.0.17';
const BUILD_FLAVOR = (process.env.BUILD_FLAVOR || 'direct').toLowerCase();
const APP_NAME = 'تطور لانهائي';
const SAFE_ADMOB_TEST_ID = 'ca-app-pub-3940256099942544~3347511713';
const ADMOB_APP_ID = (process.env.ADMOB_APP_ID || '').trim() || SAFE_ADMOB_TEST_ID;

if (!fs.existsSync(APP_DIR)) {
  console.log('[configure_android] android/app not present yet. Skipping.');
  process.exit(0);
}

console.log(`[configure_android] Configuring Android v${VERSION_NAME} (#${VERSION_CODE}) flavor=${BUILD_FLAVOR}`);

const gradlePath = path.join(APP_DIR, 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${VERSION_CODE}`);
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${VERSION_NAME}"`);
  // v3.0.0 (#300): Permanent Release Keystore auto-wiring for GitHub Actions & local Release builds
  const ksB64 = (process.env.ANDROID_KEYSTORE_BASE64 || '').trim();
  const ksFile = path.join(APP_DIR, 'ie-release-v3.keystore');
  if (ksB64) {
    fs.writeFileSync(ksFile, Buffer.from(ksB64, 'base64'));
    console.log('[configure_android] Decoded Release Keystore -> android/app/ie-release-v3.keystore');
  }
  if (fs.existsSync(ksFile) && !gradle.includes('ie-release-v3.keystore')) {
    const signingSnippet = `
    signingConfigs {
        release {
            storeFile file("ie-release-v3.keystore")
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD") ?: ""
            keyAlias System.getenv("ANDROID_KEY_ALIAS") ?: "ie_release_key"
            keyPassword System.getenv("ANDROID_KEY_PASSWORD") ?: ""
        }
    }
    buildTypes {`;
    if (/buildTypes\s*\{/.test(gradle)) {
      gradle = gradle.replace(/buildTypes\s*\{/, signingSnippet);
      gradle = gradle.replace(/(release\s*\{)/, 'gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${VERSION_NAME}"`);\n            signingConfig signingConfigs.release');
      console.log('[configure_android] Injected permanent signingConfigs.release into android/app/build.gradle');
    }
  }
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log(`[configure_android] Updated build.gradle -> versionCode ${VERSION_CODE}, versionName "${VERSION_NAME}"`);
}

const stringsPath = path.join(APP_DIR, 'src', 'main', 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let xml = fs.readFileSync(stringsPath, 'utf8');
  xml = xml.replace(/<string name="app_name">[^<]*<\/string>/, `<string name="app_name">${APP_NAME}</string>`);
  xml = xml.replace(/<string name="title_activity_main">[^<]*<\/string>/, `<string name="title_activity_main">${APP_NAME}</string>`);
  fs.writeFileSync(stringsPath, xml, 'utf8');
}

const manifestPath = path.join(APP_DIR, 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let mf = fs.readFileSync(manifestPath, 'utf8');
  mf = mf.replace(/\s*<meta-data\s+android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/g, '');
  if (BUILD_FLAVOR === 'play') {
    const metaTag = `\n    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${ADMOB_APP_ID}" />`;
    mf = mf.replace('</application>', `${metaTag}\n  </application>`);
  }
  if (!mf.includes('android:screenOrientation=')) {
    mf = mf.replace(
      'android:name=".MainActivity"',
      'android:name=".MainActivity"\n            android:screenOrientation="portrait"'
    );
  }
  fs.writeFileSync(manifestPath, mf, 'utf8');
}

const valuesDir = path.join(APP_DIR, 'src', 'main', 'res', 'values');
fs.mkdirSync(valuesDir, { recursive: true });

fs.writeFileSync(path.join(valuesDir, 'colors.xml'), [
  '<?xml version="1.0" encoding="utf-8"?>',
  '<resources>',
  '    <color name="colorPrimary">#070c18</color>',
  '    <color name="colorPrimaryDark">#070c18</color>',
  '    <color name="colorAccent">#f59e0b</color>',
  '</resources>',
  ''
].join('\n'), 'utf8');

fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'), [
  '<?xml version="1.0" encoding="utf-8"?>',
  '<resources>',
  '    <color name="ic_launcher_background">#070c18</color>',
  '</resources>',
  ''
].join('\n'), 'utf8');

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
    console.log('[configure_android] Generated Android launcher icons.');
  } catch (err) {
    console.warn('[configure_android] sharp icon resize skipped:', err.message);
  }
}


// v4.7.1: Inject Android Sticky Immersive Mode (hides bottom navigation & status bars during play)
const mainActPath = path.join(APP_DIR, 'src', 'main', 'java', 'com', 'moaath', 'arena', 'MainActivity.java');
if (fs.existsSync(mainActPath)) {
  const immersiveJava = [
    'package com.moaath.arena;',
    '',
    'import android.os.Bundle;',
    'import android.view.View;',
    'import androidx.core.view.WindowCompat;',
    'import androidx.core.view.WindowInsetsCompat;',
    'import androidx.core.view.WindowInsetsControllerCompat;',
    'import com.getcapacitor.BridgeActivity;',
    '',
    'public class MainActivity extends BridgeActivity {',
    '    @Override',
    '    protected void onCreate(Bundle savedInstanceState) {',
    '        super.onCreate(savedInstanceState);',
    '        applyImmersiveMode();',
    '    }',
    '',
    '    @Override',
    '    public void onWindowFocusChanged(boolean hasFocus) {',
    '        super.onWindowFocusChanged(hasFocus);',
    '        if (hasFocus) {',
    '            applyImmersiveMode();',
    '        }',
    '    }',
    '',
    '    private void applyImmersiveMode() {',
    '        try {',
    '            WindowCompat.setDecorFitsSystemWindows(getWindow(), false);',
    '            View decor = getWindow().getDecorView();',
    '            WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(getWindow(), decor);',
    '            controller.hide(WindowInsetsCompat.Type.systemBars());',
    '            controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);',
    '        } catch (Exception ignored) {',
    '        }',
    '    }',
    '}',
    ''
  ].join('\n');
  fs.writeFileSync(mainActPath, immersiveJava, 'utf8');
  console.log('[configure_android] Enabled Sticky Immersive Mode in MainActivity.java');
}
