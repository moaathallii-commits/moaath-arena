/**
 * Infinite Evolution — Dynamic 5-Act Enemy Evolution, MLRS Rocket Trucks,
 * 5 Biome-Adaptive Mines & 10 Distinct Enemy Projectiles (v2.4.9 Build #235)
 * Plug-and-Play ready for all 20 TRELLIS .glb enemy assets + 4 new projectile sprites!
 */

export function getActIndexForChapter(chapterNum = 1) {
  const ch = Math.max(1, Math.floor(Number(chapterNum) || 1));
  if (ch <= 5) return 1;
  if (ch <= 10) return 2;
  if (ch <= 14) return 3;
  if (ch <= 20) return 4;
  return 5;
}

const CRYO_CHAPTERS = new Set([5]);
const MAGMA_CHAPTERS = new Set([4, 13, 15, 19]);
const ACID_CHAPTERS = new Set([8, 9, 11]);
const EMP_CHAPTERS = new Set([3, 12, 14, 17, 18, 20, 21, 23, 24, 25]);

export function resolveBiomeMineType(chapterNum = 1) {
  const ch = Math.max(1, Math.floor(Number(chapterNum) || 1));
  if (CRYO_CHAPTERS.has(ch)) return 'mine_cryo';
  if (MAGMA_CHAPTERS.has(ch)) return 'mine_magma';
  if (ACID_CHAPTERS.has(ch)) return 'mine_acid';
  if (EMP_CHAPTERS.has(ch)) return 'mine_emp_void';
  return 'mine_steel';
}

export const MINE_VARIANT_SPECS = Object.freeze({
  mine_steel:    { modelId: 'mine_steel',    bodyHex: 0x334155, coreHex: 0xf43f5e, effect: 'blast', blastRadius: 3.5 },
  mine_cryo:     { modelId: 'mine_cryo',     bodyHex: 0xe0f2fe, coreHex: 0x38bdf8, effect: 'cryo',  slowSec: 1.8, shards: 2 },
  mine_magma:    { modelId: 'mine_magma',    bodyHex: 0x451a03, coreHex: 0xf97316, effect: 'magma', blastRadius: 7.4 },
  mine_acid:     { modelId: 'mine_acid',     bodyHex: 0x14532d, coreHex: 0x4ade80, effect: 'acid',  bonusDmg: 10 },
  mine_emp_void: { modelId: 'mine_emp_void', bodyHex: 0x1e1b4b, coreHex: 0xc084fc, effect: 'emp',   nitroDrain: 24 }
});

