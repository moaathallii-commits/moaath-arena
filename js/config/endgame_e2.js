/**
 * Infinite Evolution — Phase E2 Endgame + Combat Power (CP) & Golden Economy (v2.5.2 Build #237)
 * - Balanced Endless Economy (6 coins/km, 120 road cap, 18 boss bonus)
 * - Progressive 10 Boss Raids with Recommended CP & Sequential Tier Unlock (T1 -> T10)
 * - Combat Power (CP) Calculator comparing Player Loadout vs Stage/Raid Recommendation
 * - Weekly Leagues, 20 Achievements & Equipable Titles, and Clans (Schema v3)
 */
import { getSyriaDayKey } from './liveops_e1.js';
import { IE_REGISTRY, STAGES_PER_CHAPTER } from './registry.js';
import { scoreItemPower } from './catalog.js';
import { computeBonusCardStats } from './meta_d2.js';

export const ENDLESS_CONFIG = Object.freeze({
  biomeStepMeters: 5000,
  bossStepMeters: 5000,
  transitionMeters: 500,
  bossKillHealPct: 0,
  bossKillBonusCoins: 50,
  bossRewardStepCoins: 50,
  coinsPerKm: 6,
  leagueScorePer100m: 10,
  maxRoadCoinsCap: 120
});

export const RAID_DAILY_MAX = 3;

export const RAID_BOSSES_10 = Object.freeze([
  {
    id: 'raid_boss_01_ignis', tier: 1, arenaChapter: 4, recCp: 620,
    nameAr: 'إغنيس — سيد الصهارة', nameEn: 'Ignis — Magma Lord',
    asset: 'assets/raid_bosses/raid_boss_01_ignis.webp',
    baseHp: 3800, enrageSec: 55, accentColor: '#f97316', mortar: true,
    rewardCoins: 45, rewardCrate: 'crate_bronze', leaguePts: 200, clanDmg: 1500
  },
  {
    id: 'raid_boss_02_zero', tier: 2, arenaChapter: 5, recCp: 1050,
    nameAr: 'زيرو — كاسر الصفر المطلق', nameEn: 'Zero — Absolute Frost',
    asset: 'assets/raid_bosses/raid_boss_02_zero.webp',
    baseHp: 6400, enrageSec: 54, accentColor: '#38bdf8', mortar: false,
    rewardCoins: 68, rewardCrate: 'crate_bronze', leaguePts: 300, clanDmg: 2400
  },
  {
    id: 'raid_boss_03_zeus', tier: 3, arenaChapter: 3, recCp: 1700,
    nameAr: 'رعد — عملاق الصواعق', nameEn: 'Raad — Storm Titan',
    asset: 'assets/raid_bosses/raid_boss_03_zeus.webp',
    baseHp: 10200, enrageSec: 52, accentColor: '#22d3ee', mortar: true,
    rewardCoins: 92, rewardCrate: 'crate_silver', leaguePts: 420, clanDmg: 3500
  },
  {
    id: 'raid_boss_04_venom', tier: 4, arenaChapter: 8, recCp: 2650,
    nameAr: 'فينوم — هيدرا السموم', nameEn: 'Venom — Acid Hydra',
    asset: 'assets/raid_bosses/raid_boss_04_venom.webp',
    baseHp: 14800, enrageSec: 52, accentColor: '#4ade80', mortar: true,
    rewardCoins: 118, rewardCrate: 'crate_silver', leaguePts: 560, clanDmg: 4800
  },
  {
    id: 'raid_boss_05_sonic', tier: 5, arenaChapter: 7, recCp: 3950,
    nameAr: 'سونيك — مدمّر الصدى', nameEn: 'Sonic — Quake Breaker',
    asset: 'assets/raid_bosses/raid_boss_05_sonic.webp',
    baseHp: 20500, enrageSec: 50, accentColor: '#60a5fa', mortar: true,
    rewardCoins: 148, rewardCrate: 'crate_silver', leaguePts: 720, clanDmg: 6200
  },
  {
    id: 'raid_boss_06_singularity', tier: 6, arenaChapter: 14, recCp: 5800,
    nameAr: 'سينغولاريتي — آكل النجوم', nameEn: 'Singularity — Star Eater',
    asset: 'assets/raid_bosses/raid_boss_06_singularity.webp',
    baseHp: 28000, enrageSec: 50, accentColor: '#a855f7', mortar: true,
    rewardCoins: 185, rewardCrate: 'crate_gold', leaguePts: 920, clanDmg: 8000
  },
  {
    id: 'raid_boss_07_swarm', tier: 7, arenaChapter: 10, recCp: 8400,
    nameAr: 'سوارم — ملكة الأسراب', nameEn: 'Swarm — Hive Matriarch',
    asset: 'assets/raid_bosses/raid_boss_07_swarm.webp',
    baseHp: 37000, enrageSec: 48, accentColor: '#f59e0b', mortar: true,
    rewardCoins: 225, rewardCrate: 'crate_gold', leaguePts: 1180, clanDmg: 10200
  },
  {
    id: 'raid_boss_08_prism', tier: 8, arenaChapter: 11, recCp: 11800,
    nameAr: 'بريزم — منشور الإشعاع', nameEn: 'Prism — Light Refractor',
    asset: 'assets/raid_bosses/raid_boss_08_prism.webp',
    baseHp: 48000, enrageSec: 48, accentColor: '#e879f9', mortar: true,
    rewardCoins: 270, rewardCrate: 'crate_gold', leaguePts: 1480, clanDmg: 13000
  },
  {
    id: 'raid_boss_09_chrono', tier: 9, arenaChapter: 12, recCp: 16200,
    nameAr: 'كرونو — حارس الأبدية', nameEn: 'Chrono — Time Warden',
    asset: 'assets/raid_bosses/raid_boss_09_chrono.webp',
    baseHp: 62000, enrageSec: 46, accentColor: '#facc15', mortar: true,
    rewardCoins: 320, rewardCrate: 'crate_omega', leaguePts: 1850, clanDmg: 16500
  },
  {
    id: 'raid_boss_10_omega', tier: 10, arenaChapter: 14, recCp: 22000,
    nameAr: 'أوميغا الأعلى — سيّد الغارات', nameEn: 'Supreme Omega — Raid Sovereign',
    asset: 'assets/raid_bosses/raid_boss_10_omega.webp',
    baseHp: 82000, enrageSec: 45, accentColor: '#fef08a', mortar: true,
    rewardCoins: 400, rewardCrate: 'crate_omega', leaguePts: 2500, clanDmg: 22000
  }
]);

