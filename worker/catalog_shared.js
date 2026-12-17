/**
 * Infinite Evolution — Shared Full 155-Item Catalog, 7 Commanders & Unified Economy
 * Phase 2 (v1.1.0 #201) — GDD v3.2 FINAL Exact Pricing (1 Coin = 1 SYP • $1 = 150)
 * Extensible: supports remote extensions via ie_world/config/extensions without breaking saves.
 */

export const SCHEMA_VERSION = 3;
export const CATALOG_VERSION = '3.4.0-b340';

export const DEFAULT_LIVE_CONFIG = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  catalogVersion: CATALOG_VERSION,
  usd_to_syp: 150,
  coins_per_syp: 1,
  coins_per_usd: 150,
  instant_charge_price_coins: 60,
  instant_charge_pack10_usd: 1.5,
  instant_charge_pack10_syp: 225,
  revive_price_coins: 30,
  defeat_keep_coins_ratio: 0.25,
  energy_max_free: 6,
  energy_regen_ms: 3600000,
  energy_ad_daily_max: 3,
  salvage_free_ratio: 0.70,
  salvage_ad_ratio: 0.90,
  test_drive_cooldown_hours: 24,
  max_instant_charge_competitive: 1,
  referral_enabled: true,
  referral_rate: 0.02,
  referral_tz_offset_hours: 3,
  referral_bind_max_stage: 5,
  referral_bind_window_hours: 24,
  ult_cooldowns_sec: [30, 60, 90],
  sham_cash_wallet: {
    name: 'معاذ العلي',
    id: 'da3e13cd8a2ef2af282445e148df9599',
    whatsapp: '963965461504'
  },
  extensions: {
    items: {},
    commanders: {},
    bosses: {},
    roads: {}
  },
  prices_override: {}
});

export const COIN_PACKS = Object.freeze([
  { id: 'pack_starter', nameAr: 'باقة الانطلاق', nameEn: 'Starter Pack', usd: 1, syp: 150, coins: 150, bonusPct: 0 },
  { id: 'pack_driver', nameAr: 'باقة السائق', nameEn: 'Driver Pack', usd: 3, syp: 450, coins: 480, bonusPct: 7 },
  { id: 'pack_pro', nameAr: 'باقة المحترف', nameEn: 'Pro Pack', usd: 5, syp: 750, coins: 825, bonusPct: 10 },
  { id: 'pack_elite', nameAr: 'باقة النخبة', nameEn: 'Elite Pack', usd: 10, syp: 1500, coins: 1750, bonusPct: 17 },
  { id: 'pack_legend', nameAr: 'باقة الأسطورة', nameEn: 'Legend Pack', usd: 25, syp: 3750, coins: 4600, bonusPct: 23 }
]);

export const TIER_BASE_UPGRADE_COST = Object.freeze({
  std: 18,
  vip: 45,
  leg: 90
});

/**
 * Quadratic Upgrade Cost Formula (GDD v3.2 FINAL):
 * UpgradeCost(L -> L+1) = round(C_base * (1 + 0.24*(L-1) + 0.014*(L-1)^2))
 */
export function calcUpgradeCost(tier, currentLevel) {
  const cBase = TIER_BASE_UPGRADE_COST[tier] ?? 18;
  const lv = Math.max(1, Math.floor(Number(currentLevel) || 1));
  const d = lv - 1;
  return Math.round(cBase * (1 + 0.24 * d + 0.014 * d * d));
}

export function calcCommanderUpgradeCost(tier, currentStrikeLevel) {
  const base = tier === 'leg' ? 110 : tier === 'vip' ? 60 : 30;
  const lv = Math.max(1, Math.floor(Number(currentStrikeLevel) || 1));
  const d = lv - 1;
  return Math.round(base * (1 + 0.22 * d + 0.012 * d * d));
}

/**
 * Linear Power Growth Formula (GDD v3.2 FINAL):
 * Power(L) = P_base * (1 + 0.08 * (L - 1))
 */
export function calcScaledPower(basePower, level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Number((basePower * (1 + 0.08 * (lv - 1))).toFixed(2));
}

