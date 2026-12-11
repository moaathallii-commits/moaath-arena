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


// ============================================================================
// Exact 1-to-1 Weapon / Side / Drone Identity Matrix (v2.1.4 AAA Uniqueness)
// Maps every single weapon to its TRUE family, AAA NormalBlending sprite,
// firing cadence (rapid / balanced / heavy / sniper), visual mode & special perk!
// Note: Effective DPS stays strictly faithful to base stats (damage * fireRate)!
// ============================================================================
const CADENCE_TUNING = Object.freeze({
  rapid:    { rateMult: 0.92, dmgMult: 1.09, speed: 44, scale: 0.96 }, // Crisp rapid autocannon
  balanced: { rateMult: 0.68, dmgMult: 1.47, speed: 39, scale: 1.12 }, // Rhythmic punchy energy
  heavy:    { rateMult: 0.48, dmgMult: 2.08, speed: 35, scale: 1.28 }, // Chunky heavy warhead / wave
  sniper:   { rateMult: 0.38, dmgMult: 2.63, speed: 52, scale: 1.24 }  // High-impact piercing rail
});

const FAMILY_COLORS = Object.freeze({
  ballistic:    '#f59e0b',
  incendiary:   '#f97316',
  cryo:         '#38bdf8',
  volt:         '#22d3ee',
  laser:        '#f43f5e',
  plasma:       '#c084fc',
  bio_acid:     '#4ade80',
  sonic:        '#38bdf8',
  void:         '#a855f7',
  cosmic_omega: '#facc15'
});

const FAMILY_DEFAULT_SPRITE = Object.freeze({
  ballistic:    'p3d_01_ballistic_gold',
  incendiary:   'p3d_03_fire_phoenix',
  cryo:         'p3d_04_cryo_crystal',
  volt:         'p3d_05_volt_arc',
  laser:        'p3d_02_sniper_rail',
  plasma:       'p3d_07_plasma_star',
  bio_acid:     'p3d_06_acid_venom',
  sonic:        'p3d_08_sonic_wave',
  void:         'p3d_09_void_crescent',
  cosmic_omega: 'p3d_10_omega_celestial'
});

