/**
 * Infinite Evolution — AAA Luminous 3D Projectile, Real Continuous Laser & Zero-Alloc VFX Engine (v2.1.3)
 * Hybrid Visual Architecture (60fps Mobile Locked):
 *  - Fast Primary & Drone Weapons: True 3D Volumetric Energy Rigs
 *      * Hot blinding white inner core (NormalBlending — razor crisp on sunny & bright roads!)
 *      * Crossed 90° saturated energy aura planes (true 3D volume from 45° oblique camera!)
 *      * Shape-specific 3D geometries per family:
 *          - ballistic / incendiary: Sleek 3D energy spear + alternating dual-barrel brass shell casings
 *          - cryo / bio_acid: Spinning 3D faceted crystal shard
 *          - plasma / volt / cosmic_omega: Luminous orb + DNA-braid sinusoidal wave motion!
 *          - sonic / void: Expanding 3D energy crescent arc that widens dynamically in flight!
 *  - Laser Weapons: REAL Continuous Hitscan 3D Multi-Layered Laser Beams with live target burn flare!
 *  - Dynamic Fading Ribbon Trails behind fast bolts, plasma braids, curving side missiles & overcharge warheads!
 *  - Directional 3D Muzzle Flash Cones + Ejecting Brass Shell Casings + Expanding Luminous Impact Rings!
 *  - Preserves 10 HD Overcharge Warheads (.webp), Heavy Side Missiles (.webp + Launch Boost) &
 *    6 High-Contrast Enemy/Boss Projectiles (.webp)!
 */
import { THREE, getSoftGlowTexture } from './three_bridge.js';

const PROJ_SPRITE_PATHS = Object.freeze({
  proj_std_01_bullet:         'assets/sprites/projectiles/proj_std_01_bullet.webp',
  proj_std_02_rocket:         'assets/sprites/projectiles/proj_std_02_rocket.webp',
  proj_std_03_heavy_shell:    'assets/sprites/projectiles/proj_std_03_heavy_shell.webp',
  proj_vip_01_plasma_bolt:    'assets/sprites/projectiles/proj_vip_01_plasma_bolt.webp',
  proj_vip_02_laser_pulse:    'assets/sprites/projectiles/proj_vip_02_laser_pulse.webp',
  proj_vip_03_solar_fireball: 'assets/sprites/projectiles/proj_vip_03_solar_fireball.webp',
  proj_vip_04_rail_dart:      'assets/sprites/projectiles/proj_vip_04_rail_dart.webp',
  proj_vip_05_tesla_arc:      'assets/sprites/projectiles/proj_vip_05_tesla_arc.webp',
  proj_vip_06_cyber_saw:      'assets/sprites/projectiles/proj_vip_06_cyber_saw.webp',
  proj_vip_07_sonic_wave:     'assets/sprites/projectiles/proj_vip_07_sonic_wave.webp',
  proj_vip_08_cryo_shard:     'assets/sprites/projectiles/proj_vip_08_cryo_shard.webp',
  proj_vip_09_twin_tracer:    'assets/sprites/projectiles/proj_vip_09_twin_tracer.webp',
  proj_vip_10_magma_cluster:  'assets/sprites/projectiles/proj_vip_10_magma_cluster.webp',
  proj_leg_01_void_vortex:    'assets/sprites/projectiles/proj_leg_01_void_vortex.webp',
  proj_leg_02_storm_orb:      'assets/sprites/projectiles/proj_leg_02_storm_orb.webp',
  proj_leg_03_emp_pulse:      'assets/sprites/projectiles/proj_leg_03_emp_pulse.webp',
  proj_leg_04_venom_acid:     'assets/sprites/projectiles/proj_leg_04_venom_acid.webp',
  proj_leg_05_crimson_missile:'assets/sprites/projectiles/proj_leg_05_crimson_missile.webp',
  proj_leg_06_solar_lance:    'assets/sprites/projectiles/proj_leg_06_solar_lance.webp',
  proj_leg_07_prism_shard:    'assets/sprites/projectiles/proj_leg_07_prism_shard.webp'
});

const ENEMY_PROJ_SPRITE_PATHS = Object.freeze({
  eproj_01_crimson_bolt: 'assets/sprites/enemy_projectiles/eproj_01_crimson_bolt.webp',
  eproj_02_heli_rocket:  'assets/sprites/enemy_projectiles/eproj_02_heli_rocket.webp',
  eproj_03_heavy_shell:  'assets/sprites/enemy_projectiles/eproj_03_heavy_shell.webp',
  eproj_04_plasma_orb:   'assets/sprites/enemy_projectiles/eproj_04_plasma_orb.webp',
  eproj_05_laser_needle: 'assets/sprites/enemy_projectiles/eproj_05_laser_needle.webp',
  eproj_06_cryo_spike:   'assets/sprites/enemy_projectiles/eproj_06_cryo_spike.webp'
});

const OVERCHARGE_SPRITE_PATHS = Object.freeze({
  oc_01_ballistic:    'assets/sprites/overcharge/oc_01_ballistic.webp',
  oc_02_incendiary:   'assets/sprites/overcharge/oc_02_incendiary.webp',
  oc_03_cryo:         'assets/sprites/overcharge/oc_03_cryo.webp',
  oc_04_volt:         'assets/sprites/overcharge/oc_04_volt.webp',
  oc_05_laser:        'assets/sprites/overcharge/oc_05_laser.webp',
  oc_06_plasma:       'assets/sprites/overcharge/oc_06_plasma.webp',
  oc_07_bio_acid:     'assets/sprites/overcharge/oc_07_bio_acid.webp',
  oc_08_sonic:        'assets/sprites/overcharge/oc_08_sonic.webp',
  oc_09_void:         'assets/sprites/overcharge/oc_09_void.webp',
  oc_10_cosmic_omega: 'assets/sprites/overcharge/oc_10_cosmic_omega.webp'
});

const FAMILY_TO_OVERCHARGE = Object.freeze({
  ballistic:    'oc_01_ballistic',
  incendiary:   'oc_02_incendiary',
  cryo:         'oc_03_cryo',
  volt:         'oc_04_volt',
  laser:        'oc_05_laser',
  plasma:       'oc_06_plasma',
  bio_acid:     'oc_07_bio_acid',
  sonic:        'oc_08_sonic',
  void:         'oc_09_void',
  cosmic_omega: 'oc_10_cosmic_omega'
});

const SPINNING_SPRITES = new Set([
  'proj_vip_06_cyber_saw',
  'proj_leg_01_void_vortex',
  'proj_leg_02_storm_orb',
  'proj_leg_03_emp_pulse'
]);

const _spriteTexLoader = new THREE.TextureLoader();
const _spriteMatCache = new Map();
const _enemySpriteMatCache = new Map();
const _overchargeMatCache = new Map();
let _preloadedAll = false;
let _preloadedEnemySprites = false;
let _preloadedOvercharge = false;

// Procedural AAA Energy Textures (baked ONCE, reused globally!)
let _energyStreakTex = null;
function getEnergyStreakTexture() {
  if (_energyStreakTex) return _energyStreakTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const ctx = c.getContext('2d');
  // Longitudinal bright tapered streak (top = forward nose, bottom = fading tail)
  const gY = ctx.createLinearGradient(0, 0, 0, 128);
  gY.addColorStop(0.00, 'rgba(255,255,255,0)');
  gY.addColorStop(0.14, 'rgba(255,255,255,1)');
  gY.addColorStop(0.42, 'rgba(255,255,255,0.88)');
  gY.addColorStop(0.76, 'rgba(255,255,255,0.28)');
  gY.addColorStop(1.00, 'rgba(255,255,255,0)');
  ctx.fillStyle = gY;
  ctx.fillRect(0, 0, 64, 128);

  // Horizontal radial falloff mask (sharp glowing center, soft outer halo)
  ctx.globalCompositeOperation = 'destination-in';
  const gX = ctx.createLinearGradient(0, 0, 64, 0);
  gX.addColorStop(0.00, 'rgba(255,255,255,0)');
  gX.addColorStop(0.24, 'rgba(255,255,255,0.45)');
  gX.addColorStop(0.50, 'rgba(255,255,255,1)');
  gX.addColorStop(0.76, 'rgba(255,255,255,0.45)');
  gX.addColorStop(1.00, 'rgba(255,255,255,0)');
  ctx.fillStyle = gX;
  ctx.fillRect(0, 0, 64, 128);

  _energyStreakTex = new THREE.CanvasTexture(c);
  _energyStreakTex.colorSpace = THREE.SRGBColorSpace;
  return _energyStreakTex;
}

