/**
 * Infinite Evolution — Full 14-Chapter AAA 3D Highway Biomes & Skyscrapers (Phase D1 v2.3.0 #229)
 * Covers ALL 14 Campaign Chapters (70 Stages) with unique skies, fog, lighting, procedural flank textures
 * and 10 distinct 3D roadside architectural biomes:
 *  1) desert        (Ch 1)  — Sandstone mesas, fuel silos, radar towers
 *  2) bridge        (Ch 2)  — Red suspension bridge towers, tension cables, ocean & naval ships
 *  3) neon_city     (Ch 3)  — 2-layer lit skyscrapers, holographic billboards, aviation beacons
 *  4) volcanic      (Ch 4 & Ch 13) — Basalt crags, industrial smelters, glowing magma columns
 *  5) arctic        (Ch 5)  — Glacial crystal icebergs, frosted outpost towers, aurora cyan beacons
 *  6) tunnel        (Ch 6)  — Reinforced concrete mountain tunnel arch ribs & amber tunnel lamps
 *  7) runway        (Ch 7)  — Military runway floodlights, radar domes & jet hangars
 *  8) jungle        (Ch 8)  — Towering emerald canopy trees, mossy rock pillars & mist
 *  9) dam           (Ch 9)  — Hydroelectric mega-dam buttresses, spillway turbines & rushing water
 * 10) ruins         (Ch 10) — Tilted ruined skyscrapers, broken steel girders & hazard beacons
 * 11) reactor       (Ch 11) — Nuclear cooling towers, glowing cyan/green plasma conduits
 * 12) sky_bridge    (Ch 12) — High-altitude golden cloud-piercing pylons & floating beacons
 * 13) orbital       (Ch 0 & Ch 14) — Cosmic energy arch rings & solar array wings
 * Zero runtime GPU allocations (pooled scorch marks & tire trails).
 */
import { THREE, loadTexture3D, getScorchTexture, getGfxPreset } from './three_bridge.js';
import { BiomeAtmosphere3D } from './biome_shaders.js';
import { EnvArchitecture3D, getBiomeEnvKitIds } from './env_kit_loader.js';
import { assetStreamer } from '../core/asset_streamer.js';
import { modelLoader } from './model_loader.js';
import { SkyDome3D } from './sky_dome.js';

export const ROAD_HALF_W = 5.4;
export const LANE_CENTERS_3D = Object.freeze([-3.85, -1.28, 1.28, 3.85]);
export const PLAYER_MIN_X = -4.32;
export const PLAYER_MAX_X = 4.32;

