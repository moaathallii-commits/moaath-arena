/**
 * Infinite Evolution — Shared Extensible Catalog & Economic Engine
 * Phase 1 (v1.0.0 #200) — Built with Data-Driven Registry for Future-Proof Expansions
 */

export const SCHEMA_VERSION = 1;
export const CATALOG_VERSION = '1.0.0-b200';

export const DEFAULT_LIVE_CONFIG = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  catalogVersion: CATALOG_VERSION,
  usd_to_syp: 150,
  coins_per_syp: 1,
  coins_per_usd: 150,
  instant_charge_price_coins: 60,
  revive_price_coins: 30,
  defeat_keep_coins_ratio: 0.75,
  salvage_free_ratio: 0.70,
  salvage_ad_ratio: 0.90,
  test_drive_cooldown_hours: 24,
  max_instant_charge_competitive: 1,
  // Smart 2% Referral System (Midnight Syria UTC+3)
  referral_enabled: true,
  referral_rate: 0.02,
  referral_tz_offset_hours: 3,
  referral_bind_max_stage: 5,
  referral_bind_window_hours: 24,
  // Fixed Ultimate Cooldown Progression (30s -> 60s -> 90s cap)
  ult_cooldowns_sec: [30, 60, 90],
  // Dynamic remote extensions container (future cars, weapons, commanders, bosses, roads)
  extensions: {
    items: {},
    commanders: {},
    bosses: {},
    roads: {}
  },
  prices_override: {}
});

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

/**
 * Linear Power Growth Formula (GDD v3.2 FINAL):
 * Power(L) = P_base * (1 + 0.08 * (L - 1))
 */
export function calcScaledPower(basePower, level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Number((basePower * (1 + 0.08 * (lv - 1))).toFixed(2));
}

/**
 * Phase 1 Core Playable Items (Extensible: Phase 2 appends full 155 without breaking IDs)
 */
