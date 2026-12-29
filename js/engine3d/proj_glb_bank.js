// Infinite Evolution v5.8.3 - AAA 3D Projectile Bank
// Features:
//  - Procedural Vertex-Gradient PBR coloring for all 73 shape-only .glb models
//  - 4-Class Motion & Axis Taxonomy (wide_forward / radial_spin / sphere_tumble / dart_missile)
//  - Automatic pointy-nose tip detection so missiles/lances always point Forward (-Z)
//  - True elemental color palette (never washes out to chalky white or forced yellow)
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

const ULT_GLB_MAP = Object.freeze({
  orbital_missiles: 'ult_01_orbital_missile',
  emp_dome:         'ult_02_emp_generator',
  railgun_beam:     'ult_03_railgun_lance',
  napalm_wave:      'ult_04_napalm_warhead',
  chain_lightning:  'ult_05_tesla_coil_orb',
  time_dilation:    'ult_06_chrono_ring',
  supernova_hole:   'ult_07_supernova_core',
  cmd_01_tariq:     'ult_01_orbital_missile',
  cmd_02_lina:      'ult_02_emp_generator',
  cmd_03_saqr:      'ult_03_railgun_lance',
  cmd_04_rakan:     'ult_04_napalm_warhead',
  cmd_05_valkyrie:  'ult_05_tesla_coil_orb',
  cmd_06_kronos:    'ult_06_chrono_ring',
  cmd_07_omega:     'ult_07_supernova_core',
});

// Smart elemental color fallback by model key
function _defaultElementColor(key, isEnemy = false) {
  const k = String(key || '').toLowerCase();
  if (/(cryo|frost|ice|blizzard|glacier|arctic|freeze)/.test(k)) return 0x38bdf8;
  if (/(fire|flame|magma|phoenix|napalm|incendiary|dragon|lava|solar|inferno|burn)/.test(k)) return 0xf97316;
  if (/(volt|lightning|tesla|emp|thunder|spark|shock|storm|pulse)/.test(k)) return 0x60a5fa;
  if (/(acid|bio|venom|toxic|poison|emerald|viper)/.test(k)) return 0x22c55e;
  if (/(void|dark|rift|phantom|shadow|nebula|eclipse|galaxy|black|cosmic|omega)/.test(k)) return 0xa855f7;
  if (/(plasma|laser|crimson|rail|ruby|neon|blood|sniper)/.test(k)) return 0xf43f5e;
  if (/(sonic|chrono|gold|falcon|claw|desert|sand|ballistic|immortal|royal|throne|titan|valkyrie)/.test(k)) return 0xf59e0b;
  return isEnemy ? 0xf43f5e : 0x38bdf8;
}

// Classify motion & orientation behavior strictly by geometry archetype
function _classifyModel(key) {
  const k = String(key || '').toLowerCase();
  if (/(saw|vortex|ring|disc|star|chrono|emp_generator|generator|coil|nova|hole|supernova|dome|frost_storm)/.test(k)) {
    return 'radial_spin';
  }
  if (/(orb|glob|ball|meteor|magma_orb|plasma_orb|acid_glob|core)/.test(k) && !k.includes('titan_core')) {
    return 'sphere_tumble';
  }
  if (/(wing|phoenix|falcon|dragon|wave|crescent|claw|twin|slash|blade|sword|axe|fan|scythe|sonic|hydra|throne|desert|sandstorm|bridge|emperor|phantom|immortal|nebula|galaxy|omega|titan|valkyrie|mech)/.test(k)) {
    return 'wide_forward';
  }
  return 'dart_missile';
}

const _templates = new Map();
const _loading = new Set();
const _warned = new Set();
let _preloadStarted = false;
const _stats = { total: AVAILABLE_GLBS.size, loaded: 0, failed: 0 };
if (typeof window !== 'undefined') window.__IE_PROJ_GLB_STATS = _stats;

// Detect if the narrow/pointy nose tip of a dart/missile sits at +Z instead of -Z
function _shouldFlipTipToNegZ(pivot) {
  let rNeg = 0, cNeg = 0, rPos = 0, cPos = 0;
  let zMin = Infinity, zMax = -Infinity;
  const v = new THREE.Vector3();
  pivot.updateMatrixWorld(true);
  pivot.traverse((ch) => {
    if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
    const pos = ch.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 240));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
      if (v.z < zMin) zMin = v.z;
      if (v.z > zMax) zMax = v.z;
    }
  });
  const span = zMax - zMin;
  if (!isFinite(span) || span < 0.05) return false;
  const loCut = zMin + span * 0.22;
  const hiCut = zMax - span * 0.22;
  pivot.traverse((ch) => {
    if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
    const pos = ch.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 240));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
      const rad = Math.hypot(v.x, v.y);
      if (v.z <= loCut) { rNeg += rad; cNeg++; }
      else if (v.z >= hiCut) { rPos += rad; cPos++; }
    }
  });
  if (cNeg < 3 || cPos < 3) return false;
  const avgNeg = rNeg / cNeg;
  const avgPos = rPos / cPos;
  // If +Z end is noticeably pointier (smaller radius) than -Z end, flip 180° so nose points -Z!
  return avgPos < avgNeg * 0.82;
}