const VFX_FAMILY_ORDER = [
  'ballistic', 'incendiary', 'cryo', 'volt', 'laser',
  'plasma', 'bio_acid', 'sonic', 'void', 'cosmic_omega'
];

function lerpInt(min, max, idx, count, step = 10) {
  if (count <= 1) return Math.round(min);
  const t = idx / (count - 1);
  const curved = Math.pow(t, 1.18);
  const raw = min + (max - min) * curved;
  return Math.round(raw / step) * step;
}

function lerpUsd(min, max, idx, count) {
  if (count <= 1) return Number(min.toFixed(1));
  const t = idx / (count - 1);
  const raw = min + (max - min) * t;
  return Math.round(raw * 2) / 2; // clean $0.5 steps
}

const SLOT_SPECS = {
  car: {
    prefix: 'car', dir: 'cars',
    stdNamesAr: ['مطاردة الصحراء', 'الصقر المعدني', 'عاصفة الرمال', 'مدرعة الجسر', 'النمر السريع', 'السهم الفضي', 'الدرع الصحراوي', 'شبح الإسفلت', 'مدفعية الطريق', 'الذئب الفولاذي', 'عاصفة الجبال', 'القاطرة السريعة', 'البرق المدرع', 'النسر الحديدي', 'قاهر الكثبان'],
    vipNamesAr: ['فانتوم VIP-1', 'سوبرنوفا VIP-2', 'إمبراطور النيون', 'فالكيري المدرعة', 'تنين الأسفلت', 'المخلب الذهبي', 'عاصفة الصقيع VIP', 'الشبح الكهرومغناطيسي', 'المفترس الملكي', 'عرش السرعة VIP'],
    legNamesAr: ['أجنحة الفينيق', 'مُدمر المجرة', 'أوميغا إكس', 'تيتان الصواعق', 'شبح الثقب الأسود', 'سيد التطور الخالد'],
    stdPrices: [0, 150, 225, 320, 440, 580, 730, 890, 1060, 1240, 1430, 1620, 1810, 2000, 2200],
    vipCoinMin: 4200, vipCoinMax: 11000, vipUsdMin: 4.5, vipUsdMax: 13.0,
    legCoinMin: 20000, legCoinMax: 38000, legUsdMin: 22.0, legUsdMax: 45.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { speed: +(1.0 + i * 0.035).toFixed(2), handling: +(1.0 + i * 0.03).toFixed(2), nitroCap: 100 + i * 8, baseHp: 120 + i * 16 };
      if (tier === 'vip') return { speed: +(1.58 + i * 0.045).toFixed(2), handling: +(1.5 + i * 0.04).toFixed(2), nitroCap: 230 + i * 14, baseHp: 390 + i * 32 };
      return { speed: +(2.15 + i * 0.07).toFixed(2), handling: +(2.0 + i * 0.06).toFixed(2), nitroCap: 400 + i * 25, baseHp: 780 + i * 75 };
    }
  },
  primary: {
    prefix: 'wpn_pri', dir: 'weapons_primary',
    stdNamesAr: ['رشاش نحاسي 01', 'مدفع مزدوج 02', 'قاذف جمر 03', 'راجمة النيون 04', 'مدفع صقيع 05', 'برق تكتيكي 06', 'شعاع ليزر 07', 'نابض بلازما 08', 'رشاش حمضي 09', 'مدفع صوتي 10', 'قناص فولاذي 11', 'لهب حراري 12', 'قاذف بلورات 13', 'مدفع رعدي 14', 'فولكان الصحراء 15'],
    vipNamesAr: ['مينيجان النخبة 1', 'صاعق الفولت 2', 'شعاع الزمرد 3', 'بلازما الملك 4', 'لهب التنين 5', 'عاصفة الجليد 6', 'مدفع الفراغ 7', 'رايلغن النخبة 8', 'نبضة الزلزال 9', 'طيف النجوم VIP'],
    legNamesAr: ['غضب الفينيق', 'رايلغن الأوميغا', 'مدفع السوبرنوفا', 'شعاع الثقب الأسود', 'عاصفة الكون', 'السلاح الخالد 100'],
    stdPrices: [0, 120, 180, 260, 360, 480, 610, 750, 900, 1060, 1220, 1390, 1560, 1730, 1900],
    vipCoinMin: 3600, vipCoinMax: 9500, vipUsdMin: 4.0, vipUsdMax: 11.5,
    legCoinMin: 17000, legCoinMax: 32000, legUsdMin: 18.0, legUsdMax: 38.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: 16 + i * 4, fireRate: +(5.5 + i * 0.16).toFixed(2), projSpeed: 880 + i * 16 };
      if (tier === 'vip') return { damage: 84 + i * 11, fireRate: +(7.8 + i * 0.22).toFixed(2), projSpeed: 1080 + i * 20 };
      return { damage: 215 + i * 28, fireRate: +(10.2 + i * 0.35).toFixed(2), projSpeed: 1260 + i * 30 };
    }
  },
  side: {
    prefix: 'wpn_side', dir: 'weapons_side',
    stdNamesAr: ['صواريخ جانبية 01', 'صواريخ موجهة 02', 'قذائف صقيع 03', 'رشاش جناحي 04', 'قاذف لهب جانبي 05', 'شرارات فولت 06', 'أشعة جانبية 07', 'كرات طاقة 08', 'سموم متناثرة 09', 'نبضات صوتية 10', 'قذائف خارقة 11', 'شظايا جليد 12', 'صواريخ مزدوجة 13', 'قوس برق 14', 'أجنحة النار 15'],
    vipNamesAr: ['أجنحة الصقر VIP', 'مخالب البرق 2', 'عاصفة النابالم 3', 'صواريخ الكريو 4', 'ليزر الجناح 5', 'بلازما مزدوجة 6', 'موجات الصدمة 7', 'أهلة الظلام 8', 'قاذفات الإعصار 9', 'أجنحة الإمبراطور'],
    legNamesAr: ['أجنحة السوبرنوفا', 'صواريخ الجاذبية', 'عاصفة الأوميغا', 'أجنحة التنين', 'حاصد المجرة', 'أجنحة الخلود'],
    stdPrices: [0, 100, 165, 240, 330, 440, 560, 690, 820, 960, 1100, 1250, 1400, 1550, 1700],
    vipCoinMin: 3200, vipCoinMax: 8500, vipUsdMin: 3.5, vipUsdMax: 10.0,
    legCoinMin: 15000, legCoinMax: 28000, legUsdMin: 16.0, legUsdMax: 32.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: 12 + i * 3, fireRate: +(2.2 + i * 0.1).toFixed(2), projSpeed: 760 + i * 14, homing: i >= 1 };
      if (tier === 'vip') return { damage: 64 + i * 8, fireRate: +(3.8 + i * 0.14).toFixed(2), projSpeed: 920 + i * 18, homing: true };
      return { damage: 165 + i * 22, fireRate: +(5.4 + i * 0.22).toFixed(2), projSpeed: 1080 + i * 25, homing: true };
    }
  },
  drone: {
    prefix: 'drn', dir: 'drones',
    stdNamesAr: ['درون كشاف 01', 'درون ليزر 02', 'درون صقيع 03', 'درون صاعق 04', 'درون حارق 05', 'درون دفاعي 06', 'درون بلازما 07', 'درون حمضي 08', 'درون صوتي 09', 'درون رادار 10', 'درون قناص 11', 'درون عاصفة 12', 'درون مصفح 13', 'درون برق 14', 'درون الطليعة 15'],
    vipNamesAr: ['حارس السماء VIP', 'صائد الصواريخ 2', 'درون النجم 3', 'مُدمر الدروع 4', 'عين الصقر 5', 'نبضة الفراغ 6', 'حارس البلازما 7', 'شبح الأفق 8', 'عاصفة الليزر 9', 'درون النخبة 10'],
    legNamesAr: ['تنين السماء', 'نواة السوبرنوفا', 'حارس الأوميغا', 'ملاك الصواعق', 'ثقب المجرة', 'الدرون الخالد'],
    stdPrices: [100, 150, 210, 290, 380, 480, 590, 710, 840, 970, 1110, 1250, 1400, 1550, 1700],
    vipCoinMin: 3200, vipCoinMax: 8500, vipUsdMin: 3.5, vipUsdMax: 10.0,
    legCoinMin: 15000, legCoinMax: 28000, legUsdMin: 16.0, legUsdMax: 32.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: 11 + i * 2.5, fireRate: +(2.6 + i * 0.1).toFixed(2), interceptChance: +(0.25 + i * 0.025).toFixed(2) };
      if (tier === 'vip') return { damage: 56 + i * 7, fireRate: +(4.2 + i * 0.15).toFixed(2), interceptChance: +(0.62 + i * 0.025).toFixed(2) };
      return { damage: 145 + i * 19, fireRate: +(5.8 + i * 0.22).toFixed(2), interceptChance: +(0.86 + i * 0.02).toFixed(2) };
    }
  },
  armor: {
    prefix: 'arm', dir: 'armor',
    stdNamesAr: ['درع فولاذي 01', 'درع تيتانيوم 02', 'درع تفاعلي 03', 'درع صحراوي 04', 'درع حراري 05', 'درع صقيع 06', 'درع كربوني 07', 'درع مغناطيسي 08', 'درع مركب 09', 'درع كيميائي 10', 'درع موجات 11', 'درع نيون 12', 'درع نانو 13', 'درع بلوري 14', 'درع القلعة 15'],
    vipNamesAr: ['حصن النخبة VIP', 'درع البلازما 2', 'قبة التيتانيوم 3', 'درع الفولت 4', 'حاجز الليزر 5', 'درع الصهارة 6', 'درع الفراغ 7', 'درع الإمبراطور 8', 'درع السديم 9', 'درع الأبدية VIP'],
    legNamesAr: ['درع الفينيق', 'حاجز السوبرنوفا', 'درع الأوميغا', 'قبة الثقب الأسود', 'درع المجرة', 'الدرع الخالد'],
    stdPrices: [0, 90, 140, 210, 290, 380, 480, 590, 710, 830, 960, 1090, 1220, 1360, 1500],
    vipCoinMin: 2800, vipCoinMax: 7500, vipUsdMin: 3.0, vipUsdMax: 9.0,
    legCoinMin: 13000, legCoinMax: 24000, legUsdMin: 14.0, legUsdMax: 28.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { maxHp: 80 + i * 18, regenPerSec: +(0.4 + i * 0.16).toFixed(2), hazardResist: +(0.05 + i * 0.022).toFixed(2) };
      if (tier === 'vip') return { maxHp: 380 + i * 44, regenPerSec: +(3.0 + i * 0.4).toFixed(2), hazardResist: +(0.40 + i * 0.03).toFixed(2) };
      return { maxHp: 920 + i * 110, regenPerSec: +(7.5 + i * 1.1).toFixed(2), hazardResist: +(0.72 + i * 0.035).toFixed(2) };
    }
  }
};

