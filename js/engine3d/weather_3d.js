/**
 * Infinite Evolution -- 8-Biome Interactive 3D Weather Engine (v4.1.0 #410)
 * Zero-allocation instanced/pooled particle streaks & atmospheric motes:
 * - Desert: Golden sandstorm wind streaks
 * - Ocean: Coastal squall rain & salty sea spray
 * - Neon: Slanted cyan/magenta cyberpunk rain
 * - Volcanic: Rising glowing magma embers & ash
 * - Arctic: Diagonal snow crystals & frost flurry
 * - Jungle: Heavy tropical rain + periodic sky lightning flash
 * - Reactor: Drifting emerald radioactive spores
 * - Space: Warp starlight streaks accelerating during Nitro!
 */
import { THREE } from './three_bridge.js';

const BIOME_WEATHER = Object.freeze({
  desert:   { mode: 'sand',     col1: 0xfde68a, col2: 0xd97706, vx: 10.0, vy: -1.8, vz: 20, len: 0.95, thick: 0.026, op: 0.18, count: 22 },
  ocean:    { mode: 'rain',     col1: 0xe0f2fe, col2: 0x38bdf8, vx: -2.0, vy: -24.0, vz: 18, len: 1.45, thick: 0.026, op: 0.26, count: 32 },
  neon:     { mode: 'rain',     col1: 0x22d3ee, col2: 0xe879f9, vx: -1.5, vy: -26.0, vz: 20, len: 1.55, thick: 0.026, op: 0.28, count: 32 },
  volcanic: { mode: 'embers',   col1: 0xfef08a, col2: 0xf97316, vx: 1.4,  vy: 3.0,  vz: 14, len: 0.18, thick: 0.140, op: 0.30, count: 20 },
  arctic:   { mode: 'snow',     col1: 0xffffff, col2: 0xbae6fd, vx: 2.0,  vy: -5.8, vz: 15, len: 0.18, thick: 0.130, op: 0.34, count: 28 },
  jungle:   { mode: 'storm',    col1: 0xd1fae5, col2: 0x38bdf8, vx: -3.0, vy: -28.0, vz: 20, len: 1.65, thick: 0.028, op: 0.28, count: 36, lightning: true },
  reactor:  { mode: 'spores',   col1: 0x4ade80, col2: 0x22d3ee, vx: 1.0,  vy: 1.4,  vz: 12, len: 0.18, thick: 0.120, op: 0.32, count: 22 },
  space:    { mode: 'starwarp', col1: 0xfef08a, col2: 0xc084fc, vx: 0.0,  vy: 0.0,  vz: 46, len: 2.40, thick: 0.032, op: 0.42, count: 40 }
});

const MAX_PARTICLES = 90;

export class Weather3D {
  constructor(scene, qualityPreset) {
    this.scene = scene;
    this.quality = qualityPreset || { id: 'high', particleScale: 1.0 };
    this.densityScale = 1.0;
    this.biomeKey = 'desert';
    this.profile = BIOME_WEATHER.desert;
    this.lightningTimer = 5.5;
    this.lightningFlash = 0;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Optional lightweight storm sky flash light (only used in Jungle storm on high/ultra)
    this.flashLight = new THREE.DirectionalLight(0xe0f2fe, 0);
    this.flashLight.position.set(-8, 22, -10);
    this.flashLight.visible = false;
    this.group.add(this.flashLight);

    const sharedGeo = new THREE.PlaneGeometry(1, 1);
    sharedGeo.rotateX(-Math.PI / 2);

    // v6.0.0: Soft circular radial mote CanvasTexture -> ZERO ugly flying squares/rectangles in Ignis or Desert!
    let softTex = null;
    try {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      grd.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      grd.addColorStop(0.45, 'rgba(255,255,255,0.65)');
      grd.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
      softTex = new THREE.CanvasTexture(c);
    } catch (_) {}

    this.mat1 = new THREE.MeshBasicMaterial({
      map: softTex, color: 0xfde68a, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    this.mat2 = new THREE.MeshBasicMaterial({
      map: softTex, color: 0xd97706, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });

    this.particles = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const m = new THREE.Mesh(sharedGeo, i % 3 === 0 ? this.mat2 : this.mat1);
      m.visible = false;
      this.group.add(m);
      this.particles.push({
        mesh: m,
        x: (Math.random() - 0.5) * 24,
        y: 0.5 + Math.random() * 14,
        z: -48 + Math.random() * 64,
        phase: Math.random() * Math.PI * 2,
        spdMult: 0.78 + Math.random() * 0.48
      });
    }
    this.setBiome('desert');
  }

  setQuality(preset) {
    this.quality = preset || this.quality;
    this._applyActiveCount();
  }

  setDensityScale(scale = 1.0) {
    const clamped = Math.max(0.25, Math.min(1.0, Number(scale) || 1.0));
    if (Math.abs(clamped - this.densityScale) < 0.05) return;
    this.densityScale = clamped;
    this._applyActiveCount();
  }

  setBiome(biomeKey = 'desert') {
    const key = BIOME_WEATHER[biomeKey] ? biomeKey : 'desert';
    this.biomeKey = key;
    this.profile = BIOME_WEATHER[key];
    this.mat1.color.setHex(this.profile.col1);
    this.mat2.color.setHex(this.profile.col2);
    this.mat1.opacity = this.profile.op;
    this.mat2.opacity = this.profile.op * 0.92;
    this.lightningTimer = 4.5 + Math.random() * 4.0;
    this.lightningFlash = 0;
    this.flashLight.intensity = 0;
    this.flashLight.visible = false;
    this._applyActiveCount();
  }

  _getActiveCount() {
    const qMult = this.quality?.id === 'medium' ? 0.35 : (this.quality?.id === 'ultra' ? 1.0 : 0.72);
    return Math.min(MAX_PARTICLES, Math.max(12, Math.round(this.profile.count * qMult * this.densityScale)));
  }

  _applyActiveCount() {
    const activeCnt = this._getActiveCount();
    const p = this.profile;
    const isStreak = p.mode === 'rain' || p.mode === 'storm' || p.mode === 'starwarp' || p.mode === 'sand';
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const slot = this.particles[i];
      const on = i < activeCnt;
      slot.mesh.visible = on;
      if (on) {
        slot.mesh.scale.set(p.thick, 1, p.len);
        if (p.mode === 'rain' || p.mode === 'storm') {
          slot.mesh.rotation.set(Math.PI * 0.42, 0, p.vx < 0 ? 0.14 : -0.14);
        } else if (p.mode === 'sand') {
          slot.mesh.rotation.set(0.12, -0.52, 0);
        } else if (p.mode === 'starwarp') {
          slot.mesh.rotation.set(0, 0, 0);
        } else {
          slot.mesh.rotation.set(Math.PI * 0.35, 0, 0);
        }
        if (isStreak && slot.y < 0.4) slot.y = 1.0 + Math.random() * 13;
      }
    }
  }

