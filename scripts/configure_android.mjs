/**
 * Moaath Arena — Post-Sync Android Native Project Configurator
 * يضبط: اتجاه الشاشة الطولي، تسريع GPU الكامل، ألوان الإقلاع الداكنة (#070c18)،
 * versionCode / versionName، وتوقيع Release Keystore التلقائي عند توفر أسرار GitHub.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VERSION_CODE = Math.max(1, parseInt(process.env.APP_VERSION_CODE || '151', 10) || 96);
const VERSION_NAME = String(process.env.APP_VERSION_NAME || '3.2.1').trim();
const HAS_RELEASE_SIGNING = Boolean(process.env.ANDROID_KEYSTORE_PATH && process.env.ANDROID_KEYSTORE_PASSWORD && process.env.ANDROID_KEY_ALIAS);

const manifestPath = path.join(ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, 'utf8');
  if (!xml.includes('android.permission.POST_NOTIFICATIONS')) {
    xml = xml.replace('<application', '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application');
  }
  if (!xml.includes('android:hardwareAccelerated')) {
    xml = xml.replace('<application', '<application\n        android:hardwareAccelerated="true"');
  }
  if (!xml.includes('android:screenOrientation')) {
    xml = xml.replace(
      'android:name=".MainActivity"',
      'android:name=".MainActivity"\n            android:screenOrientation="portrait"'
    );
  }
  fs.writeFileSync(manifestPath, xml, 'utf8');
  console.log('✅ Updated AndroidManifest.xml (portrait + GPU hardware acceleration)');
}

const gradlePath = path.join(ROOT, 'android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gr = fs.readFileSync(gradlePath, 'utf8');
  gr = gr.replace(/versionCode\s+\d+/, `versionCode ${VERSION_CODE}`);
  gr = gr.replace(/versionName\s+"[^"]+"/, `versionName "${VERSION_NAME}"`);

  if (HAS_RELEASE_SIGNING && !gr.includes('signingConfigs {')) {
    const signingBlock = `
    signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD") ?: System.getenv("ANDROID_KEYSTORE_PASSWORD")
        }
    }
    buildTypes {`;
    gr = gr.replace('    buildTypes {', signingBlock);
    gr = gr.replace(
      'release {\n',
      'release {\n            signingConfig signingConfigs.release\n'
    );
  }
  fs.writeFileSync(gradlePath, gr, 'utf8');
  console.log(`✅ Updated build.gradle (v${VERSION_NAME} / code ${VERSION_CODE} / releaseSigning=${HAS_RELEASE_SIGNING})`);
}

const valuesDir = path.join(ROOT, 'android', 'app', 'src', 'main', 'res', 'values');
if (fs.existsSync(valuesDir)) {
  const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#070c18</color>
    <color name="colorPrimaryDark">#050914</color>
    <color name="colorAccent">#facc15</color>
    <color name="splashBg">#070c18</color>
</resources>
`;
  fs.writeFileSync(path.join(valuesDir, 'colors.xml'), colorsXml, 'utf8');

  const stylesPath = path.join(valuesDir, 'styles.xml');
  if (fs.existsSync(stylesPath)) {
    let stXml = fs.readFileSync(stylesPath, 'utf8');
    const darkItems = '\n        <item name="android:windowBackground">@color/splashBg</item>\n        <item name="android:statusBarColor">@color/colorPrimaryDark</item>\n        <item name="android:navigationBarColor">@color/colorPrimaryDark</item>';
    stXml = stXml.replace(
      /(<style\s+name="AppTheme\.NoActionBar(?:Launch)?"[^>]*>)/g,
      (m) => m.includes('android:windowBackground') ? m : `${m}${darkItems}`
    );
    fs.writeFileSync(stylesPath, stXml, 'utf8');
  }
  console.log('✅ Applied dark royal #070c18 native launch colors');
}