const PRIMARY_IDENTITY = {
  // 15 Standard Primary Weapons
  wpn_pri_std_01: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  cad: 'rapid',    perkAr: 'إطلاق متوازن + فوارغ نحاسية',           perkEn: 'Steady Rapid Fire + Casings' },
  wpn_pri_std_02: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  cad: 'rapid',    perkAr: 'ماسورتان متبادلتان بإيقاع سريع',        perkEn: 'Alternating Twin Barrels' },
  wpn_pri_std_03: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'heavy',    perkAr: 'قذائف جمر متفجرة + ضرر حرق',            perkEn: 'Explosive Embers + Burn DoT',      burn: true, splash: 2.2 },
  wpn_pri_std_04: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     cad: 'balanced', perkAr: 'نبضات نيون متموجة مزدوجة',              perkEn: 'Helix Neon Plasma Bolts',          helix: true },
  wpn_pri_std_05: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    cad: 'heavy',    perkAr: 'شظايا جليد تبطئ الأعداء 25%',           perkEn: 'Cryo Shards Slow Enemies 25%',     slow: 0.25 },
  wpn_pri_std_06: { fam: 'volt',         spr: 'p3d_05_volt_arc',        cad: 'balanced', perkAr: 'صاعقة تقفز لعدو مجاور',                 perkEn: 'Chain Lightning +1 Target',        chain: 1 },
  wpn_pri_std_07: { fam: 'laser',        spr: 'p3d_02_sniper_rail',     cad: 'balanced', perkAr: 'شعاع ليزر قرمزي متصل متدفق',            perkEn: 'Continuous Crimson Laser',         mode: 'laser', col: '#f43f5e' },
  wpn_pri_std_08: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     cad: 'heavy',    perkAr: 'كرات بلازما ثقيلة بضرر عالٍ',           perkEn: 'Heavy High-Impact Plasma',         helix: true },
  wpn_pri_std_09: { fam: 'bio_acid',     spr: 'p3d_06_acid_venom',      cad: 'balanced', perkAr: 'حمض يذيب الدروع +20% وسم مستمر',        perkEn: 'Acid Armor Shred +20% & DoT',      acid: true },
  wpn_pri_std_10: { fam: 'sonic',        spr: 'p3d_08_sonic_wave',      cad: 'heavy',    perkAr: 'موجة صوتية تتسع وتدفع الأعداء',         perkEn: 'Expanding Sonic Wave + Push',      expand: true, knockback: true },
  wpn_pri_std_11: { fam: 'ballistic',    spr: 'p3d_02_sniper_rail',     cad: 'sniper',   perkAr: 'طلقة قناص تخترق عدوين + حرج 35%',       perkEn: 'Sniper Pierce x2 + 35% Crit',      pierce: 2, critChance: 0.35 },
  wpn_pri_std_12: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'rapid',    perkAr: 'قاذف لهب حراري حي + حرق مستمر',         perkEn: 'Live Flamethrower + Burn DoT',     mode: 'flame', burn: true },
  wpn_pri_std_13: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    cad: 'heavy',    perkAr: 'بلورة تنشطر لشظيتين عند الارتطام',      perkEn: 'Splits into 2 Cryo Shards',        slow: 0.25, split: 2 },
  wpn_pri_std_14: { fam: 'volt',         spr: 'p3d_05_volt_arc',        cad: 'heavy',    perkAr: 'مدفع رعدي يصعق عدوين متجاورين',         perkEn: 'Thunder Bolt Chains x2',           chain: 2 },
  wpn_pri_std_15: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  cad: 'rapid',    perkAr: 'فولكان دوّار يتسارع مع الاستمرار',      perkEn: 'Spin-Up Vulcan Rapid Fire',        spinUp: true },

  // 10 VIP Primary Weapons (Exclusive Tactical Perks!)
  wpn_pri_vip_01: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  cad: 'rapid',    perkAr: 'VIP: تسارع فائق + خارق دروع +20%',      perkEn: 'VIP: Spin-Up +20% Armor Pierce',   spinUp: true, armorBreak: 1.20, critChance: 0.22 },
  wpn_pri_vip_02: { fam: 'volt',         spr: 'p3d_05_volt_arc',        cad: 'balanced', perkAr: 'VIP: صاعقة متسلسلة تصعق 3 أعداء',       perkEn: 'VIP: Chain Lightning x3',          chain: 3 },
  wpn_pri_vip_03: { fam: 'laser',        spr: 'p3d_02_sniper_rail',     cad: 'balanced', perkAr: 'VIP: ليزر زمردي يتصاعد ضرره +45%',      perkEn: 'VIP: Ramping Emerald Laser +45%',  mode: 'laser', col: '#10b981', laserRamp: true },
  wpn_pri_vip_04: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     cad: 'heavy',    perkAr: 'VIP: كرات بلازما ملكية متفجرة',         perkEn: 'VIP: Explosive Royal Plasma',      helix: true, splash: 3.0 },
  wpn_pri_vip_05: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'rapid',    perkAr: 'VIP: لهب التنين المزدوج العريض',        perkEn: 'VIP: Twin Dragon Flamethrower',    mode: 'flame', wideFlame: true, burn: true },
  wpn_pri_vip_06: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    cad: 'heavy',    perkAr: 'VIP: عاصفة 3 شظايا وتجميد 45%',         perkEn: 'VIP: Triple Shard + 45% Freeze',   slow: 0.45, split: 2 },
  wpn_pri_vip_07: { fam: 'void',         spr: 'p3d_09_void_crescent',   cad: 'heavy',    perkAr: 'VIP: أهلة فراغ تجذب الأعداء وتخترقهم',  perkEn: 'VIP: Gravity Pull + Pierce x2',    pierce: 2, pull: true, expand: true },
  wpn_pri_vip_08: { fam: 'volt',         spr: 'p3d_02_sniper_rail',     cad: 'sniper',   perkAr: 'VIP: رايلغن يخترق 3 أعداء + حرج 45%',   perkEn: 'VIP: Rail Pierce x3 + 45% Crit',   pierce: 3, critChance: 0.45, armorBreak: 1.25 },
  wpn_pri_vip_09: { fam: 'sonic',        spr: 'p3d_08_sonic_wave',      cad: 'heavy',    perkAr: 'VIP: نبضة زلزال عريضة + دفع وانفجار',   perkEn: 'VIP: Quake Wave + Push & AoE',     expand: true, knockback: true, splash: 3.0 },
  wpn_pri_vip_10: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', cad: 'balanced', perkAr: 'VIP: أنصال نجمية موجهة ومنشطرة',        perkEn: 'VIP: Homing Splitting Starblades', homing: true, split: 2 },

  // 6 Legendary Primary Weapons (Dual Mythic Perks!)
  wpn_pri_leg_01: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'heavy',    perkAr: 'أسطوري: طيور فينيق موجهة + انفجار حارق', perkEn: 'LEGEND: Homing Phoenix + Inferno', homing: true, splash: 3.6, burn: true, critChance: 0.30 },
  wpn_pri_leg_02: { fam: 'volt',         spr: 'p3d_02_sniper_rail',     cad: 'sniper',   perkAr: 'أسطوري: اختراق كامل + صواعق جانبية x3',  perkEn: 'LEGEND: Full Pierce + Chain x3',   pierce: 5, chain: 3, critChance: 0.50 },
  wpn_pri_leg_03: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     cad: 'heavy',    perkAr: 'أسطوري: كرات سوبرنوفا تنشطر لـ 4 شظايا', perkEn: 'LEGEND: Supernova 4-Way Split',    splash: 3.8, split: 4, critChance: 0.28 },
  wpn_pri_leg_04: { fam: 'laser',        spr: 'p3d_09_void_crescent',   cad: 'balanced', perkAr: 'أسطوري: ليزر ثقب أسود يجذب ويمتص الدرع', perkEn: 'LEGEND: Void Laser Pull & Drain',  mode: 'laser', col: '#a855f7', pull: true, lifesteal: 0.65, laserRamp: true },
  wpn_pri_leg_05: { fam: 'cosmic_omega', spr: 'p3d_05_volt_arc',        cad: 'balanced', perkAr: 'أسطوري: برق كوني x3 + موجة صدمة كل 5',   perkEn: 'LEGEND: Cosmic Chain + Nova Wave', chain: 3, novaPulse: true, critChance: 0.32 },
  wpn_pri_leg_06: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', cad: 'balanced', perkAr: 'أسطوري: تبديل تلقائي بين 3 أنماط خالدة', perkEn: 'LEGEND: 3-Mode Immortal Cycle',    immortalCycle: true, homing: true, critChance: 0.38 }
};