export const CHAPTER_THEMES_3D = {
  0: {
    skyColor: 0x090720, fogColor: 0x160f3d, fogNear: 52, fogFar: 165,
    sunColor: 0xfef08a, sunIntensity: 1.65,
    hemiSky: 0x7dd3fc, hemiGround: 0x1e1b4b, hemiIntensity: 1.10,
    groundColor: 0x0c0a26, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_14_orbital_highway.webp', scenery: 'orbital'
  },
  1: {
    skyColor: 0x4e2d18, fogColor: 0x7c4a26, fogNear: 54, fogFar: 168,
    sunColor: 0xfff7ed, sunIntensity: 1.85,
    hemiSky: 0xfde68a, hemiGround: 0x78350f, hemiIntensity: 1.08,
    groundColor: 0xc2854c, railAccent: 0xf59e0b,
    roadAsset: 'assets/roads/road_01_desert.webp', scenery: 'desert'
  },
  2: {
    skyColor: 0x0e3357, fogColor: 0x154c79, fogNear: 52, fogFar: 165,
    sunColor: 0xe0f2fe, sunIntensity: 1.78,
    hemiSky: 0x7dd3fc, hemiGround: 0x0c4a6e, hemiIntensity: 1.12,
    groundColor: 0x075985, railAccent: 0x38bdf8,
    roadAsset: 'assets/roads/road_02_sea_bridge.webp', scenery: 'bridge'
  },
  3: {
    skyColor: 0x0b0e28, fogColor: 0x1a1545, fogNear: 48, fogFar: 160,
    sunColor: 0xcffafe, sunIntensity: 1.50,
    hemiSky: 0xd8b4fe, hemiGround: 0x1e1b4b, hemiIntensity: 1.10,
    groundColor: 0x0e142d, railAccent: 0x22d3ee,
    roadAsset: 'assets/roads/road_03_neon_night.webp', scenery: 'neon_city'
  },
  4: {
    skyColor: 0x2a0f0a, fogColor: 0x4a1911, fogNear: 46, fogFar: 158,
    sunColor: 0xfdba74, sunIntensity: 1.72,
    hemiSky: 0xfb923c, hemiGround: 0x450a0a, hemiIntensity: 1.05,
    groundColor: 0x271310, railAccent: 0xf97316,
    roadAsset: 'assets/roads/road_04_volcanic_ind.webp', scenery: 'volcanic'
  },
  5: {
    skyColor: 0x15344f, fogColor: 0x255375, fogNear: 50, fogFar: 165,
    sunColor: 0xf0f9ff, sunIntensity: 1.46,
    hemiSky: 0xbae6fd, hemiGround: 0x1e3a5f, hemiIntensity: 0.95,
    groundColor: 0xcbe8f6, railAccent: 0x38bdf8,
    roadAsset: 'assets/roads/road_05_arctic_ice.webp', scenery: 'arctic'
  },
  6: {
    skyColor: 0x13161e, fogColor: 0x1e222e, fogNear: 38, fogFar: 142,
    sunColor: 0xfef3c7, sunIntensity: 1.55,
    hemiSky: 0x94a3b8, hemiGround: 0x1f2937, hemiIntensity: 1.06,
    groundColor: 0x262933, railAccent: 0xf59e0b,
    roadAsset: 'assets/roads/road_06_mountain_tunnel.webp', scenery: 'tunnel'
  },
  7: {
    skyColor: 0x1e2b3c, fogColor: 0x33475e, fogNear: 52, fogFar: 168,
    sunColor: 0xf8fafc, sunIntensity: 1.75,
    hemiSky: 0x93c5fd, hemiGround: 0x334155, hemiIntensity: 1.10,
    groundColor: 0x3f4752, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_07_military_runway.webp', scenery: 'runway'
  },
  8: {
    skyColor: 0x0b2920, fogColor: 0x134234, fogNear: 44, fogFar: 155,
    sunColor: 0xd1fae5, sunIntensity: 1.62,
    hemiSky: 0x6ee7b7, hemiGround: 0x064e3b, hemiIntensity: 1.12,
    groundColor: 0x143326, railAccent: 0x10b981,
    roadAsset: 'assets/roads/road_08_rainy_jungle.webp', scenery: 'jungle'
  },
  9: {
    skyColor: 0x152c40, fogColor: 0x244663, fogNear: 50, fogFar: 165,
    sunColor: 0xe0f2fe, sunIntensity: 1.74,
    hemiSky: 0x7dd3fc, hemiGround: 0x1e293b, hemiIntensity: 1.10,
    groundColor: 0x0e4d6c, railAccent: 0x0ea5e9,
    roadAsset: 'assets/roads/road_09_mega_dam.webp', scenery: 'dam'
  },
  10: {
    skyColor: 0x241d1c, fogColor: 0x3d302c, fogNear: 45, fogFar: 156,
    sunColor: 0xfde68a, sunIntensity: 1.60,
    hemiSky: 0xd6d3d1, hemiGround: 0x292524, hemiIntensity: 1.05,
    groundColor: 0x2c2725, railAccent: 0xef4444,
    roadAsset: 'assets/roads/road_10_ruined_city.webp', scenery: 'ruins'
  },
  11: {
    skyColor: 0x081f24, fogColor: 0x0e363d, fogNear: 46, fogFar: 158,
    sunColor: 0xa7f3d0, sunIntensity: 1.65,
    hemiSky: 0x34d399, hemiGround: 0x064e3b, hemiIntensity: 1.14,
    groundColor: 0x0b252a, railAccent: 0x4ade80,
    roadAsset: 'assets/roads/road_11_reactor_road.webp', scenery: 'reactor'
  },
  12: {
    skyColor: 0x1a2d4d, fogColor: 0x2c4770, fogNear: 54, fogFar: 174,
    sunColor: 0xfef3c7, sunIntensity: 1.42,
    hemiSky: 0x93c5fd, hemiGround: 0x1e3a8a, hemiIntensity: 0.92,
    groundColor: 0x3b598a, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_12_sky_bridge.webp', scenery: 'sky_bridge'
  },
  13: {
    skyColor: 0x240709, fogColor: 0x470e12, fogNear: 44, fogFar: 155,
    sunColor: 0xfca5a5, sunIntensity: 1.75,
    hemiSky: 0xf97316, hemiGround: 0x450a0a, hemiIntensity: 1.12,
    groundColor: 0x2b0b08, railAccent: 0xef4444,
    roadAsset: 'assets/roads/road_13_lava_rift.webp', scenery: 'volcanic'
  },
  14: {
    skyColor: 0x07051a, fogColor: 0x160d3b, fogNear: 54, fogFar: 170,
    sunColor: 0xfef08a, sunIntensity: 1.70,
    hemiSky: 0xc084fc, hemiGround: 0x1e1b4b, hemiIntensity: 1.15,
    groundColor: 0x0b0824, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_14_orbital_highway.webp', scenery: 'orbital'
  },
  15: {
    skyColor: 0x1c0b0e, fogColor: 0x3b1219, fogNear: 48, fogFar: 162,
    sunColor: 0xfdba74, sunIntensity: 1.62,
    hemiSky: 0xfb923c, hemiGround: 0x290c11, hemiIntensity: 1.04,
    groundColor: 0x1a0b0d, railAccent: 0xf97316,
    roadAsset: 'assets/roads/road_15_asteroid_belt.webp', scenery: 'volcanic'
  },
  16: {
    skyColor: 0x0b0f1e, fogColor: 0x171f38, fogNear: 50, fogFar: 166,
    sunColor: 0xe2e8f0, sunIntensity: 1.48,
    hemiSky: 0x94a3b8, hemiGround: 0x0f172a, hemiIntensity: 0.98,
    groundColor: 0x141b2d, railAccent: 0xc084fc,
    roadAsset: 'assets/roads/road_16_dark_moon.webp', scenery: 'orbital'
  },
  17: {
    skyColor: 0x09132c, fogColor: 0x172554, fogNear: 48, fogFar: 164,
    sunColor: 0x67e8f9, sunIntensity: 1.56,
    hemiSky: 0x22d3ee, hemiGround: 0x1e1b4b, hemiIntensity: 1.08,
    groundColor: 0x0b1533, railAccent: 0x22d3ee,
    roadAsset: 'assets/roads/road_17_plasma_nebula.webp', scenery: 'orbital'
  },
  18: {
    skyColor: 0x110e1f, fogColor: 0x221b3b, fogNear: 46, fogFar: 160,
    sunColor: 0xd8b4fe, sunIntensity: 1.52,
    hemiSky: 0xa855f7, hemiGround: 0x1e1b4b, hemiIntensity: 1.04,
    groundColor: 0x161224, railAccent: 0xa855f7,
    roadAsset: 'assets/roads/road_18_ship_graveyard.webp', scenery: 'ruins'
  },
  19: {
    skyColor: 0x2b1105, fogColor: 0x5c2208, fogNear: 50, fogFar: 168,
    sunColor: 0xfef08a, sunIntensity: 1.72,
    hemiSky: 0xfbbf24, hemiGround: 0x451a03, hemiIntensity: 1.08,
    groundColor: 0x301407, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_19_solar_bridge.webp', scenery: 'sky_bridge'
  },
  20: {
    skyColor: 0x050312, fogColor: 0x13082e, fogNear: 46, fogFar: 162,
    sunColor: 0x7dd3fc, sunIntensity: 1.54,
    hemiSky: 0x38bdf8, hemiGround: 0x09041a, hemiIntensity: 1.06,
    groundColor: 0x070417, railAccent: 0x38bdf8,
    roadAsset: 'assets/roads/road_20_black_hole.webp', scenery: 'orbital'
  },
  21: {
    skyColor: 0x160926, fogColor: 0x2e104f, fogNear: 48, fogFar: 164,
    sunColor: 0xf5d0fe, sunIntensity: 1.58,
    hemiSky: 0xe879f9, hemiGround: 0x1e1b4b, hemiIntensity: 1.08,
    groundColor: 0x170b29, railAccent: 0xe879f9,
    roadAsset: 'assets/roads/road_21_quantum_crystal.webp', scenery: 'neon_city'
  },
  22: {
    skyColor: 0x1b0b0d, fogColor: 0x381318, fogNear: 46, fogFar: 160,
    sunColor: 0xfca5a5, sunIntensity: 1.56,
    hemiSky: 0xf87171, hemiGround: 0x1f0a0c, hemiIntensity: 1.04,
    groundColor: 0x1c0c0e, railAccent: 0xef4444,
    roadAsset: 'assets/roads/road_22_iron_cloning.webp', scenery: 'reactor'
  },
  23: {
    skyColor: 0x0f0624, fogColor: 0x250d4f, fogNear: 46, fogFar: 162,
    sunColor: 0xc4b5fd, sunIntensity: 1.54,
    hemiSky: 0xa855f7, hemiGround: 0x0d071f, hemiIntensity: 1.08,
    groundColor: 0x120829, railAccent: 0xc084fc,
    roadAsset: 'assets/roads/road_23_inverted_dim.webp', scenery: 'orbital'
  },
  24: {
    skyColor: 0x18130a, fogColor: 0x332712, fogNear: 50, fogFar: 168,
    sunColor: 0xfef08a, sunIntensity: 1.66,
    hemiSky: 0xfacc15, hemiGround: 0x1e1b4b, hemiIntensity: 1.10,
    groundColor: 0x1a150b, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_24_royal_storm.webp', scenery: 'sky_bridge'
  },
  25: {
    skyColor: 0x0c0618, fogColor: 0x221038, fogNear: 50, fogFar: 170,
    sunColor: 0xfef08a, sunIntensity: 1.68,
    hemiSky: 0xfacc15, hemiGround: 0x140826, hemiIntensity: 1.14,
    groundColor: 0x0f071f, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_25_rift_throne.webp', scenery: 'orbital'
  }
};

const _facadeTexCache = new Map();
function getSkyscraperFacadeTex(key, baseHex, litA, litB) {
  if (_facadeTexCache.has(key)) return _facadeTexCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = 0; x < 256; x += 32) ctx.fillRect(x, 0, 4, 512);

  let seed = key.charCodeAt(0) * 131 + key.length * 37;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  for (let row = 0; row < 28; row++) {
    const y = 10 + row * 18;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, y - 3, 256, 3);
    const floorBright = rnd() > 0.25;
    for (let col = 0; col < 10; col++) {
      const x = 10 + col * 24;
      const r = rnd();
      if (floorBright && r < 0.56) {
        ctx.fillStyle = r < 0.28 ? litA : (r < 0.44 ? litB : '#fef3c7');
        ctx.globalAlpha = 0.62 + rnd() * 0.36;
        ctx.fillRect(x, y, 16, 10);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.38;
        ctx.fillRect(x + 2, y + 1, 12, 3);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.globalAlpha = 0.72;
        ctx.fillRect(x, y, 16, 10);
      }
    }
  }
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = litA;
  ctx.fillRect(0, 0, 256, 7);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  _facadeTexCache.set(key, tex);
  return tex;
}

