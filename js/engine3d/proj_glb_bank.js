// Infinite Evolution v5.8.6 - Element-Aware 5-Level Pulsing Evolution + Audited 85-Projectile Bank
import { THREE } from './three_bridge.js';
import { modelLoader } from './model_loader.js';
import { PROJ_EXACT_SPECS } from './proj_specs_85.js';

const AVAILABLE_GLBS = new Set(Object.keys(PROJ_EXACT_SPECS));
const DEG2RAD = Math.PI / 180;

// 7 Elemental Palettes x 5 High-Contrast Pulsing Glow Colors (indexed via (sub + major*2) % 5)
// Guarantees EVERY consecutive 5-level evolution visibly shifts glow color while honoring element!
// v5.8.9 - 30-Stage Infinite Evolution Anti-Adjacency Palettes (10 High-Contrast Hues x 3 Geometric Eras = 30 Stages + Infinite)
// Strict Anti-Adjacency: NO consecutive stages share a similar hue (e.g., never yellow -> orange or blue -> cyan)

let _vfxTexCache = new Map();
function getVfxTex(name, wrap = false) {
  if (_vfxTexCache.has(name)) return _vfxTexCache.get(name);
  const url = String(name).startsWith('assets/') ? name : ('assets/vfx/' + name);
  const tex = new THREE.TextureLoader().load(url, undefined, undefined, () => {});
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  _vfxTexCache.set(name, tex);
  return tex;
}

// v5.9.6: HYBRID AAA PROJECTILE ENGINE — Crisp Original 2D WEBP + Multi-Layer Volumetric GLSL Shader
const HYBRID_2D_SPECS = Object.freeze({
  proj_03_plasma_saw: { path: 'assets/sprites/projectiles/proj_03_plasma_saw.webp', mode: 'disc', w: 1.82, h: 1.82, spin: 12.5, wake: false, lumKey: false },
  proj_05_void_vortex: { path: 'assets/sprites/projectiles/proj_05_void_vortex.webp', mode: 'disc', w: 1.85, h: 1.85, spin: 9.5, wake: false, lumKey: false },
  proj_11_dark_crescent: { path: 'assets/sprites/projectiles/proj_11_dark_crescent.webp', mode: 'disc', w: 1.92, h: 1.92, spin: 11.0, wake: false, lumKey: false },
  proj_myth_solar_saw: { path: 'assets/vfx/mythic/proj_myth_solar_saw.webp', mode: 'disc', w: 1.98, h: 1.98, spin: 13.5, wake: false, lumKey: false },
  proj_myth_quantum_orb: { path: 'assets/vfx/mythic/proj_myth_quantum_orb.webp', mode: 'disc', w: 1.82, h: 1.82, spin: 9.0, wake: false, lumKey: false },
  proj_myth_void_gravity: { path: 'assets/vfx/mythic/proj_myth_void_gravity.webp', mode: 'disc', w: 1.88, h: 1.88, spin: 8.5, wake: false, lumKey: false },
  proj_02_cryo_comet: { path: 'assets/sprites/projectiles/proj_02_cryo_comet.webp', mode: 'blade', w: 1.38, h: 2.22, spin: 0.0, wake: true, lumKey: false },
  proj_04_phoenix_lance: { path: 'assets/sprites/projectiles/proj_04_phoenix_lance.webp', mode: 'blade', w: 1.56, h: 2.38, spin: 0.0, wake: true, lumKey: false },
  proj_06_chain_lightning: { path: 'assets/sprites/projectiles/proj_06_chain_lightning.webp', mode: 'blade', w: 1.35, h: 2.32, spin: 0.0, wake: true, lumKey: false },
  proj_08_bio_acid: { path: 'assets/sprites/projectiles/proj_08_bio_acid.webp', mode: 'blade', w: 1.36, h: 2.08, spin: 0.0, wake: true, lumKey: false },
  proj_12_immortal_blade: { path: 'assets/sprites/projectiles/proj_12_immortal_blade.webp', mode: 'blade', w: 1.56, h: 2.35, spin: 0.0, wake: true, lumKey: false },
  proj_13_cryo_storm: { path: 'assets/sprites/projectiles/proj_13_cryo_storm.webp', mode: 'blade', w: 1.52, h: 2.32, spin: 0.0, wake: true, lumKey: false },
  proj_15_quantum_pulse: { path: 'assets/sprites/projectiles/proj_15_quantum_pulse.webp', mode: 'blade', w: 1.48, h: 2.18, spin: 0.0, wake: true, lumKey: false },
  proj_10_railgun_slug: { path: 'assets/sprites/projectiles/proj_10_railgun_slug.webp', mode: 'blade', w: 1.32, h: 2.85, spin: 0.0, wake: true, lumKey: false },
  proj_myth_frost_missile: { path: 'assets/vfx/mythic/proj_myth_frost_missile.webp', mode: 'blade', w: 1.56, h: 2.48, spin: 0.0, wake: true, lumKey: false },
  proj_myth_bio_plasma: { path: 'assets/vfx/mythic/proj_myth_bio_plasma.webp', mode: 'blade', w: 1.48, h: 2.34, spin: 0.0, wake: true, lumKey: false, rot90: true },
  proj_myth_cryo_lance: { path: 'assets/vfx/mythic/proj_myth_cryo_lance.webp', mode: 'blade', w: 1.42, h: 2.32, spin: 0.0, wake: true, lumKey: false },
  proj_myth_magma_slug: { path: 'assets/vfx/mythic/proj_myth_magma_slug.webp', mode: 'blade', w: 1.42, h: 2.28, spin: 0.0, wake: true, lumKey: false },
  proj_myth_volt_rail: { path: 'assets/vfx/mythic/proj_myth_volt_rail.webp', mode: 'blade', w: 1.38, h: 2.38, spin: 0.0, wake: true, lumKey: false },
  proj_myth_twin_arc: { path: 'assets/vfx/mythic/proj_myth_twin_arc.webp', mode: 'blade', w: 1.48, h: 2.26, spin: 0.0, wake: true, lumKey: false },
  proj_myth_neon_slicer: { path: 'assets/vfx/mythic/proj_myth_neon_slicer.webp', mode: 'blade', w: 1.58, h: 2.28, spin: 0.0, wake: true, lumKey: false },
  proj_myth_phoenix_blade: { path: 'assets/vfx/mythic/proj_myth_phoenix_blade.webp', mode: 'blade', w: 1.66, h: 2.38, spin: 0.0, wake: true, lumKey: false },
  proj_myth_volt_cluster: { path: 'assets/vfx/mythic/proj_myth_volt_cluster.webp', mode: 'blade', w: 1.44, h: 2.18, spin: 0.0, wake: true, lumKey: false },
});

