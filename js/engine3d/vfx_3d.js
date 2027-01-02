/**
 * Infinite Evolution — AAA High-Contrast NormalBlending Projectile, Scrolling UV Laser,
 * Live Flamethrower & Zero-Allocation VFX Engine (v2.1.4)
 * Visual Breakthrough:
 *  - Replaces additive-washed bolts with 10 AAA High-Contrast .webp projectiles rendered in
 *    NormalBlending (dark obsidian/metal rims + blazing white cores -> razor-sharp on bright roads!)
 *  - Real Scrolling-UV Continuous 3D Laser Beams (flowing plasma sheath + dark-saturated edge + burn core!)
 *  - Live Volumetric 3D Flamethrower Stream Pool (yellow -> orange -> crimson -> smoke expansion!)
 *  - Ricochet Guardrail Bounces, Split/Cluster Shards, DNA-Braid Helix, Expanding Sonic/Void Waves,
 *    Chain-Lightning Arcs, Drone Point-Defense Intercept Zaps, Brass Shell Casings & Sleek Impact Rings!
 *  - Preserves 10 HD Overcharge Warheads (.webp) & 6 High-Contrast Enemy/Boss Projectiles (.webp)!
 */
import { THREE, getSoftGlowTexture } from './three_bridge.js';
import { preloadProjectileGlbs, resolveFriendlyProjGlbKey, resolveOverchargeGlbKey, resolveEnemyProjGlbKey, mountPooledProjGlb, applyProjGlbVisual, tickProjGlbShaders, spawnUltimateGlbMesh, getProjSpec, resolveBeamFlameEvo } from './proj_glb_bank.js';

const AAA_PROJ_SPRITE_PATHS = Object.freeze({
  oc_myth_01_neon_twin: 'assets/vfx/mythic/oc_myth_01_neon_twin.webp',
  oc_myth_03_frost_storm: 'assets/vfx/mythic/oc_myth_03_frost_storm.webp',
  oc_myth_04_plasma_phantom: 'assets/vfx/mythic/oc_myth_04_plasma_phantom.webp',
  oc_myth_05_magma_dragon: 'assets/vfx/mythic/oc_myth_05_magma_dragon.webp',
  oc_myth_06_nebula_emperor: 'assets/vfx/mythic/oc_myth_06_nebula_emperor.webp',
  oc_mech_01_volt_emp: 'assets/vfx/mythic/oc_mech_01_volt_emp.webp',
  oc_mech_03_void_nova: 'assets/vfx/mythic/oc_mech_03_void_nova.webp',
  proj_myth_volt_rail: 'assets/vfx/mythic/proj_myth_volt_rail.webp',
  proj_myth_bio_plasma: 'assets/vfx/mythic/proj_myth_bio_plasma.webp',
  proj_myth_solar_saw: 'assets/vfx/mythic/proj_myth_solar_saw.webp',
  proj_myth_neon_slicer: 'assets/vfx/mythic/proj_myth_neon_slicer.webp',
  proj_myth_frost_missile: 'assets/vfx/mythic/proj_myth_frost_missile.webp',
  proj_myth_void_gravity: 'assets/vfx/mythic/proj_myth_void_gravity.webp',
  oc_myth_02_titan_core: 'assets/vfx/mythic/oc_myth_02_titan_core.webp',
  proj_myth_cryo_lance: 'assets/vfx/mythic/proj_myth_cryo_lance.webp',
  proj_myth_magma_slug: 'assets/vfx/mythic/proj_myth_magma_slug.webp',
  proj_myth_quantum_orb: 'assets/vfx/mythic/proj_myth_quantum_orb.webp',
  proj_myth_volt_cluster: 'assets/vfx/mythic/proj_myth_volt_cluster.webp',
  proj_myth_phoenix_blade: 'assets/vfx/mythic/proj_myth_phoenix_blade.webp',
  proj_myth_twin_arc: 'assets/vfx/mythic/proj_myth_twin_arc.webp',
  p3d_01_ballistic_gold: 'assets/sprites/projectiles/proj_01_chrono_lance.webp',
  p3d_02_sniper_rail: 'assets/sprites/projectiles/proj_10_railgun_slug.webp',
  p3d_03_fire_phoenix: 'assets/sprites/projectiles/proj_04_phoenix_lance.webp',
  p3d_04_cryo_crystal: 'assets/sprites/projectiles/proj_02_cryo_comet.webp',
  p3d_05_volt_arc: 'assets/sprites/projectiles/proj_06_chain_lightning.webp',
  p3d_06_acid_venom: 'assets/sprites/projectiles/proj_08_bio_acid.webp',
  p3d_07_plasma_star: 'assets/sprites/projectiles/proj_03_plasma_saw.webp',
  p3d_08_sonic_wave: 'assets/sprites/projectiles/proj_07_sonic_wave.webp',
  p3d_09_void_crescent: 'assets/sprites/projectiles/proj_11_dark_crescent.webp',
  p3d_10_omega_celestial: 'assets/sprites/projectiles/proj_12_immortal_blade.webp',
  proj_01_chrono_lance: 'assets/sprites/projectiles/proj_01_chrono_lance.webp',
  proj_02_cryo_comet: 'assets/sprites/projectiles/proj_02_cryo_comet.webp',
  proj_03_plasma_saw: 'assets/sprites/projectiles/proj_03_plasma_saw.webp',
  proj_04_phoenix_lance: 'assets/sprites/projectiles/proj_04_phoenix_lance.webp',
  proj_05_void_vortex: 'assets/sprites/projectiles/proj_05_void_vortex.webp',
  proj_06_chain_lightning: 'assets/sprites/projectiles/proj_06_chain_lightning.webp',
  proj_07_sonic_wave: 'assets/sprites/projectiles/proj_07_sonic_wave.webp',
  proj_08_bio_acid: 'assets/sprites/projectiles/proj_08_bio_acid.webp',
  proj_09_cruise_missile: 'assets/sprites/projectiles/proj_09_cruise_missile.webp',
  proj_10_railgun_slug: 'assets/sprites/projectiles/proj_10_railgun_slug.webp',
  proj_11_dark_crescent: 'assets/sprites/projectiles/proj_11_dark_crescent.webp',
  proj_12_immortal_blade: 'assets/sprites/projectiles/proj_12_immortal_blade.webp',
  proj_13_cryo_storm: 'assets/sprites/projectiles/proj_13_cryo_storm.webp',
  proj_14_cluster_fire: 'assets/sprites/projectiles/proj_14_cluster_fire.webp',
  proj_15_quantum_pulse: 'assets/sprites/projectiles/proj_15_quantum_pulse.webp'
});

const ENEMY_PROJ_SPRITE_PATHS = Object.freeze({
  eproj_01_crimson_bolt: 'assets/sprites/enemy_projectiles/eproj_01_crimson_bolt.webp',
  eproj_02_heli_rocket:  'assets/sprites/enemy_projectiles/eproj_02_heli_rocket.webp',
  eproj_03_heavy_shell:  'assets/sprites/enemy_projectiles/eproj_03_heavy_shell.webp',
  eproj_04_plasma_orb:   'assets/sprites/enemy_projectiles/eproj_04_plasma_orb.webp',
  eproj_05_laser_needle: 'assets/sprites/enemy_projectiles/eproj_05_laser_needle.webp',
  eproj_06_cryo_spike:   'assets/sprites/enemy_projectiles/eproj_06_cryo_spike.webp',
    eproj_07_mlrs_salvo:   'assets/sprites/enemy_projectiles/eproj_07_mlrs_salvo.webp',
    eproj_08_acid_glob:    'assets/sprites/enemy_projectiles/eproj_08_acid_glob.webp',
    eproj_09_magma_orb:    'assets/sprites/enemy_projectiles/eproj_09_magma_orb.webp',
    eproj_10_rift_bolt:    'assets/sprites/enemy_projectiles/eproj_10_rift_bolt.webp'
});

const OVERCHARGE_SPRITE_PATHS = Object.freeze({
  oc_myth_01_neon_twin:     'assets/vfx/mythic/oc_myth_01_neon_twin.webp',
  oc_myth_02_titan_core:    'assets/vfx/mythic/oc_myth_02_titan_core.webp',
  oc_myth_03_frost_storm:   'assets/vfx/mythic/oc_myth_03_frost_storm.webp',
  oc_myth_04_plasma_phantom:'assets/vfx/mythic/oc_myth_04_plasma_phantom.webp',
  oc_myth_05_magma_dragon:  'assets/vfx/mythic/oc_myth_05_magma_dragon.webp',
  oc_myth_06_nebula_emperor:'assets/vfx/mythic/oc_myth_06_nebula_emperor.webp',
  oc_mech_01_volt_emp:      'assets/vfx/mythic/oc_mech_01_volt_emp.webp',
  oc_mech_03_void_nova:     'assets/vfx/mythic/oc_mech_03_void_nova.webp',
  // 10 Original Base Overcharge Warheads (8 assigned uniquely to STD cars + 2 legacy fallbacks)
  oc_01_ballistic:          'assets/sprites/overcharge/oc_01_ballistic.webp',
  oc_02_incendiary:         'assets/sprites/overcharge/oc_02_incendiary.webp',
  oc_03_cryo:               'assets/sprites/overcharge/oc_03_cryo.webp',
  oc_04_volt:               'assets/sprites/overcharge/oc_04_volt.webp',
  oc_05_laser:              'assets/sprites/overcharge/oc_05_laser.webp',
  oc_06_plasma:             'assets/sprites/overcharge/oc_06_plasma.webp',
  oc_07_bio_acid:           'assets/sprites/overcharge/oc_07_bio_acid.webp',
  oc_08_sonic:              'assets/sprites/overcharge/oc_08_sonic.webp',
  oc_09_void:               'assets/sprites/overcharge/oc_09_void.webp',
  oc_10_cosmic_omega:       'assets/sprites/overcharge/oc_10_cosmic_omega.webp',

  // 7 Custom Standard Car Signature Overcharges
  oc_std_02_falcon:         'assets/sprites/overcharge/oc_std_02_falcon.webp',
  oc_std_07_emp_shield:     'assets/sprites/overcharge/oc_std_07_emp_shield.webp',
  oc_std_09_cluster:        'assets/sprites/overcharge/oc_std_09_cluster.webp',
  oc_std_10_wolf_claws:     'assets/sprites/overcharge/oc_std_10_wolf_claws.webp',
  oc_std_12_locomotive:     'assets/sprites/overcharge/oc_std_12_locomotive.webp',
  oc_std_13_tri_thunder:    'assets/sprites/overcharge/oc_std_13_tri_thunder.webp',
  oc_std_15_dune_mortar:    'assets/sprites/overcharge/oc_std_15_dune_mortar.webp',

  // 10 Custom VIP Car Signature Overcharges
  oc_vip_01_phantom:        'assets/sprites/overcharge/oc_vip_01_phantom.webp',
  oc_vip_02_supernova:      'assets/sprites/overcharge/oc_vip_02_supernova.webp',
  oc_vip_03_neon_emperor:   'assets/sprites/overcharge/oc_vip_03_neon_emperor.webp',
  oc_vip_04_valkyrie:       'assets/sprites/overcharge/oc_vip_04_valkyrie.webp',
  oc_vip_05_dragon:         'assets/sprites/overcharge/oc_vip_05_dragon.webp',
  oc_vip_06_gold_claws:     'assets/sprites/overcharge/oc_vip_06_gold_claws.webp',
  oc_vip_07_blizzard:       'assets/sprites/overcharge/oc_vip_07_blizzard.webp',
  oc_vip_08_twin_emp:       'assets/sprites/overcharge/oc_vip_08_twin_emp.webp',
  oc_vip_09_royal_predator: 'assets/sprites/overcharge/oc_vip_09_royal_predator.webp',
  oc_vip_10_sonic_throne:   'assets/sprites/overcharge/oc_vip_10_sonic_throne.webp',

  // 6 Custom Legendary Car Signature Overcharges
  oc_leg_01_phoenix:        'assets/sprites/overcharge/oc_leg_01_phoenix.webp',
  oc_leg_02_galaxy:         'assets/sprites/overcharge/oc_leg_02_galaxy.webp',
  oc_leg_03_omega_x:        'assets/sprites/overcharge/oc_leg_03_omega_x.webp',
  oc_leg_04_titan:          'assets/sprites/overcharge/oc_leg_04_titan.webp',
  oc_leg_05_blackhole:      'assets/sprites/overcharge/oc_leg_05_blackhole.webp',
  oc_leg_06_immortal:       'assets/sprites/overcharge/oc_leg_06_immortal.webp'
});

// Circular Vortex / Pulse Overcharges rotate smoothly around +Y in flight!
const SPINNING_OVERCHARGE = Object.freeze({
  oc_std_07_emp_shield: 4.5,
  oc_vip_02_supernova:  5.2,
  oc_vip_07_blizzard:   7.5,
  oc_leg_02_galaxy:     5.5,
  oc_leg_05_blackhole:  6.8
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

const _spriteTexLoader = new THREE.TextureLoader();
const WEAPON_CORE_SPRITE_PATHS = Object.freeze((() => {
  const out = {};
  for (let i = 1; i <= 15; i++) { const n = String(i).padStart(2, '0'); out['wpn_pri_std_' + n] = 'assets/sprites/weapon_cores/wpn_pri_std_' + n + '.webp'; }
  for (let i = 1; i <= 10; i++) { const n = String(i).padStart(2, '0'); out['wpn_pri_vip_' + n] = 'assets/sprites/weapon_cores/wpn_pri_vip_' + n + '.webp'; }
  for (let i = 1; i <= 6; i++)  { const n = String(i).padStart(2, '0'); out['wpn_pri_leg_' + n] = 'assets/sprites/weapon_cores/wpn_pri_leg_' + n + '.webp'; }
  out['wpn_pri_myth_01'] = 'assets/vfx/mythic/proj_myth_cryo_lance.webp';
  out['wpn_pri_myth_02'] = 'assets/vfx/mythic/proj_myth_quantum_orb.webp';
  out['wpn_pri_myth_03'] = 'assets/vfx/mythic/proj_myth_volt_rail.webp';
  out['wpn_pri_myth_04'] = 'assets/vfx/mythic/proj_myth_bio_plasma.webp';
  out['wpn_pri_myth_05'] = 'assets/vfx/mythic/proj_myth_solar_saw.webp';
  return out;
})());
const _weaponCoreMatCache = new Map();
const _aaaMatCache = new Map();
const _enemySpriteMatCache = new Map();
const _overchargeMatCache = new Map();
let _preloadedAAA = false;
let _preloadedEnemySprites = false;
let _preloadedOvercharge = false;

let _energyStreakTex = null;
function getEnergyStreakTexture() {
  if (_energyStreakTex) return _energyStreakTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const ctx = c.getContext('2d');
  const gY = ctx.createLinearGradient(0, 0, 0, 128);
  gY.addColorStop(0.00, 'rgba(255,255,255,0)');
  gY.addColorStop(0.18, 'rgba(255,255,255,0.9)');
  gY.addColorStop(0.50, 'rgba(255,255,255,0.55)');
  gY.addColorStop(1.00, 'rgba(255,255,255,0)');
  ctx.fillStyle = gY;
  ctx.fillRect(0, 0, 64, 128);
  ctx.globalCompositeOperation = 'destination-in';
  const gX = ctx.createLinearGradient(0, 0, 64, 0);
  gX.addColorStop(0.00, 'rgba(255,255,255,0)');
  gX.addColorStop(0.28, 'rgba(255,255,255,0.55)');
  gX.addColorStop(0.50, 'rgba(255,255,255,1)');
  gX.addColorStop(0.72, 'rgba(255,255,255,0.55)');
  gX.addColorStop(1.00, 'rgba(255,255,255,0)');
  ctx.fillStyle = gX;
  ctx.fillRect(0, 0, 64, 128);
  _energyStreakTex = new THREE.CanvasTexture(c);
  _energyStreakTex.colorSpace = THREE.SRGBColorSpace;
  return _energyStreakTex;
}

let _laserFlowTex = null;
function getLaserFlowTexture() {
  if (_laserFlowTex) return _laserFlowTex;
  _laserFlowTex = _spriteTexLoader.load('assets/vfx/vfx_plasma_flow.webp');
  _laserFlowTex.colorSpace = THREE.SRGBColorSpace;
  _laserFlowTex.wrapS = THREE.ClampToEdgeWrapping;
  _laserFlowTex.wrapT = THREE.RepeatWrapping;
  _laserFlowTex.repeat.set(1, 3.2);
  return _laserFlowTex;
}

let _muzzleConeTex = null;
function getMuzzleConeTexture() {
  if (_muzzleConeTex) return _muzzleConeTex;
  _muzzleConeTex = _spriteTexLoader.load('assets/vfx/vfx_muzzle_flash.webp');
  _muzzleConeTex.colorSpace = THREE.SRGBColorSpace;
  return _muzzleConeTex;
}

let _flamePuffTex = null;
function getFlamePuffTexture() {
  if (_flamePuffTex) return _flamePuffTex;
  _flamePuffTex = _spriteTexLoader.load('assets/vfx/vfx_flame_streak.webp');
  _flamePuffTex.colorSpace = THREE.SRGBColorSpace;
  return _flamePuffTex;
}

let _shockRingTex = null;
function getShockRingTexture() {
  if (_shockRingTex) return _shockRingTex;
  _shockRingTex = _spriteTexLoader.load('assets/vfx/vfx_shock_ring.webp');
  _shockRingTex.colorSpace = THREE.SRGBColorSpace;
  return _shockRingTex;
}

function getWeaponCoreMaterial(weaponId) {
  if (!weaponId || !WEAPON_CORE_SPRITE_PATHS[weaponId]) return null;
  if (_weaponCoreMatCache.has(weaponId)) return _weaponCoreMatCache.get(weaponId);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.84, alphaTest: 0.05, depthWrite: false, side: THREE.DoubleSide });
  mat.userData.ready = false; _weaponCoreMatCache.set(weaponId, mat);
  _spriteTexLoader.load(WEAPON_CORE_SPRITE_PATHS[weaponId], (tex) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.needsUpdate = true; mat.map = tex; mat.userData.ready = true; mat.needsUpdate = true; }, undefined, () => { mat.userData.ready = false; });
  return mat;
}
function getAAAProjectileMaterial(key, tintHex = null) {
  if (!key || !AAA_PROJ_SPRITE_PATHS[key]) return null;
  let baseMat = _aaaMatCache.get(key);
  if (!baseMat) {
    // v4.7.1: Subtle 0.84 friendly opacity keeps enemy 1.0 projectiles unmistakably clear!
    baseMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.84,
      alphaTest: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    baseMat.userData.ready = false;
    baseMat.userData.clones = [];
    _aaaMatCache.set(key, baseMat);
    _spriteTexLoader.load(
      AAA_PROJ_SPRITE_PATHS[key],
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        baseMat.map = tex;
        baseMat.userData.ready = true;
        baseMat.userData.sourceImg = tex.image;
        baseMat.needsUpdate = true;
        for (const cl of baseMat.userData.clones) {
          cl.map = cl.userData.tintHex && tex.image
            ? buildLuminanceRecoloredTexture(tex.image, cl.userData.tintHex)
            : tex;
          cl.color.setHex(0xffffff);
          cl.userData.ready = true;
          cl.needsUpdate = true;
        }
      },
      undefined,
      () => { baseMat.userData.ready = false; }
    );
  }
  if (!tintHex || tintHex === 0xffffff) return baseMat;
  const cacheKey = `${key}:${tintHex}`;
  if (_aaaMatCache.has(cacheKey)) return _aaaMatCache.get(cacheKey);
  const tinted = baseMat.clone();
  tinted.color.setHex(0xffffff);
  tinted.userData.tintHex = tintHex;
  if (baseMat.userData.ready && baseMat.userData.sourceImg) {
    tinted.map = buildLuminanceRecoloredTexture(baseMat.userData.sourceImg, tintHex);
    tinted.userData.ready = true;
    tinted.needsUpdate = true;
  } else {
    tinted.userData.ready = false;
  }
  baseMat.userData.clones.push(tinted);
  _aaaMatCache.set(cacheKey, tinted);
  return tinted;
}

