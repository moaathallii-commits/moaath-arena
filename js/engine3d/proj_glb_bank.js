// Infinite Evolution v5.8.5 - True sRGB->Linear PBR & Volume-Calibrated 85-Projectile Bank
import { THREE } from './three_bridge.js';
import { modelLoader } from './model_loader.js';
import { PROJ_EXACT_SPECS } from './proj_specs_85.js';

const AVAILABLE_GLBS = new Set(Object.keys(PROJ_EXACT_SPECS));
const DEG2RAD = Math.PI / 180;

const P3D_ALIAS = Object.freeze({
  p3d_01_ballistic_gold:  'proj_01_chrono_lance',
  p3d_02_sniper_rail:     'proj_10_railgun_slug',
  p3d_03_fire_phoenix:    'proj_04_phoenix_lance',
  p3d_04_cryo_crystal:    'proj_02_cryo_comet',
  p3d_05_volt_arc:        'proj_06_chain_lightning',
  p3d_06_acid_venom:      'proj_08_bio_acid',
  p3d_07_plasma_star:     'proj_03_plasma_saw',
  p3d_08_sonic_wave:      'proj_07_sonic_wave',
  p3d_09_void_crescent:   'proj_11_dark_crescent',
  p3d_10_omega_celestial: 'proj_12_immortal_blade',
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

const _templates = new Map();
const _loading = new Set();
const _warned = new Set();
let _preloadStarted = false;
const _stats = { total: AVAILABLE_GLBS.size, loaded: 0, failed: 0 };
if (typeof window !== 'undefined') window.__IE_PROJ_GLB_STATS = _stats;

export function getProjSpec(key) {
  return PROJ_EXACT_SPECS[key] || PROJ_EXACT_SPECS.proj_01_chrono_lance;
}

// Pure sRGB <-> HSL & exact sRGB->Linear conversion (immune to Three.js ColorManagement drift!)
function _hexToSrgbHsl(hex) {
  const r = ((hex >> 16) & 255) / 255;
  const g = ((hex >> 8) & 255) / 255;
  const b = (hex & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) * 0.5;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h, s, l };
}

function _srgbToLin(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function _hslSrgbToLinRgb(h, s, l) {
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [_srgbToLin(r), _srgbToLin(g), _srgbToLin(b)];
}

function _lerpRgb(a, b, t, out) {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
}

// Rich, deep, high-contrast procedural vertex coloring in TRUE Linear space
function _bakeProceduralVertexGradient(root, baseHex, isEnemy, spec) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const sz = new THREE.Vector3();
  const ctr = new THREE.Vector3();
  box.getSize(sz);
  box.getCenter(ctr);
  const zSpan = Math.max(0.01, sz.z);
  const ySpan = Math.max(0.01, sz.y);
  const maxR  = Math.max(0.05, Math.hypot(sz.x, sz.y, sz.z) * 0.5);

  const hsl = _hexToSrgbHsl(baseHex);
  const isRifling = spec?.m === 'rifling';
  const isSphere  = spec?.m === 'sphere';
  const isMagma   = Boolean(spec?.magma);

  // Rich sRGB palette converted cleanly to Linear (never burns to white!)
  const cDark = isMagma
    ? _hslSrgbToLinRgb(0.03, 0.72, 0.11)  // Charred dark volcanic crust
    : _hslSrgbToLinRgb(hsl.h, Math.min(1, Math.max(0.68, hsl.s)), 0.13);
  const cMid = isMagma
    ? _hslSrgbToLinRgb(0.05, 0.96, 0.44)  // Deep fiery orange-red
    : _hslSrgbToLinRgb(hsl.h, Math.min(1, Math.max(0.88, hsl.s)), isEnemy ? 0.44 : 0.40);
  const cHot = isMagma
    ? _hslSrgbToLinRgb(0.11, 1.00, 0.58)  // Molten gold-amber fissure core
    : _hslSrgbToLinRgb((hsl.h + 0.035) % 1, Math.min(1, Math.max(0.92, hsl.s)), isEnemy ? 0.58 : 0.55);
  const cBand = _hslSrgbToLinRgb((hsl.h + 0.06) % 1, Math.min(1, Math.max(0.88, hsl.s)), 0.64);

  const emRgb = _hslSrgbToLinRgb(hsl.h, Math.min(1, Math.max(0.90, hsl.s)), isEnemy ? 0.42 : 0.36);
  const emColor = new THREE.Color().setRGB(emRgb[0], emRgb[1], emRgb[2]);

  const tmp = [0, 0, 0];
  const v = new THREE.Vector3();

  root.traverse((ch) => {
    if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
    if (ch.userData.hasBakedTex) return;
    const geo = ch.geometry.clone();
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);

    // Precompute radial min/max for spheres/magma so deep cracks glow and outer crust is dark!
    let rMin = Infinity, rMax = 0;
    if (isSphere || isMagma) {
      const step = Math.max(1, Math.floor(pos.count / 320));
      for (let i = 0; i < pos.count; i += step) {
        v.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
        const r = v.distanceTo(ctr);
        if (r < rMin) rMin = r;
        if (r > rMax) rMax = r;
      }
      if (!isFinite(rMin) || rMax - rMin < 0.02) { rMin = 0; rMax = maxR; }
    }
    const rSpan = Math.max(0.02, rMax - rMin);

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
      if (isMagma || isSphere) {
        const rNorm = THREE.MathUtils.clamp((v.distanceTo(ctr) - rMin) / rSpan, 0, 1);
        const crackWave = 0.5 + 0.5 * Math.sin(v.x * 11.0 + v.y * 9.0) * Math.cos(v.z * 11.0 - v.y * 7.0);
        // Deep crevices (low rNorm) glow hot; outer ridges (high rNorm) stay dark rocky/metallic!
        const heat = THREE.MathUtils.clamp((1.0 - rNorm) * 0.72 + crackWave * 0.34, 0, 1);
        if (heat < 0.45) _lerpRgb(cDark, cMid, heat / 0.45, tmp);
        else _lerpRgb(cMid, cHot, (heat - 0.45) / 0.55, tmp);
      } else {
        const tZ = THREE.MathUtils.clamp((box.max.z - v.z) / zSpan, 0, 1);
        const tY = THREE.MathUtils.clamp((v.y - box.min.y) / ySpan, 0, 1);
        const t = THREE.MathUtils.clamp(tZ * 0.66 + tY * 0.34, 0, 1);
        if (t < 0.50) _lerpRgb(cDark, cMid, t / 0.50, tmp);
        else _lerpRgb(cMid, cHot, (t - 0.50) / 0.50, tmp);

        if (isRifling) {
          const ang = Math.atan2(v.y - ctr.y, v.x - ctr.x);
          const stripe = Math.pow(Math.abs(Math.sin(ang * 2.0 + tZ * 3.4)), 6.0);
          if (stripe > 0.10) _lerpRgb(tmp, cBand, stripe * 0.42, tmp);
        }
      }
      cols[i * 3]     = tmp[0];
      cols[i * 3 + 1] = tmp[1];
      cols[i * 3 + 2] = tmp[2];
    }

    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    if (!geo.attributes.normal) geo.computeVertexNormals();
    ch.geometry = geo;
    ch.material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      metalness: isMagma ? 0.18 : (isEnemy ? 0.25 : 0.30),
      roughness: isMagma ? 0.52 : 0.40,
      envMapIntensity: 0.42,
      emissive: emColor.clone(),
      emissiveIntensity: isMagma ? 0.34 : (isEnemy ? 0.28 : 0.16),
      side: THREE.DoubleSide,
    });
  });
}

