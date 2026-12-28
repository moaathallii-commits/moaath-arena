// Infinite Evolution v5.7.1 - Zero-Allocation 3D .glb Projectile & Warhead Bank
import { THREE } from './three_bridge.js';
import { modelLoader } from './model_loader.js';

const PROJ_GLB_FILES = Object.freeze([
  'proj_ballistic', 'proj_railgun', 'proj_phoenix_fire', 'proj_cryo_crystal',
  'proj_volt_spear', 'proj_bio_acid', 'proj_plasma_saw', 'proj_sonic_ring',
  'proj_void_crescent', 'proj_omega_blade', 'proj_cruise_missile',
  'oc_warhead_heavy', 'oc_dragon_nova', 'oc_frost_vortex', 'oc_omega_apex',
  'eproj_crimson_shell', 'eproj_rocket_salvo', 'eproj_plasma_orb'
]);

const _templates = new Map();
let _preloading = false;

export function preloadProjectileGlbs() {
  if (_preloading) return;
  _preloading = true;
  for (const key of PROJ_GLB_FILES) {
    const url = `assets/models/projectiles/${key}.glb`;
    Promise.resolve(modelLoader._loadRaw?.(url))
      .then((scene) => {
        if (scene) _templates.set(key, scene);
      })
      .catch(() => {});
  }
}

export function resolveFriendlyProjGlbKey(spriteKey = '', kind = 'primary') {
  if (kind === 'side') return 'proj_cruise_missile';
  const k = String(spriteKey || '').toLowerCase();
  if (k.includes('omega') || k.includes('immortal')) return 'proj_omega_blade';
  if (k.includes('cryo') || k.includes('frost')) return 'proj_cryo_crystal';
  if (k.includes('fire') || k.includes('phoenix') || k.includes('magma') || k.includes('cluster')) return 'proj_phoenix_fire';
  if (k.includes('volt') || k.includes('lightning') || k.includes('twin_arc')) return 'proj_volt_spear';
  if (k.includes('acid') || k.includes('venom') || k.includes('bio')) return 'proj_bio_acid';
  if (k.includes('saw') || k.includes('slicer') || k.includes('plasma_star')) return 'proj_plasma_saw';
  if (k.includes('sonic') || k.includes('pulse')) return 'proj_sonic_ring';
  if (k.includes('void') || k.includes('crescent') || k.includes('vortex') || k.includes('gravity') || k.includes('quantum')) return 'proj_void_crescent';
  if (k.includes('rail') || k.includes('sniper')) return 'proj_railgun';
  if (k.includes('missile')) return 'proj_cruise_missile';
  return 'proj_ballistic';
}

export function resolveOverchargeGlbKey(ocKey = '') {
  const k = String(ocKey || '').toLowerCase();
  if (k.includes('omega') || k.includes('immortal') || k.includes('valkyrie') || k.includes('gold') || k.includes('neon') || k.includes('volt') || k.includes('laser') || k.includes('sonic') || k.includes('emp')) return 'oc_omega_apex';
  if (k.includes('dragon') || k.includes('phoenix') || k.includes('incendiary') || k.includes('magma') || k.includes('acid')) return 'oc_dragon_nova';
  if (k.includes('cryo') || k.includes('frost') || k.includes('blizzard') || k.includes('void') || k.includes('blackhole') || k.includes('plasma') || k.includes('galaxy') || k.includes('nebula') || k.includes('phantom') || k.includes('supernova')) return 'oc_frost_vortex';
  return 'oc_warhead_heavy';
}

export function resolveEnemyProjGlbKey(spriteKey = '') {
  const k = String(spriteKey || '').toLowerCase();
  if (k.includes('rocket') || k.includes('mlrs') || k.includes('cryo_spike')) return 'eproj_rocket_salvo';
  if (k.includes('orb') || k.includes('acid') || k.includes('magma')) return 'eproj_plasma_orb';
  return 'eproj_crimson_shell';
}

export function mountPooledProjGlb(slot, glbKey, tintHex = null, scaleVec = null) {
  const tpl = _templates.get(glbKey);
  if (!tpl) {
    if (slot.glbHolder) slot.glbHolder.visible = false;
    return false;
  }
  if (!slot.glbHolder) {
    slot.glbHolder = new THREE.Group();
    slot.glbCache = Object.create(null);
    slot.mesh.add(slot.glbHolder);
  }
  let inst = slot.glbCache[glbKey];
  if (!inst) {
    inst = tpl.clone(true);
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material) {
        ch.material = ch.material.clone();
      }
    });
    slot.glbCache[glbKey] = inst;
    slot.glbHolder.add(inst);
  }
  for (const k of Object.keys(slot.glbCache)) {
    slot.glbCache[k].visible = (k === glbKey);
  }
  if (tintHex != null) {
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material && ch.material.name === 'core_glow') {
        ch.material.color.setHex(tintHex);
        if (ch.material.emissive) ch.material.emissive.setHex(tintHex);
      }
    });
  }
  if (scaleVec) {
    slot.glbHolder.scale.set(scaleVec[0], scaleVec[1], scaleVec[2]);
  } else {
    slot.glbHolder.scale.set(1, 1, 1);
  }
  slot.glbHolder.rotation.set(0, 0, 0);
  slot.glbHolder.visible = true;
  slot._glbKey = glbKey;
  return true;
}
