/**
 * Infinite Evolution -- 3 Difficulty Tiers & 12 Choreographed Tactical Waves (v4.2.0 #420)
 */

const DIFF_STORAGE_KEY = 'ie_stage_diff_clears_v1';

export const DIFFICULTY_TIERS = Object.freeze({
  normal: {
    id: 'normal',
    starsTag: '\u2605',
    nameAr: '\u0639\u0627\u062f\u064a',
    nameEn: 'Normal',
    col: '#38bdf8',
    hpMult: 1.00,
    dmgMult: 1.00,
    projSpdMult: 1.00,
    waveTempoMult: 1.00,
    cpMult: 1.00,
    coinMult: 1.00,
    xpMult: 1.00,
    bossExtraVolley: false
  },
  heroic: {
    id: 'heroic',
    starsTag: '\u2605\u2605',
    nameAr: '\u0628\u0637\u0648\u0644\u064a',
    nameEn: 'Heroic',
    col: '#f59e0b',
    hpMult: 1.52,
    dmgMult: 1.32,
    projSpdMult: 1.14,
    waveTempoMult: 0.86,
    cpMult: 1.45,
    coinMult: 1.50,
    xpMult: 1.50,
    bossExtraVolley: false
  },
  nightmare: {
    id: 'nightmare',
    starsTag: '\u2605\u2605\u2605',
    nameAr: '\u0643\u0627\u0628\u0648\u0633',
    nameEn: 'Nightmare',
    col: '#f43f5e',
    hpMult: 2.25,
    dmgMult: 1.72,
    projSpdMult: 1.26,
    waveTempoMult: 0.75,
    cpMult: 2.15,
    coinMult: 2.10,
    xpMult: 2.00,
    bossExtraVolley: true
  }
});

export function getDifficultyConfig(id = 'normal') {
  return DIFFICULTY_TIERS[id] || DIFFICULTY_TIERS.normal;
}

export function loadDifficultyClears() {
  try {
    const raw = JSON.parse(localStorage.getItem(DIFF_STORAGE_KEY) || '{}');
    return (raw && typeof raw === 'object') ? raw : {};
  } catch {
    return {};
  }
}

export function recordDifficultyClear(stageNum, diffId = 'normal', stars = 0) {
  const stg = Math.max(1, Math.floor(Number(stageNum) || 1));
  const map = loadDifficultyClears();
  const key = 's' + stg;
  const cur = map[key] || { normal: false, heroic: false, nightmare: false, stars: { normal: 0, heroic: 0, nightmare: 0 } };
  if (!cur.stars || typeof cur.stars !== 'object') cur.stars = { normal: 0, heroic: 0, nightmare: 0 };
  const sVal = Math.max(1, Math.min(3, Math.floor(Number(stars) || 1)));
  cur.normal = true;
  if (diffId === 'heroic') {
    cur.heroic = true;
    cur.stars.heroic = Math.max(Number(cur.stars.heroic || 0), sVal);
  } else if (diffId === 'nightmare') {
    cur.heroic = true;
    cur.nightmare = true;
    cur.stars.nightmare = Math.max(Number(cur.stars.nightmare || 0), sVal);
  } else {
    cur.stars.normal = Math.max(Number(cur.stars.normal || 0), sVal);
  }
  map[key] = cur;
  try { localStorage.setItem(DIFF_STORAGE_KEY, JSON.stringify(map)); } catch {}
  return map;
}

export function getStageStarsForDifficulty(stageNum, diffId = 'normal', playerState = null) {
  const stg = Math.max(1, Math.floor(Number(stageNum) || 1));
  const map = loadDifficultyClears();
  const cur = map['s' + stg] || {};
  const d = (diffId === 'heroic' || diffId === 'nightmare') ? diffId : 'normal';
  const stored = Math.max(0, Math.min(3, Math.floor(Number(cur?.stars?.[d] || 0))));
  if (stored > 0) return stored;
  if (d === 'normal') {
    const sm = playerState?.stageMedals?.['s' + stg];
    if (sm && typeof sm === 'object') {
      const cnt = ['clear', 'kills85', 'rescue', 'noDmg'].filter((k) => Boolean(sm[k])).length;
      if (cnt >= 3) return 3;
      if (cnt >= 2) return 2;
      if (cnt >= 1) return 1;
    }
    const unlockedStage = Math.max(1, Number(playerState?.campaignStage || 1));
    if (stg < unlockedStage || cur.normal) return 1;
  } else if (cur[d]) {
    return 1;
  }
  return 0;
}

/**
 * v5.6.0 STRICT Sequential Difficulty Progression:
 * - Normal Stage N: requires Stage N <= player.campaignStage
 * - Heroic Stage N: requires Stage N cleared on Normal AND Stages 1..(N-1) cleared on Heroic!
 * - Nightmare Stage N: requires Stage N cleared on Heroic AND Stages 1..(N-1) cleared on Nightmare!
 */
