/**
 * Infinite Evolution — Three.js WebGL Bridge, Studio PMREM Metallic Reflections & Procedural PBR Maps (v2.0.3)
 */
import * as THREE from '../../vendor/three/three.module.min.js';
import { bus } from '../core/event_bus.js';
import { assetStreamer } from '../core/asset_streamer.js';

export { THREE };

export const QUALITY_PRESETS = Object.freeze({
  low: {
    id: 'low',
    maxDpr: 0.85,
    antialias: false,
    shadows: false,
    shadowMapSize: 256,
    contactShadows: false,
    bloom: false,
    clearcoat: false,
    particleScale: 0.42,
    propDensity: 0.45,
    pointLights: false
  },
  medium: {
    id: 'medium',
    maxDpr: 1.0,
    antialias: false,
    shadows: false,
    shadowMapSize: 512,
    contactShadows: true,
    bloom: false,
    clearcoat: false,
    particleScale: 0.65,
    propDensity: 0.65,
    pointLights: false
  },
  high: {
    id: 'high',
    maxDpr: 1.35,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    contactShadows: true,
    bloom: true,
    clearcoat: true,
    particleScale: 1.0,
    propDensity: 1.0,
    pointLights: true
  },
  ultra: {
    id: 'ultra',
    maxDpr: 2.0,
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    contactShadows: true,
    bloom: true,
    clearcoat: true,
    particleScale: 1.35,
    propDensity: 1.25,
    pointLights: true
  }
});

let currentQuality = localStorage.getItem('ie_gfx_quality') || 'high';
if (!QUALITY_PRESETS[currentQuality]) currentQuality = 'high';

export function getGfxQuality() { return currentQuality; }
export function getGfxPreset() { return QUALITY_PRESETS[currentQuality] || QUALITY_PRESETS.high; }

export function setGfxQuality(level) {
  if (!QUALITY_PRESETS[level]) return;
  currentQuality = level;
  localStorage.setItem('ie_gfx_quality', level);
  bus.emit('gfx:quality_changed', QUALITY_PRESETS[level]);
}

export function cycleGfxQuality() {
  const order = ['low', 'medium', 'high', 'ultra'];
  const next = order[(order.indexOf(currentQuality) + 1) % order.length];
  setGfxQuality(next);
  return next;
}

const texLoader = new THREE.TextureLoader();
const texCache = new Map();
let _maxAnisotropy = 8;

export function getMaxAnisotropy() { return _maxAnisotropy; }
export function setMaxAnisotropy(val) {
  const n = Math.max(4, Math.min(16, Math.floor(Number(val) || 8)));
  if (n === _maxAnisotropy) return;
  _maxAnisotropy = n;
  for (const tex of texCache.values()) {
    if (tex) { tex.anisotropy = _maxAnisotropy; tex.needsUpdate = true; }
  }
}

export function loadTexture3D(url, options = {}) {
  if (!url) return null;
  const linear = Boolean(options.linear);
  const key = `${url}|${options.repeat ? 'r' : 'c'}|${options.repeatX || 1}x${options.repeatY || 1}|${linear ? 'lin' : 'srgb'}`;
  if (texCache.has(key)) return texCache.get(key);

  const applyProps = (t) => {
    t.colorSpace = linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    if (options.repeat) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      if (options.repeatX || options.repeatY) {
        t.repeat.set(options.repeatX || 1, options.repeatY || 1);
      }
    }
    t.anisotropy = _maxAnisotropy;
    t.needsUpdate = true;
  };

  const markReady = (t) => {
    t.userData = t.userData || {};
    t.userData._ieReady = true;
    applyProps(t);
    if (Array.isArray(t.userData._ieOnReady)) {
      const cbs = t.userData._ieOnReady.splice(0);
      for (const cb of cbs) { try { cb(t); } catch {} }
    }
  };

  const cleanTexUrl = String(url).replace(/^\.\//, '');
  const initialTexUrl = assetStreamer.blobUrls?.get(cleanTexUrl) || url;
  const tex = texLoader.load(
    initialTexUrl,
    (t) => markReady(t),
    undefined,
    () => {
      if (assetStreamer.isRemote(url)) {
        assetStreamer.resolveModelUrl(url).then((blobUrl) => {
          if (!blobUrl || blobUrl === url) return;
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            tex.image = img;
            markReady(tex);
          };
          img.src = blobUrl;
        }).catch(() => {});
      }
    }
  );
  applyProps(tex);
  texCache.set(key, tex);
  return tex;
}