function generateFull155Items() {
  const out = {};
  for (const [slot, spec] of Object.entries(SLOT_SPECS)) {
    // 15 Standard
    for (let i = 0; i < 15; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_std_${num}`;
      const coinPrice = spec.stdPrices[i];
      const directUsd = coinPrice === 0 ? 0 : Math.max(1, Math.round((coinPrice / 700) * 2) / 2);
      const familyIdx = Math.min(9, Math.floor(i / 2));
      out[id] = {
        id, slot, tier: 'std', index: i + 1,
        nameAr: spec.stdNamesAr[i],
        nameEn: `${slot.toUpperCase()} STD #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        coinPrice,
        directPriceUsd: coinPrice > 0 ? Math.min(3.0, directUsd) : 0,
        directPriceSyp: coinPrice > 0 ? Math.round(Math.min(3.0, directUsd) * 150) : 0,
        allowCoins: true,
        allowDirect: coinPrice > 0,
        vfxFamily: VFX_FAMILY_ORDER[familyIdx],
        basePatternId: familyIdx * 10 + 1 + (i % 2) * 2,
        stats: spec.buildStats('std', i)
      };
    }

    // 10 VIP
    for (let i = 0; i < 10; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_vip_${num}`;
      const coinPrice = lerpInt(spec.vipCoinMin, spec.vipCoinMax, i, 10, 50);
      const directUsd = lerpUsd(spec.vipUsdMin, spec.vipUsdMax, i, 10);
      const familyIdx = i % 10;
      out[id] = {
        id, slot, tier: 'vip', index: i + 1,
        nameAr: spec.vipNamesAr[i],
        nameEn: `${slot.toUpperCase()} VIP #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        exclusiveVfx: (slot === 'primary' || slot === 'side') ? `assets/vfx_exclusive/vfx_vip_${num}.webp` : null,
        coinPrice,
        directPriceUsd: directUsd,
        directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true,
        allowDirect: true,
        vfxFamily: VFX_FAMILY_ORDER[familyIdx],
        basePatternId: familyIdx * 10 + 5,
        stats: spec.buildStats('vip', i)
      };
    }

    // 6 Legendary
    for (let i = 0; i < 6; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_leg_${num}`;
      const coinPrice = lerpInt(spec.legCoinMin, spec.legCoinMax, i, 6, 100);
      const directUsd = lerpUsd(spec.legUsdMin, spec.legUsdMax, i, 6);
      const familyIdx = 4 + i; // Laser -> Cosmic Omega
      out[id] = {
        id, slot, tier: 'leg', index: i + 1,
        nameAr: spec.legNamesAr[i],
        nameEn: `${slot.toUpperCase()} LEGEND #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        auraAsset: slot === 'car' ? `assets/vfx_exclusive/aura_leg_${num}.webp` : null,
        exclusiveVfx: (slot === 'primary' || slot === 'side') ? `assets/vfx_exclusive/vfx_leg_${num}.webp` : null,
        coinPrice,
        directPriceUsd: directUsd,
        directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true,
        allowDirect: true,
        vfxFamily: VFX_FAMILY_ORDER[familyIdx],
        basePatternId: familyIdx * 10 + 8,
        stats: spec.buildStats('leg', i)
      };
    }
  }
  for (const it of Object.values(out)) normalizeUnifiedDirectPrice(it);
  return out;
}

