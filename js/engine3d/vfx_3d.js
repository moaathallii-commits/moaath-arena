/**
 * Infinite Evolution — Strict Zero-Allocation 3D Object Pool + 20 Projectile .webp Sprites (v2.0.5)
 * Features:
 *  - Pre-allocates ALL bolts, missiles, enemy orbs, muzzle flashes, fireballs, shockwaves,
 *    smoke puffs, and metal debris ONCE in the constructor!
 *  - ZERO runtime `new Material`, ZERO `.clone()`, ZERO `new Geometry` during gameplay!
 *  - Integrates all 20 high-contrast 256x256 .webp projectile sprites (assets/sprites/projectiles/)
 *    oriented horizontally (+X nose rotated to -Z forward), with dynamic flight alignment & spin!
 *  - Graceful instant fallback to sleek 3D bolt/missile geometry while sprites decode on first frame.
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

const _enemySpriteMatCache = new Map();
let _preloadedEnemySprites = false;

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

export function preloadEnemyProjectileSprites() {
  if (_preloadedEnemySprites) return;
  _preloadedEnemySprites = true;
  for (const key of Object.keys(ENEMY_PROJ_SPRITE_PATHS)) {
    getEnemyProjectileMaterial(key);
  }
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

const _overchargeMatCache = new Map();
let _preloadedOvercharge = false;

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

export function preloadOverchargeSprites() {
  if (_preloadedOvercharge) return;
  _preloadedOvercharge = true;
  for (const key of Object.keys(OVERCHARGE_SPRITE_PATHS)) {
    getOverchargeSpriteMaterial(key);
  }
}

export function resolveOverchargeKey(car) {
  const fam = car?.vfxFamily || 'ballistic';
  if (car?.tier === 'leg' && (car?.index === 3 || car?.index === 6)) return 'oc_10_cosmic_omega';
  return FAMILY_TO_OVERCHARGE[fam] || 'oc_01_ballistic';
}

const SPINNING_SPRITES = new Set([
  'proj_vip_06_cyber_saw',
  'proj_leg_01_void_vortex',
  'proj_leg_02_storm_orb',
  'proj_leg_03_emp_pulse'
]);

const _spriteTexLoader = new THREE.TextureLoader();
const _spriteMatCache = new Map();
let _preloadedAll = false;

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

export function preloadProjectileSprites() {
  if (_preloadedAll) return;
  _preloadedAll = true;
  for (const key of Object.keys(PROJ_SPRITE_PATHS)) {
    getProjectileSpriteMaterial(key);
  }
}

/**
 * Deterministically maps any weapon (primary / side / drone), tier (std / vip / leg),
 * and VFX family to its matching .webp projectile sprite from assets/sprites/projectiles/.
 */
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
      void: 'proj_leg_01_void_vortex',
      plasma: 'proj_leg_02_storm_orb',
      volt: 'proj_leg_03_emp_pulse',
      bio_acid: 'proj_leg_04_venom_acid',
      incendiary: 'proj_leg_05_crimson_missile',
      laser: 'proj_leg_06_solar_lance',
      cosmic_omega: 'proj_leg_06_solar_lance',
      cryo: 'proj_leg_07_prism_shard',
      sonic: 'proj_leg_07_prism_shard'
    };
    return legMap[fam] || 'proj_leg_06_solar_lance';
  }

  if (tier === 'vip') {
    const vipMap = {
      plasma: 'proj_vip_01_plasma_bolt',
      laser: 'proj_vip_02_laser_pulse',
      incendiary: 'proj_vip_03_solar_fireball',
      ballistic: idx >= 7 ? 'proj_vip_04_rail_dart' : 'proj_vip_09_twin_tracer',
      volt: 'proj_vip_05_tesla_arc',
      bio_acid: 'proj_vip_06_cyber_saw',
      sonic: 'proj_vip_07_sonic_wave',
      cryo: 'proj_vip_08_cryo_shard',
      void: 'proj_vip_02_laser_pulse',
      cosmic_omega: 'proj_vip_10_magma_cluster'
    };
    return vipMap[fam] || 'proj_vip_01_plasma_bolt';
  }

  const stdMap = {
    ballistic: idx === 1 ? 'proj_std_01_bullet' : (idx === 2 ? 'proj_vip_09_twin_tracer' : 'proj_std_03_heavy_shell'),
    incendiary: idx === 3 ? 'proj_vip_03_solar_fireball' : 'proj_std_02_rocket',
    cryo: 'proj_vip_08_cryo_shard',
    volt: 'proj_vip_05_tesla_arc',
    laser: 'proj_vip_02_laser_pulse',
    plasma: 'proj_vip_01_plasma_bolt',
    bio_acid: 'proj_leg_04_venom_acid',
    sonic: 'proj_vip_07_sonic_wave',
    void: 'proj_std_03_heavy_shell',
    cosmic_omega: 'proj_vip_04_rail_dart'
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
    this.matCache = new Map();

    // Shared sleek geometries (created ONCE!)
    const tracerGeo = new THREE.BoxGeometry(0.11, 0.11, 2.15);
    const missileGeo = new THREE.ConeGeometry(0.14, 0.92, 6);
    missileGeo.rotateX(-Math.PI / 2);

    // Oriented 2D Projectile Plane: flat (+Y normal) with +X nose rotated to -Z forward!
    const boltPlaneGeo = new THREE.PlaneGeometry(2.95, 2.95);
    boltPlaneGeo.rotateX(-Math.PI / 2);
    boltPlaneGeo.rotateY(Math.PI / 2);

    const missilePlaneGeo = new THREE.PlaneGeometry(2.90, 2.90);
    missilePlaneGeo.rotateX(-Math.PI / 2);
    missilePlaneGeo.rotateY(Math.PI / 2);

    const orbRimGeo = new THREE.SphereGeometry(0.38, 8, 8);
    const orbMidGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const orbCoreGeo = new THREE.SphereGeometry(0.15, 6, 6);
    const debrisGeo = new THREE.BoxGeometry(0.24, 0.14, 0.30);
    const fireballGeo = new THREE.SphereGeometry(0.72, 10, 10);
    const ringGeo = new THREE.RingGeometry(0.62, 0.96, 20);
    ringGeo.rotateX(-Math.PI / 2);

    const rimMat = new THREE.MeshBasicMaterial({ color: 0x090412, transparent: true, opacity: 0.78 });
    const whiteMat = this._getBasicMat(0xffffff);
    const defaultSpriteMat = getProjectileSpriteMaterial('proj_std_01_bullet') || whiteMat;
    const defaultMissileSpriteMat = getProjectileSpriteMaterial('proj_std_02_rocket') || whiteMat;

    // 1. Pre-allocated Friendly Bolt Pool (120 slots — Group with Sprite + Core Fallback)
    this.projectiles = [];
    this._boltsPool = [];
    for (let i = 0; i < 120; i++) {
      const grp = new THREE.Group();
      const coreMesh = new THREE.Mesh(tracerGeo, whiteMat);
      const spriteMesh = new THREE.Mesh(boltPlaneGeo, defaultSpriteMat);
      spriteMesh.visible = false;
      grp.add(coreMesh);
      grp.add(spriteMesh);
      grp.visible = false;
      this.group.add(grp);
      const slot = {
        mesh: grp, coreMesh, spriteMesh,
        friendly: true, kind: 'primary', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0xffffff, homing: false, pierce: 1, spin: 0, launchTimer: 0, targetVz: 0, isBeam: false
      };
      this._boltsPool.push(slot);
      this.projectiles.push(slot);
    }

    // 2. Pre-allocated Side Missile Pool (36 slots — Group with Sprite + Core Fallback)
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
        damage: 0, colorHex: 0xffffff, homing: false, pierce: 1, spin: 0, launchTimer: 0, targetVz: 0, isBeam: false
      };
      this._missilesPool.push(slot);
      this.projectiles.push(slot);
    }

    // 3. Pre-allocated High-Contrast Enemy & Boss Projectile Pool (64 slots — 6 .webp Sprites + Fallback Orb!)
    const enemyPlaneGeo = new THREE.PlaneGeometry(2.35, 2.35);
    enemyPlaneGeo.rotateX(-Math.PI / 2);
    enemyPlaneGeo.rotateY(Math.PI / 2);
    const defaultEnemyMat = getEnemyProjectileMaterial('eproj_01_crimson_bolt') || whiteMat;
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
        launchTimer: 0, targetVz: 0, isBeam: false, spriteKey: ''
      };
      this._enemyPool.push(slot);
      this.projectiles.push(slot);
    }

    // 3B. Pre-allocated 3D-Rendered Overcharge Warhead Pool (4 slots — 10 .webp Warheads + Fallback Core!)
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
        damage: 0, colorHex: 0x38bdf8, homing: false, pierce: 99, spin: 0, hitIds: new Set()
      };
      this._overchargePool.push(slot);
      this.projectiles.push(slot);
    }

    // 3C. Pooled 3D Chain-Lightning Arcs (Volt-05 4s Transformation — Zero-Alloc!)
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

    // 4. Pre-allocated Muzzle Flash Pool (20 slots)
    this.flashes = [];
    for (let i = 0; i < 20; i++) {
      const mat = new THREE.SpriteMaterial({ map: this.glowTex, color: 0xfde047, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.visible = false;
      this.group.add(sp);
      this.flashes.push({ mesh: sp, mat, active: false, life: 0, maxLife: 0.05 });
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

  /**
   * Launches a cinematic staggered rain of 10 3D Orbital Missiles with target reticles on the highway!
   */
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
    const rgCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const rgCore = new THREE.Mesh(rgCoreGeo, rgCoreMat);
    rgCore.position.set(0, 1.25, -30);
    const rgOuterGeo = new THREE.PlaneGeometry(2.65, 58);
    rgOuterGeo.rotateX(-Math.PI / 2);
    const rgOuterMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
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

  reset() {
    for (const p of this.projectiles) { p.active = false; p.mesh.visible = false; }
    for (const a of this.lightningArcs) {
      if (!a.active) continue;
      a.life -= dt;
      a.mat.opacity = Math.max(0, a.life / a.maxLife);
      if (a.life <= 0) { a.active = false; a.mesh.visible = false; }
    }

    for (const f of this.flashes) { f.active = false; f.mesh.visible = false; }
    for (const s of this.smoke) { s.active = false; s.mesh.visible = false; }
    for (const e of this.explosions) { e.active = false; e.mesh.visible = false; }
    for (const d of this.debris) { d.active = false; d.mesh.visible = false; }
    this.ultEffects.hole.visible = false;
    this.ultEffects.emp.visible = false;
    this.ultEffects.beamGrp.visible = false;
    this.ultEffects.railgun.visible = false;
    this.ultEffects.napalm.visible = false;
    this.activeUlt = null;
    for (const a of this.lightningArcs) { a.active = false; a.mesh.visible = false; }
    for (const om of this.orbitalMissiles) { om.active = false; om.mesh.visible = false; om.reticle.visible = false; }
  }

  spawnFriendlyBolt({ x, y, z, vx, vz, damage, colorHex, kind = 'primary', homing = false, pierce = 1, scale = 1.0, stretchZ = 1.0, spriteKey = null, launchBoost = false, targetVz = 0, isBeam = false }) {
    const pool = kind === 'side' ? this._missilesPool : this._boltsPool;
    const slot = pool.find((p) => !p.active);
    if (!slot) return null;
    slot.active = true;
    slot.kind = kind;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = vx; slot.vz = vz;
    slot.damage = damage; slot.colorHex = colorHex;
    slot.homing = homing; slot.pierce = pierce;
    slot.launchTimer = launchBoost ? 0.22 : 0;
    slot.targetVz = launchBoost ? (targetVz || vz * 2.15) : vz;
    slot.isBeam = Boolean(isBeam);

    const resolvedKey = spriteKey || (kind === 'side' ? 'proj_std_02_rocket' : (kind === 'drone' ? 'proj_vip_01_plasma_bolt' : 'proj_std_01_bullet'));
    const spriteMat = getProjectileSpriteMaterial(resolvedKey);
    const useSprite = Boolean(spriteMat && spriteMat.userData.ready);

    slot.spin = (useSprite && SPINNING_SPRITES.has(resolvedKey)) ? 11.5 : 0;
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, Math.atan2(-vx, -vz), 0);
    slot.spriteMesh.rotation.set(0, 0, 0);

    if (useSprite) {
      slot.spriteMesh.material = spriteMat;
      slot.spriteMesh.visible = true;
      slot.coreMesh.visible = false;
      const s = kind === 'drone' ? scale * 0.84 : scale;
      slot.mesh.scale.set(s * (isBeam ? 0.88 : 1.0), s, s * stretchZ);
    } else {
      slot.spriteMesh.visible = false;
      slot.coreMesh.visible = true;
      slot.coreMesh.material = this._getBasicMat(colorHex);
      if (kind === 'side') slot.mesh.scale.setScalar(scale);
      else slot.mesh.scale.set(scale * 0.85, scale * 0.85, scale * 1.15 * stretchZ);
    }

    if (launchBoost) {
      this.spawnSmoke(x, y, z + 0.35, false, 0.56);
    }

    slot.mesh.visible = true;
    return slot;
  }

  spawnOverchargeBlast({ x, y, z, vz = -40, damage, colorHex = 0x38bdf8, chargeRatio = 1.0, overchargeKey = 'oc_01_ballistic', critical = false }) {
    const slot = this._overchargePool.find((p) => !p.active) || this._overchargePool[0];
    slot.active = true;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = 0; slot.vz = vz;
    slot.damage = damage;
    slot.colorHex = colorHex;
    slot.pierce = 99;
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
    slot.life = 0.05; slot.maxLife = 0.05;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.92;
    slot.mesh.position.set(x, y, z);
    slot.mesh.scale.set(scale, scale, 1);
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

      if (p.friendly && p.homing) {
        let tgt = (boss && boss.active) ? { x: boss.x, z: boss.z } : null;
        if (!tgt) {
          let bestD = 32;
          for (const e of enemies) {
            if (!e.active || e.civilian || e.z > p.z) continue;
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

      if (p.spin && p.spriteMesh) {
        p.spriteMesh.rotation.y += p.spin * dt;
      }

      if (p.friendly && p.launchTimer > 0) {
        p.launchTimer -= stepDt;
        if (p.launchTimer <= 0) {
          p.vz = p.targetVz;
        }
      } else if (p.friendly && p.kind === 'side' && p.targetVz && Math.abs(p.vz - p.targetVz) > 0.5) {
        p.vz += (p.targetVz - p.vz) * Math.min(1, 9.0 * stepDt);
      }

      p.x += p.vx * stepDt;
      p.z += p.vz * stepDt;
      p.mesh.position.set(p.x, p.y, p.z);

      if (!p.friendly && p.spriteKey === 'eproj_02_heli_rocket' && Math.random() < 0.22) {
        this.spawnSmoke(p.x, p.y, p.z - 0.55, false, 0.44);
      }

      if (p.friendly && p.kind === 'side' && Math.random() < 0.16) {
        this.spawnSmoke(p.x, p.y, p.z + 0.5, false, 0.48);
      }
      if (p.friendly && p.kind === 'overcharge') {
        if (Math.random() < 0.65) this.spawnSparks(p.x, p.y, p.z + 1.5, p.colorHex, 1);
      }

      if (p.z < -88 || p.z > 22 || Math.abs(p.x) > 12) {
        p.active = false;
        p.mesh.visible = false;
      }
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