export const CORE_ITEMS = {
  // --- CARS ---
  car_std_01: {
    id: 'car_std_01', slot: 'car', tier: 'std', index: 1,
    nameAr: 'مطاردة الصحراء', nameEn: 'Desert Striker',
    asset: 'assets/cars/car_std_01.webp',
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    stats: { speed: 1.0, handling: 1.0, nitroCap: 100, baseHp: 120 }
  },
  car_std_02: {
    id: 'car_std_02', slot: 'car', tier: 'std', index: 2,
    nameAr: 'الصقر المعدني', nameEn: 'Iron Falcon',
    asset: 'assets/cars/car_std_02.webp',
    coinPrice: 150, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true, allowDirect: true,
    stats: { speed: 1.08, handling: 1.06, nitroCap: 112, baseHp: 138 }
  },
  car_std_03: {
    id: 'car_std_03', slot: 'car', tier: 'std', index: 3,
    nameAr: 'عاصفة الرمال', nameEn: 'Sandstorm GT',
    asset: 'assets/cars/car_std_03.webp',
    coinPrice: 225, directPriceUsd: 1.5, directPriceSyp: 225, allowCoins: true, allowDirect: true,
    stats: { speed: 1.15, handling: 1.12, nitroCap: 125, baseHp: 155 }
  },
  car_std_04: {
    id: 'car_std_04', slot: 'car', tier: 'std', index: 4,
    nameAr: 'مدرعة الجسر', nameEn: 'Bridge Raider',
    asset: 'assets/cars/car_std_04.webp',
    coinPrice: 340, directPriceUsd: 2.0, directPriceSyp: 300, allowCoins: true, allowDirect: true,
    stats: { speed: 1.22, handling: 1.18, nitroCap: 138, baseHp: 175 }
  },

  // --- PRIMARY WEAPONS ---
  wpn_pri_std_01: {
    id: 'wpn_pri_std_01', slot: 'primary', tier: 'std', index: 1,
    nameAr: 'رشاش نحاسي 01', nameEn: 'Brass Autocannon',
    asset: 'assets/weapons_primary/wpn_pri_std_01.webp',
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    vfxFamily: 'ballistic',
    stats: { damage: 16, fireRate: 5.5, projSpeed: 880 }
  },
  wpn_pri_std_02: {
    id: 'wpn_pri_std_02', slot: 'primary', tier: 'std', index: 2,
    nameAr: 'مدفع مزدوج 02', nameEn: 'Twin Repeater',
    asset: 'assets/weapons_primary/wpn_pri_std_02.webp',
    coinPrice: 120, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true, allowDirect: true,
    vfxFamily: 'ballistic',
    stats: { damage: 21, fireRate: 6.0, projSpeed: 920 }
  },
  wpn_pri_std_03: {
    id: 'wpn_pri_std_03', slot: 'primary', tier: 'std', index: 3,
    nameAr: 'قاذف جمر 03', nameEn: 'Ember Vulcan',
    asset: 'assets/weapons_primary/wpn_pri_std_03.webp',
    coinPrice: 180, directPriceUsd: 1.2, directPriceSyp: 180, allowCoins: true, allowDirect: true,
    vfxFamily: 'incendiary',
    stats: { damage: 27, fireRate: 6.4, projSpeed: 950 }
  },
  wpn_pri_std_04: {
    id: 'wpn_pri_std_04', slot: 'primary', tier: 'std', index: 4,
    nameAr: 'راجمة النيون 04', nameEn: 'Neon Shredder',
    asset: 'assets/weapons_primary/wpn_pri_std_04.webp',
    coinPrice: 280, directPriceUsd: 1.8, directPriceSyp: 270, allowCoins: true, allowDirect: true,
    vfxFamily: 'volt',
    stats: { damage: 34, fireRate: 6.8, projSpeed: 1000 }
  },

  // --- SIDE WEAPONS (FTUE: #01 FREE!) ---
  wpn_side_std_01: {
    id: 'wpn_side_std_01', slot: 'side', tier: 'std', index: 1,
    nameAr: 'صواريخ جانبية 01', nameEn: 'Micro Pods',
    asset: 'assets/weapons_side/wpn_side_std_01.webp',
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    vfxFamily: 'ballistic',
    stats: { damage: 12, fireRate: 2.2, projSpeed: 760, homing: false }
  },
  wpn_side_std_02: {
    id: 'wpn_side_std_02', slot: 'side', tier: 'std', index: 2,
    nameAr: 'صواريخ موجهة 02', nameEn: 'Seeker Pods',
    asset: 'assets/weapons_side/wpn_side_std_02.webp',
    coinPrice: 100, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true, allowDirect: true,
    vfxFamily: 'incendiary',
    stats: { damage: 17, fireRate: 2.5, projSpeed: 800, homing: true }
  },
  wpn_side_std_03: {
    id: 'wpn_side_std_03', slot: 'side', tier: 'std', index: 3,
    nameAr: 'قذائف صقيع 03', nameEn: 'Frost Wing',
    asset: 'assets/weapons_side/wpn_side_std_03.webp',
    coinPrice: 210, directPriceUsd: 1.4, directPriceSyp: 210, allowCoins: true, allowDirect: true,
    vfxFamily: 'cryo',
    stats: { damage: 23, fireRate: 2.8, projSpeed: 840, homing: true }
  },

  // --- ARMOR ---
  arm_std_01: {
    id: 'arm_std_01', slot: 'armor', tier: 'std', index: 1,
    nameAr: 'درع فولاذي 01', nameEn: 'Steel Plate',
    asset: 'assets/armor/arm_std_01.webp',
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    stats: { maxHp: 80, regenPerSec: 0.4, hazardResist: 0.05 }
  },
  arm_std_02: {
    id: 'arm_std_02', slot: 'armor', tier: 'std', index: 2,
    nameAr: 'درع تيتانيوم 02', nameEn: 'Titanium Shell',
    asset: 'assets/armor/arm_std_02.webp',
    coinPrice: 90, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true, allowDirect: true,
    stats: { maxHp: 120, regenPerSec: 0.8, hazardResist: 0.12 }
  },
  arm_std_03: {
    id: 'arm_std_03', slot: 'armor', tier: 'std', index: 3,
    nameAr: 'درع تفاعلي 03', nameEn: 'Reactive Shield',
    asset: 'assets/armor/arm_std_03.webp',
    coinPrice: 140, directPriceUsd: 1.2, directPriceSyp: 180, allowCoins: true, allowDirect: true,
    stats: { maxHp: 165, regenPerSec: 1.2, hazardResist: 0.18 }
  },

  // --- DRONES ---
  drn_std_01: {
    id: 'drn_std_01', slot: 'drone', tier: 'std', index: 1,
    nameAr: 'درون كشاف 01', nameEn: 'Scout Drone',
    asset: 'assets/drones/drn_std_01.webp',
    coinPrice: 100, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true, allowDirect: true,
    stats: { damage: 11, fireRate: 2.6, interceptChance: 0.25 }
  },
  drn_std_02: {
    id: 'drn_std_02', slot: 'drone', tier: 'std', index: 2,
    nameAr: 'درون ليزر 02', nameEn: 'Pulse Drone',
    asset: 'assets/drones/drn_std_02.webp',
    coinPrice: 220, directPriceUsd: 1.5, directPriceSyp: 225, allowCoins: true, allowDirect: true,
    stats: { damage: 16, fireRate: 3.1, interceptChance: 0.4 }
  }
};

