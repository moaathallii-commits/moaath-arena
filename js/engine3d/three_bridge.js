/**
 * Infinite Evolution — Three.js WebGL Bridge, Quality Presets & GPU Memory Safety (v2.0.1)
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
 * Attaches WebGL context-loss recovery so Android WebView never locks on a solid white screen!
 */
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

/**
 * Safely disposes ONLY non-shared materials tagged with userData.disposable = true.
 */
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
