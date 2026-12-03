/**
 * Moaath Arena World - Cloudflare Worker (Upgraded Shop + SYP Bridge + Safe CORS)
 * المسار في GitHub (مستودع moaath-arena): worker/arena_worker.js
 * السياسة الأمنية: 0% ذكاء اصطناعي في المال أو النقاط أو التحويلات أو شام كاش.
 */

const ALLOWED_CASHOUT_TIERS = [100, 200, 500, 1000];
const CASHOUT_AUDIT_DELAY_MS = 60 * 60 * 1000;
const ROLLING_LEDGER_DAYS = 7;
const ADMIN_EMAIL = '0965461504@moaath.store';
const WEEKLY_GAMES = ['tower_match', 'hill_drive', 'cyber_shooter'];
const WEEKLY_GAME_TITLES = {
  tower_match: 'برج التحدي اللانهائي',
  hill_drive: 'قيادة التلال 2D',
  cyber_shooter: 'ميجا شوتر 2D'
};
// التوزيع العادل والمستدام (v2.3.1): 20% للإدارة + 80% جوائز لأفضل 7 متأهلين (34% + 18% + 12% + 6% + 4.5% + 3% + 2.5% = 80%)
const WEEKLY_ADMIN_PCT = 0.20;
const WEEKLY_RANK_SPLITS = [0.34, 0.18, 0.12, 0.06, 0.045, 0.03, 0.025];
const WEEKLY_DEFAULT_ENTRY_FEE = 5;
const WEEKLY_MIN_QUALIFYING_RUNS = 3;
const WEEKLY_ANTISNIPE_WINDOW_MS = 10 * 60 * 1000;
const WEEKLY_ANTISNIPE_EXTEND_MS = 5 * 60 * 1000;
const WEEKLY_ANTISNIPE_MAX_EXT = 3;
const WEEKLY_SETTLEMENT_GRACE_MS = 10 * 60 * 1000;


const BASIC_CHARS = ['buddy', 'lolo', 'noor', 'chef', 'pastry', 'athlete', 'sheikh', 'saver', 'homemaker'];
const VIP_CHARS = ['coach_sakhr', 'grand_chef', 'princess_layla', 'butler_farid', 'friend_fadi', 'anime_zain', 'anime_ryu', 'anime_ritaj', 'friend_saad'];

const SHOP_PRICES = {
  shield_1: { price: 8, type: 'tactical', name: 'درع الحماية' },
  fuel_boost: { price: 6, type: 'tactical', name: 'خزان وقود إضافي' },
  double_xp: { price: 6, type: 'tactical', name: 'مضاعف XP' },
  tower_bomb: { price: 5, type: 'tactical', name: 'قنبلة البرج (3×3)' },
  tower_row: { price: 4, type: 'tactical', name: 'مدفع الصف الخارق' },
  tower_wildcard: { price: 10, type: 'tactical', name: 'جوكر البداية' },
  extra_hp: { price: 8, type: 'tactical', name: 'قلب إضافي (+1 HP)' },
  fuel_magnet: { price: 6, type: 'tactical', name: 'مغناطيس الوقود' },
  streak_shield: { price: 15, type: 'passive', name: 'حماية السلسلة' },
  bundle_starter: { price: 25, type: 'bundle', name: 'باقة المنطلق', grants: { shield_1: 2, fuel_boost: 2, tower_bomb: 1 } },
  arena_pass: { price: 22, type: 'pass', name: 'تذكرة الساحة (5 جولات)', grants: { arena_pass: 5 } },
  frame_gold: { price: 0, reqXp: 2500, type: 'cosmetic', name: 'الإطار الملكي الذهبي' },
  frame_cyber: { price: 0, reqXp: 6000, type: 'cosmetic', name: 'إطار سايبر الماسي' }
};


const DEFAULT_FRAMES_CATALOG = [
  { id: 'frame_01_steel', level: 1, name: 'إطار المبتدئ الفولاذي', file: './assets/frames/frame_01_steel.png', rarity: 'common', anim: 'anim-pulse-soft', price: 15, reqXp: 500 },
  { id: 'frame_02_bronze', level: 2, name: 'إطار البرونز العتيق', file: './assets/frames/frame_02_bronze.png', rarity: 'common', anim: 'anim-pulse-soft', price: 20, reqXp: 1200 },
  { id: 'frame_03_silver', level: 3, name: 'إطار الفضة اللامعة', file: './assets/frames/frame_03_silver.png', rarity: 'common', anim: 'anim-shine', price: 25, reqXp: 2200 },
  { id: 'frame_04_neon_blue', level: 4, name: 'إطار النيون السماوي', file: './assets/frames/frame_04_neon_blue.png', rarity: 'rare', anim: 'anim-neon', price: 30, reqXp: 0 },
  { id: 'frame_05_emerald', level: 5, name: 'إطار الزمرد الحيوي', file: './assets/frames/frame_05_emerald.png', rarity: 'rare', anim: 'anim-shine', price: 35, reqXp: 3800 },
  { id: 'frame_06_flame', level: 6, name: 'إطار اللهب البركاني', file: './assets/frames/frame_06_flame.png', rarity: 'rare', anim: 'anim-flame', price: 45, reqXp: 0 },
  { id: 'frame_07_frost', level: 7, name: 'إطار الجليد الكريستالي', file: './assets/frames/frame_07_frost.png', rarity: 'rare', anim: 'anim-neon', price: 50, reqXp: 5500 },
  { id: 'frame_08_lightning', level: 8, name: 'إطار الصاعقة الذهبية', file: './assets/frames/frame_08_lightning.png', rarity: 'epic', anim: 'anim-electric', price: 60, reqXp: 0 },
  { id: 'frame_09_amethyst', level: 9, name: 'إطار الأرجوان الغامض', file: './assets/frames/frame_09_amethyst.png', rarity: 'epic', anim: 'anim-aura', price: 70, reqXp: 8000 },
  { id: 'frame_10_gold_crown', level: 10, name: 'إطار التاج الذهبي', file: './assets/frames/frame_10_gold_crown.png', rarity: 'epic', anim: 'anim-royal', price: 85, reqXp: 0 },
  { id: 'frame_11_cyber_diamond', level: 11, name: 'إطار سايبر الماسي', file: './assets/frames/frame_11_cyber_diamond.png', rarity: 'legendary', anim: 'anim-neon', price: 95, reqXp: 0 },
  { id: 'frame_12_phoenix', level: 12, name: 'إطار أجنحة العنقاء', file: './assets/frames/frame_12_phoenix.png', rarity: 'legendary', anim: 'anim-flame', price: 110, reqXp: 11000 },
  { id: 'frame_13_dragon', level: 13, name: 'إطار التنين الأسطوري', file: './assets/frames/frame_13_dragon.png', rarity: 'legendary', anim: 'anim-aura', price: 125, reqXp: 0 },
  { id: 'frame_14_galaxy', level: 14, name: 'إطار المجرة الكونية', file: './assets/frames/frame_14_galaxy.png', rarity: 'mythic', anim: 'anim-galaxy', price: 140, reqXp: 15000 },
  { id: 'frame_15_emperor', level: 15, name: 'إطار إمبراطور أبراج السندان', file: './assets/frames/frame_15_emperor.png', rarity: 'mythic', anim: 'anim-emperor', price: 150, reqXp: 0 }
];

