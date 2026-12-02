// Moaath Arena — Extraction Tower UI v2.1.5 (Board Vanish Fix + tower_roots_venom Mapping + Clean Extraction)
// 5 Tower Supreme Bosses + Terrifying Final Ultimate Boss + Universal Supreme Guardian Encounter Screen
(function (global) {
  "use strict";

  const LOCAL_SUPREME_BOSSES = {
    tower_flame_ash: {
      id: "boss_supreme_ignarus",
      tower_id: "tower_flame_ash",
      nameAr: "إغناروس — سيد الصهارة والرماد",
      titleAr: "الحارس المطلق لبرج اللهب والرماد",
      threatTier: "SUPREME",
      threatLabelAr: "🔥 زعيم مطلق عنصري",
      element: "fire",
      accentColor: "#f97316",
      mythicWeaponId: "wpn_mythic_inferno",
      mythicWeaponAr: "نصل البركان الخارق",
      portrait: "./assets/tower_match/boss_8_phoenix.png",
      introQuoteAr: "لن يخرج من أتون الرماد إلا من يصمد أمام صهارتي الحارقة!",
      counterTipAr: "استخدم «كاشف القنابل» لتفادي الجمر الموقوت، واكسر درع الرماد بكومبو ×3 أو بـ «نصل البركان الخارق».",
      abilities: [
        { id: "row_scorch", icon: "🔥", tagAr: "حرق الصفوف", nameAr: "موجة الصهارة الحارقة", descAr: "تحرق صفاً كاملاً من المكعبات وتزيد استهلاك متانة السلاح إذا تباطأت في المطابقة." },
        { id: "ember_bombs", icon: "💣", tagAr: "قنابل موقوتة", nameAr: "قنابل الجمر المشتعل", descAr: "تزرع قنابل جمرية على الرقعة تنفجر بعد 3 حركات وتقتطع من مؤقت المعركة." },
        { id: "molten_armor", icon: "🛡️", tagAr: "درع مصهور", nameAr: "درع الرماد الكثيف", descAr: "يمتص 25% من الهجمات العادية ولا يتحطم إلا بكومبو ×3 فأعلى أو ضرر ناري خارق." }
      ]
    },
    tower_frost_storm: {
      id: "boss_supreme_frigor",
      tower_id: "tower_frost_storm",
      nameAr: "فريغور — إمبراطور الصقيع والصاعقة",
      titleAr: "الحارس المطلق لبرج الصقيع والعاصفة",
      threatTier: "SUPREME",
      threatLabelAr: "❄️ زعيم مطلق عنصري",
      element: "ice",
      accentColor: "#38bdf8",
      mythicWeaponId: "wpn_mythic_tempest",
      mythicWeaponAr: "قلب الصقيع الأسطوري",
      portrait: "./assets/tower_match/boss_5_frost.png",
      introQuoteAr: "سأجمّد أنفاسك وأبعثر لوحتك بعاصفة لا تهدأ!",
      counterTipAr: "تسلّح بـ «قارورة الزمن» لتجميد المؤقت أثناء كسر الجليد، و«قلب الصقيع الأسطوري» لإضعاف عاصفته.",
      abilities: [
        { id: "crystal_freeze", icon: "❄️", tagAr: "التجميد", nameAr: "التجميد الكريستالي", descAr: "يجمّد 3 إلى 5 مكعبات عشوائية بطبقة جليدية تمنع تحريكها حتى تُكسر بمطابقة مجاورة." },
        { id: "tempest_shuffle", icon: "🔀", tagAr: "تغيير أماكن المكعبات", nameAr: "دوامة العاصفة المبعثرة", descAr: "تغيّر أماكن المكعبات في عمودين عشوائيين لإرباك خطط الكومبو المتتالي." },
        { id: "storm_drain", icon: "⚡", tagAr: "استنزاف المهارة", nameAr: "صاعقة استنزاف الطاقة", descAr: "تسحب جزءاً من شحن مهارتك الخاصة عند كل حركة ضعيفة." }
      ]
    },
    tower_roots_venom: {
      id: "boss_supreme_miasma",
      tower_id: "tower_roots_venom",
      nameAr: "مياسما — ملكة الجذور والسموم",
      titleAr: "الحارس المطلق لبرج الجذور والسموم",
      threatTier: "SUPREME",
      threatLabelAr: "🌿 زعيم مطلق عنصري",
      element: "poison",
      accentColor: "#22c55e",
      mythicWeaponId: "wpn_mythic_plague",
      mythicWeaponAr: "منجل الجذور الأزلية السامّة",
      portrait: "./assets/tower_match/boss_6_shadow.png",
      introQuoteAr: "جذوري تلتف حول نصلك... وكل ثانية تأخير تُذيب متانتك!",
      counterTipAr: "احتفظ بـ «زيت الصيانة الميداني» لترميم المتانة داخل القتال، وواصل الكومبو ×2 لمنع تجدّد صحتها.",
      abilities: [
        { id: "toxic_decay", icon: "🧪", tagAr: "تآكل المتانة", nameAr: "السم التراكمي الآكل", descAr: "يستنزف متانة سلاحك ويقلّص نقاط الهجمة إذا مرّت 4 ثوانٍ دون مطابقة." },
        { id: "root_entangle", icon: "🌿", tagAr: "تقييد المكعبات", nameAr: "التفاف الجذور الشائكة", descAr: "يقيّد مكعبات الزوايا بجذور سامة لا تنفك إلا بمطابقة رباعية أو تفجير خاص." },
        { id: "bio_regen", icon: "🩸", tagAr: "تجدد الصحة", nameAr: "التجدد الحيوي السام", descAr: "يستعيد الزعيم 8% من صحته إذا مرت حركتان متتاليتان دون تحقيق كومبو ×2 فأعلى." }
      ]
    },
    tower_plague_roots: {
      id: "boss_supreme_miasma",
      tower_id: "tower_plague_roots",
      nameAr: "مياسما — ملكة الجذور والسموم",
      titleAr: "الحارس المطلق لبرج الجذور والسموم",
      threatTier: "SUPREME",
      threatLabelAr: "🌿 زعيم مطلق عنصري",
      element: "poison",
      accentColor: "#22c55e",
      mythicWeaponId: "wpn_mythic_plague",
      mythicWeaponAr: "جذر العالم الخارق",
      portrait: "./assets/tower_match/boss_6_shadow.png",
      introQuoteAr: "جذوري تلتف حول نصلك... وكل ثانية تأخير تُذيب متانتك!",
      counterTipAr: "احتفظ بـ «زيت الصيانة الميداني» لترميم المتانة داخل القتال، وواصل الكومبو ×2 لمنع تجدّد صحتها.",
      abilities: [
        { id: "toxic_decay", icon: "🧪", tagAr: "تآكل المتانة", nameAr: "السم التراكمي الآكل", descAr: "يستنزف متانة سلاحك ويقلّص نقاط الهجمة إذا مرّت 4 ثوانٍ دون مطابقة." },
        { id: "root_entangle", icon: "🌿", tagAr: "تقييد المكعبات", nameAr: "التفاف الجذور الشائكة", descAr: "يقيّد مكعبات الزوايا بجذور سامة لا تنفك إلا بمطابقة رباعية أو تفجير خاص." },
        { id: "bio_regen", icon: "🩸", tagAr: "تجدد الصحة", nameAr: "التجدد الحيوي السام", descAr: "يستعيد الزعيم 8% من صحته إذا مرت حركتان متتاليتان دون تحقيق كومبو ×2 فأعلى." }
      ]
    },
    tower_dawn_eclipse: {
      id: "boss_supreme_solaris",
      tower_id: "tower_dawn_eclipse",
      nameAr: "سولاريس المظلم — حارس الكسوف السماوي",
      titleAr: "الحارس المطلق لبرج الفجر والكسوف",
      threatTier: "SUPREME",
      threatLabelAr: "☀️ زعيم مطلق عنصري",
      element: "light",
      accentColor: "#eab308",
      mythicWeaponId: "wpn_mythic_eclipse",
      mythicWeaponAr: "فجر السماء الأسطوري",
      portrait: "./assets/tower_match/boss_9_chrono.png",
      introQuoteAr: "بين وهج الفجر وعتمة الكسوف... ستضيع رؤيتك وتتبدّل لوحتك!",
      counterTipAr: "استعمل «الشحنة السحرية» لتبديد حجاب الظلام فوراً، و«فجر السماء الأسطوري» لمضاعفة ضرر الكسوف.",
      abilities: [
        { id: "eclipse_veil", icon: "🌑", tagAr: "إخفاء الرؤية", nameAr: "حجاب الكسوف المظلم", descAr: "يغطّي مجموعة من المكعبات بظلال داكنة تخفي ألوانها لثوانٍ معدودة." },
        { id: "orbital_swap", icon: "🔀", tagAr: "تغيير أماكن المكعبات", nameAr: "انقلاب المدار القطبي", descAr: "يعكس أماكن المكعبات قطرياً بعد كل ضربة قوية لإعادة تشكيل الرقعة." },
        { id: "solar_flare", icon: "☀️", tagAr: "توهج مضاد", nameAr: "انفجار التوهج السماوي", descAr: "يُبطل تأثير الهجمات الفردية الضعيفة ويضاعف صعوبة الطابق حتى كسر هالته." }
      ]
    },
    tower_four_legends: {
      id: "boss_final_oblivion",
      tower_id: "tower_four_legends",
      nameAr: "أوبليفيون — الطاغية الأزلي للأساطير الأربعة",
      titleAr: "الزعيم المطلق النهائي — قاهر الأبطال",
      threatTier: "OMEGA_FINAL",
      threatLabelAr: "☠️ زعيم نهائي مرعب (OMEGA)",
      element: "void",
      accentColor: "#ef4444",
      mythicWeaponId: "all_four_mythics",
      mythicWeaponAr: "أحد أسلحة الأساطير الأربعة الخارقة",
      portrait: "./assets/tower_match/boss_7_cyber.png",
      introQuoteAr: "أنا نهاية كل الأساطير... أجمع اللهب والصقيع والسم والكسوف في قبضة العدم! هل تجرؤ على مواجهتي؟",
      counterTipAr: "القتال الأصعب في عالم معاذ! جهّز سلاحاً خارقاً (Mythic) مطوّراً (+7 إلى +10) مع 3 أدوات تكتيكية كاملة (مفتاح الاستخراج + قارورة الزمن + زيت الصيانة).",
      abilities: [
        { id: "reality_shuffle", icon: "🌀", tagAr: "تغيير أماكن المكعبات", nameAr: "تشويه الواقع الكوني", descAr: "يُعيد خلط أماكن مكعبات الرقعة بالكامل بشكل مفاجئ كل 4 حركات لتدمير خططك." },
        { id: "frostburn_lock", icon: "❄️🔥", tagAr: "التجميد والحرق معاً", nameAr: "جحيم الصقيع المزدوج", descAr: "يجمّد 4 مكعبات عشوائية ويحرق صفاً كاملاً في الوقت ذاته لتضييق مساحة المناورة." },
        { id: "eclipse_time_eater", icon: "🌑⏳", tagAr: "إخفاء الرؤية وأكل الزمن", nameAr: "كسوف العدم الملتهم للوقت", descAr: "يحجب ألوان اللوحة مؤقتاً ويقتطع ثانيتين من مؤقت المعركة عند كل حركة بطيئة." },
        { id: "abyssal_corrosion", icon: "☠️", tagAr: "تآكل وتجدد مرعب", nameAr: "لعنة الفناء الأزلي", descAr: "يستنزف متانة سلاحك بسرعة مضاعفة ويستعيد 10% من صحته ما لم تواصل الكومبو ×3!" }
      ]
    }
  };

  const CLASSIC_GUARDIAN_ABILITIES_BY_ELEM = {
    fire: [
      { icon: "🔥", tagAr: "حرق الصفوف", nameAr: "حرق اللهب البركاني", descAr: "يحرق صفاً من المكعبات ويفرض كبح النقاط إلى 50% لحماية الرقم القياسي." },
      { icon: "💣", tagAr: "ضغط حراري", nameAr: "جمر الصمود", descAr: "يزيد صحة الحارس بشكل ضخم ويختبر سرعة الكومبو المتتابع." }
    ],
    frost: [
      { icon: "❄️", tagAr: "التجميد", nameAr: "تجميد الكريستال", descAr: "يجمّد مجموعة من المكعبات على الرقعة حتى تُكسر بمطابقة مجاورة." },
      { icon: "⏳", tagAr: "تباطؤ النقاط", nameAr: "صقيع كبح النقاط (50%)", descAr: "يخفّض كسب النقاط إلى النصف أثناء حضوره المهيب." }
    ],
    shadow: [
      { icon: "🌑", tagAr: "إخفاء الرؤية", nameAr: "عباءة الظلام", descAr: "يُخفي ألوان المكعبات مؤقتاً بضباب ظلامي لإرباك النظر." },
      { icon: "💀", tagAr: "تشتيت الكومبو", nameAr: "ظل العرش", descAr: "يمتص الضربات الضعيفة ويكبح النقاط إلى 50%." }
    ],
    lightning: [
      { icon: "⚡", tagAr: "استنزاف المهارة", nameAr: "صاعقة استنزاف الطاقة", descAr: "يسحب جزءاً من شحن مهارتك الخاصة عند تباطؤ الحركات." },
      { icon: "🔀", tagAr: "تغيير أماكن المكعبات", nameAr: "وميض البعثرة", descAr: "يُحدث تبديلاً سريعاً يعيد ترتيب مسارات المطابقة." }
    ],
    cosmic: [
      { icon: "🌌", tagAr: "تغيير أماكن المكعبات", nameAr: "عاصفة العرش الكونية", descAr: "تقلب الأعمدة وتغيّر أماكن المكعبات فجأة أثناء المواجهة." },
      { icon: "👑", tagAr: "هيبة VIP القصوى", nameAr: "درع الإمبراطور (50%)", descAr: "صحة عملاقة مع كبح النقاط إلى النصف لحماية العرش." }
    ],
    shadow_basic: [
      { icon: "💀", tagAr: "تشتيت الكومبو", nameAr: "ضربة ظل الحارس", descAr: "يُربك سلسلة الكومبو ويكبح كسب النقاط إلى 50% أثناء حضوره." },
      { icon: "🛡️", tagAr: "درع العرش", nameAr: "حصانة الرقم القياسي", descAr: "صحة عالية تتطلب مطابقات متتالية سريعة لإسقاطه." }
    ]
  };


  const TOWER_THEME_MAP = {
    tower_flame_ash:    { label: "🔥 النار والأرض",      border: "#f97316", bg: "linear-gradient(135deg, rgba(154,52,18,0.45), rgba(15,23,42,0.96))", summit: "نصل البركان الخارق" },
    tower_frost_storm:  { label: "❄️ الجليد والبرق",     border: "#38bdf8", bg: "linear-gradient(135deg, rgba(3,105,161,0.45), rgba(15,23,42,0.96))", summit: "قلب الصقيع الأسطوري" },
    tower_roots_venom:  { label: "🌿 الطبيعة والسم",     border: "#22c55e", bg: "linear-gradient(135deg, rgba(21,128,61,0.45), rgba(15,23,42,0.96))", summit: "منجل الجذور الأزلية السامّة" },
    tower_plague_roots: { label: "🌿 الطبيعة والسم",     border: "#22c55e", bg: "linear-gradient(135deg, rgba(21,128,61,0.45), rgba(15,23,42,0.96))", summit: "منجل الجذور الأزلية السامّة" },
    tower_dawn_eclipse: { label: "☀️ الضوء والظلام",     border: "#eab308", bg: "linear-gradient(135deg, rgba(161,98,7,0.45), rgba(15,23,42,0.96))",  summit: "فجر السماء الأسطوري" },
    tower_four_legends: { label: "👑 الأساطير الأربعة",  border: "#ef4444", bg: "linear-gradient(135deg, rgba(153,27,27,0.55), rgba(15,23,42,0.96))", summit: "خزينة الأساطير التراكمية" }
  };

  const GATE_OPTIONS = [
    { id: "bronze", name: "البرونزية", range: "+0 إلى +3", fee: "مجانية / 25", color: "#cd7f32", drops: ["mat_scrap", "mat_steel", "mat_boss_shard"] },
    { id: "silver", name: "الفضية",    range: "+4 إلى +6", fee: "75 عملة",     color: "#cbd5e1", drops: ["mat_steel", "mat_boss_shard", "mat_energy_core", "mat_protect_stone"] },
    { id: "gold",   name: "الذهبية",   range: "+7 إلى +10", fee: "200 عملة",   color: "#facc15", drops: ["mat_boss_shard", "mat_energy_core", "mat_protect_stone", "mat_blueprint"] }
  ];

  function formatCountdown(endsAt) {
    const ms = Math.max(0, Number(endsAt || 0) - Date.now());
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}س ${m}د`;
  }

  const ExtractionTowerUI = {
    selectedWeaponId: "",
    selectedGateId: "bronze",
    selectedToolIds: [],
    useFreeTicket: true,
    _combatState: null,
    _recordSanitizerTimer: null,
    _retreatClickHandler: null,
    _guardianGuardInstalled: false,
    _savedWeeklyRivals: null,
    _savedArenaRecordObj: null,

    getSupremeBossForTower(towerId) {
      const live = global.MoaathForgeHub && global.MoaathForgeHub.liveCatalog && global.MoaathForgeHub.liveCatalog.tower_supreme_bosses;
      return (live && live[towerId]) || LOCAL_SUPREME_BOSSES[towerId] || LOCAL_SUPREME_BOSSES.tower_flame_ash;
    },

    showSupremeBossEncounterModal(boss, { previewOnly = false, onStartBattle = null } = {}) {
      const hub = global.MoaathForgeHub;
      if (!hub || !boss) {
        if (onStartBattle) onStartBattle();
        return;
      }
      const isFinal = boss.threatTier === "OMEGA_FINAL";
      const accent = boss.accentColor || (isFinal ? "#ef4444" : "#f59e0b");
      const abilities = Array.isArray(boss.abilities) ? boss.abilities : [];

      const card = hub.showModal(`
        <div style="${isFinal ? "animation:maOmegaPulse 2.2s ease-in-out infinite;" : ""}border-radius:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
            <span style="font-size:11px;font-weight:900;padding:3px 9px;border-radius:999px;background:${isFinal ? "linear-gradient(135deg,#991b1b,#7c2d12)" : "rgba(15,23,42,0.9)"};border:1px solid ${accent};color:${isFinal ? "#fecaca" : "#fde047"};">${boss.threatLabelAr || "👑 زعيم مطلق"}</span>
            <button type="button" id="ma-boss-close-x" style="padding:3px 9px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
          </div>

          <div style="text-align:center;padding:10px;border-radius:14px;background:radial-gradient(circle at 50% 20%, ${accent}38, #060a16 74%);border:1.5px solid ${accent};margin-bottom:10px;">
            <img src="${boss.portrait || "./assets/tower_match/boss_8_phoenix.png"}" onerror="this.src='./game_tower.png'" style="width:94px;height:94px;object-fit:contain;filter:drop-shadow(0 0 14px ${accent});" />
            <div style="font-size:15.5px;font-weight:900;color:#fff;margin-top:4px;">${boss.nameAr}</div>
            <div style="font-size:11px;color:${accent};font-weight:800;">${boss.titleAr || ""}</div>
            ${boss.introQuoteAr ? `<div style="margin-top:6px;font-size:11px;color:#fef3c7;font-style:italic;background:rgba(2,6,23,0.65);padding:5px 8px;border-radius:8px;">«${boss.introQuoteAr}»</div>` : ""}
          </div>

          <div style="font-size:12px;font-weight:900;color:#fde047;margin-bottom:6px;">⚡ القدرات الخاصة لهذا الحارس المطلق (${abilities.length}):</div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
            ${abilities.map((ab) => `
              <div style="display:flex;align-items:flex-start;gap:8px;padding:7px 9px;border-radius:10px;background:#0b1120;border:1px solid ${accent}55;">
                <div style="font-size:18px;line-height:1.1;flex-shrink:0;">${ab.icon || "⚡"}</div>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;flex-wrap:wrap;">
                    <strong style="font-size:12px;color:#fff;">${ab.nameAr}</strong>
                    <span style="font-size:9.5px;padding:1px 7px;border-radius:999px;background:${accent}24;border:1px solid ${accent}88;color:#fde047;font-weight:800;">${ab.tagAr}</span>
                  </div>
                  <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.5;">${ab.descAr}</div>
                </div>
              </div>
            `).join("")}
          </div>

          ${boss.counterTipAr ? `
            <div style="padding:8px 10px;border-radius:10px;background:rgba(34,197,94,0.12);border:1px solid #22c55e66;font-size:11px;color:#bbf7d0;line-height:1.55;margin-bottom:11px;">
              🧙‍♂️ <b>نصيحة الحداد الأسطوري:</b> ${boss.counterTipAr}
            </div>
          ` : ""}

          ${previewOnly
            ? `<div style="display:flex;flex-direction:column;gap:7px;">
                 <button type="button" id="ma-boss-test-now-btn" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,${isFinal ? "#dc2626,#7f1d1d" : accent + ",#b45309"});color:#fff;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 5px 16px ${accent}55;">🧪 اختبر مواجهة هذا الزعيم فوراً (طابق 5 مجاناً)</button>
                 <button type="button" id="ma-boss-ok-btn" style="width:100%;padding:8px;border:1px solid #475569;border-radius:9px;background:#1e293b;color:#cbd5e1;font-weight:700;font-size:12px;cursor:pointer;">إغلاق</button>
               </div>`
            : `<button type="button" id="ma-boss-fight-btn" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,${isFinal ? "#dc2626,#7f1d1d" : accent + ",#b45309"});color:#fff;font-weight:900;font-size:13.5px;cursor:pointer;box-shadow:0 6px 18px ${accent}55;">⚔️ بدء المواجهة الآن!</button>`}
        </div>
      `);

      const closeFn = () => {
        hub.closeModal();
        if (!previewOnly && onStartBattle) onStartBattle();
      };
      card.querySelector("#ma-boss-close-x").addEventListener("click", closeFn);
      const okBtn = card.querySelector("#ma-boss-ok-btn");
      if (okBtn) okBtn.addEventListener("click", () => hub.closeModal());
      const testBtn = card.querySelector("#ma-boss-test-now-btn");
      if (testBtn) {
        testBtn.addEventListener("click", () => {
          hub.closeModal();
          this.startBossTestBattle(boss.tower_id || "tower_flame_ash");
        });
      }
      const fightBtn = card.querySelector("#ma-boss-fight-btn");
      if (fightBtn) fightBtn.addEventListener("click", closeFn);
    },

    _upgradeClassicGuardianEncounterOnce() {
      const g = global.ArenaGuardian38;
      if (!g || g.__v200AbilityScreenUpgraded || typeof g.showAwakenOverlay !== "function") return;
      g.__v200AbilityScreenUpgraded = true;
      g.showAwakenOverlay = function () {
        if (global.__MOAATH_EXTRACTION_ACTIVE__ || !this.data) return;
        const cid = String(this.data.characterId || "buddy");
        const sk = this.getElementSkill(cid);
        const evilUrl = this.getGuardianPortraitUrl(cid);
        const fallbackUrl = this.getFallbackCharUrl(cid);
        const abilities = CLASSIC_GUARDIAN_ABILITIES_BY_ELEM[sk.elem] || CLASSIC_GUARDIAN_ABILITIES_BY_ELEM.shadow_basic;

        const ov = document.createElement("div");
        ov.id = "supremeGuardianOverlay38";
        ov.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle,rgba(15,23,42,0.88),rgba(2,6,23,0.97));backdrop-filter:blur(6px);direction:rtl;";
        ov.innerHTML = `
          <div style="width:100%;max-width:410px;max-height:88vh;overflow-y:auto;background:linear-gradient(160deg,#180914,#090d1a);border-radius:20px;padding:14px;border:2px solid ${sk.color};box-shadow:0 0 36px ${sk.color}66;color:#f8fafc;">
            <div style="text-align:center;font-size:11px;font-weight:900;color:${sk.color};margin-bottom:4px;">${sk.isVip ? "👑 حارس VIP مطلق" : "⚠️ حارس العرش المطلق"}</div>
            <h3 style="text-align:center;color:#fff;margin:0 0 8px;font-size:16px;">استيقظ الحارس المطلق: ${this.data.name || "حامل الرقم"}!</h3>
            <div style="width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;border:2px solid ${sk.color};margin-bottom:10px;background:#060a16;">
              <img src="${evilUrl}" onerror="this.onerror=null;this.src='${fallbackUrl}';" style="width:100%;height:100%;object-fit:cover;display:block;" />
            </div>
            <div style="font-size:11.5px;font-weight:900;color:#fde047;margin-bottom:6px;">⚡ قدراته الخاصة في هذه المواجهة:</div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
              ${abilities.map((ab) => `
                <div style="display:flex;gap:8px;align-items:flex-start;padding:7px 9px;border-radius:10px;background:rgba(11,17,32,0.9);border:1px solid ${sk.color}55;">
                  <span style="font-size:17px;">${ab.icon}</span>
                  <div>
                    <div style="font-size:11.5px;font-weight:800;color:#fff;">${ab.nameAr} <span style="font-size:9.5px;padding:1px 6px;border-radius:999px;background:${sk.color}28;color:#fde047;">${ab.tagAr}</span></div>
                    <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.45;">${ab.descAr}</div>
                  </div>
                </div>
              `).join("")}
            </div>
            <button type="button" id="closeGuardianOvBtn38" style="width:100%;padding:10px;border:none;border-radius:11px;font-weight:900;background:linear-gradient(135deg,#fde047,#d97706);color:#111827;font-size:13px;cursor:pointer;">⚔️ واجه الحارس وأكمل الصعود</button>
          </div>
        `;
        document.body.appendChild(ov);
        const btn = ov.querySelector("#closeGuardianOvBtn38");
        if (btn) btn.addEventListener("click", () => ov.remove());
        setTimeout(() => { if (ov && ov.parentNode) ov.remove(); }, 5500);
      };
    },

    _disableViolentScreenShakeOnce() {
      if (this._shakeDisabled) return;
      this._shakeDisabled = true;

      const silenceShakeOn = (obj) => {
        if (!obj || typeof obj !== "object") return;
        ["shake", "screenShake", "boardShake", "triggerShake", "shakeBoard", "shakeScreen"].forEach((m) => {
          if (typeof obj[m] === "function" && !obj[m].__maNoShake) {
            const noop = function () {};
            noop.__maNoShake = true;
            obj[m] = noop;
          }
        });
      };

      const applyAll = () => {
        silenceShakeOn(global.ArenaVfxPro81);
        silenceShakeOn(global.TowerWorldclassFx);
        silenceShakeOn(global.TowerCombatPro);
        silenceShakeOn(global.TowerPixiVfx);
        silenceShakeOn(global.TowerPixiVFX);
        silenceShakeOn(global.JuiceVFX);
      };

      applyAll();
      setTimeout(applyAll, 600);
      setTimeout(applyAll, 1800);
    },

    _installSupremeGuardianShieldOnce() {
      this._disableViolentScreenShakeOnce();
      if (this._guardianGuardInstalled) return;
      this._guardianGuardInstalled = true;

      // 1) Guard ArenaGuardian38 (index.html v38 overlay)
      if (global.ArenaGuardian38 && typeof global.ArenaGuardian38.awakenIfReached === "function" && !global.ArenaGuardian38.__extractionGuarded) {
        global.ArenaGuardian38.__extractionGuarded = true;
        const origAwaken = global.ArenaGuardian38.awakenIfReached.bind(global.ArenaGuardian38);
        global.ArenaGuardian38.awakenIfReached = function (...args) {
          if (global.__MOAATH_EXTRACTION_ACTIVE__) return;
          return origAwaken(...args);
        };
      }

      // 2) Surgical guard ONLY for exact Record-Breaker Ceiling/Supreme methods — NEVER touch regular floor guardian/boss HP damage!
      const GameEngineClass = global.MoaathTowerEngine && global.MoaathTowerEngine.TowerEngine;
      if (GameEngineClass && GameEngineClass.prototype) {
        const proto = GameEngineClass.prototype;

        const EXACT_CEILING_METHODS = new Set([
          "checkCeilingGuardian",
          "_checkCeilingGuardian",
          "triggerCeilingGuardian",
          "_triggerCeilingGuardian",
          "spawnCeilingGuardian",
          "_spawnCeilingGuardian",
          "checkSupremeGuardian",
          "_checkSupremeGuardian",
          "triggerSupremeGuardian",
          "_triggerSupremeGuardian",
          "spawnSupremeGuardian",
          "_spawnSupremeGuardian",
          "awakenSupremeGuardian",
          "_awakenSupremeGuardian"
        ]);

        EXACT_CEILING_METHODS.forEach((propName) => {
          const fn = proto[propName];
          if (typeof fn !== "function" || fn.__extractionGuarded) return;
          const wrapped = function (...args) {
            if (global.__MOAATH_EXTRACTION_ACTIVE__) return false;
            return fn.apply(this, args);
          };
          wrapped.__extractionGuarded = true;
          proto[propName] = wrapped;
        });

        // Wrap _emit once: ONLY suppress exact 'ceilingGuardian'/'supremeGuardian' events (never regular floor guardian events!)
        if (!proto.__forgeExtractionHookedV201) {
          proto.__forgeExtractionHookedV201 = true;
          const origEmit = proto._emit;
          proto._emit = function (ev, payload) {
            global.__ACTIVE_TOWER_ENGINE_INSTANCE__ = this;
            if (global.__MOAATH_EXTRACTION_ACTIVE__) {
              if (
                ev === "ceilingGuardian" ||
                ev === "supremeGuardian" ||
                ev === "supremeAwaken" ||
                ev === "supremeRageTriggered" ||
                ev === "supremeRageHazard" ||
                ev === "supremeDefeated"
              ) {
                return;
              }
              // Zero out classic Record-Breaker thresholds cleanly so 999,999,999 never renders
              if (this.opponentTargetScore !== undefined) this.opponentTargetScore = 0;
              if (this.globalRecordScore !== undefined) this.globalRecordScore = 0;
              if (this.nemesisBoss) this.nemesisBoss = null;
              if (this.supremePhase > 0) this.supremePhase = 0;
              if (this.ceilingGuardianActive) this.ceilingGuardianActive = false;
              if (this.supremeGuardianActive) this.supremeGuardianActive = false;
              if (this.supremeActive) this.supremeActive = false;
            }

            const out = origEmit.apply(this, arguments);

            const fc = global.MoaathForgeTowerClient;
            const ui = global.MoaathExtractionTowerUI;
            if (global.__MOAATH_EXTRACTION_ACTIVE__ && ev === "towerBossAbility" && payload) {
              if (ui && ui._combatState) {
                ui._combatState.lastAbilityLabel = payload.label || "";
                ui._renderCombatHud();
              }
              if (global.MoaathForgeHub && payload.label) {
                global.MoaathForgeHub.showToast(payload.label);
              }
            }
            if (global.__MOAATH_EXTRACTION_ACTIVE__ && ui && ui._combatState && (fc && fc.activeRun || ui._combatState.isBossTest)) {
              const fl = Number((payload && (payload.defeatedFloor || payload.newFloor || payload.floor)) || this.floor || ui._combatState.currentFloor || 1);
              if (fl !== ui._combatState.currentFloor) {
                ui._combatState.currentFloor = fl;
                ui._renderCombatHud();
              }

              let completedMilestone = 0;
              if (ev === "bossDecision" && fl >= 5) {
                completedMilestone = Math.floor(fl / 5) * 5;
              } else if (fl > 5) {
                completedMilestone = Math.floor((fl - 1) / 5) * 5;
              }

              if (completedMilestone > ui._combatState.highestDefeatedBossFloor) {
                ui._combatState.highestDefeatedBossFloor = completedMilestone;
              }

              if (completedMilestone >= 5 && completedMilestone > fc.lastReportedCheckpoint) {
                fc.reportCheckpoint(completedMilestone).then((cpRes) => {
                  if (cpRes && cpRes.ok && !cpRes.already_reported) {
                    if (cpRes.durability_lost && ui._combatState) {
                      ui._combatState.durability = Math.max(0, ui._combatState.durability - Number(cpRes.durability_lost));
                    }
                    if (ui._combatState) ui._renderCombatHud();
                    if (cpRes.new_drops && cpRes.new_drops.length && global.__MOAATH_EXTRACTION_ACTIVE__) {
                      const dropNames = cpRes.new_drops.map((d) => `${global.MoaathForgeHub.getItemNameAr(d.item_id)} ×${d.qty}`).join(" • ");
                      global.MoaathForgeHub.showToast(`🎁 طابق ${completedMilestone}: ${dropNames} — اضغط «الانسحاب الآمن» لحفظها!`);
                    }
                  }
                }).catch(() => {});
              }
            }
            return out;
          };
        }
      }
    },

    _removeCombatHud() {
      global.__MOAATH_EXTRACTION_ACTIVE__ = false;
      global.__ACTIVE_TOWER_BOSS_PROFILE__ = null;
      global.__ACTIVE_EXTRACTION_START_FLOOR__ = 1;
      document.body.classList.remove("ma-in-extraction-mode");
      clearInterval(this._recordSanitizerTimer);
      this._recordSanitizerTimer = null;
      if (this._overlayObserver) {
        try { this._overlayObserver.disconnect(); } catch (_) {}
        this._overlayObserver = null;
      }
      if (this._retreatClickHandler) {
        document.removeEventListener("click", this._retreatClickHandler, true);
        this._retreatClickHandler = null;
      }
      if (this._savedWeeklyRivals !== null) {
        global.__WEEKLY_RIVALS_90__ = this._savedWeeklyRivals;
        this._savedWeeklyRivals = null;
      }
      if (this._savedArenaRecordObj !== null && global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.records) {
        global.ArenaApp.profile.records.tower_match = this._savedArenaRecordObj;
        this._savedArenaRecordObj = null;
      }
      document.querySelectorAll("#ma-extraction-hud").forEach((el) => el.remove());
      document.querySelectorAll(".ma-stable-fever-slot").forEach((el) => el.classList.remove("ma-stable-fever-slot"));
      document.querySelectorAll(".ma-ext-hidden").forEach((el) => el.classList.remove("ma-ext-hidden"));
      this._combatState = null;
    },

    _sanitizeExtractionOverlayDom() {
      const overlay = document.getElementById("moaathTowerOverlay");
      if (!overlay || !this._isTowerOverlayOpen()) {
        if (this._combatState && !this._combatState._launching) {
          this._removeCombatHud();
        }
        return;
      }

      overlay.querySelectorAll("div, span, p").forEach((el) => {
        if (el.closest && el.closest("#ma-extraction-hud")) return;
        // Safety guard: NEVER touch the board container, canvas, or any layout wrapper!
        if (el.id === "tmBoard" || el.classList.contains("tm-board-box")) return;
        if (el.querySelector && el.querySelector("#tmBoard, .tm-board-box, canvas")) return;

        const txt = (el.textContent || "").trim();
        if (!txt || txt.length > 85) return;

        // Hide ONLY leaf/pill Record-Breaker chase elements (never containers!)
        if (
          txt.includes("الرقم القياسي") ||
          txt.includes("القياسي:") ||
          txt.includes("999,999") ||
          txt.includes("999999")
        ) {
          if (el.children && el.children.length <= 3 && !el.classList.contains("ma-ext-hidden")) {
            el.classList.add("ma-ext-hidden");
          }
        }
      });

      // Remove any stray Record-Breaker Supreme Guardian overlays if injected externally
      document.querySelectorAll("#supremeGuardianOverlay38, #supremeGuardianHud38, #tm103SupremeModal, #tm103RageCutscene").forEach((el) => el.remove());
    },

    _startInstantOverlaySanitizer() {
      if (this._overlayObserver) {
        try { this._overlayObserver.disconnect(); } catch (_) {}
        this._overlayObserver = null;
      }
      this._sanitizeExtractionOverlayDom();
      const target = document.getElementById("moaathTowerOverlay") || document.body;
      try {
        this._overlayObserver = new MutationObserver(() => {
          if (global.__MOAATH_EXTRACTION_ACTIVE__) {
            this._sanitizeExtractionOverlayDom();
          }
        });
        this._overlayObserver.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
      } catch (_) {}
      // Light fallback check once per second
      clearInterval(this._recordSanitizerTimer);
      this._recordSanitizerTimer = setInterval(() => this._sanitizeExtractionOverlayDom(), 1000);
    },

    _isTowerOverlayOpen() {
      const ov = document.getElementById("moaathTowerOverlay");
      if (!ov) return false;
      if (ov.classList.contains("hidden")) return false;
      const cs = window.getComputedStyle(ov);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity || 1) <= 0.05) return false;
      const rect = ov.getBoundingClientRect();
      return rect.width > 120 && rect.height > 160;
    },

    _renderCombatHud() {
      const cs = this._combatState;
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      if (!cs || !hub || !global.__MOAATH_EXTRACTION_ACTIVE__ || (!this._isTowerOverlayOpen() && !cs._launching)) {
        const stray = document.getElementById("ma-extraction-hud");
        if (stray) stray.remove();
        return;
      }

      const hostOv = document.getElementById("moaathTowerOverlay");
      if (!hostOv) return;
      let hud = document.getElementById("ma-extraction-hud");
      if (!hud) {
        hud = document.createElement("div");
        hud.id = "ma-extraction-hud";
        hud.style.cssText = [
          "position:fixed;left:6px;right:6px;bottom:6px;z-index:2150005;",
          "background:rgba(8,14,28,0.96);border:1.5px solid #f59e0b;border-radius:12px;",
          "padding:5px 9px;color:#f8fafc;direction:rtl;font-family:system-ui,sans-serif;",
          "box-shadow:0 6px 22px rgba(0,0,0,0.85);backdrop-filter:blur(6px);"
        ].join("");
        hostOv.appendChild(hud);
      } else if (hud.parentNode !== hostOv) {
        hostOv.appendChild(hud);
      }

      const pending = (client && client.activeRun && client.activeRun.pending_loot) || [];
      const matsMap = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const pendingVal = pending.reduce((sum, d) => sum + Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 10) * Number(d.qty || 1), 0);
      const curFl = Number(cs.currentFloor || (client && client.activeRun && client.activeRun.start_floor) || 1);
      const nextCheckpoint = Math.max(5, Math.ceil(curFl / 5) * 5);
      const floorsLeft = Math.max(0, nextCheckpoint - curFl);
      const hasLoot = pending.length > 0;
      const bossBeaten = Number(cs.highestDefeatedBossFloor || 0) >= 5;

      const boss = cs.supremeBoss;
      const onBossFloor = curFl % 5 === 0 || (boss && boss.threatTier === "OMEGA_FINAL");
      const bossAbilityLine = cs.lastAbilityLabel
        ? `<div style="font-size:9.5px;color:#fca5a5;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${cs.lastAbilityLabel}</div>`
        : (boss && onBossFloor && Array.isArray(boss.abilities))
          ? `<div style="font-size:9.5px;color:${boss.threatTier === "OMEGA_FINAL" ? "#fca5a5" : "#fdba74"};font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">⚠️ ${boss.nameAr.split("—")[0].trim()}: ${boss.abilities.map((a) => `${a.icon} ${a.tagAr}`).join(" • ")}</div>`
          : "";
      const statusLine = hasLoot
        ? `<div style="font-size:10px;color:#4ade80;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">✅ غنائم معلّقة: ${pending.length} عنصر (~${pendingVal} عملة) • اضغط «انسحاب» لحفظها!</div>${bossAbilityLine}`
        : bossBeaten
          ? `<div style="font-size:10px;color:#38bdf8;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">⏳ جاري تأمين غنائم الطابق ${cs.highestDefeatedBossFloor}... يمكنك الانسحاب بأمان أو الصعود!</div>`
          : `<div style="font-size:10px;color:#fde047;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎯 طابق ${curFl} • اهزم زعيم الطابق ${nextCheckpoint} (${floorsLeft > 0 ? `بقي ${floorsLeft}` : "الآن!"}) للحصول على الغنائم</div>${bossAbilityLine}`;

      const toolsHtml = cs.tools && cs.tools.length ? `
        <div style="display:flex;gap:4px;margin-top:4px;overflow-x:auto;">
          ${cs.tools.map((t) => {
            const left = Number(t.uses_remaining || 0);
            return `
              <button type="button" class="ma-live-tool-btn" data-inst="${t.instance_id}" ${left <= 0 ? "disabled" : ""} style="flex:1;min-width:86px;display:flex;align-items:center;justify-content:center;gap:4px;padding:4px 6px;border-radius:7px;border:1px solid ${left > 0 ? "#38bdf8" : "#334155"};background:${left > 0 ? "#0f172a" : "#020617"};color:${left > 0 ? "#e0f2fe" : "#64748b"};font-size:10px;font-weight:800;cursor:pointer;">
                <img src="${hub.resolveAssetIcon(t.template_id)}" style="width:16px;height:16px;object-fit:contain;" />
                <span>${hub.getItemNameAr(t.template_id).split(" ")[0]} (${left})</span>
              </button>
            `;
          }).join("")}
        </div>
      ` : "";

      hud.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px;">
          <div style="display:flex;align-items:center;gap:5px;min-width:0;">
            <img src="${hub.resolveAssetIcon(cs.weaponTemplateId)}" style="width:18px;height:18px;object-fit:contain;flex-shrink:0;" />
            <span style="font-size:11px;font-weight:900;color:#fbbf24;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${cs.towerName}</span>
          </div>
          <span style="font-size:10.5px;color:${cs.durability < 30 ? "#f87171" : "#86efac"};font-weight:800;white-space:nowrap;">⚔️ +${cs.weaponLvl} • متانة ${cs.durability}%</span>
        </div>
        ${statusLine}
        ${toolsHtml}
      `;

      hud.querySelectorAll(".ma-live-tool-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const tInst = btn.getAttribute("data-inst");
          btn.disabled = true;
          const res = await client.useTool(tInst);
          if (res && res.ok) {
            const usedObj = cs.tools.find((x) => x.instance_id === tInst);
            if (usedObj) usedObj.uses_remaining = Math.max(0, Number(usedObj.uses_remaining || 1) - 1);
            if (res.effect && res.effect.new_durability !== undefined) {
              cs.durability = Number(res.effect.new_durability);
              hub.showToast(`🔧 زيت الصيانة: ارتفعت متانة سلاحك إلى ${cs.durability}%!`);
            } else if (res.status === "extracted") {
              this._removeCombatHud();
              const ov = document.getElementById("moaathTowerOverlay");
              if (ov) ov.style.display = "none";
              await hub.syncLiveData();
              hub.open("towers");
              this.showExtractionSummaryModal({
                extracted: true,
                towerName: cs.towerName,
                highestFloor: curFl,
                loot: res.extracted_loot || [],
                viaInstantKey: true
              });
              return;
            } else {
              const liveEng = global.__ACTIVE_TOWER_ENGINE_INSTANCE__;
              let fxRes = null;
              if (usedObj && liveEng && typeof liveEng.activateExtractionTool === "function") {
                fxRes = liveEng.activateExtractionTool(usedObj.template_id);
                if (fxRes && fxRes.boardAfter && global.TowerPixiBoard99 && typeof global.TowerPixiBoard99.syncSnapshot === "function") {
                  global.TowerPixiBoard99.syncSnapshot(fxRes.boardAfter, { animateNewFromTop: false });
                }
              }
              hub.showToast((fxRes && fxRes.label) || "✨ تم تفعيل الأداة التكتيكية بنجاح!");
            }
            this._renderCombatHud();
          } else {
            hub.showToast((res && res.messageAr) || "تعذّر تفعيل الأداة.", true);
            this._renderCombatHud();
          }
        });
      });
    },

    showExtractionSummaryModal({ extracted, towerName, highestFloor, loot = [], relicSaved = null, viaInstantKey = false, earlyExit = false, timedOut = false }) {
      const hub = global.MoaathForgeHub;
      const matsMap = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const totalVal = loot.reduce((s, d) => {
        if (d.quality === "low_grade") return s;
        return s + Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0) * Number(d.qty || 1);
      }, 0);

      const title = extracted
        ? (viaInstantKey ? "🗝️ استخراج فوري ناجح!" : "🏆 استخراج آمن ناجح!")
        : (earlyExit ? "⚠️ خروج مبكر قبل محطة الغنائم" : (timedOut ? "⏳ انتهى الوقت وسقطت في البرج" : "💀 سقطت داخل البرج"));
      const accent = extracted ? "#22c55e" : (earlyExit ? "#f59e0b" : "#ef4444");

      let bodyHtml = "";
      if (loot.length > 0) {
        bodyHtml = `
          <div style="margin:10px 0;">
            <div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:6px;">🎁 الغنائم المحفوظة في حقيبتك (${loot.length}):</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(115px,1fr));gap:6px;">
              ${loot.map((d) => {
                const isStd = d.quality !== "low_grade";
                const refP = Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0);
                return `
                  <div style="background:#0b1120;border:1px solid ${isStd ? "#f59e0b" : "#475569"};border-radius:9px;padding:7px;text-align:center;">
                    <img src="${hub.resolveAssetIcon(d.item_id)}" style="width:44px;height:44px;object-fit:contain;" />
                    <div style="font-size:11px;font-weight:800;color:#fff;">${hub.getItemNameAr(d.item_id)} ×${d.qty}</div>
                    <div style="font-size:9.5px;color:${isStd ? "#86efac" : "#94a3b8"};">${isStd ? `✦ أصلي (${refP * d.qty} عملة)` : "⚒️ تذكرة (للتصنيع)"}</div>
                  </div>
                `;
              }).join("")}
            </div>
            ${totalVal > 0 ? `<div style="margin-top:8px;padding:7px;border-radius:8px;background:rgba(34,197,94,0.16);border:1px solid #22c55e;color:#86efac;font-size:12px;font-weight:800;text-align:center;">💰 إجمالي قيمة الغنائم الأصلية عند الحداد: ${totalVal.toLocaleString()} عملة</div>` : ""}
          </div>
        `;
      } else if (extracted) {
        bodyHtml = `
          <div style="margin:10px 0;padding:10px;border-radius:10px;background:#0b1120;border:1px solid #22c55e66;font-size:12px;color:#cbd5e1;line-height:1.6;">
            خرجت بأمان من <b>${towerName}</b> عند الطابق <b>${highestFloor}</b>.
          </div>
        `;
      } else {
        bodyHtml = `
          <div style="margin:10px 0;padding:10px;border-radius:10px;background:#0b1120;border:1px solid #334155;font-size:12px;color:#cbd5e1;line-height:1.6;">
            ${earlyExit
              ? `انسحبت عند <b>الطابق ${highestFloor}</b> قبل هزيمة زعيم <b>الطابق 5</b>، لذلك أُغلقت الجولة بدون غنائم. اهزم زعيم الطابق 5 ثم اضغط «الانسحاب الآمن» لحفظ غنائمك!`
              : (timedOut
                ? `انتهى مؤقت المعركة عند <b>الطابق ${highestFloor}</b> قبل الانسحاب الآمن، فاحترقت الغنائم غير المستخرجة.`
                : `أُغلقت الجولة عند <b>الطابق ${highestFloor}</b> واحترقت الغنائم غير المستخرجة.`)}
            ${relicSaved ? `<div style="margin-top:6px;color:#fde047;font-weight:800;">🛡️ أنقذت «تميمة الناجي» لك: ${hub.getItemNameAr(relicSaved.item_id)} ×${relicSaved.qty}!</div>` : ""}
          </div>
        `;
      }

      const card = hub.showModal(`
        <div style="text-align:center;margin-bottom:8px;">
          <div style="font-size:16px;font-weight:900;color:${accent};">${title}</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${towerName} • أعلى طابق: ${highestFloor}</div>
        </div>
        ${bodyHtml}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">
          <button type="button" id="ma-rep-go-towers" style="padding:10px;border:none;border-radius:9px;background:#2563eb;color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;">🗼 العودة للأبراج</button>
          <button type="button" id="ma-rep-go-forge" style="padding:10px;border:none;border-radius:9px;background:#d97706;color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;">⚒️ ورشة الحدادة</button>
        </div>
      `);

      card.querySelector("#ma-rep-go-towers").addEventListener("click", () => hub.closeModal());
      card.querySelector("#ma-rep-go-forge").addEventListener("click", () => {
        hub.closeModal();
        hub.activeTab = "forge";
        hub.renderTab("forge");
      });
    },

    startBossTestBattle(towerId) {
      const hub = global.MoaathForgeHub;
      const boss = this.getSupremeBossForTower(towerId);
      const towers = (global.MoaathForgeTowerClient && global.MoaathForgeTowerClient.getTowers()) || [];
      const tMeta = towers.find((x) => x.id === towerId) || { id: towerId, ar: boss.titleAr || "ساحة اختبار الزعيم" };

      const ownedWeapons = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});
      const chosenWpn = ownedWeapons.find((w) => w.instance_id === this.selectedWeaponId) || ownedWeapons[0] || {
        instance_id: "test_wpn",
        template_id: boss.mythicWeaponId && boss.mythicWeaponId !== "all_four_mythics" ? boss.mythicWeaponId : "wpn_iron_blade",
        upgrade_level: 7,
        durability: 100
      };

      const syntheticRun = {
        run_id: `boss_test_${Date.now()}`,
        tower_id: towerId,
        gate_id: "gold",
        weapon_instance_id: chosenWpn.instance_id,
        weapon_template_id: chosenWpn.template_id,
        equipped_tools: [],
        seed: Math.floor(100000 + Math.random() * 899999),
        start_floor: 5,
        current_checkpoint: 0,
        loot_quality: "low_grade",
        is_boss_test_sandbox: true
      };

      this.launchExtractionGameplay(syntheticRun, tMeta, { isBossTest: true });
    },

    launchExtractionGameplay(run, towerMeta, launchOpts = {}) {
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      if (
        !global.MoaathTowerUI ||
        typeof global.MoaathTowerUI.launch !== "function" ||
        !global.MoaathTowerEngine ||
        !global.MoaathTowerEngine.TowerEngine ||
        !global.MoaathTowerBoard ||
        !global.MoaathTowerBoard.TowerBoard
      ) {
        this._removeCombatHud();
        hub.showToast("⚠️ ملفات محرك البرج غير محدثة في مجلد js/tower_match/ — تأكد من رفع tower_board.js و tower_engine.js داخل js/tower_match/", true);
        return;
      }

      hub.close();
      hub.closeModal();

      // Activate Extraction Mode Shield BEFORE launching TowerUI so Supreme Guardian CANNOT trigger!
      global.__MOAATH_EXTRACTION_ACTIVE__ = true;
      this._installSupremeGuardianShieldOnce();

      if (global.ArenaGuardian38 && typeof global.ArenaGuardian38.resetForSession === "function") {
        global.ArenaGuardian38.resetForSession(null);
      }

      // Temporarily isolate Extraction run from Weekly Rivals ("Alaa") & Record-Breaker threshold ("50")
      this._savedWeeklyRivals = Array.isArray(global.__WEEKLY_RIVALS_90__) ? global.__WEEKLY_RIVALS_90__.slice() : [];
      global.__WEEKLY_RIVALS_90__ = [];
      if (global.ArenaApp) {
        global.ArenaApp._activeArenaMode85 = "extraction";
        if (global.ArenaApp.profile && global.ArenaApp.profile.records && global.ArenaApp.profile.records.tower_match) {
          this._savedArenaRecordObj = global.ArenaApp.profile.records.tower_match;
          global.ArenaApp.profile.records.tower_match = Object.assign({}, this._savedArenaRecordObj, {
            currentRecord: 0,
            holderPhone: ""
          });
        }
      }

      const ownedWeapons = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {};
      const wpnInst = ownedWeapons[run.weapon_instance_id] || {};
      const ownedTools = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.tools) || {};
      const equippedToolsObjs = (run.equipped_tools || [])
        .map((id) => ownedTools[id])
        .filter((t) => t && Number(t.uses_remaining || 0) > 0)
        .map((t) => Object.assign({}, t));

      const activeBossProfile = this.getSupremeBossForTower(run.tower_id);
      global.__ACTIVE_TOWER_BOSS_PROFILE__ = activeBossProfile;
      global.__ACTIVE_EXTRACTION_START_FLOOR__ = Number(run.start_floor || 1);

      this._combatState = {
        towerName: (towerMeta && towerMeta.ar) || run.tower_id,
        supremeBoss: activeBossProfile,
        isBossTest: Boolean(launchOpts && launchOpts.isBossTest || run.is_boss_test_sandbox),
        lastAbilityLabel: "",
        weaponTemplateId: run.weapon_template_id,
        weaponName: hub.getItemNameAr(run.weapon_template_id),
        weaponLvl: Number(wpnInst.upgrade_level || 0),
        durability: Number(wpnInst.durability ?? 100),
        currentFloor: Number(run.start_floor || 1),
        highestDefeatedBossFloor: Number(run.current_checkpoint || 0),
        userClickedRetreat: false,
        _launching: true,
        tools: equippedToolsObjs
      };

      this._retreatClickHandler = (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
        if (!btn) return;
        const txt = (btn.textContent || "").trim();
        if (txt.includes("انسحاب") || txt.includes("الانسحاب الآمن")) {
          if (this._combatState) this._combatState.userClickedRetreat = true;
        }
      };
      document.addEventListener("click", this._retreatClickHandler, true);

      document.body.classList.add("ma-in-extraction-mode");
      const personaId = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.activeCharacterId) || "buddy";

      global.MoaathTowerUI.launch({
        mode: "record",
        arenaMode: "extraction",
        seed: run.seed,
        sessionId: run.run_id,
        personaId,
        startFloor: Number(run.start_floor || 1),
        towerBossProfile: activeBossProfile,
        nemesisBoss: null,
        opponentTargetScore: 0,
        globalRecordScore: 0,
        supremeConfig: { enabled: false, active: false, hp: 0, triggerScore: 0 },
        onComplete: async (summary) => {
          const clickedRetreat = Boolean(this._combatState && this._combatState.userClickedRetreat);
          const trackedFloor = Number((this._combatState && this._combatState.currentFloor) || 1);
          const defeatedBossFl = Number((this._combatState && this._combatState.highestDefeatedBossFloor) || 0);
          const wasBossTest = Boolean(this._combatState && this._combatState.isBossTest);
          this._removeCombatHud();

          const ov = document.getElementById("moaathTowerOverlay");
          if (ov) ov.style.display = "none";
          const legacyRes = document.getElementById("resultOverlay");
          if (legacyRes) legacyRes.classList.add("hidden");

          if (wasBossTest || !client.activeRun) {
            hub.open("towers");
            hub.showToast(wasBossTest ? "🧪 انتهت جولة اختبار الزعيم المطلق!" : "✅ تم إنهاء الجولة.");
            return { ok: true, won: true, message: "انتهى اختبار الزعيم المطلق" };
          }

          hub.showToast("⏳ جاري تأمين واستخراج غنائمك من الخادم...");

          const highestFloor = Math.max(Number((summary && summary.highestFloor) || 1), trackedFloor, defeatedBossFl);
          const floorsCleared = Number((summary && summary.floorsCleared) || 0);
          const bossesDefeated = Number((summary && summary.bossesDefeated) || 0);
          // Read summary.endReason (emitted by TowerEngine) AND summary.reason
          const reason = String((summary && (summary.endReason || summary.reason)) || "").toLowerCase();
          const isExplicitRetreat = Boolean(
            reason.includes("retreat") ||
            reason.includes("extract") ||
            clickedRetreat ||
            (summary && (summary.retreated || summary.safeRetreat))
          );
          const timedOut = Boolean(
            !isExplicitRetreat &&
            (reason.includes("time") || (summary && summary.timeLeftSec !== undefined && Number(summary.timeLeftSec) <= 0))
          );
          const defeated = Boolean(!isExplicitRetreat && (reason.includes("defeat") || reason.includes("fail") || reason.includes("loss") || timedOut));
          const retreatedSafely = Boolean(!defeated && isExplicitRetreat);

          // Wait for any in-flight checkpoint call from Floor 5/10/... FIRST!
          await client.waitPendingCheckpoints();

          // Determine highest 5-floor milestone cleared
          const clearedMilestone = Math.max(
            Math.floor(Math.max(floorsCleared, highestFloor - 1) / 5) * 5,
            defeatedBossFl,
            bossesDefeated * 5
          );

          let cpRes = null;
          if (retreatedSafely && clearedMilestone >= 5 && client.lastReportedCheckpoint < clearedMilestone) {
            cpRes = await client.reportCheckpoint(clearedMilestone).catch(() => null);
            // Retry once after a brief pause if server speed guard or transient network error blocked first attempt
            if (cpRes && !cpRes.ok && client.lastReportedCheckpoint < clearedMilestone) {
              await new Promise((r) => setTimeout(r, 1500));
              cpRes = await client.reportCheckpoint(clearedMilestone).catch(() => null);
            }
          }

          let finalRes = null;
          if (retreatedSafely && client.lastReportedCheckpoint >= 5) {
            finalRes = await client.extractRun();
          } else {
            finalRes = await client.failRun();
            if (retreatedSafely && clearedMilestone >= 5 && cpRes && cpRes.messageAr) {
              hub.showToast(`⚠️ تعذّر تأكيد الطابق ${clearedMilestone}: ${cpRes.messageAr}`, true);
            }
          }

          await hub.syncLiveData();
          if (global.ArenaApp && typeof global.ArenaApp.syncProfile === "function") {
            global.ArenaApp.syncProfile().catch(() => {});
          }

          const isExtracted = Boolean(finalRes && finalRes.status === "extracted");
          hub.open("towers");
          this.showExtractionSummaryModal({
            extracted: isExtracted,
            towerName: (towerMeta && towerMeta.ar) || "البرج",
            highestFloor,
            loot: (finalRes && finalRes.extracted_loot) || [],
            relicSaved: (finalRes && finalRes.relic_saved_item) || null,
            earlyExit: !isExtracted && retreatedSafely && clearedMilestone < 5,
            timedOut: !isExtracted && timedOut
          });

          return { ok: true, won: isExtracted, message: isExtracted ? "استخراج ناجح" : "انتهت الجولة" };
        }
      });

      // Render HUD immediately AFTER MoaathTowerUI.launch() mounts #moaathTowerOverlay
      this._renderCombatHud();
      this._startInstantOverlaySanitizer();
      setTimeout(() => {
        if (this._combatState) {
          this._renderCombatHud();
          this._sanitizeExtractionOverlayDom();
        }
      }, 180);
      setTimeout(() => {
        if (this._combatState) {
          this._combatState._launching = false;
          if (!this._isTowerOverlayOpen()) this._removeCombatHud();
          else {
            this._renderCombatHud();
            this._sanitizeExtractionOverlayDom();
          }
        }
      }, 700);
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      if (!host || !hub || !client) return;

      const towers = client.getTowers();
      const ownedWeapons = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});
      const ownedTools = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.tools) || {})
        .filter((t) => {
          const meta = hub.liveCatalog && hub.liveCatalog.limited_tools && hub.liveCatalog.limited_tools[t.template_id];
          return Number(t.uses_remaining || 0) > 0 && (!meta || meta.usableIn === "tower_run");
        });
      const liveWeapons = (hub.liveCatalog && hub.liveCatalog.weapons) || {};
      const liveMats = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const releases = (hub.liveCatalog && hub.liveCatalog.catalog_releases && hub.liveCatalog.catalog_releases.towers) || {};
      const isSandbox = Boolean(hub.playerState && hub.playerState.is_sandbox);
      const tickets = (hub.playerState && hub.playerState.daily_tickets) || { used: 0, max: 2, remaining: 2 };
      const activeRun = client.activeRun;
      const pools = (client.poolsData && client.poolsData.pools) || {};
      const fourTreasury = (client.poolsData && client.poolsData.four_legends_treasury) || { pool_amount: 0 };

      if (!this.selectedWeaponId && ownedWeapons.length) {
        this.selectedWeaponId = ownedWeapons[0].instance_id;
      }
      if (tickets.remaining <= 0) this.useFreeTicket = false;
      this.selectedToolIds = this.selectedToolIds.filter((id) => ownedTools.some((t) => t.instance_id === id));

      const activeGateObj = GATE_OPTIONS.find((g) => g.id === this.selectedGateId) || GATE_OPTIONS[0];
      const lootPreviewChips = activeGateObj.drops.map((mId) => {
        const m = liveMats[mId] || {};
        return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:8px;background:rgba(2,6,23,0.75);border:1px solid #334155;font-size:10.5px;color:#e2e8f0;">
          <img src="${hub.resolveAssetIcon(mId)}" style="width:18px;height:18px;object-fit:contain;" />
          <span>${m.ar || mId}</span>
          <b style="color:#fde047;">🪙${m.refPrice || 0}</b>
        </span>`;
      }).join("");

      const activeRunHtml = activeRun ? `
        <div class="ma-hub-card" style="border-color:#22c55e;background:rgba(20,83,45,0.28);">
          <div style="font-weight:800;color:#4ade80;margin-bottom:4px;">⚡ لديك جولة نشطة داخل البرج</div>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">البوابة: ${activeRun.gate_id} | آخر نقطة حفظ: طابق ${activeRun.current_checkpoint || activeRun.start_floor}</div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="ma-resume-btn" style="flex:1;padding:8px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">▶️ متابعة اللعب</button>
            <button type="button" id="ma-extract-btn" style="flex:1;padding:8px;border:none;border-radius:8px;background:#059669;color:#fff;font-weight:700;cursor:pointer;">🛡️ استخراج</button>
            <button type="button" id="ma-fail-btn" style="padding:8px 10px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">إنهاء</button>
          </div>
        </div>
      ` : "";

      const toolsBeltHtml = ownedTools.length ? `
        <div style="margin-top:8px;">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:4px;">3. حزام الأدوات التكتيكية للقتال (اختر حتى 3 أدوات):</div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;">
            ${ownedTools.map((t) => {
              const sel = this.selectedToolIds.includes(t.instance_id);
              return `
                <button type="button" class="ma-tool-pick" data-inst="${t.instance_id}" style="flex:0 0 auto;display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:9px;border:1.5px solid ${sel ? "#38bdf8" : "#334155"};background:${sel ? "rgba(56,189,248,0.16)" : "#0b1120"};color:#fff;font-size:11px;cursor:pointer;">
                  <img src="${hub.resolveAssetIcon(t.template_id)}" style="width:20px;height:20px;object-fit:contain;" />
                  <span>${hub.getItemNameAr(t.template_id)} (${t.uses_remaining})</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      host.innerHTML = `
        ${activeRunHtml}
        <div class="ma-hub-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="margin:0;color:#38bdf8;font-size:14px;">⚔️ تجهيز العتاد والبوابة</h3>
            <span style="font-size:11px;padding:3px 8px;border-radius:999px;background:#0b1120;border:1px solid #f59e0b;color:#fde047;">🎫 تذاكر مجانية: ${tickets.remaining}/${tickets.max}</span>
          </div>

          <div style="font-size:11px;color:#94a3b8;margin-bottom:5px;">1. اختر سلاحك المجهّز:</div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;">
            ${ownedWeapons.length ? ownedWeapons.map((ow) => {
              const tpl = liveWeapons[ow.template_id] || {};
              const nm = tpl.ar || ow.template_id;
              const sel = ow.instance_id === this.selectedWeaponId;
              return `
                <button type="button" class="ma-wpn-pick" data-inst="${ow.instance_id}" style="flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;border:1.5px solid ${sel ? "#facc15" : "#334155"};background:${sel ? "rgba(250,204,21,0.14)" : "#0b1120"};color:#fff;cursor:pointer;">
                  <img src="${hub.resolveAssetIcon(ow.template_id)}" style="width:28px;height:28px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                  <div style="text-align:right;">
                    <div style="font-size:11px;font-weight:800;">${nm} (+${ow.upgrade_level || 0})</div>
                    <div style="font-size:10px;color:${(ow.durability ?? 100) < 30 ? "#f87171" : "#4ade80"};">متانة ${ow.durability ?? 100}%</div>
                  </div>
                </button>
              `;
            }).join("") : `<div style="font-size:12px;color:#f87171;">لا يوجد سلاح مملوك بعد.</div>`}
          </div>

          <div style="font-size:11px;color:#94a3b8;margin-bottom:5px;">2. اختر البوابة:</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
            ${GATE_OPTIONS.map((g) => {
              const sel = g.id === this.selectedGateId;
              return `
                <button type="button" class="ma-gate-pick" data-gate="${g.id}" style="padding:7px 4px;border-radius:10px;border:1.5px solid ${sel ? g.color : "#334155"};background:${sel ? "rgba(56,189,248,0.14)" : "#0b1120"};color:#fff;cursor:pointer;text-align:center;">
                  <div style="font-size:12px;font-weight:800;color:${g.color};">${g.name}</div>
                  <div style="font-size:10px;color:#cbd5e1;">${g.range}</div>
                  <div style="font-size:10px;color:#94a3b8;">${g.fee}</div>
                </button>
              `;
            }).join("")}
          </div>

          <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:${tickets.remaining > 0 ? "#fde047" : "#64748b"};cursor:pointer;background:#0b1120;padding:7px 9px;border-radius:8px;border:1px solid #1e293b;">
            <input type="checkbox" id="ma-free-ticket-chk" ${this.useFreeTicket && tickets.remaining > 0 ? "checked" : ""} ${tickets.remaining <= 0 ? "disabled" : ""} style="width:auto;" />
            <span>استخدام تذكرة يومية مجانية (خامات تدريب للتصنيع — الدخول المدفوع يمنح خامات أصلية قابلة للبيع)</span>
          </label>

          ${toolsBeltHtml}
        </div>

        <div class="ma-panel" dir="rtl">
          <h3 style="margin:0 0 10px;color:#38bdf8;font-size:15px;">🗼 الأبراج الخمسة — نظام الاستخراج (حتى الطابق 500)</h3>
          <div style="display:flex;flex-direction:column;gap:11px;">
            ${towers.map((t) => {
              const theme = TOWER_THEME_MAP[t.id] || { label: "⚡ برج عنصري", border: "#38bdf8", bg: "#0f172a", summit: "مخطط خارق" };
              const name = t.ar || t.nameAr || t.id;
              const liveStatus = (releases[t.id] && releases[t.id].status) || t.defaultStatus || "available";
              const isLocked = liveStatus !== "available" && !isSandbox;
              const isFour = t.type === "four_legends";
              const poolInfo = pools[t.id];
              const activePoolAmt = poolInfo ? Number(poolInfo.remaining_loot_pool || 0) : 100;
              const poolBadge = isFour
                ? `👑 خزينة الأساطير: ${Number(fourTreasury.pool_amount || 0).toLocaleString()} عملة`
                : poolInfo
                  ? `💎 وعاء الـ 6 ساعات الحالي: <b style="color:#fde047;">${activePoolAmt.toLocaleString()} عملة</b> • ⏳ ${formatCountdown(poolInfo.window_ends_at)}`
                  : `💎 وعاء الـ 6 ساعات الحالي: <b style="color:#fde047;">100 عملة</b>`;

              const cpMap = (hub.playerState && hub.playerState.checkpoints && hub.playerState.checkpoints[t.id]) || {};
              const unlockedCps = Object.keys(cpMap).map(Number).filter((n) => n > 0).sort((a, b) => a - b);

              return `
                <div style="background:${theme.bg};border:1.5px solid ${isLocked ? "#334155" : theme.border};border-radius:15px;padding:12px;opacity:${isLocked ? "0.75" : "1"};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <div style="font-weight:900;color:#f8fafc;font-size:14.5px;">${name}</div>
                    <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.88);border:1px solid ${theme.border};color:#f8fafc;">${theme.label}</span>
                  </div>
                  <div style="font-size:11.5px;color:#e2e8f0;margin:6px 0;">${poolBadge}</div>

                  <div style="margin:7px 0;">
                    <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">🎁 الغنائم المتوقعة (${activeGateObj.name}) وقيمتها عند الحداد:</div>
                    <div style="display:flex;flex-wrap:wrap;gap:4px;">${lootPreviewChips}</div>
                    <div style="font-size:10px;color:#c084fc;margin-top:5px;">👑 جائزة قمة الطابق 500: <b>${theme.summit}</b></div>
                  </div>
                  ${(() => {
                    const sb = this.getSupremeBossForTower(t.id);
                    const abTags = (sb.abilities || []).map((a) => `${a.icon} ${a.tagAr}`).join(" • ");
                    return `
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin:6px 0;padding:7px 9px;border-radius:10px;background:rgba(2,6,23,0.75);border:1px solid ${sb.accentColor}66;">
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:11px;font-weight:900;color:${sb.threatTier === "OMEGA_FINAL" ? "#fca5a5" : "#fde047"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${sb.threatTier === "OMEGA_FINAL" ? "☠️" : "👑"} ${sb.nameAr}</div>
                          <div style="font-size:9.5px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${abTags}</div>
                        </div>
                        <button type="button" class="ma-boss-preview-btn" data-tid="${t.id}" style="flex-shrink:0;padding:5px 8px;border-radius:8px;border:1px solid ${sb.accentColor};background:rgba(15,23,42,0.92);color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">👁️ القدرات</button>
                      </div>
                    `;
                  })()}

                  ${unlockedCps.length && !isLocked ? `
                    <div style="font-size:10.5px;color:#86efac;margin:5px 0;">🚩 محطات حفظ مفتوحة: طابق ${unlockedCps.join(" • ")}</div>
                  ` : ""}

                  ${isLocked
                    ? `<div style="padding:8px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px dashed #64748b;color:#94a3b8;font-size:12px;font-weight:700;text-align:center;">🔒 يُفتح في الموسم القادم</div>`
                    : `<button type="button" data-tower="${t.id}" class="ma-tower-start-btn" style="width:100%;margin-top:6px;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg, ${theme.border}, #1d4ed8);color:#fff;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.4);">⚔️ دخول ${name} واللعب الآن</button>`}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      host.querySelectorAll(".ma-wpn-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.selectedWeaponId = b.getAttribute("data-inst");
          this.mount(containerId);
        });
      });
      host.querySelectorAll(".ma-gate-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.selectedGateId = b.getAttribute("data-gate");
          if (this.selectedGateId !== "bronze") this.useFreeTicket = false;
          this.mount(containerId);
        });
      });
      host.querySelectorAll(".ma-tool-pick").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.getAttribute("data-inst");
          if (this.selectedToolIds.includes(id)) {
            this.selectedToolIds = this.selectedToolIds.filter((x) => x !== id);
          } else if (this.selectedToolIds.length < 3) {
            this.selectedToolIds.push(id);
          } else {
            hub.showToast("يمكنك تجهيز 3 أدوات كحد أقصى في الجولة الواحدة.", true);
          }
          this.mount(containerId);
        });
      });
      const freeChk = host.querySelector("#ma-free-ticket-chk");
      if (freeChk) {
        freeChk.addEventListener("change", () => {
          this.useFreeTicket = Boolean(freeChk.checked);
          if (this.useFreeTicket) this.selectedGateId = "bronze";
          this.mount(containerId);
        });
      }

      const resBtn = host.querySelector("#ma-resume-btn");
      if (resBtn && activeRun) {
        resBtn.addEventListener("click", () => {
          const tMeta = towers.find((x) => x.id === activeRun.tower_id);
          this.launchExtractionGameplay(activeRun, tMeta);
        });
      }
      const exBtn = host.querySelector("#ma-extract-btn");
      if (exBtn) {
        exBtn.addEventListener("click", async () => {
          const res = await client.extractRun();
          global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
        });
      }
      const flBtn = host.querySelector("#ma-fail-btn");
      if (flBtn) {
        flBtn.addEventListener("click", async () => {
          const res = await client.failRun();
          global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
        });
      }

      host.querySelectorAll(".ma-tower-start-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const towerId = btn.getAttribute("data-tower");
          const tMeta = towers.find((x) => x.id === towerId);
          btn.disabled = true;
          btn.textContent = "⏳ جاري فتح بوابة البرج...";
          const res = await client.startRun({
            towerId,
            gateId: this.selectedGateId,
            weaponInstanceId: this.selectedWeaponId,
            startFloor: 1,
            useFreeTicket: this.useFreeTicket && this.selectedGateId === "bronze",
            equippedTools: this.selectedToolIds
          });
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          if (res && res.ok && res.run) {
            await hub.syncLiveData();
            const towerBoss = this.getSupremeBossForTower(towerId);
            this.showSupremeBossEncounterModal(towerBoss, {
              previewOnly: false,
              onStartBattle: () => this.launchExtractionGameplay(res.run, tMeta)
            });
          } else {
            btn.disabled = false;
            btn.textContent = `⚔️ دخول ${(tMeta && tMeta.ar) || "البرج"} واللعب الآن`;
            global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
          }
        });
      });

      this._upgradeClassicGuardianEncounterOnce();
      host.querySelectorAll(".ma-boss-preview-btn").forEach((b) => {
        b.addEventListener("click", () => {
          const boss = this.getSupremeBossForTower(b.getAttribute("data-tid"));
          this.showSupremeBossEncounterModal(boss, { previewOnly: true });
        });
      });

      if (!client.poolsData) {
        client.fetchPools().then((pRes) => {
          if (pRes && pRes.ok && hub.activeTab === "towers") this.mount(containerId);
        });
      }
    }
  };

  global.MoaathExtractionTowerUI = ExtractionTowerUI;
  setTimeout(() => {
    try {
      ExtractionTowerUI._upgradeClassicGuardianEncounterOnce();
      ExtractionTowerUI._disableViolentScreenShakeOnce();
    } catch (_) {}
  }, 1000);
})(typeof window !== "undefined" ? window : globalThis);
