// Infinite Evolution v5.7.2 - AAA 85-Model 3D .glb Projectile, Overcharge & Ultimate Bank
import { THREE } from './three_bridge.js';
import { modelLoader } from './model_loader.js';

const AVAILABLE_GLBS = new Set(["eproj_01_crimson_bolt", "eproj_02_heli_rocket", "eproj_03_heavy_shell", "eproj_04_plasma_orb", "eproj_05_laser_needle", "eproj_06_cryo_spike", "eproj_07_mlrs_salvo", "eproj_08_acid_glob", "eproj_09_magma_orb", "eproj_10_rift_bolt", "oc_01_ballistic", "oc_02_incendiary", "oc_03_cryo", "oc_04_volt", "oc_05_laser", "oc_06_plasma", "oc_07_bio_acid", "oc_08_sonic", "oc_09_void", "oc_10_cosmic_omega", "oc_leg_01_phoenix", "oc_leg_02_galaxy", "oc_leg_03_omega_x", "oc_leg_04_titan", "oc_leg_05_blackhole", "oc_leg_06_immortal", "oc_mech_01_volt_emp", "oc_mech_03_void_nova", "oc_myth_01_neon_twin", "oc_myth_02_titan_core", "oc_myth_03_frost_storm", "oc_myth_04_plasma_phantom", "oc_myth_05_magma_dragon", "oc_myth_06_nebula_emperor", "oc_std_02_falcon", "oc_std_07_emp_shield", "oc_std_09_cluster", "oc_std_10_wolf_claws", "oc_std_12_locomotive", "oc_std_13_tri_thunder", "oc_std_15_dune_mortar", "oc_vip_01_phantom", "oc_vip_02_supernova", "oc_vip_03_neon_emperor", "oc_vip_04_valkyrie", "oc_vip_05_dragon", "oc_vip_06_gold_claws", "oc_vip_07_blizzard", "oc_vip_08_twin_emp", "oc_vip_09_royal_predator", "oc_vip_10_sonic_throne", "proj_01_chrono_lance", "proj_02_cryo_comet", "proj_03_plasma_saw", "proj_04_phoenix_lance", "proj_05_void_vortex", "proj_06_chain_lightning", "proj_07_sonic_wave", "proj_08_bio_acid", "proj_09_cruise_missile", "proj_10_railgun_slug", "proj_11_dark_crescent", "proj_12_immortal_blade", "proj_13_cryo_storm", "proj_14_cluster_fire", "proj_15_quantum_pulse", "proj_myth_bio_plasma", "proj_myth_cryo_lance", "proj_myth_frost_missile", "proj_myth_magma_slug", "proj_myth_neon_slicer", "proj_myth_phoenix_blade", "proj_myth_quantum_orb", "proj_myth_solar_saw", "proj_myth_twin_arc", "proj_myth_void_gravity", "proj_myth_volt_cluster", "proj_myth_volt_rail", "ult_01_orbital_missile", "ult_02_emp_generator", "ult_03_railgun_lance", "ult_04_napalm_warhead", "ult_05_tesla_coil_orb", "ult_06_chrono_ring", "ult_07_supernova_core"]);

const P3D_ALIAS = Object.freeze({
  p3d_01_ballistic_gold: 'proj_01_chrono_lance',
  p3d_02_sniper_rail:    'proj_10_railgun_slug',
  p3d_03_fire_phoenix:   'proj_04_phoenix_lance',
  p3d_04_cryo_crystal:   'proj_02_cryo_comet',
  p3d_05_volt_arc:       'proj_06_chain_lightning',
  p3d_06_acid_venom:     'proj_08_bio_acid',
  p3d_07_plasma_star:    'proj_03_plasma_saw',
  p3d_08_sonic_wave:     'proj_07_sonic_wave',
  p3d_09_void_crescent:  'proj_11_dark_crescent',
  p3d_10_omega_celestial:'proj_12_immortal_blade',
});

const _templates = new Map();
const _loading = new Set();

function _normalizeTemplate(rawScene) {
  const root = new THREE.Group();
  const clone = rawScene.clone(true);
  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(0.001, size.x, size.y, size.z);
  const normScale = 1.0 / maxDim;
  clone.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);
  clone.scale.setScalar(normScale);
  // Mark whether this model already has baked PBR color textures
  let hasTex = false;
  clone.traverse((ch) => {
    if (ch.isMesh && ch.material && ch.material.map) hasTex = true;
  });
  root.userData.hasBakedTex = hasTex;
  root.add(clone);
  return root;
}

function _ensureLoaded(key) {
  if (!key || !AVAILABLE_GLBS.has(key) || _templates.has(key) || _loading.has(key)) return;
  _loading.add(key);
  const url = `assets/models/projectiles/${key}.glb`;
  Promise.resolve(modelLoader._loadRaw?.(url))
    .then((scene) => {
      if (scene) _templates.set(key, _normalizeTemplate(scene));
    })
    .catch(() => {})
    .finally(() => _loading.delete(key));
}