export function getStageDifficultyUnlock(stageNum, playerState = null) {
  const stg = Math.max(1, Math.floor(Number(stageNum) || 1));
  const unlockedStage = Math.max(1, Number(playerState?.campaignStage || 1));
  const all = loadDifficultyClears();
  const cur = all['s' + stg] || {};
  const normalCleared = Boolean(cur.normal || stg < unlockedStage);
  const heroicCleared = Boolean(cur.heroic);
  const nightmareCleared = Boolean(cur.nightmare);

  let prevHeroicAll = true;
  let prevNightmareAll = true;
  for (let i = 1; i < stg; i++) {
    const rec = all['s' + i];
    if (!rec?.heroic) prevHeroicAll = false;
    if (!rec?.nightmare) prevNightmareAll = false;
    if (!prevHeroicAll && !prevNightmareAll) break;
  }

  const heroicUnlocked = Boolean(normalCleared && prevHeroicAll);
  const nightmareUnlocked = Boolean(heroicCleared && prevNightmareAll);
  return {
    normal: stg <= unlockedStage,
    heroic: heroicUnlocked,
    nightmare: nightmareUnlocked,
    prevHeroicAll,
    prevNightmareAll,
    cleared: {
      normal: normalCleared,
      heroic: heroicCleared,
      nightmare: nightmareCleared
    }
  };
}

export function isStagePlayableInDifficulty(stageNum, diffId = 'normal', playerState = null) {
  const d = (diffId === 'heroic' || diffId === 'nightmare') ? diffId : 'normal';
  const unl = getStageDifficultyUnlock(stageNum, playerState);
  return Boolean(unl[d]);
}