function getEffectiveFramesCatalog(config) {
  const overrides = (config && config.frameOverrides) || {};
  return DEFAULT_FRAMES_CATALOG.map((f) => {
    const ov = overrides[f.id] || {};
    return {
      ...f,
      price: ov.price !== undefined ? Math.max(0, Number(ov.price)) : f.price,
      reqXp: ov.reqXp !== undefined ? Math.max(0, Number(ov.reqXp)) : f.reqXp
    };
  });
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
    const storeUser = await fbGet(env, `users/${c.phone}`);
    const currentUsd = Number((storeUser && storeUser.prepaidBalanceUSD) || 0);
    const newUsd = Number((currentUsd + Number(c.usdAmount)).toFixed(4));
    await fbPatch(env, `users/${c.phone}`, { prepaidBalanceUSD: newUsd });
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
  crate_basic:     { id: 'crate_basic',     name: 'صندوق الاستفزاز العادي',   price: 25,  rarity: 'common',    emoji: '📦', img: './assets/tower_match/crates/crate_basic.png' },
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

// v2.3.1 Security Shield: 0% Referral on Deposits (closes Deposit+Withdraw farming!)
// Adds 1x Gameplay Wager Requirement on all deposited coins.
async function creditReferralFromApprovedTopup(env, player, addedCoins, sourceTxId) {
  const amt = Math.max(0, Math.floor(Number(addedCoins || 0)));
  if (!player || !player.phone || amt <= 0) return;
  const nextReqWager = Number(player.requiredWagerPts || 0) + amt;
  player.requiredWagerPts = nextReqWager;
  await fbPatch(env, `arena_world/players/${player.phone}`, { requiredWagerPts: nextReqWager });
}

// v2.3.1: 2.5% Referral Revenue Share strictly on ACTUAL GAMEPLAY SPEND (deducted from platform margin!)
async function creditReferralFromGameplaySpend(env, player, spentPts, sourceTxId) {
  const spent = Math.max(0, Number(spentPts || 0));
  if (!player || !player.phone || spent <= 0) return;

  // Reduce 1x deposit wager requirement on every real gameplay spend
  if (Number(player.requiredWagerPts || 0) > 0) {
    const nextWager = Math.max(0, Number(player.requiredWagerPts || 0) - spent);
    player.requiredWagerPts = nextWager;
    await fbPatch(env, `arena_world/players/${player.phone}`, { requiredWagerPts: nextWager });
  }

  const refPhone = player.referredBy ? String(player.referredBy) : '';
  if (!refPhone || refPhone === String(player.phone)) return;

  const referrer = await fbGet(env, `arena_world/players/${refPhone}`);
  if (!referrer || referrer.frozen) return;
  // Block self-referral via matching device or ShamCash ID
  if (player.lastDeviceId && referrer.lastDeviceId && player.lastDeviceId === referrer.lastDeviceId) return;
  if (player.lastShamCashId && referrer.lastShamCashId && player.lastShamCashId === referrer.lastShamCashId) return;

  const acc = Number(player.refSpendAccPts || 0) + (spent * 0.025);
  const payout = Math.floor(acc);
  const remAcc = Number((acc - payout).toFixed(4));
  player.refSpendAccPts = remAcc;
  await fbPatch(env, `arena_world/players/${player.phone}`, { refSpendAccPts: remAcc });

  if (payout < 1) return;

  const now = Date.now();
  await updatePlayerBalance(env, referrer, payout, {
    txId: `refplay_${sourceTxId}`, type: 'referral_gameplay_2_5pct', delta: payout, fromPhone: player.phone, at: now
  });
  const stats = referrer.referralStats || {};
  await fbPatch(env, `arena_world/players/${refPhone}/referralStats`, {
    totalEarnedPts: Number(stats.totalEarnedPts || 0) + payout,
    totalCount: Number(stats.totalCount || 0)
  });
  const admStats = (await fbGet(env, 'arena_world/admin_stats')) || {};
  await fbPatch(env, 'arena_world/admin_stats', {
    referralPaidPts: Number(admStats.referralPaidPts || 0) + payout
  });
  await pushPlayerNotification(env, refPhone, {
    kind: 'referral_bonus',
    title: '🎁 عمولة إحالة من اللعب الفعلي (2.5%)!',
    body: `ربحت +${payout} عملة السندان من نشاط أصدقائك المدعوين داخل الجولات.`
  });
}

async function releasePendingReferralIfEligible(env, player) {
  // Legacy pending deposit bonuses are no longer minted; keep clean zero state
  if (Number(player.pendingRefBonusPts || 0) > 0) {
    await fbPatch(env, `arena_world/players/${player.phone}`, { pendingRefBonusPts: 0 });
  }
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

export default {
  async fetch(request, env) {
    try {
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
        return jsonResponse({ ok: true, hasUrl, hasSecret, fbTest, version: '2.3.1', weekly_top3_transparent: true, anti_snipe_overtime: true, gameplay_referral_v2: true });
      }

      if (request.method !== 'POST') return jsonResponse({ code: 'ERR_METHOD', message: 'POST only' }, 405);

      if (!env.FIREBASE_DB_URL || !env.FIREBASE_DB_SECRET) {
        return jsonResponse({
          code: 'ERR_ENV_MISSING',
          message: 'متغيرات Firebase السرية (FIREBASE_DB_URL أو FIREBASE_DB_SECRET) غير مضبوطة بالاسم الصحيح في Cloudflare.'
        }, 500);
      }

      const body = await request.json().catch(() => ({}));
      const config = (await fbGet(env, 'arena_world/config')) || {};

      // أ) نقاط نهاية الإدارة
      if (url.pathname.startsWith('/admin/')) {
        const storeAuth = await verifyStoreFirebaseToken(env, request);
        if (!storeAuth.ok || !storeAuth.isAdmin) {
          return jsonResponse({ code: 'ERR_ADMIN_ONLY', message: `صلاحية الإدارة مطلوبة. [${storeAuth.reason || 'NOT_ADMIN'}]` }, 403);
        }
        switch (url.pathname) {
          case '/admin/dashboard':
            return handleAdminDashboard(env, config);
          case '/admin/config':
            return handleAdminUpdateConfig(env, body);
          case '/admin/cashout/resolve':
            return handleAdminResolveCashout(env, body);
          case '/admin/player/unfreeze':
            return handleAdminUnfreeze(env, body);
          case '/admin/weekly/config':
            return handleAdminWeeklyConfig(env, body);
          case '/admin/weekly/settle':
            return handleAdminWeeklySettle(env, body);
          case '/admin/frames/config':
            return handleAdminFramesConfig(env, body);
          case '/admin/frames/bulk':
            return handleAdminFramesBulk(env, body, config);
          case '/admin/broadcast':
            return handleAdminBroadcast(env, body);
          case '/admin/player/trust':
            return handleAdminPlayerTrust(env, body);
          case '/admin/topup/resolve':
            return handleAdminResolveTopup(env, body);
          case '/admin/records/reset':
            return handleAdminResetRecord(env, body);
          case '/admin/event/config':
            return handleAdminEventConfig(env, body);
          case '/admin/event/settle':
            return handleAdminEventSettle(env);
          default:
            return jsonResponse({ code: 'ERR_404', message: 'مسار إدارة غير موجود' }, 404);
        }
      }

      if (config.killSwitch === true) {
        return jsonResponse({ maintenance: true, message: 'قيد التطوير' }, 503);
      }

      // ب-0) نقطة معاينة عامة لشاشة الدخول الأول (الجوائز الأسبوعية الحية)
      if (url.pathname === '/public/preview') {
        return handlePublicPreview(env, config);
      }

      // ب) نقاط نهاية جسر متجر معاذ
      if (url.pathname === '/bridge/store-info') {
        const storeAuth = await verifyStoreFirebaseToken(env, request);
        if (!storeAuth.ok) return jsonResponse({ code: 'ERR_STORE_AUTH', message: `الرجاء تسجيل الدخول في متجر معاذ أولاً. [${storeAuth.reason}]` }, 401);
        return handleBridgeStoreInfo(env, storeAuth, config);
      }

      if (url.pathname === '/bridge/generate-bind-key') {
        const storeAuth = await verifyStoreFirebaseToken(env, request);
        if (!storeAuth.ok) return jsonResponse({ code: 'ERR_STORE_AUTH', message: `الرجاء تسجيل الدخول في متجر معاذ أولاً. [${storeAuth.reason}]` }, 401);
        return handleGenerateBindKey(env, storeAuth);
      }

      if (url.pathname === '/bridge/store-to-arena') {
        const storeAuth = await verifyStoreFirebaseToken(env, request);
        if (!storeAuth.ok) return jsonResponse({ code: 'ERR_STORE_AUTH', message: `الرجاء تسجيل الدخول في متجر معاذ أولاً. [${storeAuth.reason}]` }, 401);
        return handleStoreToArenaTransfer(env, storeAuth, body, config);
      }

      // ج) نقاط نهاية تطبيق عالم التحديات (Arena PWA)
      if (url.pathname === '/auth/bind') {
        return handleBindDevice(env, body, config);
      }
      if (url.pathname === '/auth/register-shared') {
        return handleSharedRegister(env, body, config);
      }
      if (url.pathname === '/auth/login-shared') {
        return handleSharedLogin(env, body, config);
      }

      const authHeader = request.headers.get('Authorization') || '';
      const token = authHeader.replace('Bearer ', '');
      const player = await verifyDeviceToken(env, token);
      if (!player) return jsonResponse({ code: 'ERR_AUTH_01', message: 'جلسة غير صالحة، أعد ربط الجهاز.' }, 401);
      if (player.frozen) return jsonResponse({ code: 'ERR_FROZEN', message: 'الحساب مجمد للمراجعة الأمنية.' }, 403);

      switch (url.pathname) {
        case '/player/profile':
          return handleProfile(env, player, config);
        case '/character/select':
          return handleSelectCharacter(env, player, body);
        case '/shop/buy':
          return handleShopBuy(env, player, body, config);
        case '/cosmetic/equip':
          return handleEquipCosmetic(env, player, body);
        case '/session/start':
          return handleSessionStart(env, player, body, config);
        case '/session/submit':
          return handleSessionSubmit(env, player, body, config);
        case '/weekly/status':
          return handleWeeklyStatus(env, player);
        case '/pvp/list':
          return handlePvpList(env, player, body);
        case '/pvp/bounty-leaders':
          return handlePvpBountyLeaders(env);
        case '/pvp/cancel':
          return handlePvpCancel(env, player, body);
        case '/pvp/prestige/equip':
          return handleEquipPvpPrestige(env, player, body);
        case '/pvp/create':
          return handlePvpCreate(env, player, body, config);
        case '/pvp/join':
          return handlePvpJoin(env, player, body, config);
        case '/bridge/cashout':
          return handleCashoutRequest(env, player, body, config);
        case '/bridge/shamcash-topup-request':
          return handleShamCashTopupRequest(env, player, body, config);
        case '/tower/streak/claim':
          return handleTowerStreakClaim(env, player);
        case '/tower/cosmetic/equip':
          return handleTowerCosmeticEquip(env, player, body);
        case '/tower/taunt/open-crate':
          return handleOpenTauntCrate(env, player, body);
        case '/tower/taunt/equip':
          return handleEquipTaunt(env, player, body);
        case '/tower/taunt/send':
          return handleSendTaunt(env, player, body);
        case '/player/notifications/read':
          return handleReadNotifications(env, player);
        case '/event/status':
          return handleEventStatus(env, player);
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

async function verifyStoreFirebaseToken(env, request) {
  const authHeader = request.headers.get('Authorization') || '';
  const idToken = authHeader.replace('Bearer ', '').trim();
  if (!idToken) return { ok: false, reason: 'NO_TOKEN_SENT' };
  if (idToken.split('.').length !== 3) return { ok: false, reason: 'BAD_TOKEN_FORMAT' };

  try {
    const baseUrl = normalizeDbUrl(env.FIREBASE_DB_URL);
    const checkRes = await fetch(`${baseUrl}/missingRequests.json?auth=${encodeURIComponent(idToken)}&shallow=true`);
    if (!checkRes.ok) return { ok: false, reason: `FB_AUTH_HTTP_${checkRes.status}` };

    const base64Url = idToken.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
    const payload = JSON.parse(atob(padded));
    const email = (payload.email || '').toLowerCase();
    if (!email) return { ok: false, reason: 'NO_EMAIL_IN_TOKEN' };
    if (!email.endsWith('@moaath.store')) return { ok: false, reason: `WRONG_DOMAIN_${email}` };

    const phone = email.split('@')[0];
    const isAdmin = email === ADMIN_EMAIL;
    return { ok: true, phone, email, isAdmin };
  } catch (e) {
    return { ok: false, reason: `EX_${e.message || 'ERR'}` };
  }
}

async function handleGenerateBindKey(env, { phone }) {
  const storeUser = await fbGet(env, `users/${phone}`);
  const displayName = (storeUser && (storeUser.name || storeUser.displayName)) || `زبون ${phone.slice(-4)}`;
  const randPart = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  const bindKey = `MTH-${randPart()}-${randPart()}`;

  await fbPatch(env, `arena_world/bind_keys/${bindKey}`, {
    phone, displayName, used: false, createdAt: Date.now()
  });

  return jsonResponse({ ok: true, bindKey, displayName });
}

async function handleStoreToArenaTransfer(env, { phone }, { sypAmount, usdAmount, idempotencyKey }, config) {
  const sypRate = Number(config.usdToSypRate || config.sypPerUsd || 150);
  const syp = sypAmount !== undefined
    ? Number(sypAmount)
    : Math.round(Number(usdAmount || 0) * sypRate);

  if (!syp || syp <= 0 || syp > 50000000) {
    return jsonResponse({ code: 'ERR_AMT', message: 'مبلغ الشحن بالليرة السورية غير صالح.' }, 400);
  }
  if (!idempotencyKey || idempotencyKey.length < 8) {
    return jsonResponse({ code: 'ERR_IDEM', message: 'مفتاح منع التكرار مفقود.' }, 400);
  }

  const existingTx = await fbGet(env, `arena_world/bridge_transfers/${idempotencyKey}`);
  if (existingTx) return jsonResponse({ code: 'ERR_DUP_TX', message: 'تم تنفيذ هذه العملية مسبقاً.' }, 409);

  const storeUser = await fbGet(env, `users/${phone}`);
  const currentUsd = Number((storeUser && storeUser.prepaidBalanceUSD) || 0);
  const usdEquivalent = Number((syp / sypRate).toFixed(4));

  if (currentUsd < usdEquivalent) {
    const availableSyp = Math.floor(currentUsd * sypRate);
    return jsonResponse({
      code: 'ERR_STORE_FUNDS',
      message: `رصيدك في محفظة المتجر غير كافٍ (${availableSyp.toLocaleString('ar-SY')} ل.س تقريباً).`
    }, 400);
  }

  const coinBuyRateSYP = Number(config.buyRateSYP || 1);
  const coinToUsdRate = Number(config.coinToUsdRate || 0.01);
  const coinsToAdd = coinBuyRateSYP > 0
    ? Math.floor(syp / coinBuyRateSYP)
    : Math.floor(usdEquivalent / coinToUsdRate);

  if (coinsToAdd <= 0) {
    return jsonResponse({ code: 'ERR_RATE', message: 'المبلغ أقل من قيمة عملة واحدة أو سعر الصرف غير مضبوط.' }, 400);
  }

  const now = Date.now();
  const newStoreUsd = Number(Math.max(0, currentUsd - usdEquivalent).toFixed(4));

  await fbPatch(env, `arena_world/bridge_transfers/${idempotencyKey}`, {
    phone, direction: 'store_to_arena', sypAmount: syp, usdEquivalent, pts: coinsToAdd, status: 'processing', createdAt: now
  });
  await fbPatch(env, `users/${phone}`, { prepaidBalanceUSD: newStoreUsd });

  let player = await fbGet(env, `arena_world/players/${phone}`);
  if (!player) {
    player = {
      phone,
      displayName: (storeUser && (storeUser.name || storeUser.displayName)) || `زبون ${phone.slice(-4)}`,
      activeCharacterId: 'buddy', activeFrame: '', points: 0, verifiedCheckpointBalance: 0,
      xp: 0, wins: 0, losses: 0, winStreak: 0, recordsBroken: 0,
      inventory: {}, cosmetics: {}, shopHistory: [], frozen: false, antiCheatFlags: 0
    };
    await fbPatch(env, `arena_world/players/${phone}`, player);
  }

  await updatePlayerBalance(env, player, coinsToAdd, { txId: idempotencyKey, type: 'store_topup_syp', delta: coinsToAdd, at: now });
  await creditReferralFromApprovedTopup(env, player, coinsToAdd, idempotencyKey);
  await fbPatch(env, `arena_world/bridge_transfers/${idempotencyKey}`, { status: 'completed', completedAt: Date.now() });

  return jsonResponse({
    ok: true, addedCoins: coinsToAdd, sypAmount: syp, newArenaBalance: player.points,
    newStoreSyp: Math.floor(newStoreUsd * sypRate),
    message: `تم تحويل ${syp.toLocaleString('ar-SY')} ل.س إلى ${coinsToAdd} عملة السندان بنجاح!`
  });
}

async function handleAdminDashboard(env, config) {
  await processDueAutoCashouts(env, config);
  const [cashouts, topups, alerts, players, adminStats] = await Promise.all([
    fbGet(env, 'arena_world/pending_cashouts'),
    fbGet(env, 'arena_world/pending_topups'),
    fbGet(env, 'arena_world/admin_alerts'),
    fbGet(env, 'arena_world/players'),
    fbGet(env, 'arena_world/admin_stats')
  ]);
  const pendingTopups = topups
    ? Object.entries(topups).map(([txId, v]) => ({ txId, ...v })).filter((t) => t.status === 'pending').sort((a, b) => a.createdAt - b.createdAt)
    : [];

  const pendingCashouts = cashouts
    ? Object.entries(cashouts).map(([txId, v]) => ({ txId, ...v })).filter((c) => c.status === 'pending_audit').sort((a, b) => a.createdAt - b.createdAt)
    : [];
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
      coinToUsdRate: Number(config.coinToUsdRate || (1 / Number(config.usdToSypRate || 150))),
      buyRateSYP: Number(config.buyRateSYP || 1),
      cashoutRateSYP: Number(config.cashoutRateSYP || 1),
      usdToSypRate: Number(config.usdToSypRate || 150),
      recordEntryCostPts: Number(config.recordEntryCostPts || 10),
      dynamicBoostEnabled: config.dynamicBoostEnabled !== false,
      dynamicBoostStepPts: Number(config.dynamicBoostStepPts || 100),
      dynamicBoostPctPerStep: Number(config.dynamicBoostPctPerStep || 8),
      dynamicBoostMaxPct: Number(config.dynamicBoostMaxPct || 80),
      recordDynamicBoostPct: 0,
      autoRolloverWeekly: config.autoRolloverWeekly !== false,
      autoCashoutEnabled: Boolean(config.autoCashoutEnabled),
      autoCashoutMaxPts: Number(config.autoCashoutMaxPts || 200),
      autoCashoutMinWins: Number(config.autoCashoutMinWins || 3),
      minTopupSYP: Number(config.minTopupSYP || 100),
      shamCashCashoutEnabled: Boolean(config.shamCashCashoutEnabled),
      shamCashTopupEnabled: Boolean(config.shamCashTopupEnabled),
      adminShamCashId: String(config.adminShamCashId || ''),
      adminWhatsApp: String(config.adminWhatsApp || '963965461504'),
      broadcast: getActiveBroadcast(config)
    },
    adminProfit: (() => {
      const totalPts = Number((adminStats && adminStats.totalRevenuePts) || 0);
      const buySyp = Number(config.buyRateSYP || 1);
      const sypRate = Math.max(1, Number(config.usdToSypRate || 150));
      const totalSyp = Math.round(totalPts * buySyp);
      const totalUsd = Number((totalSyp / sypRate).toFixed(2));
      return { totalPts, totalUsd, totalSyp, referralPaidPts: Number((adminStats && adminStats.referralPaidPts) || 0), bySource: (adminStats && adminStats.bySource) || {} };
    })(),
    pendingCashouts, pendingTopups, recentAlerts, frozenPlayers,
    weeklyTournaments: await getAllWeeklySummaries(env),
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
    const sypUsd = Math.max(1, Number(body.usdToSypRate || 150));
    updates.coinToUsdRate = Number((updates.cashoutRateSYP / sypUsd).toFixed(6));
  }
  if (body.usdToSypRate !== undefined) updates.usdToSypRate = Math.max(100, Number(body.usdToSypRate));
  if (body.recordEntryCostPts !== undefined) updates.recordEntryCostPts = Math.max(1, Math.floor(Number(body.recordEntryCostPts)));
  if (typeof body.autoRolloverWeekly === 'boolean') updates.autoRolloverWeekly = body.autoRolloverWeekly;
  if (typeof body.autoCashoutEnabled === 'boolean') updates.autoCashoutEnabled = body.autoCashoutEnabled;
  if (body.autoCashoutMaxPts !== undefined) updates.autoCashoutMaxPts = Math.max(100, Math.min(1000, Math.floor(Number(body.autoCashoutMaxPts))));
  if (body.autoCashoutMinWins !== undefined) updates.autoCashoutMinWins = Math.max(0, Math.floor(Number(body.autoCashoutMinWins)));
  if (typeof body.dynamicBoostEnabled === 'boolean') updates.dynamicBoostEnabled = body.dynamicBoostEnabled;
  if (body.dynamicBoostStepPts !== undefined) updates.dynamicBoostStepPts = Math.max(10, Math.floor(Number(body.dynamicBoostStepPts)));
  if (body.dynamicBoostPctPerStep !== undefined) updates.dynamicBoostPctPerStep = Math.max(0, Math.min(50, Number(body.dynamicBoostPctPerStep)));
  if (body.dynamicBoostMaxPct !== undefined) updates.dynamicBoostMaxPct = Math.max(0, Math.min(150, Number(body.dynamicBoostMaxPct)));
  await fbPatch(env, 'arena_world/config', updates);
  return jsonResponse({ ok: true, message: 'تم حفظ إعدادات أبراج السندان بنجاح.' });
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
      return jsonResponse({ ok: true, message: `✅ تم اعتماد سحب شام كاش (${Number(cashout.sypAmount || cashout.pts).toLocaleString()} ل.س) للمعرّف ${cashout.shamCashId || ''}.` });
    }
    const storeUser = await fbGet(env, `users/${cashout.phone}`);
    const currentUsd = Number((storeUser && storeUser.prepaidBalanceUSD) || 0);
    const newUsd = Number((currentUsd + Number(cashout.usdAmount)).toFixed(4));

    await fbPatch(env, `users/${cashout.phone}`, { prepaidBalanceUSD: newUsd });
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
  const storeUser = await fbGet(env, `users/${phone}`);
  const unlocked = [];
  const now = Date.now();
  if (storeUser && storeUser.vipCharacters) {
    for (const [charId, info] of Object.entries(storeUser.vipCharacters)) {
      if (info === true || (info && (info.permanent === true || Number(info.expiresAt || 0) > now))) unlocked.push(charId);
    }
  }
  return unlocked;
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
      phone: keyData.phone, displayName: keyData.displayName || 'لاعب جديد', activeCharacterId: 'buddy', activeFrame: '',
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

async function handleProfile(env, player, config = {}) {
  const unlockedVips = await getPlayerUnlockedVips(env, player.phone);
  let activeChar = player.activeCharacterId || 'buddy';
  if (VIP_CHARS.includes(activeChar) && !unlockedVips.includes(activeChar)) {
    activeChar = 'buddy';
    await fbPatch(env, `arena_world/players/${player.phone}`, { activeCharacterId: 'buddy' });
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
    points: player.points,
    bonusPoints: Number(player.bonusPoints || 0),
    requiredWagerPts: Number(player.requiredWagerPts || 0),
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
      usdToSypRate: Number(config.usdToSypRate || 150),
      coinToUsdRate: Number(config.coinToUsdRate || (1 / Number(config.usdToSypRate || 150))),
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
      minTopupSYP: Number(config.minTopupSYP || 100),
      shamCashCashoutEnabled: Boolean(config.shamCashCashoutEnabled),
      shamCashTopupEnabled: Boolean(config.shamCashTopupEnabled),
      adminShamCashId: String(config.adminShamCashId || ''),
      adminWhatsApp: String(config.adminWhatsApp || '963965461504'),
      broadcast: getActiveBroadcast(config)
    },
    records
  });
}

async function handleSelectCharacter(env, player, { characterId }) {
  if (!BASIC_CHARS.includes(characterId) && !VIP_CHARS.includes(characterId)) return jsonResponse({ code: 'ERR_CHAR', message: 'شخصية غير معروفة.' }, 400);
  if (VIP_CHARS.includes(characterId)) {
    const unlockedVips = await getPlayerUnlockedVips(env, player.phone);
    if (!unlockedVips.includes(characterId)) return jsonResponse({ code: 'ERR_VIP_LOCKED', message: 'هذه الشخصية مخصصة لـ VIP، يمكنك فتحها من متجر معاذ.' }, 403);
  }
  await fbPatch(env, `arena_world/players/${player.phone}`, { activeCharacterId: characterId });
  return jsonResponse({ ok: true, activeCharacterId: characterId });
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
    // 2) شراء بعملات السندان (أو فتح مبكر) إذا كان له سعر عملات
    if (frameItem.price > 0) {
      let fPrice = frameItem.price;
      if (player.activeCharacterId === 'saver') fPrice = Math.max(1, Math.floor(fPrice * 0.95));
      if (player.points < fPrice) {
        const hintXp = frameItem.reqXp > 0 ? ` أو اجمع ${frameItem.reqXp} XP لفتحه مجاناً.` : '';
        return jsonResponse({ code: 'ERR_FUNDS', message: `رصيدك لا يكفي (${fPrice} عملة)${hintXp}` }, 400);
      }
      const now = Date.now();
      const txId = `frm_${crypto.randomUUID().slice(0, 8)}`;
      await updatePlayerBalance(env, player, -fPrice, { txId, type: `shop_buy_${itemId}`, delta: -fPrice, at: now });
      cosmetics[itemId] = true;
      const history = Array.isArray(player.shopHistory) ? player.shopHistory : [];
      history.unshift({ itemId, name: frameItem.name, price: fPrice, at: now });
      await fbPatch(env, `arena_world/players/${player.phone}`, { cosmetics, activeFrame: itemId, shopHistory: history.slice(0, 5) });
      return jsonResponse({ ok: true, finalPrice: fPrice, message: `👑 مبروك! تم شراء وتفعيل ${frameItem.name} مقابل ${fPrice} عملة!` });
    }
    return jsonResponse({ code: 'ERR_XP_LOW', message: `تحتاج إلى ${frameItem.reqXp} XP لفتح ${frameItem.name}.` }, 400);
  }

  const item = SHOP_PRICES[itemId];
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
  const bonusAvail = Math.max(0, Math.floor(Number(player.bonusPoints || 0)));
  if ((Number(player.points || 0) + bonusAvail) < finalPrice) {
    return jsonResponse({ code: 'ERR_FUNDS', message: 'رصيد عملات السندان غير كافٍ.' }, 400);
  }

  const now = Date.now();
  const txId = `shop_${crypto.randomUUID().slice(0, 8)}`;
  const useBonus = Math.min(bonusAvail, finalPrice);
  const useReal = finalPrice - useBonus;
  if (useBonus > 0) {
    player.bonusPoints = bonusAvail - useBonus;
    await fbPatch(env, `arena_world/players/${player.phone}`, { bonusPoints: player.bonusPoints });
  }
  if (useReal > 0) {
    await updatePlayerBalance(env, player, -useReal, { txId, type: `shop_buy_${itemId}`, delta: -useReal, at: now });
    await creditReferralFromGameplaySpend(env, player, useReal, txId);
  }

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
  let cost = Number(stakePts) || 10;
  let usedPass = false;

  const inv = player.inventory || {};

  let weeklyCycleId = null;
  if (playMode === 'weekly') {
    await settleWeeklyTournamentIfDue(env, gameId, false);
    const wt = await ensureWeeklyTournament(env, gameId);
    const nowTs = Date.now();
    if (wt.settled || nowTs < wt.startAt) {
      return jsonResponse({ code: 'ERR_WEEKLY_CLOSED', message: 'البطولة الأسبوعية لهذه اللعبة غير مفتوحة حالياً.' }, 400);
    }
    if (nowTs >= Number(wt.endAt || 0)) {
      return jsonResponse({
        code: 'ERR_WEEKLY_SETTLING',
        message: '⏳ انتهى وقت الدخول للبطولة الأسبوعية — نجهّز الجوائز لتوزيعها بشفافية خلال دقائق!'
      }, 400);
    }
    cost = Math.max(1, Number(wt.entryFeePts || WEEKLY_DEFAULT_ENTRY_FEE));
    weeklyCycleId = wt.cycleId;
  } else if (playMode === 'record') {
    const rec = await fbGet(env, `arena_world/admin_records/${gameId}`);
    cost = Math.max(1, Number(config.recordEntryCostPts || (rec && rec.entryCostPts) || 10));
    if (usePass && (inv.arena_pass || 0) > 0) {
      inv.arena_pass -= 1;
      cost = 0;
      usedPass = true;
    }
  }

  if (cost < 0 || player.points < cost) return jsonResponse({ code: 'ERR_FUNDS', message: 'رصيد عملات السندان غير كافٍ.' }, 400);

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

  const lockedCharId = player.activeCharacterId || 'buddy';
  const sessionId = `ses_${crypto.randomUUID()}`;
  const now = Date.now();
  const seed = Math.floor(Math.random() * 999999);

  if (cost > 0) {
    await updatePlayerBalance(env, player, -cost, { txId: sessionId, type: `entry_${playMode}`, delta: -cost, at: now });
    await creditReferralFromGameplaySpend(env, player, cost, sessionId);
  }

  if (playMode === 'weekly' && cost > 0) {
    const wtCur = await ensureWeeklyTournament(env, gameId);
    const nextSeedAdd = Math.floor(cost * 0.05); // 5% رصيد بداية للبطولة القادمة
    const poolAdd = Math.max(0, cost - nextSeedAdd);
    const nextPool = Number(wtCur.poolPts || 0) + poolAdd;
    const nextSeedTotal = Number(wtCur.nextWeeklySeedPts || 0) + nextSeedAdd;
    const nextEntriesCount = Number(wtCur.totalRounds || 0) + 1;
    await fbPatch(env, `arena_world/weekly_tournaments/${gameId}`, {
      poolPts: nextPool,
      nextWeeklySeedPts: nextSeedTotal,
      totalRounds: nextEntriesCount
    });
  }

  if (playMode === 'record') {
    const rec = (await fbGet(env, `arena_world/admin_records/${gameId}`)) || {
      title: gameId === 'hill_drive' ? 'قيادة التلال 2D' : (gameId === 'tower_match' ? 'برج التحدي اللانهائي' : 'ميجا شوتر 2D'),
      currentRecord: gameId === 'hill_drive' ? 350 : (gameId === 'tower_match' ? 1200 : 500), holderName: 'إدارة العالم', entryCostPts: 10, jackpotPts: gameId === 'tower_match' ? 120 : 100
    };
    const jackpotAdd = cost > 0 ? Math.floor(cost * 0.70) : 0; // 70% جائزة كسر الرقم الحالي
    const adminRecShare = cost > 0 ? Math.floor(cost * 0.20) : 0; // 20% للإدارة
    const nextSeedAdd = cost > 0 ? Math.max(0, cost - jackpotAdd - adminRecShare) : 0; // 10% لبدء الرقم الجديد
    if (adminRecShare > 0) await recordAdminRevenue(env, 'record', adminRecShare);
    await fbPatch(env, `arena_world/admin_records/${gameId}`, {
      ...rec,
      jackpotPts: Number(rec.jackpotPts || 100) + jackpotAdd,
      nextSeedPts: Number(rec.nextSeedPts || 0) + nextSeedAdd
    });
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
    // Fair Flat Difficulty in Weekly Mode (zero moving +5% cap or late-join penalty!)
    dynamicBoostPct = 0;
  }
  return jsonResponse({ ok: true, sessionId, seed, activeItem, characterId: lockedCharId, dynamicBoostPct, disableMovingCap: playMode === 'weekly', startedAt: now });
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
  const charId = session.characterId || 'buddy';
  let rewardPts = 0;
  let won = false;
  let xpGain = Math.min(50, Math.max(5, Math.floor(score / 25)));
  if (charId === 'anime_zain') xpGain *= 2;
  if (session.activeItem === 'double_xp') xpGain *= 2;
  if (charId === 'anime_ryu') xpGain = Math.floor(xpGain * 1.2);
  if (charId === 'grand_chef' || charId === 'homemaker') xpGain = Math.floor(xpGain * 1.15);

  let outcomeMsg = `تم تسجيل نتيجتك: ${score}`;

  if (session.mode === 'weekly') {
    const wt = await ensureWeeklyTournament(env, session.gameId);
    const graceEndAt = Number(wt.endAt || 0) + WEEKLY_SETTLEMENT_GRACE_MS;
    if (wt && !wt.settled && now <= graceEndAt && (!session.weeklyCycleId || wt.cycleId === session.weeklyCycleId)) {
      const playersMapForSnipe = (await fbGet(env, 'arena_world/players')) || {};
      const beforeTop3 = buildWeeklyLeaderboard(wt.entries, playersMapForSnipe)
        .filter((e) => e.qualified)
        .slice(0, 3)
        .map((e) => e.phone);

      const prevEntry = (wt.entries && wt.entries[player.phone]) || null;
      const prevTop3 = Array.isArray(prevEntry && prevEntry.top3Scores)
        ? prevEntry.top3Scores.map((n) => Number(n || 0))
        : (prevEntry && Number(prevEntry.bestScore || 0) > 0 ? [Number(prevEntry.bestScore)] : []);
      const prevSum = prevTop3.reduce((s, x) => s + x, 0);
      const nextTop3 = [...prevTop3, Number(score || 0)].sort((a, b) => b - a).slice(0, 3);
      const nextSum = nextTop3.reduce((s, x) => s + x, 0);
      const attempts = (prevEntry ? Number(prevEntry.attempts || 0) : 0) + 1;
      const qualified = attempts >= WEEKLY_MIN_QUALIFYING_RUNS;
      const improvedSum = nextSum > prevSum;

      const updatedEntry = {
        phone: player.phone,
        displayName: player.displayName,
        top3Scores: nextTop3,
        bestScore: nextSum,
        singleBestScore: Math.max(Number((prevEntry && prevEntry.singleBestScore) || 0), Number(score || 0)),
        achievedAt: improvedSum ? now : Number((prevEntry && prevEntry.achievedAt) || now),
        attempts,
        qualified
      };

      await fbPatch(env, `arena_world/weekly_tournaments/${session.gameId}/entries/${player.phone}`, updatedEntry);

      // Transparent Anti-Snipe Overtime: if Top-3 changes during final 10 minutes, extend by +5m (max 3x = 15m)
      let overtimeTriggered = false;
      const timeLeftMs = Number(wt.endAt || 0) - now;
      const extUsed = Number(wt.overtimeExtensions || 0);
      if (qualified && timeLeftMs > 0 && timeLeftMs <= WEEKLY_ANTISNIPE_WINDOW_MS && extUsed < WEEKLY_ANTISNIPE_MAX_EXT) {
        const nextEntriesMap = Object.assign({}, wt.entries || {}, { [player.phone]: updatedEntry });
        const afterTop3 = buildWeeklyLeaderboard(nextEntriesMap, playersMapForSnipe)
          .filter((e) => e.qualified)
          .slice(0, 3)
          .map((e) => e.phone);

        const top3Changed = afterTop3.some((ph, i) => beforeTop3[i] !== ph);
        if (top3Changed) {
          overtimeTriggered = true;
          const nextEndAt = Number(wt.endAt) + WEEKLY_ANTISNIPE_EXTEND_MS;
          await fbPatch(env, `arena_world/weekly_tournaments/${session.gameId}`, {
            endAt: nextEndAt,
            overtimeExtensions: extUsed + 1
          });
          // Notify any displaced Top-3 players immediately so competition stays 100% transparent!
          for (const oldPh of beforeTop3) {
            if (oldPh && oldPh !== player.phone) {
              const oldIdx = beforeTop3.indexOf(oldPh);
              const newIdx = afterTop3.indexOf(oldPh);
              if (newIdx === -1 || newIdx > oldIdx) {
                await pushPlayerNotification(env, oldPh, {
                  kind: 'weekly_overtime',
                  title: '⚡ تم انتزاع مركزك في البطولة الأسبوعية!',
                  body: `تقدّم ${player.displayName} بمجموع ${nextSum} نقطة! فُتح وقت إضافي شفاف (+5 دقائق) للرد الآن.`
                });
              }
            }
          }
        }
      }

      won = improvedSum;
      const remRuns = Math.max(0, WEEKLY_MIN_QUALIFYING_RUNS - attempts);
      if (!qualified) {
        outcomeMsg = `✅ تم تسجيل جولتك (${score}) — مجموعك الحالي: ${nextSum}. يتبقّى ${remRuns} ${remRuns === 1 ? 'جولة' : 'جولات'} للتأهل لجوائز المراكز السبعة!`;
      } else if (overtimeTriggered) {
        outcomeMsg = `🔥 اشتعلت المنافسة! مجموع أفضل 3 جولات لك أصبح (${nextSum}) وتمدّد وقت البطولة +5 دقائق إضافية شفافة!`;
      } else if (improvedSum) {
        outcomeMsg = `🏆 تقدّم رائع! مجموع أفضل 3 جولات لك أصبح (${nextSum}) [${nextTop3.join(' + ')}] — أنت مؤهّل للجوائز!`;
      } else {
        outcomeMsg = `تم تسجيل جولتك (${score}). مجموع أفضل 3 جولات لك ما زال (${nextSum}) [${nextTop3.join(' + ')}].`;
      }
    } else {
      outcomeMsg = `تم تسجيل نتيجتك (${score}) بعد إغلاق دورة البطولة الأسبوعية.`;
    }
  }

  if (session.mode === 'record') {
    const rec = await fbGet(env, `arena_world/admin_records/${session.gameId}`);
    const curRecNum = Number((rec && rec.currentRecord) || 0);
    // v2.3.1 Security Shield: Require +5% minimum margin to break record & block consecutive self/same-device jackpot farming!
    const minBreakScore = Math.max(curRecNum + 1, Math.ceil(curRecNum * 1.05));
    const sameHolderOrDevice = Boolean(
      rec && (
        (rec.holderPhone && rec.holderPhone === player.phone) ||
        (rec.holderDeviceId && player.lastDeviceId && rec.holderDeviceId === player.lastDeviceId)
      )
    );
    if (rec && score >= minBreakScore) {
      if (sameHolderOrDevice) {
        won = true;
        await fbPatch(env, `arena_world/admin_records/${session.gameId}`, {
          currentRecord: score,
          holderName: player.displayName,
          holderCharacterId: charId
        });
        outcomeMsg = `👑 عزّزت رقمك القياسي إلى ${score}! (جائزة الوعاء تُصرف عند انتزاع العرش من منافس آخر لمنع تكرار السحب المتتالي).`;
      } else {
      won = true;
      let baseJackpot = Number(rec.jackpotPts || 100);
      if (charId === 'coach_sakhr') baseJackpot += Math.min(10, Math.floor(baseJackpot * 0.05));
      rewardPts = baseJackpot;
      await updatePlayerBalance(env, player, rewardPts, { txId: `win_rec_${sessionId}`, type: 'record_broken', delta: rewardPts, at: now });
      const seededJackpot = Math.max(20, Number(rec.nextSeedPts || 0));
      const oldHolderPhone = rec.holderPhone || '';
      const activeTId = (((player.games && player.games.tower_match) || {}).activeTauntId) || '';
      const tauntObj = TAUNTS_50.find((t) => t.id === activeTId);
      await fbPatch(env, `arena_world/admin_records/${session.gameId}`, {
        currentRecord: score,
        holderName: player.displayName,
        holderPhone: player.phone,
        holderDeviceId: player.lastDeviceId || '',
        holderCharacterId: charId,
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
      outcomeMsg = `🔥 مبروك! كسرت الرقم القياسي (+5% فأعلى) وربحت الجائزة الكبرى (${rewardPts} عملة السندان)!`;
      }
    } else {
      const diff = Math.max(0, minBreakScore - score);
      if (minBreakScore > 0 && diff > 0 && diff <= Math.ceil(minBreakScore * 0.15)) {
        outcomeMsg = `🔥 قريب جداً من كسر الرقم! تحتاج ${minBreakScore} (+5% فوق ${curRecNum}) — بقي لك ${diff} نقطة فقط!`;
      } else {
        outcomeMsg = `انتهت الجولة بنتيجة ${score}. الرقم المطلوب للكسر (+5%): ${minBreakScore} (الحالي: ${curRecNum})`;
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
        const totalStakes = S * 2;
        const baseWin = Math.floor(totalStakes * 0.80);
        const adminCut = totalStakes - baseWin; // 20% كاملة للإدارة
        const totalPrize = baseWin + currentBounty;
        rewardPts = totalPrize;

        await recordAdminRevenue(env, 'pvp', adminCut);
        await updatePlayerBalance(env, player, totalPrize, { txId: `pvp_win_${match.matchId}_${now}`, type: 'pvp_bounty_win', delta: totalPrize, at: now });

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
        const creatorShare = Math.floor(S * 0.80);
        const adminShare = Math.floor(S * 0.10);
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
        outcomeMsg = `تعادل مثير (${score} مقابل ${match.creatorScore})! تم إر