function normalizeUnifiedDirectPrice(entity) {
  if (!entity || !entity.coinPrice || entity.coinPrice <= 0) {
    if (entity) { entity.directPriceSyp = 0; entity.directPriceUsd = 0; }
    return entity;
  }
  const mult = entity.tier === 'leg' ? 0.8 : (entity.tier === 'vip' ? 0.85 : 1);
  const syp = entity.tier === 'std'
    ? Math.round(entity.coinPrice)
    : Math.max(5, Math.round((entity.coinPrice * mult) / 5) * 5);
  entity.directPriceSyp = syp;
  entity.directPriceUsd = Number((syp / 150).toFixed(2));
  return entity;
}

export const FULL_ITEMS = generateFull155Items();

/**
 * All 7 Commanders (GDD v3.2 FINAL — Aegis-02 & Volt-05 Robotic, Kronos Fixed, 30/60/90s Fixed Cooldown)
 */
export const FULL_COMMANDERS = {
  cmd_01_tariq: {
    id: 'cmd_01_tariq', tier: 'std', free: true,
    nameAr: 'طارق - قائد الطليعة', nameEn: 'Tariq - Vanguard Lead',
    voiceProfile: 'human_commander',
    portrait: 'assets/commanders/portraits/cmd_01_tariq.webp',
    avatar: 'assets/commanders/avatars/av_cmd_01.webp',
    strikeSprites: ['assets/commanders/strikes/stk_01_t1.webp', 'assets/commanders/strikes/stk_01_t2.webp', 'assets/commanders/strikes/stk_01_t3.webp'],
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    passive: { primaryDmgMult: 1.08 },
    ultimateType: 'orbital_missiles', ultimateBaseDamage: 240, ultimateDurationSec: 3.2
  },
  cmd_02_lina: {
    id: 'cmd_02_lina', tier: 'std', free: true,
    nameAr: 'آيجيس-02 (آلي الدروع)', nameEn: 'Aegis-02 (Shield Mech)',
    voiceProfile: 'robotic_decisive',
    portrait: 'assets/commanders/portraits/cmd_02_lina.webp',
    avatar: 'assets/commanders/avatars/av_cmd_02.webp',
    strikeSprites: ['assets/commanders/strikes/stk_02_t1.webp', 'assets/commanders/strikes/stk_02_t2.webp', 'assets/commanders/strikes/stk_02_t3.webp'],
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    passive: { magnetMult: 1.15, selfRepairPerSec: 1.8 },
    ultimateType: 'emp_dome', ultimateBaseDamage: 185, ultimateDurationSec: 4.5
  },
  cmd_03_saqr: {
    id: 'cmd_03_saqr', tier: 'std', free: false,
    nameAr: 'صقر - قناص الليزر', nameEn: 'Saqr - Laser Sniper',
    voiceProfile: 'human_tactical',
    portrait: 'assets/commanders/portraits/cmd_03_saqr.webp',
    avatar: 'assets/commanders/avatars/av_cmd_03.webp',
    strikeSprites: ['assets/commanders/strikes/stk_03_t1.webp', 'assets/commanders/strikes/stk_03_t2.webp', 'assets/commanders/strikes/stk_03_t3.webp'],
    coinPrice: 1200, directPriceUsd: 2.0, directPriceSyp: 300, allowCoins: true, allowDirect: true,
    passive: { bossArmorDmgMult: 1.15 },
    ultimateType: 'railgun_beam', ultimateBaseDamage: 320, ultimateDurationSec: 2.8
  },
  cmd_04_rakan: {
    id: 'cmd_04_rakan', tier: 'std', free: false,
    nameAr: 'راكان - جمر الأسفلت', nameEn: 'Rakan - Asphalt Ember',
    voiceProfile: 'human_fierce',
    portrait: 'assets/commanders/portraits/cmd_04_rakan.webp',
    avatar: 'assets/commanders/avatars/av_cmd_04.webp',
    strikeSprites: ['assets/commanders/strikes/stk_04_t1.webp', 'assets/commanders/strikes/stk_04_t2.webp', 'assets/commanders/strikes/stk_04_t3.webp'],
    coinPrice: 1800, directPriceUsd: 3.0, directPriceSyp: 450, allowCoins: true, allowDirect: true,
    passive: { nitroDurationMult: 1.15 },
    ultimateType: 'napalm_wave', ultimateBaseDamage: 290, ultimateDurationSec: 3.8
  },
  cmd_05_valkyrie: {
    id: 'cmd_05_valkyrie', tier: 'vip', free: false,
    nameAr: 'فولت-05 (آلي الصواعق)', nameEn: 'Volt-05 (Thunder Mech)',
    voiceProfile: 'robotic_decisive',
    portrait: 'assets/commanders/portraits/cmd_05_valkyrie.webp',
    avatar: 'assets/commanders/avatars/av_cmd_05.webp',
    strikeSprites: ['assets/commanders/strikes/stk_05_t1.webp', 'assets/commanders/strikes/stk_05_t2.webp', 'assets/commanders/strikes/stk_05_t3.webp'],
    coinPrice: 6000, directPriceUsd: 8.0, directPriceSyp: 1200, allowCoins: true, allowDirect: true,
    passive: { fireRateMult: 1.12, shockChance: 0.18 },
    ultimateType: 'chain_lightning', ultimateBaseDamage: 380, ultimateDurationSec: 4.0
  },
  cmd_06_kronos: {
    id: 'cmd_06_kronos', tier: 'vip', free: false,
    nameAr: 'كرونوس - سيد الزمن', nameEn: 'Kronos - Time Lord',
    voiceProfile: 'human_deep',
    portrait: 'assets/commanders/portraits/cmd_06_kronos.webp',
    avatar: 'assets/commanders/avatars/av_cmd_06.webp',
    strikeSprites: ['assets/commanders/strikes/stk_06_t1.webp', 'assets/commanders/strikes/stk_06_t2.webp', 'assets/commanders/strikes/stk_06_t3.webp'],
    coinPrice: 7500, directPriceUsd: 10.0, directPriceSyp: 1500, allowCoins: true, allowDirect: true,
    // GDD v3.2 FINAL: NO cooldown trim! +20% strike duration + +15% strike damage & score multiplier
    passive: { ultDurationMult: 1.20, ultDmgMult: 1.15, scoreMult: 1.15 },
    ultimateType: 'time_dilation', ultimateBaseDamage: 350, ultimateDurationSec: 5.0
  },
  cmd_07_omega: {
    id: 'cmd_07_omega', tier: 'leg', free: false,
    nameAr: 'أوميغا - قائد المجرة', nameEn: 'Omega - Galaxy Commander',
    voiceProfile: 'cosmic_echo',
    portrait: 'assets/commanders/portraits/cmd_07_omega.webp',
    avatar: 'assets/commanders/avatars/av_cmd_07.webp',
    strikeSprites: ['assets/commanders/strikes/stk_07_t1.webp', 'assets/commanders/strikes/stk_07_t2.webp', 'assets/commanders/strikes/stk_07_t3.webp'],
    coinPrice: 18750, directPriceUsd: 25.0, directPriceSyp: 3750, allowCoins: true, allowDirect: true,
    passive: { coinsMult: 1.20, scoreMult: 1.20, openingShieldPct: 0.25 },
    ultimateType: 'supernova_hole', ultimateBaseDamage: 520, ultimateDurationSec: 5.2
  }
};