let _softGlowTex = null;
export function getSoftGlowTexture() {
  if (_softGlowTex) return _softGlowTex;
  // v3.9.7: 128x128 smooth radial falloff hitting 0 alpha at r=48 (16px pure transparent margin)
  // Eliminates any visible glowing square quad borders on road flashes & pickups!
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 48);
  g.addColorStop(0.00, 'rgba(255,255,255,1)');
  g.addColorStop(0.26, 'rgba(255,255,255,0.68)');
  g.addColorStop(0.58, 'rgba(255,255,255,0.14)');
  g.addColorStop(0.84, 'rgba(255,255,255,0.01)');
  g.addColorStop(1.00, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  _softGlowTex = new THREE.CanvasTexture(c);
  _softGlowTex.colorSpace = THREE.SRGBColorSpace;
  return _softGlowTex;
}

let _scorchTex = null;
export function getScorchTexture() {
  if (_scorchTex) return _scorchTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 32);
  g.addColorStop(0, 'rgba(5, 7, 10, 0.92)');
  g.addColorStop(0.55, 'rgba(18, 16, 15, 0.58)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  _scorchTex = new THREE.CanvasTexture(c);
  return _scorchTex;
}

/**
 * Baked Procedural Carbon-Fiber Weave Texture (gives hood, spoilers & wings authentic AAA material texture!)
 */
let _carbonTex = null;
export function getCarbonArmorTexture() {
  if (_carbonTex) return _carbonTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141a26';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    for (let x = 0; x < 64; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      ctx.fillStyle = alt ? '#232d42' : '#0d121c';
      ctx.fillRect(x, y, 4, 8);
      ctx.fillStyle = alt ? '#1b2436' : '#2a364e';
      ctx.fillRect(x + 4, y, 4, 4);
    }
  }
  _carbonTex = new THREE.CanvasTexture(c);
  _carbonTex.colorSpace = THREE.SRGBColorSpace;
  _carbonTex.wrapS = THREE.RepeatWrapping;
  _carbonTex.wrapT = THREE.RepeatWrapping;
  _carbonTex.repeat.set(3, 4);
  return _carbonTex;
}

/**
 * Baked Metallic Panel-Line & Micro-Seam Bump Map (turns flat painted surfaces into engineered chassis armor!)
 */
let _panelBumpTex = null;
export function getPanelBumpTexture() {
  if (_panelBumpTex) return _panelBumpTex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  // Subtle recessed metallic panel seams & rivets
  ctx.strokeStyle = '#303030';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.beginPath();
  ctx.moveTo(4, 64); ctx.lineTo(124, 64);
  ctx.moveTo(64, 4); ctx.lineTo(64, 124);
  ctx.stroke();
  // Specular highlight bevel beside seams
  ctx.strokeStyle = '#b8b8b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(6, 66); ctx.lineTo(122, 66);
  ctx.moveTo(66, 6); ctx.lineTo(66, 122);
  ctx.stroke();
  _panelBumpTex = new THREE.CanvasTexture(c);
  _panelBumpTex.wrapS = THREE.RepeatWrapping;
  _panelBumpTex.wrapT = THREE.RepeatWrapping;
  _panelBumpTex.repeat.set(2, 2);
  return _panelBumpTex;
}

/**
 * Generates a high-contrast Studio PMREM Reflection Map (cached per WebGLRenderer).
 * Gives metallic cars, chrome exhausts, glass cockpits & drones real reflections like Fastlane/Asphalt!
 */

let _contactShadowTex = null;
export function getContactShadowTexture() {
  if (_contactShadowTex) return _contactShadowTex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0.00, 'rgba(2, 4, 10, 0.86)');
  g.addColorStop(0.50, 'rgba(2, 5, 14, 0.56)');
  g.addColorStop(0.82, 'rgba(2, 5, 14, 0.16)');
  g.addColorStop(1.00, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  _contactShadowTex = new THREE.CanvasTexture(c);
  return _contactShadowTex;
}

const BIOME_PMREM_STOPS = {
  desert:   ['#29160a', '#f59e0b', '#fffbeb', '#fde68a', '#7c4a26', '#221208'],
  ocean:    ['#082440', '#38bdf8', '#f0f9ff', '#7dd3fc', '#0e4d6c', '#041424'],
  neon:     ['#090a22', '#22d3ee', '#fdf4ff', '#e879f9', '#1e1b4b', '#050714'],
  volcanic: ['#1a0605', '#f97316', '#fff7ed', '#ef4444', '#450a0a', '#120404'],
  arctic:   ['#102a45', '#7dd3fc', '#ffffff', '#bae6fd', '#335c81', '#0d1d2e'],
  jungle:   ['#061f16', '#34d399', '#ecfdf5', '#6ee7b7', '#144230', '#04120c'],
  reactor:  ['#05191d', '#4ade80', '#f0fdf4', '#22d3ee', '#0e363d', '#041013'],
  space:    ['#050312', '#c084fc', '#fefce8', '#facc15', '#1e1b4b', '#04020d']
};

