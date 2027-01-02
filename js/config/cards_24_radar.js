// ============================================================================
// Infinite Evolution v6.1.0 (#618) — 24 Permanent Cards (AAA Art) + Card Radar
// Inspired by Sky Force Reloaded | Extract-or-Lose Tension | Fair-Play Safe
// ============================================================================

const STORAGE_KEY_CARDS24 = 'ie_cards24_v610';

export const CARDS_24_CATALOG = [
  // --- COMBAT & TACTICAL (8) ---
  { id: 'c01', cat: 'combat', img: 'assets/cards24/c01.webp', icon: '⚡', ar: 'بداية ساخنة',       en: 'Hot Start',         descAr: 'بدء كل مرحلة بشحن 30% للقدرة الخارقة',             descEn: 'Start every stage with 30% Ultimate charge',          fx: { startUltPct: 0.30 } },
  { id: 'c02', cat: 'combat', img: 'assets/cards24/c02.webp', icon: '🎯', ar: 'إنذار مبكّر',       en: 'Early Warning',     descAr: '+0.35 ثانية إضافية لإنذار الضربة البيئية',          descEn: '+0.35s extra telegraph time on Biome Strikes',        fx: { strikeWarnBonus: 0.35 } },
  { id: 'c03', cat: 'combat', img: 'assets/cards24/c03.webp', icon: '💥', ar: 'رصاص خارق للدروع',  en: 'Armor Piercer',     descAr: '+12% ضرر إضافي ضد الأعداء المدرّعين والقناصين',    descEn: '+12% bonus damage vs Armored & Snipers',              fx: { armoredDmgBonus: 0.12 } },
  { id: 'c04', cat: 'combat', img: 'assets/cards24/c04.webp', icon: '🔥', ar: 'سلاح محمّى',        en: 'Overheated Barrel', descAr: '+6% ضرر السلاح الأساسي',                           descEn: '+6% Primary Weapon damage',                           fx: { dmgBonus: 0.06 } },
  { id: 'c05', cat: 'combat', img: 'assets/cards24/c05.webp', icon: '🚀', ar: 'دعم جانبي مكثّف',   en: 'Side Salvo',        descAr: '+8% ضرر الأسلحة الجانبية',                         descEn: '+8% Side Weapon damage',                              fx: { sideDmgBonus: 0.08 } },
  { id: 'c06', cat: 'combat', img: 'assets/cards24/c06.webp', icon: '🛸', ar: 'تزامن الدرون',      en: 'Drone Sync',        descAr: '+12% سرعة إطلاق الدرون المرافق',                   descEn: '+12% Companion Drone fire rate',                      fx: { droneRateBonus: 0.12 } },
  { id: 'c07', cat: 'combat', img: 'assets/cards24/c07.webp', icon: '☄️', ar: 'ضربة القائد',       en: 'Commander Fury',    descAr: '+12% ضرر القدرة الخارقة للقائد',                   descEn: '+12% Commander Ultimate damage',                      fx: { ultDmgBonus: 0.12 } },
  { id: 'c08', cat: 'combat', img: 'assets/cards24/c08.webp', icon: '👑', ar: 'قاتل الزعماء',      en: 'Boss Slayer',       descAr: '+10% ضرر إضافي ضد جميع الزعماء',                   descEn: '+10% bonus damage vs all Bosses',                     fx: { bossDmgBonus: 0.10 } },

  // --- MOBILITY & TECH (8) ---
  { id: 'c09', cat: 'tech',   img: 'assets/cards24/c09.webp', icon: '🏎️', ar: 'حقن نيترو فائق',   en: 'Turbo Injector',    descAr: '+15% سرعة شحن النيترو',                            descEn: '+15% faster Nitro charge rate',                       fx: { nitroBonus: 0.15 } },
  { id: 'c10', cat: 'tech',   img: 'assets/cards24/c10.webp', icon: '⏱️', ar: 'مكثّف تكتيكي',      en: 'Tactical Capacitor',descAr: '+10% سرعة شحن القدرة الخارقة',                     descEn: '+10% faster Ultimate recharge',                       fx: { ultChargeBonus: 0.10 } },
  { id: 'c11', cat: 'tech',   img: 'assets/cards24/c11.webp', icon: '🧲', ar: 'مغناطيس فائق',      en: 'Hyper Magnet',      descAr: '+35% مدى جذب العملات على الطريق',                  descEn: '+35% road coin magnet pull radius',                   fx: { magnetBonus: 0.35 } },
  { id: 'c12', cat: 'tech',   img: 'assets/cards24/c12.webp', icon: '👁️', ar: 'مناورة دقيقة',     en: 'Graze Master',      descAr: '+20% مكافأة شحن من المناورات القريبة',             descEn: '+20% Near-Miss & Graze bonus',                        fx: { grazeBonus: 0.20 } },
  { id: 'c13', cat: 'tech',   img: 'assets/cards24/c13.webp', icon: '❄️', ar: 'تبريد فائق',        en: 'Cryo Cooling',      descAr: '-10% زمن انتظار التباطؤ التكتيكي',                 descEn: '-10% Overcharge cooldown',                            fx: { ocCdReduce: 0.10 } },
  { id: 'c14', cat: 'tech',   img: 'assets/cards24/c14.webp', icon: '🛡️', ar: 'هيكل مقوّى',       en: 'Reinforced Hull',   descAr: '+8% أقصى صحة للمركبة (بدون تجديد)',                descEn: '+8% Max Vehicle HP (no regen)',                       fx: { hpBonus: 0.08 } },
  { id: 'c15', cat: 'tech',   img: 'assets/cards24/c15.webp', icon: '⚙️', ar: 'نواة حرجة',         en: 'Crit Core',         descAr: '+5% فرصة ضربة حرجة',                               descEn: '+5% Critical Hit chance',                             fx: { critBonus: 0.05 } },
  { id: 'c16', cat: 'tech',   img: 'assets/cards24/c16.webp', icon: '📡', ar: 'كاشف الصناديق',     en: 'Crate Scanner',     descAr: '+2% فرصة إضافية لسقوط صناديق البطاقات',            descEn: '+2% natural Card Crate drop chance',                  fx: { dropBonus: 0.02 } },

  // --- ECONOMY & MASTERY (8) ---
  { id: 'c17', cat: 'econ',   img: 'assets/cards24/c17.webp', icon: '🪙', ar: 'جامع الذهب',        en: 'Gold Collector',    descAr: '+8% عملات إضافية من الطريق',                       descEn: '+8% bonus road coins',                                fx: { coinsBonus: 0.08 } },
  { id: 'c18', cat: 'econ',   img: 'assets/cards24/c18.webp', icon: '💎', ar: 'غنيمة الزعماء',     en: 'Boss Bounty',       descAr: '+12% مكافأة عملات عند هزيمة الزعيم',               descEn: '+12% bonus coins from Boss kills',                    fx: { bossCoinsBonus: 0.12 } },
  { id: 'c19', cat: 'econ',   img: 'assets/cards24/c19.webp', icon: '🔥', ar: 'خبرة القتال',       en: 'Combat Veteran',    descAr: '+10% نقاط خبرة XP بعد كل جولة',                    descEn: '+10% XP earned per run',                              fx: { xpBonus: 0.10 } },
  { id: 'c20', cat: 'econ',   img: 'assets/cards24/c20.webp', icon: '🧪', ar: 'توفير الصهر',       en: 'Forge Efficiency',  descAr: '-10% تكلفة الصهر في مختبر الصهر',                  descEn: '-10% Fusion Lab cost',                                fx: { forgeDiscount: 0.10 } },
  { id: 'c21', cat: 'econ',   img: 'assets/cards24/c21.webp', icon: '🎖️', ar: 'مكافأة النجوم',    en: 'Star Hunter',       descAr: '+6% ضرر إضافي في الصعوبة العالية والكابوس',        descEn: '+6% bonus damage on Hard & Nightmare',                fx: { hardDmgBonus: 0.06 } },
  { id: 'c22', cat: 'econ',   img: 'assets/cards24/c22.webp', icon: '🌪️', ar: 'سلسلة التدمير',    en: 'Chain Breaker',     descAr: '+12% ضرر الانفجارات المتسلسلة',                    descEn: '+12% Chain Explosion damage',                         fx: { chainDmgBonus: 0.12 } },
  { id: 'c23', cat: 'econ',   img: 'assets/cards24/c23.webp', icon: '⚡', ar: 'شرارة البداية',     en: 'Opening Surge',     descAr: '+5% ضرر عام لجميع الأسلحة',                        descEn: '+5% global weapon damage',                            fx: { dmgBonus: 0.05 } },
  { id: 'c24', cat: 'econ',   img: 'assets/cards24/c24.webp', icon: '🏆', ar: 'تاج التطور',        en: 'Evolution Crown',   descAr: '+5% صحة +5% ضرر +5% عملات',                        descEn: '+5% HP, +5% Damage, +5% Coins',                       fx: { hpBonus: 0.05, dmgBonus: 0.05, coinsBonus: 0.05 } }
];