export function scoreItemPower(item, level = 1) {
  if (!item || !item.stats) return 0;
  const s = item.stats;
  if (item.slot === 'car') return calcScaledPower(s.baseHp, level) + (s.speed * 80) + (s.nitroCap * 0.4);
  if (item.slot === 'primary') return calcScaledPower(s.damage, level) * (s.fireRate || 5);
  if (item.slot === 'side') return calcScaledPower(s.damage, level) * (s.fireRate || 2) * (s.homing ? 1.18 : 1);
  if (item.slot === 'drone') return calcScaledPower(s.damage, level) * (s.fireRate || 2.5) * (1 + (s.interceptChance || 0));
  if (item.slot === 'armor') return calcScaledPower(s.maxHp, level) + (s.regenPerSec * 25) + (s.hazardResist * 200);
  return 0;
}

export function resolveCatalog(liveConfig = {}) {
  const extItems = liveConfig?.extensions?.items || {};
  const extCommanders = liveConfig?.extensions?.commanders || {};
  const overrides = liveConfig?.prices_override || {};

  const items = {};
  for (const [id, item] of Object.entries({ ...FULL_ITEMS, ...extItems })) {
    const ov = overrides[id] || {};
    items[id] = { ...item, ...ov, id };
  }

  const commanders = {};
  for (const [id, cmd] of Object.entries({ ...FULL_COMMANDERS, ...extCommanders })) {
    const ov = overrides[id] || {};
    commanders[id] = { ...cmd, ...ov, id };
  }

  for (const it of Object.values(items)) { if (!overrides[it.id]?.directPriceSyp) normalizeUnifiedDirectPrice(it); }
  for (const cm of Object.values(commanders)) { if (!overrides[cm.id]?.directPriceSyp) normalizeUnifiedDirectPrice(cm); }
  return { items, commanders, coinPacks: COIN_PACKS };
}