// Bake clean procedural 3-stop shading gradient into vertex colors for untextured meshes
function _bakeProceduralVertexGradient(root, baseHex, isEnemy) {
  const box = new THREE.Box3().setFromObject(root);
  const sz = new THREE.Vector3();
  box.getSize(sz);
  const zSpan = Math.max(0.01, sz.z);
  const ySpan = Math.max(0.01, sz.y);

  const cBase = new THREE.Color(baseHex);
  const hsl = { h: 0, s: 0, l: 0 };
  cBase.getHSL(hsl);

  // Dark metallic core/tail, rich saturated mid-body, glowing hot accent nose/ridges
  const cDark = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 0.72), isEnemy ? 0.14 : 0.12);
  const cMid  = new THREE.Color().setHSL(hsl.h, Math.min(1, Math.max(0.75, hsl.s)), isEnemy ? 0.50 : 0.46);
  const cHot  = new THREE.Color().setHSL((hsl.h + 0.04) % 1, Math.min(1, Math.max(0.85, hsl.s)), isEnemy ? 0.78 : 0.74);
  const tmp = new THREE.Color();
  const v = new THREE.Vector3();

  root.updateMatrixWorld(true);
  root.traverse((ch) => {
    if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
    if (ch.userData.hasBakedTex) return;
    // Clone geometry once per cached slot instance so each tint is crisp & independent
    const geo = ch.geometry.clone();
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
      // tZ = 1 at front nose (-Z), 0 at tail (+Z)
      const tZ = THREE.MathUtils.clamp((box.max.z - v.z) / zSpan, 0, 1);
      // tY = 1 at top ridge, 0 at belly
      const tY = THREE.MathUtils.clamp((v.y - box.min.y) / ySpan, 0, 1);
      const t = THREE.MathUtils.clamp(tZ * 0.68 + tY * 0.32, 0, 1);
      if (t < 0.48) {
        tmp.copy(cDark).lerp(cMid, t / 0.48);
      } else {
        tmp.copy(cMid).lerp(cHot, (t - 0.48) / 0.52);
      }
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    if (!geo.attributes.normal) geo.computeVertexNormals();
    ch.geometry = geo;
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      metalness: isEnemy ? 0.35 : 0.64,
      roughness: isEnemy ? 0.28 : 0.24,
      emissive: cMid.clone(),
      emissiveIntensity: isEnemy ? 0.48 : 0.30,
      side: THREE.DoubleSide,
    });
    ch.material = mat;
  });
}

function _normalizeTemplate(rawScene, key) {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  const clone = rawScene.clone(true);
  clone.updateMatrixWorld(true);

  const box0 = new THREE.Box3().setFromObject(clone);
  const sz0 = new THREE.Vector3();
  const c0 = new THREE.Vector3();
  box0.getSize(sz0);
  box0.getCenter(c0);

  clone.position.set(-c0.x, -c0.y, -c0.z);
  pivot.add(clone);

  const mClass = _classifyModel(key);
  if (mClass === 'dart_missile') {
    // Only darts/missiles/lances align their longest axis onto Forward (-Z)
    if (sz0.y > sz0.x * 1.18 && sz0.y > sz0.z * 1.18) {
      pivot.rotation.x = -Math.PI / 2;
    } else if (sz0.x > sz0.z * 1.18 && sz0.x >= sz0.y) {
      pivot.rotation.y = Math.PI / 2;
    }
    if (_shouldFlipTipToNegZ(pivot)) {
      pivot.rotation.y += Math.PI;
    }
  } else if (mClass === 'wide_forward') {
    // Wide wings/phoenix/crescents/waves MUST stay wide across X (NEVER rotate 90° around Y!)
    if (sz0.y > Math.max(sz0.x, sz0.z) * 1.32) {
      pivot.rotation.x = -Math.PI / 2;
    }
  }

  pivot.updateMatrixWorld(true);
  const box1 = new THREE.Box3().setFromObject(pivot);
  const sz1 = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  box1.getSize(sz1);
  box1.getCenter(c1);

  const maxDim = Math.max(0.001, sz1.x, sz1.y, sz1.z);
  const baseScale = 1.0 / maxDim;

  // Gentle anti-flatness boost only on razor-thin axes (<0.14)
  const nx = sz1.x * baseScale;
  const ny = sz1.y * baseScale;
  const nz = sz1.z * baseScale;
  const sx = nx < 0.14 ? baseScale * (0.20 / Math.max(0.04, nx)) : baseScale;
  const sy = ny < 0.14 ? baseScale * (0.20 / Math.max(0.04, ny)) : baseScale;
  const sz = nz < 0.14 ? baseScale * (0.20 / Math.max(0.04, nz)) : baseScale;

  pivot.scale.set(sx, sy, sz);
  pivot.position.set(-c1.x * sx, -c1.y * sy, -c1.z * sz);

  let hasTex = false;
  clone.traverse((ch) => {
    if (ch.isMesh && ch.material) {
      const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
      for (const m of mats) {
        if (m && m.map) { hasTex = true; ch.userData.hasBakedTex = true; }
      }
    }
  });

  root.userData.hasBakedTex = hasTex;
  root.userData.mClass = mClass;
  root.add(pivot);
  return root;
}

