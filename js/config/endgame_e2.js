/**
 * Infinite Evolution — Phase E2 Endgame Architecture (v2.5.0 Build #236)
 * - Endless Highway Config (Biome Cycle every 2,500m, Boss Challenge every 5,000m)
 * - 10 Boss Raids Roster (raid_boss_01..10, 3 Daily Attempts, Coins + 3D Crate Rewards)
 * - Weekly Leagues (Bronze -> Silver -> Gold -> Diamond -> Omega)
 * - 20 Achievements & Equipable Player Titles (Schema v3: player.achievements)
 * - Clans & Weekly Clan Raid Challenge (Schema v3: player.clanId)
 */
import { getSyriaDayKey } from './liveops_e1.js';

export const ENDLESS_CONFIG = Object.freeze({
  biomeStepMeters: 2500,
  bossStepMeters: 5000,
  bossKillHealPct: 0.25,
  bossKillBonusCoins: 35,
  coinsPerKm: 16,
  leagueScorePer100m: 12,
  maxRoadCoinsCap: 650
});

export const RAID_DAILY_MAX = 3;

export const RAID_BOSSES_10 = Object.freeze([
  {
    id: 'raid_boss_01_ignis', tier: 1, arenaChapter: 4,
    nameAr: 'إغنيس — سيد الصهارة', nameEn: 'Ignis — Magma Lord',
    asset: 'assets/raid_bosses/raid_boss_01_ignis.webp',
    baseHp: 3200, enrageSec: 55, accentColor: '#f97316', mortar: true,
    rewardCoins: 75, rewardCrate: 'crate_bronze', leaguePts: 220, clanDmg: 1500
  },
  {
    id: 'raid_boss_02_zero', tier: 2, arenaChapter: 5,
    nameAr: 'زيرو — كاسر الصفر المطلق', nameEn: 'Zero — Absolute Frost',
    asset: 'assets/raid_bosses/raid_boss_02_zero.webp',
    baseHp: 5600, enrageSec: 54, accentColor: '#38bdf8', mortar: false,
    rewardCoins: 110, rewardCrate: 'crate_bronze', leaguePts: 320, clanDmg: 2400
  },
  {
    id: 'raid_boss_03_zeus', tier: 3, arenaChapter: 3,
    nameAr: 'زيوس — عملاق الصواعق', nameEn: 'Zeus — Storm Titan',
    asset: 'assets/raid_bosses/raid_boss_03_zeus.webp',
    baseHp: 8800, enrageSec: 52, accentColor: '#22d3ee', mortar: true,
    rewardCoins: 145, rewardCrate: 'crate_silver', leaguePts: 440, clanDmg: 3500
  },
  {
    id: 'raid_boss_04_venom', tier: 4, arenaChapter: 8,
    nameAr: 'فينوم — هيدرا السموم', nameEn: 'Venom — Acid Hydra',
    asset: 'assets/raid_bosses/raid_boss_04_venom.webp',
    baseHp: 12800, enrageSec: 52, accentColor: '#4ade80', mortar: true,
    rewardCoins: 185, rewardCrate: 'crate_silver', leaguePts: 580, clanDmg: 4800
  },
  {
    id: 'raid_boss_05_sonic', tier: 5, arenaChapter: 7,
    nameAr: 'سونيك — مدمّر الصدى', nameEn: 'Sonic — Quake Breaker',
    asset: 'assets/raid_bosses/raid_boss_05_sonic.webp',
    baseHp: 17500, enrageSec: 50, accentColor: '#60a5fa', mortar: true,
    rewardCoins: 230, rewardCrate: 'crate_silver', leaguePts: 740, clanDmg: 6200
  },
  {
    id: 'raid_boss_06_singularity', tier: 6, arenaChapter: 14,
    nameAr: 'سينغولاريتي — آكل النجوم', nameEn: 'Singularity — Star Eater',
    asset: 'assets/raid_bosses/raid_boss_06_singularity.webp',
    baseHp: 23500, enrageSec: 50, accentColor: '#a855f7', mortar: true,
    rewardCoins: 285, rewardCrate: 'crate_gold', leaguePts: 950, clanDmg: 8000
  },
  {
    id: 'raid_boss_07_swarm', tier: 7, arenaChapter: 10,
    nameAr: 'سوارم — ملكة الأسراب', nameEn: 'Swarm — Hive Matriarch',
    asset: 'assets/raid_bosses/raid_boss_07_swarm.webp',
    baseHp: 30500, enrageSec: 48, accentColor: '#f59e0b', mortar: true,
    rewardCoins: 340, rewardCrate: 'crate_gold', leaguePts: 1200, clanDmg: 10200
  },
  {
    id: 'raid_boss_08_prism', tier: 8, arenaChapter: 11,
    nameAr: 'بريزم — منشور الإشعاع', nameEn: 'Prism — Light Refractor',
    asset: 'assets/raid_bosses/raid_boss_08_prism.webp',
    baseHp: 39000, enrageSec: 48, accentColor: '#e879f9', mortar: true,
    rewardCoins: 410, rewardCrate: 'crate_gold', leaguePts: 1500, clanDmg: 13000
  },
  {
    id: 'raid_boss_09_chrono', tier: 9, arenaChapter: 12,
    nameAr: 'كرونو — حارس الأبدية', nameEn: 'Chrono — Time Warden',
    asset: 'assets/raid_bosses/raid_boss_09_chrono.webp',
    baseHp: 49000, enrageSec: 46, accentColor: '#facc15', mortar: true,
    rewardCoins: 490, rewardCrate: 'crate_omega', leaguePts: 1900, clanDmg: 16500
  },
  {
    id: 'raid_boss_10_omega', tier: 10, arenaChapter: 14,
    nameAr: 'أوميغا الأعلى — إله الغارات', nameEn: 'Supreme Omega — Raid God',
    asset: 'assets/raid_bosses/raid_boss_10_omega.webp',
    baseHp: 64000, enrageSec: 45, accentColor: '#fef08a', mortar: true,
    rewardCoins: 650, rewardCrate: 'crate_omega', leaguePts: 2600, clanDmg: 22000
  }
]);

