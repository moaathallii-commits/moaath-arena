حزمة التحديث IE_Patch_v2.0.5 (Build #215) — مستودع moaath-arena
====================================================================

التعديلات المشمولة في هذه الحزمة:
1) تفعيل تركيب مجسمات الأسلحة ثلاثية الأبعاد (.glb) على سقف السيارة (الأساسي) وعلى الجانبين (الأسلحة الجانبية) مع تعديل اتجاهها للأمام (-Z) وضبط ارتفاع الفوّهة تلقائياً.
2) تعديل اتجاه الدرون ثلاثي الأبعاد (rotY = Math.PI) لتتجه فوهتاه نحو الأمام وتفعيل إطلاقه في معاينة الكراج.
3) ربط صور المقذوفات الـ 20 (assets/sprites/projectiles/*.webp) داخل محرك Vfx3D بنظام Zero-Allocation Pool مع محاذاة زاوية الطيران ودوران المقذوفات الدائرية.
4) تحديث scripts/prepare_www.mjs ليدعم جميع الفئات الـ 7 (بما فيها weapons وsupports وraid_bosses) ويفلتر تلقائياً ملفات الـ .glb المكسوّة الحقيقية فقط (مع استبعاد الـ 99 ملفاً القديمة غير المكسوّة ومجلد car الزائد من بناء التطبيق لتقليص حجم الـ APK بنحو 40 MB).
5) ترقية رقم الإصدار إلى v2.0.5 (Build #215) وتحديث Service Worker.
6) تضمين المجسمات المضغوطة والمسمّاة بدقة + ملفي VFX الناقصين في assets/sprites/vfx/.

مسارات الرفع الدقيقة داخل جذر مستودع moaath-arena:
- js/engine3d/model_loader.js
- js/engine3d/vehicle_3d_factory.js
- js/engine3d/vfx_3d.js
- js/engine3d/hangar_3d.js
- js/engine3d/game_3d.js
- js/config/build_meta.js
- scripts/prepare_www.mjs
- sw.js
- .github/workflows/deploy-beta-preview.yml
- .github/workflows/build-android-apk.yml
- assets/models/manifest.json
- assets/models/cars/car_std_01.glb
- assets/models/drones/drn_std_01.glb
- assets/models/weapons/wpn_pri_std_01.glb
- assets/sprites/vfx/vfx_leg_cyber_wings.webp
- assets/sprites/vfx/vfx_leg_cosmic_aura.webp

ملاحظة تنظيف اختيارية في GitHub:
- يمكنك حذف المجلد الزائد assets/models/car/ وملف assets/models/weapons/wpn_pri_01.glb القديم لاحقاً (مع العلم أن prepare_www.mjs الجديد يتجاهل مجلد car تلقائياً عند البناء).