export function resolveBiomeEnvKey(chapterOrKey = 1) {
  if (typeof chapterOrKey === 'string' && BIOME_PMREM_STOPS[chapterOrKey]) return chapterOrKey;
  const ch = Math.max(0, Math.floor(Number(chapterOrKey) || 1));
  if (ch === 0 || ch === 14 || ch === 16 || ch === 17 || ch === 18 || ch === 20 || ch === 23 || ch === 24 || ch === 25) return 'space';
  if (ch === 1) return 'desert';
  if (ch === 2 || ch === 9 || ch === 12) return 'ocean';
  if (ch === 3 || ch === 21) return 'neon';
  if (ch === 4 || ch === 13 || ch === 15 || ch === 19) return 'volcanic';
  if (ch === 5) return 'arctic';
  if (ch === 8) return 'jungle';
  if (ch === 11 || ch === 22) return 'reactor';
  return 'desert';
}

const biomeEnvCache = new WeakMap();
export function applyBiomeEnvMap(renderer, scene, chapterOrKey = 'ocean') {
  if (!renderer || !scene) return null;
  const key = resolveBiomeEnvKey(chapterOrKey);
  let mapByBiome = biomeEnvCache.get(renderer);
  if (!mapByBiome) { mapByBiome = new Map(); biomeEnvCache.set(renderer, mapByBiome); }
  if (mapByBiome.has(key)) {
    const cached = mapByBiome.get(key);
    scene.environment = cached;
    return cached;
  }
  try {
    const stops = BIOME_PMREM_STOPS[key] || BIOME_PMREM_STOPS.ocean;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.00, stops[0]);
    grad.addColorStop(0.24, stops[1]);
    grad.addColorStop(0.44, stops[2]);
    grad.addColorStop(0.52, stops[3]);
    grad.addColorStop(0.62, stops[4]);
    grad.addColorStop(1.00, stops[5]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // High-contrast overhead studio reflection strips for metallic specular sweeps
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(36, 22, 152, 24);
    ctx.fillRect(298, 18, 166, 28);
    ctx.fillStyle = stops[3];
    ctx.fillRect(198, 54, 92, 16);
    // Warm/colored bounce band near bottom for undercarriage reflections
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = stops[1];
    ctx.fillRect(0, 178, 512, 24);
    ctx.globalAlpha = 1.0;

    const eqTex = new THREE.CanvasTexture(c);
    eqTex.mapping = THREE.EquirectangularReflectionMapping;
    eqTex.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(eqTex);
    const envTex = envRT.texture;
    eqTex.dispose();
    pmrem.dispose();

    mapByBiome.set(key, envTex);
    scene.environment = envTex;
    return envTex;
  } catch (err) {
    console.warn('[ThreeBridge] Biome PMREM skipped:', err.message);
    return null;
  }
}

const envMapCache = new WeakMap();
export function applyStudioEnvMap(renderer, scene) {
  if (!renderer || !scene) return null;
  if (envMapCache.has(renderer)) {
    const cached = envMapCache.get(renderer);
    scene.environment = cached;
    return cached;
  }
  try {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    // Sky-to-ground gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 128);
    sky.addColorStop(0.00, '#0f172a');
    sky.addColorStop(0.24, '#38bdf8');
    sky.addColorStop(0.42, '#f8fafc'); // Crisp horizon studio reflection band!
    sky.addColorStop(0.50, '#fbbf24'); // Warm golden highlight rim
    sky.addColorStop(0.56, '#1e293b');
    sky.addColorStop(1.00, '#060a14');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 128);

    // Bright overhead studio softbox light strips (create sleek chrome glints across curved car hoods!)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(18, 12, 74, 14);
    ctx.fillRect(148, 10, 82, 16);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(96, 26, 44, 10);

    const eqTex = new THREE.CanvasTexture(c);
    eqTex.mapping = THREE.EquirectangularReflectionMapping;
    eqTex.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(eqTex);
    const envTex = envRT.texture;
    eqTex.dispose();
    pmrem.dispose();

    envMapCache.set(renderer, envTex);
    scene.environment = envTex;
    return envTex;
  } catch (err) {
    console.warn('[ThreeBridge] PMREM envMap skipped:', err.message);
    return null;
  }
}

export function attachContextGuard(canvas, onLost = null, onRestored = null) {
  if (!canvas) return;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    console.warn('[WebGL] Context lost — preventing crash & awaiting restore');
    onLost?.();
  }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    console.log('[WebGL] Context restored cleanly!');
    onRestored?.();
  }, false);
}

export function disposeDisposable(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && m.userData?.disposable) m.dispose();
      }
    }
    if (obj.geometry && obj.geometry.userData?.disposable) {
      obj.geometry.dispose();
    }
  });
}