  reset() {
    this.lightningFlash = 0;
    this.flashLight.intensity = 0;
    this.flashLight.visible = false;
  }

  update(dt, px = 0, pz = 3.8, worldSpeed = 28, nitroActive = false) {
    const p = this.profile;
    const activeCnt = this._getActiveCount();
    const speedFactor = Math.max(0.65, worldSpeed / 28) * (nitroActive ? 1.55 : 1.0);
    const stretchZ = nitroActive ? (p.mode === 'starwarp' ? 2.25 : 1.48) : 1.0;

    // Periodic ambient sky lightning in Jungle Storm (high/ultra only)
    if (p.lightning && this.quality?.id !== 'medium') {
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt * 6.5);
        this.flashLight.intensity = this.lightningFlash * 2.8;
        if (this.lightningFlash <= 0.02) this.flashLight.visible = false;
      } else {
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningTimer = 6.5 + Math.random() * 7.5;
          this.lightningFlash = 1.0;
          this.flashLight.visible = true;
          this.flashLight.intensity = 2.8;
        }
      }
    }

    for (let i = 0; i < activeCnt; i++) {
      const slot = this.particles[i];
      const sm = slot.spdMult;
      slot.phase += dt * 3.4;

      const swayX = (p.mode === 'snow' || p.mode === 'embers' || p.mode === 'spores')
        ? Math.sin(slot.phase) * 2.4
        : 0;

      slot.x += (p.vx + swayX) * sm * dt;
      slot.y += p.vy * sm * dt;
      slot.z += p.vz * speedFactor * sm * dt;

      // Wrap cleanly around player camera corridor
      if (slot.z > pz + 16) {
        slot.z = -48 - Math.random() * 14;
        slot.x = px + (Math.random() - 0.5) * 24;
        slot.y = p.vy > 0 ? (0.4 + Math.random() * 4.5) : (4.0 + Math.random() * 11.5);
      } else if (slot.y < 0.25 && p.vy < 0) {
        slot.y = 11.5 + Math.random() * 4.5;
        slot.x = px + (Math.random() - 0.5) * 24;
        slot.z = -44 + Math.random() * 56;
      } else if (slot.y > 14.5 && p.vy > 0) {
        slot.y = 0.35 + Math.random() * 2.0;
        slot.x = px + (Math.random() - 0.5) * 22;
        slot.z = -44 + Math.random() * 54;
      }
      if (slot.x < px - 14) slot.x = px + 13.5;
      else if (slot.x > px + 14) slot.x = px - 13.5;

      // v6.0.0: Keep the 4 road combat lanes & FPV windshield 100% clear of obstructing embers/spores/snow/sand!
      // v6.0.4: Keep embers, spores, snow AND desert sand cleanly on outer roadside flanks (ZERO FPV windshield triangles!)
      const isMote = p.mode === 'embers' || p.mode === 'spores' || p.mode === 'snow' || p.mode === 'sand';
      let drawX = slot.x;
      let drawY = slot.y;
      if (isMote && Math.abs(drawX) < 6.5 && drawY < 6.6) {
        drawX = (drawX >= 0 ? 1 : -1) * (6.7 + (Math.abs(drawX) % 4.5));
      }

      slot.mesh.position.set(drawX, drawY, slot.z);
      if (p.mode === 'starwarp' || p.mode === 'rain' || p.mode === 'storm' || p.mode === 'sand') {
        slot.mesh.scale.set(p.thick, 1, p.len * stretchZ);
      }
    }
  }
}