const SIDE_IDENTITY = {
  wpn_side_std_01: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  cad: 'heavy',    perkAr: 'صواريخ مباشرة بانطلاقة نفاثة',          perkEn: 'Direct Boost Rockets' },
  wpn_side_std_02: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  cad: 'heavy',    perkAr: 'صواريخ موجهة تلاحق الأعداء',            perkEn: 'Homing Tactical Rockets',          homing: true },
  wpn_side_std_03: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    cad: 'heavy',    perkAr: 'قذائف صقيع تبطئ الأعداء 25%',           perkEn: 'Cryo Slow Missiles 25%',           slow: 0.25, homing: true },
  wpn_side_std_04: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  cad: 'rapid',    perkAr: 'رشاش جناحي سريع الإطلاق',               perkEn: 'Rapid Wing Autocannons' },
  wpn_side_std_05: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'rapid',    perkAr: 'قاذف لهب جانبي يحرق المسارين',          perkEn: 'Twin Side Flamethrowers',          mode: 'flame', burn: true },
  wpn_side_std_06: { fam: 'volt',         spr: 'p3d_05_volt_arc',        cad: 'balanced', perkAr: 'شرارات فولت تقفز بين الأعداء',          perkEn: 'Wing Volt Chain Sparks',           chain: 1, homing: true },
  wpn_side_std_07: { fam: 'laser',        spr: 'p3d_02_sniper_rail',     cad: 'balanced', perkAr: 'شعاعا ليزر جانبيان متصلان',             perkEn: 'Twin Wing Continuous Lasers',      mode: 'laser', col: '#f43f5e' },
  wpn_side_std_08: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     cad: 'heavy',    perkAr: 'كرات طاقة بلازمية موجهة',               perkEn: 'Homing Wing Plasma Orbs',          homing: true },
  wpn_side_std_09: { fam: 'bio_acid',     spr: 'p3d_06_acid_venom',      cad: 'balanced', perkAr: 'سموم متناثرة تذيب الدروع',              perkEn: 'Corrosive Wing Venom',             acid: true, homing: true },
  wpn_side_std_10: { fam: 'sonic',        spr: 'p3d_08_sonic_wave',      cad: 'heavy',    perkAr: 'نبضات صوتية جانبية متسعة',              perkEn: 'Expanding Wing Sonic Arcs',        expand: true, knockback: true },
  wpn_side_std_11: { fam: 'ballistic',    spr: 'p3d_02_sniper_rail',     cad: 'sniper',   perkAr: 'قذائف خارقة للدروع + حرج 30%',          perkEn: 'Armor-Piercing Side Darts',        pierce: 2, critChance: 0.30 },
  wpn_side_std_12: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    cad: 'heavy',    perkAr: 'شظايا جليد تنشطر عند الإصابة',          perkEn: 'Splitting Wing Ice Shards',        slow: 0.25, split: 2 },
  wpn_side_std_13: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'heavy',    perkAr: 'صواريخ مزدوجة بانفجار ناري',            perkEn: 'Explosive Twin Warheads',          splash: 2.5, burn: true, homing: true },
  wpn_side_std_14: { fam: 'volt',         spr: 'p3d_05_volt_arc',        cad: 'balanced', perkAr: 'قوس برق مزدوج يصعق الأعداء',            perkEn: 'Dual Arc Lightning Pods',          chain: 2, homing: true },
  wpn_side_std_15: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'heavy',    perkAr: 'أجنحة نار موجهة وحارقة',                perkEn: 'Homing Fire Wings',                burn: true, splash: 2.6, homing: true },

  wpn_side_vip_01: { fam: 'ballistic',    spr: 'p3d_02_sniper_rail',     cad: 'heavy',    perkAr: 'VIP: صواريخ صقر عنقودية تنشطر x2',      perkEn: 'VIP: Cluster Falcon Missiles',     homing: true, split: 2, critChance: 0.25 },
  wpn_side_vip_02: { fam: 'volt',         spr: 'p3d_05_volt_arc',        cad: 'balanced', perkAr: 'VIP: مخالب برق متسلسلة x3',             perkEn: 'VIP: Lightning Claws Chain x3',    chain: 3, homing: true },
  wpn_side_vip_03: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'heavy',    perkAr: 'VIP: عاصفة نابالم بضرر مساحة واسع',     perkEn: 'VIP: Napalm Cluster AoE + Burn',   splash: 3.4, burn: true, homing: true },
  wpn_side_vip_04: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    cad: 'heavy',    perkAr: 'VIP: صواريخ كريو تجمد 45% وتنشطر',      perkEn: 'VIP: Deep Freeze Cryo Split',      slow: 0.45, split: 2, homing: true },
  wpn_side_vip_05: { fam: 'laser',        spr: 'p3d_02_sniper_rail',     cad: 'balanced', perkAr: 'VIP: ليزر جناح مزدوج فائق التوهج',      perkEn: 'VIP: Dual Hyper Wing Lasers',      mode: 'laser', col: '#22d3ee', laserRamp: true },
  wpn_side_vip_06: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     cad: 'heavy',    perkAr: 'VIP: بلازما مزدوجة متموجة ومتفجرة',     perkEn: 'VIP: Explosive Helix Plasma',      helix: true, splash: 2.8, homing: true },
  wpn_side_vip_07: { fam: 'sonic',        spr: 'p3d_08_sonic_wave',      cad: 'heavy',    perkAr: 'VIP: موجات صدمة عريضة تدفع الأعداء',    perkEn: 'VIP: Wide Shockwaves + Push',      expand: true, knockback: true, splash: 2.8 },
  wpn_side_vip_08: { fam: 'void',         spr: 'p3d_09_void_crescent',   cad: 'heavy',    perkAr: 'VIP: أهلة ظلام ترتدّ عن الحواجز',       perkEn: 'VIP: Ricochet Void Crescents',     ricochet: true, pierce: 2 },
  wpn_side_vip_09: { fam: 'bio_acid',     spr: 'p3d_06_acid_venom',      cad: 'heavy',    perkAr: 'VIP: قاذفات إعصار حمضي منشطرة',         perkEn: 'VIP: Acid Cyclone Split Pods',     acid: true, split: 2, homing: true },
  wpn_side_vip_10: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', cad: 'heavy',    perkAr: 'VIP: أجنحة الإمبراطور الموجهة الخارقة', perkEn: 'VIP: Emperor Homing Lances',       homing: true, critChance: 0.35, splash: 2.8 },

  wpn_side_leg_01: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     cad: 'heavy',    perkAr: 'أسطوري: وابل 4 صواريخ مقوّسة متفجرة',   perkEn: 'LEGEND: 4-Missile Arc Salvo',      salvo4: true, homing: true, splash: 3.2 },
  wpn_side_leg_02: { fam: 'void',         spr: 'p3d_09_void_crescent',   cad: 'heavy',    perkAr: 'أسطوري: صواريخ جاذبية تجمع الأعداء',    perkEn: 'LEGEND: Gravity Pull & Ricochet',  pull: true, ricochet: true, pierce: 2 },
  wpn_side_leg_03: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', cad: 'heavy',    perkAr: 'أسطوري: عاصفة أوميغا موجهة + برق x3',   perkEn: 'LEGEND: Omega Storm + Chain x3',   salvo4: true, homing: true, chain: 3 },
  wpn_side_leg_04: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    cad: 'heavy',    perkAr: 'أسطوري: أجنحة التنين النارية الحارقة',  perkEn: 'LEGEND: Dragon Wing Inferno AoE',  salvo4: true, homing: true, burn: true, splash: 3.6 },
  wpn_side_leg_05: { fam: 'volt',         spr: 'p3d_05_volt_arc',        cad: 'balanced', perkAr: 'أسطوري: حاصد المجرة المرتدّ الصاعق',    perkEn: 'LEGEND: Ricochet Volt Reapers',    ricochet: true, chain: 3, pierce: 2 },
  wpn_side_leg_06: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', cad: 'heavy',    perkAr: 'أسطوري: أجنحة الخلود الرباعية المنشطرة',perkEn: 'LEGEND: Quad Splitting Celestials',salvo4: true, homing: true, split: 2, critChance: 0.40 }
};

