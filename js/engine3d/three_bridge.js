/**
 * Infinite Evolution — Three.js WebGL Bridge, Studio PMREM Metallic Reflections & Procedural PBR Maps (v2.0.3)
 */
import * as THREE from '../../vendor/three/three.module.min.js';
import { bus } from '../core/event_bus.js';

export { THREE };

export const QUALITY_PRESETS = Object.freeze({
  medium: {
    id: 'medium',
    maxDpr: 1.0,
    antialias: false,
    shadows: false,
    shadowMapSize: 512,
    particleScale: 0.65,
    propDensity: 0.65,
    pointLights: false
  },
  high: {
    id: 'high',
    maxDpr: 1.25,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    particleScale: 1.0,
    propDensity: 1.0,
    pointLights: true
  },
  ultra: {
    id: 'ultra',
    maxDpr: 1.5,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    particleScale: 1.3,
    propDensity: 1.2,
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
  const order = ['medium', 'high', 'ultra'];
  const next = order[(order.indexOf(currentQuality) + 1) % order.length];
  setGfxQuality(next);
  return next;
}

const texLoader = new THREE.TextureLoader();
const texCache = new Map();

export function loadTexture3D(url, options = {}) {
  if (!url) return null;
  const key = `${url}|${options.repeat ? 'r' : 'c'}|${options.repeatY || 1}`;
  if (texCache.has(key)) return texCache.get(key);
  const tex = texLoader.load(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    if (options.repeat) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      if (options.repeatX || options.repeatY) {
        t.repeat.set(options.repeatX || 1, options.repeatY || 1);
      }
    }
    t.anisotropy = 4;
    t.needsUpdate = true;
  });
  texCache.set(key, tex);
  return tex;
}

let _softGlowTex = null;
export function getSoftGlowTexture() {
  if (_softGlowTex) return _softGlowTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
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
