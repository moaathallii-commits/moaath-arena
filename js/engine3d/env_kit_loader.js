/**
 * Infinite Evolution -- 3-Tier Vertical Parallax & Batched InstancedMesh
 * Architecture Engine (v3.3.0 #330 - Visual Overhaul Phase 3)
 * - Replaces hundreds of individual roadside box/cone draw calls with batched
 *   THREE.InstancedMesh architectural kits (4-8 draw calls total!).
 * - True 3-Tier Vertical Parallax:
 *     1) Upper Tier (y = +9..+19): Overhead sky-bridges, cables, passing
 *        aircraft/shuttle silhouettes, cosmic rings & drifting high clouds.
 *     2) Combat Tier (y = 0): Roadside multi-part architectural kits + elevated
 *        viaduct highway piers descending into the deep world below.
 *     3) Deep Lower Tier (y = -10..-26): Lower-city neon traffic light-streams,
 *        sailing naval destroyer silhouettes, deep volcanic/canyon ledges & abyss.
 * - Plug-and-play ready for future .glb kits in assets/models/env_kits/.
 */
import { THREE, getGfxPreset, getMaxAnisotropy } from './three_bridge.js';

const ROAD_HALF_W = 5.4;
const CORRIDOR_MIN_Z = -168;
const CORRIDOR_MAX_Z = 28;
const CORRIDOR_SPAN  = CORRIDOR_MAX_Z - CORRIDOR_MIN_Z;

const _hdFacadeCache = new Map();
function getHdFacadeTex(key, baseHex, litA, litB) {
  if (_hdFacadeCache.has(key)) return _hdFacadeCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Deep architectural concrete/glass base
  const bg = ctx.createLinearGradient(0, 0, 512, 1024);
  bg.addColorStop(0, baseHex);
  bg.addColorStop(1, '#070b14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Structural vertical mullions & balcony spandrels
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < 512; x += 64) ctx.fillRect(x, 0, 6, 1024);

  let seed = key.charCodeAt(0) * 193 + key.length * 41;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  for (let row = 0; row < 44; row++) {
    const y = 14 + row * 23;
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.fillRect(0, y - 4, 512, 4);
    const floorLit = rnd() > 0.22;
    for (let col = 0; col < 14; col++) {
      const x = 14 + col * 35;
      const r = rnd();
      if (floorLit && r < 0.52) {
        ctx.fillStyle = r < 0.24 ? litA : (r < 0.40 ? litB : '#fef3c7');
        ctx.globalAlpha = 0.58 + rnd() * 0.38;
        ctx.fillRect(x, y, 24, 13);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.34;
        ctx.fillRect(x + 3, y + 2, 18, 4);
      } else {
        ctx.fillStyle = '#141e33';
        ctx.globalAlpha = 0.78;
        ctx.fillRect(x, y, 24, 13);
      }
    }
  }
  ctx.globalAlpha = 1.0;
  // Architectural parapet neon band at roof line
  ctx.fillStyle = litA;
  ctx.fillRect(0, 0, 512, 12);
  ctx.fillStyle = litB;
  ctx.fillRect(0, 504, 512, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = getMaxAnisotropy();
  _hdFacadeCache.set(key, tex);
  return tex;
}

let _cliffHdTex = null;
function getHdCliffTex() {
  if (_cliffHdTex) return _cliffHdTex;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, '#c6733b');
  g.addColorStop(0.22, '#994c21');
  g.addColorStop(0.48, '#b45f2c');
  g.addColorStop(0.76, '#753414');
  g.addColorStop(1.00, '#4a1e0a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 10; y < 256; y += 18) {
    ctx.fillStyle = y % 36 === 0 ? 'rgba(255,224,178,0.16)' : 'rgba(30,12,4,0.22)';
    ctx.fillRect(0, y, 256, 4);
  }
  _cliffHdTex = new THREE.CanvasTexture(c);
  _cliffHdTex.colorSpace = THREE.SRGBColorSpace;
  _cliffHdTex.anisotropy = getMaxAnisotropy();
  return _cliffHdTex;
}