export function normalizePlayerState(uid, raw = {}, generateCodeFn = null) {
  const now = Date.now();
  const baseOwned = {
    car_std_01: { level: 1, spentCoins: 0 },
    wpn_pri_std_01: { level: 1, spentCoins: 0 },
    wpn_side_std_01: { level: 1, spentCoins: 0 },
    arm_std_01: { level: 1, spentCoins: 0 }
  };
  const baseCommanders = {
    cmd_01_tariq: { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } },
    cmd_02_lina: { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } }
  };

  return {
    ...raw, // Preserve future unknown fields!
    uid,
    schemaVersion: Math.max(SCHEMA_VERSION, Number(raw.schemaVersion) || SCHEMA_VERSION),
    displayName: raw.displayName || 'بطل الطريق',
    isGuest: raw.isGuest !== undefined ? Boolean(raw.isGuest) : true,
    lang: raw.lang === 'en' ? 'en' : 'ar',
    createdAt: Number(raw.createdAt) || now,
    coins: Math.max(0, Math.floor(Number(raw.coins ?? 0))),
    instantCharges: Math.max(0, Math.floor(Number(raw.instantCharges ?? 1))),
    directTickets: Math.max(0, Math.floor(Number(raw.directTickets ?? 0))),
    campaignStage: Math.max(1, Math.floor(Number(raw.campaignStage ?? 1))),
    bestEndlessMeters: Math.max(0, Math.floor(Number(raw.bestEndlessMeters ?? 0))),
    firstBossKills: raw.firstBossKills && typeof raw.firstBossKills === 'object' ? raw.firstBossKills : {},
    customOrdersCompleted: Math.max(0, Math.floor(Number(raw.customOrdersCompleted ?? 0))),
    testDriveLastAt: Number(raw.testDriveLastAt ?? 0),
    activeTestDrive: raw.activeTestDrive || null,
    equipped: {
      car: raw.equipped?.car || 'car_std_01',
      primary: raw.equipped?.primary || 'wpn_pri_std_01',
      side: raw.equipped?.side || 'wpn_side_std_01',
      armor: raw.equipped?.armor || 'arm_std_01',
      drone: raw.equipped?.drone || null,
      commander: raw.equipped?.commander || 'cmd_01_tariq',
      ...(raw.equipped || {})
    },
    owned: { ...baseOwned, ...(raw.owned || {}) },
    commanders: { ...baseCommanders, ...(raw.commanders || {}) },
    custom_vault: raw.custom_vault && typeof raw.custom_vault === 'object' ? raw.custom_vault : {},
    referralCode: raw.referralCode || (generateCodeFn ? generateCodeFn(uid) : `IE-${uid.slice(-6).toUpperCase()}`),
    referredBy: raw.referredBy || null,
    referralBoundAt: Number(raw.referralBoundAt ?? 0),
    referralCarryOver: Number(raw.referralCarryOver ?? 0),
    referralTotalEarned: Math.max(0, Math.floor(Number(raw.referralTotalEarned ?? 0))),
    lastReferralSettledDay: raw.lastReferralSettledDay || null,
    pendingReferralPopup: raw.pendingReferralPopup || null,
    // Schema v3 (GDD v4.0 AAA 3D MASTER — additive only, 100% compatible with #204 saves!)
    prologueDone: Boolean(raw.prologueDone ?? false),
    clanId: raw.clanId ?? null,
    cosmetics: {
      underglow: 'none',
      paint: 'default',
      plate: 'SY-001',
      owned: [],
      ...(raw.cosmetics && typeof raw.cosmetics === 'object' ? raw.cosmetics : {})
    },
    overchargeCapacitorLevel: Math.max(1, Math.min(10, Math.floor(Number(raw.overchargeCapacitorLevel ?? 1)))),
    energy: Math.max(0, Math.floor(Number(raw.energy ?? 6))),
    energyUpdatedAt: Number(raw.energyUpdatedAt || now),
    energyPurchasesToday: Math.max(0, Math.floor(Number(raw.energyPurchasesToday ?? 0))),
    energyPurchaseDay: raw.energyPurchaseDay || null,
    energyAdsToday: Math.max(0, Math.floor(Number(raw.energyAdsToday ?? 0))),
    energyAdDay: raw.energyAdDay || null,
    stageMedals: raw.stageMedals && typeof raw.stageMedals === 'object' ? raw.stageMedals : {},
    bonusCards: raw.bonusCards && typeof raw.bonusCards === 'object' ? raw.bonusCards : {},
    achievements: raw.achievements && typeof raw.achievements === 'object' ? raw.achievements : { claimed: {}, activeTitle: '' },
    loginStreak: raw.loginStreak && typeof raw.loginStreak === 'object' ? raw.loginStreak : { day: 1, lastClaimDay: null },
    seasonPass: raw.seasonPass && typeof raw.seasonPass === 'object' ? raw.seasonPass : { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {} },
    league: raw.league && typeof raw.league === 'object' ? raw.league : { tier: 'bronze', weeklyScore: 0 },
    referralMilestonesClaimed: {
      m5: false, m10: false, m20: false,
      ...(raw.referralMilestonesClaimed && typeof raw.referralMilestonesClaimed === 'object' ? raw.referralMilestonesClaimed : {})
    },
    extensions: raw.extensions && typeof raw.extensions === 'object' ? raw.extensions : {}
  };
}
