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
import { modelLoader } from './model_loader.js';

const _glbKitPartsCache = new Map();

const HORIZONTAL_ENV_KITS = new Set([
  'env_ocean_warship', 'env_desert_mesa', 'env_desert_bunker',
  'env_volc_crag', 'env_volc_generator', 'env_neon_helipad',
  'env_arctic_glacier', 'env_arctic_outpost', 'env_arctic_cryo',
  'env_jungle_tree', 'env_jungle_temple', 'env_jungle_hydro',
  'env_reactor_dome', 'env_reactor_substation', 'env_reactor_depot',
  'env_orbital_station', 'env_orbital_telescope', 'env_orbital_relay', 'env_orbital_dock'
]);

export function getBiomeEnvKitIds(sceneryType) {
  if (sceneryType === 'desert') return ['env_desert_mesa', 'env_desert_silo', 'env_desert_radar', 'env_desert_bunker'];
  if (sceneryType === 'bridge' || sceneryType === 'dam') return ['env_ocean_pylon', 'env_ocean_crane', 'env_ocean_warship', 'env_ocean_rig'];
  if (sceneryType === 'neon_city') return ['env_neon_tower_a', 'env_neon_tower_b', 'env_neon_billboard', 'env_neon_helipad'];
  if (sceneryType === 'volcanic') return ['env_volc_crag', 'env_volc_smelter', 'env_volc_generator', 'env_volc_arch'];
  return [];
}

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
    this._buildToken = 0;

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
    this._buildToken = (this._buildToken || 0) + 1;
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

    _extractNormalizedGlbParts(modelId, rawScene) {
    if (_glbKitPartsCache.has(modelId)) return _glbKitPartsCache.get(modelId);
    rawScene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rawScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const hNorm = HORIZONTAL_ENV_KITS.has(modelId) ? Math.max(size.x, size.y, size.z, 0.001) : Math.max(size.y, 0.001);
    const invH = 1.0 / hNorm;
    const normMat = new THREE.Matrix4()
      .makeScale(invH, invH, invH)
      .multiply(new THREE.Matrix4().makeTranslation(-center.x, -box.min.y, -center.z));

    const parts = [];
    rawScene.traverse((ch) => {
      if (!ch.isMesh || !ch.geometry) return;
      const g = ch.geometry.clone();
      g.applyMatrix4(ch.matrixWorld);
      g.applyMatrix4(normMat);
      if (!g.attributes.normal) g.computeVertexNormals();
      const mat = Array.isArray(ch.material) ? ch.material[0] : ch.material;
      if (mat) parts.push({ geometry: g, material: mat });
    });
    _glbKitPartsCache.set(modelId, parts);
    return parts;
  }

  _scheduleGlbKit(modelId, placements, options = {}) {
    if (!placements || !placements.length) return;
    const tok = this._buildToken;
    const mount = (rawScene) => {
      if (!rawScene || tok !== this._buildToken) return;
      const parts = this._extractNormalizedGlbParts(modelId, rawScene);
      if (!parts || !parts.length) return;
      for (const part of parts) {
        this._addBatch(part.geometry, part.material, placements, {
          speedMult: options.speedMult ?? 1.0,
          minZ: options.minZ,
          maxZ: options.maxZ,
          hideNearZ: options.hideNearZ ?? null,
          noShadow: options.noShadow
        });
      }
      if (Array.isArray(options.replaceBatches)) {
        for (const rec of options.replaceBatches) {
          if (rec && rec.mesh) rec.mesh.visible = false;
        }
      }
    };

    const cachedUrl = modelLoader.getModelUrl('env_kits', modelId);
    if (cachedUrl && modelLoader.rawCache.has(cachedUrl)) {
      mount(modelLoader.rawCache.get(cachedUrl));
      return;
    }

    modelLoader.loadManifest()
      .then(() => modelLoader.preload('env_kits', modelId))
      .then((raw) => mount(raw))
      .catch(() => {});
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
      const bTowersA = this._addBatch(this.geos.box, facA, towersA);
      const bTowersB = this._addBatch(this.geos.box, facB, towersB);
      const bCrowns = this._addBatch(this.geos.box, steelDark, crowns);
      const bTrims = this._addBatch(this.geos.box, trimMat, trims);
      const bSpires = this._addBatch(this.geos.cyl, steelLight, spires);
      const bBeacons = this._addBatch(this.geos.box, beaconMat, beacons);
      this._addBatch(this.geos.box, steelDark, skyBridges, { hideNearZ: -16 });

      if (!isRuins) {
        const glbTA = [], glbTB = [], glbBill = [], glbHeli = [];
        let gIdx = 0;
        for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step * 2) {
          gIdx++;
          for (const side of [-1, 1]) {
            const hA = 26 + ((gIdx * 5 + (side > 0 ? 2 : 0)) % 4) * 5.0;
            const bx = side * (ROAD_HALF_W + 10.5 + (gIdx % 2) * 3.0);
            const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
            if ((gIdx + (side > 0 ? 1 : 0)) % 2 === 0) {
              glbTA.push({ x: bx, y: -6.0, z, sx: hA, sy: hA, sz: hA, ry: rotY });
            } else {
              glbTB.push({ x: bx, y: -6.0, z, sx: hA, sy: hA, sz: hA, ry: rotY });
            }
            if (gIdx % 2 === 0) {
              glbBill.push({ x: side * (ROAD_HALF_W + 5.8), y: -2.0, z: z - step * 0.9, sx: 14.5, sy: 14.5, sz: 14.5, ry: rotY });
            } else {
              glbHeli.push({ x: side * (ROAD_HALF_W + 9.2), y: -1.5, z: z - step * 0.9, sx: 13.5, sy: 13.5, sz: 13.5, ry: rotY });
            }
          }
        }
        this._scheduleGlbKit('env_neon_tower_a', glbTA, { replaceBatches: [bTowersA, bCrowns, bSpires, bBeacons] });
        this._scheduleGlbKit('env_neon_tower_b', glbTB, { replaceBatches: [bTowersB, bTrims] });
        this._scheduleGlbKit('env_neon_billboard', glbBill);
        this._scheduleGlbKit('env_neon_helipad', glbHeli);
      }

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
      const bMesas = this._addBatch(this.geos.box, cliffMat, mesas);
      const bSilos = this._addBatch(this.geos.cyl, siloMat, silos);
      const bBands = this._addBatch(this.geos.box, goldBand, bands);
      const bTowers = this._addBatch(this.geos.taperCyl, steelDark, towers);
      this._addBatch(this.geos.box, steelLight, pipes, { hideNearZ: -16 });

      const glbMesas = [], glbSilos = [], glbRadars = [], glbBunkers = [];
      let dIdx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step * 2) {
        dIdx++;
        for (const side of [-1, 1]) {
          const mod = (dIdx + (side > 0 ? 1 : 0)) % 4;
          const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
          if (mod === 0) {
            const h = 19.5 + (dIdx % 3) * 3.2;
            glbMesas.push({ x: side * (ROAD_HALF_W + 14.5 + (dIdx % 2) * 3.0), y: -2.2, z, sx: h, sy: h, sz: h, ry: (dIdx % 4) * 0.75 });
          } else if (mod === 1) {
            glbSilos.push({ x: side * (ROAD_HALF_W + 9.2), y: -1.4, z, sx: 11.8, sy: 11.8, sz: 11.8, ry: rotY });
          } else if (mod === 2) {
            glbRadars.push({ x: side * (ROAD_HALF_W + 8.8), y: -1.2, z, sx: 14.5, sy: 14.5, sz: 14.5, ry: rotY });
          } else {
            glbBunkers.push({ x: side * (ROAD_HALF_W + 9.8), y: -1.2, z, sx: 11.5, sy: 11.5, sz: 11.5, ry: rotY });
          }
        }
      }
      this._scheduleGlbKit('env_desert_mesa', glbMesas, { replaceBatches: [bMesas] });
      this._scheduleGlbKit('env_desert_silo', glbSilos, { replaceBatches: [bSilos, bBands] });
      this._scheduleGlbKit('env_desert_radar', glbRadars, { replaceBatches: [bTowers] });
      this._scheduleGlbKit('env_desert_bunker', glbBunkers);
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
      const bLegs = this._addBatch(this.geos.box, towerMat, legs);
      const bCross = this._addBatch(this.geos.box, steelLight, crossBeams, { hideNearZ: -16 });
      const bCables = this._addBatch(this.geos.cyl, steelLight, cables);
      const bBeacons = this._addBatch(this.geos.box, glowMat, beacons);

      if (!isSky) {
        const glbPylons = [], glbCranes = [], glbRigs = [];
        let oIdx = 0;
        for (let z = CORRIDOR_MAX_Z - 6; z >= CORRIDOR_MIN_Z; z -= step * 3) {
          oIdx++;
          for (const side of [-1, 1]) {
            const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
            glbPylons.push({ x: side * (ROAD_HALF_W + 5.4), y: -11.5, z, sx: 28.0, sy: 28.0, sz: 28.0, ry: rotY });
            if (oIdx % 2 === 0) {
              glbCranes.push({ x: side * (ROAD_HALF_W + 13.5), y: -9.5, z: z - step * 1.4, sx: 20.5, sy: 20.5, sz: 20.5, ry: rotY });
            } else {
              glbRigs.push({ x: side * (ROAD_HALF_W + 21.0), y: -12.0, z: z - step * 1.4, sx: 22.0, sy: 22.0, sz: 22.0, ry: rotY });
            }
          }
        }
        this._scheduleGlbKit('env_ocean_pylon', glbPylons, { replaceBatches: [bLegs, bCross, bCables, bBeacons] });
        this._scheduleGlbKit('env_ocean_crane', glbCranes);
        this._scheduleGlbKit('env_ocean_rig', glbRigs, { speedMult: 0.72 });
      }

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
      const bCrags = this._addBatch(this.geos.cone6, basaltMat, crags);
      const bVeins = this._addBatch(this.geos.box, magmaMat, veins);
      const bStacks = this._addBatch(this.geos.taperCyl, steelDark, stacks);
      const bRings = this._addBatch(this.geos.box, magmaMat, rings);
      const bArches = this._addBatch(this.geos.box, steelDark, arches, { hideNearZ: -16 });

      const glbCrags = [], glbSmelters = [], glbGens = [], glbArches = [];
      let vIdx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step * 2) {
        vIdx++;
        for (const side of [-1, 1]) {
          const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
          const mod = (vIdx + (side > 0 ? 1 : 0)) % 3;
          if (mod === 0) {
            const h = 18.0 + (vIdx % 3) * 3.0;
            glbCrags.push({ x: side * (ROAD_HALF_W + 12.8), y: -3.0, z, sx: h, sy: h, sz: h, ry: vIdx * 0.9 });
          } else if (mod === 1) {
            glbSmelters.push({ x: side * (ROAD_HALF_W + 11.4), y: -2.0, z, sx: 13.5, sy: 13.5, sz: 13.5, ry: rotY });
          } else {
            glbGens.push({ x: side * (ROAD_HALF_W + 11.2), y: -1.8, z, sx: 15.0, sy: 15.0, sz: 15.0, ry: rotY });
          }
        }
        if (vIdx % 3 === 0) {
          glbArches.push({ x: 0, y: -1.5, z, sx: 16.5, sy: 16.5, sz: 16.5, ry: 0 });
        }
      }
      this._scheduleGlbKit('env_volc_crag', glbCrags, { replaceBatches: [bCrags, bVeins] });
      this._scheduleGlbKit('env_volc_smelter', glbSmelters, { replaceBatches: [bStacks, bRings] });
      this._scheduleGlbKit('env_volc_generator', glbGens);
      this._scheduleGlbKit('env_volc_arch', glbArches, { hideNearZ: -16, replaceBatches: [bArches] });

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
      const bBergs = this._addBatch(this.geos.cone5, iceMat, bergs);
      this._addBatch(this.geos.cyl, steelLight, poles);
      this._addBatch(this.geos.box, cyanGlow, lamps);

      const glbGlaciers = [], glbOutposts = [], glbArcRadars = [], glbCryos = [];
      let aIdx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step * 2) {
        aIdx++;
        for (const side of [-1, 1]) {
          const mod = (aIdx + (side > 0 ? 1 : 0)) % 4;
          const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
          if (mod === 0) {
            const h = 18.0 + (aIdx % 3) * 3.0;
            glbGlaciers.push({ x: side * (ROAD_HALF_W + 13.5 + (aIdx % 2) * 2.8), y: -2.4, z, sx: h, sy: h, sz: h, ry: (aIdx % 4) * 0.75 });
          } else if (mod === 1) {
            glbOutposts.push({ x: side * (ROAD_HALF_W + 11.2), y: -1.4, z, sx: 13.5, sy: 13.5, sz: 13.5, ry: rotY });
          } else if (mod === 2) {
            glbArcRadars.push({ x: side * (ROAD_HALF_W + 9.2), y: -1.2, z, sx: 16.5, sy: 16.5, sz: 16.5, ry: rotY });
          } else {
            glbCryos.push({ x: side * (ROAD_HALF_W + 10.6), y: -1.4, z, sx: 13.2, sy: 13.2, sz: 13.2, ry: rotY });
          }
        }
      }
      this._scheduleGlbKit('env_arctic_glacier', glbGlaciers, { replaceBatches: [bBergs] });
      this._scheduleGlbKit('env_arctic_outpost', glbOutposts);
      this._scheduleGlbKit('env_arctic_radar', glbArcRadars);
      this._scheduleGlbKit('env_arctic_cryo', glbCryos);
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
      const bTrunks = this._addBatch(this.geos.taperCyl, trunkMat, trunks);
      const bCrownsA = this._addBatch(this.geos.cone6, leafDark, crownsA);
      const bCrownsB = this._addBatch(this.geos.cone6, leafMid, crownsB);
      this._addBatch(this.geos.box, greenGlow, lamps);

      const glbTrees = [], glbTemples = [], glbJTowers = [], glbHydros = [];
      let jIdx = 0;
      for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step * 2) {
        jIdx++;
        for (const side of [-1, 1]) {
          const mod = (jIdx + (side > 0 ? 1 : 0)) % 4;
          const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
          if (mod === 0) {
            const h = 18.5 + (jIdx % 3) * 2.8;
            glbTrees.push({ x: side * (ROAD_HALF_W + 10.5 + (jIdx % 2) * 3.2), y: -1.8, z, sx: h, sy: h, sz: h, ry: (jIdx % 4) * 0.9 });
          } else if (mod === 1) {
            glbTemples.push({ x: side * (ROAD_HALF_W + 13.2), y: -1.8, z, sx: 16.5, sy: 16.5, sz: 16.5, ry: rotY });
          } else if (mod === 2) {
            glbJTowers.push({ x: side * (ROAD_HALF_W + 8.6), y: -1.2, z, sx: 14.5, sy: 14.5, sz: 14.5, ry: rotY });
          } else {
            glbHydros.push({ x: side * (ROAD_HALF_W + 11.4), y: -1.6, z, sx: 14.2, sy: 14.2, sz: 14.2, ry: rotY });
          }
        }
      }
      this._scheduleGlbKit('env_jungle_tree', glbTrees, { replaceBatches: [bTrunks, bCrownsA, bCrownsB] });
      this._scheduleGlbKit('env_jungle_temple', glbTemples);
      this._scheduleGlbKit('env_jungle_tower', glbJTowers);
      this._scheduleGlbKit('env_jungle_hydro', glbHydros);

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
      const bReactTowers = this._addBatch(isReactor ? this.geos.coolingTower : this.geos.box, steelDark, towers);
      const bReactTrims = this._addBatch(this.geos.box, glowMat, trims);
      this._addBatch(this.geos.box, steelLight, pipes, { hideNearZ: -16 });
      this._addBatch(this.geos.box, glowMat, lamps);

      if (isReactor) {
        const glbCool = [], glbDomes = [], glbSubs = [], glbDepots = [];
        let rIdx = 0;
        for (let z = CORRIDOR_MAX_Z - 4; z >= CORRIDOR_MIN_Z; z -= step * 2) {
          rIdx++;
          for (const side of [-1, 1]) {
            const mod = (rIdx + (side > 0 ? 1 : 0)) % 4;
            const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
            if (mod === 0) {
              glbCool.push({ x: side * (ROAD_HALF_W + 12.6), y: -2.4, z, sx: 18.5, sy: 18.5, sz: 18.5, ry: rotY });
            } else if (mod === 1) {
              glbDomes.push({ x: side * (ROAD_HALF_W + 13.4), y: -2.0, z, sx: 17.5, sy: 17.5, sz: 17.5, ry: rotY });
            } else if (mod === 2) {
              glbSubs.push({ x: side * (ROAD_HALF_W + 11.2), y: -1.4, z, sx: 14.5, sy: 14.5, sz: 14.5, ry: rotY });
            } else {
              glbDepots.push({ x: side * (ROAD_HALF_W + 10.8), y: -1.4, z, sx: 14.0, sy: 14.0, sz: 14.0, ry: rotY });
            }
          }
        }
        this._scheduleGlbKit('env_reactor_cooling', glbCool, { replaceBatches: [bReactTowers, bReactTrims] });
        this._scheduleGlbKit('env_reactor_dome', glbDomes);
        this._scheduleGlbKit('env_reactor_substation', glbSubs);
        this._scheduleGlbKit('env_reactor_depot', glbDepots);
      }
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
      const bOrbPylons = this._addBatch(this.geos.box, orbMat, pylons);
      const bOrbWings = this._addBatch(this.geos.box, solarMat, wings);
      const bOrbStrips = this._addBatch(this.geos.box, glowA, strips);
      this._addBatch(this.geos.arch, glowA, archesA, { hideNearZ: -12 });
      this._addBatch(this.geos.arch, glowB, archesB, { hideNearZ: -12 });

      const glbStations = [], glbScopes = [], glbRelays = [], glbDocks = [];
      let sIdx = 0;
      for (let z = CORRIDOR_MAX_Z - 6; z >= CORRIDOR_MIN_Z; z -= step * 2) {
        sIdx++;
        for (const side of [-1, 1]) {
          const mod = (sIdx + (side > 0 ? 1 : 0)) % 4;
          const rotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
          if (mod === 0) {
            glbStations.push({ x: side * (ROAD_HALF_W + 13.5), y: 1.5, z, sx: 18.5, sy: 18.5, sz: 18.5, ry: rotY, rz: side * 0.14 });
          } else if (mod === 1) {
            glbScopes.push({ x: side * (ROAD_HALF_W + 11.8), y: 2.2, z, sx: 15.5, sy: 15.5, sz: 15.5, ry: rotY, rz: side * -0.12 });
          } else if (mod === 2) {
            glbRelays.push({ x: side * (ROAD_HALF_W + 12.8), y: 2.8, z, sx: 16.5, sy: 16.5, sz: 16.5, ry: rotY, rz: side * 0.16 });
          } else {
            glbDocks.push({ x: side * (ROAD_HALF_W + 14.8), y: -2.5, z, sx: 19.5, sy: 19.5, sz: 19.5, ry: rotY });
          }
        }
      }
      this._scheduleGlbKit('env_orbital_station', glbStations, { speedMult: 0.85, replaceBatches: [bOrbWings] });
      this._scheduleGlbKit('env_orbital_telescope', glbScopes, { speedMult: 0.85 });
      this._scheduleGlbKit('env_orbital_relay', glbRelays, { speedMult: 0.85 });
      this._scheduleGlbKit('env_orbital_dock', glbDocks, { speedMult: 0.85, replaceBatches: [bOrbPylons, bOrbStrips] });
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
    const bHulls = this._addBatch(this.geos.box, hullMat, hulls, { speedMult: 0.65 });
    const bDecks = this._addBatch(this.geos.box, deckMat, decks, { speedMult: 0.65 });
    const bLights = this._addBatch(this.geos.box, glowMat, lights, { speedMult: 0.65 });
    const glbShips = hulls.map((h, idx) => ({
      x: h.x, y: -11.4, z: h.z, sx: 24.0, sy: 24.0, sz: 24.0, ry: idx % 2 === 0 ? 0 : Math.PI
    }));
    this._scheduleGlbKit('env_ocean_warship', glbShips, { speedMult: 0.65, replaceBatches: [bHulls, bDecks, bLights] });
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
        x: side * (7.2 + (i % 2) * 7.5),
        y: 11.2 + (i % 3) * 1.6,
        z: -28 - i * 44,
        sx: 1.15,
        sy: 1.15,
        sz: 1.15,
        rz: side * -0.16
      });
    }
    this._addBatch(this.geos.flyerJet, jetMat, jets, { speedMult: 2.15, hideNearZ: -22, noShadow: true });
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
        if (this._fpvClear && rec.hideNearZ !== null) { if (rec.mesh) rec.mesh.visible = false; continue; }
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

  setFpvOverheadClear(isFpv) {
    this._fpvClear = Boolean(isFpv);
    if (Array.isArray(this.batches)) {
      for (const rec of this.batches) {
        if (rec && rec.hideNearZ !== null && rec.mesh) {
          rec.mesh.visible = !this._fpvClear;
        }
      }
    }
    if (Array.isArray(this._batches)) {
      for (const rec of this._batches) {
        if (rec && rec.hideNearZ !== null && rec.mesh) {
          rec.mesh.visible = !this._fpvClear;
        }
      }
    }
  }
}