/**
 * Phase 1 Free Commanders (Extensible for cmd_03..07 + future characters)
 * Note: cmd_02_lina uses robotic portrait inside assets_FIXED_v2_FINAL.zip and is Aegis-02
 */
export const CORE_COMMANDERS = {
  cmd_01_tariq: {
    id: 'cmd_01_tariq', tier: 'std', free: true,
    nameAr: 'طارق - قائد الطليعة', nameEn: 'Tariq - Vanguard Lead',
    voiceProfile: 'human_commander',
    portrait: 'assets/commanders/portraits/cmd_01_tariq.webp',
    avatar: 'assets/commanders/avatars/av_cmd_01.webp',
    strikeSprites: [
      'assets/commanders/strikes/stk_01_t1.webp',
      'assets/commanders/strikes/stk_01_t2.webp',
      'assets/commanders/strikes/stk_01_t3.webp'
    ],
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0,
    passive: { primaryDmgMult: 1.08 },
    passiveDescAr: '+8% ضرر السلاح الأساسي',
    passiveDescEn: '+8% Primary Weapon Damage',
    ultimateType: 'orbital_missiles',
    ultimateNameAr: 'وابل الصواريخ المداري',
    ultimateNameEn: 'Orbital Missile Barrage',
    ultimateBaseDamage: 240,
    ultimateDurationSec: 3.2
  },
  cmd_02_lina: {
    id: 'cmd_02_lina', tier: 'std', free: true,
    nameAr: 'آيجيس-02 (آلي الدروع)', nameEn: 'Aegis-02 (Shield Mech)',
    voiceProfile: 'robotic_decisive',
    portrait: 'assets/commanders/portraits/cmd_02_lina.webp',
    avatar: 'assets/commanders/avatars/av_cmd_02.webp',
    strikeSprites: [
      'assets/commanders/strikes/stk_02_t1.webp',
      'assets/commanders/strikes/stk_02_t2.webp',
      'assets/commanders/strikes/stk_02_t3.webp'
    ],
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0,
    passive: { magnetMult: 1.15, selfRepairPerSec: 1.8 },
    passiveDescAr: '+15% مدى المغناطيس وإصلاح ذاتي بطيء',
    passiveDescEn: '+15% Magnet Range & Slow Self-Repair',
    ultimateType: 'emp_dome',
    ultimateNameAr: 'قبة الـ EMP الواقية',
    ultimateNameEn: 'Protective EMP Dome',
    ultimateBaseDamage: 180,
    ultimateDurationSec: 4.5
  }
};

/**
 * Phase 1 Chapters (Chapters 1-3 = 15 Stages, 3 Roads, First 4 Bosses)
 */
