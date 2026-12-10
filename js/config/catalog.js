/**
 * Infinite Evolution — Full 155-Item Client Arsenal, Economic Formulas & Comparison Helpers
 * Matches worker/catalog_shared.js 1-to-1 (GDD v3.2 FINAL).
 */
import { IE_REGISTRY } from './registry.js';
import { registerVfxFamilies } from './vfx_patterns_100.js';

export const TIER_BASE_UPGRADE_COST = Object.freeze({ std: 18, vip: 45, leg: 90 });

// Independent Overcharge Capacitor Upgrades (Lv.1 -> Lv.10):
// Controls max uses per run (1..10) & lowers full charge time (3.8s -> 2.0s) across ALL cars!
export const OVERCHARGE_CAPACITOR_MAX_LV = 10;
export const OVERCHARGE_CAPACITOR_COSTS = Object.freeze([150, 300, 500, 800, 1200, 1700, 2400, 3300, 4500]);

export function getOverchargeSpecs(level = 1) {
  const lv = Math.max(1, Math.min(OVERCHARGE_CAPACITOR_MAX_LV, Math.floor(Number(level) || 1)));
  const chargeSec = Number((3.8 - (lv - 1) * 0.20).toFixed(2)); // Lv.1=3.8s -> Lv.10=2.0s
  return {
    level: lv,
    maxLevel: OVERCHARGE_CAPACITOR_MAX_LV,
    maxUses: lv,                         // 1 use at Lv.1 -> 10 uses max at Lv.10
    chargeSec,
    autoFireSec: Number((chargeSec + 0.45).toFixed(2)),
    cooldownSec: 7.0,
    critMult: 1.6,
    upgradeCost: lv >= OVERCHARGE_CAPACITOR_MAX_LV ? 0 : OVERCHARGE_CAPACITOR_COSTS[lv - 1]
  };
}

export function calcUpgradeCost(tier, currentLevel) {
  const cBase = TIER_BASE_UPGRADE_COST[tier] ?? 18;
  const lv = Math.max(1, Math.floor(Number(currentLevel) || 1));
  const d = lv - 1;
  return Math.round(cBase * (1 + 0.24 * d + 0.014 * d * d));
}

export function calcScaledPower(baseVal, level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Number((baseVal * (1 + 0.08 * (lv - 1))).toFixed(1));
}

export function scoreItemPower(item, level = 1) {
  if (!item?.stats) return 0;
  const s = item.stats;
  if (item.slot === 'car') return calcScaledPower(s.baseHp, level) + (s.speed * 80) + (s.nitroCap * 0.4);
  if (item.slot === 'primary') return calcScaledPower(s.damage, level) * (s.fireRate || 5);
  if (item.slot === 'side') return calcScaledPower(s.damage, level) * (s.fireRate || 2) * (s.homing ? 1.18 : 1);
  if (item.slot === 'drone') return calcScaledPower(s.damage, level) * (s.fireRate || 2.5) * (1 + (s.interceptChance || 0));
  if (item.slot === 'armor') return calcScaledPower(s.maxHp, level) + (s.regenPerSec * 25) + (s.hazardResist * 200);
  return 0;
}

export function getPrimaryDisplayStat(item, level = 1) {
  if (!item?.stats) return { key: 'statDamage', value: 0 };
  if (item.slot === 'car') return { key: 'statHp', value: calcScaledPower(item.stats.baseHp, level) };
  if (item.slot === 'armor') return { key: 'statHp', value: calcScaledPower(item.stats.maxHp, level) };
  return { key: 'statDamage', value: calcScaledPower(item.stats.damage, level) };
}

const VFX_FAMILY_ORDER = [
  'ballistic', 'incendiary', 'cryo', 'volt', 'laser',
  'plasma', 'bio_acid', 'sonic', 'void', 'cosmic_omega'
];

function lerpInt(min, max, idx, count, step = 10) {
  if (count <= 1) return Math.round(min);
  const t = idx / (count - 1);
  const raw = min + (max - min) * Math.pow(t, 1.18);
  return Math.round(raw / step) * step;
}

