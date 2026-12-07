// Moaath Arena — Extraction Tower UI v2.4.2 (Anvil Towers — 4-Tier Boss Hierarchy 100/200/300/400/500 + Zero-Flash Extraction)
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
      counterTipAr: "تسلّح بـ «إكسير الصهر الفائق» وواصل الكومبو ×2 لمنع تجدّد صحتها وإذابة درعها.",
      abilities: [
        { id: "toxic_decay", icon: "🧪", tagAr: "حرق وتأخير الوقت", nameAr: "السم التراكمي الآكل", descAr: "يحرق صفاً من المكعبات ويضغط على وقتك ويقلّص نقاط الهجمة إذا مرّت 4 ثوانٍ دون مطابقة." },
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
      counterTipAr: "تسلّح بـ «إكسير الصهر الفائق» وواصل الكومبو ×2 لمنع تجدّد صحتها وإذابة درعها.",
      abilities: [
        { id: "toxic_decay", icon: "🧪", tagAr: "حرق وتأخير الوقت", nameAr: "السم التراكمي الآكل", descAr: "يحرق صفاً من المكعبات ويضغط على وقتك ويقلّص نقاط الهجمة إذا مرّت 4 ثوانٍ دون مطابقة." },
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
        { id: "abyssal_corrosion", icon: "☠️", tagAr: "تآكل وتجدد مرعب", nameAr: "لعنة الفناء الأزلي", descAr: "يستنزف وقتك بسرعة مضاعفة ويستعيد 10% من صحته ما لم تواصل الكومبو ×3!" }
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
    { id: "bronze",       name: "الرماد والحديد",  range: "برج 1 (1–500)", fee: "5 سبيكة / 3 مجاني", color: "#f97316", drops: ["mat_scrap", "mat_steel", "mat_crude_oil", "mat_volcanic_ash"] },
    { id: "silver",       name: "الصقيع الساكن",   range: "برج 2 (1–500)", fee: "15 سبيكة / 20 🔥",  color: "#38bdf8", drops: ["mat_frost_shard", "mat_steel", "mat_energy_core", "mat_boss_shard"] },
    { id: "gold",         name: "العاصفة المسنّنة", range: "برج 3 (1–500)", fee: "40 سبيكة",          color: "#22c55e", drops: ["mat_storm_crystal", "mat_chrono_gears", "mat_boss_shard", "mat_blueprint"] },
    { id: "eclipse",      name: "السموم والكسوف",  range: "برج 4 (1–500)", fee: "100 سبيكة",         color: "#a855f7", drops: ["mat_crimson_venom", "mat_eclipse_dust", "mat_molten_obsidian", "mat_blank_rune"] },
    { id: "four_legends", name: "السندان المطلق",  range: "برج 5 (1–500)", fee: "250 سبيكة",         color: "#facc15", drops: ["mat_anvil_essence", "mat_guardian_heart", "mat_goron_blueprint", "mat_mythic_blueprint"] }
  ];

  function formatCountdown(endsAt) {
    const ms = Math.max(0, Number(endsAt || 0) - Date.now());
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}س ${m}د`;
  }


  const ABILITY_META_MAP = {
    row_scorch:         { id: "row_scorch",         icon: "🔥",  tagAr: "حرق الصفوف",         nameAr: "موجة الصهارة الحارقة",      descAr: "تحرق صفاً كاملاً من المكعبات وتزيد استهلاك متانة السلاح إذا تباطأت في المطابقة." },
    ember_bombs:        { id: "ember_bombs",        icon: "💣",  tagAr: "قنابل موقوتة",       nameAr: "قنابل الجمر المشتعل",       descAr: "تزرع قنابل جمرية على الرقعة تنفجر بعد 3 حركات وتقتطع من مؤقت المعركة." },
    molten_armor:       { id: "molten_armor",       icon: "🛡️",  tagAr: "درع مصهور",          nameAr: "درع الرماد الكثيف",         descAr: "يقفل مكعبات الرقعة ويحصّن الزعيم ضد الضربات العادية الضعيفة." },
    crystal_freeze:     { id: "crystal_freeze",     icon: "❄️",  tagAr: "التجميد",            nameAr: "التجميد الكريستالي",        descAr: "يجمّد 3 إلى 4 مكعبات عشوائية بطبقة جليدية تمنع تحريكها حتى تُكسر بمطابقة مجاورة." },
    tempest_shuffle:    { id: "tempest_shuffle",    icon: "🔀",  tagAr: "تغيير أماكن المكعبات", nameAr: "دوامة العاصفة المبعثرة",   descAr: "تبدّل أماكن المكعبات في عمودين عشوائيين لإرباك خطط الكومبو المتتالي." },
    storm_drain:        { id: "storm_drain",        icon: "⚡",  tagAr: "استنزاف المهارة",    nameAr: "صاعقة استنزاف الطاقة",      descAr: "تسحب 18% من شحن مهارتك الخاصة وتقفل مكعباً على الرقعة." },
    toxic_decay:        { id: "toxic_decay",        icon: "🧪",  tagAr: "تآكل وحرق",          nameAr: "السم التراكمي الآكل",       descAr: "يحرق صفاً من الرقعة ويضغط على متانة سلاحك أثناء المعركة." },
    root_entangle:      { id: "root_entangle",      icon: "🌿",  tagAr: "تقييد وتجميد",       nameAr: "التفاف الجذور الشائكة",     descAr: "يقيّد مكعبات الرقعة بطبقتين من العوائق لا تنفك إلا بمطابقات متتالية." },
    bio_regen:          { id: "bio_regen",          icon: "🩸",  tagAr: "تجدد الصحة",         nameAr: "التجدد الحيوي السام",       descAr: "يستعيد الزعيم 8% من صحته عند إطلاق الهجمة ما لم تسقطه سريعاً." },
    eclipse_veil:       { id: "eclipse_veil",       icon: "🌑",  tagAr: "إخفاء الألوان",      nameAr: "حجاب الكسوف المظلم",        descAr: "يغطّي 6 مكعبات بظلال داكنة تخفي ألوانها تماماً لـ 3 حركات." },
    orbital_swap:       { id: "orbital_swap",       icon: "🔀",  tagAr: "تبديل قطري",         nameAr: "انقلاب المدار القطبي",      descAr: "يعكس أماكن المكعبات قطرياً عبر الرقعة لإعادة تشكيل المسارات." },
    solar_flare:        { id: "solar_flare",        icon: "☀️",  tagAr: "توهج وبعثرة",        nameAr: "انفجار التوهج السماوي",     descAr: "يخفي ألوان مكعبات ويبدّل الأعمدة في لحظة واحدة." },
    reality_shuffle:    { id: "reality_shuffle",    icon: "🌀",  tagAr: "خلط الرقعة كاملة",   nameAr: "تشويه الواقع الكوني",       descAr: "يعيد خلط مكعبات الرقعة بالكامل بشكل مفاجئ لتدمير خططك." },
    frostburn_lock:     { id: "frostburn_lock",     icon: "❄️🔥", tagAr: "التجميد والحرق معاً", nameAr: "جحيم الصقيع المزدوج",      descAr: "يجمّد 4 مكعبات ويحرق صفاً كاملاً في الوقت ذاته." },
    eclipse_time_eater: { id: "eclipse_time_eater", icon: "🌑⏳", tagAr: "إخفاء وأكل الزمن",   nameAr: "كسوف العدم الملتهم للوقت",  descAr: "يخفي ألوان 6 مكعبات ويقتطع ثانيتين من مؤقت المعركة." },
    abyssal_corrosion:  { id: "abyssal_corrosion",  icon: "☠️",  tagAr: "تجدّد وتجميد مزدوج", nameAr: "لعنة الفناء الأزلي",        descAr: "يستعيد 8% من صحته ويجمّد مكعبين بطبقتي جليد." }
  };

  const LOCAL_CENTURY_HIERARCHY = {
    tower_flame_ash: {
      100: { id: "c100_caligor", floor: 100, nameAr: "كاليغور — حارس الجمر الموقوت", titleAr: "حارس المئوية الأولى (ط100)", accentColor: "#fb923c", portrait: "./assets/tower_match/boss_2_golem.png", abilities: ["ember_bombs"], counterTipAr: "فكّك القنابل الجمرية سريعاً أو استخدم أداة «كاشف ومُبطل القنابل»." },
      200: { id: "c200_vulcanus", floor: 200, nameAr: "فولكانوس — سادن الصهارة", titleAr: "حارس المئوية الثانية (ط200)", accentColor: "#f97316", portrait: "./assets/tower_match/boss_4_titan.png", abilities: ["row_scorch"], counterTipAr: "احمل «زيت الصيانة الميداني» لتحافظ على متانة سلاحك أمام موجات الصهارة." },
      300: { id: "c300_ashen", floor: 300, nameAr: "أشين — قائد درع الرماد", titleAr: "حارس المئوية الثالثة (ط300)", accentColor: "#ea580c", portrait: "./assets/tower_match/boss_3_dragon.png", abilities: ["row_scorch", "molten_armor"], counterTipAr: "اعتمد على كومبو ×3 لتحطيم درع الرماد وإزالة الأقفال." },
      400: { id: "c400_solvar", floor: 400, nameAr: "سولفار — نذير البركان", titleAr: "حارس المئوية الرابعة (ط400)", accentColor: "#dc2626", portrait: "./assets/tower_match/boss_8_phoenix.png", abilities: ["row_scorch", "ember_bombs", "tempest_shuffle"], counterTipAr: "الاختبار الأخير قبل إغناروس — جهّز سلاحاً مطوّراً (+7) وأدواتك الثلاث." }
    },
    tower_frost_storm: {
      100: { id: "c100_glacius", floor: 100, nameAr: "غلاسيوس — سادن الصقيع", titleAr: "حارس المئوية الأولى (ط100)", accentColor: "#38bdf8", portrait: "./assets/tower_match/boss_5_frost.png", abilities: ["crystal_freeze"], counterTipAr: "طابق المكعبات المجاورة للجليد لتكسيره فوراً." },
      200: { id: "c200_zephyra", floor: 200, nameAr: "زيفير — مبعثر العاصفة", titleAr: "حارس المئوية الثانية (ط200)", accentColor: "#0ea5e9", portrait: "./assets/tower_match/boss_2_golem.png", abilities: ["tempest_shuffle"], counterTipAr: "انتبه لتبديل الأعمدة واستثمر القطع الخاصة فور ظهورها." },
      300: { id: "c300_voltar", floor: 300, nameAr: "فولتار — سارق الصواعق", titleAr: "حارس المئوية الثالثة (ط300)", accentColor: "#2563eb", portrait: "./assets/tower_match/boss_4_titan.png", abilities: ["crystal_freeze", "storm_drain"], counterTipAr: "احمل «الشحنة السحرية» لتعويض استنزاف طاقة مهارتك." },
      400: { id: "c400_boreas", floor: 400, nameAr: "بورياس — عاصفة القطب", titleAr: "حارس المئوية الرابعة (ط400)", accentColor: "#1d4ed8", portrait: "./assets/tower_match/boss_5_frost.png", abilities: ["crystal_freeze", "tempest_shuffle", "storm_drain"], counterTipAr: "استعمل «قارورة تجميد الزمن» لوقف عاصفة القطب 6 ثوانٍ." }
    },
    tower_roots_venom: {
      100: { id: "c100_thorn", floor: 100, nameAr: "ثورن — حارس الأشواك", titleAr: "حارس المئوية الأولى (ط100)", accentColor: "#4ade80", portrait: "./assets/tower_match/boss_3_dragon.png", abilities: ["root_entangle"], counterTipAr: "اصنع قنابل 3×3 لتفكيك الجذور المقيدة دفعة واحدة." },
      200: { id: "c200_venomax", floor: 200, nameAr: "فينوماكس — نافث التآكل", titleAr: "حارس المئوية الثانية (ط200)", accentColor: "#22c55e", portrait: "./assets/tower_match/boss_6_shadow.png", abilities: ["toxic_decay"], counterTipAr: "لا تبطئ المطابقات أمام السم التراكمي واحتفظ بزيت الصيانة." },
      300: { id: "c300_sylva", floor: 300, nameAr: "سيلفا — أم الجذور الحية", titleAr: "حارس المئوية الثالثة (ط300)", accentColor: "#16a34a", portrait: "./assets/tower_match/boss_6_shadow.png", abilities: ["root_entangle", "bio_regen"], counterTipAr: "اضغط بكومبو متواصل حتى لا تستعيد صحتها الحيوية." },
      400: { id: "c400_blight", floor: 400, nameAr: "بلايت — آفة الغابة العظمى", titleAr: "حارس المئوية الرابعة (ط400)", accentColor: "#15803d", portrait: "./assets/tower_match/boss_6_shadow.png", abilities: ["toxic_decay", "root_entangle", "bio_regen"], counterTipAr: "امزج الضربات الحرجة بالسيوف مع أدوات الصيانة والزمن." }
    },
    tower_dawn_eclipse: {
      100: { id: "c100_umbra", floor: 100, nameAr: "أومبرا — ظل الغسق", titleAr: "حارس المئوية الأولى (ط100)", accentColor: "#facc15", portrait: "./assets/tower_match/boss_9_chrono.png", abilities: ["eclipse_veil"], counterTipAr: "أداة «كاشف القنابل» تزيل حجاب الظلام عن المكعبات المخفية فوراً!" },
      200: { id: "c200_orbis", floor: 200, nameAr: "أوربيس — قالب المدارات", titleAr: "حارس المئوية الثانية (ط200)", accentColor: "#eab308", portrait: "./assets/tower_match/boss_7_cyber.png", abilities: ["orbital_swap"], counterTipAr: "راقب الانقلاب القطري للرقعة واقتنص الكومبو الفوري." },
      300: { id: "c300_helios", floor: 300, nameAr: "هيليوس المنطفئ — وهج الكسوف", titleAr: "حارس المئوية الثالثة (ط300)", accentColor: "#ca8a04", portrait: "./assets/tower_match/boss_9_chrono.png", abilities: ["eclipse_veil", "solar_flare"], counterTipAr: "استعمل الشحنة السحرية لكسر هالته المعمية." },
      400: { id: "c400_astron", floor: 400, nameAr: "أسترون — سادن الأفق المظلم", titleAr: "حارس المئوية الرابعة (ط400)", accentColor: "#a16207", portrait: "./assets/tower_match/boss_9_chrono.png", abilities: ["eclipse_veil", "orbital_swap", "solar_flare"], counterTipAr: "الاختبار النهائي قبل سولاريس المظلم عند الطابق 500." }
    },
    tower_four_legends: {
      100: { id: "c100_echo_flame", floor: 100, nameAr: "صدى اللهب الأزلي", titleAr: "حارس المئوية الأولى (ط100)", accentColor: "#f97316", portrait: "./assets/tower_match/boss_8_phoenix.png", abilities: ["row_scorch", "ember_bombs"], counterTipAr: "صدى إغناروس — تفكيك القنابل الجمرية أولوية قصوى." },
      200: { id: "c200_echo_frost", floor: 200, nameAr: "صدى الصقيع الأزلي", titleAr: "حارس المئوية الثانية (ط200)", accentColor: "#38bdf8", portrait: "./assets/tower_match/boss_5_frost.png", abilities: ["crystal_freeze", "tempest_shuffle"], counterTipAr: "صدى فريغور — جهّز قارورة الزمن لكسر التجميد والعاصفة." },
      300: { id: "c300_echo_venom", floor: 300, nameAr: "صدى السموم الأزلية", titleAr: "حارس المئوية الثالثة (ط300)", accentColor: "#22c55e", portrait: "./assets/tower_match/boss_6_shadow.png", abilities: ["toxic_decay", "root_entangle", "bio_regen"], counterTipAr: "صدى مياسما — حافظ على المتانة والكومبو المتواصل." },
      400: { id: "c400_echo_eclipse", floor: 400, nameAr: "صدى الكسوف الأزلي", titleAr: "حارس المئوية الرابعة (ط400)", accentColor: "#eab308", portrait: "./assets/tower_match/boss_9_chrono.png", abilities: ["eclipse_veil", "orbital_swap", "solar_flare"], counterTipAr: "صدى سولاريس — آخر عقبة قبل الطاغية أوبليفيون في الطابق 500!" }
    }
  };
  LOCAL_CENTURY_HIERARCHY.tower_plague_roots = LOCAL_CENTURY_HIERARCHY.tower_roots_venom;

  const GATE_GUARDIAN_ROTATION = [
    { nameAr: "حارس البوابة المدرّع",  portrait: "./assets/tower_match/boss_1_gate.png",   accentColor: "#f59e0b", abKey: "molten_armor" },
    { nameAr: "سادن الجمر الموقوت",    portrait: "./assets/tower_match/boss_2_golem.png",  accentColor: "#fb923c", abKey: "ember_bombs" },
    { nameAr: "كاشف الظلال السريع",    portrait: "./assets/tower_match/boss_6_shadow.png", accentColor: "#a855f7", abKey: "eclipse_veil" },
    { nameAr: "صيّاد الصقيع الخاطف",   portrait: "./assets/tower_match/boss_5_frost.png",  accentColor: "#38bdf8", abKey: "crystal_freeze" }
  ];

  const ExtractionTowerUI = {
    selectedWeaponId: "",
    selectedGateId: "bronze",
    towerViewMode: "ascent",
    selectedToolIds: [],
    useFreeTicket: true,
    _combatState: null,
    _recordSanitizerTimer: null,
    _retreatClickHandler: null,
    _guardianGuardInstalled: false,
    _savedWeeklyRivals: null,
    _savedArenaRecordObj: null,

    getBossForFloor(towerId, floorNum) {
      const fl = Math.max(1, Math.floor(Number(floorNum || 1)));
      const tid = towerId || "tower_flame_ash";
      const finalBoss = this.getSupremeBossForTower(tid);

      if (fl >= 500) {
        return Object.assign({}, finalBoss, {
          floor: 500,
          bossCategory: "SUMMIT_500",
          threatLabelAr: finalBoss.threatTier === "OMEGA_FINAL" ? "☠️ الزعيم النهائي المرعب (ط500)" : "👑 الحارس المطلق النهائي (ط500)"
        });
      }

      if ([100, 200, 300, 400].includes(fl)) {
        const liveH = global.MoaathForgeHub && global.MoaathForgeHub.liveCatalog && global.MoaathForgeHub.liveCatalog.tower_boss_hierarchy;
        const raw = (liveH && liveH[tid] && liveH[tid].centuries && liveH[tid].centuries[fl])
          || (LOCAL_CENTURY_HIERARCHY[tid] && LOCAL_CENTURY_HIERARCHY[tid][fl])
          || LOCAL_CENTURY_HIERARCHY.tower_flame_ash[fl];
        const abs = (raw.abilities || []).map((aid) => ABILITY_META_MAP[aid] || { id: aid, icon: "⚡", tagAr: aid, nameAr: aid, descAr: "" });
        return Object.assign({}, raw, {
          tower_id: tid,
          floor: fl,
          bossCategory: "CENTURY",
          threatTier: "CENTURY",
          threatLabelAr: `🏅 حارس المئوية (طابق ${fl})`,
          abilities: abs
        });
      }

      if ([25, 50, 75, 150, 250, 350, 450].includes(fl)) {
        const baseAbs = Array.isArray(finalBoss.abilities) ? finalBoss.abilities.slice(0, 2) : [];
        return {
          id: `milestone_${tid}_${fl}`,
          tower_id: tid,
          floor: fl,
          bossCategory: "MILESTONE",
          threatTier: "MILESTONE",
          threatLabelAr: `⚔️ قائد محطة الحفظ (طابق ${fl})`,
          nameAr: `قائد محطة الطابق ${fl} — ${finalBoss.nameAr.split("—")[0].trim()}`,
          titleAr: `حارس بوابة الحفظ الدائمة (ط${fl})`,
          accentColor: finalBoss.accentColor || "#f59e0b",
          portrait: finalBoss.portrait || "./assets/tower_match/boss_4_titan.png",
          introQuoteAr: `اهزمني لتفتح محطة الحفظ الدائمة عند الطابق ${fl}!`,
          counterTipAr: "هزيمة قائد المحطة تفتح لك بوابة دائمة للبدء من هذا الطابق في جولاتك القادمة.",
          abilities: baseAbs
        };
      }

      if (fl % 5 === 0) {
        const gIdx = (Math.floor(fl / 5) - 1) % GATE_GUARDIAN_ROTATION.length;
        const g = GATE_GUARDIAN_ROTATION[Math.max(0, gIdx)];
        const ab = ABILITY_META_MAP[g.abKey] || ABILITY_META_MAP.molten_armor;
        return {
          id: `gate_${tid}_${fl}`,
          tower_id: tid,
          floor: fl,
          bossCategory: "GATE_GUARDIAN",
          threatTier: "GATE",
          threatLabelAr: `🛡️ زعيم البوابة (طابق ${fl})`,
          nameAr: `${g.nameAr} (ط${fl})`,
          titleAr: `حارس طابق الاستخراج ${fl}`,
          accentColor: g.accentColor,
          portrait: g.portrait,
          abilities: [ab]
        };
      }

      return null;
    },

    showTowerBossRoadmapModal(towerId) {
      const hub = global.MoaathForgeHub;
      if (!hub) return;
      const tid = towerId || "tower_flame_ash";
      const st = hub.playerState || {};
      const clears = (st.century_clears && st.century_clears[tid]) || {};
      const canTestAny = Boolean(st.is_admin || st.is_sandbox);
      const floors = [100, 200, 300, 400, 500];
      const finalBoss = this.getSupremeBossForTower(tid);

      const cardsHtml = floors.map((fl) => {
        const b = this.getBossForFloor(tid, fl);
        const isFinal = fl === 500;
        const beaten = Boolean(clears[fl]);
        const abTags = (b.abilities || []).map((a) => `<span style="font-size:9.5px;padding:2px 6px;border-radius:999px;background:${b.accentColor}22;border:1px solid ${b.accentColor}66;color:#fde047;">${a.icon} ${a.tagAr}</span>`).join(" ");
        return `
          <div style="background:${isFinal ? "linear-gradient(145deg,rgba(153,27,27,0.34),#0b1120)" : "#0b1120"};border:1.5px solid ${isFinal ? "#ef4444" : b.accentColor + "88"};border-radius:12px;padding:9px;margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:9px;">
              <img src="${b.portrait}" onerror="this.src='./game_tower.png'" style="width:48px;height:48px;border-radius:10px;object-fit:cover;border:1.5px solid ${b.accentColor};flex-shrink:0;" />
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                  <strong style="font-size:12px;color:#fff;">${isFinal ? "👑" : "🏅"} طابق ${fl}: ${b.nameAr}</strong>
                  ${beaten ? `<span style="font-size:9.5px;color:#4ade80;font-weight:900;">✅ مهزوم</span>` : ""}
                </div>
                <div style="font-size:10px;color:${isFinal ? "#fca5a5" : "#94a3b8"};margin-top:2px;">
                  ${isFinal ? `جائزة القمة: مخطط «${finalBoss.mythicWeaponAr || "السلاح الخارق"}» + قاعة الأساطير` : `مكافأة أول هزيمة: بوابة دائمة + ${fl % 200 === 0 ? "قسيمة حظ تطوير +10%" : "🗝️ مفتاح صندوق عتاد نادر"}`}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px;">${abTags}</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;margin-top:7px;">
              <button type="button" class="ma-rm-inspect" data-fl="${fl}" style="flex:1;padding:6px;border-radius:8px;border:1px solid ${b.accentColor};background:rgba(15,23,42,0.9);color:#fff;font-size:11px;font-weight:800;cursor:pointer;">👁️ تفاصيل القدرات</button>
              ${canTestAny ? `<button type="button" class="ma-rm-test" data-fl="${fl}" style="padding:6px 10px;border:none;border-radius:8px;background:linear-gradient(135deg,${isFinal ? "#dc2626,#7f1d1d" : b.accentColor + ",#b45309"});color:#fff;font-size:11px;font-weight:900;cursor:pointer;">🧪 اختبر ط${fl}</button>` : ""}
            </div>
          </div>
        `;
      }).join("");

      const card = hub.showModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
          <strong style="color:#fde047;font-size:14.5px;">🗺️ خريطة زعماء البرج (ط100 ← ط500)</strong>
          <button type="button" id="ma-rm-close" style="padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin-bottom:9px;line-height:1.5;background:#0b1120;padding:7px 9px;border-radius:9px;border:1px solid #334155;">
          🛡️ كل <b>5 طوابق</b> زعيم بوابة للاستخراج • كل <b>25/50 طابق</b> قائد محطة حفظ • كل <b>100 طابق</b> حارس مئوية بقدرات خاصة • وفي <b>الطابق 500 حصراً</b> الحارس المطلق النهائي!
        </div>
        ${cardsHtml}
      `);

      card.querySelector("#ma-rm-close").addEventListener("click", () => hub.closeModal());
      card.querySelectorAll(".ma-rm-inspect").forEach((b) => {
        b.addEventListener("click", () => {
          const fl = Number(b.getAttribute("data-fl"));
          const boss = this.getBossForFloor(tid, fl);
          this.showSupremeBossEncounterModal(boss, { previewOnly: true, allowTestBtn: canTestAny });
        });
      });
      card.querySelectorAll(".ma-rm-test").forEach((b) => {
        b.addEventListener("click", () => {
          const fl = Number(b.getAttribute("data-fl"));
          hub.closeModal();
          this.startBossTestBattle(tid, fl);
        });
      });
    },

    _showExtractionLoader(msg = "🛡️ جاري فتح بوابة الاستخراج وتأمين الغنائم...") {
      let el = document.getElementById("ma-extract-loader");
      if (!el) {
        el = document.createElement("div");
        el.id = "ma-extract-loader";
        el.style.cssText = "position:fixed;inset:0;z-index:2200000;background:radial-gradient(circle,rgba(15,23,42,0.94),rgba(2,6,23,0.99));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fde047;direction:rtl;font-family:system-ui,sans-serif;text-align:center;padding:20px;";
        document.body.appendChild(el);
      }
      el.innerHTML = `
        <img src="assets/branding/anvil_towers_icon.webp" onerror="this.style.display='none'" style="width:74px;height:74px;border-radius:16px;box-shadow:0 0 24px rgba(245,158,11,0.55);" />
        <div style="font-size:15px;font-weight:900;">${msg}</div>
        <div style="font-size:11.5px;color:#94a3b8;">يرجى الانتظار لحظة واحدة لتوثيق غنائمك في الخادم...</div>
      `;
    },

    _hideExtractionLoader() {
      const el = document.getElementById("ma-extract-loader");
      if (el) el.remove();
    },

    _syncBossCardDom(boss) {
      if (!boss) return;
      const ov = document.getElementById("moaathTowerOverlay");
      if (!ov) return;
      const nameEl = ov.querySelector("#tmBossName, .tm-boss-name, [id*='bossName']");
      if (nameEl && boss.nameAr) nameEl.textContent = boss.nameAr;
      const imgEl = ov.querySelector("#tmBossImg, .tm-boss-img, [id*='bossImg']");
      if (imgEl && boss.portrait) imgEl.src = boss.portrait;
    },

    getSupremeBossForTower(towerId) {
      const live = global.MoaathForgeHub && global.MoaathForgeHub.liveCatalog && global.MoaathForgeHub.liveCatalog.tower_supreme_bosses;
      return (live && live[towerId]) || LOCAL_SUPREME_BOSSES[towerId] || LOCAL_SUPREME_BOSSES.tower_flame_ash;
    },

    showSupremeBossEncounterModal(boss, { previewOnly = false, allowTestBtn = false, onStartBattle = null } = {}) {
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
                 ${allowTestBtn ? `<button type="button" id="ma-boss-test-now-btn" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,${isFinal ? "#dc2626,#7f1d1d" : accent + ",#b45309"});color:#fff;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 5px 16px ${accent}55;">🧪 اختبر مواجهة هذا الزعيم فوراً (طابق ${boss.floor || 500})</button>` : ""}
                 <button type="button" id="ma-boss-ok-btn" style="width:100%;padding:8px;border:1px solid #475569;border-radius:9px;background:#1e293b;color:#cbd5e1;font-weight:700;font-size:12px;cursor:pointer;">حسناً — فهمت قدراته ✓</button>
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
          this.startBossTestBattle(boss.tower_id || "tower_flame_ash", Number(boss.floor || 500));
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
            if (global.__MOAATH_EXTRACTION_ACTIVE__ && ev === "towerMajorBossEncounter" && payload && payload.boss && ui) {
              const engRef = this;
              ui._syncBossCardDom(payload.boss);
              if (ui._combatState) {
                ui._combatState.activeFloorBoss = payload.boss;
                ui._combatState.lastAbilityLabel = "";
                ui._renderCombatHud();
              }
              ui.showSupremeBossEncounterModal(payload.boss, {
                previewOnly: false,
                onStartBattle: () => {
                  if (engRef && typeof engRef.resumeFromBossBriefing === "function") {
                    engRef.resumeFromBossBriefing();
                  }
                }
              });
            }
            if (global.__MOAATH_EXTRACTION_ACTIVE__ && (ev === "floorCleared" || ev === "state") && this.towerBossProfile && ui) {
              setTimeout(() => ui._syncBossCardDom(this.towerBossProfile), 120);
            }
            if (global.__MOAATH_EXTRACTION_ACTIVE__ && ev === "bossDecision" && ui && ui._combatState) {
              setTimeout(() => ui._enhanceBossDecisionModal(), 140);
            }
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

              if (completedMilestone >= 5 && completedMilestone > fc.lastReportedCheckpoint && (!fc.isCheckpointPending || !fc.isCheckpointPending(completedMilestone))) {
                fc.reportCheckpoint(completedMilestone, Array.isArray(this.activeBlessings) ? this.activeBlessings : []).then((cpRes) => {
                  if (cpRes && cpRes.ok && !cpRes.already_reported) {
                    if (cpRes.durability_lost && ui._combatState) {
                      ui._combatState.durability = Math.max(0, ui._combatState.durability - Number(cpRes.durability_lost));
                    }
                    if (ui._combatState) ui._renderCombatHud();
                    if (global.AnvilRoguelikeBlessingsV3 && typeof global.AnvilRoguelikeBlessingsV3.refreshPendingLootIfOpen === "function") {
                      global.AnvilRoguelikeBlessingsV3.refreshPendingLootIfOpen();
                    }
                    if (cpRes.new_drops && cpRes.new_drops.length && global.__MOAATH_EXTRACTION_ACTIVE__) {
                      const dropNames = cpRes.new_drops.map((d) => `${global.MoaathForgeHub.getItemNameAr(d.item_id)} ×${d.qty}`).join(" • ");
                      const hotTag = cpRes.hot_tower_bonus_applied ? "🔥 " : "";
                      const xpTag = Number(cpRes.hero_xp_earned || 0) > 0 ? ` • +${cpRes.hero_xp_earned} XP بطل` : "";
                      if (cpRes.throne_claimed && cpRes.throne_claimed.title_ar) {
                        global.MoaathForgeHub.showToast(`👑 اعتليت ${cpRes.throne_claimed.throne_name_ar} (ط${completedMilestone})! ستحصل على 1% من الخزينة 12 ليلاً!`);
                      } else {
                        global.MoaathForgeHub.showToast(`${hotTag}🎁 طابق ${completedMilestone}: ${dropNames}${xpTag}`);
                      }
                    }
                    if ((cpRes.century_whisper_unlocked || completedMilestone % 100 === 0) && global.AnvilCenturyWhispersV3) {
                      const cw = cpRes.century_whisper_unlocked || { tower_id: (fc.activeRun && fc.activeRun.tower_id) || global.__ACTIVE_EXTRACTION_TOWER_ID__, floor: completedMilestone };
                      global.AnvilCenturyWhispersV3.grantCenturyKey(cw.tower_id, cw.floor);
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

    _enhanceBossDecisionModal() {
      const client = global.MoaathForgeTowerClient;
      const hub = global.MoaathForgeHub;
      if (!client || !hub || !global.__MOAATH_EXTRACTION_ACTIVE__) return;
      const pending = (client.activeRun && client.activeRun.pending_loot) || [];
      const matsMap = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const val = pending.reduce((s, d) => s + (d.quality === "low_grade" ? 0 : Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0) * Number(d.qty || 1)), 0);

      const totalQty = pending.reduce((s, d) => s + Number(d.qty || 1), 0);
      document.querySelectorAll("button").forEach((b) => {
        const t = (b.textContent || "").trim();
        if (t.includes("الانسحاب الآمن وحفظ") || t.includes("انسحاب آمن")) {
          if (pending.length) {
            b.textContent = val > 0
              ? `🚁 انسحاب آمن وحفظ غنائمك (${totalQty} غنيمة • ~${val} سبيكة)`
              : `🚁 انسحاب آمن وحفظ غنائمك (${totalQty} غنيمة تدريب)`;
          } else {
            b.textContent = "🚁 انسحاب آمن وحفظ غنائم الطابق 5 الآن";
          }
        }
      });
    },

    _sanitizeExtractionOverlayDom() {
      if (this._sanitizingDom283) return;
      this._sanitizingDom283 = true;
      try {
        const overlay = document.getElementById("moaathTowerOverlay");
        if (!overlay || !this._isTowerOverlayOpen()) {
          if (this._combatState && !this._combatState._launching) {
            this._removeCombatHud();
          }
          return;
        }

        overlay.querySelectorAll("div, span, p").forEach((el) => {
          if (el.closest && el.closest("#ma-extraction-hud")) return;
          if (el.id === "tmBoard" || el.classList.contains("tm-board-box")) return;
          if (el.querySelector && el.querySelector("#tmBoard, .tm-board-box, canvas")) return;

          const txt = (el.textContent || "").trim();
          if (!txt || txt.length > 85) return;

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

        document.querySelectorAll("#supremeGuardianOverlay38, #supremeGuardianHud38, #tm103SupremeModal, #tm103RageCutscene").forEach((el) => el.remove());

        // v2.8.3 (P0): Only write textContent/style when actually different to prevent infinite MutationObserver microtask loops!
        if (this._combatState && Number(this._combatState.highestDefeatedBossFloor || 0) <= Number(this._combatState.runBaseCheckpoint || 0)) {
          const reqBossFl320 = Number(this._combatState.runBaseCheckpoint || 0) + 5;
          const wantSub = `⚠️ لم تهزم زعيم الطابق ${reqBossFl320} بعد — الانسحاب الآن يُنهي الجولة مبكراً بدون غنائم!`;
          const subEl = document.querySelector("#tmRetreatConfirmModal85 .tm-modal-sub");
          if (subEl && subEl.children.length === 0) {
            if (subEl.textContent !== wantSub) subEl.textContent = wantSub;
            if (subEl.style.color !== "rgb(252, 165, 165)" && subEl.style.color !== "#fca5a5") {
              subEl.style.color = "#fca5a5";
            }
          }
          const wantYes = "⚠️ نعم، إنهاء الجولة بدون غنائم";
          const yesBtn = document.getElementById("tmConfirmRetreatYes85");
          if (yesBtn && yesBtn.children.length === 0 && yesBtn.textContent !== wantYes) {
            yesBtn.textContent = wantYes;
          }
        }
      } finally {
        this._sanitizingDom283 = false;
      }
    },

    _startInstantOverlaySanitizer() {
      if (this._overlayObserver) {
        try { this._overlayObserver.disconnect(); } catch (_) {}
        this._overlayObserver = null;
      }
      clearTimeout(this._sanitizeDebounce283);
      this._sanitizeExtractionOverlayDom();
      const target = document.getElementById("moaathTowerOverlay");
      if (target) {
        try {
          this._overlayObserver = new MutationObserver(() => {
            if (!global.__MOAATH_EXTRACTION_ACTIVE__ || this._sanitizingDom283) return;
            clearTimeout(this._sanitizeDebounce283);
            this._sanitizeDebounce283 = setTimeout(() => {
              if (global.__MOAATH_EXTRACTION_ACTIVE__) this._sanitizeExtractionOverlayDom();
            }, 140);
          });
          // Observe ONLY childList (never style attributes!) + debounced 140ms to keep 60 FPS rock-solid
          this._overlayObserver.observe(target, { childList: true, subtree: true });
        } catch (_) {}
      }
      clearInterval(this._recordSanitizerTimer);
      this._recordSanitizerTimer = setInterval(() => this._sanitizeExtractionOverlayDom(), 1200);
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
          "padding:4px 8px;color:#f8fafc;direction:rtl;font-family:system-ui,sans-serif;",
          "box-shadow:0 6px 22px rgba(0,0,0,0.85);backdrop-filter:blur(6px);"
        ].join("");
        hostOv.appendChild(hud);
      } else if (hud.parentNode !== hostOv) {
        hostOv.appendChild(hud);
      }

      const pending = (client && client.activeRun && client.activeRun.pending_loot) || [];
      const matsMap = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const pendingVal = pending.reduce((sum, d) => d.quality === "low_grade" ? sum : sum + Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0) * Number(d.qty || 1), 0);
      const pendingQtyTotal = pending.reduce((sum, d) => sum + Number(d.qty || 1), 0);
      const curFl = Number(cs.currentFloor || (client && client.activeRun && client.activeRun.start_floor) || 1);
      const nextCheckpoint = Math.max(5, Math.ceil(curFl / 5) * 5);
      const floorsLeft = Math.max(0, nextCheckpoint - curFl);
      const hasLoot = pending.length > 0;
      const bossBeaten = Number(cs.highestDefeatedBossFloor || 0) > Number(cs.runBaseCheckpoint || 0);

      const boss = cs.supremeBoss;
      const onBossFloor = curFl % 5 === 0 || (boss && boss.threatTier === "OMEGA_FINAL");
      const bossAbilityLine = cs.lastAbilityLabel
        ? `<div style="font-size:9.5px;color:#fca5a5;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${cs.lastAbilityLabel}</div>`
        : (boss && onBossFloor && Array.isArray(boss.abilities))
          ? `<div style="font-size:9.5px;color:${boss.threatTier === "OMEGA_FINAL" ? "#fca5a5" : "#fdba74"};font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">⚠️ ${boss.nameAr.split("—")[0].trim()}: ${boss.abilities.map((a) => `${a.icon} ${a.tagAr}`).join(" • ")}</div>`
          : "";
      const statusLine = hasLoot
        ? `<div style="font-size:10px;color:#4ade80;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">✅ غنائم معلّقة: ${pending.length} عنصر (~${pendingVal} سبيكة) • اضغط «انسحاب» لحفظها!</div>${bossAbilityLine}`
        : bossBeaten
          ? `<div style="font-size:10px;color:#38bdf8;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">⏳ جاري تأمين غنائم الطابق ${cs.highestDefeatedBossFloor}... يمكنك الانسحاب بأمان أو الصعود!</div>`
          : `<div style="font-size:10px;color:#fde047;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎯 طابق ${curFl} • اهزم زعيم الطابق ${nextCheckpoint} (${floorsLeft > 0 ? `بقي ${floorsLeft}` : "الآن!"}) للحصول على الغنائم</div>${bossAbilityLine}`;

      // v2.9.0: Eternal durability — zero durability warning bars!
      const durWarnHtml = "";

      const activeToolsList = (cs.tools || []).filter(Boolean);
      const slotsArr = [0, 1, 2].map((idx) => activeToolsList[idx] || null);
      const toolsHtml = activeToolsList.length === 0 ? "" : `${durWarnHtml}
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:4px;">
          ${slotsArr.map((t, sIdx) => {
            if (!t) {
              return `<div style="display:flex;align-items:center;justify-content:center;padding:4px 4px;border-radius:7px;border:1px dashed #334155;background:rgba(2,6,23,0.65);color:#64748b;font-size:9.5px;font-weight:700;">خانة ${sIdx + 1} فارغة</div>`;
            }
            const left = Number(t.uses_remaining || 0);
            return `
              <button type="button" class="ma-live-tool-btn" data-inst="${t.instance_id}" ${left <= 0 ? "disabled" : ""} style="display:flex;align-items:center;justify-content:center;gap:4px;padding:4px 5px;border-radius:7px;border:1px solid ${left > 0 ? "#38bdf8" : "#334155"};background:${left > 0 ? "#0f172a" : "#020617"};color:${left > 0 ? "#e0f2fe" : "#64748b"};font-size:10px;font-weight:800;cursor:pointer;">
                <img src="${hub.resolveAssetIcon(t.template_id)}" style="width:16px;height:16px;object-fit:contain;" />
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${hub.getItemNameAr(t.template_id).split(" ")[0]} (${left})</span>
              </button>
            `;
          }).join("")}
        </div>
      `;

      const liveStats = (global.__ACTIVE_TOWER_ENGINE_INSTANCE__ && typeof global.__ACTIVE_TOWER_ENGINE_INSTANCE__.getExtractionCombatStats === "function")
        ? global.__ACTIVE_TOWER_ENGINE_INSTANCE__.getExtractionCombatStats()
        : null;
      const effMultTxt = liveStats ? `×${liveStats.totalDmgMult.toFixed(2)}` : "";
      const durBadgeCol = (liveStats && liveStats.overforgeActive) ? "#f97316" : "#fde047";
      const shortStatus = hasLoot
        ? (pendingVal > 0 ? `✅ ${pendingQtyTotal} غنيمة (~${pendingVal} سبيكة)` : `⚒️ ${pendingQtyTotal} غنيمة تدريب`)
        : (bossBeaten ? `🛡️ بوابة ط${cs.highestDefeatedBossFloor} مؤمّنة` : `🎯 زعيم ط${nextCheckpoint}`);
      hud.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:5px;margin-bottom:2px;">
          <div style="display:flex;align-items:center;gap:4px;min-width:0;flex:1;">
            <img src="${hub.resolveAssetIcon(cs.weaponTemplateId)}" style="width:16px;height:16px;object-fit:contain;flex-shrink:0;" />
            <span style="font-size:10px;font-weight:900;color:${hasLoot ? "#4ade80" : "#fde047"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${shortStatus}</span>
          </div>
          <span style="font-size:10px;color:${durBadgeCol};font-weight:900;white-space:nowrap;">⚔️+${cs.weaponLvl}${effMultTxt ? ` (${effMultTxt})` : ""} • ⚡${cs.powerScore || 100}</span>
        </div>
        ${bossAbilityLine}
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
            if (res.status === "extracted") {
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

    showExtractionSummaryModal({ extracted, towerName, highestFloor, nextRequiredBoss = 5, loot = [], relicSaved = null, consolationXp = 0, viaInstantKey = false, earlyExit = false, timedOut = false, outOfMoves = false }) {
      const hub = global.MoaathForgeHub;
      const matsMap = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const totalVal = loot.reduce((s, d) => {
        if (d.quality === "low_grade") return s;
        return s + Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0) * Number(d.qty || 1);
      }, 0);

      const title = extracted
        ? (viaInstantKey ? "🗝️ استخراج فوري ناجح!" : "🏆 استخراج آمن ناجح!")
        : (earlyExit ? "⚠️ خروج مبكر قبل محطة الغنائم" : (outOfMoves ? "♟️ نفدت حركاتك وسقطت في البرج" : (timedOut ? "⏳ انتهى الوقت وسقطت في البرج" : "💀 سقطت داخل البرج")));
      const accent = extracted ? "#22c55e" : (earlyExit ? "#f59e0b" : "#ef4444");

      const groupedMap = new Map();
      (loot || []).forEach((d) => {
        if (!d || !d.item_id) return;
        const k = `${d.item_id}::${d.quality || "standard"}`;
        if (groupedMap.has(k)) groupedMap.get(k).qty += Number(d.qty || 1);
        else groupedMap.set(k, { item_id: d.item_id, qty: Number(d.qty || 1), quality: d.quality || "standard" });
      });
      const groupedLoot = Array.from(groupedMap.values());
      const totalItemsCount = groupedLoot.reduce((s, x) => s + Number(x.qty || 0), 0);

      let bodyHtml = "";
      if (groupedLoot.length > 0) {
        bodyHtml = `
          <div style="margin:10px 0;">
            <div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:6px;">🎁 الغنائم المحفوظة في حقيبتك (${totalItemsCount.toLocaleString("en-US")} قطعة):</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(115px,1fr));gap:6px;">
              ${groupedLoot.map((d) => {
                const isStd = d.quality !== "low_grade";
                const refP = Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0);
                return `
                  <div style="background:#0b1120;border:1px solid ${isStd ? "#f59e0b" : "#475569"};border-radius:9px;padding:7px;text-align:center;">
                    <img src="${hub.resolveAssetIcon(d.item_id)}" style="width:44px;height:44px;object-fit:contain;" />
                    <div style="font-size:11px;font-weight:800;color:#fff;">${hub.getItemNameAr(d.item_id)} ×${Number(d.qty).toLocaleString("en-US")}</div>
                    <div style="font-size:9.5px;color:${isStd ? "#86efac" : "#94a3b8"};">${isStd ? `✦ أصلي (${(refP * d.qty).toLocaleString("en-US")} سبيكة)` : "⚒️ تذكرة (للتصنيع)"}</div>
                  </div>
                `;
              }).join("")}
            </div>
            ${totalVal > 0 ? `<div style="margin-top:8px;padding:7px;border-radius:8px;background:rgba(34,197,94,0.16);border:1px solid #22c55e;color:#86efac;font-size:12px;font-weight:800;text-align:center;">💰 إجمالي قيمة الغنائم الأصلية عند الحداد: ${totalVal.toLocaleString("en-US")} سبيكة</div>` : ""}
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
              ? `انسحبت عند <b>الطابق ${highestFloor}</b> قبل هزيمة زعيم <b>الطابق ${nextRequiredBoss}</b>، لذلك أُغلقت الجولة بدون غنائم. اهزم زعيم الطابق ${nextRequiredBoss} ثم اضغط «الانسحاب الآمن» لحفظ غنائمك!`
              : (timedOut
                ? `${outOfMoves ? `نفدت حركاتك التكتيكية عند <b>الطابق ${highestFloor}</b> قبل الانسحاب الآمن، فاحترقت الغنائم غير المستخرجة.` : `انتهى مؤقت المعركة عند <b>الطابق ${highestFloor}</b> قبل الانسحاب الآمن، فاحترقت الغنائم غير المستخرجة.`}`
                : `أُغلقت الجولة عند <b>الطابق ${highestFloor}</b> واحترقت الغنائم غير المستخرجة.`)}
            ${relicSaved ? `<div style="margin-top:6px;color:#fde047;font-weight:800;">🛡️ أنقذت «تميمة الناجي» لك: ${hub.getItemNameAr(relicSaved.item_id)} ×${relicSaved.qty}!</div>` : ""}
            ${consolationXp > 0 ? `<div style="margin-top:7px;padding:6px 8px;border-radius:8px;background:rgba(56,189,248,0.14);border:1px solid #38bdf866;color:#7dd3fc;font-weight:900;">✨ خبرة عزاء قتالية: +${consolationXp} XP لبطلك!</div>` : ""}
            <div style="margin-top:6px;font-size:11px;color:#94a3b8;">💡 نصيحة: طابق 💚 الزمرد لوسم الضعف (+25% ضرر) و⚡ البرق لفك العوائق، أو طوّر سلاحك وبطلك قبل الجولة القادمة.</div>
          </div>
        `;
      }

      // v2.8.3 Core-Loop Boost: Detect if player's active weapon can be upgraded or repaired right now!
      const stInv = (hub.playerState && hub.playerState.inventory) || {};
      const stWpns = Object.values(stInv.weapons || {});
      const eqWpn = stWpns.find((w) => w && w.instance_id === this.selectedWeaponId) || stWpns[0] || null;
      const canQuickUpgrade = Boolean(eqWpn && Number(eqWpn.upgrade_level || 0) < 10);
      const nextLvl = eqWpn ? Number(eqWpn.upgrade_level || 0) + 1 : 1;
      const eqWpnName = eqWpn ? hub.getItemNameAr(eqWpn.template_id) : "";
      const quickAnvilCtaHtml = eqWpn ? `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px;">
          <button type="button" id="ma-rep-quick-anvil" style="padding:10px 8px;border:1.5px solid #fde047;border-radius:11px;background:linear-gradient(135deg,#f59e0b,#dc2626);color:#fff;font-weight:900;font-size:11.5px;cursor:pointer;">
            ${canQuickUpgrade ? `🔥 طوّر سلاحك إلى +${nextLvl}` : `⚒️ سندان السلاح`}
          </button>
          <button type="button" id="ma-rep-go-hero" style="padding:10px 8px;border:1.5px solid #38bdf8;border-radius:11px;background:linear-gradient(135deg,#0284c7,#4f46e5);color:#fff;font-weight:900;font-size:11.5px;cursor:pointer;">
            🦸 تطوير البطل والعتاد
          </button>
        </div>
      ` : "";

      const card = hub.showModal(`
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
          <div style="text-align:right;flex:1;">
            <div style="font-size:16px;font-weight:900;color:${accent};">${title}</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${towerName} • أعلى طابق: ${highestFloor}</div>
          </div>
          ${highestFloor >= 5 ? `<button type="button" id="ma-rep-share-wa" style="padding:6px 10px;border:1px solid #22c55e88;border-radius:9px;background:rgba(21,128,61,0.24);color:#86efac;font-weight:900;font-size:11px;cursor:pointer;white-space:nowrap;">📤 مشاركة</button>` : ""}
        </div>
        ${bodyHtml}
        <button type="button" id="ma-rep-reclimb-now" style="width:100%;margin-top:10px;padding:12px;border:none;border-radius:11px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font-weight:900;font-size:13.5px;cursor:pointer;box-shadow:0 4px 16px rgba(21,128,61,0.45);">
          🔁 صعود مجدداً في ${towerName}
        </button>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
          <button type="button" id="ma-rep-go-towers" style="padding:9px;border:1px solid #475569;border-radius:10px;background:#0f172a;color:#e2e8f0;font-weight:800;font-size:12px;cursor:pointer;">← غرفة البرج</button>
          <button type="button" id="ma-rep-quick-anvil" style="padding:9px;border:1px solid #f59e0b88;border-radius:10px;background:rgba(245,158,11,0.14);color:#fde047;font-weight:900;font-size:12px;cursor:pointer;">${canQuickUpgrade ? `🔥 طوّر إلى +${nextLvl}` : "⚒️ الحدادة"}</button>
        </div>
      `);

      const goHeroBtn = card.querySelector("#ma-rep-go-hero");
      if (goHeroBtn) {
        goHeroBtn.addEventListener("click", () => {
          hub.closeModal();
          hub.activeTab = "hero";
          hub.renderTab("hero");
        });
      }
      const qAnvilBtn = card.querySelector("#ma-rep-quick-anvil");
      if (qAnvilBtn && eqWpn) {
        qAnvilBtn.addEventListener("click", () => {
          hub.closeModal();
          hub.activeTab = "forge";
          hub.renderTab("forge");
          setTimeout(() => {
            if (global.MoaathForgeWorkshopUI && typeof global.MoaathForgeWorkshopUI.openAnvilModal === "function") {
              global.MoaathForgeWorkshopUI.openAnvilModal(eqWpn.instance_id);
            }
          }, 90);
        });
      }
      const shareWaBtn = card.querySelector("#ma-rep-share-wa");
      if (shareWaBtn) {
        shareWaBtn.addEventListener("click", () => {
          if (global.AnvilShareCardV3 && typeof global.AnvilShareCardV3.shareExtractionCard === "function") {
            global.AnvilShareCardV3.shareExtractionCard({
              extracted,
              towerName,
              highestFloor,
              weaponName: eqWpnName || "نصل الحديد الخام",
              weaponLvl: eqWpn ? Number(eqWpn.upgrade_level || 0) : 0,
              weaponImgUrl: eqWpn ? hub.resolveAssetIcon(eqWpn.template_id) : "assets/forge/wpn_iron_blade.webp",
              lootCount: totalItemsCount,
              lootVal: totalVal
            });
          }
        });
      }
      const reclimbBtn = card.querySelector("#ma-rep-reclimb-now");
      if (reclimbBtn) {
        reclimbBtn.addEventListener("click", () => {
          hub.closeModal();
          const lastTid = this.soloTowerId || global.__ACTIVE_EXTRACTION_TOWER_ID__ || "tower_flame_ash";
          hub.openTower(lastTid);
        });
      }
      card.querySelector("#ma-rep-go-towers").addEventListener("click", () => {
        hub.closeModal();
        hub.activeTab = "towers";
        hub.renderTab("towers");
      });
      const goFBtn = card.querySelector("#ma-rep-go-forge"); if (goFBtn) goFBtn.addEventListener("click", () => {
        hub.closeModal();
        hub.activeTab = "forge";
        hub.renderTab("forge");
      });
    },

    startBossTestBattle(towerId, testFloor = 100) {
      const hub = global.MoaathForgeHub;
      const fl = Math.max(5, Number(testFloor || 100));
      const boss = this.getBossForFloor(towerId, fl) || this.getSupremeBossForTower(towerId);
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
        start_floor: fl,
        current_checkpoint: 0,
        loot_quality: "low_grade",
        is_boss_test_sandbox: true
      };

      this.launchExtractionGameplay(syntheticRun, tMeta, { isBossTest: true });
    },

    _showFatalDiagnosticBanner(title, errMsg) {
      try {
        let el = document.getElementById("ma-diag-banner-282");
        if (!el) {
          el = document.createElement("div");
          el.id = "ma-diag-banner-282";
          el.style.cssText = "position:fixed;left:10px;right:10px;top:14px;z-index:9999999;background:rgba(127,29,29,0.97);border:2px solid #f87171;border-radius:12px;padding:11px 13px;color:#fff;direction:rtl;font-family:system-ui,sans-serif;box-shadow:0 12px 36px rgba(0,0,0,0.9);";
          document.body.appendChild(el);
        }
        el.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <strong style="color:#fde047;font-size:12.5px;">${title || "⚠️ خطأ في فتح البرج"}</strong>
            <button type="button" onclick="this.closest('#ma-diag-banner-282').remove()" style="padding:2px 8px;border:none;border-radius:6px;background:#ef4444;color:#fff;font-weight:900;cursor:pointer;">✕</button>
          </div>
          <div style="font-size:11px;line-height:1.45;color:#fecaca;word-break:break-word;">${String(errMsg || "خطأ غير معروف")}</div>
        `;
      } catch (_) {}
    },

    _installDelegatedTowerClicksOnce() {
      if (this._delegatedTowerClicks282) return;
      this._delegatedTowerClicks282 = true;
      document.addEventListener("click", (ev) => {
        const target = ev.target && ev.target.closest ? ev.target.closest("#ma-resume-btn, #tam-resume-btn") : null;
        if (!target) return;
        const hub = global.MoaathForgeHub;
        const client = global.MoaathForgeTowerClient;
        if (!hub || !client) return;
        // Deduplicate against direct listener within 600ms
        const now = Date.now();
        if (this._lastResumeLaunchAt && (now - this._lastResumeLaunchAt) < 600) return;
        const runObj = client.activeRun || (hub.playerState && hub.playerState.active_run);
        if (!runObj) {
          hub.showToast("⚠️ لا توجد جولة نشطة للاستكمال حالياً.", true);
          return;
        }
        this._lastResumeLaunchAt = now;
        const towers = client.getTowers ? client.getTowers() : [];
        const tMeta = towers.find((x) => x.id === runObj.tower_id) || { id: runObj.tower_id, ar: "البرج" };
        this.launchExtractionGameplay(runObj, tMeta);
      }, false);
    },

    launchExtractionGameplay(run, towerMeta, launchOpts = {}) {
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      try {
      if (!run) {
        if (hub && hub.showToast) hub.showToast("⚠️ بيانات الجولة غير مكتملة — أعد المحاولة.", true);
        return;
      }
      if (
        !global.MoaathTowerUI ||
        typeof global.MoaathTowerUI.launch !== "function" ||
        !global.MoaathTowerEngine ||
        !global.MoaathTowerEngine.TowerEngine ||
        !global.MoaathTowerBoard ||
        !global.MoaathTowerBoard.TowerBoard
      ) {
        this._removeCombatHud();
        if (hub && hub.showToast) hub.showToast("⚠️ ملفات محرك البرج غير محدثة في مجلد js/tower_match/ — تأكد من رفع tower_board.js و tower_engine.js داخل js/tower_match/", true);
        return;
      }

      try { hub.close(); } catch (_) {}
      try { hub.closeModal(); } catch (_) {}
      const forgeModalEl = document.getElementById("ma-forge-modal");
      if (forgeModalEl) {
        forgeModalEl.classList.remove("open");
        forgeModalEl.style.display = "none";
      }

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

      // v3.0.1 (P0 Resume Fix): Clean resume after current_checkpoint without capping future endless modes!
      const savedCp = Math.max(0, Math.floor(Number(run.current_checkpoint || 0)));
      const maxResumeCap = run.endless_mode ? 5000 : 500;
      const startFl = Math.max(Number(run.start_floor || 1), savedCp > 0 ? Math.min(maxResumeCap, savedCp + 1) : 1);
      const runBaseCp = Number(run.start_floor || 1) > 1 ? (Number(run.start_floor) % 5 === 0 ? Number(run.start_floor) : Number(run.start_floor) - 1) : 0;
      const activeBossProfile = this.getBossForFloor(run.tower_id, startFl);
      const liveWpnCatalog = (hub.liveCatalog && hub.liveCatalog.weapons) || (global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS) || {};
      const wpnMeta = liveWpnCatalog[run.weapon_template_id] || {};
      const wpnRarity = String(wpnInst.rarity || wpnMeta.rarity || "common").toLowerCase();
      const wpnElem = String(wpnInst.element || wpnMeta.element || "physical").toLowerCase();
      const tTierMap = { tower_flame_ash: 1, tower_frost_storm: 2, tower_roots_venom: 3, tower_plague_roots: 3, tower_dawn_eclipse: 4, tower_four_legends: 5 };
      const tCounterElem = { tower_flame_ash: ["water", "ice"], tower_frost_storm: ["fire", "flame"], tower_roots_venom: ["fire", "lightning", "wind"], tower_plague_roots: ["fire", "lightning"], tower_dawn_eclipse: ["light", "void", "eclipse"], tower_four_legends: ["mythic", "fire", "ice", "lightning", "eclipse"] };
      const towerTierNum = Number((towerMeta && towerMeta.tier) || tTierMap[run.tower_id] || 1);
      const isMythicWpn = Boolean(wpnRarity === "mythic" || String(run.weapon_template_id || "").startsWith("wpn_mythic_"));
      const heroProf = (hub.playerState && hub.playerState.hero_profile) || null;
      const heroStatsLive = (heroProf && heroProf.stats) || ((global.FORGE_CATALOG && global.FORGE_CATALOG.computeHeroStats)
        ? global.FORGE_CATALOG.computeHeroStats(1, {}, wpnInst)
        : { dmgPct: 0, critPct: 0, startTimeSec: 0, floorTimeSec: 0, skillChargePct: 0, hazardResistPct: 0, bossDelaySec: 0, powerScore: 100 });
      const extractionCombat = {
        towerId: run.tower_id,
        towerTier: towerTierNum,
        isTowerFive: towerTierNum === 5 || run.tower_id === "tower_four_legends",
        weaponTemplateId: run.weapon_template_id,
        weaponUpgradeLevel: Number(wpnInst.upgrade_level || 0),
        weaponRarity: wpnRarity,
        weaponElement: String((tpl && tpl.element) || (wpnInst && wpnInst.element) || "none").toLowerCase(),
        weaponElement: wpnElem,
        isMythicWeapon: isMythicWpn,
        elementCounter: Boolean((tCounterElem[run.tower_id] || []).includes(wpnElem)),
        heroStats: heroStatsLive,
        powerScore: Number((heroProf && heroProf.power_score) || heroStatsLive.powerScore || 100),
        durability: 100
      };

      global.__ACTIVE_EXTRACTION_TOWER_ID__ = run.tower_id;
      global.__ACTIVE_TOWER_BOSS_PROFILE__ = activeBossProfile;
      global.__ACTIVE_EXTRACTION_START_FLOOR__ = startFl;
      global.__ACTIVE_EXTRACTION_COMBAT__ = extractionCombat;

      this._combatState = {
        towerName: (towerMeta && towerMeta.ar) || run.tower_id,
        supremeBoss: activeBossProfile,
        isBossTest: Boolean(launchOpts && launchOpts.isBossTest || run.is_boss_test_sandbox),
        lastAbilityLabel: "",
        weaponTemplateId: run.weapon_template_id,
        weaponName: hub.getItemNameAr(run.weapon_template_id),
        weaponLvl: Number(wpnInst.upgrade_level || 0),
        durability: 100,
        powerScore: extractionCombat.powerScore,
        towerId: run.tower_id,
        currentFloor: startFl,
        runBaseCheckpoint: runBaseCp,
        highestDefeatedBossFloor: savedCp,
        userClickedRetreat: false,
        _launching: true,
        tools: equippedToolsObjs
      };

      const patchEarlyRetreatPrompt = () => {
        if (!this._combatState || Number(this._combatState.highestDefeatedBossFloor || 0) > Number(this._combatState.runBaseCheckpoint || 0)) return;
        const subEl = document.querySelector("#tmRetreatConfirmModal85 .tm-modal-sub");
        if (subEl && subEl.children.length === 0) {
          subEl.textContent = "⚠️ لم تهزم زعيم الطابق 5 بعد — الانسحاب الآن يُنهي الجولة مبكراً بدون غنائم!";
          subEl.style.color = "#fca5a5";
        }
        const yesBtn = document.getElementById("tmConfirmRetreatYes85");
        if (yesBtn && yesBtn.children.length === 0) {
          yesBtn.textContent = "⚠️ نعم، إنهاء الجولة بدون غنائم";
        }
      };

      this._retreatClickHandler = (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
        if (!btn) return;
        const txt = (btn.textContent || "").trim();
        if (txt.includes("انسحاب") || txt.includes("الانسحاب الآمن") || txt.includes("إنهاء الجولة بدون غنائم")) {
          if (this._combatState) this._combatState.userClickedRetreat = true;
          setTimeout(patchEarlyRetreatPrompt, 25);
          setTimeout(patchEarlyRetreatPrompt, 140);
        }
      };
      document.addEventListener("click", this._retreatClickHandler, true);

      // Release 3D Blacksmith WebGL context cleanly before PixiJS board mounts (fixes blank board!)
      let had3D = false;
      if (global.MoaathBlacksmith3D && (global.MoaathBlacksmith3D.active || global.MoaathBlacksmith3D.renderer)) {
        had3D = true;
        try { global.MoaathBlacksmith3D.destroy(); } catch (_) {}
      }
      if (global.MoaathBlacksmithVoice && typeof global.MoaathBlacksmithVoice.stop === "function") {
        try { global.MoaathBlacksmithVoice.stop(true); } catch (_) {}
      }

      document.body.classList.add("ma-in-extraction-mode");
      const personaId = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.activeCharacterId) || "hero_kael";

      const startTowerUiNow = () => {
      global.MoaathTowerUI.launch({
        mode: "record",
        arenaMode: "extraction",
        seed: run.seed,
        sessionId: run.run_id,
        personaId,
        towerId: run.tower_id,
        startFloor: startFl,
        extractionCombat,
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
            const retTid = this.soloTowerId || (run && run.tower_id) || global.__ACTIVE_EXTRACTION_TOWER_ID__;
            if (retTid && typeof hub.openTower === "function") hub.openTower(retTid);
            else hub.open("towers");
            hub.showToast(wasBossTest ? "🧪 انتهت جولة اختبار الزعيم المطلق!" : "✅ تم إنهاء الجولة.");
            return { ok: true, won: true, message: "انتهى اختبار الزعيم المطلق" };
          }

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
          const outOfMoves = Boolean(!isExplicitRetreat && reason.includes("move"));
          const defeated = Boolean(!isExplicitRetreat && (reason.includes("defeat") || reason.includes("fail") || reason.includes("loss") || timedOut || outOfMoves));
          const retreatedSafely = Boolean(!defeated && isExplicitRetreat);

          // v2.8.5 (P2 #2): Accurate loader message — never promise loot extraction on timeout/defeat!
          const loaderMsg = (retreatedSafely && (client.lastReportedCheckpoint > runBaseCp || defeatedBossFl > runBaseCp))
            ? "🛡️ جاري فتح بوابة الاستخراج وتأمين غنائمك..."
            : (timedOut ? "⏳ انتهى الوقت — جاري تسجيل نتيجة الجولة..." : "⏳ جاري إنهاء وتسجيل نتيجة الجولة...");
          this._showExtractionLoader(loaderMsg);
          const withTimeout = (prom, ms = 8000) => Promise.race([
            Promise.resolve(prom).catch(() => null),
            new Promise((res) => setTimeout(() => res(null), ms))
          ]);
          try {

          if (client && typeof client.stopHeartbeatLoop === "function") client.stopHeartbeatLoop();
          // Wait for any in-flight checkpoint call from Floor 5/10/... FIRST (bounded to 8s so UI never freezes!)
          await withTimeout(client.waitPendingCheckpoints(), 8000);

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

          const runPendingNow = (client.activeRun && Array.isArray(client.activeRun.pending_loot)) ? client.activeRun.pending_loot : [];
          const clearedAnyBossThisRun = (client.lastReportedCheckpoint > runBaseCp) || runPendingNow.length > 0;
          let finalRes = null;
          if (retreatedSafely && clearedAnyBossThisRun) {
            finalRes = await client.extractRun();
          } else {
            finalRes = await client.failRun({ highest_floor: highestFloor });
            if (retreatedSafely && clearedMilestone >= 5 && cpRes && cpRes.messageAr) {
              hub.showToast(`⚠️ تعذّر تأكيد الطابق ${clearedMilestone}: ${cpRes.messageAr}`, true);
            }
          }

          await withTimeout(hub.syncLiveData(), 7000);
          if (global.ArenaApp && typeof global.ArenaApp.syncProfile === "function") {
            global.ArenaApp.syncProfile().catch(() => {});
          }

          const isExtracted = Boolean(finalRes && finalRes.status === "extracted");
          this._hideExtractionLoader();
          try {
            if (this.soloTowerId || run.tower_id) hub.openTower(this.soloTowerId || run.tower_id);
            else hub.open("towers");
          } catch (_) {}
          const summaryPayload400 = {
            extracted: isExtracted,
            towerName: (towerMeta && towerMeta.ar) || "البرج",
            highestFloor,
            loot: (finalRes && finalRes.extracted_loot) || [],
            relicSaved: (finalRes && finalRes.relic_saved_item) || null,
            consolationXp: Number((finalRes && finalRes.consolation_hero_xp) || 0),
            nextRequiredBoss: (runBaseCp || 0) + 5,
            earlyExit: !isExtracted && retreatedSafely && !clearedAnyBossThisRun,
            timedOut: !isExtracted && (timedOut || outOfMoves),
            outOfMoves: !isExtracted && outOfMoves
          };
          setTimeout(() => this.showExtractionSummaryModal(summaryPayload400), 120);

          return { ok: true, won: isExtracted, message: isExtracted ? "استخراج ناجح" : "انتهت الجولة" };
          } catch (onCompErr) {
            console.error("[Extraction] onComplete recovery:", onCompErr);
            this._hideExtractionLoader();
            try { hub.showToast("⚠️ تم إنهاء الجولة — تحقق من حقيبتك.", true); } catch (_) {}
            return { ok: false, won: false, message: "انتهت الجولة" };
          } finally {
            this._hideExtractionLoader();
          }
        }
      });

      // v2.5.0: Start 25s Disconnect Recovery Heartbeat (keeps 90s recovery session alive)
      if (client && typeof client.startHeartbeatLoop === "function" && !run.is_boss_test_sandbox) {
        client.startHeartbeatLoop(() => ({
          floor: (this._combatState && this._combatState.currentFloor) || 1,
          blessings: (global.__ACTIVE_TOWER_ENGINE_INSTANCE__ && Array.isArray(global.__ACTIVE_TOWER_ENGINE_INSTANCE__.activeBlessings))
            ? global.__ACTIVE_TOWER_ENGINE_INSTANCE__.activeBlessings
            : []
        }));
      }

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
      }, 750);
      };

      this._lastResumeLaunchAt = Date.now();
      const safeStartUi = () => {
        try {
          startTowerUiNow();
        } catch (uiErr) {
          console.error("[Extraction] startTowerUiNow failed:", uiErr);
          global.__MOAATH_EXTRACTION_ACTIVE__ = false;
          document.body.classList.remove("ma-in-extraction-mode");
          this._showFatalDiagnosticBanner("⚠️ تعذّر فتح رقعة البرج", (uiErr && uiErr.message) || uiErr);
          if (hub && typeof hub.open === "function") hub.open("towers");
        }
      };
      if (had3D) {
        setTimeout(safeStartUi, 85);
      } else {
        safeStartUi();
      }
      } catch (launchErr) {
        console.error("[Extraction] launchExtractionGameplay failed:", launchErr);
        global.__MOAATH_EXTRACTION_ACTIVE__ = false;
        document.body.classList.remove("ma-in-extraction-mode");
        this._showFatalDiagnosticBanner("⚠️ خطأ عند تجهيز البرج", (launchErr && launchErr.message) || launchErr);
        if (hub && typeof hub.open === "function") hub.open("towers");
      }
    },

    mount(containerId) {
      this._installDelegatedTowerClicksOnce();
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
      const tickets = (hub.playerState && hub.playerState.daily_tickets) || { used: 0, max: 3, remaining: 3 };
      const activeSoloTid = this.soloTowerId || (global.MoaathTowerAscentMap && global.MoaathTowerAscentMap.selectedTowerId) || "tower_flame_ash";
      const towerHighestMap = (hub.playerState && hub.playerState.tower_highest) || {};
      const myTowerHi = Math.max(0, Math.floor(Number(towerHighestMap[activeSoloTid] || 0)));
      const recStartsMap = (hub.playerState && hub.playerState.recommended_starts) || {};
      const autoResumeFl = Number(recStartsMap[activeSoloTid] || (global.FORGE_CATALOG && global.FORGE_CATALOG.getResumeStartFloor ? global.FORGE_CATALOG.getResumeStartFloor(myTowerHi, false) : (myTowerHi > 10 ? Math.floor((myTowerHi - 10) / 5) * 5 : 1)));
      const unlockedFloorsSet = new Set([1]);
      if (autoResumeFl > 1) unlockedFloorsSet.add(autoResumeFl);
      // Endless F501+ lives in dedicated js/endless_survival_battle.js arena!
      const unlockedFloorsList = Array.from(unlockedFloorsSet).sort((a, b) => a - b);
      if (!this.selectedStartFloor || !unlockedFloorsSet.has(Number(this.selectedStartFloor))) {
        this.selectedStartFloor = autoResumeFl > 1 ? autoResumeFl : 1;
      }
      if (this.selectedGateId !== "silver") this.useEmbersExplore = false;
      const activeRun = client.activeRun;
      const pools = (client.poolsData && client.poolsData.pools) || {};
      const fourTreasury = (client.poolsData && client.poolsData.four_legends_treasury) || { pool_amount: 0 };
      const stabReserve = (client.poolsData && client.poolsData.stabilization_reserve) || { balance: 0 };

      if (!this.selectedWeaponId && ownedWeapons.length) {
        this.selectedWeaponId = ownedWeapons[0].instance_id;
      }
      if (tickets.remaining <= 0) {
        this.useFreeTicket = false;
      } else if (this.selectedGateId === "bronze" && Number((hub.playerState && hub.playerState.wallet && hub.playerState.wallet.withdrawable_balance) || 0) < 5) {
        this.useFreeTicket = true;
      }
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

      const dcSettled = (hub.playerState && hub.playerState.disconnect_settled) || [];
      const dcNoticeHtml = dcSettled.length ? `
        <div class="ma-hub-card" style="border-color:#38bdf8;background:rgba(14,116,144,0.22);">
          <div style="font-weight:900;color:#7dd3fc;font-size:12.5px;">🛡️ حماية انقطاع الإنترنت (90 ثانية)</div>
          <div style="font-size:11.5px;color:#e2e8f0;margin-top:3px;">
            ${dcSettled.map((s) => s.outcome === "auto_extracted_disconnect"
              ? `✅ تم استخراج ${s.items_count} غنيمة بأمان لآخر بوابة اجتزتها (طابق ${s.floor}) وأُضيفت لحقيبتك.`
              : `⚠️ انتهت جولة منقطعة قبل أول بوابة استخراج (طابق ${s.floor}).`).join("<br/>")}
          </div>
        </div>
      ` : "";
      const remRecSec = Number((activeRun && activeRun.remaining_recovery_sec) || 0);
      const GATE_AR_MAP = { bronze: "الرماد والحديد", silver: "الصقيع الساكن", gold: "العاصفة المسنّنة", eclipse: "السموم والكسوف", four_legends: "السندان المطلق" };
      const activeGateAr = (activeRun && GATE_AR_MAP[activeRun.gate_id]) || (activeRun && activeRun.gate_id) || "الرماد والحديد";
      const activeRunHtml = dcNoticeHtml + (activeRun ? `
        <div class="ma-hub-card" style="padding:8px 10px;margin-bottom:8px;border-color:#22c55e;background:rgba(20,83,45,0.28);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <div style="min-width:0;flex:1;">
              <div style="font-size:11.5px;font-weight:900;color:#4ade80;">⚡ جولة نشطة: ${activeGateAr} (ط${activeRun.live_floor || activeRun.current_checkpoint || activeRun.start_floor})</div>
              <div style="font-size:10px;color:#cbd5e1;">آخر بوابة آمنة: ط${activeRun.current_checkpoint || 0}${remRecSec > 0 ? ` • ⏳ ${remRecSec}ث` : ""}</div>
            </div>
            <div style="display:flex;gap:5px;flex-shrink:0;">
              <button type="button" id="ma-resume-btn" style="padding:6px 10px;border:none;border-radius:8px;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;font-size:10.5px;font-weight:900;cursor:pointer;">▶️ متابعة</button>
              <button type="button" id="ma-extract-btn" style="padding:6px 9px;border:none;border-radius:8px;background:#059669;color:#fff;font-size:10.5px;font-weight:900;cursor:pointer;">🛡️ استخراج</button>
              <button type="button" id="ma-fail-btn" style="padding:6px 9px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-size:10.5px;font-weight:900;cursor:pointer;">إنهاء</button>
            </div>
          </div>
        </div>
      ` : "");

      const toolsBeltHtml = ownedTools.length ? `
        <div style="margin-top:8px;">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:4px;">3. حزام الأدوات التكتيكية للقتال (اختر حتى 3 أدوات):</div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;">
            ${ownedTools.map((t) => {
              const sel = this.selectedToolIds.includes(t.instance_id);
              return `
                <button type="button" class="ma-tool-pick" data-inst="${t.instance_id}" style="flex:0 0 auto;display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:9px;border:1.5px solid ${sel ? "#38bdf8" : "#334155"};background:${sel ? "rgba(56,189,248,0.16)" : "#0b1120"};color:#fff;font-size:11px;cursor:pointer;">
                  <img src="${hub.resolveAssetIcon(t.template_id)}" style="width:20px;height:20px;object-fit:contain;border-radius:4px;" onerror="this.onerror=null;this.src=window.MoaathForgeHub.resolveAssetFallback('${t.template_id}');" />
                  <span>${hub.getItemNameAr(t.template_id)} (${t.uses_remaining})</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      host.innerHTML = `
        ${(!this.soloTowerId && Math.floor(Number(stabReserve.balance || 0)) > 0) ? `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:10px;background:rgba(15,23,42,0.92);border:1px solid #38bdf866;margin-bottom:8px;font-size:11px;">
            <span style="color:#7dd3fc;font-weight:800;">🛡️ احتياطي تثبيت الأبراج (من الحداد والسوق)</span>
            <strong style="color:#fde047;">🪙 ${Math.floor(Number(stabReserve.balance || 0)).toLocaleString("en-US")} سبيكة</strong>
          </div>
        ` : ""}
        ${activeRunHtml}
        ${(() => {
          const curWpnObj = ownedWeapons.find((w) => w.instance_id === this.selectedWeaponId) || ownedWeapons[0];
          const curWpnName = curWpnObj ? ((liveWeapons[curWpnObj.template_id] && liveWeapons[curWpnObj.template_id].ar) || curWpnObj.template_id) : "بلا سلاح";
          const curWpnDur = curWpnObj ? (curWpnObj.durability ?? 100) : 0;
          const curWpnLvl = curWpnObj ? (curWpnObj.upgrade_level || 0) : 0;
          const curWpnIco = curWpnObj ? hub.resolveAssetIcon(curWpnObj.template_id) : "assets/forge/wpn_iron_blade.webp";
          const isExp = Boolean(this.loadoutExpanded);
          return `
        <div class="ma-hub-card" style="padding:9px 10px;margin-bottom:9px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <div style="display:flex;align-items:center;gap:7px;min-width:0;flex:1;">
              <img src="${curWpnIco}" alt="" style="width:28px;height:28px;object-fit:contain;border-radius:7px;background:#020617;padding:2px;border:1px solid #facc1566;flex-shrink:0;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
              <div style="min-width:0;">
                <div style="font-size:11.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${curWpnName} (+${curWpnLvl}) <span style="color:#4ade80;">♾️ دائم</span></div>
                <div style="font-size:10px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  <b style="color:${activeGateObj.color};">${activeGateObj.name}</b> • 🎫 ${tickets.remaining}/${tickets.max}${this.selectedToolIds.length ? ` • 🧰 ${this.selectedToolIds.length}/3` : ""}
                </div>
              </div>
            </div>
            <button type="button" id="ma-toggle-loadout-btn" style="flex:0 0 auto;padding:6px 10px;border-radius:9px;border:1px solid ${isExp ? "#f59e0b" : "#38bdf8"};background:${isExp ? "rgba(245,158,11,0.18)" : "#0b1120"};color:${isExp ? "#fde047" : "#7dd3fc"};font-size:11px;font-weight:900;cursor:pointer;">${isExp ? "▲ إخفاء" : "⚙️ تعديل العتاد"}</button>
          </div>
          <div id="ma-loadout-drawer" style="display:${isExp ? "block" : "none"};margin-top:9px;padding-top:9px;border-top:1px dashed #334155;">`;
        })()}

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
                    <div style="font-size:10px;color:#4ade80;">♾️ سلاح دائم</div>
                  </div>
                </button>
              `;
            }).join("") : `<div style="font-size:12px;color:#f87171;">لا يوجد سلاح مملوك بعد.</div>`}
          </div>

          ${!this.soloTowerId ? `
          <div style="font-size:11px;color:#94a3b8;margin-bottom:5px;">2. اختر البوابة:</div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:8px;">
            ${GATE_OPTIONS.map((g) => {
              const sel = g.id === this.selectedGateId;
              return `
                <button type="button" class="ma-gate-pick" data-gate="${g.id}" style="flex:0 0 112px;padding:7px 6px;border-radius:10px;border:1.5px solid ${sel ? g.color : "#334155"};background:${sel ? "rgba(56,189,248,0.14)" : "#0b1120"};color:#fff;cursor:pointer;text-align:center;">
                  <div style="font-size:12px;font-weight:800;color:${g.color};">${g.name}</div>
                  <div style="font-size:10px;color:#cbd5e1;">${g.range}</div>
                  <div style="font-size:10px;color:#94a3b8;">${g.fee}</div>
                </button>
              `;
            }).join("")}
          </div>` : ""}

          ${(!this.soloTowerId || this.soloTowerId === "tower_flame_ash") ? `<label style="display:flex;align-items:center;gap:6px;font-size:11px;color:${tickets.remaining > 0 ? "#fde047" : "#64748b"};cursor:pointer;background:#0b1120;padding:7px 9px;border-radius:8px;border:1px solid #1e293b;">
            <input type="checkbox" id="ma-free-ticket-chk" ${this.useFreeTicket && tickets.remaining > 0 ? "checked" : ""} ${tickets.remaining <= 0 ? "disabled" : ""} style="width:auto;" />
            <span>استخدام تذكرة يومية مجانية للبرج 1 (${tickets.remaining}/${tickets.max} متبقية — خامات تدريب)</span>
          </label>` : ""}

          ${this.selectedGateId === "silver" ? `
          <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#fb923c;cursor:pointer;background:rgba(249,115,22,0.10);padding:7px 9px;border-radius:8px;border:1px solid rgba(249,115,22,0.45);margin-top:6px;">
            <input type="checkbox" id="ma-embers-explore-chk" ${this.useEmbersExplore ? "checked" : ""} style="width:auto;" />
            <span>🔥 استكشاف البرج الثاني بجمر السندان (20 جمر — خامات تدريب للتصنيع بدون صرف سبائك)</span>
          </label>` : ""}

          ${unlockedFloorsList.length > 1 ? `
          <div style="margin-top:7px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0b1120;padding:6px 9px;border-radius:8px;border:1px solid #334155;">
            <span style="font-size:11px;color:#7dd3fc;font-weight:800;">🚪 استئناف ذكي (أعلى طابق − 10):</span>
            <select id="ma-start-floor-sel" style="background:#020617;color:#fde047;border:1px solid #38bdf866;border-radius:7px;padding:4px 8px;font-size:11px;font-weight:800;">
              ${unlockedFloorsList.map((fl) => `<option value="${fl}" ${Number(this.selectedStartFloor) === fl ? "selected" : ""}>${fl === 1 ? "طابق 1 (بداية جديدة)" : (fl >= 501 ? "👑 طابق 501+ (البرج اللانهائي للعرش)" : `طابق ${fl} (مجاني • −10 من ${myTowerHi})`)}</option>`).join("")}
            </select>
          </div>` : ""}

          ${toolsBeltHtml}
          </div>
        </div>

        <div class="ma-panel" dir="rtl">
          ${!this.soloTowerId ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:9px;flex-wrap:wrap;">
            <h3 style="margin:0;color:#38bdf8;font-size:14.5px;">🗼 الأبراج الخمسة (حتى ط500)</h3>
            <div style="display:inline-flex;background:#0b1120;border:1px solid #334155;border-radius:999px;padding:2px;gap:2px;">
              <button type="button" class="ma-tview-btn" data-vmode="ascent" style="border:none;border-radius:999px;padding:4px 9px;font-size:10.5px;font-weight:800;cursor:pointer;background:${this.towerViewMode === "ascent" ? "#f59e0b" : "transparent"};color:${this.towerViewMode === "ascent" ? "#0b1120" : "#94a3b8"};">🗺️ خريطة الصعود</button>
              <button type="button" class="ma-tview-btn" data-vmode="cards" style="border:none;border-radius:999px;padding:4px 9px;font-size:10.5px;font-weight:800;cursor:pointer;background:${this.towerViewMode === "cards" ? "#f59e0b" : "transparent"};color:${this.towerViewMode === "cards" ? "#0b1120" : "#94a3b8"};">📋 بطاقات</button>
            </div>
          </div>` : ""}
          <div id="ma-ascent-map-host" style="display:${this.towerViewMode === "ascent" ? "block" : "none"};"></div>
          <div id="ma-tower-cards-host" style="display:${this.towerViewMode === "cards" ? "flex" : "none"};flex-direction:column;gap:11px;">
            ${towers.map((t) => {
              const theme = TOWER_THEME_MAP[t.id] || { label: "⚡ برج عنصري", border: "#38bdf8", bg: "#0f172a", summit: "مخطط خارق" };
              const name = t.ar || t.nameAr || t.id;
              const liveStatus = (releases[t.id] && releases[t.id].status) || t.defaultStatus || "available";
              const isLocked = liveStatus !== "available" && !isSandbox;
              const isFour = t.type === "four_legends";
              const poolInfo = pools[t.id];
              const activePoolAmt = poolInfo ? Number(poolInfo.remaining_loot_pool || 0) : 100;
              const poolBadge = isFour
                ? `👑 خزينة الأساطير: ${Math.floor(Number(fourTreasury.pool_amount || 0)).toLocaleString("en-US")} عملة`
                : poolInfo
                  ? `💎 وعاء الـ 6 ساعات الحالي: <b style="color:#fde047;">${activePoolAmt.toLocaleString("en-US")} عملة</b> • ⏳ ${formatCountdown(poolInfo.window_ends_at)}`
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
                        <button type="button" class="ma-boss-preview-btn" data-tid="${t.id}" style="flex-shrink:0;padding:5px 8px;border-radius:8px;border:1px solid ${sb.accentColor};background:rgba(15,23,42,0.92);color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">🗺️ الزعماء (100–500)</button>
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

      const toggleLoadBtn = host.querySelector("#ma-toggle-loadout-btn");
      if (toggleLoadBtn) {
        toggleLoadBtn.addEventListener("click", () => {
          this.loadoutExpanded = !this.loadoutExpanded;
          this.mount(containerId);
        });
      }
      host.querySelectorAll(".ma-wpn-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.selectedWeaponId = b.getAttribute("data-inst");
          this.mount(containerId);
        });
      });
      const GATE_TO_TOWER_252 = {
        bronze: "tower_flame_ash",
        silver: "tower_frost_storm",
        gold: "tower_roots_venom",
        eclipse: "tower_dawn_eclipse",
        four_legends: "tower_four_legends"
      };
      host.querySelectorAll(".ma-gate-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.selectedGateId = b.getAttribute("data-gate");
          if (this.selectedGateId !== "bronze") this.useFreeTicket = false;
          if (this.selectedGateId !== "silver") this.useEmbersExplore = false;
          if (global.MoaathTowerAscentMap && GATE_TO_TOWER_252[this.selectedGateId]) {
            global.MoaathTowerAscentMap.selectedTowerId = GATE_TO_TOWER_252[this.selectedGateId];
            global.MoaathTowerAscentMap.selectedFloor = 1;
            global.MoaathTowerAscentMap._savedScrollTop = null;
          }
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
      const embChk = host.querySelector("#ma-embers-explore-chk");
      if (embChk) {
        embChk.addEventListener("change", () => {
          this.useEmbersExplore = Boolean(embChk.checked);
          if (this.useEmbersExplore) this.useFreeTicket = false;
        });
      }
      const sfSel = host.querySelector("#ma-start-floor-sel");
      if (sfSel) {
        sfSel.addEventListener("change", () => {
          this.selectedStartFloor = Math.max(1, Number(sfSel.value || 1));
        });
      }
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
          if (client.activeRun && !btn.getAttribute("data-confirmed-overwrite")) {
            btn.setAttribute("data-confirmed-overwrite", "1");
            btn.textContent = "⚠️ لديك جولة نشطة — اضغط مجدداً لبدء جولة جديدة";
            hub.showToast("⚠️ لديك جولة نشطة بالأعلى! اضغط «متابعة اللعب» مجاناً أو اضغط دخول مجدداً لإلغائها.", true);
            setTimeout(() => {
              if (btn.isConnected) {
                btn.removeAttribute("data-confirmed-overwrite");
                btn.textContent = `⚔️ دخول ${(tMeta && tMeta.ar) || "البرج"} واللعب الآن`;
              }
            }, 4500);
            return;
          }
          btn.removeAttribute("data-confirmed-overwrite");
          btn.disabled = true;
          btn.textContent = "⏳ جاري فتح بوابة البرج...";
          const reqStartFl = Math.max(1, Number(this.selectedStartFloor || 1));
          const res = await client.startRun({
            towerId,
            gateId: (tMeta && tMeta.gateId) || this.selectedGateId,
            weaponInstanceId: this.selectedWeaponId,
            startFloor: reqStartFl,
            endlessMode: reqStartFl >= 501,
            useFreeTicket: this.useFreeTicket && this.selectedGateId === "bronze" && reqStartFl === 1,
            useEmbersExplore: Boolean(this.useEmbersExplore && this.selectedGateId === "silver" && reqStartFl === 1),
            equippedTools: this.selectedToolIds
          });
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          if (res && res.ok && res.run) {
            btn.disabled = false;
            btn.textContent = `⚔️ دخول ${(tMeta && tMeta.ar) || "البرج"} واللعب الآن`;
            await hub.syncLiveData();
            this.launchExtractionGameplay(res.run, tMeta);
          } else {
            btn.disabled = false;
            btn.textContent = `⚔️ دخول ${(tMeta && tMeta.ar) || "البرج"} واللعب الآن`;
            global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
          }
        });
      });

      host.querySelectorAll(".ma-tview-btn").forEach((b) => {
        b.addEventListener("click", () => {
          this.towerViewMode = b.getAttribute("data-vmode") || "ascent";
          this.mount(containerId);
        });
      });

      const ascentHost = host.querySelector("#ma-ascent-map-host");
      if (ascentHost && this.towerViewMode === "ascent" && global.MoaathTowerAscentMap) {
        global.MoaathTowerAscentMap.renderInto(ascentHost, {
          hub, client, towers, releases, isSandbox, pools, fourTreasury,
          activeRun, liveMats, gateOptions: GATE_OPTIONS,
          selectedGateId: this.selectedGateId,
          useFreeTicket: this.useFreeTicket,
          selectedWeaponMeta: (() => {
            const ow = ownedWeapons.find((w) => w.instance_id === this.selectedWeaponId) || ownedWeapons[0] || null;
            const tpl = ow ? (liveWeapons[ow.template_id] || {}) : {};
            const rar = String((ow && ow.rarity) || tpl.rarity || "common").toLowerCase();
            return {
              nameAr: (ow && (tpl.ar || ow.template_id)) || "بلا سلاح",
              upgradeLevel: ow ? Number(ow.upgrade_level || 0) : 0,
              durability: 100,
              powerScore: Number((hub.playerState && hub.playerState.hero_profile && hub.playerState.hero_profile.power_score) || 100),
              rarity: rar,
              isMythic: Boolean(rar === "mythic" || (ow && String(ow.template_id || "").startsWith("wpn_mythic_")))
            };
          })(),
          soloTowerMode: Boolean(this.soloTowerId),
          towerHighestMap: (hub.playerState && hub.playerState.tower_highest) || {},
          towerThronesMap: (hub.playerState && hub.playerState.tower_thrones) || {},
          tickets,
          getSupremeBossForTower: (tid) => this.getSupremeBossForTower(tid),
          formatCountdown,
          onSelectGate: (gId) => {
            this.selectedGateId = gId;
            if (gId !== "bronze") this.useFreeTicket = false;
            const bodyEl = document.querySelector("#ma-forge-modal .ma-hub-body");
            const savedOuterScroll = bodyEl ? bodyEl.scrollTop : 0;
            this.mount(containerId);
            if (bodyEl) requestAnimationFrame(() => { bodyEl.scrollTop = savedOuterScroll; });
          },
          onResumeRun: (tMeta) => {
            try {
              const runObj = activeRun || client.activeRun || (hub.playerState && hub.playerState.active_run);
              if (!runObj) {
                hub.showToast("⚠️ لا توجد جولة نشطة للاستكمال — ابدأ جولة جديدة.", true);
                return;
              }
              this.launchExtractionGameplay(runObj, tMeta);
            } catch (err) {
              console.error("[Extraction] onResumeRun error:", err);
              hub.showToast("⚠️ تعذّر استكمال الجولة: " + String((err && err.message) || err), true);
            }
          },
          onOpenBossRoadmap: (tid) => this.showTowerBossRoadmapModal(tid),
          onStartTower: async (tMeta, btnEl) => {
            try {
              const towerId = tMeta.id;
              if (tMeta && tMeta.forceEndless) {
                if (global.AnvilEndlessSurvivalBattle) {
                  global.AnvilEndlessSurvivalBattle.openArenaPreviewModal(towerId);
                } else {
                  hub.showToast("⚔️ ساحة «معركة البقاء اللانهائي» (ط501+) قادمة في التحديث القادم!", true);
                }
                return;
              }
              const selWpnObj = ownedWeapons.find((w) => w.instance_id === this.selectedWeaponId) || ownedWeapons[0] || null;
              const selWpnTpl = selWpnObj ? (liveWeapons[selWpnObj.template_id] || {}) : {};
              const isSelMythic = Boolean(selWpnObj && (String(selWpnObj.rarity || selWpnTpl.rarity || "").toLowerCase() === "mythic" || String(selWpnObj.template_id || "").startsWith("wpn_mythic_")));
              // v4.2.0 Strict Mythic Rules:
              // 1) Mythic weapons are FORBIDDEN in Towers 1..4!
              // 2) Tower 5 is HARD-LOCKED without a Mythic weapon!
              if (isSelMythic && towerId !== "tower_four_legends") {
                hub.showToast("🚫 يُمنع استخدام الأسلحة الأسطورية خارج البرج الخامس! اختر سلاحاً عادياً/نادراً/ملحمياً لهذا البرج.", true);
                return;
              }
              if (towerId === "tower_four_legends" && !isSelMythic) {
                hub.showToast("👑 يستحيل دخول البرج الخامس بدون سلاح أسطوري (Mythic)! اصنعه أولاً عند غورون.", true);
                return;
              }
              btnEl.removeAttribute("data-confirmed-void-aegis");
              if (client.activeRun && !btnEl.getAttribute("data-confirmed-overwrite")) {
                btnEl.setAttribute("data-confirmed-overwrite", "1");
                btnEl.style.opacity = "1";
                btnEl.textContent = "⚠️ لديك جولة نشطة — اضغط مجدداً لبدء جولة جديدة";
                hub.showToast("⚠️ لديك جولة نشطة! اضغط «▶️ متابعة» بالأعلى أو اضغط مجدداً لبدء جولة جديدة.", true);
                return;
              }
              btnEl.removeAttribute("data-confirmed-overwrite");
              btnEl.disabled = true;
              btnEl.textContent = "⏳ جاري فتح بوابة البرج...";
              const tHiNow = Math.max(0, Math.floor(Number((hub.playerState && hub.playerState.tower_highest && hub.playerState.tower_highest[towerId]) || 0)));
              const autoFl = (global.FORGE_CATALOG && global.FORGE_CATALOG.getResumeStartFloor) ? global.FORGE_CATALOG.getResumeStartFloor(tHiNow, false) : 1;
              const reqStartFl = (tMeta && tMeta.forceEndless) ? 501 : (this.useFreeTicket && towerId === "tower_flame_ash" ? 1 : Math.max(1, Number(this.selectedStartFloor || autoFl || 1)));
              const res = await client.startRun({
                towerId,
                gateId: (tMeta && tMeta.gateId) || this.selectedGateId,
                weaponInstanceId: this.selectedWeaponId,
                startFloor: reqStartFl,
                endlessMode: Boolean((tMeta && tMeta.forceEndless) || reqStartFl >= 501),
                useFreeTicket: this.useFreeTicket && towerId === "tower_flame_ash" && reqStartFl === 1,
                useEmbersExplore: Boolean(this.useEmbersExplore && towerId === "tower_frost_storm" && reqStartFl === 1),
                equippedTools: this.selectedToolIds
              });
              if (global.MoaathForgeVfxSfx) {
                res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
              }
              if (res && res.ok && res.run) {
                btnEl.disabled = false;
                btnEl.style.opacity = "1";
                btnEl.textContent = `⚔️ ابدأ الصعود الآن`;
                // Launch gameplay immediately; refresh live state in background so sync latency never blocks launch
                hub.syncLiveData().catch(() => {});
                this.launchExtractionGameplay(res.run, tMeta);
              } else {
                btnEl.disabled = false;
                btnEl.style.opacity = "1";
                btnEl.textContent = `⚔️ دخول ${(tMeta && tMeta.ar) || "البرج"} واللعب الآن`;
                global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
              }
            } catch (startErr) {
              console.error("[Extraction] onStartTower error:", startErr);
              this._showFatalDiagnosticBanner("⚠️ تعذّر فتح بوابة البرج", (startErr && startErr.message) || startErr);
            } finally {
              if (btnEl && btnEl.isConnected) {
                btnEl.disabled = false;
                btnEl.style.opacity = "1";
                if (String(btnEl.textContent || "").includes("جاري فتح")) {
                  btnEl.textContent = `⚔️ ابدأ الصعود الآن`;
                }
              }
            }
          }
        });
      } else if (this.towerViewMode === "ascent" && !global.MoaathTowerAscentMap) {
        const cardsHost = host.querySelector("#ma-tower-cards-host");
        if (cardsHost) cardsHost.style.display = "flex";
      }

      this._upgradeClassicGuardianEncounterOnce();
      host.querySelectorAll(".ma-boss-preview-btn").forEach((b) => {
        b.addEventListener("click", () => {
          this.showTowerBossRoadmapModal(b.getAttribute("data-tid"));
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