export const ELEMENT_EVO_PALETTES = Object.freeze({
  fire:      [0xfacc15, 0x2563eb, 0xef4444, 0xf8fafc, 0x9333ea, 0x10b981, 0xf97316, 0x06b6d4, 0xec4899, 0xff2a55], // Gold->BlueFlame->Crimson->WhiteHot->MagmaViolet->SulfurGreen->VolcanicOrange->StarCyan->Magenta->BlackFlame
  cryo:      [0xf0f9ff, 0x1d4ed8, 0xa855f7, 0x22d3ee, 0xf43f5e, 0x34d399, 0x3b82f6, 0xfde047, 0xe879f9, 0x7dd3fc], // WhiteFrost->Sapphire->AuroraPurple->GlacialCyan->ArcticCrimson->MintIce->Cobalt->PaleGold->Orchid->BlackIce
  acid:      [0x4ade80, 0x9333ea, 0xfacc15, 0x06b6d4, 0xf43f5e, 0x059669, 0xecfccb, 0x2563eb, 0xd946ef, 0xa3e635], // NeonGreen->VenomPurple->SulfurYellow->BioCyan->MutagenRed->Emerald->RadioWhite->CobaltToxin->Fuchsia->BlackVenom
  volt:      [0x38bdf8, 0xfacc15, 0x4f46e5, 0xe879f9, 0xffffff, 0xef4444, 0x22c55e, 0x1d4ed8, 0xf59e0b, 0x7dd3fc], // ArcCyan->VoltGold->StormIndigo->PlasmaMagenta->SurgeWhite->OverdriveRed->IonGreen->DeepCobalt->AmberArc->DarkThunder
  plasma:    [0xf43f5e, 0x06b6d4, 0xfacc15, 0x7c3aed, 0x10b981, 0xffffff, 0xf97316, 0x2563eb, 0xec4899, 0xf0abfc], // LaserRose->IonCyan->SolarGold->RoyalViolet->Emerald->WhiteNova->ThermalOrange->DeepBlue->NeonPink->BlackSingularity
  void:      [0x8b5cf6, 0xfacc15, 0x06b6d4, 0xe11d48, 0xf8fafc, 0x4338ca, 0x22c55e, 0xec4899, 0xf59e0b, 0xc084fc], // AbyssViolet->AstralGold->RiftCyan->BloodEclipse->PhantomWhite->Indigo->ToxicRift->NebulaPink->SolarAmber->EventHorizon
  ballistic: [0xf59e0b, 0x0ea5e9, 0xef4444, 0xf1f5f9, 0x9333ea, 0x10b981, 0xec4899, 0x1d4ed8, 0xfde047, 0xfbbf24], // BrassGold->TacticalBlue->IncendiaryRed->TitaniumWhite->RailViolet->Emerald->TracerPink->CobaltSteel->SolarYellow->BlackTungsten
});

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

