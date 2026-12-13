/**
 * Infinite Evolution — Phase D2 Meta Progression Catalog (v2.3.1 #230)
 * 1) 30 Collectible Bonus Cards across 6 Thematic Sets (5 cards each) with real combat multipliers
 *    + Duplicate Protection (auto-upgrades card Lv.1->Lv.5 + refunds Evolution Coins!).
 * 2) 4 Tiered 3D Loot Crates (Bronze, Silver, Gold, Omega Mythic).
 * 3) Vehicle Cosmetic Customization (10 Metallic Paints, 10 Neon Underglows, Custom 3D License Plate).
 */

export const CARD_RARITY_META = Object.freeze({
  common:    { labelAr: 'شائع',    labelEn: 'Common',    color: '#94a3b8', dupRefund: 25,  weight: 54 },
  rare:      { labelAr: 'نادر',    labelEn: 'Rare',      color: '#38bdf8', dupRefund: 55,  weight: 28 },
  epic:      { labelAr: 'ملحمي',   labelEn: 'Epic',      color: '#c084fc', dupRefund: 120, weight: 13 },
  legendary: { labelAr: 'أسطوري',  labelEn: 'Legendary', color: '#facc15', dupRefund: 280, weight: 5  }
});

export const CARD_SETS = Object.freeze([
  { id: 'firepower', nameAr: 'طليعة النيران',   nameEn: 'Vanguard Firepower', icon: '🔥', color: '#f97316', setBonusStat: 'dmg',   setBonusVal: 0.06, bonusTextAr: '+6% ضرر شامل عند الإكمال',   bonusTextEn: '+6% Total DMG on Set Complete' },
  { id: 'bastion',   nameAr: 'حصن الدروع',      nameEn: 'Iron Bastion',       icon: '🛡', color: '#38bdf8', setBonusStat: 'hp',    setBonusVal: 0.08, bonusTextAr: '+8% درع أقصى عند الإكمال',    bonusTextEn: '+8% Max Shield on Set Complete' },
  { id: 'fortune',   nameAr: 'عاصفة الغنائم',   nameEn: 'Loot Storm',         icon: '🪙', color: '#facc15', setBonusStat: 'coins', setBonusVal: 0.10, bonusTextAr: '+10% عملات الطريق عند الإكمال',bonusTextEn: '+10% Road Coins on Set Complete' },
  { id: 'overdrive', nameAr: 'محركات التوربو',  nameEn: 'Nitro Overdrive',    icon: '⚡', color: '#22d3ee', setBonusStat: 'nitro', setBonusVal: 0.12, bonusTextAr: '+12% سعة توربو عند الإكمال',   bonusTextEn: '+12% Nitro Cap on Set Complete' },
  { id: 'tactics',   nameAr: 'تكتيكات القادة',  nameEn: 'Commander Mastery',  icon: '🎯', color: '#c084fc', setBonusStat: 'ult',   setBonusVal: 0.10, bonusTextAr: '+10% ضرر الضربة الخاصة',      bonusTextEn: '+10% Ultimate Power on Complete' },
  { id: 'omega',     nameAr: 'أساطير أوميغا',   nameEn: 'Omega Legends',      icon: '👑', color: '#fde047', setBonusStat: 'all',   setBonusVal: 0.08, bonusTextAr: '+8% لجميع الخصائص عند الإكمال',bonusTextEn: '+8% ALL Combat Stats Complete' }
]);