const _billboardTexCache = new Map();
function getCyberBillboardTex(idx, primaryCol, accentCol) {
  const k = `${idx}_${primaryCol}`;
  if (_billboardTexCache.has(k)) return _billboardTexCache.get(k);
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 128, 64);
  bg.addColorStop(0, '#090d24');
  bg.addColorStop(1, '#1a103c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = primaryCol;
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 122, 58);
  ctx.fillStyle = primaryCol;
  if (idx % 3 === 0) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(16 + i * 24, 14); ctx.lineTo(30 + i * 24, 32); ctx.lineTo(16 + i * 24, 50);
      ctx.lineTo(24 + i * 24, 50); ctx.lineTo(38 + i * 24, 32); ctx.lineTo(24 + i * 24, 14);
      ctx.fill();
    }
  } else if (idx % 3 === 1) {
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(36, 32, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = primaryCol;
    ctx.beginPath(); ctx.arc(36, 32, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(64, 18, 48, 8);
    ctx.fillStyle = accentCol;
    ctx.fillRect(64, 32, 36, 6);
    ctx.fillRect(64, 43, 44, 5);
  } else {
    for (let i = 0; i < 7; i++) {
      const h = 14 + ((i * 19) % 32);
      ctx.fillStyle = i % 2 === 0 ? primaryCol : accentCol;
      ctx.fillRect(14 + i * 15, 52 - h, 10, h);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  _billboardTexCache.set(k, tex);
  return tex;
}

const _flankTexCache = new Map();
function getFlankTexture(kind) {
  if (_flankTexCache.has(kind)) return _flankTexCache.get(kind);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');

  if (kind === 'ocean') {
    ctx.fillStyle = '#075985';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(186,230,253,0.34)' : 'rgba(12,74,110,0.48)';
      ctx.fillRect((i * 47) % 256, (i * 83) % 256, 36 + (i % 24), 4);
    }
  } else if (kind === 'desert') {
    ctx.fillStyle = '#bd7b42';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 20) {
      ctx.fillStyle = y % 40 === 0 ? 'rgba(254,215,170,0.16)' : 'rgba(120,53,15,0.14)';
      ctx.fillRect(0, y, 256, 8);
    }
  } else if (kind === 'lava') {
    ctx.fillStyle = '#1c0f0e';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 32);
      ctx.lineTo(90, i * 32 + 18);
      ctx.lineTo(175, i * 32 - 8);
      ctx.lineTo(256, i * 32 + 12);
      ctx.stroke();
    }
  } else if (kind === 'snow') {
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(147,197,253,0.38)' : 'rgba(255,255,255,0.65)';
      ctx.fillRect((i * 53) % 256, (i * 67) % 256, 44, 10);
    }
  } else if (kind === 'jungle') {
    ctx.fillStyle = '#0f2e22';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(16,185,129,0.22)' : 'rgba(6,78,59,0.45)';
      ctx.beginPath();
      ctx.arc((i * 41) % 256, (i * 73) % 256, 12 + (i % 14), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'reactor') {
    ctx.fillStyle = '#071d22';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.28)';
    ctx.lineWidth = 2;
    for (let p = 0; p <= 256; p += 32) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(256, p); ctx.stroke();
    }
  } else if (kind === 'clouds') {
    ctx.fillStyle = '#3b5c91';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = 'rgba(224,242,254,0.24)';
      ctx.beginPath();
      ctx.arc((i * 59) % 256, (i * 71) % 256, 22 + (i % 20), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#0d132a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 2;
    for (let p = 0; p <= 256; p += 32) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(256, p); ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 14);
  _flankTexCache.set(kind, tex);
  return tex;
}

let _desertCliffTex = null;
function getDesertCliffTex() {
  if (_desertCliffTex) return _desertCliffTex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.00, '#c26932'); g.addColorStop(0.25, '#9a4a1f');
  g.addColorStop(0.55, '#b85c28'); g.addColorStop(0.80, '#7c3614'); g.addColorStop(1.00, '#5e270d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(255,220,170,0.12)';
  for (let y = 8; y < 128; y += 16) ctx.fillRect(0, y, 128, 3);
  _desertCliffTex = new THREE.CanvasTexture(c);
  _desertCliffTex.colorSpace = THREE.SRGBColorSpace;
  return _desertCliffTex;
}

export class Road3D {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.roadLen = 200;
    this.scrollOffset = 0;
    this.roadTexture = null;
    this.flankTexture = null;
    this.roadNormalTex = null;
    this.roadRoughTex = null;
    this.roadEmissiveTex = null;
    this.pbrManifest = null;
    this._loadPbrManifest();
    this.atmosphere = new BiomeAtmosphere3D(this.scene);
    this.skyDome = new SkyDome3D(this.scene);
    this.envArch = new EnvArchitecture3D(this.scene);
    this.currentChapterNum = 1;
    this.viaductPiers = [];
    this.sceneryGroup = new THREE.Group();
    this.group.add(this.sceneryGroup);
    this.sceneryRows = [];
    this.beaconMeshes = [];
    this.gantries = [];