export const RAID_BOSS_MAP = new Map(RAID_BOSSES_10.map((b) => [b.id, b]));

export function isRaidBossUnlocked(raidBossId, player = {}) {
  const rb = RAID_BOSS_MAP.get(raidBossId);
  if (!rb) return false;
  if (rb.tier <= 1) return true;
  const prev = RAID_BOSSES_10[rb.tier - 2];
  return Boolean(prev && player?.firstBossKills?.[prev.id]);
}

/**
 * Unified Combat Power (CP) Rating for Player Loadout & Recommended Stage/Raid Benchmarks
 */
export function calcPlayerCombatPower(player = {}) {
  const p = player || {};
  const eq = p.equipped || {};
  const owned = p.owned || {};
  let raw = 0;
  for (const slot of ['car', 'primary', 'side', 'armor', 'drone']) {
    const id = eq[slot];
    if (!id) continue;
    const item = IE_REGISTRY.items.get(id);
    if (!item) continue;
    const lv = Math.max(1, Number(owned[id]?.level || 1));
    raw += scoreItemPower(item, lv);
  }
  const cmdId = eq.commander || 'cmd_01_tariq';
  const cmdOwn = p.commanders?.[cmdId];
  const cmdLv = Math.max(1, Number(cmdOwn?.strikeLevel || 1));
  const treePts = Number(cmdOwn?.tree?.offense || 0) + Number(cmdOwn?.tree?.duration_range || 0) + Number(cmdOwn?.tree?.tactics || 0);
  raw += (cmdLv - 1) * 18 + treePts * 35;

  const cb = computeBonusCardStats(p.bonusCards);
  const buffMult = ((cb?.dmgMult || 1) + (cb?.hpMult || 1)) * 0.5;
  return Math.max(250, Math.round(raw * buffMult));
}