function buildLuminanceRecoloredTexture(img, tintHex) {
  const w = Math.min(256, img.naturalWidth || img.width || 128);
  const h = Math.min(256, img.naturalHeight || img.height || 128);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  try {
    const idata = ctx.getImageData(0, 0, w, h);
    const d = idata.data;
    const tr = (tintHex >> 16) & 255;
    const tg = (tintHex >> 8) & 255;
    const tb = tintHex & 255;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a < 8) continue;
      // Use max-channel + perceptual luminance so pure red/blue sprites stay blazing bright!
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const lum = Math.min(1, (Math.max(r, g, b) * 0.62 + (0.30 * r + 0.59 * g + 0.11 * b) * 0.38) / 255);
      if (lum < 0.22) {
        const k = lum / 0.22;
        d[i] = Math.round(tr * 0.28 * k);
        d[i + 1] = Math.round(tg * 0.28 * k);
        d[i + 2] = Math.round(tb * 0.28 * k);
      } else if (lum < 0.72) {
        const k = (lum - 0.22) / 0.50;
        const boost = 0.45 + 0.55 * k;
        d[i] = Math.min(255, Math.round(tr * boost));
        d[i + 1] = Math.min(255, Math.round(tg * boost));
        d[i + 2] = Math.min(255, Math.round(tb * boost));
      } else {
        const k = (lum - 0.72) / 0.28;
        d[i] = Math.min(255, Math.round(tr + (255 - tr) * k));
        d[i + 1] = Math.min(255, Math.round(tg + (255 - tg) * k));
        d[i + 2] = Math.min(255, Math.round(tb + (255 - tb) * k));
      }
    }
    ctx.putImageData(idata, 0, 0);
  } catch {}
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function getEnemyProjectileMaterial(key, tintHex = null) {
  if (!key || !ENEMY_PROJ_SPRITE_PATHS[key]) return null;
  let baseMat = _enemySpriteMatCache.get(key);
  if (!baseMat) {
    baseMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      alphaTest: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    baseMat.userData.ready = false;
    baseMat.userData.clones = [];
    _enemySpriteMatCache.set(key, baseMat);
    _spriteTexLoader.load(
      ENEMY_PROJ_SPRITE_PATHS[key],
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        baseMat.map = tex;
        baseMat.userData.ready = true;
        baseMat.userData.sourceImg = tex.image;
        baseMat.needsUpdate = true;
        for (const cl of baseMat.userData.clones) {
          cl.map = cl.userData.tintHex && tex.image
            ? buildLuminanceRecoloredTexture(tex.image, cl.userData.tintHex)
            : tex;
          cl.color.setHex(0xffffff);
          cl.userData.ready = true;
          cl.needsUpdate = true;
        }
      },
      undefined,
      () => { baseMat.userData.ready = false; }
    );
  }
  if (!tintHex || tintHex === 0xffffff) return baseMat;
  const cacheKey = `${key}:${tintHex}`;
  if (_enemySpriteMatCache.has(cacheKey)) return _enemySpriteMatCache.get(cacheKey);
  const tinted = baseMat.clone();
  tinted.color.setHex(0xffffff);
  tinted.userData.tintHex = tintHex;
  if (baseMat.userData.ready && baseMat.userData.sourceImg) {
    tinted.map = buildLuminanceRecoloredTexture(baseMat.userData.sourceImg, tintHex);
    tinted.userData.ready = true;
    tinted.needsUpdate = true;
  } else {
    tinted.userData.ready = false;
  }
  baseMat.userData.clones.push(tinted);
  _enemySpriteMatCache.set(cacheKey, tinted);
  return tinted;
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
  if (_preloadedAAA) return;
  _preloadedAAA = true;
  for (const key of Object.keys(AAA_PROJ_SPRITE_PATHS)) getAAAProjectileMaterial(key);
}

export function preloadEnemyProjectileSprites() {
  if (_preloadedEnemySprites) return;
  _preloadedEnemySprites = true;
  for (const key of Object.keys(ENEMY_PROJ_SPRITE_PATHS)) getEnemyProjectileMaterial(key);
}

/**
 * Lazy On-Demand Overcharge Texture Loader (v2.1.6):
 * Loads ONLY the active/selected car's 512x512 .webp sprite instead of all 33 at boot,
 * keeping mobile GPU VRAM lightweight on Redmi Note 10 & budget Android devices!
 */
export function preloadOverchargeSprite(key) {
  if (!key || !OVERCHARGE_SPRITE_PATHS[key]) return null;
  return getOverchargeSpriteMaterial(key);
}

export function preloadOverchargeSprites(onlyKey = null) {
  if (onlyKey) {
    preloadOverchargeSprite(onlyKey);
    return;
  }
  if (_preloadedOvercharge) return;
  _preloadedOvercharge = true;
  // Load ONLY the starter default at boot; all other 30 cars load lazily on select/stage start!
  getOverchargeSpriteMaterial('oc_01_ballistic');
}

export function resolveOverchargeKey(car) {
  if (car?.id === 'car_myth_01') return 'oc_myth_01_neon_twin';
  if (car?.id === 'car_myth_02') return 'oc_myth_02_titan_core';
  if (car?.id === 'car_myth_03' || car?.id === 'mech_myth_02') return 'oc_myth_03_frost_storm';
  if (car?.id === 'car_myth_04') return 'oc_myth_04_plasma_phantom';
  if (car?.id === 'car_myth_05') return 'oc_myth_05_magma_dragon';
  if (car?.id === 'car_myth_06') return 'oc_myth_06_nebula_emperor';
  if (car?.id === 'mech_myth_01') return 'oc_mech_01_volt_emp';
  if (car?.id === 'mech_myth_03' || car?.id === 'mech_myth_04') return 'oc_mech_03_void_nova';
  const fam = car?.vfxFamily || 'ballistic';
  if (car?.tier === 'leg' && (car?.index === 3 || car?.index === 6)) return 'oc_10_cosmic_omega';
  return FAMILY_TO_OVERCHARGE[fam] || 'oc_01_ballistic';
}

export function resolveEnemyProjectileKey(sourceId, enraged = false) {
  if (sourceId === 'car') return 'eproj_01_crimson_bolt';
  if (sourceId === 'heli' || sourceId === 'boss_02_twin_heli' || sourceId === 'boss_06_heavy_gunship') {
    return 'eproj_02_heli_rocket';
  }
  if (sourceId === 'truck' || sourceId === 'mortar_truck' || sourceId === 'boss_01_juggernaut' || sourceId === 'boss_05_drill_rig' || sourceId === 'boss_08_hydro_tank' || sourceId === 'boss_09_scrap_rig') {
    return 'eproj_03_heavy_shell';
  }
  if (sourceId === 'boss_03_laser_crawler' || sourceId === 'boss_10_isotope_carrier' || sourceId === 'boss_11_sky_mothership' || sourceId === 'boss_13_omega_dreadnought') {
    return 'eproj_05_laser_needle';
  }
  if (sourceId === 'boss_04_cryo_plow') return 'eproj_06_cryo_spike';
  if (sourceId === 'raid_boss_01_ignis' || sourceId === 'boss_12_molten_walker') {
    return 'eproj_09_magma_orb';
  }
  if (sourceId === 'raid_boss_02_zero') return 'eproj_06_cryo_spike';
  if (sourceId === 'raid_boss_03_zeus' || sourceId === 'raid_boss_08_prism') return 'eproj_05_laser_needle';
  if (sourceId === 'raid_boss_04_venom' || sourceId === 'boss_07_swamp_mech') return 'eproj_08_acid_glob';
  if (sourceId === 'raid_boss_05_sonic' || sourceId === 'raid_boss_07_swarm') return 'eproj_07_mlrs_salvo';
  if (sourceId === 'raid_boss_06_singularity' || sourceId === 'raid_boss_09_chrono' || sourceId === 'raid_boss_10_omega') {
    return 'eproj_10_rift_bolt';
  }
  if (sourceId === 'boss_14_meteor_crusher' || sourceId === 'boss_18_solar_colossus') return 'eproj_09_magma_orb';
  if (sourceId === 'boss_16_storm_leviathan' || sourceId === 'boss_21_iron_matriarch') return 'eproj_07_mlrs_salvo';
  if (sourceId === 'boss_15_gravity_weaver' || sourceId === 'boss_20_quantum_prism') return 'eproj_05_laser_needle';
  if (sourceId === 'boss_17_void_reaper' || sourceId === 'boss_19_chrono_behemoth' || sourceId === 'boss_22_rift_phantom' || sourceId === 'boss_23_twin_wardens' || sourceId === 'boss_24_rift_emperor') {
    return 'eproj_10_rift_bolt';
  }
  return 'eproj_04_plasma_orb';
}

export function isContinuousLaserWeapon(weapon, familyId = '') {
  const fam = familyId || weapon?.vfxFamily || '';
  if (fam === 'laser') return true;
  const n = (weapon?.nameAr || '').toLowerCase();
  return n.includes('ليزر') || n.includes('شعاع');
}