export const BONUS_CARDS_30 = Object.freeze([
  // Set 1: Vanguard Firepower (dmg)
  { id: 'card_01', art: 'assets/cards/card_01.webp', set: 'firepower', rarity: 'common',    stat: 'dmg',   val: 0.02, icon: '🔫', nameAr: 'سبطانة التنغستن',    nameEn: 'Tungsten Barrel' },
  { id: 'card_02', art: 'assets/cards/card_02.webp', set: 'firepower', rarity: 'common',    stat: 'dmg',   val: 0.02, icon: '💥', nameAr: 'ذخيرة خارقة',        nameEn: 'Armor-Piercing Rounds' },
  { id: 'card_03', art: 'assets/cards/card_03.webp', set: 'firepower', rarity: 'rare',      stat: 'dmg',   val: 0.03, icon: '🎯', nameAr: 'منظار ليزري دقيق',   nameEn: 'Precision Laser Sight' },
  { id: 'card_04', art: 'assets/cards/card_04.webp', set: 'firepower', rarity: 'epic',      stat: 'dmg',   val: 0.04, icon: '🚀', nameAr: 'رؤوس حربية حرارية',  nameEn: 'Thermobaric Warheads' },
  { id: 'card_05', art: 'assets/cards/card_05.webp', set: 'firepower', rarity: 'legendary', stat: 'dmg',   val: 0.05, icon: '☄️', nameAr: 'نواة غضب الفينيق',   nameEn: 'Phoenix Fury Core' },

  // Set 2: Iron Bastion (hp)
  { id: 'card_06', art: 'assets/cards/card_06.webp', set: 'bastion',   rarity: 'common',    stat: 'hp',    val: 0.03, icon: '🔩', nameAr: 'صفائح فولاذ مقوى',   nameEn: 'Reinforced Steel Plates' },
  { id: 'card_07', art: 'assets/cards/card_07.webp', set: 'bastion',   rarity: 'common',    stat: 'hp',    val: 0.03, icon: '🛡', nameAr: 'هيكل تيتانيوم',      nameEn: 'Titanium Chassis' },
  { id: 'card_08', art: 'assets/cards/card_08.webp', set: 'bastion',   rarity: 'rare',      stat: 'hp',    val: 0.04, icon: '💠', nameAr: 'درع كربوني مركّب',   nameEn: 'Carbon Composite Armor' },
  { id: 'card_09', art: 'assets/cards/card_09.webp', set: 'bastion',   rarity: 'epic',      stat: 'hp',    val: 0.05, icon: '🔋', nameAr: 'مولّد إصلاح ذاتي',   nameEn: 'Nano Repair Matrix' },
  { id: 'card_10', art: 'assets/cards/card_10.webp', set: 'bastion',   rarity: 'legendary', stat: 'hp',    val: 0.07, icon: '🌌', nameAr: 'قبة آيجيس المطلقة',  nameEn: 'Aegis Prime Dome' },

  // Set 3: Loot Storm (coins)
  { id: 'card_11', art: 'assets/cards/card_11.webp', set: 'fortune',   rarity: 'common',    stat: 'coins', val: 0.02, icon: '🧲', nameAr: 'مغناطيس طريق مطوّر', nameEn: 'Tuned Coin Magnet' },
  { id: 'card_12', art: 'assets/cards/card_12.webp', set: 'fortune',   rarity: 'common',    stat: 'coins', val: 0.03, icon: '🪙', nameAr: 'مضاعف شاحنة الغنائم',nameEn: 'Loot Truck Scanner' },
  { id: 'card_13', art: 'assets/cards/card_13.webp', set: 'fortune',   rarity: 'rare',      stat: 'coins', val: 0.04, icon: '💎', nameAr: 'مصفاة ذهب التطور',   nameEn: 'Gold Alloy Refiner' },
  { id: 'card_14', art: 'assets/cards/card_14.webp', set: 'fortune',   rarity: 'epic',      stat: 'coins', val: 0.05, icon: '📡', nameAr: 'رادار المراوغة الذكي',nameEn: 'Near-Miss Radar' },
  { id: 'card_15', art: 'assets/cards/card_15.webp', set: 'fortune',   rarity: 'legendary', stat: 'coins', val: 0.07, icon: '🏆', nameAr: 'خزنة إمبراطور الطريق',nameEn: 'Highway Emperor Vault' },

  // Set 4: Nitro Overdrive (nitro)
  { id: 'card_16', art: 'assets/cards/card_16.webp', set: 'overdrive', rarity: 'common',    stat: 'nitro', val: 0.03, icon: '⚙️', nameAr: 'شاحن هواء مزدوج',    nameEn: 'Dual Air Intake' },
  { id: 'card_17', art: 'assets/cards/card_17.webp', set: 'overdrive', rarity: 'common',    stat: 'nitro', val: 0.03, icon: '🔥', nameAr: 'حاقن وقود نفاث',     nameEn: 'Jet Fuel Injector' },
  { id: 'card_18', art: 'assets/cards/card_18.webp', set: 'overdrive', rarity: 'rare',      stat: 'nitro', val: 0.04, icon: '💨', nameAr: 'توربين نيون فائق',   nameEn: 'Neon Hyper Turbine' },
  { id: 'card_19', art: 'assets/cards/card_19.webp', set: 'overdrive', rarity: 'epic',      stat: 'nitro', val: 0.06, icon: '⚡', nameAr: 'مبرد بلازما للمحرك', nameEn: 'Plasma Engine Cooler' },
  { id: 'card_20', art: 'assets/cards/card_20.webp', set: 'overdrive', rarity: 'legendary', stat: 'nitro', val: 0.08, icon: '🌠', nameAr: 'محرك سرعة الضوء',    nameEn: 'Lightspeed Drive' },

  // Set 5: Commander Mastery (ult)
  { id: 'card_21', art: 'assets/cards/card_21.webp', set: 'tactics',   rarity: 'common',    stat: 'ult',   val: 0.03, icon: '📻', nameAr: 'تشفير راديو تكتيكي', nameEn: 'Tactical Radio Uplink' },
  { id: 'card_22', art: 'assets/cards/card_22.webp', set: 'tactics',   rarity: 'common',    stat: 'ult',   val: 0.03, icon: '🛰️', nameAr: 'قمر استطلاع مداري',  nameEn: 'Orbital Recon Sat' },
  { id: 'card_23', art: 'assets/cards/card_23.webp', set: 'tactics',   rarity: 'rare',      stat: 'ult',   val: 0.05, icon: '⚡', nameAr: 'مكثّف ضربة خارقة',   nameEn: 'Overcharge Booster' },
  { id: 'card_24', art: 'assets/cards/card_24.webp', set: 'tactics',   rarity: 'epic',      stat: 'ult',   val: 0.06, icon: '⏳', nameAr: 'شريحة كرونوس الزمنية',nameEn: 'Kronos Chrono Chip' },
  { id: 'card_25', art: 'assets/cards/card_25.webp', set: 'tactics',   rarity: 'legendary', stat: 'ult',   val: 0.09, icon: '🌀', nameAr: 'مفاعل السوبرنوفا',   nameEn: 'Supernova Reactor' },

  // Set 6: Omega Legends (all)
  { id: 'card_26', art: 'assets/cards/card_26.webp', set: 'omega',     rarity: 'rare',      stat: 'all',   val: 0.02, icon: '🔷', nameAr: 'شظية الفضاء المداري', nameEn: 'Orbital Shard' },
  { id: 'card_27', art: 'assets/cards/card_27.webp', set: 'omega',     rarity: 'epic',      stat: 'all',   val: 0.03, icon: '🟣', nameAr: 'بلورة الثقب الأسود',  nameEn: 'Singularity Crystal' },
  { id: 'card_28', art: 'assets/cards/card_28.webp', set: 'omega',     rarity: 'epic',      stat: 'all',   val: 0.03, icon: '⚔️', nameAr: 'شعار سيد التطور',     nameEn: 'Evolution Crest' },
  { id: 'card_29', art: 'assets/cards/card_29.webp', set: 'omega',     rarity: 'legendary', stat: 'all',   val: 0.04, icon: '🐉', nameAr: 'قلب التنين الكوني',   nameEn: 'Cosmic Dragon Heart' },
  { id: 'card_30', art: 'assets/cards/card_30.webp', set: 'omega',     rarity: 'legendary', stat: 'all',   val: 0.05, icon: '👑', nameAr: 'تاج أوميغا الخالد',   nameEn: 'Immortal Omega Crown' }
]);