export function resolveEnemyVariant(typeKey, chapterNum = 1) {
  const ch = Math.max(1, Math.floor(Number(chapterNum) || 1));
  const act = getActIndexForChapter(ch);

  if (typeKey === 'bike') {
    if (act === 1) {
      return {
        tier: 1, modelId: 'enemy_bike_01', bodyHex: 0xe11d48, accentHex: 0xfacc15,
        fires: false, hover: false, speedMult: 1.0, projKey: 'eproj_01_crimson_bolt'
      };
    }
    if (act === 2) {
      return {
        tier: 2, modelId: 'enemy_bike_02', bodyHex: 0x4d5d46, accentHex: 0xf59e0b,
        fires: true, fireRate: 2.35, hover: false, speedMult: 0.96, projKey: 'eproj_01_crimson_bolt'
      };
    }
    if (act === 3) {
      return {
        tier: 3, modelId: 'enemy_bike_03', bodyHex: 0x1e1b4b, accentHex: 0x22d3ee,
        fires: true, fireRate: 2.1, hover: false, speedMult: 1.12, projKey: 'eproj_05_laser_needle'
      };
    }
    return {
      tier: 4, modelId: 'enemy_bike_04_hover', bodyHex: 0x3b0764, accentHex: 0xfacc15,
      fires: true, fireRate: 1.95, hover: true, speedMult: 1.18,
      projKey: act >= 5 ? 'eproj_10_rift_bolt' : 'eproj_04_plasma_orb'
    };
  }

  if (typeKey === 'car') {
    if (act === 1) {
      return {
        tier: 1, modelId: 'enemy_car_01', bodyHex: 0xb91c1c, accentHex: 0xfacc15,
        twinShot: false, projKey: CRYO_CHAPTERS.has(ch) ? 'eproj_06_cryo_spike' : (MAGMA_CHAPTERS.has(ch) ? 'eproj_09_magma_orb' : 'eproj_01_crimson_bolt')
      };
    }
    if (act === 2) {
      return {
        tier: 2, modelId: 'enemy_car_02', bodyHex: 0x475569, accentHex: 0xf97316,
        twinShot: true, projKey: ACID_CHAPTERS.has(ch) ? 'eproj_08_acid_glob' : 'eproj_01_crimson_bolt'
      };
    }
    if (act === 3) {
      return {
        tier: 3, modelId: 'enemy_car_03', bodyHex: 0x1e1b4b, accentHex: 0xe879f9,
        twinShot: false, projKey: MAGMA_CHAPTERS.has(ch) ? 'eproj_09_magma_orb' : (ACID_CHAPTERS.has(ch) ? 'eproj_08_acid_glob' : 'eproj_05_laser_needle')
      };
    }
    if (act === 4) {
      return {
        tier: 4, modelId: 'enemy_car_04_plasma', bodyHex: 0x0f172a, accentHex: 0x22d3ee,
        twinShot: false, projKey: MAGMA_CHAPTERS.has(ch) ? 'eproj_09_magma_orb' : 'eproj_04_plasma_orb'
      };
    }
    return {
      tier: 5, modelId: 'enemy_car_05_rift', bodyHex: 0x181024, accentHex: 0xfacc15,
      twinShot: true, projKey: 'eproj_10_rift_bolt'
    };
  }

  if (typeKey === 'mlrs_truck') {
    if (act <= 2) {
      return {
        tier: 1, modelId: 'enemy_mlrs_01', bodyHex: 0x3f4f3c, accentHex: 0xef4444,
        salvoCount: 3, projKey: 'eproj_07_mlrs_salvo', projColor: 0xf97316
      };
    }
    if (act === 3) {
      const isAcid = ACID_CHAPTERS.has(ch);
      return {
        tier: 2, modelId: 'enemy_mlrs_02_hazard', bodyHex: 0x27272a, accentHex: isAcid ? 0x4ade80 : 0xf97316,
        salvoCount: 3, projKey: isAcid ? 'eproj_08_acid_glob' : 'eproj_09_magma_orb', projColor: isAcid ? 0x4ade80 : 0xf97316
      };
    }
    return {
      tier: 3, modelId: 'enemy_mlrs_03_omega', bodyHex: 0x1e1b4b, accentHex: 0xfacc15,
      salvoCount: 4, projKey: 'eproj_10_rift_bolt', projColor: 0xc084fc
    };
  }

  if (typeKey === 'mine') {
    const mineKind = resolveBiomeMineType(ch);
    const spec = MINE_VARIANT_SPECS[mineKind] || MINE_VARIANT_SPECS.mine_steel;
    return { tier: act, mineKind, ...spec };
  }

  if (typeKey === 'shield_carrier') return { tier: act, modelId: 'enemy_shield_carrier_01' };
  if (typeKey === 'suicide_drone')  return { tier: act, modelId: 'enemy_suicide_drone_01' };
  if (typeKey === 'mortar_truck')   return { tier: act, modelId: 'enemy_mortar_truck_01' };
  if (typeKey === 'fuel_truck')     return { tier: act, modelId: 'enemy_fuel_truck_01' };

  return { tier: act, modelId: null };
}

export function resolveEnemyProjectileByBiome(typeKey, chapterNum = 1, variantCfg = null) {
  if (variantCfg?.projKey) return variantCfg.projKey;
  const ch = Math.max(1, Math.floor(Number(chapterNum) || 1));
  const act = getActIndexForChapter(ch);
  if (typeKey === 'mlrs_truck') return act >= 4 ? 'eproj_10_rift_bolt' : 'eproj_07_mlrs_salvo';
  if (ACID_CHAPTERS.has(ch) && (typeKey === 'truck' || typeKey === 'car')) return 'eproj_08_acid_glob';
  if (MAGMA_CHAPTERS.has(ch) && (typeKey === 'truck' || typeKey === 'car')) return 'eproj_09_magma_orb';
  if (CRYO_CHAPTERS.has(ch) && typeKey === 'car') return 'eproj_06_cryo_spike';
  if (act >= 5) return 'eproj_10_rift_bolt';
  return null;
}
