/**
 * Infinite Evolution — Phase 1 Playable Catalog & Economic Formulas
 * Registers starter arsenal, Chapters 1-3 (3 Roads), and First 4 Bosses into IE_REGISTRY.
 */
import { IE_REGISTRY } from './registry.js';

export const TIER_BASE_UPGRADE_COST = Object.freeze({ std: 18, vip: 45, leg: 90 });

export function calcUpgradeCost(tier, currentLevel) {
  const cBase = TIER_BASE_UPGRADE_COST[tier] ?? 18;
  const lv = Math.max(1, Math.floor(Number(currentLevel) || 1));
  const d = lv - 1;
  return Math.round(cBase * (1 + 0.24 * d + 0.014 * d * d));
}

export function calcScaledPower(baseVal, level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Number((baseVal * (1 + 0.08 * (lv - 1))).toFixed(2));
}

/**
 * Visual Evolution Pattern Tier by weapon level (GDD v3.2 FINAL):
 * Lv.1..11 evolves EVERY level so FTUE first 2 upgrades show immediate visual boost!
 */
export function getWeaponVisualTier(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv <= 11) return lv;
  if (lv <= 50) return 11 + Math.floor((lv - 11) / 3);
  if (lv <= 100) return 24 + Math.floor((lv - 50) / 5);
  return Math.min(100, 34 + Math.floor((lv - 100) / 10));
}