let _muzzleConeTex = null;
function getMuzzleConeTexture() {
  if (_muzzleConeTex) return _muzzleConeTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const ctx = c.getContext('2d');
  // Forward-pointing jagged V-flare (bottom y=118 is barrel origin, top y=4 is flame tip)
  const g = ctx.createRadialGradient(32, 92, 4, 32, 64, 62);
  g.addColorStop(0.00, 'rgba(255,255,255,1)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.70, 'rgba(255,255,255,0.25)');
  g.addColorStop(1.00, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(32, 4);
  ctx.lineTo(44, 52);
  ctx.lineTo(60, 74);
  ctx.lineTo(42, 94);
  ctx.lineTo(32, 122);
  ctx.lineTo(22, 94);
  ctx.lineTo(4, 74);
  ctx.lineTo(20, 52);
  ctx.closePath();
  ctx.fill();
  _muzzleConeTex = new THREE.CanvasTexture(c);
  _muzzleConeTex.colorSpace = THREE.SRGBColorSpace;
  return _muzzleConeTex;
}

function getProjectileSpriteMaterial(key) {
  if (!key || !PROJ_SPRITE_PATHS[key]) return null;
  if (_spriteMatCache.has(key)) return _spriteMatCache.get(key);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.98,
    alphaTest: 0.02,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  mat.userData.ready = false;
  _spriteMatCache.set(key, mat);
  _spriteTexLoader.load(
    PROJ_SPRITE_PATHS[key],
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      mat.map = tex;
      mat.userData.ready = true;
      mat.needsUpdate = true;
    },
    undefined,
    () => { mat.userData.ready = false; }
  );
  return mat;
}

function getEnemyProjectileMaterial(key) {
  if (!key || !ENEMY_PROJ_SPRITE_PATHS[key]) return null;
  if (_enemySpriteMatCache.has(key)) return _enemySpriteMatCache.get(key);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 1.0,
    alphaTest: 0.02,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  mat.userData.ready = false;
  _enemySpriteMatCache.set(key, mat);
  _spriteTexLoader.load(
    ENEMY_PROJ_SPRITE_PATHS[key],
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      mat.map = tex;
      mat.userData.ready = true;
      mat.needsUpdate = true;
    },
    undefined,
    () => { mat.userData.ready = false; }
  );
  return mat;
}

function getOverchargeSpriteMaterial(key) {
  if (!key || !OVERCHARGE_SPRITE_PATHS[key]) return null;
  if (_overchargeMatCache.has(key)) return _overchargeMatCache.get(key);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 1.0,
    alphaTest: 0.03,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  mat.userData.ready = false;
  _overchargeMatCache.set(key, mat);
  _spriteTexLoader.load(
    OVERCHARGE_SPRITE_PATHS[key],
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      mat.map = tex;
      mat.userData.ready = true;
      mat.needsUpdate = true;
    },
    undefined,
    () => { mat.userData.ready = false; }
  );
  return mat;
}

export function preloadProjectileSprites() {
  if (_preloadedAll) return;
  _preloadedAll = true;
  for (const key of Object.keys(PROJ_SPRITE_PATHS)) getProjectileSpriteMaterial(key);
}

export function preloadEnemyProjectileSprites() {
  if (_preloadedEnemySprites) return;
  _preloadedEnemySprites = true;
  for (const key of Object.keys(ENEMY_PROJ_SPRITE_PATHS)) getEnemyProjectileMaterial(key);
}

export function preloadOverchargeSprites() {
  if (_preloadedOvercharge) return;
  _preloadedOvercharge = true;
  for (const key of Object.keys(OVERCHARGE_SPRITE_PATHS)) getOverchargeSpriteMaterial(key);
}

export function resolveOverchargeKey(car) {
  const fam = car?.vfxFamily || 'ballistic';
  if (car?.tier === 'leg' && (car?.index === 3 || car?.index === 6)) return 'oc_10_cosmic_omega';
  return FAMILY_TO_OVERCHARGE[fam] || 'oc_01_ballistic';
}

export function resolveEnemyProjectileKey(sourceId, enraged = false) {
  if (sourceId === 'car') return 'eproj_01_crimson_bolt';
  if (sourceId === 'heli') return 'eproj_02_heli_rocket';
  if (sourceId === 'truck') return 'eproj_03_heavy_shell';
  if (sourceId === 'boss_01_juggernaut') return enraged ? 'eproj_04_plasma_orb' : 'eproj_03_heavy_shell';
  if (sourceId === 'boss_02_twin_heli') return enraged ? 'eproj_04_plasma_orb' : 'eproj_02_heli_rocket';
  if (sourceId === 'boss_03_laser_crawler') return 'eproj_05_laser_needle';
  if (sourceId === 'boss_04_cryo_plow') return 'eproj_06_cryo_spike';
  return 'eproj_04_plasma_orb';
}

export function isContinuousLaserWeapon(weapon, familyId = '') {
  const fam = familyId || weapon?.vfxFamily || '';
  if (fam === 'laser') return true;
  const n = (weapon?.nameAr || '').toLowerCase();
  return n.includes('ليزر') || n.includes('شعاع');
}

export function resolveLuminousStyle(familyId = 'ballistic') {
  if (familyId === 'cryo' || familyId === 'bio_acid') return 'shard';
  if (familyId === 'plasma' || familyId === 'volt' || familyId === 'cosmic_omega') return 'orb';
  if (familyId === 'sonic' || familyId === 'void') return 'wave';
  return 'tracer';
}

export function resolveProjectileSpriteKey(weapon, kind = 'primary', familyId = '') {
  const tier = weapon?.tier || 'std';
  const fam = familyId || weapon?.vfxFamily || 'ballistic';
  const idx = Number(weapon?.index || 1);

  if (kind === 'drone') {
    if (tier === 'leg') {
      const dLeg = {
        void: 'proj_leg_01_void_vortex', plasma: 'proj_leg_02_storm_orb', volt: 'proj_leg_03_emp_pulse',
        bio_acid: 'proj_leg_04_venom_acid', laser: 'proj_leg_06_solar_lance', cosmic_omega: 'proj_leg_06_solar_lance',
        cryo: 'proj_leg_07_prism_shard', sonic: 'proj_leg_07_prism_shard'
      };
      return dLeg[fam] || (idx % 2 === 0 ? 'proj_leg_06_solar_lance' : 'proj_leg_02_storm_orb');
    }
    if (tier === 'vip') {
      const dVip = {
        ballistic: 'proj_vip_04_rail_dart', incendiary: 'proj_vip_03_solar_fireball', cryo: 'proj_vip_08_cryo_shard',
        volt: 'proj_vip_05_tesla_arc', laser: 'proj_vip_02_laser_pulse', plasma: 'proj_vip_01_plasma_bolt',
        bio_acid: 'proj_vip_06_cyber_saw', sonic: 'proj_vip_07_sonic_wave', void: 'proj_leg_01_void_vortex',
        cosmic_omega: 'proj_vip_10_magma_cluster'
      };
      return dVip[fam] || 'proj_vip_01_plasma_bolt';
    }
    const dStd = {
      ballistic: idx === 1 ? 'proj_vip_01_plasma_bolt' : 'proj_vip_09_twin_tracer',
      incendiary: 'proj_vip_03_solar_fireball', cryo: 'proj_vip_08_cryo_shard', volt: 'proj_vip_05_tesla_arc',
      laser: 'proj_vip_02_laser_pulse', plasma: 'proj_vip_01_plasma_bolt', bio_acid: 'proj_leg_04_venom_acid',
      sonic: 'proj_vip_07_sonic_wave', void: 'proj_leg_03_emp_pulse', cosmic_omega: 'proj_vip_04_rail_dart'
    };
    return dStd[fam] || 'proj_vip_01_plasma_bolt';
  }

  if (kind === 'side') {
    if (tier === 'leg') {
      const sLeg = {
        void: 'proj_leg_01_void_vortex', plasma: 'proj_leg_02_storm_orb', volt: 'proj_leg_03_emp_pulse',
        bio_acid: 'proj_leg_04_venom_acid', incendiary: 'proj_leg_05_crimson_missile',
        laser: 'proj_leg_06_solar_lance', cosmic_omega: 'proj_leg_05_crimson_missile',
        cryo: 'proj_leg_07_prism_shard', sonic: 'proj_leg_07_prism_shard'
      };
      return sLeg[fam] || 'proj_leg_05_crimson_missile';
    }
    if (tier === 'vip') {
      const sVip = {
        ballistic: 'proj_leg_05_crimson_missile', incendiary: 'proj_vip_10_magma_cluster', cryo: 'proj_vip_08_cryo_shard',
        volt: 'proj_vip_05_tesla_arc', laser: 'proj_vip_02_laser_pulse', plasma: 'proj_vip_01_plasma_bolt',
        bio_acid: 'proj_vip_06_cyber_saw', sonic: 'proj_vip_07_sonic_wave', void: 'proj_leg_01_void_vortex',
        cosmic_omega: 'proj_vip_10_magma_cluster'
      };
      return sVip[fam] || 'proj_vip_10_magma_cluster';
    }
    const sStd = {
      ballistic: idx <= 2 ? 'proj_std_02_rocket' : 'proj_std_03_heavy_shell',
      incendiary: idx === 5 ? 'proj_vip_03_solar_fireball' : 'proj_std_02_rocket',
      cryo: 'proj_vip_08_cryo_shard', volt: 'proj_vip_05_tesla_arc', laser: 'proj_vip_02_laser_pulse',
      plasma: 'proj_vip_01_plasma_bolt', bio_acid: 'proj_leg_04_venom_acid', sonic: 'proj_vip_07_sonic_wave',
      void: 'proj_leg_01_void_vortex', cosmic_omega: 'proj_vip_10_magma_cluster'
    };
    return sStd[fam] || 'proj_std_02_rocket';
  }

  if (tier === 'leg') {
    const legMap = {
      void: 'proj_leg_01_void_vortex', plasma: 'proj_leg_02_storm_orb', volt: 'proj_leg_03_emp_pulse',
      bio_acid: 'proj_leg_04_venom_acid', incendiary: 'proj_leg_05_crimson_missile',
      laser: 'proj_leg_06_solar_lance', cosmic_omega: 'proj_leg_06_solar_lance',
      cryo: 'proj_leg_07_prism_shard', sonic: 'proj_leg_07_prism_shard'
    };
    return legMap[fam] || 'proj_leg_06_solar_lance';
  }
  if (tier === 'vip') {
    const vipMap = {
      plasma: 'proj_vip_01_plasma_bolt', laser: 'proj_vip_02_laser_pulse', incendiary: 'proj_vip_03_solar_fireball',
      ballistic: idx >= 7 ? 'proj_vip_04_rail_dart' : 'proj_vip_09_twin_tracer',
      volt: 'proj_vip_05_tesla_arc', bio_acid: 'proj_vip_06_cyber_saw', sonic: 'proj_vip_07_sonic_wave',
      cryo: 'proj_vip_08_cryo_shard', void: 'proj_vip_02_laser_pulse', cosmic_omega: 'proj_vip_10_magma_cluster'
    };
    return vipMap[fam] || 'proj_vip_01_plasma_bolt';
  }
  const stdMap = {
    ballistic: idx === 1 ? 'proj_std_01_bullet' : (idx === 2 ? 'proj_vip_09_twin_tracer' : 'proj_std_03_heavy_shell'),
    incendiary: idx === 3 ? 'proj_vip_03_solar_fireball' : 'proj_std_02_rocket',
    cryo: 'proj_vip_08_cryo_shard', volt: 'proj_vip_05_tesla_arc', laser: 'proj_vip_02_laser_pulse',
    plasma: 'proj_vip_01_plasma_bolt', bio_acid: 'proj_leg_04_venom_acid', sonic: 'proj_vip_07_sonic_wave',
    void: 'proj_std_03_heavy_shell', cosmic_omega: 'proj_vip_04_rail_dart'
  };
  return stdMap[fam] || 'proj_std_01_bullet';
}