export function loadCards24State() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CARDS24);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : [],
      radarStage: typeof parsed.radarStage === 'number' ? parsed.radarStage : null,
      scans: Number(parsed.scans || 0)
    };
  } catch (_) {
    return { unlocked: [], radarStage: null, scans: 0 };
  }
}

export function saveCards24State(st) {
  try {
    localStorage.setItem(STORAGE_KEY_CARDS24, JSON.stringify(st));
  } catch (_) {}
}

export function getCards24Effects(skillNormalized = false) {
  const out = {
    startUltPct: 0, strikeWarnBonus: 0, armoredDmgBonus: 0, dmgBonus: 0,
    sideDmgBonus: 0, droneRateBonus: 0, ultDmgBonus: 0, bossDmgBonus: 0,
    nitroBonus: 0, ultChargeBonus: 0, magnetBonus: 0, grazeBonus: 0,
    ocCdReduce: 0, hpBonus: 0, critBonus: 0, dropBonus: 0,
    coinsBonus: 0, bossCoinsBonus: 0, xpBonus: 0, forgeDiscount: 0,
    hardDmgBonus: 0, chainDmgBonus: 0, count: 0
  };
  if (skillNormalized) return out;
  const st = loadCards24State();
  const set = new Set(st.unlocked);
  for (const c of CARDS_24_CATALOG) {
    if (!set.has(c.id)) continue;
    out.count += 1;
    for (const [k, v] of Object.entries(c.fx || {})) {
      out[k] = (out[k] || 0) + v;
    }
  }
  return out;
}