const DRONE_IDENTITY = {
  drn_std_01: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  perkAr: 'درون كشاف + صدّ رصاص 25%',         perkEn: 'Scout Drone + 25% Intercept' },
  drn_std_02: { fam: 'laser',        spr: 'p3d_02_sniper_rail',     perkAr: 'شعاع ليزر قرمزي متصل + صدّ',       perkEn: 'Continuous Laser Drone',           mode: 'laser', col: '#f43f5e' },
  drn_std_03: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    perkAr: 'شظايا صقيع تبطئ الأعداء 25%',      perkEn: 'Cryo Slow Drone 25%',              slow: 0.25 },
  drn_std_04: { fam: 'volt',         spr: 'p3d_05_volt_arc',        perkAr: 'صواعق فولت تقفز لعدو مجاور',       perkEn: 'Volt Chain Drone +1',              chain: 1 },
  drn_std_05: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    perkAr: 'قذائف حارقة بضرر اشتعال',          perkEn: 'Incendiary Burn Drone',            burn: true },
  drn_std_06: { fam: 'sonic',        spr: 'p3d_08_sonic_wave',      perkAr: 'درون دفاعي بموجات دفع وصدّ عالٍ',  perkEn: 'Defense Sonic + High Intercept',   expand: true },
  drn_std_07: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     perkAr: 'طلقات بلازما موجهة دقيقة',         perkEn: 'Homing Plasma Drone' },
  drn_std_08: { fam: 'bio_acid',     spr: 'p3d_06_acid_venom',      perkAr: 'قذائف حمضية تذيب الدروع +20%',     perkEn: 'Acid Armor-Shred Drone',           acid: true },
  drn_std_09: { fam: 'sonic',        spr: 'p3d_08_sonic_wave',      perkAr: 'موجات صوتية متّسعة',               perkEn: 'Sonic Pulse Drone',                expand: true },
  drn_std_10: { fam: 'ballistic',    spr: 'p3d_02_sniper_rail',     perkAr: 'رادار تحديد + فرصة حرج 25%',       perkEn: 'Radar Crit Drone +25%',            critChance: 0.25 },
  drn_std_11: { fam: 'ballistic',    spr: 'p3d_02_sniper_rail',     cad: 'sniper', perkAr: 'قناص جوي يخترق عدوين',      perkEn: 'Aerial Sniper Pierce x2',          pierce: 2, critChance: 0.32 },
  drn_std_12: { fam: 'volt',         spr: 'p3d_05_volt_arc',        perkAr: 'درون عاصفة يصعق عدوين',            perkEn: 'Storm Chain Drone x2',             chain: 2 },
  drn_std_13: { fam: 'ballistic',    spr: 'p3d_01_ballistic_gold',  perkAr: 'درون مصفح + صدّ صواريخ متطور',     perkEn: 'Armored Interceptor Drone' },
  drn_std_14: { fam: 'volt',         spr: 'p3d_05_volt_arc',        perkAr: 'شرارات برق سريعة وموجهة',          perkEn: 'Rapid Lightning Drone',            chain: 2 },
  drn_std_15: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    perkAr: 'طليعة نارية بضرر حرق وانفجار',     perkEn: 'Vanguard Fire Drone',              burn: true, splash: 2.2 },

  drn_vip_01: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', perkAr: 'VIP: حارس السماء — صدّ 62% + حرج', perkEn: 'VIP: 62% Intercept + Crit',        critChance: 0.28 },
  drn_vip_02: { fam: 'ballistic',    spr: 'p3d_02_sniper_rail',     perkAr: 'VIP: صائد صواريخ فائق + اختراق',   perkEn: 'VIP: Pro Missile Hunter',          pierce: 2 },
  drn_vip_03: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     perkAr: 'VIP: درون النجم بضرر انفجاري',     perkEn: 'VIP: Starburst AoE Plasma',        splash: 2.6 },
  drn_vip_04: { fam: 'bio_acid',     spr: 'p3d_06_acid_venom',      perkAr: 'VIP: مُدمر الدروع + تآكل حمضي',    perkEn: 'VIP: Armor Breaker Acid',          acid: true, armorBreak: 1.25 },
  drn_vip_05: { fam: 'volt',         spr: 'p3d_02_sniper_rail',     cad: 'sniper', perkAr: 'VIP: عين الصقر + حرج 45%',  perkEn: 'VIP: Hawkeye 45% Crit Sniper',     pierce: 2, critChance: 0.45 },
  drn_vip_06: { fam: 'void',         spr: 'p3d_09_void_crescent',   perkAr: 'VIP: نبضة فراغ تجذب وتخترق',       perkEn: 'VIP: Void Pull Crescent',          pull: true, pierce: 2 },
  drn_vip_07: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     perkAr: 'VIP: حارس البلازما المنشطرة',      perkEn: 'VIP: Splitting Plasma Guard',      split: 2 },
  drn_vip_08: { fam: 'cryo',         spr: 'p3d_04_cryo_crystal',    perkAr: 'VIP: شبح الأفق بتجميد 40%',        perkEn: 'VIP: Cryo Freeze 40% Drone',       slow: 0.40 },
  drn_vip_09: { fam: 'laser',        spr: 'p3d_02_sniper_rail',     perkAr: 'VIP: عاصفة ليزر زمردية متصلة',     perkEn: 'VIP: Emerald Laser Drone',         mode: 'laser', col: '#10b981', laserRamp: true },
  drn_vip_10: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', perkAr: 'VIP: درون النخبة بصدّ 85% وحرج',   perkEn: 'VIP: 85% Intercept + Crit',        critChance: 0.35, chain: 2 },

  drn_leg_01: { fam: 'incendiary',   spr: 'p3d_03_fire_phoenix',    perkAr: 'أسطوري: تنين السماء + إصلاح درع',  perkEn: 'LEGEND: Sky Dragon + Shield Repair', burn: true, splash: 3.0, droneHeal: true },
  drn_leg_02: { fam: 'plasma',       spr: 'p3d_07_plasma_star',     perkAr: 'أسطوري: نواة سوبرنوفا منشطرة + صدّ',perkEn: 'LEGEND: Supernova Split + Repair',  split: 3, splash: 2.8, droneHeal: true },
  drn_leg_03: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', perkAr: 'أسطوري: حارس الأوميغا + صدّ 90%',  perkEn: 'LEGEND: Omega Guard 90% Intercept', critChance: 0.40, chain: 2, droneHeal: true },
  drn_leg_04: { fam: 'volt',         spr: 'p3d_05_volt_arc',        perkAr: 'أسطوري: ملاك الصواعق المتسلسلة x3',perkEn: 'LEGEND: Thunder Angel Chain x3',    chain: 3, droneHeal: true },
  drn_leg_05: { fam: 'void',         spr: 'p3d_09_void_crescent',   perkAr: 'أسطوري: ثقب المجرة الجاذب + صدّ',  perkEn: 'LEGEND: Galaxy Void Pull + Heal',   pull: true, pierce: 3, droneHeal: true },
  drn_leg_06: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', perkAr: 'أسطوري: الدرون الخالد 96% صدّ وإصلاح', perkEn: 'LEGEND: Immortal 96% Def + Heal', critChance: 0.45, split: 2, chain: 2, droneHeal: true }
};