export class Vfx3D {
  constructor(scene, qualityPreset) {
    this.scene = scene;
    this.quality = qualityPreset;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    preloadProjectileSprites();
    preloadOverchargeSprites();
    preloadEnemyProjectileSprites();

    this.glowTex = getSoftGlowTexture();
    this.streakTex = getEnergyStreakTexture();
    this.muzzleTex = getMuzzleConeTexture();
    this.matCache = new Map();
    this.addStreakMatCache = new Map();
    this.addBasicMatCache = new Map();

    // =========================================================================
    // Shared Geometries (Allocated ONCE — Zero Runtime GPU Allocations!)
    // =========================================================================
    // A. Volumetric 3D Tracer Spear (white-hot inner core + colored shell + crossed 90° aura planes)
    const spearCoreGeo = new THREE.CylinderGeometry(0.055, 0.085, 1.55, 6);
    spearCoreGeo.rotateX(Math.PI / 2);
    const spearJacketGeo = new THREE.CylinderGeometry(0.125, 0.165, 1.78, 6);
    spearJacketGeo.rotateX(Math.PI / 2);
    const auraPlaneH = new THREE.PlaneGeometry(0.86, 2.55);
    auraPlaneH.rotateX(-Math.PI / 2);
    const auraPlaneV = new THREE.PlaneGeometry(0.86, 2.55);
    auraPlaneV.rotateX(-Math.PI / 2);
    auraPlaneV.rotateZ(Math.PI / 2);

    // B. 3D Faceted Crystal Shard (cryo / bio_acid)
    const shardCoreGeo = new THREE.OctahedronGeometry(0.17, 0);
    shardCoreGeo.scale(0.68, 0.55, 2.45);
    const shardOuterGeo = new THREE.OctahedronGeometry(0.27, 0);
    shardOuterGeo.scale(0.82, 0.65, 2.65);

    // C. 3D Luminous Plasma/Volt Orb (hot white core + saturated energy shell + crossed glow)
    const plasmaCoreGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const plasmaShellGeo = new THREE.SphereGeometry(0.30, 10, 8);
    const plasmaGlowH = new THREE.PlaneGeometry(1.15, 1.55);
    plasmaGlowH.rotateX(-Math.PI / 2);
    const plasmaGlowV = new THREE.PlaneGeometry(1.15, 1.55);
    plasmaGlowV.rotateX(-Math.PI / 2);
    plasmaGlowV.rotateZ(Math.PI / 2);

    // D. Expanding 3D Energy Crescent Arc (sonic / void — belly bows forward toward -Z!)
    const waveCoreGeo = new THREE.TorusGeometry(0.64, 0.075, 6, 16, Math.PI * 0.84);
    waveCoreGeo.rotateZ(Math.PI * 0.08);
    waveCoreGeo.rotateX(-Math.PI / 2);
    const waveAuraGeo = new THREE.TorusGeometry(0.66, 0.19, 6, 16, Math.PI * 0.88);
    waveAuraGeo.rotateZ(Math.PI * 0.06);
    waveAuraGeo.rotateX(-Math.PI / 2);

    // E. Side Missiles, Enemy Projectiles & Overcharge Planes
    const missileGeo = new THREE.ConeGeometry(0.14, 0.92, 6);
    missileGeo.rotateX(-Math.PI / 2);
    const missilePlaneGeo = new THREE.PlaneGeometry(2.90, 2.90);
    missilePlaneGeo.rotateX(-Math.PI / 2);
    missilePlaneGeo.rotateY(Math.PI / 2);

    const enemyPlaneGeo = new THREE.PlaneGeometry(2.35, 2.35);
    enemyPlaneGeo.rotateX(-Math.PI / 2);
    enemyPlaneGeo.rotateY(Math.PI / 2);

    const orbRimGeo = new THREE.SphereGeometry(0.38, 8, 8);
    const orbMidGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const orbCoreGeo = new THREE.SphereGeometry(0.15, 6, 6);
    const debrisGeo = new THREE.BoxGeometry(0.24, 0.14, 0.30);
    const fireballGeo = new THREE.SphereGeometry(0.72, 10, 10);
    const ringGeo = new THREE.RingGeometry(0.62, 0.96, 20);
    ringGeo.rotateX(-Math.PI / 2);

    const rimMat = new THREE.MeshBasicMaterial({ color: 0x090412, transparent: true, opacity: 0.78 });
    const whiteMat = this._getBasicMat(0xffffff);
    const defaultAuraMat = this._getStreakAddMat(0xfde047);
    const defaultAddMat = this._getAddBasicMat(0xfde047);
    const defaultMissileSpriteMat = getProjectileSpriteMaterial('proj_std_02_rocket') || whiteMat;
    const defaultEnemyMat = getEnemyProjectileMaterial('eproj_01_crimson_bolt') || whiteMat;

    // =========================================================================
    // 1. Pre-allocated 3D Luminous Friendly Bolt Pool (120 slots)
    // =========================================================================
    this.projectiles = [];
    this._boltsPool = [];
    for (let i = 0; i < 120; i++) {
      const grp = new THREE.Group();

      // 1a) Tracer Spear Rig (ballistic / incendiary)
      const tracerRig = new THREE.Group();
      const tCore = new THREE.Mesh(spearCoreGeo, whiteMat);
      const tJacket = new THREE.Mesh(spearJacketGeo, defaultAddMat);
      const tAuraH = new THREE.Mesh(auraPlaneH, defaultAuraMat);
      const tAuraV = new THREE.Mesh(auraPlaneV, defaultAuraMat);
      tracerRig.add(tAuraH, tAuraV, tJacket, tCore);

      // 1b) Crystal Shard Rig (cryo / bio_acid)
      const shardRig = new THREE.Group();
      const sCore = new THREE.Mesh(shardCoreGeo, whiteMat);
      const sOuter = new THREE.Mesh(shardOuterGeo, defaultAddMat);
      const sAuraH = new THREE.Mesh(auraPlaneH, defaultAuraMat);
      const sAuraV = new THREE.Mesh(auraPlaneV, defaultAuraMat);
      shardRig.add(sAuraH, sAuraV, sOuter, sCore);
      shardRig.visible = false;

      // 1c) Plasma/Volt Orb Rig (sine-wave helix!)
      const orbRig = new THREE.Group();
      const oCore = new THREE.Mesh(plasmaCoreGeo, whiteMat);
      const oShell = new THREE.Mesh(plasmaShellGeo, defaultAddMat);
      const oGlowH = new THREE.Mesh(plasmaGlowH, defaultAuraMat);
      const oGlowV = new THREE.Mesh(plasmaGlowV, defaultAuraMat);
      orbRig.add(oGlowH, oGlowV, oShell, oCore);
      orbRig.visible = false;

      // 1d) Expanding Crescent Wave Rig (sonic / void!)
      const waveRig = new THREE.Group();
      const wCore = new THREE.Mesh(waveCoreGeo, whiteMat);
      const wAura = new THREE.Mesh(waveAuraGeo, defaultAddMat);
      waveRig.add(wAura, wCore);
      waveRig.visible = false;

      grp.add(tracerRig, shardRig, orbRig, waveRig);
      grp.visible = false;
      this.group.add(grp);

      const slot = {
        mesh: grp,
        tracerRig, tJacket, tAuraH, tAuraV,
        shardRig, sOuter, sAuraH, sAuraV,
        orbRig, oShell, oGlowH, oGlowV,
        waveRig, wAura,
        activeRig: tracerRig,
        style: 'tracer',
        friendly: true, kind: 'primary', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0xffffff, homing: false, pierce: 1, spin: 0,
        launchTimer: 0, targetVz: 0, isBeam: false,
        waveAmp: 0, waveFreq: 0, wavePhase: 0, baseX: 0, age: 0,
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0
      };
      this._boltsPool.push(slot);
      this.projectiles.push(slot);
    }

    // =========================================================================
    // 2. Pre-allocated Side Missile Pool (36 slots — Heavy .webp Sprites + Ribbon Trails!)
    // =========================================================================
    this._missilesPool = [];
    for (let i = 0; i < 36; i++) {
      const grp = new THREE.Group();
      const coreMesh = new THREE.Mesh(missileGeo, whiteMat);
      const spriteMesh = new THREE.Mesh(missilePlaneGeo, defaultMissileSpriteMat);
      spriteMesh.visible = false;
      grp.add(coreMesh);
      grp.add(spriteMesh);
      grp.visible = false;
      this.group.add(grp);
      const slot = {
        mesh: grp, coreMesh, spriteMesh,
        friendly: true, kind: 'side', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0xffffff, homing: false, pierce: 1, spin: 0,
        launchTimer: 0, targetVz: 0, isBeam: false,
        waveAmp: 0, waveFreq: 0, wavePhase: 0, baseX: 0, age: 0,
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0
      };
      this._missilesPool.push(slot);
      this.projectiles.push(slot);
    }

    // =========================================================================
    // 3. Pre-allocated High-Contrast Enemy & Boss Projectile Pool (64 slots — 6 .webp Sprites!)
    // =========================================================================
    this._enemyPool = [];
    for (let i = 0; i < 64; i++) {
      const grp = new THREE.Group();
      const orbFallback = new THREE.Group();
      orbFallback.add(new THREE.Mesh(orbRimGeo, rimMat));
      const mid = new THREE.Mesh(orbMidGeo, this._getBasicMat(0xf43f5e));
      orbFallback.add(mid);
      orbFallback.add(new THREE.Mesh(orbCoreGeo, whiteMat));
      const spriteM = new THREE.Mesh(enemyPlaneGeo, defaultEnemyMat);
      spriteM.visible = false;
      grp.add(orbFallback, spriteM);
      grp.visible = false;
      this.group.add(grp);
      const slot = {
        mesh: grp, orbFallback, midMesh: mid, spriteMesh: spriteM,
        friendly: false, kind: 'enemy', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0xf43f5e, homing: false, pierce: 1, spin: 0,
        launchTimer: 0, targetVz: 0, isBeam: false, spriteKey: '',
        waveAmp: 0, waveFreq: 0, wavePhase: 0, baseX: 0, age: 0,
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0
      };
      this._enemyPool.push(slot);
      this.projectiles.push(slot);
    }

    // =========================================================================
    // 3B. Pre-allocated 3D-Rendered Overcharge Warhead Pool (4 slots — 10 .webp Warheads!)
    // =========================================================================
    this._overchargePool = [];
    const ocPlaneGeo = new THREE.PlaneGeometry(5.2, 5.2);
    ocPlaneGeo.rotateX(-Math.PI / 2);
    ocPlaneGeo.rotateY(Math.PI / 2);
    const ocGlowGeo = new THREE.PlaneGeometry(4.0, 6.0);
    ocGlowGeo.rotateX(-Math.PI / 2);
    const ocCoreGeo = new THREE.CylinderGeometry(0.38, 0.52, 3.4, 10);
    ocCoreGeo.rotateX(Math.PI / 2);
    const ocCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const defaultOcMat = getOverchargeSpriteMaterial('oc_01_ballistic') || ocCoreMat;
    for (let i = 0; i < 4; i++) {
      const grp = new THREE.Group();
      const spriteM = new THREE.Mesh(ocPlaneGeo, defaultOcMat);
      spriteM.position.y = 0.08;
      const glowMat = new THREE.MeshBasicMaterial({
        map: this.glowTex, color: 0x38bdf8, transparent: true, opacity: 0.58,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const glowM = new THREE.Mesh(ocGlowGeo, glowMat);
      glowM.position.y = -0.05;
      const fallbackM = new THREE.Mesh(ocCoreGeo, ocCoreMat);
      fallbackM.visible = false;
      grp.add(glowM, spriteM, fallbackM);
      grp.visible = false;
      this.group.add(grp);
      const slot = {
        mesh: grp, spriteMesh: spriteM, glowMesh: glowM, glowMat, coreMesh: fallbackM,
        friendly: true, kind: 'overcharge', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0x38bdf8, homing: false, pierce: 99, spin: 0, hitIds: new Set(),
        waveAmp: 0, waveFreq: 0, wavePhase: 0, baseX: 0, age: 0,
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0
      };
      this._overchargePool.push(slot);
      this.projectiles.push(slot);
    }

    // =========================================================================
    // 3C. Pre-allocated REAL Continuous 3D Laser Beams (6 slots — Primary/Side/Drone Lasers!)
    // =========================================================================
    this._playerLasers = [];
    const laserUnitH = new THREE.PlaneGeometry(1.0, 1.0);
    laserUnitH.rotateX(-Math.PI / 2);
    const laserUnitV = new THREE.PlaneGeometry(1.0, 1.0);
    laserUnitV.rotateX(-Math.PI / 2);
    laserUnitV.rotateZ(Math.PI / 2);
    const contactFlareGeo = new THREE.PlaneGeometry(1.45, 1.45);
    contactFlareGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const root = new THREE.Group();
      const beamGrp = new THREE.Group();
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e, transparent: true, opacity: 0.68,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.96,
        side: THREE.DoubleSide, depthWrite: false
      });
      const outerH = new THREE.Mesh(laserUnitH, outerMat);
      const outerV = new THREE.Mesh(laserUnitV, outerMat);
      const coreH = new THREE.Mesh(laserUnitH, coreMat);
      const coreV = new THREE.Mesh(laserUnitV, coreMat);
      coreH.scale.set(0.36, 1, 1);
      coreV.scale.set(1, 0.36, 1);
      beamGrp.add(outerH, outerV, coreH, coreV);

      const originMat = new THREE.MeshBasicMaterial({
        map: this.glowTex, color: 0xffffff, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const originFlare = new THREE.Mesh(contactFlareGeo, originMat);

      const hitMat = new THREE.MeshBasicMaterial({
        map: this.glowTex, color: 0xf43f5e, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const hitFlare = new THREE.Mesh(contactFlareGeo, hitMat);
      const hitCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), whiteMat);

      root.add(beamGrp, originFlare, hitFlare, hitCore);
      root.visible = false;
      this.group.add(root);
      this._playerLasers.push({
        root, beamGrp, outerMat, coreMat, originFlare, originMat, hitFlare, hitMat, hitCore,
        usedThisFrame: false
      });
    }

    // =========================================================================
    // 3D. Pre-allocated Dynamic Fading Ribbon Trail Pool (160 slots — Curved Light Streaks!)
    // =========================================================================
    this._trailsPool = [];
    const trailGeo = new THREE.PlaneGeometry(0.46, 1.55);
    trailGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 160; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.streakTex, color: 0x38bdf8, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const m = new THREE.Mesh(trailGeo, mat);
      m.visible = false;
      this.group.add(m);
      this._trailsPool.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.14, baseW: 1, baseL: 1 });
    }

    // =========================================================================
    // 3E. Pre-allocated 3D Brass Shell Casings Pool (42 slots — Ballistic Turret Ejection!)
    // =========================================================================
    this._casingsPool = [];
    const casingGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.17, 6);
    const casingMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, emissive: 0x92400e, emissiveIntensity: 0.45, metalness: 0.95, roughness: 0.18
    });
    for (let i = 0; i < 42; i++) {
      const m = new THREE.Mesh(casingGeo, casingMat);
      m.visible = false;
      this.group.add(m);
      this._casingsPool.push({ mesh: m, active: false, vx: 0, vy: 0, vz: 0, vrx: 0, vrz: 0, life: 0, bounced: false });
    }

    // =========================================================================
    // 3F. Pre-allocated Crisp Expanding Impact Ring Pool (36 slots — Arcade Hit Feedback!)
    // =========================================================================
    this._impactRings = [];
    const impRingGeo = new THREE.RingGeometry(0.32, 0.52, 18);
    impRingGeo.rotateX(-Math.PI / 3.1); // Tilted toward 45° oblique camera for max pop!
    const impDotGeo = new THREE.SphereGeometry(0.18, 6, 6);
    for (let i = 0; i < 36; i++) {
      const grp = new THREE.Group();
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const rMesh = new THREE.Mesh(impRingGeo, rMat);
      const dMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const dMesh = new THREE.Mesh(impDotGeo, dMat);
      grp.add(rMesh, dMesh);
      grp.visible = false;
      this.group.add(grp);
      this._impactRings.push({ mesh: grp, rMesh, rMat, dMesh, dMat, active: false, life: 0, maxLife: 0.14, maxScale: 1.6 });
    }

    // 3G. Pooled 3D Chain-Lightning Arcs (Volt-05 4s Transformation — Zero-Alloc!)
    this.lightningArcs = [];
    const arcGeo = new THREE.PlaneGeometry(0.42, 1.0);
    arcGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const m = new THREE.Mesh(arcGeo, mat);
      m.visible = false;
      this.group.add(m);
      this.lightningArcs.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.16 });
    }

    // =========================================================================
    // 4. Pre-allocated Directional 3D Muzzle Flash Cones (24 slots — Crossed Starburst Cones!)
    // =========================================================================
    this.flashes = [];
    const coneHGeo = new THREE.PlaneGeometry(0.95, 1.65);
    coneHGeo.rotateX(-Math.PI / 2);
    coneHGeo.translate(0, 0, -0.68);
    const coneVGeo = new THREE.PlaneGeometry(0.95, 1.65);
    coneVGeo.rotateX(-Math.PI / 2);
    coneVGeo.rotateZ(Math.PI / 2);
    coneVGeo.translate(0, 0, -0.68);
    const coreSpikeGeo = new THREE.ConeGeometry(0.14, 0.95, 6);
    coreSpikeGeo.rotateX(-Math.PI / 2);
    coreSpikeGeo.translate(0, 0, -0.45);
    for (let i = 0; i < 24; i++) {
      const grp = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        map: this.muzzleTex, color: 0xfde047, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const cH = new THREE.Mesh(coneHGeo, mat);
      const cV = new THREE.Mesh(coneVGeo, mat);
      const cSpike = new THREE.Mesh(coreSpikeGeo, whiteMat);
      grp.add(cH, cV, cSpike);
      grp.visible = false;
      this.group.add(grp);
      this.flashes.push({ mesh: grp, mat, active: false, life: 0, maxLife: 0.055 });
    }

    // 5. Pre-allocated Smoke Pool (32 slots — ZERO .clone() at runtime!)
    this.smoke = [];
    for (let i = 0; i < 32; i++) {
      const mat = new THREE.SpriteMaterial({ map: this.glowTex, color: 0x1e293b, transparent: true, opacity: 0.6, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.visible = false;
      this.group.add(sp);
      this.smoke.push({ mesh: sp, mat, active: false, vx: 0, vy: 0, vz: 0, size: 1, life: 0, maxLife: 0.5 });
    }

    // 6. Pre-allocated Explosion Pool (14 slots)
    this.explosions = [];
    for (let i = 0; i < 14; i++) {
      const grp = new THREE.Group();
      const fbMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
      const fb = new THREE.Mesh(fireballGeo, fbMat);
      grp.add(fb);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      grp.add(ring);
      grp.visible = false;
      this.group.add(grp);
      this.explosions.push({ mesh: grp, fb, fbMat, ring, ringMat, active: false, maxScale: 2, life: 0, maxLife: 0.3 });
    }

    // 7. Pre-allocated 3D Debris Pool (48 slots)
    this.debris = [];
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(debrisGeo, whiteMat);
      m.visible = false;
      this.group.add(m);
      this.debris.push({ mesh: m, active: false, vx: 0, vy: 0, vz: 0, vrot: 10, life: 0, maxLife: 0.6 });
    }

    // 8. Reusable Ultimate Spectacle Nodes + Pooled 3D Orbital Missile Barrage (Tariq!)
    this.ultEffects = this._buildReusableUltimates();
    this.activeUlt = null;
    this.orbitalMissiles = this._buildOrbitalMissilePool();
  }

  _buildOrbitalMissilePool() {
    const pool = [];
    const bodyGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.65, 8);
    const noseGeo = new THREE.ConeGeometry(0.22, 0.55, 8);
    noseGeo.rotateX(Math.PI);
    const tailGeo = new THREE.ConeGeometry(0.28, 1.1, 8);
    const retGeo = new THREE.RingGeometry(1.1, 1.48, 24);
    retGeo.rotateX(-Math.PI / 2);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.22 });
    const noseMat = this._getBasicMat(0xf43f5e);
    const fireMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });

    for (let i = 0; i < 10; i++) {
      const mGrp = new THREE.Group();
      mGrp.add(new THREE.Mesh(bodyGeo, bodyMat));
      const nose = new THREE.Mesh(noseGeo, noseMat); nose.position.y = -1.08; mGrp.add(nose);
      const fire = new THREE.Mesh(tailGeo, fireMat); fire.position.y = 1.25; mGrp.add(fire);
      mGrp.visible = false;
      this.group.add(mGrp);

      const retMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const ret = new THREE.Mesh(retGeo, retMat);
      ret.visible = false;
      this.group.add(ret);

      pool.push({ mesh: mGrp, reticle: ret, retMat, active: false, delay: 0, tx: 0, tz: 0, y: 30, vy: 56, onImpact: null });
    }
    return pool;
  }

  spawnOrbitalBarrage(targets = [], onImpact = null) {
    const lanes = [-3.85, -1.28, 1.28, 3.85];
    for (let i = 0; i < this.orbitalMissiles.length; i++) {
      const slot = this.orbitalMissiles[i];
      const tgt = targets[i] || { x: lanes[i % 4] + (Math.random() - 0.5) * 0.8, z: -6 - (i % 5) * 6.5 };
      slot.active = true;
      slot.delay = i * 0.14;
      slot.tx = tgt.x;
      slot.tz = tgt.z;
      slot.y = 32;
      slot.vy = 62;
      slot.onImpact = onImpact;
      slot.mesh.position.set(slot.tx, slot.y, slot.tz);
      slot.mesh.visible = false;
      slot.reticle.position.set(slot.tx, 0.08, slot.tz);
      slot.reticle.scale.setScalar(1.2);
      slot.reticle.visible = true;
    }
  }

  _buildReusableUltimates() {
    const hole = new THREE.Group();
    hole.add(new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 16), new THREE.MeshBasicMaterial({ color: 0x030014 })));
    const h1 = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.30, 10, 28), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending }));
    h1.rotation.x = Math.PI / 2.6; hole.add(h1);
    const h2 = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.14, 8, 28), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending }));
    h2.rotation.x = -Math.PI / 3; hole.add(h2);
    hole.visible = false;
    this.group.add(hole);

    const emp = new THREE.Group();
    const eMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const eRing = new THREE.Mesh(new THREE.RingGeometry(2.5, 4.6, 32), eMat);
    eRing.rotation.x = -Math.PI / 2; emp.add(eRing);
    emp.visible = false;
    this.group.add(emp);

    const beamGrp = new THREE.Group();
    const bMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.62, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const bCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, 24, 14, 1, true), bMat);
    bCyl.position.y = 12; beamGrp.add(bCyl);
    beamGrp.visible = false;
    this.group.add(beamGrp);

    // D. Steerable Continuous Railgun Beam (Saqr 4s Transformation!)
    const railgun = new THREE.Group();
    const rgCoreGeo = new THREE.PlaneGeometry(1.15, 58);
    rgCoreGeo.rotateX(-Math.PI / 2);
    const rgCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false });
    const rgCore = new THREE.Mesh(rgCoreGeo, rgCoreMat);
    rgCore.position.set(0, 1.25, -30);
    const rgOuterGeo = new THREE.PlaneGeometry(2.65, 58);
    rgOuterGeo.rotateX(-Math.PI / 2);
    const rgOuterMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.64, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const rgOuter = new THREE.Mesh(rgOuterGeo, rgOuterMat);
    rgOuter.position.set(0, 1.20, -30);
    railgun.add(rgOuter, rgCore);
    railgun.visible = false;
    this.group.add(railgun);

    // E. Jet Inferno Afterburner Flaming Corridor (Rakan 4s Transformation!)
    const napalm = new THREE.Group();
    const npGeo = new THREE.PlaneGeometry(5.6, 22);
    npGeo.rotateX(-Math.PI / 2);
    const npMat = new THREE.MeshBasicMaterial({ map: this.glowTex, color: 0xf97316, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const npFront = new THREE.Mesh(npGeo, npMat);
    npFront.position.set(0, 0.35, -9.5);
    const npBack = new THREE.Mesh(npGeo, npMat);
    npBack.position.set(0, 0.25, 8.5);
    napalm.add(npFront, npBack);
    napalm.visible = false;
    this.group.add(napalm);

    return { hole, emp, beamGrp, beamMat: bMat, railgun, rgOuterMat, napalm, npMat };
  }

  _getBasicMat(hexColor) {
    if (this.matCache.has(hexColor)) return this.matCache.get(hexColor);
    const m = new THREE.MeshBasicMaterial({ color: hexColor });
    this.matCache.set(hexColor, m);
    return m;
  }

  _getStreakAddMat(hexColor) {
    if (this.addStreakMatCache.has(hexColor)) return this.addStreakMatCache.get(hexColor);
    const m = new THREE.MeshBasicMaterial({
      map: this.streakTex, color: hexColor, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    this.addStreakMatCache.set(hexColor, m);
    return m;
  }

  _getAddBasicMat(hexColor) {
    if (this.addBasicMatCache.has(hexColor)) return this.addBasicMatCache.get(hexColor);
    const m = new THREE.MeshBasicMaterial({
      color: hexColor, transparent: true, opacity: 0.78,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    this.addBasicMatCache.set(hexColor, m);
    return m;
  }

  reset() {
    for (const p of this.projectiles) { p.active = false; p.mesh.visible = false; }
    for (const f of this.flashes) { f.active = false; f.mesh.visible = false; }
    for (const s of this.smoke) { s.active = false; s.mesh.visible = false; }
    for (const e of this.explosions) { e.active = false; e.mesh.visible = false; }
    for (const d of this.debris) { d.active = false; d.mesh.visible = false; }
    for (const a of this.lightningArcs) { a.active = false; a.mesh.visible = false; }
    for (const tr of this._trailsPool) { tr.active = false; tr.mesh.visible = false; }
    for (const cs of this._casingsPool) { cs.active = false; cs.mesh.visible = false; }
    for (const ir of this._impactRings) { ir.active = false; ir.mesh.visible = false; }
    for (const lb of this._playerLasers) { lb.root.visible = false; lb.usedThisFrame = false; }
    this.ultEffects.hole.visible = false;
    this.ultEffects.emp.visible = false;
    this.ultEffects.beamGrp.visible = false;
    this.ultEffects.railgun.visible = false;
    this.ultEffects.napalm.visible = false;
    this.activeUlt = null;
    for (const om of this.orbitalMissiles) { om.active = false; om.mesh.visible = false; om.reticle.visible = false; }
  }

  // ===========================================================================
  // REAL Continuous 3D Laser Beam Control (Primary / Side / Drone Laser Weapons)
  // ===========================================================================
  beginLaserFrame() {
    for (const lb of this._playerLasers) lb.usedThisFrame = false;
  }

  setContinuousLaser(slotIdx, { x, y, z, endZ, colorHex = 0xf43f5e, width = 0.56, hitTarget = false }) {
    const lb = this._playerLasers[slotIdx % this._playerLasers.length];
    if (!lb) return;
    lb.usedThisFrame = true;
    const len = Math.max(0.8, z - endZ);
    const midZ = (z + endZ) * 0.5;
    const pulse = 0.86 + Math.sin(performance.now() * 0.048 + slotIdx * 1.7) * 0.18;

    lb.outerMat.color.setHex(colorHex);
    lb.hitMat.color.setHex(colorHex);
    lb.originMat.color.setHex(colorHex);

    lb.beamGrp.position.set(x, y, midZ);
    lb.beamGrp.scale.set(width * pulse, width * pulse, len);

    lb.originFlare.position.set(x, y, z - 0.15);
    lb.originFlare.scale.setScalar(width * 1.35 * pulse);

    lb.hitFlare.visible = hitTarget;
    lb.hitCore.visible = hitTarget;
    if (hitTarget) {
      lb.hitFlare.position.set(x, y, endZ + 0.15);
      lb.hitFlare.scale.setScalar(width * 2.15 * pulse);
      lb.hitFlare.rotation.y += 0.25;
      lb.hitCore.position.set(x, y, endZ + 0.15);
      lb.hitCore.scale.setScalar(0.85 * pulse);
    }

    lb.root.visible = true;
  }

  endLaserFrame() {
    for (const lb of this._playerLasers) {
      if (!lb.usedThisFrame && lb.root.visible) lb.root.visible = false;
    }
  }

  // ===========================================================================
  // Spawn Luminous 3D Fast Projectile OR Heavy Side Missile
  // ===========================================================================
  spawnFriendlyBolt({
    x, y, z, vx, vz, damage, colorHex,
    kind = 'primary', homing = false, pierce = 1,
    scale = 1.0, stretchZ = 1.0, spriteKey = null,
    launchBoost = false, targetVz = 0, isBeam = false,
    familyId = 'ballistic', waveAmp = 0, waveFreq = 14, waveSign = 1
  }) {
    const pool = kind === 'side' ? this._missilesPool : this._boltsPool;
    const slot = pool.find((p) => !p.active);
    if (!slot) return null;

    slot.active = true;
    slot.kind = kind;
    slot.x = x; slot.y = y; slot.z = z;
    slot.baseX = x;
    slot.vx = vx; slot.vz = vz;
    slot.damage = damage; slot.colorHex = colorHex;
    slot.homing = homing; slot.pierce = pierce;
    slot.launchTimer = launchBoost ? 0.22 : 0;
    slot.targetVz = launchBoost ? (targetVz || vz * 2.15) : vz;
    slot.isBeam = Boolean(isBeam);
    slot.age = 0;
    slot.trailCd = 0;
    slot.baseScale = scale;
    slot.extraRx = 0;

    if (kind === 'side') {
      // Heavy Side Missiles keep crisp .webp sprites + dynamic ribbon trails & Launch Boost!
      const resolvedKey = spriteKey || 'proj_std_02_rocket';
      const spriteMat = getProjectileSpriteMaterial(resolvedKey);
      const useSprite = Boolean(spriteMat && spriteMat.userData.ready);
      slot.spin = (useSprite && SPINNING_SPRITES.has(resolvedKey)) ? 11.5 : 0;
      slot.waveAmp = 0;
      slot.expandRate = 0;
      slot.mesh.position.set(x, y, z);
      slot.mesh.rotation.set(0, Math.atan2(-vx, -vz), 0);
      slot.spriteMesh.rotation.set(0, 0, 0);
      if (useSprite) {
        slot.spriteMesh.material = spriteMat;
        slot.spriteMesh.visible = true;
        slot.coreMesh.visible = false;
        slot.mesh.scale.set(scale, scale, scale * stretchZ);
      } else {
        slot.spriteMesh.visible = false;
        slot.coreMesh.visible = true;
        slot.coreMesh.material = this._getBasicMat(colorHex);
        slot.mesh.scale.setScalar(scale);
      }
      if (launchBoost) this.spawnSmoke(x, y, z + 0.35, false, 0.56);
    } else {
      // Fast Primary & Drone Weapons -> True 3D Volumetric Luminous Rigs!
      const style = resolveLuminousStyle(familyId);
      slot.style = style;
      slot.tracerRig.visible = style === 'tracer';
      slot.shardRig.visible = style === 'shard';
      slot.orbRig.visible = style === 'orb';
      slot.waveRig.visible = style === 'wave';

      const auraMat = this._getStreakAddMat(colorHex);
      const addMat = this._getAddBasicMat(colorHex);

      if (style === 'tracer') {
        slot.activeRig = slot.tracerRig;
        slot.tJacket.material = addMat;
        slot.tAuraH.material = auraMat;
        slot.tAuraV.material = auraMat;
        slot.spin = 0;
        slot.waveAmp = 0;
        slot.expandRate = 0;
      } else if (style === 'shard') {
        slot.activeRig = slot.shardRig;
        slot.sOuter.material = addMat;
        slot.sAuraH.material = auraMat;
        slot.sAuraV.material = auraMat;
        slot.spin = 9.5;
        slot.waveAmp = 0;
        slot.expandRate = 0;
      } else if (style === 'orb') {
        slot.activeRig = slot.orbRig;
        slot.oShell.material = addMat;
        slot.oGlowH.material = auraMat;
        slot.oGlowV.material = auraMat;
        slot.spin = 0;
        slot.waveAmp = waveAmp;
        slot.waveFreq = waveFreq;
        slot.wavePhase = waveSign >= 0 ? 0 : Math.PI;
        slot.expandRate = 0;
      } else {
        // Expanding 3D Sonic / Void Crescent Wave!
        slot.activeRig = slot.waveRig;
        slot.wAura.material = addMat;
        slot.spin = 0;
        slot.waveAmp = 0;
        slot.expandRate = 2.65;
        slot.extraRx = 0.45;
      }

      slot.mesh.position.set(x, y, z);
      slot.mesh.rotation.set(0, Math.atan2(-vx, -vz), 0);
      slot.activeRig.rotation.set(0, 0, 0);
      const s = kind === 'drone' ? scale * 0.84 : scale;
      slot.baseScale = s;
      if (style === 'wave') {
        slot.mesh.scale.set(s * 0.85, s, s * 0.95);
      } else {
        slot.mesh.scale.set(s, s, s * stretchZ);
      }
    }

    slot.mesh.visible = true;
    return slot;
  }

  spawnTrailRibbon(x, y, z, rotY, colorHex, width = 1.0, length = 1.0, maxLife = 0.13) {
    const slot = this._trailsPool.find((t) => !t.active);
    if (!slot) return;
    slot.active = true;
    slot.life = maxLife;
    slot.maxLife = maxLife;
    slot.baseW = width;
    slot.baseL = length;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.72;
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, rotY, 0);
    slot.mesh.scale.set(width, 1, length);
    slot.mesh.visible = true;
  }

  spawnShellCasing(x, y, z, sideSign = 1) {
    if (this.quality?.id === 'medium' && Math.random() < 0.5) return;
    const slot = this._casingsPool.find((c) => !c.active);
    if (!slot) return;
    slot.active = true;
    slot.bounced = false;
    slot.life = 0.52;
    slot.vx = sideSign * (2.6 + Math.random() * 2.2);
    slot.vy = 2.8 + Math.random() * 1.8;
    slot.vz = 1.5 + Math.random() * 2.5;
    slot.vrx = 18 + Math.random() * 14;
    slot.vrz = 14 + Math.random() * 12;
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    slot.mesh.visible = true;
  }

  spawnImpactRing(x, y, z, colorHex = 0xfde047, scale = 1.0) {
    const slot = this._impactRings.find((r) => !r.active);
    if (!slot) return;
    slot.active = true;
    slot.life = 0.14;
    slot.maxLife = 0.14;
    slot.maxScale = 1.45 * scale;
    slot.rMat.color.setHex(colorHex);
    slot.rMat.opacity = 0.95;
    slot.dMat.color.setHex(0xffffff);
    slot.dMat.opacity = 0.92;
    slot.mesh.position.set(x, y, z);
    slot.rMesh.scale.setScalar(0.35 * scale);
    slot.dMesh.scale.setScalar(0.95 * scale);
    slot.mesh.visible = true;
  }

  spawnOverchargeBlast({ x, y, z, vz = -40, damage, colorHex = 0x38bdf8, chargeRatio = 1.0, overchargeKey = 'oc_01_ballistic', critical = false }) {
    const slot = this._overchargePool.find((p) => !p.active) || this._overchargePool[0];
    slot.active = true;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = 0; slot.vz = vz;
    slot.damage = damage;
    slot.colorHex = colorHex;
    slot.pierce = 99;
    slot.trailCd = 0;
    slot.hitIds.clear();

    const mat = getOverchargeSpriteMaterial(overchargeKey);
    const ready = Boolean(mat && mat.userData.ready);
    if (ready) {
      slot.spriteMesh.material = mat;
      slot.spriteMesh.visible = true;
      slot.coreMesh.visible = false;
    } else {
      slot.spriteMesh.visible = false;
      slot.coreMesh.visible = true;
    }
    slot.glowMat.color.setHex(critical ? 0xfacc15 : colorHex);
    slot.glowMat.opacity = critical ? 0.78 : 0.48;

    const sc = (0.76 + chargeRatio * 0.44) * (critical ? 1.16 : 1.0);
    slot.mesh.scale.set(sc, sc, sc);
    slot.mesh.position.set(x, y + 0.15, z);
    slot.mesh.rotation.set(0, 0, 0);
    slot.mesh.visible = true;
    return slot;
  }

  spawnSingleOrbitalMissile(tx, tz, onImpact = null) {
    const slot = this.orbitalMissiles.find((m) => !m.active);
    if (!slot) return;
    slot.active = true;
    slot.delay = 0.28;
    slot.tx = tx;
    slot.tz = tz;
    slot.y = 30;
    slot.vy = 66;
    slot.onImpact = onImpact;
    slot.mesh.position.set(tx, slot.y, tz);
    slot.mesh.visible = false;
    slot.reticle.position.set(tx, 0.08, tz);
    slot.reticle.scale.setScalar(1.25);
    slot.reticle.visible = true;
  }

  spawnLightningArc(x1, z1, x2, z2, colorHex = 0x22d3ee) {
    const slot = this.lightningArcs.find((a) => !a.active) || this.lightningArcs[0];
    const dx = x2 - x1, dz = z2 - z1;
    const dist = Math.max(0.5, Math.hypot(dx, dz));
    slot.active = true;
    slot.life = 0.16;
    slot.maxLife = 0.16;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.95;
    slot.mesh.position.set((x1 + x2) * 0.5, 1.35, (z1 + z2) * 0.5);
    slot.mesh.rotation.set(0, Math.atan2(dx, dz), 0);
    slot.mesh.scale.set(1.0 + Math.random() * 0.45, 1, dist);
    slot.mesh.visible = true;
  }

  setTransformVisual(type, active, px, pz, colorHex = 0xfacc15) {
    this.ultEffects.railgun.visible = active && type === 'railgun_beam';
    this.ultEffects.napalm.visible = active && type === 'napalm_wave';
    this.ultEffects.emp.visible = active && type === 'emp_dome';
    this.ultEffects.hole.visible = active && type === 'supernova_hole';
    if (!active) return;

    const pulse = 0.85 + Math.sin(performance.now() * 0.03) * 0.2;
    if (type === 'railgun_beam') {
      this.ultEffects.railgun.position.set(px, 0, pz);
      this.ultEffects.railgun.scale.set(pulse, 1, 1);
    } else if (type === 'napalm_wave') {
      this.ultEffects.napalm.position.set(px, 0, pz);
      this.ultEffects.npMat.opacity = 0.55 + Math.sin(performance.now() * 0.035) * 0.22;
    } else if (type === 'emp_dome') {
      this.ultEffects.emp.position.set(px, 0.22, pz);
      this.ultEffects.emp.rotation.y += 0.08;
      this.ultEffects.emp.scale.setScalar(0.92 + Math.sin(performance.now() * 0.02) * 0.1);
    } else if (type === 'supernova_hole') {
      this.ultEffects.hole.position.set(0, 2.2, -14.5);
      this.ultEffects.hole.rotation.y += 0.09;
    }
  }

  spawnEnemyOrb({ x, y, z, vx, vz, damage, colorHex = 0xf43f5e, spriteKey = 'eproj_01_crimson_bolt', scale = 1.0 }) {
    const slot = this._enemyPool.find((p) => !p.active);
    if (!slot) return null;
    slot.active = true;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = vx; slot.vz = vz;
    slot.damage = damage; slot.colorHex = colorHex;
    slot.spriteKey = spriteKey;

    const mat = getEnemyProjectileMaterial(spriteKey);
    const useSprite = Boolean(mat && mat.userData.ready);
    const isOrb = spriteKey === 'eproj_04_plasma_orb';
    const isLaser = spriteKey === 'eproj_05_laser_needle';

    slot.spin = isOrb ? 6.5 : 0;
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, Math.atan2(-vx, -vz), 0);
    slot.spriteMesh.rotation.set(0, 0, 0);

    if (useSprite) {
      slot.spriteMesh.material = mat;
      slot.spriteMesh.visible = true;
      slot.orbFallback.visible = false;
      const sx = scale * (isOrb ? 0.86 : 1.0);
      const sz = scale * (isLaser ? 1.55 : (isOrb ? 0.86 : 1.15));
      slot.mesh.scale.set(sx, scale, sz);
    } else {
      slot.spriteMesh.visible = false;
      slot.orbFallback.visible = true;
      slot.midMesh.material = this._getBasicMat(colorHex);
      slot.mesh.scale.setScalar(scale);
    }
    slot.mesh.visible = true;
    return slot;
  }

  spawnMuzzleFlash(x, y, z, colorHex = 0xfde047, scale = 1.0) {
    const slot = this.flashes.find((f) => !f.active);
    if (!slot) return;
    slot.active = true;
    slot.life = 0.055; slot.maxLife = 0.055;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.96;
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, 0, Math.random() * Math.PI);
    const s = scale * (0.85 + Math.random() * 0.25);
    slot.mesh.scale.set(s, s, s);
    slot.mesh.visible = true;
  }

  spawnSmoke(x, y, z, dark = true, size = 0.85) {
    const slot = this.smoke.find((s) => !s.active);
    if (!slot) return;
    slot.active = true;
    slot.vx = (Math.random() - 0.5) * 1.4;
    slot.vy = 2.0 + Math.random() * 1.4;
    slot.vz = 5.5;
    slot.size = size;
    slot.life = 0.42; slot.maxLife = 0.42;
    slot.mat.color.setHex(dark ? 0x1e293b : 0xe2e8f0);
    slot.mat.opacity = dark ? 0.62 : 0.36;
    slot.mesh.position.set(x + (Math.random() - 0.5) * 0.35, y, z);
    slot.mesh.scale.set(size, size, 1);
    slot.mesh.visible = true;
  }

  spawnExplosion(x, y, z, colorHex = 0xf97316, large = false) {
    const slot = this.explosions.find((e) => !e.active) || this.explosions[0];
    slot.active = true;
    slot.maxScale = large ? 3.5 : 1.95;
    slot.life = large ? 0.36 : 0.24;
    slot.maxLife = slot.life;
    slot.fbMat.color.setHex(large ? 0xfef08a : colorHex);
    slot.fbMat.opacity = 0.95;
    slot.ringMat.color.setHex(colorHex);
    slot.ringMat.opacity = 0.9;
    slot.ring.position.y = -y + 0.14;
    slot.mesh.position.set(x, y, z);
    slot.mesh.visible = true;

    const dCount = Math.round((large ? 8 : 4) * (this.quality?.particleScale || 1));
    let spawned = 0;
    for (const db of this.debris) {
      if (db.active) continue;
      db.active = true;
      db.mesh.material = this._getBasicMat(spawned % 3 === 0 ? 0xfde047 : (spawned % 2 === 0 ? colorHex : 0x475569));
      db.mesh.scale.setScalar(1.0);
      db.mesh.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4.5 + Math.random() * (large ? 10 : 6.5);
      db.vx = Math.cos(ang) * spd; db.vy = 5.0 + Math.random() * 6.5; db.vz = Math.sin(ang) * spd + 4;
      db.vrot = 10 + Math.random() * 8;
      db.life = 0.52; db.maxLife = 0.52;
      db.mesh.visible = true;
      if (++spawned >= dCount) break;
    }

    for (let s = 0; s < (large ? 3 : 2); s++) this.spawnSmoke(x, y + 0.4, z, true, large ? 1.65 : 1.0);
  }

  spawnSparks(x, y, z, colorHex = 0xfde047, count = 3) {
    let spawned = 0;
    const mat = this._getBasicMat(colorHex);
    for (const db of this.debris) {
      if (db.active) continue;
      db.active = true;
      db.mesh.material = mat;
      db.mesh.scale.setScalar(0.42);
      db.mesh.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 6;
      db.vx = Math.cos(ang) * spd; db.vy = 3 + Math.random() * 4; db.vz = Math.sin(ang) * spd;
      db.vrot = 14;
      db.life = 0.20; db.maxLife = 0.20;
      db.mesh.visible = true;
      if (++spawned >= count) break;
    }
  }

  spawnUltimateEffect3D(type, x, z, colorHex = 0xfacc15, duration = 2.0) {
    this.ultEffects.hole.visible = false;
    this.ultEffects.emp.visible = false;
    this.ultEffects.beamGrp.visible = false;

    let node = this.ultEffects.beamGrp;
    if (type === 'supernova_hole') {
      node = this.ultEffects.hole;
      node.position.set(0, 2.2, -14);
    } else if (type === 'emp_dome') {
      node = this.ultEffects.emp;
      node.position.set(x, 0.22, z);
    } else {
      this.ultEffects.beamMat.color.setHex(colorHex);
      node.position.set(0, 0, -14);
    }
    node.visible = true;
    this.activeUlt = { node, type, life: duration, maxLife: duration };
  }

  update(dt, enemies, boss, timeSlowFactor = 1.0, worldSpeed = 28) {
    for (const p of this.projectiles) {
      if (!p.active) continue;
      const stepDt = p.friendly ? dt : dt * timeSlowFactor;
      p.age = (p.age || 0) + stepDt;

      if (p.friendly && p.homing) {
        let tgt = (boss && boss.active) ? { x: boss.x, z: boss.z } : null;
        if (!tgt) {
          let bestD = 32;
          for (const e of enemies) {
            if (!e.active || e.civilian || e.rescue || e.z > p.z) continue;
            const d = Math.hypot(e.x - p.x, e.z - p.z);
            if (d < bestD) { bestD = d; tgt = e; }
          }
        }
        if (tgt) {
          const desiredVx = ((tgt.x - p.x) / Math.max(1.5, Math.abs(tgt.z - p.z))) * 34;
          p.vx += (desiredVx - p.vx) * Math.min(1, 7.5 * dt);
        }
        if (!p.spin) p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
      }

      // Spin crystal shards (Z-roll) or enemy plasma orbs (Y-spin)
      if (p.spin) {
        if (p.friendly && p.kind !== 'side' && p.activeRig) {
          p.activeRig.rotation.z += p.spin * dt;
        } else if (p.spriteMesh) {
          p.spriteMesh.rotation.y += p.spin * dt;
        }
      }

      // Side Missile Launch Boost Acceleration
      if (p.friendly && p.launchTimer > 0) {
        p.launchTimer -= stepDt;
        if (p.launchTimer <= 0) p.vz = p.targetVz;
      } else if (p.friendly && p.kind === 'side' && p.targetVz && Math.abs(p.vz - p.targetVz) > 0.5) {
        p.vz += (p.targetVz - p.vz) * Math.min(1, 9.0 * stepDt);
      }

      // Advance position (with optional Sinusoidal DNA-Braid Wave for Plasma / Volt / Nova!)
      if (p.friendly && p.waveAmp > 0) {
        p.baseX += p.vx * stepDt;
        const prevX = p.x;
        p.x = p.baseX + Math.sin(p.age * p.waveFreq + p.wavePhase) * p.waveAmp;
        p.z += p.vz * stepDt;
        const instVx = stepDt > 0 ? (p.x - prevX) / stepDt : p.vx;
        p.mesh.rotation.y = Math.atan2(-instVx, -p.vz);
      } else {
        p.x += p.vx * stepDt;
        p.z += p.vz * stepDt;
      }
      p.mesh.position.set(p.x, p.y, p.z);

      // Dynamic Wave Expansion for Sonic / Void Crescents!
      if (p.friendly && p.expandRate > 0) {
        const wGrow = Math.min(2.35, 0.85 + p.age * p.expandRate);
        p.mesh.scale.x = p.baseScale * wGrow;
        p.extraRx = 0.55 * wGrow;
      }

      // Dynamic Fading Ribbon Trails behind fast orbs, side missiles & overcharge warheads!
      if (p.friendly) {
        p.trailCd -= stepDt;
        if (p.trailCd <= 0) {
          if (p.kind === 'overcharge') {
            p.trailCd = 0.028;
            this.spawnTrailRibbon(p.x, p.y, p.z + 1.4, 0, p.colorHex, 2.35, 2.4, 0.22);
            if (Math.random() < 0.55) this.spawnSparks(p.x, p.y, p.z + 1.6, p.colorHex, 1);
          } else if (p.kind === 'side') {
            p.trailCd = 0.032;
            this.spawnTrailRibbon(p.x, p.y, p.z + 0.55, p.mesh.rotation.y, p.colorHex, 0.95, 1.35, 0.16);
            if (Math.random() < 0.28) this.spawnSmoke(p.x, p.y, p.z + 0.65, false, 0.45);
          } else if (p.style === 'orb' || p.style === 'shard') {
            p.trailCd = 0.036;
            this.spawnTrailRibbon(p.x, p.y, p.z + 0.45, p.mesh.rotation.y, p.colorHex, 0.72, 1.15, 0.12);
          } else if (p.style === 'tracer') {
            p.trailCd = 0.044;
            this.spawnTrailRibbon(p.x, p.y, p.z + 0.75, p.mesh.rotation.y, p.colorHex, 0.52, 1.25, 0.09);
          }
        }
      } else if (p.spriteKey === 'eproj_02_heli_rocket' && Math.random() < 0.22) {
        this.spawnSmoke(p.x, p.y, p.z - 0.55, false, 0.44);
      }

      if (p.z < -88 || p.z > 22 || Math.abs(p.x) > 12) {
        p.active = false;
        p.mesh.visible = false;
      }
    }

    // Update Fading Ribbon Trails
    for (const tr of this._trailsPool) {
      if (!tr.active) continue;
      tr.life -= dt;
      const ratio = Math.max(0, tr.life / tr.maxLife);
      tr.mat.opacity = ratio * 0.72;
      tr.mesh.scale.set(tr.baseW * (0.35 + ratio * 0.65), 1, tr.baseL);
      if (tr.life <= 0) { tr.active = false; tr.mesh.visible = false; }
    }

    // Update Spinning Brass Shell Casings
    for (const cs of this._casingsPool) {
      if (!cs.active) continue;
      cs.life -= dt;
      cs.vy -= 18 * dt;
      cs.mesh.position.x += cs.vx * dt;
      cs.mesh.position.y += cs.vy * dt;
      cs.mesh.position.z += (cs.vz + worldSpeed * 0.35) * dt;
      if (cs.mesh.position.y <= 0.10) {
        cs.mesh.position.y = 0.10;
        if (!cs.bounced) { cs.bounced = true; cs.vy = Math.abs(cs.vy) * 0.38; cs.vx *= 0.65; }
        else { cs.vy = 0; cs.vx *= 0.85; }
      }
      cs.mesh.rotation.x += cs.vrx * dt;
      cs.mesh.rotation.z += cs.vrz * dt;
      if (cs.life <= 0) { cs.active = false; cs.mesh.visible = false; }
    }

    // Update Crisp Expanding Impact Rings
    for (const ir of this._impactRings) {
      if (!ir.active) continue;
      ir.life -= dt;
      const t = 1 - Math.max(0, ir.life / ir.maxLife);
      ir.rMesh.scale.setScalar(0.35 + t * ir.maxScale);
      ir.rMat.opacity = Math.max(0, 1 - t);
      ir.dMesh.scale.setScalar(Math.max(0.05, 0.95 * (1 - t * 1.4)));
      ir.dMat.opacity = Math.max(0, 1 - t * 1.6);
      if (ir.life <= 0) { ir.active = false; ir.mesh.visible = false; }
    }

    // Update Chain-Lightning Arcs
    for (const a of this.lightningArcs) {
      if (!a.active) continue;
      a.life -= dt;
      a.mat.opacity = Math.max(0, a.life / a.maxLife);
      if (a.life <= 0) { a.active = false; a.mesh.visible = false; }
    }

    for (const f of this.flashes) {
      if (!f.active) continue;
      f.life -= dt;
      f.mat.opacity = Math.max(0, f.life / f.maxLife);
      if (f.life <= 0) { f.active = false; f.mesh.visible = false; }
    }

    for (const ex of this.explosions) {
      if (!ex.active) continue;
      ex.life -= dt;
      const t = 1 - Math.max(0, ex.life / ex.maxLife);
      ex.fb.scale.setScalar(0.38 + t * ex.maxScale);
      ex.fbMat.opacity = Math.max(0, 1 - t * 1.1);
      ex.ring.scale.setScalar(0.55 + t * ex.maxScale * 1.6);
      ex.ringMat.opacity = Math.max(0, 1 - t);
      ex.mesh.position.z += worldSpeed * 0.42 * dt;
      if (ex.life <= 0) { ex.active = false; ex.mesh.visible = false; }
    }

    for (const db of this.debris) {
      if (!db.active) continue;
      db.life -= dt;
      db.vy -= 22 * dt;
      db.mesh.position.x += db.vx * dt;
      db.mesh.position.y = Math.max(0.12, db.mesh.position.y + db.vy * dt);
      db.mesh.position.z += db.vz * dt;
      db.mesh.rotation.x += db.vrot * dt;
      db.mesh.rotation.y += db.vrot * 0.8 * dt;
      if (db.life <= 0) { db.active = false; db.mesh.visible = false; }
    }

    for (const sm of this.smoke) {
      if (!sm.active) continue;
      sm.life -= dt;
      sm.mesh.position.x += sm.vx * dt;
      sm.mesh.position.y += sm.vy * dt;
      sm.mesh.position.z += sm.vz * dt;
      const sc = sm.size * (1 + (1 - sm.life / sm.maxLife) * 1.25);
      sm.mesh.scale.set(sc, sc, 1);
      sm.mat.opacity = Math.max(0, (sm.life / sm.maxLife) * 0.55);
      if (sm.life <= 0) { sm.active = false; sm.mesh.visible = false; }
    }

    if (this.activeUlt) {
      this.activeUlt.life -= dt;
      this.activeUlt.node.rotation.y += 4.2 * dt;
      if (this.activeUlt.type === 'emp_dome') {
        const s = 0.7 + (1 - this.activeUlt.life / this.activeUlt.maxLife) * 1.9;
        this.activeUlt.node.scale.setScalar(s);
      }
      if (this.activeUlt.life <= 0) {
        this.activeUlt.node.visible = false;
        this.activeUlt = null;
      }
    }

    for (const om of this.orbitalMissiles) {
      if (!om.active) continue;
      if (om.delay > 0) {
        om.delay -= dt;
        const pulse = 0.85 + Math.sin(performance.now() * 0.025) * 0.25;
        om.reticle.scale.setScalar(pulse);
        om.reticle.rotation.z += 3.5 * dt;
        continue;
      }
      om.mesh.visible = true;
      om.y -= om.vy * dt;
      om.mesh.position.set(om.tx, om.y, om.tz);
      om.reticle.rotation.z += 6.0 * dt;
      if (Math.random() < 0.45) this.spawnSmoke(om.tx, om.y + 1.4, om.tz, false, 0.65);

      if (om.y <= 0.6) {
        om.active = false;
        om.mesh.visible = false;
        om.reticle.visible = false;
        this.spawnExplosion(om.tx, 0.9, om.tz, 0xf59e0b, true);
        if (om.onImpact) om.onImpact(om.tx, om.tz);
      }
    }
  }
}
