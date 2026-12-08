/**
 * Infinite Evolution — 3D Highway Environment (v2.0.1 Polished)
 * Fixes from Build #210 Videos:
 *  - Overhead Gantry lifted to Y=11.4 as an open silver-cyan truss arch & smoothly hidden before camera lens (Z > 6)
 *  - Pooled Scorch Marks & Tire Trails (ZERO GPU material allocations during combat!)
 */
import { THREE, loadTexture3D, getScorchTexture } from './three_bridge.js';

export const ROAD_HALF_W = 5.4;
export const LANE_CENTERS_3D = Object.freeze([-3.85, -1.28, 1.28, 3.85]);
export const PLAYER_MIN_X = -4.32;
export const PLAYER_MAX_X = 4.32;

export const CHAPTER_THEMES_3D = {
  0: {
    skyColor: 0x0b0824, fogColor: 0x130b33, fogNear: 46, fogFar: 148,
    sunColor: 0xfef08a, sunIntensity: 1.65,
    hemiSky: 0x7dd3fc, hemiGround: 0x1e1b4b, hemiIntensity: 1.05,
    groundColor: 0x110c2e, railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_14_orbital_highway.webp', scenery: 'orbital'
  },
  1: {
    skyColor: 0x3b2314, fogColor: 0x4c2d19, fogNear: 48, fogFar: 152,
    sunColor: 0xfff7ed, sunIntensity: 1.85,
    hemiSky: 0xfde68a, hemiGround: 0x78350f, hemiIntensity: 1.0,
    groundColor: 0xb97f4c, railAccent: 0xf59e0b,
    roadAsset: 'assets/roads/road_01_desert.webp', scenery: 'desert'
  },
  2: {
    skyColor: 0x0d2842, fogColor: 0x103354, fogNear: 46, fogFar: 148,
    sunColor: 0xe0f2fe, sunIntensity: 1.75,
    hemiSky: 0x7dd3fc, hemiGround: 0x0c4a6e, hemiIntensity: 1.05,
    groundColor: 0x0369a1, railAccent: 0x38bdf8,
    roadAsset: 'assets/roads/road_02_sea_bridge.webp', scenery: 'bridge'
  },
  3: {
    skyColor: 0x090b22, fogColor: 0x140f36, fogNear: 44, fogFar: 142,
    sunColor: 0xcffafe, sunIntensity: 1.45,
    hemiSky: 0xd8b4fe, hemiGround: 0x1e1b4b, hemiIntensity: 1.0,
    groundColor: 0x0a0f24, railAccent: 0x22d3ee,
    roadAsset: 'assets/roads/road_03_neon_night.webp', scenery: 'neon_city'
  }
};

export class Road3D {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.roadLen = 200;
    this.scrollOffset = 0;
    this.roadTexture = null;
    this.sceneryGroup = new THREE.Group();
    this.group.add(this.sceneryGroup);
    this.sceneryRows = [];
    this.gantries = [];

