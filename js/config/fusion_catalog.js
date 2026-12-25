// Infinite Evolution v4.9.7 — Sovereign (Mythic) Fusion Catalog, Hard Shards Economy & Coin Shop
export const FUSION_REFUND_RATE = 0.80;

export const MYTHIC_SHARD_PACKS = Object.freeze([
  { id: 'shard_p1',  shards: 1,  costCoins: 450,   tagAr: 'شظية مفردة',   tagEn: 'Single Shard' },
  { id: 'shard_p5',  shards: 5,  costCoins: 2150,  tagAr: 'حزمة نخبة',     tagEn: 'Elite Pack' },
  { id: 'shard_p15', shards: 15, costCoins: 6200,  tagAr: 'خزنة سيادية',   tagEn: 'Sovereign Vault' },
  { id: 'shard_p50', shards: 50, costCoins: 19500, tagAr: 'كنز الإمبراطور', tagEn: 'Emperor Hoard' }
]);

export const MYTHIC_ITEMS = Object.freeze({
  car_myth_01: {
    id: 'car_myth_01', slot: 'car', tier: 'mythic', grade: 'T1', index: 1,
    nameAr: 'ساحق النيون الهجين', nameEn: 'Hybrid Neon Crusher',
    asset: 'assets/items/mythic/car_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'شفرات نيون مزدوجة + قوس صاعق يمسح مسارين',
    perkEn: 'Twin Neon Blades + Dual-Lane Lightning Arc',
    stats: { baseHp: 340, speed: 1.52, nitroCap: 155 }
  },
  car_myth_02: {
    id: 'car_myth_02', slot: 'car', tier: 'mythic', grade: 'T3', index: 2,
    nameAr: 'تيتان أوميغا النفاث', nameEn: 'Omega Hover-Titan',
    asset: 'assets/items/mythic/car_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cosmic_omega', basePatternId: 98,
    perkAr: 'روبوت نفاث مدرّع + شعاع صدر كوني يمحو الرصاص',
    perkEn: 'Armored Hover-Mech + Cosmic Chest Beam Wipe',
    stats: { baseHp: 460, speed: 1.38, nitroCap: 165 }
  },
  wpn_pri_myth_01: {
    id: 'wpn_pri_myth_01', slot: 'primary', tier: 'mythic', grade: 'T1', index: 1,
    nameAr: 'مدفع الصقيع الحارق', nameEn: 'Cryo-Magma Dual Cannon',
    asset: 'assets/items/mythic/wpn_pri_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cryo', basePatternId: 28,
    perkAr: 'رمح صقيع يبطّئ + قذيفة صهارة تفجّر صدمة حرارية',
    perkEn: 'Cryo Lance Slow + Magma Thermal Shock Burst',
    stats: { damage: 118, fireRate: 5.4, projSpeed: 980 }
  },
  wpn_pri_myth_02: {
    id: 'wpn_pri_myth_02', slot: 'primary', tier: 'mythic', grade: 'T3', index: 2,
    nameAr: 'مُبيد السوبرنوفا الكمّي', nameEn: 'Quantum Supernova Siege',
    asset: 'assets/items/mythic/wpn_pri_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'void', basePatternId: 88,
    perkAr: 'نواة ثقب أسود تجذب الأعداء وتمسح الرصاص بـ 4 نبضات',
    perkEn: 'Blackhole Vortex Pull + Bullet Wipe + 4-Pulse Burst',
    stats: { damage: 168, fireRate: 4.9, projSpeed: 1040 }
  },
  wpn_side_myth_01: {
    id: 'wpn_side_myth_01', slot: 'side', tier: 'mythic', grade: 'T2', index: 1,
    nameAr: 'أجنحة البرق العنقودية', nameEn: 'Cluster Volt Wings',
    asset: 'assets/items/mythic/wpn_side_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'صواريخ عنقودية تتشظى لصواعق متسلسلة على 4 أهداف',
    perkEn: 'Cluster Missiles -> 4-Target Chain Lightning',
    stats: { damage: 96, fireRate: 2.8, projSpeed: 920, homing: true }
  },
  wpn_side_myth_02: {
    id: 'wpn_side_myth_02', slot: 'side', tier: 'mythic', grade: 'T3', index: 2,
    nameAr: 'سرب الفينيق الخالد', nameEn: 'Immortal Phoenix Swarm',
    asset: 'assets/items/mythic/wpn_side_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'incendiary', basePatternId: 18,
    perkAr: 'شفرات فينيق نارية مرتدة تخترق وتزيد شحن التوربو',
    perkEn: 'Ricochet Phoenix Blades + Turbo Surge Boost',
    stats: { damage: 132, fireRate: 3.1, projSpeed: 960, homing: true }
  },
  drn_myth_01: {
    id: 'drn_myth_01', slot: 'drone', tier: 'mythic', grade: 'T2', index: 1,
    nameAr: 'درون التوأم الصاعق', nameEn: 'Twin Volt Drone',
    asset: 'assets/items/mythic/drn_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'توأم صاعق يعترض 85% من الرصاص بقوس كهربائي',
    perkEn: 'Twin Volt Pods + 85% Bullet Intercept Arc',
    stats: { damage: 88, fireRate: 3.4, projSpeed: 1020, interceptChance: 0.85 }
  },
  arm_myth_01: {
    id: 'arm_myth_01', slot: 'armor', tier: 'mythic', grade: 'T2', index: 1,
    nameAr: 'درع الصدع المتفاعل', nameEn: 'Reactive Rift Aegis',
    asset: 'assets/items/mythic/arm_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'plasma', basePatternId: 58,
    perkAr: 'قبة صدع سداسية تمتص 75% وتعكس موجة طاقة كل 14ث',
    perkEn: 'Hex Rift Dome: 75% Absorb + 14s Shockwave',
    stats: { maxHp: 390, regenPerSec: 0, hazardResist: 0.24 }
  }
});