export function registerPhase1Catalog() {
  // Register VFX Families (Extensible up to 10 families / 100 patterns in Phase 2)
  const vfxFamilies = [
    { id: 'ballistic', primaryColor: '#fde047', coreColor: '#ffffff', glowColor: 'rgba(251, 191, 36, 0.85)' },
    { id: 'incendiary', primaryColor: '#fb923c', coreColor: '#fef08a', glowColor: 'rgba(249, 115, 22, 0.9)' },
    { id: 'cryo', primaryColor: '#38bdf8', coreColor: '#e0f2fe', glowColor: 'rgba(56, 189, 248, 0.9)' },
    { id: 'volt', primaryColor: '#22d3ee', coreColor: '#ffffff', glowColor: 'rgba(34, 211, 238, 0.95)' }
  ];
  for (const vf of vfxFamilies) IE_REGISTRY.registerVfxFamily(vf);

  // Register Phase 1 Arsenal Items
  IE_REGISTRY.registerItems([
    // CARS
    {
      id: 'car_std_01', slot: 'car', tier: 'std', index: 1,
      nameAr: 'مطاردة الصحراء', nameEn: 'Desert Striker',
      asset: 'assets/cars/car_std_01.webp',
      coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true,
      stats: { speed: 1.0, handling: 1.0, nitroCap: 100, baseHp: 120 }
    },
    {
      id: 'car_std_02', slot: 'car', tier: 'std', index: 2,
      nameAr: 'الصقر المعدني', nameEn: 'Iron Falcon',
      asset: 'assets/cars/car_std_02.webp',
      coinPrice: 150, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true,
      stats: { speed: 1.08, handling: 1.06, nitroCap: 112, baseHp: 138 }
    },
    {
      id: 'car_std_03', slot: 'car', tier: 'std', index: 3,
      nameAr: 'عاصفة الرمال', nameEn: 'Sandstorm GT',
      asset: 'assets/cars/car_std_03.webp',
      coinPrice: 225, directPriceUsd: 1.5, directPriceSyp: 225, allowCoins: true,
      stats: { speed: 1.15, handling: 1.12, nitroCap: 125, baseHp: 155 }
    },
    {
      id: 'car_std_04', slot: 'car', tier: 'std', index: 4,
      nameAr: 'مدرعة الجسر', nameEn: 'Bridge Raider',
      asset: 'assets/cars/car_std_04.webp',
      coinPrice: 340, directPriceUsd: 2.0, directPriceSyp: 300, allowCoins: true,
      stats: { speed: 1.22, handling: 1.18, nitroCap: 138, baseHp: 175 }
    },

    // PRIMARY WEAPONS
    {
      id: 'wpn_pri_std_01', slot: 'primary', tier: 'std', index: 1,
      nameAr: 'رشاش نحاسي 01', nameEn: 'Brass Autocannon',
      asset: 'assets/weapons_primary/wpn_pri_std_01.webp',
      coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true,
      vfxFamily: 'ballistic',
      stats: { damage: 16, fireRate: 5.5, projSpeed: 880 }
    },
    {
      id: 'wpn_pri_std_02', slot: 'primary', tier: 'std', index: 2,
      nameAr: 'مدفع مزدوج 02', nameEn: 'Twin Repeater',
      asset: 'assets/weapons_primary/wpn_pri_std_02.webp',
      coinPrice: 120, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true,
      vfxFamily: 'ballistic',
      stats: { damage: 21, fireRate: 6.0, projSpeed: 920 }
    },
    {
      id: 'wpn_pri_std_03', slot: 'primary', tier: 'std', index: 3,
      nameAr: 'قاذف جمر 03', nameEn: 'Ember Vulcan',
      asset: 'assets/weapons_primary/wpn_pri_std_03.webp',
      coinPrice: 180, directPriceUsd: 1.2, directPriceSyp: 180, allowCoins: true,
      vfxFamily: 'incendiary',
      stats: { damage: 27, fireRate: 6.4, projSpeed: 950 }
    },
    {
      id: 'wpn_pri_std_04', slot: 'primary', tier: 'std', index: 4,
      nameAr: 'راجمة النيون 04', nameEn: 'Neon Shredder',
      asset: 'assets/weapons_primary/wpn_pri_std_04.webp',
      coinPrice: 280, directPriceUsd: 1.8, directPriceSyp: 270, allowCoins: true,
      vfxFamily: 'volt',
      stats: { damage: 34, fireRate: 6.8, projSpeed: 1000 }
    },

    // SIDE WEAPONS (FTUE: #01 FREE!)
    {
      id: 'wpn_side_std_01', slot: 'side', tier: 'std', index: 1,
      nameAr: 'صواريخ جانبية 01', nameEn: 'Micro Pods',
      asset: 'assets/weapons_side/wpn_side_std_01.webp',
      coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true,
      vfxFamily: 'ballistic',
      stats: { damage: 12, fireRate: 2.2, projSpeed: 760, homing: false }
    },
    {
      id: 'wpn_side_std_02', slot: 'side', tier: 'std', index: 2,
      nameAr: 'صواريخ موجهة 02', nameEn: 'Seeker Pods',
      asset: 'assets/weapons_side/wpn_side_std_02.webp',
      coinPrice: 100, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true,
      vfxFamily: 'incendiary',
      stats: { damage: 17, fireRate: 2.5, projSpeed: 800, homing: true }
    },
    {
      id: 'wpn_side_std_03', slot: 'side', tier: 'std', index: 3,
      nameAr: 'قذائف صقيع 03', nameEn: 'Frost Wing',
      asset: 'assets/weapons_side/wpn_side_std_03.webp',
      coinPrice: 210, directPriceUsd: 1.4, directPriceSyp: 210, allowCoins: true,
      vfxFamily: 'cryo',
      stats: { damage: 23, fireRate: 2.8, projSpeed: 840, homing: true }
    },

    // ARMOR
    {
      id: 'arm_std_01', slot: 'armor', tier: 'std', index: 1,
      nameAr: 'درع فولاذي 01', nameEn: 'Steel Plate',
      asset: 'assets/armor/arm_std_01.webp',
      coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true,
      stats: { maxHp: 80, regenPerSec: 0.4, hazardResist: 0.05 }
    },
    {
      id: 'arm_std_02', slot: 'armor', tier: 'std', index: 2,
      nameAr: 'درع تيتانيوم 02', nameEn: 'Titanium Shell',
      asset: 'assets/armor/arm_std_02.webp',
      coinPrice: 90, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true,
      stats: { maxHp: 120, regenPerSec: 0.8, hazardResist: 0.12 }
    },
    {
      id: 'arm_std_03', slot: 'armor', tier: 'std', index: 3,
      nameAr: 'درع تفاعلي 03', nameEn: 'Reactive Shield',
      asset: 'assets/armor/arm_std_03.webp',
      coinPrice: 140, directPriceUsd: 1.2, directPriceSyp: 180, allowCoins: true,
      stats: { maxHp: 165, regenPerSec: 1.2, hazardResist: 0.18 }
    },

    // DRONES
    {
      id: 'drn_std_01', slot: 'drone', tier: 'std', index: 1,
      nameAr: 'درون كشاف 01', nameEn: 'Scout Drone',
      asset: 'assets/drones/drn_std_01.webp',
      coinPrice: 100, directPriceUsd: 1.0, directPriceSyp: 150, allowCoins: true,
      stats: { damage: 11, fireRate: 2.6, interceptChance: 0.25 }
    },
    {
      id: 'drn_std_02', slot: 'drone', tier: 'std', index: 2,
      nameAr: 'درون ليزر 02', nameEn: 'Pulse Drone',
      asset: 'assets/drones/drn_std_02.webp',
      coinPrice: 220, directPriceUsd: 1.5, directPriceSyp: 225, allowCoins: true,
      stats: { damage: 16, fireRate: 3.1, interceptChance: 0.4 }
    }
  ]);

  // Register First 4 Bosses (Exact keys matching assets/muzzle_anchors.json!)
  const bosses = [
    {
      id: 'boss_01_juggernaut',
      nameAr: 'المدمرة المدرعة', nameEn: 'Iron Juggernaut',
      asset: 'assets/bosses/boss_01_juggernaut.webp',
      baseHp: 1150, enrageSec: 58, pattern: 'spread_cannon',
      accentColor: '#f59e0b'
    },
    {
      id: 'boss_02_twin_heli',
      nameAr: 'المروحية المزدوجة', nameEn: 'Twin Gunship',
      asset: 'assets/bosses/boss_02_twin_heli.webp',
      baseHp: 1950, enrageSec: 56, pattern: 'twin_sweep',
      accentColor: '#38bdf8'
    },
    {
      id: 'boss_03_laser_crawler',
      nameAr: 'زاحفة الليزر', nameEn: 'Laser Crawler',
      asset: 'assets/bosses/boss_03_laser_crawler.webp',
      baseHp: 2850, enrageSec: 54, pattern: 'laser_barrage',
      accentColor: '#a855f7'
    },
    {
      id: 'boss_04_cryo_plow',
      nameAr: 'كاسحة الصقيع', nameEn: 'Cryo Plow',
      asset: 'assets/bosses/boss_04_cryo_plow.webp',
      baseHp: 3550, enrageSec: 52, pattern: 'cryo_fan',
      accentColor: '#22d3ee'
    }
  ];
  for (const b of bosses) IE_REGISTRY.registerBoss(b);

  // Register First 3 Chapters (15 Stages total in Phase 1; Stage 5, 10, 14, 15 trigger the 4 bosses)
  const chapters = [
    {
      chapter: 1,
      nameAr: 'الطريق الصحراوي', nameEn: 'Desert Highway',
      roadAsset: 'assets/roads/road_01_desert.webp',
      bossId: 'boss_01_juggernaut',
      hpScale: 1.0, warningSec: 1.30, targetMeters: 1350,
      stageCoins: 24, ambientTint: 'rgba(251, 191, 36, 0.08)'
    },
    {
      chapter: 2,
      nameAr: 'جسر البحر المشتعل', nameEn: 'Burning Sea Bridge',
      roadAsset: 'assets/roads/road_02_sea_bridge.webp',
      bossId: 'boss_02_twin_heli',
      hpScale: 1.65, warningSec: 1.25, targetMeters: 1650,
      stageCoins: 30, ambientTint: 'rgba(56, 189, 248, 0.08)'
    },
    {
      chapter: 3,
      nameAr: 'ليالي النيون السريعة', nameEn: 'Neon Night Expressway',
      roadAsset: 'assets/roads/road_03_neon_night.webp',
      bossId: 'boss_03_laser_crawler',
      midBossId: 'boss_04_cryo_plow',
      hpScale: 2.35, warningSec: 1.20, targetMeters: 1950,
      stageCoins: 36, ambientTint: 'rgba(168, 85, 247, 0.10)'
    }
  ];
  for (const ch of chapters) IE_REGISTRY.registerChapter(ch);
}