function _ensureLoaded(key) {
  if (!key || !AVAILABLE_GLBS.has(key) || _templates.has(key) || _loading.has(key)) return;
  _loading.add(key);
  const url = `assets/models/projectiles/${key}.glb`;
  Promise.resolve(modelLoader._loadRaw?.(url))
    .then((scene) => {
      if (scene) {
        _templates.set(key, _normalizeTemplate(scene, key));
        _stats.loaded += 1;
      } else {
        _stats.failed += 1;
      }
    })
    .catch((err) => {
      _stats.failed += 1;
      if (!_warned.has(key)) { _warned.add(key); console.warn(`[ProjGlbBank] Load error ${url}:`, err?.message || err); }
    })
    .finally(() => _loading.delete(key));
}

export function preloadSpecificGlbKeys(keys = []) {
  for (const raw of keys) {
    if (!raw) continue;
    const k = String(raw).trim();
    if (AVAILABLE_GLBS.has(k)) _ensureLoaded(k);
    else if (P3D_ALIAS[k]) _ensureLoaded(P3D_ALIAS[k]);
    else if (ULT_GLB_MAP[k]) _ensureLoaded(ULT_GLB_MAP[k]);
  }
}

export function preloadProjectileGlbs() {
  if (_preloadStarted) return;
  _preloadStarted = true;
  const priority = [
    'ult_01_orbital_missile', 'ult_02_emp_generator', 'ult_03_railgun_lance',
    'ult_04_napalm_warhead', 'ult_05_tesla_coil_orb', 'ult_06_chrono_ring', 'ult_07_supernova_core',
    'eproj_01_crimson_bolt', 'eproj_02_heli_rocket', 'eproj_03_heavy_shell', 'eproj_04_plasma_orb',
    'eproj_05_laser_needle', 'eproj_06_cryo_spike', 'eproj_07_mlrs_salvo', 'eproj_08_acid_glob',
    'eproj_09_magma_orb', 'eproj_10_rift_bolt',
    'proj_01_chrono_lance', 'proj_02_cryo_comet', 'proj_03_plasma_saw', 'proj_04_phoenix_lance',
    'proj_06_chain_lightning', 'proj_09_cruise_missile', 'proj_10_railgun_slug', 'proj_12_immortal_blade',
    'oc_01_ballistic', 'oc_02_incendiary', 'oc_03_cryo', 'oc_04_volt', 'oc_05_laser',
    'oc_06_plasma', 'oc_std_01_desert', 'oc_std_02_falcon', 'oc_std_03_sandstorm', 'oc_std_04_bridge',
    'oc_myth_01_neon_twin', 'oc_myth_05_magma_dragon'
  ];
  for (const k of priority) _ensureLoaded(k);

  const rest = Array.from(AVAILABLE_GLBS).filter((k) => !priority.includes(k));
  const chunkSize = 10;
  for (let i = 0; i < rest.length; i += chunkSize) {
    const chunk = rest.slice(i, i + chunkSize);
    setTimeout(() => { for (const k of chunk) _ensureLoaded(k); }, 160 + Math.floor(i / chunkSize) * 130);
  }
}