function lerpUsd(min, max, idx, count) {
  if (count <= 1) return Number(min.toFixed(1));
  const raw = min + (max - min) * (idx / (count - 1));
  return Math.round(raw * 2) / 2;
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

export function registerFullCatalog() {
  registerVfxFamilies();

  const list = [];
  for (const [slot, spec] of Object.entries(SLOT_SPECS)) {
    for (let i = 0; i < 15; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_std_${num}`;
      const coinPrice = spec.stdPrices[i];
      const directUsd = coinPrice === 0 ? 0 : Math.min(3.0, Math.max(1, Math.round((coinPrice / 700) * 2) / 2));
      const famIdx = Math.min(9, Math.floor(i / 2));
      list.push({
        id, slot, tier: 'std', index: i + 1,
        nameAr: spec.stdNamesAr[i],
        nameEn: `${slot.toUpperCase()} STD #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        coinPrice, directPriceUsd: directUsd, directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true, allowDirect: coinPrice > 0,
        vfxFamily: VFX_FAMILY_ORDER[famIdx],
        basePatternId: famIdx * 10 + 1 + (i % 2) * 2,
        stats: spec.buildStats('std', i)
      });
    }
    for (let i = 0; i < 10; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_vip_${num}`;
      const coinPrice = lerpInt(spec.vipCoinMin, spec.vipCoinMax, i, 10, 50);
      const directUsd = lerpUsd(spec.vipUsdMin, spec.vipUsdMax, i, 10);
      const famIdx = i % 10;
      list.push({
        id, slot, tier: 'vip', index: i + 1,
        nameAr: spec.vipNamesAr[i],
        nameEn: `${slot.toUpperCase()} VIP #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        exclusiveVfx: (slot === 'primary' || slot === 'side') ? `assets/vfx_exclusive/vfx_vip_${num}.webp` : null,
        coinPrice, directPriceUsd: directUsd, directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true, allowDirect: true,
        vfxFamily: VFX_FAMILY_ORDER[famIdx],
        basePatternId: famIdx * 10 + 5,
        stats: spec.buildStats('vip', i)
      });
    }
    for (let i = 0; i < 6; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_leg_${num}`;
      const coinPrice = lerpInt(spec.legCoinMin, spec.legCoinMax, i, 6, 100);
      const directUsd = lerpUsd(spec.legUsdMin, spec.legUsdMax, i, 6);
      const famIdx = 4 + i;
      list.push({
        id, slot, tier: 'leg', index: i + 1,
        nameAr: spec.legNamesAr[i],
        nameEn: `${slot.toUpperCase()} LEGEND #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        auraAsset: slot === 'car' ? `assets/vfx_exclusive/aura_leg_${num}.webp` : null,
        exclusiveVfx: (slot === 'primary' || slot === 'side') ? `assets/vfx_exclusive/vfx_leg_${num}.webp` : null,
        coinPrice, directPriceUsd: directUsd, directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true, allowDirect: true,
        vfxFamily: VFX_FAMILY_ORDER[famIdx],
        basePatternId: famIdx * 10 + 8,
        stats: spec.buildStats('leg', i)
      });
    }
  }
  IE_REGISTRY.registerItems(list);

  // 5 Coin Packs
  IE_REGISTRY.setCoinPacks([
    { id: 'pack_starter', nameAr: 'باقة الانطلاق', nameEn: 'Starter Pack', usd: 1, syp: 150, coins: 150, bonusPct: 0 },
    { id: 'pack_driver', nameAr: 'باقة السائق', nameEn: 'Driver Pack', usd: 3, syp: 450, coins: 480, bonusPct: 7 },
    { id: 'pack_pro', nameAr: 'باقة المحترف', nameEn: 'Pro Pack', usd: 5, syp: 750, coins: 825, bonusPct: 10 },
    { id: 'pack_elite', nameAr: 'باقة النخبة', nameEn: 'Elite Pack', usd: 10, syp: 1500, coins: 1750, bonusPct: 17 },
    { id: 'pack_legend', nameAr: 'باقة الأسطورة', nameEn: 'Legend Pack', usd: 25, syp: 3750, coins: 4600, bonusPct: 23 }
  ]);

  // First 4 Bosses
  const bosses = [
    { id: 'boss_01_juggernaut', nameAr: 'المدمرة المدرعة', nameEn: 'Iron Juggernaut', asset: 'assets/bosses/boss_01_juggernaut.webp', baseHp: 1350, enrageSec: 58, accentColor: '#f59e0b' },
    { id: 'boss_02_twin_heli', nameAr: 'المروحية المزدوجة', nameEn: 'Twin Gunship', asset: 'assets/bosses/boss_02_twin_heli.webp', baseHp: 2200, enrageSec: 56, accentColor: '#38bdf8' },
    { id: 'boss_03_laser_crawler', nameAr: 'زاحفة الليزر', nameEn: 'Laser Crawler', asset: 'assets/bosses/boss_03_laser_crawler.webp', baseHp: 3150, enrageSec: 54, accentColor: '#a855f7' },
    { id: 'boss_04_cryo_plow', nameAr: 'كاسحة الصقيع', nameEn: 'Cryo Plow', asset: 'assets/bosses/boss_04_cryo_plow.webp', baseHp: 3850, enrageSec: 52, accentColor: '#22d3ee' }
  ];
  for (const b of bosses) IE_REGISTRY.registerBoss(b);

  // Chapters 1-3 (GDD v4.0 Decision 18: Epic 90-second 3-wave stages -> 2 natural Ultimates at ~30s & ~90s!)
  const chapters = [
    { chapter: 1, nameAr: 'الطريق الصحراوي', nameEn: 'Desert Highway', roadAsset: 'assets/roads/road_01_desert.webp', bossId: 'boss_01_juggernaut', hpScale: 1.0, warningSec: 1.30, targetMeters: 8200, stageClearBonus: 24, ambientTint: 'rgba(251, 191, 36, 0.05)' },
    { chapter: 2, nameAr: 'جسر البحر المشتعل', nameEn: 'Burning Sea Bridge', roadAsset: 'assets/roads/road_02_sea_bridge.webp', bossId: 'boss_02_twin_heli', hpScale: 1.65, warningSec: 1.25, targetMeters: 8800, stageClearBonus: 32, ambientTint: 'rgba(56, 189, 248, 0.06)' },
    { chapter: 3, nameAr: 'ليالي النيون السريعة', nameEn: 'Neon Night Expressway', roadAsset: 'assets/roads/road_03_neon_night.webp', bossId: 'boss_03_laser_crawler', midBossId: 'boss_04_cryo_plow', hpScale: 2.35, warningSec: 1.20, targetMeters: 9400, stageClearBonus: 42, ambientTint: 'rgba(168, 85, 247, 0.08)' }
  ];
  for (const ch of chapters) IE_REGISTRY.registerChapter(ch);
}
