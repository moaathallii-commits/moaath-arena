/**
 * Infinite Evolution — True 3D Highway Environment & Chapter Color Moods (Decisions 2, 3, 4)
 * Coordinate System:
 *  - Asphalt spans X in [-5.4 .. +5.4] (4 Lanes: -3.85, -1.28, +1.28, +3.85)
 *  - Road surface at Y = 0, extending toward -Z horizon (Z from +28 down to -150)
 *  - Strict Steel 3D Guardrails at X = ±5.55 guarantee ZERO off-track clipping!
 */
import { THREE, loadTexture3D, getScorchTexture } from './three_bridge.js';

export const ROAD_HALF_W = 5.4;
export const LANE_CENTERS_3D = Object.freeze([-3.85, -1.28, 1.28, 3.85]);
export const PLAYER_MIN_X = -4.35;
export const PLAYER_MAX_X = 4.35;

/**
 * Radical Per-Chapter 3D Color Moods, Fog & Sun/Neon Lighting (Decision 3)
 */
export const CHAPTER_THEMES_3D = {
  0: { // Prologue Cosmic Omega Arena
    skyColor: 0x0b0824,
    fogColor: 0x130b33,
    fogNear: 38, fogFar: 138,
    sunColor: 0xfde047, sunIntensity: 1.55,
    hemiSky: 0x38bdf8, hemiGround: 0x1e1b4b, hemiIntensity: 0.95,
    groundColor: 0x0f0b29,
    railAccent: 0xfacc15,
    roadAsset: 'assets/roads/road_14_orbital_highway.webp',
    scenery: 'orbital'
  },
  1: { // Chapter 1: Desert Highway (Warm Golden Sun)
    skyColor: 0x2c1b10,
    fogColor: 0x3b2414,
    fogNear: 42, fogFar: 142,
    sunColor: 0xffedd5, sunIntensity: 1.75,
    hemiSky: 0xfde68a, hemiGround: 0x78350f, hemiIntensity: 0.9,
    groundColor: 0xb47b48,
    railAccent: 0xf59e0b,
    roadAsset: 'assets/roads/road_01_desert.webp',
    scenery: 'desert'
  },
  2: { // Chapter 2: Burning Sea Bridge (Deep Ocean Azure + Steel Towers)
    skyColor: 0x0c243c,
    fogColor: 0x0f2d4a,
    fogNear: 40, fogFar: 140,
    sunColor: 0xe0f2fe, sunIntensity: 1.65,
    hemiSky: 0x7dd3fc, hemiGround: 0x0c4a6e, hemiIntensity: 0.95,
    groundColor: 0x0369a1,
    railAccent: 0x38bdf8,
    roadAsset: 'assets/roads/road_02_sea_bridge.webp',
    scenery: 'bridge'
  },
  3: { // Chapter 3: Neon Night Expressway (Cyberpunk Magenta/Cyan City)
    skyColor: 0x07081c,
    fogColor: 0x110c2e,
    fogNear: 36, fogFar: 132,
    sunColor: 0xa5f3fc, sunIntensity: 1.35,
    hemiSky: 0xc084fc, hemiGround: 0x1e1b4b, hemiIntensity: 0.9,
    groundColor: 0x090d1f,
    railAccent: 0x22d3ee,
    roadAsset: 'assets/roads/road_03_neon_night.webp',
    scenery: 'neon_city'
  }
};

export class Road3D {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.roadLen = 190;
    this.scrollOffset = 0;
    this.roadTexture = null;
    this.railAccentMat = null;
    this.groundMat = null;
    this.waterWavePhase = 0;

    this.sceneryGroup = new THREE.Group();
    this.group.add(this.sceneryGroup);
    this.sceneryRows = [];
    this.gantries = [];
    this.scorchDecals = [];
    this.tireStrips = [];