export const BONUS_CARD_MAP = new Map(BONUS_CARDS_30.map((c) => [c.id, c]));

export function computeBonusCardStats(bonusCardsObj = {}) {
  const map = bonusCardsObj && typeof bonusCardsObj === 'object' ? bonusCardsObj : {};
  const totals = { dmg: 0, hp: 0, coins: 0, nitro: 0, ult: 0 };
  let ownedCount = 0;
  const setCounts = {};

  for (const card of BONUS_CARDS_30) {
    const raw = map[card.id];
    const lv = typeof raw === 'number' ? raw : Number(raw?.level || 0);
    if (lv <= 0) continue;
    ownedCount++;
    setCounts[card.set] = (setCounts[card.set] || 0) + 1;
    // Duplicate upgrades scale card bonus by +15% per extra level (up to Lv.5!)
    const effVal = card.val * (1 + Math.min(4, lv - 1) * 0.15);
    if (card.stat === 'all') {
      totals.dmg += effVal; totals.hp += effVal; totals.coins += effVal; totals.nitro += effVal; totals.ult += effVal;
    } else if (totals[card.stat] !== undefined) {
      totals[card.stat] += effVal;
    }
  }

  let completedSets = 0;
  for (const s of CARD_SETS) {
    if ((setCounts[s.id] || 0) >= 5) {
      completedSets++;
      if (s.setBonusStat === 'all') {
        totals.dmg += s.setBonusVal; totals.hp += s.setBonusVal; totals.coins += s.setBonusVal; totals.nitro += s.setBonusVal; totals.ult += s.setBonusVal;
      } else if (totals[s.setBonusStat] !== undefined) {
        totals[s.setBonusStat] += s.setBonusVal;
      }
    }
  }

  return {
    ownedCount,
    totalCards: BONUS_CARDS_30.length,
    completedSets,
    setCounts,
    dmgPct: Math.round(totals.dmg * 100),
    hpPct: Math.round(totals.hp * 100),
    coinsPct: Math.round(totals.coins * 100),
    nitroPct: Math.round(totals.nitro * 100),
    ultPct: Math.round(totals.ult * 100),
    dmgMult: 1 + totals.dmg,
    hpMult: 1 + totals.hp,
    coinsMult: 1 + totals.coins,
    nitroMult: 1 + totals.nitro,
    ultMult: 1 + totals.ult
  };
}

