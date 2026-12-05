// Anvil Towers (أبراج السندان) — 18 Heroes & 4 Guilds Engine v2.7.0 (P2-2 Zero-Loss Migration)
window.ARENA_CHAR_IMG_BASE = './assets/chars/';
window.ARENA_SHOP_IMG_BASE = './assets/shop/';

window.LEGACY_TO_HERO_MAP = {
  buddy: 'hero_kael',
  lolo: 'hero_lyra',
  noor: 'hero_sera',
  chef: 'hero_vulkan',
  pastry: 'hero_elara',
  athlete: 'hero_zane',
  sheikh: 'hero_thorin',
  saver: 'hero_darius',
  homemaker: 'hero_freya',
  coach_sakhr: 'hero_magnus',
  grand_chef: 'hero_valerian',
  princess_layla: 'hero_auria',
  butler_farid: 'hero_nyx',
  friend_fadi: 'hero_orion',
  anime_zain: 'hero_raiden',
  anime_ryu: 'hero_musashi',
  anime_ritaj: 'hero_kronos',
  friend_saad: 'hero_solaris'
};

window.ANVIL_GUILDS_V3 = {
  anvil: { id: 'anvil', ar: 'نقابة السندان', icon: '⚔️', color: '#f97316', bonusAr: 'قوة هجومية وشحن 6 حركات' },
  tempo: { id: 'tempo', ar: 'نقابة الزمن',   icon: '⏳', color: '#38bdf8', bonusAr: 'ثوانٍ إضافية وشحن 5 حركات' },
  dawn:  { id: 'dawn',  ar: 'نقابة الفجر',   icon: '☀️', color: '#facc15', bonusAr: 'صمود وحماية وشحن 6 حركات' },
  storm: { id: 'storm', ar: 'نقابة العاصفة', icon: '⚡', color: '#a855f7', bonusAr: 'زخم كومبو وشحن 5 حركات' }
};

window.normalizeAnvilHeroId = function(id) {
  const k = String(id || 'hero_kael').trim();
  return window.LEGACY_TO_HERO_MAP[k] || (window.ARENA_CHARACTERS && window.ARENA_CHARACTERS.some((c) => c.id === k) ? k : 'hero_kael');
};

