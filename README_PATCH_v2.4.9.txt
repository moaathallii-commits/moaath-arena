حزمة v2.4.9 (Build #235 — النسخة المصحّحة والمطابقة 100% لملفات v2.4.8)
=======================================================================
- تصحيح جميع النقاط الـ 10 التي توقّف عندها السكربت السابق بسبب اختلاف بعض أسماء الدوال والمسافات المحاذاة في v2.4.8:
  1) registry.js: مطابقة getMaxCampaignStage() وتحديثها إلى STAGES_PER_CHAPTER = 7.
  2) story_ui.js + story_lore.js + v249_evolution.css: مطابقة كاملة مع #modal-story-briefing و CHAPTER_LORE_25 و SAGA_ARCS و BOOK_TWO_TEASER.
  3) i18n.js + vfx_3d.js + catalog.js + game_3d.js + app_ui.js: مطابقة دقيقة لكل سطر + ترقية replaceFlex لتجاوز المسافات المجدولة.