// ============================================================================
// 12 Choreographed Tactical Formations (Always preserves a fair dodge lane!)
// ============================================================================
export const CHOREOGRAPHED_WAVES_12 = Object.freeze([
  {
    id: 'fuel_convoy',
    minCh: 1, minPhase: 1, allowRaid: true,
    build: (flip) => {
      const mid = flip ? 2 : 1;
      const sideA = mid === 1 ? 0 : 3;
      const sideB = mid === 1 ? 2 : 1;
      return [
        { type: 'fuel_truck', lane: mid, z: -68 },
        { type: 'bike', lane: sideA, z: -72 },
        { type: 'bike', lane: sideB, z: -73 },
        { type: 'car', lane: sideA, z: -83 }
      ];
    }
  },
  {
    id: 'interceptor_ambush',
    minCh: 1, minPhase: 1, allowRaid: true,
    build: (flip) => {
      const l0 = flip ? 3 : 0;
      const l1 = flip ? 1 : 2;
      const l2 = flip ? 2 : 1;
      return [
        { type: 'car', lane: l0, z: -66 },
        { type: 'car', lane: l1, z: -74 },
        { type: 'barrel', lane: l2, z: -78 },
        { type: 'car', lane: l2, z: -85 }
      ];
    }
  },
  {
    id: 'elemental_minefield',
    minCh: 1, minPhase: 1, allowRaid: true,
    build: (flip) => [
      { type: 'mine', lane: flip ? 3 : 0, z: -66 },
      { type: 'mine', lane: flip ? 2 : 1, z: -73 },
      { type: 'barrel', lane: flip ? 1 : 2, z: -76 },
      { type: 'barrier', lane: flip ? 0 : 3, z: -82 },
      { type: 'bike', lane: flip ? 2 : 1, z: -86 }
    ]
  },
  {
    id: 'civilian_slalom',
    minCh: 1, minPhase: 1, allowRaid: false,
    build: (flip) => [
      { type: 'civilian', lane: flip ? 0 : 3, z: -68 },
      { type: 'car', lane: flip ? 2 : 1, z: -72 },
      { type: 'civilian', lane: flip ? 2 : 1, z: -84 },
      { type: 'bike', lane: flip ? 3 : 0, z: -86 }
    ]
  },
  {
    id: 'golden_convoy',
    minCh: 1, minPhase: 2, allowRaid: false,
    build: (flip) => {
      const mid = flip ? 2 : 1;
      return [
        { type: 'loot_truck', lane: mid, z: -72 },
        { type: 'car', lane: mid === 1 ? 0 : 3, z: -66 },
        { type: 'car', lane: mid === 1 ? 2 : 1, z: -78 },
        { type: 'barrel', lane: mid === 1 ? 3 : 0, z: -74 }
      ];
    }
  },
  {
    id: 'mlrs_pincer',
    minCh: 2, minPhase: 1, allowRaid: true,
    build: (flip) => [
      { type: 'mlrs_truck', lane: flip ? 3 : 0, z: -70 },
      { type: 'barrel', lane: flip ? 2 : 1, z: -72 },
      { type: 'car', lane: flip ? 1 : 2, z: -78 },
      { type: 'mine', lane: flip ? 0 : 3, z: -84 }
    ]
  },
  {
    id: 'aerial_crossfire',
    minCh: 2, minPhase: 1, allowRaid: true,
    build: (flip) => [
      { type: 'heli', lane: 0, z: -68 },
      { type: 'heli', lane: 3, z: -74 },
      { type: 'mine', lane: flip ? 2 : 1, z: -76 },
      { type: 'bike', lane: flip ? 1 : 2, z: -82 }
    ]
  },
  {
    id: 'shield_phalanx',
    minCh: 2, minPhase: 2, allowRaid: true,
    build: (flip) => {
      const mid = flip ? 2 : 1;
      return [
        { type: 'shield_carrier', lane: mid, z: -66 },
        { type: 'truck', lane: mid === 1 ? 2 : 1, z: -76 },
        { type: 'car', lane: mid === 1 ? 0 : 3, z: -74 },
        { type: 'mine', lane: mid === 1 ? 3 : 0, z: -70 }
      ];
    }
  },
  {
    id: 'kamikaze_wedge',
    minCh: 2, minPhase: 2, allowRaid: true,
    build: (flip) => {
      const safe = flip ? 1 : 2;
      const out = [];
      for (let ln = 0; ln < 4; ln++) {
        if (ln !== safe) out.push({ type: 'suicide_drone', lane: ln, z: -66 - Math.abs(ln - 1.5) * 4.5 });
      }
      out.push({ type: 'barrel', lane: safe, z: -80 });
      return out;
    }
  },
  {
    id: 'mortar_barrage',
    minCh: 3, minPhase: 2, allowRaid: true,
    build: (flip) => [
      { type: 'mortar_truck', lane: flip ? 2 : 1, z: -70 },
      { type: 'bike', lane: flip ? 0 : 3, z: -66 },
      { type: 'shield_carrier', lane: flip ? 1 : 2, z: -78 },
      { type: 'mine', lane: flip ? 3 : 0, z: -82 }
    ]
  },
  {
    id: 'rescue_under_fire',
    minCh: 1, minPhase: 2, allowRaid: false, isRescueWave: true,
    build: (flip) => [
      { type: 'ally_rescue', lane: flip ? 3 : 0, z: -74 },
      { type: 'heli', lane: flip ? 1 : 2, z: -68 },
      { type: 'bike', lane: flip ? 2 : 1, z: -76 }
    ]
  },
  {
    id: 'elite_gauntlet',
    minCh: 2, minPhase: 3, allowRaid: true,
    build: (flip) => [
      { type: 'fuel_truck', lane: flip ? 1 : 2, z: -68 },
      { type: 'mlrs_truck', lane: flip ? 3 : 0, z: -74 },
      { type: 'suicide_drone', lane: flip ? 0 : 3, z: -70 },
      { type: 'mortar_truck', lane: flip ? 2 : 1, z: -84 }
    ]
  },
  {
    id: 'biome_elite_4_squad',
    minCh: 1, minPhase: 2, allowRaid: true,
    build: (flip) => {
      const mid = flip ? 2 : 1;
      return [
        { type: 'biome_elite_4', lane: mid, z: -70 },
        { type: 'bike', lane: mid === 1 ? 0 : 3, z: -66 },
        { type: 'barrel', lane: mid === 1 ? 3 : 0, z: -76 }
      ];
    }
  },
  {
    id: 'biome_apex_5_assault',
    minCh: 1, minPhase: 3, allowRaid: true,
    build: (flip) => {
      const mid = flip ? 1 : 2;
      return [
        { type: 'biome_elite_5', lane: mid, z: -72 },
        { type: 'car', lane: mid === 1 ? 3 : 0, z: -68 },
        { type: 'mine', lane: mid === 1 ? 2 : 1, z: -82 }
      ];
    }
  }
]);

export function pickChoreographedWave({ chapter = 1, wavePhase = 1, runMode = 'campaign', difficulty = 'normal', lastId = '', allowRescue = false }) {
  const isRaid = runMode === 'raid';
  const effCh = difficulty === 'nightmare' ? Math.max(3, chapter + 2) : (difficulty === 'heroic' ? Math.max(2, chapter + 1) : chapter);
  const effPhase = difficulty === 'nightmare' ? Math.min(3, wavePhase + 1) : wavePhase;
  const pool = CHOREOGRAPHED_WAVES_12.filter((w) => {
    if (w.id === lastId) return false;
    if (isRaid && !w.allowRaid) return false;
    if (w.isRescueWave && !allowRescue) return false;
    return effCh >= w.minCh && effPhase >= w.minPhase;
  });
  const list = pool.length ? pool : CHOREOGRAPHED_WAVES_12.slice(0, 3);
  return list[Math.floor(Math.random() * list.length)];
}