export function resolveProjectileSpriteKey(weapon, kind = 'primary', familyId = '') {
  const wid = weapon?.id || '';
  if (wid === 'wpn_pri_myth_01') return 'proj_myth_cryo_lance';
  if (wid === 'wpn_pri_myth_02') return 'proj_myth_quantum_orb';
  if (wid === 'wpn_side_myth_01') return 'proj_myth_volt_cluster';
  if (wid === 'wpn_side_myth_02') return 'proj_myth_phoenix_blade';
  if (wid === 'wpn_pri_myth_03' || wid === 'drn_myth_02') return 'proj_myth_volt_rail';
  if (wid === 'wpn_pri_myth_04' || wid === 'drn_myth_03') return 'proj_myth_bio_plasma';
  if (wid === 'wpn_pri_myth_05' || wid === 'drn_myth_04') return 'proj_myth_solar_saw';
  if (wid === 'drn_myth_05') return 'proj_myth_quantum_orb';
  if (wid === 'wpn_side_myth_03') return 'proj_myth_neon_slicer';
  if (wid === 'wpn_side_myth_04') return 'proj_myth_frost_missile';
  if (wid === 'wpn_side_myth_05') return 'proj_myth_void_gravity';
  if (wid === 'drn_myth_01') return 'proj_myth_twin_arc';
  const fam = familyId || weapon?.vfxFamily || 'ballistic';
  const map = {
    ballistic: 'p3d_01_ballistic_gold',
    incendiary: 'p3d_03_fire_phoenix',
    cryo: 'p3d_04_cryo_crystal',
    volt: 'p3d_05_volt_arc',
    laser: 'p3d_02_sniper_rail',
    plasma: 'p3d_07_plasma_star',
    bio_acid: 'p3d_06_acid_venom',
    sonic: 'p3d_08_sonic_wave',
    void: 'p3d_09_void_crescent',
    cosmic_omega: 'p3d_10_omega_celestial'
  };
  return map[fam] || 'p3d_01_ballistic_gold';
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
    preloadProjectileGlbs();

    this._camMode = 0;
    try {
      this._camMode = Number(localStorage.getItem('ie_cam_mode_v1') || 0);
      window.addEventListener('ie:cam-mode-changed', (ev) => { this._camMode = Number(ev?.detail?.mode ?? 0); });
    } catch (_) {}
    this.glowTex = getSoftGlowTexture();
    this.streakTex = getEnergyStreakTexture();
    this.laserFlowTex = new THREE.TextureLoader().load('assets/vfx/vfx_plasma_flow.webp');
    this.laserFlowTex.colorSpace = THREE.SRGBColorSpace;
    this.laserFlowTex.wrapS = THREE.RepeatWrapping;
    this.laserFlowTex.wrapT = THREE.RepeatWrapping;
    this.laserFlowTex.repeat.set(1, 3.2);
    this.muzzleTex = getMuzzleConeTexture();
    this.flameTex = new THREE.TextureLoader().load('assets/vfx/vfx_flame_streak.webp');
    this.flameTex.colorSpace = THREE.SRGBColorSpace;
    this.matCache = new Map();

    // Shared Geometries (Allocated ONCE!)
    const boltPlaneGeo = new THREE.PlaneGeometry(2.65, 2.65);
    boltPlaneGeo.rotateX(-Math.PI / 2);
    boltPlaneGeo.rotateY(Math.PI / 2);

    const missilePlaneGeo = new THREE.PlaneGeometry(2.75, 2.75);
    missilePlaneGeo.rotateX(-Math.PI / 2);
    missilePlaneGeo.rotateY(Math.PI / 2);

    const enemyPlaneGeo = new THREE.PlaneGeometry(2.35, 2.35);
    enemyPlaneGeo.rotateX(-Math.PI / 2);
    enemyPlaneGeo.rotateY(Math.PI / 2);

    const fallbackCoreGeo = new THREE.CylinderGeometry(0.11, 0.14, 1.85, 6);
    fallbackCoreGeo.rotateX(Math.PI / 2);
    // AAA 3D Needle Tracer Geometries (Ballistic Rapid Autocannon — Zero-Allocation!)
    const needleCoreGeo = new THREE.CapsuleGeometry(0.052, 1.08, 4, 8);
    needleCoreGeo.rotateX(Math.PI / 2);
    const needleGlowGeo = new THREE.CapsuleGeometry(0.125, 1.32, 4, 8);
    needleGlowGeo.rotateX(Math.PI / 2);
    const needleTailGeo = new THREE.ConeGeometry(0.095, 1.85, 6);
    needleTailGeo.rotateX(-Math.PI / 2);
    // AAA 3D Razor-Sharp Cryo Crystal Spearhead Geometries (Zero-Allocation — replaces cloudy white frost puffs!)
    const cryoTipGeo = new THREE.ConeGeometry(0.145, 1.35, 5);
    cryoTipGeo.rotateX(-Math.PI / 2);
    const cryoTailGeo = new THREE.ConeGeometry(0.13, 0.95, 5);
    cryoTailGeo.rotateX(Math.PI / 2);
    const cryoCoreGeo = new THREE.OctahedronGeometry(0.16, 0);
    const cryoIceMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
    const cryoEdgeMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff });
    const enemyHaloGeo = new THREE.PlaneGeometry(1.48, 1.48);
    enemyHaloGeo.rotateX(-Math.PI / 2);
    const enemyDarkRimGeo = new THREE.RingGeometry(0.36, 0.94, 16);
    enemyDarkRimGeo.rotateX(-Math.PI / 2);
    const enemyDarkRimMat = new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false });
    // AAA 3D Side Rocket Geometries (Replaces flat orange circle droplets on side launchers!)
    const sideBodyGeo = new THREE.CylinderGeometry(0.11, 0.12, 1.05, 8);
    sideBodyGeo.rotateX(Math.PI / 2);
    const sideNoseGeo = new THREE.ConeGeometry(0.125, 0.42, 8);
    sideNoseGeo.rotateX(-Math.PI / 2);
    const sideFinGeo = new THREE.BoxGeometry(0.40, 0.035, 0.26);
    const sideFlameGeo = new THREE.ConeGeometry(0.11, 0.72, 6);
    sideFlameGeo.rotateX(Math.PI / 2);
    const sideMetalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.22 });
    const orbRimGeo = new THREE.SphereGeometry(0.38, 8, 8);
    const orbMidGeo = new THREE.SphereGeometry(0.30, 8, 8);
    const orbCoreGeo = new THREE.SphereGeometry(0.18, 6, 6);
    const debrisGeo = new THREE.BoxGeometry(0.24, 0.14, 0.30);
    const fireballGeo = new THREE.SphereGeometry(0.72, 10, 10);
    const ringGeo = new THREE.RingGeometry(0.62, 0.96, 20);
    ringGeo.rotateX(-Math.PI / 2);

    const rimMat = new THREE.MeshBasicMaterial({ color: 0x090412, side: THREE.BackSide, transparent: true, opacity: 0.86, depthWrite: false });
    const whiteMat = this._getBasicMat(0xffffff);
    const defaultAAAMat = getAAAProjectileMaterial('p3d_01_ballistic_gold') || whiteMat;
    const defaultEnemyMat = getEnemyProjectileMaterial('eproj_01_crimson_bolt') || whiteMat;

    // 1. Pre-allocated High-Contrast NormalBlending Friendly Bolt Pool (120 slots)
    this.projectiles = [];
    this._boltsPool = [];
    const evoRingGeo = new THREE.PlaneGeometry(1.18, 1.18); evoRingGeo.rotateX(-Math.PI / 2);
    const evoBladeGeo = new THREE.PlaneGeometry(0.01, 0.01); evoBladeGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 160; i++) {
      const grp = new THREE.Group();
      const spriteMesh = new THREE.Mesh(boltPlaneGeo, defaultAAAMat);
      const coreMesh = new THREE.Mesh(fallbackCoreGeo, whiteMat);
      coreMesh.visible = false;
      const needleGroup = new THREE.Group();
      const nCore = new THREE.Mesh(needleCoreGeo, whiteMat);
      const nGlowMat = new THREE.MeshBasicMaterial({ color: 0xffa600, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
      const nGlow = new THREE.Mesh(needleGlowGeo, nGlowMat);
      const nTailMat = new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false });
      const nTail = new THREE.Mesh(needleTailGeo, nTailMat);
      nTail.position.z = 1.15;
      needleGroup.add(nCore, nGlow, nTail);
      needleGroup.visible = false;
      const cryoGroup = new THREE.Group();
      const cTip = new THREE.Mesh(cryoTipGeo, cryoIceMat);
      cTip.position.z = -0.35;
      const cTail = new THREE.Mesh(cryoTailGeo, cryoIceMat);
      cTail.position.z = 0.78;
      const cCore = new THREE.Mesh(cryoCoreGeo, cryoEdgeMat);
      cCore.scale.set(0.82, 0.82, 2.4);
      cCore.position.z = 0.08;
      cryoGroup.add(cTip, cTail, cCore);
      cryoGroup.visible = false;
      const evoAuraMat = new THREE.MeshBasicMaterial({ map: this.glowTex, color: 0x38bdf8, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
      const evoAuraRing = new THREE.Mesh(evoRingGeo, evoAuraMat); evoAuraRing.position.y = -0.04; evoAuraRing.visible = false;
      const evoBladeL = new THREE.Mesh(evoBladeGeo, evoAuraMat); evoBladeL.position.set(-0.56, 0, 0.14); evoBladeL.visible = false;
      const evoBladeR = new THREE.Mesh(evoBladeGeo, evoAuraMat); evoBladeR.position.set(0.56, 0, 0.14); evoBladeR.visible = false;
      grp.add(spriteMesh, coreMesh, needleGroup, cryoGroup, evoAuraRing, evoBladeL, evoBladeR);
      grp.visible = false;
      this.group.add(grp);
      const slot = {
        mesh: grp, spriteMesh, coreMesh, needleGroup, cryoGroup, nGlowMat, nTailMat, evoAuraRing, evoAuraMat, evoBladeL, evoBladeR, evoMajor: 0, evoSub: 0,
        friendly: true, kind: 'primary', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0xf59e0b, homing: false, pierce: 1, spin: 0,
        launchTimer: 0, targetVz: 0,
        waveAmp: 0, waveFreq: 0, wavePhase: 0, baseX: 0, age: 0,
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0,
        ricochet: false, bouncesLeft: 0, maxXBound: 4.7,
        critChance: 0.08, burn: false, acid: false, slow: 0, chain: 0,
        splash: 0, split: 0, pull: false, knockback: false, armorBreak: 1.0,
        isShard: false, spriteKey: 'p3d_01_ballistic_gold', hitIds: new Set()
      };
      this._boltsPool.push(slot);
      this.projectiles.push(slot);
    }

    // 2. Pre-allocated Side Weapon Pool (42 slots — Real 3D Micro-Missiles + AAA Sprites, Zero-Alloc!)
    this._missilesPool = [];
    for (let i = 0; i < 42; i++) {
      const grp = new THREE.Group();
      const spriteMesh = new THREE.Mesh(missilePlaneGeo, defaultAAAMat);
      const coreMesh = new THREE.Mesh(fallbackCoreGeo, whiteMat);
      coreMesh.visible = false;
      const missile3DGroup = new THREE.Group();
      const mBody = new THREE.Mesh(sideBodyGeo, sideMetalMat);
      const mNoseMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
      const mNose = new THREE.Mesh(sideNoseGeo, mNoseMat);
      mNose.position.z = -0.72;
      const mFinH = new THREE.Mesh(sideFinGeo, sideMetalMat);
      mFinH.position.z = 0.34;
      const mFinV = new THREE.Mesh(sideFinGeo, sideMetalMat);
      mFinV.rotation.z = Math.PI / 2;
      mFinV.position.z = 0.34;
      const mFlameMat = new THREE.MeshBasicMaterial({ color: 0xffa600, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
      const mFlame = new THREE.Mesh(sideFlameGeo, mFlameMat);
      mFlame.position.z = 0.85;
      missile3DGroup.add(mBody, mNose, mFinH, mFinV, mFlame);
      missile3DGroup.visible = false;
      grp.add(spriteMesh, coreMesh, missile3DGroup);
      grp.visible = false;
      this.group.add(grp);
      const slot = {
        mesh: grp, spriteMesh, coreMesh, missile3DGroup, mNoseMat, mFlameMat,
        friendly: true, kind: 'side', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0xf59e0b, homing: false, pierce: 1, spin: 0,
        launchTimer: 0, targetVz: 0,
        waveAmp: 0, waveFreq: 0, wavePhase: 0, baseX: 0, age: 0,
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0,
        ricochet: false, bouncesLeft: 0, maxXBound: 4.7,
        critChance: 0.08, burn: false, acid: false, slow: 0, chain: 0,
        splash: 0, split: 0, pull: false, knockback: false, armorBreak: 1.0,
        isShard: false, spriteKey: 'p3d_01_ballistic_gold', hitIds: new Set()
      };
      this._missilesPool.push(slot);
      this.projectiles.push(slot);
    }

    // 3. Pre-allocated High-Contrast Enemy & Boss Projectile Pool (64 slots — 6 .webp Sprites!)
    this._enemyPool = [];
    for (let i = 0; i < 64; i++) {
      const grp = new THREE.Group();
      const orbFallback = new THREE.Group();
      orbFallback.add(new THREE.Mesh(orbRimGeo, rimMat));
      const midMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.BackSide });
      const mid = new THREE.Mesh(orbMidGeo, midMat);
      orbFallback.add(mid);
      orbFallback.add(new THREE.Mesh(orbCoreGeo, whiteMat));
      const spriteM = new THREE.Mesh(enemyPlaneGeo, defaultEnemyMat);
      spriteM.visible = false;
      const haloMat = new THREE.MeshBasicMaterial({
        map: this.glowTex, color: 0xff2a55, transparent: true, opacity: 0.62,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const haloMesh = new THREE.Mesh(enemyHaloGeo, haloMat);
      haloMesh.position.y = -0.06;
      haloMesh.visible = false;
      haloMesh.renderOrder = 11; orbFallback.renderOrder = 12; orbFallback.traverse((c) => { if (c.isMesh) c.renderOrder = 12; }); spriteM.renderOrder = 13;
      spriteM.renderOrder = 13; orbFallback.renderOrder = 12; const darkRimMesh = new THREE.Mesh(enemyDarkRimGeo, enemyDarkRimMat);
      darkRimMesh.position.y = -0.09;
      darkRimMesh.renderOrder = 10;
      grp.add(darkRimMesh, haloMesh, orbFallback, spriteM);
      grp.visible = false;
      this.group.add(grp);
      const slot = {
        mesh: grp, orbFallback, midMesh: mid, midMat, spriteMesh: spriteM, haloMesh, haloMat, darkRimMesh,
        friendly: false, kind: 'enemy', active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        damage: 0, colorHex: 0xf43f5e, homing: false, pierce: 1, spin: 0,
        launchTimer: 0, targetVz: 0, spriteKey: '',
        waveAmp: 0, waveFreq: 0, wavePhase: 0, baseX: 0, age: 0,
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0,
        ricochet: false, bouncesLeft: 0, maxXBound: 4.7,
        hitIds: new Set()
      };
      this._enemyPool.push(slot);
      this.projectiles.push(slot);
    }

    // 3B. Pre-allocated 3D-Rendered Overcharge Warhead Pool (8 slots — 31 Unique Car Strikes!)
    this._overchargePool = [];
    const ocPlaneGeo = new THREE.PlaneGeometry(5.2, 5.2);
    ocPlaneGeo.rotateX(-Math.PI / 2);
    ocPlaneGeo.rotateY(Math.PI / 2);
    const ocGlowGeo = new THREE.PlaneGeometry(3.8, 5.6);
    ocGlowGeo.rotateX(-Math.PI / 2);
    const ocCoreGeo = new THREE.CylinderGeometry(0.38, 0.52, 3.4, 10);
    ocCoreGeo.rotateX(Math.PI / 2);
    const ocCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const defaultOcMat = getOverchargeSpriteMaterial('oc_01_ballistic') || ocCoreMat;
    for (let i = 0; i < 8; i++) {
      const grp = new THREE.Group();
      const spriteM = new THREE.Mesh(ocPlaneGeo, defaultOcMat);
      spriteM.position.y = 0.08;
      const glowMat = new THREE.MeshBasicMaterial({
        map: this.glowTex, color: 0x38bdf8, transparent: true, opacity: 0.45,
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
        expandRate: 0, baseScale: 1.0, extraRx: 0, trailCd: 0,
        ricochet: false, bouncesLeft: 0, maxXBound: 4.7,
        critChance: 0, burn: false, acid: false, slow: 0, chain: 0, splash: 0, split: 0, pull: false, knockback: false, armorBreak: 1.0, isShard: false, eatBullets: false, flameTrail: false, subSpriteKey: 'p3d_01_ballistic_gold'
      };
      this._overchargePool.push(slot);
      this.projectiles.push(slot);
    }

    // 3C. Pre-allocated REAL Scrolling-UV Continuous 3D Laser Beams (6 slots — High Contrast!)
    this._playerLasers = [];
    // v5.9.3: True 3-Layer Coaxial Round 3D Laser Beams (Crisp in Hangar, Chase & FPV!)
    const laserOuterGeo = new THREE.CylinderGeometry(0.26, 0.26, 1.0, 12, 1, true);
    laserOuterGeo.rotateX(Math.PI / 2);
    const laserInnerGeo = new THREE.CylinderGeometry(0.15, 0.15, 1.0, 10, 1, true);
    laserInnerGeo.rotateX(Math.PI / 2);
    const laserCoreGeo = new THREE.CylinderGeometry(0.075, 0.075, 1.0, 8, 1, true);
    laserCoreGeo.rotateX(Math.PI / 2);
    const contactFlareGeo = new THREE.PlaneGeometry(1.45, 1.45);
    contactFlareGeo.rotateX(-Math.PI / 2);
    // v6.0.0: Sleek compact muzzle origin core (0.58m) so FPV laser never spawns a floating giant star!
    const originFlareGeo = new THREE.PlaneGeometry(0.58, 0.58);
    originFlareGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const root = new THREE.Group();
      const beamGrp = new THREE.Group();
      // Layer 1: Scrolling painted plasma outer jacket (Additive glow)
      const sheathMat = new THREE.MeshBasicMaterial({
        map: this.laserFlowTex, color: 0xf43f5e, transparent: true, opacity: 0.94,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      // Layer 2: Deep saturated inner energy jacket (NormalBlending -> vivid on bright Hangar & Desert!)
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e, transparent: true, opacity: 0.76,
        side: THREE.DoubleSide, depthWrite: false
      });
      // Layer 3: Blazing round white-hot core
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.98,
        side: THREE.DoubleSide, depthWrite: false
      });
      const outerCyl = new THREE.Mesh(laserOuterGeo, sheathMat);
      const innerCyl = new THREE.Mesh(laserInnerGeo, innerMat);
      const coreCyl = new THREE.Mesh(laserCoreGeo, coreMat);
      outerCyl.frustumCulled = false; innerCyl.frustumCulled = false; coreCyl.frustumCulled = false;
      outerCyl.renderOrder = 18; innerCyl.renderOrder = 19; coreCyl.renderOrder = 20;
      beamGrp.add(outerCyl, innerCyl, coreCyl);

      const originMat = new THREE.MeshBasicMaterial({
        map: this.muzzleTex || this.glowTex, color: 0xffffff, transparent: true, opacity: 0.94,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const originFlare = new THREE.Mesh(originFlareGeo, originMat);
      originFlare.renderOrder = 21;

      const hitMat = new THREE.MeshBasicMaterial({
        map: getShockRingTexture(), color: 0xf43f5e, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const hitFlare = new THREE.Mesh(contactFlareGeo, hitMat);
      hitFlare.renderOrder = 21;
      const hitCore = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), whiteMat);
      hitCore.renderOrder = 22;

      root.add(beamGrp, originFlare, hitFlare, hitCore);
      root.visible = false;
      this.group.add(root);
      this._playerLasers.push({
        root, beamGrp, sheathMat, innerMat, coreMat, originFlare, originMat, hitFlare, hitMat, hitCore,
        usedThisFrame: false
      });
    }

    // 3D. Pre-allocated Live Volumetric Flamethrower Pool (60 slots — Roaring AAA Painted Flame Tongues!)
    this._flamesPool = [];
    const flameGeo = new THREE.PlaneGeometry(1.24, 2.35);
    flameGeo.rotateX(-Math.PI / 2);
    const flameGeoV = new THREE.PlaneGeometry(1.24, 2.35);
    flameGeoV.rotateX(-Math.PI / 2);
    flameGeoV.rotateZ(Math.PI / 2);
    // v5.9.8: Sleek inner obsidian ribbon (0.48 x 1.18) inside blazing outer fire — ZERO opaque black soot cloud!
    const flameDarkGeo = new THREE.PlaneGeometry(0.48, 1.18);
    flameDarkGeo.rotateX(-Math.PI / 2);
    const flameDarkGeoV = new THREE.PlaneGeometry(0.48, 1.18);
    flameDarkGeoV.rotateX(-Math.PI / 2);
    flameDarkGeoV.rotateZ(Math.PI / 2);
    for (let i = 0; i < 60; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.flameTex, color: 0xfef08a, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const darkMat = new THREE.MeshBasicMaterial({
        map: this.flameTex, color: 0x120624, transparent: true, opacity: 0,
        blending: THREE.NormalBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const outerGrp = new THREE.Group();
      outerGrp.add(new THREE.Mesh(flameGeo, mat), new THREE.Mesh(flameGeoV, mat));
      const darkGrp = new THREE.Group();
      const d1 = new THREE.Mesh(flameDarkGeo, darkMat);
      const d2 = new THREE.Mesh(flameDarkGeoV, darkMat);
      d1.renderOrder = 14; d2.renderOrder = 14;
      darkGrp.add(d1, d2);
      darkGrp.visible = false;
      const m = new THREE.Group();
      m.add(outerGrp, darkGrp);
      m.visible = false;
      this.group.add(m);
      this._flamesPool.push({
        mesh: m, mat, darkMat, darkGrp, active: false,
        x: 0, y: 0, z: 0, vx: 0, vz: 0,
        evoRank: 0, era: 0, darkCore: false, colA: 0xf97316, colB: 0xfef08a,
        life: 0, maxLife: 0.55, startScale: 0.65, endScale: 2.6,
        damage: 0, hitIds: new Set()
      });
    }

    // 3E. Pre-allocated Subtle Fading Ribbon Trail Pool (120 slots)
    this._trailsPool = [];
    const trailGeo = new THREE.PlaneGeometry(0.30, 0.92);
    trailGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 120; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.streakTex, color: 0x38bdf8, transparent: true, opacity: 0,
        side: THREE.DoubleSide, depthWrite: false
      });
      const m = new THREE.Mesh(trailGeo, mat);
      m.visible = false;
      this.group.add(m);
      this._trailsPool.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.14, baseW: 1, baseL: 1 });
    }

    // 3F. Pre-allocated 3D Brass Shell Casings Pool (40 slots)
    this._casingsPool = [];
    const casingGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.17, 6);
    const casingMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, emissive: 0x92400e, emissiveIntensity: 0.45, metalness: 0.95, roughness: 0.18
    });
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(casingGeo, casingMat);
      m.visible = false;
      this.group.add(m);
      this._casingsPool.push({ mesh: m, active: false, vx: 0, vy: 0, vz: 0, vrx: 0, vrz: 0, life: 0, bounced: false });
    }

    // 3G. Pre-allocated AAA Painted Shock Ring Pool (32 slots — vfx_shock_ring.webp)
    this._impactRings = [];
    const impRingGeo = new THREE.PlaneGeometry(1.42, 1.42);
    impRingGeo.rotateX(-Math.PI / 2.8);
    const impDotGeo = new THREE.SphereGeometry(0.12, 6, 6);
    const impRingTex = getShockRingTexture();
    for (let i = 0; i < 32; i++) {
      const grp = new THREE.Group();
      const rMat = new THREE.MeshBasicMaterial({
        map: impRingTex, color: 0xffffff, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const rMesh = new THREE.Mesh(impRingGeo, rMat);
      const dMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0, depthWrite: false
      });
      const dMesh = new THREE.Mesh(impDotGeo, dMat);
      grp.add(rMesh, dMesh);
      grp.visible = false;
      this.group.add(grp);
      this._impactRings.push({ mesh: grp, rMesh, rMat, dMesh, dMat, active: false, life: 0, maxLife: 0.14, maxScale: 1.4 });
    }

    // 3H. Pooled 3D Chain-Lightning & Drone Point-Defense Zap Arcs (16 slots)
    this.lightningArcs = [];
    const arcGeo = new THREE.PlaneGeometry(0.32, 1.0);
    arcGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.laserFlowTex, color: 0x22d3ee, transparent: true, opacity: 0,
        side: THREE.DoubleSide, depthWrite: false
      });
      const m = new THREE.Mesh(arcGeo, mat);
      m.visible = false;
      this.group.add(m);
      this.lightningArcs.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.16 });
    }

    // 4. Directional 3D Muzzle Flash Cones (24 slots)
    this.flashes = [];
    const coneHGeo = new THREE.PlaneGeometry(0.85, 1.45);
    coneHGeo.rotateX(-Math.PI / 2);
    coneHGeo.translate(0, 0, -0.60);
    const coneVGeo = new THREE.PlaneGeometry(0.85, 1.45);
    coneVGeo.rotateX(-Math.PI / 2);
    coneVGeo.rotateZ(Math.PI / 2);
    coneVGeo.translate(0, 0, -0.60);
    const coreSpikeGeo = new THREE.ConeGeometry(0.11, 0.80, 6);
    coreSpikeGeo.rotateX(-Math.PI / 2);
    coreSpikeGeo.translate(0, 0, -0.38);
    for (let i = 0; i < 24; i++) {
      const grp = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        map: this.muzzleTex, color: 0xfde047, transparent: true, opacity: 0.88,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      grp.add(new THREE.Mesh(coneHGeo, mat), new THREE.Mesh(coneVGeo, mat), new THREE.Mesh(coreSpikeGeo, whiteMat));
      grp.visible = false;
      this.group.add(grp);
      this.flashes.push({ mesh: grp, mat, active: false, life: 0, maxLife: 0.05 });
    }

    // 4B. Pre-allocated Asphalt Light-Reflection Pool (28 flat PlaneGeometry slots — ZERO PointLights, 60 FPS!)
    this._groundGlowPool = [];
    const groundGlowGeo = new THREE.PlaneGeometry(2.05, 2.85);
    groundGlowGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.glowTex, color: 0xf59e0b, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const m = new THREE.Mesh(groundGlowGeo, mat);
      m.visible = false;
      this.group.add(m);
      this._groundGlowPool.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.085, baseOpacity: 0.30 });
    }

    // 5. Smoke Pool (32 slots)
    this.smoke = [];
    for (let i = 0; i < 32; i++) {
      const mat = new THREE.SpriteMaterial({ map: this.glowTex, color: 0x1e293b, transparent: true, opacity: 0.6, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.visible = false;
      this.group.add(sp);
      this.smoke.push({ mesh: sp, mat, active: false, vx: 0, vy: 0, vz: 0, size: 1, life: 0, maxLife: 0.5 });
    }

    // 6. Explosion Pool (14 slots)
    this.explosions = [];
    for (let i = 0; i < 14; i++) {
      const grp = new THREE.Group();
      const fbMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
      const fb = new THREE.Mesh(fireballGeo, fbMat);
      grp.add(fb);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      grp.add(ring);
      grp.visible = false;
      this.group.add(grp);
      this.explosions.push({ mesh: grp, fb, fbMat, ring, ringMat, active: false, maxScale: 2, life: 0, maxLife: 0.3 });
    }

    // 7. 3D Debris Pool (48 slots)
    this.debris = [];
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(debrisGeo, whiteMat);
      m.visible = false;
      this.group.add(m);
      this.debris.push({ mesh: m, active: false, vx: 0, vy: 0, vz: 0, vrot: 10, life: 0, maxLife: 0.6 });
    }

    // 8. Reusable Ultimate Spectacle Nodes + Pooled 3D Orbital Missile Barrage
    this.ultEffects = this._buildReusableUltimates();
    this.activeUlt = null;
    this.orbitalMissiles = this._buildOrbitalMissilePool();
    this._enemyMortars = this._buildEnemyMortarPool();
    this._telegraphPool = this._buildTelegraphPool();
    this._debrisPool = this._buildDebrisPool();
    this._flashLight = this._initFlashLight();
    this._chargeOrbsPool = this._buildChargeGatherPool();
    this._biomeEnemyPalette = { primary: 0xff1e56, accent: 0xfde047, chapter: 1, subTier: 1, act: 1 };
    this._cameraMode = 0;
    this._fpvPlayerZ = 8.5;
    this._v604EnemyTexCache = Object.create(null);
    this._preloadV604EnemyTextures();
  }

  setCameraMode(mode = 0, playerZ = 8.5) {
    this._cameraMode = Number(mode) || 0;
    if (typeof playerZ === 'number' && Number.isFinite(playerZ)) this._fpvPlayerZ = playerZ;
  }

  _preloadV604EnemyTextures() {
    const baseDir = 'assets/sprites/enemy_projectiles_v604/';
    const keys = [
      'eproj_fx_01_raider_bolt', 'eproj_fx_02_iron_siege', 'eproj_fx_03_cyber_laser',
      'eproj_fx_04_orbital_ion', 'eproj_fx_05_rift_crescent', 'eproj_fx_06_magma_comet',
      'eproj_fx_07_cryo_shard', 'eproj_fx_08_sniper_lance', 'eproj_fx_dark_contrast',
      'eproj_fx_evo_sub2_wake', 'eproj_fx_evo_sub3_crescent',
      'eproj_fx_evo_sub4_streamers', 'eproj_fx_evo_sub5_crown'
    ];
    const loader = new THREE.TextureLoader();
    for (const k of keys) {
      if (this._v604EnemyTexCache[k]) continue;
      const tex = loader.load(baseDir + k + '.webp', undefined, undefined, () => {});
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      this._v604EnemyTexCache[k] = tex;
    }
  }

  _getV604EnemyTex(key) {
    if (!this._v604EnemyTexCache) this._v604EnemyTexCache = Object.create(null);
    if (!this._v604EnemyTexCache[key]) this._preloadV604EnemyTextures();
    return this._v604EnemyTexCache[key] || null;
  }

  _ensureV604TransparentRig(slot) {
    if (slot.v604SpriteGroup) return slot.v604SpriteGroup;
    if (!this._v604PlaneGeo) {
      // Horizontal plane tilted +14 deg toward camera (crisp in Chase & Tactical)
      const geoH = new THREE.PlaneGeometry(1.75, 2.05);
      geoH.rotateX(-Math.PI / 2 + 0.24);
      this._v604PlaneGeo = geoH;
      // v6.0.5: Upright intersecting vertical plane along exact same +Z flight axis -> TRUE 3D VOLUME IN FPV!
      const geoV = new THREE.PlaneGeometry(1.52, 2.05);
      geoV.rotateX(-Math.PI / 2);
      geoV.rotateZ(Math.PI / 2);
      this._v604PlaneGeoV = geoV;
      // Elongated 3D glowing plasma core crystal in the center -> looks solid even dead-on in FPV!
      const geoC3d = new THREE.OctahedronGeometry(0.19, 1);
      geoC3d.scale(0.85, 0.85, 2.15);
      this._v604Core3dGeo = geoC3d;
    }
    const geo = this._v604PlaneGeo;
    const geoV = this._v604PlaneGeoV;
    const grp = new THREE.Group();

    const darkMat = new THREE.MeshBasicMaterial({
      map: this._getV604EnemyTex('eproj_fx_dark_contrast'),
      color: 0xffffff, transparent: true, opacity: 0.72,
      side: THREE.DoubleSide, depthWrite: false
    });
    const darkMesh = new THREE.Mesh(geo, darkMat);
    darkMesh.position.y = -0.06;
    darkMesh.scale.set(1.16, 1, 1.16);
    darkMesh.renderOrder = 14;

    const sub2Mat = new THREE.MeshBasicMaterial({
      map: this._getV604EnemyTex('eproj_fx_evo_sub2_wake'),
      color: 0xff1e56, transparent: true, opacity: 0.80,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const sub2Mesh = new THREE.Mesh(geo, sub2Mat);
    sub2Mesh.position.set(0, -0.03, -0.14);
    sub2Mesh.scale.set(1.12, 1, 1.16);
    sub2Mesh.renderOrder = 15;

    const sub3Mat = new THREE.MeshBasicMaterial({
      map: this._getV604EnemyTex('eproj_fx_evo_sub3_crescent'),
      color: 0xfde047, transparent: true, opacity: 0.84,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const sub3Mesh = new THREE.Mesh(geo, sub3Mat);
    sub3Mesh.position.y = -0.02;
    sub3Mesh.scale.set(1.14, 1, 1.14);
    sub3Mesh.renderOrder = 15;

    const sub4Mat = new THREE.MeshBasicMaterial({
      map: this._getV604EnemyTex('eproj_fx_evo_sub4_streamers'),
      color: 0xff1e56, transparent: true, opacity: 0.82,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const sub4Mesh = new THREE.Mesh(geo, sub4Mat);
    sub4Mesh.position.set(0, -0.01, -0.06);
    sub4Mesh.scale.set(1.18, 1, 1.18);
    sub4Mesh.renderOrder = 15;

    const mainMat = new THREE.MeshBasicMaterial({
      map: this._getV604EnemyTex('eproj_fx_01_raider_bolt'),
      color: 0xff1e56, transparent: true, opacity: 0.96,
      side: THREE.DoubleSide, depthWrite: false
    });
    const mainMesh = new THREE.Mesh(geo, mainMat);
    mainMesh.position.y = 0.0;
    mainMesh.renderOrder = 16;

    // Upright volumetric fin sharing the exact same texture & biome tint -> 3D solidity from FPV & Chase!
    const vMainMesh = new THREE.Mesh(geoV, mainMat);
    vMainMesh.position.y = 0.06;
    vMainMesh.renderOrder = 16;

    const coreMat = new THREE.MeshBasicMaterial({
      map: this._getV604EnemyTex('eproj_fx_01_raider_bolt'),
      color: 0xffffff, transparent: true, opacity: 0.68,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const coreMesh = new THREE.Mesh(geo, coreMat);
    coreMesh.position.y = 0.02;
    coreMesh.scale.set(0.76, 1, 0.78);
    coreMesh.renderOrder = 17;

    const vCoreMesh = new THREE.Mesh(geoV, coreMat);
    vCoreMesh.position.y = 0.06;
    vCoreMesh.scale.set(0.74, 0.74, 0.78);
    vCoreMesh.renderOrder = 17;

    // Sculpted 3D white-hot energy crystal nucleus (gives unmistakable 3D silhouette head-on in FPV!)
    const core3dMat = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const core3dMesh = new THREE.Mesh(this._v604Core3dGeo, core3dMat);
    core3dMesh.position.set(0, 0.06, 0.16);
    core3dMesh.renderOrder = 18;

    const sub5Mat = new THREE.MeshBasicMaterial({
      map: this._getV604EnemyTex('eproj_fx_evo_sub5_crown'),
      color: 0xfde047, transparent: true, opacity: 0.86,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const sub5Mesh = new THREE.Mesh(geo, sub5Mat);
    sub5Mesh.position.y = 0.03;
    sub5Mesh.scale.set(1.24, 1, 1.24);
    sub5Mesh.renderOrder = 18;

    grp.add(darkMesh, sub2Mesh, sub3Mesh, sub4Mesh, mainMesh, vMainMesh, coreMesh, vCoreMesh, core3dMesh, sub5Mesh);
    grp.visible = false;
    slot.mesh.add(grp);
    slot.v604SpriteGroup = grp;
    slot.v604Parts = {
      darkMesh, darkMat, sub2Mesh, sub2Mat, sub3Mesh, sub3Mat,
      sub4Mesh, sub4Mat, mainMesh, mainMat, vMainMesh, coreMesh, coreMat,
      vCoreMesh, core3dMesh, core3dMat, sub5Mesh, sub5Mat
    };
    return grp;
  }

  // v6.0.2: Dynamic Biome-Contrasting Enemy Palette + 25-Chapter Per-Chapter Visual Evolution (subTier 1..5 inside each 5-Ch Act!)
  setBiomeEnemyPalette(chapterNum = 1, sceneryType = 'desert') {
    const ch = Math.max(1, Math.min(25, Math.floor(Number(chapterNum) || 1)));
    const subTier = ((ch - 1) % 5) + 1; // 1..5 progressive visual upgrade inside EVERY 5-chapter Act!
    const sc = String(sceneryType || '').toLowerCase();
    if (sc === 'volcanic' || ch === 4 || ch === 13 || ch === 19) {
      // Volcanic / Ignis lava (orange/red floor) -> Electric Cyan-Violet pops unmistakably!
      this._biomeEnemyPalette = { primary: 0x22d3ee, accent: 0xe879f9 };
    } else if (sc === 'neon_city' || ch === 3 || ch === 14 || ch === 18) {
      // Dark Neon City (purple/blue) -> Radioactive Lime-Gold pops cleanly!
      this._biomeEnemyPalette = { primary: 0xa3e635, accent: 0xfef08a };
    } else if (sc === 'bridge' || sc === 'dam' || ch === 2 || ch === 9) {
      // Steel-Blue Ocean Bridge -> Blazing Solar-Orange / Amber!
      this._biomeEnemyPalette = { primary: 0xff6b00, accent: 0xfef08a };
    } else if (sc === 'arctic' || ch === 5 || ch === 12) {
      // Bright White/Ice Arctic -> Deep Ruby-Crimson!
      this._biomeEnemyPalette = { primary: 0xe11d48, accent: 0xfacc15 };
    } else if (sc === 'jungle' || ch === 8 || ch === 11) {
      // Emerald Jungle -> Electric Magenta-Amber!
      this._biomeEnemyPalette = { primary: 0xf43f5e, accent: 0xfde047 };
    } else if (ch >= 21) {
      // Act 5 Rift Sovereign -> Imperial Gold-Violet!
      this._biomeEnemyPalette = { primary: 0xfacc15, accent: 0xc084fc };
    } else if (ch >= 16) {
      // Act 4 Orbital -> Plasma Rose-Cyan!
      this._biomeEnemyPalette = { primary: 0xf43f5e, accent: 0x38bdf8 };
    } else if (ch >= 6) {
      // Act 2 Iron Legion -> Molten Amber-Red!
      this._biomeEnemyPalette = { primary: 0xf97316, accent: 0xff1e56 };
    } else {
      // Ch 1 Desert Sand -> Electric Crimson-Magenta!
      this._biomeEnemyPalette = { primary: 0xff1e56, accent: 0xfde047 };
    }
    this._biomeEnemyPalette.chapter = ch;
    this._biomeEnemyPalette.subTier = subTier;
    this._biomeEnemyPalette.act = Math.max(1, Math.min(5, Math.ceil(ch / 5)));
  }

  // v6.0.2: Sculpted 3D AAA Warheads replacing flat red cards (eproj_01/05/08/10) & pink spheres (eproj_04)
  // PLUS 5-Tier Per-Chapter Visual Upgrade Rings/Auras for ALL enemy projectiles (Ch 1..25)!
  _ensureSculptedEnemyMesh(slot) {
    if (slot.sculptedEnemyGroup) return slot.sculptedEnemyGroup;
    if (!this._sculptedEnemyGeos) {
      const boltHead = new THREE.ConeGeometry(0.20, 1.05, 6);
      boltHead.rotateX(Math.PI / 2);
      const boltTail = new THREE.ConeGeometry(0.16, 0.72, 6);
      boltTail.rotateX(-Math.PI / 2);
      const finGeo = new THREE.BoxGeometry(0.56, 0.05, 0.44);
      // v6.0.3: Sculpted Plasma Lance (spearhead + dark metallic collar + twin stabilizer fins + white core!)
      const lanceTip = new THREE.ConeGeometry(0.15, 0.95, 6);
      lanceTip.rotateX(Math.PI / 2);
      const lanceShaft = new THREE.CylinderGeometry(0.065, 0.11, 1.45, 6);
      lanceShaft.rotateX(Math.PI / 2);
      const lanceCollar = new THREE.CylinderGeometry(0.16, 0.18, 0.24, 8);
      lanceCollar.rotateX(Math.PI / 2);
      const lanceFin = new THREE.BoxGeometry(0.46, 0.04, 0.42);
      const crystalGeo = new THREE.OctahedronGeometry(0.32, 0);
      const coreGeo = new THREE.SphereGeometry(0.15, 8, 8);
      // v6.0.3: Sleek Aerodynamic Upgrade Fins & Tight Fuselage Mach Collar (ZERO giant bullseye circles!)
      const aeroCollar = new THREE.CylinderGeometry(0.20, 0.25, 0.18, 8, 1, true);
      aeroCollar.rotateX(Math.PI / 2);
      const aeroBlade = new THREE.BoxGeometry(0.06, 0.06, 1.12);
      const aeroChevron = new THREE.ConeGeometry(0.24, 0.42, 4, 1, true);
      aeroChevron.rotateX(Math.PI / 2);
      this._sculptedEnemyGeos = {
        boltHead, boltTail, finGeo, lanceTip, lanceShaft, lanceCollar, lanceFin,
        crystalGeo, coreGeo, aeroCollar, aeroBlade, aeroChevron
      };
    }
    const G = this._sculptedEnemyGeos;
    const grp = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b, emissive: 0xff1e56, emissiveIntensity: 0.92,
      metalness: 0.76, roughness: 0.22
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, metalness: 0.88, roughness: 0.26
    });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96 });
    const accentMat = new THREE.MeshBasicMaterial({
      color: 0xfde047, transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    // Sub-style A: Diamond Plasma Bolt / Rift Spear
    const boltSub = new THREE.Group();
    const bh = new THREE.Mesh(G.boltHead, bodyMat); bh.position.z = 0.48;
    const bt = new THREE.Mesh(G.boltTail, bodyMat); bt.position.z = -0.34;
    const bf = new THREE.Mesh(G.finGeo, accentMat); bf.position.z = -0.15;
    const bc = new THREE.Mesh(G.coreGeo, coreMat); bc.position.z = 0.14;
    boltSub.add(bh, bt, bf, bc);

    // Sub-style B: Sculpted Metallic-Collar Plasma Lance (Boss 1/3/Cyber — replaces plain pink sticks!)
    const needleSub = new THREE.Group();
    const lt = new THREE.Mesh(G.lanceTip, coreMat); lt.position.z = 0.82;
    const ls = new THREE.Mesh(G.lanceShaft, bodyMat); ls.position.z = -0.15;
    const lc = new THREE.Mesh(G.lanceCollar, darkMetalMat); lc.position.z = -0.45;
    const lf = new THREE.Mesh(G.lanceFin, accentMat); lf.position.z = -0.58;
    needleSub.add(lt, ls, lc, lf);

    // Sub-style C: Faceted Energy Crystal Orb (Acid / Plasma)
    const orbSub = new THREE.Group();
    const om = new THREE.Mesh(G.crystalGeo, bodyMat);
    const oc = new THREE.Mesh(G.coreGeo, coreMat); oc.scale.setScalar(1.12);
    orbSub.add(om, oc);

    grp.add(boltSub, needleSub, orbSub);
    grp.visible = false;
    slot.mesh.add(grp);
    slot.sculptedEnemyGroup = grp;
    slot.sculptedEnemyParts = { boltSub, needleSub, orbSub, bodyMat, accentMat };

    // v6.0.3: Streamlined Per-Chapter Visual Evolution (Tight Mach Collar + Twin Energy Blades + Apex Chevron)
    const evoGrp = new THREE.Group();
    const evoMat1 = new THREE.MeshBasicMaterial({
      color: 0xfde047, transparent: true, opacity: 0.78,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const evoMat2 = new THREE.MeshBasicMaterial({
      color: 0xff1e56, transparent: true, opacity: 0.72,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const r1 = new THREE.Mesh(G.aeroCollar, evoMat1);
    r1.position.z = -0.22;
    const r2 = new THREE.Group();
    const blL = new THREE.Mesh(G.aeroBlade, evoMat2); blL.position.set(-0.34, 0, -0.30); blL.rotation.y = 0.14;
    const blR = new THREE.Mesh(G.aeroBlade, evoMat2); blR.position.set(0.34, 0, -0.30); blR.rotation.y = -0.14;
    r2.add(blL, blR);
    const crown = new THREE.Mesh(G.aeroChevron, evoMat1);
    crown.position.z = 0.36;
    evoGrp.add(r1, r2, crown);
    evoGrp.visible = false;
    slot.mesh.add(evoGrp);
    slot.enemyChEvoGroup = evoGrp;
    slot.enemyChEvoParts = { r1, r2, crown, evoMat1, evoMat2 };
    return grp;
  }

  _getDashedLaserTex() {
    if (this._dashedLaserTex) return this._dashedLaserTex;
    try {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 256;
      const g = c.getContext('2d');
      g.clearRect(0, 0, 64, 256);
      // 4 crisp holographic laser dashes with soft edges & bright core
      for (let k = 0; k < 4; k++) {
        const y0 = k * 64 + 8;
        const grad = g.createLinearGradient(0, 0, 64, 0);
        grad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
        grad.addColorStop(0.28, 'rgba(255,255,255,0.65)');
        grad.addColorStop(0.50, 'rgba(255,255,255,1.0)');
        grad.addColorStop(0.72, 'rgba(255,255,255,0.65)');
        grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
        g.fillStyle = grad;
        g.fillRect(10, y0, 44, 34);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 5.5);
      this._dashedLaserTex = tex;
    } catch (_) {}
    return this._dashedLaserTex;
  }

  _ensureSniperLanceMesh(slot) {
    if (slot.sniperLanceGroup) return slot.sniperLanceGroup;
    const g = new THREE.Group();
    // 1) Razor-sharp metallic-emissive hyper-velocity spearhead pointing +Z (toward player)
    const headGeo = new THREE.ConeGeometry(0.24, 1.65, 6);
    headGeo.rotateX(Math.PI / 2);
    const bodyGeo = new THREE.CylinderGeometry(0.14, 0.04, 2.5, 6);
    bodyGeo.rotateX(Math.PI / 2);
    const coreGeo = new THREE.CylinderGeometry(0.06, 0.02, 3.6, 6);
    coreGeo.rotateX(Math.PI / 2);
    const ringGeo1 = new THREE.TorusGeometry(0.38, 0.042, 6, 18);
    const ringGeo2 = new THREE.TorusGeometry(0.58, 0.036, 6, 18);

    const outerMat = new THREE.MeshBasicMaterial({ color: 0xff0055, transparent: true, opacity: 0.94 });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98 });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a, transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    const head = new THREE.Mesh(headGeo, outerMat);
    head.position.z = 1.45;
    const body = new THREE.Mesh(bodyGeo, outerMat);
    body.position.z = -0.35;
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.z = 0.25;
    const r1 = new THREE.Mesh(ringGeo1, ringMat);
    r1.position.z = 0.45;
    const r2 = new THREE.Mesh(ringGeo2, ringMat);
    r2.position.z = -0.65;

    // 2) Sleek soft-edged Mach streak tail (zero hard rectangular borders!)
    const streakMat = new THREE.MeshBasicMaterial({
      map: this._getDashedLaserTex(), color: 0xff007a, transparent: true, opacity: 0.82,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const streakGeo = new THREE.PlaneGeometry(0.55, 5.2);
    streakGeo.rotateX(-Math.PI / 2);
    const streak = new THREE.Mesh(streakGeo, streakMat);
    streak.position.z = -2.85;

    g.add(head, body, core, r1, r2, streak);
    g.visible = false;
    slot.mesh.add(g);
    slot.sniperLanceGroup = g;
    slot.sniperLanceMats = { outerMat, ringMat, streakMat };
    return g;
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

  _buildEnemyMortarPool() {
    const pool = [];
    // v6.0.1: Faceted 3D molten volcanic boulder instead of flat smooth sphere!
    const shellGeo = new THREE.IcosahedronGeometry(0.38, 1);
    const retRingGeo = new THREE.RingGeometry(1.55, 1.88, 24);
    retRingGeo.rotateX(-Math.PI / 2);
    const retFillGeo = new THREE.CircleGeometry(1.52, 24);
    retFillGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 12; i++) {
      const sMat = new THREE.MeshStandardMaterial({
        color: 0x3b1208, emissive: 0xff4d00, emissiveIntensity: 0.92,
        roughness: 0.45, metalness: 0.35
      });
      const shell = new THREE.Mesh(shellGeo, sMat);
      shell.visible = false;
      this.group.add(shell);

      const rGrp = new THREE.Group();
      const rMat = new THREE.MeshBasicMaterial({ color: 0xff1e42, transparent: true, opacity: 0.88, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const fMat = new THREE.MeshBasicMaterial({ color: 0xff1e42, transparent: true, opacity: 0.09, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const fMesh = new THREE.Mesh(retFillGeo, fMat);
      const innerRingGeo = new THREE.RingGeometry(1.38, 1.56, 24);
      innerRingGeo.rotateX(-Math.PI / 2);
      const innerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const innerRing = new THREE.Mesh(innerRingGeo, innerMat);
      innerRing.position.y = 0.02;
      rGrp.add(new THREE.Mesh(retRingGeo, rMat), fMesh, innerRing);
      rGrp.visible = false;
      this.group.add(rGrp);

      pool.push({
        active: false, shell, sMat, reticle: rGrp, rMat, fMat, fMesh, innerRing, innerMat,
        sx: 0, sz: 0, tx: 0, tz: 0, age: 0, flightSec: 0.95,
        damage: 22, colorHex: 0xf97316, onImpact: null
      });
    }
    return pool;
  }

  
  _buildChargeGatherPool() {
    const pool = [];
    const orbGeo = new THREE.SphereGeometry(0.14, 6, 6);
    const ringGeo = new THREE.RingGeometry(0.95, 1.18, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const vortexMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    const vortexRing = new THREE.Mesh(ringGeo, vortexMat);
    vortexRing.visible = false;
    this.group.add(vortexRing);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const m = new THREE.Mesh(orbGeo, mat);
      m.visible = false;
      this.group.add(m);
      pool.push({
        mesh: m, mat,
        angle: (i / 24) * Math.PI * 2,
        phase: (i / 24),
        yOff: ((i % 5) - 2) * 0.34,
        speed: 1.55 + (i % 4) * 0.32
      });
    }
    this._chargeVortexRing = vortexRing;
    this._chargeVortexMat = vortexMat;
    return pool;
  }

  updateChargeGathering(active, wx, wy, wz, chargeRatio = 0, colorHex = 0x38bdf8, dt = 0.016) {
    /* v583_clean_charge_glare */
    if (!this._chargeOrbsPool) return;
    if (!active) {
      if (this._chargeVortexRing) this._chargeVortexRing.visible = false;
      for (const p of this._chargeOrbsPool) {
        if (p.mesh.visible) p.mesh.visible = false;
      }
      return;
    }
    const isFpv = this._camMode === 2;
    const fpvSc = isFpv ? 0.34 : 1.0;
    const fpvOp = isFpv ? 0.34 : 1.0;
    const zUse = isFpv ? (wz - 1.45) : wz;
    const yUse = isFpv ? Math.max(0.45, wy - 0.18) : wy;
    const cr = Math.max(0.05, Math.min(1.0, chargeRatio));
    const col = cr >= 0.94 ? 0xfef08a : (cr >= 0.55 ? 0xfacc15 : colorHex);
    const activeCount = Math.min(this._chargeOrbsPool.length, isFpv ? (4 + Math.round(cr * 6)) : (8 + Math.round(cr * 16)));

    if (this._chargeVortexRing && this._chargeVortexMat) {
      const shrink = 1.95 - ((performance.now() * 0.0024 * (1 + cr)) % 1.55);
      this._chargeVortexRing.visible = !isFpv;
      if (!isFpv) {
        this._chargeVortexRing.position.set(wx, yUse, zUse);
        this._chargeVortexRing.scale.setScalar(Math.max(0.28, shrink * (0.85 + cr * 0.45)));
        this._chargeVortexRing.rotation.y += (5.5 + cr * 9.0) * dt;
        this._chargeVortexMat.color.setHex(col);
        this._chargeVortexMat.opacity = Math.min(0.82, (0.28 + cr * 0.50) * Math.min(1, shrink));
      }
    }

    for (let i = 0; i < this._chargeOrbsPool.length; i++) {
      const p = this._chargeOrbsPool[i];
      if (i >= activeCount) { p.mesh.visible = false; continue; }
      p.phase = (p.phase + dt * p.speed * (0.85 + cr * 1.45)) % 1.0;
      const dist = (1.0 - p.phase) * (2.6 + cr * 2.1) * (isFpv ? 0.65 : 1.0);
      const swirlAng = p.angle + p.phase * (3.2 + cr * 3.8);
      const px = wx + Math.cos(swirlAng) * dist;
      const py = yUse + p.yOff * (1.0 - p.phase) * fpvSc + Math.sin(swirlAng * 1.5) * 0.22 * (1.0 - p.phase) * fpvSc;
      const pz = zUse + Math.sin(swirlAng) * dist;
      p.mesh.position.set(px, Math.max(0.2, py), pz);
      const sc = (0.45 + cr * 0.95) * (0.45 + Math.sin(p.phase * Math.PI) * 0.85) * fpvSc;
      p.mesh.scale.set(sc, sc, sc * (1.4 + cr * 1.2));
      p.mesh.rotation.y = Math.atan2(wx - px, zUse - pz);
      p.mat.color.setHex(i % 4 === 0 ? 0xffffff : col);
      p.mat.opacity = Math.min(0.92, Math.sin(p.phase * Math.PI) * (0.55 + cr * 0.45)) * fpvOp;
      p.mesh.visible = true;
    }
  }

  _buildTelegraphPool() {
    const pool = [];
    const lineGeo = new THREE.PlaneGeometry(0.46, 44);
    lineGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      });
      const mesh = new THREE.Mesh(lineGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      pool.push({ mesh, mat, active: false, life: 0, maxLife: 0.72 });
    }
    return pool;
  }

  spawnTelegraphLine(x, zStart = -22, zEnd = 10, colorHex = 0xf43f5e, durationSec = 0.72, width = 0.52) {
    if (!this._telegraphPool) this._telegraphPool = this._buildTelegraphPool();
    const slot = this._telegraphPool.find((t) => !t.active);
    if (!slot) return null;
    slot.active = true;
    slot.life = durationSec;
    slot.maxLife = Math.max(0.15, durationSec);
    if (!slot._dashedTexApplied) {
      slot._dashedTexApplied = true;
      slot.mat.map = this._getDashedLaserTex();
      slot.mat.needsUpdate = true;
    }
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.78;
    const len = Math.max(6, Math.abs(zEnd - zStart));
    // Sleek 0.28m holographic dashed laser corridor (never a wide solid pink ribbon!)
    slot.mesh.scale.set(Math.min(0.68, width / 0.72), 1, len / 44);
    slot.mesh.position.set(x, 0.12, (zStart + zEnd) * 0.5);
    slot.mesh.visible = true;
    return slot;
  }

  spawnGrazeFlash(px, pz, sideSign = 1, colorHex = 0x38bdf8) {
    this.spawnSparks(px + sideSign * 0.85, 0.95, pz, colorHex, 5);
    this.spawnImpactRing(px + sideSign * 0.75, 0.85, pz, colorHex, 0.95);
  }

  _buildDebrisPool() {
    const pool = [];
    const geo = new THREE.BoxGeometry(0.28, 0.08, 0.42);
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x64748b,
        emissive: 0xf97316,
        emissiveIntensity: 0.45,
        metalness: 0.78,
        roughness: 0.28
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      pool.push({
        mesh, mat, active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        vrx: 0, vry: 0, vrz: 0,
        life: 0, maxLife: 0.9, bounced: false
      });
    }
    return pool;
  }

  _initFlashLight() {
    if (this.quality?.pointLights === false) return null;
    try {
      const fl = new THREE.PointLight(0xfb923c, 0, 16, 1.6);
      fl.position.set(0, 2.2, 0);
      fl.visible = false;
      this.group.add(fl);
      return fl;
    } catch {
      return null;
    }
  }

  triggerExplosionFlash(x, y, z, colorHex = 0xfb923c, intensity = 5.5) {
    if (!this._flashLight) return;
    this._flashLight.position.set(x, Math.max(1.2, y + 0.8), z);
    this._flashLight.color.setHex(colorHex);
    this._flashLight.intensity = Math.max(this._flashLight.intensity, intensity);
    this._flashLight.visible = true;
  }

  spawnDebrisBurst(x, y, z, colorHex = 0xf97316, count = 5) {
    if (!this._debrisPool) this._debrisPool = this._buildDebrisPool();
    const qScale = this.quality?.particleScale ?? 1.0;
    const n = Math.max(2, Math.min(8, Math.round(count * qScale)));
    for (let i = 0; i < n; i++) {
      const slot = this._debrisPool.find((d) => !d.active);
      if (!slot) break;
      slot.active = true;
      slot.bounced = false;
      slot.life = 0.72 + Math.random() * 0.35;
      slot.maxLife = slot.life;
      slot.x = x + (Math.random() - 0.5) * 0.6;
      slot.y = Math.max(0.25, y + Math.random() * 0.5);
      slot.z = z + (Math.random() - 0.5) * 0.6;
      const spreadX = (Math.random() - 0.5) * 9.5;
      slot.vx = spreadX;
      slot.vy = 4.2 + Math.random() * 4.5;
      slot.vz = (Math.random() - 0.5) * 5.0;
      slot.vrx = (Math.random() - 0.5) * 14;
      slot.vry = (Math.random() - 0.5) * 12;
      slot.vrz = (Math.random() - 0.5) * 14;
      slot.mat.color.setHex(0x475569);
      slot.mat.emissive.setHex(colorHex);
      slot.mat.emissiveIntensity = 0.85;
      const sc = 0.75 + Math.random() * 0.75;
      slot.mesh.scale.setScalar(sc);
      slot.mesh.position.set(slot.x, slot.y, slot.z);
      slot.mesh.visible = true;
    }
  }


  spawnEnemyMortar({ sx, sz, tx, tz, damage = 22, colorHex = 0xf97316, flightSec = 0.95, onImpact = null }) {
    if (!this._enemyMortars) return null;
    const slot = this._enemyMortars.find((m) => !m.active);
    if (!slot) return null;
    slot.active = true;
    slot.sx = sx; slot.sz = sz;
    slot.tx = tx; slot.tz = tz;
    slot.age = 0;
    slot.flightSec = flightSec;
    slot.damage = damage;
    slot.colorHex = colorHex;
    slot.onImpact = onImpact;
    // v6.0.1: Crisp 3D glowing volcanic boulder (NO giant floating pink bubbles!)
    if (slot.sMat) {
      if (slot.sMat.emissive) slot.sMat.emissive.setHex(colorHex === 0xf97316 ? 0xff4d00 : colorHex);
      else slot.sMat.color.setHex(colorHex === 0xf97316 ? 0xff4d00 : colorHex);
    }
    slot.shell.position.set(sx, 2.0, sz);
    slot.shell.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    slot.shell.visible = true;
    slot.reticle.position.set(tx, 0.08, tz);
    slot.fMesh.scale.setScalar(0.1);
    slot.reticle.visible = true;
    return slot;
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
    const eDome = new THREE.Mesh(new THREE.SphereGeometry(3.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, wireframe: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    emp.add(eDome);
    emp.visible = false;
    this.group.add(emp);

    const beamGrp = new THREE.Group();
    const bMat = new THREE.MeshBasicMaterial({
      map: this.laserFlowTex, color: 0xfacc15, transparent: true, opacity: 0.82,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const bCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.55, 24, 16, 1, true), bMat);
    bCyl.position.y = 12; beamGrp.add(bCyl);
    const bCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.52, 24, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.90, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    bCore.position.y = 12; beamGrp.add(bCore);
    const bRing = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 6.8),
      new THREE.MeshBasicMaterial({ map: getShockRingTexture(), color: 0xf97316, transparent: true, opacity: 0.92, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    bRing.rotation.x = -Math.PI / 2; bRing.position.y = 0.22; beamGrp.add(bRing);
    beamGrp.visible = false;
    this.group.add(beamGrp);

    const railgun = new THREE.Group();
    // v5.7.1: True 3D Volumetric Railgun Beam Cylinders
    const rgCoreGeo = new THREE.CylinderGeometry(0.46, 0.46, 58, 12, 1, true);
    rgCoreGeo.rotateX(Math.PI / 2);
    const rgCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false });
    const rgCore = new THREE.Mesh(rgCoreGeo, rgCoreMat);
    rgCore.position.set(0, 1.25, -30);
    const rgOuterGeo = new THREE.CylinderGeometry(1.18, 1.18, 58, 14, 1, true);
    rgOuterGeo.rotateX(Math.PI / 2);
    const rgOuterMat = new THREE.MeshBasicMaterial({ map: this.laserFlowTex, color: 0xf43f5e, transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false });
    const rgOuter = new THREE.Mesh(rgOuterGeo, rgOuterMat);
    rgOuter.position.set(0, 1.20, -30);
    railgun.add(rgOuter, rgCore);
    railgun.visible = false;
    this.group.add(railgun);

    const napalm = new THREE.Group();
    const npGeo = new THREE.PlaneGeometry(10.8, 30);
    npGeo.rotateX(-Math.PI / 2);
    const npMat = new THREE.MeshBasicMaterial({ map: this.glowTex, color: 0xf97316, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const npCoreMat = new THREE.MeshBasicMaterial({ map: this.flameTex, color: 0xfef08a, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
    const npFront = new THREE.Mesh(npGeo, npMat);
    npFront.position.set(0, 0.42, -13.5);
    const npCore = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 26).rotateX(-Math.PI / 2), npCoreMat);
    npCore.position.set(0, 0.56, -12.5);
    const npArch = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 10.4, 12, 1, true, 0, Math.PI), npCoreMat);
    npArch.rotation.z = Math.PI / 2; npArch.position.set(0, 0.55, -10.5);
    napalm.add(npFront, npCore, npArch);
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
    if (this._debrisPool) for (const db of this._debrisPool) { db.active = false; db.mesh.visible = false; }
    if (this._flashLight) { this._flashLight.intensity = 0; this._flashLight.visible = false; }
    if (this._telegraphPool) for (const tl of this._telegraphPool) { tl.active = false; tl.mesh.visible = false; }
    this.updateChargeGathering(false, 0, 0, 0, 0, 0x38bdf8, 0);
    for (const p of this.projectiles) {
      if (p.glbHolder) p.glbHolder.visible = false;
      if (p._glbEvoRig) p._glbEvoRig.visible = false;
      p.active = false; p.mesh.visible = false;
    }
    for (const f of this.flashes) { f.active = false; f.mesh.visible = false; }
    if (this._groundGlowPool) for (const g of this._groundGlowPool) { g.active = false; g.mesh.visible = false; }
    for (const fl of this._flamesPool) { fl.active = false; fl.mesh.visible = false; }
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
    // Clean reset of pools (mortars update strictly inside update())
    for (const om of this.orbitalMissiles) { om.active = false; om.mesh.visible = false; om.reticle.visible = false; }
    if (this._enemyMortars) for (const em of this._enemyMortars) { em.active = false; em.shell.visible = false; em.reticle.visible = false; }
  }

  beginLaserFrame() {
    for (const lb of this._playerLasers) lb.usedThisFrame = false;
  }

  setContinuousLaser(slotIdx, { x, y, z, endZ, colorHex = 0xf43f5e, width = 0.68, hitTarget = false, evoRank = 0, element = 'laser' }) {
    const safeX = Number.isFinite(x) ? x : 0;
    const safeY = Number.isFinite(y) ? y : 1.0;
    const safeZ = Number.isFinite(z) ? z : 0.4;
    const safeEndZ = Number.isFinite(endZ) ? endZ : -14.0;
    const safeW = Number.isFinite(width) ? width : 0.68;
    const evo = resolveBeamFlameEvo(element, colorHex, evoRank);
    width = Math.max(0.46, Math.min(1.42, safeW * evo.widthMult));
    const lb = this._playerLasers[slotIdx % this._playerLasers.length];
    if (!lb) return;
    lb.usedThisFrame = true;
    const len = Math.max(0.8, safeZ - safeEndZ);
    const midZ = (safeZ + safeEndZ) * 0.5;
    const pulse = 0.90 + Math.sin(performance.now() * (0.048 + evo.rank * 0.0012) + slotIdx * 1.9) * (0.14 + evo.era * 0.025);

    if (evo.darkCore) {
      // Era 3 (EVO 21-30) & Peaks 10/20: BLACK-CORE SINGULARITY LASER!
      lb.sheathMat.color.setHex(evo.colB);
      lb.sheathMat.opacity = 0.92;
      if (lb.innerMat) { lb.innerMat.color.setHex(evo.colA); lb.innerMat.opacity = 0.86; }
      if (lb.coreMat) { lb.coreMat.color.setHex(0x06020d); lb.coreMat.opacity = 0.98; }
      lb.originMat.color.setHex(evo.colA);
      lb.hitMat.color.setHex(evo.colB);
    } else if (evo.era >= 2) {
      // Era 2 (EVO 11-19): Dual-Tone Tempest Laser (contrasting outer/inner plasma!)
      lb.sheathMat.color.setHex(evo.colB);
      lb.sheathMat.opacity = 0.92;
      if (lb.innerMat) { lb.innerMat.color.setHex(evo.colA); lb.innerMat.opacity = 0.80; }
      if (lb.coreMat) { lb.coreMat.color.setHex(0xffffff); lb.coreMat.opacity = 0.98; }
      lb.originMat.color.setHex(evo.colA);
      lb.hitMat.color.setHex(evo.colB);
    } else {
      // EVO 0 (native) & Era 1 (EVO 1-9 Anti-Adjacency hue shifts)
      lb.sheathMat.color.setHex(evo.colA);
      lb.sheathMat.opacity = 0.90;
      if (lb.innerMat) { lb.innerMat.color.setHex(evo.colA); lb.innerMat.opacity = 0.74; }
      if (lb.coreMat) { lb.coreMat.color.setHex(0xffffff); lb.coreMat.opacity = 0.98; }
      lb.originMat.color.setHex(evo.colA);
      lb.hitMat.color.setHex(evo.colA);
    }

    lb.beamGrp.position.set(safeX, safeY, midZ);
    lb.beamGrp.scale.set(width * pulse, width * pulse, len);

    lb.originFlare.position.set(safeX, safeY, safeZ - 0.12);
    lb.originFlare.scale.setScalar(width * (1.20 + evo.era * 0.12) * pulse);

    lb.hitFlare.visible = hitTarget;
    lb.hitCore.visible = hitTarget;
    if (hitTarget) {
      lb.hitFlare.position.set(safeX, safeY, safeEndZ + 0.12);
      lb.hitFlare.scale.setScalar(width * (1.75 + evo.era * 0.18) * pulse);
      lb.hitFlare.rotation.y += 0.28 + evo.era * 0.08;
      lb.hitCore.position.set(safeX, safeY, safeEndZ + 0.12);
      lb.hitCore.scale.setScalar((0.82 + evo.era * 0.10) * pulse);
    }
    lb.root.visible = true;
  }

  endLaserFrame() {
    for (const lb of this._playerLasers) {
      if (!lb.usedThisFrame && lb.root.visible) lb.root.visible = false;
    }
  }

  /**
   * Spawns a Live Volumetric Flamethrower Puff (yellow -> orange -> red -> dark smoke!)
   */
  spawnFlamePuff({ x, y, z, vx = 0, vz = -24, damage = 14, maxLife = 0.58, endScale = 2.45, evoRank = 0, colorHex = 0xf97316 }) {
    const slot = this._flamesPool.find((f) => !f.active);
    if (!slot) return null;
    const evo = resolveBeamFlameEvo('fire', colorHex, evoRank);
    slot.active = true;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = vx + (Math.random() - 0.5) * 1.9;
    slot.vz = vz;
    slot.life = maxLife;
    slot.maxLife = maxLife;
    slot.evoRank = evo.rank;
    slot.era = evo.era;
    slot.darkCore = evo.darkCore;
    slot.colA = evo.colA;
    slot.colB = evo.colB;
    slot.startScale = 0.88 * Math.min(1.18, evo.scaleMult);
    slot.endScale = Math.min(3.5, endScale * Math.min(1.22, evo.scaleMult));
    slot.damage = damage;
    slot.hitIds.clear();
    slot.mat.color.setHex(evo.rank === 0 ? 0xfff7ed : evo.colA);
    slot.mat.opacity = 0.78;
    if (slot.darkGrp && slot.darkMat) {
      slot.darkGrp.visible = evo.darkCore;
      slot.darkMat.opacity = evo.darkCore ? 0.44 : 0;
    }
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, Math.atan2(-slot.vx, -slot.vz) + (Math.random() - 0.5) * 0.20, 0);
    slot.mesh.scale.setScalar(slot.startScale);
    slot.mesh.visible = true;
    return slot;
  }

  /**
   * Spawns any of the 10 AAA High-Contrast NormalBlending Projectiles (Primary / Side / Drone / Shard)!
   */
  spawnFriendlyBolt({
    x, y, z, vx, vz, damage, colorHex,
    kind = 'primary', homing = false, pierce = 1,
    scale = 1.0, stretchZ = 1.0, spriteKey = 'p3d_01_ballistic_gold',
    launchBoost = false, targetVz = 0,
    waveAmp = 0, waveFreq = 14, waveSign = 1,
    expandRate = 0, ricochet = false, maxXBound = 4.7,
    critChance = 0.08, burn = false, acid = false, slow = 0, chain = 0,
    splash = 0, split = 0, pull = false, knockback = false, armorBreak = 1.0,
    isShard = false, evoMajor: _v586FbMj = 0, evoSub: _v586FbSb = 0
  }) {
    const pool = kind === 'side' ? this._missilesPool : this._boltsPool;
    const slot = pool.find((p) => !p.active);
    if (!slot) return null;

    slot.active = true;
    slot.kind = kind;
    slot.x = x; slot.y = y; slot.z = z;
    slot.baseX = x;
    slot.prevX = x; slot.prevZ = z;
    slot.vx = vx; slot.vz = vz;
    slot.damage = damage; slot.colorHex = colorHex;
    slot.homing = homing; slot.pierce = pierce;
    slot.launchTimer = launchBoost ? 0.22 : 0;
    slot.targetVz = launchBoost ? (targetVz || vz * 2.05) : vz;
    slot.age = 0;
    slot.trailCd = 0;
    slot.baseScale = scale;
    slot.extraRx = expandRate > 0 ? 0.48 : 0;
    slot.waveAmp = waveAmp;
    slot.waveFreq = waveFreq;
    slot.wavePhase = waveSign >= 0 ? 0 : Math.PI;
    slot.expandRate = expandRate;
    slot.ricochet = Boolean(ricochet);
    slot.bouncesLeft = ricochet ? 2 : 0;
    slot.maxXBound = maxXBound;
    slot.critChance = critChance;
    slot.burn = burn; slot.acid = acid; slot.slow = slow; slot.chain = chain;
    slot.splash = splash; slot.split = split; slot.pull = pull;
    slot.knockback = knockback; slot.armorBreak = armorBreak;
    slot.isShard = Boolean(isShard);
    slot.flameTrail = Boolean(arguments[0]?.flameTrail);
    slot.spriteKey = spriteKey;
    slot.hitIds.clear();
    slot.isSiege = Boolean(arguments[0]?.isSiege);
    slot.siegeMultiHit = Number(arguments[0]?.siegeMultiHit || 1);
    slot.clearBullets = Boolean(arguments[0]?.clearBullets);

    const argEvo = arguments[0] || {};
    const evoTintHex = argEvo.evoTintHex || null;
    const mat = getAAAProjectileMaterial(spriteKey, evoTintHex);
    const ready = Boolean(mat && mat.userData.ready);
    const isSpinningAAA = spriteKey === 'proj_03_plasma_saw' || spriteKey === 'proj_05_void_vortex' || spriteKey === 'p3d_07_plasma_star';
    slot.spin = isSpinningAAA ? 11.5 : 0;
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, Math.atan2(-vx, -vz), 0);
    // All 15 new AAA proj_*.webp sprites are drawn pointing straight UP;
    // rotateY(-PI/2) cancels boltPlaneGeo.rotateY(+PI/2) so nose points straight FORWARD (-Z)!
    slot.spriteMesh.rotation.set(0, -Math.PI / 2, 0);

    if (slot.cryoGroup) slot.cryoGroup.visible = false;
    if (slot.needleGroup) slot.needleGroup.visible = false;
        slot.mesh.scale.set(1, 1, 1);
    if (slot.missile3DGroup) slot.missile3DGroup.visible = false;

    const is3DBallistic = spriteKey === 'ballistic_tracer_3d' || spriteKey === 'ballistic_ap_3d';
    const is3DPlasmaCore = spriteKey === 'plasma_orb_3d';
    if (is3DBallistic || is3DPlasmaCore) {
      const baseGlow = is3DPlasmaCore ? 0xc084fc : (spriteKey === 'ballistic_ap_3d' ? 0x38bdf8 : 0xffaa00);
      const baseTail = is3DPlasmaCore ? 0x7e22ce : (spriteKey === 'ballistic_ap_3d' ? 0x0284c7 : 0xff4500);
      const ns = (kind === 'drone' ? scale * 0.88 : (kind === 'side' ? scale * 0.94 : scale * 1.12));
      slot.baseScale = ns;
      slot.spriteMesh.visible = false;
      if (slot.needleGroup) {
        slot.coreMesh.visible = false;
        slot.needleGroup.visible = true;
        slot.nGlowMat.color.setHex(evoTintHex || baseGlow);
        slot.nTailMat.color.setHex(evoTintHex || baseTail);
        const zStretch = spriteKey === 'ballistic_ap_3d' ? 1.55 : (is3DPlasmaCore ? 0.82 : 1.15);
        const xStretch = is3DPlasmaCore ? 1.65 : (spriteKey === 'ballistic_ap_3d' ? 0.88 : 1.08);
        slot.mesh.scale.set(ns * xStretch, ns * (is3DPlasmaCore ? 1.45 : 1.0), ns * stretchZ * zStretch);
      } else {
        // Side pool fallback (sleek colored 3D core bolt with 5-level evolution tint!)
        slot.coreMesh.visible = true;
        slot.coreMesh.material = this._getBasicMat(evoTintHex || baseGlow);
        const sx = is3DPlasmaCore ? ns * 1.35 : ns * 0.78;
        const sz = spriteKey === 'ballistic_ap_3d' ? ns * 1.45 : (is3DPlasmaCore ? ns * 0.78 : ns * 1.12);
        slot.mesh.scale.set(sx, ns * 0.88, sz);
      }
    } else if (ready) {
      slot.spriteMesh.material = mat;
      slot.spriteMesh.visible = true;
      slot.coreMesh.visible = false;
      const s = kind === 'drone' ? scale * 0.86 : (kind === 'side' ? scale * 0.94 : scale);
      slot.baseScale = s;
      const isRail = spriteKey === 'proj_10_railgun_slug' || spriteKey === 'p3d_02_sniper_rail';
      const isWide = spriteKey === 'proj_07_sonic_wave' || spriteKey === 'proj_11_dark_crescent' || spriteKey === 'p3d_08_sonic_wave' || spriteKey === 'p3d_09_void_crescent';
      const sx = isRail ? s * 0.86 : (isWide ? s * 1.16 : s);
      const sz = isRail ? s * stretchZ * 1.32 : (isSpinningAAA ? s * 0.96 : s * stretchZ * 1.12);
      slot.mesh.scale.set(sx, s, sz);
    } else {
      slot.spriteMesh.visible = false;
      slot.coreMesh.visible = true;
      slot.coreMesh.material = this._getBasicMat(colorHex);
      slot.mesh.scale.set(scale * 0.85, scale * 0.85, scale * 1.15);
    }

    if (launchBoost) this.spawnSmoke(x, y, z + 0.35, false, 0.52);
    
    /* v584_exact85_friendly_glb */
    const _fKey = resolveFriendlyProjGlbKey(spriteKey, kind);
    const _fSpec = getProjSpec(_fKey);
    // v5.9.7: Bold AAA projectile sizing (zero microscopic bullets/rockets!)
    const _kindMult = kind === 'drone' ? 1.18 : (kind === 'side' ? 1.32 : 1.28);
    const _fBaseS = Math.max(1.18, (_fSpec.cs || 1.02) * _kindMult * Math.max(0.96, Math.min(1.42, scale || 1.0)) * 1.16);
    const _fStrZ = Math.max(1.0, Math.min(1.32, stretchZ || 1.0));
    try {
      applyProjGlbVisual(slot, _fKey, _fSpec.col || colorHex || null, [_fBaseS, _fBaseS, _fBaseS * _fStrZ], false, { evoMajor: _v586FbMj, evoSub: _v586FbSb, evoRank: Number((arguments[0] || {}).evoRank || 0) });
    } catch (_glbErr) { console.warn("[Vfx3D] applyProjGlbVisual guard:", _glbErr?.message || _glbErr); }
    slot.mesh.rotation.set(0, Math.atan2(-(vx || 0), -(vz || -1)), 0);
    slot.mesh.visible = true;
    // v3.9.7: Preserve new 15 AAA sprites cleanly without legacy weaponCore override!
    const arg0 = arguments[0] || {};
    const evoMajor = Number(arg0.evoMajor || 0), evoSub = Number(arg0.evoSub || 0);
    slot.evoMajor = evoMajor; slot.evoSub = evoSub;
    if (kind === 'side') slot.mesh.scale.multiplyScalar(0.98); else if (kind === 'drone') slot.mesh.scale.multiplyScalar(scale >= 1.05 ? 1.12 : 0.96);
    if (slot.evoAuraRing && slot.evoAuraMat) {
      const evoRankNow = Number(arg0.evoRank || evoMajor || 0);
      const showAura = !slot._usingGlb && kind === 'primary' && evoRankNow >= 1;
      slot.evoAuraRing.visible = showAura;
      if (showAura) {
        slot.evoAuraMat.color.setHex(evoTintHex || colorHex || 0x38bdf8);
        slot.evoAuraMat.opacity = Math.min(0.32, 0.16 + Math.min(5, evoRankNow) * 0.03) * (this._clutterMult || 1.0);
        slot.evoAuraRing.scale.setScalar(0.95 + Math.min(5, evoRankNow) * 0.08);
      }
      if (slot.evoBladeL) slot.evoBladeL.visible = false;
      if (slot.evoBladeR) slot.evoBladeR.visible = false;
    }
    return slot;
  }

  /**
   * Splits an impacting projectile into 2–4 angled secondary AAA shards!
   */
  spawnSplitShards(x, y, z, count, damage, colorHex, spriteKey, slow = 0, acid = false, speed = 34) {
    const angles = count >= 4 ? [-0.52, -0.18, 0.18, 0.52] : (count === 3 ? [-0.38, 0, 0.38] : [-0.34, 0.34]);
    for (const ang of angles) {
      this.spawnFriendlyBolt({
        x: x + Math.sin(ang) * 0.4, y, z: z - 0.3,
        vx: Math.sin(ang) * speed, vz: -Math.cos(ang) * speed,
        damage, colorHex, kind: 'primary',
        scale: 0.66, spriteKey, slow, acid, isShard: true
      });
    }
  }

  spawnTrailRibbon(x, y, z, rotY, colorHex, width = 1.0, length = 1.0, maxLife = 0.12) {
    const slot = this._trailsPool.find((t) => !t.active);
    if (!slot) return;
    slot.active = true;
    slot.life = maxLife;
    slot.maxLife = maxLife;
    slot.baseW = width;
    slot.baseL = length;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.55;
    slot.mesh.position.set(x, y - 0.06, z);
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
    slot.life = 0.50;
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
    const clampedScale = Math.min(2.2, scale);
    slot.active = true;
    slot.life = 0.13;
    slot.maxLife = 0.13;
    slot.maxScale = 1.25 * clampedScale;
    slot.rMat.color.setHex(colorHex);
    slot.rMat.opacity = 0.85;
    slot.dMat.color.setHex(0xffffff);
    slot.dMat.opacity = 0.85;
    slot.mesh.position.set(x, y, z);
    slot.rMesh.scale.setScalar(0.32 * clampedScale);
    slot.dMesh.scale.setScalar(0.75 * clampedScale);
    slot.mesh.visible = true;
  }

  spawnOverchargeBlast({
    x, y, z, vx = 0, vz = -25, damage, colorHex = 0x38bdf8, chargeRatio = 1.0,
    overchargeKey = 'oc_01_ballistic', subSpriteKey = 'p3d_01_ballistic_gold',
    critical = false, scaleMult = 1.0, homing = false, ricochet = false, maxXBound = 4.7,
    expandRate = 0, burn = false, acid = false, slow = 0, chain = 0, splash = 0, split = 0,
    pull = false, knockback = false, eatBullets = false, flameTrail = false, isHangar = false, evoMajor: _v586OcMj = 0, evoSub: _v586OcSb = 0
  }) {
    const slot = this._overchargePool.find((p) => !p.active) || this._overchargePool[0];
    slot.active = true;
    slot.x = x; slot.y = y; slot.z = z;
    slot.baseX = x;
    slot.prevX = x; slot.prevZ = z;
    slot.vx = vx; slot.vz = vz;
    slot.damage = damage;
    slot.colorHex = colorHex;
    slot.pierce = 99;
    slot.age = 0;
    slot.trailCd = 0;
    slot.homing = Boolean(homing);
    slot.ricochet = Boolean(ricochet);
    slot.bouncesLeft = ricochet ? 3 : 0;
    slot.maxXBound = maxXBound;
    slot.expandRate = expandRate;
    slot.extraRx = expandRate > 0 ? 0.85 : 0;
    slot.burn = burn; slot.acid = acid; slot.slow = slow; slot.chain = chain;
    slot.splash = splash; slot.split = split; slot.pull = pull;
    slot.knockback = knockback; slot.eatBullets = Boolean(eatBullets);
    slot.flameTrail = Boolean(flameTrail);
    slot.subSpriteKey = subSpriteKey;
    slot.spriteKey = subSpriteKey;
    slot.hitIds.clear();

    const mat = getOverchargeSpriteMaterial(overchargeKey);
    const ready = Boolean(mat && mat.userData.ready);
    slot.spin = SPINNING_OVERCHARGE[overchargeKey] || 0;
    slot.spriteMesh.rotation.set(0, 0, 0);
    if (ready) {
      slot.spriteMesh.material = mat;
      slot.spriteMesh.visible = true;
      slot.coreMesh.visible = false;
    } else {
      slot.spriteMesh.visible = false;
      slot.coreMesh.visible = true;
    }
    slot.glowMat.color.setHex(critical ? 0xfacc15 : colorHex);
    slot.glowMat.opacity = critical ? 0.56 : 0.36;

    const crClamped = Math.max(0.15, Math.min(1.0, Number(chargeRatio || 0.5)));
    slot.chargeRatio = crClamped;
    const sc = (0.46 + Math.pow(crClamped, 1.15) * 1.18) * (critical ? 1.18 : 1.0) * scaleMult;
    slot.baseScale = sc;
    slot.mesh.scale.set(sc, sc, sc);
    slot.mesh.position.set(x, y + 0.45, z);
    slot.mesh.rotation.set(0, Math.atan2(-vx, -vz), 0);



    
    /* v585_calibrated_overcharge_glb */
    const ocGlbKey = resolveOverchargeGlbKey(overchargeKey);
    const _ocSpec = getProjSpec(ocGlbKey);
    const _baseM = isHangar ? (_ocSpec.hs || 1.32) : (_ocSpec.cs || 1.55);
    const _crFactor = isHangar ? 1.0 : (0.86 + 0.14 * crClamped);
    const _sm = isHangar ? Math.max(0.88, Math.min(1.12, scaleMult || 1.0)) : Math.max(0.85, Math.min(1.18, scaleMult || 1.0));
    const ocS = Math.max(1.32, Math.min(2.25, _baseM * _crFactor * _sm * 1.18));
    try {
      applyProjGlbVisual(slot, ocGlbKey, _ocSpec.col || colorHex || null, [ocS, ocS, ocS], false, { evoMajor: _v586OcMj, evoSub: _v586OcSb, evoRank: Number((arguments[0] || {}).evoRank || 0) });
    } catch (_glbErr) { console.warn("[Vfx3D] applyProjGlbVisual guard:", _glbErr?.message || _glbErr); }
    slot.mesh.rotation.set(0, Math.atan2(-(vx || 0), -(vz || -1)), 0);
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

  spawnLightningArc(x1, z1, x2, z2, colorHex = 0x22d3ee, width = 1.0, duration = 0.16) {
    const slot = this.lightningArcs.find((a) => !a.active) || this.lightningArcs[0];
    const dx = x2 - x1, dz = z2 - z1;
    const dist = Math.max(0.5, Math.hypot(dx, dz));
    slot.active = true;
    slot.life = duration;
    slot.maxLife = duration;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.95;
    slot.mesh.position.set((x1 + x2) * 0.5, 1.35, (z1 + z2) * 0.5);
    slot.mesh.rotation.set(0, Math.atan2(dx, dz), 0);
    slot.mesh.scale.set(width * (0.9 + Math.random() * 0.35), 1, dist);
    slot.mesh.visible = true;
  }

  spawnInterceptZap(dx, dz, bx, bz, colorHex = 0x38bdf8) {
    this.spawnLightningArc(dx, dz, bx, bz, colorHex, 0.72);
    this.spawnImpactRing(bx, 1.15, bz, colorHex, 0.95);
    this.spawnSparks(bx, 1.15, bz, colorHex, 4);
  }

  setTransformVisual(type, active, px, pz, colorHex = 0xfacc15) {
    this.ultEffects.railgun.visible = active && type === 'railgun_beam';
    this.ultEffects.napalm.visible = active && type === 'napalm_wave';
    this.ultEffects.emp.visible = active && type === 'emp_dome';
    this.ultEffects.hole.visible = active && type === 'supernova_hole';
    if (!active) return;

    const pulse = 0.88 + Math.sin(performance.now() * 0.03) * 0.16;
    if (type === 'railgun_beam') {
      this.ultEffects.railgun.position.set(px, 0, pz);
      this.ultEffects.railgun.scale.set(pulse, 1, 1);
    } else if (type === 'napalm_wave') {
      this.ultEffects.napalm.position.set(0, 0, pz);
      this.ultEffects.npMat.opacity = 0.72 + Math.sin(performance.now() * 0.04) * 0.20;
    } else if (type === 'emp_dome') {
      this.ultEffects.emp.position.set(px, 0.22, pz);
      this.ultEffects.emp.rotation.y += 0.08;
      this.ultEffects.emp.scale.setScalar(0.92 + Math.sin(performance.now() * 0.02) * 0.1);
    } else if (type === 'supernova_hole') {
      this.ultEffects.hole.position.set(0, 2.2, -14.5);
      this.ultEffects.hole.rotation.y += 0.09;
    }
  }

  spawnEnemyOrb({ x, y, z, vx, vz, damage, colorHex = 0xf43f5e, spriteKey = 'eproj_01_crimson_bolt', scale = 1.0, tintHex = null, isSniperShot = false }) {
    const slot = this._enemyPool.find((p) => !p.active);
    if (!slot) return null;
    slot.active = true;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = vx; slot.vz = vz;
    slot.prevX = x; slot.prevZ = z;
    slot.damage = damage;
    slot.spriteKey = spriteKey;
    slot.isSniperShot = Boolean(isSniperShot);

    const bPal = this._biomeEnemyPalette || { primary: 0xff1e56, accent: 0xfde047, chapter: 1, subTier: 1, act: 1 };
    const subTier = bPal.subTier || 1;
    const actNum = bPal.act || Math.max(1, Math.min(5, Math.ceil((bPal.chapter || 1) / 5)));
    const primaryCol = isSniperShot ? (colorHex || 0xff0055) : (bPal.primary || tintHex || colorHex || 0xff1e56);
    const accentCol = bPal.accent || 0xfde047;
    slot.colorHex = primaryCol;

    if (slot.spriteMesh) slot.spriteMesh.visible = false;
    if (slot.orbFallback) slot.orbFallback.visible = false;
    if (slot.haloMesh) slot.haloMesh.visible = false;
    if (slot.darkRimMesh) slot.darkRimMesh.visible = false;
    if (slot.sculptedEnemyGroup) slot.sculptedEnemyGroup.visible = false;
    if (slot.enemyChEvoGroup) slot.enemyChEvoGroup.visible = false;
    if (slot.sniperLanceGroup) slot.sniperLanceGroup.visible = false;
    slot.mesh.position.set(x, y, z);

    const rig = this._ensureV604TransparentRig(slot);
    const P = slot.v604Parts;

    const is3dRocket = !isSniperShot && (spriteKey === 'eproj_02_heli_rocket' || spriteKey === 'eproj_07_mlrs_salvo');
    if (is3dRocket) {
      slot.spin = 0;
      const eGlbKey = resolveEnemyProjGlbKey(spriteKey);
      const _eSpec = getProjSpec(eGlbKey);
      const tierBoost = 1.0 + (subTier - 1) * 0.032;
      const eS = Math.max(1.14, Math.min(1.52, (_eSpec.cs || 1.12) * Math.max(0.92, Math.min(1.24, (scale || 1.0) * tierBoost)) * 1.18));
      try {
        applyProjGlbVisual(slot, eGlbKey, primaryCol, [eS, eS, eS], true);
      } catch (_eErr) {
        console.warn('[Vfx3D] enemy rocket GLB guard:', _eErr?.message || _eErr);
      }
      P.darkMesh.visible = true;
      P.mainMesh.visible = false;
      P.coreMesh.visible = false;
      if (P.vMainMesh) P.vMainMesh.visible = false;
      if (P.vCoreMesh) P.vCoreMesh.visible = false;
      if (P.core3dMesh) P.core3dMesh.visible = false;
      P.sub2Mat.color.setHex(primaryCol);
      P.sub3Mat.color.setHex(accentCol);
      P.sub4Mat.color.setHex(primaryCol);
      P.sub5Mat.color.setHex(accentCol);
      P.sub2Mesh.visible = true;
      P.sub3Mesh.visible = subTier >= 3;
      P.sub4Mesh.visible = subTier >= 4;
      P.sub5Mesh.visible = subTier >= 5;
      rig.rotation.y = Math.PI;
      rig.scale.setScalar(Math.max(0.88, Math.min(1.25, (scale || 1.0) * 0.96)));
      rig.visible = true;
      slot.mesh.rotation.set(0, Math.atan2(-(vx || 0), -(vz || 1)), 0);
      slot.mesh.visible = true;
      return slot;
    }

    if (slot.glbHolder) slot.glbHolder.visible = false;
    if (slot._glbEvoRig) slot._glbEvoRig.visible = false;
    slot._usingGlb = false;
    slot.spin = 0;

    const ACT_BASE_KEYS = [
      'eproj_fx_01_raider_bolt',
      'eproj_fx_02_iron_siege',
      'eproj_fx_03_cyber_laser',
      'eproj_fx_04_orbital_ion',
      'eproj_fx_05_rift_crescent'
    ];
    let fxKey = ACT_BASE_KEYS[actNum - 1] || 'eproj_fx_01_raider_bolt';
    if (isSniperShot) fxKey = 'eproj_fx_08_sniper_lance';
    else if (spriteKey === 'eproj_09_magma_orb') fxKey = 'eproj_fx_06_magma_comet';
    else if (spriteKey === 'eproj_06_cryo_spike') fxKey = 'eproj_fx_07_cryo_shard';
    else if (spriteKey === 'eproj_05_laser_needle') fxKey = 'eproj_fx_03_cyber_laser';
    else if (spriteKey === 'eproj_10_rift_bolt') fxKey = 'eproj_fx_05_rift_crescent';
    else if (spriteKey === 'eproj_03_heavy_shell' && actNum === 1) fxKey = 'eproj_fx_02_iron_siege';

    const baseTex = this._getV604EnemyTex(fxKey);
    if (P.mainMat.map !== baseTex) {
      P.mainMat.map = baseTex;
      P.mainMat.needsUpdate = true;
    }
    if (P.coreMat.map !== baseTex) {
      P.coreMat.map = baseTex;
      P.coreMat.needsUpdate = true;
    }

    P.darkMesh.visible = true;
    P.mainMesh.visible = true;
    P.coreMesh.visible = true;
    if (P.vMainMesh) P.vMainMesh.visible = true;
    if (P.vCoreMesh) P.vCoreMesh.visible = true;
    if (P.core3dMesh) {
      P.core3dMesh.visible = true;
      P.core3dMat.color.setHex(isSniperShot ? 0xffffff : accentCol);
    }
    P.mainMat.color.setHex(primaryCol);
    P.coreMat.color.setHex(0xffffff);
    P.coreMat.opacity = isSniperShot ? 0.88 : (0.62 + subTier * 0.04);

    P.sub2Mat.color.setHex(primaryCol);
    P.sub3Mat.color.setHex(accentCol);
    P.sub4Mat.color.setHex(primaryCol);
    P.sub5Mat.color.setHex(accentCol);
    P.sub2Mesh.visible = !isSniperShot && subTier >= 2;
    P.sub3Mesh.visible = !isSniperShot && subTier >= 3;
    P.sub4Mesh.visible = !isSniperShot && subTier >= 4;
    P.sub5Mesh.visible = !isSniperShot && subTier >= 5;

    const baseSc = isSniperShot
      ? Math.max(1.38, (scale || 1.18) * 1.48)
      : Math.max(0.86, Math.min(1.42, (scale || 1.0) * (0.94 + (subTier - 1) * 0.045)));
    rig.rotation.y = 0;
    rig.scale.set(baseSc, 1, isSniperShot ? baseSc * 1.38 : baseSc);
    rig.visible = true;

    slot.mesh.rotation.set(0, Math.atan2(vx || 0, vz || 1), 0);
    slot.mesh.visible = true;
    return slot;
  }

  spawnAsphaltGlow(x, z, colorHex = 0xf59e0b, scale = 1.0, maxLife = 0.085, opacity = 0.26) {
    if (!this._groundGlowPool || this.quality?.id === 'medium') return;
    const slot = this._groundGlowPool.find((g) => !g.active);
    if (!slot) return;
    slot.active = true;
    slot.life = maxLife;
    slot.maxLife = maxLife;
    slot.baseOpacity = opacity;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = opacity;
    slot.mesh.position.set(x, 0.06, z);
    slot.mesh.scale.setScalar(scale);
    slot.mesh.visible = true;
  }

  spawnMuzzleFlash(x, y, z, colorHex = 0xfde047, scale = 1.0) {
    this.spawnAsphaltGlow(x, z - 0.35, colorHex, Math.min(1.5, scale * 0.95), 0.075, 0.24);
    const slot = this.flashes.find((f) => !f.active);
    if (!slot) return;
    // v5.9.8: Bind crisp soft-edged vfx_muzzle_flash.webp texture -> ZERO giant yellow square blocks in FPV!
    if (!this._muzzleFlashTex) {
      this._muzzleFlashTex = new THREE.TextureLoader().load('assets/vfx/vfx_muzzle_flash.webp', undefined, undefined, () => {});
      this._muzzleFlashTex.colorSpace = THREE.SRGBColorSpace;
    }
    if (slot.mat && slot.mat.map !== this._muzzleFlashTex) {
      slot.mat.map = this._muzzleFlashTex;
      slot.mat.alphaTest = 0.02;
      slot.mat.needsUpdate = true;
    }
    scale = Math.min(1.25, Number(scale || 1.0));
    slot.active = true;
    slot.life = 0.045; slot.maxLife = 0.045;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.85;
    slot.mesh.position.set(x, y, z);
    slot.mesh.rotation.set(0, 0, Math.random() * Math.PI);
    const s = scale * (0.82 + Math.random() * 0.22);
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
    this.triggerExplosionFlash?.(x, y, z, colorHex, large ? 7.5 : 4.2);
    this.spawnDebrisBurst?.(x, y, z, colorHex, large ? 7 : 4);
    const slot = this.explosions.find((e) => !e.active) || this.explosions[0];
    slot.active = true;
    // v6.0.5: Tight, punchy AAA flash + crisp shockwave ring (eliminates giant flat translucent orange sphere!)
    slot.maxScale = large ? 1.85 : 1.28;
    slot.life = large ? 0.28 : 0.20;
    slot.maxLife = slot.life;
    slot.fbMat.color.setHex(large ? 0xfef08a : colorHex);
    slot.fbMat.opacity = 0.72;
    slot.ringMat.color.setHex(large ? 0xfacc15 : colorHex);
    slot.ringMat.opacity = 0.96;
    slot.ring.position.y = -y + 0.14;
    slot.mesh.position.set(x, y, z);
    slot.mesh.visible = true;
    this.spawnAsphaltGlow(x, z, colorHex, large ? 3.2 : 2.1, large ? 0.32 : 0.20, large ? 0.56 : 0.42);
    this.spawnImpactRing(x, y + 0.25, z, 0xfef08a, large ? 2.1 : 1.35);

    const dCount = Math.round((large ? 14 : 7) * (this.quality?.particleScale || 1));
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
    /* v584_exact85_ult_7 */
    try {
      const _uId = String(type || 'orbital_missiles');
      const _ultMap = {
        cmd_01_tariq: 'orbital_missiles', cmd_02_lina: 'emp_dome', cmd_03_saqr: 'railgun_beam',
        cmd_04_rakan: 'napalm_wave', cmd_05_valkyrie: 'chain_lightning', cmd_06_kronos: 'time_dilation', cmd_07_omega: 'supernova_hole',
      };
      const _eff = _ultMap[_uId] || _uId;
      const _cfg = {
        orbital_missiles: { y: 11.5, z: -6,      s: 2.8, vz: -18, vy: -8.5, rx: 0,   ry: 0,   rz: 4.8,  pitch: -0.58 },
        emp_dome:         { y: 1.8,  z: z || -6, s: 2.4, vz: 0,   vy: 0,    rx: 0,   ry: 3.2, rz: 0,    pulse: true },
        railgun_beam:     { y: 2.0,  z: -4,      s: 2.8, vz: -38, vy: 0,    rx: 0,   ry: 0,   rz: 10.5 },
        napalm_wave:      { y: 1.7,  z: -5,      s: 2.8, vz: -16, vy: 0,    rx: 0,   ry: 0,   rz: 4.6 },
        chain_lightning:  { y: 3.0,  z: -10,     s: 2.3, vz: -9,  vy: 0,    rx: 2.2, ry: 3.6, rz: 0,    pulse: true },
        time_dilation:    { y: 2.6,  z: -9,      s: 2.55, vz: -3,  vy: 0,    rx: 0,   ry: 2.6, rz: 0,    pulse: true },
        supernova_hole:   { y: 2.8,  z: -13,     s: 2.5, vz: -2,  vy: 0,    rx: 1.8, ry: 3.8, rz: 0,    pulse: true },
      }[_eff] || { y: 2.6, z: -6, s: 2.8, vz: -16, vy: 0, rx: 0, ry: 0, rz: 5.0 };
      this._activeUltGlbs = this._activeUltGlbs || [];
      if (_eff === 'orbital_missiles') {
        // v5.9.4: 5x Staggered Diving Orbital Warheads + 3 Impact Shockwave Rings (ZERO primitive yellow pillar!)
        const salvo = [
          { dx: 0.0,  dz:  0.0, dy: 0.0, s: 2.95 },
          { dx: -2.6, dz: -2.2, dy: 2.0, s: 2.50 },
          { dx:  2.6, dz: -2.2, dy: 2.0, s: 2.50 },
          { dx: -1.4, dz: -5.0, dy: 4.2, s: 2.35 },
          { dx:  1.4, dz: -5.0, dy: 4.2, s: 2.35 },
        ];
        for (const sv of salvo) {
          const m = spawnUltimateGlbMesh(this.scene, _eff, (x || 0) + sv.dx, _cfg.y + sv.dy, _cfg.z + sv.dz, sv.s, null);
          if (m) {
            m.rotation.x = _cfg.pitch || -0.58;
            this._activeUltGlbs.push({ mesh: m, life: 0, maxLife: Math.max(1.9, duration || 2.3), ..._cfg });
          }
        }
        this.spawnImpactRing(x || 0, 0.35, -12, 0xfacc15, 3.4);
        this.spawnImpactRing((x || 0) - 2.4, 0.35, -16, 0xf97316, 2.8);
        this.spawnImpactRing((x || 0) + 2.4, 0.35, -16, 0xf97316, 2.8);
      } else {
        const _uMesh = spawnUltimateGlbMesh(this.scene, _eff, x || 0, _cfg.y, _cfg.z, _cfg.s, null);
        if (_uMesh) {
          if (_cfg.pitch) _uMesh.rotation.x = _cfg.pitch;
          this._activeUltGlbs.push({ mesh: _uMesh, life: 0, maxLife: Math.max(1.7, duration || 2.1), ..._cfg });
        }
      }
    } catch (_) {}

    const effType = ({
      cmd_01_tariq: 'orbital_missiles', cmd_02_lina: 'emp_dome', cmd_02_aegis: 'emp_dome',
      cmd_03_saqr: 'railgun_beam', cmd_04_rakan: 'napalm_wave', cmd_05_valkyrie: 'chain_lightning',
      cmd_06_kronos: 'time_dilation', cmd_07_omega: 'supernova_hole',
    })[String(type || '')] || String(type || '');

    this.ultEffects.hole.visible = false;
    this.ultEffects.emp.visible = false;
    this.ultEffects.beamGrp.visible = false;
    let node = null;
    if (effType === 'supernova_hole') { node = this.ultEffects.hole; node.position.set(0, 2.2, -14); }
    else if (effType === 'emp_dome') { node = this.ultEffects.emp; node.position.set(x, 0.22, z); }
    else if (effType !== 'orbital_missiles' && effType !== 'railgun_beam' && effType !== 'napalm_wave') {
      node = this.ultEffects.beamGrp;
      this.ultEffects.beamMat.color.setHex(colorHex);
      node.position.set(0, 0, -14);
    }
    if (node) {
      node.visible = true;
      this.activeUlt = { node, type: effType, life: duration, maxLife: duration };
    } else {
      this.activeUlt = null;
    }
  }

  update(dt, enemies, boss, timeSlowFactor = 1.0, worldSpeed = 28) {
    /* v586_evo_pulsing_rifling_motion */
    if (this.projectiles) {
      tickProjGlbShaders(dt);
      const _dim = Math.max(0.84, this._clutterMult || 1.0);
      for (let i = 0; i < this.projectiles.length; i++) {
        const p = this.projectiles[i];
        if (!p.active || !p._usingGlb) continue;
        const _hasMesh = Boolean(p.glbHolder && p.glbHolder.visible);
        const m = p._glbMotion || 'fixed';
        const sp = p._glbSpin || 0;
        // v5.9.6: Animate Hybrid 2D WEBP + GLSL Spinning Discs & Counter-Rotating Halo Rings!
        if (p._glbEvoRig && p._glbEvoRig.visible && p._glbEvoRig.userData?.isHybrid) {
          const hud = p._glbEvoRig.userData;
          if (hud.hybridSpin && hud.hybridDisc) {
            hud.hybridDisc.rotation.z -= hud.hybridSpin * dt;
            if (hud.hybridHalo && hud.hybridHalo.visible) hud.hybridHalo.rotation.z += hud.hybridSpin * 0.55 * dt;
          } else if (p.vx || p.vz) {
            p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
          }
        }
        if (_hasMesh) {
          if (m === 'rifling') {
          if (p.vx || p.vz) p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
          p.glbHolder.rotation.z += (sp || 9.0) * dt;
        } else if (m === 'spin_y') {
          p.glbHolder.rotation.y += (sp || 9.5) * dt;
        } else if (m === 'sphere') {
          const w = sp || 4.8;
          p.glbHolder.rotation.y += w * dt;
          p.glbHolder.rotation.x += w * 0.62 * dt;
        } else if (m === 'glide') {
          if (p.vx || p.vz) p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
          p.glbHolder.rotation.z = Math.sin((p.age || 0) * 6.0) * 0.07;
        } else {
          if (p.vx || p.vz) p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
          p.glbHolder.rotation.z = 0;
        }
        } else if (p.vx || p.vz) {
          p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
        }
        // Live 5-Level Contrasting Elemental Pulsing Glow
        const emMats = p._glbEmMats;
        if (emMats && emMats.length) {
          const wave = 0.5 + 0.5 * Math.sin((p.age || 0) * (p._glbPulseSpd || 5.2) + (p._glbPulsePhase || 0));
          const pMin = p._glbPulseMin ?? 0.14;
          const pMax = p._glbPulseMax ?? 0.42;
          const emInt = (pMin + (pMax - pMin) * wave) * (p.friendly ? _dim : 1.0);
          for (let mi = 0; mi < emMats.length; mi++) {
            emMats[mi].emissiveIntensity = emInt;
          }
        }
        if (_hasMesh && p.expandRate > 0 && p._glbBaseScale) {
          const ex = 1 + Math.min(0.55, (p.age || 0) * p.expandRate * 0.32);
          p.glbHolder.scale.set(p._glbBaseScale[0] * ex, p._glbBaseScale[1] * ex, p._glbBaseScale[2] * ex);
        }
        if (p._glbEvoRig && p._glbEvoRig.visible) {
          const er = p._glbEvoRig;
          const ud = er.userData;
          if (ud.isEnemy) {
            const ep = 1.0 + 0.14 * Math.sin((p.age || 0) * 14.0);
            ud.enemyCore.scale.setScalar(ep);
        } else if (ud.isShock) {
          // v6.0.5: Aspect-Locked Sonic Expansion — NEVER flattens crescent into a thin horizontal wire!
          const swEx = 1.0 + Math.min(0.38, (p.age || 0) * Math.max(0.85, p.expandRate || 1.05) * 0.34);
          er.scale.set(ud.baseAvgS * swEx, ud.baseAvgS * (1.0 + (swEx - 1.0) * 0.52), ud.baseAvgS * swEx * 0.96);
        } else if (ud.isHybrid && ud.hybridSpin) {
            const dPulse = 1.0 + 0.05 * Math.sin((p.age || 0) * 14.0);
            er.scale.setScalar(Math.max(0.92, (ud.baseAvgS || 1.0) * 1.08) * dPulse);
          } else {
            if (ud.collarMesh && ud.collarMesh.visible) {
              ud.collarMesh.rotation.z += (3.8 + (ud.rank || 20) * 0.12) * dt;
            }
          if (p.expandRate > 0 && ud.baseAvgS) {
            const ex2 = 1 + Math.min(0.55, (p.age || 0) * p.expandRate * 0.32);
            er.scale.setScalar(ud.baseAvgS * ex2);
          }
        }
      }
    
      // v6.0.6: Strictly INSIDE projectiles loop (fixes ReferenceError freeze!) — FPV 3D Lift & Near-Windshield Guard
      if (p && p.active) {
        if (this._cameraMode === 2) {
          const dzCam = (this._fpvPlayerZ ?? 8.5) - p.z;
          if (!p.friendly && p.v604SpriteGroup && p.v604SpriteGroup.visible) {
            p.v604SpriteGroup.position.y = 0.30;
            p.mesh.visible = dzCam > 1.25;
          } else if (p.friendly) {
            p.mesh.visible = dzCam > 2.15;
          }
        } else {
          if (!p.friendly && p.v604SpriteGroup && p.v604SpriteGroup.position.y !== 0) {
            p.v604SpriteGroup.position.y = 0;
          }
          if (!p.mesh.visible) p.mesh.visible = true;
        }
      }
    }

  }

    if (this._activeUltGlbs && this._activeUltGlbs.length) {
      for (let i = this._activeUltGlbs.length - 1; i >= 0; i--) {
        const u = this._activeUltGlbs[i];
        u.life += dt;
        u.mesh.position.z += (u.vz || -16) * dt;
        u.mesh.position.y += (u.vy || 0) * dt;
        if (u.rx) u.mesh.rotation.x += u.rx * dt;
        if (u.ry) u.mesh.rotation.y += u.ry * dt;
        if (u.rz) u.mesh.rotation.z += u.rz * dt;
        if (u.pulse) { const ps = (u.s || 3.4) * (1 + Math.sin(u.life * 9) * 0.14); u.mesh.scale.setScalar(ps); }
        const _uMats = u.mesh.userData?.emMats; if (_uMats) { const _uw = 0.25 + 0.42 * (0.5 + 0.5 * Math.sin(u.life * 7.5)); for (let _mi = 0; _mi < _uMats.length; _mi++) _uMats[_mi].emissiveIntensity = _uw; }
        if (u.life >= u.maxLife) {
          this.scene?.remove(u.mesh);
          this._activeUltGlbs.splice(i, 1);
        }
      }
    }

    if (this._telegraphPool) {
      for (const tl of this._telegraphPool) {
        if (!tl.active) continue;
        tl.life -= dt;
        if (tl.life <= 0) { tl.active = false; tl.mesh.visible = false; continue; }
        const prog = 1 - (tl.life / tl.maxLife);
        tl.mat.opacity = (0.28 + Math.abs(Math.sin(prog * Math.PI * 6)) * 0.55) * Math.min(1, tl.life * 5);
      }
    }

    if (this._flashLight && this._flashLight.visible) {
      this._flashLight.intensity = Math.max(0, this._flashLight.intensity - dt * 36);
      if (this._flashLight.intensity <= 0.05) {
        this._flashLight.intensity = 0;
        this._flashLight.visible = false;
      }
    }
    if (this._debrisPool) {
      const g = 26.5;
      for (const db of this._debrisPool) {
        if (!db.active) continue;
        db.life -= dt;
        if (db.life <= 0) { db.active = false; db.mesh.visible = false; continue; }
        db.vy -= g * dt;
        db.x += db.vx * dt;
        db.y += db.vy * dt;
        db.z += db.vz * dt;
        db.rx += db.vrx * dt;
        db.ry += db.vry * dt;
        db.rz += db.vrz * dt;
        if (db.y <= 0.08) {
          db.y = 0.08;
          if (!db.bounced && Math.abs(db.vy) > 1.5) {
            db.vy = Math.abs(db.vy) * 0.42;
            db.vx *= 0.72;
            db.bounced = true;
            this.spawnSparks?.(db.x, 0.12, db.z, 0xfbbf24, 2);
          } else {
            db.vy = 0;
            db.vx *= 0.85;
          }
        }
        db.mesh.position.set(db.x, db.y, db.z);
        db.mesh.rotation.set(db.rx, db.ry, db.rz);
        db.mesh.scale.setScalar(Math.max(0.15, (db.life / db.maxLife) * 1.15));
      }
    }
    // v257_anti_clutter: cap trail alpha & auto-dim by 33% when >25 friendly shots active
    let _actFriendly = 0;
    for (let _fi = 0; _fi < this.projectiles.length; _fi++) {
      if (this.projectiles[_fi].active && this.projectiles[_fi].friendly) _actFriendly++;
    }
    const _clutterDim = _actFriendly > 25 ? 0.67 : 1.0;
    if (this._trailsPool) {
      for (let _ti = 0; _ti < this._trailsPool.length; _ti++) {
        const tr = this._trailsPool[_ti];
        if (tr.active && tr.mat && tr.mat.opacity > 0.42 * _clutterDim) {
          tr.mat.opacity = 0.42 * _clutterDim;
        }
      }
    }
    let _ac = 0; for (let _i = 0; _i < this.projectiles.length; _i++) if (this.projectiles[_i].active && this.projectiles[_i].friendly) _ac++; this._clutterMult = _ac > 25 ? 0.67 : 1.0;
    // Scroll Continuous Laser Flow Texture rapidly forward (-Z)!
    if (this.laserFlowTex) {
      this.laserFlowTex.offset.y = (this.laserFlowTex.offset.y - 6.8 * dt) % 1;
    }

    for (const p of this.projectiles) {
      if (!p.active) continue;
      const stepDt = p.friendly ? dt : dt * timeSlowFactor;
      p.age = (p.age || 0) + stepDt;

      if (p.friendly && p.homing) {
        let tgt = (boss && boss.active) ? { x: boss.x, z: boss.z } : null;
        if (!tgt) {
          let bestD = 66;
          for (const e of enemies) {
            if (!e.active || e.civilian || e.rescue || e.z > p.z || e.z < -74) continue;
            const d = Math.hypot(e.x - p.x, e.z - p.z);
            if (d < bestD) { bestD = d; tgt = e; }
          }
        }
        if (tgt) {
          const desiredVx = ((tgt.x - p.x) / Math.max(1.5, Math.abs(tgt.z - p.z))) * 30;
          p.vx += (desiredVx - p.vx) * Math.min(1, 7.0 * dt);
        }
        if (!p.spin) p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
      }

      if (p.spin && p.spriteMesh) {
        p.spriteMesh.rotation.y += p.spin * dt;
      }
      if (p.friendly && p.evoAuraRing?.visible) { p.evoAuraRing.rotation.z += 5.2 * dt; }

      // Side Missile Launch Boost Acceleration
      if (p.friendly && p.launchTimer > 0) {
        p.launchTimer -= stepDt;
        if (p.launchTimer <= 0) p.vz = p.targetVz;
      } else if (p.friendly && p.kind === 'side' && p.targetVz && Math.abs(p.vz - p.targetVz) > 0.5) {
        p.vz += (p.targetVz - p.vz) * Math.min(1, 8.5 * stepDt);
      }

      p.prevX = p.x;
      p.prevZ = p.z;
      // Advance position (with optional DNA-Braid Sine Wave)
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

      // Ricochet Guardrail Bounce for Void / Reaper Weapons!
      if (p.friendly && p.ricochet && p.bouncesLeft > 0 && Math.abs(p.x) > p.maxXBound) {
        p.x = Math.sign(p.x) * p.maxXBound;
        p.vx = -p.vx || (-Math.sign(p.x) * 14);
        p.bouncesLeft -= 1;
        p.mesh.rotation.y = Math.atan2(-p.vx, -p.vz);
        this.spawnSparks(p.x, p.y, p.z, p.colorHex, 4);
        this.spawnImpactRing(p.x, p.y, p.z, p.colorHex, 0.72);
      }

      p.mesh.position.set(p.x, p.y, p.z);

      if (p.friendly && p.clearBullets && p.kind !== 'overcharge') {
        for (const ep of this._enemyPool) {
          if (!ep.active) continue;
          if (Math.hypot(ep.x - p.x, ep.z - p.z) < 3.4) {
            ep.active = false; ep.mesh.visible = false;
            this.spawnSparks(ep.x, ep.y, ep.z, p.colorHex, 2);
          }
        }
      }
      if (p.friendly && p.kind === 'overcharge') {
        if (p.age < 0.45) {
          const growK = 0.36 + 0.64 * Math.min(1, p.age / 0.45);
          p.mesh.scale.setScalar(p.baseScale * growK);
        }
        if (p.eatBullets) {
          for (const ep of this._enemyPool) {
            if (!ep.active) continue;
            if (Math.hypot(ep.x - p.x, ep.z - p.z) < 4.2) {
              ep.active = false; ep.mesh.visible = false;
              this.spawnSparks(ep.x, ep.y, ep.z, p.colorHex, 2);
            }
          }
        }
        if (p.pull && enemies && enemies.length) {
          for (const en of enemies) {
            if (!en.active || en.civilian || en.rescue) continue;
            const d = Math.hypot(en.x - p.x, en.z - p.z);
            if (d < 6.8 && d > 0.6) {
              en.x += (p.x - en.x) * Math.min(1, 4.2 * stepDt);
            }
          }
        }
      }

      // Expanding Sonic / Void Crescent Width + Sonic Bullet-Repel & Visual Rings (v3.8.0)
      if (p.friendly && p.expandRate > 0) {
        const wGrow = Math.min(2.45, 0.92 + p.age * p.expandRate);
        p.mesh.scale.x = p.baseScale * wGrow;
        p.extraRx = 0.58 * wGrow;
        if (p.spriteKey === 'proj_07_sonic_wave' || p.spriteKey === 'p3d_08_sonic_wave') {
          for (const ep of this._enemyPool) {
            if (!ep.active) continue;
            if (Math.abs(ep.x - p.x) < 1.35 * wGrow && Math.abs(ep.z - p.z) < 1.45) {
              ep.vz = Math.max(8, ep.vz * 0.88);
              ep.z -= 2.4 * stepDt;
            }
          }
        }
      }

      // Subtle Fading Ribbon Trails (NormalBlending so they never wash to white!)
      if (p.friendly) {
        p.trailCd -= stepDt;
        if (p.trailCd <= 0) {
          if (p.kind === 'overcharge') {
            p.trailCd = p.flameTrail ? 0.065 : 0.035;
            this.spawnTrailRibbon(p.x, p.y, p.z + 1.4, p.mesh.rotation.y, p.colorHex, 1.85, 2.0, 0.20);
            if (p.flameTrail) {
              this.spawnFlamePuff({ x: p.x, y: p.y, z: p.z + 1.2, vz: -4, damage: Math.max(8, p.damage * 0.14), maxLife: 0.72, endScale: 2.6 });
            } else if (Math.random() < 0.55) {
              this.spawnSparks(p.x, p.y, p.z + 1.5, p.colorHex, 1);
            }
          } else if (p.kind === 'side') {
            p.trailCd = 0.036;
            this.spawnTrailRibbon(p.x, p.y, p.z + 0.6, p.mesh.rotation.y, p.colorHex, 0.78, 1.25, 0.15);
            if (Math.random() < 0.25) this.spawnSmoke(p.x, p.y, p.z + 0.65, false, 0.42);
          } else if (!p.isShard && (p.waveAmp > 0 || p.homing || p.ricochet)) {
            p.trailCd = 0.045;
              this.spawnTrailRibbon(p.x, p.y, p.z + 0.55, p.mesh.rotation.y, p.colorHex, 0.55, 1.05, 0.12);
            } else if (!p.isShard && p.flameTrail) {
            p.trailCd = 0.055;
            this.spawnFlamePuff({ x: p.x, y: p.y, z: p.z + 0.55, vz: -4, damage: 0, maxLife: 0.34, endScale: 1.55 });
          } else if (!p.isShard && (p.spriteKey === 'proj_10_railgun_slug' || p.spriteKey === 'p3d_02_sniper_rail')) {
            p.trailCd = 0.048;
            this.spawnImpactRing(p.x, p.y, p.z + 0.45, p.colorHex, 0.62);
            this.spawnTrailRibbon(p.x, p.y, p.z + 0.75, p.mesh.rotation.y, p.colorHex, 0.48, 1.85, 0.14);
          } else if (!p.isShard && (p.spriteKey === 'proj_06_chain_lightning' || p.spriteKey === 'p3d_05_volt_arc')) {
            p.trailCd = 0.055;
            this.spawnSparks(p.x, p.y, p.z + 0.35, 0x22d3ee, 1);
            this.spawnTrailRibbon(p.x, p.y, p.z + 0.5, p.mesh.rotation.y, 0x22d3ee, 0.52, 1.15, 0.10);
          } else if (!p.isShard && (p.spriteKey === 'proj_07_sonic_wave' || p.spriteKey === 'p3d_08_sonic_wave')) {
            p.trailCd = 0.065;
            this.spawnImpactRing(p.x, p.y, p.z, 0x38bdf8, 0.92);
          } else if (!p.isShard && (p.spriteKey === 'proj_11_dark_crescent' || p.spriteKey === 'proj_05_void_vortex' || p.spriteKey === 'p3d_09_void_crescent')) {
            p.trailCd = 0.068;
            this.spawnImpactRing(p.x, p.y, p.z, 0xa855f7, 0.84);
          }
            if (p.kind === 'overcharge') {
              this.spawnAsphaltGlow(p.x, p.z, p.colorHex, 1.55, 0.09, 0.32);
            } else if (!p.isShard && (p.kind === 'primary' || p.kind === 'side' || p.kind === 'drone')) {
              this.spawnAsphaltGlow(p.x, p.z, p.kind === 'drone' ? 0x00f0ff : p.colorHex, 0.78, 0.065, 0.18);
            }
            }
            } else if ((p.spriteKey === 'eproj_02_heli_rocket' || p.spriteKey === 'eproj_07_mlrs_salvo') && Math.random() < 0.25) {
        const spd = Math.max(1, Math.hypot(p.vx, p.vz));
        this.spawnSmoke(p.x - (p.vx / spd) * 0.65, p.y, p.z - (p.vz / spd) * 0.65, false, 0.44);
      }

      if (p.z < -88 || p.z > 22 || Math.abs(p.x) > 12) {
        p.active = false;
        p.mesh.visible = false;
      }
    }

    // Update Live Volumetric Flamethrower Puffs (v5.9.5: 30-Stage Elemental + Black-Flame Core, bloom-safe!)
    for (const fl of this._flamesPool) {
      if (!fl.active) continue;
      fl.life -= dt;
      const t = 1 - Math.max(0, fl.life / fl.maxLife);
      fl.x += fl.vx * dt;
      fl.z += fl.vz * dt;
      fl.mesh.position.set(fl.x, fl.y + t * 0.22, fl.z);
      fl.mesh.rotation.y += Math.sin(fl.life * 22) * 0.55 * dt;
      const sc = fl.startScale + (fl.endScale - fl.startScale) * t;
      fl.mesh.scale.setScalar(sc);
      if (fl.evoRank > 0) {
        if (fl.darkCore) {
          fl.mat.color.setHex(t < 0.48 ? fl.colA : fl.colB);
          fl.mat.opacity = Math.max(0, (1 - t * 0.86) * 0.84);
          if (fl.darkMat) fl.darkMat.opacity = Math.max(0, (1 - t * 1.25) * 0.46);
        } else if (fl.era >= 2) {
          fl.mat.color.setHex(t < 0.45 ? fl.colA : fl.colB);
          fl.mat.opacity = Math.max(0, (1 - t * 0.90) * 0.74);
        } else {
          fl.mat.color.setHex(t < 0.22 ? 0xffffff : fl.colA);
          fl.mat.opacity = Math.max(0, (1 - t * 0.90) * 0.76);
        }
      } else {
        if (t < 0.26) fl.mat.color.setHex(0xfff7ed);
        else if (t < 0.58) fl.mat.color.setHex(0xfb923c);
        else if (t < 0.84) fl.mat.color.setHex(0xef4444);
        else fl.mat.color.setHex(0x991b1b);
        fl.mat.opacity = Math.max(0, (1 - t * 0.88) * 0.80);
      }
      if (fl.life <= 0) { fl.active = false; fl.mesh.visible = false; }
    }

    // Update Fading Ribbon Trails
    for (const tr of this._trailsPool) {
      if (!tr.active) continue;
      tr.life -= dt;
      const ratio = Math.max(0, tr.life / tr.maxLife);
      tr.mat.opacity = ratio * 0.55;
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

    // Update Sleek Impact Rings
    for (const ir of this._impactRings) {
      if (!ir.active) continue;
      ir.life -= dt;
      const t = 1 - Math.max(0, ir.life / ir.maxLife);
      ir.rMesh.scale.setScalar(0.32 + t * ir.maxScale);
      ir.rMat.opacity = Math.max(0, (1 - t) * 0.82);
      ir.dMesh.scale.setScalar(Math.max(0.05, 0.75 * (1 - t * 1.5)));
      ir.dMat.opacity = Math.max(0, (1 - t * 1.7) * 0.85);
      if (ir.life <= 0) { ir.active = false; ir.mesh.visible = false; }
    }

    for (const a of this.lightningArcs) {
      if (!a.active) continue;
      a.life -= dt;
      a.mat.opacity = Math.max(0, a.life / a.maxLife);
      if (a.life <= 0) { a.active = false; a.mesh.visible = false; }
    }

    if (this._groundGlowPool) {
      for (const g of this._groundGlowPool) {
        if (!g.active) continue;
        g.life -= dt;
        const r = Math.max(0, g.life / g.maxLife);
        g.mat.opacity = r * g.baseOpacity;
        if (g.life <= 0) { g.active = false; g.mesh.visible = false; }
      }
    }

    for (const f of this.flashes) {
      if (!f.active) continue;
      f.life -= dt;
      f.mat.opacity = Math.max(0, (f.life / f.maxLife) * 0.85);
      if (f.life <= 0) { f.active = false; f.mesh.visible = false; }
    }

    for (const ex of this.explosions) {
      if (!ex.active) continue;
      ex.life -= dt;
      const t = 1 - Math.max(0, ex.life / ex.maxLife);
      ex.fb.scale.setScalar(0.38 + t * ex.maxScale);
      ex.fbMat.opacity = Math.max(0, 1 - t * 1.1);
      ex.ring.scale.setScalar(0.55 + t * ex.maxScale * 1.45);
      ex.ringMat.opacity = Math.max(0, (1 - t) * 0.82);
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

    // Update Pooled Enemy Mortar Shells & Ground Warning Reticles
    if (this._enemyMortars) {
      for (const em of this._enemyMortars) {
        if (!em.active) continue;
        em.age += dt * timeSlowFactor;
        const t = Math.min(1, em.age / Math.max(0.2, em.flightSec));
        const cx = em.sx + (em.tx - em.sx) * t;
        const cz = em.sz + (em.tz - em.sz) * t;
        const cy = 1.6 + Math.sin(t * Math.PI) * 11.5;
        em.shell.position.set(cx, cy, cz);
        const fillS = 0.12 + t * 0.88;
        em.fMesh.scale.setScalar(fillS);
        em.fMat.opacity = 0.18 + t * 0.34;
        if (em.innerRing && em.innerMat) {
          em.innerRing.scale.setScalar(fillS);
          em.innerMat.color.setHex(t > 0.76 ? 0xff1e42 : 0xfef08a);
          em.innerMat.opacity = t > 0.76 ? (0.65 + Math.abs(Math.sin(performance.now() * 0.055)) * 0.35) : 0.88;
        }
        em.rMat.opacity = 0.62 + Math.abs(Math.sin(performance.now() * (t > 0.75 ? 0.05 : 0.025))) * 0.38;
        em.reticle.rotation.y += 2.6 * dt;
        if (t >= 1) {
          em.active = false;
          em.shell.visible = false;
          em.reticle.visible = false;
          this.spawnExplosion(em.tx, 0.85, em.tz, em.colorHex, false);
          if (em.onImpact) em.onImpact(em.tx, em.tz, em.damage);
        }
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
  
    if (this._trailsPool) { const _tCap = 0.42 * (this._clutterMult || 1.0); for (let _ti = 0; _ti < this._trailsPool.length; _ti++) { const _tr = this._trailsPool[_ti]; if (_tr.active && _tr.mat && _tr.mat.opacity > _tCap) _tr.mat.opacity = _tCap; } }
}
}