export function calcRecommendedStageCP(stageNum = 1) {
  const st = Math.max(1, Math.floor(Number(stageNum) || 1));
  const ch = Math.ceil(st / STAGES_PER_CHAPTER);
  const sub = ((st - 1) % STAGES_PER_CHAPTER) + 1;
  const base = 420 * Math.pow(1.29, Math.min(ch - 1, 13)) * Math.pow(1.13, Math.max(0, ch - 14)) * (1 + (sub - 1) * 0.055);
  const bossMult = sub === STAGES_PER_CHAPTER ? 1.18 : (sub === 4 ? 1.06 : 1.0);
  return Math.round((base * bossMult) / 10) * 10;
}

export function getCpReadiness(playerCp, recCp) {
  const ratio = Number(playerCp || 0) / Math.max(1, Number(recCp || 1));
  if (ratio >= 0.96) return { status: 'ready', color: '#4ade80', labelAr: 'جاهز ✓', labelEn: 'READY ✓' };
  if (ratio >= 0.72) return { status: 'warn',  color: '#facc15', labelAr: 'تحدّي ⚠', labelEn: 'TOUGH ⚠' };
  return { status: 'danger', color: '#f43f5e', labelAr: 'خطر — طوّر بالكراج!', labelEn: 'DANGER — UPGRADE!' };
}

export const LEAGUE_TIERS = Object.freeze([
  { id: 'bronze',  minScore: 0,     nameAr: 'الدوري البرونزي', nameEn: 'Bronze League',  icon: '🥉', color: '#cd7f32', weeklyBonus: 50 },
  { id: 'silver',  minScore: 1500,  nameAr: 'الدوري الفضي',    nameEn: 'Silver League',  icon: '🥈', color: '#cbd5e1', weeklyBonus: 110 },
  { id: 'gold',    minScore: 5000,  nameAr: 'الدوري الذهبي',   nameEn: 'Gold League',    icon: '🥇', color: '#facc15', weeklyBonus: 220 },
  { id: 'diamond', minScore: 15000, nameAr: 'الدوري الماسي',   nameEn: 'Diamond League', icon: '💎', color: '#38bdf8', weeklyBonus: 420 },
  { id: 'omega',   minScore: 40000, nameAr: 'دوري أوميغا',     nameEn: 'Omega League',   icon: '👑', color: '#c084fc', weeklyBonus: 850 }
]);

export function resolveLeagueTier(score = 0) {
  const sc = Math.max(0, Math.floor(Number(score) || 0));
  let cur = LEAGUE_TIERS[0];
  let next = LEAGUE_TIERS[1] || null;
  for (let i = 0; i < LEAGUE_TIERS.length; i++) {
    if (sc >= LEAGUE_TIERS[i].minScore) {
      cur = LEAGUE_TIERS[i];
      next = LEAGUE_TIERS[i + 1] || null;
    }
  }
  const pct = next
    ? Math.min(100, Math.round(((sc - cur.minScore) / Math.max(1, next.minScore - cur.minScore)) * 100))
    : 100;
  return { current: cur, next, score: sc, pct };
}