export function resolveFriendlyProjGlbKey(spriteKey = '', kind = 'primary') {
  const raw = String(spriteKey || '').trim();
  if (AVAILABLE_GLBS.has(raw)) { _ensureLoaded(raw); return raw; }
  if (P3D_ALIAS[raw] && AVAILABLE_GLBS.has(P3D_ALIAS[raw])) { _ensureLoaded(P3D_ALIAS[raw]); return P3D_ALIAS[raw]; }
  if (kind === 'side' && AVAILABLE_GLBS.has('proj_09_cruise_missile')) { _ensureLoaded('proj_09_cruise_missile'); return 'proj_09_cruise_missile'; }
  if (kind === 'drone' && AVAILABLE_GLBS.has('proj_06_chain_lightning')) { _ensureLoaded('proj_06_chain_lightning'); return 'proj_06_chain_lightning'; }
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

export function resolveUltimateGlbKey(ultId = '') {
  const raw = String(ultId || '').trim();
  const k = ULT_GLB_MAP[raw] || (AVAILABLE_GLBS.has(raw) ? raw : 'ult_01_orbital_missile');
  _ensureLoaded(k);
  return k;
}

export function mountPooledProjGlb(slot, glbKey, tintHex = null, scaleVec = null, isEnemy = false) {
  _ensureLoaded(glbKey);
  const tpl = _templates.get(glbKey);
  if (!tpl) {
    if (slot.glbHolder) slot.glbHolder.visible = false;
    slot._usingGlb = false;
    return false;
  }
  if (!slot.glbHolder) {
    slot.glbHolder = new THREE.Group();
    slot.glbCache = Object.create(null);
    slot.mesh.add(slot.glbHolder);
  }
  const effColor = (typeof tintHex === 'number' && tintHex > 0 && tintHex !== 0xffffff)
    ? tintHex
    : _defaultElementColor(glbKey, isEnemy);
  const cacheKey = tpl.userData.hasBakedTex ? glbKey : `${glbKey}_${effColor.toString(16)}`;

  let inst = slot.glbCache[cacheKey];
  if (!inst) {
    inst = tpl.clone(true);
    const hasTex = Boolean(tpl.userData.hasBakedTex);
    if (hasTex) {
      inst.traverse((ch) => {
        if (ch.isMesh && ch.material) {
          const m = ch.material.clone();
          m.side = THREE.DoubleSide;
          if (m.emissive) {
            m.emissiveIntensity = Math.max(isEnemy ? 0.45 : 0.25, m.emissiveIntensity || 0.25);
          }
          ch.material = m;
        }
      });
    } else {
      _bakeProceduralVertexGradient(inst, effColor, isEnemy);
    }
    inst.userData.hasBakedTex = hasTex;
    inst.userData.mClass = tpl.userData.mClass;
    slot.glbCache[cacheKey] = inst;
    slot.glbHolder.add(inst);
  }

  for (const k of Object.keys(slot.glbCache)) {
    slot.glbCache[k].visible = (k === cacheKey);
  }

  const sx = scaleVec ? scaleVec[0] : 1;
  const sy = scaleVec ? scaleVec[1] : 1;
  const sz = scaleVec ? scaleVec[2] : 1;
  slot.glbHolder.scale.set(sx, sy, sz);
  slot._glbBaseScale = [sx, sy, sz];
  slot.glbHolder.rotation.set(0, 0, 0);
  slot.glbHolder.visible = true;
  slot._glbKey = glbKey;
  slot._glbClass = inst.userData.mClass || 'dart_missile';
  slot._usingGlb = true;
  return true;
}

export function applyProjGlbVisual(slot, glbKey, tintHex = null, scaleVec = null, isEnemy = false) {
  const ok = mountPooledProjGlb(slot, glbKey, tintHex, scaleVec, isEnemy);
  if (ok) {
    if (slot.spriteMesh) slot.spriteMesh.visible = false;
    if (slot.coreMesh) slot.coreMesh.visible = false;
    if (slot.cryoGroup) slot.cryoGroup.visible = false;
    if (slot.needleGroup) slot.needleGroup.visible = false;
    if (slot.missile3DGroup) slot.missile3DGroup.visible = false;
    if (slot.glowMesh) slot.glowMesh.visible = false;
    if (slot.haloMesh) slot.haloMesh.visible = false;
    if (slot.ringMesh) slot.ringMesh.visible = false;
    if (slot.orbFallback) slot.orbFallback.visible = false;
    if (slot.darkRimMesh) slot.darkRimMesh.visible = false;
    slot.mesh.scale.set(1, 1, 1);
    return true;
  }
  return false;
}

export function spawnUltimateGlbMesh(scene, ultId, x = 0, y = 2.6, z = -6, scale = 3.2, tintHex = null) {
  const key = resolveUltimateGlbKey(ultId);
  const tpl = _templates.get(key);
  if (!tpl || !scene) return null;
  const inst = tpl.clone(true);
  const effColor = (typeof tintHex === 'number' && tintHex > 0 && tintHex !== 0xffffff)
    ? tintHex
    : _defaultElementColor(key, false);
  if (tpl.userData.hasBakedTex) {
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material) {
        const m = ch.material.clone();
        m.side = THREE.DoubleSide;
        ch.material = m;
      }
    });
  } else {
    _bakeProceduralVertexGradient(inst, effColor, false);
  }
  inst.position.set(x, y, z);
  inst.scale.setScalar(scale);
  scene.add(inst);
  return inst;
}