export const MYTHIC_OVERCHARGE_PROFILES = Object.freeze({
  car_myth_01: {
    fam: 'volt', ocKey: 'oc_myth_01_neon_twin', subSpr: 'proj_myth_twin_arc',
    pat: 'myth_neon_twin', col: '#38bdf8',
    nameAr: 'توأم الشفق النيوني', nameEn: 'SOVEREIGN Twin Neon Blades',
    perkAr: 'سيادي: شفرتان متقاطعتان + صاعقة مزدوجة + محو رصاص',
    perkEn: 'SOVEREIGN: Dual Crossing Blades + Volt Arc + Bullet Wipe'
  },
  car_myth_02: {
    fam: 'cosmic_omega', ocKey: 'oc_myth_02_titan_core', subSpr: 'proj_myth_quantum_orb',
    pat: 'myth_titan_core', col: '#facc15',
    nameAr: 'شعاع نواة الصدر الكوني', nameEn: 'SOVEREIGN Titan Core Beam',
    perkAr: 'سيادي: شعاع صدر كوني عريض + محو رصاص + موجة سوبرنوفا',
    perkEn: 'SOVEREIGN: Wide Chest Beam + Full Bullet Wipe + Supernova'
  }
});

export const MYTHIC_WEAPON_PROFILES = Object.freeze({
  wpn_pri_myth_01: {
    fam: 'cryo', spr: 'proj_myth_cryo_lance', altSpr: 'proj_myth_magma_slug',
    cad: 'balanced', col: '#38bdf8', mode: 'projectile',
    burn: true, slow: 0.40, pierce: 2, critChance: 0.28, splash: 2.2, armorBreak: 1.25,
    perkAr: 'تبديل تلقائي بين صقيع مبطّئ وصهارة حارقة (+صدمة حرارية)',
    perkEn: 'Alternates Cryo Lance & Magma Slug (Thermal Shock)'
  },
  wpn_pri_myth_02: {
    fam: 'void', spr: 'proj_myth_quantum_orb',
    cad: 'heavy', col: '#a855f7', mode: 'projectile',
    pull: true, expand: true, pierce: 4, critChance: 0.36, splash: 4.8, split: 4, armorBreak: 1.35, clearBullets: true,
    perkAr: 'نواة ثقب أسود تجذب الأعداء وتتشظى لـ 4 نبضات سوبرنوفا',
    perkEn: 'Blackhole Singularity Pull + 4-Shard Supernova Detonation'
  },
  wpn_side_myth_01: {
    fam: 'volt', spr: 'proj_myth_volt_cluster',
    cad: 'balanced', col: '#38bdf8', mode: 'projectile',
    homing: true, chain: 4, split: 3, splash: 2.6, critChance: 0.25,
    perkAr: 'صواريخ عنقودية تنشطر وتصعق 4 أهداف متسلسلة',
    perkEn: 'Homing Cluster Missiles -> 4-Target Chain Lightning'
  },
  wpn_side_myth_02: {
    fam: 'incendiary', spr: 'proj_myth_phoenix_blade',
    cad: 'balanced', col: '#fb923c', mode: 'projectile',
    homing: true, ricochet: true, pierce: 2, burn: true, critChance: 0.32, splash: 2.8, clearBullets: true,
    perkAr: 'شفرات فينيق نارية مرتدة تخترق وتمسح الرصاص',
    perkEn: 'Ricochet Piercing Phoenix Blades + Burn + Bullet Wipe'
  },
  drn_myth_01: {
    fam: 'volt', spr: 'proj_myth_twin_arc',
    cad: 'rapid', col: '#38bdf8', mode: 'projectile',
    chain: 3, pierce: 2, critChance: 0.24, droneRole: 'interceptor',
    perkAr: 'أقواس برق توأم تعترض 85% من رصاص الأعداء',
    perkEn: 'Dual Volt Arcs + 85% Enemy Bullet Interception'
  }
});

export const MYTHIC_FUSION_RECIPES = Object.freeze([
  {
    id: 'recipe_car_myth_01', outputId: 'car_myth_01', slot: 'car', grade: 'T1',
    gradeLabelAr: 'مبتدئ (T1)', gradeLabelEn: 'Starter (T1)',
    costCoins: 3500, shardsRequired: 20,
    slotsReq: [
      { labelAr: 'مركبة قياسية Lv.15+', labelEn: 'STD Car Lv.15+', slot: 'car', minTier: 'std', minLevel: 15 },
      { labelAr: 'مركبة قياسية Lv.15+', labelEn: 'STD Car Lv.15+', slot: 'car', minTier: 'std', minLevel: 15 }
    ],
    perkAr: 'شفرات نيون مزدوجة + قوس صاعق يمسح مسارين',
    perkEn: 'Twin Neon Blades + Dual-Lane Lightning Arc'
  },
  {
    id: 'recipe_wpn_pri_myth_01', outputId: 'wpn_pri_myth_01', slot: 'primary', grade: 'T1',
    gradeLabelAr: 'مبتدئ (T1)', gradeLabelEn: 'Starter (T1)',
    costCoins: 3000, shardsRequired: 20,
    slotsReq: [
      { labelAr: 'سلاح أساسي Lv.15+', labelEn: 'Primary Lv.15+', slot: 'primary', minTier: 'std', minLevel: 15 },
      { labelAr: 'سلاح أساسي Lv.15+', labelEn: 'Primary Lv.15+', slot: 'primary', minTier: 'std', minLevel: 15 }
    ],
    perkAr: 'رمح صقيع يبطّئ + قذيفة صهارة تفجّر صدمة حرارية',
    perkEn: 'Cryo Lance Slow + Magma Thermal Shock Burst'
  },
  {
    id: 'recipe_wpn_side_myth_01', outputId: 'wpn_side_myth_01', slot: 'side', grade: 'T2',
    gradeLabelAr: 'متوسط (T2)', gradeLabelEn: 'Adept (T2)',
    costCoins: 6500, shardsRequired: 45,
    slotsReq: [
      { labelAr: 'سلاح جانبي VIP/أسطوري Lv.20+', labelEn: 'Side VIP/LEG Lv.20+', slot: 'side', minTier: 'vip', minLevel: 20 },
      { labelAr: 'سلاح جانبي Lv.20+', labelEn: 'Side Lv.20+', slot: 'side', minTier: 'std', minLevel: 20 }
    ],
    perkAr: 'صواريخ عنقودية تتشظى لصواعق متسلسلة على 4 أهداف',
    perkEn: 'Cluster Missiles -> 4-Target Chain Lightning'
  },
  {
    id: 'recipe_drn_myth_01', outputId: 'drn_myth_01', slot: 'drone', grade: 'T2',
    gradeLabelAr: 'متوسط (T2)', gradeLabelEn: 'Adept (T2)',
    costCoins: 6500, shardsRequired: 45,
    slotsReq: [
      { labelAr: 'درون VIP/أسطوري Lv.20+', labelEn: 'Drone VIP/LEG Lv.20+', slot: 'drone', minTier: 'vip', minLevel: 20 },
      { labelAr: 'درون Lv.20+', labelEn: 'Drone Lv.20+', slot: 'drone', minTier: 'std', minLevel: 20 }
    ],
    perkAr: 'توأم صاعق يعترض 85% من الرصاص بقوس كهربائي',
    perkEn: 'Twin Volt Pods + 85% Bullet Intercept Arc'
  },
  {
    id: 'recipe_arm_myth_01', outputId: 'arm_myth_01', slot: 'armor', grade: 'T2',
    gradeLabelAr: 'متوسط (T2)', gradeLabelEn: 'Adept (T2)',
    costCoins: 5500, shardsRequired: 40,
    slotsReq: [
      { labelAr: 'درع VIP/أسطوري Lv.20+', labelEn: 'Armor VIP/LEG Lv.20+', slot: 'armor', minTier: 'vip', minLevel: 20 },
      { labelAr: 'درع Lv.20+', labelEn: 'Armor Lv.20+', slot: 'armor', minTier: 'std', minLevel: 20 }
    ],
    perkAr: 'قبة صدع سداسية تمتص 75% وتعكس موجة طاقة كل 14ث',
    perkEn: 'Hex Rift Dome: 75% Absorb + 14s Shockwave'
  },
  {
    id: 'recipe_car_myth_02', outputId: 'car_myth_02', slot: 'car', grade: 'T3',
    gradeLabelAr: 'قمة (T3)', gradeLabelEn: 'Apex (T3)',
    costCoins: 15000, shardsRequired: 95,
    slotsReq: [
      { labelAr: 'مركبة أسطورية Lv.25+', labelEn: 'LEG Car Lv.25+', slot: 'car', minTier: 'leg', minLevel: 25 },
      { labelAr: 'مركبة VIP/أسطورية Lv.25+', labelEn: 'VIP/LEG Car Lv.25+', slot: 'car', minTier: 'vip', minLevel: 25 }
    ],
    perkAr: 'روبوت نفاث مدرّع + شعاع صدر كوني يمحو الرصاص',
    perkEn: 'Armored Hover-Mech + Cosmic Chest Beam Wipe'
  },
  {
    id: 'recipe_wpn_pri_myth_02', outputId: 'wpn_pri_myth_02', slot: 'primary', grade: 'T3',
    gradeLabelAr: 'قمة (T3)', gradeLabelEn: 'Apex (T3)',
    costCoins: 14000, shardsRequired: 90,
    slotsReq: [
      { labelAr: 'سلاح أساسي أسطوري Lv.25+', labelEn: 'LEG Primary Lv.25+', slot: 'primary', minTier: 'leg', minLevel: 25 },
      { labelAr: 'سلاح أساسي VIP/أسطوري Lv.25+', labelEn: 'VIP/LEG Primary Lv.25+', slot: 'primary', minTier: 'vip', minLevel: 25 }
    ],
    perkAr: 'نواة ثقب أسود تجذب الأعداء وتفجّر 4 نبضات سوبرنوفا',
    perkEn: 'Blackhole Vortex Pull + 4-Pulse Supernova Detonation'
  },
  {
    id: 'recipe_wpn_side_myth_02', outputId: 'wpn_side_myth_02', slot: 'side', grade: 'T3',
    gradeLabelAr: 'قمة (T3)', gradeLabelEn: 'Apex (T3)',
    costCoins: 13500, shardsRequired: 90,
    slotsReq: [
      { labelAr: 'سلاح جانبي أسطوري Lv.25+', labelEn: 'LEG Side Lv.25+', slot: 'side', minTier: 'leg', minLevel: 25 },
      { labelAr: 'سلاح جانبي VIP/أسطوري Lv.25+', labelEn: 'VIP/LEG Side Lv.25+', slot: 'side', minTier: 'vip', minLevel: 25 }
    ],
    perkAr: 'شفرات فينيق نارية مرتدة تخترق وتزيد شحن التوربو',
    perkEn: 'Ricochet Phoenix Blades + Turbo Surge Boost'
  }
]);

const TIER_RANK = { std: 1, vip: 2, leg: 3, mythic: 4 };

// v4.9.7: No free shards from normal Bonus Cards — strictly earned via hard endgame bosses, top crates, or coin shop!
export function getMythicShardsBalance(player) {
  if (!player) return 0;
  if (typeof player.mythicShards === 'number') return Math.max(0, Math.floor(player.mythicShards));
  if (typeof player.extensions?.mythicShards === 'number') return Math.max(0, Math.floor(player.extensions.mythicShards));
  return 0;
}

export function isItemEligibleForReq(itemDef, ownedEntry, req) {
  if (!itemDef || !ownedEntry || !req) return false;
  if (itemDef.slot !== req.slot) return false;
  if ((ownedEntry.level || 1) < (req.minLevel || 1)) return false;
  return (TIER_RANK[itemDef.tier] || 0) >= (TIER_RANK[req.minTier] || 0);
}

export function computeFusionRefund(ownedMap, sacrificeIds = []) {
  let totalSpent = 0;
  for (const id of sacrificeIds) {
    const own = ownedMap?.[id];
    if (own) totalSpent += Math.max(0, Math.floor(Number(own.spentCoins || 0)));
  }
  return Math.floor(totalSpent * FUSION_REFUND_RATE);
}