window.ARENA_CHARACTERS = [
  {
    id: 'hero_kael', legacyId: 'buddy', name: 'كايل — نصل السندان', tier: 'basic',
    guild: 'anvil', guildAr: 'نقابة السندان', guildIcon: '⚔️',
    img: 'hero_kael.webp', evilImg: './assets/guardians/hero_kael_evil.webp', color: '#f97316',
    chargeMoves: 6,
    role: '⚔️ نقابة السندان', skillDesc: 'ضربة اللهب — شحن سريع للفتك (+ضرر سيوف) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا كايل، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة السندان!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_lyra', legacyId: 'lolo', name: 'ليرا — عدّاءة الزمن', tier: 'basic',
    guild: 'tempo', guildAr: 'نقابة الزمن', guildIcon: '⏳',
    img: 'hero_lyra.webp', evilImg: './assets/guardians/hero_lyra_evil.webp', color: '#38bdf8',
    chargeMoves: 5,
    role: '⏳ نقابة الزمن', skillDesc: 'ومضة الساعة — إيقاع زمني متفوق (+ثوانٍ إضافية) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا ليرا، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الزمن!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_sera', legacyId: 'noor', name: 'سيرا — حارسة الفجر', tier: 'basic',
    guild: 'dawn', guildAr: 'نقابة الفجر', guildIcon: '☀️',
    img: 'hero_sera.webp', evilImg: './assets/guardians/hero_sera_evil.webp', color: '#fbbf24',
    chargeMoves: 6,
    role: '☀️ نقابة الفجر', skillDesc: 'درع الإشراق — ثبات وصمود وحماية بصرية • شحن الخاصة في 6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا سيرا، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الفجر!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_vulkan', legacyId: 'chef', name: 'فولكان — صاهر الحديد', tier: 'basic',
    guild: 'anvil', guildAr: 'نقابة السندان', guildIcon: '⚔️',
    img: 'hero_vulkan.webp', evilImg: './assets/guardians/hero_vulkan_evil.webp', color: '#ef4444',
    chargeMoves: 6,
    role: '⚔️ نقابة السندان', skillDesc: 'حمم الأتون — شحن سريع للفتك (+ضرر سيوف) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا فولكان، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة السندان!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_elara', legacyId: 'pastry', name: 'إيلارا — خيميائية الرمل', tier: 'basic',
    guild: 'tempo', guildAr: 'نقابة الزمن', guildIcon: '⏳',
    img: 'hero_elara.webp', evilImg: './assets/guardians/hero_elara_evil.webp', color: '#ec4899',
    chargeMoves: 5,
    role: '⏳ نقابة الزمن', skillDesc: 'رمل التوازن — إيقاع زمني متفوق (+ثوانٍ إضافية) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا إيلارا، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الزمن!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_zane', legacyId: 'athlete', name: 'زين — صاعقة الوادي', tier: 'basic',
    guild: 'storm', guildAr: 'نقابة العاصفة', guildIcon: '⚡',
    img: 'hero_zane.webp', evilImg: './assets/guardians/hero_zane_evil.webp', color: '#22c55e',
    chargeMoves: 5,
    role: '⚡ نقابة العاصفة', skillDesc: 'اندفاع الرعد — كومبو متسارع ومضاعفة الشرارات • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا زين، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة العاصفة!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_thorin', legacyId: 'sheikh', name: 'ثورين — عميد المطرقة', tier: 'basic',
    guild: 'anvil', guildAr: 'نقابة السندان', guildIcon: '⚔️',
    img: 'hero_thorin.webp', evilImg: './assets/guardians/hero_thorin_evil.webp', color: '#d97706',
    chargeMoves: 6,
    role: '⚔️ نقابة السندان', skillDesc: 'زلزال السندان — شحن سريع للفتك (+ضرر سيوف) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا ثورين، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة السندان!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_darius', legacyId: 'saver', name: 'داريوس — حارس الخزائن', tier: 'basic',
    guild: 'dawn', guildAr: 'نقابة الفجر', guildIcon: '☀️',
    img: 'hero_darius.webp', evilImg: './assets/guardians/hero_darius_evil.webp', color: '#14b8a6',
    chargeMoves: 6,
    role: '☀️ نقابة الفجر', skillDesc: 'بصيرة السبائك — ثبات وصمود وحماية بصرية • شحن الخاصة في 6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا داريوس، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الفجر!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_freya', legacyId: 'homemaker', name: 'فريا — درع الوادي', tier: 'basic',
    guild: 'dawn', guildAr: 'نقابة الفجر', guildIcon: '☀️',
    img: 'hero_freya.webp', evilImg: './assets/guardians/hero_freya_evil.webp', color: '#a78bfa',
    chargeMoves: 6,
    role: '☀️ نقابة الفجر', skillDesc: 'تطهير الساحة — ثبات وصمود وحماية بصرية • شحن الخاصة في 6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا فريا، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الفجر!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_magnus', legacyId: 'coach_sakhr', name: 'ماغنوس — عملاق الصهارة', tier: 'vip',
    guild: 'anvil', guildAr: 'نقابة السندان', guildIcon: '⚔️',
    img: 'hero_magnus.webp', evilImg: './assets/guardians/hero_magnus_evil.webp', color: '#ea580c',
    chargeMoves: 6,
    role: '⚔️ نقابة السندان', skillDesc: 'مطرقة البركان — شحن سريع للفتك (+ضرر سيوف) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا ماغنوس، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة السندان!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_valerian', legacyId: 'grand_chef', name: 'فاليريان — سيد الفولاذ', tier: 'vip',
    guild: 'anvil', guildAr: 'نقابة السندان', guildIcon: '⚔️',
    img: 'hero_valerian.webp', evilImg: './assets/guardians/hero_valerian_evil.webp', color: '#dc2626',
    chargeMoves: 6,
    role: '⚔️ نقابة السندان', skillDesc: 'وهج الصهر — شحن سريع للفتك (+ضرر سيوف) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا فاليريان، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة السندان!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_auria', legacyId: 'princess_layla', name: 'أوريا — أميرة الفجر', tier: 'vip',
    guild: 'dawn', guildAr: 'نقابة الفجر', guildIcon: '☀️',
    img: 'hero_auria.webp', evilImg: './assets/guardians/hero_auria_evil.webp', color: '#facc15',
    chargeMoves: 6,
    role: '☀️ نقابة الفجر', skillDesc: 'هالة الشروق — ثبات وصمود وحماية بصرية • شحن الخاصة في 6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا أوريا، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الفجر!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_nyx', legacyId: 'butler_farid', name: 'نيكس — شبح العاصفة', tier: 'vip',
    guild: 'storm', guildAr: 'نقابة العاصفة', guildIcon: '⚡',
    img: 'hero_nyx.webp', evilImg: './assets/guardians/hero_nyx_evil.webp', color: '#8b5cf6',
    chargeMoves: 5,
    role: '⚡ نقابة العاصفة', skillDesc: 'قطع الظلال — كومبو متسارع ومضاعفة الشرارات • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا نيكس، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة العاصفة!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_orion', legacyId: 'friend_fadi', name: 'أوريون — راصد النجوم', tier: 'vip',
    guild: 'tempo', guildAr: 'نقابة الزمن', guildIcon: '⏳',
    img: 'hero_orion.webp', evilImg: './assets/guardians/hero_orion_evil.webp', color: '#06b6d4',
    chargeMoves: 5,
    role: '⏳ نقابة الزمن', skillDesc: 'مدار الكواكب — إيقاع زمني متفوق (+ثوانٍ إضافية) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا أوريون، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الزمن!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_raiden', legacyId: 'anime_zain', name: 'رايدن — إمبراطور البرق', tier: 'vip',
    guild: 'storm', guildAr: 'نقابة العاصفة', guildIcon: '⚡',
    img: 'hero_raiden.webp', evilImg: './assets/guardians/hero_raiden_evil.webp', color: '#3b82f6',
    chargeMoves: 5,
    role: '⚡ نقابة العاصفة', skillDesc: 'عاصفة الصواعق — كومبو متسارع ومضاعفة الشرارات • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا رايدن، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة العاصفة!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_musashi', legacyId: 'anime_ryu', name: 'موساشي — ساموراي الظل', tier: 'vip',
    guild: 'storm', guildAr: 'نقابة العاصفة', guildIcon: '⚡',
    img: 'hero_musashi.webp', evilImg: './assets/guardians/hero_musashi_evil.webp', color: '#9333ea',
    chargeMoves: 5,
    role: '⚡ نقابة العاصفة', skillDesc: 'سيف السكون — كومبو متسارع ومضاعفة الشرارات • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا موساشي، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة العاصفة!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_kronos', legacyId: 'anime_ritaj', name: 'كرونوس — حارس الساعات', tier: 'vip',
    guild: 'tempo', guildAr: 'نقابة الزمن', guildIcon: '⏳',
    img: 'hero_kronos.webp', evilImg: './assets/guardians/hero_kronos_evil.webp', color: '#22d3ee',
    chargeMoves: 5,
    role: '⏳ نقابة الزمن', skillDesc: 'تجميد الدهر — إيقاع زمني متفوق (+ثوانٍ إضافية) • شحن الخاصة في 5–6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا كرونوس، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الزمن!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  },
  {
    id: 'hero_solaris', legacyId: 'friend_saad', name: 'سولاريس — أسطورة الضياء', tier: 'vip',
    guild: 'dawn', guildAr: 'نقابة الفجر', guildIcon: '☀️',
    img: 'hero_solaris.webp', evilImg: './assets/guardians/hero_solaris_evil.webp', color: '#c084fc',
    chargeMoves: 6,
    role: '☀️ نقابة الفجر', skillDesc: 'شعاع المجرة — ثبات وصمود وحماية بصرية • شحن الخاصة في 6 حركات',
    lines: {
      welcome: 'السندان يناديك! أنا سولاريس، جاهزٌ لصعود الأبراج معك.',
      start: 'اشحذ نصلك وركّز على الكومبو — النصر لنقابتنا!',
      win: 'انتصارٌ يليق بأبطال نقابة الفجر!',
      lose: 'كل جولة تصقل مهارتك أكثر؛ عُد إلى السندان وانطلق مجدداً.',
      shop: 'اختيارٌ ذكي سيزيد هيبتك في وادي السندان!'
    }
  }
];

window.ARENA_SHOP_ITEMS = [
  {
    id: 'tower_bomb', name: 'قنبلة البرج (3×3)', emoji: '💣', img: 'tower_bomb.png',
    price: 25, type: 'tactical', category: 'tactical', rarity: 'rare', games: ['tower_match'],
    desc: 'تبدأ جولتك في البرج بقطعة قنبلة 3×3 جاهزة للتفجير (حد أقصى أداة واحدة للجولة).'
  },
  {
    id: 'tower_row', name: 'مدفع الصف الخارق', emoji: '⚡', img: 'tower_row.png',
    price: 20, type: 'tactical', category: 'tactical', rarity: 'common', games: ['tower_match'],
    desc: 'تبدأ جولتك بقطعة مدفع صف تمسح صفاً كاملاً بضربة واحدة.'
  },
  {
    id: 'tower_wildcard', name: 'جوكر البداية', emoji: '🃏', img: 'tower_wildcard.png',
    price: 35, type: 'tactical', category: 'tactical', rarity: 'epic', games: ['tower_match'],
    desc: 'تبدأ جولتك بجوهرة طيف خارقة تنقذك وتصنع كومبو مدمّراً.'
  },
  {
    id: 'double_xp', name: 'مضاعف XP (للتقدم فقط)', emoji: '✨', img: 'double_xp.png',
    price: 15, type: 'tactical', category: 'tactical', rarity: 'common', games: ['tower_match'],
    desc: 'يضاعف نقاط الخبرة (XP) لفتح الإطارات الـ 15 أسرع دون أي تأثير على التوازن.'
  },
  {
    id: 'streak_shield', name: 'حماية السلسلة', emoji: '🔥', img: 'shield_1.png',
    price: 30, type: 'passive', category: 'tactical', rarity: 'epic', games: ['tower_match'],
    desc: 'يحمي سلسلة مسار الـ 360 يوماً أو سلسلة انتصاراتك في PvP تلقائياً.'
  },
  {
    id: 'arena_pass', name: 'تذكرة الساحة (5 جولات)', emoji: '🎟️', img: 'arena_pass.png',
    price: 40, type: 'pass', category: 'bundles', rarity: 'legendary', games: ['tower_match'],
    desc: '5 تذاكر دخول لتحديات الساحة بسعر 4 جولات فقط!'
  }
];

window.ArenaVoice = {
  audioBaseUrl: './assets/audio/',
  currentAudio: null,

  getChar(id) {
    const norm = window.normalizeAnvilHeroId(id);
    return window.ARENA_CHARACTERS.find((c) => c.id === norm) || window.ARENA_CHARACTERS[0];
  },

  getCharImgUrl(id) {
    const ch = this.getChar(id);
    return `${window.ARENA_CHAR_IMG_BASE}${ch.img}`;
  },

  getCharEvilImgUrl(id) {
    const ch = this.getChar(id);
    return ch.evilImg || `./assets/guardians/${ch.id}_evil.webp`;
  },

  getShopImgUrl(item) {
    return `${window.ARENA_SHOP_IMG_BASE}${item.img}`;
  },

  applyThemeAura(charId) {
    const ch = this.getChar(charId);
    document.documentElement.style.setProperty('--char-aura', ch.color || '#f59e0b');
  },

  speak(charId, eventType = 'welcome', customText = null) {
    const ch = this.getChar(charId);
    const text = customText || (ch.lines && ch.lines[eventType]) || ch.lines.welcome;
    this.applyThemeAura(ch.id);

    const bubble = document.getElementById('companionBubble');
    const nameEl = document.getElementById('companionName');
    const avatarBox = document.getElementById('companionAvatar');
    if (bubble && nameEl) {
      nameEl.textContent = ch.name;
      bubble.textContent = text;
      if (avatarBox) {
        const imgUrl = this.getCharImgUrl(ch.id);
        avatarBox.innerHTML = `<img src="${imgUrl}" alt="${ch.name}" onerror="this.parentElement.textContent='${ch.guildIcon || '⚔️'}'" />`;
        avatarBox.classList.remove('pop-anim');
        void avatarBox.offsetWidth;
        avatarBox.classList.add('pop-anim');
      }
    }

    if (localStorage.getItem('arena_data_saver') === '1') return;

    try {
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      }
      const audio = new Audio(`${this.audioBaseUrl}${ch.legacyId || ch.id}_${eventType}.mp3`);
      audio.volume = 0.85;
      this.currentAudio = audio;
      audio.play().catch(() => {});
    } catch (e) {}
  }
};