export const CORE_CHAPTERS = [
  {
    chapter: 1,
    nameAr: 'الطريق الصحراوي', nameEn: 'Desert Highway',
    roadAsset: 'assets/roads/road_01_desert.webp',
    bossId: 'boss_01_juggernaut',
    bossAsset: 'assets/bosses/boss_01_juggernaut.webp',
    bossNameAr: 'المدمرة المدرعة', bossNameEn: 'Iron Juggernaut',
    hpScale: 1.0, warningSec: 1.30, baseCoins: 24, firstBossBonus: 75
  },
  {
    chapter: 2,
    nameAr: 'جسر البحر المشتعل', nameEn: 'Burning Sea Bridge',
    roadAsset: 'assets/roads/road_02_sea_bridge.webp',
    bossId: 'boss_02_twin_heli',
    bossAsset: 'assets/bosses/boss_02_twin_heli.webp',
    bossNameAr: 'المروحية المزدوجة', bossNameEn: 'Twin Gunship',
    hpScale: 1.65, warningSec: 1.25, baseCoins: 30, firstBossBonus: 95
  },
  {
    chapter: 3,
    nameAr: 'ليالي النيون السريعة', nameEn: 'Neon Night Expressway',
    roadAsset: 'assets/roads/road_03_neon_night.webp',
    bossId: 'boss_03_laser_crawler',
    bossAsset: 'assets/bosses/boss_03_laser_crawler.webp',
    bossNameAr: 'زاحفة الليزر', bossNameEn: 'Laser Crawler',
    hpScale: 2.4, warningSec: 1.20, baseCoins: 36, firstBossBonus: 120,
    bonusBossId: 'boss_04_cryo_plow',
    bonusBossAsset: 'assets/bosses/boss_04_cryo_plow.webp',
    bonusBossNameAr: 'كاسحة الصقيع', bonusBossNameEn: 'Cryo Plow'
  }
];

/**
 * Merge live config + future remote extensions safely without breaking Phase 1 schema
 */
export function resolveCatalog(liveConfig = {}) {
  const extItems = liveConfig?.extensions?.items || {};
  const extCommanders = liveConfig?.extensions?.commanders || {};
  const overrides = liveConfig?.prices_override || {};

  const items = {};
  for (const [id, item] of Object.entries({ ...CORE_ITEMS, ...extItems })) {
    const ov = overrides[id] || {};
    items[id] = { ...item, ...ov, id };
  }

  const commanders = {};
  for (const [id, cmd] of Object.entries({ ...CORE_COMMANDERS, ...extCommanders })) {
    const ov = overrides[id] || {};
    commanders[id] = { ...cmd, ...ov, id };
  }

  return { items, commanders, chapters: CORE_CHAPTERS };
}

/**
 * Forward-Compatible Player State Normalizer
 * Preserves any future fields added in later versions (v1.1+, v2.0+) untouched!
 */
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

  const mergedOwned = { ...baseOwned, ...(raw.owned || {}) };
  const mergedCommanders = { ...baseCommanders, ...(raw.commanders || {}) };

  return {
    ...raw, // Preserve unknown future fields!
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
    equipped: {
      car: raw.equipped?.car || 'car_std_01',
      primary: raw.equipped?.primary || 'wpn_pri_std_01',
      side: raw.equipped?.side || 'wpn_side_std_01',
      armor: raw.equipped?.armor || 'arm_std_01',
      drone: raw.equipped?.drone || null,
      commander: raw.equipped?.commander || 'cmd_01_tariq',
      ...(raw.equipped || {})
    },
    owned: mergedOwned,
    commanders: mergedCommanders,
    custom_vault: raw.custom_vault && typeof raw.custom_vault === 'object' ? raw.custom_vault : {},
    // Smart Referral Fields
    referralCode: raw.referralCode || (generateCodeFn ? generateCodeFn(uid) : `IE-${uid.slice(-6).toUpperCase()}`),
    referredBy: raw.referredBy || null,
    referralBoundAt: Number(raw.referralBoundAt ?? 0),
    referralCarryOver: Number(raw.referralCarryOver ?? 0),
    referralTotalEarned: Math.max(0, Math.floor(Number(raw.referralTotalEarned ?? 0))),
    lastReferralSettledDay: raw.lastReferralSettledDay || null,
    pendingReferralPopup: raw.pendingReferralPopup || null,
    extensions: raw.extensions && typeof raw.extensions === 'object' ? raw.extensions : {}
  };
}