export const CRATE_DEFS = Object.freeze([
  {
    id: 'crate_bronze',
    tier: 'bronze',
    nameAr: 'صندوق برونزي',
    nameEn: 'Bronze Crate',
    descAr: 'بطاقة بونص واحدة + 25–55 عملة',
    descEn: '1 Bonus Card + 25–55 Coins',
    coinPrice: 90,
    cardsCount: 1,
    guaranteedRarity: 'common',
    coinMin: 25, coinMax: 55,
    instantChance: 0,
    colorHex: '#d97706',
    accentHex: '#fbbf24',
    art: 'assets/pickups/pk_crate_std.webp'
  },
  {
    id: 'crate_silver',
    tier: 'silver',
    nameAr: 'صندوق فضي',
    nameEn: 'Silver Crate',
    descAr: 'بطاقتان (نادر مضمون) + 60–110 عملة',
    descEn: '2 Cards (1 Rare+) + 60–110 Coins',
    coinPrice: 220,
    cardsCount: 2,
    guaranteedRarity: 'rare',
    coinMin: 60, coinMax: 110,
    instantChance: 0.08,
    colorHex: '#38bdf8',
    accentHex: '#bae6fd',
    art: 'assets/pickups/pk_crate_std.webp'
  },
  {
    id: 'crate_gold',
    tier: 'gold',
    nameAr: 'صندوق ذهبي',
    nameEn: 'Gold Crate',
    descAr: '3 بطاقات (ملحمي مضمون) + 120–220 عملة',
    descEn: '3 Cards (1 Epic+) + 120–220 Coins',
    coinPrice: 480,
    cardsCount: 3,
    guaranteedRarity: 'epic',
    coinMin: 120, coinMax: 220,
    instantChance: 0.25,
    colorHex: '#f59e0b',
    accentHex: '#fef08a',
    art: 'assets/pickups/pk_crate_vip.webp'
  },
  {
    id: 'crate_omega',
    tier: 'omega',
    nameAr: 'صندوق أوميغا الأسطوري',
    nameEn: 'Omega Mythic Crate',
    descAr: '4 بطاقات (أسطوري مضمون!) + 250–450 عملة + شحن فوري',
    descEn: '4 Cards (1 Legend!) + 250–450 Coins + Instant Charge',
    coinPrice: 1100,
    cardsCount: 4,
    guaranteedRarity: 'legendary',
    coinMin: 250, coinMax: 450,
    instantChance: 1.0,
    colorHex: '#c084fc',
    accentHex: '#facc15',
    art: 'assets/pickups/pk_crate_leg.webp'
  }
]);