export function getWeaponProfile(item) {
  if (!item) return { fam: 'ballistic', spr: 'p3d_01_ballistic_gold', cad: 'balanced', col: '#f59e0b', perkAr: '', perkEn: '' };
  const raw = PRIMARY_IDENTITY[item.id] || SIDE_IDENTITY[item.id] || DRONE_IDENTITY[item.id];
  const fam = raw?.fam || item.vfxFamily || 'ballistic';
  return {
    fam,
    spr: raw?.spr || FAMILY_DEFAULT_SPRITE[fam] || 'p3d_01_ballistic_gold',
    cad: raw?.cad || (item.slot === 'side' ? 'heavy' : 'balanced'),
    col: raw?.col || FAMILY_COLORS[fam] || '#f59e0b',
    mode: raw?.mode || 'projectile',
    perkAr: raw?.perkAr || '',
    perkEn: raw?.perkEn || '',
    burn: Boolean(raw?.burn),
    acid: Boolean(raw?.acid),
    slow: Number(raw?.slow || 0),
    chain: Number(raw?.chain || 0),
    pierce: Number(raw?.pierce || 1),
    critChance: Number(raw?.critChance || (item.tier === 'leg' ? 0.22 : (item.tier === 'vip' ? 0.14 : 0.08))),
    splash: Number(raw?.splash || 0),
    split: Number(raw?.split || 0),
    helix: Boolean(raw?.helix),
    expand: Boolean(raw?.expand),
    knockback: Boolean(raw?.knockback),
    pull: Boolean(raw?.pull),
    ricochet: Boolean(raw?.ricochet),
    homing: Boolean(raw?.homing || item.stats?.homing),
    spinUp: Boolean(raw?.spinUp),
    laserRamp: Boolean(raw?.laserRamp),
    wideFlame: Boolean(raw?.wideFlame),
    armorBreak: Number(raw?.armorBreak || 1.0),
    lifesteal: Number(raw?.lifesteal || 0),
    novaPulse: Boolean(raw?.novaPulse),
    immortalCycle: Boolean(raw?.immortalCycle),
    salvo4: Boolean(raw?.salvo4),
    droneHeal: Boolean(raw?.droneHeal)
  };
}

