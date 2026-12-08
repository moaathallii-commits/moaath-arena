/**
 * Infinite Evolution — Strict Zero-Allocation 3D Object Pool (v2.0.1 Crash-Proof)
 * Fixes Build #210 White Screen WebGL Crash:
 *  - Pre-allocates ALL bolts, missiles, enemy orbs, muzzle flashes, fireballs, shockwaves,
 *    smoke puffs, and metal debris ONCE in the constructor!
 *  - ZERO runtime `new Material`, ZERO `.clone()`, ZERO `new Geometry` during gameplay!
 *  - Slim, razor-sharp luminous energy beams (fixes bulky yellow slabs on Legendary weapons!)
 */
import { THREE, getSoftGlowTexture } from './three_bridge.js';

export class Vfx3D {
  constructor(scene, qualityPreset) {
    this.scene = scene;
    this.quality = qualityPreset;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.glowTex = getSoftGlowTexture();
    this.matCache = new Map();

    // Shared sleek geometries (created ONCE!)
    const tracerGeo = new THREE.BoxGeometry(0.11, 0.11, 2.15);
    const missileGeo = new THREE.ConeGeometry(0.14, 0.92, 6);
    missileGeo.rotateX(-Math.PI / 2);
    const orbRimGeo = new THREE.SphereGeometry(0.38, 8, 8);
    const orbMidGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const orbCoreGeo = new THREE.SphereGeometry(0.15, 6, 6);
    const debrisGeo = new THREE.BoxGeometry(0.24, 0.14, 0.30);
    const fireballGeo = new THREE.SphereGeometry(0.72, 10, 10);
    const ringGeo = new THREE.RingGeometry(0.62, 0.96, 20);
    ringGeo.rotateX(-Math.PI / 2);

    const rimMat = new THREE.MeshBasicMaterial({ color: 0x090412, transparent: true, opacity: 0.78 });
    const whiteMat = this._getBasicMat(0xffffff);

    // 1. Pre-allocated Friendly Bolt Pool (120 slots)
    this.projectiles = [];
    this._boltsPool = [];
    for (let i = 0; i < 120; i++) {
      const mesh = new THREE.Mesh(tracerGeo, whiteMat);
      mesh.visible = false;
      this.group.add(mesh);
      const slot = { mesh, friendly: true, kind: 'primary', active: false, x: 0, y: 0, z: 0, vx: 0, vz: 0, damage: 0, colorHex: 0xffffff, homing: false, pierce: 1 };
      this._boltsPool.push(slot);
      this.projectiles.push(slot);
    }

    // 2. Pre-allocated Side Missile Pool (36 slots)
    this._missilesPool = [];
    for (let i = 0; i < 36; i++) {
      const mesh = new THREE.Mesh(missileGeo, whiteMat);
      mesh.visible = false;
      this.group.add(mesh);
      const slot = { mesh, friendly: true, kind: 'side', active: false, x: 0, y: 0, z: 0, vx: 0, vz: 0, damage: 0, colorHex: 0xffffff, homing: false, pierce: 1 };
      this._missilesPool.push(slot);
      this.projectiles.push(slot);
    }

    // 3. Pre-allocated Enemy Plasma Orb Pool (64 slots)
    this._enemyPool = [];
    for (let i = 0; i < 64; i++) {
      const grp = new THREE.Group();
      grp.add(new THREE.Mesh(orbRimGeo, rimMat));
      const mid = new THREE.Mesh(orbMidGeo, this._getBasicMat(0xf43f5e));
      grp.add(mid);
      grp.add(new THREE.Mesh(orbCoreGeo, whiteMat));
      grp.visible = false;
      this.group.add(grp);
      const slot = { mesh: grp, midMesh: mid, friendly: false, kind: 'enemy', active: false, x: 0, y: 0, z: 0, vx: 0, vz: 0, damage: 0, colorHex: 0xf43f5e, homing: false, pierce: 1 };
      this._enemyPool.push(slot);
      this.projectiles.push(slot);
    }

    // 4. Pre-allocated Muzzle Flash Pool (20 slots)
    this.flashes = [];
    for (let i = 0; i < 20; i++) {
      const mat = new THREE.SpriteMaterial({ map: this.glowTex, color: 0xfde047, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.visible = false;
      this.group.add(sp);
      this.flashes.push({ mesh: sp, mat, active: false, life: 0, maxLife: 0.05 });
    }

    // 5. Pre-allocated Smoke Pool (32 slots — ZERO .clone() at runtime!)
    this.smoke = [];
    for (let i = 0; i < 32; i++) {
      const mat = new THREE.SpriteMaterial({ map: this.glowTex, color: 0x1e293b, transparent: true, opacity: 0.6, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.visible = false;
      this.group.add(sp);
      this.smoke.push({ mesh: sp, mat, active: false, vx: 0, vy: 0, vz: 0, size: 1, life: 0, maxLife: 0.5 });
    }

    // 6. Pre-allocated Explosion Pool (14 slots)
    this.explosions = [];
    for (let i = 0; i < 14; i++) {
      const grp = new THREE.Group();
      const fbMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
      const fb = new THREE.Mesh(fireballGeo, fbMat);
      grp.add(fb);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      grp.add(ring);
      grp.visible = false;
      this.group.add(grp);
      this.explosions.push({ mesh: grp, fb, fbMat, ring, ringMat, active: false, maxScale: 2, life: 0, maxLife: 0.3 });
    }

    // 7. Pre-allocated 3D Debris Pool (48 slots)
    this.debris = [];
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(debrisGeo, whiteMat);
      m.visible = false;
      this.group.add(m);
      this.debris.push({ mesh: m, active: false, vx: 0, vy: 0, vz: 0, vrot: 10, life: 0, maxLife: 0.6 });
    }

    // 8. Reusable Ultimate Spectacle Nodes + Pooled 3D Orbital Missile Barrage (Tariq!)
    this.ultEffects = this._buildReusableUltimates();
    this.activeUlt = null;
    this.orbitalMissiles = this._buildOrbitalMissilePool();
  }

  _buildOrbitalMissilePool() {
    const pool = [];
    const bodyGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.65, 8);
    const noseGeo = new THREE.ConeGeometry(0.22, 0.55, 8);
    noseGeo.rotateX(Math.PI);
    const tailGeo = new THREE.ConeGeometry(0.28, 1.1, 8);
    const retGeo = new THREE.RingGeometry(1.1, 1.48, 24);
    retGeo.rotateX(-Math.PI / 2);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.22 });
    const noseMat = this._getBasicMat(0xf43f5e);
    const fireMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });

    for (let i = 0; i < 10; i++) {
      const mGrp = new THREE.Group();
      mGrp.add(new THREE.Mesh(bodyGeo, bodyMat));
      const nose = new THREE.Mesh(noseGeo, noseMat); nose.position.y = -1.08; mGrp.add(nose);
      const fire = new THREE.Mesh(tailGeo, fireMat); fire.position.y = 1.25; mGrp.add(fire);
      mGrp.visible = false;
      this.group.add(mGrp);

      const retMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const ret = new THREE.Mesh(retGeo, retMat);
      ret.visible = false;
      this.group.add(ret);

      pool.push({ mesh: mGrp, reticle: ret, retMat, active: false, delay: 0, tx: 0, tz: 0, y: 30, vy: 56, onImpact: null });
    }
    return pool;
  }

  /**
   * Launches a cinematic staggered rain of 10 3D Orbital Missiles with target reticles on the highway!
   */
  spawnOrbitalBarrage(targets = [], onImpact = null) {
    const lanes = [-3.85, -1.28, 1.28, 3.85];
    for (let i = 0; i < this.orbitalMissiles.length; i++) {
      const slot = this.orbitalMissiles[i];
      const tgt = targets[i] || { x: lanes[i % 4] + (Math.random() - 0.5) * 0.8, z: -6 - (i % 5) * 6.5 };
      slot.active = true;
      slot.delay = i * 0.14;
      slot.tx = tgt.x;
      slot.tz = tgt.z;
      slot.y = 32;
      slot.vy = 62;
      slot.onImpact = onImpact;
      slot.mesh.position.set(slot.tx, slot.y, slot.tz);
      slot.mesh.visible = false;
      slot.reticle.position.set(slot.tx, 0.08, slot.tz);
      slot.reticle.scale.setScalar(1.2);
      slot.reticle.visible = true;
    }
  }

  _buildReusableUltimates() {
    // A. Supernova Black Hole
    const hole = new THREE.Group();
    hole.add(new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 16), new THREE.MeshBasicMaterial({ color: 0x030014 })));
    const h1 = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.30, 10, 28), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending }));
    h1.rotation.x = Math.PI / 2.6; hole.add(h1);
    const h2 = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.14, 8, 28), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending }));
    h2.rotation.x = -Math.PI / 3; hole.add(h2);
    hole.visible = false;
    this.group.add(hole);

    // B. Translucent EMP Wave Ring (NO ugly wireframe!)
    const emp = new THREE.Group();
    const eMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const eRing = new THREE.Mesh(new THREE.RingGeometry(2.5, 4.6, 32), eMat);
    eRing.rotation.x = -Math.PI / 2; emp.add(eRing);
    emp.visible = false;
    this.group.add(emp);

    // C. Orbital / Railgun / Lightning Pillar of Light
    const beamGrp = new THREE.Group();
    const bMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.62, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const bCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, 24, 14, 1, true), bMat);
    bCyl.position.y = 12; beamGrp.add(bCyl);
    beamGrp.visible = false;
    this.group.add(beamGrp);

    return { hole, emp, beamGrp, beamMat: bMat };
  }

  _getBasicMat(hexColor) {
    if (this.matCache.has(hexColor)) return this.matCache.get(hexColor);
    const m = new THREE.MeshBasicMaterial({ color: hexColor });
    this.matCache.set(hexColor, m);
    return m;
  }

  reset() {
    for (const p of this.projectiles) { p.active = false; p.mesh.visible = false; }
    for (const f of this.flashes) { f.active = false; f.mesh.visible = false; }
    for (const s of this.smoke) { s.active = false; s.mesh.visible = false; }
    for (const e of this.explosions) { e.active = false; e.mesh.visible = false; }
    for (const d of this.debris) { d.active = false; d.mesh.visible = false; }
    this.ultEffects.hole.visible = false;
    this.ultEffects.emp.visible = false;
    this.ultEffects.beamGrp.visible = false;
    this.activeUlt = null;
    for (const om of this.orbitalMissiles) { om.active = false; om.mesh.visible = false; om.reticle.visible = false; }
  }

  spawnFriendlyBolt({ x, y, z, vx, vz, damage, colorHex, kind = 'primary', homing = false, pierce = 1, scale = 1.0 }) {
    const pool = kind === 'side' ? this._missilesPool : this._boltsPool;
    const slot = pool.find((p) => !p.active);
    if (!slot) return null;
    slot.active = true;
    slot.kind = kind;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = vx; slot.vz = vz;
    slot.damage = damage; slot.colorHex = colorHex;
    slot.homing = homing; slot.pierce = pierce;
    slot.mesh.material = this._getBasicMat(colorHex);
    slot.mesh.position.set(x, y, z);
    if (kind === 'side') slot.mesh.scale.setScalar(scale);
    else slot.mesh.scale.set(scale * 0.85, scale * 0.85, scale * 1.15);
    slot.mesh.visible = true;
    return slot;
  }

  spawnEnemyOrb({ x, y, z, vx, vz, damage, colorHex = 0xf43f5e }) {
    const slot = this._enemyPool.find((p) => !p.active);
    if (!slot) return null;
    slot.active = true;
    slot.x = x; slot.y = y; slot.z = z;
    slot.vx = vx; slot.vz = vz;
    slot.damage = damage; slot.colorHex = colorHex;
    slot.midMesh.material = this._getBasicMat(colorHex);
    slot.mesh.position.set(x, y, z);
    slot.mesh.visible = true;
    return slot;
  }

  spawnMuzzleFlash(x, y, z, colorHex = 0xfde047, scale = 1.0) {
    const slot = this.flashes.find((f) => !f.active);
    if (!slot) return;
    slot.active = true;
    slot.life = 0.05; slot.maxLife = 0.05;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.92;
    slot.mesh.position.set(x, y, z);
    slot.mesh.scale.set(scale, scale, 1);
    slot.mesh.visible = true;
  }

  spawnSmoke(x, y, z, dark = true, size = 0.85) {
    const slot = this.smoke.find((s) => !s.active);
    if (!slot) return;
    slot.active = true;
    slot.vx = (Math.random() - 0.5) * 1.4;
    slot.vy = 2.0 + Math.random() * 1.4;
    slot.vz = 5.5;
    slot.size = size;
    slot.life = 0.42; slot.maxLife = 0.42;
    slot.mat.color.setHex(dark ? 0x1e293b : 0xe2e8f0);
    slot.mat.opacity = dark ? 0.62 : 0.36;
    slot.mesh.position.set(x + (Math.random() - 0.5) * 0.35, y, z);
    slot.mesh.scale.set(size, size, 1);
    slot.mesh.visible = true;
  }

  spawnExplosion(x, y, z, colorHex = 0xf97316, large = false) {
    const slot = this.explosions.find((e) => !e.active) || this.explosions[0];
    slot.active = true;
    slot.maxScale = large ? 3.5 : 1.95;
    slot.life = large ? 0.36 : 0.24;
    slot.maxLife = slot.life;
    slot.fbMat.color.setHex(large ? 0xfef08a : colorHex);
    slot.fbMat.opacity = 0.95;
    slot.ringMat.color.setHex(colorHex);
    slot.ringMat.opacity = 0.9;
    slot.ring.position.y = -y + 0.14;
    slot.mesh.position.set(x, y, z);
    slot.mesh.visible = true;

    const dCount = Math.round((large ? 8 : 4) * (this.quality?.particleScale || 1));
    let spawned = 0;
    for (const db of this.debris) {
      if (db.active) continue;
      db.active = true;
      db.mesh.material = this._getBasicMat(spawned % 3 === 0 ? 0xfde047 : (spawned % 2 === 0 ? colorHex : 0x475569));
      db.mesh.scale.setScalar(1.0);
      db.mesh.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4.5 + Math.random() * (large ? 10 : 6.5);
      db.vx = Math.cos(ang) * spd; db.vy = 5.0 + Math.random() * 6.5; db.vz = Math.sin(ang) * spd + 4;
      db.vrot = 10 + Math.random() * 8;
      db.life = 0.52; db.maxLife = 0.52;
      db.mesh.visible = true;
      if (++spawned >= dCount) break;
    }

    for (let s = 0; s < (large ? 3 : 2); s++) this.spawnSmoke(x, y + 0.4, z, true, large ? 1.65 : 1.0);
  }

  spawnSparks(x, y, z, colorHex = 0xfde047, count = 3) {
    let spawned = 0;
    const mat = this._getBasicMat(colorHex);
    for (const db of this.debris) {
      if (db.active) continue;
      db.active = true;
      db.mesh.material = mat;
      db.mesh.scale.setScalar(0.42);
      db.mesh.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 6;
      db.vx = Math.cos(ang) * spd; db.vy = 3 + Math.random() * 4; db.vz = Math.sin(ang) * spd;
      db.vrot = 14;
      db.life = 0.20; db.maxLife = 0.20;
      db.mesh.visible = true;
      if (++spawned >= count) break;
    }
  }

  spawnUltimateEffect3D(type, x, z, colorHex = 0xfacc15, duration = 2.0) {
    this.ultEffects.hole.visible = false;
    this.ultEffects.emp.visible = false;
    this.ultEffects.beamGrp.visible = false;

    let node = this.ultEffects.beamGrp;
    if (type === 'supernova_hole') {
      node = this.ultEffects.hole;
      node.position.set(0, 2.2, -14);
    } else if (type === 'emp_dome') {
      node = this.ultEffects.emp;
      node.position.set(x, 0.22, z);
    } else {
      this.ultEffects.beamMat.color.setHex(colorHex);
      node.position.set(0, 0, -14);
    }
    node.visible = true;
    this.activeUlt = { node, type, life: duration, maxLife: duration };
  }

  update(dt, enemies, boss, timeSlowFactor = 1.0, worldSpeed = 28) {
    for (const p of this.projectiles) {
      if (!p.active) continue;
      const stepDt = p.friendly ? dt : dt * timeSlowFactor;

      if (p.friendly && p.homing) {
        let tgt = (boss && boss.active) ? { x: boss.x, z: boss.z } : null;
        if (!tgt) {
          let bestD = 32;
          for (const e of enemies) {
            if (!e.active || e.civilian || e.z > p.z) continue;
            const d = Math.hypot(e.x - p.x, e.z - p.z);
            if (d < bestD) { bestD = d; tgt = e; }
          }
        }
        if (tgt) {
          const desiredVx = ((tgt.x - p.x) / Math.max(1.5, Math.abs(tgt.z - p.z))) * 34;
          p.vx += (desiredVx - p.vx) * Math.min(1, 7.5 * dt);
        }
      }

      p.x += p.vx * stepDt;
      p.z += p.vz * stepDt;
      p.mesh.position.set(p.x, p.y, p.z);

      if (p.friendly && p.kind === 'side' && Math.random() < 0.16) {
        this.spawnSmoke(p.x, p.y, p.z + 0.5, false, 0.48);
      }

      if (p.z < -88 || p.z > 22 || Math.abs(p.x) > 12) {
        p.active = false;
        p.mesh.visible = false;
      }
    }

    for (const f of this.flashes) {
      if (!f.active) continue;
      f.life -= dt;
      f.mat.opacity = Math.max(0, f.life / f.maxLife);
      if (f.life <= 0) { f.active = false; f.mesh.visible = false; }
    }

    for (const ex of this.explosions) {
      if (!ex.active) continue;
      ex.life -= dt;
      const t = 1 - Math.max(0, ex.life / ex.maxLife);
      ex.fb.scale.setScalar(0.38 + t * ex.maxScale);
      ex.fbMat.opacity = Math.max(0, 1 - t * 1.1);
      ex.ring.scale.setScalar(0.55 + t * ex.maxScale * 1.6);
      ex.ringMat.opacity = Math.max(0, 1 - t);
      ex.mesh.position.z += worldSpeed * 0.42 * dt;
      if (ex.life <= 0) { ex.active = false; ex.mesh.visible = false; }
    }

    for (const db of this.debris) {
      if (!db.active) continue;
      db.life -= dt;
      db.vy -= 22 * dt;
      db.mesh.position.x += db.vx * dt;
      db.mesh.position.y = Math.max(0.12, db.mesh.position.y + db.vy * dt);
      db.mesh.position.z += db.vz * dt;
      db.mesh.rotation.x += db.vrot * dt;
      db.mesh.rotation.y += db.vrot * 0.8 * dt;
      if (db.life <= 0) { db.active = false; db.mesh.visible = false; }
    }

    for (const sm of this.smoke) {
      if (!sm.active) continue;
      sm.life -= dt;
      sm.mesh.position.x += sm.vx * dt;
      sm.mesh.position.y += sm.vy * dt;
      sm.mesh.position.z += sm.vz * dt;
      const sc = sm.size * (1 + (1 - sm.life / sm.maxLife) * 1.25);
      sm.mesh.scale.set(sc, sc, 1);
      sm.mat.opacity = Math.max(0, (sm.life / sm.maxLife) * 0.55);
      if (sm.life <= 0) { sm.active = false; sm.mesh.visible = false; }
    }

    if (this.activeUlt) {
      this.activeUlt.life -= dt;
      this.activeUlt.node.rotation.y += 4.2 * dt;
      if (this.activeUlt.type === 'emp_dome') {
        const s = 0.7 + (1 - this.activeUlt.life / this.activeUlt.maxLife) * 1.9;
        this.activeUlt.node.scale.setScalar(s);
      }
      if (this.activeUlt.life <= 0) {
        this.activeUlt.node.visible = false;
        this.activeUlt = null;
      }
    }

    // Update Falling 3D Orbital Missiles & Road Target Reticles
    for (const om of this.orbitalMissiles) {
      if (!om.active) continue;
      if (om.delay > 0) {
        om.delay -= dt;
        const pulse = 0.85 + Math.sin(performance.now() * 0.025) * 0.25;
        om.reticle.scale.setScalar(pulse);
        om.reticle.rotation.z += 3.5 * dt;
        continue;
      }
      om.mesh.visible = true;
      om.y -= om.vy * dt;
      om.mesh.position.set(om.tx, om.y, om.tz);
      om.reticle.rotation.z += 6.0 * dt;
      if (Math.random() < 0.45) this.spawnSmoke(om.tx, om.y + 1.4, om.tz, false, 0.65);

      if (om.y <= 0.6) {
        om.active = false;
        om.mesh.visible = false;
        om.reticle.visible = false;
        this.spawnExplosion(om.tx, 0.9, om.tz, 0xf59e0b, true);
        if (om.onImpact) om.onImpact(om.tx, om.tz);
      }
    }
  }
}
