/**
 * Infinite Evolution — 60fps Pooled 3D Projectiles, Fireball Explosions, Smoke & Spinning 3D Coins
 */
import { THREE, getSoftGlowTexture } from './three_bridge.js';

export class Vfx3D {
  constructor(scene, qualityPreset) {
    this.scene = scene;
    this.quality = qualityPreset;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.projectiles = [];
    this.explosions = [];
    this.debris = [];
    this.smoke = [];
    this.flashes = [];
    this.ultMeshes = [];

    // Shared geometries for zero GC allocation during combat!
    this.tracerGeo = new THREE.BoxGeometry(0.14, 0.14, 1.65);
    this.missileGeo = new THREE.ConeGeometry(0.18, 0.95, 6);
    this.missileGeo.rotateX(-Math.PI / 2);
    this.enemyOrbGeo = new THREE.SphereGeometry(0.32, 8, 8);
    this.enemyRimGeo = new THREE.SphereGeometry(0.42, 8, 8);
    this.debrisGeo = new THREE.BoxGeometry(0.28, 0.18, 0.34);
    this.fireballGeo = new THREE.SphereGeometry(0.75, 10, 10);
    this.ringGeo = new THREE.RingGeometry(0.6, 0.95, 20);
    this.ringGeo.rotateX(-Math.PI / 2);
    this.glowSpriteTex = getSoftGlowTexture();

    this.matCache = new Map();
    this._enemyRimMat = new THREE.MeshBasicMaterial({ color: 0x090412, transparent: true, opacity: 0.72 });
    this._smokeMatDark = new THREE.SpriteMaterial({ map: this.glowSpriteTex, color: 0x1e293b, transparent: true, opacity: 0.65, depthWrite: false });
    this._smokeMatLight = new THREE.SpriteMaterial({ map: this.glowSpriteTex, color: 0xe2e8f0, transparent: true, opacity: 0.42, depthWrite: false });
  }

  _getBasicMat(hexColor) {
    if (this.matCache.has(hexColor)) return this.matCache.get(hexColor);
    const m = new THREE.MeshBasicMaterial({ color: hexColor });
    this.matCache.set(hexColor, m);
    return m;
  }

  reset() {
    for (const arr of [this.projectiles, this.explosions, this.debris, this.smoke, this.flashes, this.ultMeshes]) {
      for (const item of arr) this.group.remove(item.mesh);
      arr.length = 0;
    }
  }

  spawnFriendlyBolt({ x, y, z, vx, vz, damage, colorHex, kind = 'primary', homing = false, pierce = 1, scale = 1.0 }) {
    if (this.projectiles.length > 160) return null;
    const mat = this._getBasicMat(colorHex);
    let mesh;
    if (kind === 'side') {
      mesh = new THREE.Mesh(this.missileGeo, mat);
      mesh.scale.setScalar(scale);
    } else {
      mesh = new THREE.Mesh(this.tracerGeo, mat);
      mesh.scale.set(scale, scale, scale * 1.15);
    }
    mesh.position.set(x, y, z);
    this.group.add(mesh);

    const p = {
      mesh, friendly: true, kind, x, y, z, vx, vz, damage, colorHex,
      homing, pierce, active: true, age: 0
    };
    this.projectiles.push(p);
    return p;
  }

