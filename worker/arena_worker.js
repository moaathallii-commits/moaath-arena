import {
  getEffectiveSkillConfig,
  createSkillMarketHandlers
} from './skill_market.js';

/**
 * Moaath Arena World - Cloudflare Worker (Standalone v28 + Device-Bound Admin)
 * المسار في GitHub (مستودع moaath-arena): worker/arena_worker.js
 * السياسة الأمنية: 0% ذكاء اصطناعي في المال أو النقاط أو التحويلات أو شام كاش.
 */

const ARENA_VERSION = '4.2.0';
const INGOTS_PER_USD = 100; // $1.00 = 100 Anvil Ingots (Syria Reduced Pricing)
const ALLOWED_CASHOUT_TIERS = [100, 250, 500, 1000, 2500, 5000];
const CASHOUT_AUDIT_DELAY_MS = 30 * 60 * 1000;
const ROLLING_LEDGER_DAYS = 7;
const ADMIN_PHONE = '0965461504';
// AML & Syria Limits (Constitution v3.2 Section 2.1)
const AML_MIN_TOPUP_INGOTS = 25;         // $0.25
const AML_MIN_CASHOUT_INGOTS = 100;      // $1.00
const AML_DAILY_CASHOUT_STD = 2500;      // $25
const AML_DAILY_CASHOUT_VIP = 5000;      // $50 (VIP / Anvil Pass)
const AML_CASHOUT_COOLDOWN_STD_MS = 24 * 60 * 60 * 1000;
const AML_CASHOUT_COOLDOWN_PASS_MS = 12 * 60 * 60 * 1000;
const EMBERS_NET_PROFIT_SHARE = 0.20;    // 80% Cash / 20% Forge Embers on NET profit ONLY
const EMBERS_VOLUNTARY_BONUS = 0.20;     // 1 Ingot -> 1.20 Embers
const REFERRAL_GAMEPLAY_PCT = 0.025;     // 2.5% on actual gameplay spend ONLY (0% on deposits)
const WEEKLY_MIN_QUALIFYING_RUNS = 3;    // Top-3 Sum
const WEEKLY_DEFAULT_ENTRY_FEE = 15;     // $0.15
const WEEKLY_GAMES = ['tower_match'];
const WEEKLY_GAME_TITLES = {
  tower_match: 'أبراج السندان — البطولة الأسبوعية'
};
// Constitution v3.2 Section 2.3: 82% Players (Top 15% w/ Dynamic Normalization <=7) | 5% Stabilization | 3% Legends | 10% Platform
const WEEKLY_ADMIN_PCT = 0.10;
const WEEKLY_STABILIZATION_PCT = 0.05;
const WEEKLY_LEGENDS_PCT = 0.03;
const WEEKLY_PLAYERS_PCT = 0.82;
const WEEKLY_RANK_SPLITS = [0.34, 0.18, 0.12, 0.06, 0.045, 0.04, 0.035]; // Sum = 0.82 (82%)

// v104: الإطار والشعار الأسطوريان الحصريان لقاهر الحارس المطلق (SVG Data URI عالية التفاصيل بدون ملفات خارجية)
const SUPREME_SLAYER_FRAME_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="35%" stop-color="#f97316"/><stop offset="68%" stop-color="#e11d48"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect x="4" y="4" width="112" height="112" rx="26" fill="none" stroke="url(#sg)" stroke-width="7"/><rect x="10" y="10" width="100" height="100" rx="22" fill="none" stroke="#fef9c3" stroke-width="1.6" stroke-dasharray="6 4"/><polygon points="60,1 66,12 78,7 72,18 48,18 42,7 54,12" fill="#facc15" stroke="#7f1d1d" stroke-width="1.5"/><circle cx="14" cy="14" r="4" fill="#fef08a"/><circle cx="106" cy="14" r="4" fill="#fef08a"/><circle cx="14" cy="106" r="4" fill="#e879f9"/><circle cx="106" cy="106" r="4" fill="#e879f9"/></svg>');
const SUPREME_SLAYER_BADGE_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="bg" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#fde047"/><stop offset="60%" stop-color="#e11d48"/><stop offset="100%" stop-color="#2e1065"/></radialGradient></defs><circle cx="32" cy="32" r="29" fill="url(#bg)" stroke="#fef08a" stroke-width="3"/><path d="M16 42 L13 24 L25 32 L32 15 L39 32 L51 24 L48 42 Z" fill="#fef08a" stroke="#7f1d1d" stroke-width="2" stroke-linejoin="round"/><line x1="12" y1="52" x2="52" y2="12" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><line x1="12" y1="52" x2="52" y2="12" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/></svg>');

function getEffectiveEconomyRatios(config = {}) {
  const winnersCount = Math.max(1, Math.min(50, Math.floor(Number(config.weeklyWinnersCount || 7))));
  let weeklyAdminPct = Math.max(0, Math.min(50, Number(config.weeklyAdminPct ?? 10)));
  let weeklySeedPct = Math.max(0, Math.min(50, Number(config.weeklySeedPct ?? 8))); // 5% Stabilization + 3% Legends = 8%
  if (weeklyAdminPct + weeklySeedPct > 90) {
    weeklySeedPct = Math.max(0, 90 - weeklyAdminPct);
  }
  const weeklyWinnersTotalPct = Number((100 - weeklyAdminPct - weeklySeedPct).toFixed(2)); // Default 82%

  let recordWinnerPct = Math.max(10, Math.min(95, Number(config.recordWinnerPct ?? 70)));
  let recordAdminPct = Math.max(0, Math.min(60, Number(config.recordAdminPct ?? 20))); // 15% Platform + 5% Stabilization
  let recordSeedPct = Math.max(0, Math.min(60, Number(config.recordSeedPct ?? 10)));
  const recSum = recordWinnerPct + recordAdminPct + recordSeedPct;
  if (recSum !== 100 && recSum > 0) {
    recordWinnerPct = Math.round((recordWinnerPct / recSum) * 100);
    recordAdminPct = Math.round((recordAdminPct / recSum) * 100);
    recordSeedPct = Math.max(0, 100 - recordWinnerPct - recordAdminPct);
  }

  const pvpWinnerPct = Math.max(50, Math.min(98, Number(config.pvpWinnerPct ?? 90)));
  let pvpDefCreatorPct = Math.max(20, Math.min(95, Number(config.pvpDefenseCreatorPct ?? 80)));
  let pvpDefAdminPct = Math.max(0, Math.min(50, Number(config.pvpDefenseAdminPct ?? 10)));
  let pvpDefBountyPct = Math.max(0, Math.min(50, Number(config.pvpDefenseBountyPct ?? 10)));
  const defSum = pvpDefCreatorPct + pvpDefAdminPct + pvpDefBountyPct;
  if (defSum !== 100 && defSum > 0) {
    pvpDefCreatorPct = Math.round((pvpDefCreatorPct / defSum) * 100);
    pvpDefAdminPct = Math.round((pvpDefAdminPct / defSum) * 100);
    pvpDefBountyPct = Math.max(0, 100 - pvpDefCreatorPct - pvpDefAdminPct);
  }
  const pvpCancelRefundPct = Math.max(0, Math.min(100, Number(config.pvpCancelRefundPct ?? 50)));
  const globalScoreBoostPct = Math.max(0, Math.min(300, Number(config.globalScoreBoostPct ?? 0)));

  const sc = (config.supremeConfig && typeof config.supremeConfig === 'object') ? config.supremeConfig : {};
  const supremeConfig = {
    baseHp: Math.max(200, Math.min(50000, Math.round(Number(sc.baseHp ?? 900)))),
    phase1RatePct: Math.max(1, Math.min(100, Number(sc.phase1RatePct ?? 20))),
    rageTriggerPct: Math.max(5, Math.min(60, Number(sc.rageTriggerPct ?? 10))),
    phase2RatePct: Math.max(1, Math.min(50, Number(sc.phase2RatePct ?? 1))),
    rageHazardSec: Math.max(1.0, Math.min(10.0, Number(sc.rageHazardSec ?? 2.0)))
  };

  return {
    weeklyWinnersCount: winnersCount,
    weeklyAdminPct,
    weeklySeedPct,
    weeklyWinnersTotalPct,
    recordWinnerPct,
    recordAdminPct,
    recordSeedPct,
    pvpWinnerPct,
    pvpDefenseCreatorPct: pvpDefCreatorPct,
    pvpDefenseAdminPct: pvpDefAdminPct,
    pvpDefenseBountyPct: pvpDefBountyPct,
    pvpCancelRefundPct,
    globalScoreBoostPct,
    supremeConfig
  };
}

// Addendum v3.2.1: Dynamic Normalization for Weekly Tournament (always sums to exact 82% / winnersTotalPct)
function computeDynamicWeeklyRankSplits(winnersCount, winnersTotalPct, totalParticipants = 0) {
  const wPct = Math.max(1, Number(winnersTotalPct || 82)) / 100;
  let effectiveN = Math.max(1, Math.min(50, Math.floor(Number(winnersCount || 7))));
  if (totalParticipants > 0) {
    // Top 15% of participants, minimum 1 winner, dynamically normalized when <= 7
    const top15 = Math.max(1, Math.ceil(totalParticipants * 0.15));
    effectiveN = Math.min(totalParticipants, Math.max(1, Math.min(50, top15)));
  }
  // Exact normalized presets for small Alpha/Launch fields (<= 7 winners) guaranteeing exact sum = wPct
  const SMALL_PRESETS = {
    1: [1.0],
    2: [0.62, 0.38],
    3: [0.50, 0.30, 0.20],
    4: [0.44, 0.26, 0.18, 0.12],
    5: [0.40, 0.24, 0.16, 0.11, 0.09],
    6: [0.38, 0.22, 0.15, 0.10, 0.08, 0.07],
    7: [0.36, 0.21, 0.14, 0.09, 0.08, 0.065, 0.055]
  };
  if (SMALL_PRESETS[effectiveN]) {
    return SMALL_PRESETS[effectiveN].map((share) => share * wPct);
  }
  // Large field (> 7 winners): Top 1 (20%), Top 2 (12%), Top 3 (8%), Ranks 4..10 (22%), Rest of Top 15% (38%)
  const splits = new Array(effectiveN).fill(0);
  splits[0] = 0.20 * wPct;
  splits[1] = 0.12 * wPct;
  splits[2] = 0.08 * wPct;
  const midEnd = Math.min(effectiveN, 10);
  const midCount = Math.max(1, midEnd - 3);
  for (let i = 3; i < midEnd; i++) splits[i] = (0.22 / midCount) * wPct;
  const restCount = effectiveN - midEnd;
  if (restCount > 0) {
    for (let i = midEnd; i < effectiveN; i++) splits[i] = (0.38 / restCount) * wPct;
  } else {
    // Redistribute 38% proportionally among ranks 1..effectiveN if effectiveN is 8..10
    const curSum = splits.reduce((a, b) => a + b, 0);
    if (curSum > 0) {
      for (let i = 0; i < effectiveN; i++) splits[i] = (splits[i] / curSum) * wPct;
    }
  }
  return splits;
}


const LEGACY_TO_HERO_MAP = {
  buddy: 'hero_kael',
  lolo: 'hero_lyra',
  noor: 'hero_sera',
  chef: 'hero_vulkan',
  pastry: 'hero_elara',
  athlete: 'hero_zane',
  sheikh: 'hero_thorin',
  saver: 'hero_darius',
  homemaker: 'hero_freya',
  coach_sakhr: 'hero_magnus',
  grand_chef: 'hero_valerian',
  princess_layla: 'hero_auria',
  butler_farid: 'hero_nyx',
  friend_fadi: 'hero_orion',
  anime_zain: 'hero_raiden',
  anime_ryu: 'hero_musashi',
  anime_ritaj: 'hero_kronos',
  friend_saad: 'hero_solaris'
};

const BASIC_CHARS = ["hero_kael", "hero_lyra", "hero_sera", "hero_vulkan", "hero_elara", "hero_zane", "hero_thorin", "hero_darius", "hero_freya"];
const VIP_CHARS = ["hero_magnus", "hero_valerian", "hero_auria", "hero_nyx", "hero_orion", "hero_raiden", "hero_musashi", "hero_kronos", "hero_solaris"];

function normalizeCharId(id) {
  const raw = String(id || 'hero_kael').trim();
  if (LEGACY_TO_HERO_MAP[raw]) return LEGACY_TO_HERO_MAP[raw];
  if (BASIC_CHARS.includes(raw) || VIP_CHARS.includes(raw)) return raw;
  return 'hero_kael';
}

function migrateUnlockedCharsMap(rawMap) {
  const out = {};
  for (const [k, v] of Object.entries(rawMap || {})) {
    if (v === true) out[normalizeCharId(k)] = true;
  }
  return out;
}

const ALL_CHAR_META = [
  { id: 'hero_kael', legacyId: 'hero_kael', name: 'كايل — نصل السندان', tier: 'basic', guild: 'anvil', defaultPrice: 0 },
  { id: 'hero_lyra', legacyId: 'lolo', name: 'ليرا — عدّاءة الزمن', tier: 'basic', guild: 'tempo', defaultPrice: 0 },
  { id: 'hero_sera', legacyId: 'noor', name: 'سيرا — حارسة الفجر', tier: 'basic', guild: 'dawn', defaultPrice: 0 },
  { id: 'hero_vulkan', legacyId: 'chef', name: 'فولكان — صاهر الحديد', tier: 'basic', guild: 'anvil', defaultPrice: 0 },
  { id: 'hero_elara', legacyId: 'pastry', name: 'إيلارا — خيميائية الرمل', tier: 'basic', guild: 'tempo', defaultPrice: 0 },
  { id: 'hero_zane', legacyId: 'athlete', name: 'زين — صاعقة الوادي', tier: 'basic', guild: 'storm', defaultPrice: 0 },
  { id: 'hero_thorin', legacyId: 'sheikh', name: 'ثورين — عميد المطرقة', tier: 'basic', guild: 'anvil', defaultPrice: 0 },
  { id: 'hero_darius', legacyId: 'saver', name: 'داريوس — حارس الخزائن', tier: 'basic', guild: 'dawn', defaultPrice: 0 },
  { id: 'hero_freya', legacyId: 'homemaker', name: 'فريا — درع الوادي', tier: 'basic', guild: 'dawn', defaultPrice: 0 },
  { id: 'hero_magnus', legacyId: 'coach_sakhr', name: 'ماغنوس — عملاق الصهارة', tier: 'vip', guild: 'anvil', defaultPrice: 0 },
  { id: 'hero_valerian', legacyId: 'grand_chef', name: 'فاليريان — سيد الفولاذ', tier: 'vip', guild: 'anvil', defaultPrice: 0 },
  { id: 'hero_auria', legacyId: 'princess_layla', name: 'أوريا — أميرة الفجر', tier: 'vip', guild: 'dawn', defaultPrice: 0 },
  { id: 'hero_nyx', legacyId: 'butler_farid', name: 'نيكس — شبح العاصفة', tier: 'vip', guild: 'storm', defaultPrice: 0 },
  { id: 'hero_orion', legacyId: 'friend_fadi', name: 'أوريون — راصد النجوم', tier: 'vip', guild: 'tempo', defaultPrice: 0 },
  { id: 'hero_raiden', legacyId: 'anime_zain', name: 'رايدن — إمبراطور البرق', tier: 'vip', guild: 'storm', defaultPrice: 0 },
  { id: 'hero_musashi', legacyId: 'hero_musashi', name: 'موساشي — ساموراي الظل', tier: 'vip', guild: 'storm', defaultPrice: 0 },
  { id: 'hero_kronos', legacyId: 'anime_ritaj', name: 'كرونوس — حارس الساعات', tier: 'vip', guild: 'tempo', defaultPrice: 0 },
  { id: 'hero_solaris', legacyId: 'friend_saad', name: 'سولاريس — أسطورة الضياء', tier: 'vip', guild: 'dawn', defaultPrice: 0 }
];

function getEffectiveCharPrices(config) {
  const ov = (config && config.charPrices) || {};
  const out = {};
  for (const c of ALL_CHAR_META) {
    const rawP = ov[c.id] !== undefined ? ov[c.id] : (c.legacyId && ov[c.legacyId] !== undefined ? ov[c.legacyId] : c.defaultPrice);
    out[c.id] = Math.max(0, Math.floor(Number(rawP) || 0));
  }
  return out;
}

const skillMarket = createSkillMarketHandlers({ fbGet, fbPatch, jsonResponse, checkOrLockIdempotency });

const SHOP_PRICES = {
  shield_1: { price: 25, type: 'tactical', name: 'درع الحماية' },
  fuel_boost: { price: 20, type: 'tactical', name: 'خزان وقود إضافي' },
  double_xp: { price: 15, type: 'tactical', name: 'مضاعف XP' },
  tower_bomb: { price: 25, type: 'tactical', name: 'قنبلة البرج (3×3)' },
  tower_row: { price: 20, type: 'tactical', name: 'مدفع الصف الخارق' },
  tower_wildcard: { price: 35, type: 'tactical', name: 'جوكر البداية' },
  extra_hp: { price: 25, type: 'tactical', name: 'قلب إضافي (+1 HP)' },
  fuel_magnet: { price: 20, type: 'tactical', name: 'مغناطيس الوقود' },
  streak_shield: { price: 30, type: 'passive', name: 'حماية السلسلة' },
  bundle_starter: { price: 80, type: 'bundle', name: 'باقة المنطلق', grants: { shield_1: 2, fuel_boost: 2 } },
  arena_pass: { price: 40, type: 'pass', name: 'تذكرة الساحة (5 جولات)', grants: { arena_pass: 5 } },
  frame_gold: { price: 0, reqXp: 300, type: 'cosmetic', name: 'الإطار الملكي الذهبي' },
  frame_cyber: { price: 0, reqXp: 800, type: 'cosmetic', name: 'إطار سايبر الماسي' }
};




function buildSupremeGuardianInfo(recObj, weeklySummary, playersMap = null, playMode = '') {
  const mode = playMode || (weeklySummary ? 'weekly' : 'record');
  const wkTop1 = (weeklySummary && Array.isArray(weeklySummary.top7) && weeklySummary.top7[0]) || null;

  // فصل تام: في البطولة الأسبوعية يُبنى الحارس والهدف حصراً من متصدر الأسبوع الحالي فقط
  if (mode === 'weekly') {
    if (wkTop1 && Number(wkTop1.bestScore || 0) > 0) {
      const wkChar = wkTop1.characterId || 'hero_kael';
      return {
        source: 'weekly',
        name: wkTop1.displayName || 'متصدر الأسبوع',
        characterId: wkChar,
        activeFrame: wkTop1.activeFrame || '',
        targetScore: Number(wkTop1.bestScore),
        isVip: VIP_CHARS.includes(wkChar),
        alwaysAwakenSameHolder: true
      };
    }
    return {
      source: 'weekly',
      name: 'حارس البطولة الأسبوعية',
      characterId: 'hero_musashi',
      activeFrame: '',
      targetScore: 500,
      isVip: true,
      alwaysAwakenSameHolder: true,
      isWeeklyStarter: true
    };
  }

  // في وضع كسر الرقم القياسي: يُبنى الحارس والهدف حصراً من الرقم القياسي العام فقط
  const recHolder = (recObj && recObj.holderName) || '';
  const recChar = (recObj && recObj.holderCharacterId) || '';
  const recScore = Number((recObj && recObj.currentRecord) || 0);
  const recFrame = (recObj && recObj.holderFrame) || '';
  const recPhone = (recObj && recObj.holderPhone) || '';

  if (recScore > 0) {
    const pObj = playersMap && recPhone ? playersMap[recPhone] : null;
    const isAdminDefault = !recHolder || recHolder === 'إدارة العالم';
    const charId = isAdminDefault ? 'hero_musashi' : (recChar || (pObj && pObj.activeCharacterId) || 'hero_kael');
    return {
      source: 'record',
      name: isAdminDefault ? 'إمبراطور العرش الأول' : recHolder,
      phone: recPhone,
      characterId: charId,
      activeFrame: recFrame || (pObj && pObj.activeFrame) || '',
      targetScore: recScore,
      isVip: isAdminDefault ? true : VIP_CHARS.includes(charId),
      alwaysAwakenSameHolder: true
    };
  }
  return {
    source: 'record',
    name: 'حارس العرش المطلق',
    characterId: 'hero_musashi',
    activeFrame: '',
    targetScore: 1200,
    isVip: true,
    alwaysAwakenSameHolder: true
  };
}

function getEffectiveShopItem(itemId, config) {
  const base = SHOP_PRICES[itemId];
  if (!base) return null;
  const ov = (config && config.shopOverrides && config.shopOverrides[itemId]) || {};
  return {
    ...base,
    price: ov.price !== undefined ? Math.max(0, Number(ov.price)) : Number(base.price || 0),
    reqXp: ov.reqXp !== undefined ? Math.max(0, Number(ov.reqXp)) : Number(base.reqXp || 0)
  };
}

function getEffectiveShopCatalog(config) {
  return Object.keys(SHOP_PRICES).map((id) => ({
    id,
    ...getEffectiveShopItem(id, config)
  }));
}

function getEffectiveGameEntryFees(config) {
  const f = (config && config.gameEntryFees) || {};
  const defFee = Math.max(1, Number((config && config.recordEntryCostPts) || 10));
  return {
    tower_match: Math.max(1, Number(f.tower_match !== undefined ? f.tower_match : defFee)),
    hill_drive: Math.max(1, Number(f.hill_drive !== undefined ? f.hill_drive : defFee)),
    cyber_shooter: Math.max(1, Number(f.cyber_shooter !== undefined ? f.cyber_shooter : defFee))
  };
}

function getLockedModesConfig(config) {
  const lm = (config && config.lockedModes) || {};
  return {
    tower_match: Boolean(lm.tower_match),
    hill_drive: Boolean(lm.hill_drive),
    cyber_shooter: Boolean(lm.cyber_shooter),
    weekly: Boolean(lm.weekly),
    record: Boolean(lm.record),
    pvp: Boolean(lm.pvp),
    events: Boolean(lm.events)
  };
}

function checkModeLock(config, gameId, mode) {
  const lm = getLockedModesConfig(config);
  if (gameId && lm[gameId]) {
    return 'هذه اللعبة مغلقة مؤقتاً من الإدارة.';
  }
  if (mode === 'weekly' && lm.weekly) {
    return 'البطولة الأسبوعية مغلقة مؤقتاً من الإدارة.';
  }
  if (mode === 'record' && lm.record) {
    return 'مسابقة كسر الرقم القياسي مغلقة مؤقتاً من الإدارة.';
  }
  if ((mode === 'pvp' || mode === 'pvp_create' || mode === 'pvp_join') && lm.pvp) {
    return 'ساحة التحدي المباشر (PvP) مغلقة مؤقتاً من الإدارة.';
  }
  if (mode === 'events' && lm.events) {
    return 'أحداث التحدي مغلقة مؤقتاً من الإدارة.';
  }
  return null;
}

const DEFAULT_FRAMES_CATALOG = [
  { id: 'frame_01_steel', level: 1, name: 'إطار المبتدئ الفولاذي', file: './assets/frames/frame_01_steel.png', rarity: 'common', anim: 'anim-pulse-soft', price: 15, reqXp: 250 },
  { id: 'frame_02_bronze', level: 2, name: 'إطار البرونز العتيق', file: './assets/frames/frame_02_bronze.png', rarity: 'common', anim: 'anim-pulse-soft', price: 25, reqXp: 150 },
  { id: 'frame_03_silver', level: 3, name: 'إطار الفضة اللامعة', file: './assets/frames/frame_03_silver.png', rarity: 'common', anim: 'anim-shine', price: 35, reqXp: 300 },
  { id: 'frame_04_neon_blue', level: 4, name: 'إطار النيون السماوي', file: './assets/frames/frame_04_neon_blue.png', rarity: 'rare', anim: 'anim-neon', price: 40, reqXp: 0 },
  { id: 'frame_05_emerald', level: 5, name: 'إطار الزمرد الحيوي', file: './assets/frames/frame_05_emerald.png', rarity: 'rare', anim: 'anim-shine', price: 50, reqXp: 500 },
  { id: 'frame_06_flame', level: 6, name: 'إطار اللهب البركاني', file: './assets/frames/frame_06_flame.png', rarity: 'rare', anim: 'anim-flame', price: 60, reqXp: 0 },
  { id: 'frame_07_frost', level: 7, name: 'إطار الجليد الكريستالي', file: './assets/frames/frame_07_frost.png', rarity: 'rare', anim: 'anim-neon', price: 75, reqXp: 750 },
  { id: 'frame_08_lightning', level: 8, name: 'إطار الصاعقة الذهبية', file: './assets/frames/frame_08_lightning.png', rarity: 'epic', anim: 'anim-electric', price: 90, reqXp: 0 },
  { id: 'frame_09_amethyst', level: 9, name: 'إطار الأرجوان الغامض', file: './assets/frames/frame_09_amethyst.png', rarity: 'epic', anim: 'anim-aura', price: 110, reqXp: 1100 },
  { id: 'frame_10_gold_crown', level: 10, name: 'إطار التاج الذهبي', file: './assets/frames/frame_10_gold_crown.png', rarity: 'epic', anim: 'anim-royal', price: 130, reqXp: 1500 },
  { id: 'frame_11_cyber_diamond', level: 11, name: 'إطار سايبر الماسي', file: './assets/frames/frame_11_cyber_diamond.png', rarity: 'legendary', anim: 'anim-neon', price: 140, reqXp: 0 },
  { id: 'frame_12_phoenix', level: 12, name: 'إطار أجنحة العنقاء', file: './assets/frames/frame_12_phoenix.png', rarity: 'legendary', anim: 'anim-flame', price: 180, reqXp: 2200 },
  { id: 'frame_13_dragon', level: 13, name: 'إطار التنين الأسطوري', file: './assets/frames/frame_13_dragon.png', rarity: 'legendary', anim: 'anim-aura', price: 200, reqXp: 0 },
  { id: 'frame_14_galaxy', level: 14, name: 'إطار المجرة الكونية', file: './assets/frames/frame_14_galaxy.png', rarity: 'mythic', anim: 'anim-galaxy', price: 260, reqXp: 3500 },
  { id: 'frame_15_emperor', level: 15, name: 'إطار إمبراطور السندان', file: './assets/frames/frame_15_emperor.png', rarity: 'mythic', anim: 'anim-emperor', price: 350, reqXp: 15000 }
];

function getEffectiveFramesCatalog(config) {
  const overrides = (config && config.frameOverrides) || {};
  const list = DEFAULT_FRAMES_CATALOG.map((f) => {
    const ov = overrides[f.id] || {};
    return {
      ...f,
      price: ov.price !== undefined ? Math.max(0, Number(ov.price)) : f.price,
      reqXp: ov.reqXp !== undefined ? Math.max(0, Number(ov.reqXp)) : f.reqXp
    };
  });
  list.push({
    id: 'frame_founder',
    level: 98,
    name: '⚒️ إطار مؤسس السندان (Founder)',
    file: './assets/frames/frame_founder.png',
    rarity: 'mythic',
    anim: 'anim-royal',
    price: 0,
    reqXp: 0,
    exclusivePrize: true,
    unlockLabel: '⚒️ يُمنح حصراً لروّاد ومؤسّسي أبراج السندان'
  });
  list.push({
    id: 'frame_supreme_slayer',
    level: 99,
    name: '👑 إطار قاهر الحارس المطلق (أسطوري)',
    file: SUPREME_SLAYER_FRAME_SVG,
    rarity: 'mythic',
    anim: 'anim-emperor',
    price: 0,
    reqXp: 0,
    exclusivePrize: true,
    unlockLabel: '👑 يُفتح حصراً بهزيمة الحارس المطلق'
  });
  return list;
}


// ============================================================================
// مسار الـ 360 يوماً الحصري لبرج التحدي اللانهائي (20 مكافأة: 7 ألقاب + 7 شارات + 6 إطارات أسطورية)
// ============================================================================
const TOWER_STREAK_REWARDS = [
  { step: 1,  day: 1,   type: 'title', id: 'title_tower_01', name: 'متسلق البرج', rarity: 'common' },
  { step: 2,  day: 3,   type: 'badge', id: 'badge_tower_01_spark', name: 'شرارة الصعود', file: './assets/tower_match/streak/badge_tower_01_spark.png', rarity: 'common' },
  { step: 3,  day: 7,   type: 'frame', id: 'frame_streak_01_copper', name: 'إطار بوابة النحاس', file: './assets/tower_match/streak/frame_streak_01_copper.png', rarity: 'rare', anim: 'fx-copper' },
  { step: 4,  day: 14,  type: 'title', id: 'title_tower_02', name: 'صياد الكومبو', rarity: 'rare' },
  { step: 5,  day: 21,  type: 'badge', id: 'badge_tower_02_sword', name: 'سيف الطوابق', file: './assets/tower_match/streak/badge_tower_02_sword.png', rarity: 'rare' },
  { step: 6,  day: 30,  type: 'frame', id: 'frame_streak_02_silver', name: 'إطار الحارس الفضي', file: './assets/tower_match/streak/frame_streak_02_silver.png', rarity: 'rare', anim: 'fx-silver' },
  { step: 7,  day: 40,  type: 'title', id: 'title_tower_03', name: 'كاسر الأرقام', rarity: 'epic' },
  { step: 8,  day: 52,  type: 'badge', id: 'badge_tower_03_breaker', name: 'محطم الحجارة', file: './assets/tower_match/streak/badge_tower_03_breaker.png', rarity: 'epic' },
  { step: 9,  day: 65,  type: 'title', id: 'title_tower_04', name: 'مُذهل الزعماء', rarity: 'epic' },
  { step: 10, day: 80,  type: 'badge', id: 'badge_tower_04_hype2x', name: 'درع الحماس ×2', file: './assets/tower_match/streak/badge_tower_04_hype2x.png', rarity: 'epic' },
  { step: 11, day: 95,  type: 'frame', id: 'frame_streak_03_ruby', name: 'إطار الياقوت المشتعل', file: './assets/tower_match/streak/frame_streak_03_ruby.png', rarity: 'epic', anim: 'fx-ruby' },
  { step: 12, day: 115, type: 'title', id: 'title_tower_05', name: 'سيد البركات', rarity: 'legendary' },
  { step: 13, day: 135, type: 'badge', id: 'badge_tower_05_combo_diamond', name: 'نجمة الكومبو الماسية', file: './assets/tower_match/streak/badge_tower_05_combo_diamond.png', rarity: 'legendary' },
  { step: 14, day: 160, type: 'title', id: 'title_tower_06', name: 'مرعب الـ PvP', rarity: 'legendary' },
  { step: 15, day: 185, type: 'frame', id: 'frame_streak_04_dragon', name: 'إطار التنين القرمزي', file: './assets/tower_match/streak/frame_streak_04_dragon.png', rarity: 'legendary', anim: 'fx-dragon' },
  { step: 16, day: 215, type: 'badge', id: 'badge_tower_06_elite', name: 'نخبة البرج', file: './assets/tower_match/streak/badge_tower_06_elite.png', rarity: 'mythic' },
  { step: 17, day: 245, type: 'title', id: 'title_tower_07', name: 'شبح الطوابق العليا', rarity: 'mythic' },
  { step: 18, day: 280, type: 'frame', id: 'frame_streak_05_phoenix', name: 'إطار العنقاء الذهبية', file: './assets/tower_match/streak/frame_streak_05_phoenix.png', rarity: 'mythic', anim: 'fx-phoenix' },
  { step: 19, day: 320, type: 'badge', id: 'badge_tower_07_crown', name: 'التاج الإمبراطوري', file: './assets/tower_match/streak/badge_tower_07_crown.png', rarity: 'mythic' },
  { step: 20, day: 360, type: 'frame', id: 'frame_streak_06_galaxy', name: 'إطار عرش المجرة', bonusTitle: 'أسطورة برج التحدي', file: './assets/tower_match/streak/frame_streak_06_galaxy.png', rarity: 'mythic', anim: 'fx-galaxy' }
];

function getTowerPlayerData(player) {
  const g = (player && player.games && player.games.tower_match) || {};
  return {
    streakDays: Number(g.streakDays || 0),
    lastCheckInDate: g.lastCheckInDate || '',
    claimedSteps: g.claimedSteps || {},
    titles: g.titles || {},
    badges: g.badges || {},
    activeTitle: g.activeTitle || '',
    activeBadge: g.activeBadge || '',
    lastPvpLoss: g.lastPvpLoss || null
  };
}

function getActiveBroadcast(config) {
  const b = config && config.broadcast;
  if (!b || !b.active || !b.text) return null;
  if (b.expiresAt && Date.now() > Number(b.expiresAt)) return null;
  return { text: String(b.text), type: b.type || 'info', expiresAt: Number(b.expiresAt || 0) };
}

async function recordAdminRevenue(env, source, pts) {
  const amount = Math.max(0, Math.floor(Number(pts || 0)));
  if (amount <= 0) return;
  const stats = (await fbGet(env, 'arena_world/admin_stats')) || {};
  const bySource = stats.bySource || {};
  bySource[source] = Number(bySource[source] || 0) + amount;
  await fbPatch(env, 'arena_world/admin_stats', {
    totalRevenuePts: Number(stats.totalRevenuePts || 0) + amount,
    bySource,
    updatedAt: Date.now()
  });
}

async function processDueAutoCashouts(env, config) {
  if (!config || !config.autoCashoutEnabled) return 0;
  const cashouts = await fbGet(env, 'arena_world/pending_cashouts');
  if (!cashouts) return 0;
  const now = Date.now();
  let count = 0;
  for (const [txId, c] of Object.entries(cashouts)) {
    if (!c || c.status !== 'pending_audit' || !c.autoEligible) continue;
    if (now < Number(c.releaseAt || 0)) continue;
    const player = await fbGet(env, `arena_world/players/${c.phone}`);
    if (!player || player.frozen) continue;
    const auditOk = await verifyRollingLedger(env, player);
    if (!auditOk) {
      await flagAndFreeze(env, player, 'LEDGER_MISMATCH_ON_AUTO_CASHOUT', { txId });
      continue;
    }
    await fbPatch(env, `arena_world/players/${c.phone}/wallet`, { lastApprovedCashoutAt: now, lastApprovedPts: Number(c.pts || 0) });
    await fbPatch(env, `arena_world/pending_cashouts/${txId}`, { status: 'approved', autoApproved: true, resolvedAt: now });
    await fbPatch(env, `arena_world/bridge_transfers/${txId}`, {
      phone: c.phone, direction: 'arena_to_store', pts: c.pts, usdAmount: c.usdAmount, status: 'completed', autoApproved: true, createdAt: now
    });
    count++;
  }
  return count;
}


// ============================================================================
// المرحلة 4: 50 بطاقة استفزاز + صناديق المتجر + معادلة كسر الرقم 75%/15%/10% + زعيم الظل
// ============================================================================
const TAUNT_RARITIES = {
  common:    { label: 'عادي',    cratePrice: 20, weight: 70 },
  rare:      { label: 'نادر',     cratePrice: 45, weight: 22 },
  epic:      { label: 'ملحمي',   cratePrice: 90, weight: 6.5 },
  legendary: { label: 'أسطوري',  cratePrice: 180, weight: 1.5 }
};

const CRATE_BUNDLES = {
  crate_basic:     { id: 'crate_basic',     name: 'صندوق الاستفزاز العادي',   price: 25,  currency: 'embers', rarity: 'common',    emoji: '📦', img: './assets/tower_match/crates/crate_basic.png' },
  crate_epic:      { id: 'crate_epic',      name: 'صندوق الاستفزاز الملحمي', price: 75,  rarity: 'epic',      emoji: '🎁', img: './assets/tower_match/crates/crate_epic.png' },
  crate_legendary: { id: 'crate_legendary', name: 'صندوق الاستفزاز الأسطوري',price: 160, rarity: 'legendary', emoji: '👑', img: './assets/tower_match/crates/crate_legendary.png' }
};

const TAUNTS_50 = (() => {
  const list = [];
  const commonTexts = [
    'البرج واسع للي يتقن الصعود 😉', 'حركة حلوة.. بس العرش بعيد شوي!', 'كومبو لذيذ، جرّب تزوّده حبتين!',
    'الزعيم ضحك على هاي الضربة 😄', 'قريب.. بس مو قريب كفاية!', 'خلي أعصابك باردة بالبرج 🧊',
    'أهلاً بك في ملعب الكبار 👋', 'تحتاج شوية قنبلة وتضبط الأمور 💣', 'لا تستسلم، الطابق الجاي أسهل.. ربما!',
    'سجلناها في دفتر الذكريات 📝', 'الخطوة الجاية هي الحاسمة!', 'إحماء جيد قبل الجد!',
    'نقطة ورا نقطة يطلع البطل!', 'البرج يحب السريعين ⚡', 'مرور الكرام على العرش!',
    'خلّي الجوكر يشتغل لصالحك 🃏', 'طابق واحد كان يفصلك!', 'تحية من قمة البرج 👋',
    'بداية موفقة للضغط على الزر!', 'ننتظرك في الجولة الجاية!'
  ];
  const rareTexts = [
    'أخذنا العرش على البارد ❄️👑', 'الزعيم انصدم من سرعتك.. وأنا أكثر!', 'هجمة مرتدة بـ 180 درجة 🔄',
    'الرقم صار تحت الحماية المشددة 🛡️', 'كومبو متتالي يكسر الخواطر 🔥', 'أهلاً بمنافس التحدي الجديد ⚔️',
    'النتيجة تتكلم والبقية تستمع 🎯', 'حماس ×2 ولسا في بقية!', 'الطابق الحاسم ما يرحم أحد!',
    'أمسكنا بالصدارة بيد من حديد 🪙', 'نكهة الفوز لها طعم مختلف 😋', 'أداء تكتيكي مرتب جداً!',
    'تحدي مقبول والنتيجة حاضرة!', 'البرج صار باسمنا مؤقتاً 🏰', 'ضربة إذهال في الصميم ⚡'
  ];
  const epicTexts = [
    'عرشك تحت السيطرة الكاملة الآن 👑🔥', 'أهلاً بك في صفوف من لمسوا القمة!', 'تحطيم الأرقام هواية مو صدفة 💥',
    'النسخة الشريرة للبرج تشهد لنا!', 'أقوى من توقعات الجدول الأسبوعي!', 'عاصفة كومبو لا تُرد 🌪️',
    'شخصيتك تعبت وهي تطارد الرقم!', 'البطولة الأسبوعية اشتعلت نارها 🔥', 'سيطرة كاملة على أرض البرج!',
    'مكافأة الفوز وصلت قبل ما تبرد!'
  ];
  const legTexts = [
    'أسطورة البرج لا تُقهر — العرش لنا! 🌌👑', 'سقوط عرش وإعلان إمبراطور جديد للبرج!',
    'رقم قياسي يكتب اسمه بحروف من ذهب ✨', 'هيبة الملك في قمة برج التحدي اللانهائي!',
    'الجميع يطارد الظل بينما نحن في القمة 🏆'
  ];
  commonTexts.forEach((txt, i) => list.push({ id: `t_c_${i+1}`, rarity: 'common', text: txt }));
  rareTexts.forEach((txt, i) => list.push({ id: `t_r_${i+1}`, rarity: 'rare', text: txt }));
  epicTexts.forEach((txt, i) => list.push({ id: `t_e_${i+1}`, rarity: 'epic', text: txt }));
  legTexts.forEach((txt, i) => list.push({ id: `t_l_${i+1}`, rarity: 'legendary', text: txt }));
  return list;
})();

async function pushPlayerNotification(env, targetPhone, notif) {
  if (!targetPhone) return;
  const id = `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  await fbPatch(env, `arena_world/notifications/${targetPhone}/${id}`, { ...notif, read: false, at: Date.now() });
}

async function runAutomaticTowerStreakForPlayer(env, player) {
  const tData = getTowerPlayerData(player);
  const now = Date.now();
  const todayStr = new Date(now).toISOString().slice(0, 10);
  const yesterdayStr = new Date(now - 86400000).toISOString().slice(0, 10);
  const twoDaysAgoStr = new Date(now - 2 * 86400000).toISOString().slice(0, 10);

  if (tData.lastCheckInDate === todayStr) {
    return { autoClaimed: false, streakDays: tData.streakDays, newlyUnlocked: [] };
  }

  let streakDays = tData.streakDays;
  if (!tData.lastCheckInDate || tData.lastCheckInDate === yesterdayStr || tData.lastCheckInDate === twoDaysAgoStr) {
    streakDays = Math.min(360, streakDays + 1);
  } else {
    const inv = player.inventory || {};
    if ((inv.streak_shield || 0) > 0) {
      inv.streak_shield -= 1;
      streakDays = Math.min(360, streakDays + 1);
      await fbPatch(env, `arena_world/players/${player.phone}`, { inventory: inv });
    } else {
      streakDays = 1;
    }
  }

  const claimedSteps = { ...tData.claimedSteps };
  const titles = { ...tData.titles };
  const badges = { ...tData.badges };
  const cos = { ...(player.cosmetics || {}) };
  const newlyUnlocked = [];

  for (const r of TOWER_STREAK_REWARDS) {
    if (streakDays >= r.day && !claimedSteps[r.step]) {
      claimedSteps[r.step] = now;
      if (r.type === 'title') titles[r.id] = r.name;
      if (r.type === 'badge') badges[r.id] = { name: r.name, file: r.file };
      if (r.type === 'frame') {
        cos[r.id] = true;
        if (r.bonusTitle) titles['title_tower_legend'] = r.bonusTitle;
      }
      newlyUnlocked.push(r);
    }
  }

  await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, {
    streakDays, lastCheckInDate: todayStr, claimedSteps, titles, badges
  });
  if (newlyUnlocked.some((x) => x.type === 'frame')) {
    await fbPatch(env, `arena_world/players/${player.phone}`, { cosmetics: cos });
  }
  return { autoClaimed: true, streakDays, newlyUnlocked };
}


// ============================================================================
// المرحلة 8: التحدي الدائم (Bounty PvP) + الأدوات الفخرية الأسطورية + نظام الإحالة الصارم (5%)
// ============================================================================
const PVP_DEFENSE_PRESTIGE = [
  { count: 5,  id: 'pvp_def_5',  name: '🛡️ حارس الساحة',          rarity: 'rare',      file: './assets/pvp_prestige/pvp_def_5.png' },
  { count: 10, id: 'pvp_def_10', name: '⚔️ صائد المتحدين',         rarity: 'epic',      file: './assets/pvp_prestige/pvp_def_10.png' },
  { count: 15, id: 'pvp_def_15', name: '🔥 مرعب الساحة',           rarity: 'epic',      file: './assets/pvp_prestige/pvp_def_15.png' },
  { count: 20, id: 'pvp_def_20', name: '💀 جلاد الـ PvP',          rarity: 'legendary', file: './assets/pvp_prestige/pvp_def_20.png' },
  { count: 25, id: 'pvp_def_25', name: '👑 سيد الجماجم',           rarity: 'legendary', file: './assets/pvp_prestige/pvp_def_25.png' },
  { count: 50, id: 'pvp_def_50', name: '🌌 إمبراطور الجماجم الخالد', rarity: 'mythic',    file: './assets/pvp_prestige/pvp_def_50.png' }
];

const PVP_STREAK_PRESTIGE = [
  { count: 3,  id: 'pvp_str_3',  name: '⚡ شرارة الانتصار (×3)',     rarity: 'rare',      file: './assets/pvp_prestige/pvp_str_3.png' },
  { count: 5,  id: 'pvp_str_5',  name: '🌪️ عاصفة الساحة (×5)',      rarity: 'epic',      file: './assets/pvp_prestige/pvp_str_5.png' },
  { count: 10, id: 'pvp_str_10', name: '🔥 قاهر الأبطال (×10)',     rarity: 'legendary', file: './assets/pvp_prestige/pvp_str_10.png' },
  { count: 20, id: 'pvp_str_20', name: '🏆 أسطورة الـ PvP المطلقة', rarity: 'mythic',    file: './assets/pvp_prestige/pvp_str_20.png' }
];

async function ensurePlayerRefCode(env, player) {
  if (player.refCode) return player.refCode;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ref_' + String(player.phone || '')));
  const code = 'MTH' + Array.from(new Uint8Array(buf)).slice(0, 4).map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  await fbPatch(env, `arena_world/players/${player.phone}`, { refCode: code });
  await fbPatch(env, `arena_world/ref_codes/${code}`, { phone: player.phone, createdAt: Date.now() });
  player.refCode = code;
  return code;
}

async function resolveValidReferrer(env, refCode, newPhone, deviceId) {
  const cleanCode = String(refCode || '').trim().toUpperCase();
  if (!cleanCode || cleanCode.length < 5) return '';
  const refObj = await fbGet(env, `arena_world/ref_codes/${cleanCode}`);
  if (!refObj || !refObj.phone) return '';
  const refPhone = String(refObj.phone);
  // قيد صارم 1: منع الإحالة الذاتية
  if (refPhone === String(newPhone)) return '';
  // قيد صارم 2: منع الإحالة من نفس الجهاز
  const devObj = deviceId ? await fbGet(env, `arena_world/devices/${deviceId}`) : null;
  if (devObj && String(devObj.phone || '') === refPhone) return '';
  const refPlayer = await fbGet(env, `arena_world/players/${refPhone}`);
  if (!refPlayer || refPlayer.frozen || (deviceId && refPlayer.lastDeviceId === deviceId)) return '';
  return refPhone;
}

// Constitution v3.2 Section 2.1 & 2.3: 0% commission on deposits (+1x requiredWagerPts); 2.5% on actual gameplay spend ONLY!
async function creditReferralFromApprovedTopup(env, player, addedCoins, sourceTxId) {
  const added = Math.max(0, Number(addedCoins || 0));
  if (added <= 0 || !player || !player.phone) return;
  const curReqWager = Math.max(0, Number(player.requiredWagerPts || 0));
  const nextReqWager = Number((curReqWager + added).toFixed(2));
  const nextTopups = Number(player.totalApprovedTopups || 0) + 1;
  // Auto-verify F2P phone upon first approved Sham Cash transaction (Addendum v3.2.1)
  await fbPatch(env, `arena_world/players/${player.phone}`, {
    requiredWagerPts: nextReqWager,
    shamCashVerified: true,
    phoneVerified: true,
    totalApprovedTopups: nextTopups
  });
  player.requiredWagerPts = nextReqWager;
  player.phoneVerified = true;
  player.shamCashVerified = true;
}

async function creditGameplayReferral25(env, player, actualSpentIngots, sourceTxId) {
  const spent = Math.max(0, Number(actualSpentIngots || 0));
  if (spent <= 0 || !player || !player.referredBy) return;
  const refPhone = String(player.referredBy || '');
  if (!refPhone || refPhone === String(player.phone)) return;
  const bonus = Number((spent * REFERRAL_GAMEPLAY_PCT).toFixed(2));
  if (bonus < 0.05) return;
  const referrer = await fbGet(env, `arena_world/players/${refPhone}`);
  if (!referrer || referrer.frozen) return;
  const now = Date.now();
  await updatePlayerBalance(env, referrer, bonus, {
    txId: `ref25_${sourceTxId}`, type: 'referral_gameplay_2_5pct', delta: bonus, fromPhone: player.phone, at: now
  });
  const stats = referrer.referralStats || {};
  await fbPatch(env, `arena_world/players/${refPhone}/referralStats`, {
    totalEarnedPts: Number((Number(stats.totalEarnedPts || 0) + bonus).toFixed(2)),
    totalCount: Number(stats.totalCount || 0)
  });
  const admStats = (await fbGet(env, 'arena_world/admin_stats')) || {};
  await fbPatch(env, 'arena_world/admin_stats', {
    referralPaidPts: Number((Number(admStats.referralPaidPts || 0) + bonus).toFixed(2))
  });
}

async function releasePendingReferralIfEligible(env, player) {
  const pending = Number(player.pendingRefBonusPts || 0);
  if (pending <= 0 || !player.referredBy || player.referredBy === player.phone) return;
  await fbPatch(env, `arena_world/players/${player.phone}`, { pendingRefBonusPts: 0 });
  const referrer = await fbGet(env, `arena_world/players/${player.referredBy}`);
  if (!referrer || referrer.frozen) return;
  const now = Date.now();
  await updatePlayerBalance(env, referrer, pending, {
    txId: `ref5_rel_${now}`, type: 'referral_bonus_5pct', delta: pending, fromPhone: player.phone, at: now
  });
  const stats = referrer.referralStats || {};
  await fbPatch(env, `arena_world/players/${player.referredBy}/referralStats`, {
    totalEarnedPts: Number(stats.totalEarnedPts || 0) + pending,
    totalCount: Number(stats.totalCount || 0)
  });
  const admStats = (await fbGet(env, 'arena_world/admin_stats')) || {};
  await fbPatch(env, 'arena_world/admin_stats', {
    referralPaidPts: Number(admStats.referralPaidPts || 0) + pending
  });
}


// ============================================================================
// المرحلة 12: حماية منع التكرار (Idempotency) + حماية تخمين كلمات المرور (Rate Limit)
// ============================================================================
async function checkOrLockIdempotency(env, key, scope) {
  const clean = String(key || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!clean || clean.length < 8) return { ok: true, key: null };
  const path = `arena_world/idem/${scope}_${clean}`;
  const existing = await fbGet(env, path);
  if (existing && (Date.now() - Number(existing.at || 0)) < 10 * 60 * 1000) {
    return { ok: false, cached: existing.response || null };
  }
  await fbPatch(env, path, { at: Date.now(), status: 'locked' });
  return { ok: true, key: path };
}


// ============================================================================
// المرحلة 17: قاعدة التعزيز الديناميكي حسب ارتفاع الجائزة (مع استثناء PvP بالكامل)
// ============================================================================
function computeDynamicBoostPct(config, mode, prizePts) {
  if (!config || config.dynamicBoostEnabled === false) return 0;
  // استثناء صارم لتحديات PvP الموجودة مسبقاً والجديدة حفظاً للعدالة التنافسية
  if (mode === 'pvp' || mode === 'pvp_create' || mode === 'pvp_join') return 0;
  const stepPts = Math.max(10, Number(config.dynamicBoostStepPts || 100));
  const pctPerStep = Math.max(0, Math.min(50, Number(config.dynamicBoostPctPerStep || 8)));
  const maxPct = Math.max(0, Math.min(150, Number(config.dynamicBoostMaxPct || 80)));
  const excess = Math.max(0, Number(prizePts || 0) - 100);
  const steps = Math.floor(excess / stepPts);
  return Math.min(maxPct, steps * pctPerStep);
}

const DAILY_DEAL_POOL = ['tower_bomb', 'tower_row', 'tower_wildcard', 'double_xp', 'streak_shield'];

function getTodayDailyDeal() {
  const dayStr = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < dayStr.length; i++) hash = (hash * 31 + dayStr.charCodeAt(i)) % 997;
  const itemId = DAILY_DEAL_POOL[hash % DAILY_DEAL_POOL.length];
  const discountPct = 20;
  const tomorrow = new Date(dayStr + 'T00:00:00Z').getTime() + 24 * 60 * 60 * 1000;
  return { dayStr, itemId, discountPct, expiresAt: tomorrow };
}


// ============================================================================
// ANVIL TOWERS v2.5.0 CORE: FORGE EMBERS (80/20 + 20%), SURGICAL KILL-SWITCHES,
// TELEGRAM .JSON.GZ SNAPSHOT, ALPHA GATE, FOUNDER GRANT, SOLVENCY & QUOTA RADAR
// ============================================================================

let _arenaKsCache = { data: null, fetchedAt: 0 };
const ARENA_KS_TTL_MS = 5000;

async function getArenaKillSwitches(env, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && _arenaKsCache.data && (now - _arenaKsCache.fetchedAt) < ARENA_KS_TTL_MS) {
    return _arenaKsCache.data;
  }
  const raw = (await fbGet(env, 'system/killSwitches').catch(() => null)) || {};
  const data = Object.assign({
    global_maintenance: false,
    withdraw_paused: false,
    market_paused: false,
    forge_paused: false,
    towers_paused: false,
    tower_locks: {}
  }, raw);
  _arenaKsCache = { data, fetchedAt: now };
  return data;
}

async function trackQuotaCounter(env, kind = 'worker_req', step = 1) {
  try {
    const dayKey = new Date().toISOString().slice(0, 10);
    const cur = Number((await fbGet(env, `system/quota_daily/${dayKey}/${kind}`)) || 0);
    await fbPatch(env, `system/quota_daily/${dayKey}`, { [kind]: cur + Math.max(1, Number(step || 1)), updatedAt: Date.now() });
  } catch (_) {}
}

// 80/20 Net Profit Firewall: 100% principal cash + 80% cash / 20% Embers on net profit
async function creditNetProfitWithEmbers(env, player, principalPaid, totalPayout, txId, typeLabel) {
  const payout = Math.max(0, Number(totalPayout || 0));
  const principal = Math.max(0, Math.min(payout, Number(principalPaid || 0)));
  const netProfit = Math.max(0, Number((payout - principal).toFixed(2)));
  const cashProfit = Number((netProfit * (1 - EMBERS_NET_PROFIT_SHARE)).toFixed(2));
  const embersAdded = Number((netProfit - cashProfit).toFixed(2));
  const cashAdded = Number((principal + cashProfit).toFixed(2));
  const now = Date.now();

  if (cashAdded > 0) {
    await updatePlayerBalance(env, player, cashAdded, { txId, type: typeLabel, delta: cashAdded, at: now });
  }
  if (embersAdded > 0) {
    const nextEmbers = Number((Number(player.bonusPoints || 0) + embersAdded).toFixed(2));
    player.bonusPoints = nextEmbers;
    await fbPatch(env, `arena_world/players/${player.phone}`, { bonusPoints: nextEmbers });
    const dayKey = new Date().toISOString().slice(0, 10);
    const prevMint = Number((await fbGet(env, `system/embers_daily/${dayKey}/minted`)) || 0);
    await fbPatch(env, `system/embers_daily/${dayKey}`, { minted: Number((prevMint + embersAdded).toFixed(2)) }).catch(() => {});
  }
  return { cashAdded, embersAdded, principal, netProfit };
}

// Deduct Embers FIRST then Ingots (ONLY for allowed sinks like frames/cosmetics/shop — NEVER cash pools!)
async function spendEmbersFirstOrIngots(env, player, cost, txId, typeLabel) {
  const amt = Math.max(0, Number(cost || 0));
  if (amt <= 0) return { ok: true, usedEmbers: 0, usedIngots: 0 };
  const curEmbers = Math.max(0, Number(player.bonusPoints || 0));
  const curIngots = Math.max(0, Number(player.points || 0));
  if (curEmbers + curIngots < amt) return { ok: false, usedEmbers: 0, usedIngots: 0 };

  const usedEmbers = Number(Math.min(curEmbers, amt).toFixed(2));
  const usedIngots = Number((amt - usedEmbers).toFixed(2));
  const now = Date.now();

  if (usedEmbers > 0) {
    const nextE = Number((curEmbers - usedEmbers).toFixed(2));
    player.bonusPoints = nextE;
    await fbPatch(env, `arena_world/players/${player.phone}`, { bonusPoints: nextE });
    const dayKey = new Date().toISOString().slice(0, 10);
    const prevBurn = Number((await fbGet(env, `system/embers_daily/${dayKey}/burned`)) || 0);
    await fbPatch(env, `system/embers_daily/${dayKey}`, { burned: Number((prevBurn + usedEmbers).toFixed(2)) }).catch(() => {});
  }
  if (usedIngots > 0) {
    await updatePlayerBalance(env, player, -usedIngots, { txId, type: typeLabel, delta: -usedIngots, at: now });
  }
  return { ok: true, usedEmbers, usedIngots };
}

// POST /wallet/convert-embers (+20% Voluntary Conversion, reduces requiredWagerPts 1:1)
async function handleConvertEmbers(env, player, body) {
  const idem = await checkOrLockIdempotency(env, body && body.idempotencyKey, 'conv_emb_' + player.phone);
  if (!idem.ok) return jsonResponse({ code: 'ERR_DUP_CONV', message: 'تم تنفيذ عملية التحويل هذه مسبقاً.' }, 409);

  const amt = Math.floor(Number((body && body.amountPts) || 0));
  if (!amt || amt < 10 || amt > 100000) {
    return jsonResponse({ code: 'ERR_AMT', message: 'أدنى مبلغ للتحويل الطوعي هو 10 سبائك.' }, 400);
  }
  const curPts = Number(player.points || 0);
  if (curPts < amt) {
    return jsonResponse({ code: 'ERR_FUNDS', message: 'رصيد السبائك النقدية غير كافٍ للتحويل.' }, 400);
  }

  const embersAdded = Math.floor(amt * (1 + EMBERS_VOLUNTARY_BONUS));
  const now = Date.now();
  const txId = `emb_${crypto.randomUUID().slice(0, 10)}`;
  await updatePlayerBalance(env, player, -amt, { txId, type: 'voluntary_convert_embers_20pct', delta: -amt, at: now });

  const nextEmbers = Number((Number(player.bonusPoints || 0) + embersAdded).toFixed(2));
  const nextReqWager = Math.max(0, Number((Number(player.requiredWagerPts || 0) - amt).toFixed(2)));
  player.bonusPoints = nextEmbers;
  player.requiredWagerPts = nextReqWager;

  await fbPatch(env, `arena_world/players/${player.phone}`, {
    bonusPoints: nextEmbers,
    requiredWagerPts: nextReqWager
  });

  const dayKey = new Date().toISOString().slice(0, 10);
  const prevConv = Number((await fbGet(env, `system/embers_daily/${dayKey}/converted_ingots`)) || 0);
  await fbPatch(env, `system/embers_daily/${dayKey}`, {
    converted_ingots: Number((prevConv + amt).toFixed(2))
  }).catch(() => {});

  return jsonResponse({
    ok: true,
    txId,
    ingotsConverted: amt,
    embersAdded,
    points: player.points,
    bonusPoints: nextEmbers,
    requiredWagerPts: nextReqWager,
    message: `🔥 تم تحويل ${amt} سبيكة إلى +${embersAdded} جمر سندان (+20% مكافأة فورية)!`
  });
}

// Tab 1: Pulse, Solvency Gauge & Quota Monitor (POST /admin/solvency)
async function handleAdminSolvency(env, config) {
  const dayKey = new Date().toISOString().slice(0, 10);
  const [players, pendingCashouts, towerPools, reserve, fourLegends, launchSeed, embersDaily, quotaDaily, killSwitches] = await Promise.all([
    fbGet(env, 'arena_world/players'),
    fbGet(env, 'arena_world/pending_cashouts'),
    fbGet(env, 'towers_public_pools'),
    fbGet(env, 'tower_stabilization_reserve'),
    fbGet(env, 'four_legends_treasury'),
    fbGet(env, 'system/launch_seed'),
    fbGet(env, `system/embers_daily/${dayKey}`),
    fbGet(env, `system/quota_daily/${dayKey}`),
    getArenaKillSwitches(env, true)
  ]);

  let totalPlayerIngots = 0;
  let totalPlayerEmbers = 0;
  let totalPlayers = 0;
  let verifiedF2P = 0;
  let foundersCount = 0;
  for (const p of Object.values(players || {})) {
    if (!p) continue;
    totalPlayers++;
    totalPlayerIngots += Math.max(0, Number(p.points || 0));
    totalPlayerEmbers += Math.max(0, Number(p.bonusPoints || 0));
    if (p.phoneVerified || p.telegramVerified || p.shamCashVerified) verifiedF2P++;
    if (p.isFounder || (p.cosmetics && p.cosmetics.frame_founder)) foundersCount++;
  }

  let pendingCashoutsSum = 0;
  for (const c of Object.values(pendingCashouts || {})) {
    if (c && c.status === 'pending_audit') pendingCashoutsSum += Math.max(0, Number(c.pts || 0));
  }

  let towerPoolsSum = 0;
  const poolsBreakdown = {};
  for (const [tid, po] of Object.entries(towerPools || {})) {
    const rem = Math.max(0, Number((po && po.remaining_loot_pool) || 0));
    poolsBreakdown[tid] = rem;
    towerPoolsSum += rem;
  }
  const reserveBal = Math.max(0, Number((reserve && reserve.balance) || 0));
  const legendsBal = Math.max(0, Number((fourLegends && fourLegends.pool_amount) || 0));
  const seedObj = Object.assign({ initialIngots: 10000, remainingIngots: 10000, spentIngots: 0, active: true, startedAt: Date.now(), realTreasuryCashIngots: 12000 }, launchSeed || {});
  const seedLiability = Math.max(0, Number(seedObj.remainingIngots || 0));

  const totalLiabilities = Number((totalPlayerIngots + pendingCashoutsSum + towerPoolsSum + reserveBal + legendsBal + seedLiability).toFixed(2));
  const realTreasuryCash = Number((seedObj.realTreasuryCashIngots || 0));
  const solvencyPct = totalLiabilities > 0 ? Number(((realTreasuryCash / totalLiabilities) * 100).toFixed(1)) : 100;
  const solvencyStatus = solvencyPct >= 105 ? 'green' : (solvencyPct >= 100 ? 'yellow' : 'red');

  return jsonResponse({
    ok: true,
    version: ARENA_VERSION,
    solvency: {
      status: solvencyStatus,
      ratioPct: solvencyPct,
      realTreasuryCashIngots: realTreasuryCash,
      realTreasuryCashUsd: Number((realTreasuryCash / INGOTS_PER_USD).toFixed(2)),
      totalLiabilitiesIngots: totalLiabilities,
      totalLiabilitiesUsd: Number((totalLiabilities / INGOTS_PER_USD).toFixed(2)),
      breakdown: {
        playerIngots: Number(totalPlayerIngots.toFixed(2)),
        pendingCashouts: Number(pendingCashoutsSum.toFixed(2)),
        towerPools: Number(towerPoolsSum.toFixed(2)),
        stabilizationReserve: Number(reserveBal.toFixed(2)),
        fourLegendsTreasury: Number(legendsBal.toFixed(2)),
        launchSeedRemaining: Number(seedLiability.toFixed(2))
      }
    },
    poolsBreakdown,
    embers: {
      totalCirculating: Number(totalPlayerEmbers.toFixed(2)),
      daily: embersDaily || { minted: 0, burned: 0, converted_ingots: 0 }
    },
    population: { totalPlayers, verifiedF2P, foundersCount },
    launchSeed: seedObj,
    usdToSypRate: (Number(config && config.usdToSypRate) >= 1000 ? Number(config.usdToSypRate) : 11000),
    quotaMonitor: Object.assign({ day: dayKey, worker_req: 0, gemini_tts: 0, firebase_writes: 0 }, quotaDaily || {}),
    killSwitches
  });
}

// Tab 2: Launch Seed Wallet ("قافلة السندان الافتتاحية" $75-$150) & Exchange Rate History
async function handleAdminTreasurySeed(env, body) {
  const cur = (await fbGet(env, 'system/launch_seed')) || {
    initialIngots: 10000, remainingIngots: 10000, spentIngots: 0, active: true, startedAt: Date.now(), realTreasuryCashIngots: 12000
  };
  const updates = {};
  if (body.realTreasuryCashIngots !== undefined) updates.realTreasuryCashIngots = Math.max(0, Number(body.realTreasuryCashIngots));
  if (body.initialIngots !== undefined) updates.initialIngots = Math.max(0, Math.min(25000, Number(body.initialIngots)));
  if (body.remainingIngots !== undefined) updates.remainingIngots = Math.max(0, Number(body.remainingIngots));
  if (typeof body.active === 'boolean') updates.active = body.active;
  if (body.usdToSypRate !== undefined) {
    const rate = Math.max(100, Number(body.usdToSypRate));
    await fbPatch(env, 'arena_world/config', { usdToSypRate: rate, coinToUsdRate: 0.01 });
    await fbPatch(env, `system/fx_history/${Date.now()}`, { usdToSypRate: rate, ingotsPerUsd: INGOTS_PER_USD, at: Date.now() });
  }
  updates.updatedAt = Date.now();
  await fbPatch(env, 'system/launch_seed', updates);
  await appendAdminAuditLog(env, 'TREASURY_SEED_UPDATE', 'system/launch_seed', JSON.stringify(updates).slice(0, 180));
  return jsonResponse({ ok: true, launchSeed: Object.assign(cur, updates), message: '✅ تم تحديث خزينة الملاءة وبذرة القافلة الافتتاحية وسعر الصرف.' });
}

// Tab 2: Disputes & Receipt Tickets
async function handleAdminTicketsList(env) {
  const raw = (await fbGet(env, 'arena_world/support_tickets')) || {};
  const list = Object.entries(raw).map(([id, v]) => ({ id, ...v })).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  return jsonResponse({ ok: true, tickets: list });
}

async function handleAdminTicketsResolve(env, body) {
  const ticketId = String((body && body.ticketId) || '').trim();
  const status = String((body && body.status) || 'resolved').trim();
  const adminNote = String((body && body.adminNote) || '').trim().slice(0, 300);
  if (!ticketId) return jsonResponse({ code: 'ERR_PARAM', message: 'معرّف التذكرة مطلوب.' }, 400);
  await fbPatch(env, `arena_world/support_tickets/${ticketId}`, { status, adminNote, resolvedAt: Date.now() });
  await appendAdminAuditLog(env, 'TICKET_RESOLVE', ticketId, `${status}: ${adminNote}`);
  return jsonResponse({ ok: true, message: '✅ تم تحديث حالة التذكرة بنجاح.' });
}

// v2.5.2 (P0): Unified Admin Proxy to Forge Worker via INTER_WORKER_SECRET (single ADMIN_PASS login from admin.html)
function extractCleanForgeOrigin(rawUrl) {
  const s = String(rawUrl || '').trim();
  const m = s.match(/https?:\/\/[a-zA-Z0-9.-]+(?::\d+)?/);
  return m ? m[0].replace(/\/+$/, '') : 'https://moaath-arena-forge-worker.moaathallii.workers.dev';
}

async function handleAdminForgeOpsProxy(env, body) {
  const cleanedForge = extractCleanForgeOrigin(env.FORGE_WORKER_URL);
  const headers = { 'Content-Type': 'application/json' };
  if (env.INTER_WORKER_SECRET) headers['X-Inter-Worker-Secret'] = String(env.INTER_WORKER_SECRET).trim();
  if (env.ADMIN_API_SECRET) headers['X-Admin-Secret'] = String(env.ADMIN_API_SECRET).trim();
  const payload = Object.assign({}, body || {});
  // Auto-normalize plain Syrian phone (09xxxxxxxx) -> arena_09xxxxxxxx for Sandbox & Push
  if (payload.target_uid && /^09\d{7,10}$/.test(String(payload.target_uid).trim())) {
    payload.target_uid = 'arena_' + String(payload.target_uid).trim();
  }
  try {
    const resp = await fetch(`${cleanedForge}/api/admin/test-sandbox`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    const data = await resp.json().catch(() => ({ ok: false, message: `Forge Worker HTTP ${resp.status}` }));
    return jsonResponse(data, resp.status);
  } catch (err) {
    return jsonResponse({ ok: false, code: 'FORGE_PROXY_ERR', message: `تعذّر الاتصال بخادم الحدادة: ${String(err && err.message || err)}` }, 502);
  }
}


async function handleAdminMigrateHeroesV3(env) {
  const players = (await fbGet(env, 'arena_world/players')) || {};
  let scanned = 0;
  let migrated = 0;
  for (const [phone, p] of Object.entries(players)) {
    if (!p || typeof p !== 'object') continue;
    scanned++;
    const nextChar = normalizeCharId(p.activeCharacterId);
    const nextUnlocked = migrateUnlockedCharsMap(p.unlockedChars);
    const nextVips = {};
    for (const [k, v] of Object.entries(p.vipCharacters || {})) {
      nextVips[normalizeCharId(k)] = v;
    }
    const changed = nextChar !== p.activeCharacterId
      || JSON.stringify(nextUnlocked) !== JSON.stringify(p.unlockedChars || {})
      || JSON.stringify(nextVips) !== JSON.stringify(p.vipCharacters || {});
    if (changed) {
      await fbPatch(env, `arena_world/players/${phone}`, {
        activeCharacterId: nextChar,
        unlockedChars: nextUnlocked,
        vipCharacters: nextVips
      });
      migrated++;
    }
  }
  await appendAdminAuditLog(env, 'MIGRATE_HEROES_V3', 'arena_world/players', `scanned=${scanned}, migrated=${migrated}`);
  return jsonResponse({ ok: true, scanned, migrated, message: `✅ تم ترحيل ${migrated} حساباً من أصل ${scanned} إلى الأبطال الـ 18 الجدد بدون أي خسارة.` });
}

// Tab 8: Surgical Kill-Switches (<1s sync with Forge Worker via INTER_WORKER_SECRET)
async function handleAdminKillSwitches(env, body) {
  const cur = await getArenaKillSwitches(env, true);
  const next = Object.assign({}, cur);
  for (const k of ['global_maintenance', 'withdraw_paused', 'market_paused', 'forge_paused', 'towers_paused']) {
    if (typeof body[k] === 'boolean') next[k] = body[k];
  }
  if (body.tower_locks && typeof body.tower_locks === 'object') {
    next.tower_locks = Object.assign({}, cur.tower_locks || {}, body.tower_locks);
  }
  next.updatedAt = Date.now();
  await fbPatch(env, 'system/killSwitches', next);
  _arenaKsCache = { data: next, fetchedAt: Date.now() };

  // Instant invalidation push to moaath-arena-forge-worker (<1s response)
  let forgeSynced = false;
  const forgeUrl = env.FORGE_WORKER_URL ? extractCleanForgeOrigin(env.FORGE_WORKER_URL) : '';
  if (forgeUrl) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (env.INTER_WORKER_SECRET) headers['X-Inter-Worker-Secret'] = String(env.INTER_WORKER_SECRET).trim();
      if (env.ADMIN_API_SECRET) headers['X-Admin-Secret'] = String(env.ADMIN_API_SECRET).trim();
      const resp = await fetch(`${forgeUrl}/api/internal/invalidate-switches`, { method: 'POST', headers, body: '{}' });
      forgeSynced = resp.ok;
    } catch (_) {}
  }

  await appendAdminAuditLog(env, 'KILL_SWITCH_UPDATE', 'system/killSwitches', `forgeSynced=${forgeSynced} | ${JSON.stringify(next).slice(0, 140)}`);
  return jsonResponse({ ok: true, killSwitches: next, forgeSynced, message: '⚡ تم تطبيق الأقفال الجراحية ومزامنة الخادمين فوراً.' });
}

// Tab 8: Alpha Gate (Invite-Only Closed Alpha 30-50 Testers)
async function handleAdminAlphaGate(env, body) {
  const updates = {};
  if (typeof body.alphaGateEnabled === 'boolean') updates.alphaGateEnabled = body.alphaGateEnabled;
  if (Array.isArray(body.inviteCodes)) {
    updates.alphaInviteCodes = body.inviteCodes.map((c) => String(c || '').trim().toUpperCase()).filter((c) => c.length >= 4).slice(0, 200);
  }
  if (body.generateCount && Number(body.generateCount) > 0) {
    const cnt = Math.min(50, Math.floor(Number(body.generateCount)));
    const curCfg = (await fbGet(env, 'arena_world/config')) || {};
    const existing = Array.isArray(curCfg.alphaInviteCodes) ? curCfg.alphaInviteCodes : [];
    const generated = [];
    for (let i = 0; i < cnt; i++) {
      generated.push('ANVIL-' + crypto.randomUUID().slice(0, 6).toUpperCase());
    }
    updates.alphaInviteCodes = Array.from(new Set([...existing, ...generated]));
  }
  await fbPatch(env, 'arena_world/config', updates);
  await appendAdminAuditLog(env, 'ALPHA_GATE_UPDATE', 'arena_world/config', `enabled=${updates.alphaGateEnabled} codes=${(updates.alphaInviteCodes || []).length}`);
  return jsonResponse({ ok: true, ...updates, message: '🛡️ تم تحديث إعدادات بوابة الروّاد المغلقة (Alpha Gate).' });
}

// Tab 8: Grant Founder Title + Frame + 200 Welcome Embers
async function handleAdminGrantFounder(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  const bonusEmbers = Math.max(0, Math.min(2000, Math.floor(Number((body && body.embers) ?? 200))));
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  const player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);

  const cos = { ...(player.cosmetics || {}), frame_founder: true };
  const nextEmbers = Number((Number(player.bonusPoints || 0) + bonusEmbers).toFixed(2));
  await fbPatch(env, `arena_world/players/${phone}`, {
    isFounder: true,
    cosmetics: cos,
    activeFrame: 'frame_founder',
    equippedTitle: '⚒️ مؤسس السندان (Founder)',
    bonusPoints: nextEmbers
  });
  await pushPlayerNotification(env, phone, {
    kind: 'founder_grant',
    title: '⚒️ وسام مؤسس السندان (Founder)!',
    body: `مبارك! مُنحت إطار ولقب «مؤسس السندان» الدائم + ${bonusEmbers} 🔥 جمر ترحيبي.`
  });
  await appendAdminAuditLog(env, 'FOUNDER_GRANT', phone, `Founder + ${bonusEmbers} Embers`);
  return jsonResponse({ ok: true, phone, bonusPoints: nextEmbers, message: `⚒️ تم منح إطار ولقب مؤسس السندان + ${bonusEmbers} 🔥 للاعب ${phone}.` });
}

// Tab 8: Double-Confirmed Clean Alpha Reset (Addendum v3.2.1: Preserves testers as Founders + 200 Embers if requested)
async function handleAdminAlphaCleanReset(env, body) {
  const code1 = String((body && body.confirmCode) || '').trim();
  const code2 = String((body && body.confirmPhrase) || '').trim();
  if (code1 !== 'RESET_ALPHA_V250' || code2 !== 'CONFIRM_CLEAN_ALPHA') {
    return jsonResponse({
      code: 'ERR_DOUBLE_CONFIRM',
      message: 'يتطلب التصفير النظيف تحققاً مزدوجاً: confirmCode=RESET_ALPHA_V250 و confirmPhrase=CONFIRM_CLEAN_ALPHA.'
    }, 400);
  }
  const rewardPrevTesters = body.rewardFounders !== false;
  const oldPlayers = rewardPrevTesters ? ((await fbGet(env, 'arena_world/players')) || {}) : {};
  const now = Date.now();

  await Promise.all([
    fbDelete(env, 'arena_world/ledger'),
    fbDelete(env, 'arena_world/sessions'),
    fbDelete(env, 'arena_world/pvp_matches'),
    fbDelete(env, 'arena_world/weekly_tournaments'),
    fbDelete(env, 'arena_world/weekly_history'),
    fbDelete(env, 'arena_world/pending_cashouts'),
    fbDelete(env, 'arena_world/pending_topups'),
    fbDelete(env, 'arena_world/notifications'),
    fbDelete(env, 'arena_world/admin_alerts'),
    fbDelete(env, 'arena_world/idem'),
    fbDelete(env, 'extraction_runs'),
    fbDelete(env, 'market_listings')
  ]);

  if (rewardPrevTesters && Object.keys(oldPlayers).length > 0) {
    const cleanPlayers = {};
    for (const [ph, p] of Object.entries(oldPlayers)) {
      if (!p) continue;
      cleanPlayers[ph] = {
        phone: ph,
        displayName: p.displayName || p.name || 'مؤسس',
        name: p.name || p.displayName || 'مؤسس',
        arenaPassHash: p.arenaPassHash || '',
        activeCharacterId: 'hero_kael',
        activeFrame: 'frame_founder',
        equippedTitle: '⚒️ مؤسس السندان (Founder)',
        isFounder: true,
        points: 0,
        bonusPoints: 200,
        requiredWagerPts: 0,
        verifiedCheckpointBalance: 0,
        xp: 0,
        wins: 0,
        losses: 0,
        winStreak: 0,
        recordsBroken: 0,
        totalRoundsPlayed: 0,
        phoneVerified: Boolean(p.phoneVerified || p.telegramVerified || p.shamCashVerified),
        lastDeviceId: p.lastDeviceId || '',
        deviceToken: p.deviceToken || '',
        inventory: {},
        cosmetics: { frame_founder: true },
        shopHistory: [],
        frozen: false,
        antiCheatFlags: 0,
        createdAt: p.createdAt || now
      };
    }
    await fbDelete(env, 'arena_world/players');
    await fbPatch(env, 'arena_world/players', cleanPlayers);
  } else {
    await fbDelete(env, 'arena_world/players');
  }

  await fbPatch(env, 'arena_world/admin_stats', { totalRevenuePts: 0, referralPaidPts: 0, bySource: {}, resetAt: now });
  await fbPatch(env, 'arena_world/config', {
    minCashoutPts: AML_MIN_CASHOUT_INGOTS,
    minTopupSYP: AML_MIN_TOPUP_INGOTS,
    weeklyEntryCostPts: WEEKLY_DEFAULT_ENTRY_FEE,
    weeklyAdminPct: 10,
    weeklySeedPct: 8,
    recordWinnerPct: 70,
    recordAdminPct: 20,
    recordSeedPct: 10,
    pvpWinnerPct: 90,
    alphaResetAt: now
  });
  await ensureWeeklyTournament(env, 'tower_match');
  await appendAdminAuditLog(env, 'ALPHA_CLEAN_RESET', 'arena_world', `Clean Alpha v2.5.0 Reset (foundersPreserved=${rewardPrevTesters})`);
  return jsonResponse({
    ok: true,
    foundersPreserved: rewardPrevTesters ? Object.keys(oldPlayers).length : 0,
    message: '✅ تم التصفير النظيف لإطلاق الروّاد (Alpha v2.5.0) ومنح المختبرين إطار Founder + 200 🔥 جمر.'
  });
}

// Compressed Gzip DB Snapshot (.json.gz) + Telegram Bot Daily Delivery (Zero R2 / Zero Bank Card!)
async function buildCompressedSnapshotGz(env, config) {
  const [players, pendingCashouts, pendingTopups, adminStats, records, towerPools, reserve, legends, launchSeed, killSwitches] = await Promise.all([
    fbGet(env, 'arena_world/players'),
    fbGet(env, 'arena_world/pending_cashouts'),
    fbGet(env, 'arena_world/pending_topups'),
    fbGet(env, 'arena_world/admin_stats'),
    fbGet(env, 'arena_world/admin_records'),
    fbGet(env, 'towers_public_pools'),
    fbGet(env, 'tower_stabilization_reserve'),
    fbGet(env, 'four_legends_treasury'),
    fbGet(env, 'system/launch_seed'),
    getArenaKillSwitches(env, true)
  ]);

  const sanitizedPlayers = {};
  for (const [ph, p] of Object.entries(players || {})) {
    if (!p) continue;
    const { deviceToken, arenaPassHash, ...safeP } = p;
    sanitizedPlayers[ph] = safeP;
  }

  const payload = {
    project: 'Anvil Towers',
    version: ARENA_VERSION,
    exportedAt: new Date().toISOString(),
    config: {
      minCashoutPts: config.minCashoutPts || AML_MIN_CASHOUT_INGOTS,
      usdToSypRate: config.usdToSypRate || 11000,
      ingotsPerUsd: INGOTS_PER_USD,
      alphaGateEnabled: Boolean(config.alphaGateEnabled)
    },
    killSwitches,
    launchSeed: launchSeed || {},
    adminStats: adminStats || {},
    towerPools: towerPools || {},
    stabilizationReserve: reserve || {},
    fourLegendsTreasury: legends || {},
    records: records || {},
    pendingTopups: pendingTopups || {},
    pendingCashouts: pendingCashouts || {},
    playersCount: Object.keys(sanitizedPlayers).length,
    players: sanitizedPlayers
  };

  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));
  const cs = new CompressionStream('gzip');
  const writer = cs.writable.getWriter();
  writer.write(jsonBytes);
  writer.close();
  const gzBuf = await new Response(cs.readable).arrayBuffer();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return {
    filename: `anvil_towers_snapshot_${stamp}.json.gz`,
    gzBytes: new Uint8Array(gzBuf),
    rawBytesLen: jsonBytes.length,
    playersCount: payload.playersCount
  };
}

async function sendSnapshotToTelegram(env, snap, trigger = 'manual') {
  const botToken = String(env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(env.TELEGRAM_ADMIN_CHAT_ID || '').trim();
  if (!botToken || !chatId) return { sent: false, reason: 'TELEGRAM_NOT_CONFIGURED' };

  const fd = new FormData();
  fd.append('chat_id', chatId);
  fd.append('caption', `🛡️ نسخة احتياطية مضغوطة — أبراج السندان (${ARENA_VERSION})
النوع: ${trigger}
اللاعبون: ${snap.playersCount}
الحجم المضغوط: ${(snap.gzBytes.length / 1024).toFixed(1)} KB`);
  fd.append('document', new Blob([snap.gzBytes], { type: 'application/gzip' }), snap.filename);

  const resp = await fetch(`https://api.telegram.org/bot${botToken}/sendDocument`, { method: 'POST', body: fd });
  return { sent: resp.ok, status: resp.status };
}

async function handleAdminSnapshotGz(env, config, body) {
  const snap = await buildCompressedSnapshotGz(env, config);
  if (body && body.sendToTelegram) {
    const tg = await sendSnapshotToTelegram(env, snap, 'admin_tab8');
    await appendAdminAuditLog(env, 'SNAPSHOT_TELEGRAM', snap.filename, `sent=${tg.sent} size=${snap.gzBytes.length}`);
    return jsonResponse({ ok: true, filename: snap.filename, compressedKb: Number((snap.gzBytes.length / 1024).toFixed(1)), telegram: tg });
  }
  // Direct binary .json.gz download to Admin phone
  return new Response(snap.gzBytes, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': __ACTIVE_CORS_ORIGIN_V301, 'Vary': 'Origin',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Session, X-Device-Id',
      'Content-Type': 'application/gzip',
      'Content-Disposition': `attachment; filename="${snap.filename}"`,
      'Cache-Control': 'no-store'
    }
  });
}

// Telegram Bot Webhook for Zero-Cost F2P Phone Verification (Share Contact)
async function handleTelegramWebhook(env, body) {
  const msg = body && body.message;
  if (!msg || !msg.chat) return jsonResponse({ ok: true, ignored: true });
  const chatId = String(msg.chat.id);
  const botToken = String(env.TELEGRAM_BOT_TOKEN || '').trim();

  if (msg.contact && msg.contact.phone_number) {
    const digits = String(msg.contact.phone_number).replace(/[^0-9]/g, '');
    const local09 = digits.startsWith('963') ? ('0' + digits.slice(3)) : (digits.startsWith('0') ? digits : ('0' + digits));
    const candidates = Array.from(new Set([digits, local09]));
    let matchedPhone = null;
    for (const c of candidates) {
      const p = await fbGet(env, `arena_world/players/${c}`);
      if (p && p.phone) { matchedPhone = c; break; }
    }
    if (matchedPhone) {
      await fbPatch(env, `arena_world/players/${matchedPhone}`, {
        phoneVerified: true,
        telegramVerified: true,
        telegramChatId: chatId,
        telegramVerifiedAt: Date.now()
      });
      if (botToken) {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text: '✅ تم توثيق رقمك في «أبراج السندان» بنجاح! يمكنك الآن تداول مواد الاستكشاف بعد الطابق 10 في البرج الأول.' })
        }).catch(() => {});
      }
      return jsonResponse({ ok: true, verified: matchedPhone });
    }
  }
  return jsonResponse({ ok: true });
}

async function runDailyTelegramSnapshotIfDue(env) {
  const now = new Date();
  if (now.getUTCHours() !== 0) return; // Runs once daily during 00:00 UTC hour
  const dayKey = now.toISOString().slice(0, 10);
  const lastDay = await fbGet(env, 'system/last_tg_snapshot_day');
  if (lastDay === dayKey) return;
  const config = (await fbGet(env, 'arena_world/config')) || {};
  const snap = await buildCompressedSnapshotGz(env, config);
  const tg = await sendSnapshotToTelegram(env, snap, 'daily_cron_utc00');
  if (tg.sent) {
    await fbPatch(env, 'system', { last_tg_snapshot_day: dayKey });
  }
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(Promise.all([
      runHourlyAutoVoiceBatch(env, false).catch(() => {}),
      runDailyTelegramSnapshotIfDue(env).catch(() => {})
    ]));
  },
  async fetch(request, env, ctx) {
    try {
      __ACTIVE_CORS_ORIGIN_V301 = resolveAllowedOriginV301(request);
      if (request.method === 'OPTIONS') return corsResponse(null, 204);

      const url = new URL(request.url);

      if (request.method === 'GET' && url.pathname === '/health') {
        const hasUrl = Boolean(env.FIREBASE_DB_URL && env.FIREBASE_DB_URL.trim());
        const hasSecret = Boolean(env.FIREBASE_DB_SECRET && env.FIREBASE_DB_SECRET.trim());
        let fbTest = 'not_tested';
        if (hasUrl && hasSecret) {
          const baseUrl = normalizeDbUrl(env.FIREBASE_DB_URL);
          const testRes = await fetch(`${baseUrl}/arena_world/config.json?auth=${encodeURIComponent(env.FIREBASE_DB_SECRET.trim())}`);
          fbTest = testRes.ok ? 'connected_ok' : `firebase_http_${testRes.status}`;
        }
        return jsonResponse({ ok: true, version: ARENA_VERSION, hasUrl, hasSecret, fbTest, embers_v250: true, aml_v250: true, surgical_switches: true, tg_gzip_backup: Boolean(env.TELEGRAM_BOT_TOKEN) });
      }

      if (request.method !== 'POST') return jsonResponse({ code: 'ERR_METHOD', message: 'POST only' }, 405);
      if (ctx && typeof ctx.waitUntil === 'function' && Math.random() < 0.1) {
        ctx.waitUntil(trackQuotaCounter(env, 'worker_req', 10));
      }

      if (!env.FIREBASE_DB_URL || !env.FIREBASE_DB_SECRET) {
        return jsonResponse({
          code: 'ERR_ENV_MISSING',
          message: 'متغيرات Firebase السرية (FIREBASE_DB_URL أو FIREBASE_DB_SECRET) غير مضبوطة بالاسم الصحيح في Cloudflare.'
        }, 500);
      }

      const body = await request.json().catch(() => ({}));
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(runHourlyAutoVoiceBatch(env, false).catch(() => {}));
      }
      const config = (await fbGet(env, 'arena_world/config')) || {};

      // Webhook بوت Telegram لتوثيق أرقام الـ F2P مجاناً
      if (url.pathname === '/webhook/telegram') {
        return await handleTelegramWebhook(env, body);
      }

      // أ) نقاط نهاية الإدارة المستقلة (بدون أي ارتباط بالمتجر)
      if (url.pathname === '/admin/login') {
        if (!checkAuthRateLimitV301(request, 'admin_login', 8, 60000)) {
          return jsonResponse({ code: 'ERR_RATE_LIMIT', message: 'محاولات دخول كثيرة — انتظر دقيقة قبل المحاولة مجدداً.' }, 429);
        }
        return await handleAdminLogin(env, body, request);
      }
      if (url.pathname.startsWith('/auth/')) {
        if (!checkAuthRateLimitV301(request, 'auth_ep', 20, 60000)) {
          return jsonResponse({ code: 'ERR_RATE_LIMIT', message: 'طلبات مصادقة متكررة — انتظر لحظات ثم أعد المحاولة.' }, 429);
        }
      }
      if (url.pathname === '/admin/logout') {
        return await handleAdminLogout(env, request);
      }
      if (url.pathname.startsWith('/admin/')) {
        const admAuth = await verifyAdminSession(env, request);
        if (!admAuth.ok) {
          return jsonResponse({ code: 'ERR_ADMIN_ONLY', message: `صلاحية الإدارة مطلوبة. [${admAuth.reason || 'UNAUTHORIZED'}]` }, 403);
        }
        switch (url.pathname) {
          case '/admin/dashboard':
            return await handleAdminDashboard(env, config);
          case '/admin/requests/poll':
            return await handleAdminRequestsPoll(env, config);
          case '/admin/config':
            return await handleAdminUpdateConfig(env, body);
          case '/admin/cashout/resolve':
            return await handleAdminResolveCashout(env, body);
          case '/admin/player/unfreeze':
            return await handleAdminUnfreeze(env, body);
          case '/admin/weekly/config':
            return await handleAdminWeeklyConfig(env, body);
          case '/admin/weekly/settle':
            return await handleAdminWeeklySettle(env, body);
          case '/admin/frames/config':
            return await handleAdminFramesConfig(env, body);
          case '/admin/frames/bulk':
            return await handleAdminFramesBulk(env, body, config);
          case '/admin/broadcast':
            return await handleAdminBroadcast(env, body);
          case '/admin/player/trust':
            return await handleAdminPlayerTrust(env, body);
          case '/admin/topup/resolve':
            return await handleAdminResolveTopup(env, body);
          case '/admin/records/reset':
            return await handleAdminResetRecord(env, body);
          case '/admin/event/status':
            return await handleEventStatus(env, null);
          case '/admin/event/config':
            return await handleAdminEventConfig(env, body);
          case '/admin/event/settle':
            return await handleAdminEventSettle(env);
          case '/admin/players/list':
            return await handleAdminPlayersList(env, body);
          case '/admin/player/update':
            return await handleAdminPlayerUpdate(env, body);
          case '/admin/player/ledger':
            return await handleAdminPlayerLedger(env, body);
          case '/admin/shop/config':
            return await handleAdminShopConfig(env, body, config);
          case '/admin/character/price':
            return await handleAdminCharacterPrice(env, body, config);
          case '/admin/skills/config':
            return await skillMarket.handleAdminSkillsConfig(env, body, config);
          case '/admin/shop/bulk':
            return await handleAdminShopBulk(env, body, config);
          case '/admin/player/notify':
            return await handleAdminPlayerNotify(env, body);
          case '/admin/player/inventory-grant':
            return await handleAdminPlayerInventoryGrant(env, body);
          case '/admin/player/vip-grant':
            return await handleAdminPlayerVipGrant(env, body);
          case '/admin/backup/export':
            return await handleAdminBackupExport(env, config);
          case '/admin/alerts/clear':
            return await handleAdminAlertsClear(env);
          case '/admin/player/reset-pass':
            return await handleAdminPlayerResetPass(env, body);
          case '/admin/player/unbind-device':
            return await handleAdminPlayerUnbindDevice(env, body);
          case '/admin/voice/generate':
            return await handleAdminVoiceGenerate(env, body);
          case '/admin/voice/preview':
            return await handleAdminVoicePreview(env, body);
          case '/admin/voice/list':
            return await handleAdminVoiceList(env);
          case '/admin/voice/auto-batch':
            return await handleAdminVoiceAutoBatch(env);
          case '/admin/health':
            return await handleAdminSystemHealth(env, config);
          case '/admin/telemetry/resolve':
            return await handleAdminTelemetryResolve(env, body);
          case '/admin/audit/list':
            return await handleAdminAuditList(env, config);
          case '/admin/solvency':
            return await handleAdminSolvency(env, config);
          case '/admin/treasury/seed':
            return await handleAdminTreasurySeed(env, body);
          case '/admin/tickets/list':
            return await handleAdminTicketsList(env);
          case '/admin/tickets/resolve':
            return await handleAdminTicketsResolve(env, body);
          case '/admin/kill-switches':
            return await handleAdminKillSwitches(env, body);
          case '/admin/forge-ops':
            return await handleAdminForgeOpsProxy(env, body);
          case '/admin/migrate-heroes-v3':
            return await handleAdminMigrateHeroesV3(env);
          case '/admin/alpha-gate':
            return await handleAdminAlphaGate(env, body);
          case '/admin/founder/grant':
            return await handleAdminGrantFounder(env, body);
          case '/admin/backup/snapshot-gz':
            return await handleAdminSnapshotGz(env, config, body);
          case '/admin/alpha/clean-reset':
            return await handleAdminAlphaCleanReset(env, body);
          case '/admin/game/reset-all':
            return await handleAdminResetAllGameData(env, body);
          default:
            return jsonResponse({ code: 'ERR_404', message: 'مسار إدارة غير موجود' }, 404);
        }
      }

      const arenaKs = await getArenaKillSwitches(env);
      if (config.killSwitch === true || arenaKs.global_maintenance === true) {
        return jsonResponse({ maintenance: true, message: 'أبراج السندان في صيانة طارئة مؤقتة — نعود خلال لحظات.' }, 503);
      }

      // ب-0) نقطة معاينة عامة لشاشة الدخول الأول (الجوائز الأسبوعية الحية)
      if (url.pathname === '/public/preview') {
        return await handlePublicPreview(env, config);
      }
      // نقطة التحقق من تحديثات تطبيق الأندرويد (APK In-App Updater)
      if (url.pathname === '/public/app-version') {
        return await handlePublicAppVersion(env, config);
      }

      // تم عزل المنصة بالكامل عن أي جسر خارجي


      // ج) نقاط نهاية تطبيق عالم التحديات (Arena PWA)
      if (url.pathname === '/auth/bind') {
        return await handleBindDevice(env, body, config);
      }
      if (url.pathname === '/auth/register-shared') {
        return await handleSharedRegister(env, body, config);
      }
      if (url.pathname === '/auth/login-shared') {
        return await handleSharedLogin(env, body, config);
      }
      if (url.pathname === '/auth/guest') {
        return await handleGuestAuth(env, body, config);
      }

      const authHeader = request.headers.get('Authorization') || '';
      const token = authHeader.replace('Bearer ', '');
      const player = await verifyDeviceToken(env, token);
      if (!player) return jsonResponse({ code: 'ERR_AUTH_01', message: 'جلسة غير صالحة، أعد ربط الجهاز.' }, 401);
      if (player.frozen) return jsonResponse({ code: 'ERR_FROZEN', message: 'الحساب مجمد للمراجعة الأمنية.' }, 403);

      switch (url.pathname) {
        case '/player/profile':
          return await handleProfile(env, player, config, request);
        case '/character/select':
          return await handleSelectCharacter(env, player, body, config);
        case '/character/buy':
          return await handleBuyCharacter(env, player, body, config);
        case '/skills/chest/open':
          return await skillMarket.handleSkillChestOpen(env, player, body, config);
        case '/skills/equip':
          return await skillMarket.handleSkillEquip(env, player, body);
        case '/skills/forge':
          return await skillMarket.handleSkillForge(env, player, body);
        case '/market/listings':
          return await skillMarket.handleMarketListings(env, player, config);
        case '/market/list':
          return await skillMarket.handleMarketList(env, player, body, config);
        case '/market/cancel':
          return await skillMarket.handleMarketCancel(env, player, body);
        case '/market/buy':
          return await skillMarket.handleMarketBuy(env, player, body, config);
        case '/shop/buy':
          return await handleShopBuy(env, player, body, config);
        case '/cosmetic/equip':
          return await handleEquipCosmetic(env, player, body);
        case '/session/start':
          return await handleSessionStart(env, player, body, config);
        case '/session/submit':
          return await handleSessionSubmit(env, player, body, config);
        case '/weekly/status':
          return await handleWeeklyStatus(env, player);
        case '/pvp/list':
          return await handlePvpList(env, player, body);
        case '/pvp/bounty-leaders':
          return await handlePvpBountyLeaders(env);
        case '/pvp/cancel':
          return await handlePvpCancel(env, player, body);
        case '/pvp/prestige/equip':
          return await handleEquipPvpPrestige(env, player, body);
        case '/pvp/create':
          return await handlePvpCreate(env, player, body, config);
        case '/pvp/join':
          return await handlePvpJoin(env, player, body, config);
        case '/wallet/convert-embers':
          return await handleConvertEmbers(env, player, body);
        case '/bridge/cashout':
          return await handleCashoutRequest(env, player, body, config);
        case '/bridge/shamcash-topup-request':
          return await handleShamCashTopupRequest(env, player, body, config);
        case '/tower/streak/claim':
          return await handleTowerStreakClaim(env, player);
        case '/tower/cosmetic/equip':
          return await handleTowerCosmeticEquip(env, player, body);
        case '/tower/taunt/open-crate':
          return await handleOpenTauntCrate(env, player, body);
        case '/tower/taunt/equip':
          return await handleEquipTaunt(env, player, body);
        case '/tower/taunt/send':
          return await handleSendTaunt(env, player, body);
        case '/player/notifications/read':
          return await handleReadNotifications(env, player, body);
        case '/player/milestone/claim':
          return await handleClaimWeeklyMilestone(env, player, body);
        case '/player/title/equip':
          return await handleEquipAchievementTitle(env, player, body);
        case '/squad/status':
          return await handleSquadStatus(env, player);
        case '/squad/create':
          return await handleSquadCreate(env, player, body);
        case '/squad/join':
          return await handleSquadJoin(env, player, body);
        case '/squad/leave':
          return await handleSquadLeave(env, player);
        case '/event/status':
          return await handleEventStatus(env, player);
        case '/voice/get':
          return await handleVoiceGet(env, player, body);
        default:
          return jsonResponse({ code: 'ERR_404', message: 'مسار غير موجود' }, 404);
      }
    } catch (err) {
      return jsonResponse({
        code: 'ERR_WORKER_EX',
        message: `خطأ داخلي في الخادم: ${err && err.message ? err.message : 'Unknown error'}`
      }, 500);
    }
  }
};

function normalizeDbUrl(rawUrl) {
  let u = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (u && !u.startsWith('http://') && !u.startsWith('https://')) u = 'https://' + u;
  return u;
}



const logAdminAudit = (...args) => appendAdminAuditLog(...args);

async function appendAdminAuditLog(env, action, target, summary) {
  try {
    const id = `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    await fbPatch(env, `arena_world/admin_audit_log/${id}`, {
      action: String(action || ''),
      target: String(target || ''),
      summary: String(summary || ''),
      at: Date.now()
    });
  } catch (_) {}
}

async function handleAdminDashboard(env, config) {
  await processDueAutoCashouts(env, config);
  const [cashouts, topups, alerts, players, adminStats, recordsRaw, voiceIndexRaw, voiceStateRaw, weeklyHistRaw, telemRevRaw] = await Promise.all([
    fbGet(env, 'arena_world/pending_cashouts'),
    fbGet(env, 'arena_world/pending_topups'),
    fbGet(env, 'arena_world/admin_alerts'),
    fbGet(env, 'arena_world/players'),
    fbGet(env, 'arena_world/admin_stats'),
    fbGet(env, 'arena_world/admin_records'),
    fbGet(env, 'arena_world/voice_cache_index'),
    fbGet(env, 'arena_world/voice_auto_state'),
    fbGet(env, 'arena_world/weekly_history'),
    fbGet(env, 'arena_world/telemetry_review')
  ]);
  const records = recordsRaw || {};
  const allTopups = topups ? Object.entries(topups).map(([txId, v]) => ({ txId, kind: 'topup', ...v })) : [];
  const allCashouts = cashouts ? Object.entries(cashouts).map(([txId, v]) => ({ txId, kind: 'cashout', ...v })) : [];

  const pendingTopups = allTopups
    .filter((t) => t.status === 'pending')
    .sort((a, b) => a.createdAt - b.createdAt);

  const pendingCashouts = allCashouts
    .filter((c) => c.status === 'pending_audit')
    .sort((a, b) => a.createdAt - b.createdAt);

  const requestsArchive = [
    ...allTopups.filter((t) => t.status && t.status !== 'pending'),
    ...allCashouts.filter((c) => c.status && c.status !== 'pending_audit')
  ]
    .sort((a, b) => Number(b.resolvedAt || b.createdAt || 0) - Number(a.resolvedAt || a.createdAt || 0))
    .slice(0, 30);
  const recentAlerts = alerts
    ? Object.entries(alerts).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.at - a.at).slice(0, 15)
    : [];
  const frozenPlayers = players
    ? Object.values(players).filter((p) => p.frozen).map((p) => ({ phone: p.phone, displayName: p.displayName, points: p.points, flags: p.antiCheatFlags || 0 }))
    : [];

  return jsonResponse({
    ok: true,
    config: {
      killSwitch: Boolean(config.killSwitch),
      welcomePoints: Number(config.welcomePoints || 0),
      minCashoutPts: Number(config.minCashoutPts || 100),
      pvpHouseEdgePct: Number(config.pvpHouseEdgePct || 10),
      coinToUsdRate: Number(config.coinToUsdRate || (1 / Number(config.usdToSypRate || 11000))),
      buyRateSYP: Number(config.buyRateSYP || 1),
      cashoutRateSYP: Number(config.cashoutRateSYP || 1),
      usdToSypRate: (Number(config.usdToSypRate) >= 1000 ? Number(config.usdToSypRate) : 11000),
      recordEntryCostPts: Number(config.recordEntryCostPts || 10),
      weeklyEntryCostPts: Number(config.weeklyEntryCostPts || 15),
      ...getEffectiveEconomyRatios(config),
      guardianMaxOverPct: Math.min(100, Math.max(5, Math.floor(Number(config.guardianMaxOverPct || 15)))),
      appRelease: (config && config.appRelease && typeof config.appRelease === 'object')
        ? config.appRelease
        : { versionCode: 96, versionName: '1.0.0', apkUrl: '', changelog: 'الإصدار الرسمي الأول لتطبيق عالم تحديات معاذ.', forceUpdate: false },
      dynamicBoostEnabled: config.dynamicBoostEnabled !== false,
      dynamicBoostStepPts: Number(config.dynamicBoostStepPts || 100),
      dynamicBoostPctPerStep: Number(config.dynamicBoostPctPerStep || 8),
      dynamicBoostMaxPct: Number(config.dynamicBoostMaxPct || 80),
      recordDynamicBoostPct: computeDynamicBoostPct(config, 'record', Number((records.tower_match && records.tower_match.jackpotPts) || 120)),
      autoRolloverWeekly: config.autoRolloverWeekly !== false,
      autoCashoutEnabled: Boolean(config.autoCashoutEnabled),
      autoCashoutMaxPts: Number(config.autoCashoutMaxPts || 200),
      autoCashoutMinWins: Number(config.autoCashoutMinWins || 3),
      minTopupSYP: Number(config.minTopupSYP || 25),
      shamCashCashoutEnabled: Boolean(config.shamCashCashoutEnabled),
      shamCashTopupEnabled: Boolean(config.shamCashTopupEnabled),
      adminShamCashId: String(config.adminShamCashId || ''),
      adminWhatsApp: String(config.adminWhatsApp || '963965461504'),
      gameEntryFees: getEffectiveGameEntryFees(config),
      lockedModes: getLockedModesConfig(config),
      broadcast: getActiveBroadcast(config)
    },
    shopCatalog: getEffectiveShopCatalog(config),
    charPrices: getEffectiveCharPrices(config),
    skillConfig: getEffectiveSkillConfig(config),
    adminProfit: (() => {
      const totalPts = Number((adminStats && adminStats.totalRevenuePts) || 0);
      const buySyp = Number(config.buyRateSYP || 1);
      const sypRate = Math.max(1, Number(config.usdToSypRate || 11000));
      const totalSyp = Math.round(totalPts * buySyp);
      const totalUsd = Number((totalSyp / sypRate).toFixed(2));
      return { totalPts, totalUsd, totalSyp, referralPaidPts: Number((adminStats && adminStats.referralPaidPts) || 0), bySource: (adminStats && adminStats.bySource) || {} };
    })(),
    statsSummary: (() => {
      const pVals = players && typeof players === 'object'
        ? Object.entries(players).filter(([k, p]) => p && typeof p === 'object' && (p.phone || k)).map(([k, p]) => ({ ...p, phone: p.phone || k }))
        : [];
      const totalPlayersCount = pVals.length;
      const totalCirculatingPts = pVals.reduce((acc, p) => acc + Math.max(0, Number(p.points || 0)), 0);
      return { totalPlayersCount, totalCirculatingPts };
    })(),
    voiceStats: (() => {
      const idxCount = voiceIndexRaw && typeof voiceIndexRaw === 'object'
        ? Object.values(voiceIndexRaw).filter(Boolean).length
        : 0;
      const stateTotal = Number((voiceStateRaw && voiceStateRaw.totalCachedReal) || (voiceStateRaw && voiceStateRaw.totalGenerated) || 0);
      const qSize = Number((voiceStateRaw && voiceStateRaw.totalQueueSize) || 108);
      return {
        totalCached: Math.max(idxCount, Math.min(qSize, stateTotal)),
        totalQueueSize: qSize,
        lastError: String((voiceStateRaw && voiceStateRaw.lastError) || '')
      };
    })(),
    pendingCashouts, pendingTopups, requestsArchive, recentAlerts, frozenPlayers,
    adminAuditLog: await (async () => {
      const logs = await fbGet(env, 'arena_world/admin_audit_log');
      if (!logs || typeof logs !== 'object') return [];
      return Object.entries(logs)
        .map(([id, v]) => ({ id, ...v }))
        .sort((a, b) => Number(b.at || 0) - Number(a.at || 0))
        .slice(0, 30);
    })(),
    records: {
      tower_match: records.tower_match || { title: 'برج التحدي اللانهائي', currentRecord: 250, holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: 120 },
      hill_drive: records.hill_drive || { title: 'قيادة التلال 2D', currentRecord: 150, holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: 100 },
      cyber_shooter: records.cyber_shooter || { title: 'ميجا شوتر 2D', currentRecord: 200, holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: 100 }
    },
    weeklyTournaments: await getAllWeeklySummaries(env, null, players || {}),
    weeklyHistory: (weeklyHistRaw && typeof weeklyHistRaw === 'object')
      ? Object.values(weeklyHistRaw)
          .filter((h) => h && h.cycleId)
          .sort((a, b) => Number(b.settledAt || 0) - Number(a.settledAt || 0))
          .slice(0, 15)
      : [],
    telemetryReviews: (telemRevRaw && typeof telemRevRaw === 'object')
      ? Object.entries(telemRevRaw)
          .map(([id, v]) => ({ id, ...v }))
          .filter((x) => x && x.status !== 'dismissed')
          .sort((a, b) => Number(b.at || 0) - Number(a.at || 0))
          .slice(0, 25)
      : [],
    framesCatalog: getEffectiveFramesCatalog(config)
  });
}

async function handleAdminUpdateConfig(env, body) {
  const updates = {};
  if (typeof body.killSwitch === 'boolean') updates.killSwitch = body.killSwitch;
  if (body.welcomePoints !== undefined) updates.welcomePoints = Math.max(0, Number(body.welcomePoints));
  if (body.minCashoutPts !== undefined) updates.minCashoutPts = Math.max(10, Math.floor(Number(body.minCashoutPts)));
  if (body.minTopupSYP !== undefined) updates.minTopupSYP = Math.max(10, Math.floor(Number(body.minTopupSYP)));
  if (typeof body.shamCashCashoutEnabled === 'boolean') updates.shamCashCashoutEnabled = body.shamCashCashoutEnabled;
  if (typeof body.shamCashTopupEnabled === 'boolean') updates.shamCashTopupEnabled = body.shamCashTopupEnabled;
  if (body.adminShamCashId !== undefined) updates.adminShamCashId = String(body.adminShamCashId || '').trim().slice(0, 80);
  if (body.adminWhatsApp !== undefined) updates.adminWhatsApp = String(body.adminWhatsApp || '').replace(/[^0-9]/g, '').slice(0, 20);
  if (body.pvpHouseEdgePct !== undefined) updates.pvpHouseEdgePct = Math.min(30, Math.max(0, Number(body.pvpHouseEdgePct)));
  if (body.coinToUsdRate !== undefined) updates.coinToUsdRate = Math.max(0.0001, Number(body.coinToUsdRate));
  if (body.buyRateSYP !== undefined) updates.buyRateSYP = Math.max(0.1, Number(body.buyRateSYP));
  if (body.cashoutRateSYP !== undefined) {
    updates.cashoutRateSYP = Math.max(0.1, Number(body.cashoutRateSYP));
    const sypUsd = Math.max(1, Number(body.usdToSypRate || 11000));
    updates.coinToUsdRate = Number((updates.cashoutRateSYP / sypUsd).toFixed(6));
  }
  if (body.usdToSypRate !== undefined) updates.usdToSypRate = Math.max(100, Number(body.usdToSypRate));
  if (body.recordEntryCostPts !== undefined) updates.recordEntryCostPts = Math.max(1, Math.floor(Number(body.recordEntryCostPts)));
  if (body.weeklyEntryCostPts !== undefined) updates.weeklyEntryCostPts = Math.max(1, Math.floor(Number(body.weeklyEntryCostPts)));
  if (body.weeklyWinnersCount !== undefined) updates.weeklyWinnersCount = Math.max(1, Math.min(50, Math.floor(Number(body.weeklyWinnersCount))));
  if (body.weeklyAdminPct !== undefined) updates.weeklyAdminPct = Math.max(0, Math.min(50, Number(body.weeklyAdminPct)));
  if (body.weeklySeedPct !== undefined) updates.weeklySeedPct = Math.max(0, Math.min(50, Number(body.weeklySeedPct)));
  if (body.recordWinnerPct !== undefined) updates.recordWinnerPct = Math.max(10, Math.min(95, Number(body.recordWinnerPct)));
  if (body.recordAdminPct !== undefined) updates.recordAdminPct = Math.max(0, Math.min(60, Number(body.recordAdminPct)));
  if (body.recordSeedPct !== undefined) updates.recordSeedPct = Math.max(0, Math.min(60, Number(body.recordSeedPct)));
  if (body.pvpWinnerPct !== undefined) updates.pvpWinnerPct = Math.max(50, Math.min(98, Number(body.pvpWinnerPct)));
  if (body.pvpDefenseCreatorPct !== undefined) updates.pvpDefenseCreatorPct = Math.max(20, Math.min(95, Number(body.pvpDefenseCreatorPct)));
  if (body.pvpDefenseAdminPct !== undefined) updates.pvpDefenseAdminPct = Math.max(0, Math.min(50, Number(body.pvpDefenseAdminPct)));
  if (body.pvpDefenseBountyPct !== undefined) updates.pvpDefenseBountyPct = Math.max(0, Math.min(50, Number(body.pvpDefenseBountyPct)));
  if (body.pvpCancelRefundPct !== undefined) updates.pvpCancelRefundPct = Math.max(0, Math.min(100, Number(body.pvpCancelRefundPct)));
  if (body.globalScoreBoostPct !== undefined) updates.globalScoreBoostPct = Math.max(0, Math.min(300, Number(body.globalScoreBoostPct)));
  if (body.supremeConfig && typeof body.supremeConfig === 'object') {
    const sc = body.supremeConfig;
    updates.supremeConfig = {
      baseHp: Math.max(200, Math.min(50000, Math.round(Number(sc.baseHp ?? 900)))),
      phase1RatePct: Math.max(1, Math.min(100, Number(sc.phase1RatePct ?? 20))),
      rageTriggerPct: Math.max(5, Math.min(60, Number(sc.rageTriggerPct ?? 10))),
      phase2RatePct: Math.max(1, Math.min(50, Number(sc.phase2RatePct ?? 1))),
      rageHazardSec: Math.max(1.0, Math.min(10.0, Number(sc.rageHazardSec ?? 2.0)))
    };
  }
  if (body.guardianMaxOverPct !== undefined) updates.guardianMaxOverPct = Math.min(100, Math.max(5, Math.floor(Number(body.guardianMaxOverPct) || 15)));
  if (body.appRelease && typeof body.appRelease === 'object') {
    const ar = body.appRelease;
    const rawUrl = String(ar.apkUrl || '').trim().slice(0, 400);
    const safeUrl = (rawUrl.startsWith('https://') || rawUrl.startsWith('http://')) ? rawUrl : '';
    updates.appRelease = {
      versionCode: Math.max(1, Math.floor(Number(ar.versionCode || 96))),
      versionName: String(ar.versionName || '1.0.0').trim().slice(0, 24),
      apkUrl: safeUrl,
      changelog: String(ar.changelog || '').trim().slice(0, 400),
      forceUpdate: Boolean(ar.forceUpdate),
      updatedAt: Date.now()
    };
  }
  if (typeof body.autoRolloverWeekly === 'boolean') updates.autoRolloverWeekly = body.autoRolloverWeekly;
  if (typeof body.autoCashoutEnabled === 'boolean') updates.autoCashoutEnabled = body.autoCashoutEnabled;
  if (body.autoCashoutMaxPts !== undefined) updates.autoCashoutMaxPts = Math.max(100, Math.min(1000, Math.floor(Number(body.autoCashoutMaxPts))));
  if (body.autoCashoutMinWins !== undefined) updates.autoCashoutMinWins = Math.max(0, Math.floor(Number(body.autoCashoutMinWins)));
  if (typeof body.dynamicBoostEnabled === 'boolean') updates.dynamicBoostEnabled = body.dynamicBoostEnabled;
  if (body.dynamicBoostStepPts !== undefined) updates.dynamicBoostStepPts = Math.max(10, Math.floor(Number(body.dynamicBoostStepPts)));
  if (body.dynamicBoostPctPerStep !== undefined) updates.dynamicBoostPctPerStep = Math.max(0, Math.min(50, Number(body.dynamicBoostPctPerStep)));
  if (body.dynamicBoostMaxPct !== undefined) updates.dynamicBoostMaxPct = Math.max(0, Math.min(150, Number(body.dynamicBoostMaxPct)));
  if (body.gameEntryFees && typeof body.gameEntryFees === 'object') {
    const curFees = (await fbGet(env, 'arena_world/config/gameEntryFees')) || {};
    for (const gid of ['tower_match', 'hill_drive', 'cyber_shooter']) {
      if (body.gameEntryFees[gid] !== undefined) {
        curFees[gid] = Math.max(1, Math.floor(Number(body.gameEntryFees[gid]) || 10));
      }
    }
    updates.gameEntryFees = curFees;
  }
  if (body.lockedModes && typeof body.lockedModes === 'object') {
    const curLocks = (await fbGet(env, 'arena_world/config/lockedModes')) || {};
    for (const k of ['tower_match', 'hill_drive', 'cyber_shooter', 'weekly', 'record', 'pvp', 'events']) {
      if (typeof body.lockedModes[k] === 'boolean') {
        curLocks[k] = body.lockedModes[k];
      }
    }
    updates.lockedModes = curLocks;
  }
  await fbPatch(env, 'arena_world/config', updates);
  await appendAdminAuditLog(env, 'CONFIG_UPDATE', 'config', 'تحديث إعدادات المنصة / الرسوم / القفل');
  return jsonResponse({ ok: true, message: 'تم حفظ إعدادات عالم التحديات بنجاح.' });
}

async function handleAdminResolveCashout(env, { txId, action }) {
  if (!txId || !['approve', 'reject'].includes(action)) return jsonResponse({ code: 'ERR_PARAM', message: 'بيانات غير صالحة.' }, 400);
  const cashout = await fbGet(env, `arena_world/pending_cashouts/${txId}`);
  if (!cashout || cashout.status !== 'pending_audit') return jsonResponse({ code: 'ERR_TX_DONE', message: 'هذا الطلب تمت معالجته مسبقاً.' }, 400);

  const player = await fbGet(env, `arena_world/players/${cashout.phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);

  if (action === 'approve') {
    const auditOk = await verifyRollingLedger(env, player);
    if (!auditOk) {
      await flagAndFreeze(env, player, 'LEDGER_MISMATCH_ON_ADMIN_APPROVE', { txId });
      return jsonResponse({ code: 'ERR_AUDIT_FAIL', message: 'تحذير: السجل غير متطابق! تم تجميد الحساب تلقائياً.' }, 409);
    }
    if (cashout.method === 'shamcash') {
      await fbPatch(env, `arena_world/pending_cashouts/${txId}`, { status: 'approved', resolvedAt: Date.now() });
      await fbPatch(env, `arena_world/bridge_transfers/${txId}`, {
        phone: cashout.phone, direction: 'arena_to_shamcash', pts: cashout.pts, sypAmount: cashout.sypAmount || cashout.pts,
        usdAmount: cashout.usdAmount, shamCashId: cashout.shamCashId || '', status: 'completed', createdAt: Date.now()
      });
      await pushPlayerNotification(env, cashout.phone, {
        kind: 'cashout_approved',
        amountPts: Number(cashout.pts || 0),
        sypAmount: Number(cashout.sypAmount || cashout.pts || 0),
        shamCashId: cashout.shamCashId || '',
        txId,
        title: '💸 تم تحويل أرباحك عبر شام كاش!',
        body: `تم اعتماد وتحويل مبلغ ${Number(cashout.sypAmount || cashout.pts || 0).toLocaleString()} ل.س إلى محفظتك (${cashout.shamCashId || ''}).`
      });
      return jsonResponse({ ok: true, message: `✅ تم اعتماد سحب شام كاش (${Number(cashout.sypAmount || cashout.pts).toLocaleString()} ل.س) للمعرّف ${cashout.shamCashId || ''}.` });
    }
    await fbPatch(env, `arena_world/players/${cashout.phone}/wallet`, { lastApprovedCashoutAt: Date.now(), lastApprovedPts: Number(cashout.pts || 0) });
    await fbPatch(env, `arena_world/pending_cashouts/${txId}`, { status: 'approved', resolvedAt: Date.now() });
    await fbPatch(env, `arena_world/bridge_transfers/${txId}`, {
      phone: cashout.phone, direction: 'arena_to_store', pts: cashout.pts, usdAmount: cashout.usdAmount, status: 'completed', createdAt: Date.now()
    });
    return jsonResponse({ ok: true, message: `✅ تم اعتماد التحويل وإضافة ${Number(cashout.sypAmount || cashout.pts).toLocaleString()} ل.س (${cashout.usdAmount}$) لرصيد الزبون في المتجر.` });
  } else {
    await updatePlayerBalance(env, player, Number(cashout.pts), { txId: `ref_${txId}`, type: 'cashout_rejected_refund', delta: Number(cashout.pts), at: Date.now() });
    await fbPatch(env, `arena_world/pending_cashouts/${txId}`, { status: 'rejected', resolvedAt: Date.now() });
    return jsonResponse({ ok: true, message: 'تم رفض الطلب وإعادة النقاط لرصيد اللاعب في العالم.' });
  }
}

async function handleAdminUnfreeze(env, { phone }) {
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم الهاتف مطلوب.' }, 400);
  await fbPatch(env, `arena_world/players/${phone}`, { frozen: false });
  return jsonResponse({ ok: true, message: `تم فك تجميد الحساب ${phone}.` });
}

async function getPlayerUnlockedVips(env, phone) {
  const storeUser = await fbGet(env, `arena_world/players/${phone}`);
  const unlockedSet = new Set();
  const now = Date.now();
  if (storeUser && storeUser.vipCharacters) {
    for (const [charId, info] of Object.entries(storeUser.vipCharacters)) {
      if (info === true || (info && (info.permanent === true || Number(info.expiresAt || 0) > now))) {
        const nid = normalizeCharId(charId);
        if (VIP_CHARS.includes(nid)) unlockedSet.add(nid);
      }
    }
  }
  if (storeUser && storeUser.unlockedChars) {
    for (const [charId, owned] of Object.entries(storeUser.unlockedChars)) {
      const nid = normalizeCharId(charId);
      if (owned === true && VIP_CHARS.includes(nid)) unlockedSet.add(nid);
    }
  }
  return Array.from(unlockedSet);
}

async function handleBindDevice(env, { bindKey, deviceId, refCode }, config) {
  if (!bindKey || !deviceId) return jsonResponse({ code: 'ERR_BIND_01', message: 'بيانات ناقصة' }, 400);
  const keyData = await fbGet(env, `arena_world/bind_keys/${bindKey}`);
  if (!keyData || keyData.used) return jsonResponse({ code: 'ERR_BIND_02', message: 'المعرف غير صحيح أو مستخدم مسبقاً.' }, 403);

  const existingDevice = await fbGet(env, `arena_world/devices/${deviceId}`);
  if (existingDevice && existingDevice.phone !== keyData.phone) return jsonResponse({ code: 'ERR_MULTI_ACC', message: 'هذا الجهاز مرتبط بحساب آخر بالفعل.' }, 403);

  const deviceToken = crypto.randomUUID() + '.' + Date.now();
  await fbPatch(env, `arena_world/bind_keys/${bindKey}`, { used: true, usedAt: Date.now() });
  await fbPatch(env, `arena_world/devices/${deviceId}`, { phone: keyData.phone, token: deviceToken });

  const playerPath = `arena_world/players/${keyData.phone}`;
  const existingPlayer = await fbGet(env, playerPath);
  if (!existingPlayer) {
    const welcomePts = Number(config.welcomePoints || 0);
    const validRef = await resolveValidReferrer(env, refCode, keyData.phone, deviceId);
    await fbPatch(env, playerPath, {
      phone: keyData.phone, displayName: keyData.displayName || 'لاعب جديد', activeCharacterId: 'hero_kael', activeFrame: '',
      points: welcomePts, verifiedCheckpointBalance: welcomePts, xp: 0, wins: 0, losses: 0,
      winStreak: 0, recordsBroken: 0, totalRoundsPlayed: 0, referredBy: validRef, lastDeviceId: deviceId,
      inventory: {}, cosmetics: {}, shopHistory: [], frozen: false, antiCheatFlags: 0, deviceToken
    });
    if (validRef) {
      const rp = await fbGet(env, `arena_world/players/${validRef}`);
      const rStats = (rp && rp.referralStats) || {};
      await fbPatch(env, `arena_world/players/${validRef}/referralStats`, { totalCount: Number(rStats.totalCount || 0) + 1, totalEarnedPts: Number(rStats.totalEarnedPts || 0) });
    }
  } else {
    await fbPatch(env, playerPath, { deviceToken });
  }
  return jsonResponse({ ok: true, deviceToken });
}

async function handleProfile(env, player, config = {}, request = null) {
  let isAdmin = false;
  if (String(player.phone || '') === ADMIN_PHONE && request) {
    const reqDevId = String(request.headers.get('X-Device-Id') || '').trim();
    const admDev = await fbGet(env, 'arena_world/admin_device');
    if (admDev && admDev.deviceId && reqDevId && admDev.deviceId === reqDevId) {
      isAdmin = true;
    }
  }
  const unlockedVips = await getPlayerUnlockedVips(env, player.phone);
  const rawChar = player.activeCharacterId || 'hero_kael';
  let activeChar = normalizeCharId(rawChar);
  const migratedUnlocked = migrateUnlockedCharsMap(player.unlockedChars);
  if (VIP_CHARS.includes(activeChar) && !unlockedVips.includes(activeChar) && !migratedUnlocked[activeChar]) {
    activeChar = 'hero_kael';
  }
  if (activeChar !== player.activeCharacterId) {
    await fbPatch(env, `arena_world/players/${player.phone}`, { activeCharacterId: activeChar, unlockedChars: migratedUnlocked }).catch(() => {});
  }
  const records = (await fbGet(env, 'arena_world/admin_records')) || {
    hill_drive: { title: 'قيادة التلال 2D', currentRecord: 350, holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: 100 },
    cyber_shooter: { title: 'ميجا شوتر 2D', currentRecord: 500, holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: 100 },
    tower_match: { title: 'برج التحدي اللانهائي', currentRecord: 1200, holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: 120 }
  };
  if (!records.tower_match) {
    records.tower_match = { title: 'برج التحدي اللانهائي', currentRecord: 1200, holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: 120 };
  }
  await processDueAutoCashouts(env, config);
  const towerData = getTowerPlayerData(player);
  const todayStr = new Date().toISOString().slice(0, 10);
  const canCheckInToday = towerData.lastCheckInDate !== todayStr;
  const myRefCode = await ensurePlayerRefCode(env, player);
  return jsonResponse({
    isAdmin,
    refCode: myRefCode,
    referralStats: player.referralStats || { totalCount: 0, totalEarnedPts: 0 },
    pvpPrestige: (((player.games && player.games.tower_match) || {}).prestige) || {},
    activePvpPrestige: (((player.games && player.games.tower_match) || {}).activePvpPrestige) || '',
    personalBestRecord: Number((((player.games && player.games.tower_match) || {}).personalBestRecord) || 0),
    lastAttempt: (((player.games && player.games.tower_match) || {}).lastAttempt) || null,
    pvpDefenseCatalog: PVP_DEFENSE_PRESTIGE,
    pvpStreakCatalog: PVP_STREAK_PRESTIGE,
    displayName: player.displayName,
    broadcast: getActiveBroadcast(config),
    towerData: { ...towerData, canCheckInToday },
    towerStreakCatalog: TOWER_STREAK_REWARDS,
    tauntsCatalog: TAUNTS_50,
    crateBundles: Object.values(CRATE_BUNDLES),
    playerTaunts: (((player.games && player.games.tower_match) || {}).taunts) || {},
    activeTauntId: (((player.games && player.games.tower_match) || {}).activeTauntId) || '',
    notifications: await (async () => {
      const nMap = (await fbGet(env, `arena_world/notifications/${player.phone}`)) || {};
      return Object.entries(nMap).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.at - a.at).slice(0, 20);
    })(),
    phone: player.phone,
    activeCharacterId: activeChar,
    activeFrame: player.activeFrame || '',
    unlockedVips,
    unlockedChars: migratedUnlocked,
    points: Number(player.points || 0),
    bonusPoints: Number(player.bonusPoints || 0),
    requiredWagerPts: Math.max(0, Number(player.requiredWagerPts || 0)),
    phoneVerified: Boolean(player.phoneVerified || player.telegramVerified || player.shamCashVerified),
    isFounder: Boolean(player.isFounder || (player.cosmetics && player.cosmetics.frame_founder)),
    xp: player.xp || 0,
    wins: player.wins || 0,
    losses: player.losses || 0,
    winStreak: player.winStreak || 0,
    inventory: player.inventory || {},
    cosmetics: player.cosmetics || {},
    shopHistory: Array.isArray(player.shopHistory) ? player.shopHistory.slice(0, 5) : [],
    dailyDeal: getTodayDailyDeal(),
    framesCatalog: getEffectiveFramesCatalog(config),
    economy: {
      buyRateSYP: Number(config.buyRateSYP || 1),
      cashoutRateSYP: Number(config.cashoutRateSYP || 1),
      usdToSypRate: (Number(config.usdToSypRate) >= 1000 ? Number(config.usdToSypRate) : 11000),
      coinToUsdRate: Number(config.coinToUsdRate || (1 / Number(config.usdToSypRate || 11000))),
      recordEntryCostPts: Number(config.recordEntryCostPts || 10),
      dynamicBoostEnabled: config.dynamicBoostEnabled !== false,
      dynamicBoostStepPts: Number(config.dynamicBoostStepPts || 100),
      dynamicBoostPctPerStep: Number(config.dynamicBoostPctPerStep || 8),
      dynamicBoostMaxPct: Number(config.dynamicBoostMaxPct || 80),
      recordDynamicBoostPct: computeDynamicBoostPct(config, 'record', Number((records.tower_match && records.tower_match.jackpotPts) || 120)),
      autoRolloverWeekly: config.autoRolloverWeekly !== false,
      autoCashoutEnabled: Boolean(config.autoCashoutEnabled),
      autoCashoutMaxPts: Number(config.autoCashoutMaxPts || 200),
      autoCashoutMinWins: Number(config.autoCashoutMinWins || 3),
      minTopupSYP: Number(config.minTopupSYP || 25),
      shamCashCashoutEnabled: Boolean(config.shamCashCashoutEnabled),
      shamCashTopupEnabled: Boolean(config.shamCashTopupEnabled),
      adminShamCashId: String(config.adminShamCashId || ''),
      adminWhatsApp: String(config.adminWhatsApp || '963965461504'),
      gameEntryFees: getEffectiveGameEntryFees(config),
      lockedModes: getLockedModesConfig(config),
      guardianMaxOverPct: Math.min(100, Math.max(5, Math.floor(Number(config.guardianMaxOverPct || 15))))
    },
    shopCatalog: getEffectiveShopCatalog(config),
      charPrices: getEffectiveCharPrices(config),
      skillConfig: getEffectiveSkillConfig(config),
      skillPages: (player && player.skillPages) || {},
      unlockedSkills: (player && player.unlockedSkills) || {},
      equippedSkillId: (player && player.equippedSkillId) || '',
    records,
    supremeGuardian: buildSupremeGuardianInfo(records.tower_match, null),
    championsMeta: await buildChampionsMeta90(env, records),
    achievements: buildAchievementsPayload90(player),
    equippedTitle: String((player && player.equippedTitle) || ''),
    weeklyMilestones: await buildWeeklyMilestonesPayload90(env, player),
    squadId: String((player && player.squadId) || ''),
    firstWinAvailableToday: (player && player.lastFirstWinDay) !== new Date().toISOString().slice(0, 10)
  });
}

async function handleSelectCharacter(env, player, { characterId }, config = {}) {
  characterId = normalizeCharId(characterId);
  if (!BASIC_CHARS.includes(characterId) && !VIP_CHARS.includes(characterId)) return jsonResponse({ code: 'ERR_CHAR', message: 'شخصية غير معروفة.' }, 400);
  const charPrices = getEffectiveCharPrices(config);
  const cPrice = Number(charPrices[characterId] || 0);
  const unlockedMap = migrateUnlockedCharsMap(player && player.unlockedChars);

  if (VIP_CHARS.includes(characterId)) {
    const unlockedVips = await getPlayerUnlockedVips(env, player.phone);
    if (!unlockedVips.includes(characterId) && !unlockedMap[characterId]) {
      const msg = cPrice > 0
        ? `هذه الشخصية مقفلة حالياً. يمكنك شراؤها بـ ${cPrice} سبيكة أو فتحها عبر VIP.`
        : 'هذه الشخصية مخصصة لـ VIP، يمكنك فتحها من متجر معاذ.';
      return jsonResponse({ code: 'ERR_VIP_LOCKED', message: msg, price: cPrice }, 403);
    }
  } else if (cPrice > 0 && !unlockedMap[characterId]) {
    return jsonResponse({ code: 'ERR_CHAR_LOCKED', message: `هذه الشخصية تتطلب فتحها مقابل ${cPrice} سبيكة.`, price: cPrice }, 403);
  }
  await fbPatch(env, `arena_world/players/${player.phone}`, { activeCharacterId: characterId });
  return jsonResponse({ ok: true, activeCharacterId: characterId });
}

async function handleBuyCharacter(env, player, { characterId }, config = {}) {
  characterId = normalizeCharId(characterId);
  const meta = ALL_CHAR_META.find((c) => c.id === characterId);
  if (!meta) return jsonResponse({ code: 'ERR_CHAR', message: 'شخصية غير معروفة.' }, 400);
  const charPrices = getEffectiveCharPrices(config);
  const price = Number(charPrices[characterId] || 0);
  if (price <= 0) return jsonResponse({ code: 'ERR_CHAR_NOT_FOR_SALE', message: 'هذه الشخصية غير معروضة للشراء حالياً (تُمنح كجائزة من الإدارة 🎁).' }, 400);

  const unlockedVips = await getPlayerUnlockedVips(env, player.phone);
  const unlockedChars = { ...(player.unlockedChars || {}) };
  if (unlockedChars[characterId] || unlockedVips.includes(characterId)) {
    await fbPatch(env, `arena_world/players/${player.phone}`, { activeCharacterId: characterId });
    return jsonResponse({ ok: true, message: `تم تفعيل شخصية ${meta.name}!`, activeCharacterId: characterId });
  }
  if (Number(player.points || 0) < price) {
    return jsonResponse({ code: 'ERR_NO_FUNDS', message: `رصيدك غير كافٍ لشراء ${meta.name} (المطلوب ${price} عملة).` }, 400);
  }
  const now = Date.now();
  const txId = `chr_${crypto.randomUUID().slice(0, 8)}`;
  await updatePlayerBalance(env, player, -price, { txId, type: `shop_buy_char_${characterId}`, delta: -price, at: now });
  await recordAdminRevenue(env, 'character_buy', price);

  unlockedChars[characterId] = true;
  const patchObj = { unlockedChars, activeCharacterId: characterId };
  if (VIP_CHARS.includes(characterId)) {
    const vipChars = { ...(player.vipCharacters || {}) };
    vipChars[characterId] = { permanent: true, purchasedAt: now, price };
    patchObj.vipCharacters = vipChars;
  }
  await fbPatch(env, `arena_world/players/${player.phone}`, patchObj);
  return jsonResponse({
    ok: true,
    points: player.points,
    unlockedChars,
    unlockedVips: VIP_CHARS.includes(characterId) ? Array.from(new Set([...unlockedVips, characterId])) : unlockedVips,
    activeCharacterId: characterId,
    message: `🎉 تم شراء وتفعيل شخصية (${meta.name}) مقابل ${price} عملة!`
  });
}

async function handleEquipCosmetic(env, player, { frameId }) {
  const cos = player.cosmetics || {};
  const tData = getTowerPlayerData(player);
  const ownedStreakFrame = TOWER_STREAK_REWARDS.some((r) => r.type === 'frame' && r.id === frameId && tData.claimedSteps[r.step]);
  if (frameId && !cos[frameId] && !ownedStreakFrame) {
    return jsonResponse({ code: 'ERR_FRAME_LOCKED', message: 'لم تفتح هذا الإطار بعد.' }, 403);
  }
  await fbPatch(env, `arena_world/players/${player.phone}`, { activeFrame: frameId || '' });
  return jsonResponse({ ok: true, activeFrame: frameId || '', message: frameId ? 'تم تفعيل الإطار على صورتك!' : 'تم إزالة الإطار.' });
}

async function handleShopBuy(env, player, { itemId, idempotencyKey }, config = {}) {
  const idem = await checkOrLockIdempotency(env, idempotencyKey, 'buy_' + player.phone);
  if (!idem.ok) return jsonResponse({ code: 'ERR_DUP_BUY', message: 'تم تنفيذ عملية الشراء هذه مسبقاً.' }, 409);
  const framesCat = getEffectiveFramesCatalog(config);
  const frameItem = framesCat.find((f) => f.id === itemId);
  if (frameItem) {
    const cosmetics = player.cosmetics || {};
    if (cosmetics[itemId]) {
      await fbPatch(env, `arena_world/players/${player.phone}`, { activeFrame: itemId });
      return jsonResponse({ ok: true, message: `تم تفعيل ${frameItem.name}!` });
    }
    // 1) فتح مجاني بالـ XP إذا كان الإطار يدعم XP وحقق اللاعب الحد المطلوب
    if (frameItem.reqXp > 0 && (player.xp || 0) >= frameItem.reqXp) {
      cosmetics[itemId] = true;
      await fbPatch(env, `arena_world/players/${player.phone}`, { cosmetics, activeFrame: itemId });
      return jsonResponse({ ok: true, message: `🎉 تم فتح وتفعيل ${frameItem.name} مجاناً بفضل خبرتك (XP)!` });
    }
    // 2) شراء بسبائك السندان (أو فتح مبكر) إذا كان له سعر عملات
    if (frameItem.price > 0) {
      let fPrice = frameItem.price;
      if (player.activeCharacterId === 'saver') fPrice = Math.max(1, Math.floor(fPrice * 0.95));
      const now = Date.now();
      const txId = `frm_${crypto.randomUUID().slice(0, 8)}`;
      const spendRes = await spendEmbersFirstOrIngots(env, player, fPrice, txId, `shop_buy_${itemId}`);
      if (!spendRes.ok) {
        const hintXp = frameItem.reqXp > 0 ? ` أو اجمع ${frameItem.reqXp} XP لفتحه مجاناً.` : '';
        return jsonResponse({ code: 'ERR_FUNDS', message: `رصيدك لا يكفي (${fPrice} 🔥/سبيكة)${hintXp}` }, 400);
      }
      cosmetics[itemId] = true;
      const history = Array.isArray(player.shopHistory) ? player.shopHistory : [];
      history.unshift({ itemId, name: frameItem.name, price: fPrice, at: now });
      await fbPatch(env, `arena_world/players/${player.phone}`, { cosmetics, activeFrame: itemId, shopHistory: history.slice(0, 5) });
      return jsonResponse({ ok: true, finalPrice: fPrice, message: `👑 مبروك! تم شراء وتفعيل ${frameItem.name} مقابل ${fPrice} عملة!` });
    }
    return jsonResponse({ code: 'ERR_XP_LOW', message: `تحتاج إلى ${frameItem.reqXp} XP لفتح ${frameItem.name}.` }, 400);
  }

  const item = getEffectiveShopItem(itemId, config);
  if (!item) return jsonResponse({ code: 'ERR_ITEM', message: 'الغرض غير موجود في المتجر.' }, 400);

  if (item.type === 'cosmetic') {
    if ((player.xp || 0) < item.reqXp) return jsonResponse({ code: 'ERR_XP_LOW', message: `تحتاج إلى ${item.reqXp} XP لفتح هذا القالب.` }, 400);
    const cosmetics = player.cosmetics || {};
    cosmetics[itemId] = true;
    await fbPatch(env, `arena_world/players/${player.phone}`, { cosmetics, activeFrame: itemId });
    return jsonResponse({ ok: true, message: `تم فتح وتفعيل ${item.name} مجاناً!` });
  }

  let finalPrice = item.price;
  const deal = getTodayDailyDeal();
  if (deal.itemId === itemId) {
    finalPrice = Math.max(1, Math.floor(finalPrice * (1 - deal.discountPct / 100)));
  }
  if (player.activeCharacterId === 'saver') {
    finalPrice = Math.max(1, Math.floor(finalPrice * 0.95));
  }
  if (player.points < finalPrice) {
    return jsonResponse({ code: 'ERR_FUNDS', message: 'رصيد سبائك السندان غير كافٍ.' }, 400);
  }

  const now = Date.now();
  const txId = `shop_${crypto.randomUUID().slice(0, 8)}`;
  await updatePlayerBalance(env, player, -finalPrice, { txId, type: `shop_buy_${itemId}`, delta: -finalPrice, at: now });

  const inv = player.inventory || {};
  if (item.grants) {
    for (const [gId, qty] of Object.entries(item.grants)) {
      inv[gId] = (inv[gId] || 0) + Number(qty);
    }
  } else {
    inv[itemId] = (inv[itemId] || 0) + 1;
  }

  const history = Array.isArray(player.shopHistory) ? player.shopHistory : [];
  history.unshift({ itemId, name: item.name, price: finalPrice, at: now });
  const trimmedHistory = history.slice(0, 5);

  await fbPatch(env, `arena_world/players/${player.phone}`, { inventory: inv, shopHistory: trimmedHistory });
  return jsonResponse({
    ok: true,
    finalPrice,
    inventory: inv,
    shopHistory: trimmedHistory,
    message: `تم شراء ${item.name} بنجاح مقابل ${finalPrice} عملة!`
  });
}

async function handleSessionStart(env, player, { gameId, mode, stakePts, pvpMatchId, useItem, usePass, idempotencyKey }, config) {
  const idem = await checkOrLockIdempotency(env, idempotencyKey, 'ses_' + player.phone);
  if (!idem.ok) return jsonResponse(idem.cached || { code: 'ERR_DUP_REQ', message: 'تم استلام هذا الطلب مسبقاً، جاري التحميل...' }, idem.cached ? 200 : 409);
  if (!['hill_drive', 'cyber_shooter', 'tower_match'].includes(gameId)) return jsonResponse({ code: 'ERR_GAME', message: 'لعبة غير مدعومة.' }, 400);
  const playMode = mode || 'record';
  const lockErr = checkModeLock(config, gameId, playMode);
  if (lockErr) return jsonResponse({ code: 'ERR_MODE_LOCKED', message: lockErr }, 403);
  let cost = Number(stakePts) || 10;
  let usedPass = false;

  const inv = player.inventory || {};

  let weeklyCycleId = null;
  if (playMode === 'weekly') {
    const wt = await ensureWeeklyTournament(env, gameId);
    const nowTs = Date.now();
    if (wt.settled || nowTs < wt.startAt || nowTs >= wt.endAt) {
      return jsonResponse({ code: 'ERR_WEEKLY_CLOSED', message: 'البطولة الأسبوعية لهذه اللعبة غير مفتوحة حالياً.' }, 400);
    }
    cost = Math.max(1, Number(config.weeklyEntryCostPts || wt.entryFeePts || 15));
    weeklyCycleId = wt.cycleId;
  } else if (playMode === 'record') {
    const gFees = getEffectiveGameEntryFees(config);
    cost = Math.max(1, Number(gFees[gameId] || config.recordEntryCostPts || 10));
    if (usePass && (inv.arena_pass || 0) > 0) {
      inv.arena_pass -= 1;
      cost = 0;
      usedPass = true;
    }
  }

  if (cost < 0 || player.points < cost) return jsonResponse({ code: 'ERR_FUNDS', message: 'رصيد سبائك السندان غير كافٍ.' }, 400);

  let activeItem = null;
  if (useItem && SHOP_PRICES[useItem] && SHOP_PRICES[useItem].type === 'tactical') {
    if ((inv[useItem] || 0) > 0) {
      inv[useItem] = inv[useItem] - 1;
      activeItem = useItem;
    }
  }

  if (usedPass || activeItem) {
    await fbPatch(env, `arena_world/players/${player.phone}`, { inventory: inv });
  }

  const lockedCharId = player.activeCharacterId || 'hero_kael';
  const sessionId = `ses_${crypto.randomUUID()}`;
  const now = Date.now();
  const seed = Math.floor(Math.random() * 999999);

  if (cost > 0) {
    await updatePlayerBalance(env, player, -cost, { txId: sessionId, type: `entry_${playMode}`, delta: -cost, at: now });
    // Reduce AML requiredWagerPts 1:1 on actual gameplay spend & credit 2.5% referral from platform margin
    const nextWager = Math.max(0, Number((Number(player.requiredWagerPts || 0) - cost).toFixed(2)));
    player.requiredWagerPts = nextWager;
    await fbPatch(env, `arena_world/players/${player.phone}`, { requiredWagerPts: nextWager }).catch(() => {});
    await creditGameplayReferral25(env, player, cost, sessionId).catch(() => {});
  }

  const ecoRatios = getEffectiveEconomyRatios(config);
  if (playMode === 'weekly' && cost > 0) {
    const wtCur = await ensureWeeklyTournament(env, gameId);
    // v104: يدخل 100% من رسم الدخول في الوعاء وتُقتطع نسبة الإدارة ونسبة البذرة الديناميكية بدقة عند التوزيع والمعاينة
    const nextPool = Number(wtCur.poolPts || 0) + cost;
    const nextEntriesCount = Number(wtCur.totalRounds || 0) + 1;
    await fbPatch(env, `arena_world/weekly_tournaments/${gameId}`, {
      poolPts: nextPool,
      totalRounds: nextEntriesCount
    });
  }

  if (playMode === 'record') {
    const rec = (await fbGet(env, `arena_world/admin_records/${gameId}`)) || {
      title: gameId === 'hill_drive' ? 'قيادة التلال 2D' : (gameId === 'tower_match' ? 'برج التحدي اللانهائي' : 'ميجا شوتر 2D'),
      currentRecord: gameId === 'hill_drive' ? 350 : (gameId === 'tower_match' ? 1200 : 500), holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: gameId === 'tower_match' ? 120 : 100
    };
    const jackpotAdd = cost > 0 ? Math.floor(cost * (ecoRatios.recordWinnerPct / 100)) : 0;
    const adminRecShare = cost > 0 ? Math.floor(cost * (ecoRatios.recordAdminPct / 100)) : 0;
    const nextSeedAdd = cost > 0 ? Math.max(0, cost - jackpotAdd - adminRecShare) : 0;
    if (adminRecShare > 0) await recordAdminRevenue(env, 'record', adminRecShare);
    await fbPatch(env, `arena_world/admin_records/${gameId}`, {
      ...rec,
      jackpotPts: Number(rec.jackpotPts || 100) + jackpotAdd,
      nextSeedPts: Number(rec.nextSeedPts || 0) + nextSeedAdd
    });
  }

  // v104: معامل زيادة نقاط اللاعبين العالمي مع استثناء صارم لتحديات PvP المنشأة قبل تغيير النسبة!
  let effectiveScoreBoostPct = ecoRatios.globalScoreBoostPct;
  if (playMode === 'pvp_join' && pvpMatchId) {
    const existingPvp = await fbGet(env, `arena_world/pvp_matches/${pvpMatchId}`);
    effectiveScoreBoostPct = (existingPvp && existingPvp.scoreBoostPctSnapshot !== undefined)
      ? Number(existingPvp.scoreBoostPctSnapshot)
      : 0;
  }

  await fbPatch(env, `arena_world/sessions/${sessionId}`, {
    phone: player.phone, gameId, mode: playMode, stakePts: cost, pvpMatchId: pvpMatchId || null, weeklyCycleId,
    characterId: lockedCharId, activeItem, usedPass, seed, startedAt: now, expiresAt: now + 10 * 60 * 1000, consumed: false
  });
  let dynamicBoostPct = 0;
  if (playMode === 'record') {
    const recNow = await fbGet(env, `arena_world/admin_records/${gameId}`);
    dynamicBoostPct = computeDynamicBoostPct(config, 'record', Number((recNow && recNow.jackpotPts) || 100));
  } else if (playMode === 'weekly') {
    const wtNow = await ensureWeeklyTournament(env, gameId);
    dynamicBoostPct = computeDynamicBoostPct(config, 'weekly', Number((wtNow && wtNow.poolPts) || 0));
  }
  const recForG = playMode === 'record' ? await fbGet(env, `arena_world/admin_records/${gameId}`) : null;
  const wkForG = playMode === 'weekly' ? (await getAllWeeklySummaries(env, player.phone))[gameId] : null;
  const supremeGuardian = (playMode === 'record' || playMode === 'weekly')
    ? buildSupremeGuardianInfo(recForG, wkForG, null, playMode)
    : null;
  const targetScore = supremeGuardian ? Number(supremeGuardian.targetScore || 0) : 0;
  const guardianMaxOverPct = Math.min(100, Math.max(5, Math.floor(Number(config.guardianMaxOverPct || 15))));
  const hasRealPreviousTarget = playMode === 'record'
    ? (targetScore > 0)
    : Boolean(playMode === 'weekly' && wkForG && Array.isArray(wkForG.top7) && wkForG.top7[0] && Number(wkForG.top7[0].bestScore || 0) > 0);
  const guardianCeilingScore = (hasRealPreviousTarget && targetScore > 0)
    ? Math.ceil(targetScore * (1 + guardianMaxOverPct / 100))
    : 0;
  if (supremeGuardian) {
    supremeGuardian.maxOverPct = guardianMaxOverPct;
    supremeGuardian.ceilingScore = guardianCeilingScore;
  }
  await fbPatch(env, `arena_world/sessions/${sessionId}`, {
    targetScore,
    guardianMaxOverPct,
    guardianCeilingScore,
    scoreBoostPct: effectiveScoreBoostPct
  });
  return jsonResponse({ ok: true, sessionId, seed, playMode, targetScore, guardianMaxOverPct, guardianCeilingScore, scoreBoostPct: effectiveScoreBoostPct, supremeConfig: ecoRatios.supremeConfig, activeItem, characterId: lockedCharId, dynamicBoostPct, supremeGuardian, startedAt: now });
}


// ============================================================================
// المرحلة 22: التحقق من نزاهة المسار (Move-Digest) + إجماليات الشفافية والاحتفاظ
// ============================================================================
async function computeTelemetryDigest(sessionId, score, telemetry) {
  const moves = Number((telemetry && telemetry.totalMoves) || 0);
  const floors = Number((telemetry && telemetry.floorsCleared) || 0);
  const dur = Number((telemetry && telemetry.durationSec) || 0);
  const snapsLen = Array.isArray(telemetry && telemetry.snapshots) ? telemetry.snapshots.length : 0;
  const raw = `${sessionId}|${score}|${moves}|${floors}|${dur}|${snapsLen}`;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('moaath_dig_' + raw));
  return Array.from(new Uint8Array(buf)).slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function handleSessionSubmit(env, player, { sessionId, score, telemetry }, config) {
  if (!sessionId || typeof score !== 'number' || !telemetry) return jsonResponse({ code: 'ERR_SUBMIT_01', message: 'بيانات النتيجة ناقصة.' }, 400);
  const session = await fbGet(env, `arena_world/sessions/${sessionId}`);
  if (!session || session.phone !== player.phone) return jsonResponse({ code: 'ERR_SES_INVALID', message: 'جلسة غير صالحة.' }, 403);
  if (session.consumed) {
    await flagAndFreeze(env, player, 'REPLAY_ATTACK_ATTEMPT', { sessionId });
    return jsonResponse({ code: 'ERR_REPLAY', message: 'محاولة إعادة إرسال نتيجة مكررة! تم تجميد الحساب.' }, 403);
  }
  await fbPatch(env, `arena_world/sessions/${sessionId}`, { consumed: true, submittedAt: Date.now() });

  const check = validateTelemetry(session, score, telemetry);
  const moveDigest = await computeTelemetryDigest(sessionId, score, telemetry);
  if (!check.valid) {
    if (check.noFreeze) {
      return jsonResponse({ code: check.reason || 'ERR_SESSION_EXPIRED', message: check.message || 'انتهت صلاحية الجلسة بسبب التوقف الطويل، لم يتم تجميد حسابك.' }, 400);
    }
    await flagAndFreeze(env, player, check.reason, { sessionId, score, telemetry });
    return jsonResponse({ code: 'ERR_CHEAT', message: 'تم رصد تلاعب في النتيجة وتجميد الحساب وإشعار الإدارة.' }, 403);
  }

  const now = Date.now();
  const charId = session.characterId || 'hero_kael';
  let rewardPts = 0;
  let won = false;

  // v90: الحماية الصارمة من تضخم الأرقام القياسية (سقف غضب حارس العرش المطلق المحدد من الإدارة)
  const capPct90 = Math.min(100, Math.max(5, Math.floor(Number(session.guardianMaxOverPct || config.guardianMaxOverPct || 15))));
  let guardianCapped = false;
  let effectiveCeiling90 = Number(session.guardianCeilingScore || 0);
  if ((session.mode === 'record' || session.mode === 'weekly') && effectiveCeiling90 <= 0 && Number(session.targetScore || 0) >= 250) {
    if (session.mode === 'record') {
      effectiveCeiling90 = Math.ceil(Number(session.targetScore) * (1 + capPct90 / 100));
    }
  }
  if ((session.mode === 'record' || session.mode === 'weekly') && effectiveCeiling90 > 0 && score > effectiveCeiling90) {
    score = effectiveCeiling90;
    guardianCapped = true;
  }

  let xpGain = Math.min(50, Math.max(5, Math.floor(score / 25)));
  if (charId === 'anime_zain') xpGain *= 2;
  if (session.activeItem === 'double_xp') xpGain *= 2;
  if (charId === 'hero_musashi') xpGain = Math.floor(xpGain * 1.2);
  if (charId === 'grand_chef' || charId === 'homemaker') xpGain = Math.floor(xpGain * 1.15);

  let outcomeMsg = `تم تسجيل نتيجتك: ${score}`;

  if (session.mode === 'weekly') {
    const wt = await ensureWeeklyTournament(env, session.gameId);
    if (wt && !wt.settled && (!session.weeklyCycleId || wt.cycleId === session.weeklyCycleId)) {
      const prevEntry = await fbGet(env, `arena_world/weekly_tournaments/${session.gameId}/entries/${player.phone}`);
      const prevBest = prevEntry ? Number(prevEntry.bestScore || 0) : -1;
      const attempts = (prevEntry ? Number(prevEntry.attempts || 0) : 0) + 1;
      const isNewBest = score > prevBest;
      await fbPatch(env, `arena_world/weekly_tournaments/${session.gameId}/entries/${player.phone}`, {
        phone: player.phone,
        displayName: player.displayName,
        bestScore: isNewBest ? score : prevBest,
        achievedAt: isNewBest ? now : (prevEntry ? prevEntry.achievedAt : now),
        attempts
      });
      won = isNewBest;
      outcomeMsg = isNewBest
        ? `🏆 رقم أسبوعي جديد (${score}) في ${WEEKLY_GAME_TITLES[session.gameId] || session.gameId}! تابع ترتيبك في لوحة المتصدرين.`
        : `تم تسجيل جولتك (${score}). أعلى نتيجة لك هذا الأسبوع لا تزال (${prevBest}).`;
    } else {
      outcomeMsg = `تم تسجيل نتيجتك (${score}) بعد إغلاق دورة البطولة الأسبوعية.`;
    }
  }

  if (session.mode === 'record') {
    const rec = await fbGet(env, `arena_world/admin_records/${session.gameId}`);
    if (rec && score > Number(rec.currentRecord || 0)) {
      won = true;
      let baseJackpot = Number(rec.jackpotPts || 100);
      if (charId === 'coach_sakhr') baseJackpot += Math.min(20, Math.floor(baseJackpot * 0.1));
      rewardPts = baseJackpot;
      await creditNetProfitWithEmbers(env, player, Number(session.stakePts || 0), rewardPts, `win_rec_${sessionId}`, 'record_broken_80_20');
      const seededJackpot = Math.max(50, Number(rec.nextSeedPts || 0));
      const oldHolderPhone = rec.holderPhone || '';
      const activeTId = (((player.games && player.games.tower_match) || {}).activeTauntId) || '';
      const tauntObj = TAUNTS_50.find((t) => t.id === activeTId);
      await fbPatch(env, `arena_world/admin_records/${session.gameId}`, {
        currentRecord: score,
        holderName: player.displayName,
        holderPhone: player.phone,
        holderCharacterId: charId,
        holderFrame: player.activeFrame || '',
        jackpotPts: seededJackpot,
        nextSeedPts: 0
      });
      await fbPatch(env, `arena_world/players/${player.phone}`, { recordsBroken: (player.recordsBroken || 0) + 1 });
      if (oldHolderPhone && oldHolderPhone !== player.phone) {
        await pushPlayerNotification(env, oldHolderPhone, {
          kind: 'record_dethroned',
          title: '👑 تم تحطيم رقمك القياسي!',
          body: `انتزع ${player.displayName} الرقم القياسي (${score}) وأصبح ظله الشرير بانتظارك في البرج!`,
          tauntText: tauntObj ? tauntObj.text : '',
          opponentPhone: player.phone,
          opponentName: player.displayName
        });
      }
      await fbPatch(env, 'arena_world/config/broadcast', {
        active: true,
        text: `حطّم اللاعب ${player.displayName} الرقم القياسي السابق وحصل على ${rewardPts} عملة! انطلق الآن لانتزاع العرش!`,
        type: 'promo',
        expiresAt: now + 12 * 3600000
      });
      outcomeMsg = `🔥 مبروك! كسرت الرقم القياسي وربحت الجائزة الكبرى (${rewardPts} سبيكة سندان)!`;
    } else {
      const curRec = Number(rec ? rec.currentRecord : 0);
      const diff = Math.max(0, curRec - score);
      if (curRec > 0 && diff > 0 && diff <= Math.ceil(curRec * 0.15)) {
        outcomeMsg = `🔥 قريب جداً من كسر الرقم! بقي لك ${diff} نقطة فقط لتتصدر وتفوز بالجائزة الكبرى (${rec.jackpotPts} عملة)!`;
      } else {
        outcomeMsg = `انتهت الجولة بنتيجة ${score}. الرقم القياسي الحالي: ${curRec}`;
      }
    }
  }

  if (session.mode === 'pvp_create') {
    const matchId = `pvp_${crypto.randomUUID().slice(0, 8)}`;
    const roomCode = session.isPrivate ? String(Math.floor(1000 + Math.random() * 9000)) : '';
    await fbPatch(env, `arena_world/pvp_matches/${matchId}`, {
      matchId, gameId: session.gameId, creatorPhone: player.phone, creatorName: player.displayName,
      creatorCharId: charId, creatorPrestigeId: (((player.games && player.games.tower_match) || {}).activePvpPrestige) || '',
      creatorScore: score, stakePts: session.stakePts, seed: session.seed,
      scoreBoostPctSnapshot: Number(session.scoreBoostPct || 0),
      isPermanent: true, isPrivate: Boolean(session.isPrivate), roomCode,
      bountyPts: 0, defensesCount: 0, uniqueVictims: {}, activeChallenge: null,
      status: 'open', createdAt: now
    });
    outcomeMsg = `💀 تم نشر تحديك الدائم في الساحة بنتيجة (${score}) ومبلغ (${session.stakePts} عملة)! كل من يخسر ضدك سيمنحك 80% ويرفع جائزة الصيد على رأسك!`;
  }

  if (session.mode === 'pvp_join' && session.pvpMatchId) {
    const match = await fbGet(env, `arena_world/pvp_matches/${session.pvpMatchId}`);
    if (match && match.status === 'open') {
      const S = Number(match.stakePts || 0);
      const currentBounty = Number(match.bountyPts || 0);

      if (score > match.creatorScore) {
        // فوز المتحدي: 80% من مجموع ما دفعه الطرفان + كامل الـ bountyPts، و20% كاملة للإدارة
        won = true;
        const pvpRat = getEffectiveEconomyRatios(config);
        const totalStakes = S * 2;
        const baseWin = Math.floor(totalStakes * (pvpRat.pvpWinnerPct / 100));
        const adminCut = Math.max(0, totalStakes - baseWin);
        const totalPrize = baseWin + currentBounty;
        rewardPts = totalPrize;

        await recordAdminRevenue(env, 'pvp', adminCut);
        await creditNetProfitWithEmbers(env, player, S, totalPrize, `pvp_win_${match.matchId}_${now}`, 'pvp_bounty_win_80_20');

        const newStreak = (player.winStreak || 0) + 1;
        const uniqueBeaten = { ...((((player.games && player.games.tower_match) || {}).pvpUniqueBeaten) || {}), [match.creatorPhone]: true };
        const prestige = { ...((((player.games && player.games.tower_match) || {}).prestige) || {}) };
        // شرط صامت لمنع تجميع الألقاب بالاتفاق: ضد 3 لاعبين مختلفين على الأقل
        if (Object.keys(uniqueBeaten).length >= 3) {
          for (const ms of PVP_STREAK_PRESTIGE) {
            if (newStreak >= ms.count && !prestige[ms.id]) {
              prestige[ms.id] = { id: ms.id, name: ms.name, rarity: ms.rarity, unlockedAt: now };
            }
          }
        }
        await fbPatch(env, `arena_world/players/${player.phone}`, { wins: (player.wins || 0) + 1, winStreak: newStreak });
        await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, { pvpUniqueBeaten: uniqueBeaten, prestige });
        await fbPatch(env, `arena_world/pvp_matches/${match.matchId}`, {
          opponentPhone: player.phone, opponentName: player.displayName, opponentScore: score,
          winnerPhone: player.phone, status: 'completed', bountyPts: 0, activeChallenge: null, completedAt: now
        });
        await pushPlayerNotification(env, match.creatorPhone, {
          kind: 'pvp_dethroned',
          title: '💥 سقط تحديك الدائم!',
          body: `هزمك ${player.displayName} (${score} مقابل ${match.creatorScore}) وحصد ${totalPrize.toLocaleString()} عملة!`
        });
        outcomeMsg = `🏆 أسطورة! هزمت ${match.creatorName} (${score} مقابل ${match.creatorScore}) وربحت ${totalPrize.toLocaleString()} عملة` + (currentBounty > 0 ? ` (منها ${currentBounty} جائزة صيد 🎯)!` : '!');
      } else if (score < match.creatorScore) {
        // خسارة المتحدي: 80% لصاحب التحدي + 10% للإدارة + 10% جائزة إضافية (bountyPts) + جمجمة 💀 ويستمر التحدي
        const pvpRatDef = getEffectiveEconomyRatios(config);
        const creatorShare = Math.floor(S * (pvpRatDef.pvpDefenseCreatorPct / 100));
        const adminShare = Math.floor(S * (pvpRatDef.pvpDefenseAdminPct / 100));
        const bountyAdd = Math.max(0, S - creatorShare - adminShare);
        const nextDefenses = Number(match.defensesCount || 0) + 1;
        const nextBounty = currentBounty + bountyAdd;
        const nextVictims = { ...(match.uniqueVictims || {}), [player.phone]: true };

        await recordAdminRevenue(env, 'pvp', adminShare);
        const creator = await fbGet(env, `arena_world/players/${match.creatorPhone}`);
        if (creator) {
          await updatePlayerBalance(env, creator, creatorShare, { txId: `pvp_def_${match.matchId}_${now}`, type: 'pvp_defense_win', delta: creatorShare, at: now });
          const cPrestige = { ...((((creator.games && creator.games.tower_match) || {}).prestige) || {}) };
          // شرط صامت: 3 لاعبين مختلفين على الأقل لفتح الأدوات الفخرية الأسطورية للدفاع
          if (Object.keys(nextVictims).length >= 3) {
            for (const dm of PVP_DEFENSE_PRESTIGE) {
              if (nextDefenses >= dm.count && !cPrestige[dm.id]) {
                cPrestige[dm.id] = { id: dm.id, name: dm.name, rarity: dm.rarity, unlockedAt: now };
              }
            }
          }
          await fbPatch(env, `arena_world/players/${creator.phone}`, { wins: (creator.wins || 0) + 1 });
          await fbPatch(env, `arena_world/players/${creator.phone}/games/tower_match`, { prestige: cPrestige });
          await pushPlayerNotification(env, creator.phone, {
            kind: 'pvp_defense',
            title: `💀 ضحية جديدة (#${nextDefenses}) في تحديك الدائم!`,
            body: `خسر ${player.displayName} ضدك! أُضيف لرصيدك +${creatorShare} عملة وارتفعت جائزة صيدك إلى ${nextBounty} عملة.`
          });
        }

        await fbPatch(env, `arena_world/pvp_matches/${match.matchId}`, {
          defensesCount: nextDefenses, bountyPts: nextBounty, uniqueVictims: nextVictims,
          activeChallenge: null, lastBattleAt: now
        });

        const inv = player.inventory || {};
        let newStreak = 0;
        let streakProtected = false;
        if ((player.winStreak || 0) > 0 && (inv.streak_shield || 0) > 0) {
          inv.streak_shield -= 1;
          newStreak = player.winStreak;
          streakProtected = true;
          await fbPatch(env, `arena_world/players/${player.phone}`, { losses: (player.losses || 0) + 1, winStreak: newStreak, inventory: inv });
        } else {
          await fbPatch(env, `arena_world/players/${player.phone}`, { losses: (player.losses || 0) + 1, winStreak: 0 });
        }
        if (match.gameId === 'tower_match') {
          await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, {
            lastPvpLoss: {
              opponentPhone: match.creatorPhone,
              opponentName: match.creatorName || 'منافس',
              gameId: match.gameId,
              stakePts: S,
              scoreDiff: Math.max(1, Number(match.creatorScore) - score),
              at: now
            }
          });
        }
        outcomeMsg = `💀 خسرت أمام التحدي الدائم (${score} مقابل ${match.creatorScore}). ارتفعت جائزة صيده إلى ${nextBounty} عملة!` + (streakProtected ? ' (🔥 بطاقة حماية السلسلة حفظت سلسلتك!)' : '');
      } else {
        // تعادل: إعادة مبلغ المتحدي وفك قفل المنافسة
        await updatePlayerBalance(env, player, S, { txId: `pvp_draw_${match.matchId}_${now}`, type: 'pvp_draw_refund', delta: S, at: now });
        await fbPatch(env, `arena_world/pvp_matches/${match.matchId}`, { activeChallenge: null });
        outcomeMsg = `تعادل مثير (${score} مقابل ${match.creatorScore})! تم إرجاع مبلغك (${S} عملة) وبقي التحدي مفتوحاً.`;
      }
    }
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  if (!won && session.mode !== 'pvp_create' && charId === 'butler_farid' && player.lastCashbackDay !== todayKey) {
    const cashback = Math.max(1, Math.floor(Number(session.stakePts || 0) * 0.1));
    await updatePlayerBalance(env, player, cashback, { txId: `cb_${sessionId}`, type: 'vip_cashback', delta: cashback, at: now });
    await fbPatch(env, `arena_world/players/${player.phone}`, { lastCashbackDay: todayKey });
    outcomeMsg += ` (السيد فريد أعاد لك ${cashback} عملة Cashback!)`;
  }

  let firstWinBonusApplied = false;
  if (won && player.lastFirstWinDay !== todayKey) {
    xpGain *= 2;
    firstWinBonusApplied = true;
    outcomeMsg += ' • ⚡ مكافأة أول فوز يومي (2× XP)!';
  }
  if (guardianCapped) {
    outcomeMsg += ` • 👑⚡ تصدّى لك حارس العرش المطلق وثبّت رقمك القياسي عند الحد الأقصى (+${capPct90}%).`;
  }

  let nearMissReward = null;
  const sesTarget90 = Number(session.targetScore || 0);
  if (!won && (session.mode === 'record' || session.mode === 'weekly') && sesTarget90 >= 300 && score >= Math.floor(sesTarget90 * 0.90) && player.lastNearMissDay !== todayKey) {
    const bonusXpNm = 35;
    xpGain += bonusXpNm;
    const commonSkillIds = ['sk_wind_slash', 'sk_fire_burst', 'sk_ice_lance', 'sk_earth_quake', 'sk_spark_bolt'];
    const pickedPage = commonSkillIds[Math.floor(Math.random() * commonSkillIds.length)];
    const curPages = { ...(player.skillPages || {}) };
    curPages[pickedPage] = Number(curPages[pickedPage] || 0) + 1;
    nearMissReward = { xp: bonusXpNm, skillPageId: pickedPage };
    await fbPatch(env, `arena_world/players/${player.phone}`, {
      lastNearMissDay: todayKey,
      skillPages: curPages
    });
    outcomeMsg += ' • 🎁 قريب جداً (90%+)! حصلت على صندوق التعويض التحفيزي (+35 XP وصفحة مهارة)!';
  }

  const nextRounds = Number(player.totalRoundsPlayed || 0) + 1;
  const achStats = { ...(player.achStats || {}) };
  achStats.totalBombs = Number(achStats.totalBombs || 0) + Number((telemetry && telemetry.specialsDetonated) || 0) + Number((telemetry && telemetry.bombsDefused) || 0);
  achStats.maxFloor = Math.max(Number(achStats.maxFloor || 0), Number((telemetry && telemetry.highestFloor) || (telemetry && telemetry.floorsCleared) || 0));
  achStats.bestCombo = Math.max(Number(achStats.bestCombo || 0), Number((telemetry && telemetry.maxCombo) || 1));
  const supDefNow = Number((telemetry && telemetry.supremeDefeatedCount) || 0) + ((telemetry && telemetry.supremeVictory) ? 1 : 0);
  achStats.supremeDefeats = Number(achStats.supremeDefeats || 0) + (supDefNow > 0 ? 1 : 0);
  let supremeSlayerRewarded = false;
  if (supDefNow > 0) {
    supremeSlayerRewarded = true;
    const nextCosSup = { ...(player.cosmetics || {}), frame_supreme_slayer: true };
    const tGamePrev = (player.games && player.games.tower_match) || {};
    const nextTitlesSup = { ...(tGamePrev.titles || {}), title_supreme_slayer: '👑 قاهر الحارس المطلق' };
    const nextBadgesSup = { ...(tGamePrev.badges || {}), badge_supreme_slayer: { name: 'شعار قاهر الحارس المطلق', file: SUPREME_SLAYER_BADGE_SVG } };
    await fbPatch(env, `arena_world/players/${player.phone}`, {
      cosmetics: nextCosSup,
      activeFrame: 'frame_supreme_slayer',
      equippedTitle: '👑 قاهر الحارس المطلق'
    });
    await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, {
      titles: nextTitlesSup,
      badges: nextBadgesSup,
      activeTitle: '👑 قاهر الحارس المطلق',
      activeBadge: 'badge_supreme_slayer'
    });
    await pushPlayerNotification(env, player.phone, {
      kind: 'supreme_slayer_reward',
      title: '👑 إنجاز أسطوري: هزمت الحارس المطلق!',
      body: 'حصلت على لقب «👑 قاهر الحارس المطلق» + إطار عرش العدم الأسطوري + شعار التاج المحطّم وتم تجهيزها تلقائياً على حسابك!'
    });
    outcomeMsg += ' • 👑🌌 إنجاز أسطوري! حصلت على اللقب والإطار والشعار الأسطوري لقاهر الحارس المطلق!';
  }

  let wkMs = player.weeklyMilestones || {};
  if (session.mode === 'weekly' && session.weeklyCycleId) {
    if (wkMs.cycleId !== session.weeklyCycleId) {
      wkMs = { cycleId: session.weeklyCycleId, rounds: 0, claimed: {} };
    }
    wkMs.rounds = Number(wkMs.rounds || 0) + 1;
  }

  const playerPatch90 = {
    xp: (player.xp || 0) + xpGain,
    totalRoundsPlayed: nextRounds,
    achStats,
    weeklyMilestones: wkMs
  };
  if (firstWinBonusApplied) playerPatch90.lastFirstWinDay = todayKey;
  player.totalRoundsPlayed = nextRounds;
  player.achStats = achStats;
  player.weeklyMilestones = wkMs;
  await fbPatch(env, `arena_world/players/${player.phone}`, playerPatch90);
  await releasePendingReferralIfEligible(env, player);
  let streakUpdate = null;
  if (session.gameId === 'tower_match') {
    const prevBestRec = Number((((player.games && player.games.tower_match) || {}).personalBestRecord) || 0);
    const updTower = { lastAttempt: { mode: session.mode, score, won, at: now } };
    if (session.mode === 'record' && score > prevBestRec) updTower.personalBestRecord = score;
    await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, updTower);
    streakUpdate = await runAutomaticTowerStreakForPlayer(env, player);
  }
  const isPvpWinForEvent = (session.mode === 'pvp_join' && won) ? 1 : 0;
  const brokeRecForEvent = (session.mode === 'record' && won) ? 1 : 0;
  // v91: رصد الأنماط المشبوهة وإرسالها للوحة مراجعة مكافحة الغش في الإدارة دون تجميد ظالم
  try {
    const durS = Math.max(1, Number((telemetry && telemetry.durationSec) || 1));
    const mvCnt = Math.max(1, Number((telemetry && telemetry.totalMoves) || 1));
    const flCnt = Math.max(1, Number((telemetry && telemetry.highestFloor) || (telemetry && telemetry.floorsCleared) || 1));
    const ptsPerSec = Number((score / durS).toFixed(1));
    const ptsPerMove = Number((score / mvCnt).toFixed(1));
    const reasons = [];
    if (ptsPerSec >= 38 && score >= 1200) reasons.push(`معدل نقاط/ثانية مرتفع (${ptsPerSec})`);
    if (ptsPerMove >= 180 && score >= 1500) reasons.push(`نقاط عالية لكل حركة (${ptsPerMove})`);
    if (guardianCapped) reasons.push(`تجاوز سقف الحارس المطلق (+${capPct90}%)`);
    if (score >= 2500 && durS < 35) reasons.push(`نتيجة كبيرة بوقت قصير (${durS}ث)`);
    if (reasons.length > 0) {
      const trId = `tr_${now}_${Math.random().toString(36).slice(2, 6)}`;
      await fbPatch(env, `arena_world/telemetry_review/${trId}`, {
        phone: player.phone,
        displayName: player.displayName || player.phone,
        mode: session.mode,
        gameId: session.gameId,
        score,
        durationSec: durS,
        totalMoves: mvCnt,
        highestFloor: flCnt,
        ptsPerSec,
        ptsPerMove,
        reasons,
        status: 'open',
        at: now
      });
    }
  } catch (_) {}

  await recordAdminEventProgress(env, player, {
    score: Number(score || 0),
    bossesDefeated: Number((telemetry && telemetry.bossesDefeated) || 0),
    pvpWin: isPvpWinForEvent,
    highestFloor: Number((telemetry && telemetry.highestFloor) || (telemetry && telemetry.floorsCleared) || 0),
    floorsCleared: Number((telemetry && telemetry.floorsCleared) || 0),
    maxCombo: Number((telemetry && telemetry.maxCombo) || 1),
    winStreak: Number(player.winStreak || 0),
    recordsBroken: brokeRecForEvent,
    durationSec: Number((telemetry && telemetry.durationSec) || 0)
  });
  return jsonResponse({ ok: true, won, score, guardianCapped, capPct: capPct90, firstWinBonusApplied, nearMissReward, rewardPts, xpGain, streakUpdate, moveDigest, message: outcomeMsg });
}

function validateTelemetry(session, score, telemetry) {
  const serverElapsedSec = (Date.now() - session.startedAt) / 1000;
  const clientElapsedSec = Number(telemetry.durationSec || 0);

  if (serverElapsedSec < 2) {
    return { valid: false, reason: 'TIME_TAMPERING_DETECTED' };
  }
  // إذا غاب اللاعب في الخلفية (مثلاً للرد على واتساب) لأكثر من 30 دقيقة، تُرفض الجلسة دون تجميد الحساب
  if (serverElapsedSec > 1800) {
    return { valid: false, noFreeze: true, reason: 'ERR_SESSION_EXPIRED', message: 'انتهت مهلة الجلسة بسبب البقاء طويلاً خارج التطبيق. يمكنك بدء جولة جديدة بأمان.' };
  }
  if (score < 0 || !Array.isArray(telemetry.snapshots) || telemetry.snapshots.length === 0) {
    return { valid: false, reason: 'MISSING_TELEMETRY_SNAPSHOTS' };
  }

  if (session.gameId === 'tower_match') {
    // في برج التحدي يتوقف عداد العميل أثناء نافذة الزعيم ودليل البداية وشاشة النتيجة،
    // لذا يُسمح بأن يكون زمن الخادم أكبر من زمن اللعب الفعلي، لكن يُمنع تماماً أن يدّعي العميل زمناً أكبر من زمن الخادم.
    if (clientElapsedSec < 2 || clientElapsedSec > serverElapsedSec + 10) {
      return { valid: false, reason: 'TIME_TAMPERING_DETECTED' };
    }
    // نعتمد الزمن الفعلي الأصغر لحساب السقف حتى لا يستغل الغشاش التوقف المؤقت لرفع السقف المسموح
    const effectiveSec = Math.min(serverElapsedSec, Math.max(clientElapsedSec, 2));
    const moves = Number(telemetry.totalMoves || 0);
    const floors = Number(telemetry.floorsCleared || 0);
    const maxAllowedMoves = Math.ceil(effectiveSec * 4.5) + 8;
    const maxAllowedFloors = Math.ceil(effectiveSec * 1.1) + 4;
    const boostMultVal = 1 + Math.max(0, Number(session.scoreBoostPct || 0)) / 100;
    const maxAllowedScore = Math.ceil((Math.ceil(effectiveSec * 480) + (floors * 850) + 1500) * boostMultVal);

    if (score > 500 && moves < 2) {
      return { valid: false, reason: 'TOWER_ZERO_MOVES_CHEAT' };
    }
    if (score > maxAllowedScore || moves > maxAllowedMoves || floors > maxAllowedFloors) {
      return { valid: false, reason: 'TOWER_MATCH_SCORE_ANOMALY' };
    }
    return { valid: true };
  }

  // يُمنع أن يدّعي العميل زمناً أكبر من زمن الخادم، أما التوقف في الخلفية (واتساب) فلا يُعد غشاً
  if (clientElapsedSec < 2 || clientElapsedSec > serverElapsedSec + 15) {
    return { valid: false, reason: 'TIME_TAMPERING_DETECTED' };
  }
  if (session.gameId === 'hill_drive' && score > Math.ceil(serverElapsedSec * 45) + 50) {
    return { valid: false, reason: 'HILL_DRIVE_SPEEDHACK' };
  }
  if (session.gameId === 'cyber_shooter' && (score > Math.ceil(serverElapsedSec * 60) + 60 || Number(telemetry.kills || 0) > Math.ceil(serverElapsedSec * 3.5))) {
    return { valid: false, reason: 'SHOOTER_SCORE_ANOMALY' };
  }
  return { valid: true };
}

async function handlePvpBountyLeaders(env) {
  const matches = (await fbGet(env, 'arena_world/pvp_matches')) || {};
  const leaders = Object.values(matches)
    .filter((m) => m && (Number(m.bountyPts || 0) > 0 || Number(m.defensesCount || 0) > 0))
    .sort((a, b) => (Number(b.bountyPts || 0) - Number(a.bountyPts || 0)) || (Number(b.defensesCount || 0) - Number(a.defensesCount || 0)))
    .slice(0, 5)
    .map((m) => ({
      creatorName: m.creatorName,
      creatorCharId: m.creatorCharId || 'hero_kael',
      bountyPts: Number(m.bountyPts || 0),
      defensesCount: Number(m.defensesCount || 0)
    }));
  return jsonResponse({ ok: true, leaders });
}

async function handlePvpList(env, player = null, body = {}) {
  const now = Date.now();
  const filterCode = String((body && body.roomCode) || '').trim();
  const matches = (await fbGet(env, 'arena_world/pvp_matches')) || {};
  const openList = Object.values(matches)
    .filter((m) => {
      if (!m || m.status !== 'open') return false;
      if (m.isPrivate) {
        return Boolean(filterCode && String(m.roomCode || '') === filterCode) || Boolean(player && m.creatorPhone === player.phone);
      }
      return true;
    })
    .map((m) => {
      const inBattle = Boolean(m.activeChallenge && Number(m.activeChallenge.expiresAt || 0) > now);
      return {
        matchId: m.matchId,
        gameId: m.gameId,
        creatorName: m.creatorName,
        creatorCharId: m.creatorCharId || 'hero_kael',
        creatorPhone: m.creatorPhone || '',
        creatorPrestigeId: m.creatorPrestigeId || '',
        stakePts: Number(m.stakePts || 0),
        bountyPts: Number(m.bountyPts || 0),
        defensesCount: Number(m.defensesCount || 0),
        inBattle,
        isMine: Boolean(player && m.creatorPhone === player.phone),
        createdAt: Number(m.createdAt || 0)
      };
    })
    .sort((a, b) => (b.bountyPts - a.bountyPts) || (b.defensesCount - a.defensesCount) || (b.createdAt - a.createdAt))
    .slice(0, 30);
  return jsonResponse({ ok: true, matches: openList });
}

async function handlePvpCreate(env, player, body, config) {
  const lockErr = checkModeLock(config, body && body.gameId, 'pvp_create');
  if (lockErr) return jsonResponse({ code: 'ERR_MODE_LOCKED', message: lockErr }, 403);
  return handleSessionStart(env, player, { gameId: body.gameId, mode: 'pvp_create', stakePts: Number(body.stakePts || 20), useItem: body.useItem, isPrivate: Boolean(body.isPrivate), idempotencyKey: body.idempotencyKey }, config);
}

async function handlePvpJoin(env, player, { matchId, useItem, idempotencyKey }, config) {
  const lockErr = checkModeLock(config, null, 'pvp_join');
  if (lockErr) return jsonResponse({ code: 'ERR_MODE_LOCKED', message: lockErr }, 403);
  const now = Date.now();
  const match = await fbGet(env, `arena_world/pvp_matches/${matchId}`);
  if (!match || match.status !== 'open') return jsonResponse({ code: 'ERR_PVP_CLOSED', message: 'هذا التحدي لم يعد متاحاً.' }, 400);
  if (match.creatorPhone === player.phone) return jsonResponse({ code: 'ERR_PVP_SELF', message: 'لا يمكنك قبول تحديك الخاص.' }, 400);
  if (match.activeChallenge && Number(match.activeChallenge.expiresAt || 0) > now && match.activeChallenge.phone !== player.phone) {
    return jsonResponse({ code: 'ERR_PVP_BUSY', message: '⚔️ هذا التحدي في منافسة حالياً مع لاعب آخر، حاول بعد لحظات!' }, 409);
  }
  const sesRes = await handleSessionStart(env, player, { gameId: match.gameId, mode: 'pvp_join', stakePts: match.stakePts, pvpMatchId: matchId, useItem, idempotencyKey }, config);
  if (sesRes.status === 200) {
    await fbPatch(env, `arena_world/pvp_matches/${matchId}`, {
      activeChallenge: { phone: player.phone, startedAt: now, expiresAt: now + 10 * 60 * 1000 }
    });
  }
  return sesRes;
}

async function handlePvpCancel(env, player, { matchId }) {
  const now = Date.now();
  const match = await fbGet(env, `arena_world/pvp_matches/${matchId}`);
  if (!match || match.status !== 'open') return jsonResponse({ code: 'ERR_PVP_CLOSED', message: 'التحدي مغلق بالفعل.' }, 400);
  if (match.creatorPhone !== player.phone) return jsonResponse({ code: 'ERR_FORBIDDEN', message: 'لا تملك صلاحية إلغاء هذا التحدي.' }, 403);
  if (match.activeChallenge && Number(match.activeChallenge.expiresAt || 0) > now) {
    return jsonResponse({ code: 'ERR_PVP_BUSY', message: 'لا يمكن إلغاء التحدي أثناء وجود منافس يلعب ضده حالياً!' }, 409);
  }
  const S = Number(match.stakePts || 0);
  const cfgCan = (await fbGet(env, 'arena_world/config')) || {};
  const canRat = getEffectiveEconomyRatios(cfgCan);
  const refund = Math.floor(S * (canRat.pvpCancelRefundPct / 100));
  const adminTake = (S - refund) + Number(match.bountyPts || 0);

  await fbPatch(env, `arena_world/pvp_matches/${matchId}`, { status: 'cancelled', bountyPts: 0, activeChallenge: null, cancelledAt: now });
  if (refund > 0) {
    await updatePlayerBalance(env, player, refund, { txId: `pvp_can_${matchId}`, type: 'pvp_cancel_refund_50pct', delta: refund, at: now });
  }
  if (adminTake > 0) {
    await recordAdminRevenue(env, 'pvp_cancel', adminTake);
  }
  return jsonResponse({ ok: true, refund, message: `تم إلغاء التحدي الدائم واسترداد 50% (${refund.toLocaleString()} عملة) إلى رصيدك.` });
}

async function updatePlayerBalance(env, player, delta, ledgerEntry) {
  const newPts = Number(player.points || 0) + delta;
  player.points = newPts;
  await fbPatch(env, `arena_world/players/${player.phone}`, { points: newPts });
  await appendDailyLedgerAndPrune(env, player, ledgerEntry);
}

async function appendDailyLedgerAndPrune(env, player, entry) {
  const dayKey = new Date().toISOString().slice(0, 10);
  await fbPatch(env, `arena_world/ledger/${player.phone}/${dayKey}/${entry.txId}`, entry);
  const days = await fbGet(env, `arena_world/ledger/${player.phone}`);
  if (!days) return;
  const sortedDays = Object.keys(days).sort();
  if (sortedDays.length > ROLLING_LEDGER_DAYS) {
    const oldestDay = sortedDays[0];
    let dayNet = 0;
    for (const txKey of Object.keys(days[oldestDay])) dayNet += Number(days[oldestDay][txKey].delta || 0);
    const newCheckpoint = Number(player.verifiedCheckpointBalance || 0) + dayNet;
    await fbPatch(env, `arena_world/players/${player.phone}`, { verifiedCheckpointBalance: newCheckpoint, lastPrunedDay: oldestDay });
    await fbDelete(env, `arena_world/ledger/${player.phone}/${oldestDay}`);
  }
}

async function verifyRollingLedger(env, player) {
  const days = await fbGet(env, `arena_world/ledger/${player.phone}`);
  let sumDelta = 0;
  if (days) {
    for (const dayKey of Object.keys(days)) {
      for (const txKey of Object.keys(days[dayKey])) sumDelta += Number(days[dayKey][txKey].delta || 0);
    }
  }
  return Math.abs((Number(player.verifiedCheckpointBalance || 0) + sumDelta) - Number(player.points || 0)) < 0.02;
}

async function handleCashoutRequest(env, player, { tierPts, method, shamCashId }, config) {
  const ks = await getArenaKillSwitches(env);
  if (ks.withdraw_paused) {
    return jsonResponse({ code: 'ERR_WITHDRAW_PAUSED', message: 'السحب متوقف مؤقتاً للمراجعة التشغيلية من غرفة القيادة.' }, 503);
  }
  const pts = Math.floor(Number(tierPts || 0));
  const minCashout = Math.max(AML_MIN_CASHOUT_INGOTS, Number(config.minCashoutPts || AML_MIN_CASHOUT_INGOTS));
  const payMethod = method === 'shamcash' ? 'shamcash' : (method === 'usdt' ? 'usdt' : 'shamcash');
  if (payMethod === 'shamcash' && config.shamCashCashoutEnabled === false) {
    return jsonResponse({ code: 'ERR_DISABLED', message: 'السحب عبر شام كاش غير مفعّل حالياً من الإدارة.' }, 403);
  }
  const cleanShamId = String(shamCashId || '').trim().slice(0, 80);
  if (cleanShamId.length < 4) {
    return jsonResponse({ code: 'ERR_SHAM_ID', message: 'يرجى إدخال معرّف شام كاش أو عنوان المحفظة بشكل صحيح.' }, 400);
  }
  if (!pts || pts < minCashout) {
    return jsonResponse({ code: 'ERR_TIER', message: `الحد الأدنى للسحب هو ${minCashout.toLocaleString('en-US')} سبيكة ($${(minCashout / INGOTS_PER_USD).toFixed(2)}).` }, 400);
  }

  // AML Rule 1: Wager Requirement 1x on deposits (reduced by actual gameplay or voluntary Embers conversion)
  const reqWager = Math.max(0, Number(player.requiredWagerPts || 0));
  if (reqWager > 0) {
    return jsonResponse({
      code: 'ERR_WAGER_REQ',
      requiredWagerPts: reqWager,
      message: `قاعدة التدوير (AML): يتبقّى ${Math.ceil(reqWager).toLocaleString('en-US')} سبيكة من اللعب الفعلي أو التحويل الطوعي للجمر قبل السحب.`
    }, 403);
  }

  // AML Rule 2: Daily Cap (2,500 standard / 5,000 VIP or Anvil Pass) & Cooldown (24h standard / 12h Pass)
  const now = Date.now();
  const hasPass = Number(player.anvilPassExpiresAt || 0) > now;
  const isVipOrPass = hasPass || Boolean(player.vipCharacters && Object.keys(player.vipCharacters).length > 0);
  const dailyCap = isVipOrPass ? AML_DAILY_CASHOUT_VIP : AML_DAILY_CASHOUT_STD;
  const cooldownMs = hasPass ? AML_CASHOUT_COOLDOWN_PASS_MS : AML_CASHOUT_COOLDOWN_STD_MS;

  if (pts > dailyCap) {
    return jsonResponse({
      code: 'ERR_AML_DAILY_CAP',
      message: `سقف السحب اليومي لحسابك هو ${dailyCap.toLocaleString('en-US')} سبيكة ($${(dailyCap / INGOTS_PER_USD).toFixed(0)}).`
    }, 400);
  }
  const lastCashAt = Number(player.lastCashoutAt || 0);
  if (lastCashAt > 0 && (now - lastCashAt) < cooldownMs) {
    const remHrs = Math.ceil((cooldownMs - (now - lastCashAt)) / 3600000);
    return jsonResponse({
      code: 'ERR_AML_COOLDOWN',
      message: `فترة التبريد بين السحوبات لم تنتهِ بعد — يمكنك تقديم طلب جديد خلال ${remHrs} ساعة.`
    }, 429);
  }

  // Strictly deduct from withdrawable Ingots (points) — NEVER from Embers (bonusPoints)
  if (Number(player.points || 0) < pts) {
    return jsonResponse({ code: 'ERR_FUNDS', message: 'رصيد السبائك القابل للسحب غير كافٍ (جمر السندان غير قابل للسحب).' }, 400);
  }

  const auditOk = await verifyRollingLedger(env, player);
  if (!auditOk) {
    await flagAndFreeze(env, player, 'LEDGER_MISMATCH_ON_CASHOUT', { actual: player.points });
    return jsonResponse({ code: 'ERR_AUDIT_FAIL', message: 'تم تجميد الحساب تلقائياً لعدم تطابق السجل المالي.' }, 403);
  }

  const txId = `cash_${crypto.randomUUID().slice(0, 12)}`;
  const usdAmount = Number((pts / INGOTS_PER_USD).toFixed(2));
  const usdToSyp = Math.max(100, Number(config.usdToSypRate || 11000));
  const sypAmount = Math.round(usdAmount * usdToSyp);
  const dualReviewRequired = pts > AML_DAILY_CASHOUT_STD;

  await updatePlayerBalance(env, player, -pts, { txId, type: `cashout_pending_${payMethod}`, delta: -pts, at: now });
  await fbPatch(env, `arena_world/players/${player.phone}`, { lastCashoutAt: now });
  await fbPatch(env, `arena_world/pending_cashouts/${txId}`, {
    phone: player.phone,
    displayName: player.displayName || '',
    pts,
    sypAmount,
    usdAmount,
    method: payMethod,
    shamCashId: cleanShamId,
    dualReviewRequired,
    riskScore: dualReviewRequired ? 'high' : (Number(player.antiCheatFlags || 0) > 0 ? 'medium' : 'low'),
    status: 'pending_audit',
    autoEligible: false,
    createdAt: now,
    releaseAt: now + CASHOUT_AUDIT_DELAY_MS
  });
  return jsonResponse({
    ok: true,
    txId,
    pts,
    sypAmount,
    usdAmount,
    method: payMethod,
    shamCashId: cleanShamId,
    dualReviewRequired,
    createdAt: now,
    releaseAt: now + CASHOUT_AUDIT_DELAY_MS
  });
}

async function flagAndFreeze(env, player, reason, details) {
  await fbPatch(env, `arena_world/players/${player.phone}`, { frozen: true, antiCheatFlags: (player.antiCheatFlags || 0) + 1 });
  await fbPatch(env, `arena_world/admin_alerts/${Date.now()}`, { phone: player.phone, reason, details, at: Date.now() });
}

async function verifyDeviceToken(env, token) {
  if (!token) return null;
  const players = await fbGet(env, 'arena_world/players');
  if (!players) return null;
  for (const phone of Object.keys(players)) {
    if (players[phone].deviceToken === token) return players[phone];
  }
  return null;
}

async function fbGet(env, path) {
  const baseUrl = normalizeDbUrl(env.FIREBASE_DB_URL);
  const secret = encodeURIComponent(String(env.FIREBASE_DB_SECRET || '').trim());
  const res = await fetch(`${baseUrl}/${path}.json?auth=${secret}`);
  return res.ok ? res.json() : null;
}
async function fbPatch(env, path, data) {
  const baseUrl = normalizeDbUrl(env.FIREBASE_DB_URL);
  const secret = encodeURIComponent(String(env.FIREBASE_DB_SECRET || '').trim());
  return fetch(`${baseUrl}/${path}.json?auth=${secret}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
}
async function fbDelete(env, path) {
  const baseUrl = normalizeDbUrl(env.FIREBASE_DB_URL);
  const secret = encodeURIComponent(String(env.FIREBASE_DB_SECRET || '').trim());
  return fetch(`${baseUrl}/${path}.json?auth=${secret}`, { method: 'DELETE' });
}
function jsonResponse(data, status = 200) {
  return corsResponse(JSON.stringify(data), status, { 'Content-Type': 'application/json' });
}
let __ACTIVE_CORS_ORIGIN_V301 = 'https://moaathallii-commits.github.io';
const __ALLOWED_ORIGINS_V301 = new Set([
  'https://moaathallii-commits.github.io',
  'https://localhost',
  'http://localhost',
  'http://127.0.0.1',
  'capacitor://localhost',
  'ionic://localhost'
]);
function resolveAllowedOriginV301(request) {
  const origin = (request && request.headers && request.headers.get('Origin')) || '';
  if (!origin) return 'https://moaathallii-commits.github.io';
  if (__ALLOWED_ORIGINS_V301.has(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:') || origin.endsWith('.github.io')) {
    return origin;
  }
  return 'https://moaathallii-commits.github.io';
}

const __AUTH_RL_MAP_V301 = new Map();
function checkAuthRateLimitV301(request, bucketKey, maxHits = 15, windowMs = 60000) {
  const ip = (request && request.headers && (request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For'))) || 'anon';
  const k = `${bucketKey}::${ip}`;
  const now = Date.now();
  const rec = __AUTH_RL_MAP_V301.get(k);
  if (!rec || (now - rec.start) > windowMs) {
    if (__AUTH_RL_MAP_V301.size > 4000) __AUTH_RL_MAP_V301.clear();
    __AUTH_RL_MAP_V301.set(k, { start: now, count: 1 });
    return true;
  }
  rec.count += 1;
  return rec.count <= maxHits;
}

function corsResponse(body, status = 200, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      'Access-Control-Allow-Origin': __ACTIVE_CORS_ORIGIN_V301,
      'Vary': 'Origin',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Device-Id, X-Admin-Session',
      ...extraHeaders
    }
  });
}


// ============================================================================
// منظومة البطولات الأسبوعية المستقلة لكل لعبة (0% ذكاء اصطناعي — حتمية 100%)
// ============================================================================
async function ensureWeeklyTournament(env, gameId) {
  let wt = await fbGet(env, `arena_world/weekly_tournaments/${gameId}`);
  const now = Date.now();
  if (!wt || !wt.cycleId) {
    const endAt = now + 7 * 24 * 60 * 60 * 1000;
    wt = {
      gameId,
      title: WEEKLY_GAME_TITLES[gameId] || gameId,
      cycleId: `wk_${gameId}_${now}`,
      entryFeePts: 10,
      startAt: now,
      endAt,
      poolPts: 0,
      totalRounds: 0,
      settled: false,
      entries: {}
    };
    await fbPatch(env, `arena_world/weekly_tournaments/${gameId}`, wt);
  }
  return wt;
}

function buildWeeklyLeaderboard(entriesMap, playersMap) {
  const arr = Object.values(entriesMap || {}).filter((e) => {
    if (!e || !e.phone) return false;
    const p = playersMap && playersMap[e.phone];
    return !(p && p.frozen);
  });
  // الترتيب: الأعلى نتيجة، وعند التعادل الأسبق زمنياً
  arr.sort((a, b) => (Number(b.bestScore || 0) - Number(a.bestScore || 0)) || (Number(a.achievedAt || 0) - Number(b.achievedAt || 0)));
  return arr;
}

function computePrizeBreakdown(poolPts, config = {}, totalParticipants = 0) {
  const pool = Math.max(0, Number(poolPts || 0));
  const r = getEffectiveEconomyRatios(config);
  const adminShare = Math.floor(pool * (r.weeklyAdminPct / 100));
  const seedShare = Math.floor(pool * (r.weeklySeedPct / 100));
  const splits = computeDynamicWeeklyRankSplits(r.weeklyWinnersCount, r.weeklyWinnersTotalPct, totalParticipants);
  const rankPrizes = splits.map((pct) => Math.floor(pool * pct));
  return {
    pool,
    adminShare,
    seedShare,
    winnersCount: r.weeklyWinnersCount,
    weeklyAdminPct: r.weeklyAdminPct,
    weeklySeedPct: r.weeklySeedPct,
    weeklyWinnersTotalPct: r.weeklyWinnersTotalPct,
    rankSplitsPct: splits.map((s) => Number((s * 100).toFixed(2))),
    rankPrizes
  };
}

async function settleWeeklyTournamentIfDue(env, gameId, force = false) {
  const wt = await ensureWeeklyTournament(env, gameId);
  const now = Date.now();
  if (wt.settled) return { settledNow: false, wt };
  if (!force && now < Number(wt.endAt || 0)) return { settledNow: false, wt };

  // قفل فوري لمنع التكرار (Idempotent Lock)
  await fbPatch(env, `arena_world/weekly_tournaments/${gameId}`, { settled: true, settledAt: now });
  wt.settled = true;

  const [playersMapRaw, cfgSettle] = await Promise.all([
    fbGet(env, 'arena_world/players'),
    fbGet(env, 'arena_world/config')
  ]);
  const playersMap = playersMapRaw || {};
  const board = buildWeeklyLeaderboard(wt.entries, playersMap);
  const { pool, adminShare, seedShare, rankPrizes } = computePrizeBreakdown(wt.poolPts, cfgSettle || {}, board.length);
  const winnersCount = rankPrizes.length;

  let distributed = 0;
  const winners = [];

  for (let i = 0; i < Math.min(winnersCount, board.length); i++) {
    const entry = board[i];
    const prize = rankPrizes[i] || 0;
    if (prize <= 0) continue;
    const p = playersMap[entry.phone];
    if (!p || p.frozen) continue;

    const playerPrincipal = Number(wt.entryFeePts || WEEKLY_DEFAULT_ENTRY_FEE) * Math.max(1, Number(entry.attempts || 1));
    await creditNetProfitWithEmbers(env, p, playerPrincipal, prize, `wk_${wt.cycleId}_r${i + 1}`, `weekly_prize_${gameId}_r${i + 1}_80_20`);
    const wkGameAr = gameId === 'tower_match' ? 'برج التحدي اللانهائي' : (gameId === 'hill_drive' ? 'قيادة التلال 2D' : 'ميجا شوتر 2D');
    await pushPlayerNotification(env, entry.phone, {
      kind: 'weekly_winner',
      amountPts: prize,
      rank: i + 1,
      gameId,
      contestName: `البطولة الأسبوعية — ${wkGameAr}`,
      title: `🏆 مبارك! فزت بالمركز #${i + 1} في البطولة الأسبوعية!`,
      body: `تم تسليم جائزتك (+${prize.toLocaleString()} سبيكة سندان) في محفظتك عن نتيجتك (${Number(entry.bestScore || 0).toLocaleString()} نقطة).`
    });
    distributed += prize;
    winners.push({ rank: i + 1, phone: entry.phone, displayName: entry.displayName, score: entry.bestScore, prize });
  }

  const rolloverOrHouse = Math.max(0, pool - distributed);
  await fbPatch(env, `arena_world/weekly_history/${wt.cycleId}`, {
    gameId, cycleId: wt.cycleId, poolPts: pool, adminShare, distributed, rolloverOrHouse, winners, settledAt: now
  });
  await logAdminAudit(env, 'WEEKLY_SETTLE', wt.cycleId, `توزيع جوائز الأسبوعية (${gameId}): وعاء ${pool} • مُوزَّع ${distributed} • فائزون ${winners.length}`);

  await recordAdminRevenue(env, 'weekly', adminShare);
  const cfg = (await fbGet(env, 'arena_world/config')) || {};
  if (cfg.autoRolloverWeekly !== false) {
    const nextCycleId = `wk_${gameId}_${now + 1000}`;
    const durDays = Math.max(1, Number(wt.durationDays || 7));
    const nextEnd = now + durDays * 24 * 60 * 60 * 1000;
    const seedStart = Number(wt.nextWeeklySeedPts || 0) + Number(seedShare || 0);
    await fbDelete(env, `arena_world/weekly_tournaments/${gameId}/entries`);
    await fbPatch(env, `arena_world/weekly_tournaments/${gameId}`, {
      gameId, title: WEEKLY_GAME_TITLES[gameId] || gameId, cycleId: nextCycleId,
      entryFeePts: Number(wt.entryFeePts || 10), durationDays: durDays, startAt: now, endAt: nextEnd,
      poolPts: seedStart, nextWeeklySeedPts: 0, totalRounds: 0, settled: false
    });
  }
  return { settledNow: true, wt, winners, pool, adminShare, distributed };
}

async function getAllWeeklySummaries(env, currentPhone = null, preloadedPlayersMap = null) {
  const [playersMapRes, cfgSum] = await Promise.all([
    preloadedPlayersMap ? Promise.resolve(preloadedPlayersMap) : fbGet(env, 'arena_world/players'),
    fbGet(env, 'arena_world/config')
  ]);
  const playersMap = playersMapRes || {};
  const result = {};
  for (const gId of WEEKLY_GAMES) {
    await settleWeeklyTournamentIfDue(env, gId, false);
    const wt = await ensureWeeklyTournament(env, gId);
    const board = buildWeeklyLeaderboard(wt.entries, playersMap);
    const { pool, adminShare, seedShare, winnersCount, weeklyAdminPct, weeklySeedPct, rankSplitsPct, rankPrizes } = computePrizeBreakdown(wt.poolPts, cfgSum || {});

    const top7 = board.slice(0, winnersCount).map((e, idx) => {
      const pObj = playersMap && playersMap[e.phone];
      const rankBadgeLabels = ['👑 متصدر الأسبوع #1', '🥈 وصيف الأسبوع #2', '🥉 ثالث الأسبوع #3', '🏅 رابع الأسبوع #4', '🏅 خامس الأسبوع #5', '🏅 سادس الأسبوع #6', '🏅 سابع الأسبوع #7'];
      return {
        rank: idx + 1,
        rankBadge: rankBadgeLabels[idx] || `#${idx + 1}`,
        displayName: e.displayName,
        bestScore: e.bestScore,
        prizePts: rankPrizes[idx] || 0,
        characterId: (pObj && pObj.activeCharacterId) || 'hero_kael',
        activeFrame: (pObj && pObj.activeFrame) || '',
        isMe: currentPhone ? e.phone === currentPhone : false
      };
    });

    let myRank = null, myBest = 0;
    if (currentPhone) {
      const idx = board.findIndex((e) => e.phone === currentPhone);
      if (idx >= 0) { myRank = idx + 1; myBest = board[idx].bestScore; }
    }

    const now = Date.now();
    const status = wt.settled ? 'settled' : (now < wt.startAt ? 'scheduled' : (now >= wt.endAt ? 'ended' : 'active'));

    result[gId] = {
      gameId: gId,
      title: WEEKLY_GAME_TITLES[gId] || gId,
      cycleId: wt.cycleId,
      entryFeePts: Number(wt.entryFeePts || 10),
      startAt: Number(wt.startAt || 0),
      endAt: Number(wt.endAt || 0),
      status,
      settled: Boolean(wt.settled),
      poolPts: pool,
      nextWeeklySeedPts: Number(wt.nextWeeklySeedPts || 0),
      durationDays: Number(wt.durationDays || 7),
      totalRounds: Number(wt.totalRounds || 0),
      adminShare,
      seedShare,
      winnersCount,
      weeklyAdminPct,
      weeklySeedPct,
      rankSplitsPct,
      rankPrizes,
      top7,
      myRank,
      myBest
    };
  }
  return result;
}

async function handleWeeklyStatus(env, player) {
  const cfg = (await fbGet(env, 'arena_world/config')) || {};
  const lm = getLockedModesConfig(cfg);
  if (lm.weekly) return jsonResponse({ code: 'ERR_MODE_LOCKED', message: 'البطولة الأسبوعية مغلقة مؤقتاً من الإدارة.' }, 403);
  const [tournaments, historyRaw, recordsRaw] = await Promise.all([
    getAllWeeklySummaries(env, player.phone),
    fbGet(env, 'arena_world/weekly_history'),
    fbGet(env, 'arena_world/admin_records')
  ]);
  const weeklyArchive = historyRaw && typeof historyRaw === 'object'
    ? Object.values(historyRaw)
        .filter((h) => h && h.cycleId && Array.isArray(h.winners) && h.winners.length > 0)
        .sort((a, b) => Number(b.settledAt || 0) - Number(a.settledAt || 0))
        .slice(0, 5)
        .map((h) => ({
          cycleId: h.cycleId,
          gameId: h.gameId || 'tower_match',
          poolPts: Number(h.poolPts || 0),
          settledAt: Number(h.settledAt || 0),
          top3: h.winners.slice(0, 3).map((w) => ({
            rank: w.rank,
            displayName: w.displayName,
            score: Number(w.score || 0),
            prize: Number(w.prize || 0)
          }))
        }))
    : [];
  const championsMeta = await buildChampionsMeta90(env, recordsRaw || {}, tournaments);
  return jsonResponse({ ok: true, tournaments, weeklyArchive, championsMeta });
}

async function handleAdminWeeklyConfig(env, { gameId, entryFeePts, startAt, endAt, durationDays, resetCycle }) {
  if (!WEEKLY_GAMES.includes(gameId)) return jsonResponse({ code: 'ERR_GAME', message: 'لعبة غير صالحة.' }, 400);
  const fee = Math.max(1, Number(entryFeePts || 10));
  const durDays = Math.max(1, Math.min(60, Math.round(Number(durationDays || ((Number(endAt || 0) - Number(startAt || 0)) / 86400000) || 7))));
  const sAt = Number(startAt || Date.now());
  const eAt = Number(endAt || (sAt + durDays * 24 * 60 * 60 * 1000));
  if (eAt <= sAt) return jsonResponse({ code: 'ERR_DATES', message: 'تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء.' }, 400);

  if (resetCycle) {
    const wtOld = await ensureWeeklyTournament(env, gameId);
    const seedStart = Number((wtOld && wtOld.nextWeeklySeedPts) || 0);
    const newCycleId = `wk_${gameId}_${Date.now()}`;
    await fbDelete(env, `arena_world/weekly_tournaments/${gameId}/entries`);
    await fbPatch(env, `arena_world/weekly_tournaments/${gameId}`, {
      gameId, title: WEEKLY_GAME_TITLES[gameId], cycleId: newCycleId,
      entryFeePts: fee, durationDays: durDays, startAt: sAt, endAt: eAt,
      poolPts: seedStart, nextWeeklySeedPts: 0, totalRounds: 0, settled: false
    });
    return jsonResponse({ ok: true, message: `تم بدء دورة جديدة (${durDays} يوم) للعبة ${WEEKLY_GAME_TITLES[gameId]} برصيد بداية ${seedStart} عملة!` });
  } else {
    await fbPatch(env, `arena_world/weekly_tournaments/${gameId}`, {
      entryFeePts: fee, durationDays: durDays, startAt: sAt, endAt: eAt
    });
    return jsonResponse({ ok: true, message: `تم تحديث إعدادات بطولة ${WEEKLY_GAME_TITLES[gameId]} (${durDays} يوم) بنجاح.` });
  }
}

async function handleAdminWeeklySettle(env, { gameId }) {
  if (!WEEKLY_GAMES.includes(gameId)) return jsonResponse({ code: 'ERR_GAME', message: 'لعبة غير صالحة.' }, 400);
  const res = await settleWeeklyTournamentIfDue(env, gameId, true);
  if (!res.settledNow) return jsonResponse({ code: 'ERR_ALREADY', message: 'تمت تسوية هذه الدورة مسبقاً.' }, 400);
  return jsonResponse({ ok: true, message: `تم توزيع جوائز ${WEEKLY_GAME_TITLES[gameId]} (${res.distributed} عملة لـ ${res.winners.length} فائزين).` });
}


async function handlePublicPreview(env, config) {
  const summaries = await getAllWeeklySummaries(env, null);
  let totalWeeklyPool = 0;
  for (const g of WEEKLY_GAMES) totalWeeklyPool += Number(summaries[g]?.poolPts || 0);
  return jsonResponse({
    ok: true,
    totalWeeklyPool,
    welcomePoints: Number(config.welcomePoints || 0),
    tournaments: summaries
  });
}


async function handleAdminFramesConfig(env, { frameId, price, reqXp }) {
  const valid = DEFAULT_FRAMES_CATALOG.some((f) => f.id === frameId);
  if (!valid) return jsonResponse({ code: 'ERR_FRAME', message: 'معرّف الإطار غير صالح.' }, 400);
  const cleanPrice = Math.max(0, Math.floor(Number(price) || 0));
  const cleanXp = Math.max(0, Math.floor(Number(reqXp) || 0));
  await fbPatch(env, `arena_world/config/frameOverrides/${frameId}`, {
    price: cleanPrice,
    reqXp: cleanXp
  });
  return jsonResponse({ ok: true, message: `تم تحديث تسعيرة الإطار (${cleanPrice} عملة / ${cleanXp} XP) بنجاح.` });
}


// ============================================================================
// المرحلة 3: مسار 360 يوماً لبرج التحدي + الإعلانات + تعديل الإطارات الجماعي + التوثيق
// ============================================================================
async function handleTowerStreakClaim(env, player) {
  const tData = getTowerPlayerData(player);
  const now = Date.now();
  const todayStr = new Date(now).toISOString().slice(0, 10);
  const yesterdayStr = new Date(now - 86400000).toISOString().slice(0, 10);
  const twoDaysAgoStr = new Date(now - 2 * 86400000).toISOString().slice(0, 10);

  let streakDays = tData.streakDays;
  let checkedInNow = false;
  let shieldUsed = false;

  if (tData.lastCheckInDate !== todayStr) {
    checkedInNow = true;
    if (!tData.lastCheckInDate || tData.lastCheckInDate === yesterdayStr) {
      streakDays = Math.min(360, streakDays + 1);
    } else if (tData.lastCheckInDate === twoDaysAgoStr) {
      // نافذة سماح ذكية 48 ساعة لحماية اللاعب من انقطاع الإنترنت
      streakDays = Math.min(360, streakDays + 1);
    } else {
      const inv = player.inventory || {};
      if ((inv.streak_shield || 0) > 0) {
        inv.streak_shield -= 1;
        shieldUsed = true;
        streakDays = Math.min(360, streakDays + 1);
        await fbPatch(env, `arena_world/players/${player.phone}`, { inventory: inv });
      } else {
        streakDays = 1;
      }
    }
  }

  const claimedSteps = { ...tData.claimedSteps };
  const titles = { ...tData.titles };
  const badges = { ...tData.badges };
  const cos = { ...(player.cosmetics || {}) };
  const newlyUnlocked = [];

  for (const r of TOWER_STREAK_REWARDS) {
    if (streakDays >= r.day && !claimedSteps[r.step]) {
      claimedSteps[r.step] = now;
      if (r.type === 'title') titles[r.id] = r.name;
      if (r.type === 'badge') badges[r.id] = { name: r.name, file: r.file };
      if (r.type === 'frame') {
        cos[r.id] = true;
        if (r.bonusTitle) titles['title_tower_legend'] = r.bonusTitle;
      }
      newlyUnlocked.push(r);
    }
  }

  await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, {
    streakDays,
    lastCheckInDate: todayStr,
    claimedSteps,
    titles,
    badges
  });
  if (newlyUnlocked.some((x) => x.type === 'frame')) {
    await fbPatch(env, `arena_world/players/${player.phone}`, { cosmetics: cos });
  }

  return jsonResponse({
    ok: true,
    checkedInNow,
    shieldUsed,
    streakDays,
    newlyUnlocked,
    message: newlyUnlocked.length > 0
      ? `🎉 تهانينا! وصلت لليوم ${streakDays} وفتحت ${newlyUnlocked.length} مكافأة حصرية لبرج التحدي!`
      : (checkedInNow ? `🔥 تم تسجيل حضورك! سلسلتك الحالية في البرج: ${streakDays} يوماً.` : `✅ تم تسجيل حضورك اليوم مسبقاً (السلسلة: ${streakDays} يوماً).`)
  });
}

async function handleTowerCosmeticEquip(env, player, { titleId, badgeId }) {
  const tData = getTowerPlayerData(player);
  const updates = {};
  if (titleId !== undefined) {
    if (titleId && !tData.titles[titleId]) return jsonResponse({ code: 'ERR_LOCKED', message: 'لم تفتح هذا اللقب بعد.' }, 403);
    updates.activeTitle = titleId ? tData.titles[titleId] : '';
  }
  if (badgeId !== undefined) {
    if (badgeId && !tData.badges[badgeId]) return jsonResponse({ code: 'ERR_LOCKED', message: 'لم تفتح هذه الشارة بعد.' }, 403);
    updates.activeBadge = badgeId || '';
  }
  await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, updates);
  return jsonResponse({ ok: true, ...updates, message: 'تم تحديث مظهرك في برج التحدي بنجاح!' });
}

async function handleAdminBroadcast(env, { text, type, hours, clear }) {
  if (clear) {
    await fbPatch(env, 'arena_world/config/broadcast', { active: false, text: '', expiresAt: 0 });
    return jsonResponse({ ok: true, message: 'تم إخفاء شريط الإعلانات بنجاح.' });
  }
  const cleanText = String(text || '').trim().slice(0, 180);
  if (!cleanText) return jsonResponse({ code: 'ERR_TEXT', message: 'أدخل نص الإعلان أولاً.' }, 400);
  const durHours = Math.max(1, Math.min(168, Number(hours || 24)));
  await fbPatch(env, 'arena_world/config/broadcast', {
    active: true,
    text: cleanText,
    type: ['info', 'promo', 'warn'].includes(type) ? type : 'promo',
    expiresAt: Date.now() + durHours * 3600000
  });
  return jsonResponse({ ok: true, message: `تم نشر الإعلان الفوري لمدة ${durHours} ساعة.` });
}

async function handleAdminFramesBulk(env, { percentDelta }, config) {
  const pct = Number(percentDelta || 0);
  if (!pct || pct < -80 || pct > 200) return jsonResponse({ code: 'ERR_PCT', message: 'نسبة التعديل غير صالحة (-80% إلى +200%).' }, 400);
  const mult = 1 + pct / 100;
  const current = getEffectiveFramesCatalog(config);
  const updates = {};
  for (const f of current) {
    const newPrice = f.price > 0 ? Math.max(5, Math.round(f.price * mult)) : 0;
    updates[f.id] = { price: newPrice, reqXp: f.reqXp };
  }
  await fbPatch(env, 'arena_world/config/frameOverrides', updates);
  return jsonResponse({ ok: true, message: `تم تعديل أسعار جميع الإطارات الـ 15 بنسبة (${pct > 0 ? '+' : ''}${pct}%) بنجاح.` });
}

async function handleAdminPlayerTrust(env, { phone, trusted }) {
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم الهاتف مطلوب.' }, 400);
  await fbPatch(env, `arena_world/players/${phone}`, { trusted: Boolean(trusted) });
  return jsonResponse({ ok: true, message: trusted ? `تم توثيق الحساب ${phone} للسحب التلقائي الصغير.` : `تم إلغاء توثيق الحساب ${phone}.` });
}


// ============================================================================
// معالجات صناديق الاستفزاز الـ 50 والإشعارات في المرحلة 4
// ============================================================================
async function handleOpenTauntCrate(env, player, { crateId }) {
  const crate = CRATE_BUNDLES[crateId];
  if (!crate) return jsonResponse({ code: 'ERR_CRATE', message: 'صندوق غير معروف.' }, 400);
  // Addendum v3.2.1: Taunt crates (25 Embers) spend 100% Forge Embers (bonusPoints) ONLY!
  const cratePrice = crateId === 'crate_basic' ? 25 : Number(crate.price || 25);
  const curEmbers = Math.max(0, Number(player.bonusPoints || 0));
  if (curEmbers < cratePrice) {
    return jsonResponse({
      code: 'ERR_EMBERS',
      message: `صناديق الاستفزاز تُفتح بجمر السندان 🔥 فقط (المطلوب ${cratePrice} 🔥 — لديك ${curEmbers} 🔥).`
    }, 400);
  }
  const now = Date.now();
  const nextEmbers = Number((curEmbers - cratePrice).toFixed(2));
  player.bonusPoints = nextEmbers;
  await fbPatch(env, `arena_world/players/${player.phone}`, { bonusPoints: nextEmbers });

  // سحب حتمي قائم على البصمة الزمنية والرصيد دون أي تدخل للذكاء الاصطناعي
  const seedNum = (now % 10000) + Number(player.points || 0) + crate.price;
  let pickedRarity = crate.rarity;
  if (crateId === 'crate_basic') {
    const roll = seedNum % 100;
    pickedRarity = roll < 70 ? 'common' : (roll < 92 ? 'rare' : (roll < 98.5 ? 'epic' : 'legendary'));
  } else if (crateId === 'crate_epic') {
    const roll = seedNum % 100;
    pickedRarity = roll < 15 ? 'rare' : (roll < 82 ? 'epic' : 'legendary');
  }

  const pool = TAUNTS_50.filter((t) => t.rarity === pickedRarity);
  const chosen = pool[seedNum % pool.length] || TAUNTS_50[0];

  const tData = getTowerPlayerData(player);
  const taunts = { ...(tData.taunts || {}) };
  const alreadyOwned = Boolean(taunts[chosen.id]);
  taunts[chosen.id] = { id: chosen.id, rarity: chosen.rarity, text: chosen.text, unlockedAt: now };

  await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, {
    taunts,
    activeTauntId: chosen.id
  });

  return jsonResponse({
    ok: true,
    crateName: crate.name,
    taunt: chosen,
    alreadyOwned,
    message: alreadyOwned
      ? `تم فتح ${crate.name} وتجهيز الاستفزاز (${chosen.text})`
      : `🎉 مبروك! حصلت على استفزاز (${TAUNT_RARITIES[chosen.rarity]?.label}): «${chosen.text}»`
  });
}

async function handleEquipTaunt(env, player, { tauntId }) {
  const tData = getTowerPlayerData(player);
  const taunts = tData.taunts || {};
  if (tauntId && !taunts[tauntId]) {
    return jsonResponse({ code: 'ERR_LOCKED', message: 'لا تملك بطاقة الاستفزاز هذه.' }, 403);
  }
  await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, { activeTauntId: tauntId || '' });
  return jsonResponse({ ok: true, activeTauntId: tauntId || '', message: 'تم تجهيز بطاقة الاستفزاز!' });
}

async function handleSendTaunt(env, player, { targetPhone, tauntId }) {
  if (!targetPhone || !tauntId) return jsonResponse({ code: 'ERR_PARAM', message: 'بيانات الاستفزاز ناقصة.' }, 400);
  const tData = getTowerPlayerData(player);
  const owned = (tData.taunts || {})[tauntId];
  if (!owned) return jsonResponse({ code: 'ERR_LOCKED', message: 'افتتح بطاقة الاستفزاز من المتجر أولاً.' }, 403);
  await pushPlayerNotification(env, targetPhone, {
    kind: 'taunt_received',
    title: `😏 استفزاز من ${player.displayName}`,
    body: `«${owned.text}»`,
    opponentPhone: player.phone,
    opponentName: player.displayName
  });
  return jsonResponse({ ok: true, message: `تم إرسال الاستفزاز إلى ${player.displayName ? targetPhone : 'المنافس'}!` });
}

async function handleReadNotifications(env, player, body = {}) {
  const nMap = (await fbGet(env, `arena_world/notifications/${player.phone}`)) || {};
  const targetIds = Array.isArray(body && body.ids) && body.ids.length
    ? new Set(body.ids.map((x) => String(x)))
    : null;
  const patch = {};
  let updated = 0;
  for (const [id, item] of Object.entries(nMap)) {
    if (!item || typeof item !== 'object') continue;
    if (targetIds && !targetIds.has(id)) continue;
    if (!item.read) {
      patch[id] = { ...item, read: true, readAt: Date.now() };
      updated++;
    }
  }
  if (updated > 0) {
    await fbPatch(env, `arena_world/notifications/${player.phone}`, patch);
  }
  return jsonResponse({ ok: true, updated });
}


// ============================================================================
// المرحلة 5: شحن شام كاش بواتساب + التسجيل والدخول المشترك مع متجر معاذ (0% AI)
// ============================================================================
async function sendTopupAlertToTelegram(env, rec) {
  try {
    const botToken = String(env.TELEGRAM_BOT_TOKEN || '').trim();
    const chatId = String(env.TELEGRAM_ADMIN_CHAT_ID || '').trim();
    if (!botToken || !chatId) return false;
    const caption = `💳 طلب شحن سبائك جديد (شام كاش)
رقم الطلب: ${rec.txId}
اللاعب: ${rec.displayName || rec.phone} (${rec.phone})
المبلغ: ${Number(rec.coins || rec.sypAmount).toLocaleString('en-US')} سبيكة
افتح admin.html (تبويب 2) للاعتماد الفوري.`;
    const dataUrl = String(rec.receiptDataUrl || '');
    const m = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (m) {
      const binStr = atob(m[2]);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const fd = new FormData();
      fd.append('chat_id', chatId);
      fd.append('caption', caption);
      fd.append('photo', new Blob([bytes], { type: `image/${m[1]}` }), `${rec.txId}.jpg`);
      await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, { method: 'POST', body: fd });
      return true;
    }
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: caption })
    });
    return true;
  } catch (_) {
    return false;
  }
}

async function handleShamCashTopupRequest(env, player, { sypAmount, txRef, receiptDataUrl }, config) {
  if (!config.shamCashTopupEnabled) {
    return jsonResponse({ code: 'ERR_DISABLED', message: 'شحن شام كاش غير مفعّل حالياً من الإدارة.' }, 403);
  }
  const minTopup = Math.max(AML_MIN_TOPUP_INGOTS, Number(config.minTopupSYP || AML_MIN_TOPUP_INGOTS));
  const syp = Math.floor(Number(sypAmount || 0));
  if (!syp || syp < minTopup || syp > 5000000) {
    return jsonResponse({ code: 'ERR_AMT', message: `الحد الأدنى للشحن هو ${minTopup.toLocaleString('en-US')} سبيكة ($0.25).` }, 400);
  }
  // v3.0.3: TX Reference is NOT required — compressed receipt screenshot IS required!
  const cleanTxRef = String(txRef || '').trim().slice(0, 64);
  const rawReceipt = String(receiptDataUrl || '').trim();
  if (!rawReceipt || !/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(rawReceipt) || rawReceipt.length > 76000) {
    return jsonResponse({ code: 'ERR_RECEIPT_REQUIRED', message: '📸 يرجى إرفاق لقطة شاشة إيصال شام كاش صالحة (مضغوطة تلقائياً).' }, 400);
  }
  const cleanReceipt = rawReceipt;

  // حماية ضد الإغراق: حد أقصى طلبين معلقين لكل لاعب
  const existing = (await fbGet(env, 'arena_world/pending_topups')) || {};
  const allTopups = Object.values(existing).filter(Boolean);
  const myPending = allTopups.filter((t) => t.phone === player.phone && t.status === 'pending');
  if (myPending.length >= 2) {
    return jsonResponse({ code: 'ERR_LIMIT', message: 'لديك طلبان معلقان بالفعل. يرجى انتظار اعتماد الإدارة.' }, 429);
  }

  const buyRate = Math.max(1, Number(config.buyRateSYP || 1));
  const coins = Math.floor(syp / buyRate);
  const txId = `SC-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  const now = Date.now();
  const rec = {
    txId, phone: player.phone, displayName: player.displayName || '',
    sypAmount: syp, coins, txRef: cleanTxRef,
    hasReceipt: Boolean(cleanReceipt),
    receiptDataUrl: cleanReceipt || null,
    method: 'shamcash', status: 'pending', createdAt: now
  };
  await fbPatch(env, `arena_world/pending_topups/${txId}`, rec);
  await sendTopupAlertToTelegram(env, rec).catch(() => {});

  const adminShamId = String(config.adminShamCashId || '');
  const adminWa = String(config.adminWhatsApp || '963965461504');
  const waText = `🏆 طلب شحن أبراج السندان (شام كاش)\nرقم الطلب: ${txId}\nاللاعب: ${player.displayName || 'لاعب'} (${player.phone})\nالسبائك المطلوبة: ${coins.toLocaleString('en-US')} سبيكة`;

  return jsonResponse({
    ok: true, txId, txRef: cleanTxRef, hasReceipt: Boolean(cleanReceipt),
    sypAmount: syp, coins, adminShamCashId: adminShamId,
    adminWhatsApp: adminWa, waUrl: `https://wa.me/${adminWa}?text=${encodeURIComponent(waText)}`,
    createdAt: now
  });
}


async function handleAdminResetRecord(env, { gameId, newRecordScore, newJackpotPts }) {
  if (!['tower_match', 'hill_drive', 'cyber_shooter'].includes(gameId)) {
    return jsonResponse({ code: 'ERR_GAME', message: 'لعبة غير صالحة.' }, 400);
  }
  const defaults = {
    tower_match: { title: 'برج التحدي اللانهائي', score: 250, jackpot: 120 },
    hill_drive: { title: 'قيادة التلال 2D', score: 150, jackpot: 100 },
    cyber_shooter: { title: 'ميجا شوتر 2D', score: 200, jackpot: 100 }
  };
  const def = defaults[gameId];
  const scoreVal = Math.max(10, Math.floor(Number(newRecordScore !== undefined ? newRecordScore : def.score)));
  const curRec = (await fbGet(env, `arena_world/admin_records/${gameId}`)) || {};
  const jackVal = newJackpotPts !== undefined ? Math.max(20, Math.floor(Number(newJackpotPts))) : Math.max(50, Number(curRec.jackpotPts || def.jackpot));
  await fbPatch(env, `arena_world/admin_records/${gameId}`, {
    title: curRec.title || def.title,
    currentRecord: scoreVal,
    holderName: 'إدارة العالم',
    holderPhone: '',
    holderCharacterId: 'hero_kael',
    jackpotPts: jackVal,
    nextSeedPts: 0,
    resetAt: Date.now()
  });
  return jsonResponse({ ok: true, gameId, currentRecord: scoreVal, jackpotPts: jackVal, message: `✅ تم تصفير وضبط الرقم القياسي (${scoreVal}) بنجاح!` });
}

async function handleAdminResolveTopup(env, { txId, action }) {
  if (!txId || !['approve', 'reject'].includes(action)) return jsonResponse({ code: 'ERR_PARAM', message: 'بيانات غير صالحة.' }, 400);
  const topup = await fbGet(env, `arena_world/pending_topups/${txId}`);
  if (!topup || topup.status !== 'pending') return jsonResponse({ code: 'ERR_TX_DONE', message: 'تمت معالجة طلب الشحن مسبقاً.' }, 400);

  if (action === 'approve') {
    const player = await fbGet(env, `arena_world/players/${topup.phone}`);
    if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);
    await fbPatch(env, `arena_world/pending_topups/${txId}`, { status: 'approved', resolvedAt: Date.now() });
    const addedCoins = Number(topup.coins || 0);
    const paidSyp = Number(topup.sypAmount || 0);
    await updatePlayerBalance(env, player, addedCoins, {
      txId, type: 'shamcash_topup_approved', delta: addedCoins, at: Date.now()
    });
    await pushPlayerNotification(env, player.phone, {
      kind: 'topup_approved',
      amountPts: addedCoins,
      coins: addedCoins,
      pts: addedCoins,
      amount: addedCoins,
      sypAmount: paidSyp,
      txId,
      title: '💳 تم شحن رصيدك بنجاح!',
      body: `تم اعتماد طلب شحن شام كاش وإضافة +${addedCoins.toLocaleString('en-US')} سبيكة سندان إلى محفظتك فوراً.`
    });
    await creditReferralFromApprovedTopup(env, player, addedCoins, txId);
    return jsonResponse({ ok: true, message: `✅ تم اعتماد الشحن وإضافة ${topup.coins} سبيكة للاعب ${topup.phone}.` });
  } else {
    await fbPatch(env, `arena_world/pending_topups/${txId}`, { status: 'rejected', resolvedAt: Date.now() });
    return jsonResponse({ ok: true, message: 'تم رفض طلب الشحن.' });
  }
}

async function hashPass(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('moaath_salt_' + String(str || '')));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}


// v3.3.0: Zero-Friction 1-Tap Guest Play for Global & Google Play Store Users
async function handleGuestAuth(env, { deviceId, lang }, config) {
  const cleanDev = String(deviceId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!cleanDev || cleanDev.length < 6) {
    return jsonResponse({ code: 'ERR_DEV', message: 'معرّف الجهاز غير صالح.' }, 400);
  }
  // v3.4.0 Bug #1 Fix: NEVER reuse a previously registered non-guest player on the same device!
  const guestDevKey = cleanDev.startsWith('guest_dev_') ? cleanDev : `guest_dev_${cleanDev}`;
  const existingDev = await fbGet(env, `arena_world/devices/${guestDevKey}`);
  if (existingDev && existingDev.phone && existingDev.token && existingDev.isGuest) {
    const existingPl = await fbGet(env, `arena_world/players/${existingDev.phone}`);
    if (existingPl && existingPl.isGuest && !existingPl.frozen) {
      return jsonResponse({
        ok: true,
        guest: true,
        phone: existingDev.phone,
        deviceToken: existingDev.token,
        displayName: existingPl.displayName || 'Guest Warrior'
      });
    }
  }
  const devHash = (await hashPass('guest_' + cleanDev)).slice(0, 10);
  const guestId = `guest_${devHash}`;
  const now = Date.now();
  const deviceToken = crypto.randomUUID() + '.' + now;
  const welcomePts = Math.max(25, Number((config && config.welcomePoints) || 25));
  const guestName = lang === 'en' ? `Knight #${devHash.slice(0, 4).toUpperCase()}` : `فارس السندان #${devHash.slice(0, 4).toUpperCase()}`;

  await fbPatch(env, `arena_world/devices/${guestDevKey}`, { phone: guestId, token: deviceToken, isGuest: true });
  await fbPatch(env, `arena_world/players/${guestId}`, {
    phone: guestId,
    displayName: guestName,
    name: guestName,
    isGuest: true,
    activeCharacterId: 'hero_kael',
    activeFrame: '',
    points: welcomePts,
    bonusPoints: 40,
    verifiedCheckpointBalance: welcomePts,
    xp: 0, wins: 0, losses: 0, winStreak: 0, recordsBroken: 0, totalRoundsPlayed: 0,
    lastDeviceId: cleanDev,
    inventory: {}, cosmetics: {}, shopHistory: [],
    frozen: false, antiCheatFlags: 0, createdAt: now, deviceToken
  });
  return jsonResponse({
    ok: true,
    guest: true,
    phone: guestId,
    deviceToken,
    displayName: guestName
  });
}

async function handleSharedRegister(env, { name, phone, password, deviceId, refCode, inviteCode }, config) {
  if (config && config.alphaGateEnabled) {
    const code = String(inviteCode || refCode || '').trim().toUpperCase();
    const validCodes = Array.isArray(config.alphaInviteCodes) ? config.alphaInviteCodes : [];
    if (!code || !validCodes.includes(code)) {
      return jsonResponse({
        code: 'ERR_ALPHA_GATE',
        message: '🔒 بوابة الروّاد المغلقة (Closed Alpha) مفعّلة حالياً — يرجى إدخال كود دعوة مؤسّس صالح للدخول.'
      }, 403);
    }
  }
  const cleanPhone = String(phone || '').replace(/[^0-9]/g, '');
  const cleanName = String(name || '').trim().slice(0, 40);
  const cleanPass = String(password || '').trim();
  if (cleanPhone.length < 8 || cleanName.length < 2 || cleanPass.length < 4 || !deviceId) {
    return jsonResponse({ code: 'ERR_REG', message: 'يرجى إدخال الاسم، رقم هاتف صحيح، وكلمة مرور (4 أحرف على الأقل).' }, 400);
  }
  const existingPlayer = await fbGet(env, `arena_world/players/${cleanPhone}`);
  if (existingPlayer && existingPlayer.arenaPassHash) {
    return jsonResponse({ code: 'ERR_EXISTS', message: 'هذا الرقم مسجل مسبقاً، استخدم تبويب تسجيل الدخول.' }, 409);
  }
  const passHash = await hashPass(cleanPass);
  const now = Date.now();
  const deviceToken = crypto.randomUUID() + '.' + now;
  await fbPatch(env, `arena_world/devices/${deviceId}`, { phone: cleanPhone, token: deviceToken });

  if (!existingPlayer) {
    const welcomePts = Number(config.welcomePoints || 0);
    const validRef = await resolveValidReferrer(env, refCode, cleanPhone, deviceId);
    await fbPatch(env, `arena_world/players/${cleanPhone}`, {
      phone: cleanPhone, displayName: cleanName, name: cleanName, arenaPassHash: passHash,
      activeCharacterId: 'hero_kael', activeFrame: '',
      points: welcomePts, verifiedCheckpointBalance: welcomePts, xp: 0, wins: 0, losses: 0,
      winStreak: 0, recordsBroken: 0, totalRoundsPlayed: 0, referredBy: validRef, lastDeviceId: deviceId,
      inventory: {}, cosmetics: {}, shopHistory: [], frozen: false, antiCheatFlags: 0,
      createdAt: now, deviceToken
    });
    if (validRef) {
      const rp = await fbGet(env, `arena_world/players/${validRef}`);
      const rStats = (rp && rp.referralStats) || {};
      await fbPatch(env, `arena_world/players/${validRef}/referralStats`, { totalCount: Number(rStats.totalCount || 0) + 1, totalEarnedPts: Number(rStats.totalEarnedPts || 0) });
    }
  } else {
    await fbPatch(env, `arena_world/players/${cleanPhone}`, {
      displayName: cleanName, name: cleanName, arenaPassHash: passHash, deviceToken
    });
  }
  return jsonResponse({ ok: true, deviceToken, message: '🎉 تم إنشاء حسابك في عالم التحديات بنجاح!' });
}

async function handleSharedLogin(env, { phone, password, deviceId }, config) {
  const cleanPhone = String(phone || '').replace(/[^0-9]/g, '');
  const cleanPass = String(password || '').trim();
  if (cleanPhone.length < 8 || !cleanPass || !deviceId) {
    return jsonResponse({ code: 'ERR_LOGIN', message: 'أدخل رقم الهاتف وكلمة المرور.' }, 400);
  }
  // تحقق خاص لحساب الإدارة: ربط بصمة الجهاز + خطة الطوارئ (10 محاولات خلال دقيقتين)
  if (cleanPhone === ADMIN_PHONE && env && env.ADMIN_PASS && cleanPass === String(env.ADMIN_PASS).trim()) {
    const now = Date.now();
    const admDev = await fbGet(env, 'arena_world/admin_device');
    if (!admDev || !admDev.deviceId) {
      await fbPatch(env, 'arena_world/admin_device', {
        phone: ADMIN_PHONE, deviceId, boundAt: now
      });
    } else if (admDev.deviceId !== deviceId) {
      const emPath = `arena_world/admin_emergency_attempts/${deviceId}`;
      const em = (await fbGet(env, emPath)) || { count: 0, firstAt: 0 };
      const withinWindow = em.firstAt && (now - Number(em.firstAt)) <= 120 * 1000;
      const nextCount = withinWindow ? (Number(em.count || 0) + 1) : 1;
      const firstAt = withinWindow ? Number(em.firstAt) : now;

      if (nextCount < 10) {
        await fbPatch(env, emPath, { count: nextCount, firstAt, lastAt: now });
        return jsonResponse({ code: 'ERR_BAD_PASS', message: 'كلمة المرور غير صحيحة.' }, 403);
      }

      await fbPatch(env, 'arena_world/admin_device', {
        phone: ADMIN_PHONE, deviceId, boundAt: now, previousDeviceId: admDev.deviceId
      });
      await fbDelete(env, emPath);
      await fbPatch(env, `arena_world/admin_alerts/${now}`, {
        phone: ADMIN_PHONE,
        reason: 'DEVICE_REPLACED',
        details: { oldDeviceId: admDev.deviceId, newDeviceId: deviceId },
        at: now
      });
    }
    const deviceToken = crypto.randomUUID() + '.' + now;
    await fbPatch(env, `arena_world/devices/${deviceId}`, { phone: cleanPhone, token: deviceToken });
    const existingPlayer = await fbGet(env, `arena_world/players/${cleanPhone}`);
    if (!existingPlayer) {
      const welcomePts = Number(config.welcomePoints || 0);
      await fbPatch(env, `arena_world/players/${cleanPhone}`, {
        phone: cleanPhone, displayName: 'الإدارة', activeCharacterId: 'hero_kael', activeFrame: '',
        points: welcomePts, verifiedCheckpointBalance: welcomePts, xp: 0, wins: 0, losses: 0,
        winStreak: 0, recordsBroken: 0, inventory: {}, cosmetics: {}, shopHistory: [], frozen: false, antiCheatFlags: 0, deviceToken
      });
    } else {
      await fbPatch(env, `arena_world/players/${cleanPhone}`, { deviceToken });
    }
    return jsonResponse({ ok: true, deviceToken, isAdmin: true, message: '✅ أهلاً بعودتك إلى عالم التحديات!' });
  }
  const storeUser = await fbGet(env, `arena_world/players/${cleanPhone}`);
  if (!storeUser || !storeUser.arenaPassHash) {
    return jsonResponse({ code: 'ERR_NOT_FOUND', message: 'الحساب غير مسجل بكلمة مرور. استخدم «تسجيل جديد» أو «معرف الربط السري».' }, 404);
  }
  const rlPath = `arena_world/login_rl/${cleanPhone}`;
  const rl = (await fbGet(env, rlPath)) || { count: 0, resetAt: 0 };
  const nowRl = Date.now();
  if (rl.count >= 5 && nowRl < Number(rl.resetAt || 0)) {
    const mins = Math.max(1, Math.ceil((rl.resetAt - nowRl) / 60000));
    return jsonResponse({ code: 'ERR_RATE_LIMIT', message: `تم إيقاف المحاولات مؤقتاً لحماية حسابك. حاول بعد ${mins} دقيقة.` }, 429);
  }
  const passHash = await hashPass(cleanPass);
  if (passHash !== storeUser.arenaPassHash) {
    const nextCnt = nowRl >= Number(rl.resetAt || 0) ? 1 : (Number(rl.count || 0) + 1);
    await fbPatch(env, rlPath, { count: nextCnt, resetAt: nowRl + 15 * 60 * 1000 });
    return jsonResponse({ code: 'ERR_BAD_PASS', message: 'كلمة المرور غير صحيحة.' }, 403);
  }
  if (rl.count > 0) await fbPatch(env, rlPath, { count: 0, resetAt: 0 });
  const deviceToken = crypto.randomUUID() + '.' + Date.now();
  await fbPatch(env, `arena_world/devices/${deviceId}`, { phone: cleanPhone, token: deviceToken });
  const existingPlayer = await fbGet(env, `arena_world/players/${cleanPhone}`);
  if (!existingPlayer) {
    const welcomePts = Number(config.welcomePoints || 0);
    await fbPatch(env, `arena_world/players/${cleanPhone}`, {
      phone: cleanPhone, displayName: storeUser.name || `لاعب ${cleanPhone.slice(-4)}`, activeCharacterId: 'hero_kael', activeFrame: '',
      points: welcomePts, verifiedCheckpointBalance: welcomePts, xp: 0, wins: 0, losses: 0,
      winStreak: 0, recordsBroken: 0, inventory: {}, cosmetics: {}, shopHistory: [], frozen: false, antiCheatFlags: 0, deviceToken
    });
  } else {
    await fbPatch(env, `arena_world/players/${cleanPhone}`, { deviceToken });
  }
  return jsonResponse({ ok: true, deviceToken, message: '✅ أهلاً بعودتك إلى عالم تحديات معاذ!' });
}


async function handleEquipPvpPrestige(env, player, { prestigeId }) {
  const owned = (((player.games && player.games.tower_match) || {}).prestige) || {};
  if (prestigeId && !owned[prestigeId]) {
    return jsonResponse({ code: 'ERR_LOCKED', message: 'لم تفتح هذا الوسام الفخري بعد.' }, 403);
  }
  await fbPatch(env, `arena_world/players/${player.phone}/games/tower_match`, {
    activePvpPrestige: prestigeId || ''
  });
  return jsonResponse({ ok: true, activePvpPrestige: prestigeId || '', message: prestigeId ? '🏆 تم تجهيز وسامك الفخري في ساحة PvP!' : 'تم إزالة الوسام الفخري.' });
}


// ============================================================================
// المرحلة 24: نظام أحداث تحدي الإدارة الكامل (25 مناسبة + تحكم الإدارة + جوائز + شارات وإطارات حصرية)
// ============================================================================
const ADMIN_EVENT_OCCASIONS_25 = [
  { id: 'occ_01_grand_opening', name: 'الافتتاح الرسمي لعالم تحديات معاذ', kind: 'highest_score', rules: 'حقق أعلى نتيجة منفردة في برج التحدي خلال فترة الحدث لتعتلي منصة الحدث وتفوز بالجائزة الثابتة والشارة والإطار الحصري.' },
  { id: 'occ_02_ramadan_nights', name: 'ليالي رمضان المبارك', kind: 'cumulative_score', rules: 'اجمع أعلى مجموع نقاط تراكمي عبر جولاتك خلال ليالي رمضان المبارك لتتصدر لوحة الصدارة وتنال المكافأة.' },
  { id: 'occ_03_eid_fitr', name: 'مهرجان عيد الفطر السعيد', kind: 'highest_score', rules: 'سجّل أعلى رقم قياسي خلال أيام العيد لتحصد المكافأة المالية الثابتة وشارة وإطار عيد الفطر الحصري.' },
  { id: 'occ_04_eid_adha', name: 'مهرجان عيد الأضحى المبارك', kind: 'pvp_wins', rules: 'حقق أكبر عدد من الانتصارات في تحديات 1 ضد 1 خلال فترة الحدث لتفوز بالمركز الأول والمكافأة الحصرية.' },
  { id: 'occ_05_hijri_new_year', name: 'رأس السنة الهجرية', kind: 'bosses_defeated', rules: 'اهزم أكبر عدد من زعماء البرج خلال فترة الحدث لتربح المكافأة المالية والشارة والإطار الخاص بالسنة الهجرية.' },
  { id: 'occ_06_gregorian_new_year', name: 'رأس السنة الميلادية', kind: 'highest_score', rules: 'حقق أعلى نتيجة في جولة واحدة مع انطلاق العام الجديد لتفوز بالجائزة الثابتة وشارة الحدث.' },
  { id: 'occ_07_school_season', name: 'انطلاق الموسم الدراسي الجديد', kind: 'cumulative_score', rules: 'أثبت تركيزك واجمع أعلى مجموع نقاط خلال فترة الحدث لتفوز بالمكافأة المالية واللقب والشارة الخاصة.' },
  { id: 'occ_08_exams_focus', name: 'تحدي التركيز والسرعة (موسم الاختبارات)', kind: 'highest_score', rules: 'أعلى نتيجة بأعلى دقة وسرعة خلال فترة الحدث تفوز بالصدارة والمكافأة الثابتة.' },
  { id: 'occ_09_spring_fest', name: 'مهرجان الربيع الذهبي', kind: 'bosses_defeated', rules: 'تجاوز أكبر عدد من الزعماء في البرج خلال فترة الربيع لتحصد المكافأة والشارة الحصرية.' },
  { id: 'occ_10_summer_arena', name: 'بطولة الصيف الكبرى', kind: 'pvp_wins', rules: 'حقق أكبر رصيد من انتصارات PvP خلال بطولة الصيف لتنتزع الجائزة الكبرى والشارة.' },
  { id: 'occ_11_national_day', name: 'اليوم الوطني / يوم التأسيس', kind: 'highest_score', rules: 'حقق أعلى رقم خلال الاحتفالية الوطنية لتحصل على المكافأة المالية والشارة والإطار الخاص.' },
  { id: 'occ_12_store_anniversary', name: 'ذكرى تأسيس متجر معاذ', kind: 'cumulative_score', rules: 'اجمع أعلى نقاط خلال احتفالية متجر معاذ لتنال المكافأة المالية الثابتة وشارة الذكرى.' },
  { id: 'occ_13_record_breakers', name: 'أسبوع كاسري الأرقام القياسية', kind: 'highest_score', rules: 'سجّل أعلى نتيجة خلال أسبوع كسر الأرقام لتكون بطل الحدث وتستلم المكافأة والشارة.' },
  { id: 'occ_14_combo_masters', name: 'بطولة أسياد الكومبو', kind: 'highest_score', rules: 'أعلى نتيجة متحققة عبر سلاسل الكومبو والضربات المتتالية خلال فترة الحدث.' },
  { id: 'occ_15_bounty_hunters', name: 'سباق صيّادي الجماجم والمكافآت', kind: 'pvp_wins', rules: 'حقق أكبر عدد من الانتصارات في ساحة PvP لصيد الجوائز والجماجم خلال فترة الحدث.' },
  { id: 'occ_16_boss_slayers', name: 'تحدي قاهرة الزعماء', kind: 'bosses_defeated', rules: 'اهزم أكبر عدد ممكن من زعماء الطوابق خلال فترة الحدث لتفوز بالصدارة والمكافأة.' },
  { id: 'occ_17_overdrive_week', name: 'أسبوع السرعة القصوى', kind: 'highest_score', rules: 'أعلى نتيجة في جولة واحدة خلال أسبوع السرعة القصوى لتحصد المكافأة والشارة.' },
  { id: 'occ_18_titans_clash', name: 'صراع العمالقة (مبالغ التحدي الكبرى)', kind: 'pvp_wins', rules: 'تفوّق في أكبر عدد من مواجهات التحدي خلال فترة الحدث لتفوز بالجائزة الثابتة.' },
  { id: 'occ_19_rising_stars', name: 'تحدي النجوم الصاعدة', kind: 'cumulative_score', rules: 'اجمع أعلى نقاط تراكمية خلال فترة التحدي لتثبت حضورك وتفوز بالمكافأة والشارة.' },
  { id: 'occ_20_weekend_royale', name: 'نهاية الأسبوع الملكية', kind: 'highest_score', rules: 'سجّل أعلى نتيجة خلال نهاية الأسبوع الملكية لتفوز بالمكافأة الثابتة وشارة التتويج.' },
  { id: 'occ_21_crowning_night', name: 'ليلة التتويج الكبرى', kind: 'highest_score', rules: 'أعلى نتيجة خلال فترة الحدث تُتوّج صاحبها بالمكافأة المالية والشارة والإطار الخاص.' },
  { id: 'occ_22_friends_cup', name: 'كأس الأصدقاء والتحديات', kind: 'pvp_wins', rules: 'حقق أكبر عدد من الانتصارات التنافسية خلال فترة الكأس لتفوز بالجائزة والشارة.' },
  { id: 'occ_23_double_rewards_fest', name: 'مهرجان الجوائز والمكافآت', kind: 'cumulative_score', rules: 'اجمع أعلى نقاط خلال أيام المهرجان لتحصد المكافأة المالية الثابتة وشارة الحدث.' },
  { id: 'occ_24_throne_guardians', name: 'بطولة حراس العرش', kind: 'bosses_defeated', rules: 'اهزم أكبر عدد من الزعماء في البرج خلال فترة البطولة لتفوز بالمركز الأول والشارة.' },
  { id: 'occ_25_season_finale', name: 'الحدث الختامي للموسم', kind: 'highest_score', rules: 'أعلى نتيجة في الحدث الختامي للموسم تمنح الفائز المكافأة الكبرى وشارة وإطار الختام الأسطوري.' }
];

function buildEventBadgeAsset(eventNumber) {
  const num = Math.max(1, Math.floor(Number(eventNumber || 1)));
  const modIdx = ((num - 1) % 6) + 1;
  return {
    badgeId: `event_badge_${num}`,
    frameId: `event_frame_${num}`,
    badgeName: `شارة الحدث #${num}`,
    frameName: `إطار الحدث #${num}`,
    badgeFile: `./assets/event_badges/event_badge_0${modIdx}.png`,
    frameFile: `./assets/tower_match/streak/frame_streak_0${modIdx}_${['copper','silver','ruby','dragon','phoenix','galaxy'][modIdx - 1]}.png`,
    anim: ['fx-copper','fx-silver','fx-ruby','fx-dragon','fx-phoenix','fx-galaxy'][modIdx - 1]
  };
}

async function ensureAdminEvent(env) {
  let evObj = await fbGet(env, 'arena_world/admin_event');
  const now = Date.now();
  if (!evObj || !evObj.eventId) {
    const occ = ADMIN_EVENT_OCCASIONS_25[0];
    const ex = buildEventBadgeAsset(1);
    evObj = {
      eventId: `evt_1_${now}`,
      eventNumber: 1,
      enabled: false, // يُقفل أو يُفعّل من غرفة الإدارة في متجر معاذ
      occasionId: occ.id,
      title: occ.name,
      kind: occ.kind,
      rulesText: occ.rules,
      bannerUrl: './game_tower.png',
      fixedRewardPts: 1000,
      durationDays: 7,
      startAt: now,
      endAt: now + 7 * 86400000,
      exclusiveBadgeId: ex.badgeId,
      exclusiveBadgeName: ex.badgeName,
      exclusiveBadgeFile: ex.badgeFile,
      exclusiveFrameId: ex.frameId,
      exclusiveFrameName: ex.frameName,
      exclusiveFrameFile: ex.frameFile,
      exclusiveAnim: ex.anim,
      settled: false,
      winners: [],
      entries: {}
    };
    await fbPatch(env, 'arena_world/admin_event', evObj);
  }
  return evObj;
}

const EVENT_WIN_KINDS = [
  'highest_score',
  'cumulative_score',
  'pvp_wins',
  'bosses_defeated',
  'highest_floor',
  'max_combo',
  'total_floors',
  'pvp_win_streak',
  'records_broken',
  'rounds_played'
];

function getEventMetricValue(evObj, entry, metrics = {}) {
  const cur = Number((entry && entry.metricValue) || 0);
  const kind = (evObj && evObj.kind) || 'highest_score';
  const scoreVal = Number(metrics.score || 0);
  const bossesVal = Number(metrics.bossesDefeated || 0);
  const pvpWinVal = Number(metrics.pvpWin || 0);
  const highestFloorVal = Number(metrics.highestFloor || 0);
  const floorsClearedVal = Number(metrics.floorsCleared || 0);
  const maxComboVal = Number(metrics.maxCombo || 1);
  const winStreakVal = Number(metrics.winStreak || 0);
  const recordsBrokenVal = Number(metrics.recordsBroken || 0);
  const durationSecVal = Number(metrics.durationSec || 0);

  if (kind === 'highest_score') return Math.max(cur, scoreVal);
  if (kind === 'cumulative_score') return cur + scoreVal;
  if (kind === 'pvp_wins') return cur + pvpWinVal;
  if (kind === 'bosses_defeated') return cur + bossesVal;
  if (kind === 'highest_floor') return Math.max(cur, highestFloorVal || floorsClearedVal);
  if (kind === 'max_combo') return Math.max(cur, maxComboVal);
  if (kind === 'total_floors') return cur + floorsClearedVal;
  if (kind === 'pvp_win_streak') return Math.max(cur, winStreakVal);
  if (kind === 'records_broken') return cur + recordsBrokenVal;
  if (kind === 'rounds_played') {
    const validRound = (scoreVal >= 100 || durationSecVal >= 20) ? 1 : 0;
    return cur + validRound;
  }
  return Math.max(cur, scoreVal);
}

async function recordAdminEventProgress(env, player, metrics = {}) {
  if (!player || player.frozen) return;
  const evObj = await ensureAdminEvent(env);
  if (!evObj.enabled || evObj.settled) return;
  const now = Date.now();
  if (now < Number(evObj.startAt || 0) || now >= Number(evObj.endAt || 0)) return;

  const prev = (evObj.entries && evObj.entries[player.phone]) || null;
  const nextVal = getEventMetricValue(evObj, prev, metrics);
  const improved = !prev || nextVal > Number(prev.metricValue || 0);
  await fbPatch(env, `arena_world/admin_event/entries/${player.phone}`, {
    phone: player.phone,
    displayName: player.displayName || `لاعب ${String(player.phone || '').slice(-4)}`,
    characterId: player.activeCharacterId || 'hero_kael',
    activeFrame: player.activeFrame || '',
    metricValue: nextVal,
    updatedAt: improved ? now : Number((prev && prev.updatedAt) || now)
  });
}

async function settleAdminEventIfDue(env, force = false) {
  const evObj = await ensureAdminEvent(env);
  const now = Date.now();
  if (evObj.settled) return { settledNow: false, evObj };
  if (!force && (!evObj.enabled || now < Number(evObj.endAt || 0))) return { settledNow: false, evObj };

  await fbPatch(env, 'arena_world/admin_event', { settled: true, enabled: false, settledAt: now });
  evObj.settled = true;
  evObj.enabled = false;

  const playersMap = (await fbGet(env, 'arena_world/players')) || {};
  const entriesArr = Object.values(evObj.entries || {})
    .filter((e) => e && e.phone && !(playersMap[e.phone] && playersMap[e.phone].frozen))
    .sort((a, b) => (Number(b.metricValue || 0) - Number(a.metricValue || 0)) || (Number(a.updatedAt || 0) - Number(b.updatedAt || 0)));

  const rewardPts = Math.max(0, Math.floor(Number(evObj.fixedRewardPts || 1000)));
  const ex = buildEventBadgeAsset(evObj.eventNumber || 1);
  const winners = [];

  if (entriesArr.length > 0) {
    const top1 = entriesArr[0];
    const p1 = playersMap[top1.phone] || (await fbGet(env, `arena_world/players/${top1.phone}`));
    if (p1 && !p1.frozen) {
      if (rewardPts > 0) {
        await updatePlayerBalance(env, p1, rewardPts, {
          txId: `evt_win_${evObj.eventId}`,
          type: `admin_event_reward_${evObj.eventNumber || 1}`,
          delta: rewardPts,
          at: now
        });
      }
      const nextBadges = { ...((((p1.games && p1.games.tower_match) || {}).badges) || {}), [ex.badgeId]: { name: ex.badgeName, file: ex.badgeFile } };
      const nextCos = { ...(p1.cosmetics || {}), [ex.frameId]: true };
      await fbPatch(env, `arena_world/players/${p1.phone}`, { cosmetics: nextCos, activeFrame: ex.frameId });
      await fbPatch(env, `arena_world/players/${p1.phone}/games/tower_match`, { badges: nextBadges, activeBadge: ex.badgeId });
      await pushPlayerNotification(env, p1.phone, {
        kind: 'admin_event_winner',
        amountPts: rewardPts,
        contestName: evObj.title || 'حدث الإدارة',
        badgeName: ex.badgeName,
        frameName: ex.frameName,
        title: `🏆 فزت بحدث «${evObj.title}»!`,
        body: `تم تسليم المكافأة الثابتة (+${rewardPts.toLocaleString()} عملة) + ${ex.badgeName} + ${ex.frameName} إلى حسابك!`
      });
    }
    entriesArr.slice(0, 7).forEach((row, idx) => {
      winners.push({
        rank: idx + 1,
        phone: row.phone,
        displayName: row.displayName,
        metricValue: Number(row.metricValue || 0),
        rewardPts: idx === 0 ? rewardPts : 0,
        badgeId: idx === 0 ? ex.badgeId : '',
        frameId: idx === 0 ? ex.frameId : ''
      });
    });
  }

  await fbPatch(env, 'arena_world/admin_event', { winners, settledAt: now });
  await fbPatch(env, `arena_world/admin_event_history/${evObj.eventId}`, {
    ...evObj, winners, settledAt: now
  });

  return { settledNow: true, winners, rewardPts };
}

async function handleAdminEventConfig(env, body) {
  const cur = await ensureAdminEvent(env);
  const now = Date.now();
  const occId = String(body.occasionId || cur.occasionId || '');
  const matchedOcc = ADMIN_EVENT_OCCASIONS_25.find((o) => o.id === occId) || null;
  const eventNumber = Math.max(1, Math.floor(Number(body.eventNumber !== undefined ? body.eventNumber : (cur.eventNumber || 1))));
  const durationDays = Math.max(1, Math.min(90, Math.floor(Number(body.durationDays !== undefined ? body.durationDays : (cur.durationDays || 7)))));
  const fixedRewardPts = Math.max(0, Math.floor(Number(body.fixedRewardPts !== undefined ? body.fixedRewardPts : (cur.fixedRewardPts || 1000))));
  const kind = EVENT_WIN_KINDS.includes(body.kind)
    ? body.kind
    : ((matchedOcc && matchedOcc.kind) || cur.kind || 'highest_score');
  const title = String((body.title !== undefined && String(body.title).trim()) ? body.title : ((matchedOcc && matchedOcc.name) || cur.title || 'حدث الإدارة')).trim().slice(0, 100);
  const rulesText = String((body.rulesText !== undefined && String(body.rulesText).trim()) ? body.rulesText : ((matchedOcc && matchedOcc.rules) || cur.rulesText || '')).trim().slice(0, 400);
  const rawBanner = (body.bannerUrl !== undefined && String(body.bannerUrl).trim()) ? String(body.bannerUrl).trim() : (cur.bannerUrl || './game_tower.png');
  const bannerUrl = rawBanner.slice(0, 260000);
  const enabled = typeof body.enabled === 'boolean' ? body.enabled : Boolean(cur.enabled);

  const ex = buildEventBadgeAsset(eventNumber);
  const startNewCycle = Boolean(body.startNewCycle);
  const updates = {
    eventNumber,
    occasionId: matchedOcc ? matchedOcc.id : occId,
    title,
    kind,
    rulesText,
    bannerUrl,
    fixedRewardPts,
    durationDays,
    enabled,
    exclusiveBadgeId: ex.badgeId,
    exclusiveBadgeName: ex.badgeName,
    exclusiveBadgeFile: ex.badgeFile,
    exclusiveFrameId: ex.frameId,
    exclusiveFrameName: ex.frameName,
    exclusiveFrameFile: ex.frameFile,
    exclusiveAnim: ex.anim
  };

  if (startNewCycle) {
    updates.eventId = `evt_${eventNumber}_${now}`;
    updates.startAt = now;
    updates.endAt = now + durationDays * 86400000;
    updates.settled = false;
    updates.winners = [];
    await fbDelete(env, 'arena_world/admin_event/entries');
  } else if (!cur.endAt || Number(cur.endAt) <= now) {
    updates.startAt = now;
    updates.endAt = now + durationDays * 86400000;
    updates.settled = false;
  }

  await fbPatch(env, 'arena_world/admin_event', updates);
  return jsonResponse({ ok: true, message: `✅ تم حفظ إعدادات حدث الإدارة #${eventNumber} («${title}») بنجاح!` });
}

async function handleAdminEventSettle(env) {
  const res = await settleAdminEventIfDue(env, true);
  if (!res.settledNow) {
    return jsonResponse({ code: 'ERR_ALREADY_SETTLED', message: 'تمت تسوية هذا الحدث مسبقاً أو لا يوجد متسابقون.' }, 400);
  }
  const topWinner = res.winners && res.winners[0];
  return jsonResponse({
    ok: true,
    winners: res.winners,
    message: topWinner
      ? `🏆 تم إغلاق الحدث وتتويج الفائز (${topWinner.displayName}) بمكافأة ${res.rewardPts.toLocaleString()} عملة والشارة والإطار الحصري!`
      : 'تم إغلاق الحدث وتسجيل النتيجة.'
  });
}

async function handleEventStatus(env, player) {
  if (player) {
    const cfg = (await fbGet(env, 'arena_world/config')) || {};
    const lm = getLockedModesConfig(cfg);
    if (lm.events) {
      return jsonResponse({
        ok: true,
        lockedByAdmin: true,
        event: {
          enabled: false,
          lockedByAdmin: true,
          eventNumber: 0,
          title: 'أحداث التحدي مغلقة مؤقتاً من الإدارة',
          rulesText: 'سيتم فتح أحداث التحدي القادمة قريباً بإشعار رسمي من الإدارة.',
          leaderboard: []
        }
      }, 200);
    }
  }
  await settleAdminEventIfDue(env, false);
  const evObj = await ensureAdminEvent(env);
  const playersMap = (await fbGet(env, 'arena_world/players')) || {};
  const entriesArr = Object.values(evObj.entries || {})
    .filter((e) => e && e.phone && !(playersMap[e.phone] && playersMap[e.phone].frozen))
    .sort((a, b) => (Number(b.metricValue || 0) - Number(a.metricValue || 0)) || (Number(a.updatedAt || 0) - Number(b.updatedAt || 0)));

  const leaderboard = entriesArr.slice(0, 10).map((r, i) => ({
    rank: i + 1,
    displayName: r.displayName,
    metricValue: Number(r.metricValue || 0),
    characterId: r.characterId || 'hero_kael',
    activeFrame: r.activeFrame || '',
    isMe: Boolean(player && r.phone === player.phone)
  }));

  let myRank = null;
  let myValue = 0;
  if (player) {
    const idx = entriesArr.findIndex((r) => r.phone === player.phone);
    if (idx >= 0) {
      myRank = idx + 1;
      myValue = Number(entriesArr[idx].metricValue || 0);
    }
  }

  return jsonResponse({
    ok: true,
    event: {
      eventId: evObj.eventId,
      eventNumber: Number(evObj.eventNumber || 1),
      enabled: Boolean(evObj.enabled),
      settled: Boolean(evObj.settled),
      occasionId: evObj.occasionId || '',
      title: evObj.title || 'حدث الإدارة',
      kind: evObj.kind || 'highest_score',
      rulesText: evObj.rulesText || '',
      bannerUrl: evObj.bannerUrl || './game_tower.png',
      fixedRewardPts: Number(evObj.fixedRewardPts || 1000),
      durationDays: Number(evObj.durationDays || 7),
      startAt: Number(evObj.startAt || 0),
      endAt: Number(evObj.endAt || 0),
      exclusiveBadgeId: evObj.exclusiveBadgeId || '',
      exclusiveBadgeName: evObj.exclusiveBadgeName || '',
      exclusiveBadgeFile: evObj.exclusiveBadgeFile || './assets/event_badges/event_badge_01.png',
      exclusiveFrameId: evObj.exclusiveFrameId || '',
      exclusiveFrameName: evObj.exclusiveFrameName || '',
      exclusiveFrameFile: evObj.exclusiveFrameFile || '',
      exclusiveAnim: evObj.exclusiveAnim || 'fx-galaxy',
      winners: Array.isArray(evObj.winners) ? evObj.winners : [],
      leaderboard,
      myRank,
      myValue
    },
    occasionsCatalog: ADMIN_EVENT_OCCASIONS_25
  });
}


// ============================================================================
// نظام مصادقة الإدارة المستقل والمحمي ببصمة الجهاز (0% كلمات مرور في الكود)
// يعتمد على متغير سري في Cloudflare (ADMIN_PASS) + بصمة الجهاز (arena_world/admin_device)
// ============================================================================
async function verifyAdminSession(env, request) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.replace('Bearer ', '').trim();
  const reqDevId = String(request.headers.get('X-Device-Id') || '').trim();
  if (!token || token.length < 32) return { ok: false, reason: 'NO_ADMIN_TOKEN' };
  const [ses, admDev] = await Promise.all([
    fbGet(env, `arena_world/admin_sessions/${token}`),
    fbGet(env, 'arena_world/admin_device')
  ]);
  if (!ses || !ses.active || Date.now() > Number(ses.expiresAt || 0)) {
    return { ok: false, reason: 'ADMIN_SESSION_EXPIRED' };
  }
  if (admDev && admDev.deviceId && (!reqDevId || admDev.deviceId !== reqDevId)) {
    return { ok: false, reason: 'DEVICE_MISMATCH' };
  }
  return { ok: true, token };
}

async function handleAdminLogin(env, body, request) {
  const expectedPass = String((env && env.ADMIN_PASS) || '').trim();
  if (!expectedPass) {
    return jsonResponse({
      code: 'ERR_NO_ADMIN_PASS',
      message: 'يرجى تعيين المتغير السري ADMIN_PASS في إعدادات Cloudflare Worker أولاً.'
    }, 500);
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipKey = ip.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 40);
  const rlPath = `arena_world/admin_login_rl/${ipKey}`;
  const rl = (await fbGet(env, rlPath)) || { count: 0, resetAt: 0 };
  const now = Date.now();
  if (rl.count >= 5 && now < Number(rl.resetAt || 0)) {
    const mins = Math.max(1, Math.ceil((rl.resetAt - now) / 60000));
    return jsonResponse({ code: 'ERR_RATE_LIMIT', message: `تم إيقاف المحاولات مؤقتاً. حاول بعد ${mins} دقيقة.` }, 429);
  }

  const inputPass = String((body && body.pass) || '').trim();
  const reqDevId = String((body && body.deviceId) || request.headers.get('X-Device-Id') || '').trim();
  if (!inputPass || inputPass !== expectedPass) {
    const nextCnt = now >= Number(rl.resetAt || 0) ? 1 : Number(rl.count || 0) + 1;
    await fbPatch(env, rlPath, { count: nextCnt, resetAt: now + 15 * 60 * 1000 });
    return jsonResponse({ code: 'ERR_BAD_ADMIN_PASS', message: 'بيانات الدخول غير صحيحة.' }, 403);
  }

  const admDev = await fbGet(env, 'arena_world/admin_device');
  if (admDev && admDev.deviceId) {
    if (!reqDevId || admDev.deviceId !== reqDevId) {
      return jsonResponse({ code: 'ERR_DEVICE_MISMATCH', message: 'هذا الجهاز غير مصرّح له بدخول الإدارة.' }, 403);
    }
  } else if (reqDevId) {
    await fbPatch(env, 'arena_world/admin_device', {
      phone: ADMIN_PHONE, deviceId: reqDevId, boundAt: now
    });
  }

  if (rl.count > 0) await fbPatch(env, rlPath, { count: 0, resetAt: 0 });
  const randBytes = new Uint8Array(24);
  crypto.getRandomValues(randBytes);
  const adminToken = Array.from(randBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const expiresAt = now + 12 * 60 * 60 * 1000;
  await fbPatch(env, `arena_world/admin_sessions/${adminToken}`, {
    active: true, createdAt: now, expiresAt, ip: ipKey, deviceId: reqDevId
  });
  return jsonResponse({ ok: true, adminToken, expiresAt });
}

async function handleAdminLogout(env, request) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (token && token.length >= 32) {
    await fbDelete(env, `arena_world/admin_sessions/${token}`);
  }
  return jsonResponse({ ok: true });
}

// ============================================================================
// معالجات الإدارة المتقدمة: إدارة اللاعبين والسجل + متجر الأدوات والـ XP + التصفير الشامل
// ============================================================================
async function handleAdminPlayersList(env, body) {
  const q = String((body && body.q) || '').trim().toLowerCase();
  const playersMap = (await fbGet(env, 'arena_world/players')) || {};
  const list = Object.values(playersMap)
    .filter((p) => {
      if (!p || !p.phone) return false;
      if (!q) return true;
      return String(p.phone).toLowerCase().includes(q) || String(p.displayName || '').toLowerCase().includes(q) || String(p.refCode || '').toLowerCase().includes(q);
    })
    .sort((a, b) => Number(b.points || 0) - Number(a.points || 0))
    .slice(0, 60)
    .map((p) => ({
      phone: p.phone,
      displayName: p.displayName || '',
      points: Number(p.points || 0),
      xp: Number(p.xp || 0),
      wins: Number(p.wins || 0),
      losses: Number(p.losses || 0),
      winStreak: Number(p.winStreak || 0),
      refCode: p.refCode || '',
      frozen: Boolean(p.frozen),
      trusted: Boolean(p.trusted),
      antiCheatFlags: Number(p.antiCheatFlags || 0)
    }));
  return jsonResponse({ ok: true, players: list });
}

async function handleAdminPlayerUpdate(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  const player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);

  const now = Date.now();
  const updates = {};
  if (body.displayName !== undefined) updates.displayName = String(body.displayName || '').trim().slice(0, 40) || player.displayName;
  if (body.xp !== undefined) updates.xp = Math.max(0, Math.floor(Number(body.xp) || 0));
  if (body.wins !== undefined) updates.wins = Math.max(0, Math.floor(Number(body.wins) || 0));
  if (body.losses !== undefined) updates.losses = Math.max(0, Math.floor(Number(body.losses) || 0));
  if (body.winStreak !== undefined) updates.winStreak = Math.max(0, Math.floor(Number(body.winStreak) || 0));
  if (typeof body.frozen === 'boolean') updates.frozen = body.frozen;
  if (typeof body.trusted === 'boolean') updates.trusted = body.trusted;

  if (body.points !== undefined) {
    const targetPts = Math.max(0, Math.floor(Number(body.points) || 0));
    const delta = targetPts - Number(player.points || 0);
    if (delta !== 0) {
      const adjNote = String((body && body.adjustReason) || '').trim().slice(0, 80);
      await updatePlayerBalance(env, player, delta, {
        txId: `adm_adj_${now}_${Math.random().toString(36).slice(2, 6)}`,
        type: 'admin_manual_adjustment',
        delta,
        note: adjNote,
        at: now
      });
      if (delta > 0) {
        await pushPlayerNotification(env, phone, {
          kind: 'admin_bonus',
          amountPts: delta,
          contestName: adjNote || 'مكافأة / شحن من الإدارة',
          title: '💎 تم إضافة رصيد إلى محفظتك!',
          body: `تمت إضافة +${delta.toLocaleString()} سبيكة سندان إلى رصيدك${adjNote ? ' (' + adjNote + ')' : ''}.`
        });
      }
    }
  }

  if (Object.keys(updates).length > 0) {
    await fbPatch(env, `arena_world/players/${phone}`, updates);
  }
  await appendAdminAuditLog(env, 'PLAYER_UPDATE', phone, `تعديل بيانات/رصيد/XP اللاعب ${phone}`);
  return jsonResponse({ ok: true, message: `✅ تم حفظ تعديلات اللاعب (${phone}) بنجاح.` });
}

async function handleAdminPlayerLedger(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  const [player, ledgerDays, notifs] = await Promise.all([
    fbGet(env, `arena_world/players/${phone}`),
    fbGet(env, `arena_world/ledger/${phone}`),
    fbGet(env, `arena_world/notifications/${phone}`)
  ]);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);

  const entries = [];
  if (ledgerDays && typeof ledgerDays === 'object') {
    for (const [dayKey, dayTx] of Object.entries(ledgerDays)) {
      if (!dayTx || typeof dayTx !== 'object') continue;
      for (const [txKey, tx] of Object.entries(dayTx)) {
        if (!tx) continue;
        entries.push({
          txId: tx.txId || txKey,
          dayKey,
          type: tx.type || 'tx',
          delta: Number(tx.delta || 0),
          note: tx.note || '',
          at: Number(tx.at || 0)
        });
      }
    }
  }
  entries.sort((a, b) => Number(b.at || 0) - Number(a.at || 0));

  const notifList = notifs && typeof notifs === 'object'
    ? Object.values(notifs).sort((a, b) => Number(b.at || 0) - Number(a.at || 0)).slice(0, 15)
    : [];

  return jsonResponse({
    ok: true,
    player: {
      phone: player.phone,
      displayName: player.displayName || '',
      points: Number(player.points || 0),
      verifiedCheckpointBalance: Number(player.verifiedCheckpointBalance || 0),
      xp: Number(player.xp || 0),
      wins: Number(player.wins || 0),
      losses: Number(player.losses || 0),
      winStreak: Number(player.winStreak || 0),
      recordsBroken: Number(player.recordsBroken || 0),
      totalRoundsPlayed: Number(player.totalRoundsPlayed || 0),
      antiCheatFlags: Number(player.antiCheatFlags || 0),
      frozen: Boolean(player.frozen),
      trusted: Boolean(player.trusted),
      referredBy: player.referredBy || '',
      referralStats: player.referralStats || { totalCount: 0, totalEarnedPts: 0 },
      inventory: player.inventory || {},
      cosmetics: player.cosmetics || {},
      unlockedVips: await getPlayerUnlockedVips(env, player.phone)
    },
    ledger: entries.slice(0, 40),
    notifications: notifList
  });
}

async function handleAdminShopConfig(env, body, config) {
  const itemId = String((body && body.itemId) || '').trim();
  if (!SHOP_PRICES[itemId]) {
    return jsonResponse({ code: 'ERR_SHOP_ITEM', message: 'معرّف الأداة في المتجر غير صحيح.' }, 400);
  }
  const price = Math.max(0, Math.floor(Number((body && body.price) || 0)));
  const reqXp = Math.max(0, Math.floor(Number((body && body.reqXp) || 0)));
  await fbPatch(env, `arena_world/config/shopOverrides/${itemId}`, { price, reqXp });
  return jsonResponse({ ok: true, message: `✅ تم تحديث سعر (${price}) وحد XP (${reqXp}) للأداة (${SHOP_PRICES[itemId].name}).` });
}

async function handleAdminCharacterPrice(env, body, config) {
  const charId = String((body && body.characterId) || '').trim();
  const meta = ALL_CHAR_META.find((c) => c.id === charId);
  if (!meta) return jsonResponse({ code: 'ERR_CHAR', message: 'شخصية غير صالحة.' }, 400);
  const price = Math.max(0, Math.floor(Number((body && body.price) || 0)));
  await fbPatch(env, 'arena_world/config/charPrices', { [charId]: price });
  const priceTxt = price > 0 ? `${price} عملة` : (meta.tier === 'vip' ? 'مقفلة لـ VIP فقط (0)' : 'مجانية (0)');
  const mergedPrices = { ...getEffectiveCharPrices(config), [charId]: price };
  return jsonResponse({
    ok: true,
    charPrices: mergedPrices,
    message: `✅ تم تحديد سعر شخصية (${meta.name}) إلى: ${priceTxt}.`
  });
}

async function handleAdminResetAllGameData(env, body) {
  const confirmCode = String((body && body.confirmCode) || '').trim();
  if (confirmCode !== 'RESET_ALL_ARENA') {
    return jsonResponse({ code: 'ERR_CONFIRM', message: 'أدخل كلمة التأكيد RESET_ALL_ARENA للتنفيذ.' }, 400);
  }
  const now = Date.now();
  await Promise.all([
    fbDelete(env, 'arena_world/players'),
    fbDelete(env, 'arena_world/ledger'),
    fbDelete(env, 'arena_world/sessions'),
    fbDelete(env, 'arena_world/pvp_matches'),
    fbDelete(env, 'arena_world/weekly_tournaments'),
    fbDelete(env, 'arena_world/weekly_history'),
    fbDelete(env, 'arena_world/admin_event'),
    fbDelete(env, 'arena_world/admin_event_history'),
    fbDelete(env, 'arena_world/pending_cashouts'),
    fbDelete(env, 'arena_world/pending_topups'),
    fbDelete(env, 'arena_world/notifications'),
    fbDelete(env, 'arena_world/admin_alerts'),
    fbDelete(env, 'arena_world/devices'),
    fbDelete(env, 'arena_world/ref_codes'),
    fbDelete(env, 'arena_world/idem')
  ]);
  await fbPatch(env, 'arena_world/admin_stats', {
    totalRevenuePts: 0,
    referralPaidPts: 0,
    bySource: {},
    resetAt: now
  });
  await fbPatch(env, 'arena_world/admin_records', {
    tower_match: { title: 'برج التحدي اللانهائي', currentRecord: 250, holderName: 'إدارة العالم', holderPhone: '', entryCostPts: 10, jackpotPts: 120, nextSeedPts: 0 },
    hill_drive: { title: 'قيادة التلال 2D', currentRecord: 150, holderName: 'إدارة العالم', holderPhone: '', entryCostPts: 10, jackpotPts: 100, nextSeedPts: 0 },
    cyber_shooter: { title: 'ميجا شوتر 2D', currentRecord: 200, holderName: 'إدارة العالم', holderPhone: '', entryCostPts: 10, jackpotPts: 100, nextSeedPts: 0 }
  });
  for (const gId of WEEKLY_GAMES) {
    await ensureWeeklyTournament(env, gId);
  }
  await ensureAdminEvent(env);
  await appendAdminAuditLog(env, 'RESET_ALL', 'arena_world', 'تصفير شامل لجميع بيانات اللعبة');
  return jsonResponse({ ok: true, message: '⚠️ تم تصفير جميع بيانات اللعبة واللاعبين والبطولات والأحداث والسجلات بالكامل!' });
}


async function handleAdminRequestsPoll(env, config) {
  await processDueAutoCashouts(env, config);
  const [cashouts, topups] = await Promise.all([
    fbGet(env, 'arena_world/pending_cashouts'),
    fbGet(env, 'arena_world/pending_topups')
  ]);
  const allTopups = topups ? Object.entries(topups).map(([txId, v]) => ({ txId, kind: 'topup', ...v })) : [];
  const allCashouts = cashouts ? Object.entries(cashouts).map(([txId, v]) => ({ txId, kind: 'cashout', ...v })) : [];
  const pendingTopups = allTopups.filter((t) => t.status === 'pending').sort((a, b) => a.createdAt - b.createdAt);
  const pendingCashouts = allCashouts.filter((c) => c.status === 'pending_audit').sort((a, b) => a.createdAt - b.createdAt);
  const requestsArchive = [
    ...allTopups.filter((t) => t.status && t.status !== 'pending'),
    ...allCashouts.filter((c) => c.status && c.status !== 'pending_audit')
  ].sort((a, b) => Number(b.resolvedAt || b.createdAt || 0) - Number(a.resolvedAt || a.createdAt || 0)).slice(0, 30);
  return jsonResponse({ ok: true, pendingTopups, pendingCashouts, requestsArchive });
}


async function handleAdminShopBulk(env, body, config) {
  const pct = Number((body && body.percentDelta) || 0);
  if (!pct || pct < -80 || pct > 200) {
    return jsonResponse({ code: 'ERR_PCT', message: 'نسبة التعديل غير صالحة (-80% إلى +200%).' }, 400);
  }
  const target = (body && body.target) || 'shop';
  const mult = 1 + pct / 100;

  if (target === 'frames') {
    const current = getEffectiveFramesCatalog(config);
    const updates = {};
    for (const f of current) {
      const newPrice = f.price > 0 ? Math.max(5, Math.round(f.price * mult)) : 0;
      updates[f.id] = { price: newPrice, reqXp: f.reqXp };
    }
    await fbPatch(env, 'arena_world/config/frameOverrides', updates);
    return jsonResponse({ ok: true, message: `✅ تم تعديل أسعار جميع الإطارات الـ 15 بنسبة (${pct > 0 ? '+' : ''}${pct}%) بنجاح.` });
  }

  const currentShop = getEffectiveShopCatalog(config);
  const updates = {};
  for (const it of currentShop) {
    const newPrice = it.price > 0 ? Math.max(1, Math.round(it.price * mult)) : 0;
    updates[it.id] = { price: newPrice, reqXp: it.reqXp };
  }
  await fbPatch(env, 'arena_world/config/shopOverrides', updates);
  return jsonResponse({ ok: true, message: `✅ تم تعديل أسعار جميع أدوات المتجر بنسبة (${pct > 0 ? '+' : ''}${pct}%) بنجاح.` });
}

async function handleAdminPlayerNotify(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  const title = String((body && body.title) || '📢 رسالة من الإدارة').trim().slice(0, 80);
  const message = String((body && body.message) || '').trim().slice(0, 240);
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  if (!message) return jsonResponse({ code: 'ERR_MSG', message: 'أدخل نص الإشعار أولاً.' }, 400);
  const player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);
  await pushPlayerNotification(env, phone, {
    kind: 'admin_direct_msg',
    title,
    body: message
  });
  return jsonResponse({ ok: true, message: `✅ تم إرسال الإشعار المباشر إلى اللاعب (${phone}).` });
}

async function handleAdminPlayerInventoryGrant(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  const itemId = String((body && body.itemId) || '').trim();
  const deltaQty = Math.trunc(Number((body && body.deltaQty) || 0));
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  if (!itemId || !SHOP_PRICES[itemId] || SHOP_PRICES[itemId].type === 'cosmetic') {
    return jsonResponse({ code: 'ERR_ITEM', message: 'اختر أداة صالحة من المتجر.' }, 400);
  }
  if (!deltaQty) return jsonResponse({ code: 'ERR_QTY', message: 'أدخل كمية غير صفرية.' }, 400);

  const player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);

  const inv = { ...(player.inventory || {}) };
  const grantMap = SHOP_PRICES[itemId].grants || { [itemId]: 1 };
  for (const [gId, baseQty] of Object.entries(grantMap)) {
    const cur = Number(inv[gId] || 0);
    const change = deltaQty > 0 ? deltaQty * Number(baseQty || 1) : deltaQty;
    const nextVal = Math.max(0, cur + change);
    if (nextVal === 0) delete inv[gId];
    else inv[gId] = nextVal;
  }

  await fbPatch(env, `arena_world/players/${phone}`, { inventory: inv });
  return jsonResponse({ ok: true, inventory: inv, message: `✅ تم تحديث حقيبة اللاعب (${phone}) للأداة (${SHOP_PRICES[itemId].name}).` });
}

async function handleAdminPlayerVipGrant(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  const charId = String((body && body.characterId) || '').trim();
  const action = String((body && body.action) || 'grant').trim(); // grant | revoke
  const note = String((body && body.note) || '').trim().slice(0, 100);
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  const meta = ALL_CHAR_META.find((c) => c.id === charId);
  if (!meta) return jsonResponse({ code: 'ERR_CHAR', message: 'معرّف الشخصية غير صالح.' }, 400);

  const player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);

  const now = Date.now();
  const vipChars = { ...(player.vipCharacters || {}) };
  const unlockedChars = { ...(player.unlockedChars || {}) };

  if (action === 'revoke') {
    vipChars[charId] = null;
    unlockedChars[charId] = null;
    const patchObj = { vipCharacters: vipChars, unlockedChars };
    if (player.activeCharacterId === charId) patchObj.activeCharacterId = 'hero_kael';
    await fbPatch(env, `arena_world/players/${phone}`, patchObj);
    await appendAdminAuditLog(env, 'VIP_REVOKE', phone, `سحب شخصية (${meta.name}) من اللاعب ${phone}`);
    return jsonResponse({ ok: true, message: `🔒 تم سحب شخصية (${meta.name}) من اللاعب (${phone}).` });
  }

  vipChars[charId] = { permanent: true, giftedByAdmin: true, note, grantedAt: now };
  unlockedChars[charId] = true;
  await fbPatch(env, `arena_world/players/${phone}`, { vipCharacters: vipChars, unlockedChars });
  await pushPlayerNotification(env, phone, {
    kind: 'vip_character_gift',
    characterId: charId,
    title: '🎁 جائزة حصرية من الإدارة — شخصية VIP!',
    body: `مبارك! منحتك الإدارة شخصية (${meta.name}) بشكل دائم${note ? ' (' + note + ')' : ''}. يمكنك تفعيلها الآن من قائمة الشخصيات!`
  });
  await appendAdminAuditLog(env, 'VIP_GRANT', phone, `منح شخصية VIP (${meta.name}) كجائزة للاعب ${phone}${note ? ' - ' + note : ''}`);
  return jsonResponse({ ok: true, message: `🎁 تم منح شخصية VIP (${meta.name}) للاعب (${phone}) وإرسال إشعار فوري له!` });
}

async function handleAdminBackupExport(env, config) {
  const [players, pendingCashouts, pendingTopups, adminStats, records] = await Promise.all([
    fbGet(env, 'arena_world/players'),
    fbGet(env, 'arena_world/pending_cashouts'),
    fbGet(env, 'arena_world/pending_topups'),
    fbGet(env, 'arena_world/admin_stats'),
    fbGet(env, 'arena_world/admin_records')
  ]);
  const sanitizedPlayers = {};
  if (players && typeof players === 'object') {
    for (const [ph, p] of Object.entries(players)) {
      if (!p) continue;
      const { deviceToken, ...safeP } = p;
      sanitizedPlayers[ph] = safeP;
    }
  }
  return jsonResponse({
    ok: true,
    exportedAt: new Date().toISOString(),
    config: {
      minCashoutPts: config.minCashoutPts,
      minTopupSYP: config.minTopupSYP,
      usdToSypRate: config.usdToSypRate,
      buyRateSYP: config.buyRateSYP,
      cashoutRateSYP: config.cashoutRateSYP,
      lockedModes: getLockedModesConfig(config),
      gameEntryFees: getEffectiveGameEntryFees(config)
    },
    adminStats: adminStats || {},
    records: records || {},
    pendingTopups: pendingTopups || {},
    pendingCashouts: pendingCashouts || {},
    players: sanitizedPlayers
  });
}


async function handleAdminAlertsClear(env) {
  await fbDelete(env, 'arena_world/admin_alerts');
  await appendAdminAuditLog(env, 'ALERTS_CLEAR', 'admin_alerts', 'مسح سجل التنبيهات الأمنية القديمة');
  return jsonResponse({ ok: true, message: '✅ تم مسح جميع التنبيهات الأمنية القديمة بنجاح.' });
}

async function handleAdminPlayerResetPass(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  const newPass = String((body && body.newPassword) || '').trim();
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  if (newPass.length < 4) return jsonResponse({ code: 'ERR_PASS_LEN', message: 'كلمة المرور الجديدة يجب أن تكون 4 أحرف على الأقل.' }, 400);
  const player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);
  const passHash = await hashPass(newPass);
  await fbPatch(env, `arena_world/players/${phone}`, { arenaPassHash: passHash });
  await fbDelete(env, `arena_world/login_rl/${phone}`);
  await appendAdminAuditLog(env, 'RESET_PLAYER_PASS', phone, `إعادة تعيين كلمة مرور اللاعب ${phone}`);
  return jsonResponse({ ok: true, message: `✅ تم تحديث كلمة مرور اللاعب (${phone}) وفك قفل المحاولات إن وُجد.` });
}

async function handleAdminPlayerUnbindDevice(env, body) {
  const phone = String((body && body.phone) || '').replace(/[^0-9]/g, '');
  if (!phone) return jsonResponse({ code: 'ERR_PHONE', message: 'رقم اللاعب مطلوب.' }, 400);
  const player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) return jsonResponse({ code: 'ERR_NO_PLAYER', message: 'اللاعب غير موجود.' }, 404);

  const devices = (await fbGet(env, 'arena_world/devices')) || {};
  const delPromises = [];
  for (const [devId, devObj] of Object.entries(devices)) {
    if (devObj && String(devObj.phone || '') === phone) {
      delPromises.push(fbDelete(env, `arena_world/devices/${devId}`));
    }
  }
  await Promise.all(delPromises);
  await fbPatch(env, `arena_world/players/${phone}`, { deviceToken: '', lastDeviceId: '' });
  await appendAdminAuditLog(env, 'UNBIND_DEVICE', phone, `فك ربط الأجهزة المرتبطة باللاعب ${phone}`);
  return jsonResponse({ ok: true, message: `✅ تم فك ربط أجهزة اللاعب (${phone})؛ يمكنه الآن تسجيل الدخول من جهازه الجديد.` });
}


// ============================================================================
// نظام الأصوات البشرية للشخصيات عبر Gemini API (توليد مرة واحدة وحفظ سحابي)
// ============================================================================
const CHARACTER_VOICE_PERSONAS = {
  buddy:          { voiceName: 'Puck',   style: 'مقاتل شجاع وواثق بنبرة قيادية حماسية بلهجة عربية فصيحة سلسة' },
  lolo:           { voiceName: 'Aoede',  style: 'فارسة سريعة واثقة وحماسية بنبرة أنثوية قوية ومشجعة' },
  noor:           { voiceName: 'Kore',   style: 'حارسة نور هادئة وواثقة بنبرة أنثوية نبيلة ومشرقة' },
  chef:           { voiceName: 'Fenrir', style: 'حداد لهب قوي الصوت وعميق وحماسي بأسلوب محارب مخضرم' },
  pastry:         { voiceName: 'Puck',   style: 'خيميائي ذكي وواثق بنبرة شبابية حماسية ومتزنة' },
  athlete:        { voiceName: 'Puck',   style: 'مبارز سرعة رياضي حماسي وسريع الإيقاع' },
  sheikh:         { voiceName: 'Charon', style: 'حكيم حصن وقور وعميق الصوت يتحدث بثبات وهيبة' },
  saver:          { voiceName: 'Charon', style: 'حارس خزائن ذكي وحازم بنبرة رجولية هادئة وتكتيكية' },
  homemaker:      { voiceName: 'Charon', style: 'قائد ميدان حازم ووقور بنبرة رجولية قيادية ثابتة' },
  coach_sakhr:    { voiceName: 'Fenrir', style: 'قائد حرس بركاني صخري حازم وناري ومشجع بقوة' },
  grand_chef:     { voiceName: 'Charon', style: 'سيد أفران ملكي فخم وواثق بنبرة عميقة مهيبة' },
  princess_layla: { voiceName: 'Leda',   style: 'ملكة صقيع ملكية واثقة بنبرة أنثوية راقية وحاسمة' },
  butler_farid:   { voiceName: 'Charon', style: 'نبيل ظلال أرستقراطي هادئ وعميق بنبرة غامضة فخمة' },
  friend_fadi:    { voiceName: 'Puck',   style: 'فارس عاصفة شجاع ومندفع بنبرة شبابية حماسية' },
  anime_zain:     { voiceName: 'Fenrir', style: 'سيد صواعق حاد وحماسي بنبرة كهربائية سريعة وقوية' },
  anime_ryu:      { voiceName: 'Charon', style: 'ساموراي ظل هادئ وحاد بنبرة منخفضة مهيبة ومركّزة' },
  anime_ritaj:    { voiceName: 'Kore',   style: 'فارسة كريستال شجاعة وواثقة بنبرة أنثوية نقية وحماسية' },
  friend_saad:    { voiceName: 'Fenrir', style: 'إمبراطور مجرة عظيم ومهيب بنبرة ملكية قوية وواثقة' }
};

const HERO_TO_LEGACY_VOICE_MAP = Object.fromEntries(
  Object.entries(LEGACY_TO_HERO_MAP).map(([oldId, newId]) => [newId, oldId])
);

function buildVoiceLineText(characterId, cue, customText = '') {
  if (customText && String(customText).trim()) return String(customText).trim().slice(0, 160);
  const cid = String(characterId || 'hero_kael');
  const legId = HERO_TO_LEGACY_VOICE_MAP[cid] || cid;
  const ck = String(cue || 'welcome');
  if (PROPOSED_CHARACTER_VOICE_LINES[cid] && PROPOSED_CHARACTER_VOICE_LINES[cid][ck]) {
    return PROPOSED_CHARACTER_VOICE_LINES[cid][ck];
  }
  if (PROPOSED_CHARACTER_VOICE_LINES[legId] && PROPOSED_CHARACTER_VOICE_LINES[legId][ck]) {
    return PROPOSED_CHARACTER_VOICE_LINES[legId][ck];
  }
  const map = {
    welcome: 'أهلاً بك في عالم التحديات! لنصعد إلى القمة معاً!',
    start: 'انطلق الآن! أرِهم قوة الكومبو في البرج!',
    win: 'كفو يا بطل! انتصار مستحق ومرتب!',
    lose: 'ولا يهمك! الجولة القادمة أقوى بإذن الله!',
    shop: 'اختيار ممتاز! هذه الأداة ستقلب الموازين!',
    taunt: 'عرشك أصبح تحت الضغط.. هل أنت مستعد للمواجهة؟'
  };
  return map[ck] || 'هيا بنا نواصل التحدي!';
}

async function generateAndStoreVoiceClip(env, characterId, cue, customText = '') {
  const charKey = String(characterId || 'hero_kael').replace(/[^a-zA-Z0-9_-]/g, '');
  const cueKey = String(cue || 'welcome').replace(/[^a-zA-Z0-9_-]/g, '');
  const cachePath = `arena_world/voice_cache/${charKey}/${cueKey}`;

  const indexKey = `${charKey}__${cueKey}`;
  const existing = await fbGet(env, cachePath);
  if (existing && existing.audioBase64) {
    await fbPatch(env, 'arena_world/voice_cache_index', { [indexKey]: 1 }).catch(() => {});
    return { ok: true, cached: true, ...existing };
  }
  // v2.7.2: Reuse pre-cached legacy voice clip for migrated hero_* IDs (instant playback + 0 Gemini quota!)
  const legacyVoiceKey = HERO_TO_LEGACY_VOICE_MAP[charKey];
  if (legacyVoiceKey && legacyVoiceKey !== charKey) {
    const legacyExisting = await fbGet(env, `arena_world/voice_cache/${legacyVoiceKey}/${cueKey}`);
    if (legacyExisting && legacyExisting.audioBase64) {
      return { ok: true, cached: true, ...legacyExisting, characterId: charKey };
    }
  }

  const keyCandidates = [
    { name: 'GEMINI_API_KEY', val: String((env && env.GEMINI_API_KEY) || '').trim() },
    { name: 'GEMINI_API_KEY_TOEER', val: String((env && env.GEMINI_API_KEY_TOEER) || '').trim() },
    { name: 'GOOGLE_API_KEY', val: String((env && env.GOOGLE_API_KEY) || '').trim() }
  ].filter((k, idx, arr) => k.val && arr.findIndex((x) => x.val === k.val) === idx);

  if (!keyCandidates.length) {
    return {
      ok: false,
      code: 'ERR_NO_GEMINI_KEY',
      message: 'مفتاح GEMINI_API_KEY غير مضبوط في إعدادات Cloudflare Worker.'
    };
  }

  const persona = CHARACTER_VOICE_PERSONAS[charKey] || CHARACTER_VOICE_PERSONAS[HERO_TO_LEGACY_VOICE_MAP[charKey] || ''] || CHARACTER_VOICE_PERSONAS.buddy;
  const lineText = buildVoiceLineText(charKey, cueKey, customText);
  const payload = {
    contents: [{
      parts: [{
        text: `انطق الجملة التالية بصوت بشري طبيعي وبنبرة (${persona.style}): "${lineText}"`
      }]
    }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: persona.voiceName
          }
        }
      }
    }
  };

  let lastStatus = 500;
  let lastErrTxt = '';
  let inlineData = null;
  let usedKeyName = '';
  const voiceModels = ['gemini-2.5-flash-preview-tts'];

  outerLoop:
  for (const keyObj of keyCandidates) {
    for (const modelName of voiceModels) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(keyObj.val)}`;
      const gRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (gRes.ok) {
        const gData = await gRes.json().catch(() => ({}));
        const parts = (((gData.candidates || [])[0] || {}).content || {}).parts || [];
        const audioPart = parts.find((p) => (p && (p.inlineData || p.inline_data)) && ((p.inlineData && p.inlineData.data) || (p.inline_data && p.inline_data.data)));
        const foundAudio = audioPart ? (audioPart.inlineData || audioPart.inline_data) : null;
        if (foundAudio && foundAudio.data) {
          inlineData = foundAudio;
          usedKeyName = `${keyObj.name}:${modelName}`;
          break outerLoop;
        }
        lastStatus = 200;
        lastErrTxt = 'استجابة Gemini لا تحتوي على مقطع صوتي (تأكد من تفعيل خدمة Gemini API في Google AI Studio)';
      } else {
        lastStatus = gRes.status;
        const rawErr = await gRes.text().catch(() => '');
        try {
          const parsedErr = JSON.parse(rawErr);
          lastErrTxt = (parsedErr && parsedErr.error && parsedErr.error.message) || rawErr.slice(0, 140);
        } catch (_) {
          lastErrTxt = rawErr.slice(0, 140);
        }
      }
    }
  }

  if (!inlineData || !inlineData.data) {
    return {
      ok: false,
      code: `ERR_GEMINI_${lastStatus}`,
      message: `تعذر توليد الصوت من Gemini API (${lastStatus}). ${lastErrTxt.slice(0, 120)}`
    };
  }

  const record = {
    characterId: charKey,
    cue: cueKey,
    text: lineText,
    mimeType: inlineData.mimeType || inlineData.mime_type || 'audio/wav',
    audioBase64: inlineData.data,
    keySource: usedKeyName,
    generatedAt: Date.now()
  };

  await fbPatch(env, cachePath, record);
  await fbPatch(env, 'arena_world/voice_cache_index', { [indexKey]: 1 }).catch(() => {});
  return { ok: true, cached: false, ...record };
}

async function handleVoiceGet(env, player, body) {
  const characterId = (body && body.characterId) || (player && player.activeCharacterId) || 'hero_kael';
  const cue = (body && body.cue) || 'welcome';
  const customText = (body && body.text) || '';
  const res = await generateAndStoreVoiceClip(env, characterId, cue, customText);
  if (!res.ok) {
    return jsonResponse({ ok: false, code: res.code || 'ERR_VOICE', message: res.message || 'غير متوفر' }, 200);
  }
  return jsonResponse(res, 200);
}

async function handleAdminVoiceGenerate(env, body) {
  const characterId = (body && body.characterId) || 'hero_kael';
  const cue = (body && body.cue) || 'welcome';
  const customText = (body && body.text) || '';
  const res = await generateAndStoreVoiceClip(env, characterId, cue, customText);
  if (!res.ok) {
    return jsonResponse({ code: res.code || 'ERR_VOICE', message: res.message || 'فشل توليد الصوت' }, 400);
  }
  return jsonResponse({
    ok: true,
    cached: res.cached,
    characterId: res.characterId,
    cue: res.cue,
    text: res.text,
    message: res.cached
      ? `✅ تم جلب الصوت المحفوظ مسبقاً من السحابة (${res.characterId} - ${res.cue}).`
      : `✅ تم توليد الصوت من Gemini وحفظه في السحابة لنشره للمستخدمين (${res.characterId} - ${res.cue})!`
  });
}


// ============================================================================
// التوليد التلقائي الدوري لأصوات الشخصيات (كل ساعة بمعدل 10 أصوات لكل الجمل المقترحة)
// يعمل عبر scheduled (Cron Trigger كل ساعة) + استدعاء تلقائي آمن عند النشاط إذا مرّت ساعة
// مع الإبقاء الكامل على خيار التوليد الفوري من لوحة الإدارة (/admin/voice/generate)
// ============================================================================
const PROPOSED_CHARACTER_VOICE_LINES = {
  "buddy": {
    "welcome": "أهلاً يا صديقي! اشتقت لك، جاهز للمغامرة؟",
    "start": "يلا بينا! خلّينا نكسر البرج سوا!",
    "win": "يا سلام! فوز رائع، كنت عارف إنك قدّها!",
    "lose": "ولا يهمك يا بطل، الجاية إلنا أكيد!",
    "shop": "اختيار حلو! رح يساعدنا كتير!",
    "taunt": "ههه، العب على مهلك.. الصدارة محجوزة لنا!"
  },
  "lolo": {
    "welcome": "أهلاً وسهلاً! اليوم رح يكون كله حماس!",
    "start": "انطلق بسرعة! أرِهم شطارتك!",
    "win": "واو! انتصار بيجنن، برافو عليك!",
    "lose": "لا تزعل، المرة الجاية رح تكون أقوى!",
    "shop": "يا عيني على الذوق! أداة ولا أروع!",
    "taunt": "قريب مني؟ لسا بدك شوية تدريب يا حلو!"
  },
  "noor": {
    "welcome": "نورت الساحة! خلّينا نبدأ بقوة وثقة!",
    "start": "ركّز منيح.. النصر قريب جداً!",
    "win": "فوز مستحق! أداء نظيف ومشرق!",
    "lose": "تعثّر بسيط، انهض وأكمل الطريق!",
    "shop": "استثمار ذكي! رح يفرق معنا بالجولة!",
    "taunt": "ضوء القمة ساطع.. تقدر تتحمّل وهجه؟"
  },
  "chef": {
    "welcome": "أهلاً بمطبخ التحديات! الطبخة اليوم ساخنة!",
    "start": "اشعل النار! وقت تجهيز الكومبو!",
    "win": "يا سلام! انتصار بطعم ولا أشهى!",
    "lose": "انحرقت الطبخة شوي، بنعيدها أضبط!",
    "shop": "بهارات إضافية للجولة.. ممتاز!",
    "taunt": "رح نطبخ نتيجتك على نار هادية!"
  },
  "pastry": {
    "welcome": "أهلاً يا غالي! يومك اليوم أحلى من العسل!",
    "start": "يلا نزيّن البرج بأحلى النقاط!",
    "win": "فوز حلو متلك! طعم النصر غير شكل!",
    "lose": "شوية سكر زيادة بالمرة الجاية وبتضبط!",
    "shop": "قطعة فاخرة! رح تحلّي اللعب!",
    "taunt": "نتيجتك حلوة.. بس نتيجتي أحلى بكتير!"
  },
  "athlete": {
    "welcome": "جاهز للتمرين؟ اللياقة اليوم مية بالمية!",
    "start": "انطلاق! سرعة، تركيز، وبدون توقف!",
    "win": "بطل! رقم قياسي ولياقة خارقة!",
    "lose": "استراحة محارب، ارجع للملعب أقوى!",
    "shop": "تجهيز احترافي! هيك شغل الأبطال!",
    "taunt": "تتعب بسرعة؟ أنا لسا ما بلّشت إحماء!"
  },
  "sheikh": {
    "welcome": "حياك الله يا بطل، توكلنا على الله!",
    "start": "بالهدوء والحكمة، نصل إلى القمة!",
    "win": "بارك الله فيك، فوزٌ يرفع الرأس!",
    "lose": "كل كبوة درس، والقادم أجمل بإذن الله!",
    "shop": "اختيار موفق وفي محله تماماً!",
    "taunt": "العجلة من الندامة.. والقمة لأهل الثبات!"
  },
  "saver": {
    "welcome": "أهلاً! خلّينا نحسبها صح ونربح أكتر!",
    "start": "كل حركة بحسابها، ابدأ بذكاء!",
    "win": "ربح صافي! صفقة ناجحة مية بالمية!",
    "lose": "خسارة بسيطة، بنعوّضها بالضعف!",
    "shop": "خصم وتوفير وأداة قوية.. يا بلاش!",
    "taunt": "تحرق نقاطك عالفاضي؟ خلّيك مع المحترفين!"
  },
  "homemaker": {
    "welcome": "يا مية أهلاً! الساحة مرتبة وجاهزة إلك!",
    "start": "بسم الله، خطوة بخطوة بنوصل!",
    "win": "ما شاء الله! فوز مرتب وبيفرح القلب!",
    "lose": "بسيطة ولا تهتم، المرة الجاية بتنجح!",
    "shop": "غرض مهم وبوقته تماماً!",
    "taunt": "شغلك حلو، بس الترتيب عندي أتقن!"
  },
  "coach_sakhr": {
    "welcome": "أهلاً بالمقاتل! اليوم رح نحرق البرج!",
    "start": "فجّر اللوحة! لا رحمة للزعماء!",
    "win": "سحقٌ ناري كامل! هذا هو مستوى الكبار!",
    "lose": "النار ما بتطفي، ارجع واشعلها أقوى!",
    "shop": "سلاح فتاك! جاهزين للانفجار!",
    "taunt": "رح تذوب قدام هجومي.. انسحب أحسنلك!"
  },
  "grand_chef": {
    "welcome": "أهلاً في صالة النخبة! الوليمة بدأت!",
    "start": "حرارة قصوى! أرِهم فن المطبخ الملكي!",
    "win": "تحفة فنية! انتصار يستحق خمس نجوم!",
    "lose": "خطأ بسيط بالوصفة، الجولة الجاية مثالية!",
    "shop": "مكوّن فاخر لا يليق إلا بالأبطال!",
    "taunt": "نتيجتك نيّة.. تعال أعلّمك كيف تنضج!"
  },
  "princess_layla": {
    "welcome": "أهلاً بك في قصري الجليدي!",
    "start": "بأناقة وبرود.. لنجمّد المنافسين!",
    "win": "انتصار ملكي ناصع كالكريستال!",
    "lose": "حتى الجليد يتشقق أحياناً، سنعود أصلب!",
    "shop": "جوهرة نادرة تليق بالتاج!",
    "taunt": "هل تشعر بالبرد؟ هذه هيبة القمة فقط!"
  },
  "butler_farid": {
    "welcome": "مساؤك فاخر سيدي، كل شيء تحت السيطرة!",
    "start": "دعني أريك كيف تُحسم الجولات بهدوء!",
    "win": "كما هو متوقع، نصرٌ أنيق بلا أخطاء!",
    "lose": "لا تقلق سيدي، لقد استرددنا جزءاً من الخسارة!",
    "shop": "اختيار راقٍ يليق بمكانتك!",
    "taunt": "محاولة لطيفة.. لكنها لم تقترب من مستواي!"
  },
  "friend_fadi": {
    "welcome": "هلا بالغالي! جاهز نعمل شرارة بالساحة؟",
    "start": "بسرعة البرق! خلّيهم ما يلحقوا يشوفونا!",
    "win": "صاعقة! فوز سريع وممتع يا وحش!",
    "lose": "عادي يا صاحبي، بنردّها إلهم دبل!",
    "shop": "يا سلام! هيك صرنا جاهزين نكهرب الجو!",
    "taunt": "لحّقني إذا بتقدر.. سرعتي ما بترحم!"
  },
  "anime_zain": {
    "welcome": "طاقتي مشحونة للآخر! هيا بنا!",
    "start": "انطلاق الصاعقة! كومبو لا يتوقف!",
    "win": "قوة البرق لا تُقهر! انتصار ساحق!",
    "lose": "سأشحن طاقتي أكثر وأعود لأحطم الرقم!",
    "shop": "ترقية أسطورية! طاقتي تضاعفت!",
    "taunt": "هل رأيت وميض البرق؟ لقد فاتك الأوان!"
  },
  "anime_ryu": {
    "welcome": "من قلب الظلال.. حان وقت التحدي!",
    "start": "تحرّك بصمت.. واضرب في الصميم!",
    "win": "اختفوا جميعاً في الظلام.. النصر لنا!",
    "lose": "الظل لا يُهزم، إنه يستعد للضربة القادمة!",
    "shop": "أداة مظلمة.. مثالية لخطتي!",
    "taunt": "أنت تطارد ظلي فقط.. العرش بعيد عنك!"
  },
  "anime_ritaj": {
    "welcome": "أهلاً! مستعد لعاصفة جليدية لا تُنسى؟",
    "start": "تجمّد أيها البرج! حان وقت تألقي!",
    "win": "رائع! انتصار لامع كالثلج!",
    "lose": "لن أستسلم، العاصفة القادمة أقوى!",
    "shop": "قطعة رائعة! ستزيد قوتي الجليدية!",
    "taunt": "تحاول اللحاق بي؟ طريقك متجمّد يا منافس!"
  },
  "friend_saad": {
    "welcome": "أهلاً يا أسطورة! العرش ينتظرنا اليوم!",
    "start": "بقوة المجرة! لنكتب تاريخاً جديداً!",
    "win": "انتصار كوني! لا أحد يقف في طريقنا!",
    "lose": "حتى النجوم تخفت لحظة قبل أن تنفجر نوراً!",
    "shop": "عتاد ملكي لبطل لا يُقهر!",
    "taunt": "أنظر للأعلى.. أنا هناك فوق القمة!"
  }
};

const VOICE_AUTO_BATCH_SIZE = 1; // صوت واحد في كل استدعاء لمنع تجاوز حد subrequests في Cloudflare
const VOICE_AUTO_MAX_SCANS = 6; // حد أقصى لفحص الخانات في الاستدعاء الواحد
const VOICE_AUTO_INTERVAL_MS = 60 * 60 * 1000; // كل ساعة

function buildProposedVoiceQueue() {
  const queue = [];
  const charOrder = [...BASIC_CHARS, ...VIP_CHARS];
  const cueOrder = ['welcome', 'start', 'win', 'lose', 'shop', 'taunt'];
  for (const cid of charOrder) {
    const charLines = PROPOSED_CHARACTER_VOICE_LINES[cid] || {};
    for (const cue of cueOrder) {
      const txt = charLines[cue] || buildVoiceLineText(cid, cue, '');
      queue.push({ characterId: cid, cue, text: txt });
    }
  }
  return queue;
}

async function runHourlyAutoVoiceBatch(env, force = false) {
  if (!env || !env.FIREBASE_DB_URL || !env.FIREBASE_DB_SECRET) {
    return { ok: false, generated: 0, skipped: 0, reason: 'ENV_MISSING' };
  }
  const now = Date.now();
  const statePath = 'arena_world/voice_auto_state';
  const indexPath = 'arena_world/voice_cache_index';
  const [stateRaw, indexRaw] = await Promise.all([
    fbGet(env, statePath),
    fbGet(env, indexPath)
  ]);
  const state = stateRaw || { cursor: 0, lastRunAt: 0, totalGenerated: 0 };
  const voiceIdx = (indexRaw && typeof indexRaw === 'object') ? { ...indexRaw } : {};

  if (!force && state.lastRunAt && (now - Number(state.lastRunAt)) < VOICE_AUTO_INTERVAL_MS) {
    const cachedNow = Object.values(voiceIdx).filter(Boolean).length;
    return { ok: true, throttled: true, generated: 0, totalCached: cachedNow, totalQueueSize: 108, cursor: Number(state.cursor || 0) };
  }

  let cursor = Number(state.cursor || 0);
  const queue = buildProposedVoiceQueue();
  const qLen = queue.length;
  if (!qLen) return { ok: true, generated: 0, totalCached: 0, totalQueueSize: 0, cursor: 0 };

  let generatedCount = 0;
  let alreadyCachedCount = 0;
  let remoteProbes = 0;
  let scannedTotal = 0;
  let nextCursor = cursor % qLen;
  let lastError = '';
  let generatedItem = null;
  let indexDirty = false;
  const indexPatch = {};

  // تخطي الأصوات المفهرسة في الذاكرة فورياً (0 subrequests) للوصول لأول صوت غير مولّد
  while (generatedCount < VOICE_AUTO_BATCH_SIZE && scannedTotal < qLen && remoteProbes < 8) {
    const item = queue[nextCursor];
    nextCursor = (nextCursor + 1) % qLen;
    scannedTotal++;

    const idxKey = `${item.characterId}__${item.cue}`;
    if (voiceIdx[idxKey]) {
      alreadyCachedCount++;
      continue;
    }

    remoteProbes++;
    const cachePath = `arena_world/voice_cache/${item.characterId}/${item.cue}`;
    const existing = await fbGet(env, cachePath);
    if (existing && existing.audioBase64) {
      voiceIdx[idxKey] = 1;
      indexPatch[idxKey] = 1;
      indexDirty = true;
      alreadyCachedCount++;
      continue;
    }

    const res = await generateAndStoreVoiceClip(env, item.characterId, item.cue, item.text);
    if (res && res.ok) {
      voiceIdx[idxKey] = 1;
      indexPatch[idxKey] = 1;
      indexDirty = true;
      if (!res.cached) {
        generatedCount++;
        generatedItem = { characterId: item.characterId, cue: item.cue };
      } else {
        alreadyCachedCount++;
      }
    } else {
      lastError = (res && res.message) || 'VOICE_GEN_ERR';
      if (res && (res.code === 'ERR_NO_GEMINI_KEY' || res.code === 'ERR_GEMINI_429')) {
        break;
      }
    }
  }

  if (indexDirty) {
    await fbPatch(env, indexPath, indexPatch).catch(() => {});
  }

  const totalCachedReal = Object.values(voiceIdx).filter(Boolean).length;
  const remaining = Math.max(0, qLen - totalCachedReal);
  const done = remaining === 0;
  const totalGenerated = Math.max(totalCachedReal, Number(state.totalGenerated || 0) + generatedCount);

  await fbPatch(env, statePath, {
    cursor: nextCursor,
    lastRunAt: now,
    lastGeneratedCount: generatedCount,
    lastAlreadyCachedCount: alreadyCachedCount,
    totalCachedReal,
    lastError,
    totalGenerated,
    totalQueueSize: qLen
  });

  return {
    ok: true,
    generated: generatedCount,
    alreadyCached: totalCachedReal,
    totalCached: totalCachedReal,
    remaining,
    done,
    generatedItem,
    cursor: nextCursor,
    totalGenerated,
    totalQueueSize: qLen,
    lastError
  };
}

async function handleAdminVoiceAutoBatch(env) {
  const r = await runHourlyAutoVoiceBatch(env, true);
  const cached = Math.min(108, Number(r.totalCached || r.alreadyCached || 0));
  const qSize = Number(r.totalQueueSize || 108);
  const itemLabel = r.generatedItem ? ` (${r.generatedItem.characterId} - ${r.generatedItem.cue})` : '';
  return jsonResponse({
    ok: true,
    ...r,
    message: r.done
      ? `🎉 اكتمل توليد وحفظ جميع الأصوات السحابية (${cached}/${qSize})!`
      : ((Number(r.generated || 0) === 0 && r.lastError)
        ? `تنبيه خدمة الصوت: ${r.lastError}`
        : `🎙️ تم توليد ${r.generated || 0} صوت جديد${itemLabel} • المحفوظ سحابياً: ${cached} من أصل ${qSize}.`)
  });
}
// ============================================================================
// الدفعة 6 (v90): شارتا الصدارة + المهمات الأسبوعية + الإنجازات والألقاب + الفرق المصغّرة
// ============================================================================
const ACHIEVEMENT_DEFS_90 = [
  { id: 'ach_bombs_100', title: '💣 مفجّر القنابل', desc: 'فجّر أو فكّك 100 قطعة خارقة/قنبلة', statKey: 'totalBombs', target: 100 },
  { id: 'ach_floor_20',  title: '🏰 قاهر الطابق 20', desc: 'وصلت إلى الطابق 20 أو أعلى', statKey: 'maxFloor', target: 20 },
  { id: 'ach_supreme_1', title: '👑 قاهر الحارس المطلق', desc: 'أسقطت الحارس المطلق في مواجهة مباشرة', statKey: 'supremeDefeats', target: 1 },
  { id: 'ach_combo_5',   title: '🔥 سيد الكومبو ×5', desc: 'حققت كومبو ×5 في حركة واحدة', statKey: 'bestCombo', target: 5 },
  { id: 'ach_rounds_15', title: '⚔️ محارب البرج', desc: 'أكملت 15 جولة في عالم التحديات', statKey: 'totalRounds', target: 15 },
  { id: 'ach_records_1', title: '🏆 كاسر الأرقام', desc: 'حطّمت الرقم القياسي العام مرة على الأقل', statKey: 'recordsBroken', target: 1 }
];

const WEEKLY_MILESTONES_90 = [
  { id: 'm5',  rounds: 5,  label: '5 جولات أسبوعية',  rewardText: '+50 XP',                xp: 50,  pass: 0, pages: 0 },
  { id: 'm15', rounds: 15, label: '15 جولة أسبوعية', rewardText: '🎟️ تذكرة مرور + 80 XP', xp: 80,  pass: 1, pages: 0 },
  { id: 'm30', rounds: 30, label: '30 جولة أسبوعية', rewardText: '+150 XP + صفحتا مهارة', xp: 150, pass: 0, pages: 2 }
];

async function buildChampionsMeta90(env, recordsMap = {}, preloadedTournaments = null) {
  const rec = (recordsMap && recordsMap.tower_match) || (await fbGet(env, 'arena_world/admin_records/tower_match')) || {};
  let wkTop1 = null;
  if (preloadedTournaments && preloadedTournaments.tower_match && Array.isArray(preloadedTournaments.tower_match.top7)) {
    wkTop1 = preloadedTournaments.tower_match.top7[0] || null;
  } else {
    const wt = await fbGet(env, 'arena_world/weekly_tournaments/tower_match');
    if (wt && wt.entries) {
      const sorted = Object.values(wt.entries)
        .filter((e) => e && e.phone && Number(e.bestScore || 0) > 0)
        .sort((a, b) => Number(b.bestScore || 0) - Number(a.bestScore || 0));
      wkTop1 = sorted[0] || null;
    }
  }
  return {
    weeklyKingPhone: (wkTop1 && wkTop1.phone) || '',
    weeklyKingName: (wkTop1 && wkTop1.displayName) || '',
    weeklyKingScore: Number((wkTop1 && wkTop1.bestScore) || 0),
    recordLegendPhone: (rec && rec.holderPhone) || '',
    recordLegendName: (rec && rec.holderName && rec.holderName !== 'إدارة العالم') ? rec.holderName : '',
    recordLegendScore: Number((rec && rec.currentRecord) || 0)
  };
}

function buildAchievementsPayload90(player) {
  const st = (player && player.achStats) || {};
  const vals = {
    totalBombs: Number(st.totalBombs || 0),
    maxFloor: Number(st.maxFloor || 0),
    supremeDefeats: Number(st.supremeDefeats || 0),
    bestCombo: Number(st.bestCombo || 0),
    totalRounds: Number((player && player.totalRoundsPlayed) || 0),
    recordsBroken: Number((player && player.recordsBroken) || 0)
  };
  return ACHIEVEMENT_DEFS_90.map((a) => {
    const prog = Math.min(a.target, vals[a.statKey] || 0);
    return {
      id: a.id,
      title: a.title,
      desc: a.desc,
      target: a.target,
      progress: prog,
      unlocked: prog >= a.target
    };
  });
}

async function buildWeeklyMilestonesPayload90(env, player) {
  const wt = await ensureWeeklyTournament(env, 'tower_match');
  const curCycle = (wt && wt.cycleId) || 'default';
  const stored = (player && player.weeklyMilestones) || {};
  const sameCycle = stored.cycleId === curCycle;
  const rounds = sameCycle ? Number(stored.rounds || 0) : 0;
  const claimed = sameCycle && stored.claimed ? stored.claimed : {};
  return {
    cycleId: curCycle,
    rounds,
    tiers: WEEKLY_MILESTONES_90.map((m) => ({
      ...m,
      reached: rounds >= m.rounds,
      claimed: Boolean(claimed[m.id])
    }))
  };
}

async function handleClaimWeeklyMilestone(env, player, body) {
  const tierId = String((body && body.tierId) || '');
  const def = WEEKLY_MILESTONES_90.find((m) => m.id === tierId);
  if (!def) return jsonResponse({ code: 'ERR_MS_01', message: 'معرّف المهمة غير صالح.' }, 400);
  const msState = await buildWeeklyMilestonesPayload90(env, player);
  const tierObj = msState.tiers.find((t) => t.id === tierId);
  if (!tierObj || !tierObj.reached) return jsonResponse({ code: 'ERR_MS_02', message: 'لم تكمل عدد الجولات المطلوب بعد.' }, 400);
  if (tierObj.claimed) return jsonResponse({ code: 'ERR_MS_03', message: 'تم استلام مكافأة هذه المهمة مسبقاً.' }, 400);

  const nextClaimed = { ...(((player.weeklyMilestones && player.weeklyMilestones.cycleId === msState.cycleId && player.weeklyMilestones.claimed) || {})), [tierId]: true };
  const nextInv = { ...(player.inventory || {}) };
  if (def.pass > 0) nextInv.arena_pass = Number(nextInv.arena_pass || 0) + def.pass;
  const nextPages = { ...(player.skillPages || {}) };
  if (def.pages > 0) {
    const pool = ['sk_wind_slash', 'sk_fire_burst', 'sk_ice_lance', 'sk_earth_quake', 'sk_spark_bolt'];
    for (let i = 0; i < def.pages; i++) {
      const k = pool[Math.floor(Math.random() * pool.length)];
      nextPages[k] = Number(nextPages[k] || 0) + 1;
    }
  }
  await fbPatch(env, `arena_world/players/${player.phone}`, {
    xp: Number(player.xp || 0) + def.xp,
    inventory: nextInv,
    skillPages: nextPages,
    weeklyMilestones: { cycleId: msState.cycleId, rounds: msState.rounds, claimed: nextClaimed }
  });
  return jsonResponse({ ok: true, message: `🎉 تم استلام مكافأة (${def.label}): ${def.rewardText}!` });
}

async function handleEquipAchievementTitle(env, player, body) {
  const achId = String((body && body.achId) || '');
  if (!achId) {
    await fbPatch(env, `arena_world/players/${player.phone}`, { equippedTitle: '' });
    return jsonResponse({ ok: true, equippedTitle: '', message: 'تم إزالة اللقب المعروض.' });
  }
  const list = buildAchievementsPayload90(player);
  const found = list.find((a) => a.id === achId && a.unlocked);
  if (!found) return jsonResponse({ code: 'ERR_ACH', message: 'لم تفتح هذا الإنجاز بعد.' }, 400);
  await fbPatch(env, `arena_world/players/${player.phone}`, { equippedTitle: found.title });
  return jsonResponse({ ok: true, equippedTitle: found.title, message: `✨ تم تجهيز اللقب «${found.title}» بنجاح!` });
}

async function handleSquadStatus(env, player) {
  const [squadsRaw, wt, playersMap] = await Promise.all([
    fbGet(env, 'arena_world/squads'),
    fbGet(env, 'arena_world/weekly_tournaments/tower_match'),
    fbGet(env, 'arena_world/players')
  ]);
  const squads = (squadsRaw && typeof squadsRaw === 'object') ? squadsRaw : {};
  const entries = (wt && wt.entries) || {};
  const pMap = (playersMap && typeof playersMap === 'object') ? playersMap : {};

  const leaderboard = Object.values(squads)
    .filter((sq) => sq && sq.id && sq.members && Object.keys(sq.members).length > 0)
    .map((sq) => {
      const memberPhones = Object.keys(sq.members);
      let totalScore = 0;
      const members = memberPhones.map((ph) => {
        const sc = Number((entries[ph] && entries[ph].bestScore) || 0);
        totalScore += sc;
        const pObj = pMap[ph] || {};
        return {
          phone: ph,
          displayName: pObj.displayName || sq.members[ph].displayName || 'لاعب',
          characterId: pObj.activeCharacterId || 'hero_kael',
          weeklyScore: sc,
          isLeader: ph === sq.leaderPhone
        };
      }).sort((a, b) => b.weeklyScore - a.weeklyScore);
      return {
        id: sq.id,
        code: sq.code,
        name: sq.name,
        memberCount: members.length,
        totalScore,
        members,
        isMine: Boolean(sq.members[player.phone])
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 15);

  const mySquad = leaderboard.find((s) => s.isMine) || null;
  return jsonResponse({ ok: true, mySquad, leaderboard });
}

async function handleSquadCreate(env, player, body) {
  if (player.squadId) {
    const existing = await fbGet(env, `arena_world/squads/${player.squadId}`);
    if (existing && existing.members && existing.members[player.phone]) {
      return jsonResponse({ code: 'ERR_SQ_IN', message: 'أنت منضم بالفعل إلى فرقة؛ غادرها أولاً لإنشاء فرقة جديدة.' }, 400);
    }
  }
  const name = String((body && body.name) || '').trim().slice(0, 26);
  if (name.length < 3) return jsonResponse({ code: 'ERR_SQ_NAME', message: 'اسم الفرقة يجب أن يكون 3 أحرف على الأقل.' }, 400);
  const code = ('SQ' + Math.random().toString(36).slice(2, 6)).toUpperCase();
  const id = `sq_${Date.now()}_${code}`;
  const squadObj = {
    id, code, name,
    leaderPhone: player.phone,
    createdAt: Date.now(),
    members: {
      [player.phone]: { displayName: player.displayName || 'القائد', joinedAt: Date.now() }
    }
  };
  await fbPatch(env, `arena_world/squads/${id}`, squadObj);
  await fbPatch(env, `arena_world/players/${player.phone}`, { squadId: id });
  return jsonResponse({ ok: true, squad: squadObj, message: `🛡️ تم تأسيس فرقة «${name}» بنجاح! كود الدعوة: ${code}` });
}

async function handleSquadJoin(env, player, body) {
  if (player.squadId) {
    const cur = await fbGet(env, `arena_world/squads/${player.squadId}`);
    if (cur && cur.members && cur.members[player.phone]) {
      return jsonResponse({ code: 'ERR_SQ_IN', message: 'أنت منضم بالفعل إلى فرقة أخرى.' }, 400);
    }
  }
  const code = String((body && body.code) || '').trim().toUpperCase();
  if (!code) return jsonResponse({ code: 'ERR_SQ_CODE', message: 'أدخل كود الدعوة الخاص بالفرقة.' }, 400);
  const squadsRaw = (await fbGet(env, 'arena_world/squads')) || {};
  const target = Object.values(squadsRaw).find((s) => s && String(s.code || '').toUpperCase() === code);
  if (!target) return jsonResponse({ code: 'ERR_SQ_404', message: 'لم يتم العثور على فرقة بهذا الكود.' }, 404);
  const memCount = Object.keys(target.members || {}).length;
  if (memCount >= 5) return jsonResponse({ code: 'ERR_SQ_FULL', message: 'الفرقة ممتلئة (الحد الأقصى 5 أصدقاء).' }, 400);

  await fbPatch(env, `arena_world/squads/${target.id}/members/${player.phone}`, {
    displayName: player.displayName || 'عضو',
    joinedAt: Date.now()
  });
  await fbPatch(env, `arena_world/players/${player.phone}`, { squadId: target.id });
  return jsonResponse({ ok: true, message: `✅ انضممت بنجاح إلى فرقة «${target.name}»!` });
}

async function handleSquadLeave(env, player) {
  const sid = String(player.squadId || '');
  if (!sid) return jsonResponse({ ok: true, message: 'لست منضماً إلى أي فرقة.' });
  await fbDelete(env, `arena_world/squads/${sid}/members/${player.phone}`);
  await fbPatch(env, `arena_world/players/${player.phone}`, { squadId: '' });
  return jsonResponse({ ok: true, message: 'تمت مغادرة الفرقة بنجاح.' });
}
// ============================================================================
// الدفعة 7 (v91): صحة النظام والتشخيص + مراجعة الأنماط المشبوهة (Anti-Cheat Telemetry)
// ============================================================================
async function handleAdminSystemHealth(env, config) {
  const t0 = Date.now();
  let fbOk = false;
  let fbLatencyMs = 0;
  let playersCount = 0;
  let activeSessionsCount = 0;
  let voiceCachedCount = 0;
  let lastVoiceErr = '';

  try {
    const [playersMap, voiceIdx, voiceSt, sesMap] = await Promise.all([
      fbGet(env, 'arena_world/players'),
      fbGet(env, 'arena_world/voice_cache_index'),
      fbGet(env, 'arena_world/voice_auto_state'),
      fbGet(env, 'arena_world/sessions')
    ]);
    fbLatencyMs = Date.now() - t0;
    fbOk = true;
    if (playersMap && typeof playersMap === 'object') {
      playersCount = Object.values(playersMap).filter((p) => p && typeof p === 'object').length;
    }
    if (voiceIdx && typeof voiceIdx === 'object') {
      voiceCachedCount = Object.values(voiceIdx).filter(Boolean).length;
    }
    if (voiceSt && typeof voiceSt === 'object') {
      voiceCachedCount = Math.min(108, Math.max(voiceCachedCount, Number(voiceSt.totalCachedReal || voiceSt.totalGenerated || 0)));
      lastVoiceErr = String(voiceSt.lastError || '');
    }
    if (sesMap && typeof sesMap === 'object') {
      const now = Date.now();
      activeSessionsCount = Object.values(sesMap).filter((s) => s && !s.consumed && Number(s.expiresAt || 0) > now).length;
    }
  } catch (err) {
    fbLatencyMs = Date.now() - t0;
    lastVoiceErr = String((err && err.message) || 'FIREBASE_ERR');
  }

  const hasGeminiKey = Boolean(
    (env && String(env.GEMINI_API_KEY || '').trim()) ||
    (env && String(env.GEMINI_API_KEY_TOEER || '').trim()) ||
    (env && String(env.GOOGLE_API_KEY || '').trim())
  );

  return jsonResponse({
    ok: true,
    health: {
      checkedAt: Date.now(),
      workerVersion: 'v4.2.0',
      firebaseConnected: fbOk,
      firebaseLatencyMs: fbLatencyMs,
      geminiKeyConfigured: hasGeminiKey,
      voiceCachedCount,
      voiceQueueSize: 108,
      playersCount,
      activeSessionsCount,
      guardianMaxOverPct: Math.min(100, Math.max(5, Math.floor(Number((config && config.guardianMaxOverPct) || 15)))),
      killSwitch: Boolean(config && config.killSwitch),
      lastError: lastVoiceErr
    }
  });
}


async function handleAdminAuditList(env, config) {
  const [auditRaw, telemRaw] = await Promise.all([
    fbGet(env, 'arena_world/admin_audit_log'),
    fbGet(env, 'arena_world/telemetry_review')
  ]);
  const logs = Object.entries(auditRaw || {})
    .map(([id, v]) => ({ id, ...(v || {}) }))
    .sort((a, b) => Number(b.at || 0) - Number(a.at || 0))
    .slice(0, 40);
  const telemetry = Object.entries(telemRaw || {})
    .map(([id, v]) => ({ id, ...(v || {}) }))
    .filter((t) => !t.status || t.status === 'pending')
    .sort((a, b) => Number(b.at || b.createdAt || 0) - Number(a.at || a.createdAt || 0))
    .slice(0, 30);
  return jsonResponse({
    ok: true,
    logs,
    telemetry,
    appRelease: (config && config.appRelease) || { versionCode: 135, versionName: '2.8.0', apkUrl: '', changelog: '', forceUpdate: false }
  });
}

async function handleAdminTelemetryResolve(env, body) {
  const reviewId = String((body && body.reviewId) || '').trim();
  const action = String((body && body.action) || 'dismiss').trim(); // dismiss | freeze
  if (!reviewId) return jsonResponse({ code: 'ERR_PARAM', message: 'معرّف المراجعة مطلوب.' }, 400);
  const item = await fbGet(env, `arena_world/telemetry_review/${reviewId}`);
  if (!item) return jsonResponse({ code: 'ERR_404', message: 'السجل غير موجود.' }, 404);

  if (action === 'freeze' && item.phone) {
    await fbPatch(env, `arena_world/players/${item.phone}`, { frozen: true, antiCheatFlags: 1 });
    await fbPatch(env, `arena_world/telemetry_review/${reviewId}`, { status: 'frozen', resolvedAt: Date.now() });
    await logAdminAudit(env, 'TELEMETRY_FREEZE', item.phone, `تجميد حساب من مراجعة الأنماط المشبوهة (نتيجة ${item.score})`);
    return jsonResponse({ ok: true, message: `🔒 تم تجميد الحساب (${item.phone}) وتوثيق المراجعة.` });
  }

  await fbPatch(env, `arena_world/telemetry_review/${reviewId}`, { status: 'dismissed', resolvedAt: Date.now() });
  await logAdminAudit(env, 'TELEMETRY_DISMISS', item.phone || reviewId, `اعتماد سلامة الجولة (${item.score} نقطة)`);
  return jsonResponse({ ok: true, message: '✅ تم إغلاق التنبيه واعتماد سلامة الجولة.' });
}
// ============================================================================
// الدفعة v92: معاينة وتجريب جميع أصوات الشخصيات (108 صوت) للإدارة واللاعب
// ============================================================================
async function handleAdminVoicePreview(env, body) {
  const charKey = String((body && body.characterId) || 'hero_kael').replace(/[^a-zA-Z0-9_-]/g, '');
  const cueKey = String((body && body.cue) || 'welcome').replace(/[^a-zA-Z0-9_-]/g, '');
  const generateIfMissing = Boolean(body && body.generateIfMissing);
  const customText = String((body && body.text) || '');
  const cachePath = `arena_world/voice_cache/${charKey}/${cueKey}`;

  const existing = await fbGet(env, cachePath);
  if (existing && existing.audioBase64) {
    await fbPatch(env, 'arena_world/voice_cache_index', { [`${charKey}__${cueKey}`]: 1 }).catch(() => {});
    return jsonResponse({
      ok: true,
      cached: true,
      characterId: charKey,
      cue: cueKey,
      text: existing.text || buildVoiceLineText(charKey, cueKey, customText),
      mimeType: existing.mimeType || 'audio/L16;rate=24000',
      audioBase64: existing.audioBase64
    });
  }

  if (!generateIfMissing) {
    return jsonResponse({
      ok: false,
      notCached: true,
      characterId: charKey,
      cue: cueKey,
      message: 'هذا الصوت غير مولّد في السحابة بعد — اضغط «توليد صوت محدد» أو «تشغيل دفعة» أولاً.'
    }, 200);
  }

  const res = await generateAndStoreVoiceClip(env, charKey, cueKey, customText);
  if (!res || !res.ok) {
    return jsonResponse({ ok: false, code: (res && res.code) || 'ERR_VOICE', message: (res && res.message) || 'تعذر توليد الصوت' }, 200);
  }
  return jsonResponse({
    ok: true,
    cached: Boolean(res.cached),
    characterId: res.characterId,
    cue: res.cue,
    text: res.text,
    mimeType: res.mimeType || 'audio/L16;rate=24000',
    audioBase64: res.audioBase64
  });
}

async function handleAdminVoiceList(env) {
  const [indexRaw, queue] = await Promise.all([
    fbGet(env, 'arena_world/voice_cache_index'),
    Promise.resolve(buildProposedVoiceQueue())
  ]);
  const idxMap = (indexRaw && typeof indexRaw === 'object') ? indexRaw : {};
  const items = queue.map((q) => {
    const key = `${q.characterId}__${q.cue}`;
    return {
      characterId: q.characterId,
      cue: q.cue,
      text: q.text,
      cached: Boolean(idxMap[key])
    };
  });
  const totalCached = items.filter((x) => x.cached).length;
  return jsonResponse({ ok: true, totalCached, totalQueueSize: items.length, items });
}
// ============================================================================
// الدفعة v96: التحقق من تحديثات تطبيق الأندرويد (APK In-App Updater)
// ============================================================================
async function handlePublicAppVersion(env, config) {
  const ar = (config && config.appRelease && typeof config.appRelease === 'object') ? config.appRelease : {};
  return jsonResponse({
    ok: true,
    versionCode: Math.max(1, Math.floor(Number(ar.versionCode || 96))),
    versionName: String(ar.versionName || '1.0.0'),
    apkUrl: String(ar.apkUrl || ''),
    changelog: String(ar.changelog || 'تحسينات في الأداء والرسوميات وتجربة اللعب.'),
    forceUpdate: Boolean(ar.forceUpdate),
    updatedAt: Number(ar.updatedAt || 0)
  });
}