export const CRATE_MAP = new Map(CRATE_DEFS.map((c) => [c.id, c]));

export function rollCrateOffline(crateId, playerBonusCards = {}) {
  const crate = CRATE_MAP.get(crateId) || CRATE_DEFS[0];
  const byRarity = {
    common: BONUS_CARDS_30.filter((c) => c.rarity === 'common'),
    rare: BONUS_CARDS_30.filter((c) => c.rarity === 'rare'),
    epic: BONUS_CARDS_30.filter((c) => c.rarity === 'epic'),
    legendary: BONUS_CARDS_30.filter((c) => c.rarity === 'legendary')
  };
  const pickByWeight = () => {
    const r = Math.random() * 100;
    if (r < 6) return 'legendary';
    if (r < 21) return 'epic';
    if (r < 52) return 'rare';
    return 'common';
  };
  const pickFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const cardsSim = { ...(playerBonusCards || {}) };
  const rolled = [];
  let dupRefundTotal = 0;

  for (let i = 0; i < crate.cardsCount; i++) {
    const rarity = i === 0 ? crate.guaranteedRarity : pickByWeight();
    const pool = byRarity[rarity]?.length ? byRarity[rarity] : BONUS_CARDS_30;
    const card = pickFrom(pool);
    const prevRaw = cardsSim[card.id];
    const prevLv = typeof prevRaw === 'number' ? prevRaw : Number(prevRaw?.level || 0);
    const isNew = prevLv <= 0;
    const newLv = Math.min(5, prevLv + 1);
    const refund = isNew ? 0 : (CARD_RARITY_META[card.rarity]?.dupRefund || 25);
    dupRefundTotal += refund;
    cardsSim[card.id] = { level: newLv, unlockedAt: prevRaw?.unlockedAt || Date.now() };
    rolled.push({ id: card.id, isNew, newLevel: newLv, dupRefund: refund, rarity: card.rarity });
  }

  const bonusCoins = Math.floor(crate.coinMin + Math.random() * (crate.coinMax - crate.coinMin + 1));
  const bonusInstant = Math.random() < crate.instantChance ? 1 : 0;
  return {
    crateId: crate.id,
    cost: crate.coinPrice,
    cards: rolled,
    bonusCoins,
    dupRefundTotal,
    totalCoinsBack: bonusCoins + dupRefundTotal,
    bonusInstant,
    nextBonusCards: cardsSim
  };
}

