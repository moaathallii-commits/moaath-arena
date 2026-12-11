/**
 * Infinite Evolution — Studio-Lit 3D Hangar & 3D Garage Firing Range (v2.0.1 Polished)
 * Fixes from Build #210 Videos:
 *  - Bright 3-Point Studio Lighting (Key + Cyan Rim + Warm Fill) & illuminated metallic floor
 *  - Exact Garage Live-Fire Camera showing the ENTIRE car + exhausts + 3 holographic targets
 *  - Clean GPU material disposal on every car switch + WebGL context-loss guard
 */
import { THREE, getGfxPreset, applyStudioEnvMap, attachContextGuard, disposeDisposable } from './three_bridge.js';
import { modelLoader } from './model_loader.js';
import { buildPlayerRig3D, animateDrone3D } from './vehicle_3d_factory.js';
import { Vfx3D, resolveProjectileSpriteKey, resolveOverchargeKey, isContinuousLaserWeapon } from './vfx_3d.js';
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
    this.renderer.toneMappingExposure = 1.28;

    this.contextLost = false;
    attachContextGuard(this.canvas, () => { this.contextLost = true; }, () => { this.contextLost = false; });

    this.scene = new THREE.Scene();
    applyStudioEnvMap(this.renderer, this.scene);
    this.scene.background = new THREE.Color(0x0c152a);
    this.scene.fog = new THREE.Fog(0x0c152a, 15, 38);

    this.camera = new THREE.PerspectiveCamera(this.fireEnabled ? 46 : 40, this.w / this.h, 0.2, 65);
    if (this.fireEnabled) {
      // Verified math: Car center at y=30.7%, exhausts at 15.2%, targets at 67.5% — FULL car visible!
      this.camera.position.set(0, 6.2, 9.8);
      this.camera.lookAt(0, 0.5, -2.5);
    } else {
      this.camera.position.set(3.2, 2.35, 4.3);
      this.camera.lookAt(0, 0.62, 0);
    }

    // Pro 3-Point Studio Lighting (Key + Warm Fill + Cyan Back Rim)
    this.scene.add(new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.25));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(5, 10, 7);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-6, 5, -6);
    this.scene.add(rimLight);

    this.spotLight = new THREE.PointLight(0xfacc15, 2.6, 18);
    this.spotLight.position.set(-4, 4.8, 2);
    this.scene.add(this.spotLight);

    this.vfx = new Vfx3D(this.scene, q);
    this._buildStudioFloor();

    this.carHolder = new THREE.Group();
    this.scene.add(this.carHolder);
    this.rig = null;
    this.loadout = null;

    this.holoTargets = [];
    if (this.fireEnabled) this._buildHoloTargets();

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
    this.droneCd = 0.55;
    this.overchargeDemoCd = 1.6;
    this.focusSlot = 'primary';
    this.barrelToggle = 0;
    this.laserTickCd = 0;
    this.weldTimer = 0.8;
  }

  _buildStudioFloor() {
    // Illuminated Metallic Cyber Studio Floor + Grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 42),
      new THREE.MeshStandardMaterial({ color: 0x15223d, metalness: 0.62, roughness: 0.34 })
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(28, 18, 0x38bdf8, 0x1e3a5f);
    grid.position.y = 0.01;
    this.scene.add(grid);

    // Glowing Turntable Rings
    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.34, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    ring1.rotation.x = -Math.PI / 2; ring1.position.set(0, 0.025, this.fireEnabled ? 1.4 : 0);
    this.scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(2.68, 2.78, 36),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    ring2.rotation.x = -Math.PI / 2; ring2.position.set(0, 0.025, this.fireEnabled ? 1.4 : 0);
    this.scene.add(ring2);

    const pMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.34 });
    const neonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (const sx of [-5.8, 5.8]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.5, 0.85), pMat);
      pil.position.set(sx, 3.2, -6.2);
      this.scene.add(pil);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.90), neonMat);
      strip.position.set(sx - Math.sign(sx) * 0.36, 3.2, -6.2);
      this.scene.add(strip);
    }
  }

  _buildHoloTargets() {
    const geo = new THREE.OctahedronGeometry(0.62, 0);
    for (const [tx, tz] of [[-2.4, -7.0], [0, -7.8], [2.4, -7.0]]) {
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
    this._onDown = (e) => { this.dragging = true; this.dragStartX = getX(e); this.dragStartAngle = this.orbitAngle; };
    this._onMove = (e) => { if (this.dragging) this.orbitAngle = this.dragStartAngle - (getX(e) - this.dragStartX) * 0.012; };
    this._onUp = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerdown', this._onDown);
    window.addEventListener('pointermove', this._onMove, { passive: true });
    window.addEventListener('pointerup', this._onUp);
    this.canvas.addEventListener('touchstart', this._onDown, { passive: true });
    window.addEventListener('touchmove', this._onMove, { passive: true });
    window.addEventListener('touchend', this._onUp);
  }

  _rebuildCar(playerState, previewOverrides = null, focusSlot = null) {
    if (focusSlot) this.focusSlot = focusSlot;
    this.overchargeDemoCd = 1.1;
    while (this.carHolder.children.length > 0) {
      const ch = this.carHolder.children[0];
      disposeDisposable(ch);
      this.carHolder.remove(ch);
    }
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
    this.carHolder.position.set(0, 0, this.fireEnabled ? 1.4 : 0);
  }

  async start(playerState, previewOverrides = null, focusSlot = null) {
    const eq = { ...(playerState?.equipped || {}), ...(previewOverrides || {}) };
    await Promise.all([assets.loadAnchors(), modelLoader.preloadLoadout(eq)]);
    this._rebuildCar(playerState, previewOverrides, focusSlot);
    this.vfx.reset();
    if (!this.active) {
      this.active = true;
      this.lastTs = performance.now();
      this._loop(this.lastTs);
    }
  }

  updateLoadout(playerState, previewOverrides = null, focusSlot = null) {
    this._rebuildCar(playerState, previewOverrides, focusSlot);
    this.vfx.reset();
  }

  stop() {
    this.active = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = 0; }
  }

  /**
   * Completely releases WebGL context & window listeners (Prevents Android WebView White Screen!)
   */
  destroy() {
    this.stop();
    if (this._onDown) {
      this.canvas?.removeEventListener('pointerdown', this._onDown);
      this.canvas?.removeEventListener('touchstart', this._onDown);
    }
    if (this._onMove) {
      window.removeEventListener('pointermove', this._onMove);
      window.removeEventListener('touchmove', this._onMove);
    }
    if (this._onUp) {
      window.removeEventListener('pointerup', this._onUp);
      window.removeEventListener('touchend', this._onUp);
    }
    try {
      disposeDisposable(this.scene);
      this.renderer?.dispose();
      this.renderer?.forceContextLoss();
    } catch { /* safe cleanup */ }
  }

  _loop(ts) {
    if (!this.active) return;
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    if (this.contextLost) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.phase += dt;

    this.spotLight.position.x = Math.sin(this.phase * 1.1) * 5.0;
    this.spotLight.position.z = Math.cos(this.phase * 0.9) * 3.5;

    if (!this.fireEnabled) {
      if (!this.dragging) this.orbitAngle += 0.36 * dt;
      const radius = 5.3;
      this.camera.position.set(Math.sin(this.orbitAngle) * radius, 2.35, Math.cos(this.orbitAngle) * radius);
      this.camera.lookAt(0, 0.62, 0);

      this.weldTimer -= dt;
      if (this.weldTimer <= 0) {
        this.weldTimer = 1.5 + Math.random() * 1.8;
        const side = Math.random() < 0.5 ? -5.2 : 5.2;
        this.vfx.spawnSparks(side, 3.6, -5.8, 0xfde047, 5);
      }
    } else if (this.rig) {
      const swayX = Math.sin(this.phase * 1.45) * 1.85;
      const prevX = this.carHolder.position.x;
      this.carHolder.position.x = swayX;
      this.rig.chassis.rotation.z = -(swayX - prevX) * 2.2;

      const focus = this.focusSlot || 'primary';
      const allowPri = focus === 'primary' || focus === 'car' || focus === 'armor';
      const allowSide = focus === 'side' || focus === 'armor';
      const allowDrone = focus === 'drone' || focus === 'car';

      // Periodic Overcharge Warhead Showcase when browsing Cars tab!
      if (focus === 'car' && this.loadout?.car) {
        this.overchargeDemoCd -= dt;
        if (this.overchargeDemoCd <= 0) {
          this.overchargeDemoCd = 4.2;
          const ocKey = resolveOverchargeKey(this.loadout.car);
          const turretY = this.rig.turretGroup ? this.rig.turretGroup.position.y + 0.24 : 1.35;
          const wz = 1.4 + this.rig.turretBaseZ - 1.25;
          this.vfx.spawnMuzzleFlash(swayX, turretY, wz, 0xfacc15, 1.85);
          this.vfx.spawnOverchargeBlast({
            x: swayX, y: turretY, z: wz, vz: -13.5,
            damage: 120, colorHex: 0xfacc15, chargeRatio: 1.0,
            overchargeKey: ocKey, critical: true
          });
        }
      }

      // Pulse protective Energy Shield Dome when browsing Armor tab!
      if (this.rig.shieldDome && this.rig.shieldRing) {
        if (focus === 'armor') {
          const sp = 0.22 + Math.sin(this.phase * 4.5) * 0.08;
          this.rig.shieldDome.material.opacity = sp;
          this.rig.shieldRing.material.opacity = 0.65;
          this.rig.shieldRing.rotation.y += 2.2 * dt;
        } else {
          this.rig.shieldDome.material.opacity = 0;
          this.rig.shieldRing.material.opacity = 0;
        }
      }

      this.vfx.beginLaserFrame();
      this.laserTickCd = (this.laserTickCd || 0) - dt;
      let dealLaserTick = false;
      if (this.laserTickCd <= 0) { this.laserTickCd = 0.10; dealLaserTick = true; }
      let nextLaserSlot = 0;

      const castHangarLaser = (wx, wy, wz, colorHex, width) => {
        let hitZ = -10.5;
        let hitTg = null;
        for (const tg of this.holoTargets) {
          if (tg.respawn > 0) continue;
          if (Math.abs(wx - tg.x) < 1.15 && tg.z > hitZ) {
            hitZ = tg.z + 0.45;
            hitTg = tg;
          }
        }
        this.vfx.setContinuousLaser(nextLaserSlot++, { x: wx, y: wy, z: wz, endZ: hitZ, colorHex, width, hitTarget: Boolean(hitTg) });
        if (hitTg && dealLaserTick) {
          hitTg.hp -= 16;
          this.vfx.spawnSparks(wx, hitTg.mesh.position.y, hitZ, colorHex, 2);
          this.vfx.spawnImpactRing(wx, hitTg.mesh.position.y, hitZ, colorHex, 0.85);
          if (hitTg.hp <= 0) {
            hitTg.mesh.visible = false; hitTg.respawn = 1.45;
            this.vfx.spawnExplosion(hitTg.x, hitTg.mesh.position.y, hitTg.z, colorHex, false);
          }
        }
      };

      const pri = this.loadout?.primary;
      if (pri && allowPri) {
        const pat = resolveWeaponPattern(pri, this.loadout.primaryLv);
        const colHex = parseInt(pat.color.replace('#', ''), 16);
        const fam = pat.familyId || pri.vfxFamily || 'ballistic';
        const turretY = this.rig.turretGroup ? this.rig.turretGroup.position.y : 1.16;

        if (isContinuousLaserWeapon(pri, fam)) {
          const bw = pri.tier === 'leg' ? 0.72 : (pri.tier === 'vip' ? 0.58 : 0.48);
          for (const pt of this.rig.muzzleLocalPts) {
            castHangarLaser(swayX + pt.x, turretY + pt.y, 1.4 + this.rig.turretBaseZ + pt.z, colHex, bw);
          }
        } else {
          this.priCd -= dt;
          if (this.priCd <= 0) {
            const isBallistic = fam === 'ballistic';
            const dualAlt = isBallistic && this.rig.muzzleLocalPts.length === 2;
            const rateCap = focus === 'car' ? 2.6 : 5.2;
            this.priCd = (1 / Math.min(rateCap, pri.stats.fireRate || 4.8)) * (dualAlt ? 0.62 : 1.0);
            const spriteKey = resolveProjectileSpriteKey(pri, 'primary', fam);
            const spd = isBallistic ? 21 : (fam === 'sonic' || fam === 'void' ? 14.5 : 17.5);
            const waveAmp = (fam === 'plasma' || fam === 'volt' || fam === 'cosmic_omega') ? 0.36 : 0;
            const spreads = pat.spreadAngles.length > 3 ? [-0.10, 0, 0.10] : pat.spreadAngles;
            const activePts = dualAlt
              ? [this.rig.muzzleLocalPts[(this.barrelToggle++) % 2]]
              : this.rig.muzzleLocalPts;

            for (const pt of activePts) {
              const wx = swayX + pt.x, wy = turretY + pt.y, wz = 1.4 + this.rig.turretBaseZ + pt.z;
              this.vfx.spawnMuzzleFlash(wx, wy, wz, colHex, 0.9);
              if (isBallistic) {
                const eDir = pt.x < 0 ? -1 : (pt.x > 0 ? 1 : ((this.barrelToggle % 2 === 0) ? 1 : -1));
                this.vfx.spawnShellCasing(wx + eDir * 0.20, wy + 0.04, wz + 0.45, eDir);
              }
              spreads.forEach((ang, sIdx) => {
                this.vfx.spawnFriendlyBolt({
                  x: wx, y: wy, z: wz, vx: Math.sin(ang) * 10, vz: -spd,
                  damage: 25, colorHex: colHex, kind: 'primary',
                  scale: 1.06, familyId: fam,
                  waveAmp, waveFreq: 13, waveSign: sIdx % 2 === 0 ? 1 : -1,
                  spriteKey
                });
              });
            }
          }
        }
      }

      const side = this.loadout?.side;
      if (side && allowSide && this.rig.sideLocalPts.length) {
        const pat = resolveWeaponPattern(side, this.loadout.sideLv);
        const colHex = parseInt(pat.color.replace('#', ''), 16);
        const sideFam = pat.familyId || side.vfxFamily || 'ballistic';
        if (isContinuousLaserWeapon(side, sideFam)) {
          for (const pt of this.rig.sideLocalPts) {
            castHangarLaser(swayX + pt.x, pt.y, 1.4 + pt.z, colHex, 0.42);
          }
        } else {
          this.sideCd -= dt;
          if (this.sideCd <= 0) {
            this.sideCd = 1 / Math.min(3.4, side.stats.fireRate || 2.2);
            const spriteKey = resolveProjectileSpriteKey(side, 'side', sideFam);
            this.rig.sideLocalPts.forEach((pt, idx) => {
              const wx = swayX + pt.x, wy = pt.y, wz = 1.4 + pt.z;
              this.vfx.spawnMuzzleFlash(wx, wy, wz, colHex, 0.9);
              this.vfx.spawnFriendlyBolt({
                x: wx, y: wy, z: wz,
                vx: (idx === 0 ? -1 : 1) * 1.4,
                vz: -9.5, targetVz: -18.5, launchBoost: true,
                damage: 26, colorHex: colHex, kind: 'side',
                scale: 1.12, familyId: sideFam, spriteKey
              });
            });
          }
        }
      }

      const drone = this.loadout?.drone;
      if (drone && allowDrone && this.rig.droneGroup) {
        const dp = this.rig.droneGroup.position;
        const wx = swayX + dp.x, wy = dp.y, wz = 1.4 + dp.z - 0.55;
        const drnFam = drone.vfxFamily || 'plasma';
        if (isContinuousLaserWeapon(drone, drnFam)) {
          castHangarLaser(wx, wy, wz, 0x22d3ee, 0.36);
        } else {
          this.droneCd -= dt;
          if (this.droneCd <= 0) {
            this.droneCd = 1 / Math.min(3.8, drone.stats?.fireRate || 2.6);
            const spriteKey = resolveProjectileSpriteKey(drone, 'drone', drnFam);
            this.vfx.spawnMuzzleFlash(wx, wy, wz, 0x22d3ee, 0.8);
            this.vfx.spawnFriendlyBolt({
              x: wx, y: wy, z: wz, vx: 0, vz: -17,
              damage: 22, colorHex: 0x22d3ee, kind: 'drone',
              scale: 1.0, familyId: drnFam, spriteKey
            });
          }
        }
      }

      this.vfx.endLaserFrame();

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
          const hitPad = p.kind === 'overcharge' ? 1.65 : (0.95 + (p.extraRx || 0));
          if (Math.abs(p.x - tg.x) < hitPad && Math.abs(p.z - tg.z) < 1.3) {
            if (p.kind !== 'overcharge') { p.active = false; p.mesh.visible = false; }
            tg.hp -= p.damage;
            this.vfx.spawnSparks(tg.x, tg.mesh.position.y, tg.z, p.colorHex, 3);
            this.vfx.spawnImpactRing(tg.x, tg.mesh.position.y, tg.z, p.colorHex, p.kind === 'overcharge' ? 1.8 : 0.95);
            if (tg.hp <= 0) {
              tg.mesh.visible = false; tg.respawn = 1.45;
              this.vfx.spawnExplosion(tg.x, tg.mesh.position.y, tg.z, p.colorHex, false);
              break;
            }
          }
        }
      }
    }

    if (this.rig) {
      if (this.rig.droneGroup) {
        const dRad = this.fireEnabled ? 1.35 : 1.72;
        this.rig.droneGroup.position.set(Math.cos(this.phase * 2.1) * dRad, 1.98 + Math.sin(this.phase * 4.2) * 0.14, this.fireEnabled ? -0.55 : -0.1);
        if (this.rig.droneRig) animateDrone3D(this.rig.droneRig, dt, this.phase);
      }
      for (const w of this.rig.wheels) w.rotation.x -= (this.fireEnabled ? 9 : 1.8) * dt;
      if (this.rig.auraGroup?.userData?.haloMesh) {
        this.rig.auraGroup.userData.haloMesh.rotation.z += 0.95 * dt;
      }
      if (this.rig.auraGroup?.userData?.wingsMesh) {
        const wp = 1 + Math.sin(this.phase * 4.2) * 0.055;
        this.rig.auraGroup.userData.wingsMesh.scale.set(wp, wp, 1);
      }
    }

    this.vfx.update(dt, [], null, 1.0, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