    this._buildCoreRoad();
    this._buildGuardrails();
    this._buildGantries();
    this._initDecalPools();
  }

  _buildCoreRoad() {
    const roadGeo = new THREE.PlaneGeometry(ROAD_HALF_W * 2, this.roadLen);
    roadGeo.rotateX(-Math.PI / 2);
    this.roadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.16 });
    this.roadMesh = new THREE.Mesh(roadGeo, this.roadMat);
    this.roadMesh.position.set(0, 0, -68);
    this.roadMesh.receiveShadow = true;
    this.group.add(this.roadMesh);

    const flankGeo = new THREE.PlaneGeometry(170, this.roadLen + 40);
    flankGeo.rotateX(-Math.PI / 2);
    this.groundMat = new THREE.MeshStandardMaterial({ color: 0xb97f4c, roughness: 0.84, metalness: 0.10 });
    this.flankMesh = new THREE.Mesh(flankGeo, this.groundMat);
    this.flankMesh.position.set(0, -0.18, -72);
    this.flankMesh.receiveShadow = true;
    this.group.add(this.flankMesh);

    const stripeGeo = new THREE.PlaneGeometry(0.18, this.roadLen);
    stripeGeo.rotateX(-Math.PI / 2);
    this.shoulderMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.72 });
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(stripeGeo, this.shoulderMat);
      m.position.set(side * (ROAD_HALF_W - 0.26), 0.015, -68);
      this.group.add(m);
    }
  }

  _buildGuardrails() {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.76, roughness: 0.30 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.45 });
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
    // Open Slanted Side Cyber Floodlight Towers — ZERO horizontal bar blocking the center road view!
    const silverMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.84, roughness: 0.24 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.36 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    const pilGeo = new THREE.BoxGeometry(0.68, 8.2, 0.68);
    const armGeo = new THREE.BoxGeometry(2.1, 0.28, 0.36);
    const stripGeo = new THREE.BoxGeometry(0.14, 6.8, 0.74);
    const lampGeo = new THREE.BoxGeometry(0.85, 0.16, 0.44);

    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      for (const side of [-1, 1]) {
        const baseX = side * (ROAD_HALF_W + 1.25);
        const pil = new THREE.Mesh(pilGeo, silverMat);
        pil.position.set(baseX, 4.1, 0);
        pil.rotation.z = side * 0.10; // Sleek futuristic outward-to-inward stance
        g.add(pil);

        const strip = new THREE.Mesh(stripGeo, glowMat);
        strip.position.set(baseX - side * 0.32, 3.9, 0);
        strip.rotation.z = side * 0.10;
        g.add(strip);

        // Short cantilevered floodlight wing pointing inward over shoulder ONLY (center stays 100% open!)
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
    // Pre-allocated Zero-GC Scorch Decal Pool (14 reusable meshes)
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

    // Pre-allocated Zero-GC Tire Trail Pool (36 reusable meshes)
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
  }

  _buildChapterScenery(type, propDensity = 1.0) {
    this._clearScenery();
    const step = propDensity < 0.8 ? 16 : 11;

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x9a4a16, roughness: 0.9, flatShading: true });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });
    const bridgeSteel = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.68, roughness: 0.32 });
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.58, roughness: 0.4 });
    const winCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const winPink = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const winGold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const orbitalMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.8, roughness: 0.25 });

    const rockGeo = new THREE.DodecahedronGeometry(1.6, 0);
    const cactusGeo = new THREE.CylinderGeometry(0.24, 0.28, 2.3, 6);
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.1, 5.2, 6);
    const lampGeo = new THREE.BoxGeometry(0.9, 0.15, 0.3);
    const pylonGeo = new THREE.BoxGeometry(1.1, 12.5, 1.1);
    const beaconGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const cableGeo = new THREE.CylinderGeometry(0.06, 0.06, 9.5, 5);
    const bldgGeo = new THREE.BoxGeometry(3.8, 12, 4.5);
    const orbPylGeo = new THREE.BoxGeometry(0.9, 6.5, 0.9);
    const orbGlowGeo = new THREE.BoxGeometry(0.25, 4.8, 0.25);

    let idx = 0;
    for (let z = 20; z >= -150; z -= step) {
      idx++;
      const row = new THREE.Group();
      row.position.z = z;

      for (const side of [-1, 1]) {
        if (type === 'desert') {
          const dist = ROAD_HALF_W + 3.2 + ((idx * 17) % 7);
          if ((idx + (side > 0 ? 1 : 0)) % 2 === 0) {
            const rock = new THREE.Mesh(rockGeo, rockMat);
            const h = 1.1 + (idx % 3) * 0.55;
            rock.scale.set(1.2, h, 1.1);
            rock.position.set(side * (dist + 2.2), h * 0.7, 0);
            row.add(rock);
          } else {
            const cact = new THREE.Mesh(cactusGeo, cactusMat);
            cact.position.set(side * (ROAD_HALF_W + 2.4 + (idx % 3)), 1.0, 0);
            row.add(cact);
          }
          if (idx % 3 === 0) {
            const pole = new THREE.Mesh(poleGeo, bldgMat);
            pole.position.set(side * (ROAD_HALF_W + 0.9), 2.6, 0);
            row.add(pole);
            const lamp = new THREE.Mesh(lampGeo, winGold);
            lamp.position.set(side * (ROAD_HALF_W + 0.45), 5.1, 0);
            row.add(lamp);
          }
        } else if (type === 'bridge') {
          if (idx % 3 === 0) {
            const pylon = new THREE.Mesh(pylonGeo, bridgeSteel);
            pylon.position.set(side * (ROAD_HALF_W + 1.3), 5.8, 0);
            row.add(pylon);
            const beacon = new THREE.Mesh(beaconGeo, winCyan);
            beacon.position.set(side * (ROAD_HALF_W + 1.3), 12.2, 0);
            row.add(beacon);
          } else {
            const cable = new THREE.Mesh(cableGeo, bridgeSteel);
            cable.position.set(side * (ROAD_HALF_W + 0.85), 4.6, 0);
            row.add(cable);
          }
        } else if (type === 'neon_city') {
          const sy = 0.65 + ((idx * 3 + (side > 0 ? 2 : 0)) % 5) * 0.25;
          const bldg = new THREE.Mesh(bldgGeo, bldgMat);
          bldg.scale.set(1, sy, 1);
          bldg.position.set(side * (ROAD_HALF_W + 4.8), 6 * sy - 0.2, 0);
          row.add(bldg);

          const neonMat = (idx + (side > 0 ? 1 : 0)) % 2 === 0 ? winCyan : winPink;
          const strip = new THREE.Mesh(orbGlowGeo, neonMat);
          strip.scale.set(0.8, sy * 1.4, 0.8);
          strip.position.set(side * (ROAD_HALF_W + 2.85), 6 * sy, 2.26);
          row.add(strip);
        } else {
          const pyl = new THREE.Mesh(orbPylGeo, orbitalMat);
          pyl.position.set(side * (ROAD_HALF_W + 2.2), 3.1, 0);
          pyl.rotation.z = side * -0.18;
          row.add(pyl);
          const ring = new THREE.Mesh(orbGlowGeo, idx % 2 === 0 ? winGold : winCyan);
          ring.position.set(side * (ROAD_HALF_W + 1.85), 3.2, 0);
          row.add(ring);
        }
      }

      this.sceneryGroup.add(row);
      this.sceneryRows.push(row);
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

    this.groundMat.color.setHex(theme.groundColor);
    this.groundMat.metalness = theme.scenery === 'bridge' ? 0.65 : 0.08;
    this.groundMat.roughness = theme.scenery === 'bridge' ? 0.22 : 0.88;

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
    let slot = this.scorchPool.find((d) => !d.active) || this.scorchPool[0];
    slot.active = true;
    slot.life = 2.8; slot.maxLife = 2.8;
    slot.mesh.position.set(x, 0.025, z);
    slot.mesh.scale.set(size, 1, size);
    slot.mesh.material.opacity = 0.85;
    slot.mesh.visible = true;
  }

  addTireTrail(x, z, isNitro = false) {
    let slot = this.tirePool.find((t) => !t.active);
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
    this.railAccentMat.emissiveIntensity = nitroActive ? 1.45 : 0.82;

    for (const row of this.railPosts) {
      row.position.z += dz;
      if (row.position.z > 26) row.position.z -= 176;
    }
    for (const row of this.sceneryRows) {
      row.position.z += dz;
      if (row.position.z > 28) row.position.z -= 176;
    }
    for (const g of this.gantries) {
      g.position.z += dz;
      if (g.position.z > 24) g.position.z -= 204;
      g.visible = g.position.z < 14;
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