export const ACHIEVEMENTS_20 = Object.freeze([
  { id: 'ach_01_stage7',   metric: 'campaignStage', target: 8,     coins: 35,  xp: 50,  titleAr: 'فاتح الصحراء',   titleEn: 'Desert Breaker',   descAr: 'اجتز الفصل 1 بالكامل (المرحلة 7)',        descEn: 'Clear Chapter 1 (Stage 7)' },
  { id: 'ach_02_stage21',  metric: 'campaignStage', target: 22,    coins: 60,  xp: 75,  titleAr: 'سيد النيون',     titleEn: 'Neon Runner',      descAr: 'اجتز الفصل 3 بالكامل (المرحلة 21)',       descEn: 'Clear Chapter 3 (Stage 21)' },
  { id: 'ach_03_stage35',  metric: 'campaignStage', target: 36,    coins: 95,  xp: 100, titleAr: 'قاهر الجليد',    titleEn: 'Frost Crusher',    descAr: 'اجتز المحور الأول (5 فصول)',               descEn: 'Complete Act I (5 Chapters)' },
  { id: 'ach_04_stage70',  metric: 'campaignStage', target: 71,    coins: 160, xp: 140, titleAr: 'كاسر الحصار',    titleEn: 'Siege Breaker',    descAr: 'اجتز المحور الثاني (10 فصول)',             descEn: 'Complete Act II (10 Chapters)' },
  { id: 'ach_05_stage98',  metric: 'campaignStage', target: 99,    coins: 280, xp: 200, titleAr: 'مخترق المدار',   titleEn: 'Orbital Vanguard', descAr: 'اجتز الفصل 14 (البارجة أوميغا)',           descEn: 'Clear Chapter 14 (Omega Dreadnought)' },
  { id: 'ach_06_end_2k',   metric: 'bestEndlessMeters', target: 2500,  coins: 40,  xp: 60,  titleAr: 'عدّاء الطريق',   titleEn: 'Highway Runner',   descAr: 'اقطع 2,500 متر في الطور اللانهائي',        descEn: 'Reach 2,500m in Endless Mode' },
  { id: 'ach_07_end_5k',   metric: 'bestEndlessMeters', target: 5000,  coins: 75,  xp: 90,  titleAr: 'أسطورة البقاء',  titleEn: 'Survival Legend',  descAr: 'اقطع 5,000 متر في الطور اللانهائي',        descEn: 'Reach 5,000m in Endless Mode' },
  { id: 'ach_08_end_12k',  metric: 'bestEndlessMeters', target: 12000, coins: 150, xp: 130, titleAr: 'لا يُقهر',       titleEn: 'Unstoppable',      descAr: 'اقطع 12,000 متر في الطور اللانهائي',       descEn: 'Reach 12,000m in Endless Mode' },
  { id: 'ach_09_end_25k',  metric: 'bestEndlessMeters', target: 25000, coins: 300, xp: 200, titleAr: 'شبح اللانهاية',  titleEn: 'Infinity Ghost',   descAr: 'اقطع 25,000 متر في الطور اللانهائي',       descEn: 'Reach 25,000m in Endless Mode' },
  { id: 'ach_10_raid_1',   metric: 'raidKillsCount', target: 1,    coins: 50,  xp: 65,  titleAr: 'صياد الغارات',   titleEn: 'Raid Hunter',      descAr: 'اهزم أول زعيم في غارات الكولوسيوم',        descEn: 'Defeat 1 Colosseum Raid Boss' },
  { id: 'ach_11_raid_5',   metric: 'raidKillsCount', target: 5,    coins: 130, xp: 120, titleAr: 'قاهر العمالقة',  titleEn: 'Titan Slayer',     descAr: 'اهزم 5 زعماء مختلفين في الغارات',          descEn: 'Defeat 5 unique Raid Bosses' },
  { id: 'ach_12_raid_10',  metric: 'raidKillsCount', target: 10,   coins: 360, xp: 250, titleAr: 'إمبراطور الغارات',titleEn: 'Raid Emperor',    descAr: 'اهزم جميع زعماء الغارات الـ 10',           descEn: 'Defeat all 10 Colosseum Raid Bosses' },
  { id: 'ach_13_cards_5',  metric: 'cardsOwned',     target: 5,    coins: 40,  xp: 55,  titleAr: 'جامع البطاقات',  titleEn: 'Card Collector',   descAr: 'اجمع 5 بطاقات بونص في الألبوم',            descEn: 'Collect 5 Bonus Album Cards' },
  { id: 'ach_14_cards_15', metric: 'cardsOwned',     target: 15,   coins: 110, xp: 100, titleAr: 'خزانة النخبة',   titleEn: 'Elite Archivist',  descAr: 'اجمع 15 بطاقة بونص في الألبوم',            descEn: 'Collect 15 Bonus Album Cards' },
  { id: 'ach_15_cards_30', metric: 'cardsOwned',     target: 30,   coins: 340, xp: 240, titleAr: 'سيد الألبوم',    titleEn: 'Album Master',     descAr: 'أكمل جميع بطاقات الألبوم (30/30)',         descEn: 'Complete the 30-Card Album' },
  { id: 'ach_16_arsenal',  metric: 'ownedCount',     target: 10,   coins: 65,  xp: 70,  titleAr: 'تاجر الترسانة',  titleEn: 'Arsenal Baron',    descAr: 'امتلك 10 قطع مختلفة في الكراج',            descEn: 'Own 10 different Garage items' },
  { id: 'ach_17_evo5',     metric: 'maxItemLevel',   target: 10,   coins: 85,  xp: 90,  titleAr: 'مهندس التطور',   titleEn: 'Evo Engineer',     descAr: 'طوّر أي قطعة في الكراج للمستوى 10',        descEn: 'Upgrade any Garage item to Lv.10' },
  { id: 'ach_18_cmds',     metric: 'cmdOwnedCount',  target: 4,    coins: 100, xp: 100, titleAr: 'قائد الطليعة',   titleEn: 'Vanguard Chief',   descAr: 'افتح 4 قادة في غرفة القادة',               descEn: 'Unlock 4 Commanders' },
  { id: 'ach_19_league',   metric: 'weeklyScore',    target: 5000, coins: 130, xp: 120, titleAr: 'بطل الدوري الذهبي',titleEn: 'Gold Champion',   descAr: 'اجمع 5,000 نقطة في الدوري الأسبوعي',       descEn: 'Reach 5,000 Weekly League Points' },
  { id: 'ach_20_clan',     metric: 'inClan',         target: 1,    coins: 55,  xp: 70,  titleAr: 'روح العشيرة',    titleEn: 'Clan Vanguard',    descAr: 'انضم إلى عشيرة أو أنشئ عشيرتك الخاصة',     descEn: 'Join or create a Clan' },
  { id: 'ach_21_stage140', metric: 'campaignStage', target: 141, coins: 380, xp: 260, titleAr: '\u0631\u0627\u0626\u062f \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0639\u0645\u064a\u0642', titleEn: 'Deep Rift Pioneer', descAr: '\u0627\u062c\u062a\u0632 \u0627\u0644\u0645\u062d\u0648\u0631 \u0627\u0644\u0631\u0627\u0628\u0639 (\u0627\u0644\u0641\u0635\u0644 20 \u2014 \u0627\u0644\u0645\u0631\u062d\u0644\u0629 140)', descEn: 'Clear Arc 4 (Chapter 20 - Stage 140)' },
  { id: 'ach_22_stage175', metric: 'campaignStage', target: 176, coins: 500, xp: 350, titleAr: '\u0642\u0627\u0647\u0631 \u0627\u0644\u0635\u062f\u0639', titleEn: 'Rift Vanquisher', descAr: '\u0623\u0643\u0645\u0644 \u0627\u0644\u0641\u0635\u0644 25 \u0648\u0627\u0647\u0632\u0645 \u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631 \u0627\u0644\u0635\u062f\u0639 (\u0627\u0644\u0645\u0631\u062d\u0644\u0629 175)', descEn: 'Clear Chapter 25 & defeat the Rift Emperor (Stage 175)' }
]);