export class EnvArchitecture3D {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this._dummy = new THREE.Object3D();
    this.batches = [];       // { mesh, items: [{x,y,z,sx,sy,sz,rx,ry,rz,speedMult,bobAmp,bobSpd,phase}], scrollMode }
    this.flyers = [];        // Upper-tier passing aircraft/shuttles
    this.lowerMovers = [];   // Lower-tier traffic streaks / warships
    this.time = 0;

    // Shared base geometries (disposed only on destroy)
    this.geos = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
      taperCyl: new THREE.CylinderGeometry(0.36, 0.62, 1, 10),
      cone6: new THREE.ConeGeometry(0.65, 1, 6),
      cone5: new THREE.ConeGeometry(0.62, 1, 5),
      arch: new THREE.TorusGeometry(11.4, 0.42, 8, 26, Math.PI),
      tunnelArch: new THREE.TorusGeometry(9.6, 0.72, 8, 22, Math.PI),
      coolingTower: this._makeCoolingTowerGeo(),
      flyerJet: this._makeFlyerJetGeo(),
      cloudPuff: new THREE.BoxGeometry(1, 0.28, 1)
    };
  }

  _makeCoolingTowerGeo() {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const y = t * 14.0;
      const r = 2.6 + Math.pow(t - 0.68, 2) * 4.4;
      pts.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(pts, 14);
  }

  _makeFlyerJetGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.4);
    shape.lineTo(1.7, -0.8);
    shape.lineTo(0.45, -0.55);
    shape.lineTo(0, -1.2);
    shape.lineTo(-0.45, -0.55);
    shape.lineTo(-1.7, -0.8);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false });
    g.rotateX(Math.PI / 2);
    return g;
  }

  clear() {
    while (this.root.children.length > 0) {
      const ch = this.root.children[0];
      this.root.remove(ch);
      if (ch.material && ch.material.userData?.envTemp) {
        ch.material.dispose();
      }
    }
    this.batches = [];
    this.flyers = [];
    this.lowerMovers = [];
  }

  _mat(opts) {
    const m = new THREE.MeshStandardMaterial(opts);
    m.userData = { envTemp: true };
    return m;
  }

  _basicMat(opts) {
    const m = new THREE.MeshBasicMaterial(opts);
    m.userData = { envTemp: true };
    return m;
  }

  _addBatch(geo, mat, items, options = {}) {
    if (!items || !items.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    im.frustumCulled = false;
    const allowEnvShadows = Boolean(getGfxPreset()?.shadows) && !options.noShadow && !(mat && mat.isMeshBasicMaterial);
    im.castShadow = options.castShadow !== undefined ? Boolean(options.castShadow) : allowEnvShadows;
    im.receiveShadow = options.receiveShadow !== undefined ? Boolean(options.receiveShadow) : allowEnvShadows;
    const d = this._dummy;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      d.position.set(it.x, it.y, it.z);
      d.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
      d.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    this.root.add(im);
    const rec = {
      mesh: im,
      items,
      speedMult: options.speedMult ?? 1.0,
      minZ: options.minZ ?? CORRIDOR_MIN_Z,
      maxZ: options.maxZ ?? CORRIDOR_MAX_Z,
      hideNearZ: options.hideNearZ ?? null
    };
    this.batches.push(rec);
    return rec;
  }

  buildBiome(sceneryType, chapterNum = 1, propDensity = 1.0) {
    this.clear();
    const q = getGfxPreset();
    const isMed = q?.id === 'medium';
    const step = (propDensity < 0.8 || isMed) ? 16 : 12;

    const steelDark  = this._mat({ color: 0x1a2438, metalness: 0.74, roughness: 0.36 });
    const steelLight = this._mat({ color: 0x7c8ea8, metalness: 0.82, roughness: 0.26 });

    // ------------------------------------------------------------------------
    // TIER 2 (MID COMBAT LEVEL): BATCHED INSTANCED ARCHITECTURE PER BIOME
    // ------------------------------------------------------------------------
    if (sceneryType === 'neon_city' || sceneryType === 'ruins') {
      const isRuins = sceneryType === 'ruins';
      const facA = this._mat({
        map: getHdFacadeTex(isRuins ? 'ruinA' : 'cyberA', isRuins ? '#27201e' : '#0d162c', isRuins ? '#ef4444' : '#22d3ee', isRuins ? '#f97316' : '#38bdf8'),
        emissive: isRuins ? 0x3b0a0a : 0x0e3a4d,
        emissiveMap: getHdFacadeTex(isRuins ? 'ruinA' : 'cyberA', isRuins ? '#27201e' : '#0d162c', isRuins ? '#ef4444' : '#22d3ee', isRuins ? '#f97316' : '#38bdf8'),
        emissiveIntensity: isRuins ? 0.38 : 0.72,
        metalness: 0.52, roughness: 0.34
      });
      const facB = this._mat({
        map: getHdFacadeTex(isRuins ? 'ruinB' : 'cyberB', isRuins ? '#2b2523' : '#160d29', isRuins ? '#f97316' : '#e879f9', '#facc15'),
        emissive: isRuins ? 0x2b1206 : 0x3b0d59,
        emissiveMap: getHdFacadeTex(isRuins ? 'ruinB' : 'cyberB', isRuins ? '#2b2523' : '#160d29', isRuins ? '#f97316' : '#e879f9', '#facc15'),
        emissiveIntensity: isRuins ? 0.34 : 0.68,
        metalness: 0.52, roughness: 0.34
      });
      const trimMat = this._basicMat({ color: chapterNum === 21 ? 0xe879f9 : (isRuins ? 0xf97316 : 0x22d3ee) });
      const beaconMat = this._basicMat({ color: 0xf43f5e });

      const towersA = [], towersB = [], crowns = [], trims = [], spires = [], beacons = [], skyBridges = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          const w1 = 5.6 + ((idx * 7 + (side > 0 ? 3 : 0)) % 4) * 0.75;
          const d1 = 6.2 + ((idx * 5) % 3) * 1.1;
          const h1 = (isRuins ? 14 : 20) + ((idx * 11 + (side > 0 ? 5 : 0)) % 6) * (isRuins ? 2.2 : 3.2);
          const bx = side * (ROAD_HALF_W + 6.4 + w1 * 0.38);
          const tilt = isRuins ? side * ((idx % 3 - 1) * 0.09) : 0;
          // Deep foundation extends down to y = -12 so skyscrapers rise out of the lower abyss!
          const baseY = -12;
          const totH = h1 + 12;
          const targetArr = (idx + (side > 0 ? 1 : 0)) % 2 === 0 ? towersA : towersB;
          targetArr.push({ x: bx, y: baseY + totH * 0.5, z, sx: w1, sy: totH, sz: d1, rz: tilt });
          trims.push({ x: bx, y: h1, z, sx: w1 + 0.35, sy: 0.38, sz: d1 + 0.35, rz: tilt });

          if (!isRuins) {
            const cH = 3.2 + (idx % 3) * 1.4;
            crowns.push({ x: bx, y: h1 + cH * 0.5, z, sx: w1 * 0.62, sy: cH, sz: d1 * 0.62 });
            spires.push({ x: bx, y: h1 + cH + 2.4, z, sx: 0.22, sy: 4.8, sz: 0.22 });
            beacons.push({ x: bx, y: h1 + cH + 5.0, z, sx: 0.45, sy: 0.45, sz: 0.45 });
          }

          // Background skyline layer (deeper & taller for parallax depth)
          if (idx % 2 === 0) {
            const bgW = 9.0 + (idx % 3) * 2.4;
            const bgH = 34 + ((idx * 7 + (side > 0 ? 2 : 0)) % 5) * 6.0;
            const bgX = side * (ROAD_HALF_W + 19.5 + (idx % 3) * 2.8);
            const bgArr = (idx + 1) % 2 === 0 ? towersA : towersB;
            bgArr.push({ x: bgX, y: -12 + bgH * 0.5, z: z - 4, sx: bgW, sy: bgH, sz: 10.5 });
          }
        }
        // UPPER TIER (y = +10.5): Elevated Overhead Skybridge connecting both city sides!
        if (!isRuins && idx % 5 === 0) {
          skyBridges.push({ x: 0, y: 14.0, z, sx: 24.5, sy: 1.4, sz: 2.8 });
          trims.push({ x: 0, y: 13.3, z, sx: 24.8, sy: 0.24, sz: 3.0 });
        }
      }
      this._addBatch(this.geos.box, facA, towersA);
      this._addBatch(this.geos.box, facB, towersB);
      this._addBatch(this.geos.box, steelDark, crowns);
      this._addBatch(this.geos.box, trimMat, trims);
      this._addBatch(this.geos.cyl, steelLight, spires);
      this._addBatch(this.geos.box, beaconMat, beacons);
      this._addBatch(this.geos.box, steelDark, skyBridges, { hideNearZ: -16 });

      // LOWER TIER (y = -11.0): Moving Neon Lower-City Traffic Light Streaks!
      if (!isMed && !isRuins) {
        this._buildLowerNeonTraffic();
      }
      if (!isMed) this._buildUpperFlyers(chapterNum === 21 ? 0xe879f9 : 0x38bdf8);

    } else if (sceneryType === 'desert') {
      const cliffMat = this._mat({ map: getHdCliffTex(), roughness: 0.88, metalness: 0.08, flatShading: true });
      const siloMat  = this._mat({ color: 0x9e8c76, metalness: 0.42, roughness: 0.62 });
      const goldBand = this._basicMat({ color: 0xf59e0b });
      const mesas = [], silos = [], bands = [], towers = [], pipes = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          const mod = (idx + (side > 0 ? 1 : 0)) % 3;
          if (mod === 0) {
            const mx = side * (ROAD_HALF_W + 10.2 + (idx % 3) * 2.4);
            // Layered canyon mesa descending down into the y = -7 gorge
            mesas.push({ x: mx, y: -1.5, z, sx: 9.2, sy: 10.5, sz: 8.6, ry: (idx % 4) * 0.2 });
            mesas.push({ x: mx + side * 1.1, y: 4.8, z: z - 0.5, sx: 6.0, sy: 4.2, sz: 5.8 });
            mesas.push({ x: mx + side * 1.6, y: 8.1, z: z - 0.8, sx: 3.4, sy: 2.8, sz: 3.6 });
          } else if (mod === 1) {
            const fx = side * (ROAD_HALF_W + 7.4);
            silos.push({ x: fx, y: 1.4, z, sx: 3.2, sy: 7.5, sz: 3.2 });
            bands.push({ x: fx, y: 3.4, z, sx: 3.4, sy: 0.36, sz: 3.4 });
            mesas.push({ x: fx + side * 8.5, y: 0.5, z: z - 3, sx: 8.5, sy: 13.0, sz: 9.5 });
          } else {
            const tx = side * (ROAD_HALF_W + 7.6);
            towers.push({ x: tx, y: 4.4, z, sx: 1.5, sy: 11.2, sz: 1.5 });
            bands.push({ x: tx, y: 10.2, z, sx: 0.55, sy: 0.55, sz: 0.55 });
          }
        }
        // UPPER TIER: Overhead Desert Oil/Fuel Pipeline Bridge every 6 rows
        if (idx % 6 === 0) {
          pipes.push({ x: 0, y: 13.8, z, sx: 22.0, sy: 1.1, sz: 1.4 });
          bands.push({ x: 0, y: 13.2, z, sx: 18.0, sy: 0.22, sz: 1.6 });
        }
      }
      this._addBatch(this.geos.box, cliffMat, mesas);
      this._addBatch(this.geos.cyl, siloMat, silos);
      this._addBatch(this.geos.box, goldBand, bands);
      this._addBatch(this.geos.taperCyl, steelDark, towers);
      this._addBatch(this.geos.box, steelLight, pipes, { hideNearZ: -16 });
      if (!isMed) this._buildUpperFlyers(0xf59e0b);

    } else if (sceneryType === 'bridge' || sceneryType === 'dam' || sceneryType === 'sky_bridge') {
      const isDam = sceneryType === 'dam';
      const isSky = sceneryType === 'sky_bridge';
      const towerMat = this._mat({ color: isSky ? 0xd97706 : (isDam ? 0x475569 : 0x991b1b), metalness: 0.74, roughness: 0.28 });
      const glowMat  = this._basicMat({ color: isSky ? 0xfacc15 : 0x38bdf8 });
      const legs = [], crossBeams = [], cables = [], beacons = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          if (idx % 3 === 0) {
            const px = side * (ROAD_HALF_W + (isDam ? 3.2 : 2.3));
            // Towers descend deep into the ocean/clouds (y = -13 to +18)
            legs.push({ x: px, y: 3.5, z, sx: isDam ? 2.6 : 1.45, sy: 30.0, sz: isDam ? 3.2 : 1.55 });
            beacons.push({ x: px, y: 18.8, z, sx: 0.55, sy: 0.55, sz: 0.55 });
            if (!isDam) {
              cables.push({ x: px - side * 0.35, y: 9.8, z: z - 4.8, sx: 0.14, sy: 13.5, sz: 0.14, rx: -0.62 });
              cables.push({ x: px - side * 0.35, y: 9.8, z: z + 4.8, sx: 0.14, sy: 13.5, sz: 0.14, rx:  0.62 });
            }
          } else {
            legs.push({ x: side * (ROAD_HALF_W + 2.0), y: 2.2, z, sx: 0.45, sy: 7.5, sz: 0.45 });
            beacons.push({ x: side * (ROAD_HALF_W + 1.0), y: 5.8, z, sx: 0.8, sy: 0.16, sz: 0.38 });
          }
        }
        // UPPER TIER: Overhead Bridge Suspension Cross-Beam (y = +14.5)
        if (idx % 3 === 0) {
          crossBeams.push({ x: 0, y: 14.5, z, sx: (ROAD_HALF_W + 2.8) * 2, sy: 1.15, sz: 1.25 });
        }
      }
      this._addBatch(this.geos.box, towerMat, legs);
      this._addBatch(this.geos.box, steelLight, crossBeams, { hideNearZ: -16 });
      this._addBatch(this.geos.cyl, steelLight, cables);
      this._addBatch(this.geos.box, glowMat, beacons);

      // LOWER TIER: Sailing Naval Warships on Ocean (Ch 2/9) OR High Cloud Deck (Ch 12/19/24)
      if (isSky) {
        this._buildCloudLayers(chapterNum === 19 ? 0xfdba74 : 0xe0f2fe);
      } else if (!isMed) {
        this._buildLowerWarships();
      }
      if (!isMed) this._buildUpperFlyers(isSky ? 0xfacc15 : 0x38bdf8);

    } else if (sceneryType === 'volcanic') {
      const basaltMat = this._mat({ color: 0x1e1312, roughness: 0.90, metalness: 0.12, flatShading: true });
      const magmaMat  = this._basicMat({ color: 0xf97316 });
      const crags = [], veins = [], stacks = [], rings = [], arches = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          const rx = side * (ROAD_HALF_W + 8.0 + (idx % 3) * 2.5);
          if (idx % 2 === 0) {
            const h = 15 + (idx % 4) * 3.8;
            crags.push({ x: rx, y: -10 + h * 0.5, z, sx: 6.8 + (idx % 3) * 1.8, sy: h, sz: 7.4, ry: idx * 0.5 });
            veins.push({ x: rx - side * 1.8, y: 1.2, z: z + 0.5, sx: 0.5, sy: 9.5, sz: 0.5 });
          } else {
            const sxPos = side * (ROAD_HALF_W + 6.8);
            stacks.push({ x: sxPos, y: 1.8, z, sx: 2.8, sy: 18.0, sz: 2.8 });
            rings.push({ x: sxPos, y: 9.8, z, sx: 3.1, sy: 0.5, sz: 3.1 });
          }
        }
        if (idx % 5 === 0) {
          arches.push({ x: 0, y: 13.8, z, sx: 21.0, sy: 1.2, sz: 1.8 });
          rings.push({ x: 0, y: 13.1, z, sx: 18.0, sy: 0.25, sz: 2.0 });
        }
      }
      this._addBatch(this.geos.cone6, basaltMat, crags);
      this._addBatch(this.geos.box, magmaMat, veins);
      this._addBatch(this.geos.taperCyl, steelDark, stacks);
      this._addBatch(this.geos.box, magmaMat, rings);
      this._addBatch(this.geos.box, steelDark, arches, { hideNearZ: -16 });

    } else if (sceneryType === 'arctic') {
      const iceMat = this._mat({ color: 0x93c5fd, emissive: 0x0369a1, emissiveIntensity: 0.20, metalness: 0.45, roughness: 0.20, flatShading: true });
      const cyanGlow = this._basicMat({ color: 0x38bdf8 });
      const bergs = [], poles = [], lamps = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          const ix = side * (ROAD_HALF_W + 8.4 + (idx % 3) * 2.5);
          const h = 14 + (idx % 3) * 4.2;
          bergs.push({ x: ix, y: -7 + h * 0.5, z, sx: 7.4 + (idx % 2) * 2.2, sy: h, sz: 8.0, ry: idx * 0.7 });
          if (idx % 2 === 0) {
            poles.push({ x: side * (ROAD_HALF_W + 1.6), y: 2.8, z, sx: 0.26, sy: 5.6, sz: 0.26 });
            lamps.push({ x: side * (ROAD_HALF_W + 0.85), y: 5.5, z, sx: 0.85, sy: 0.16, sz: 0.36 });
          }
        }
      }
      this._addBatch(this.geos.cone5, iceMat, bergs);
      this._addBatch(this.geos.cyl, steelLight, poles);
      this._addBatch(this.geos.box, cyanGlow, lamps);
      if (!isMed) this._buildCloudLayers(0xbae6fd);

    } else if (sceneryType === 'tunnel') {
      const concMat = this._mat({ color: 0x293548, roughness: 0.82, metalness: 0.24 });
      const amberMat = this._basicMat({ color: 0xf59e0b });
      const walls = [], arches = [], lamps = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          walls.push({ x: side * (ROAD_HALF_W + 3.4), y: 5.2, z, sx: 2.4, sy: 12.0, sz: step + 1.2 });
          lamps.push({ x: side * (ROAD_HALF_W + 2.0), y: 6.4, z, sx: 0.75, sy: 0.18, sz: 1.4 });
        }
        if (idx % 2 === 0) {
          arches.push({ x: 0, y: 2.2, z, sx: 1, sy: 1, sz: 1 });
        }
      }
      this._addBatch(this.geos.box, concMat, walls);
      this._addBatch(this.geos.tunnelArch, concMat, arches, { hideNearZ: -8 });
      this._addBatch(this.geos.box, amberMat, lamps);

    } else if (sceneryType === 'jungle') {
      const trunkMat = this._mat({ color: 0x3b2316, roughness: 0.92 });
      const leafDark = this._mat({ color: 0x0f5e2e, roughness: 0.78, flatShading: true });
      const leafMid  = this._mat({ color: 0x16803d, roughness: 0.74, flatShading: true });
      const greenGlow = this._basicMat({ color: 0x4ade80 });
      const trunks = [], crownsA = [], crownsB = [], lamps = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          for (let k = 0; k < 2; k++) {
            const tx = side * (ROAD_HALF_W + 5.2 + k * 6.0 + (idx % 2) * 1.4);
            const tz = z - k * 3.8;
            trunks.push({ x: tx, y: 1.5, z: tz, sx: 1.1, sy: 14.0, sz: 1.1 });
            crownsA.push({ x: tx, y: 7.4 + k * 1.2, z: tz, sx: 6.4, sy: 5.2, sz: 6.4, ry: idx + k });
            crownsB.push({ x: tx, y: 10.6 + k * 1.4, z: tz, sx: 4.5, sy: 4.4, sz: 4.5, ry: idx * 2 });
          }
          if (idx % 2 === 0) {
            lamps.push({ x: side * (ROAD_HALF_W + 0.8), y: 5.2, z, sx: 0.75, sy: 0.16, sz: 0.35 });
          }
        }
      }
      this._addBatch(this.geos.taperCyl, trunkMat, trunks);
      this._addBatch(this.geos.cone6, leafDark, crownsA);
      this._addBatch(this.geos.cone6, leafMid, crownsB);
      this._addBatch(this.geos.box, greenGlow, lamps);

    } else if (sceneryType === 'runway' || sceneryType === 'reactor') {
      const isReactor = sceneryType === 'reactor';
      const accentCol = chapterNum === 22 ? 0xef4444 : (isReactor ? 0x4ade80 : 0xfacc15);
      const glowMat = this._basicMat({ color: accentCol });
      const towers = [], trims = [], pipes = [], lamps = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          lamps.push({ x: side * (ROAD_HALF_W + 0.85), y: 5.2, z, sx: 0.78, sy: 0.16, sz: 0.36 });
          if (idx % 2 === 0) {
            const bx = side * (ROAD_HALF_W + 9.4);
            if (isReactor) {
              towers.push({ x: bx, y: -6.0, z, sx: 1.15, sy: 1.35, sz: 1.15 });
              trims.push({ x: bx, y: 12.6, z, sx: 5.8, sy: 0.45, sz: 5.8 });
            } else {
              towers.push({ x: bx, y: 2.8, z, sx: 7.2, sy: 5.6, sz: 8.2 });
              trims.push({ x: bx, y: 5.8, z, sx: 7.4, sy: 0.38, sz: 8.4 });
            }
          }
        }
        if (isReactor && idx % 5 === 0) {
          pipes.push({ x: 0, y: 13.8, z, sx: 22.0, sy: 1.2, sz: 1.6 });
          trims.push({ x: 0, y: 13.1, z, sx: 19.0, sy: 0.26, sz: 1.8 });
        }
      }
      this._addBatch(isReactor ? this.geos.coolingTower : this.geos.box, steelDark, towers);
      this._addBatch(this.geos.box, glowMat, trims);
      this._addBatch(this.geos.box, steelLight, pipes, { hideNearZ: -16 });
      this._addBatch(this.geos.box, glowMat, lamps);
      if (!isMed) this._buildUpperFlyers(accentCol);

    } else {
      // ORBITAL / DEEP SPACE / RIFT THRONE (Ch 0, 14, 16-18, 20, 23, 25)
      const orbMat = this._mat({ color: 0x161438, metalness: 0.86, roughness: 0.22 });
      const solarMat = this._mat({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45, metalness: 0.9, roughness: 0.16 });
      const accentHex = (chapterNum === 25 || chapterNum === 14 || chapterNum === 0) ? 0xfacc15 : (chapterNum === 23 ? 0xc084fc : 0x22d3ee);
      const glowA = this._basicMat({ color: accentHex });
      const glowB = this._basicMat({ color: 0x38bdf8 });

      const pylons = [], wings = [], strips = [], archesA = [], archesB = [];
      let idx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step) {
        idx++;
        for (const side of [-1, 1]) {
          // Tall monolith pylons anchored deep into the space void (y = -15..+9)
          pylons.push({ x: side * (ROAD_HALF_W + 2.6), y: -2.5, z, sx: 1.25, sy: 22.0, sz: 1.25, rz: side * -0.14 });
          wings.push({ x: side * (ROAD_HALF_W + 7.2), y: 5.2, z, sx: 7.4, sy: 0.22, sz: 3.0, rz: side * 0.22 });
          strips.push({ x: side * (ROAD_HALF_W + 2.0), y: 3.8, z, sx: 0.26, sy: 7.4, sz: 0.26 });
        }
        // UPPER TIER: Colossal Cosmic Portal Arch Rings!
        if (idx % 3 === 0) {
          (idx % 6 === 0 ? archesA : archesB).push({ x: 0, y: 2.8, z, sx: 1, sy: 1, sz: 1 });
        }
      }
      this._addBatch(this.geos.box, orbMat, pylons);
      this._addBatch(this.geos.box, solarMat, wings);
      this._addBatch(this.geos.box, glowA, strips);
      this._addBatch(this.geos.arch, glowA, archesA, { hideNearZ: -12 });
      this._addBatch(this.geos.arch, glowB, archesB, { hideNearZ: -12 });
      if (!isMed) this._buildUpperFlyers(accentHex);
    }
  }

  _buildLowerNeonTraffic() {
    const cyanMat = this._basicMat({ color: 0x22d3ee, transparent: true, opacity: 0.85 });
    const pinkMat = this._basicMat({ color: 0xf43f5e, transparent: true, opacity: 0.85 });
    const lanesA = [], lanesB = [];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lx = side * (ROAD_HALF_W + 4.2 + (i % 4) * 3.4);
      const lz = CORRIDOR_MIN_Z + (i / 24) * CORRIDOR_SPAN;
      (i % 2 === 0 ? lanesA : lanesB).push({ x: lx, y: -10.8, z: lz, sx: 0.32, sy: 0.16, sz: 3.6 });
    }
    this._addBatch(this.geos.box, cyanMat, lanesA, { speedMult: 1.85 });
    this._addBatch(this.geos.box, pinkMat, lanesB, { speedMult: 0.55 });
  }

  _buildLowerWarships() {
    const hullMat = this._mat({ color: 0x1e293b, metalness: 0.72, roughness: 0.34 });
    const deckMat = this._mat({ color: 0x64748b, metalness: 0.75, roughness: 0.30 });
    const glowMat = this._basicMat({ color: 0xfacc15 });
    const hulls = [], decks = [], lights = [];
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = side * (ROAD_HALF_W + 13.5 + (i % 3) * 4.5);
      const sz = CORRIDOR_MIN_Z + i * 32;
      hulls.push({ x: sx, y: -10.6, z: sz, sx: 4.4, sy: 2.0, sz: 15.0 });
      decks.push({ x: sx, y: -8.9, z: sz - 1.5, sx: 2.6, sy: 2.4, sz: 5.0 });
      lights.push({ x: sx, y: -7.5, z: sz - 1.5, sx: 1.2, sy: 0.25, sz: 0.6 });
    }
    this._addBatch(this.geos.box, hullMat, hulls, { speedMult: 0.65 });
    this._addBatch(this.geos.box, deckMat, decks, { speedMult: 0.65 });
    this._addBatch(this.geos.box, glowMat, lights, { speedMult: 0.65 });
  }

  _buildCloudLayers(hexCol) {
    const cloudMat = this._basicMat({ color: hexCol, transparent: true, opacity: 0.22, depthWrite: false });
    const clouds = [];
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const isUpper = i % 4 === 0;
      clouds.push({
        x: side * (ROAD_HALF_W + 6.0 + (i % 5) * 4.2),
        y: isUpper ? (13.5 + (i % 3) * 2.0) : (-12.5 - (i % 3) * 1.8),
        z: CORRIDOR_MIN_Z + (i / 16) * CORRIDOR_SPAN,
        sx: 12 + (i % 4) * 4,
        sy: 1.4,
        sz: 10 + (i % 3) * 4
      });
    }
    this._addBatch(this.geos.cloudPuff, cloudMat, clouds, { speedMult: 0.42 });
  }

  _buildUpperFlyers(accentHex) {
    const jetMat = this._mat({ color: 0x0f172a, emissive: accentHex, emissiveIntensity: 0.65, metalness: 0.85, roughness: 0.22 });
    const jets = [];
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      jets.push({
        x: side * (4.0 + (i % 2) * 7.5),
        y: 13.5 + (i % 3) * 2.2,
        z: -25 - i * 44,
        sx: 1.25,
        sy: 1.25,
        sz: 1.25,
        rz: side * -0.18
      });
    }
    this._addBatch(this.geos.flyerJet, jetMat, jets, { speedMult: 2.15 });
  }

  update(dt, worldSpeed) {
    this.time += dt;
    const d = this._dummy;
    for (let b = 0; b < this.batches.length; b++) {
      const rec = this.batches[b];
      const dz = worldSpeed * rec.speedMult * dt;
      const items = rec.items;
      const span = rec.maxZ - rec.minZ;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        it.z += dz;
        if (it.z > rec.maxZ) it.z -= span;
        d.position.set(it.x, it.y, it.z);
        d.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        const isOverheadSpan = (rec.hideNearZ !== null) || (Math.abs(it.x) < 1.0 && it.y >= 8.5 && (it.sx ?? 1) >= 10);
        const cutoffZ = rec.hideNearZ !== null ? rec.hideNearZ : -16;
        if (isOverheadSpan && it.z > cutoffZ) {
          d.scale.set(0.0001, 0.0001, 0.0001);
        } else {
          d.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
        }
        d.updateMatrix();
        rec.mesh.setMatrixAt(i, d.matrix);
      }
      rec.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