/**
 * Returns cadence-tuned per-shot damage, fireRate, slower readable projectile speed & DPS!
 * Preserves total DPS (damage * fireRate) while making Heavy/Sniper shots feel punchy & readable!
 */
export function getWeaponCombatStats(item, level = 1) {
  const prof = getWeaponProfile(item);
  const tune = CADENCE_TUNING[prof.cad] || CADENCE_TUNING.balanced;
  const rawDmg = calcScaledPower(item?.stats?.damage || 16, level);
  const rawRate = Number(item?.stats?.fireRate || 4.5);
  const lvRateScale = item?.slot === 'primary' ? (1 + Math.min(Math.max(1, level) - 1, 20) * 0.015) : 1.0;

  const fireRate = Number((rawRate * lvRateScale * tune.rateMult).toFixed(2));
  const perShotDmg = Number((rawDmg * tune.dmgMult).toFixed(1));
  const dps = Math.round(perShotDmg * fireRate);
  return {
    profile: prof,
    perShotDmg,
    fireRate,
    dps,
    projSpeed: tune.speed,
    projScale: tune.scale * (item?.tier === 'leg' ? 1.12 : (item?.tier === 'vip' ? 1.05 : 0.98))
  };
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
      const mapped = PRIMARY_IDENTITY[id] || SIDE_IDENTITY[id] || DRONE_IDENTITY[id];
      const famIdx = mapped ? Math.max(0, VFX_FAMILY_ORDER.indexOf(mapped.fam)) : Math.min(9, Math.floor(i / 2));
      list.push({
        id, slot, tier: 'std', index: i + 1,
        nameAr: spec.stdNamesAr[i],
        nameEn: `${slot.toUpperCase()} STD #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        coinPrice, directPriceUsd: directUsd, directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true, allowDirect: coinPrice > 0,
        vfxFamily: VFX_FAMILY_ORDER[famIdx],
        basePatternId: famIdx * 10 + 1 + (i % 2) * 2,
        perkAr: mapped?.perkAr || '',
        perkEn: mapped?.perkEn || '',
        stats: spec.buildStats('std', i)
      });
    }
    for (let i = 0; i < 10; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_vip_${num}`;
      const coinPrice = lerpInt(spec.vipCoinMin, spec.vipCoinMax, i, 10, 50);
      const directUsd = lerpUsd(spec.vipUsdMin, spec.vipUsdMax, i, 10);
      const mapped = PRIMARY_IDENTITY[id] || SIDE_IDENTITY[id] || DRONE_IDENTITY[id];
      const famIdx = mapped ? Math.max(0, VFX_FAMILY_ORDER.indexOf(mapped.fam)) : (i % 10);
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
        perkAr: mapped?.perkAr || '',
        perkEn: mapped?.perkEn || '',
        stats: spec.buildStats('vip', i)
      });
    }
    for (let i = 0; i < 6; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_leg_${num}`;
      const coinPrice = lerpInt(spec.legCoinMin, spec.legCoinMax, i, 6, 100);
      const directUsd = lerpUsd(spec.legUsdMin, spec.legUsdMax, i, 6);
      const mapped = PRIMARY_IDENTITY[id] || SIDE_IDENTITY[id] || DRONE_IDENTITY[id];
      const famIdx = mapped ? Math.max(0, VFX_FAMILY_ORDER.indexOf(mapped.fam)) : (4 + i);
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
        perkAr: mapped?.perkAr || '',
        perkEn: mapped?.perkEn || '',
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
