/**
 * Infinite Evolution — Phase E Batch E1 LiveOps & Retention Definitions (v2.4.0 Build #232)
 * 100% aligned with Schema v3 (loginStreak, seasonPass, dailyMissions) & Syria Midnight UTC+3!
 * Economy-Safe: 1 Coin = 1 SYP ($1 = 150) — Zero break to existing economy constants.
 */

export const SYRIA_TZ_MS = 3 * 3600 * 1000;

export function getSyriaDayKey(nowMs = Date.now()) {
  const d = new Date(nowMs + SYRIA_TZ_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getMsUntilSyriaMidnight(nowMs = Date.now()) {
  const localMs = nowMs + SYRIA_TZ_MS;
  const d = new Date(localMs);
  const nextMidLocal = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
  return Math.max(0, nextMidLocal - localMs);
}

// ==============================================================================
// 1. 7-DAY LOGIN STREAK REWARDS (Cycles cleanly after Day 7!)
// ==============================================================================
export const LOGIN_STREAK_7 = Object.freeze([
  { day: 1, coins: 40,  xp: 30,  instant: 0, energy: 0, crateId: null,           icon: '🪙', labelAr: '+40 عملة',                 labelEn: '+40 Coins' },
  { day: 2, coins: 60,  xp: 35,  instant: 0, energy: 1, crateId: null,           icon: '⚡', labelAr: '+60 عملة • +1 طاقة',       labelEn: '+60 Coins • +1 Energy' },
  { day: 3, coins: 80,  xp: 45,  instant: 0, energy: 0, crateId: 'crate_bronze', icon: '🎁', labelAr: 'صندوق برونزي + 80 عملة',   labelEn: 'Bronze Crate + 80 Coins' },
  { day: 4, coins: 100, xp: 50,  instant: 0, energy: 1, crateId: null,           icon: '🪙', labelAr: '+100 عملة • +1 طاقة',      labelEn: '+100 Coins • +1 Energy' },
  { day: 5, coins: 120, xp: 60,  instant: 1, energy: 0, crateId: null,           icon: '🚀', labelAr: '+120 عملة • شحن فوري',     labelEn: '+120 Coins • 1 Instant' },
  { day: 6, coins: 160, xp: 75,  instant: 0, energy: 2, crateId: null,           icon: '💎', labelAr: '+160 عملة • +2 طاقة',      labelEn: '+160 Coins • +2 Energy' },
  { day: 7, coins: 260, xp: 120, instant: 1, energy: 0, crateId: 'crate_silver', icon: '👑', labelAr: 'صندوق فضي + 260 عملة + شحن', labelEn: 'Silver Crate + 260 + Instant' }
]);

// ==============================================================================
// 2. DAILY MISSIONS (5 Verified Daily Tasks + Daily Milestone Bonus at 4/5!)
// ==============================================================================
export const DAILY_MISSIONS = Object.freeze([
  { id: 'm_runs_2',    icon: '🏁', target: 2,     coins: 20, xp: 30, nameAr: 'أكمل جولتين قتاليتين',          nameEn: 'Complete 2 Combat Runs' },
  { id: 'm_meters_12k',icon: '🛣️', target: 12000, coins: 25, xp: 35, nameAr: 'اقطع 12,000 متر على الطريق',     nameEn: 'Drive 12,000m on the Highway' },
  { id: 'm_coins_100', icon: '🪙', target: 100,   coins: 28, xp: 35, nameAr: 'اجمع 100 عملة من الطريق',        nameEn: 'Collect 100 Road Coins' },
  { id: 'm_upgrade_1', icon: '🔧', target: 1,     coins: 25, xp: 30, nameAr: 'نفّذ ترقية في الكراج أو القادة',  nameEn: 'Perform 1 Garage/Hero Upgrade' },
  { id: 'm_win_1',     icon: '🏆', target: 1,     coins: 38, xp: 45, nameAr: 'حقّق انتصاراً أو اهزم زعيماً',    nameEn: 'Win a Stage or Defeat a Boss' }
]);

export const DAILY_BONUS_CHEST = Object.freeze({
  requiredClaimed: 4,
  coins: 55,
  xp: 75,
  instant: 1,
  crateId: 'crate_bronze'
});

// ==============================================================================
// 3. SEASON PASS S1 — «فجر أوميغا» (30 Tiers • Free + VIP Track)
// ==============================================================================
export const SEASON_PASS_CONFIG = Object.freeze({
  seasonId: 'S1',
  nameAr: 'الموسم 1: فجر أوميغا',
  nameEn: 'Season 1: Dawn of Omega',
  maxTier: 30,
  xpPerTier: 250,
  vipPriceCoins: 1500,
  vipPriceSyp: 1500,
  vipPriceUsd: 10
});

function buildSeasonPassTiers() {
  const tiers = [];
  for (let lv = 1; lv <= 30; lv++) {
    // Free Track reward (Balanced Golden Economy — keeps VIP prestige intact!)
    let free = { coins: 15 + lv, instant: 0, energy: 0, crateId: null, cosmetic: null };
    if (lv % 5 === 0 && lv < 30) {
      free = { coins: 25 + lv, instant: 0, energy: 0, crateId: lv >= 20 ? 'crate_silver' : 'crate_bronze', cosmetic: null };
    } else if (lv % 6 === 0) {
      free = { coins: 20 + lv, instant: 1, energy: 0, crateId: null, cosmetic: null };
    } else if (lv % 4 === 0) {
      free = { coins: 18 + lv, instant: 0, energy: 2, crateId: null, cosmetic: null };
    }
    if (lv === 30) {
      free = { coins: 160, instant: 1, energy: 0, crateId: 'crate_gold', cosmetic: null };
    }

    // VIP Track reward (Premium value!)
    let vip = { coins: 90 + lv * 10, instant: 0, energy: 0, crateId: null, cosmetic: null };
    if (lv === 10) {
      vip = { coins: 220, instant: 1, energy: 0, crateId: 'crate_silver', cosmetic: 'paint:solar_gold' };
    } else if (lv === 20) {
      vip = { coins: 350, instant: 2, energy: 0, crateId: 'crate_gold', cosmetic: 'underglow:omega_rainbow' };
    } else if (lv === 30) {
      vip = { coins: 850, instant: 3, energy: 0, crateId: 'crate_omega', cosmetic: 'paint:omega_prismatic' };
    } else if (lv % 5 === 0) {
      vip = { coins: 160 + lv * 8, instant: 1, energy: 0, crateId: lv >= 15 ? 'crate_gold' : 'crate_silver', cosmetic: null };
    } else if (lv % 3 === 0) {
      vip = { coins: 120 + lv * 8, instant: 1, energy: 2, crateId: null, cosmetic: null };
    }

    tiers.push({ tier: lv, free, vip });
  }
  return Object.freeze(tiers);
}

export const SEASON_PASS_TIERS = buildSeasonPassTiers();

export function formatRewardSummary(rew, isAr = true) {
  if (!rew) return '';
  const parts = [];
  if (rew.crateId) {
    const names = {
      crate_bronze: isAr ? 'صندوق برونزي' : 'Bronze Crate',
      crate_silver: isAr ? 'صندوق فضي' : 'Silver Crate',
      crate_gold:   isAr ? 'صندوق ذهبي' : 'Gold Crate',
      crate_omega:  isAr ? 'صندوق أوميغا' : 'Omega Crate'
    };
    parts.push(`🎁 ${names[rew.crateId] || rew.crateId}`);
  }
  if (rew.cosmetic) {
    parts.push(isAr ? '🎨 مظهر حصري' : '🎨 Exclusive Style');
  }
  if (rew.coins > 0) parts.push(`🪙 +${rew.coins}`);
  if (rew.instant > 0) parts.push(`🚀 +${rew.instant}`);
  if (rew.energy > 0) parts.push(`⚡ +${rew.energy}`);
  return parts.join(' • ');
}

export function getSeasonProgress(player) {
  const sp = player?.seasonPass && typeof player.seasonPass === 'object'
    ? player.seasonPass
    : { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {} };
  const xp = Math.max(0, Math.floor(Number(sp.xp || 0)));
  const tier = Math.min(SEASON_PASS_CONFIG.maxTier, Math.floor(xp / SEASON_PASS_CONFIG.xpPerTier) + 1);
  const tierXp = tier >= SEASON_PASS_CONFIG.maxTier ? SEASON_PASS_CONFIG.xpPerTier : (xp % SEASON_PASS_CONFIG.xpPerTier);
  return {
    seasonId: sp.seasonId || 'S1',
    xp,
    tier,
    tierXp,
    xpPerTier: SEASON_PASS_CONFIG.xpPerTier,
    maxTier: SEASON_PASS_CONFIG.maxTier,
    vip: Boolean(sp.vip),
    claimedFree: sp.claimedFree || {},
    claimedVip: sp.claimedVip || {}
  };
}

export function getDailyMissionState(player, dayKey = getSyriaDayKey()) {
  const dm = player?.dailyMissions && player.dailyMissions.dayKey === dayKey
    ? player.dailyMissions
    : { dayKey, progress: {}, claimed: {}, bonusClaimed: false };
  const progress = dm.progress || {};
  const claimed = dm.claimed || {};
  const claimedCount = DAILY_MISSIONS.filter((m) => Boolean(claimed[m.id])).length;
  return {
    dayKey,
    progress,
    claimed,
    claimedCount,
    bonusClaimed: Boolean(dm.bonusClaimed),
    bonusReady: !dm.bonusClaimed && claimedCount >= DAILY_BONUS_CHEST.requiredClaimed
  };
}

export function getLoginStreakState(player, dayKey = getSyriaDayKey()) {
  const ls = player?.loginStreak && typeof player.loginStreak === 'object'
    ? player.loginStreak
    : { day: 1, lastClaimDay: null };
  const claimedToday = ls.lastClaimDay === dayKey;
  const currentDay = Math.max(1, Math.min(7, Math.floor(Number(ls.day || 1))));
  return {
    currentDay,
    claimedToday,
    canClaim: !claimedToday,
    lastClaimDay: ls.lastClaimDay || null
  };
}

export function countUnclaimedLiveOps(player, nowMs = Date.now()) {
  const dayKey = getSyriaDayKey(nowMs);
  let count = 0;

  // 1. Login streak
  const ls = getLoginStreakState(player, dayKey);
  if (ls.canClaim) count++;

  // 2. Daily missions + bonus chest
  const dm = getDailyMissionState(player, dayKey);
  for (const m of DAILY_MISSIONS) {
    if (!dm.claimed[m.id] && Number(dm.progress[m.id] || 0) >= m.target) count++;
  }
  if (dm.bonusReady) count++;

  // 3. Season Pass S1 unclaimed tiers
  const sp = getSeasonProgress(player);
  for (let lv = 1; lv <= sp.tier; lv++) {
    if (!sp.claimedFree[`t${lv}`]) count++;
    if (sp.vip && !sp.claimedVip[`t${lv}`]) count++;
  }
  return count;
}
