/**
 * Infinite Evolution — AAA 3D Highway Environment, Lit-Window Skyscrapers & 2-Layer Skyline (v2.1.5)
 * Major Architectural Overhaul:
 *  - Procedural 256x512 Lit-Window Skyscraper Facade PBR Textures (4 colorways, zero external bloat!)
 *  - 2-Layer Depth Neon Metropolis: Stepped podium/tower/crown skyscrapers, rooftop aviation beacons,
 *    tilted holographic cyber-billboards, roadside elevated sidewalks, curved streetlamps + giant outer skyline!
 *  - Layered Desert Sandstone Mesas, steel radar/oil derricks, fuel silos & solar light poles!
 *  - Monumental Sea Bridge Suspension Towers with diagonal tension cables, animated shimmering ocean & naval ships!
 *  - Orbital Space Highway with tilted glowing energy arch rings & solar array wings!
 *  - Zero runtime GPU allocations (pooled scorch marks & tire trails).
 */
import { THREE, loadTexture3D, getScorchTexture } from './three_bridge.js';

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
      ctx.moveTo(16 + i * 24, 14);
      ctx.lineTo(30 + i * 24, 32);
      ctx.lineTo(16 + i * 24, 50);
      ctx.lineTo(24 + i * 24, 50);
      ctx.lineTo(38 + i * 24, 32);
      ctx.lineTo(24 + i * 24, 14);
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

let _desertCliffTex = null;
function getDesertCliffTex() {
  if (_desertCliffTex) return _desertCliffTex;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.00, '#c26932');
  g.addColorStop(0.22, '#9a4a1f');
  g.addColorStop(0.45, '#b85c28');
  g.addColorStop(0.68, '#7c3614');
  g.addColorStop(0.85, '#a85122');
  g.addColorStop(1.00, '#5e270d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(255,220,170,0.12)';
  for (let y = 8; y < 128; y += 16) ctx.fillRect(0, y, 128, 3);
  _desertCliffTex = new THREE.CanvasTexture(c);
  _desertCliffTex.colorSpace = THREE.SRGBColorSpace;
  return _desertCliffTex;
}

let _oceanTex = null;
function getOceanWaterTex() {
  if (_oceanTex) return _oceanTex;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#075985';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const x = (i * 47) % 256;
    const y = (i * 83) % 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(186,230,253,0.34)' : 'rgba(12,74,110,0.48)';
    ctx.fillRect(x, y, 36 + (i % 24), 4);
  }
  _oceanTex = new THREE.CanvasTexture(c);
  _oceanTex.colorSpace = THREE.SRGBColorSpace;
  _oceanTex.wrapS = THREE.RepeatWrapping;
  _oceanTex.wrapT = THREE.RepeatWrapping;
  _oceanTex.repeat.set(10, 14);
  return _oceanTex;
}

let _desertSandTex = null;
function getDesertSandTex() {
  if (_desertSandTex) return _desertSandTex;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#bd7b42';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 20) {
    ctx.fillStyle = y % 40 === 0 ? 'rgba(254,215,170,0.16)' : 'rgba(120,53,15,0.14)';
    ctx.fillRect(0, y, 256, 8);
  }
  _desertSandTex = new THREE.CanvasTexture(c);
  _desertSandTex.colorSpace = THREE.SRGBColorSpace;
  _desertSandTex.wrapS = THREE.RepeatWrapping;
  _desertSandTex.wrapT = THREE.RepeatWrapping;
  _desertSandTex.repeat.set(8, 12);
  return _desertSandTex;
}