export const ACHIEVEMENT_MAP = new Map(ACHIEVEMENTS_20.map((a) => [a.id, a]));

export function getAchievementMetricValue(player = {}, metric) {
  const p = player || {};
  if (metric === 'campaignStage') return Math.max(1, Number(p.campaignStage || 1));
  if (metric === 'bestEndlessMeters') return Math.max(0, Number(p.bestEndlessMeters || 0));
  if (metric === 'raidKillsCount') {
    const kills = p.firstBossKills || {};
    return RAID_BOSSES_10.filter((rb) => Boolean(kills[rb.id])).length;
  }
  if (metric === 'cardsOwned') {
    return Object.values(p.bonusCards || {}).filter((v) => (typeof v === 'number' ? v : Number(v?.level || 0)) > 0).length;
  }
  if (metric === 'ownedCount') return Object.keys(p.owned || {}).length;
  if (metric === 'maxItemLevel') {
    return Object.values(p.owned || {}).reduce((mx, o) => Math.max(mx, Number(o?.level || 1)), 1);
  }
  if (metric === 'cmdOwnedCount') return Object.keys(p.commanders || {}).length;
  if (metric === 'weeklyScore') return Math.max(0, Number(p.league?.weeklyScore || 0));
  if (metric === 'inClan') return p.clanId ? 1 : 0;
  return 0;
}