function _normalizeTemplate(rawScene, key) {
  const spec = getProjSpec(key);
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  const clone = rawScene.clone(true);
  clone.updateMatrixWorld(true);

  const box0 = new THREE.Box3().setFromObject(clone);
  const c0 = new THREE.Vector3();
  box0.getCenter(c0);
  clone.position.set(-c0.x, -c0.y, -c0.z);
  pivot.add(clone);

  const euler = new THREE.Euler(
    (spec.rx || 0) * DEG2RAD,
    (spec.ry || 0) * DEG2RAD,
    (spec.rz || 0) * DEG2RAD,
    spec.ord || 'ZYX'
  );
  pivot.quaternion.setFromEuler(euler);
  pivot.updateMatrixWorld(true);

  const box1 = new THREE.Box3().setFromObject(pivot);
  const sz1 = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  box1.getSize(sz1);
  box1.getCenter(c1);

  const maxDim = Math.max(0.001, sz1.x, sz1.y, sz1.z);
  const baseScale = 1.0 / maxDim;

  const minTh = spec.th || 0;
  const nx = sz1.x * baseScale;
  const ny = sz1.y * baseScale;
  const nz = sz1.z * baseScale;
  const sx = (minTh > 0 && nx < minTh) ? baseScale * (minTh / Math.max(0.03, nx)) : baseScale;
  const sy = (minTh > 0 && ny < minTh) ? baseScale * (minTh / Math.max(0.03, ny)) : baseScale;
  const sz = (minTh > 0 && nz < minTh) ? baseScale * (minTh / Math.max(0.03, nz)) : baseScale;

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

  root.userData.hasBakedTex = hasTex && Boolean(spec.tex);
  root.userData.spec = spec;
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
    'oc_06_plasma', 'oc_std_02_falcon', 'oc_leg_03_omega_x', 'oc_myth_01_neon_twin', 'oc_myth_03_frost_storm', 'oc_myth_05_magma_dragon'
  ];
  for (const k of priority) _ensureLoaded(k);

  const rest = Array.from(AVAILABLE_GLBS).filter((k) => !priority.includes(k));
  const chunkSize = 10;
  for (let i = 0; i < rest.length; i += chunkSize) {
    const chunk = rest.slice(i, i + chunkSize);
    setTimeout(() => { for (const k of chunk) _ensureLoaded(k); }, 150 + Math.floor(i / chunkSize) * 120);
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
  const spec = getProjSpec(glbKey);
  if (!slot.glbHolder) {
    slot.glbHolder = new THREE.Group();
    slot.glbCache = Object.create(null);
    slot.mesh.add(slot.glbHolder);
  }

  const useTex = Boolean(tpl.userData.hasBakedTex);
  const effColor = spec.col || (typeof tintHex === 'number' && tintHex > 0 ? tintHex : (isEnemy ? 0xe11d48 : 0x0ea5e9));
  const cacheKey = useTex ? glbKey : `${glbKey}_${effColor.toString(16)}`;

  let inst = slot.glbCache[cacheKey];
  if (!inst) {
    inst = tpl.clone(true);
    if (useTex) {
      inst.traverse((ch) => {
        if (ch.isMesh && ch.material) {
          const m = ch.material.clone();
          m.side = THREE.DoubleSide;
          if ('envMapIntensity' in m) m.envMapIntensity = 0.65;
          if (m.emissive) m.emissiveIntensity = Math.max(0.22, m.emissiveIntensity || 0.22);
          ch.material = m;
        }
      });
    } else {
      _bakeProceduralVertexGradient(inst, effColor, isEnemy, spec);
    }
    slot.glbCache[cacheKey] = inst;
    slot.glbHolder.add(inst);
  }

  for (const k of Object.keys(slot.glbCache)) {
    slot.glbCache[k].visible = (k === cacheKey);
  }

  const sx = scaleVec ? scaleVec[0] : spec.cs;
  const sy = scaleVec ? scaleVec[1] : spec.cs;
  const sz = scaleVec ? scaleVec[2] : spec.cs;
  slot.glbHolder.scale.set(sx, sy, sz);
  slot._glbBaseScale = [sx, sy, sz];
  slot.glbHolder.rotation.set(0, 0, 0);
  slot.glbHolder.position.set(0, 0, 0);
  slot.glbHolder.visible = true;

  slot._glbKey = glbKey;
  slot._glbMotion = spec.m || 'fixed';
  slot._glbSpin = spec.sp || 0;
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

export function spawnUltimateGlbMesh(scene, ultId, x = 0, y = 2.6, z = -6, scale = null, tintHex = null) {
  const key = resolveUltimateGlbKey(ultId);
  const tpl = _templates.get(key);
  if (!tpl || !scene) return null;
  const spec = getProjSpec(key);
  const inst = tpl.clone(true);
  const effColor = spec.col || tintHex || 0xf59e0b;
  if (tpl.userData.hasBakedTex) {
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material) {
        const m = ch.material.clone();
        m.side = THREE.DoubleSide;
        ch.material = m;
      }
    });
  } else {
    _bakeProceduralVertexGradient(inst, effColor, false, spec);
  }
  inst.position.set(x, y, z);
  inst.scale.setScalar(scale || spec.cs || 2.6);
  scene.add(inst);
  return inst;
}