let _cityGridTex = null;
function getCityGroundTex() {
  if (_cityGridTex) return _cityGridTex;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d132a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 2;
  for (let p = 0; p <= 256; p += 32) {
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(256, p); ctx.stroke();
  }
  _cityGridTex = new THREE.CanvasTexture(c);
  _cityGridTex.colorSpace = THREE.SRGBColorSpace;
  _cityGridTex.wrapS = THREE.RepeatWrapping;
  _cityGridTex.wrapT = THREE.RepeatWrapping;
  _cityGridTex.repeat.set(12, 16);
  return _cityGridTex;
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
    this.sceneryGroup = new THREE.Group();
    this.group.add(this.sceneryGroup);
    this.sceneryRows = [];
    this.beaconMeshes = [];
    this.gantries = [];

    this._buildCoreRoad();
    this._buildGuardrails();
    this._buildGantries();
    this._initDecalPools();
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
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.36 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    const pilGeo = new THREE.BoxGeometry(0.62, 8.2, 0.62);
    const armGeo = new THREE.BoxGeometry(2.1, 0.26, 0.34);
    const stripGeo = new THREE.BoxGeometry(0.14, 6.8, 0.68);
    const lampGeo = new THREE.BoxGeometry(0.85, 0.16, 0.44);

    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      for (const side of [-1, 1]) {
        const baseX = side * (ROAD_HALF_W + 1.35);
        const pil = new THREE.Mesh(pilGeo, silverMat);
        pil.position.set(baseX, 4.1, 0);
        pil.rotation.z = side * 0.10;
        g.add(pil);

        const strip = new THREE.Mesh(stripGeo, glowMat);
        strip.position.set(baseX - side * 0.28, 3.9, 0);
        strip.rotation.z = side * 0.10;
        g.add(strip);

        const arm = new THREE.Mesh(armGeo, darkMat);
        arm.position.set(baseX - side * 1.05, 8.1, 0);
        arm.rotation.z = side * -0.18;
        g.add(arm);

        const lamp = new THREE.Mesh(lampGeo, goldMat);
        lamp.position.set(baseX - side * 1.55, 7.9, 0);
        g.add(lamp);
      }
      g.position.z = -38 - i * 68;
      this.group.add(g);
      this.gantries.push(g);
    }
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
    const step = propDensity < 0.8 ? 17 : 13;

    const steelDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.34 });
    const steelLight = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.24 });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const neonPink = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const neonGold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const beaconRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.11, 5.4, 6);
    const lampArmGeo = new THREE.BoxGeometry(1.35, 0.14, 0.22);
    const lampHeadGeo = new THREE.BoxGeometry(0.75, 0.12, 0.34);

    if (type === 'neon_city') {
      const facMats = [
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('cy', '#111b33', '#22d3ee', '#38bdf8'), emissive: 0x164e63, emissiveMap: getSkyscraperFacadeTex('cy', '#111b33', '#22d3ee', '#38bdf8'), emissiveIntensity: 0.78, metalness: 0.55, roughness: 0.32 }),
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('pk', '#1b1130', '#f43f5e', '#c084fc'), emissive: 0x581c87, emissiveMap: getSkyscraperFacadeTex('pk', '#1b1130', '#f43f5e', '#c084fc'), emissiveIntensity: 0.75, metalness: 0.55, roughness: 0.32 }),
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('gd', '#131d2f', '#facc15', '#38bdf8'), emissive: 0x713f12, emissiveMap: getSkyscraperFacadeTex('gd', '#131d2f', '#facc15', '#38bdf8'), emissiveIntensity: 0.72, metalness: 0.62, roughness: 0.28 }),
        new THREE.MeshStandardMaterial({ map: getSkyscraperFacadeTex('bl', '#0f172a', '#60a5fa', '#e879f9'), emissive: 0x1e3a8a, emissiveMap: getSkyscraperFacadeTex('bl', '#0f172a', '#60a5fa', '#e879f9'), emissiveIntensity: 0.76, metalness: 0.58, roughness: 0.30 })
      ];
      const podiumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.68, roughness: 0.36 });
      const bbMats = [
        new THREE.MeshBasicMaterial({ map: getCyberBillboardTex(0, '#22d3ee', '#facc15') }),
        new THREE.MeshBasicMaterial({ map: getCyberBillboardTex(1, '#f43f5e', '#38bdf8') }),
        new THREE.MeshBasicMaterial({ map: getCyberBillboardTex(2, '#c084fc', '#facc15') })
      ];

      const unitBox = new THREE.BoxGeometry(1, 1, 1);
      const spireGeo = new THREE.CylinderGeometry(0.06, 0.14, 3.8, 6);
      const beaconGeo = new THREE.SphereGeometry(0.24, 6, 6);
      const bbGeo = new THREE.PlaneGeometry(4.4, 2.2);

      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;

        for (const side of [-1, 1]) {
          const lampPole = new THREE.Mesh(poleGeo, steelDark);
          lampPole.position.set(side * (ROAD_HALF_W + 1.55), 2.7, 0);
          row.add(lampPole);
          const lampArm = new THREE.Mesh(lampArmGeo, steelLight);
          lampArm.position.set(side * (ROAD_HALF_W + 0.95), 5.3, 0);
          row.add(lampArm);
          const lampGlow = new THREE.Mesh(lampHeadGeo, idx % 2 === 0 ? neonCyan : neonGold);
          lampGlow.position.set(side * (ROAD_HALF_W + 0.55), 5.2, 0);
          row.add(lampGlow);

          const fMat = facMats[(idx + (side > 0 ? 1 : 0)) % facMats.length];
          const trimMat = (idx + (side > 0 ? 2 : 0)) % 3 === 0 ? neonCyan : ((idx % 3 === 1) ? neonPink : neonGold);
          const w1 = 5.4 + ((idx * 7 + (side > 0 ? 3 : 0)) % 4) * 0.7;
          const d1 = 6.2 + ((idx * 5) % 3) * 1.1;
          const h1 = 10 + ((idx * 11 + (side > 0 ? 5 : 0)) % 6) * 2.6;
          const bx = side * (ROAD_HALF_W + 5.8 + w1 * 0.36);

          const pod = new THREE.Mesh(unitBox, podiumMat);
          pod.scale.set(w1 + 0.8, 2.4, d1 + 0.8);
          pod.position.set(bx, 1.0, 0);
          row.add(pod);

          const tower = new THREE.Mesh(unitBox, fMat);
          tower.scale.set(w1, h1, d1);
          tower.position.set(bx, 2.2 + h1 * 0.5, 0);
          row.add(tower);

          const collar = new THREE.Mesh(unitBox, trimMat);
          collar.scale.set(w1 + 0.25, 0.34, d1 + 0.25);
          collar.position.set(bx, 2.2 + h1, 0);
          row.add(collar);

          const crownH = 2.6 + (idx % 3) * 1.2;
          const crown = new THREE.Mesh(unitBox, fMat);
          crown.scale.set(w1 * 0.64, crownH, d1 * 0.64);
          crown.position.set(bx, 2.2 + h1 + crownH * 0.5, 0);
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

          if (idx % 2 === 0) {
            const bgW = 8.5 + (idx % 3) * 2.2;
            const bgH = 26 + ((idx * 7 + (side > 0 ? 2 : 0)) % 5) * 5.2;
            const bgX = side * (ROAD_HALF_W + 17.5 + (idx % 3) * 2.6);
            const bgBldg = new THREE.Mesh(unitBox, facMats[(idx + 2) % facMats.length]);
            bgBldg.scale.set(bgW, bgH, 9.5);
            bgBldg.position.set(bgX, bgH * 0.5 - 0.5, -3.5);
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
      const unitBox = new THREE.BoxGeometry(1, 1, 1);
      const siloGeo = new THREE.CylinderGeometry(1.5, 1.5, 3.8, 12);
      const radarDishGeo = new THREE.ConeGeometry(1.3, 0.8, 10, 1, true);

      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;

        for (const side of [-1, 1]) {
          if (idx % 2 === 0) {
            const pole = new THREE.Mesh(poleGeo, steelDark);
            pole.position.set(side * (ROAD_HALF_W + 1.4), 2.7, 0);
            row.add(pole);
            const arm = new THREE.Mesh(lampArmGeo, steelLight);
            arm.position.set(side * (ROAD_HALF_W + 0.8), 5.3, 0);
            row.add(arm);
            const glow = new THREE.Mesh(lampHeadGeo, neonGold);
            glow.position.set(side * (ROAD_HALF_W + 0.45), 5.2, 0);
            row.add(glow);
          }

          const mod = (idx + (side > 0 ? 1 : 0)) % 3;
          if (mod === 0) {
            const mx = side * (ROAD_HALF_W + 9.5 + (idx % 3) * 2.2);
            const base = new THREE.Mesh(unitBox, cliffMat);
            base.scale.set(7.5, 3.4, 7.2); base.position.set(mx, 1.5, 0);
            const mid = new THREE.Mesh(unitBox, cliffMat);
            mid.scale.set(5.2, 3.8, 5.4); mid.position.set(mx + side * 0.8, 4.8, -0.4);
            const top = new THREE.Mesh(unitBox, cliffMat);
            top.scale.set(3.2, 2.8, 3.6); top.position.set(mx + side * 1.1, 7.8, -0.6);
            row.add(base, mid, top);
          } else if (mod === 1) {
            const fx = side * (ROAD_HALF_W + 6.8);
            const silo = new THREE.Mesh(siloGeo, tankMat);
            silo.position.set(fx, 1.8, 0);
            const band = new THREE.Mesh(unitBox, neonGold);
            band.scale.set(3.15, 0.32, 3.15); band.position.set(fx, 2.4, 0);
            const bunker = new THREE.Mesh(unitBox, bunkerMat);
            bunker.scale.set(4.2, 1.9, 3.4); bunker.position.set(fx + side * 3.8, 0.85, -1.2);
            row.add(silo, band, bunker);
          } else {
            const tx = side * (ROAD_HALF_W + 7.2);
            const legs = new THREE.Mesh(unitBox, steelDark);
            legs.scale.set(1.6, 8.5, 1.6); legs.position.set(tx, 4.2, 0);
            const dish = new THREE.Mesh(radarDishGeo, steelLight);
            dish.position.set(tx - side * 0.6, 8.8, 0);
            dish.rotation.z = side * 0.7;
            const bc = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), beaconRed);
            bc.position.set(tx, 9.6, 0);
            row.add(legs, dish, bc);
            this.beaconMeshes.push(bc);
          }
        }
        this.sceneryGroup.add(row);
        this.sceneryRows.push(row);
      }
    } else if (type === 'bridge') {
      const bridgeRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.72, roughness: 0.28 });
      const hullNavy = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.76, roughness: 0.34 });
      const towerLegGeo = new THREE.BoxGeometry(1.35, 18.5, 1.45);
      const braceGeo = new THREE.BoxGeometry(0.55, 0.65, 6.2);
      const cableGeo = new THREE.CylinderGeometry(0.06, 0.06, 12.5, 5);
      const shipHullGeo = new THREE.BoxGeometry(3.8, 1.8, 12.5);
      const shipDeckGeo = new THREE.BoxGeometry(2.4, 2.4, 4.2);

      let idx = 0;
      for (let z = 22; z >= -154; z -= step) {
        idx++;
        const row = new THREE.Group();
        row.position.z = z;

        for (const side of [-1, 1]) {
          if (idx % 3 === 0) {
            const px = side * (ROAD_HALF_W + 2.2);
            const leg = new THREE.Mesh(towerLegGeo, bridgeRed);
            leg.position.set(px, 8.6, 0);
            row.add(leg);
            const brace = new THREE.Mesh(braceGeo, steelLight);
            brace.position.set(px, 14.5, 0);
            row.add(brace);
            const bc = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), neonCyan);
            bc.position.set(px, 18.2, 0);
            row.add(bc);
            this.beaconMeshes.push(bc);

            for (const dzSign of [-1, 1]) {
              const cab = new THREE.Mesh(cableGeo, steelLight);
              cab.position.set(px - side * 0.4, 9.2, dzSign * 4.5);
              cab.rotation.x = dzSign * 0.62;
              row.add(cab);
            }
          } else {
            const sup = new THREE.Mesh(poleGeo, bridgeRed);
            sup.scale.set(1.2, 1.8, 1.2);
            sup.position.set(side * (ROAD_HALF_W + 1.9), 4.6, 0);
            row.add(sup);
            const lamp = new THREE.Mesh(lampHeadGeo, neonCyan);
            lamp.position.set(side * (ROAD_HALF_W + 0.9), 5.2, 0);
            row.add(lamp);
          }

          if ((idx + (side > 0 ? 2 : 0)) % 5 === 0) {
            const sx = side * (ROAD_HALF_W + 14.5);
            const hull = new THREE.Mesh(shipHullGeo, hullNavy);
            hull.position.set(sx, -1.3, 0);
            const bridge = new THREE.Mesh(shipDeckGeo, steelLight);
            bridge.position.set(sx, 0.4, -1.2);
            const sGlow = new THREE.Mesh(lampHeadGeo, neonGold);
            sGlow.position.set(sx, 1.75, -1.2);
            row.add(hull, bridge, sGlow);
          }
        }
        this.sceneryGroup.add(row);
        this.sceneryRows.push(row);
      }
    } else {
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
          pyl.position.set(side * (ROAD_HALF_W + 2.4), 3.9, 0);
          pyl.rotation.z = side * -0.18;
          row.add(pyl);

          const wing = new THREE.Mesh(wingGeo, solarMat);
          wing.position.set(side * (ROAD_HALF_W + 6.4), 5.2, 0);
          wing.rotation.z = side * 0.22;
          row.add(wing);

          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 0.24), idx % 2 === 0 ? neonGold : neonCyan);
          strip.position.set(side * (ROAD_HALF_W + 1.9), 4.0, 0);
          row.add(strip);
        }
        if (idx % 3 === 0) {
          const arch = new THREE.Mesh(archGeo, idx % 6 === 0 ? neonGold : neonCyan);
          arch.position.set(0, 2.8, 0);
          row.add(arch);
        }
        this.sceneryGroup.add(row);
        this.sceneryRows.push(row);
      }
    }
  }

  applyChapterTheme(chapterNum, lights, propDensity = 1.0) {
    const theme = CHAPTER_THEMES_3D[chapterNum] || CHAPTER_THEMES_3D[1];
    this.scene.background = new THREE.Color(theme.skyColor);
    this.scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);

    if (lights?.sun) { lights.sun.color.setHex(theme.sunColor); lights.sun.intensity = theme.sunIntensity; }
    if (lights?.hemi) {
      lights.hemi.color.setHex(theme.hemiSky);
      lights.hemi.groundColor.setHex(theme.hemiGround);
      lights.hemi.intensity = theme.hemiIntensity;
    }

    if (theme.scenery === 'bridge') {
      this.flankTexture = getOceanWaterTex();
      this.groundMat.map = this.flankTexture;
      this.groundMat.color.setHex(0xffffff);
      this.groundMat.metalness = 0.68;
      this.groundMat.roughness = 0.20;
      this.flankMesh.position.y = -2.2;
      this.sidewalkMat.color.setHex(0x475569);
    } else if (theme.scenery === 'desert') {
      this.flankTexture = getDesertSandTex();
      this.groundMat.map = this.flankTexture;
      this.groundMat.color.setHex(0xffffff);
      this.groundMat.metalness = 0.06;
      this.groundMat.roughness = 0.88;
      this.flankMesh.position.y = -0.22;
      this.sidewalkMat.color.setHex(0x78553a);
    } else if (theme.scenery === 'neon_city') {
      this.flankTexture = getCityGroundTex();
      this.groundMat.map = this.flankTexture;
      this.groundMat.color.setHex(0xffffff);
      this.groundMat.metalness = 0.35;
      this.groundMat.roughness = 0.45;
      this.flankMesh.position.y = -0.22;
      this.sidewalkMat.color.setHex(0x1e293b);
    } else {
      this.flankTexture = getCityGroundTex();
      this.groundMat.map = this.flankTexture;
      this.groundMat.color.setHex(0x312e81);
      this.groundMat.metalness = 0.55;
      this.groundMat.roughness = 0.30;
      this.flankMesh.position.y = -1.6;
      this.sidewalkMat.color.setHex(0x312e81);
    }
    this.groundMat.needsUpdate = true;

    this.railAccentMat.color.setHex(theme.railAccent);
    this.railAccentMat.emissive.setHex(theme.railAccent);
    this.shoulderMat.color.setHex(theme.railAccent);

    this.roadTexture = loadTexture3D(theme.roadAsset, { repeat: true, repeatX: 1, repeatY: 12 });
    this.roadMat.map = this.roadTexture;
    this.roadMat.needsUpdate = true;

    this._buildChapterScenery(theme.scenery, propDensity);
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
    if (this.roadTexture) this.roadTexture.offset.y = (this.scrollOffset * 0.062) % 1;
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
}
