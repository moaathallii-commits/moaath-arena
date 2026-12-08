/**
 * Infinite Evolution — Interactive 3D Hangar Showroom & 3D Garage Firing Range (Decisions 36 & Phase A)
 *  - Home Mode (fireEnabled=false): Touch-drag 360° orbit around your real 3D car on a glowing cyber
 *    turntable with moving overhead spotlights & background welding sparks!
 *  - Garage Mode (fireEnabled=true): Tilted 3D live-fire test range blasting 3 floating 3D holographic
 *    target drones that shatter and explode in 3D!
 */
import { THREE, getGfxPreset } from './three_bridge.js';
import { buildPlayerRig3D } from './vehicle_3d_factory.js';
import { Vfx3D } from './vfx_3d.js';
import { IE_REGISTRY } from '../config/registry.js';
import { resolveWeaponPattern } from '../config/vfx_patterns_100.js';
import { assets } from '../engine/asset_loader.js';

export class Hangar3D {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.fireEnabled = options.fireEnabled !== false;
    this.w = options.width || 320;
    this.h = options.height || 176;

    const q = getGfxPreset();
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: q.antialias, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.maxDpr || 1.25));
    this.renderer.setSize(this.w, this.h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060b18);
    this.scene.fog = new THREE.Fog(0x060b18, 12, 34);

    this.camera = new THREE.PerspectiveCamera(42, this.w / this.h, 0.2, 60);
    if (this.fireEnabled) {
      this.camera.position.set(0, 6.4, 7.6);
      this.camera.lookAt(0, 0.6, -4.5);
    } else {
      this.camera.position.set(3.4, 2.45, 4.4);
      this.camera.lookAt(0, 0.65, 0);
    }

    // Hangar Dramatic Lighting + Moving Spotlight
    this.scene.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 9, 6);
    this.scene.add(keyLight);

    this.spotLight = new THREE.PointLight(0x38bdf8, 3.2, 16);
    this.spotLight.position.set(-4, 4.5, 2);
    this.scene.add(this.spotLight);

    this.vfx = new Vfx3D(this.scene, q);
    this._buildTurntable();

    this.carHolder = new THREE.Group();
    this.scene.add(this.carHolder);
    this.rig = null;
    this.loadout = null;

    this.holoTargets = [];
    if (this.fireEnabled) this._buildHoloTargets();

    // 360° Touch-Drag Orbit State (Home Hangar Mode)
    this.orbitAngle = 0.62;
    this.dragging = false;
    this.dragStartX = 0;
    this.dragStartAngle = 0;
    this._bindOrbit();

    this.active = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.phase = 0;
    this.priCd = 0;
    this.sideCd = 0.4;
    this.weldTimer = 0.6;
  }

  _buildTurntable() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({ color: 0x0b1224, metalness: 0.65, roughness: 0.35 })
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    // Glowing Cyber Turntable Rings
    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.32, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.02;
    this.scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(2.65, 2.74, 36),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
    );
    ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.02;
    this.scene.add(ring2);
    this.turntableRing = ring2;

    // Background Hangar Pillars
    const pMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 });
    for (const sx of [-5.8, 5.8]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.5, 0.9), pMat);
      pil.position.set(sx, 3.2, -5.5);
      this.scene.add(pil);
    }
  }

  _buildHoloTargets() {
    const geo = new THREE.OctahedronGeometry(0.62, 0);
    for (const [tx, tz] of [[-2.4, -7.2], [0, -8.2], [2.4, -7.2]]) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(tx, 1.25, tz);
      this.scene.add(mesh);
      this.holoTargets.push({ mesh, x: tx, z: tz, hp: 90, maxHp: 90, respawn: 0 });
    }
  }

  _bindOrbit() {
    if (this.fireEnabled) return;
    const getX = (e) => (e.touches && e.touches.length ? e.touches[0].clientX : e.clientX);
    const onDown = (e) => { this.dragging = true; this.dragStartX = getX(e); this.dragStartAngle = this.orbitAngle; };
    const onMove = (e) => {
      if (!this.dragging) return;
      this.orbitAngle = this.dragStartAngle - (getX(e) - this.dragStartX) * 0.012;
    };
    const onUp = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
  }

  _rebuildCar(playerState, previewOverrides = null) {
    while (this.carHolder.children.length > 0) this.carHolder.remove(this.carHolder.children[0]);
    const eq = { ...(playerState?.equipped || {}), ...(previewOverrides || {}) };
    const owned = playerState?.owned || {};
    const car = IE_REGISTRY.getItemSafe(eq.car, 'car');
    const primary = IE_REGISTRY.getItemSafe(eq.primary, 'primary');
    const side = IE_REGISTRY.getItemSafe(eq.side, 'side');
    const armor = IE_REGISTRY.getItemSafe(eq.armor, 'armor');
    const drone = eq.drone ? IE_REGISTRY.getItemSafe(eq.drone, 'drone') : null;
    const lv = (id) => Math.max(1, Number(owned[id]?.level || 1));

    this.loadout = { car, carLv: lv(car?.id), primary, primaryLv: lv(primary?.id), side, sideLv: lv(side?.id), armor, drone };
    this.rig = buildPlayerRig3D(this.loadout, true);
    this.carHolder.add(this.rig.root);
    this.carHolder.position.set(0, 0, this.fireEnabled ? 1.8 : 0);
  }

  async start(playerState, previewOverrides = null) {
    await assets.loadAnchors();
    this._rebuildCar(playerState, previewOverrides);
    this.vfx.reset();
    if (!this.active) {
      this.active = true;
      this.lastTs = performance.now();
      this._loop(this.lastTs);
    }
  }

  updateLoadout(playerState, previewOverrides = null) {
    this._rebuildCar(playerState, previewOverrides);
  }

  stop() {
    this.active = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  _loop(ts) {
    if (!this.active) return;
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.phase += dt;

    // Sweeping Hangar Spotlight
    this.spotLight.position.x = Math.sin(this.phase * 1.1) * 5.2;
    this.spotLight.position.z = Math.cos(this.phase * 0.9) * 3.5;

    // Occasional background welding sparks in Home 3D Hangar (Decision 36!)
    if (!this.fireEnabled) {
      if (!this.dragging) this.orbitAngle += 0.38 * dt;
      const radius = 5.4;
      this.camera.position.set(Math.sin(this.orbitAngle) * radius, 2.35, Math.cos(this.orbitAngle) * radius);
      this.camera.lookAt(0, 0.65, 0);

      this.weldTimer -= dt;
      if (this.weldTimer <= 0) {
        this.weldTimer = 1.4 + Math.random() * 1.8;
        const side = Math.random() < 0.5 ? -5.2 : 5.2;
        this.vfx.spawnSparks(side, 3.6, -5.2, 0xfde047, 6);
      }
    } else if (this.rig) {
      // Garage Live-Fire Sway & Holographic Target Blasting!
      const swayX = Math.sin(this.phase * 1.55) * 1.95;
      const prevX = this.carHolder.position.x;
      this.carHolder.position.x = swayX;
      this.rig.chassis.rotation.z = -(swayX - prevX) * 2.2;

      const pri = this.loadout?.primary;
      if (pri) {
        this.priCd -= dt;
        if (this.priCd <= 0) {
          const pat = resolveWeaponPattern(pri, this.loadout.primaryLv);
          this.priCd = 1 / Math.min(9, pri.stats.fireRate || 5.5);
          const colHex = parseInt(pat.color.replace('#', ''), 16);
          for (const pt of this.rig.muzzleLocalPts) {
            const wx = swayX + pt.x, wy = 1.1, wz = 1.8 + this.rig.turretBaseZ + pt.z;
            this.vfx.spawnMuzzleFlash(wx, wy, wz, colHex, 0.9);
            for (const ang of pat.spreadAngles.slice(0, 3)) {
              this.vfx.spawnFriendlyBolt({ x: wx, y: wy, z: wz, vx: Math.sin(ang) * 22, vz: -38, damage: 25, colorHex: colHex, kind: 'primary' });
            }
          }
        }
      }

      const side = this.loadout?.side;
      if (side && this.rig.sideLocalPts.length) {
        this.sideCd -= dt;
        if (this.sideCd <= 0) {
          const pat = resolveWeaponPattern(side, this.loadout.sideLv);
          this.sideCd = 1 / (side.stats.fireRate || 2.2);
          const colHex = parseInt(pat.color.replace('#', ''), 16);
          for (const pt of this.rig.sideLocalPts) {
            this.vfx.spawnFriendlyBolt({ x: swayX + pt.x, y: pt.y, z: 1.8 + pt.z, vx: 0, vz: -32, damage: 24, colorHex: colHex, kind: 'side' });
          }
        }
      }

      // Update 3D Holographic Target Drones
      for (const tg of this.holoTargets) {
        if (tg.respawn > 0) {
          tg.respawn -= dt;
          if (tg.respawn <= 0) { tg.hp = tg.maxHp; tg.mesh.visible = true; }
          continue;
        }
        tg.mesh.rotation.y += 2.6 * dt;
        tg.mesh.position.y = 1.25 + Math.sin(this.phase * 3.5 + tg.x) * 0.22;
        for (const p of this.vfx.projectiles) {
          if (!p.active || !p.friendly) continue;
          if (Math.abs(p.x - tg.x) < 0.95 && Math.abs(p.z - tg.z) < 1.1) {
            p.active = false;
            tg.hp -= p.damage;
            this.vfx.spawnSparks(tg.x, tg.mesh.position.y, tg.z, p.colorHex, 3);
            if (tg.hp <= 0) {
              tg.mesh.visible = false;
              tg.respawn = 1.45;
              this.vfx.spawnExplosion(tg.x, tg.mesh.position.y, tg.z, p.colorHex, false);
              break;
            }
          }
        }
      }
    }

    if (this.rig) {
      if (this.rig.droneGroup) {
        this.rig.droneGroup.position.set(Math.cos(this.phase * 2.2) * 1.75, 2.0 + Math.sin(this.phase * 4.4) * 0.18, -0.1);
        this.rig.droneGroup.rotation.y += 2.6 * dt;
      }
      for (const w of this.rig.wheels) w.rotation.x -= (this.fireEnabled ? 9 : 1.8) * dt;
    }

    this.vfx.update(dt, [], null, 1.0, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