export const RAID_BOSS_MAP = new Map(RAID_BOSSES_10.map((b) => [b.id, b]));

export const LEAGUE_TIERS = Object.freeze([
  { id: 'bronze',  minScore: 0,     nameAr: 'الدوري البرونزي', nameEn: 'Bronze League',  icon: '🥉', color: '#cd7f32', weeklyBonus: 60 },
  { id: 'silver',  minScore: 1500,  nameAr: 'الدوري الفضي',    nameEn: 'Silver League',  icon: '🥈', color: '#cbd5e1', weeklyBonus: 140 },
  { id: 'gold',    minScore: 5000,  nameAr: 'الدوري الذهبي',   nameEn: 'Gold League',    icon: '🥇', color: '#facc15', weeklyBonus: 280 },
  { id: 'diamond', minScore: 15000, nameAr: 'الدوري الماسي',   nameEn: 'Diamond League', icon: '💎', color: '#38bdf8', weeklyBonus: 550 },
  { id: 'omega',   minScore: 40000, nameAr: 'دوري أوميغا',     nameEn: 'Omega League',   icon: '👑', color: '#c084fc', weeklyBonus: 1100 }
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
  { id: 'ach_01_stage7',   metric: 'campaignStage', target: 8,     coins: 50,  xp: 40,  titleAr: 'فاتح الصحراء',   titleEn: 'Desert Breaker',   descAr: 'اجتز الفصل 1 بالكامل (المرحلة 7)',        descEn: 'Clear Chapter 1 (Stage 7)' },
  { id: 'ach_02_stage21',  metric: 'campaignStage', target: 22,    coins: 90,  xp: 60,  titleAr: 'سيد النيون',     titleEn: 'Neon Runner',      descAr: 'اجتز الفصل 3 بالكامل (المرحلة 21)',       descEn: 'Clear Chapter 3 (Stage 21)' },
  { id: 'ach_03_stage35',  metric: 'campaignStage', target: 36,    coins: 140, xp: 80,  titleAr: 'قاهر الجليد',    titleEn: 'Frost Crusher',    descAr: 'اجتز المحور الأول (5 فصول)',               descEn: 'Complete Act I (5 Chapters)' },
  { id: 'ach_04_stage70',  metric: 'campaignStage', target: 71,    coins: 240, xp: 120, titleAr: 'كاسر الحصار',    titleEn: 'Siege Breaker',    descAr: 'اجتز المحور الثاني (10 فصول)',             descEn: 'Complete Act II (10 Chapters)' },
  { id: 'ach_05_stage98',  metric: 'campaignStage', target: 99,    coins: 420, xp: 180, titleAr: 'مخترق المدار',   titleEn: 'Orbital Vanguard', descAr: 'اجتز الفصل 14 (البارجة أوميغا)',           descEn: 'Clear Chapter 14 (Omega Dreadnought)' },
  { id: 'ach_06_end_2k',   metric: 'bestEndlessMeters', target: 2500,  coins: 60,  xp: 50,  titleAr: 'عدّاء الطريق',   titleEn: 'Highway Runner',   descAr: 'اقطع 2,500 متر في الطور اللانهائي',        descEn: 'Reach 2,500m in Endless Mode' },
  { id: 'ach_07_end_5k',   metric: 'bestEndlessMeters', target: 5000,  coins: 110, xp: 75,  titleAr: 'أسطورة البقاء',  titleEn: 'Survival Legend',  descAr: 'اقطع 5,000 متر في الطور اللانهائي',        descEn: 'Reach 5,000m in Endless Mode' },
  { id: 'ach_08_end_12k',  metric: 'bestEndlessMeters', target: 12000, coins: 220, xp: 110, titleAr: 'لا يُقهر',       titleEn: 'Unstoppable',      descAr: 'اقطع 12,000 متر في الطور اللانهائي',       descEn: 'Reach 12,000m in Endless Mode' },
  { id: 'ach_09_end_25k',  metric: 'bestEndlessMeters', target: 25000, coins: 450, xp: 180, titleAr: 'شبح اللانهاية',  titleEn: 'Infinity Ghost',   descAr: 'اقطع 25,000 متر في الطور اللانهائي',       descEn: 'Reach 25,000m in Endless Mode' },
  { id: 'ach_10_raid_1',   metric: 'raidKillsCount', target: 1,    coins: 75,  xp: 55,  titleAr: 'صياد الغارات',   titleEn: 'Raid Hunter',      descAr: 'اهزم أول زعيم في غارات الكولوسيوم',        descEn: 'Defeat 1 Colosseum Raid Boss' },
  { id: 'ach_11_raid_5',   metric: 'raidKillsCount', target: 5,    coins: 190, xp: 100, titleAr: 'قاهر العمالقة',  titleEn: 'Titan Slayer',     descAr: 'اهزم 5 زعماء مختلفين في الغارات',          descEn: 'Defeat 5 unique Raid Bosses' },
  { id: 'ach_12_raid_10',  metric: 'raidKillsCount', target: 10,   coins: 550, xp: 240, titleAr: 'إمبراطور الغارات',titleEn: 'Raid Emperor',    descAr: 'اهزم جميع زعماء الغارات الـ 10',           descEn: 'Defeat all 10 Colosseum Raid Bosses' },
  { id: 'ach_13_cards_5',  metric: 'cardsOwned',     target: 5,    coins: 60,  xp: 45,  titleAr: 'جامع البطاقات',  titleEn: 'Card Collector',   descAr: 'اجمع 5 بطاقات بونص في الألبوم',            descEn: 'Collect 5 Bonus Album Cards' },
  { id: 'ach_14_cards_15', metric: 'cardsOwned',     target: 15,   coins: 160, xp: 90,  titleAr: 'خزانة النخبة',   titleEn: 'Elite Archivist',  descAr: 'اجمع 15 بطاقة بونص في الألبوم',            descEn: 'Collect 15 Bonus Album Cards' },
  { id: 'ach_15_cards_30', metric: 'cardsOwned',     target: 30,   coins: 500, xp: 220, titleAr: 'سيد الألبوم',    titleEn: 'Album Master',     descAr: 'أكمل جميع بطاقات الألبوم (30/30)',         descEn: 'Complete the 30-Card Album' },
  { id: 'ach_16_arsenal',  metric: 'ownedCount',     target: 10,   coins: 95,  xp: 60,  titleAr: 'تاجر الترسانة',  titleEn: 'Arsenal Baron',    descAr: 'امتلك 10 قطع مختلفة في الكراج',            descEn: 'Own 10 different Garage items' },
  { id: 'ach_17_evo5',     metric: 'maxItemLevel',   target: 10,   coins: 130, xp: 75,  titleAr: 'مهندس التطور',   titleEn: 'Evo Engineer',     descAr: 'طوّر أي قطعة في الكراج للمستوى 10',        descEn: 'Upgrade any Garage item to Lv.10' },
  { id: 'ach_18_cmds',     metric: 'cmdOwnedCount',  target: 4,    coins: 150, xp: 85,  titleAr: 'قائد الطليعة',   titleEn: 'Vanguard Chief',   descAr: 'افتح 4 قادة في غرفة القادة',               descEn: 'Unlock 4 Commanders' },
  { id: 'ach_19_league',   metric: 'weeklyScore',    target: 5000, coins: 200, xp: 100, titleAr: 'بطل الدوري الذهبي',titleEn: 'Gold Champion',   descAr: 'اجمع 5,000 نقطة في الدوري الأسبوعي',       descEn: 'Reach 5,000 Weekly League Points' },
  { id: 'ach_20_clan',     metric: 'inClan',         target: 1,    coins: 80,  xp: 60,  titleAr: 'روح العشيرة',    titleEn: 'Clan Vanguard',    descAr: 'انضم إلى عشيرة أو أنشئ عشيرتك الخاصة',     descEn: 'Join or create a Clan' }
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
export const CLAN_WEEKLY_CHEST_REWARD = Object.freeze({ coins: 180, xp: 120, crateId: 'crate_silver' });
export const CLAN_EMBLEMS = Object.freeze(['🛡️', '🦅', '🔥', '⚡', '👑', '🐉', '💀', '🌌']);

export function getSyriaWeekKey(nowMs = Date.now()) {
  const d = new Date(nowMs + 3 * 3600 * 1000);
  const jan1 = Date.UTC(d.getUTCFullYear(), 0, 1);
  const days = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - jan1) / 86400000);
  const week = Math.floor(days / 7) + 1;
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
