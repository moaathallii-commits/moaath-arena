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
    if (act === 4) {
      return {
        tier: 4, modelId: 'enemy_bike_04_hover', bodyHex: 0x3b0764, accentHex: 0xfacc15,
        fires: true, fireRate: 1.95, hover: true, speedMult: 1.16,
        projKey: 'eproj_04_plasma_orb'
      };
    }
    return {
      tier: 5, modelId: 'enemy_bike_05_rift', bodyHex: 0x181024, accentHex: 0xfacc15,
      fires: true, fireRate: 1.85, hover: true, speedMult: 1.20,
      projKey: 'eproj_10_rift_bolt'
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

  // v6.0.0: Full 5-Act Heavy Truck / Siege Carrier Visual Evolution (ZERO HP/DMG balance changes!)
  if (typeKey === 'truck' || typeKey === 'loot_truck') {
    if (act === 1) return { tier: 1, modelId: 'enemy_truck_01', bodyHex: 0x78350f, accentHex: 0xf59e0b, projKey: MAGMA_CHAPTERS.has(ch) ? 'eproj_09_magma_orb' : 'eproj_03_heavy_shell' };
    if (act === 2) return { tier: 2, modelId: 'enemy_truck_02_iron', bodyHex: 0x4b5563, accentHex: 0xf97316, projKey: ACID_CHAPTERS.has(ch) ? 'eproj_08_acid_glob' : 'eproj_03_heavy_shell' };
    if (act === 3) return { tier: 3, modelId: 'enemy_truck_03_cyber', bodyHex: 0x1e1b4b, accentHex: 0x22d3ee, projKey: MAGMA_CHAPTERS.has(ch) ? 'eproj_09_magma_orb' : 'eproj_04_plasma_orb' };
    if (act === 4) return { tier: 4, modelId: 'enemy_truck_04_orbital', bodyHex: 0xdbeafe, accentHex: 0x38bdf8, projKey: 'eproj_04_plasma_orb' };
    return { tier: 5, modelId: 'enemy_truck_05_rift', bodyHex: 0x181024, accentHex: 0xc084fc, hover: true, projKey: 'eproj_10_rift_bolt' };
  }

  // v6.0.0: Full 5-Act Aerial Gunship / Jet / Interceptor Evolution
  if (typeKey === 'heli') {
    if (act === 1) return { tier: 1, modelId: 'enemy_heli_01', bodyHex: 0x334155, accentHex: 0xf59e0b, projKey: 'eproj_02_heli_rocket' };
    if (act === 2) return { tier: 2, modelId: 'enemy_heli_02_gunship', bodyHex: 0x4d5d46, accentHex: 0xf97316, projKey: 'eproj_02_heli_rocket' };
    if (act === 3) return { tier: 3, modelId: 'enemy_heli_03_cyber', bodyHex: 0x1e1b4b, accentHex: 0x22d3ee, projKey: 'eproj_05_laser_needle' };
    if (act === 4) return { tier: 4, modelId: 'enemy_heli_04_orbital', bodyHex: 0xe2e8f0, accentHex: 0x38bdf8, projKey: 'eproj_04_plasma_orb' };
    return { tier: 5, modelId: 'enemy_heli_05_rift', bodyHex: 0x181024, accentHex: 0xc084fc, projKey: 'eproj_10_rift_bolt' };
  }

  // v6.0.0: NEW Tactical Long-Range Sniper (1 unique chassis per Act, 0%->100% charged hyper-shot!)
  if (typeKey === 'sniper') {
    if (act === 1) return { tier: 1, modelId: 'enemy_sniper_01_raider', bodyHex: 0x92400e, accentHex: 0xf59e0b, chargeSec: 4.15, shotSpeed: 122, projKey: 'eproj_03_heavy_shell' };
    if (act === 2) return { tier: 2, modelId: 'enemy_sniper_02_iron', bodyHex: 0x475569, accentHex: 0xf97316, chargeSec: 4.00, shotSpeed: 126, projKey: 'eproj_03_heavy_shell' };
    if (act === 3) return { tier: 3, modelId: 'enemy_sniper_03_cyber', bodyHex: 0x1e1b4b, accentHex: 0x22d3ee, chargeSec: 3.80, shotSpeed: 132, projKey: 'eproj_05_laser_needle' };
    if (act === 4) return { tier: 4, modelId: 'enemy_sniper_04_orbital', bodyHex: 0xe2e8f0, accentHex: 0x38bdf8, hover: true, chargeSec: 3.70, shotSpeed: 136, projKey: 'eproj_05_laser_needle' };
    return { tier: 5, modelId: 'enemy_sniper_05_rift', bodyHex: 0x181024, accentHex: 0xc084fc, hover: true, chargeSec: 3.60, shotSpeed: 142, projKey: 'eproj_10_rift_bolt' };
  }

  if (typeKey === 'shield_carrier') return { tier: act, modelId: 'enemy_shield_carrier_01' };
  if (typeKey === 'suicide_drone') return { tier: act, modelId: 'enemy_suicide_drone_01' };
  if (typeKey === 'mortar_truck') return { tier: act, modelId: 'enemy_mortar_truck_01' };
  if (typeKey === 'fuel_truck') return { tier: act, modelId: 'enemy_fuel_truck_01' };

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
// ============================================================================
// v6.0.0: PER-CHAPTER ENEMY VISUAL EVOLUTION (Chapters 1..25) + 5-ACT STYLES
// Distinct visual upgrade EVERY Chapter (underglow, armor plates, energy fins,
// halo & thruster tint) WITHOUT touching HP or Damage balance!
// ============================================================================
export const CHAPTER_VISUAL_EVO_25 = Object.freeze([
  null,
  { act: 1, tier: 0, accent: 0xf59e0b, glow: 0xfbbf24, moveStyle: 'straight' },     // Ch 1
  { act: 1, tier: 1, accent: 0xf97316, glow: 0xfb923c, moveStyle: 'straight' },     // Ch 2
  { act: 1, tier: 2, accent: 0x22d3ee, glow: 0xe879f9, moveStyle: 'straight' },     // Ch 3
  { act: 1, tier: 3, accent: 0xef4444, glow: 0xf97316, moveStyle: 'straight' },     // Ch 4
  { act: 1, tier: 4, accent: 0x38bdf8, glow: 0xbae6fd, moveStyle: 'straight' },     // Ch 5
  { act: 2, tier: 0, accent: 0x94a3b8, glow: 0xf59e0b, moveStyle: 'lane_weave' },   // Ch 6
  { act: 2, tier: 1, accent: 0xfacc15, glow: 0xef4444, moveStyle: 'lane_weave' },   // Ch 7
  { act: 2, tier: 2, accent: 0x4ade80, glow: 0x22c55e, moveStyle: 'lane_weave' },   // Ch 8
  { act: 2, tier: 3, accent: 0x0ea5e9, glow: 0x38bdf8, moveStyle: 'lane_weave' },   // Ch 9
  { act: 2, tier: 4, accent: 0xf97316, glow: 0xfacc15, moveStyle: 'lane_weave' },   // Ch 10
  { act: 3, tier: 0, accent: 0x22c55e, glow: 0x4ade80, moveStyle: 'cyber_zigzag' }, // Ch 11
  { act: 3, tier: 1, accent: 0x60a5fa, glow: 0x93c5fd, moveStyle: 'cyber_zigzag' }, // Ch 12
  { act: 3, tier: 2, accent: 0xea580c, glow: 0xfef08a, moveStyle: 'cyber_zigzag' }, // Ch 13
  { act: 3, tier: 3, accent: 0x818cf8, glow: 0x22d3ee, moveStyle: 'cyber_zigzag' }, // Ch 14
  { act: 3, tier: 4, accent: 0xfb7185, glow: 0xf97316, moveStyle: 'cyber_zigzag' }, // Ch 15
  { act: 4, tier: 0, accent: 0xa855f7, glow: 0xc084fc, moveStyle: 'orbital_dash' }, // Ch 16
  { act: 4, tier: 1, accent: 0x06b6d4, glow: 0xfacc15, moveStyle: 'orbital_dash' }, // Ch 17
  { act: 4, tier: 2, accent: 0x6366f1, glow: 0xe879f9, moveStyle: 'orbital_dash' }, // Ch 18
  { act: 4, tier: 3, accent: 0xf59e0b, glow: 0xfef08a, moveStyle: 'orbital_dash' }, // Ch 19
  { act: 4, tier: 4, accent: 0x7c3aed, glow: 0xf43f5e, moveStyle: 'orbital_dash' }, // Ch 20
  { act: 5, tier: 0, accent: 0x22d3ee, glow: 0xa855f7, moveStyle: 'rift_sway' },    // Ch 21
  { act: 5, tier: 1, accent: 0xf43f5e, glow: 0xfacc15, moveStyle: 'rift_sway' },    // Ch 22
  { act: 5, tier: 2, accent: 0xd946ef, glow: 0x38bdf8, moveStyle: 'rift_sway' },    // Ch 23
  { act: 5, tier: 3, accent: 0xfacc15, glow: 0xef4444, moveStyle: 'rift_sway' },    // Ch 24
  { act: 5, tier: 4, accent: 0xc084fc, glow: 0xfef08a, moveStyle: 'rift_sway' }     // Ch 25
]);

let _chEvoGeos = null;
export function applyChapterEnemyVisualEvo(rig, chapterNum = 1, typeKey = 'car', THREE = null) {
  if (!rig?.root || !THREE) return null;
  if (typeKey === 'civilian' || typeKey === 'ally_rescue' || typeKey === 'mine') return null;
  const ch = Math.max(1, Math.min(25, Math.floor(Number(chapterNum) || 1)));
  const spec = CHAPTER_VISUAL_EVO_25[ch] || CHAPTER_VISUAL_EVO_25[1];
  if (ch === 1) return spec;

  if (!_chEvoGeos) {
    const ring = new THREE.RingGeometry(0.95, 1.24, 24);
    ring.rotateX(-Math.PI / 2);
    const fin = new THREE.BoxGeometry(0.14, 0.24, 1.45);
    const crest = new THREE.TorusGeometry(0.55, 0.055, 8, 20);
    crest.rotateX(Math.PI / 2);
    _chEvoGeos = { ring, fin, crest };
  }

  const evoGrp = new THREE.Group();
  const isBig = typeKey === 'truck' || typeKey === 'mlrs_truck' || typeKey === 'mortar_truck' || typeKey === 'shield_carrier' || typeKey === 'sniper';
  const isAir = typeKey === 'heli' || typeKey === 'suicide_drone';
  const sc = isBig ? 1.22 : (typeKey === 'bike' ? 0.72 : 1.0);

  const auraMat = new THREE.MeshBasicMaterial({
    color: spec.glow, transparent: true, opacity: Math.min(0.48, 0.22 + spec.tier * 0.06),
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  auraMat.userData.disposable = true;
  const auraMesh = new THREE.Mesh(_chEvoGeos.ring, auraMat);
  auraMesh.position.set(0, isAir ? 1.85 : 0.08, 0);
  auraMesh.scale.setScalar(sc * (1.0 + spec.tier * 0.05));
  evoGrp.add(auraMesh);

  if (spec.tier >= 2 || spec.act >= 2) {
    const bladeMat = new THREE.MeshBasicMaterial({
      color: spec.accent, transparent: true, opacity: 0.74,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    bladeMat.userData.disposable = true;
    const xOff = (isBig ? 1.18 : (typeKey === 'bike' ? 0.56 : 0.96));
    const yOff = isAir ? 2.15 : (isBig ? 0.65 : 0.44);
    for (const s of [-1, 1]) {
      const f = new THREE.Mesh(_chEvoGeos.fin, bladeMat);
      f.position.set(s * xOff, yOff, 0.15);
      f.scale.set(1, 0.8 + spec.act * 0.12, 0.85 + spec.tier * 0.10);
      evoGrp.add(f);
    }
  }

  if (spec.tier >= 3 || spec.act >= 4) {
    const crestMat = new THREE.MeshBasicMaterial({
      color: spec.act >= 5 ? 0xfef08a : spec.glow, transparent: true, opacity: 0.80,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    crestMat.userData.disposable = true;
    const crest = new THREE.Mesh(_chEvoGeos.crest, crestMat);
    crest.position.set(0, isAir ? 2.95 : (isBig ? 1.85 : 1.35), 0.1);
    crest.scale.setScalar(sc * 0.90);
    evoGrp.add(crest);
  }

  rig.root.add(evoGrp);
  return spec;
}

// ============================================================================
// v6.0.0: LONG-RANGE SNIPER 3D VISUAL RIG (Laser Sightline + Barrel Orb + % HUD Sprite)
// ============================================================================
let _sniperSharedGeos = null;
let _sniperDashTex = null;
let _sniperWarnTex = null;

function _ensureSniperTextures(THREE) {
  if (!_sniperDashTex) {
    try {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 256;
      const g = c.getContext('2d');
      g.clearRect(0, 0, 64, 256);
      for (let k = 0; k < 4; k++) {
        const y0 = k * 64 + 10;
        const gr = g.createLinearGradient(0, 0, 64, 0);
        gr.addColorStop(0.0, 'rgba(255,255,255,0)');
        gr.addColorStop(0.32, 'rgba(255,255,255,0.75)');
        gr.addColorStop(0.50, 'rgba(255,255,255,1.0)');
        gr.addColorStop(0.68, 'rgba(255,255,255,0.75)');
        gr.addColorStop(1.0, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(14, y0, 36, 30);
      }
      _sniperDashTex = new THREE.CanvasTexture(c);
      _sniperDashTex.wrapS = THREE.ClampToEdgeWrapping;
      _sniperDashTex.wrapT = THREE.RepeatWrapping;
      _sniperDashTex.repeat.set(1, 7.0);
    } catch (_) {}
  }
  if (!_sniperWarnTex) {
    try {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const g = c.getContext('2d');
      g.clearRect(0, 0, 128, 128);
      // Bold AAA Red Warning Triangle + "!"
      g.beginPath();
      g.moveTo(64, 12);
      g.lineTo(116, 108);
      g.lineTo(12, 108);
      g.closePath();
      g.fillStyle = 'rgba(225, 29, 72, 0.92)';
      g.fill();
      g.lineWidth = 7;
      g.strokeStyle = '#fef08a';
      g.stroke();
      g.fillStyle = '#ffffff';
      g.font = '900 66px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('!', 64, 74);
      _sniperWarnTex = new THREE.CanvasTexture(c);
    } catch (_) {}
  }
}

export function attachSniperRigFx(rig, variantCfg = null, THREE = null) {
  if (!rig?.root || !THREE) return;
  _ensureSniperTextures(THREE);
  if (!_sniperSharedGeos) {
    const beamGeo = new THREE.PlaneGeometry(0.28, 48);
    beamGeo.rotateX(-Math.PI / 2);
    beamGeo.translate(0, 0, 24);
    const orbGeo = new THREE.SphereGeometry(0.26, 12, 10);
    const haloGeo = new THREE.RingGeometry(0.34, 0.50, 20);
    _sniperSharedGeos = { beamGeo, orbGeo, haloGeo };
  }

  const accHex = variantCfg?.accentHex || 0xf43f5e;
  const beamMat = new THREE.MeshBasicMaterial({
    map: _sniperDashTex, color: accHex, transparent: true, opacity: 0,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  beamMat.userData.disposable = true;
  const beamMesh = new THREE.Mesh(_sniperSharedGeos.beamGeo, beamMat);
  beamMesh.position.set(0, 0.35, 1.9);
  beamMesh.renderOrder = 16;

  // AAA Pulsing Red "!" Danger Badge projected down the locked corridor
  let warnBadge = null, warnBadgeMat = null;
  if (_sniperWarnTex) {
    warnBadgeMat = new THREE.SpriteMaterial({
      map: _sniperWarnTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false
    });
    warnBadgeMat.userData.disposable = true;
    warnBadge = new THREE.Sprite(warnBadgeMat);
    warnBadge.position.set(0, 1.65, 22.0);
    warnBadge.scale.set(2.0, 2.0, 1);
    warnBadge.renderOrder = 46;
    rig.root.add(warnBadge);
  }

  const orbMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  orbMat.userData.disposable = true;
  const orbMesh = new THREE.Mesh(_sniperSharedGeos.orbGeo, orbMat);
  orbMesh.position.set(0, 1.48, 2.05);
  orbMesh.renderOrder = 18;

  const haloMat = new THREE.MeshBasicMaterial({
    color: accHex, transparent: true, opacity: 0,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  haloMat.userData.disposable = true;
  const haloMesh = new THREE.Mesh(_sniperSharedGeos.haloGeo, haloMat);
  haloMesh.position.set(0, 1.48, 2.12);
  haloMesh.renderOrder = 17;

  let sprite = null, canvas = null, ctx = null, tex = null;
  try {
    canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 84;
    ctx = canvas.getContext('2d');
    tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    const spMat = new THREE.SpriteMaterial({
      map: tex, transparent: true, depthTest: false, depthWrite: false
    });
    spMat.userData.disposable = true;
    sprite = new THREE.Sprite(spMat);
    sprite.position.set(0, 3.75, 0);
    sprite.scale.set(4.5, 1.45, 1);
    sprite.renderOrder = 48;
    rig.root.add(sprite);
  } catch (_) {}

  rig.root.add(beamMesh, orbMesh, haloMesh);
  rig.root.userData.sniperFx = {
    beamMesh, beamMat, warnBadge, warnBadgeMat, orbMesh, orbMat, haloMesh, haloMat,
    sprite, canvas, ctx, tex, lastDrawPct: -99, lastMode: ''
  };
}

export function updateSniperChargeVisuals(rig, chargeRatio = 0, locked = false, cooling = false, accentHex = 0xf43f5e) {
  const fx = rig?.root?.userData?.sniperFx;
  if (!fx) return;
  const pct = Math.max(0, Math.min(100, Math.round(chargeRatio * 100)));
  const now = performance.now();

  if (_sniperDashTex) _sniperDashTex.offset.y -= 0.09;
  if (cooling || chargeRatio <= 0.01) {
    fx.beamMat.opacity = 0;
    fx.orbMat.opacity = 0;
    fx.haloMat.opacity = 0;
    if (fx.warnBadgeMat) fx.warnBadgeMat.opacity = 0;
  } else if (locked) {
    const pulse = 0.55 + Math.abs(Math.sin(now * 0.036)) * 0.45;
    fx.beamMat.color.setHex(0xff1e42);
    fx.beamMat.opacity = 0.72 + pulse * 0.26;
    fx.beamMesh.scale.set(1.15 + pulse * 0.45, 1, 1);
    if (fx.warnBadgeMat && fx.warnBadge) {
      fx.warnBadgeMat.opacity = 0.72 + pulse * 0.28;
      fx.warnBadge.scale.setScalar(1.85 + pulse * 0.45);
    }
    fx.orbMat.color.setHex(0xffffff);
    fx.orbMat.opacity = 0.95;
    fx.orbMesh.scale.setScalar(0.95 + pulse * 0.35);
    fx.haloMat.color.setHex(0xff1e42);
    fx.haloMat.opacity = 0.85;
    fx.haloMesh.scale.setScalar(1.15 + pulse * 0.45);
    fx.haloMesh.rotation.z += 0.22;
  } else {
    fx.beamMat.color.setHex(chargeRatio > 0.5 ? 0xf97316 : accentHex);
    fx.beamMat.opacity = 0.26 + chargeRatio * 0.40;
    fx.beamMesh.scale.set(0.65 + chargeRatio * 0.35, 1, 1);
    if (fx.warnBadgeMat) fx.warnBadgeMat.opacity = chargeRatio > 0.55 ? (chargeRatio - 0.55) * 1.4 : 0;
    fx.orbMat.color.setHex(chargeRatio > 0.55 ? 0xfef08a : accentHex);
    fx.orbMat.opacity = 0.35 + chargeRatio * 0.52;
    fx.orbMesh.scale.setScalar(0.28 + chargeRatio * 0.75);
    fx.haloMat.color.setHex(accentHex);
    fx.haloMat.opacity = 0.25 + chargeRatio * 0.45;
    fx.haloMesh.scale.setScalar(0.55 + chargeRatio * 0.72);
    fx.haloMesh.rotation.z += 0.10;
  }

  // Redraw floating % HUD sprite only when state changes or pct moves >= 2% (60fps zero-lag!)
  const modeKey = cooling ? 'cool' : (locked ? 'lock' : 'chg');
  if (fx.ctx && fx.tex && (fx.lastMode !== modeKey || Math.abs(pct - fx.lastDrawPct) >= 2 || (locked && Math.floor(now / 110) !== fx._lastLockTick))) {
    fx.lastMode = modeKey;
    fx.lastDrawPct = pct;
    fx._lastLockTick = Math.floor(now / 110);
    const c = fx.ctx;
    c.clearRect(0, 0, 256, 84);

    // Dark pill background
    c.fillStyle = locked ? 'rgba(69, 10, 26, 0.88)' : 'rgba(15, 23, 42, 0.82)';
    c.strokeStyle = locked ? (fx._lastLockTick % 2 === 0 ? '#ff007a' : '#fef08a') : (cooling ? '#64748b' : '#facc15');
    c.lineWidth = locked ? 4 : 2.5;
    c.beginPath();
    if (c.roundRect) c.roundRect(14, 6, 228, 72, 14);
    else c.rect(14, 6, 228, 72);
    c.fill();
    c.stroke();

    // Label + % readout
    c.font = '900 28px Cairo, system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const txt = cooling ? '⚡ RELOAD' : (locked ? `🔒 ${pct}%` : `🎯 ${pct}%`);
    c.fillStyle = cooling ? '#94a3b8' : (locked ? '#ffffff' : (pct >= 50 ? '#fb923c' : '#fde047'));
    c.fillText(txt, 128, 30);

    // Progress bar track
    c.fillStyle = 'rgba(255,255,255,0.16)';
    c.fillRect(28, 52, 200, 14);
    const fillW = cooling ? 0 : Math.round(200 * (pct / 100));
    if (fillW > 0) {
      c.fillStyle = locked ? '#ff007a' : (pct >= 50 ? '#f97316' : '#facc15');
      c.fillRect(28, 52, fillW, 14);
    }
    fx.tex.needsUpdate = true;
  }
}
