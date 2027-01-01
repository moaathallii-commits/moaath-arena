import { MYTHIC_OVERCHARGE_PROFILES, MYTHIC_WEAPON_PROFILES } from './fusion_catalog.js';
/**
 * Infinite Evolution — Full 155-Item Client Arsenal, Economic Formulas & Comparison Helpers
 * Matches worker/catalog_shared.js 1-to-1 (GDD v3.2 FINAL).
 */
import { IE_REGISTRY } from './registry.js';
import { registerVfxFamilies } from './vfx_patterns_100.js';
import { RAID_BOSSES_10 } from './endgame_e2.js';

export const TIER_BASE_UPGRADE_COST = Object.freeze({ std: 18, vip: 45, leg: 90, mythic: 140 });

// Independent Overcharge Capacitor Upgrades (Lv.1 -> Lv.10):
// Controls max uses per run (1..10) & lowers full charge time (3.8s -> 2.0s) across ALL cars!
export const OVERCHARGE_CAPACITOR_MAX_LV = 10;
export const OVERCHARGE_CAPACITOR_COSTS = Object.freeze([150, 300, 500, 800, 1200, 1700, 2400, 3300, 4500]);

export function getOverchargeSpecs(level = 1) {
  const lv = Math.max(1, Math.min(OVERCHARGE_CAPACITOR_MAX_LV, Math.floor(Number(level) || 1)));
  const chargeSec = Number((5.6 - (lv - 1) * 0.20).toFixed(2)); // Lv.1=5.6s -> Lv.10=3.8s
  return {
    level: lv,
    maxLevel: OVERCHARGE_CAPACITOR_MAX_LV,
    maxUses: lv,
    chargeSec,
    autoFireSec: Number((chargeSec + 1.0).toFixed(2)),
    cooldownSec: 7.0,
    critMult: 1.6,
    upgradeCost: lv >= OVERCHARGE_CAPACITOR_MAX_LV ? 0 : OVERCHARGE_CAPACITOR_COSTS[lv - 1]
  };
}

// ============================================================================
// v5.9.9: 5-BOOK / 5-CURRENCY ARBITRAGE-FREE ECONOMY ENGINE (1 / 2 / 5 / 10 / 20 SYP)
// Levels 1-30 = Book 1 (Gold Rift C1) | 31-60 = Book 2 (Plasma C2) | 61-90 = Book 3 (Nebula C3)
// 91-120 = Book 4 (Solar C4) | 121-150 = Book 5 (Eternal C5)
// ============================================================================
export const ACTIVE_PUBLISHED_BOOK = 1;
export const LEVELS_PER_BOOK = 30;
export const BOOK_CURRENCIES = Object.freeze([
  Object.freeze({ book: 1, id: 'c1_gold',    sypValue: 1,  maxLv: 30,  color: '#facc15', nameAr: 'عملة الصدع الذهبية',     nameEn: 'Gold Rift Coin',  icon: 'assets/ui/currencies/curr_b1_gold.webp' }),
  Object.freeze({ book: 2, id: 'c2_plasma',  sypValue: 2,  maxLv: 60,  color: '#38bdf8', nameAr: 'عملة البلازما الزرقاء',  nameEn: 'Plasma Coin',     icon: 'assets/ui/currencies/curr_b2_plasma.webp' }),
  Object.freeze({ book: 3, id: 'c3_nebula',  sypValue: 5,  maxLv: 90,  color: '#a855f7', nameAr: 'عملة السديم البنفسجية',  nameEn: 'Nebula Coin',     icon: 'assets/ui/currencies/curr_b3_nebula.webp' }),
  Object.freeze({ book: 4, id: 'c4_solar',   sypValue: 10, maxLv: 120, color: '#ef4444', nameAr: 'عملة الشمس القرمزية',    nameEn: 'Solar Coin',      icon: 'assets/ui/currencies/curr_b4_solar.webp' }),
  Object.freeze({ book: 5, id: 'c5_eternal', sypValue: 20, maxLv: 150, color: '#c084fc', nameAr: 'عملة الأبدية السوداء',   nameEn: 'Eternal Coin',    icon: 'assets/ui/currencies/curr_b5_eternal.webp' })
]);

export function getBookMaxLevel(bookNum = 1) {
  const b = Math.max(1, Math.min(5, Math.floor(Number(bookNum) || 1)));
  return b * LEVELS_PER_BOOK;
}

export function getRequiredBookForLevel(targetLevel = 1) {
  const lv = Math.max(1, Math.floor(Number(targetLevel) || 1));
  return Math.max(1, Math.min(5, Math.ceil(lv / LEVELS_PER_BOOK)));
}

export function getCurrencySpecForBook(bookNum = 1) {
  const b = Math.max(1, Math.min(5, Math.floor(Number(bookNum) || 1)));
  return BOOK_CURRENCIES[b - 1];
}

export function convertBookCurrency(amount, fromBook = 1, toBook = 2) {
  const a = Math.max(0, Number(amount) || 0);
  const f = getCurrencySpecForBook(fromBook).sypValue;
  const t = getCurrencySpecForBook(toBook).sypValue;
  return Math.floor((a * f) / t);
}

export const TIER_MAX_UPGRADE_COST = Object.freeze({ std: 400, vip: 750, leg: 1200, mythic: 1500 });

export function calcUpgradeCost(tier, currentLevel) {
  const cBase = TIER_BASE_UPGRADE_COST[tier] ?? 18;
  const cCap = TIER_MAX_UPGRADE_COST[tier] ?? 400;
  const lv = Math.max(1, Math.floor(Number(currentLevel) || 1));
  const d = Math.min(29, lv - 1);
  if (d >= 29) return cCap;
  return Math.round(cBase + (cCap - cBase) * Math.pow(d / 29, 1.55));
}

export function calcScaledPower(baseVal, level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Number((baseVal * (1 + 0.08 * (lv - 1))).toFixed(1));
}

