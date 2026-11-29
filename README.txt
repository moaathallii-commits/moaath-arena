حزمة بناء Capacitor APK الكاملة مع GitHub Actions والمُحدّث الداخلي (v96)
==========================================================================
محتويات الحزمة المدقّقة آلياً (12 ملفاً):

أولاً — تحديث السيرفر (Cloudflare Worker):
1) worker/arena_worker.js  --> انسخ والصق في Cloudflare Worker (moaath-arena-worker) ثم Save & Deploy
   - إضافة نقطة /public/app-version وحفظ إعدادات إصدار التطبيق (appRelease) للمُحدّث الداخلي.

ثانياً — ملفات التطبيق والواجهة (ترفع على مستودع moaath-arena في GitHub):
2) index.html + admin.html + sw.js  --> ارفع في الجذر الرئيسي للمستودع
   - تعطيل تسجيل Service Worker داخل الـ APK الأصلي لمنع تعارض الكاش المحلي + تسريع العدّاد إلى 680ms.
   - إضافة بطاقة «📱 تحديثات تطبيق الأندرويد (APK In-App Updater)» في لوحة الإدارة (تبويب المتجر والرسوم).
3) js/arena_apk_updater.js (جديد) + js/tower_combat_pro.js + js/tower_engine_smooth.js  --> ارفع داخل مجلد js/
   - المُحدّث الداخلي + دعم زر الرجوع الأصلي في أندرويد + Native Haptics + إخفاء لافتات القتال خلف نافذة الزعيم.

ثالثاً — ملفات بناء Capacitor APK السحابي عبر GitHub Actions (ارفعها في نفس المسارات):
4) package.json + capacitor.config.json  --> في الجذر الرئيسي للمستودع
5) scripts/prepare_www.mjs + scripts/configure_android.mjs  --> داخل مجلد scripts/
6) .github/workflows/build-android-apk.yml  --> داخل مجلد .github/workflows/

خطوات استخراج ملف MoaathArena-v1.0.0.apk من الهاتف خلال دقيقتين:
1. افتح مستودع moaath-arena على GitHub -> تبويب Actions.
2. اختر «Build Moaath Arena Android APK» من القائمة -> اضغط «Run workflow».
3. اترك القيم الافتراضية (version_name: 1.0.0 و version_code: 96) واضغط Run workflow الأخضر.
4. بعد ~دقيقتين ستجد ملف MoaathArena-v1.0.0.apk جاهزاً للتحميل من قسم Releases في مستودعك ومشاركته مباشرة عبر واتساب!

ملاحظة التوقيع الدائم (للتحديث فوق النسخة السابقة بسلاسة بدون حذف البيانات):
لإنشاء مفتاح توقيع دائم مرة واحدة:
  keytool -genkey -v -keystore moaath-release.keystore -alias moaath -keyalg RSA -keysize 2048 -validity 10000
ثم حوّله إلى Base64 وأضف في GitHub Repo -> Settings -> Secrets -> Actions:
  ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD
