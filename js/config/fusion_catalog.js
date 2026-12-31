// Infinite Evolution v5.0.0 — Full 27-Item Sovereign Expansion & 5-Tier Fusion Ladder (T1..T5)
export const FUSION_REFUND_RATE = 0.80;

export const MYTHIC_SHARD_PACKS = Object.freeze([
  { id: 'shard_p1',  shards: 1,  costCoins: 450,   tagAr: 'شظية مفردة',   tagEn: 'Single Shard' },
  { id: 'shard_p5',  shards: 5,  costCoins: 2150,  tagAr: 'حزمة نخبة',     tagEn: 'Elite Pack' },
  { id: 'shard_p15', shards: 15, costCoins: 6200,  tagAr: 'خزنة سيادية',   tagEn: 'Sovereign Vault' },
  { id: 'shard_p50', shards: 50, costCoins: 19500, tagAr: 'كنز الإمبراطور', tagEn: 'Emperor Hoard' }
]);

export const MYTHIC_ITEMS = Object.freeze({
  // === 5 SOVEREIGN CARS (T1 -> T5: Agility & Speed Apex) ===
  car_myth_01: {
    id: 'car_myth_01', slot: 'car', subType: 'car', tier: 'mythic', grade: 'T1', index: 1,
    nameAr: 'ساحق النيون الهجين', nameEn: 'Hybrid Neon Crusher',
    asset: 'assets/items/mythic/car_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'شفرات نيون مزدوجة + قوس صاعق يمسح مسارين',
    perkEn: 'Twin Neon Blades + Dual-Lane Lightning Arc',
    stats: { baseHp: 960, speed: 2.06, nitroCap: 165 }
  },
  car_myth_03: {
    id: 'car_myth_03', slot: 'car', subType: 'car', tier: 'mythic', grade: 'T2', index: 2,
    nameAr: 'عاصفة الصقيع المدرعة', nameEn: 'Armored Frost Storm',
    asset: 'assets/items/mythic/car_myth_03.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cryo', basePatternId: 28,
    perkAr: 'موجة تجميد كاسحة تبطّئ الأعداء 45% وتمحو الرصاص',
    perkEn: 'Cryo Tidal Wave: 45% Slow + Bullet Wipe',
    stats: { baseHp: 1070, speed: 2.1, nitroCap: 172 }
  },
  car_myth_04: {
    id: 'car_myth_04', slot: 'car', subType: 'car', tier: 'mythic', grade: 'T3', index: 3,
    nameAr: 'شبح البلازما الفائق', nameEn: 'Hyper Plasma Phantom',
    asset: 'assets/items/mythic/car_myth_04.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'plasma', basePatternId: 58,
    perkAr: 'شفرتا بلازما متقاطعتان عاليتا الاختراق مع شحن توربو',
    perkEn: 'Crossing Plasma Blades + High Pierce & Turbo Surge',
    stats: { baseHp: 1185, speed: 2.14, nitroCap: 178 }
  },
  car_myth_05: {
    id: 'car_myth_05', slot: 'car', subType: 'car', tier: 'mythic', grade: 'T4', index: 4,
    nameAr: 'تنين الصهارة الذهبي', nameEn: 'Golden Magma Dragon',
    asset: 'assets/items/mythic/car_myth_05.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'incendiary', basePatternId: 18,
    perkAr: 'زئير تنين ناري ثلاثي المسارات مع انفجارات احتراق متتابعة',
    perkEn: 'Triple-Lane Dragon Flame Roar + Chain Burn Blasts',
    stats: { baseHp: 1300, speed: 2.18, nitroCap: 185 }
  },
  car_myth_06: {
    id: 'car_myth_06', slot: 'car', subType: 'car', tier: 'mythic', grade: 'T5', index: 5,
    nameAr: 'إمبراطور السديم الخالد', nameEn: 'Immortal Nebula Emperor',
    asset: 'assets/items/mythic/car_myth_06.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cosmic_omega', basePatternId: 98,
    perkAr: 'عاصفة أجنحة كونية شاملة + محو كامل للرصاص وشحن فوري',
    perkEn: 'Celestial Wing Storm + Full Bullet Wipe & Instant Surge',
    stats: { baseHp: 1420, speed: 2.22, nitroCap: 195 }
  },

  // === 5 SOVEREIGN COMBAT MECHS (T1 -> T5: Heavy Armor & Chest/Shoulder Cannons) ===
  mech_myth_01: {
    id: 'mech_myth_01', slot: 'car', subType: 'mech', tier: 'mythic', grade: 'T1', index: 11,
    nameAr: '🤖 حارس الفولاذ الصاعق', nameEn: '🤖 Volt Steel Guardian',
    asset: 'assets/items/mythic/mech_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'روبوت قتالي: نبضة EMP واسعة تشلّ الأبراج وتمسح المقذوفات',
    perkEn: 'Combat Mech: Wide EMP Pulse disables turrets & wipes bullets',
    stats: { baseHp: 1090, speed: 1.72, nitroCap: 165 }
  },
  mech_myth_02: {
    id: 'mech_myth_02', slot: 'car', subType: 'mech', tier: 'mythic', grade: 'T2', index: 12,
    nameAr: '🤖 عملاق الجليد الحربي', nameEn: '🤖 Cryo War Colossus',
    asset: 'assets/items/mythic/mech_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cryo', basePatternId: 28,
    perkAr: 'روبوت ثقيل: وابل صواريخ جليدية كتفية تجمّد الزعماء وتضاعف الحرج',
    perkEn: 'Heavy Mech: Shoulder Cryo Salvo freezes bosses & boosts Crit',
    stats: { baseHp: 1220, speed: 1.76, nitroCap: 172 }
  },
  mech_myth_03: {
    id: 'mech_myth_03', slot: 'car', subType: 'mech', tier: 'mythic', grade: 'T3', index: 13,
    nameAr: '🤖 فارس الفراغ النفاث', nameEn: '🤖 Void Jet Knight',
    asset: 'assets/items/mythic/mech_myth_03.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'void', basePatternId: 88,
    perkAr: 'روبوت نفاث: هلال فراغ دوّار يمزق الدروع ويمتص المقذوفات',
    perkEn: 'Jet Mech: Spinning Void Crescent shreds armor & absorbs shots',
    stats: { baseHp: 1350, speed: 1.8, nitroCap: 180 }
  },
  mech_myth_04: {
    id: 'mech_myth_04', slot: 'car', subType: 'mech', tier: 'mythic', grade: 'T4', index: 14,
    nameAr: '🤖 جبار السوبرنوفا المدرّع', nameEn: '🤖 Armored Supernova Juggernaut',
    asset: 'assets/items/mythic/mech_myth_04.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'incendiary', basePatternId: 18,
    perkAr: 'روبوت مدرّع: مدفعا كتف حراريان + موجة شمسية تكسر درع الزعيم 35%',
    perkEn: 'Apex Mech: Twin Thermal Shoulder Cannons + 35% Boss Armor Break',
    stats: { baseHp: 1485, speed: 1.84, nitroCap: 188 }
  },
  car_myth_02: {
    id: 'car_myth_02', slot: 'car', subType: 'mech', tier: 'mythic', grade: 'T5', index: 15,
    nameAr: '🤖 تيتان أوميغا النفاث', nameEn: '🤖 Omega Hover-Titan',
    asset: 'assets/items/mythic/car_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cosmic_omega', basePatternId: 98,
    perkAr: 'قمة الروبوتات: شعاع نواة الصدر الكوني + محو شامل للرصاص + سوبرنوفا',
    perkEn: 'Apex Mech: Cosmic Chest Beam + Full Bullet Wipe + Supernova',
    stats: { baseHp: 1620, speed: 1.88, nitroCap: 198 }
  },

  // === 5 SOVEREIGN PRIMARY WEAPONS (T1 -> T5) ===
  wpn_pri_myth_01: {
    id: 'wpn_pri_myth_01', slot: 'primary', tier: 'mythic', grade: 'T1', index: 1,
    nameAr: 'مدفع الصقيع الحارق', nameEn: 'Cryo-Magma Dual Cannon',
    asset: 'assets/items/mythic/wpn_pri_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cryo', basePatternId: 28,
    perkAr: 'رمح صقيع يبطّئ + قذيفة صهارة تفجّر صدمة حرارية',
    perkEn: 'Cryo Lance Slow + Magma Thermal Shock Burst',
    stats: { damage: 380, fireRate: 5.4, projSpeed: 980 }
  },
  wpn_pri_myth_03: {
    id: 'wpn_pri_myth_03', slot: 'primary', tier: 'mythic', grade: 'T2', index: 2,
    nameAr: 'قناص البرق المزدوج', nameEn: 'Twin Volt Rail-Sniper',
    asset: 'assets/items/mythic/wpn_pri_myth_03.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'رماح كهرومغناطيسية خارقة تتسلسل صاعقياً على 4 أهداف',
    perkEn: 'Piercing Railgun Lances -> 4-Target Chain Lightning',
    stats: { damage: 435, fireRate: 5.2, projSpeed: 1080 }
  },
  wpn_pri_myth_04: {
    id: 'wpn_pri_myth_04', slot: 'primary', tier: 'mythic', grade: 'T3', index: 3,
    nameAr: 'مدفع السمّ البلازمي', nameEn: 'Bio-Plasma Acid Cannon',
    asset: 'assets/items/mythic/wpn_pri_myth_04.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'bio_acid', basePatternId: 68,
    perkAr: 'رشاش بلازما حمضية يذيب دروع الزعماء بضرر متراكم +30%',
    perkEn: 'Corrosive Bio-Plasma Rotary melting Boss Armor +30%',
    stats: { damage: 451, fireRate: 5.5, projSpeed: 990 }
  },
  wpn_pri_myth_05: {
    id: 'wpn_pri_myth_05', slot: 'primary', tier: 'mythic', grade: 'T4', index: 4,
    nameAr: 'منشار الفينيق الشمسي', nameEn: 'Solar Phoenix Saw-Launcher',
    asset: 'assets/items/mythic/wpn_pri_myth_05.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'incendiary', basePatternId: 18,
    perkAr: 'أقراص لهب عملاقة ترتد بين الحواف وتخترق وتمسح الرصاص',
    perkEn: 'Ricochet Solar Sawblades: Pierce + Burn + Bullet Wipe',
    stats: { damage: 531, fireRate: 5.1, projSpeed: 960 }
  },
  wpn_pri_myth_02: {
    id: 'wpn_pri_myth_02', slot: 'primary', tier: 'mythic', grade: 'T5', index: 5,
    nameAr: 'مُبيد السوبرنوفا الكمّي', nameEn: 'Quantum Supernova Siege',
    asset: 'assets/items/mythic/wpn_pri_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'void', basePatternId: 88,
    perkAr: 'نواة ثقب أسود تجذب الأعداء وتمسح الرصاص بـ 4 نبضات سوبرنوفا',
    perkEn: 'Blackhole Vortex Pull + Bullet Wipe + 4-Pulse Supernova',
    stats: { damage: 590, fireRate: 5.0, projSpeed: 1060 }
  },

  // === 5 SOVEREIGN DRONES (T1 -> T5) ===
  drn_myth_01: {
    id: 'drn_myth_01', slot: 'drone', tier: 'mythic', grade: 'T1', index: 1,
    nameAr: 'درون التوأم الصاعق', nameEn: 'Twin Volt Drone',
    asset: 'assets/items/mythic/drn_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'توأم صاعق يعترض 78% من الرصاص بقوس كهربائي متسلسل',
    perkEn: 'Twin Volt Pods + 78% Bullet Intercept Chain Arc',
    stats: { damage: 265, fireRate: 3.4, projSpeed: 1020, interceptChance: 0.78 }
  },
  drn_myth_02: {
    id: 'drn_myth_02', slot: 'drone', tier: 'mythic', grade: 'T2', index: 2,
    nameAr: 'درون الصقيع الحارس', nameEn: 'Cryo Sentinel Drone',
    asset: 'assets/items/mythic/drn_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cryo', basePatternId: 28,
    perkAr: 'بلورات تجميد موجهة تبطّئ هجمات الزعماء وتعترض 82% من الرصاص',
    perkEn: 'Homing Cryo Crystals: Slow Bosses + 82% Intercept',
    stats: { damage: 283, fireRate: 3.5, projSpeed: 1040, interceptChance: 0.82 }
  },
  drn_myth_03: {
    id: 'drn_myth_03', slot: 'drone', tier: 'mythic', grade: 'T3', index: 3,
    nameAr: 'درون ليزر السديم', nameEn: 'Nebula Laser Drone',
    asset: 'assets/items/mythic/drn_myth_03.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'plasma', basePatternId: 58,
    perkAr: 'طيف ليزر مركّز يكسر درع الأبراج ويعترض 86% من المقذوفات',
    perkEn: 'Focused Nebula Beam: Armor Break + 86% Intercept',
    stats: { damage: 301, fireRate: 3.6, projSpeed: 1080, interceptChance: 0.86 }
  },
  drn_myth_04: {
    id: 'drn_myth_04', slot: 'drone', tier: 'mythic', grade: 'T4', index: 4,
    nameAr: 'درون الفينيق المزدوج', nameEn: 'Twin Phoenix Drone',
    asset: 'assets/items/mythic/drn_myth_04.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'incendiary', basePatternId: 18,
    perkAr: 'شفرات فينيق موجهة ترفع شحن الخارقة +18% وتعترض 90% من الرصاص',
    perkEn: 'Homing Phoenix Blades: +18% Ult Charge + 90% Intercept',
    stats: { damage: 319, fireRate: 3.7, projSpeed: 1060, interceptChance: 0.90 }
  },
  drn_myth_05: {
    id: 'drn_myth_05', slot: 'drone', tier: 'mythic', grade: 'T5', index: 5,
    nameAr: 'درون أوميغا السيادي', nameEn: 'Omega Sovereign Drone',
    asset: 'assets/items/mythic/drn_myth_05.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cosmic_omega', basePatternId: 98,
    perkAr: 'مدار كوني ثلاثي يعترض 95% من الرصاص ويطلق نبضات سوبرنوفا',
    perkEn: 'Tri-Pylon Cosmic Drone: 95% Intercept + Supernova Pulses',
    stats: { damage: 328, fireRate: 3.9, projSpeed: 1120, interceptChance: 0.95 }
  },

  // === 5 SOVEREIGN ARMORS (T1 -> T5, Strict NO Auto-Regen: regenPerSec = 0) ===
  arm_myth_01: {
    id: 'arm_myth_01', slot: 'armor', tier: 'mythic', grade: 'T1', index: 1,
    nameAr: 'درع الصدع المتفاعل', nameEn: 'Reactive Rift Aegis',
    asset: 'assets/items/mythic/arm_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'plasma', basePatternId: 58,
    perkAr: 'قبة صدع سداسية تمتص 75% وتعكس موجة طاقة كل 14ث',
    perkEn: 'Hex Rift Dome: 75% Absorb + 14s Shockwave',
    stats: { maxHp: 980, regenPerSec: 0, hazardResist: 0.58 }
  },
  arm_myth_02: {
    id: 'arm_myth_02', slot: 'armor', tier: 'mythic', grade: 'T2', index: 2,
    nameAr: 'درع الصقيع العاكس', nameEn: 'Reflective Frost Aegis',
    asset: 'assets/items/mythic/arm_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cryo', basePatternId: 28,
    perkAr: 'عند الإصابة يطلق حلقة تجميد تبطّئ الأعداء 40% (مقاومة 26%)',
    perkEn: 'Frost Nova Counter: 40% Enemy Slow + 26% Hazard Resist',
    stats: { maxHp: 1095, regenPerSec: 0, hazardResist: 0.61 }
  },
  arm_myth_03: {
    id: 'arm_myth_03', slot: 'armor', tier: 'mythic', grade: 'T3', index: 3,
    nameAr: 'درع البرق المغناطيسي', nameEn: 'Magnetic Volt Aegis',
    asset: 'assets/items/mythic/arm_myth_03.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'يحوّل 20% من الضرر الممتص إلى شحن للضربة الخارقة (مقاومة 30%)',
    perkEn: 'Converts 20% absorbed damage to Ult Charge + 30% Resist',
    stats: { maxHp: 1210, regenPerSec: 0, hazardResist: 0.64 }
  },
  arm_myth_04: {
    id: 'arm_myth_04', slot: 'armor', tier: 'mythic', grade: 'T4', index: 4,
    nameAr: 'درع الفينيق الناري', nameEn: 'Blazing Phoenix Aegis',
    asset: 'assets/items/mythic/arm_myth_04.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'incendiary', basePatternId: 18,
    perkAr: 'هالة فينيق تحرق الرصاص القريب + صمود لمرة واحدة (مقاومة 35%)',
    perkEn: 'Phoenix Bullet-Burn Aura + Last-Stand Shield (35% Resist)',
    stats: { maxHp: 1330, regenPerSec: 0, hazardResist: 0.67 }
  },
  arm_myth_05: {
    id: 'arm_myth_05', slot: 'armor', tier: 'mythic', grade: 'T5', index: 5,
    nameAr: 'درع التاج الإمبراطوري', nameEn: 'Imperial Crown Aegis',
    asset: 'assets/items/mythic/arm_myth_05.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cosmic_omega', basePatternId: 98,
    perkAr: 'قبة إمبراطورية مزدوجة تقلل ضرر الزعماء 30% وتمحو الرصاص كل 12ث',
    perkEn: 'Imperial Twin Dome: -30% Boss DMG + 12s Bullet Wipe (42% Resist)',
    stats: { maxHp: 1450, regenPerSec: 0, hazardResist: 0.7 }
  },

  // === 5 SOVEREIGN SIDE WINGS (Complete T1 -> T5 Ladder!) ===
  wpn_side_myth_03: {
    id: 'wpn_side_myth_03', slot: 'side', tier: 'mythic', grade: 'T1', index: 1,
    nameAr: 'أجنحة النيون القاطعة', nameEn: 'Neon Slicer Wings',
    asset: 'assets/items/mythic/wpn_side_myth_03.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'رشاشات بلازما نيونية سريعة تخترق صفين برمي متواصل',
    perkEn: 'Rapid Twin Neon Repeaters: 2x Pierce & High Fire Rate',
    stats: { damage: 285, fireRate: 3.3, projSpeed: 960, homing: false }
  },
  wpn_side_myth_04: {
    id: 'wpn_side_myth_04', slot: 'side', tier: 'mythic', grade: 'T2', index: 2,
    nameAr: 'قاذفات الصقيع الموجهة', nameEn: 'Homing Frost Launchers',
    asset: 'assets/items/mythic/wpn_side_myth_04.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'cryo', basePatternId: 28,
    perkAr: 'صواريخ جليدية تتعقب الأهداف وتبطّئ الأبراج والزعماء 35%',
    perkEn: 'Homing Cryo Micro-Missiles: 35% Slow + Frost Splash',
    stats: { damage: 335, fireRate: 3.1, projSpeed: 930, homing: true }
  },
  wpn_side_myth_01: {
    id: 'wpn_side_myth_01', slot: 'side', tier: 'mythic', grade: 'T3', index: 3,
    nameAr: 'أجنحة البرق العنقودية', nameEn: 'Cluster Volt Wings',
    asset: 'assets/items/mythic/wpn_side_myth_01.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'volt', basePatternId: 38,
    perkAr: 'صواريخ عنقودية تتشظى لصواعق متسلسلة على 4 أهداف',
    perkEn: 'Cluster Missiles -> 4-Target Chain Lightning',
    stats: { damage: 380, fireRate: 3.0, projSpeed: 940, homing: true }
  },
  wpn_side_myth_05: {
    id: 'wpn_side_myth_05', slot: 'side', tier: 'mythic', grade: 'T4', index: 4,
    nameAr: 'مدافع الفراغ المغناطيسية', nameEn: 'Magnetic Void Cannons',
    asset: 'assets/items/mythic/wpn_side_myth_05.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'void', basePatternId: 88,
    perkAr: 'كرات جاذبية تسحب الأعداء لمنتصف المسار وتكسر الدروع 25%',
    perkEn: 'Gravity Orbs: Pull Enemies Center + 25% Armor Shred',
    stats: { damage: 402, fireRate: 3.1, projSpeed: 950, homing: true }
  },
  wpn_side_myth_02: {
    id: 'wpn_side_myth_02', slot: 'side', tier: 'mythic', grade: 'T5', index: 5,
    nameAr: 'سرب الفينيق الخالد', nameEn: 'Immortal Phoenix Swarm',
    asset: 'assets/items/mythic/wpn_side_myth_02.webp',
    coinPrice: 0, directPriceSyp: 0, directPriceUsd: 0, allowCoins: false, allowDirect: false,
    vfxFamily: 'incendiary', basePatternId: 18,
    perkAr: 'شفرات فينيق نارية مرتدة تخترق وتزيد شحن التوربو',
    perkEn: 'Ricochet Phoenix Blades + Turbo Surge Boost',
    stats: { damage: 422, fireRate: 3.2, projSpeed: 980, homing: true }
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
  car_myth_03: {
    fam: 'cryo', ocKey: 'oc_myth_03_frost_storm', subSpr: 'proj_myth_cryo_lance',
    pat: 'myth_frost_storm', col: '#67e8f9',
    nameAr: 'تسونامي الصقيع السيادي', nameEn: 'SOVEREIGN Cryo Tidal Wave',
    perkAr: 'سيادي: موجة جليد عملاقة تبطّئ 45% وتمحو الرصاص',
    perkEn: 'SOVEREIGN: Wide Cryo Wave + 45% Freeze + Bullet Wipe'
  },
  car_myth_04: {
    fam: 'plasma', ocKey: 'oc_myth_04_plasma_phantom', subSpr: 'proj_myth_bio_plasma',
    pat: 'myth_plasma_phantom', col: '#e879f9',
    nameAr: 'شفرات الشبح البلازمية', nameEn: 'SOVEREIGN Phantom Plasma Blades',
    perkAr: 'سيادي: شفرتا بلازما متقاطعتان عاليتا الاختراق',
    perkEn: 'SOVEREIGN: Crossing Magenta Plasma Crescents + Pierce'
  },
  car_myth_05: {
    fam: 'incendiary', ocKey: 'oc_myth_05_magma_dragon', subSpr: 'proj_myth_magma_slug',
    pat: 'myth_magma_dragon', col: '#fb923c',
    nameAr: 'زئير التنين الذهبي', nameEn: 'SOVEREIGN Golden Dragon Roar',
    perkAr: 'سيادي: ثلاثية لهب التنين + انفجارات احتراق متسلسلة',
    perkEn: 'SOVEREIGN: Triple Dragon Fire Plumes + Burn Splash'
  },
  car_myth_06: {
    fam: 'cosmic_omega', ocKey: 'oc_myth_06_nebula_emperor', subSpr: 'proj_myth_quantum_orb',
    pat: 'myth_nebula_emperor', col: '#facc15',
    nameAr: 'أجنحة الإمبراطور الكونية', nameEn: 'SOVEREIGN Celestial Wing Storm',
    perkAr: 'سيادي قمة T5: عاصفة أجنحة سديمية + محو شامل للرصاص',
    perkEn: 'SOVEREIGN T5: Celestial Nebula Wings + Full Wipe'
  },
  mech_myth_01: {
    fam: 'volt', ocKey: 'oc_mech_01_volt_emp', subSpr: 'proj_myth_volt_rail',
    pat: 'myth_mech_emp', col: '#38bdf8',
    nameAr: 'نبضة الفولاذ الكهرومغناطيسية', nameEn: 'MECH Volt EMP Shockwave',
    perkAr: 'روبوت سيادي: نبضة EMP واسعة + صواعق شلّ الأبراج',
    perkEn: 'MECH: Wide EMP Shockwave + Turret Chain Stun'
  },
  mech_myth_02: {
    fam: 'cryo', ocKey: 'oc_myth_03_frost_storm', subSpr: 'proj_myth_cryo_lance',
    pat: 'myth_frost_storm', col: '#7dd3fc',
    nameAr: 'وابل الصقيع الكتفي', nameEn: 'MECH Shoulder Cryo Barrage',
    perkAr: 'روبوت سيادي: موجة جليد + وابل صواريخ كتفية مجمّدة',
    perkEn: 'MECH: Cryo Wave + Twin Shoulder Cryo Missiles'
  },
  mech_myth_03: {
    fam: 'void', ocKey: 'oc_mech_03_void_nova', subSpr: 'proj_myth_quantum_orb',
    pat: 'myth_mech_void_nova', col: '#a855f7',
    nameAr: 'هلال فراغ الفارس', nameEn: 'MECH Void Singularity Nova',
    perkAr: 'روبوت سيادي: هلال فراغ يمزق الدروع ويمتص الرصاص',
    perkEn: 'MECH: Void Singularity Wave + Armor Shred & Bullet Wipe'
  },
  mech_myth_04: {
    fam: 'incendiary', ocKey: 'oc_mech_03_void_nova', subSpr: 'proj_myth_solar_saw',
    pat: 'myth_magma_dragon', col: '#f59e0b',
    nameAr: 'سوبرنوفا الجبّار الحرارية', nameEn: 'MECH Solar Supernova Barrage',
    perkAr: 'روبوت سيادي: مدفعا كتف حراريان + موجة سوبرنوفا كاسرة للدرع',
    perkEn: 'MECH: Twin Thermal Cannons + Solar Armor-Break Nova'
  },
  car_myth_02: {
    fam: 'cosmic_omega', ocKey: 'oc_myth_02_titan_core', subSpr: 'proj_myth_quantum_orb',
    pat: 'myth_titan_core', col: '#facc15',
    nameAr: 'شعاع نواة الصدر الكوني', nameEn: 'SOVEREIGN Titan Core Beam',
    perkAr: 'قمة الروبوتات T5: شعاع صدر كوني عريض + محو رصاص + سوبرنوفا',
    perkEn: 'APEX MECH T5: Wide Chest Beam + Full Bullet Wipe + Supernova'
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
  wpn_pri_myth_03: {
    fam: 'volt', spr: 'proj_myth_volt_rail',
    cad: 'balanced', col: '#38bdf8', mode: 'projectile',
    pierce: 3, chain: 4, critChance: 0.32, splash: 2.4, armorBreak: 1.28,
    perkAr: 'رماح ريلغن صاعقة تخترق 3 أهداف وتتسلسل برقياً لـ 4 أعداء',
    perkEn: 'Railgun Lances: 3x Pierce + 4-Target Chain Lightning'
  },
  wpn_pri_myth_04: {
    fam: 'bio_acid', spr: 'proj_myth_bio_plasma',
    cad: 'rapid', col: '#4ade80', mode: 'projectile',
    acid: true, pierce: 2, critChance: 0.30, splash: 3.0, armorBreak: 1.35,
    perkAr: 'بلازما حمضية كثيفة تذيب درع الزعيم وتضاعف الضرر المتراكم',
    perkEn: 'Corrosive Bio-Plasma +35% Armor Melt & Splash'
  },
  wpn_pri_myth_05: {
    fam: 'incendiary', spr: 'proj_myth_solar_saw',
    cad: 'heavy', col: '#fb923c', mode: 'projectile',
    ricochet: true, pierce: 3, burn: true, critChance: 0.34, splash: 3.6, clearBullets: true,
    perkAr: 'أقراص فينيق شمسية ترتد بين الحواف وتحرق وتمحو الرصاص',
    perkEn: 'Ricochet Solar Sawblades + Burn + Bullet Wipe'
  },
  wpn_pri_myth_02: {
    fam: 'void', spr: 'proj_myth_quantum_orb',
    cad: 'heavy', col: '#a855f7', mode: 'projectile',
    pull: true, expand: true, pierce: 4, critChance: 0.38, splash: 4.8, split: 4, armorBreak: 1.40, clearBullets: true,
    perkAr: 'نواة ثقب أسود تجذب الأعداء وتتشظى لـ 4 نبضات سوبرنوفا',
    perkEn: 'Blackhole Singularity Pull + 4-Shard Supernova Detonation'
  },
  wpn_side_myth_03: {
    fam: 'volt', spr: 'proj_myth_neon_slicer',
    cad: 'rapid', col: '#38bdf8', mode: 'projectile',
    pierce: 2, critChance: 0.24, splash: 1.8,
    perkAr: 'شفرات نيون بلازمية سريعة تخترق صفين برمي متواصل',
    perkEn: 'Rapid Neon Slicer Bolts: 2x Pierce + High Fire Rate'
  },
  wpn_side_myth_04: {
    fam: 'cryo', spr: 'proj_myth_frost_missile',
    cad: 'balanced', col: '#67e8f9', mode: 'projectile',
    homing: true, slow: 0.35, splash: 2.4, critChance: 0.26,
    perkAr: 'صواريخ صقيع موجهة تبطّئ الأعداء والأبراج 35%',
    perkEn: 'Homing Cryo Missiles: 35% Slow + Frost Burst'
  },
  wpn_side_myth_05: {
    fam: 'void', spr: 'proj_myth_void_gravity',
    cad: 'heavy', col: '#a855f7', mode: 'projectile',
    homing: true, pull: true, pierce: 2, armorBreak: 1.25, splash: 3.2, critChance: 0.32,
    perkAr: 'كرات جاذبية تسحب الأعداء للمركز وتكسر دروعهم 25%',
    perkEn: 'Gravity Singularity Orbs: Center Pull + 25% Armor Break'
  },
  wpn_side_myth_01: {
    fam: 'volt', spr: 'proj_myth_volt_cluster',
    cad: 'balanced', col: '#38bdf8', mode: 'projectile',
    homing: true, chain: 4, split: 3, splash: 2.6, critChance: 0.28,
    perkAr: 'صواريخ عنقودية تنشطر وتصعق 4 أهداف متسلسلة',
    perkEn: 'Homing Cluster Missiles -> 4-Target Chain Lightning'
  },
  wpn_side_myth_02: {
    fam: 'incendiary', spr: 'proj_myth_phoenix_blade',
    cad: 'balanced', col: '#fb923c', mode: 'projectile',
    homing: true, ricochet: true, pierce: 2, burn: true, critChance: 0.34, splash: 2.8, clearBullets: true,
    perkAr: 'شفرات فينيق نارية مرتدة تخترق وتمسح الرصاص',
    perkEn: 'Ricochet Piercing Phoenix Blades + Burn + Bullet Wipe'
  },
  drn_myth_01: {
    fam: 'volt', spr: 'proj_myth_twin_arc',
    cad: 'rapid', col: '#38bdf8', mode: 'projectile',
    chain: 3, pierce: 2, critChance: 0.24, droneRole: 'interceptor',
    perkAr: 'أقواس برق توأم تعترض 78% من رصاص الأعداء',
    perkEn: 'Dual Volt Arcs + 78% Enemy Bullet Interception'
  },
  drn_myth_02: {
    fam: 'cryo', spr: 'proj_myth_volt_rail',
    cad: 'rapid', col: '#67e8f9', mode: 'projectile',
    homing: true, slow: 0.38, pierce: 2, critChance: 0.26, droneRole: 'interceptor',
    perkAr: 'بلورات صقيع موجهة تبطّئ الزعماء وتعترض 82% من الرصاص',
    perkEn: 'Homing Cryo Crystals + 82% Intercept'
  },
  drn_myth_03: {
    fam: 'plasma', spr: 'proj_myth_bio_plasma',
    cad: 'rapid', col: '#c084fc', mode: 'projectile',
    pierce: 3, armorBreak: 1.25, critChance: 0.28, droneRole: 'interceptor',
    perkAr: 'نبضات ليزر سديمية تكسر الدروع وتعترض 86% من الرصاص',
    perkEn: 'Nebula Laser Pulses + Armor Break + 86% Intercept'
  },
  drn_myth_04: {
    fam: 'incendiary', spr: 'proj_myth_solar_saw',
    cad: 'rapid', col: '#fb923c', mode: 'projectile',
    homing: true, burn: true, pierce: 2, critChance: 0.32, droneRole: 'interceptor',
    perkAr: 'شفرات فينيق نارية موجهة تعترض 90% من الرصاص',
    perkEn: 'Homing Phoenix Blades + Burn + 90% Intercept'
  },
  drn_myth_05: {
    fam: 'cosmic_omega', spr: 'proj_myth_quantum_orb',
    cad: 'rapid', col: '#facc15', mode: 'projectile',
    homing: true, chain: 4, pierce: 3, splash: 2.8, critChance: 0.36, clearBullets: true, droneRole: 'interceptor',
    perkAr: 'مدار أوميغا الكوني يعترض 95% من الرصاص بنبضات سوبرنوفا',
    perkEn: 'Omega Tri-Pylon: 95% Intercept + Supernova Pulses'
  }
});

function mkRec(outputId, cat, slot, grade, costCoins, shardsRequired, slotAr, slotEn) {
  const it = MYTHIC_ITEMS[outputId];
  const tiers = {
    T1: {
      ar: 'سيادي T1 (قياسي×2)', en: 'Sovereign T1 (2x STD)',
      reqs: [
        { labelAr: `${slotAr} قياسي Lv.30+`, labelEn: `STD ${slotEn} Lv.30+`, slot, minTier: 'std', minLevel: 30 },
        { labelAr: `${slotAr} قياسي Lv.30+`, labelEn: `STD ${slotEn} Lv.30+`, slot, minTier: 'std', minLevel: 30 }
      ]
    },
    T2: {
      ar: 'سيادي T2 (VIP + قياسي)', en: 'Sovereign T2 (VIP + STD)',
      reqs: [
        { labelAr: `${slotAr} VIP Lv.25+`, labelEn: `VIP ${slotEn} Lv.25+`, slot, minTier: 'vip', minLevel: 25 },
        { labelAr: `${slotAr} قياسي Lv.30+`, labelEn: `STD ${slotEn} Lv.30+`, slot, minTier: 'std', minLevel: 30 }
      ]
    },
    T3: {
      ar: 'سيادي T3 (VIP×2)', en: 'Sovereign T3 (2x VIP)',
      reqs: [
        { labelAr: `${slotAr} VIP Lv.45+`, labelEn: `VIP ${slotEn} Lv.45+`, slot, minTier: 'vip', minLevel: 45 },
        { labelAr: `${slotAr} VIP Lv.45+`, labelEn: `VIP ${slotEn} Lv.45+`, slot, minTier: 'vip', minLevel: 45 }
      ]
    },
    T4: {
      ar: 'سيادي T4 (أسطوري + VIP)', en: 'Sovereign T4 (LEG + VIP)',
      reqs: [
        { labelAr: `${slotAr} أسطوري Lv.40+`, labelEn: `LEG ${slotEn} Lv.40+`, slot, minTier: 'leg', minLevel: 40 },
        { labelAr: `${slotAr} VIP Lv.50+`, labelEn: `VIP ${slotEn} Lv.50+`, slot, minTier: 'vip', minLevel: 50 }
      ]
    },
    T5: {
      ar: 'قمة إمبراطورية T5 (أسطوري×2)', en: 'Imperial Apex T5 (2x LEG)',
      reqs: [
        { labelAr: `${slotAr} أسطوري Lv.50+`, labelEn: `LEG ${slotEn} Lv.50+`, slot, minTier: 'leg', minLevel: 50 },
        { labelAr: `${slotAr} أسطوري Lv.50+`, labelEn: `LEG ${slotEn} Lv.50+`, slot, minTier: 'leg', minLevel: 50 }
      ]
    }
  }[grade];
  return {
    id: `recipe_${outputId}`,
    outputId, cat, slot, grade,
    gradeLabelAr: tiers.ar, gradeLabelEn: tiers.en,
    costCoins, shardsRequired,
    slotsReq: tiers.reqs,
    perkAr: it.perkAr, perkEn: it.perkEn
  };
}

export const MYTHIC_FUSION_RECIPES = Object.freeze([
  // 5 Cars (T1..T5)
  mkRec('car_myth_01', 'car', 'car', 'T1', 8000,  25,  'مركبة', 'Car'),
  mkRec('car_myth_03', 'car', 'car', 'T2', 14000, 45,  'مركبة', 'Car'),
  mkRec('car_myth_04', 'car', 'car', 'T3', 22000, 70,  'مركبة', 'Car'),
  mkRec('car_myth_05', 'car', 'car', 'T4', 34000, 100, 'مركبة', 'Car'),
  mkRec('car_myth_06', 'car', 'car', 'T5', 50000, 140, 'مركبة', 'Car'),
  // 5 Combat Mechs (T1..T5)
  mkRec('mech_myth_01', 'mech', 'car', 'T1', 9500,  25,  'مركبة', 'Car'),
  mkRec('mech_myth_02', 'mech', 'car', 'T2', 16500, 45,  'مركبة', 'Car'),
  mkRec('mech_myth_03', 'mech', 'car', 'T3', 26000, 70,  'مركبة', 'Car'),
  mkRec('mech_myth_04', 'mech', 'car', 'T4', 40000, 100, 'مركبة', 'Car'),
  mkRec('car_myth_02',  'mech', 'car', 'T5', 60000, 140, 'مركبة', 'Car'),
  // 5 Primary Weapons (T1..T5)
  mkRec('wpn_pri_myth_01', 'primary', 'primary', 'T1', 8000,  25,  'سلاح أساسي', 'Primary'),
  mkRec('wpn_pri_myth_03', 'primary', 'primary', 'T2', 14000, 45,  'سلاح أساسي', 'Primary'),
  mkRec('wpn_pri_myth_04', 'primary', 'primary', 'T3', 22000, 70,  'سلاح أساسي', 'Primary'),
  mkRec('wpn_pri_myth_05', 'primary', 'primary', 'T4', 34000, 100, 'سلاح أساسي', 'Primary'),
  mkRec('wpn_pri_myth_02', 'primary', 'primary', 'T5', 50000, 140, 'سلاح أساسي', 'Primary'),
  // 5 Drones (T1..T5)
  mkRec('drn_myth_01', 'drone', 'drone', 'T1', 7000,  25,  'درون', 'Drone'),
  mkRec('drn_myth_02', 'drone', 'drone', 'T2', 12000, 45,  'درون', 'Drone'),
  mkRec('drn_myth_03', 'drone', 'drone', 'T3', 19000, 70,  'درون', 'Drone'),
  mkRec('drn_myth_04', 'drone', 'drone', 'T4', 29000, 100, 'درون', 'Drone'),
  mkRec('drn_myth_05', 'drone', 'drone', 'T5', 42000, 140, 'درون', 'Drone'),
  // 5 Armors (T1..T5)
  mkRec('arm_myth_01', 'armor', 'armor', 'T1', 7000,  25,  'درع', 'Armor'),
  mkRec('arm_myth_02', 'armor', 'armor', 'T2', 12000, 45,  'درع', 'Armor'),
  mkRec('arm_myth_03', 'armor', 'armor', 'T3', 19000, 70,  'درع', 'Armor'),
  mkRec('arm_myth_04', 'armor', 'armor', 'T4', 29000, 100, 'درع', 'Armor'),
  mkRec('arm_myth_05', 'armor', 'armor', 'T5', 42000, 140, 'درع', 'Armor'),
  // 5 Side Wings (Complete T1..T5)
  mkRec('wpn_side_myth_03', 'side', 'side', 'T1', 8000,  25,  'سلاح جانبي', 'Side'),
  mkRec('wpn_side_myth_04', 'side', 'side', 'T2', 14000, 45,  'سلاح جانبي', 'Side'),
  mkRec('wpn_side_myth_01', 'side', 'side', 'T3', 22000, 70,  'سلاح جانبي', 'Side'),
  mkRec('wpn_side_myth_05', 'side', 'side', 'T4', 34000, 100, 'سلاح جانبي', 'Side'),
  mkRec('wpn_side_myth_02', 'side', 'side', 'T5', 50000, 140, 'سلاح جانبي', 'Side')
]);

const TIER_RANK = { std: 1, vip: 2, leg: 3, mythic: 4 };

export function getMythicShardsBalance(player) {
  if (!player) return 0;
  if (typeof player.mythicShards === 'number') return Math.max(0, Math.floor(player.mythicShards));
  if (typeof player.extensions?.mythicShards === 'number') return Math.max(0, Math.floor(player.extensions.mythicShards));
  return 0;
}

export function isItemEligibleForReq(itemDef, ownedEntry, req) {
  if (!itemDef || !ownedEntry || !req) return false;
  if (itemDef.slot !== req.slot) return false;
  if (itemDef.tier === 'mythic') return false;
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