export function getCardRadarCost() {
  const st = loadCards24State();
  return Math.min(2500, 250 + st.unlocked.length * 95);
}

export function rollStageCardDropChance(difficulty = 'normal', stageNum = 1) {
  const st = loadCards24State();
  if (st.radarStage && Number(stageNum) === Number(st.radarStage)) return 1.0;
  const fx = getCards24Effects(false);
  const base = difficulty === 'nightmare' ? 0.065 : (difficulty === 'hard' ? 0.05 : 0.035);
  return Math.min(0.15, base + (fx.dropBonus || 0));
}

export function activateCardRadar(maxStage = 1) {
  const st = loadCards24State();
  const cap = Math.max(1, Number(maxStage || 1));
  const minS = Math.max(1, cap - 14);
  const picked = minS + Math.floor(Math.random() * (cap - minS + 1));
  st.radarStage = picked;
  st.scans = (st.scans || 0) + 1;
  saveCards24State(st);
  return picked;
}

export function claimExtractedCard24(stageNum = 1) {
  const st = loadCards24State();
  if (st.radarStage && Number(stageNum) === Number(st.radarStage)) {
    st.radarStage = null;
  }
  const locked = CARDS_24_CATALOG.filter(c => !st.unlocked.includes(c.id));
  if (locked.length === 0) {
    saveCards24State(st);
    return { duplicate: true, bonusCoins: 350, card: null, total: 24 };
  }
  const card = locked[Math.floor(Math.random() * locked.length)];
  st.unlocked.push(card.id);
  saveCards24State(st);
  return { duplicate: false, bonusCoins: 0, card, total: st.unlocked.length };
}