    this._buildCoreRoad();
    this._buildGuardrails();
    this._buildGantries();
    this._buildViaductStructure();
    this._initDecalPools();
  }

  _loadPbrManifest() {
    fetch('assets/roads/pbr_manifest.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j) this.pbrManifest = j; })
      .catch(() => {});
  }

  _buildCoreRoad() {
    const roadGeo = new THREE.PlaneGeometry(ROAD_HALF_W * 2, this.roadLen);
    roadGeo.rotateX(-Math.PI / 2);
    this.roadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.56, metalness: 0.16 });
    this.roadMesh = new THREE.Mesh(roadGeo, this.roadMat);
    this.roadMesh.position.set(0, 0, -68);
    this.roadMesh.receiveShadow = true;
    this.group.add(this.roadMesh);

    const walkGeo = new THREE.BoxGeometry(2.4, 0.28, this.roadLen);
    this.sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x26334d, roughness: 0.55, metalness: 0.35 });
    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(walkGeo, this.sidewalkMat);
      sw.position.set(side * (ROAD_HALF_W + 1.45), 0.04, -68);
      sw.receiveShadow = true;
      this.group.add(sw);
    }

    const flankGeo = new THREE.PlaneGeometry(190, this.roadLen + 50);
    flankGeo.rotateX(-Math.PI / 2);
    this.groundMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.14 });
    this.flankMesh = new THREE.Mesh(flankGeo, this.groundMat);
    this.flankMesh.position.set(0, -0.22, -72);
    this.flankMesh.receiveShadow = true;
    this.group.add(this.flankMesh);

    const stripeGeo = new THREE.PlaneGeometry(0.18, this.roadLen);
    stripeGeo.rotateX(-Math.PI / 2);
    this.shoulderMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.76 });
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(stripeGeo, this.shoulderMat);
      m.position.set(side * (ROAD_HALF_W - 0.26), 0.015, -68);
      this.group.add(m);
    }
  }

  _buildGuardrails() {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.78, roughness: 0.28 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.42 });
    this.railAccentMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.85, roughness: 0.25
    });

    const beamGeo = new THREE.BoxGeometry(0.32, 0.54, this.roadLen);
    const accentGeo = new THREE.BoxGeometry(0.10, 0.14, this.roadLen);
    for (const side of [-1, 1]) {
      const rx = side * (ROAD_HALF_W + 0.22);
      const beam = new THREE.Mesh(beamGeo, steelMat);
      beam.position.set(rx, 0.46, -68);
      beam.castShadow = true; beam.receiveShadow = true;
      this.group.add(beam);
      const accent = new THREE.Mesh(accentGeo, this.railAccentMat);
      accent.position.set(rx - side * 0.16, 0.58, -68);
      this.group.add(accent);
    }

    this.railPosts = [];
    const postGeo = new THREE.BoxGeometry(0.24, 0.90, 0.26);
    const studGeo = new THREE.BoxGeometry(0.14, 0.12, 0.28);
    for (let z = 24; z >= -152; z -= 8) {
      const row = new THREE.Group();
      row.position.z = z;
      for (const side of [-1, 1]) {
        const p = new THREE.Mesh(postGeo, postMat);
        p.position.set(side * (ROAD_HALF_W + 0.35), 0.44, 0);
        p.castShadow = true;
        row.add(p);
        const st = new THREE.Mesh(studGeo, this.railAccentMat);
        st.position.set(side * (ROAD_HALF_W - 0.04), 0.08, 0);
        row.add(st);
      }
      this.group.add(row);
      this.railPosts.push(row);
    }
  }

  _buildGantries() {
    const silverMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.84, roughness: 0.24 });
    const darkMat   = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.36 });
    const glowMat   = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const goldMat   = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    this.gantryPillarMat = silverMat;
    this.gantryArmMat    = darkMat;
    this.gantryGlowMat   = glowMat;
    this.gantryLampMat   = goldMat;

    const pilGeo = new THREE.BoxGeometry(0.62, 8.2, 0.62);
    const armGeo = new THREE.BoxGeometry(2.1, 0.26, 0.34);
    const stripGeo = new THREE.BoxGeometry(0.14, 6.8, 0.68);
    const lampGeo = new THREE.BoxGeometry(0.85, 0.16, 0.44);

    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      for (const side of [-1, 1]) {
        const baseX = side * (ROAD_HALF_W + 1.35);
        const pil = new THREE.Mesh(pilGeo, silverMat);
        pil.position.set(baseX, 4.1, 0); pil.rotation.z = side * 0.10;
        pil.castShadow = true;
        g.add(pil);
        const strip = new THREE.Mesh(stripGeo, glowMat);
        strip.position.set(baseX - side * 0.28, 3.9, 0); strip.rotation.z = side * 0.10;
        g.add(strip);
        const arm = new THREE.Mesh(armGeo, darkMat);
        arm.position.set(baseX - side * 1.05, 8.1, 0); arm.rotation.z = side * -0.18;
        arm.castShadow = true;
        g.add(arm);
        const lamp = new THREE.Mesh(lampGeo, goldMat);
        lamp.position.set(baseX - side * 1.55, 7.9, 0);
        g.add(lamp);
      }
      g.position.z = -38 - i * 68;
      this.group.add(g);
      this.gantries.push(g);
    }
    // v5.9.5: Hide low overhead gantries/crossbeams cleanly in FPV (camMode === 2)
    this._applyFpvOverheadVisibility = (mode) => {
      const hideOverhead = Number(mode) === 2;
      if (this.gantries) for (const gx of this.gantries) gx.visible = !hideOverhead;
      if (this.group) {
        this.group.traverse((obj) => {
          if (!obj.isMesh || !obj.geometry) return;
          if (obj === this.roadMesh || obj === this.flankMesh) return;
          const gp = obj.geometry.parameters;
          if (gp && gp.width >= 6.5 && gp.height <= 3.5 && obj.position.y >= 3.2 && Math.abs(obj.position.x) < 2.2) {
            obj.visible = !hideOverhead;
          }
        });
      }
    };
    try {
      this._applyFpvOverheadVisibility(Number(localStorage.getItem('ie_cam_mode_v1') || 0));
      window.addEventListener('ie:cam-mode-changed', (ev) => this._applyFpvOverheadVisibility(ev?.detail?.mode ?? 0));
    } catch (_) {}
  }

  _buildViaductStructure() {
    this.viaductGroup = new THREE.Group();
    const girderMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.42 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.25, roughness: 0.78 });

    // Under-deck steel box beam so elevated highway looks solid over oceans, canyons & cities
    const deckUnder = new THREE.Mesh(new THREE.BoxGeometry((ROAD_HALF_W + 2.4) * 2, 1.35, this.roadLen), girderMat);
    deckUnder.position.set(0, -0.78, -68);
    this.viaductGroup.add(deckUnder);

    const pierGeo = new THREE.BoxGeometry(1.45, 18.0, 1.85);
    const crossGeo = new THREE.BoxGeometry((ROAD_HALF_W + 1.8) * 2, 1.0, 1.4);
    for (let z = 18; z >= -158; z -= 22) {
      const pRow = new THREE.Group();
      pRow.position.z = z;
      for (const side of [-1, 1]) {
        const pier = new THREE.Mesh(pierGeo, concreteMat);
        pier.position.set(side * (ROAD_HALF_W + 0.6), -10.0, 0);
        pRow.add(pier);
      }
      const cross = new THREE.Mesh(crossGeo, girderMat);
      cross.position.set(0, -2.0, 0);
      pRow.add(cross);
      this.viaductGroup.add(pRow);
      this.viaductPiers.push(pRow);
    }
    this.group.add(this.viaductGroup);
  }

  _initDecalPools() {
    const scGeo = new THREE.PlaneGeometry(1, 1);
    scGeo.rotateX(-Math.PI / 2);
    const scTex = getScorchTexture();
    this.scorchPool = [];
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: scTex, transparent: true, opacity: 0.85, depthWrite: false });
      const mesh = new THREE.Mesh(scGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.scorchPool.push({ mesh, active: false, life: 0, maxLife: 2.8 });
    }

    const tGeo = new THREE.PlaneGeometry(0.18, 1.35);
    tGeo.rotateX(-Math.PI / 2);
    this.tirePool = [];
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x0b0f19, transparent: true, opacity: 0.5, depthWrite: false });
      const mesh = new THREE.Mesh(tGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.tirePool.push({ mesh, active: false, life: 0, maxLife: 0.42 });
    }
  }

  _clearScenery() {
    while (this.sceneryGroup.children.length > 0) {
      this.sceneryGroup.remove(this.sceneryGroup.children[0]);
    }
    this.sceneryRows = [];
    this.beaconMeshes = [];
  }

  _buildChapterScenery(type, propDensity = 1.0) {
    this._clearScenery();
    if (this.envArch) {
      this.envArch.buildBiome(type, this.currentChapterNum || 1, propDensity);
      return;
    }
    this._clearScenery();
    const step = propDensity < 0.8 ? 17 : 13;

    const steelDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.34 });
    const steelLight = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.24 });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const neonPink = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const neonGold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const neonOrange = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const neonGreen = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    const beaconRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.11, 5.4, 6);
    const lampArmGeo = new THREE.BoxGeometry(1.35, 0.14, 0.22);
    const lampHeadGeo = new THREE.BoxGeometry(0.75, 0.12, 0.34);
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const beaconGeo = new THREE.SphereGeometry(0.26, 6, 6);

    if (type === 'neon_city' || type === 'ruins') {
      const isRuins = type === 'ruins';
      const facMats = isRuins ? [
        new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.88, metalness: 0.25 }),
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('rn', '#292220', '#ef4444', '#f97316'), emissive: 0x450a0a, emissiveIntensity: 0.45, roughness: 0.82 })
      ] : [
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('cy', '#111b33', '#22d3ee', '#38bdf8'), emissive: 0x164e63, emissiveMap: getSkyscraperFacadeTex('cy', '#111b33', '#22d3ee', '#38bdf8'), emissiveIntensity: 0.78, metalness: 0.55, roughness: 0.32 }),
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('pk', '#1b1130', '#f43f5e', '#c084fc'), emissive: 0x581c87, emissiveMap: getSkyscraperFacadeTex('pk', '#1b1130', '#f43f5e', '#c084fc'), emissiveIntensity: 0.75, metalness: 0.55, roughness: 0.32 }),
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('gd', '#131d2f', '#facc15', '#38bdf8'), emissive: 0x713f12, emissiveMap: getSkyscraperFacadeTex('gd', '#131d2f', '#facc15', '#38bdf8'), emissiveIntensity: 0.72, metalness: 0.62, roughness: 0.28 }),
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('bl', '#0f172a', '#60a5fa', '#e879f9'), emissive: 0x1e3a8a, emissiveMap: getSkyscraperFacadeTex('bl', '#0f172a', '#60a5fa', '#e879f9'), emissiveIntensity: 0.76, metalness: 0.58, roughness: 0.30 })
      ];
      const podiumMat = new THREE.MeshStandardMaterial({ color: isRuins ? 0x2c2725 : 0x1e293b, metalness: 0.58, roughness: 0.48 });
      const bbMats = [
        new THREE.MeshBasicMaterial({ map: getCyberBillboardTex(0, '#22d3ee', '#facc15') }),
        new THREE.MeshBasicMaterial({ map: getCyberBillboardTex(1, '#f43f5e', '#38bdf8') }),
        new THREE.MeshBasicMaterial({ map: getCyberBillboardTex(2, '#c084fc', '#facc15') })
      ];
      const spireGeo = new THREE.CylinderGeometry(0.06, 0.14, 3.8, 6);
      const bbGeo = new THREE.PlaneGeometry(4.4, 2.2);

      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          const lampPole = new THREE.Mesh(poleGeo, steelDark);
          lampPole.position.set(side * (ROAD_HALF_W + 1.55), 2.7, 0);
          if (isRuins && idx % 3 === 0) lampPole.rotation.z = side * 0.24;
          row.add(lampPole);
          const lampArm = new THREE.Mesh(lampArmGeo, steelLight);
          lampArm.position.set(side * (ROAD_HALF_W + 0.95), 5.3, 0);
          row.add(lampArm);
          const lampGlow = new THREE.Mesh(lampHeadGeo, isRuins ? beaconRed : (idx % 2 === 0 ? neonCyan : neonGold));
          lampGlow.position.set(side * (ROAD_HALF_W + 0.55), 5.2, 0);
          row.add(lampGlow);

          const fMat = facMats[(idx + (side > 0 ? 1 : 0)) % facMats.length];
          const trimMat = isRuins ? neonOrange : ((idx + (side > 0 ? 2 : 0)) % 3 === 0 ? neonCyan : ((idx % 3 === 1) ? neonPink : neonGold));
          const w1 = 5.4 + ((idx * 7 + (side > 0 ? 3 : 0)) % 4) * 0.7;
          const d1 = 6.2 + ((idx * 5) % 3) * 1.1;
          const h1 = (isRuins ? 7.5 : 10) + ((idx * 11 + (side > 0 ? 5 : 0)) % 6) * (isRuins ? 1.8 : 2.6);
          const bx = side * (ROAD_HALF_W + 5.8 + w1 * 0.36);

          const pod = new THREE.Mesh(unitBox, podiumMat);
          pod.scale.set(w1 + 0.8, 2.4, d1 + 0.8); pod.position.set(bx, 1.0, 0);
          row.add(pod);
          const tower = new THREE.Mesh(unitBox, fMat);
          tower.scale.set(w1, h1, d1); tower.position.set(bx, 2.2 + h1 * 0.5, 0);
          if (isRuins) tower.rotation.z = side * ((idx % 3 - 1) * 0.11);
          row.add(tower);
          const collar = new THREE.Mesh(unitBox, trimMat);
          collar.scale.set(w1 + 0.25, 0.34, d1 + 0.25); collar.position.set(bx, 2.2 + h1, 0);
          row.add(collar);

          if (!isRuins) {
            const crownH = 2.6 + (idx % 3) * 1.2;
            const crown = new THREE.Mesh(unitBox, fMat);
            crown.scale.set(w1 * 0.64, crownH, d1 * 0.64); crown.position.set(bx, 2.2 + h1 + crownH * 0.5, 0);
            row.add(crown);
            const spire = new THREE.Mesh(spireGeo, steelLight);
            spire.position.set(bx, 2.2 + h1 + crownH + 1.8, 0);
            row.add(spire);
            const beacon = new THREE.Mesh(beaconGeo, beaconRed);
            beacon.position.set(bx, 2.2 + h1 + crownH + 3.7, 0);
            row.add(beacon);
            this.beaconMeshes.push(beacon);
            if ((idx + (side > 0 ? 1 : 0)) % 2 === 0) {
              const bb = new THREE.Mesh(bbGeo, bbMats[(idx + (side > 0 ? 1 : 0)) % bbMats.length]);
              bb.position.set(bx - side * (w1 * 0.52 + 0.25), 5.6 + (idx % 3) * 1.8, 0.4);
              bb.rotation.y = side * -Math.PI * 0.42;
              row.add(bb);
            }
          }
          if (idx % 2 === 0) {
            const bgW = 8.5 + (idx % 3) * 2.2;
            const bgH = 22 + ((idx * 7 + (side > 0 ? 2 : 0)) % 5) * 4.8;
            const bgX = side * (ROAD_HALF_W + 17.5 + (idx % 3) * 2.6);
            const bgBldg = new THREE.Mesh(unitBox, facMats[(idx + 1) % facMats.length]);
            bgBldg.scale.set(bgW, bgH, 9.5); bgBldg.position.set(bgX, bgH * 0.5 - 0.5, -3.5);
            row.add(bgBldg);
          }
        }
        this.sceneryGroup.add(row);
        this.sceneryRows.push(row);
      }
    } else if (type === 'desert') {
      const cliffMat = new THREE.MeshStandardMaterial({ map: getDesertCliffTex(), roughness: 0.88, flatShading: true });
      const bunkerMat = new THREE.MeshStandardMaterial({ color: 0x57534e, metalness: 0.42, roughness: 0.65 });
      const tankMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, metalness: 0.65, roughness: 0.35 });
      const siloGeo = new THREE.CylinderGeometry(1.5, 1.5, 3.8, 12);
      const radarDishGeo = new THREE.ConeGeometry(1.3, 0.8, 10, 1, true);
      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          if (idx % 2 === 0) {
            const pole = new THREE.Mesh(poleGeo, steelDark); pole.position.set(side * (ROAD_HALF_W + 1.4), 2.7, 0); row.add(pole);
            const arm = new THREE.Mesh(lampArmGeo, steelLight); arm.position.set(side * (ROAD_HALF_W + 0.8), 5.3, 0); row.add(arm);
            const glow = new THREE.Mesh(lampHeadGeo, neonGold); glow.position.set(side * (ROAD_HALF_W + 0.45), 5.2, 0); row.add(glow);
          }
          const mod = (idx + (side > 0 ? 1 : 0)) % 3;
          if (mod === 0) {
            const mx = side * (ROAD_HALF_W + 9.5 + (idx % 3) * 2.2);
            const base = new THREE.Mesh(unitBox, cliffMat); base.scale.set(7.5, 3.4, 7.2); base.position.set(mx, 1.5, 0);
            const mid = new THREE.Mesh(unitBox, cliffMat); mid.scale.set(5.2, 3.8, 5.4); mid.position.set(mx + side * 0.8, 4.8, -0.4);
            const top = new THREE.Mesh(unitBox, cliffMat); top.scale.set(3.2, 2.8, 3.6); top.position.set(mx + side * 1.1, 7.8, -0.6);
            row.add(base, mid, top);
          } else if (mod === 1) {
            const fx = side * (ROAD_HALF_W + 6.8);
            const silo = new THREE.Mesh(siloGeo, tankMat); silo.position.set(fx, 1.8, 0);
            const band = new THREE.Mesh(unitBox, neonGold); band.scale.set(3.15, 0.32, 3.15); band.position.set(fx, 2.4, 0);
            const bunker = new THREE.Mesh(unitBox, bunkerMat); bunker.scale.set(4.2, 1.9, 3.4); bunker.position.set(fx + side * 3.8, 0.85, -1.2);
            row.add(silo, band, bunker);
          } else {
            const tx = side * (ROAD_HALF_W + 7.2);
            const legs = new THREE.Mesh(unitBox, steelDark); legs.scale.set(1.6, 8.5, 1.6); legs.position.set(tx, 4.2, 0);
            const dish = new THREE.Mesh(radarDishGeo, steelLight); dish.position.set(tx - side * 0.6, 8.8, 0); dish.rotation.z = side * 0.7;
            const bc = new THREE.Mesh(beaconGeo, beaconRed); bc.position.set(tx, 9.6, 0);
            row.add(legs, dish, bc); this.beaconMeshes.push(bc);
          }
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    } else if (type === 'bridge' || type === 'dam' || type === 'sky_bridge') {
      const isDam = type === 'dam';
      const isSky = type === 'sky_bridge';
      const towerMat = new THREE.MeshStandardMaterial({
        color: isSky ? 0xf59e0b : (isDam ? 0x64748b : 0xb91c1c),
        metalness: 0.76, roughness: 0.26
      });
      const hullNavy = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.76, roughness: 0.34 });
      const towerLegGeo = new THREE.BoxGeometry(isDam ? 2.4 : 1.35, 18.5, isDam ? 3.2 : 1.45);
      const braceGeo = new THREE.BoxGeometry(0.65, 0.75, 6.2);
      const cableGeo = new THREE.CylinderGeometry(0.06, 0.06, 12.5, 5);
      const shipHullGeo = new THREE.BoxGeometry(3.8, 1.8, 12.5);
      const shipDeckGeo = new THREE.BoxGeometry(2.4, 2.4, 4.2);
      const topGlowMat = isSky ? neonGold : neonCyan;

      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          if (idx % 3 === 0) {
            const px = side * (ROAD_HALF_W + (isDam ? 3.0 : 2.2));
            const leg = new THREE.Mesh(towerLegGeo, towerMat); leg.position.set(px, 8.6, 0); row.add(leg);
            const brace = new THREE.Mesh(braceGeo, steelLight); brace.position.set(px, 14.5, 0); row.add(brace);
            const bc = new THREE.Mesh(beaconGeo, topGlowMat); bc.position.set(px, 18.2, 0); row.add(bc);
            this.beaconMeshes.push(bc);
            if (!isDam) {
              for (const dzSign of [-1, 1]) {
                const cab = new THREE.Mesh(cableGeo, steelLight);
                cab.position.set(px - side * 0.4, 9.2, dzSign * 4.5); cab.rotation.x = dzSign * 0.62;
                row.add(cab);
              }
            }
          } else {
            const sup = new THREE.Mesh(poleGeo, towerMat); sup.scale.set(1.2, 1.8, 1.2);
            sup.position.set(side * (ROAD_HALF_W + 1.9), 4.6, 0); row.add(sup);
            const lamp = new THREE.Mesh(lampHeadGeo, topGlowMat); lamp.position.set(side * (ROAD_HALF_W + 0.9), 5.2, 0); row.add(lamp);
          }
          if (!isSky && (idx + (side > 0 ? 2 : 0)) % 5 === 0) {
            const sx = side * (ROAD_HALF_W + 14.5);
            const hull = new THREE.Mesh(shipHullGeo, hullNavy); hull.position.set(sx, -1.3, 0);
            const bridge = new THREE.Mesh(shipDeckGeo, steelLight); bridge.position.set(sx, 0.4, -1.2);
            const sGlow = new THREE.Mesh(lampHeadGeo, neonGold); sGlow.position.set(sx, 1.75, -1.2);
            row.add(hull, bridge, sGlow);
          }
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    } else if (type === 'volcanic') {
      const basaltMat = new THREE.MeshStandardMaterial({ color: 0x231716, roughness: 0.90, flatShading: true });
      const magmaMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      const rockGeo = new THREE.ConeGeometry(4.2, 11.5, 6);
      const stackGeo = new THREE.CylinderGeometry(1.1, 1.6, 12.0, 8);
      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          const rx = side * (ROAD_HALF_W + 7.2 + (idx % 3) * 2.4);
          if (idx % 2 === 0) {
            const crag = new THREE.Mesh(rockGeo, basaltMat);
            crag.scale.set(1 + (idx % 3) * 0.25, 0.8 + (idx % 4) * 0.25, 1.1);
            crag.position.set(rx, 4.5, 0);
            const vein = new THREE.Mesh(unitBox, magmaMat);
            vein.scale.set(0.45, 6.2, 0.45); vein.position.set(rx - side * 1.4, 2.8, 0.4);
            row.add(crag, vein);
          } else {
            const stack = new THREE.Mesh(stackGeo, steelDark); stack.position.set(side * (ROAD_HALF_W + 6.4), 6.0, 0);
            const ring = new THREE.Mesh(unitBox, neonOrange); ring.scale.set(2.5, 0.45, 2.5); ring.position.set(side * (ROAD_HALF_W + 6.4), 10.6, 0);
            const bc = new THREE.Mesh(beaconGeo, neonOrange); bc.position.set(side * (ROAD_HALF_W + 6.4), 12.2, 0);
            row.add(stack, ring, bc); this.beaconMeshes.push(bc);
          }
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    } else if (type === 'arctic') {
      const iceMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x0284c7, emissiveIntensity: 0.22, metalness: 0.42, roughness: 0.18, flatShading: true });
      const bergGeo = new THREE.ConeGeometry(4.8, 12.5, 5);
      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          const ix = side * (ROAD_HALF_W + 7.6 + (idx % 3) * 2.4);
          const berg = new THREE.Mesh(bergGeo, iceMat);
          berg.scale.set(1.0 + (idx % 2) * 0.35, 0.75 + (idx % 3) * 0.28, 1.2);
          berg.position.set(ix, 4.6, 0);
          berg.rotation.y = idx * 0.7;
          row.add(berg);
          if (idx % 2 === 0) {
            const pole = new THREE.Mesh(poleGeo, steelLight); pole.position.set(side * (ROAD_HALF_W + 1.5), 2.7, 0);
            const lamp = new THREE.Mesh(lampHeadGeo, neonCyan); lamp.position.set(side * (ROAD_HALF_W + 0.8), 5.3, 0);
            row.add(pole, lamp);
          }
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    } else if (type === 'tunnel') {
      // v6.0.5: Open-Crown Twin Curved Armored Tunnel Ribs (dramatic mountain bunker walls + ZERO black bar hiding top HUD/Sniper!)
      const concMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82, metalness: 0.25 });
      const ribGeoR = new THREE.TorusGeometry(10.6, 0.56, 7, 10, Math.PI * 0.34);
      const ribGeoL = new THREE.TorusGeometry(10.6, 0.56, 7, 10, Math.PI * 0.34);
      ribGeoL.rotateZ(Math.PI * 0.66);
      const wallGeo = new THREE.BoxGeometry(2.4, 11.5, step + 1.0);
      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          const wall = new THREE.Mesh(wallGeo, concMat);
          wall.position.set(side * (ROAD_HALF_W + 3.4), 5.2, 0);
          row.add(wall);
          const lamp = new THREE.Mesh(lampHeadGeo, idx % 2 === 0 ? neonGold : neonOrange);
          lamp.position.set(side * (ROAD_HALF_W + 2.0), 6.2, 0);
          row.add(lamp);
        }
        if (idx % 2 === 0) {
          const ribR = new THREE.Mesh(ribGeoR, concMat);
          ribR.name = 'tunnel_arch_rib_r';
          ribR.position.set(0, 3.2, 0);
          const ribL = new THREE.Mesh(ribGeoL, concMat);
          ribL.name = 'tunnel_arch_rib_l';
          ribL.position.set(0, 3.2, 0);
          row.add(ribR, ribL);
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    } else if (type === 'jungle') {
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452b1d, roughness: 0.92 });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78, flatShading: true });
      const trunkGeo = new THREE.CylinderGeometry(0.42, 0.68, 7.8, 6);
      const canopyGeo = new THREE.ConeGeometry(3.6, 6.2, 7);
      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          for (let k = 0; k < 2; k++) {
            const tx = side * (ROAD_HALF_W + 4.8 + k * 5.8 + (idx % 2) * 1.4);
            const tr = new THREE.Mesh(trunkGeo, trunkMat); tr.position.set(tx, 3.8, k * -3.5);
            const cn = new THREE.Mesh(canopyGeo, leafMat); cn.position.set(tx, 8.2 + k * 1.4, k * -3.5);
            row.add(tr, cn);
          }
          if (idx % 2 === 0) {
            const pole = new THREE.Mesh(poleGeo, steelDark); pole.position.set(side * (ROAD_HALF_W + 1.45), 2.7, 0);
            const glow = new THREE.Mesh(lampHeadGeo, neonGreen); glow.position.set(side * (ROAD_HALF_W + 0.7), 5.2, 0);
            row.add(pole, glow);
          }
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    } else if (type === 'runway' || type === 'reactor') {
      const isReactor = type === 'reactor';
      const towerGeo = isReactor ? new THREE.CylinderGeometry(2.6, 4.0, 12.5, 12) : new THREE.BoxGeometry(6.5, 5.2, 7.8);
      const domeGeo = new THREE.SphereGeometry(2.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const glowMat = isReactor ? neonGreen : neonGold;
      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          const pole = new THREE.Mesh(poleGeo, steelLight); pole.position.set(side * (ROAD_HALF_W + 1.5), 2.7, 0);
          const lamp = new THREE.Mesh(lampHeadGeo, glowMat); lamp.position.set(side * (ROAD_HALF_W + 0.8), 5.2, 0);
          row.add(pole, lamp);
          if (idx % 2 === 0) {
            const bx = side * (ROAD_HALF_W + 8.8);
            const bldg = new THREE.Mesh(towerGeo, steelDark); bldg.position.set(bx, isReactor ? 6.2 : 2.6, 0);
            row.add(bldg);
            const trim = new THREE.Mesh(unitBox, glowMat); trim.scale.set(isReactor ? 5.6 : 6.7, 0.35, isReactor ? 5.6 : 8.0);
            trim.position.set(bx, isReactor ? 11.4 : 5.3, 0); row.add(trim);
            if (!isReactor && idx % 4 === 0) {
              const dome = new THREE.Mesh(domeGeo, steelLight); dome.position.set(bx, 5.4, 0); row.add(dome);
            }
            const bc = new THREE.Mesh(beaconGeo, isReactor ? neonGreen : beaconRed);
            bc.position.set(bx, isReactor ? 12.8 : 7.8, 0); row.add(bc); this.beaconMeshes.push(bc);
          }
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    } else {
      // Orbital Cosmic Highway (Ch 0 & Ch 14)
      const orbMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.85, roughness: 0.22 });
      const solarMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45, metalness: 0.9, roughness: 0.15 });
      const pylGeo = new THREE.BoxGeometry(1.1, 8.2, 1.1);
      const wingGeo = new THREE.BoxGeometry(6.8, 0.18, 2.8);
      const archGeo = new THREE.TorusGeometry(11.5, 0.28, 8, 28, Math.PI);
      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;
        for (const side of [-1, 1]) {
          const pyl = new THREE.Mesh(pylGeo, orbMat);
          pyl.position.set(side * (ROAD_HALF_W + 2.4), 3.9, 0); pyl.rotation.z = side * -0.18; row.add(pyl);
          const wing = new THREE.Mesh(wingGeo, solarMat);
          wing.position.set(side * (ROAD_HALF_W + 6.4), 5.2, 0); wing.rotation.z = side * 0.22; row.add(wing);
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 0.24), idx % 2 === 0 ? neonGold : neonCyan);
          strip.position.set(side * (ROAD_HALF_W + 1.9), 4.0, 0); row.add(strip);
        }
        if (idx % 3 === 0) {
          const arch = new THREE.Mesh(archGeo, idx % 6 === 0 ? neonGold : neonCyan);
          arch.position.set(0, 2.8, 0); row.add(arch);
        }
        this.sceneryGroup.add(row); this.sceneryRows.push(row);
      }
    }
  }

  async preloadChapterAssets(chapterNum = 1) {
    const theme = CHAPTER_THEMES_3D[chapterNum] || CHAPTER_THEMES_3D[1];
    const tasks = [];
    if (theme.roadAsset) {
      tasks.push(
        assetStreamer.resolveModelUrl(theme.roadAsset)
          .catch(() => null)
          .then(() => {
            const tex = loadTexture3D(theme.roadAsset, { repeat: true, repeatX: 1, repeatY: 12 });
            if (!tex || tex.image?.complete) return null;
            return new Promise((resolve) => {
              const tmr = setTimeout(resolve, 2200);
              const poll = () => {
                if (tex.image && (tex.image.complete || tex.image.width > 0)) {
                  clearTimeout(tmr);
                  resolve();
                } else {
                  setTimeout(poll, 35);
                }
              };
              poll();
            });
          })
      );
    }
    const kitIds = getBiomeEnvKitIds(theme.scenery);
    if (kitIds.length) {
      tasks.push(
        modelLoader.loadManifest()
          .then(() => Promise.all(kitIds.map((id) => modelLoader.preload('env_kits', id).catch(() => null))))
          .catch(() => null)
      );
    }
    await Promise.all(tasks);
  }

  applyChapterTheme(chapterNum, lights, propDensity = 1.0) {
    this.currentChapterNum = chapterNum;
    const theme = CHAPTER_THEMES_3D[chapterNum] || CHAPTER_THEMES_3D[1];
    this.scene.background = new THREE.Color(theme.skyColor);
    this.scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);

    if (lights?.sun) { lights.sun.color.setHex(theme.sunColor); lights.sun.intensity = theme.sunIntensity * 1.24; }
    this.skyDome?.applyChapter(chapterNum, theme);
    if (lights?.rim) {
      lights.rim.color.setHex(theme.railAccent || 0x38bdf8);
      lights.rim.intensity = chapterNum >= 15 ? 1.45 : 1.15;
    }
    if (lights?.hemi) {
      lights.hemi.color.setHex(theme.hemiSky);
      lights.hemi.groundColor.setHex(theme.hemiGround);
      lights.hemi.intensity = theme.hemiIntensity * 0.68;
    }

    const sc = theme.scenery;
    const flankMap = {
      bridge: 'ocean', dam: 'ocean', desert: 'desert', volcanic: 'lava',
      arctic: 'snow', jungle: 'jungle', reactor: 'reactor', sky_bridge: 'clouds'
    };
    const fk = flankMap[sc] || 'city';
    this.flankTexture = getFlankTexture(fk);
    this.groundMat.map = this.flankTexture;
    this.groundMat.color.setHex(sc === 'orbital' ? 0x312e81 : (sc === 'tunnel' ? 0x1e293b : 0xffffff));
    this.groundMat.metalness = (fk === 'ocean' || sc === 'orbital') ? 0.62 : (sc === 'arctic' ? 0.35 : 0.16);
    this.groundMat.roughness = (fk === 'ocean' || sc === 'arctic') ? 0.24 : 0.72;
    const deepY = (sc === 'orbital' || sc === 'sky_bridge')
      ? -15.5
      : ((fk === 'ocean' || sc === 'volcanic' || sc === 'neon_city' || sc === 'reactor')
        ? -11.2
        : ((sc === 'tunnel' || sc === 'runway') ? -0.32 : -6.2));
    this.flankMesh.position.y = deepY;
    if (this.viaductGroup) this.viaductGroup.visible = deepY <= -4.0;
    this.sidewalkMat.color.setHex(sc === 'desert' ? 0x78553a : (sc === 'volcanic' ? 0x451a1a : (sc === 'arctic' ? 0x64748b : 0x26334d)));
    this.groundMat.needsUpdate = true;
    const shaderFlank = this.atmosphere?.getFlankMaterialForBiome(sc, chapterNum);
    this.flankMesh.material = shaderFlank || this.groundMat;
    this.atmosphere?.configureBiome(sc, chapterNum, theme.railAccent);

    this.railAccentMat.color.setHex(theme.railAccent);
    this.railAccentMat.emissive.setHex(theme.railAccent);
    this.shoulderMat.color.setHex(theme.railAccent);
    if (this.gantryPillarMat && this.gantryArmMat && this.gantryGlowMat && this.gantryLampMat) {
      if (sc === 'desert') {
        this.gantryPillarMat.color.setHex(0x8d775c);
        this.gantryPillarMat.roughness = 0.56;
        this.gantryArmMat.color.setHex(0x4c3b28);
        this.gantryGlowMat.color.setHex(0xf59e0b);
        this.gantryLampMat.color.setHex(0xfde68a);
      } else if (sc === 'volcanic') {
        this.gantryPillarMat.color.setHex(0x3f2d2b);
        this.gantryPillarMat.roughness = 0.52;
        this.gantryArmMat.color.setHex(0x211514);
        this.gantryGlowMat.color.setHex(0xf97316);
        this.gantryLampMat.color.setHex(0xfdba74);
      } else if (sc === 'jungle') {
        this.gantryPillarMat.color.setHex(0x435446);
        this.gantryPillarMat.roughness = 0.48;
        this.gantryArmMat.color.setHex(0x223026);
        this.gantryGlowMat.color.setHex(0x10b981);
        this.gantryLampMat.color.setHex(0xd1fae5);
      } else if (sc === 'ruins') {
        this.gantryPillarMat.color.setHex(0x57534e);
        this.gantryPillarMat.roughness = 0.62;
        this.gantryArmMat.color.setHex(0x292524);
        this.gantryGlowMat.color.setHex(theme.railAccent || 0xef4444);
        this.gantryLampMat.color.setHex(0xfde68a);
      } else {
        this.gantryPillarMat.color.setHex(sc === 'arctic' ? 0x94a3b8 : 0x64748b);
        this.gantryPillarMat.roughness = 0.28;
        this.gantryArmMat.color.setHex(0x1e293b);
        this.gantryGlowMat.color.setHex(theme.railAccent || 0x38bdf8);
        this.gantryLampMat.color.setHex(0xfacc15);
      }
    }

    // v4.8.0: Swap-on-Ready road texture (keeps valid road visible until next biome texture decodes!)
    const nextRoadTex = loadTexture3D(theme.roadAsset, { repeat: true, repeatX: 1, repeatY: 12 });
    const swapToken = (this._roadSwapToken = (this._roadSwapToken || 0) + 1);
    const isTexReady = Boolean(nextRoadTex && (nextRoadTex.userData?._ieReady || (nextRoadTex.image && nextRoadTex.image.width > 0)));
    if (isTexReady || !this.roadMat.map) {
      this.roadTexture = nextRoadTex;
      this.roadMat.map = nextRoadTex;
    } else if (nextRoadTex) {
      nextRoadTex.userData = nextRoadTex.userData || {};
      nextRoadTex.userData._ieOnReady = nextRoadTex.userData._ieOnReady || [];
      nextRoadTex.userData._ieOnReady.push((loadedTex) => {
        if (this._roadSwapToken !== swapToken) return;
        this.roadTexture = loadedTex;
        this.roadMat.map = loadedTex;
        this.roadMat.needsUpdate = true;
      });
    }

    const roadStem = (theme.roadAsset || '').split('/').pop().replace(/\.webp$/i, '');
    const pbr = this.pbrManifest?.[roadStem] || null;
    const isMed = getGfxPreset()?.id === 'medium';

    if (pbr && !isMed) {
      this.roadNormalTex = pbr.nrm ? loadTexture3D(pbr.nrm, { repeat: true, repeatX: 1, repeatY: 12, linear: true }) : null;
      this.roadRoughTex  = pbr.rgh ? loadTexture3D(pbr.rgh, { repeat: true, repeatX: 1, repeatY: 12, linear: true }) : null;
      this.roadEmissiveTex = pbr.emi ? loadTexture3D(pbr.emi, { repeat: true, repeatX: 1, repeatY: 12 }) : null;
      this.roadMat.normalMap = this.roadNormalTex;
      const nSc = pbr.wet ? 0.52 : 0.36;
      this.roadMat.normalScale = new THREE.Vector2(nSc, nSc);
      this.roadMat.roughnessMap = this.roadRoughTex;
      this.roadMat.emissiveMap = this.roadEmissiveTex;
      this.roadMat.emissive = new THREE.Color(this.roadEmissiveTex ? 0xffffff : 0x000000);
      this.roadMat.emissiveIntensity = this.roadEmissiveTex ? 0.68 : 0.0;
    } else {
      this.roadNormalTex = null;
      this.roadRoughTex = null;
      this.roadEmissiveTex = null;
      this.roadMat.normalMap = null;
      this.roadMat.roughnessMap = null;
      this.roadMat.emissiveMap = null;
      this.roadMat.emissive = new THREE.Color(0x000000);
      this.roadMat.emissiveIntensity = 0.0;
    }

    // v4.7.1: Anti-Glare matte road tuning (eliminates specular washout on Sea Bridge, Neon, Volcanic & Golden Sky Bridge!)
    const antiGlare = sc === 'bridge' || sc === 'neon_city' || sc === 'volcanic' || sc === 'sky_bridge' || sc === 'dam';
    const noisyDark = sc === 'neon_city' || sc === 'reactor' || sc === 'orbital' || chapterNum >= 15;
    if (antiGlare) {
      this.roadMat.roughnessMap = null;
      this.roadMat.roughness = 0.88;
      this.roadMat.metalness = 0.05;
      this.roadMat.envMapIntensity = 0.20;
      const agTint = sc === 'sky_bridge' ? 0x7c786e : (sc === 'volcanic' ? 0x6b5c58 : (sc === 'bridge' || sc === 'dam' ? 0x7a90a6 : 0x5c6e8a));
      this.roadMat.color.setHex(agTint);
    } else {
      this.roadMat.color.setHex(noisyDark ? 0x677994 : (sc === 'arctic' ? 0x8ea8bf : 0xbcc7d4));
      this.roadMat.roughness = this.roadRoughTex ? 0.96 : 0.76;
      this.roadMat.metalness = pbr?.wet ? 0.14 : 0.08;
      this.roadMat.envMapIntensity = 0.34;
    }
    this.roadMat.needsUpdate = true;

    this._buildChapterScenery(sc, propDensity);
    this.clearDecals();
  }

  clearDecals() {
    for (const d of this.scorchPool) { d.active = false; d.mesh.visible = false; }
    for (const t of this.tirePool) { t.active = false; t.mesh.visible = false; }
  }

  addScorchMark(x, z, size = 2.4) {
    const slot = this.scorchPool.find((d) => !d.active) || this.scorchPool[0];
    slot.active = true;
    slot.life = 2.8; slot.maxLife = 2.8;
    slot.mesh.position.set(x, 0.025, z);
    slot.mesh.scale.set(size, 1, size);
    slot.mesh.material.opacity = 0.85;
    slot.mesh.visible = true;
  }

  addTireTrail(x, z, isNitro = false) {
    const slot = this.tirePool.find((t) => !t.active);
    if (!slot) return;
    slot.active = true;
    slot.life = isNitro ? 0.46 : 0.34; slot.maxLife = slot.life;
    slot.mesh.position.set(x, 0.022, z);
    slot.mesh.material.color.setHex(isNitro ? 0x38bdf8 : 0x0b0f19);
    slot.mesh.material.opacity = isNitro ? 0.72 : 0.42;
    slot.mesh.visible = true;
  }

  update(dt, worldSpeed, nitroActive = false) {
    const dz = worldSpeed * dt;
    this.scrollOffset += dz;
    const rOff = (this.scrollOffset * 0.062) % 1;
    if (this.roadTexture) this.roadTexture.offset.y = rOff;
    if (this.roadNormalTex) this.roadNormalTex.offset.y = rOff;
    if (this.roadRoughTex) this.roadRoughTex.offset.y = rOff;
    if (this.roadEmissiveTex) this.roadEmissiveTex.offset.y = rOff;
    this.atmosphere?.update(dt, worldSpeed);
    this.skyDome?.update(dt, worldSpeed);
    this.envArch?.update(dt, worldSpeed);
    if (this.viaductGroup?.visible) {
      for (const vp of this.viaductPiers) {
        vp.position.z += dz;
        if (vp.position.z > 24) vp.position.z -= 198;
      }
    }
    if (this.flankTexture) this.flankTexture.offset.y = (this.scrollOffset * 0.048) % 1;
    this.railAccentMat.emissiveIntensity = nitroActive ? 1.45 : 0.82;

    for (const row of this.railPosts) {
      row.position.z += dz;
      if (row.position.z > 26) row.position.z -= 176;
    }
    for (const row of this.sceneryRows) {
      row.position.z += dz;
      if (row.position.z > 30) row.position.z -= 182;
    }
    for (const g of this.gantries) {
      g.position.z += dz;
      if (g.position.z > 24) g.position.z -= 204;
      g.visible = g.position.z < 14;
    }

    if (this.beaconMeshes.length) {
      const lit = Math.sin(performance.now() * 0.0055) > -0.15;
      for (const b of this.beaconMeshes) b.visible = lit;
    }

    for (const d of this.scorchPool) {
      if (!d.active) continue;
      d.mesh.position.z += dz;
      d.life -= dt;
      d.mesh.material.opacity = Math.max(0, (d.life / d.maxLife) * 0.85);
      if (d.life <= 0 || d.mesh.position.z > 24) { d.active = false; d.mesh.visible = false; }
    }
    for (const t of this.tirePool) {
      if (!t.active) continue;
      t.mesh.position.z += dz;
      t.life -= dt;
      t.mesh.material.opacity = Math.max(0, (t.life / t.maxLife) * 0.68);
      if (t.life <= 0 || t.mesh.position.z > 24) { t.active = false; t.mesh.visible = false; }
    }
  }

  setFpvOverheadClear(isFpv) {
    this._fpvClear = Boolean(isFpv);
    try { this.envArch?.setFpvOverheadClear?.(this._fpvClear); } catch (_) {}
    // Explicitly hide unnamed overhead gantries (L549-570) whose arms cross the top of FPV!
    if (Array.isArray(this.gantries)) {
      for (const g of this.gantries) {
        if (g) g.visible = !this._fpvClear;
      }
    }
    const scan = (grp) => {
      if (!grp || !grp.traverse) return;
      grp.traverse((ch) => {
        if (!ch.isMesh) return;
        const n = (ch.name || '').toLowerCase();
        const isArchOrOverhead =
          n.includes('arch') || n.includes('gantry') || n.includes('overhead') ||
          ch.geometry?.type === 'TorusGeometry' ||
          (ch.position.y >= 4.2 && Math.abs(ch.position.x) < 7.5);
        if (isArchOrOverhead) ch.visible = !this._fpvClear;
      });
    };
    if (Array.isArray(this.rows)) this.rows.forEach(scan);
    if (Array.isArray(this.sceneryRows)) this.sceneryRows.forEach(scan);
  }
}