    this._buildCoreRoad();
    this._buildGuardrails();
    this._buildGantries();
  }

  _buildCoreRoad() {
    // 1. Main High-Contrast 3D Asphalt Highway Mesh
    const roadGeo = new THREE.PlaneGeometry(ROAD_HALF_W * 2, this.roadLen);
    roadGeo.rotateX(-Math.PI / 2);
    this.roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.14
    });
    this.roadMesh = new THREE.Mesh(roadGeo, this.roadMat);
    this.roadMesh.position.set(0, 0, -64);
    this.roadMesh.receiveShadow = true;
    this.group.add(this.roadMesh);

    // 2. Flanking 3D Terrain / Ocean Planes (Left & Right extending to horizon)
    const flankGeo = new THREE.PlaneGeometry(160, this.roadLen + 40);
    flankGeo.rotateX(-Math.PI / 2);
    this.groundMat = new THREE.MeshStandardMaterial({
      color: 0xb47b48,
      roughness: 0.85,
      metalness: 0.08
    });
    this.flankMesh = new THREE.Mesh(flankGeo, this.groundMat);
    this.flankMesh.position.set(0, -0.18, -68);
    this.flankMesh.receiveShadow = true;
    this.group.add(this.flankMesh);

    // 3. Crisp Emissive Road Shoulder Stripes
    const stripeGeo = new THREE.PlaneGeometry(0.18, this.roadLen);
    stripeGeo.rotateX(-Math.PI / 2);
    this.shoulderMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.65 });
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(stripeGeo, this.shoulderMat);
      m.position.set(side * (ROAD_HALF_W - 0.28), 0.015, -64);
      this.group.add(m);
    }
  }

  _buildGuardrails() {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.32 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.45 });
    this.railAccentMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.7, roughness: 0.3
    });

    const beamGeo = new THREE.BoxGeometry(0.32, 0.56, this.roadLen);
    const accentGeo = new THREE.BoxGeometry(0.10, 0.14, this.roadLen);
    for (const side of [-1, 1]) {
      const rx = side * (ROAD_HALF_W + 0.22);
      const beam = new THREE.Mesh(beamGeo, steelMat);
      beam.position.set(rx, 0.48, -64);
      beam.castShadow = true;
      this.group.add(beam);

      const accent = new THREE.Mesh(accentGeo, this.railAccentMat);
      accent.position.set(rx - side * 0.16, 0.58, -64);
      this.group.add(accent);
    }

    // Scrolling Guardrail Posts & Cat's-Eye Studs
    this.railPosts = [];
    const postGeo = new THREE.BoxGeometry(0.24, 0.92, 0.26);
    const studGeo = new THREE.BoxGeometry(0.14, 0.12, 0.28);
    for (let z = 20; z >= -148; z -= 8) {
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
    // 2 Wide-Spaced Overhead 3D Highway Gantries (spaced 95 units apart so they feel monumental, NOT cramped!)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
    const signMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.5 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group();
      // Left & right support towers outside guardrails
      const pilGeo = new THREE.BoxGeometry(0.85, 7.6, 0.85);
      for (const side of [-1, 1]) {
        const pil = new THREE.Mesh(pilGeo, pillarMat);
        pil.position.set(side * (ROAD_HALF_W + 1.1), 3.7, 0);
        pil.castShadow = true;
        g.add(pil);
      }
      // Top cross truss beam
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry((ROAD_HALF_W + 1.6) * 2, 0.65, 0.8), pillarMat);
      topBeam.position.set(0, 7.2, 0);
      g.add(topBeam);

      // Overhead highway LED signboard panels
      const panelGeo = new THREE.BoxGeometry(4.0, 1.35, 0.25);
      const trimGeo = new THREE.BoxGeometry(3.8, 0.16, 0.30);
      for (const sx of [-2.4, 2.4]) {
        const pnl = new THREE.Mesh(panelGeo, signMat);
        pnl.position.set(sx, 6.7, 0.35);
        g.add(pnl);
        const trm = new THREE.Mesh(trimGeo, glowMat);
        trm.position.set(sx, 6.12, 0.36);
        g.add(trm);
      }

      g.position.z = -38 - i * 95;
      this.group.add(g);
      this.gantries.push(g);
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

    // Reusable materials per theme
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.92, flatShading: true });
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
    const bridgeSteel = new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.65, roughness: 0.35 });
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.55, roughness: 0.42 });
    const winCyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const winPink = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const winGold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const orbitalMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.8, roughness: 0.25 });

    let idx = 0;
    for (let z = 18; z >= -150; z -= step) {
      idx++;
      const row = new THREE.Group();
      row.position.z = z;

      for (const side of [-1, 1]) {
        if (type === 'desert') {
          // Sculpted Desert Rock Mesas, Cacti & Solar Pylons!
          const dist = ROAD_HALF_W + 3.2 + (idx * 17 % 7);
          if ((idx + (side > 0 ? 1 : 0)) % 2 === 0) {
            const h = 2.4 + (idx % 4) * 1.3;
            const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (idx % 3) * 0.65, 0), rockMat);
            rock.scale.set(1.4, h * 0.45, 1.2);
            rock.position.set(side * (dist + 2.5), h * 0.28, 0);
            row.add(rock);
          } else {
            const cact = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.3, 6), cactusMat);
            cact.position.set(side * (ROAD_HALF_W + 2.4 + (idx % 3)), 1.0, 0);
            row.add(cact);
          }
          // Street lamp post every 3rd row
          if (idx % 3 === 0) {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 6), bldgMat);
            pole.position.set(side * (ROAD_HALF_W + 0.9), 2.6, 0);
            row.add(pole);
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 0.3), winGold);
            lamp.position.set(side * (ROAD_HALF_W + 0.45), 5.1, 0);
            row.add(lamp);
          }
        } else if (type === 'bridge') {
          // Dramatic Red Suspension Bridge Pylons & Cables over Sea!
          if (idx % 3 === 0) {
            const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 12.5, 1.1), bridgeSteel);
            pylon.position.set(side * (ROAD_HALF_W + 1.3), 5.8, 0);
            row.add(pylon);
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), winCyan);
            beacon.position.set(side * (ROAD_HALF_W + 1.3), 12.2, 0);
            row.add(beacon);
          } else {
            // Vertical suspension cables
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 9.5, 5), bridgeSteel);
            cable.position.set(side * (ROAD_HALF_W + 0.85), 4.6, 0);
            row.add(cable);
          }
        } else if (type === 'neon_city') {
          // Towering Cyberpunk Skyscrapers with Glowing Neon Strips!
          const bw = 3.2 + (idx % 3) * 1.4;
          const bh = 7.5 + ((idx * 3 + (side > 0 ? 2 : 0)) % 5) * 3.4;
          const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 4.5), bldgMat);
          bldg.position.set(side * (ROAD_HALF_W + 2.8 + bw * 0.5), bh * 0.5 - 0.2, 0);
          row.add(bldg);

          const neonMat = (idx + (side > 0 ? 1 : 0)) % 2 === 0 ? winCyan : winPink;
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, bh * 0.72, 0.22), neonMat);
          strip.position.set(side * (ROAD_HALF_W + 2.7), bh * 0.52, 2.26);
          row.add(strip);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.88, 0.24, 4.6), neonMat);
          cap.position.set(side * (ROAD_HALF_W + 2.8 + bw * 0.5), bh - 0.15, 0);
          row.add(cap);
        } else {
          // Orbital Prologue Energy Pylons!
          const pyl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.5, 0.9), orbitalMat);
          pyl.position.set(side * (ROAD_HALF_W + 2.2), 3.1, 0);
          pyl.rotation.z = side * -0.18;
          row.add(pyl);
          const ring = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.8, 0.25), idx % 2 === 0 ? winGold : winCyan);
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

    if (lights?.sun) {
      lights.sun.color.setHex(theme.sunColor);
      lights.sun.intensity = theme.sunIntensity;
    }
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

    this.roadTexture = loadTexture3D(theme.roadAsset, { repeat: true, repeatX: 1, repeatY: 11 });
    this.roadMat.map = this.roadTexture;
    this.roadMat.needsUpdate = true;

    this._buildChapterScenery(theme.scenery, propDensity);
    this.clearDecals();
  }

  clearDecals() {
    for (const d of this.scorchDecals) this.group.remove(d.mesh);
    this.scorchDecals = [];
    for (const t of this.tireStrips) this.group.remove(t.mesh);
    this.tireStrips = [];
  }

  addScorchMark(x, z, size = 2.4) {
    if (this.scorchDecals.length > 16) {
      const old = this.scorchDecals.shift();
      this.group.remove(old.mesh);
    }
    const geo = new THREE.PlaneGeometry(size, size);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: getScorchTexture(),
      transparent: true, opacity: 0.85, depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.025, z);
    this.group.add(mesh);
    this.scorchDecals.push({ mesh, life: 3.0, maxLife: 3.0 });
  }

  addTireTrail(x, z, isNitro = false) {
    if (this.tireStrips.length > 42) {
      const old = this.tireStrips.shift();
      this.group.remove(old.mesh);
    }
    const geo = new THREE.PlaneGeometry(isNitro ? 0.22 : 0.16, 1.35);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: isNitro ? 0x38bdf8 : 0x0b0f19,
      transparent: true,
      opacity: isNitro ? 0.72 : 0.42,
      blending: isNitro ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.022, z);
    this.group.add(mesh);
    this.tireStrips.push({ mesh, life: isNitro ? 0.48 : 0.35, maxLife: isNitro ? 0.48 : 0.35 });
  }

  update(dt, worldSpeed, nitroActive = false) {
    const dz = worldSpeed * dt;
    this.scrollOffset += dz;
    this.waterWavePhase += dt * 2.4;

    if (this.roadTexture) {
      this.roadTexture.offset.y = (this.scrollOffset * 0.062) % 1;
    }

    this.railAccentMat.emissiveIntensity = nitroActive ? 1.45 : 0.72;

    // Recycle Guardrail Posts seamlessly
    for (const row of this.railPosts) {
      row.position.z += dz;
      if (row.position.z > 24) row.position.z -= 168;
    }

    // Recycle Roadside 3D Scenery seamlessly
    for (const row of this.sceneryRows) {
      row.position.z += dz;
      if (row.position.z > 26) row.position.z -= 176;
    }

    // Recycle Monumental Overhead 3D Gantries
    for (const g of this.gantries) {
      g.position.z += dz;
      if (g.position.z > 26) g.position.z -= 190;
    }

    // Scroll Scorch Marks & Tire Trails
    for (let i = this.scorchDecals.length - 1; i >= 0; i--) {
      const d = this.scorchDecals[i];
      d.mesh.position.z += dz;
      d.life -= dt;
      d.mesh.material.opacity = Math.max(0, (d.life / d.maxLife) * 0.85);
      if (d.life <= 0 || d.mesh.position.z > 26) {
        this.group.remove(d.mesh);
        this.scorchDecals.splice(i, 1);
      }
    }

    for (let i = this.tireStrips.length - 1; i >= 0; i--) {
      const t = this.tireStrips[i];
      t.mesh.position.z += dz;
      t.life -= dt;
      t.mesh.material.opacity = Math.max(0, (t.life / t.maxLife) * 0.65);
      if (t.life <= 0 || t.mesh.position.z > 26) {
        this.group.remove(t.mesh);
        this.tireStrips.splice(i, 1);
      }
    }
  }
}