export function preloadProjectileGlbs() {
  // Preload core prologue, starter & enemy models immediately; others load on-demand
  const priority = [
    'oc_01_ballistic', 'oc_02_incendiary', 'oc_03_cryo', 'oc_10_cosmic_omega',
    'oc_leg_06_immortal', 'oc_myth_01_neon_twin', 'oc_myth_05_magma_dragon',
    'proj_01_chrono_lance', 'proj_09_cruise_missile', 'proj_10_railgun_slug',
    'eproj_01_crimson_bolt', 'eproj_02_heli_rocket', 'eproj_03_heavy_shell', 'eproj_04_plasma_orb',
    'ult_01_orbital_missile', 'ult_02_emp_generator', 'ult_03_railgun_lance', 'ult_04_napalm_warhead', 'ult_05_tesla_coil_orb', 'ult_06_chrono_ring', 'ult_07_supernova_core'
  ];
  for (const k of priority) _ensureLoaded(k);
}

export function resolveFriendlyProjGlbKey(spriteKey = '', kind = 'primary') {
  const raw = String(spriteKey || '').trim();
  if (AVAILABLE_GLBS.has(raw)) { _ensureLoaded(raw); return raw; }
  if (P3D_ALIAS[raw] && AVAILABLE_GLBS.has(P3D_ALIAS[raw])) { _ensureLoaded(P3D_ALIAS[raw]); return P3D_ALIAS[raw]; }
  if (kind === 'side' && AVAILABLE_GLBS.has('proj_09_cruise_missile')) { _ensureLoaded('proj_09_cruise_missile'); return 'proj_09_cruise_missile'; }
  _ensureLoaded('proj_01_chrono_lance');
  return 'proj_01_chrono_lance';
}

export function resolveOverchargeGlbKey(ocKey = '') {
  const raw = String(ocKey || '').trim();
  if (AVAILABLE_GLBS.has(raw)) { _ensureLoaded(raw); return raw; }
  _ensureLoaded('oc_01_ballistic');
  return 'oc_01_ballistic';
}

export function resolveEnemyProjGlbKey(spriteKey = '') {
  const raw = String(spriteKey || '').trim();
  if (AVAILABLE_GLBS.has(raw)) { _ensureLoaded(raw); return raw; }
  _ensureLoaded('eproj_01_crimson_bolt');
  return 'eproj_01_crimson_bolt';
}

export function mountPooledProjGlb(slot, glbKey, tintHex = null, scaleVec = null) {
  _ensureLoaded(glbKey);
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
    const hasTex = Boolean(tpl.userData.hasBakedTex);
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material) {
        const m = ch.material.clone();
        if (!hasTex) {
          // High-contrast metallic PBR + vivid emissive glow for untextured 3D shapes
          m.metalness = 0.72;
          m.roughness = 0.24;
        } else if (m.emissive) {
          m.emissiveIntensity = Math.max(0.35, m.emissiveIntensity || 0.35);
        }
        ch.material = m;
      }
    });
    inst.userData.hasBakedTex = hasTex;
    slot.glbCache[glbKey] = inst;
    slot.glbHolder.add(inst);
  }
  for (const k of Object.keys(slot.glbCache)) {
    slot.glbCache[k].visible = (k === glbKey);
  }
  if (tintHex != null && !inst.userData.hasBakedTex) {
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material) {
        ch.material.color.setHex(tintHex).lerp(new THREE.Color(0xffffff), 0.22);
        if (ch.material.emissive) {
          ch.material.emissive.setHex(tintHex);
          ch.material.emissiveIntensity = 0.42;
        }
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


const ULT_GLB_MAP = Object.freeze({
  orbital_missiles: 'ult_01_orbital_missile',
  emp_dome:         'ult_02_emp_generator',
  railgun_beam:     'ult_03_railgun_lance',
  napalm_wave:      'ult_04_napalm_warhead',
  chain_lightning:  'ult_05_tesla_coil_orb',
  time_dilation:    'ult_06_chrono_ring',
  supernova_hole:   'ult_07_supernova_core',
});

export function resolveUltimateGlbKey(ultId = '') {
  const k = ULT_GLB_MAP[String(ultId || '').trim()] || 'ult_01_orbital_missile';
  _ensureLoaded(k);
  return k;
}

export function spawnUltimateGlbMesh(scene, ultId, x = 0, y = 2.6, z = -6, scale = 3.2, tintHex = 0xfacc15) {
  const key = resolveUltimateGlbKey(ultId);
  const tpl = _templates.get(key);
  if (!tpl || !scene) return null;
  const inst = tpl.clone(true);
  const hasTex = Boolean(tpl.userData.hasBakedTex);
  inst.traverse((ch) => {
    if (ch.isMesh && ch.material) {
      const m = ch.material.clone();
      if (!hasTex) {
        m.metalness = 0.78;
        m.roughness = 0.2;
        m.color.setHex(tintHex).lerp(new THREE.Color(0xffffff), 0.25);
      }
      if (m.emissive) {
        m.emissive.setHex(tintHex);
        m.emissiveIntensity = hasTex ? 0.45 : 0.65;
      }
      ch.material = m;
    }
  });
  inst.position.set(x, y, z);
  inst.scale.setScalar(scale);
  scene.add(inst);
  return inst;
}