export function scoreItemPower(item, level = 1) {
  if (!item?.stats) return 0;
  const s = item.stats;
  if (item.slot === 'car') return calcScaledPower(s.baseHp, level) + (s.speed * 80) + (s.nitroCap * 0.4);
  if (item.slot === 'primary') return getWeaponCombatStats(item, level).dps;
  if (item.slot === 'side') return getWeaponCombatStats(item, level).dps * ((s.homing || item.isSiege) ? 1.15 : 1);
  if (item.slot === 'drone') return getWeaponCombatStats(item, level).dps * (1 + (s.interceptChance || 0) * 0.5);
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

// ============================================================================
// Energy System (1 Free Attempt / Hour, Max 6/6) + Chapter & Daily +25% Pricing
// ============================================================================
export const ENERGY_MAX_FREE = 6;
export const ENERGY_REGEN_MS = 3600000; // 60 minutes per free attempt
export const ENERGY_AD_DAILY_MAX = 3;

export function calcEnergyPurchaseCosts(campaignStage = 1, purchasesToday = 0) {
  const chapter = Math.max(1, Math.ceil((Number(campaignStage) || 1) / 7));
  const baseSingle = Math.min(55, 15 + (chapter - 1) * 5);
  const dailyCount = Math.max(0, Math.floor(Number(purchasesToday) || 0));
  const dailyMult = 1 + 0.25 * dailyCount; // +25% per extra purchase on the same Syria day
  return {
    chapter,
    baseSingle,
    dailyCount,
    dailyMult: Number(dailyMult.toFixed(2)),
    price1: Math.round(baseSingle * dailyMult),
    price5: Math.round(baseSingle * 4.3 * dailyMult)
  };
}

// ============================================================================
// 31 Unique Car Overcharge Strikes (v2.1.5 — Signature Strike for EVERY Car!)
// ============================================================================
export const CAR_OVERCHARGE_PROFILES = Object.freeze({
  // 15 Standard Cars
  car_std_01: { fam: 'ballistic',    ocKey: 'oc_01_ballistic',    subSpr: 'p3d_01_ballistic_gold',  pat: 'heavy_splash',   col: '#f59e0b', nameAr: 'خارق الدروع المتفجر',      nameEn: 'Explosive AP Warhead',     perkAr: 'ضربة خارقة: قذيفة متفجرة بمدى انفجار واسع',          perkEn: 'Overcharge: Wide AoE Armor-Piercing Shell' },
  car_std_02: { fam: 'ballistic',    ocKey: 'oc_std_02_falcon',    subSpr: 'p3d_01_ballistic_gold',  pat: 'fan3',           col: '#facc15', nameAr: 'مروحة صواريخ الصقر',       nameEn: 'Falcon 3-Rocket Fan',      perkAr: 'ضربة خارقة: مروحة 3 صواريخ صقر تغطي الطريق',          perkEn: 'Overcharge: 3-Rocket Wide Fan Salvo' },
  car_std_03: { fam: 'incendiary',   ocKey: 'oc_02_incendiary',   subSpr: 'p3d_03_fire_phoenix',    pat: 'flame_trail',    col: '#f97316', nameAr: 'جحيم الرمال الحارق',       nameEn: 'Sandstorm Inferno Trail',  perkAr: 'ضربة خارقة: صاروخ حراري يترك مسار لهب مشتعل',         perkEn: 'Overcharge: Thermobaric + Burning Flame Carpet' },
  car_std_04: { fam: 'sonic',        ocKey: 'oc_08_sonic',        subSpr: 'p3d_08_sonic_wave',      pat: 'wide_wave',      col: '#38bdf8', nameAr: 'موجة الجسر الفولاذية',     nameEn: 'Bridge Steel Shockwave',   perkAr: 'ضربة خارقة: موجة صدمة عريضة تدفع وتحطّم الصفوف',      perkEn: 'Overcharge: Giant Expanding Steel Shockwave' },
  car_std_05: { fam: 'laser',        ocKey: 'oc_05_laser',        subSpr: 'p3d_02_sniper_rail',     pat: 'double_sniper',  col: '#f43f5e', nameAr: 'طلقتا النمر القانصتان',    nameEn: 'Panther Twin Rail-Snipe',  perkAr: 'ضربة خارقة: طلقتا قنص فائقتان بحرج مضمون',            perkEn: 'Overcharge: Twin Guaranteed-Crit Rail Darts' },
  car_std_06: { fam: 'cryo',         ocKey: 'oc_03_cryo',         subSpr: 'p3d_04_cryo_crystal',    pat: 'cryo_split',     col: '#67e8f9', nameAr: 'رمح الصقيع المنشطر',       nameEn: 'Splitting Cryo Spear',     perkAr: 'ضربة خارقة: رمح جليدي يجمّد 45% وينشطر 4 شظايا',     perkEn: 'Overcharge: Cryo Spear (45% Slow + 4 Shards)' },
  car_std_07: { fam: 'sonic', ocKey: 'oc_std_07_emp_shield', subSpr: 'p3d_08_sonic_wave', pat: 'emp_clear', col: '#22d3ee', nameAr: '\u0646\u0628\u0636\u0629 \u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u0645\u0627\u062d\u064a\u0629', nameEn: 'Aegis Bullet-Clear Pulse', perkAr: '\u0636\u0631\u0628\u0629 \u062e\u0627\u0631\u0642\u0629: \u062a\u0645\u062d\u0648 \u0631\u0635\u0627\u0635 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0627\u0644\u0642\u0631\u064a\u0628 \u0648\u062a\u0634\u062d\u0646 +22 \u062a\u0648\u0631\u0628\u0648', perkEn: 'Overcharge: Clears Hostile Bullets +22 Turbo' },
  car_std_08: { fam: 'volt',         ocKey: 'oc_04_volt',         subSpr: 'p3d_05_volt_arc',        pat: 'volt_chain',     col: '#38bdf8', nameAr: 'طوربيد شبح تيسلا',         nameEn: 'Asphalt Tesla Torpedo',    perkAr: 'ضربة خارقة: طوربيد برق يصعق 4 أعداء متجاورين',        perkEn: 'Overcharge: Tesla Torpedo + Chain Lightning x4' },
  car_std_09: { fam: 'ballistic',    ocKey: 'oc_std_09_cluster',    subSpr: 'p3d_01_ballistic_gold',  pat: 'cluster4',       col: '#fb923c', nameAr: 'مدفعية عنقودية رباعية',    nameEn: 'Quad Cluster Artillery',   perkAr: 'ضربة خارقة: قذيفة تنفجر منتصف الطريق لـ 4 قنيبلات',   perkEn: 'Overcharge: Heavy Shell Splitting into 4 Bombs' },
  car_std_10: { fam: 'laser',        ocKey: 'oc_std_10_wolf_claws',        subSpr: 'p3d_02_sniper_rail',     pat: 'cross_claws',    col: '#f43f5e', nameAr: 'مخالب الذئب المتقاطعة',    nameEn: 'Steel Wolf Cross-Claws',   perkAr: 'ضربة خارقة: نصلان جانبيان يتقاطعان لتمزيق الوسط',     perkEn: 'Overcharge: Twin Crisscrossing Crimson Lances' },
  car_std_11: { fam: 'plasma',       ocKey: 'oc_06_plasma',       subSpr: 'p3d_07_plasma_star',     pat: 'plasma_pull',    col: '#c084fc', nameAr: 'بلازما الإعصار الجاذب',    nameEn: 'Mountain Gravity Plasma',  perkAr: 'ضربة خارقة: كرة بلازما تجذب الأعداء وتنفجر بقوة',     perkEn: 'Overcharge: Gravity-Pull Plasma Core Explosion' },
  car_std_12: { fam: 'sonic',        ocKey: 'oc_std_12_locomotive',        subSpr: 'p3d_08_sonic_wave',      pat: 'double_wave',    col: '#60a5fa', nameAr: 'جدار القاطرة الصوتي',      nameEn: 'Locomotive Dual Wave',     perkAr: 'ضربة خارقة: موجتا صدمة متتاليتان تغطيان 4 مسارات',    perkEn: 'Overcharge: Dual Expanding 4-Lane Sonic Waves' },
  car_std_13: { fam: 'volt',         ocKey: 'oc_std_13_tri_thunder',         subSpr: 'p3d_05_volt_arc',        pat: 'thunder_storm3', col: '#22d3ee', nameAr: 'صواعق البرق المدرع',       nameEn: 'Armored Thunder Tri-Arc',  perkAr: 'ضربة خارقة: 3 صواعق فورية تصعق الأعداء + طوربيد',     perkEn: 'Overcharge: Instant Tri-Lightning + Volt Torpedo' },
  car_std_14: { fam: 'bio_acid',     ocKey: 'oc_07_bio_acid',     subSpr: 'p3d_06_acid_venom',      pat: 'acid_burst',     col: '#4ade80', nameAr: 'سحابة النسر الحمضية',      nameEn: 'Iron Eagle Acid Cloud',    perkAr: 'ضربة خارقة: كبسولة سم تذيب الدروع + 4 قذائف حمض',     perkEn: 'Overcharge: Armor-Shred Canister + 4 Acid Bolts' },
  car_std_15: { fam: 'incendiary',   ocKey: 'oc_std_15_dune_mortar',   subSpr: 'p3d_03_fire_phoenix',    pat: 'mortar5',        col: '#f97316', nameAr: 'وابل هاون الكثبان',        nameEn: 'Dune 5-Mortar Barrage',    perkAr: 'ضربة خارقة: وابل 5 قذائف نارية متتابعة أمامك',        perkEn: 'Overcharge: 5-Shell Staggered Incendiary Barrage' },

  // 10 VIP Cars (Dual-Effect Tactical Overcharges!)
  car_vip_01: { fam: 'void',         ocKey: 'oc_vip_01_phantom',         subSpr: 'p3d_09_void_crescent',   pat: 'twin_ricochet',  col: '#a855f7', nameAr: 'أهلة الفانتوم المرتدّة',   nameEn: 'VIP Phantom Ricochet',     perkAr: 'VIP خارقة: هلالا فراغ يرتدّان بين الحواجز كالمنشار',  perkEn: 'VIP Overcharge: Twin Bouncing Void Crescents' },
  car_vip_02: { fam: 'plasma',       ocKey: 'oc_vip_02_supernova',       subSpr: 'p3d_07_plasma_star',     pat: 'supernova6',     col: '#e879f9', nameAr: 'انفجار السوبرنوفا السداسي',nameEn: 'VIP Supernova 6-Burst',    perkAr: 'VIP خارقة: نواة شمسية تنشطر لـ 6 شظايا بلازما',       perkEn: 'VIP Overcharge: Plasma Core Splitting into 6 Orbs' },
  car_vip_03: { fam: 'laser',        ocKey: 'oc_vip_03_neon_emperor',        subSpr: 'p3d_02_sniper_rail',     pat: 'mega_laser',     col: '#f43f5e', nameAr: 'شعاع إمبراطور النيون',     nameEn: 'VIP Neon Hyper-Beam',      perkAr: 'VIP خارقة: شعاع نيون عملاق يكتسح المسار لـ 1.2ث',     perkEn: 'VIP Overcharge: 1.2s Sweeping Neon Hyper-Laser' },
  car_vip_04: { fam: 'cosmic_omega', ocKey: 'oc_vip_04_valkyrie', subSpr: 'p3d_10_omega_celestial', pat: 'valkyrie_aegis', col: '#facc15', nameAr: '\u0631\u0645\u062d \u0627\u0644\u0641\u0627\u0644\u0643\u064a\u0631\u064a \u0627\u0644\u062d\u0627\u0645\u064a', nameEn: 'VIP Valkyrie Aegis Lance', perkAr: 'VIP \u062e\u0627\u0631\u0642\u0629: \u0631\u0645\u062d \u0645\u062c\u0646\u0651\u062d + \u0645\u062d\u0648 \u0627\u0644\u0631\u0635\u0627\u0635 +30 \u062a\u0648\u0631\u0628\u0648 \u0641\u0648\u0631\u064a', perkEn: 'VIP Overcharge: Winged Lance + Bullet Clear +30 Turbo' },
  car_vip_05: { fam: 'incendiary',   ocKey: 'oc_vip_05_dragon',   subSpr: 'p3d_03_fire_phoenix',    pat: 'dragon_breath',  col: '#f97316', nameAr: 'نَفَس تنين الأسفلت',       nameEn: 'VIP Asphalt Dragon Breath',perkAr: 'VIP خارقة: عاصفة لهب تنين مزدوجة تحرق مسارين',        perkEn: 'VIP Overcharge: Twin-Lane Dragon Firestorm' },
  car_vip_06: { fam: 'cosmic_omega', ocKey: 'oc_vip_06_gold_claws', subSpr: 'p3d_10_omega_celestial', pat: 'homing3_crit',   col: '#fde047', nameAr: 'مخالب الذهب الموجهة',      nameEn: 'VIP Golden Homing Trio',   perkAr: 'VIP خارقة: 3 أنصال ذهبية موجهة بحرج مضاعف للزعيم',    perkEn: 'VIP Overcharge: 3 Homing Guaranteed-Crit Lances' },
  car_vip_07: { fam: 'cryo',         ocKey: 'oc_vip_07_blizzard',         subSpr: 'p3d_04_cryo_crystal',    pat: 'blizzard_freeze',col: '#38bdf8', nameAr: 'عاصفة الصفر المطلق',       nameEn: 'VIP Absolute Zero Storm',  perkAr: 'VIP خارقة: 3 رماح جليد + تجميد كل أعداء الشاشة 65%',  perkEn: 'VIP Overcharge: 3 Cryo Spears + Global 65% Freeze' },
  car_vip_08: { fam: 'volt',         ocKey: 'oc_vip_08_twin_emp',         subSpr: 'p3d_02_sniper_rail',     pat: 'twin_rail_volt', col: '#22d3ee', nameAr: 'شعاعا الشبح الكهربائي',    nameEn: 'VIP Twin EMP Railguns',    perkAr: 'VIP خارقة: سهما رايلغن متوازيان + برق متسلسل x4',     perkEn: 'VIP Overcharge: Twin Piercing Rails + Chain x4' },
  car_vip_09: { fam: 'ballistic',    ocKey: 'oc_vip_09_royal_predator',    subSpr: 'p3d_01_ballistic_gold',  pat: 'swarm6',         col: '#f59e0b', nameAr: 'سرب المفترس الملكي',       nameEn: 'VIP Royal 6-Missile Swarm',perkAr: 'VIP خارقة: سرب 6 صواريخ موجهة تتقوّس نحو الأهداف',    perkEn: 'VIP Overcharge: 6 Curving Homing Royal Missiles' },
  car_vip_10: { fam: 'sonic',        ocKey: 'oc_vip_10_sonic_throne',        subSpr: 'p3d_08_sonic_wave',      pat: 'quake_nitro',    col: '#facc15', nameAr: 'زلزال العرش + توربو',      nameEn: 'VIP Throne Quake + Nitro', perkAr: 'VIP خارقة: زلزال صوتي شامل + شحن فوري 35% توربو',     perkEn: 'VIP Overcharge: Screen Quake + Instant +35% Nitro' },

  // 6 Legendary Cars (Mythic Spectacle Overcharges!)
  car_leg_01: { fam: 'incendiary',   ocKey: 'oc_leg_01_phoenix',   subSpr: 'p3d_03_fire_phoenix',    pat: 'phoenix_trio',   col: '#fb923c', nameAr: 'سرب أجنحة الفينيق الخالد', nameEn: 'LEGEND Phoenix Fire Trio', perkAr: 'أسطوري: 3 طيور فينيق موجهة بانفجار وحرق شامل',        perkEn: 'LEGEND: 3 Homing Phoenix Warheads + Inferno AoE' },
  car_leg_02: { fam: 'plasma',       ocKey: 'oc_leg_02_galaxy',       subSpr: 'p3d_07_plasma_star',     pat: 'galaxy_barrage', col: '#c084fc', nameAr: 'وابل مُدمر المجرة',        nameEn: 'LEGEND Galaxy Split Trio', perkAr: 'أسطوري: 3 نوى مجرية تنشطر كل منها لـ 3 شظايا',        perkEn: 'LEGEND: 3 Plasma Cores Splitting into 9 Star Orbs' },
  car_leg_03: { fam: 'cosmic_omega', ocKey: 'oc_leg_03_omega_x', subSpr: 'p3d_10_omega_celestial', pat: 'omega_beam_lance',col:'#facc15', nameAr: 'شعاع ونصل أوميغا إكس',     nameEn: 'LEGEND Omega X Beam+Lance',perkAr: 'أسطوري: شعاع أوميغا ذهبي 1.3ث + نصل كوني خارق',       perkEn: 'LEGEND: 1.3s Golden Omega Beam + Winged Lance' },
  car_leg_04: { fam: 'volt',         ocKey: 'oc_leg_04_titan',         subSpr: 'p3d_05_volt_arc',        pat: 'titan_lightning',col: '#22d3ee', nameAr: 'عاصفة تيتان الرعدية',      nameEn: 'LEGEND Titan Sky Storm',   perkAr: 'أسطوري: عاصفة صواعق تصعق كل عدو وزعيم مرتين',         perkEn: 'LEGEND: Global Double-Strike Thunder Tempest' },
  car_leg_05: { fam: 'void',         ocKey: 'oc_leg_05_blackhole',         subSpr: 'p3d_09_void_crescent',   pat: 'moving_blackhole',col:'#a855f7', nameAr: 'الثقب الأسود المتحرك',     nameEn: 'LEGEND Moving Black Hole', perkAr: 'أسطوري: ثقب أسود يبتلع الرصاص ويجذب الأعداء وينفجر',  perkEn: 'LEGEND: Moving Singularity Eating Bullets & Foes' },
  car_leg_06: { fam: 'cosmic_omega', ocKey: 'oc_leg_06_immortal', subSpr: 'p3d_10_omega_celestial', pat: 'immortal_apex', col: '#fef08a', nameAr: '\u0627\u0644\u0636\u0631\u0628\u0629 \u0627\u0644\u0643\u0648\u0646\u064a\u0629 \u0627\u0644\u0645\u0637\u0644\u0642\u0629', nameEn: 'LEGEND Immortal Apex', perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a: \u0631\u0645\u062d \u0623\u0648\u0645\u064a\u063a\u0627 + \u0646\u0635\u0644\u0627\u0646 \u0645\u0648\u062c\u0647\u0627\u0646 + \u0645\u062d\u0648 \u0631\u0635\u0627\u0635 +28 \u062a\u0648\u0631\u0628\u0648', perkEn: 'LEGEND: Winged Lance + 2 Homing + Wipe +28 Turbo' }
});

export function getCarOverchargeProfile(car) {
  const id = typeof car === 'string' ? car : car?.id;
  return MYTHIC_OVERCHARGE_PROFILES[id] || CAR_OVERCHARGE_PROFILES[id] || CAR_OVERCHARGE_PROFILES.car_std_01;
}

const CADENCE_TUNING = Object.freeze({
  // v4.7.1: Calmer, high-clarity cadence (-35% projectiles) with exact 1:1 per-shot DPS compensation
  rapid:    { rateMult: 0.29, dmgMult: 3.45, speed: 45, scale: 1.02 },
  balanced: { rateMult: 0.22, dmgMult: 4.55, speed: 40, scale: 1.15 },
  heavy:    { rateMult: 0.17, dmgMult: 5.88, speed: 36, scale: 1.28 },
  sniper:   { rateMult: 0.15, dmgMult: 6.67, speed: 54, scale: 1.24 }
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
  wpn_pri_std_08: { fam: 'plasma', spr: 'proj_03_plasma_saw', cad: 'heavy', perkAr: '\u0623\u0642\u0631\u0627\u0635 \u0628\u0644\u0627\u0632\u0645\u0627 \u062b\u0642\u064a\u0644\u0629 \u0628\u0636\u0631\u0631 \u0639\u0627\u0644\u064d', perkEn: 'Heavy High-Impact Plasma Discs' },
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
  wpn_pri_leg_04: { fam: 'laser', spr: 'proj_05_void_vortex', cad: 'balanced', perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a: \u0644\u064a\u0632\u0631 \u062b\u0642\u0628 \u0623\u0633\u0648\u062f \u064a\u062c\u0630\u0628 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 (+8% \u0636\u0631\u0631 \u0625\u0636\u0627\u0641\u064a)', perkEn: 'LEGEND: Void Laser Pull & +8% Bonus Dmg', mode: 'laser', col: '#9333ea', pull: true, lifesteal: 0.65, laserRamp: true },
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
  wpn_side_std_07: { fam: 'laser',        spr: 'p3d_02_sniper_rail',     cad: 'balanced', perkAr: 'شعاعا ليزر جانبيان متصلان',             perkEn: 'Twin Wing Continuous Lasers',      mode: 'laser', col: '#38bdf8' },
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

  drn_leg_01: { fam: 'incendiary', spr: 'proj_04_phoenix_lance', perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a: \u062a\u0646\u064a\u0646 \u0627\u0644\u0633\u0645\u0627\u0621 + \u0646\u0628\u0636\u0629 +14 \u062a\u0648\u0631\u0628\u0648 \u0648\u0645\u062d\u0648 \u0631\u0635\u0627\u0635', perkEn: 'LEGEND: Sky Dragon +14 Turbo & Bullet Clear', burn: true, splash: 3.0, droneHeal: true },
  drn_leg_02: { fam: 'plasma', spr: 'proj_15_quantum_pulse', perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a: \u0646\u0648\u0627\u0629 \u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627 \u0645\u0646\u0634\u0637\u0631\u0629 +14 \u062a\u0648\u0631\u0628\u0648', perkEn: 'LEGEND: Supernova Split +14 Turbo Pulse', split: 3, splash: 2.8, droneHeal: true },
  drn_leg_03: { fam: 'cosmic_omega', spr: 'p3d_10_omega_celestial', perkAr: 'أسطوري: حارس الأوميغا + صدّ 90%',  perkEn: 'LEGEND: Omega Guard 90% Intercept', critChance: 0.40, chain: 2, droneHeal: true },
  drn_leg_04: { fam: 'volt',         spr: 'p3d_05_volt_arc',        perkAr: 'أسطوري: ملاك الصواعق المتسلسلة x3',perkEn: 'LEGEND: Thunder Angel Chain x3',    chain: 3, droneHeal: true },
  drn_leg_05: { fam: 'void', spr: 'proj_05_void_vortex', perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a: \u062b\u0642\u0628 \u0627\u0644\u0645\u062c\u0631\u0629 \u0627\u0644\u062c\u0627\u0630\u0628 + \u0645\u062d\u0648 \u0631\u0635\u0627\u0635 \u0648\u062a\u0648\u0631\u0628\u0648', perkEn: 'LEGEND: Galaxy Void Pull +14 Turbo Clear', pull: true, pierce: 3, droneHeal: true },
  drn_leg_06: { fam: 'cosmic_omega', spr: 'proj_12_immortal_blade', perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a: \u0627\u0644\u062f\u0631\u0648\u0646 \u0627\u0644\u062e\u0627\u0644\u062f \u0628\u0635\u062f\u0651 \u0641\u0627\u0626\u0642 +14 \u062a\u0648\u0631\u0628\u0648 \u0648\u0645\u062d\u0648 \u0631\u0635\u0627\u0635', perkEn: 'LEGEND: Immortal 89% Def +14 Turbo & Clear', critChance: 0.45, split: 2, chain: 2, droneHeal: true }
};


// ============================================================================
// v3.8.0 (#380): 6 Active Shield Archetypes (All 31 Shields) & 5 Drone Roles
// ============================================================================
const ARMOR_IDENTITY = Object.freeze({
  // 15 Standard Shields
  arm_std_01: { kind: 'reactive_pulse', col: '#94a3b8', cd: 7.0, rad: 3.4, perkAr: '\ud83d\udee1 \u0645\u0648\u062c\u0629 \u0635\u062f\u0651 \u062a\u0641\u0627\u0639\u0644\u064a\u0629 \u062a\u0645\u062d\u0648 \u0627\u0644\u0631\u0635\u0627\u0635 \u0639\u0646\u062f \u0627\u0644\u0625\u0635\u0627\u0628\u0629 (7\u062b)', perkEn: 'Reactive Pulse: clears nearby bullets on hit (7s CD)' },
  arm_std_02: { kind: 'reactive_pulse', col: '#cbd5e1', cd: 6.5, rad: 3.6, perkAr: '\ud83d\udee1 \u062f\u0631\u0639 \u062a\u064a\u062a\u0627\u0646\u064a\u0648\u0645: \u0645\u0648\u062c\u0629 \u062f\u0641\u0639 \u0648\u0645\u062d\u0648 \u0631\u0635\u0627\u0635 (6.5\u062b)', perkEn: 'Titanium Pulse: clears close bullets on hit (6.5s CD)' },
  arm_std_03: { kind: 'reactive_pulse', col: '#38bdf8', cd: 5.8, rad: 4.1, perkAr: '\ud83d\udee1 \u062f\u0631\u0639 \u062a\u0641\u0627\u0639\u0644\u064a: \u0645\u0648\u062c\u0629 \u0635\u062f\u0645\u0629 \u0648\u0627\u0633\u0639\u0629 \u062a\u062f\u0641\u0639 \u0627\u0644\u0637\u0644\u0642\u0627\u062a (5.8\u062b)', perkEn: 'Reactive Shockwave: wide bullet clear on hit (5.8s CD)' },
  arm_std_04: { kind: 'thermal_aura',   col: '#f59e0b', rad: 3.3, dps: 16,  perkAr: '\ud83d\udd25 \u0647\u0627\u0644\u0629 \u062d\u0631\u0627\u0631\u064a\u0629 \u062a\u062d\u0631\u0642 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0627\u0644\u0642\u0631\u064a\u0628\u064a\u0646 \u0645\u0646 \u0645\u0631\u0643\u0628\u062a\u0643', perkEn: 'Desert Heat Aura: burns nearby enemies continuously' },
  arm_std_05: { kind: 'thermal_aura',   col: '#f97316', rad: 3.6, dps: 22,  perkAr: '\ud83d\udd25 \u0647\u0627\u0644\u0629 \u0644\u0647\u0628 \u062a\u062d\u0631\u0642 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0648\u062a\u0630\u064a\u0628 \u0627\u0644\u0645\u0642\u0630\u0648\u0641\u0627\u062a \u0627\u0644\u0642\u0631\u064a\u0628\u0629', perkEn: 'Thermal Aura: scorches close foes & melts shots' },
  arm_std_06: { kind: 'cryo_counter',   col: '#67e8f9', cd: 4.5, rad: 5.5, perkAr: '\u2744 \u062a\u062c\u0645\u064a\u062f \u0645\u0636\u0627\u062f: \u064a\u062c\u0645\u0651\u062f \u0627\u0644\u0645\u0647\u0627\u062c\u0645\u064a\u0646 55% \u0648\u064a\u0646\u062b\u0631 3 \u0634\u0638\u0627\u064a\u0627 (4.5\u062b)', perkEn: 'Cryo Counter: freezes nearby foes 55% + 3 shards on hit' },
  arm_std_07: { kind: 'magnetic_reflect', col: '#64748b', magBonus: 1.25, refChance: 0.22, perkAr: '\ud83e\uddf2 \u0645\u063a\u0646\u0627\u0637\u064a\u0633 +25% \u0648\u0641\u0631\u0635\u0629 22% \u0644\u0639\u0643\u0633 \u0627\u0644\u0637\u0644\u0642\u0627\u062a', perkEn: 'Carbon Deflect: +25% magnet & 22% bullet reflect' },
  arm_std_08: { kind: 'magnetic_reflect', col: '#38bdf8', magBonus: 1.38, refChance: 0.28, perkAr: '\ud83e\uddf2 \u0645\u063a\u0646\u0627\u0637\u064a\u0633 +38% \u0648\u0641\u0631\u0635\u0629 28% \u0644\u0639\u0643\u0633 \u0637\u0644\u0642\u0627\u062a \u0627\u0644\u0639\u062f\u0648', perkEn: 'Magnetic Shield: +38% magnet & 28% bullet reflect' },
  arm_std_09: { kind: 'reactive_pulse', col: '#94a3b8', cd: 5.5, rad: 4.2, perkAr: '\ud83d\udee1 \u062f\u0631\u0639 \u0645\u0631\u0643\u0651\u0628: \u0645\u0648\u062c\u0629 \u0635\u062f\u0651 \u0633\u0631\u064a\u0639\u0629 \u062a\u0645\u062d\u0648 \u0627\u0644\u0631\u0635\u0627\u0635 (5.5\u062b)', perkEn: 'Composite Pulse: fast 4.2m bullet-clearing blast' },
  arm_std_10: { kind: 'void_absorb',    col: '#4ade80', ultGain: 1.5, nitroGain: 12, perkAr: '\ud83c\udf00 \u0627\u0645\u062a\u0635\u0627\u0635 \u0643\u064a\u0645\u064a\u0627\u0626\u064a: \u064a\u062d\u0648\u0651\u0644 \u0627\u0644\u0636\u0631\u0631 \u0644\u0634\u062d\u0646 \u062e\u0627\u0635 +12 \u062a\u0648\u0631\u0628\u0648', perkEn: 'Bio-Absorb: converts hits into Ult charge & +12 Nitro' },
  arm_std_11: { kind: 'reactive_pulse', col: '#22d3ee', cd: 5.2, rad: 4.5, perkAr: '\ud83d\udee1 \u062f\u0631\u0639 \u0645\u0648\u062c\u0627\u062a: \u0646\u0628\u0636\u0629 \u0635\u0648\u062a\u064a\u0629 \u062a\u062f\u0641\u0639 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0648\u0627\u0644\u0631\u0635\u0627\u0635', perkEn: 'Wave Shield: sonic counter-pulse pushes foes & shots' },
  arm_std_12: { kind: 'void_absorb',    col: '#e879f9', ultGain: 1.8, nitroGain: 14, perkAr: '\ud83c\udf00 \u062f\u0631\u0639 \u0646\u064a\u0648\u0646: \u064a\u0634\u062d\u0646 \u0627\u0644\u0636\u0631\u0628\u0629 \u0627\u0644\u062e\u0627\u0635\u0629 +14 \u062a\u0648\u0631\u0628\u0648 \u0639\u0646\u062f \u0627\u0644\u0625\u0635\u0627\u0628\u0629', perkEn: 'Neon Siphon: hits grant +1.8s Ult charge & +14 Nitro' },
  arm_std_13: { kind: 'void_absorb',    col: '#38bdf8', ultGain: 2.0, nitroGain: 15, perkAr: '\ud83c\udf00 \u062f\u0631\u0639 \u0646\u0627\u0646\u0648: \u062a\u062d\u0648\u064a\u0644 \u0637\u0627\u0642\u0629 \u0627\u0644\u0636\u0631\u0631 \u0644\u0634\u062d\u0646 \u062e\u0627\u0635 +15 \u062a\u0648\u0631\u0628\u0648', perkEn: 'Nano Siphon: converts impact energy to Ult & Nitro' },
  arm_std_14: { kind: 'cryo_counter',   col: '#38bdf8', cd: 4.0, rad: 6.0, perkAr: '\u2744 \u062f\u0631\u0639 \u0628\u0644\u0648\u0631\u064a: \u0627\u0646\u0641\u062c\u0627\u0631 \u062c\u0644\u064a\u062f\u064a \u0645\u0636\u0627\u062f + 3 \u0634\u0638\u0627\u064a\u0627 (4\u062b)', perkEn: 'Crystal Counter: 6m frost burst + 3 shards (4s CD)' },
  arm_std_15: { kind: 'reactive_pulse', col: '#facc15', cd: 4.8, rad: 4.9, perkAr: '\ud83d\udee1 \u062f\u0631\u0639 \u0627\u0644\u0642\u0644\u0639\u0629: \u0645\u0648\u062c\u0629 \u0635\u062f\u0651 \u062b\u0642\u064a\u0644\u0629 \u062a\u0645\u062d\u0648 \u0627\u0644\u0631\u0635\u0627\u0635 \u0648\u0627\u0644\u0623\u0644\u063a\u0627\u0645', perkEn: 'Fortress Blast: heavy 4.9m bullet & mine clear (4.8s CD)' },
  // 10 VIP Shields
  arm_vip_01: { kind: 'reactive_pulse', col: '#facc15', cd: 4.4, rad: 5.2, perkAr: 'VIP \ud83d\udee1 \u062d\u0635\u0646 \u0627\u0644\u0646\u062e\u0628\u0629: \u0645\u0648\u062c\u0629 \u0635\u062f\u0651 \u0643\u0627\u0633\u062d\u0629 \u0643\u0644 4.4\u062b', perkEn: 'VIP Fortress Pulse: 5.2m clearing wave (4.4s CD)' },
  arm_vip_02: { kind: 'void_absorb',    col: '#c084fc', ultGain: 2.2, nitroGain: 18, perkAr: 'VIP \ud83c\udf00 \u062f\u0631\u0639 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627: \u064a\u062d\u0648\u0651\u0644 \u0627\u0644\u0636\u0631\u0631 \u0644\u0634\u062d\u0646 \u062e\u0627\u0635 +18 \u062a\u0648\u0631\u0628\u0648', perkEn: 'VIP Plasma Absorb: +2.2s Ult charge & +18 Nitro on hit' },
  arm_vip_03: { kind: 'reactive_pulse', col: '#38bdf8', cd: 4.2, rad: 5.4, perkAr: 'VIP \ud83d\udee1 \u0642\u0628\u0629 \u0627\u0644\u062a\u064a\u062a\u0627\u0646\u064a\u0648\u0645: \u0645\u062d\u0648 \u0631\u0635\u0627\u0635 \u0648\u062f\u0641\u0639 \u0623\u0639\u062f\u0627\u0621 (4.2\u062b)', perkEn: 'VIP Titanium Dome: 5.4m shockwave clear (4.2s CD)' },
  arm_vip_04: { kind: 'magnetic_reflect', col: '#22d3ee', magBonus: 1.40, refChance: 0.34, perkAr: 'VIP \ud83e\uddf2 \u062f\u0631\u0639 \u0627\u0644\u0641\u0648\u0644\u062a: \u0645\u063a\u0646\u0627\u0637\u064a\u0633 +40% \u0648\u0639\u0643\u0633 34% \u0645\u0646 \u0627\u0644\u0637\u0644\u0642\u0627\u062a', perkEn: 'VIP Volt Reflect: +40% magnet & 34% bullet reflect' },
  arm_vip_05: { kind: 'magnetic_reflect', col: '#f43f5e', magBonus: 1.38, refChance: 0.36, perkAr: 'VIP \ud83e\uddf2 \u062d\u0627\u062c\u0632 \u0627\u0644\u0644\u064a\u0632\u0631: \u064a\u0639\u0643\u0633 36% \u0645\u0646 \u0645\u0642\u0630\u0648\u0641\u0627\u062a \u0627\u0644\u0623\u0639\u062f\u0627\u0621', perkEn: 'VIP Laser Mirror: reflects 36% of enemy shots northward' },
  arm_vip_06: { kind: 'thermal_aura',   col: '#f97316', rad: 4.1, dps: 36,  perkAr: 'VIP \ud83d\udd25 \u062f\u0631\u0639 \u0627\u0644\u0635\u0647\u0627\u0631\u0629: \u0647\u0627\u0644\u0629 \u062d\u0645\u0645 \u062a\u062d\u0631\u0642 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0648\u062a\u0630\u064a\u0628 \u0627\u0644\u0635\u0648\u0627\u0631\u064a\u062e', perkEn: 'VIP Magma Aura: 4.1m inferno burns foes & melts bolts' },
  arm_vip_07: { kind: 'void_absorb',    col: '#a855f7', ultGain: 2.6, nitroGain: 20, perkAr: 'VIP \ud83c\udf00 \u062f\u0631\u0639 \u0627\u0644\u0641\u0631\u0627\u063a: \u064a\u062d\u0648\u0651\u0644 \u0627\u0644\u0636\u0631\u0631 \u0625\u0644\u0649 \u0634\u062d\u0646 \u062e\u0627\u0635 +2.6\u062b \u0648\u062a\u0648\u0631\u0628\u0648', perkEn: 'VIP Void Siphon: +2.6s Ult charge & +20 Nitro on hit' },
  arm_vip_08: { kind: 'reactive_pulse', col: '#facc15', cd: 3.8, rad: 5.6, perkAr: 'VIP \ud83d\udee1 \u062f\u0631\u0639 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631: \u0645\u0648\u062c\u0629 \u062a\u0637\u0647\u064a\u0631 \u0645\u0644\u0643\u064a\u0629 \u0643\u0644 3.8\u062b', perkEn: 'VIP Emperor Blast: 5.6m royal bullet wipe (3.8s CD)' },
  arm_vip_09: { kind: 'cryo_counter',   col: '#38bdf8', cd: 3.6, rad: 6.4, perkAr: 'VIP \u2744 \u062f\u0631\u0639 \u0627\u0644\u0633\u062f\u064a\u0645: \u0639\u0627\u0635\u0641\u0629 \u062a\u062c\u0645\u064a\u062f \u0645\u0636\u0627\u062f\u0629 + 4 \u0634\u0638\u0627\u064a\u0627', perkEn: 'VIP Nebula Cryo: 6.4m freeze counter + 4 shards' },
  arm_vip_10: { kind: 'immortal_aegis', col: '#fde047', revivePct: 0, perkAr: 'VIP \u2728 \u0635\u0645\u0648\u062f \u0627\u0644\u0623\u0628\u062f\u064a\u0629: \u064a\u0628\u0642\u064a\u0643 \u0639\u0646\u062f 1 \u062f\u0631\u0639 + 2.8\u062b \u0645\u0646\u0627\u0639\u0629 \u0648\u0645\u062d\u0648 \u0627\u0644\u0634\u0627\u0634\u0629', perkEn: 'VIP Last Stand: 1x holds at 1 HP + 2.8s Invuln & Wipe' },
  // 6 Legendary Shields
  arm_leg_01: { kind: 'thermal_aura',   col: '#fb923c', rad: 4.8, dps: 56,  perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a \ud83d\udd25 \u0647\u0627\u0644\u0629 \u0627\u0644\u0641\u064a\u0646\u064a\u0642: \u062a\u062d\u0631\u0642 \u0643\u0644 \u0645\u0646 \u064a\u0642\u062a\u0631\u0628 \u0648\u062a\u0630\u064a\u0628 \u0627\u0644\u0631\u0635\u0627\u0635', perkEn: 'LEGEND Phoenix Aura: 4.8m inferno melts foes & bullets' },
  arm_leg_02: { kind: 'reactive_pulse', col: '#facc15', cd: 3.4, rad: 6.4, perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a \ud83d\udee1 \u062d\u0627\u062c\u0632 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627: \u0627\u0646\u0641\u062c\u0627\u0631 \u062a\u0637\u0647\u064a\u0631 \u0648\u0627\u0633\u0639 \u0643\u0644 3.4\u062b', perkEn: 'LEGEND Supernova Pulse: 6.4m blast clears all shots' },
  arm_leg_03: { kind: 'magnetic_reflect', col: '#facc15', magBonus: 1.50, refChance: 0.42, perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a \ud83e\uddf2 \u062f\u0631\u0639 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627: \u0645\u063a\u0646\u0627\u0637\u064a\u0633 +50% \u0648\u0639\u0643\u0633 42% \u0645\u0646 \u0627\u0644\u0637\u0644\u0642\u0627\u062a', perkEn: 'LEGEND Omega Mirror: +50% magnet & 42% shot reflection' },
  arm_leg_04: { kind: 'void_absorb',    col: '#a855f7', ultGain: 3.2, nitroGain: 24, perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a \ud83c\udf00 \u0642\u0628\u0629 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f: \u062a\u062d\u0648\u0651\u0644 \u0627\u0644\u0636\u0631\u0631 \u0644\u0634\u062d\u0646 \u062e\u0627\u0635 +3.2\u062b', perkEn: 'LEGEND Singularity Siphon: +3.2s Ult & +24 Nitro on hit' },
  arm_leg_05: { kind: 'cryo_counter',   col: '#67e8f9', cd: 3.2, rad: 7.2, perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a \u2744 \u062f\u0631\u0639 \u0627\u0644\u0645\u062c\u0631\u0629: \u0645\u0648\u062c\u0629 \u062a\u062c\u0645\u064a\u062f \u0643\u0648\u0646\u064a\u0629 + 4 \u0634\u0638\u0627\u064a\u0627 (3.2\u062b)', perkEn: 'LEGEND Galaxy Freeze: 7.2m cosmic cryo counter + 4 shards' },
  arm_leg_06: { kind: 'immortal_aegis', col: '#fef08a', revivePct: 0, perkAr: '\u0623\u0633\u0637\u0648\u0631\u064a \u2728 \u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u062e\u0627\u0644\u062f: \u0635\u0645\u0648\u062f \u0623\u062e\u064a\u0631 \u0639\u0646\u062f 1 \u062f\u0631\u0639 + \u0645\u062d\u0648 \u0634\u0627\u0645\u0644 + 2.8\u062b \u0645\u0646\u0627\u0639\u0629', perkEn: 'LEGEND Last Stand: 1x holds at 1 HP + Full Wipe + 2.8s Invuln' }
});

export function getArmorProfile(item) {
  const id = typeof item === 'string' ? item : item?.id;
  return ARMOR_IDENTITY[id] || ARMOR_IDENTITY.arm_std_01;
}

const DRONE_ROLE_MAP = Object.freeze({
  drn_std_01: 'orbiter', drn_std_02: 'sniper', drn_std_03: 'controller', drn_std_04: 'controller',
  drn_std_05: 'orbiter', drn_std_06: 'interceptor', drn_std_07: 'orbiter', drn_std_08: 'controller',
  drn_std_09: 'controller', drn_std_10: 'sniper', drn_std_11: 'sniper', drn_std_12: 'controller',
  drn_std_13: 'interceptor', drn_std_14: 'orbiter', drn_std_15: 'orbiter',
  drn_vip_01: 'interceptor', drn_vip_02: 'interceptor', drn_vip_03: 'orbiter', drn_vip_04: 'sniper',
  drn_vip_05: 'sniper', drn_vip_06: 'controller', drn_vip_07: 'orbiter', drn_vip_08: 'controller',
  drn_vip_09: 'sniper', drn_vip_10: 'interceptor',
  drn_leg_01: 'support', drn_leg_02: 'orbiter', drn_leg_03: 'interceptor', drn_leg_04: 'orbiter',
  drn_leg_05: 'controller', drn_leg_06: 'support'
});

export function resolveDroneRole(item) {
  const id = typeof item === 'string' ? item : item?.id;
  return DRONE_ROLE_MAP[id] || 'orbiter';
}


// v3.9.7 (#397): Full 15-Projectile AAA Mapping Across All 93 Weapons
const WEAPON_AAA_SPRITE_V397 = Object.freeze({
  // === 15 STANDARD PRIMARY (Clean Tactical / Military / Elemental -- ZERO VIP/LEG mythic overlap!) ===
  wpn_pri_std_01: 'ballistic_tracer_3d',
  wpn_pri_std_02: 'ballistic_tracer_3d',
  wpn_pri_std_03: 'proj_14_cluster_fire',
  wpn_pri_std_04: 'proj_15_quantum_pulse',
  wpn_pri_std_05: 'proj_02_cryo_comet',
  wpn_pri_std_06: 'proj_06_chain_lightning',
  wpn_pri_std_07: 'ballistic_ap_3d',
  wpn_pri_std_08: 'proj_03_plasma_saw',
  wpn_pri_std_09: 'proj_08_bio_acid',
  wpn_pri_std_10: 'proj_07_sonic_wave',
  wpn_pri_std_11: 'ballistic_ap_3d',
  wpn_pri_std_12: 'proj_14_cluster_fire',
  wpn_pri_std_13: 'proj_02_cryo_comet',
  wpn_pri_std_14: 'proj_06_chain_lightning',
  wpn_pri_std_15: 'ballistic_tracer_3d',
  // === 10 VIP PRIMARY (Advanced Sci-Fi: Saw Disc, Mach Railgun, Cryo Storm, Dark Crescent!) ===
  wpn_pri_vip_01: 'ballistic_ap_3d',
  wpn_pri_vip_02: 'proj_06_chain_lightning',
  wpn_pri_vip_03: 'proj_10_railgun_slug',
  wpn_pri_vip_04: 'proj_03_plasma_saw',
  wpn_pri_vip_05: 'proj_14_cluster_fire',
  wpn_pri_vip_06: 'proj_13_cryo_storm',
  wpn_pri_vip_07: 'proj_11_dark_crescent',
  wpn_pri_vip_08: 'proj_10_railgun_slug',
  wpn_pri_vip_09: 'proj_07_sonic_wave',
  wpn_pri_vip_10: 'proj_01_chrono_lance',
  // === 6 LEGENDARY PRIMARY (100% Exclusive Mythic Silhouettes!) ===
  wpn_pri_leg_01: 'proj_04_phoenix_lance',
  wpn_pri_leg_02: 'proj_10_railgun_slug',
  wpn_pri_leg_03: 'proj_15_quantum_pulse',
  wpn_pri_leg_04: 'proj_05_void_vortex',
  wpn_pri_leg_05: 'proj_01_chrono_lance',
  wpn_pri_leg_06: 'proj_12_immortal_blade',
  // === 15 STANDARD SIDE (Tactical Rockets, Wing Tracers & Standard Elements) ===
  wpn_side_std_01: 'proj_09_cruise_missile',
  wpn_side_std_02: 'proj_09_cruise_missile',
  wpn_side_std_03: 'proj_02_cryo_comet',
  wpn_side_std_04: 'ballistic_tracer_3d',
  wpn_side_std_05: 'proj_14_cluster_fire',
  wpn_side_std_06: 'proj_06_chain_lightning',
  wpn_side_std_07: 'ballistic_ap_3d',
  wpn_side_std_08: 'plasma_orb_3d',
  wpn_side_std_09: 'proj_08_bio_acid',
  wpn_side_std_10: 'proj_07_sonic_wave',
  wpn_side_std_11: 'ballistic_ap_3d',
  wpn_side_std_12: 'proj_02_cryo_comet',
  wpn_side_std_13: 'proj_09_cruise_missile',
  wpn_side_std_14: 'proj_06_chain_lightning',
  wpn_side_std_15: 'proj_14_cluster_fire',
  // === 10 VIP SIDE ===
  wpn_side_vip_01: 'proj_10_railgun_slug',
  wpn_side_vip_02: 'proj_06_chain_lightning',
  wpn_side_vip_03: 'proj_14_cluster_fire',
  wpn_side_vip_04: 'proj_13_cryo_storm',
  wpn_side_vip_05: 'proj_10_railgun_slug',
  wpn_side_vip_06: 'proj_03_plasma_saw',
  wpn_side_vip_07: 'proj_07_sonic_wave',
  wpn_side_vip_08: 'proj_11_dark_crescent',
  wpn_side_vip_09: 'proj_08_bio_acid',
  wpn_side_vip_10: 'proj_01_chrono_lance',
  // === 6 LEGENDARY SIDE (100% Exclusive Mythic Silhouettes!) ===
  wpn_side_leg_01: 'proj_15_quantum_pulse',
  wpn_side_leg_02: 'proj_05_void_vortex',
  wpn_side_leg_03: 'proj_12_immortal_blade',
  wpn_side_leg_04: 'proj_04_phoenix_lance',
  wpn_side_leg_05: 'proj_11_dark_crescent',
  wpn_side_leg_06: 'proj_12_immortal_blade',
  // === 15 STANDARD DRONES ===
  drn_std_01: 'ballistic_tracer_3d',
  drn_std_02: 'ballistic_ap_3d',
  drn_std_03: 'proj_02_cryo_comet',
  drn_std_04: 'proj_06_chain_lightning',
  drn_std_05: 'proj_14_cluster_fire',
  drn_std_06: 'proj_07_sonic_wave',
  drn_std_07: 'plasma_orb_3d',
  drn_std_08: 'proj_08_bio_acid',
  drn_std_09: 'proj_07_sonic_wave',
  drn_std_10: 'ballistic_ap_3d',
  drn_std_11: 'ballistic_ap_3d',
  drn_std_12: 'proj_06_chain_lightning',
  drn_std_13: 'ballistic_tracer_3d',
  drn_std_14: 'proj_06_chain_lightning',
  drn_std_15: 'proj_14_cluster_fire',
  // === 10 VIP DRONES ===
  drn_vip_01: 'proj_01_chrono_lance',
  drn_vip_02: 'proj_09_cruise_missile',
  drn_vip_03: 'proj_03_plasma_saw',
  drn_vip_04: 'proj_08_bio_acid',
  drn_vip_05: 'proj_10_railgun_slug',
  drn_vip_06: 'proj_11_dark_crescent',
  drn_vip_07: 'proj_03_plasma_saw',
  drn_vip_08: 'proj_13_cryo_storm',
  drn_vip_09: 'proj_10_railgun_slug',
  drn_vip_10: 'proj_01_chrono_lance',
  // === 6 LEGENDARY DRONES (100% Exclusive Mythic Silhouettes!) ===
  drn_leg_01: 'proj_04_phoenix_lance',
  drn_leg_02: 'proj_15_quantum_pulse',
  drn_leg_03: 'proj_12_immortal_blade',
  drn_leg_04: 'proj_01_chrono_lance',
  drn_leg_05: 'proj_05_void_vortex',
  drn_leg_06: 'proj_12_immortal_blade'
});

export function getWeaponProfile(item) {
  if (!item) return { fam: 'ballistic', spr: 'p3d_01_ballistic_gold', cad: 'balanced', col: '#f59e0b', perkAr: '', perkEn: '' };
  if (MYTHIC_WEAPON_PROFILES[item.id]) return { ...MYTHIC_WEAPON_PROFILES[item.id] };
  if (item.isSiege) {
    const fam = item.vfxFamily || 'sonic';
    return {
      fam,
      spr: item.siegeProjKey || FAMILY_DEFAULT_SPRITE[fam] || 'proj_07_sonic_wave',
      cad: 'heavy',
      col: FAMILY_COLORS[fam] || '#facc15',
      mode: 'projectile',
      perkAr: item.perkAr || '',
      perkEn: item.perkEn || '',
      burn: fam === 'incendiary',
      acid: fam === 'bio_acid',
      slow: fam === 'cryo' ? 0.45 : 0,
      chain: fam === 'volt' ? 3 : 0,
      pierce: item.tier === 'leg' ? 4 : (item.tier === 'vip' ? 3 : 2),
      critChance: item.tier === 'leg' ? 0.35 : (item.tier === 'vip' ? 0.24 : 0.15),
      splash: Number(item.siegeAoeRadius || 5.4),
      split: Number(item.siegeSplitShards || 0),
      helix: false,
      expand: fam === 'sonic' || fam === 'volt' || fam === 'cosmic_omega',
      knockback: fam === 'sonic',
      pull: Boolean(item.siegePull),
      ricochet: false,
      homing: item.slot !== 'primary' || fam === 'cosmic_omega',
      spinUp: false, laserRamp: false, wideFlame: false,
      armorBreak: 1.25, lifesteal: 0, novaPulse: false, immortalCycle: false, salvo4: false, droneHeal: false,
      isSiege: true,
      siegeCooldown: Number(item.siegeCooldown || 4.8),
      siegeMultiHit: Number(item.siegeMultiHit || 2),
      clearBullets: Boolean(item.siegeClearBullets),
      droneRole: item.slot === 'drone' ? 'sniper' : resolveDroneRole(item)
    };
  }
  const raw = PRIMARY_IDENTITY[item.id] || SIDE_IDENTITY[item.id] || DRONE_IDENTITY[item.id];
  const fam = raw?.fam || item.vfxFamily || 'ballistic';
  return {
    fam,
    spr: WEAPON_AAA_SPRITE_V397[item.id] || raw?.spr || FAMILY_DEFAULT_SPRITE[fam] || 'proj_01_chrono_lance',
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
    droneHeal: Boolean(raw?.droneHeal),
    droneRole: resolveDroneRole(item)
  };
}

/**
 * Returns cadence-tuned per-shot damage, fireRate, slower readable projectile speed & DPS!
 * Preserves total DPS (damage * fireRate) while making Heavy/Sniper shots feel punchy & readable!
 */

// ============================================================================
// Infinite Visual Evolution System (v2.1.7 — EVO I -> EVO V -> ∞ EVO ★1, ★2...)
// Every 5 levels (Lv.5, 10, 15, 20) unlocks a major physical & firing evolution;
// every 10 levels beyond Lv.20 (Lv.30, 40, 50...) unlocks an Infinite Prestige Star!
// ============================================================================
const PRESTIGE_AURA_COLORS = Object.freeze([
  '#22d3ee', // ★1 Cyan Hypernova
  '#c084fc', // ★2 Astral Violet
  '#facc15', // ★3 Solar Gold
  '#f43f5e', // ★4 Crimson Singularity
  '#fef08a'  // ★5+ Cosmic White-Gold
]);

export function getEvolutionTier(level = 1) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  const rawEvoRank = Math.floor(lv / 5);
  const evoRank = Math.min(30, rawEvoRank);
  // v3.9.8: Unlock 3D physical stages IMMEDIATELY every 5 levels (Lv.5=S1, Lv.10=S2, Lv.15=S3, Lv.20+=S4!)
  const majorStage = Math.min(4, evoRank);
  const subTier = evoRank === 0 ? 0 : Math.min(4, (evoRank - 1) % 5);
  const prevEvoLv = evoRank === 0 ? 1 : evoRank * 5;
  const nextEvoLv = evoRank >= 30 ? 150 : (evoRank + 1) * 5;
  const levelsLeft = Math.max(0, nextEvoLv - lv);
  const progressRatio = evoRank >= 30 ? 1 : Math.max(0, Math.min(1, (lv - prevEvoLv) / Math.max(1, nextEvoLv - prevEvoLv)));
  const isPreBreakthrough = lv < 150 && (lv % 5 === 4);

  // Distinct high-contrast color cycle every 5 levels (Lv.5 Cyan -> Lv.10 Emerald -> Lv.15 Violet -> Lv.20 Gold -> Lv.25 Crimson -> Cosmic Cycle!)
  const evoPalette = [
    '#94a3b8', // EVO 0 (Lv.1-4: Native sprite color)
    '#38bdf8', // EVO 1 (Lv.5-9: Electric Cyan)
    '#10b981', // EVO 2 (Lv.10-14: Emerald Plasma)
    '#c084fc', // EVO 3 (Lv.15-19: Hyper Violet)
    '#facc15', // EVO 4 (Lv.20-24: Solar Gold)
    '#f43f5e', // EVO 5 (Lv.25-29: Omega Crimson)
    '#2dd4bf', // EVO 6 (Lv.30-34: Astral Teal)
    '#fb923c', // EVO 7 (Lv.35-39: Nova Amber)
    '#e879f9', // EVO 8 (Lv.40-44: Prism Magenta)
    '#fef08a'  // EVO 9 (Lv.45-49: Celestial White-Gold)
  ];
  const auraHex = evoRank === 0 ? evoPalette[0] : evoPalette[1 + ((evoRank - 1) % (evoPalette.length - 1))];
  const auraHexInt = parseInt(auraHex.replace('#', ''), 16);

  // v4.7.1: Controlled Fire-Rate Acceleration (smoother FPS & cleaner battlefield at high levels)
  const rateTable = [1.00, 1.12, 1.24, 1.36, 1.48, 1.60];
  const rateBonus = evoRank < rateTable.length
    ? rateTable[evoRank]
    : Number(Math.min(1.85, 1.60 + (evoRank - 5) * 0.014).toFixed(3));

  const compModes = ['core', 'core_evo1', 'core_evo2', 'core_evo3', 'sovereign_core'];
  const label = evoRank === 0 ? 'EVO 0' : (evoRank >= 30 ? '∞ EVO 30/30' : ('EVO ' + evoRank + '/30'));
  const shortLabel = evoRank === 0 ? 'E0' : ('E' + evoRank);
  const nextLabel = evoRank >= 30 ? '∞ MAX 30/30' : ('EVO ' + (evoRank + 1) + '/30');
  return {
    evoRank, rawEvoRank, majorStage, subTier, compressionMode: compModes[majorStage], stage: evoRank + 1,
    prestigeRank: evoRank >= 5 ? (evoRank - 4) : 0,
    label, shortLabel, nextLabel, prevEvoLv, nextEvoLv, levelsLeft, isPreBreakthrough, progressRatio,
    // Strictly ZERO multi-lane bullet spam (clean single evolving super-stream!)
    primarySpreads: [0], sniperParallel: 1,
    sidePerWing: 1, droneSpreads: [0],
    laserStreams: 1, flameJets: 1,
    rateBonus,
    projTintHex: evoRank >= 1 ? auraHexInt : null,
    scaleMult: Number(Math.min(1.42, 1.0 + Math.min(5, evoRank) * 0.068 + Math.max(0, evoRank - 5) * 0.004).toFixed(3)),
    critBonus: Number(Math.min(0.35, evoRank * 0.014).toFixed(3)),
    pierceBonus: evoRank >= 4 ? 2 : (evoRank >= 2 ? 1 : 0),
    dmgBonus: Number((1.0 + evoRank * 0.035 + (evoRank >= 4 ? 0.15 : 0)).toFixed(3)),
    auraHex, auraHexInt, flameHexInt: auraHexInt, isPrestige: evoRank >= 5
  };
}

export function getWeaponCombatStats(item, level = 1) {
  const prof = getWeaponProfile(item);
  const evo = getEvolutionTier(level);
  if (item?.isSiege) {
    const rawDmg = calcScaledPower(item?.stats?.damage || 1200, level);
    const baseCd = Number(item.siegeCooldown || 4.8);
    const cdReduct = Math.min(0.28, (evo.evoRank || 0) * 0.045);
    const effCd = Math.max(2.6, Number((baseCd * (1 - cdReduct)).toFixed(2)));
    const fireRate = Number((1 / effCd).toFixed(2));
    const perShotDmg = Number((rawDmg * evo.dmgBonus).toFixed(1));
    const dps = Math.round(perShotDmg * fireRate);
    return {
      profile: prof,
      evo,
      perShotDmg,
      fireRate,
      dps,
      siegeCooldown: effCd,
      projSpeed: item.slot === 'drone' ? 40 : 32,
      projScale: Number((1.48 * (item.tier === 'leg' ? 1.18 : (item.tier === 'vip' ? 1.08 : 1.0)) * Math.min(1.24, evo.scaleMult)).toFixed(2))
    };
  }
  const tune = CADENCE_TUNING[prof.cad] || CADENCE_TUNING.balanced;
  const rawDmg = calcScaledPower(item?.stats?.damage || 16, level);
  const rawRate = Number(item?.stats?.fireRate || 4.5);
  const rateBoost = evo.rateBonus || 1.0;
  const slotCadMult = item?.slot === 'side' ? 0.72 : (item?.slot === 'drone' ? 0.75 : 1.0);
  const fireRate = Number(Math.max(0.45, rawRate * tune.rateMult * rateBoost * slotCadMult).toFixed(2));
  // v4.7.1: Exact DPS preservation across all 25 evolution ranks while firing fewer, punchier shots!
  const perShotDmg = Number(((rawDmg * tune.dmgMult * evo.dmgBonus / Math.pow(rateBoost, 0.32)) / slotCadMult).toFixed(1));
  const dps = Math.round(perShotDmg * fireRate);
  return {
    profile: prof,
    evo,
    perShotDmg,
    fireRate,
    dps,
    projSpeed: tune.speed,
    projScale: Number((tune.scale * (item?.tier === 'leg' ? 1.12 : (item?.tier === 'vip' ? 1.05 : 0.98)) * Math.min(1.30, evo.scaleMult)).toFixed(2))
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
    stdNamesAr: ['\u0645\u0637\u0627\u0631\u062f\u0629 \u0627\u0644\u0635\u062d\u0631\u0627\u0621', '\u0627\u0644\u0635\u0642\u0631 \u0627\u0644\u0645\u0639\u062f\u0646\u064a', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0631\u0645\u0627\u0644', '\u0645\u062f\u0631\u0639\u0629 \u0627\u0644\u062c\u0633\u0631', '\u0627\u0644\u0646\u0645\u0631 \u0627\u0644\u0633\u0631\u064a\u0639', '\u0627\u0644\u0633\u0647\u0645 \u0627\u0644\u0641\u0636\u064a', '\u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u0635\u062d\u0631\u0627\u0648\u064a', '\u0634\u0628\u062d \u0627\u0644\u0625\u0633\u0641\u0644\u062a', '\u0645\u062f\u0641\u0639\u064a\u0629 \u0627\u0644\u0637\u0631\u064a\u0642', '\u0627\u0644\u0630\u0626\u0628 \u0627\u0644\u0641\u0648\u0644\u0627\u0630\u064a', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u062c\u0628\u0627\u0644', '\u0627\u0644\u0642\u0627\u0637\u0631\u0629 \u0627\u0644\u0633\u0631\u064a\u0639\u0629', '\u0627\u0644\u0628\u0631\u0642 \u0627\u0644\u0645\u062f\u0631\u0639', '\u0627\u0644\u0646\u0633\u0631 \u0627\u0644\u062d\u062f\u064a\u062f\u064a', '\u0642\u0627\u0647\u0631 \u0627\u0644\u0643\u062b\u0628\u0627\u0646'],
    vipNamesAr: ['\u0641\u0627\u0646\u062a\u0648\u0645 VIP-1', '\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627 VIP-2', '\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631 \u0627\u0644\u0646\u064a\u0648\u0646', '\u0641\u0627\u0644\u0643\u064a\u0631\u064a \u0627\u0644\u0645\u062f\u0631\u0639\u0629', '\u062a\u0646\u064a\u0646 \u0627\u0644\u0623\u0633\u0641\u0644\u062a', '\u0627\u0644\u0645\u062e\u0644\u0628 \u0627\u0644\u0630\u0647\u0628\u064a', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0635\u0642\u064a\u0639 VIP', '\u0627\u0644\u0634\u0628\u062d \u0627\u0644\u0643\u0647\u0631\u0648\u0645\u063a\u0646\u0627\u0637\u064a\u0633\u064a', '\u0627\u0644\u0645\u0641\u062a\u0631\u0633 \u0627\u0644\u0645\u0644\u0643\u064a', '\u0639\u0631\u0634 \u0627\u0644\u0633\u0631\u0639\u0629 VIP'],
    legNamesAr: ['\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0641\u064a\u0646\u064a\u0642', '\u0645\u064f\u062f\u0645\u0631 \u0627\u0644\u0645\u062c\u0631\u0629', '\u0623\u0648\u0645\u064a\u063a\u0627 \u0625\u0643\u0633', '\u062a\u064a\u062a\u0627\u0646 \u0627\u0644\u0635\u0648\u0627\u0639\u0642', '\u0634\u0628\u062d \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f', '\u0633\u064a\u062f \u0627\u0644\u062a\u0637\u0648\u0631 \u0627\u0644\u062e\u0627\u0644\u062f'],
    stdPrices: [0, 150, 225, 320, 440, 580, 730, 890, 1060, 1240, 1430, 1620, 1810, 2000, 2200],
    vipCoinMin: 3200, vipCoinMax: 7800, vipUsdMin: 4.5, vipUsdMax: 13.0,
    legCoinMin: 14000, legCoinMax: 26000, legUsdMin: 22.0, legUsdMax: 45.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { speed: +(1.0 + i * 0.03).toFixed(2), handling: +(1.0 + i * 0.03).toFixed(2), nitroCap: 100 + i * 7, baseHp: 120 + i * 14 };
      if (tier === 'vip') return { speed: +(1.46 + i * 0.035).toFixed(2), handling: +(1.42 + i * 0.03).toFixed(2), nitroCap: 210 + i * 12, baseHp: 350 + i * 24 };
      return { speed: +(1.84 + i * 0.04).toFixed(2), handling: +(1.76 + i * 0.04).toFixed(2), nitroCap: 340 + i * 18, baseHp: 620 + i * 44 };
    }
  },
  primary: {
    prefix: 'wpn_pri', dir: 'weapons_primary',
    stdNamesAr: ['\u0631\u0634\u0627\u0634 \u0646\u062d\u0627\u0633\u064a 01', '\u0645\u062f\u0641\u0639 \u0645\u0632\u062f\u0648\u062c 02', '\u0642\u0627\u0630\u0641 \u062c\u0645\u0631 03', '\u0631\u0627\u062c\u0645\u0629 \u0627\u0644\u0646\u064a\u0648\u0646 04', '\u0645\u062f\u0641\u0639 \u0635\u0642\u064a\u0639 05', '\u0628\u0631\u0642 \u062a\u0643\u062a\u064a\u0643\u064a 06', '\u0634\u0639\u0627\u0639 \u0644\u064a\u0632\u0631 07', '\u0646\u0627\u0628\u0636 \u0628\u0644\u0627\u0632\u0645\u0627 08', '\u0631\u0634\u0627\u0634 \u062d\u0645\u0636\u064a 09', '\u0645\u062f\u0641\u0639 \u0635\u0648\u062a\u064a 10', '\u0642\u0646\u0627\u0635 \u0641\u0648\u0644\u0627\u0630\u064a 11', '\u0644\u0647\u0628 \u062d\u0631\u0627\u0631\u064a 12', '\u0642\u0627\u0630\u0641 \u0628\u0644\u0648\u0631\u0627\u062a 13', '\u0645\u062f\u0641\u0639 \u0631\u0639\u062f\u064a 14', '\u0641\u0648\u0644\u0643\u0627\u0646 \u0627\u0644\u0635\u062d\u0631\u0627\u0621 15'],
    vipNamesAr: ['\u0645\u064a\u0646\u064a\u062c\u0627\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 1', '\u0635\u0627\u0639\u0642 \u0627\u0644\u0641\u0648\u0644\u062a 2', '\u0634\u0639\u0627\u0639 \u0627\u0644\u0632\u0645\u0631\u062f 3', '\u0628\u0644\u0627\u0632\u0645\u0627 \u0627\u0644\u0645\u0644\u0643 4', '\u0644\u0647\u0628 \u0627\u0644\u062a\u0646\u064a\u0646 5', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u062c\u0644\u064a\u062f 6', '\u0645\u062f\u0641\u0639 \u0627\u0644\u0641\u0631\u0627\u063a 7', '\u0631\u0627\u064a\u0644\u063a\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 8', '\u0646\u0628\u0636\u0629 \u0627\u0644\u0632\u0644\u0632\u0627\u0644 9', '\u0637\u064a\u0641 \u0627\u0644\u0646\u062c\u0648\u0645 VIP'],
    legNamesAr: ['\u063a\u0636\u0628 \u0627\u0644\u0641\u064a\u0646\u064a\u0642', '\u0631\u0627\u064a\u0644\u063a\u0646 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0645\u062f\u0641\u0639 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u0634\u0639\u0627\u0639 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0643\u0648\u0646', '\u0627\u0644\u0633\u0644\u0627\u062d \u0627\u0644\u062e\u0627\u0644\u062f 100'],
    stdPrices: [0, 120, 180, 260, 360, 480, 610, 750, 900, 1060, 1220, 1390, 1560, 1730, 1900],
    vipCoinMin: 2800, vipCoinMax: 6800, vipUsdMin: 4.0, vipUsdMax: 11.5,
    legCoinMin: 12000, legCoinMax: 22000, legUsdMin: 18.0, legUsdMax: 38.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: 18 + i * 3, fireRate: +(5.4 + i * 0.12).toFixed(2), projSpeed: 880 + i * 16 };
      if (tier === 'vip') return { damage: 66 + i * 5, fireRate: +(6.8 + i * 0.14).toFixed(2), projSpeed: 1080 + i * 20 };
      return { damage: 125 + i * 10, fireRate: +(8.2 + i * 0.18).toFixed(2), projSpeed: 1260 + i * 30 };
    }
  },
  side: {
    prefix: 'wpn_side', dir: 'weapons_side',
    stdNamesAr: ['\u0635\u0648\u0627\u0631\u064a\u062e \u062c\u0627\u0646\u0628\u064a\u0629 01', '\u0635\u0648\u0627\u0631\u064a\u062e \u0645\u0648\u062c\u0647\u0629 02', '\u0642\u0630\u0627\u0626\u0641 \u0635\u0642\u064a\u0639 03', '\u0631\u0634\u0627\u0634 \u062c\u0646\u0627\u062d\u064a 04', '\u0642\u0627\u0630\u0641 \u0644\u0647\u0628 \u062c\u0627\u0646\u0628\u064a 05', '\u0634\u0631\u0627\u0631\u0627\u062a \u0641\u0648\u0644\u062a 06', '\u0623\u0634\u0639\u0629 \u062c\u0627\u0646\u0628\u064a\u0629 07', '\u0643\u0631\u0627\u062a \u0637\u0627\u0642\u0629 08', '\u0633\u0645\u0648\u0645 \u0645\u062a\u0646\u0627\u062b\u0631\u0629 09', '\u0646\u0628\u0636\u0627\u062a \u0635\u0648\u062a\u064a\u0629 10', '\u0642\u0630\u0627\u0626\u0641 \u062e\u0627\u0631\u0642\u0629 11', '\u0634\u0638\u0627\u064a\u0627 \u062c\u0644\u064a\u062f 12', '\u0635\u0648\u0627\u0631\u064a\u062e \u0645\u0632\u062f\u0648\u062c\u0629 13', '\u0642\u0648\u0633 \u0628\u0631\u0642 14', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0646\u0627\u0631 15'],
    vipNamesAr: ['\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0635\u0642\u0631 VIP', '\u0645\u062e\u0627\u0644\u0628 \u0627\u0644\u0628\u0631\u0642 2', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0646\u0627\u0628\u0627\u0644\u0645 3', '\u0635\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u0643\u0631\u064a\u0648 4', '\u0644\u064a\u0632\u0631 \u0627\u0644\u062c\u0646\u0627\u062d 5', '\u0628\u0644\u0627\u0632\u0645\u0627 \u0645\u0632\u062f\u0648\u062c\u0629 6', '\u0645\u0648\u062c\u0627\u062a \u0627\u0644\u0635\u062f\u0645\u0629 7', '\u0623\u0647\u0644\u0629 \u0627\u0644\u0638\u0644\u0627\u0645 8', '\u0642\u0627\u0630\u0641\u0627\u062a \u0627\u0644\u0625\u0639\u0635\u0627\u0631 9', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631'],
    legNamesAr: ['\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u0635\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u062a\u0646\u064a\u0646', '\u062d\u0627\u0635\u062f \u0627\u0644\u0645\u062c\u0631\u0629', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u062e\u0644\u0648\u062f'],
    stdPrices: [0, 100, 165, 240, 330, 440, 560, 690, 820, 960, 1100, 1250, 1400, 1550, 1700],
    vipCoinMin: 2400, vipCoinMax: 6000, vipUsdMin: 3.5, vipUsdMax: 10.0,
    legCoinMin: 10500, legCoinMax: 19000, legUsdMin: 16.0, legUsdMax: 32.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: +(14 + i * 2.2).toFixed(1), fireRate: +(2.2 + i * 0.08).toFixed(2), projSpeed: 760 + i * 14, homing: i >= 1 };
      if (tier === 'vip') return { damage: 50 + i * 4, fireRate: +(3.4 + i * 0.10).toFixed(2), projSpeed: 920 + i * 18, homing: true };
      return { damage: 96 + i * 8, fireRate: +(4.5 + i * 0.14).toFixed(2), projSpeed: 1080 + i * 25, homing: true };
    }
  },
  drone: {
    prefix: 'drn', dir: 'drones',
    stdNamesAr: ['\u062f\u0631\u0648\u0646 \u0643\u0634\u0627\u0641 01', '\u062f\u0631\u0648\u0646 \u0644\u064a\u0632\u0631 02', '\u062f\u0631\u0648\u0646 \u0635\u0642\u064a\u0639 03', '\u062f\u0631\u0648\u0646 \u0635\u0627\u0639\u0642 04', '\u062f\u0631\u0648\u0646 \u062d\u0627\u0631\u0642 05', '\u062f\u0631\u0648\u0646 \u062f\u0641\u0627\u0639\u064a 06', '\u062f\u0631\u0648\u0646 \u0628\u0644\u0627\u0632\u0645\u0627 07', '\u062f\u0631\u0648\u0646 \u062d\u0645\u0636\u064a 08', '\u062f\u0631\u0648\u0646 \u0635\u0648\u062a\u064a 09', '\u062f\u0631\u0648\u0646 \u0631\u0627\u062f\u0627\u0631 10', '\u062f\u0631\u0648\u0646 \u0642\u0646\u0627\u0635 11', '\u062f\u0631\u0648\u0646 \u0639\u0627\u0635\u0641\u0629 12', '\u062f\u0631\u0648\u0646 \u0645\u0635\u0641\u062d 13', '\u062f\u0631\u0648\u0646 \u0628\u0631\u0642 14', '\u062f\u0631\u0648\u0646 \u0627\u0644\u0637\u0644\u064a\u0639\u0629 15'],
    vipNamesAr: ['\u062d\u0627\u0631\u0633 \u0627\u0644\u0633\u0645\u0627\u0621 VIP', '\u0635\u0627\u0626\u062f \u0627\u0644\u0635\u0648\u0627\u0631\u064a\u062e 2', '\u062f\u0631\u0648\u0646 \u0627\u0644\u0646\u062c\u0645 3', '\u0645\u064f\u062f\u0645\u0631 \u0627\u0644\u062f\u0631\u0648\u0639 4', '\u0639\u064a\u0646 \u0627\u0644\u0635\u0642\u0631 5', '\u0646\u0628\u0636\u0629 \u0627\u0644\u0641\u0631\u0627\u063a 6', '\u062d\u0627\u0631\u0633 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 7', '\u0634\u0628\u062d \u0627\u0644\u0623\u0641\u0642 8', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0644\u064a\u0632\u0631 9', '\u062f\u0631\u0648\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 10'],
    legNamesAr: ['\u062a\u0646\u064a\u0646 \u0627\u0644\u0633\u0645\u0627\u0621', '\u0646\u0648\u0627\u0629 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u062d\u0627\u0631\u0633 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0645\u0644\u0627\u0643 \u0627\u0644\u0635\u0648\u0627\u0639\u0642', '\u062b\u0642\u0628 \u0627\u0644\u0645\u062c\u0631\u0629', '\u0627\u0644\u062f\u0631\u0648\u0646 \u0627\u0644\u062e\u0627\u0644\u062f'],
    stdPrices: [100, 150, 210, 290, 380, 480, 590, 710, 840, 970, 1110, 1250, 1400, 1550, 1700],
    vipCoinMin: 2400, vipCoinMax: 6000, vipUsdMin: 3.5, vipUsdMax: 10.0,
    legCoinMin: 10500, legCoinMax: 19000, legUsdMin: 16.0, legUsdMax: 32.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: 12 + i * 2, fireRate: +(2.6 + i * 0.08).toFixed(2), interceptChance: +(0.25 + i * 0.02).toFixed(2) };
      if (tier === 'vip') return { damage: +(45 + i * 3.5).toFixed(1), fireRate: +(3.8 + i * 0.10).toFixed(2), interceptChance: +(0.55 + i * 0.02).toFixed(2) };
      return { damage: 86 + i * 7, fireRate: +(4.9 + i * 0.14).toFixed(2), interceptChance: +(0.76 + i * 0.025).toFixed(2) };
    }
  },
  armor: {
    prefix: 'arm', dir: 'armor',
    stdNamesAr: ['\u062f\u0631\u0639 \u0641\u0648\u0644\u0627\u0630\u064a 01', '\u062f\u0631\u0639 \u062a\u064a\u062a\u0627\u0646\u064a\u0648\u0645 02', '\u062f\u0631\u0639 \u062a\u0641\u0627\u0639\u0644\u064a 03', '\u062f\u0631\u0639 \u0635\u062d\u0631\u0627\u0648\u064a 04', '\u062f\u0631\u0639 \u062d\u0631\u0627\u0631\u064a 05', '\u062f\u0631\u0639 \u0635\u0642\u064a\u0639 06', '\u062f\u0631\u0639 \u0643\u0631\u0628\u0648\u0646\u064a 07', '\u062f\u0631\u0639 \u0645\u063a\u0646\u0627\u0637\u064a\u0633\u064a 08', '\u062f\u0631\u0639 \u0645\u0631\u0643\u0628 09', '\u062f\u0631\u0639 \u0643\u064a\u0645\u064a\u0627\u0626\u064a 10', '\u062f\u0631\u0639 \u0645\u0648\u062c\u0627\u062a 11', '\u062f\u0631\u0639 \u0646\u064a\u0648\u0646 12', '\u062f\u0631\u0639 \u0646\u0627\u0646\u0648 13', '\u062f\u0631\u0639 \u0628\u0644\u0648\u0631\u064a 14', '\u062f\u0631\u0639 \u0627\u0644\u0642\u0644\u0639\u0629 15'],
    vipNamesAr: ['\u062d\u0635\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 VIP', '\u062f\u0631\u0639 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 2', '\u0642\u0628\u0629 \u0627\u0644\u062a\u064a\u062a\u0627\u0646\u064a\u0648\u0645 3', '\u062f\u0631\u0639 \u0627\u0644\u0641\u0648\u0644\u062a 4', '\u062d\u0627\u062c\u0632 \u0627\u0644\u0644\u064a\u0632\u0631 5', '\u062f\u0631\u0639 \u0627\u0644\u0635\u0647\u0627\u0631\u0629 6', '\u062f\u0631\u0639 \u0627\u0644\u0641\u0631\u0627\u063a 7', '\u062f\u0631\u0639 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631 8', '\u062f\u0631\u0639 \u0627\u0644\u0633\u062f\u064a\u0645 9', '\u062f\u0631\u0639 \u0627\u0644\u0623\u0628\u062f\u064a\u0629 VIP'],
    legNamesAr: ['\u062f\u0631\u0639 \u0627\u0644\u0641\u064a\u0646\u064a\u0642', '\u062d\u0627\u062c\u0632 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u062f\u0631\u0639 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0642\u0628\u0629 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f', '\u062f\u0631\u0639 \u0627\u0644\u0645\u062c\u0631\u0629', '\u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u062e\u0627\u0644\u062f'],
    stdPrices: [0, 90, 140, 210, 290, 380, 480, 590, 710, 830, 960, 1090, 1220, 1360, 1500],
    vipCoinMin: 2200, vipCoinMax: 5500, vipUsdMin: 3.0, vipUsdMax: 9.0,
    legCoinMin: 9500, legCoinMax: 17000, legUsdMin: 14.0, legUsdMax: 28.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { maxHp: 85 + i * 16, regenPerSec: 0, hazardResist: +(0.05 + i * 0.015).toFixed(3) };
      if (tier === 'vip') return { maxHp: 330 + i * 26, regenPerSec: 0, hazardResist: +(0.28 + i * 0.018).toFixed(3) };
      return { maxHp: 620 + i * 48, regenPerSec: 0, hazardResist: +(0.46 + i * 0.022).toFixed(3) };
    }
  }
};

const ENGLISH_NAMES_155 = Object.freeze({
  car: {
    std: ['Desert Chaser', 'Iron Falcon', 'Sandstorm Cruiser', 'Bridge Armored', 'Swift Panther', 'Silver Arrow', 'Desert Aegis', 'Asphalt Phantom', 'Road Artillery', 'Steel Wolf', 'Mountain Storm', 'Express Striker', 'Armored Thunder', 'Iron Eagle', 'Dune Conqueror'],
    vip: ['Phantom VIP-1', 'Supernova VIP-2', 'Neon Emperor', 'Armored Valkyrie', 'Asphalt Dragon', 'Golden Claw', 'Froststorm VIP', 'EMP Wraith', 'Royal Predator', 'Velocity Throne VIP'],
    leg: ['Phoenix Wings', 'Galaxy Destroyer', 'Omega X', 'Thunder Titan', 'Black Hole Wraith', 'Immortal Sovereign']
  },
  primary: {
    std: ['Brass Autocannon 01', 'Twin Cannon 02', 'Ember Launcher 03', 'Neon Salvo 04', 'Frost Cannon 05', 'Tactical Volt 06', 'Crimson Laser 07', 'Plasma Pulser 08', 'Acid Repeater 09', 'Sonic Cannon 10', 'Steel Sniper 11', 'Thermal Flamer 12', 'Crystal Launcher 13', 'Thunder Cannon 14', 'Desert Vulcan 15'],
    vip: ['Elite Minigun 1', 'Volt Shocker 2', 'Emerald Beam 3', 'Royal Plasma 4', 'Dragon Flamer 5', 'Blizzard Storm 6', 'Void Cannon 7', 'Elite Railgun 8', 'Quake Pulser 9', 'Starlight Prism VIP'],
    leg: ['Phoenix Fury', 'Omega Railgun', 'Supernova Cannon', 'Black Hole Beam', 'Cosmic Tempest', 'Immortal Weapon 100']
  },
  side: {
    std: ['Side Rockets 01', 'Homing Missiles 02', 'Cryo Shells 03', 'Wing Autocannon 04', 'Side Flamer 05', 'Volt Sparks 06', 'Side Lasers 07', 'Energy Orbs 08', 'Venom Spray 09', 'Sonic Pulses 10', 'Piercing Darts 11', 'Ice Shards 12', 'Twin Rockets 13', 'Lightning Arc 14', 'Fire Wings 15'],
    vip: ['Falcon Wings VIP', 'Lightning Claws 2', 'Napalm Storm 3', 'Cryo Missiles 4', 'Wing Laser 5', 'Twin Plasma 6', 'Shockwaves 7', 'Shadow Crescents 8', 'Cyclone Pods 9', 'Emperor Wings'],
    leg: ['Supernova Wings', 'Gravity Missiles', 'Omega Storm', 'Dragon Wings', 'Galaxy Reaper', 'Immortal Wings']
  },
  drone: {
    std: ['Scout Drone 01', 'Laser Drone 02', 'Frost Drone 03', 'Shock Drone 04', 'Pyro Drone 05', 'Defense Drone 06', 'Plasma Drone 07', 'Acid Drone 08', 'Sonic Drone 09', 'Radar Drone 10', 'Sniper Drone 11', 'Storm Drone 12', 'Armored Drone 13', 'Volt Drone 14', 'Vanguard Drone 15'],
    vip: ['Sky Guardian VIP', 'Missile Hunter 2', 'Star Drone 3', 'Shield Breaker 4', 'Hawkeye 5', 'Void Pulse 6', 'Plasma Guard 7', 'Horizon Phantom 8', 'Laser Storm 9', 'Elite Drone 10'],
    leg: ['Sky Dragon', 'Supernova Core', 'Omega Guardian', 'Thunder Angel', 'Galaxy Singularity', 'Immortal Drone']
  },
  armor: {
    std: ['Steel Shield 01', 'Titanium Shield 02', 'Reactive Shield 03', 'Desert Shield 04', 'Thermal Shield 05', 'Cryo Shield 06', 'Carbon Shield 07', 'Magnetic Shield 08', 'Composite Shield 09', 'Bio Shield 10', 'Wave Shield 11', 'Neon Shield 12', 'Nano Shield 13', 'Crystal Shield 14', 'Fortress Shield 15'],
    vip: ['Elite Bastion VIP', 'Plasma Shield 2', 'Titanium Dome 3', 'Volt Shield 4', 'Laser Barrier 5', 'Magma Shield 6', 'Void Shield 7', 'Emperor Shield 8', 'Nebula Shield 9', 'Eternity Shield VIP'],
    leg: ['Phoenix Shield', 'Supernova Barrier', 'Omega Shield', 'Black Hole Dome', 'Galaxy Shield', 'Immortal Shield']
  }
});

export function registerFullCatalog() {
  registerVfxFamilies();

  const list = [];
  for (const [slot, spec] of Object.entries(SLOT_SPECS)) {
    for (let i = 0; i < 15; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_std_${num}`;
      const coinPrice = spec.stdPrices[i];
      const directUsd = coinPrice === 0 ? 0 : Math.min(3.0, Math.max(1, Math.round((coinPrice / 700) * 2) / 2));
      const mapped = CAR_OVERCHARGE_PROFILES[id] || PRIMARY_IDENTITY[id] || SIDE_IDENTITY[id] || DRONE_IDENTITY[id] || ARMOR_IDENTITY[id];
      const famIdx = mapped ? Math.max(0, VFX_FAMILY_ORDER.indexOf(mapped.fam)) : Math.min(9, Math.floor(i / 2));
      list.push({
        id, slot, tier: 'std', index: i + 1,
        nameAr: spec.stdNamesAr[i],
        nameEn: ENGLISH_NAMES_155[slot]?.std?.[i] || `${slot.toUpperCase()} STD #${num}`,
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
      const mapped = CAR_OVERCHARGE_PROFILES[id] || PRIMARY_IDENTITY[id] || SIDE_IDENTITY[id] || DRONE_IDENTITY[id] || ARMOR_IDENTITY[id];
      const famIdx = mapped ? Math.max(0, VFX_FAMILY_ORDER.indexOf(mapped.fam)) : (i % 10);
      list.push({
        id, slot, tier: 'vip', index: i + 1,
        nameAr: spec.vipNamesAr[i],
        nameEn: ENGLISH_NAMES_155[slot]?.vip?.[i] || `${slot.toUpperCase()} VIP #${num}`,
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
      const mapped = CAR_OVERCHARGE_PROFILES[id] || PRIMARY_IDENTITY[id] || SIDE_IDENTITY[id] || DRONE_IDENTITY[id] || ARMOR_IDENTITY[id];
      const famIdx = mapped ? Math.max(0, VFX_FAMILY_ORDER.indexOf(mapped.fam)) : (4 + i);
      list.push({
        id, slot, tier: 'leg', index: i + 1,
        nameAr: spec.legNamesAr[i],
        nameEn: ENGLISH_NAMES_155[slot]?.leg?.[i] || `${slot.toUpperCase()} LEGEND #${num}`,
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
    { id: 'pack_starter', nameAr: 'باقة الانطلاق', nameEn: 'Starter Pack', usd: 1,   syp: 140,  coins: 1000,  bonusPct: 0  },
    { id: 'pack_driver',  nameAr: 'باقة السائق',   nameEn: 'Driver Pack',  usd: 2.5, syp: 350,  coins: 2800,  bonusPct: 12 },
    { id: 'pack_pro',     nameAr: 'باقة المحترف',  nameEn: 'Pro Pack',     usd: 5,   syp: 700,  coins: 6200,  bonusPct: 24 },
    { id: 'pack_elite',   nameAr: 'باقة النخبة',   nameEn: 'Elite Pack',   usd: 10,  syp: 1400, coins: 13800, bonusPct: 38 },
    { id: 'pack_legend',  nameAr: 'باقة الأسطورة', nameEn: 'Legend Pack',  usd: 20,  syp: 2800, coins: 30000, bonusPct: 50 }
  ]);

  // Full Phase D1 Campaign Boss Roster: 13 Campaign Bosses + Ch4 Ignis Foundry Warden (14 Unique Showdowns!)
  const bosses = [
    { id: 'boss_01_juggernaut', nameAr: 'المدمرة المدرعة', nameEn: 'Iron Juggernaut', asset: 'assets/bosses/boss_01_juggernaut.webp', baseHp: 1850, enrageSec: 78, accentColor: '#f59e0b', archetype: 'heavy' },
      { id: 'boss_02_twin_heli', nameAr: 'المروحية المزدوجة', nameEn: 'Twin Gunship', asset: 'assets/bosses/boss_02_twin_heli.webp', baseHp: 2950, enrageSec: 76, accentColor: '#38bdf8', archetype: 'aerial' },
      { id: 'boss_03_laser_crawler', nameAr: 'زاحفة الليزر', nameEn: 'Laser Crawler', asset: 'assets/bosses/boss_03_laser_crawler.webp', baseHp: 4200, enrageSec: 74, accentColor: '#a855f7', archetype: 'laser' },
    { id: 'raid_boss_01_ignis',       nameAr: 'حارس الصهارة إغنيس',    nameEn: 'Ignis Foundry Warden',  asset: 'assets/raid_bosses/raid_boss_01_ignis.webp',  baseHp: 4400,  enrageSec: 74, accentColor: '#f97316', archetype: 'molten', mortar: true },
    { id: 'boss_04_cryo_plow',        nameAr: 'كاسحة الصقيع',          nameEn: 'Cryo Plow',             asset: 'assets/bosses/boss_04_cryo_plow.webp',        baseHp: 5600,  enrageSec: 72, accentColor: '#22d3ee', archetype: 'cryo' },
    { id: 'boss_05_drill_rig',        nameAr: 'حفّارة الأنفاق العملاقة',nameEn: 'Colossal Drill Rig',    asset: 'assets/bosses/boss_05_drill_rig.webp',        baseHp: 7200,  enrageSec: 72, accentColor: '#f59e0b', archetype: 'drill',  mortar: true },
    { id: 'boss_06_heavy_gunship',    nameAr: 'القاذفة الحربية الثقيلة',nameEn: 'Heavy Assault Gunship', asset: 'assets/bosses/boss_06_heavy_gunship.webp',    baseHp: 9200,  enrageSec: 70, accentColor: '#ef4444', archetype: 'aerial', mortar: true },
    { id: 'boss_07_swamp_mech',       nameAr: 'عملاق المستنقع الآلي',  nameEn: 'Swamp Siege Mech',      asset: 'assets/bosses/boss_07_swamp_mech.webp',       baseHp: 11600, enrageSec: 70, accentColor: '#10b981', archetype: 'heavy',  mortar: true },
    { id: 'boss_08_hydro_tank',       nameAr: 'الدبابة الهيدروليكية',  nameEn: 'Hydro Fortress Tank',   asset: 'assets/bosses/boss_08_hydro_tank.webp',       baseHp: 14500, enrageSec: 68, accentColor: '#0ea5e9', archetype: 'heavy',  mortar: true },
    { id: 'boss_09_scrap_rig',        nameAr: 'قاطرة الخردة المدمّرة', nameEn: 'Wasteland Scrap Rig',   asset: 'assets/bosses/boss_09_scrap_rig.webp',        baseHp: 17800, enrageSec: 68, accentColor: '#fb923c', archetype: 'drill',  mortar: true },
    { id: 'boss_10_isotope_carrier',  nameAr: 'ناقلة النظائر النووية', nameEn: 'Isotope Reactor Rig',   asset: 'assets/bosses/boss_10_isotope_carrier.webp',  baseHp: 21600, enrageSec: 66, accentColor: '#4ade80', archetype: 'laser',  mortar: true },
    { id: 'boss_11_sky_mothership',   nameAr: 'سفينة السماء الأم',     nameEn: 'Sky Citadel Mothership',asset: 'assets/bosses/boss_11_sky_mothership.webp',   baseHp: 26000, enrageSec: 66, accentColor: '#facc15', archetype: 'aerial', mortar: true },
    { id: 'boss_12_molten_walker',    nameAr: 'سائر الحمم المنصهرة',   nameEn: 'Molten Rift Walker',    asset: 'assets/bosses/boss_12_molten_walker.webp',    baseHp: 31000, enrageSec: 65, accentColor: '#ef4444', archetype: 'molten', mortar: true },
    { id: 'boss_13_omega_dreadnought',nameAr: 'البارجة الكونية أوميغا',nameEn: 'Omega Dreadnought',     asset: 'assets/bosses/boss_13_omega_dreadnought.webp',baseHp: 38000, enrageSec: 64, accentColor: '#facc15', archetype: 'omega',  mortar: true },
    { id: 'boss_14_meteor_crusher',  nameAr: '\u0633\u0627\u062d\u0642 \u0627\u0644\u0646\u064a\u0627\u0632\u0643',             nameEn: 'Meteor Crusher',             asset: 'assets/bosses/boss_14_meteor_crusher.webp',  baseHp: 46000,  enrageSec: 64, accentColor: '#f97316', archetype: 'heavy',  mortar: true },
    { id: 'boss_15_gravity_weaver',  nameAr: '\u0639\u0646\u0643\u0628\u0648\u062a \u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629',       nameEn: 'Gravity Weaver',             asset: 'assets/bosses/boss_15_gravity_weaver.webp',  baseHp: 56000,  enrageSec: 64, accentColor: '#c084fc', archetype: 'laser',  mortar: true },
    { id: 'boss_16_storm_leviathan', nameAr: '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 \u0627\u0644\u0641\u0627\u0626\u0642\u0629', nameEn: 'Storm Leviathan',    asset: 'assets/bosses/boss_16_storm_leviathan.webp', baseHp: 68000,  enrageSec: 63, accentColor: '#22d3ee', archetype: 'aerial', mortar: true },
    { id: 'boss_17_void_reaper',     nameAr: '\u062d\u0635\u0651\u0627\u062f \u0627\u0644\u062d\u0637\u0627\u0645 \u0627\u0644\u0643\u0648\u0646\u064a',   nameEn: 'Void Reaper',        asset: 'assets/bosses/boss_17_void_reaper.webp',     baseHp: 82000,  enrageSec: 63, accentColor: '#a855f7', archetype: 'aerial', mortar: true },
    { id: 'boss_18_solar_colossus',  nameAr: '\u062d\u0627\u0631\u0633 \u0627\u0644\u062a\u0648\u0647\u0651\u062c \u0627\u0644\u0634\u0645\u0633\u064a', nameEn: 'Solar Colossus',     asset: 'assets/bosses/boss_18_solar_colossus.webp',  baseHp: 98000,  enrageSec: 62, accentColor: '#f59e0b', archetype: 'molten', mortar: true },
    { id: 'boss_19_chrono_behemoth', nameAr: '\u0645\u0641\u062a\u0631\u0633 \u0627\u0644\u0632\u0645\u0646',                     nameEn: 'Chrono Behemoth',            asset: 'assets/bosses/boss_19_chrono_behemoth.webp', baseHp: 118000, enrageSec: 62, accentColor: '#38bdf8', archetype: 'heavy',  mortar: true },
    { id: 'boss_20_quantum_prism',   nameAr: '\u0645\u0646\u0634\u0648\u0631 \u0627\u0644\u0625\u0628\u0627\u062f\u0629',       nameEn: 'Quantum Prism',              asset: 'assets/bosses/boss_20_quantum_prism.webp',   baseHp: 142000, enrageSec: 61, accentColor: '#e879f9', archetype: 'laser',  mortar: true },
    { id: 'boss_21_iron_matriarch',  nameAr: '\u0627\u0644\u0623\u0645 \u0627\u0644\u062d\u062f\u064a\u062f\u064a\u0629',       nameEn: 'Iron Matriarch',             asset: 'assets/bosses/boss_21_iron_matriarch.webp',  baseHp: 170000, enrageSec: 61, accentColor: '#ef4444', archetype: 'heavy',  mortar: true },
    { id: 'boss_22_rift_phantom',    nameAr: '\u0634\u0628\u062d \u0627\u0644\u0635\u062f\u0639',                                   nameEn: 'Rift Phantom',               asset: 'assets/bosses/boss_22_rift_phantom.webp',    baseHp: 205000, enrageSec: 60, accentColor: '#a855f7', archetype: 'aerial', mortar: true },
    { id: 'boss_23_twin_wardens',    nameAr: '\u062d\u0627\u0631\u0633\u0627 \u0627\u0644\u0639\u0631\u0634 \u0627\u0644\u062a\u0648\u0623\u0645',     nameEn: 'Twin Wardens',       asset: 'assets/bosses/boss_23_twin_wardens.webp',    baseHp: 245000, enrageSec: 60, accentColor: '#facc15', archetype: 'omega',  mortar: true },
    { id: 'boss_24_rift_emperor',    nameAr: '\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631 \u0627\u0644\u0635\u062f\u0639 \u2014 \u0646\u0648\u0627\u0629 \u0623\u0648\u0645\u064a\u063a\u0627', nameEn: 'Rift Emperor - Omega Core', asset: 'assets/bosses/boss_24_rift_emperor.webp', baseHp: 300000, enrageSec: 59, accentColor: '#fef08a', archetype: 'omega', mortar: true }
  ];
  for (const b of bosses) IE_REGISTRY.registerBoss(b);
    for (const rb of RAID_BOSSES_10) {
      if (!IE_REGISTRY.bosses.has(rb.id)) IE_REGISTRY.registerBoss(rb);
    }

  // Full 14 Campaign Chapters (70 Stages — Epic 90-second 3-wave pacing!)
  const chapters = [
    { chapter: 1,  nameAr: 'الطريق الصحراوي',       nameEn: 'Desert Highway',        roadAsset: 'assets/roads/road_01_desert.webp',          bossId: 'boss_01_juggernaut',       hpScale: 1.0, warningSec: 1.30, targetMeters: 8200,  stageClearBonus: 24,  ambientTint: 'rgba(251, 191, 36, 0.05)' },
    { chapter: 2,  nameAr: 'جسر البحر المشتعل',     nameEn: 'Burning Sea Bridge',    roadAsset: 'assets/roads/road_02_sea_bridge.webp',      bossId: 'boss_02_twin_heli',        hpScale: 2.56, warningSec: 1.25, targetMeters: 8600,  stageClearBonus: 32,  ambientTint: 'rgba(56, 189, 248, 0.06)' },
    { chapter: 3,  nameAr: 'ليالي النيون السريعة',  nameEn: 'Neon Night Expressway', roadAsset: 'assets/roads/road_03_neon_night.webp',      bossId: 'boss_03_laser_crawler', hpScale: 5.64, warningSec: 1.20, targetMeters: 9000, stageClearBonus: 42, ambientTint: 'rgba(168, 85, 247, 0.08)' },
    { chapter: 4,  nameAr: 'المصنع البركاني',       nameEn: 'Volcanic Foundry',      roadAsset: 'assets/roads/road_04_volcanic_ind.webp',    bossId: 'raid_boss_01_ignis',       hpScale: 10.56, warningSec: 1.18, targetMeters: 9200,  stageClearBonus: 50,  ambientTint: 'rgba(249, 115, 22, 0.08)' },
    { chapter: 5,  nameAr: 'طريق الصقيع القطبي',    nameEn: 'Arctic Ice Highway',    roadAsset: 'assets/roads/road_05_arctic_ice.webp',      bossId: 'boss_04_cryo_plow',        hpScale: 17.85, warningSec: 1.16, targetMeters: 9400,  stageClearBonus: 58,  ambientTint: 'rgba(56, 189, 248, 0.08)' },
    { chapter: 6,  nameAr: 'نفق الجبال المصفّح',    nameEn: 'Armored Mountain Tunnel',roadAsset: 'assets/roads/road_06_mountain_tunnel.webp',bossId: 'boss_05_drill_rig',        hpScale: 27.3, warningSec: 1.15, targetMeters: 9600,  stageClearBonus: 66,  ambientTint: 'rgba(245, 158, 11, 0.06)' },
    { chapter: 7,  nameAr: 'المدرج الحربي',         nameEn: 'Military Airfield',     roadAsset: 'assets/roads/road_07_military_runway.webp', bossId: 'boss_06_heavy_gunship',    hpScale: 36.4, warningSec: 1.12, targetMeters: 9800,  stageClearBonus: 74,  ambientTint: 'rgba(239, 68, 68, 0.06)' },
    { chapter: 8,  nameAr: 'غابة العواصف المطيرة',  nameEn: 'Rainy Storm Jungle',    roadAsset: 'assets/roads/road_08_rainy_jungle.webp',    bossId: 'boss_07_swamp_mech',       hpScale: 46.61, warningSec: 1.10, targetMeters: 10000, stageClearBonus: 82,  ambientTint: 'rgba(16, 185, 129, 0.07)' },
    { chapter: 9,  nameAr: 'السد العملاق',          nameEn: 'Hydro Mega Dam',        roadAsset: 'assets/roads/road_09_mega_dam.webp',        bossId: 'boss_08_hydro_tank',       hpScale: 57.81, warningSec: 1.08, targetMeters: 10100, stageClearBonus: 90,  ambientTint: 'rgba(14, 165, 233, 0.07)' },
    { chapter: 10, nameAr: 'المدينة المدمّرة',      nameEn: 'Ruined Metropolis',     roadAsset: 'assets/roads/road_10_ruined_city.webp',     bossId: 'boss_09_scrap_rig',        hpScale: 71.04, warningSec: 1.06, targetMeters: 10200, stageClearBonus: 98,  ambientTint: 'rgba(239, 68, 68, 0.07)' },
    { chapter: 11, nameAr: 'طريق المفاعل النووي',   nameEn: 'Nuclear Reactor Road',  roadAsset: 'assets/roads/road_11_reactor_road.webp',    bossId: 'boss_10_isotope_carrier',  hpScale: 85.14, warningSec: 1.04, targetMeters: 10400, stageClearBonus: 106, ambientTint: 'rgba(74, 222, 128, 0.08)' },
    { chapter: 12, nameAr: 'جسر السحاب السماوي',    nameEn: 'Cloud Sky Bridge',      roadAsset: 'assets/roads/road_12_sky_bridge.webp',      bossId: 'boss_11_sky_mothership',   hpScale: 99.9, warningSec: 1.02, targetMeters: 10500, stageClearBonus: 114, ambientTint: 'rgba(250, 204, 21, 0.07)' },
    { chapter: 13, nameAr: 'صدع الحمم البركانية',   nameEn: 'Molten Lava Rift',      roadAsset: 'assets/roads/road_13_lava_rift.webp',       bossId: 'boss_12_molten_walker',    hpScale: 115.92, warningSec: 1.00, targetMeters: 10600, stageClearBonus: 122, ambientTint: 'rgba(239, 68, 68, 0.09)' },
    { chapter: 14, nameAr: 'الطريق المداري الكوني', nameEn: 'Cosmic Orbital Highway',roadAsset: 'assets/roads/road_14_orbital_highway.webp', bossId: 'boss_13_omega_dreadnought',hpScale: 133.0, warningSec: 0.98, targetMeters: 10800, stageClearBonus: 130, ambientTint: 'rgba(192, 132, 252, 0.09)' },
    { chapter: 15, nameAr: '\u062d\u0632\u0627\u0645 \u0627\u0644\u0643\u0648\u064a\u0643\u0628\u0627\u062a \u0627\u0644\u0645\u0634\u062a\u0639\u0644', nameEn: 'Blazing Asteroid Belt',    roadAsset: 'assets/roads/road_15_asteroid_belt.webp',   bossId: 'boss_14_meteor_crusher',  hpScale: 152.65, warningSec: 0.96, targetMeters: 10900, stageClearBonus: 138, ambientTint: 'rgba(249, 115, 22, 0.08)' },
    { chapter: 16, nameAr: '\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0642\u0645\u0631 \u0627\u0644\u0645\u0638\u0644\u0645',                         nameEn: 'Dark Moon Citadel',        roadAsset: 'assets/roads/road_16_dark_moon.webp',       bossId: 'boss_15_gravity_weaver',  hpScale: 173.76, warningSec: 0.95, targetMeters: 11000, stageClearBonus: 146, ambientTint: 'rgba(192, 132, 252, 0.08)' },
    { chapter: 17, nameAr: '\u0645\u0645\u0631 \u0627\u0644\u0633\u062f\u064a\u0645 \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a',           nameEn: 'Electric Nebula Corridor', roadAsset: 'assets/roads/road_17_plasma_nebula.webp',   bossId: 'boss_16_storm_leviathan', hpScale: 196.93, warningSec: 0.94, targetMeters: 11100, stageClearBonus: 154, ambientTint: 'rgba(34, 211, 238, 0.09)' },
    { chapter: 18, nameAr: '\u0645\u0642\u0628\u0631\u0629 \u0627\u0644\u0633\u0641\u0646 \u0627\u0644\u0645\u062f\u0627\u0631\u064a\u0629',           nameEn: 'Orbital Ship Graveyard',   roadAsset: 'assets/roads/road_18_ship_graveyard.webp',  bossId: 'boss_17_void_reaper',     hpScale: 222.65, warningSec: 0.93, targetMeters: 11200, stageClearBonus: 162, ambientTint: 'rgba(168, 85, 247, 0.08)' },
    { chapter: 19, nameAr: '\u062c\u0633\u0631 \u0627\u0644\u0634\u0645\u0633 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a\u0629',           nameEn: 'Artificial Sun Bridge',    roadAsset: 'assets/roads/road_19_solar_bridge.webp',    bossId: 'boss_18_solar_colossus',  hpScale: 249.9, warningSec: 0.92, targetMeters: 11300, stageClearBonus: 170, ambientTint: 'rgba(245, 158, 11, 0.09)' },
    { chapter: 20, nameAr: '\u0623\u0641\u0642 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f',                                       nameEn: 'Black Hole Horizon',       roadAsset: 'assets/roads/road_20_black_hole.webp',      bossId: 'boss_19_chrono_behemoth', hpScale: 281.2, warningSec: 0.91, targetMeters: 11400, stageClearBonus: 178, ambientTint: 'rgba(56, 189, 248, 0.09)' },
    { chapter: 21, nameAr: '\u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0643\u0631\u064a\u0633\u062a\u0627\u0644 \u0627\u0644\u0643\u0645\u0651\u064a', nameEn: 'Quantum Crystal Gate', roadAsset: 'assets/roads/road_21_quantum_crystal.webp', bossId: 'boss_20_quantum_prism',   hpScale: 316.2, warningSec: 0.90, targetMeters: 11500, stageClearBonus: 186, ambientTint: 'rgba(232, 121, 249, 0.09)' },
    { chapter: 22, nameAr: '\u0645\u0635\u0646\u0639 \u0627\u0644\u0627\u0633\u062a\u0646\u0633\u0627\u062e \u0627\u0644\u062d\u062f\u064a\u062f\u064a', nameEn: 'Iron Cloning Foundry', roadAsset: 'assets/roads/road_22_iron_cloning.webp',    bossId: 'boss_21_iron_matriarch',  hpScale: 354.82, warningSec: 0.89, targetMeters: 11600, stageClearBonus: 194, ambientTint: 'rgba(239, 68, 68, 0.09)' },
    { chapter: 23, nameAr: '\u0645\u0645\u0631 \u0627\u0644\u0628\u0639\u062f \u0627\u0644\u0645\u0642\u0644\u0648\u0628',                               nameEn: 'Inverted Dimension Road',  roadAsset: 'assets/roads/road_23_inverted_dim.webp',    bossId: 'boss_22_rift_phantom',    hpScale: 397.5, warningSec: 0.88, targetMeters: 11700, stageClearBonus: 202, ambientTint: 'rgba(168, 85, 247, 0.10)' },
    { chapter: 24, nameAr: '\u0627\u0644\u062c\u0633\u0631 \u0627\u0644\u0645\u0644\u0643\u064a \u0644\u0644\u0639\u0627\u0635\u0641\u0629',           nameEn: 'Royal Storm Bridge',       roadAsset: 'assets/roads/road_24_royal_storm.webp',     bossId: 'boss_23_twin_wardens',    hpScale: 445.45, warningSec: 0.87, targetMeters: 11800, stageClearBonus: 210, ambientTint: 'rgba(250, 204, 21, 0.09)' },
    { chapter: 25, nameAr: '\u0639\u0631\u0634 \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0623\u0628\u062f\u064a',                                       nameEn: 'Throne of the Eternal Rift', roadAsset: 'assets/roads/road_25_rift_throne.webp',   bossId: 'boss_24_rift_emperor',    hpScale: 501.6, warningSec: 0.86, targetMeters: 12000, stageClearBonus: 225, ambientTint: 'rgba(250, 204, 21, 0.11)' }
  ];
  for (const ch of chapters) IE_REGISTRY.registerChapter(ch);
}


// ============================================================================
// v2.5.7 (#242): Elemental & Tactical Equipment Synergies (Build Craft)
// ============================================================================
export function computeActiveSynergies(loadout = {}) {
  const car = loadout?.car || null;
  const pri = loadout?.primary || null;
  const side = loadout?.side || null;
  const arm = loadout?.armor || null;
  const drn = loadout?.drone || null;
  const fams = new Set();
  const projs = [pri, side, drn].filter(Boolean);
  for (const it of projs) {
    const pf = getWeaponProfile(it);
    if (pf?.fam) fams.add(pf.fam);
    if (pf?.mode === 'laser') fams.add('laser');
    if (pf?.burn) fams.add('incendiary');
    if (pf?.slow > 0) fams.add('cryo');
    if (pf?.chain > 0) fams.add('volt');
  }
  if (car) {
    const oc = getCarOverchargeProfile(car);
    if (oc?.fam) fams.add(oc.fam);
  }
  const active = [];
  if (fams.has('cryo') && fams.has('volt')) {
    active.push({
      id: 'thermal_shock',
      icon: '\u2744\u26a1',
      color: '#38bdf8',
      nameAr: '\u0627\u0644\u0635\u062f\u0645\u0629 \u0627\u0644\u062d\u0631\u0627\u0631\u064a\u0629',
      nameEn: 'Thermal Shock',
      descAr: '+25% \u0636\u0631\u0631 \u0635\u0627\u0639\u0642\u0629 \u0636\u062f \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0627\u0644\u0645\u062c\u0645\u0651\u062f\u064a\u0646',
      descEn: '+25% Volt dmg vs chilled foes',
      voltSlowMult: 1.25
    });
  }
  if (fams.has('incendiary') && fams.has('laser')) {
    active.push({
      id: 'meltdown_laser',
      icon: '\ud83d\udd25\u26a1',
      color: '#fb923c',
      nameAr: '\u0627\u0644\u062d\u0631\u0642 \u0648\u0627\u0644\u0627\u062e\u062a\u0631\u0627\u0642',
      nameEn: 'Meltdown Pierce',
      descAr: '+25% \u0636\u0631\u0631 \u0644\u064a\u0632\u0631 \u0636\u062f \u0627\u0644\u0623\u0647\u062f\u0627\u0641 \u0627\u0644\u0645\u0634\u062a\u0639\u0644\u0629',
      descEn: '+25% Laser dmg vs burning foes',
      laserBurnMult: 1.25
    });
  }
  const heavyCar = Boolean(car && ((car.stats?.baseHp || 0) >= 184 || car.tier === 'vip' || car.tier === 'leg' || car.tier === 'mythic'));
  const heavyArm = Boolean(arm && ((arm.stats?.hazardResist || 0) >= 0.11 || arm.tier === 'vip' || arm.tier === 'leg' || arm.tier === 'mythic'));
  if (heavyCar && heavyArm) {
    active.push({
      id: 'juggernaut_pulse',
      icon: '\ud83d\udee1\u26a1',
      color: '#a855f7',
      nameAr: '\u0627\u0644\u0645\u062f\u0631\u0651\u0639\u0629 \u0627\u0644\u0643\u0627\u0633\u062d\u0629',
      nameEn: 'Juggernaut Pulse',
      descAr: '\u0646\u0628\u0636\u0629 \u062f\u0641\u0627\u0639\u064a\u0629 \u062a\u0645\u062d\u0648 \u0627\u0644\u0631\u0635\u0627\u0635 \u0639\u0646\u062f \u0627\u0644\u0625\u0635\u0627\u0628\u0629',
      descEn: 'Shockwave clears bullets on hit (6s CD)',
      pulseRadius: 4.6,
      pulseCdSec: 6
    });
  }
  return {
    list: active,
    hasThermalShock: active.some((x) => x.id === 'thermal_shock'),
    hasMeltdownLaser: active.some((x) => x.id === 'meltdown_laser'),
    hasJuggernautPulse: active.some((x) => x.id === 'juggernaut_pulse'),
    voltSlowMult: active.some((x) => x.id === 'thermal_shock') ? 1.25 : 1.0,
    laserBurnMult: active.some((x) => x.id === 'meltdown_laser') ? 1.25 : 1.0
  };
}