export function getRaidDailyState(player = {}, nowMs = Date.now()) {
  const dayKey = getSyriaDayKey(nowMs);
  const raw = player?.extensions?.raidState || {};
  const used = raw.dayKey === dayKey ? Math.max(0, Math.floor(Number(raw.used || 0))) : 0;
  return {
    dayKey,
    used,
    max: RAID_DAILY_MAX,
    left: Math.max(0, RAID_DAILY_MAX - used)
  };
}

export function countUnclaimedAchievements(player = {}) {
  const claimed = player?.achievements?.claimed || {};
  let cnt = 0;
  for (const a of ACHIEVEMENTS_20) {
    if (!claimed[a.id] && getAchievementMetricValue(player, a.metric) >= a.target) cnt++;
  }
  return cnt;
}

export const CLAN_CREATE_COST = 250;
export const CLAN_WEEKLY_TARGET_DMG = 25000;
export const CLAN_WEEKLY_CHEST_REWARD = Object.freeze({ coins: 120, xp: 120, crateId: 'crate_silver' });
export const CLAN_EMBLEMS = Object.freeze(['🛡️', '🦅', '🔥', '⚡', '👑', '🐉', '💀', '🌌']);

export function getSyriaWeekKey(nowMs = Date.now()) {
  const d = new Date(nowMs + 3 * 3600 * 1000);
  const jan1 = Date.UTC(d.getUTCFullYear(), 0, 1);
  const days = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - jan1) / 86400000);
  const week = Math.floor(days / 7) + 1;
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}


// ============================================================================
// v2.5.8 (#243): Weekly Fair-Play Skill League (Equalized Normalized CP)
// ============================================================================
export const SKILL_LEAGUE_CONFIG = Object.freeze({
  normalizedCp: 1450,
  normalizedHp: 1250,
  normalizedLevel: 10,
  normalizedCapLv: 5,
  dailyMaxRuns: 3,
  maxRewardCoins: 45
});

export function calcSkillLeagueScore(runRes = {}) {
  const m = Math.max(0, Math.min(60000, Number(runRes.meters || 0)));
  const k = Math.max(0, Math.min(500, Number(runRes.kills || 0)));
  const g = Math.max(0, Math.min(120, Number(runRes.grazeCount || 0)));
  const ck = Math.max(0, Math.min(80, Number(runRes.chainKills || 0)));
  const bk = Math.max(0, Math.min(15, Number(runRes.endlessBossKills || 0)));
  return Math.round((m / 10) + (k * 8) + (g * 15) + (ck * 25) + (bk * 250));
}

export function getSkillLeagueDailyState(player = {}, nowMs = Date.now()) {
  const dayKey = getSyriaDayKey(nowMs);
  const raw = player?.extensions?.skillState || {};
  const used = raw.dayKey === dayKey ? Math.max(0, Math.floor(Number(raw.used || 0))) : 0;
  return {
    dayKey,
    used,
    max: SKILL_LEAGUE_CONFIG.dailyMaxRuns,
    left: Math.max(0, SKILL_LEAGUE_CONFIG.dailyMaxRuns - used)
  };
}