// ==============================================================================
// VEHICLE COSMETICS (Paints, Underglows, Custom 3D License Plate)
// ==============================================================================
export const COSMETIC_PAINTS = Object.freeze([
  { id: 'default',          nameAr: 'الطلاء الأصلي',       nameEn: 'Factory Stock',    hex: null,       swatch: '#64748b', price: 0    },
  { id: 'midnight_carbon',  nameAr: 'كربون منتصف الليل',   nameEn: 'Midnight Carbon',  hex: '#1e293b',  swatch: '#1e293b', price: 180  },
  { id: 'crimson_fury',     nameAr: 'قرمزي الغضب',         nameEn: 'Crimson Fury',     hex: '#dc2626',  swatch: '#dc2626', price: 320  },
  { id: 'arctic_frost',     nameAr: 'جليد القطب',          nameEn: 'Arctic Frost',     hex: '#38bdf8',  swatch: '#38bdf8', price: 320  },
  { id: 'emerald_viper',    nameAr: 'أفعى الزمرد',         nameEn: 'Emerald Viper',    hex: '#10b981',  swatch: '#10b981', price: 380  },
  { id: 'solar_gold',       nameAr: 'الذهب الشمسي',        nameEn: 'Solar Gold',       hex: '#f59e0b',  swatch: '#f59e0b', price: 450  },
  { id: 'royal_amethyst',   nameAr: 'جمشت ملكي',           nameEn: 'Royal Amethyst',   hex: '#9333ea',  swatch: '#9333ea', price: 520  },
  { id: 'obsidian_chrome',  nameAr: 'كروم أوبسيديان',      nameEn: 'Obsidian Chrome',  hex: '#e2e8f0',  swatch: '#e2e8f0', price: 680  },
  { id: 'cyber_neon',       nameAr: 'نيون سايبر',          nameEn: 'Cyber Neon',       hex: '#ec4899',  swatch: '#ec4899', price: 850  },
  { id: 'omega_prismatic',  nameAr: 'طيف أوميغا الذهبي',   nameEn: 'Omega Prismatic',  hex: '#fde047',  swatch: 'linear-gradient(135deg,#facc15,#c084fc,#38bdf8)', price: 1400 }
]);

export const COSMETIC_UNDERGLOWS = Object.freeze([
  { id: 'none',           nameAr: 'إضاءة قياسية',       nameEn: 'Default Glow',     hex: null,       swatch: '#334155', price: 0   },
  { id: 'electric_cyan',  nameAr: 'سماوي كهربائي',      nameEn: 'Electric Cyan',    hex: '#22d3ee',  swatch: '#22d3ee', price: 150 },
  { id: 'plasma_magenta', nameAr: 'أرجواني بلازما',     nameEn: 'Plasma Magenta',   hex: '#e879f9',  swatch: '#e879f9', price: 240 },
  { id: 'inferno_orange', nameAr: 'لهب الجحيم',         nameEn: 'Inferno Orange',   hex: '#f97316',  swatch: '#f97316', price: 240 },
  { id: 'emerald_pulse',  nameAr: 'نبض الزمرد',         nameEn: 'Emerald Pulse',    hex: '#4ade80',  swatch: '#4ade80', price: 240 },
  { id: 'arctic_ice',     nameAr: 'صقيع ثلجي',          nameEn: 'Arctic Ice',       hex: '#7dd3fc',  swatch: '#7dd3fc', price: 300 },
  { id: 'crimson_rage',   nameAr: 'غضب قرمزي',          nameEn: 'Crimson Rage',     hex: '#f43f5e',  swatch: '#f43f5e', price: 360 },
  { id: 'solar_gold',     nameAr: 'هالة ذهبية',         nameEn: 'Solar Gold',       hex: '#facc15',  swatch: '#facc15', price: 380 },
  { id: 'void_violet',    nameAr: 'بنفسجي الفراغ',      nameEn: 'Void Violet',      hex: '#a855f7',  swatch: '#a855f7', price: 420 },
  { id: 'omega_rainbow',  nameAr: 'طيف أوميغا المتغيّر', nameEn: 'Omega Rainbow',    hex: 'rainbow',  swatch: 'linear-gradient(90deg,#f43f5e,#facc15,#22d3ee,#c084fc)', price: 950 }
]);

export function findCosmeticDef(kind, id) {
  const list = kind === 'paint' ? COSMETIC_PAINTS : COSMETIC_UNDERGLOWS;
  return list.find((x) => x.id === id) || list[0];
}