  spawnEnemyOrb({ x, y, z, vx, vz, damage, colorHex = 0xf43f5e }) {
    if (this.projectiles.length > 180) return null;
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(this.enemyRimGeo, this._enemyRimMat));
    grp.add(new THREE.Mesh(this.enemyOrbGeo, this._getBasicMat(colorHex)));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), this._getBasicMat(0xffffff));
    grp.add(core);
    grp.position.set(x, y, z);
    this.group.add(grp);

    const p = { mesh: grp, friendly: false, kind: 'enemy', x, y, z, vx, vz, damage, colorHex, active: true, age: 0 };
    this.projectiles.push(p);
    return p;
  }

  spawnMuzzleFlash(x, y, z, colorHex = 0xfde047, scale = 1.15) {
    if (this.flashes.length > 26) return;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowSpriteTex, color: colorHex, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sp.position.set(x, y, z);
    sp.scale.set(scale, scale, 1);
    this.group.add(sp);
    this.flashes.push({ mesh: sp, life: 0.055, maxLife: 0.055 });
  }

  spawnSmoke(x, y, z, dark = true, size = 0.85) {
    const cap = Math.round(44 * (this.quality?.particleScale || 1));
    if (this.smoke.length >= cap) return;
    const sp = new THREE.Sprite((dark ? this._smokeMatDark : this._smokeMatLight).clone());
    sp.position.set(x + (Math.random() - 0.5) * 0.35, y, z);
    sp.scale.set(size, size, 1);
    this.group.add(sp);
    this.smoke.push({
      mesh: sp, vx: (Math.random() - 0.5) * 1.4, vy: 2.2 + Math.random() * 1.5, vz: 6.0,
      size, life: 0.42 + Math.random() * 0.2, maxLife: 0.58
    });
  }

  spawnExplosion(x, y, z, colorHex = 0xf97316, large = false) {
    // 1. Expanding 3D Fireball + Ground Shockwave Ring
    const grp = new THREE.Group();
    const fbMat = new THREE.MeshBasicMaterial({
      color: large ? 0xfef08a : colorHex, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const fb = new THREE.Mesh(this.fireballGeo, fbMat);
    grp.add(fb);

    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex, transparent: true, opacity: 0.9,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const ring = new THREE.Mesh(this.ringGeo, ringMat);
    ring.position.y = -y + 0.14;
    grp.add(ring);

    grp.position.set(x, y, z);
    this.group.add(grp);
    this.explosions.push({
      mesh: grp, fb, fbMat, ring, ringMat,
      maxScale: large ? 3.8 : 2.1,
      life: large ? 0.38 : 0.25, maxLife: large ? 0.38 : 0.25
    });

    // 2. Spinning 3D Metallic Debris Shards
    const dCount = Math.round((large ? 10 : 5) * (this.quality?.particleScale || 1));
    for (let i = 0; i < dCount; i++) {
      if (this.debris.length > 65) break;
      const mat = this._getBasicMat(i % 3 === 0 ? 0xfde047 : (i % 2 === 0 ? colorHex : 0x475569));
      const m = new THREE.Mesh(this.debrisGeo, mat);
      m.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4.5 + Math.random() * (large ? 11 : 7);
      this.group.add(m);
      this.debris.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 5.5 + Math.random() * 7.5,
        vz: Math.sin(ang) * spd + 4.5,
        vrot: 9 + Math.random() * 10,
        life: 0.55 + Math.random() * 0.25, maxLife: 0.75
      });
    }

    // 3. Smoke puffs
    for (let s = 0; s < (large ? 4 : 2); s++) this.spawnSmoke(x, y + 0.4, z, true, large ? 1.8 : 1.1);
  }

  spawnSparks(x, y, z, colorHex = 0xfde047, count = 4) {
    const n = Math.max(2, Math.round(count * (this.quality?.particleScale || 1)));
    for (let i = 0; i < n; i++) {
      if (this.debris.length > 70) break;
      const m = new THREE.Mesh(this.debrisGeo, this._getBasicMat(colorHex));
      m.scale.setScalar(0.45);
      m.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 7;
      this.group.add(m);
      this.debris.push({
        mesh: m, vx: Math.cos(ang) * spd, vy: 3 + Math.random() * 5, vz: Math.sin(ang) * spd,
        vrot: 14, life: 0.22, maxLife: 0.22
      });
    }
  }

  /**
   * Dramatic 3D Commander Ultimate Spectacle (Orbital Beam / EMP Dome / Supernova Black Hole!)
   */
  spawnUltimateEffect3D(type, x, z, colorHex = 0xfacc15, duration = 2.0) {
    const grp = new THREE.Group();
    if (type === 'supernova_hole') {
      // Spinning Black Hole Singularity + Golden Accretion Ring!
      const core = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 16), new THREE.MeshBasicMaterial({ color: 0x030014 }));
      grp.add(core);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(3.4, 0.35, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })
      );
      halo.rotation.x = Math.PI / 2.6;
      grp.add(halo);
      const halo2 = new THREE.Mesh(
        new THREE.TorusGeometry(4.6, 0.16, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
      );
      halo2.rotation.x = -Math.PI / 3;
      grp.add(halo2);
      grp.position.set(0, 2.2, -16);
    } else if (type === 'emp_dome') {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 18, 12),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, wireframe: true, blending: THREE.AdditiveBlending })
      );
      grp.add(dome);
      grp.position.set(x, 0.8, z);
    } else {
      // Orbital / Railgun / Lightning Pillar of Light!
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8, 2.4, 24, 14, 1, true),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.65, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      beam.position.set(0, 12, 0);
      grp.add(beam);
      grp.position.set(0, 0, -14);
    }
    this.group.add(grp);
    this.ultMeshes.push({ mesh: grp, type, life: duration, maxLife: duration });
  }

  update(dt, enemies, boss, timeSlowFactor = 1.0, worldSpeed = 28) {
    // 1. Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.active) {
        this.group.remove(p.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }
      const stepDt = p.friendly ? dt : dt * timeSlowFactor;
      p.age += stepDt;

      if (p.friendly && p.homing) {
        let tgt = (boss && boss.active) ? { x: boss.x, z: boss.z } : null;
        if (!tgt) {
          let bestD = 34;
          for (const e of enemies) {
            if (!e.active || e.isCivilian || e.z > p.z) continue;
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

      if (p.friendly && p.kind === 'side' && Math.random() < 0.25) {
        this.spawnSmoke(p.x, p.y, p.z + 0.5, false, 0.52);
      }

      if (p.z < -92 || p.z > 24 || Math.abs(p.x) > 12) {
        this.group.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    // 2. Flashes
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life -= dt;
      f.mesh.material.opacity = Math.max(0, f.life / f.maxLife);
      if (f.life <= 0) { this.group.remove(f.mesh); this.flashes.splice(i, 1); }
    }

    // 3. Fireball Explosions
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.life -= dt;
      const t = 1 - Math.max(0, ex.life / ex.maxLife);
      const s = 0.4 + t * ex.maxScale;
      ex.fb.scale.setScalar(s);
      ex.fbMat.opacity = Math.max(0, 1 - t * 1.1);
      ex.ring.scale.setScalar(0.6 + t * ex.maxScale * 1.65);
      ex.ringMat.opacity = Math.max(0, 1 - t);
      ex.mesh.position.z += worldSpeed * 0.45 * dt;
      if (ex.life <= 0) { this.group.remove(ex.mesh); this.explosions.splice(i, 1); }
    }

    // 4. 3D Debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const db = this.debris[i];
      db.life -= dt;
      db.vy -= 22 * dt;
      db.mesh.position.x += db.vx * dt;
      db.mesh.position.y = Math.max(0.12, db.mesh.position.y + db.vy * dt);
      db.mesh.position.z += db.vz * dt;
      db.mesh.rotation.x += db.vrot * dt;
      db.mesh.rotation.y += db.vrot * 0.8 * dt;
      if (db.life <= 0) { this.group.remove(db.mesh); this.debris.splice(i, 1); }
    }

    // 5. Smoke
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const sm = this.smoke[i];
      sm.life -= dt;
      sm.mesh.position.x += sm.vx * dt;
      sm.mesh.position.y += sm.vy * dt;
      sm.mesh.position.z += sm.vz * dt;
      const sc = sm.size * (1 + (1 - sm.life / sm.maxLife) * 1.3);
      sm.mesh.scale.set(sc, sc, 1);
      sm.mesh.material.opacity = Math.max(0, (sm.life / sm.maxLife) * 0.55);
      if (sm.life <= 0) { this.group.remove(sm.mesh); this.smoke.splice(i, 1); }
    }

    // 6. Ultimates
    for (let i = this.ultMeshes.length - 1; i >= 0; i--) {
      const u = this.ultMeshes[i];
      u.life -= dt;
      u.mesh.rotation.y += 4.5 * dt;
      if (u.type === 'supernova_hole') {
        const s = 0.8 + Math.sin((1 - u.life / u.maxLife) * Math.PI) * 0.6;
        u.mesh.scale.setScalar(s);
      }
      if (u.life <= 0) { this.group.remove(u.mesh); this.ultMeshes.splice(i, 1); }
    }
  }
}
