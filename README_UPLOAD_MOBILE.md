# تطور لانهائي (Infinite Evolution) — حزمة المرحلة 1 (`v1.0.0` • `#200`)

## خطوات الرفع السريعة إلى GitHub من الهاتف
1. **مرة واحدة فقط (مجلد الأصول):** فك ضغط `assets.zip` وارفع مجلد `assets/` بالكامل إلى جذر المستودع `moaath-arena/assets/`.
2. **رفع كود المرحلة 1:** فك ضغط `RELEASE_IE_V100_b200.zip` وارفع جميع الملفات والمجلدات مع استبدال القديم (`.github/workflows/`، `scripts/`، `worker/`، `css/`، `js/`، `index.html`، `manifest.json`، `sw.js`، `package.json`، `capacitor.config.json`، `wrangler.toml`).
3. **التشغيل التلقائي في GitHub Actions:**
   - `Deploy Unified Worker` سينشر الخادم السحابي الموحد ومجدول منتصف الليل (`0 21 * * *` = 12:00 ليلاً بتوقيت سوريا).
   - `Deploy Web Beta Preview` سينشر معاينة فورية للمتصفح.
   - `Build Infinite Evolution Android APK/AAB` سيبني `InfiniteEvolution-v1.0.0-b200-direct.apk` بترقيم `versionCode: 200`.

## اختبار نافذة الإحالة (12:00 ليلاً) فوراً
- من داخل تبويب **الإحالة** اضغط زر **«معاينة نافذة الاستلام»** لتجربة العداد المتحرك وتناثر العملات والصوت الاحتفالي.
- ولاختبار التسليم الحقيقي من الخادم قبل منتصف الليل، أرسل طلب `POST /api/admin/referral/settle-now` مع هيدر `X-Admin-Pass` وجسم `{"includeToday": true}`.