function _srgbToLin(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function _hexToLinRgb(hex) {
  return [
    _srgbToLin(((hex >> 16) & 255) / 255),
    _srgbToLin(((hex >> 8) & 255) / 255),
    _srgbToLin((hex & 255) / 255),
  ];
}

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

// Compute exact 5-level visual evolution parameters (contrasting elemental pulse + disciplined scale/spin)
export function resolveEvoVisualProfile(glbKey, evoMajor = 0, evoSub = 0, isEnemy = false, evoRank = null) {
  const spec = getProjSpec(glbKey);
  const el = spec.el || 'ballistic';
  const pal = ELEMENT_EVO_PALETTES[el] || ELEMENT_EVO_PALETTES.ballistic;

  if (isEnemy) {
    return {
      el,
      glowHex: spec.col || 0xff1e56,
      secHex: 0xfff3b0,
      rank: 0,
      era: 0,
      darkCore: false,
      isInfiniteMax: false,
      minInt: 0.42,
      maxInt: 0.85,
      pulseSpeed: 8.5,
      scaleMult: 1.0,
      spinMult: 1.0,
      metalness: 0.22,
      roughness: 0.34,
    };
  }

  let rank = 0;
  if (typeof evoRank === 'number' && Number.isFinite(evoRank) && evoRank > 0) {
    rank = Math.floor(evoRank);
  } else {
    const mj = Math.max(0, Math.floor(Number(evoMajor) || 0));
    const sb = Math.max(0, Math.floor(Number(evoSub) || 0));
    rank = mj === 0 ? 0 : (mj < 4 ? mj : 5 + sb);
  }

  const capped = Math.min(30, Math.max(0, rank));
  const era = capped === 0 ? 0 : (capped <= 10 ? 1 : (capped <= 20 ? 2 : 3));
  const stepInEra = capped === 0 ? 0 : ((capped - 1) % 10); // 0..9
  const palIdx = capped === 0 ? 0 : ((stepInEra + (era - 1) * 3) % pal.length);
  const secIdx = (palIdx + 4) % pal.length; // Always ~140-180 deg contrast on palette
  const glowHex = capped === 0 ? (spec.col || pal[0]) : pal[palIdx];
  const secHex = capped === 0 ? 0xffffff : pal[secIdx];
  const isInfiniteMax = rank >= 30;
  // Dark Core / Black Flame activates on every 10th peak stage (10, 20) AND all Era 3 stages (21..30+)
  const darkCore = (capped > 0 && capped % 10 === 0) || era >= 3;
  const isTex = Boolean(spec.tex);
  const texAtten = isTex ? 0.28 : 1.0; // v5.9.2: preserves crisp 85 painted GLB textures

  return {
    el,
    glowHex,
    secHex,
    rank: capped,
    era,
    darkCore,
    isInfiniteMax,
    minInt: (0.12 + capped * 0.010) * texAtten,
    maxInt: (0.34 + capped * 0.018) * texAtten,
    pulseSpeed: 5.0 + capped * 0.22,
    scaleMult: 1.0 + capped * 0.014, // Smooth monotonic growth up to 1.42x at EVO 30
    spinMult: 1.0 + capped * 0.022,
    metalness: spec.magma ? 0.20 : Math.min(0.50, 0.24 + capped * 0.008),
    roughness: spec.magma ? 0.46 : Math.max(0.20, 0.40 - capped * 0.006),
  };
}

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

  const cDark = isMagma
    ? _hslSrgbToLinRgb(0.03, 0.72, 0.11)
    : _hslSrgbToLinRgb(hsl.h, Math.min(1, Math.max(0.68, hsl.s)), 0.13);
  const cMid = isMagma
    ? _hslSrgbToLinRgb(0.05, 0.96, 0.44)
    : _hslSrgbToLinRgb(hsl.h, Math.min(1, Math.max(0.88, hsl.s)), isEnemy ? 0.44 : 0.40);
  const cHot = isMagma
    ? _hslSrgbToLinRgb(0.11, 1.00, 0.58)
    : _hslSrgbToLinRgb((hsl.h + 0.035) % 1, Math.min(1, Math.max(0.92, hsl.s)), isEnemy ? 0.58 : 0.54);
  const cBand = _hslSrgbToLinRgb((hsl.h + 0.06) % 1, Math.min(1, Math.max(0.88, hsl.s)), 0.62);

  const tmp = [0, 0, 0];
  const v = new THREE.Vector3();

  root.traverse((ch) => {
    if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
    if (ch.userData.hasBakedTex) return;
    const geo = ch.geometry.clone();
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);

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
      roughness: isMagma ? 0.50 : 0.40,
      envMapIntensity: 0.42,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0.20,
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

const COMBAT_ENEMY_GLB_KEYS = [
  'eproj_01_crimson_bolt', 'eproj_02_heli_rocket', 'eproj_03_heavy_shell', 'eproj_04_plasma_orb',
  'eproj_05_laser_needle', 'eproj_06_cryo_spike', 'eproj_07_mlrs_salvo', 'eproj_08_acid_glob',
  'eproj_09_magma_orb', 'eproj_10_rift_bolt',
  'ult_01_orbital_missile', 'ult_02_emp_generator', 'ult_03_railgun_lance',
  'ult_04_napalm_warhead', 'ult_05_tesla_coil_orb', 'ult_06_chrono_ring', 'ult_07_supernova_core'
];

/**
 * v5.9.8: Awaitable preloader for ALL 10 enemy projectile GLBs + commander ultimates + active loadout
 * Runs during stage/raid loading screen so Shot #1 is 100% AAA 3D GLB (ZERO legacy orange spheres!)
 */
export function preloadEnemyAndCombatGlbs(extraKeys = [], timeoutMs = 2600) {
  const allKeys = [...COMBAT_ENEMY_GLB_KEYS, ...(Array.isArray(extraKeys) ? extraKeys : [])];
  preloadSpecificGlbKeys(allKeys);
  const resolvedSet = new Set();
  for (const raw of allKeys) {
    if (!raw) continue;
    const k = String(raw).trim();
    const res = AVAILABLE_GLBS.has(k) ? k : (P3D_ALIAS[k] || ULT_GLB_MAP[k] || null);
    if (res && !HYBRID_2D_SPECS[res] && !SHOCKWAVE_KEYS.has(res)) resolvedSet.add(res);
  }
  const waitList = Array.from(resolvedSet);
  if (!waitList.length || waitList.every((k) => _templates.has(k))) return Promise.resolve();
  return new Promise((resolve) => {
    const start = performance.now();
    const iv = setInterval(() => {
      if (waitList.every((k) => _templates.has(k)) || (performance.now() - start) >= timeoutMs) {
        clearInterval(iv);
        resolve();
      }
    }, 45);
  });
}

export function isProjGlbReady(rawKey) {
  if (!rawKey) return true;
  const k = String(rawKey).trim();
  const resolved = AVAILABLE_GLBS.has(k) ? k : (P3D_ALIAS[k] || ULT_GLB_MAP[k] || null);
  // v5.9.6: Hybrid 2D/GLSL keys, Shockwaves, and non-GLB keys (lasers/flames/aliases) are INSTANTLY ready!
  if (!resolved) return true;
  if (SHOCKWAVE_KEYS.has(k) || SHOCKWAVE_KEYS.has(resolved) || Boolean(HYBRID_2D_SPECS[resolved])) return true;
  return _templates.has(resolved);
}

const SHOCKWAVE_KEYS = new Set([
  'proj_07_sonic_wave', 'p3d_08_sonic_wave',
  'oc_08_sonic', 'oc_std_07_emp_shield', 'oc_std_12_locomotive', 'oc_vip_10_sonic_throne'
]);

// v6.0.5: 5-Tier AAA Transparent Sonic Shockwave Textures (Every 5 Levels: Lv.1-5 -> Lv.21-30+!)
const SONIC_V605_PATHS = [
  'assets/sprites/sonic_waves_v605/sonic_wave_t1_pulse.webp',
  'assets/sprites/sonic_waves_v605/sonic_wave_t2_echo.webp',
  'assets/sprites/sonic_waves_v605/sonic_wave_t3_resonance.webp',
  'assets/sprites/sonic_waves_v605/sonic_wave_t4_mach.webp',
  'assets/sprites/sonic_waves_v605/sonic_wave_t5_sovereign.webp'
];
const _sonicV605TexCache = new Array(5).fill(null);
let _sonicV605GeoH = null;
let _sonicV605GeoV = null;
function _getSonicV605Tex(tierIdx = 0) {
  const idx = Math.max(0, Math.min(4, Math.floor(Number(tierIdx) || 0)));
  if (!_sonicV605TexCache[idx]) {
    const tex = new THREE.TextureLoader().load(SONIC_V605_PATHS[idx]);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    _sonicV605TexCache[idx] = tex;
  }
  return _sonicV605TexCache[idx];
}
function _ensureSonicV605Rig(rig, ud) {
  if (ud.sonicV605Grp) return ud.sonicV605Grp;
  if (!_sonicV605GeoH) {
    // Deeply curved wide horizontal crescent (bowing toward -Z = enemies!)
    _sonicV605GeoH = new THREE.PlaneGeometry(3.35, 2.75);
    _sonicV605GeoH.rotateX(-Math.PI / 2 + 0.18);
    _sonicV605GeoH.translate(0, 0.24, -0.35);
    // Angled volumetric cross-arc so the shockwave looks 3D & solid in FPV too!
    _sonicV605GeoV = new THREE.PlaneGeometry(3.15, 2.15);
    _sonicV605GeoV.rotateX(-Math.PI / 2 + 0.72);
    _sonicV605GeoV.translate(0, 0.56, -0.25);
  }
  const grp = new THREE.Group();
  const mainMat = new THREE.MeshBasicMaterial({
    map: _getSonicV605Tex(0), color: 0x38bdf8, transparent: true, opacity: 0.96,
    side: THREE.DoubleSide, depthWrite: false
  });
  const coreMat = new THREE.MeshBasicMaterial({
    map: _getSonicV605Tex(0), color: 0xffffff, transparent: true, opacity: 0.78,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const crossMat = new THREE.MeshBasicMaterial({
    map: _getSonicV605Tex(0), color: 0x67e8f9, transparent: true, opacity: 0.62,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const echoMat = new THREE.MeshBasicMaterial({
    map: _getSonicV605Tex(0), color: 0x818cf8, transparent: true, opacity: 0.52,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });

  const mainMesh = new THREE.Mesh(_sonicV605GeoH, mainMat); mainMesh.renderOrder = 21;
  const coreMesh = new THREE.Mesh(_sonicV605GeoH, coreMat); coreMesh.position.y = 0.03; coreMesh.scale.set(0.92, 1, 0.92); coreMesh.renderOrder = 22;
  const crossMesh = new THREE.Mesh(_sonicV605GeoV, crossMat); crossMesh.renderOrder = 20;
  const echoMesh = new THREE.Mesh(_sonicV605GeoH, echoMat); echoMesh.position.set(0, 0.10, 0.62); echoMesh.scale.set(0.84, 1, 0.84); echoMesh.renderOrder = 19;

  grp.add(echoMesh, crossMesh, mainMesh, coreMesh);
  grp.visible = false;
  rig.add(grp);
  ud.sonicV605Grp = grp;
  ud.sonicV605 = { mainMat, coreMat, crossMat, echoMat, mainMesh, coreMesh, crossMesh, echoMesh };
  return grp;
}

/**
 * v5.9.5: Unified 30-Stage Anti-Adjacency Visual Evolution for Continuous Lasers & Live Flamethrowers!
 * Era 0 (Lv.1-4): Native weapon color
 * Era 1 (EVO 1-9): 10-hue Anti-Adjacency cycle + growth
 * Era 2 (EVO 11-19): Dual-Tone Tempest (colA inner + contrasting colB outer)
 * Era 3 (EVO 21-30) & Peaks 10/20: Pitch-Black Core + Vivid Neon Rim!
 */
export function resolveBeamFlameEvo(el = 'plasma', baseColHex = 0xf43f5e, evoRank = 0) {
  const rank = Math.min(30, Math.max(0, Math.floor(Number(evoRank) || 0)));
  const normEl = (el === 'incendiary' || el === 'flame') ? 'fire'
    : (el === 'bio_acid' ? 'acid' : (el === 'laser' ? 'plasma' : (ELEMENT_EVO_PALETTES[el] ? el : 'plasma')));
  const pal = ELEMENT_EVO_PALETTES[normEl] || ELEMENT_EVO_PALETTES.plasma;
  const era = rank === 0 ? 0 : (rank <= 10 ? 1 : (rank <= 20 ? 2 : 3));
  // v5.9.8: Offset EVO 1 (rank=1) by +1 so Lv.5 IMMEDIATELY shifts color from Lv.1 native hue (e.g. Laser 07 Red -> Cyan)!
  const palIdx = rank === 0 ? 0 : (((rank % 10) + (era - 1) * 3) % pal.length);
  const secIdx = (palIdx + 4) % pal.length;
  const darkCore = (rank > 0 && rank % 10 === 0) || era >= 3;
  const colA = rank === 0 ? (baseColHex || pal[0]) : pal[palIdx];
  const colB = rank === 0 ? 0xffffff : pal[secIdx];
  return {
    rank, era, darkCore, isInfiniteMax: rank >= 30,
    colA, colB,
    widthMult: 1.0 + Math.min(0.48, rank * 0.016),
    scaleMult: 1.0 + Math.min(0.42, rank * 0.014)
  };
}
const EL_STYLE_ID = Object.freeze({ fire: 0.0, cryo: 1.0, acid: 2.0, volt: 3.0, plasma: 4.0, void: 5.0, ballistic: 6.0 });

// Shared O(1) animation clock for ALL AAA GLSL projectile envelopes & shockwaves
const _sharedTimeUniform = { value: 0.0 };
let _hybridTexWarmed = false;
export function tickProjGlbShaders(dt) {
  if (!_hybridTexWarmed) {
    _hybridTexWarmed = true;
    try {
      getVfxTex('vfx_sonic_crescent.webp', false);
      getVfxTex('vfx_shock_ring.webp', false);
      for (const k of Object.keys(HYBRID_2D_SPECS)) {
        if (HYBRID_2D_SPECS[k]?.path) getVfxTex(HYBRID_2D_SPECS[k].path, false);
      }
    } catch (_) {}
  }
  _sharedTimeUniform.value = (_sharedTimeUniform.value + Math.min(0.05, Math.max(0, dt || 0))) % 1000.0;
}

const _ENVELOPE_VERT = `
varying vec2 vUv;
varying vec3 vNormalV;
varying vec3 vViewPos;
void main() {
  vUv = uv;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  vNormalV = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPos;
}`;

const _ENVELOPE_FRAG = `
  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uStyle;
  uniform float uIntensity;
  uniform float uPhase;
  uniform float uIsDark;
  uniform float uRimOnly;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewPos;

  void main() {
    float spd = (uStyle > 2.5 && uStyle < 3.5) ? 3.2 : ((uStyle < 0.5) ? 2.3 : 1.7);
    float scrollV = fract(vUv.y * 1.15 - uTime * spd + uPhase * 0.15);
    float swayU = sin(vUv.y * 7.5 - uTime * (spd * 2.1) + uPhase) * 0.042;
    vec3 s1 = texture2D(uTex, vec2(clamp(vUv.x + swayU, 0.01, 0.99), scrollV)).rgb;
    vec3 s2 = texture2D(uTex, vec2(clamp(1.0 - vUv.x - swayU * 0.65, 0.01, 0.99), fract(vUv.y * 1.6 - uTime * (spd * 1.45) + uPhase * 0.37))).rgb;
    float texMask = clamp(max(s1.r, max(s1.g, s1.b)) * 0.78 + max(s2.r, max(s2.g, s2.b)) * 0.42, 0.0, 1.0);
    float sharp = smoothstep(0.14, 0.64, texMask);
    float longitudinal = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float ndv = abs(dot(normalize(vNormalV), normalize(vViewPos)));
    float rim = smoothstep(0.20, 0.88, pow(1.0 - ndv, 2.25));
    float viewMask = (uRimOnly > 0.5) ? rim : smoothstep(0.03, 0.34, sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265));
    float alphaMask = sharp * longitudinal * viewMask;
    if (alphaMask < 0.02) discard;

    if (uIsDark > 0.5) {
      // v5.9.4: True Pitch-Black Flame Core + Crisp Neon Edge (zero white bloom blowout!)
      float rimEdge = smoothstep(0.16, 0.46, texMask) * (1.0 - smoothstep(0.46, 0.80, texMask));
      vec3 edgeCol = mix(uColorA, uColorB, clamp(vUv.y, 0.0, 1.0));
      vec3 col = mix(vec3(0.012, 0.008, 0.024), edgeCol * 1.04, clamp(rimEdge * 2.45, 0.0, 1.0));
      gl_FragColor = vec4(col, clamp(alphaMask * uIntensity * 0.90, 0.0, 0.90));
    } else {
      float hotCore = smoothstep(0.66, 0.96, texMask) * smoothstep(0.72, 0.10, vUv.y);
      vec3 col = mix(uColorA, uColorB, clamp(vUv.y * 0.72 + (1.0 - max(s1.r, max(s1.g, s1.b))) * 0.28, 0.0, 1.0)) * 0.90
        + mix(uColorA, vec3(1.0, 0.98, 0.92), 0.40) * hotCore * 0.22;
      gl_FragColor = vec4(clamp(col, 0.0, 0.94), clamp(alphaMask * uIntensity * 0.86, 0.0, 0.78));
    }
  }`;

const _SHOCK_FRAG = `
  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uIsDark;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    float pulse = 0.88 + 0.12 * sin(uTime * 11.0 + vUv.x * 8.0);
    vec3 s = texture2D(uTex, vUv).rgb;
    float lum = max(s.r, max(s.g, s.b));
    float sharp = smoothstep(0.12, 0.62, lum);
    if (sharp < 0.025) discard;
    if (uIsDark > 0.5) {
      float edge = smoothstep(0.12, 0.40, lum) * (1.0 - smoothstep(0.44, 0.82, lum));
      vec3 rimCol = mix(uColorA, uColorB, vUv.y) * 1.08;
      gl_FragColor = vec4(mix(vec3(0.015, 0.008, 0.03), rimCol, clamp(edge * 2.55, 0.0, 1.0)), clamp(sharp * 0.92, 0.0, 0.92));
    } else {
      vec3 col = mix(uColorB, uColorA, clamp(lum * 1.12, 0.0, 1.0)) * 0.96 + vec3(1.0) * smoothstep(0.72, 0.98, lum) * 0.24;
      gl_FragColor = vec4(clamp(col * pulse, 0.0, 0.96), clamp(sharp * uIntensity * 0.90, 0.0, 0.86));
    }
  }`;

let _envInnerGeo = null;
let _envOuterGeo = null;
let _envCollarGeo = null;
let _enemyBeaconGeo = null;
let _enemyCoreGeo = null;
let _shockArcGeo1 = null;
let _shockArcGeo2 = null;
let _hybridDiscGeo = null;
let _hybridBladeGeo = null;
let _hybridHaloGeo = null;

const _HYBRID_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const _HYBRID_SPRITE_FRAG = `
  uniform sampler2D uTex;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uEvoBlend;
  uniform float uIsDark;
  uniform float uLumKey;
  uniform float uRot90;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    vec2 sampleUv = (uRot90 > 0.5) ? vec2(vUv.y, 1.0 - vUv.x) : vUv;
    vec4 tex = texture2D(uTex, sampleUv);
    float lum = max(tex.r, max(tex.g, tex.b));
    float bgMask = (uLumKey > 0.5) ? smoothstep(0.07, 0.22, lum) : 1.0;
    float alpha = tex.a * bgMask;
    if (alpha < 0.04) discard;

    float pulse = 0.92 + 0.08 * sin(uTime * 11.0 + vUv.y * 6.0);
    if (uIsDark > 0.5) {
      // v5.9.8: True AAA Black-Core (blazing neon edges + crisp obsidian inner core band — ZERO muddy black blobs!)
      float obsidianCore = smoothstep(0.38, 0.58, lum) * (1.0 - smoothstep(0.74, 0.92, lum));
      vec3 neonEdge = mix(uColorA, uColorB, clamp(sampleUv.y * 0.65 + lum * 0.35, 0.0, 1.0)) * 1.28;
      vec3 hotTip = mix(neonEdge, vec3(1.0, 0.98, 0.95), 0.58) * smoothstep(0.78, 0.98, lum);
      vec3 col = mix(neonEdge, vec3(0.03, 0.015, 0.06), obsidianCore * 0.84) + hotTip * 0.40;
      gl_FragColor = vec4(clamp(col * pulse, 0.0, 1.0), clamp(alpha * 0.98, 0.0, 0.98));
    } else {
      vec3 evoTint = mix(uColorB, uColorA, clamp(lum * 1.15, 0.0, 1.0));
      vec3 baseCol = mix(tex.rgb * 1.18, tex.rgb * 0.52 + evoTint * (0.56 + lum * 0.42), uEvoBlend);
      baseCol += vec3(1.0, 0.98, 0.94) * smoothstep(0.80, 0.99, lum) * 0.24;
      gl_FragColor = vec4(clamp(baseCol * pulse * uIntensity, 0.0, 1.0), clamp(alpha * 0.98, 0.0, 0.98));
    }
  }`;

function _buildCrossedBladeGeo() {
  // 2 perpendicular longitudinal planes (horizontal + oblique vertical) -> volumetric from top, garage & FPV!
  const pos = [];
  const uv = [];
  const idx = [];
  const tilt = 0.20;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  pos.push(
    -0.5, -0.5 * st,  0.5 * ct,
     0.5, -0.5 * st,  0.5 * ct,
     0.5,  0.5 * st, -0.5 * ct,
    -0.5,  0.5 * st, -0.5 * ct
  );
  uv.push(0, 0,  1, 0,  1, 1,  0, 1);
  idx.push(0, 1, 2, 0, 2, 3);
  pos.push(
    0, -0.36,  0.5,
    0,  0.36,  0.5,
    0,  0.36, -0.5,
    0, -0.36, -0.5
  );
  uv.push(0, 0,  1, 0,  1, 1,  0, 1);
  idx.push(4, 5, 6, 4, 6, 7);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function _makeHybridMat(isDark = false) {
  return new THREE.ShaderMaterial({
    vertexShader: _HYBRID_VERT,
    fragmentShader: _HYBRID_SPRITE_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTex: { value: getVfxTex('vfx_plasma_flow.webp', false) },
      uTime: _sharedTimeUniform,
      uIntensity: { value: 1.0 },
      uEvoBlend: { value: 0.0 },
      uIsDark: { value: isDark ? 1.0 : 0.0 },
      uLumKey: { value: 0.0 },
      uRot90: { value: 0.0 },
      uColorA: { value: new THREE.Color(0x38bdf8) },
      uColorB: { value: new THREE.Color(0xffffff) },
    }
  });
}

function _buildStarFinsGeo(width, zFront, zBack) {
  // 3 longitudinal planes at 0 / 60 / 120 deg around Z axis:
  // v=0 at zFront (-Z nose attach = bright flame base), v=1 at zBack (+Z tail = jagged tips flowing backward!)
  const pos = [];
  const norm = [];
  const uv = [];
  const idx = [];
  const halfW = width * 0.5;
  const angles = [0, Math.PI / 3, (2 * Math.PI) / 3];
  for (let k = 0; k < angles.length; k++) {
    const c = Math.cos(angles[k]), s = Math.sin(angles[k]);
    const nx = -s, ny = c;
    const base = k * 4;
    pos.push(
      -halfW * c, -halfW * s, zBack,
       halfW * c,  halfW * s, zBack,
       halfW * c,  halfW * s, zFront,
      -halfW * c, -halfW * s, zFront
    );
    for (let j = 0; j < 4; j++) norm.push(nx, ny, 0);
    uv.push(0, 1,  1, 1,  1, 0,  0, 0);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function _ensureAaaGeos() {
  if (!_envInnerGeo) {
    // v5.9.3: 3-Plane Crossed Elemental Wake Fins (trails cleanly behind the 3D painted GLB!)
    _envInnerGeo = _buildStarFinsGeo(1.08, -0.32, 2.05);
    _envOuterGeo = _buildStarFinsGeo(1.52, -0.45, 2.65);

    // Forward aerodynamic Mach Shock Collar for Era 2-3 (EVO 11-30+)
    _envCollarGeo = new THREE.CylinderGeometry(0.28, 0.92, 0.92, 16, 1, true);
    _envCollarGeo.rotateX(-Math.PI / 2);
    _envCollarGeo.translate(0, 0, 0.12);

    // v5.9.3: Sleek Dodge-First Enemy Halo (reveals 3D eproj_*.glb without blinding white blobs!)
    _enemyBeaconGeo = new THREE.SphereGeometry(0.46, 12, 10);
    _enemyCoreGeo = new THREE.SphereGeometry(0.13, 8, 8);

    // v5.9.4: Oblique-tilted Symmetrical Forward-Pointing Energy Crescent Blades (crisp in Hangar & Chase!)
    _shockArcGeo1 = new THREE.PlaneGeometry(2.90, 2.10);
    _shockArcGeo1.rotateX(-Math.PI / 2 + 0.16);
    _shockArcGeo1.translate(0, 0.14, -0.25);

    _shockArcGeo2 = new THREE.PlaneGeometry(3.40, 2.40);
    _shockArcGeo2.rotateX(-Math.PI / 2 + 0.16);
    _shockArcGeo2.translate(0, 0.26, -0.52);

    // v5.9.6: Hybrid AAA 2D WEBP + Volumetric GLSL Geometries
    _hybridDiscGeo = new THREE.PlaneGeometry(1.0, 1.0);
    _hybridBladeGeo = _buildCrossedBladeGeo();
    _hybridHaloGeo = new THREE.PlaneGeometry(1.32, 1.32);
  }
}

function _makeEnvMat(isDark) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: getVfxTex('vfx_flame_streak.webp', true) },
      uTime: _sharedTimeUniform,
      uStyle: { value: 0.0 },
      uIntensity: { value: 0.72 },
      uPhase: { value: Math.random() * 6.28 },
      uIsDark: { value: isDark ? 1.0 : 0.0 },
      uRimOnly: { value: 1.0 },
      uColorA: { value: new THREE.Color(0x38bdf8) },
      uColorB: { value: new THREE.Color(0xffffff) },
    },
    vertexShader: _ENVELOPE_VERT,
    fragmentShader: _ENVELOPE_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isDark ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
}

function _makeShockMat(isDark) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: getVfxTex('vfx_sonic_crescent.webp', false) },
      uTime: _sharedTimeUniform,
      uIntensity: { value: 1.0 },
      uIsDark: { value: isDark ? 1.0 : 0.0 },
      uColorA: { value: new THREE.Color(0x38bdf8) },
      uColorB: { value: new THREE.Color(0xffffff) },
    },
    vertexShader: _ENVELOPE_VERT,
    fragmentShader: _SHOCK_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isDark ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
}

function _syncSlotEvoRig(slot, evoProf, isEnemy, sx, sy, sz, glbKey = '') {
  _ensureAaaGeos();
  let rig = slot._glbEvoRig;
  if (!rig) {
    rig = new THREE.Group();
    const matAdd1 = _makeEnvMat(false);
    matAdd1.uniforms.uTex = { value: getVfxTex('vfx_flame_streak.webp', true) };
    const matAdd2 = _makeEnvMat(false);
    matAdd2.uniforms.uTex = { value: getVfxTex('vfx_flame_streak.webp', true) };
    const matDark = _makeEnvMat(true);
    matDark.uniforms.uTex = { value: getVfxTex('vfx_flame_streak.webp', true) };
    const matCollar = _makeEnvMat(false);

    const innerAdd = new THREE.Mesh(_envInnerGeo, matAdd1);
    const innerDark = new THREE.Mesh(_envInnerGeo, matDark);
    const outerAdd = new THREE.Mesh(_envOuterGeo, matAdd2);
    const collarMesh = new THREE.Mesh(_envCollarGeo, matCollar);

    const enemyShellMat = _makeEnvMat(false);
    const enemyShell = new THREE.Mesh(_enemyBeaconGeo, enemyShellMat);
    const enemyCoreMat = new THREE.MeshBasicMaterial({ color: 0xfffde7, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
    const enemyCore = new THREE.Mesh(_enemyCoreGeo, enemyCoreMat);
    enemyCore.position.set(0, 0.06, -0.22);

    const shockMat1 = _makeShockMat(false);
    const shockMat2 = _makeShockMat(false);
    const shockDarkMat = _makeShockMat(true);
    const shock1 = new THREE.Mesh(_shockArcGeo1, shockMat1);
    const shock2 = new THREE.Mesh(_shockArcGeo2, shockMat2);
    const shockDark = new THREE.Mesh(_shockArcGeo1, shockDarkMat);
    shockDark.scale.setScalar(0.84);

    // v5.9.6: Hybrid AAA 2D WEBP + GLSL Sub-Rig (Spinning Disc + Crossed Blade + Aura Halo)
    const hybridPivot = new THREE.Group();
    const hybridMat = _makeHybridMat(false);
    const hybridDisc = new THREE.Mesh(_hybridDiscGeo, hybridMat);
    hybridDisc.renderOrder = 14;
    const hybridBlade = new THREE.Mesh(_hybridBladeGeo, hybridMat);
    hybridBlade.renderOrder = 14;
    const hybridHaloMat = new THREE.MeshBasicMaterial({
      map: getVfxTex('vfx_shock_ring.webp', false),
      color: 0x38bdf8, transparent: true, opacity: 0.72,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    const hybridHalo = new THREE.Mesh(_hybridHaloGeo, hybridHaloMat);
    hybridHalo.position.z = -0.04;
    hybridHalo.renderOrder = 13;
    hybridPivot.add(hybridDisc, hybridHalo);
    hybridPivot.rotation.x = -Math.PI / 2 + 0.24;
    hybridPivot.visible = false;
    hybridBlade.visible = false;

    rig.add(innerAdd, innerDark, outerAdd, collarMesh, enemyShell, enemyCore, shock1, shock2, shockDark, hybridPivot, hybridBlade);
    rig.userData = {
      innerAdd, matAdd1, innerDark, matDark, outerAdd, matAdd2, collarMesh, matCollar,
      enemyShell, enemyShellMat, enemyCore, enemyCoreMat,
      shock1, shockMat1, shock2, shockMat2, shockDark, shockDarkMat,
      hybridPivot, hybridDisc, hybridBlade, hybridMat, hybridHalo, hybridHaloMat,
      isEnemy: false, isShock: false, isHybrid: false, hybridSpin: 0, rank: 0, baseAvgS: 1,
    };
    slot._glbEvoRig = rig;
    slot.mesh.add(rig);
  }

  const ud = rig.userData;
  const avgS = Math.max(0.68, Math.min(1.48, (sx + sy + sz) / 3)); // v5.9.5: prevents Lv.150 Mythic glare blowout
  const isShock = !isEnemy && SHOCKWAVE_KEYS.has(glbKey);
  ud.isEnemy = Boolean(isEnemy);
  ud.isShock = isShock;
  ud.rank = evoProf?.rank || 0;
  ud.baseAvgS = avgS;

  // Hide all sub-parts first, then enable exact active set
  ud.innerAdd.visible = false;
  ud.innerDark.visible = false;
  ud.outerAdd.visible = false;
  ud.collarMesh.visible = false;
  ud.enemyShell.visible = false;
  ud.enemyCore.visible = false;
  ud.shock1.visible = false; if (ud.sonicV605Grp) ud.sonicV605Grp.visible = false;
  ud.shock2.visible = false;
  ud.shockDark.visible = false;
  if (ud.hybridPivot) ud.hybridPivot.visible = false;
  if (ud.hybridBlade) ud.hybridBlade.visible = false;
  ud.isHybrid = false;
  ud.hybridSpin = 0;

  if (isEnemy) {
    // v6.0.1: Eliminate flat pink ping-pong balls & red rectangular cards!
    // When the real 3D eproj_*.glb is visible, reveal its sculpted 3D geometry directly with ONLY a sleek
    // bright core spark & thin rim accent tinted to the current biome's high-contrast palette!
    const eCol = (typeof slot.colorHex === 'number' && slot.colorHex > 0) ? slot.colorHex : 0xff1e56;
    const hasGlbNow = Boolean(slot.glbHolder && slot.glbHolder.visible);
    ud.enemyShell.visible = !hasGlbNow;
    ud.enemyCore.visible = true;
    ud.innerAdd.visible = !hasGlbNow;
    if (!hasGlbNow) {
      ud.enemyShellMat.uniforms.uTex.value = getVfxTex('vfx_plasma_flow.webp', true);
      ud.enemyShellMat.uniforms.uRimOnly.value = 1.0;
      ud.enemyShellMat.uniforms.uStyle.value = 4.0;
      ud.enemyShellMat.uniforms.uColorA.value.setHex(eCol);
      ud.enemyShellMat.uniforms.uColorB.value.setHex(0xfef08a);
      ud.enemyShellMat.uniforms.uIntensity.value = 0.65;
      ud.enemyShell.scale.set(0.46, 0.46, 0.88);
      ud.matAdd1.uniforms.uTex.value = getVfxTex('vfx_flame_streak.webp', true);
      ud.matAdd1.uniforms.uRimOnly.value = 0.0;
      ud.matAdd1.uniforms.uStyle.value = 0.0;
      ud.matAdd1.uniforms.uColorA.value.setHex(eCol);
      ud.matAdd1.uniforms.uColorB.value.setHex(0xffffff);
      ud.matAdd1.uniforms.uIntensity.value = 0.55;
      ud.innerAdd.scale.set(0.28, 0.28, 0.72);
    }
    ud.enemyCoreMat.color.setHex(0xfffde7);
    ud.enemyCoreMat.opacity = hasGlbNow ? 0.55 : 0.90;
    ud.enemyCore.scale.setScalar(hasGlbNow ? 0.72 : 1.05);
    rig.scale.setScalar(avgS * 0.88);
    rig.visible = true;
    return;
  }

  const rank = evoProf?.rank || 0;
  const era = evoProf?.era || 0;
  const darkCore = Boolean(evoProf?.darkCore);
  const styleId = EL_STYLE_ID[evoProf?.el || 'ballistic'] ?? 0.0;
  
  const el = evoProf?.el || 'ballistic';
  let texUse = getVfxTex('vfx_flame_streak.webp', true);
  if (el === 'cryo') texUse = getVfxTex('vfx_frost_aura.webp', true);
  else if (el === 'acid') texUse = getVfxTex('vfx_acid_splash.webp', true);
  else if (el === 'volt') texUse = getVfxTex('vfx_volt_arc.webp', true);
  else if (el === 'plasma') texUse = getVfxTex('vfx_plasma_flow.webp', true);
  else if (el === 'sonic' || isShock) texUse = getVfxTex('vfx_sonic_crescent.webp', false);

  // v5.9.3: Crossed Star Fins use uRimOnly=0.0 so painted fire/frost/acid/volt/plasma tongues blaze across EVERY stage!
  if (ud.matAdd1 && ud.matAdd1.uniforms.uTex) { ud.matAdd1.uniforms.uTex.value = texUse; ud.matAdd1.uniforms.uRimOnly.value = 0.0; }
  if (ud.matAdd2 && ud.matAdd2.uniforms.uTex) { ud.matAdd2.uniforms.uTex.value = texUse; ud.matAdd2.uniforms.uRimOnly.value = 0.0; }
  if (ud.matDark && ud.matDark.uniforms.uTex) { ud.matDark.uniforms.uTex.value = texUse; ud.matDark.uniforms.uRimOnly.value = 0.0; }
  if (ud.matCollar && ud.matCollar.uniforms.uTex) { ud.matCollar.uniforms.uTex.value = texUse; ud.matCollar.uniforms.uRimOnly.value = 0.0; }

  const colA = evoProf?.glowHex || 0x38bdf8;
  const colB = evoProf?.isInfiniteMax ? 0xfef08a : (evoProf?.secHex || 0xffffff);

  if (isShock) {
    // v6.0.5: 5-Tier AAA Volumetric Sonic Shockwave Crescents (Distinct new form EVERY 5 Levels!)
    // Lv.1-5 (rank 0) -> T1 | Lv.6-10 (rank 1) -> T2 | Lv.11-15 (rank 2) -> T3 | Lv.16-20 (rank 3) -> T4 | Lv.21+ (rank >=4) -> T5
    const tierIdx = Math.max(0, Math.min(4, Math.floor(Number(rank) || 0)));
    const sGrp = _ensureSonicV605Rig(rig, ud);
    const S = ud.sonicV605;
    const tex = _getSonicV605Tex(tierIdx);
    if (S.mainMat.map !== tex) {
      S.mainMat.map = tex; S.mainMat.needsUpdate = true;
      S.coreMat.map = tex; S.coreMat.needsUpdate = true;
      S.crossMat.map = tex; S.crossMat.needsUpdate = true;
      S.echoMat.map = tex; S.echoMat.needsUpdate = true;
    }
    const SONIC_TIER_PALS = [
      [0x38bdf8, 0xe0f2fe], // T1 Lv.1-5:   Cyan Sonic Pulse
      [0x06b6d4, 0x67e8f9], // T2 Lv.6-10:  Turquoise Dual Echo
      [0x6366f1, 0x38bdf8], // T3 Lv.11-15: Indigo-Volt Triple Resonance
      [0xd946ef, 0xfef08a], // T4 Lv.16-20: Magenta-Gold Supersonic Mach Blade
      [0xfacc15, 0x22d3ee]  // T5 Lv.21+:   Sovereign Gold-Cyan Cataclysm
    ];
    const [palA, palB] = rank >= 5 ? [colA, colB] : SONIC_TIER_PALS[tierIdx];
    S.mainMat.color.setHex(palA);
    S.crossMat.color.setHex(palA);
    S.echoMat.color.setHex(palB);
    S.coreMat.opacity = 0.72 + tierIdx * 0.05;
    S.echoMesh.visible = tierIdx >= 2;
    const evoBoost = 1.0 + tierIdx * 0.075 + Math.min(0.18, Math.max(0, rank - 4) * 0.01);
    sGrp.visible = true;
    ud.shock1.visible = false;
    ud.shock2.visible = false;
    ud.shockDark.visible = false;
    rig.scale.setScalar(avgS * 1.12 * evoBoost);
    rig.visible = true;
    return;
  }

  // v5.9.6: HYBRID AAA 2D WEBP + GLSL RENDERING PATH for Energy Saws, Blades, Orbs, Lightning, Cryo & Acid!
  const hySpec = !isEnemy ? HYBRID_2D_SPECS[glbKey] : null;
  if (hySpec && ud.hybridMat) {
    ud.isHybrid = true;
    ud.hybridSpin = hySpec.spin || 0;
    const hTex = getVfxTex(hySpec.path, false);
    ud.hybridMat.uniforms.uTex.value = hTex;
    ud.hybridMat.uniforms.uColorA.value.setHex(colA);
    ud.hybridMat.uniforms.uColorB.value.setHex(colB);
    ud.hybridMat.uniforms.uIsDark.value = darkCore ? 1.0 : 0.0;
    ud.hybridMat.uniforms.uLumKey.value = hySpec.lumKey ? 1.0 : 0.0;
    if (ud.hybridMat.uniforms.uRot90) ud.hybridMat.uniforms.uRot90.value = hySpec.rot90 ? 1.0 : 0.0;
    ud.hybridMat.uniforms.uEvoBlend.value = rank === 0 ? 0.0 : (era === 1 ? 0.56 : 0.74);
    ud.hybridMat.uniforms.uIntensity.value = rank === 0 ? 1.04 : 1.08;

    const evoGrow = 1.0 + Math.min(0.32, rank * 0.010);
    if (hySpec.mode === 'disc') {
      ud.hybridPivot.visible = true;
      ud.hybridDisc.scale.set(hySpec.w * evoGrow * 1.12, hySpec.h * evoGrow * 1.12, 1);
      ud.hybridHalo.visible = true;
      ud.hybridHalo.scale.set(hySpec.w * evoGrow * 1.30, hySpec.h * evoGrow * 1.30, 1);
      ud.hybridHaloMat.color.setHex(darkCore ? colB : colA);
      ud.hybridHaloMat.opacity = darkCore ? 0.78 : (rank === 0 ? 0.48 : 0.68);
      // Spinning discs look RAZOR SHARP without longitudinal rocket fins piercing them!
      rig.scale.setScalar(Math.max(0.92, avgS * 1.08));
      rig.visible = true;
      return;
    } else {
      ud.hybridBlade.visible = true;
      ud.hybridBlade.scale.set(hySpec.w * evoGrow * 1.12, hySpec.w * evoGrow * 1.12, hySpec.h * evoGrow * 1.12);
      // Fall through below to attach sleek trailing elemental wake fins behind the razor blade!
    }
  }

  // v5.9.4: Crisp 30-Stage AAA Elemental Wake (Bloom-Safe at Lv.150 — ZERO white screen glare!)
  const isVoidDark = (el === 'void' || glbKey.includes('dark_crescent'));
  const tailLen = rank === 0 ? 0.68 : Math.min(1.75, 0.90 + rank * 0.030);
  const sheathW = rank === 0 ? 0.72 : Math.min(1.16, 0.88 + era * 0.09 + (rank % 10) * 0.012);

  if (darkCore) {
    // Era 3 / Peak 10, 20, 21..30+: Pitch-Black Obsidian Flame Core + Controlled Neon Outer Fins + Mach Collar!
    ud.innerDark.visible = true;
    ud.matDark.uniforms.uStyle.value = styleId;
    ud.matDark.uniforms.uColorA.value.setHex(colA);
    ud.matDark.uniforms.uColorB.value.setHex(colB);
    ud.matDark.uniforms.uIntensity.value = 0.94;
    ud.innerDark.scale.set(sheathW * 0.98, sheathW * 0.98, tailLen * 0.98);

    ud.outerAdd.visible = true;
    ud.matAdd2.uniforms.uStyle.value = styleId;
    ud.matAdd2.uniforms.uColorA.value.setHex(colA);
    ud.matAdd2.uniforms.uColorB.value.setHex(colB);
    ud.matAdd2.uniforms.uIntensity.value = 0.66;
    ud.outerAdd.scale.set(sheathW * 1.16, sheathW * 1.16, tailLen * 1.10);

    ud.collarMesh.visible = true;
    ud.matCollar.uniforms.uStyle.value = styleId;
    ud.matCollar.uniforms.uColorA.value.setHex(colB);
    ud.matCollar.uniforms.uColorB.value.setHex(0xffffff);
    ud.matCollar.uniforms.uIntensity.value = evoProf?.isInfiniteMax ? 0.76 : (era >= 3 ? 0.64 : 0.56);
    ud.collarMesh.scale.setScalar(Math.min(1.18, 0.88 + Math.max(0, rank - 10) * 0.015));
  } else {
    ud.innerAdd.visible = true;
    ud.matAdd1.uniforms.uStyle.value = styleId;
    ud.matAdd1.uniforms.uColorA.value.setHex(isVoidDark ? 0xd946ef : colA);
    ud.matAdd1.uniforms.uColorB.value.setHex(rank === 0 ? (isVoidDark ? 0x38bdf8 : 0xffffff) : colB);
    ud.matAdd1.uniforms.uIntensity.value = rank === 0 ? (isVoidDark ? 0.78 : 0.46) : (0.64 + (rank % 10) * 0.020);
    ud.innerAdd.scale.set(sheathW, sheathW, tailLen);

    if (era >= 2) {
      ud.outerAdd.visible = true;
      ud.matAdd2.uniforms.uStyle.value = styleId;
      ud.matAdd2.uniforms.uColorA.value.setHex(colB);
      ud.matAdd2.uniforms.uColorB.value.setHex(colA);
      ud.matAdd2.uniforms.uIntensity.value = 0.62 + ((rank - 10) * 0.018);
      ud.outerAdd.scale.set(sheathW * 1.12, sheathW * 1.12, tailLen * 1.08);

      ud.collarMesh.visible = true;
      ud.matCollar.uniforms.uStyle.value = styleId;
      ud.matCollar.uniforms.uColorA.value.setHex(colA);
      ud.matCollar.uniforms.uColorB.value.setHex(colB);
      ud.matCollar.uniforms.uIntensity.value = 0.54;
      ud.collarMesh.scale.setScalar(Math.min(1.06, 0.84 + (rank - 10) * 0.014));
    }
  }

  rig.scale.setScalar(avgS);
  rig.rotation.set(0, 0, 0);
  rig.visible = true;
}

export function preloadProjectileGlbs() {
  // Safe enemy/boss projectile preload is handled via AVAILABLE_GLBS Set below.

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

export function mountPooledProjGlb(slot, glbKey, tintHex = null, scaleVec = null, isEnemy = false, evoOpts = null) {
  // v5.9.6: Route Sonic Shockwaves & 21 Hybrid Energy/Blade/Saw/Orb keys directly to Crisp 2D WEBP + GLSL!
  if (!isEnemy && (SHOCKWAVE_KEYS.has(glbKey) || Boolean(HYBRID_2D_SPECS[glbKey]))) {
    const specHy = getProjSpec(glbKey);
    const evoHy = resolveEvoVisualProfile(glbKey, evoOpts?.evoMajor || 0, evoOpts?.evoSub || 0, false, evoOpts?.evoRank ?? null);
    const scHy = Math.min(1.36, evoHy.scaleMult || 1.0);
    const sx = (scaleVec ? scaleVec[0] : specHy.cs) * scHy;
    const sy = (scaleVec ? scaleVec[1] : specHy.cs) * scHy;
    const sz = (scaleVec ? scaleVec[2] : specHy.cs) * scHy;
    if (slot.glbHolder) slot.glbHolder.visible = false;
    _syncSlotEvoRig(slot, evoHy, false, sx, sy, sz, glbKey);
    const hySpec = HYBRID_2D_SPECS[glbKey];
    slot._glbKey = glbKey;
    slot._glbMotion = hySpec?.mode === 'disc' ? 'hybrid_disc' : 'fixed';
    slot._glbSpin = hySpec?.spin || 0;
    slot._glbEmMats = null;
    slot._glbBaseScale = [sx, sy, sz];
    slot._usingGlb = true;
    return true;
  }
  _ensureLoaded(glbKey);
  const tpl = _templates.get(glbKey);
  if (!tpl) {
    if (slot.glbHolder) slot.glbHolder.visible = false;
    if (isEnemy) {
      // v5.9.8: Never fall back to legacy orange sphere! Render sleek AAA Enemy Beacon while GLB streams!
      const specFb = getProjSpec(glbKey);
      const sx = scaleVec ? scaleVec[0] : (specFb.cs || 1.15);
      const sy = scaleVec ? scaleVec[1] : (specFb.cs || 1.15);
      const sz = scaleVec ? scaleVec[2] : (specFb.cs || 1.15);
      _syncSlotEvoRig(slot, null, true, sx, sy, sz, glbKey);
      slot._glbKey = glbKey;
      slot._glbMotion = 'fixed';
      slot._glbSpin = 0;
      slot._glbEmMats = null;
      slot._usingGlb = true;
      return true;
    }
    if (slot._glbEvoRig) slot._glbEvoRig.visible = false;
    slot._usingGlb = false;
    return false;
  }
  const spec = getProjSpec(glbKey);
  const evoProf = resolveEvoVisualProfile(glbKey, evoOpts?.evoMajor || 0, evoOpts?.evoSub || 0, isEnemy, evoOpts?.evoRank ?? null);

  if (!slot.glbHolder) {
    slot.glbHolder = new THREE.Group();
    slot.glbCache = Object.create(null);
    slot.mesh.add(slot.glbHolder);
  }

  const useTex = Boolean(tpl.userData.hasBakedTex);
  // v6.0.1: For enemy projectiles, prioritize dynamic biome-contrasting tintHex so each chapter/biome pops cleanly!
  const effColor = isEnemy
    ? ((typeof tintHex === 'number' && tintHex > 0) ? tintHex : (spec.col || 0xff1e56))
    : (spec.col || (typeof tintHex === 'number' && tintHex > 0 ? tintHex : 0x0ea5e9));
  // One cached geometry per glbKey per slot (zero memory bloat across all 25 evolution tiers!)
  const cacheKey = glbKey;

  let inst = slot.glbCache[cacheKey];
  if (!inst) {
    inst = tpl.clone(true);
    const emMats = [];
    if (useTex) {
      inst.traverse((ch) => {
        if (ch.isMesh && ch.material) {
          const m = ch.material.clone();
          m.side = THREE.DoubleSide;
          if ('envMapIntensity' in m) m.envMapIntensity = 1.05;
          ch.material = m;
          if (m.emissive) emMats.push(m);
        }
      });
    } else {
      _bakeProceduralVertexGradient(inst, effColor, isEnemy, spec);
      inst.traverse((ch) => {
        if (ch.isMesh && ch.material && ch.material.emissive) emMats.push(ch.material);
      });
    }
    inst.userData.emMats = emMats;
    slot.glbCache[cacheKey] = inst;
    slot.glbHolder.add(inst);
  }

  for (const k of Object.keys(slot.glbCache)) {
    slot.glbCache[k].visible = (k === cacheKey);
  }
  if (isEnemy && inst?.userData?.emMats?.length) {
    for (let ei = 0; ei < inst.userData.emMats.length; ei++) {
      const em = inst.userData.emMats[ei];
      if (em.emissive) {
        em.emissive.setHex(effColor);
        em.emissiveIntensity = 0.58;
      }
    }
  }

  // Apply live 5-level contrasting elemental glow color & sheen directly to cached materials
  const emMats = inst.userData.emMats || [];
  const linGlow = _hexToLinRgb(evoProf.glowHex);
  for (let i = 0; i < emMats.length; i++) {
    const m = emMats[i];
    if (m.emissive) {
      m.emissive.setRGB(linGlow[0], linGlow[1], linGlow[2]);
      m.emissiveIntensity = (evoProf.minInt + evoProf.maxInt) * 0.5;
    }
    if (!useTex) {
      if ('metalness' in m) m.metalness = evoProf.metalness;
      if ('roughness' in m) m.roughness = evoProf.roughness;
    }
  }

  const evoSc = evoProf.scaleMult || 1.0;
  const sx = (scaleVec ? scaleVec[0] : spec.cs) * evoSc;
  const sy = (scaleVec ? scaleVec[1] : spec.cs) * evoSc;
  const sz = (scaleVec ? scaleVec[2] : spec.cs) * evoSc;
  slot.glbHolder.scale.set(sx, sy, sz);
  slot._glbBaseScale = [sx, sy, sz];
  slot.glbHolder.rotation.set(0, 0, 0);
  slot.glbHolder.position.set(0, 0, 0);
  slot.glbHolder.visible = true;
  _syncSlotEvoRig(slot, evoProf, isEnemy, sx, sy, sz, glbKey);

  slot._glbKey = glbKey;
  slot._glbMotion = spec.m || 'fixed';
  slot._glbSpin = (spec.sp || 0) * (evoProf.spinMult || 1.0);
  slot._glbEmMats = emMats;
  slot._glbPulseMin = evoProf.minInt;
  slot._glbPulseMax = evoProf.maxInt;
  slot._glbPulseSpd = evoProf.pulseSpeed;
  slot._glbPulsePhase = Math.random() * Math.PI * 2;
  slot._usingGlb = true;
  return true;
}

export function applyProjGlbVisual(slot, glbKey, tintHex = null, scaleVec = null, isEnemy = false, evoOpts = null) {
  const ok = mountPooledProjGlb(slot, glbKey, tintHex, scaleVec, isEnemy, evoOpts);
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
  const emMats = [];
  if (tpl.userData.hasBakedTex) {
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material) {
        const m = ch.material.clone();
        m.side = THREE.DoubleSide;
        ch.material = m;
        if (m.emissive) emMats.push(m);
      }
    });
  } else {
    _bakeProceduralVertexGradient(inst, effColor, false, spec);
    inst.traverse((ch) => {
      if (ch.isMesh && ch.material && ch.material.emissive) emMats.push(ch.material);
    });
  }
  const evoProf = resolveEvoVisualProfile(key, 3, 2, false);
  const linGlow = _hexToLinRgb(evoProf.glowHex);
  for (const m of emMats) {
    m.emissive.setRGB(linGlow[0], linGlow[1], linGlow[2]);
    m.emissiveIntensity = 0.45;
  }
  inst.userData.emMats = emMats;
  inst.position.set(x, y, z);
  inst.scale.setScalar(scale || spec.cs || 2.6);
  scene.add(inst);
  return inst;
}
