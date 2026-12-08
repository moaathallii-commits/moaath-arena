/**
 * Infinite Evolution — 60fps Offscreen-Atlas Weapon & Cinematic Explosion System
 * Zero runtime createRadialGradient/createLinearGradient inside projectile loops!
 * Features multi-layer Fireball Explosions, Spinning Metal Shrapnel, Smoke & Shockwaves.
 */
import { calcScaledPower } from '../config/catalog.js';
import { resolveWeaponPattern } from '../config/vfx_patterns_100.js';
import { getUltCooldownForCast, getStrikeSpriteForLevel, getStrikeVisualTier } from '../config/commanders.js';
import { assets } from './asset_loader.js';
import { vfxAtlas } from './vfx_atlas.js';
import { audio } from './audio_synth.js';

export class WeaponSystem {
  constructor() {
    this.projectiles = Array.from({ length: 240 }, () => ({ active: false }));
    this.flashes = Array.from({ length: 48 }, () => ({ active: false }));
    this.particles = Array.from({ length: 200 }, () => ({ active: false }));
    this.debris = Array.from({ length: 48 }, () => ({ active: false }));
    this.smokePuffs = Array.from({ length: 64 }, () => ({ active: false }));
    this.fireballs = [];
    this.shockwaves = [];
    this.damageNums = [];
    this.ultEffects = [];

    this.priCooldown = 0;
    this.sideCooldown = 0;
    this.droneCooldown = 0;

    this.ultCastCount = 0;
    this.ultRequiredSec = getUltCooldownForCast(0);
    this.ultChargeSec = 0;
    this.ultReady = false;
  }

  reset() {
    vfxAtlas.init();
    for (const p of this.projectiles) p.active = false;
    for (const f of this.flashes) f.active = false;
    for (const pt of this.particles) pt.active = false;
    for (const d of this.debris) d.active = false;
    for (const sm of this.smokePuffs) sm.active = false;
    this.fireballs = [];
    this.shockwaves = [];
    this.damageNums = [];
    this.ultEffects = [];
    this.priCooldown = 0;
    this.sideCooldown = 0.35;
    this.droneCooldown = 0.5;
    this.ultCastCount = 0;
    this.ultRequiredSec = getUltCooldownForCast(0);
    this.ultChargeSec = 0;
    this.ultReady = false;
  }

  _spawnProjectile(cfg) {
    for (const p of this.projectiles) {
      if (!p.active) { Object.assign(p, cfg, { active: true, age: 0 }); return p; }
    }
    return null;
  }

  _spawnFlash(x, y, color, radius = 14) {
    for (const f of this.flashes) {
      if (!f.active) {
        f.active = true; f.x = x; f.y = y; f.color = color; f.radius = radius;
        f.lifeMs = 45; f.maxLifeMs = 45;
        return;
      }
    }
  }

  spawnSmoke(x, y, dark = true, size = 14) {
    for (const sm of this.smokePuffs) {
      if (!sm.active) {
        sm.active = true;
        sm.x = x + (Math.random() - 0.5) * 10; sm.y = y;
        sm.vx = (Math.random() - 0.5) * 22; sm.vy = 55 + Math.random() * 40;
        sm.size = size; sm.dark = dark;
        sm.life = 0.34 + Math.random() * 0.2; sm.maxLife = sm.life;
        return;
      }
    }
  }

  /**
   * Multi-Layer Cinematic Explosion (Fireball Core + Shockwave + Spinning Metal Debris + Smoke)
   */
  spawnExplosion(x, y, color = '#fb923c', count = 16, large = false) {
    // 1. Expanding white-orange fireball flash
    this.fireballs.push({ x, y, maxSize: large ? 132 : 76, life: large ? 0.34 : 0.24, maxLife: large ? 0.34 : 0.24 });

    // 2. Luminous sparks
    let spawned = 0;
    for (const pt of this.particles) {
      if (!pt.active) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 95 + Math.random() * (large ? 290 : 210);
        pt.active = true; pt.x = x; pt.y = y;
        pt.vx = Math.cos(ang) * spd; pt.vy = Math.sin(ang) * spd;
        pt.size = 2.0 + Math.random() * 3.4;
        pt.color = spawned % 3 === 0 ? '#fef08a' : color;
        pt.life = 0.20 + Math.random() * 0.26; pt.maxLife = pt.life;
        if (++spawned >= count) break;
      }
    }

    // 3. Spinning metal vehicle debris shards
    let dCount = 0;
    const dMax = large ? 9 : 4;
    for (const db of this.debris) {
      if (!db.active) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 190;
        db.active = true; db.x = x; db.y = y;
        db.vx = Math.cos(ang) * spd; db.vy = Math.sin(ang) * spd + 45;
        db.rot = Math.random() * 6.28; db.vrot = (Math.random() - 0.5) * 18;
        db.w = 5 + Math.random() * 6; db.h = 3 + Math.random() * 4;
        db.color = dCount % 2 === 0 ? '#475569' : '#f97316';
        db.life = 0.42 + Math.random() * 0.22; db.maxLife = db.life;
        if (++dCount >= dMax) break;
      }
    }

    // 4. Smoke puffs + Shockwave Ring
    for (let s = 0; s < (large ? 4 : 2); s++) this.spawnSmoke(x, y, true, large ? 26 : 16);
    if (large) {
      this.shockwaves.push({ x, y, r: 12, maxR: 102, color, life: 0.34, maxLife: 0.34 });
    }
  }

  spawnSparks(x, y, color = '#fef08a', count = 5) {
    let spawned = 0;
    for (const pt of this.particles) {
      if (!pt.active) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 110 + Math.random() * 165;
        pt.active = true; pt.x = x; pt.y = y;
        pt.vx = Math.cos(ang) * spd; pt.vy = Math.sin(ang) * spd;
        pt.size = 1.9; pt.color = color;
        pt.life = 0.13; pt.maxLife = 0.13;
        if (++spawned >= count) break;
      }
    }
  }

  spawnDamageNum(x, y, amount, isCrit = false) {
    if (this.damageNums.length > 22) this.damageNums.shift();
    this.damageNums.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y - 10,
      text: isCrit ? `${Math.round(amount)}!` : `${Math.round(amount)}`,
      color: isCrit ? '#facc15' : '#f8fafc',
      scale: isCrit ? 1.25 : 1.0,
      life: 0.46
    });
  }

  getUltProgress() {
    return this.ultRequiredSec > 0 ? Math.min(1, this.ultChargeSec / this.ultRequiredSec) : 0;
  }

  instantChargeUlt() {
    this.ultChargeSec = this.ultRequiredSec;
    this.ultReady = true;
  }

  activateUltimate(player, enemies, boss, canvasW, canvasH) {
    if (!this.ultReady || !player?.loadout?.commander) return false;
    const cmd = player.loadout.commander;
    const strikeLv = player.loadout.cmdStrikeLv || 1;
    const tree = player.loadout.cmdTree || { offense: 0, duration_range: 0, tactics: 0 };

    this.ultReady = false;
    this.ultCastCount += 1;
    this.ultRequiredSec = getUltCooldownForCast(this.ultCastCount);
    this.ultChargeSec = 0;

    audio.playUltimate(cmd.ultimateType);
    audio.speakCommander(cmd);

    const strikeSprite = getStrikeSpriteForLevel(cmd, strikeLv);
    const evoTier = getStrikeVisualTier(strikeLv);
    if (strikeSprite) assets.loadImage(strikeSprite);

    const priDmg = calcScaledPower(player.loadout.primary?.stats?.damage || 16, player.loadout.primaryLv);
    const dmgScale = Math.max(1, priDmg / 16);
    const offenseMult = 1 + (tree.offense || 0) * 0.10 + (strikeLv - 1) * 0.04;
    const durMult = (1 + (tree.duration_range || 0) * 0.12) * (cmd.passive?.ultDurationMult || 1.0);
    const cmdUltDmgMult = cmd.passive?.ultDmgMult || 1.0;

    const totalDmg = Math.round((cmd.ultimateBaseDamage || 240) * dmgScale * offenseMult * cmdUltDmgMult);
    const dur = (cmd.ultimateDurationSec || 3.5) * durMult;

    this.ultEffects.push({
      type: cmd.ultimateType, sprite: strikeSprite, color: cmd.accentColor || '#f59e0b', evoTier,
      x: cmd.ultimateType === 'emp_dome' ? player.x : canvasW * 0.5,
      y: cmd.ultimateType === 'emp_dome' ? player.y : canvasH * 0.36,
      life: Math.min(2.4, dur * 0.55), maxLife: Math.min(2.4, dur * 0.55)
    });

    if (cmd.ultimateType === 'emp_dome' || cmd.ultimateType === 'time_dilation' || cmd.ultimateType === 'supernova_hole') {
      for (const p of this.projectiles) if (p.active && !p.friendly) p.active = false;
    }
    if (cmd.ultimateType === 'emp_dome') {
      player.empDomeTimer = dur;
      player.heal(player.maxHp * 0.25);
    } else if (cmd.ultimateType === 'time_dilation') {
      player.timeDilationTimer = dur;
    }

    const burstCount = Math.min(10, 5 + Math.floor(evoTier / 3));
    for (let i = 0; i < burstCount; i++) {
      const rx = 75 + (canvasW - 150) * (i / Math.max(1, burstCount - 1));
      const ry = cmd.ultimateType === 'railgun_beam' ? 120 + i * 48 : 130 + (i % 3) * 115;
      this.spawnExplosion(rx, ry, cmd.accentColor || '#f59e0b', 8, i % 2 === 0);
    }

    const bossMult = cmd.ultimateType === 'railgun_beam' ? 1.65 : (cmd.ultimateType === 'supernova_hole' ? 1.55 : 1.25);
    for (const e of enemies) {
      if (e.active && !e.isCivilian) {
        if (cmd.ultimateType === 'supernova_hole') {
          e.x += (canvasW * 0.5 - e.x) * 0.6;
          e.y += (canvasH * 0.35 - e.y) * 0.4;
        }
        e.hp -= totalDmg;
        this.spawnDamageNum(e.x, e.y, totalDmg, true);
        this.spawnExplosion(e.x, e.y, cmd.accentColor || '#f59e0b', 7, false);
      }
    }
    if (boss && boss.active) {
      const bDmg = Math.round(totalDmg * bossMult);
      boss.hp -= bDmg;
      this.spawnDamageNum(boss.x, boss.y, bDmg, true);
      this.spawnExplosion(boss.x, boss.y, cmd.accentColor || '#fb923c', 18, true);
    }
    return true;
  }

  spawnEnemyBullet(x, y, vx, vy, damage, color = '#f43f5e', radius = 6.5) {
    this._spawnProjectile({
      friendly: false, kind: 'enemy',
      x, y, vx, vy, damage, color, radius, shape: 'enemy_orb', homing: false, pierce: 1
    });
  }

  update(dt, player, enemies, boss, canvasW, canvasH, isPreview = false) {
    if (!player?.loadout) return;
    const cmd = player.loadout.commander;
    const timeSlow = player.timeDilationTimer > 0;
    const enemyBulletDt = timeSlow ? dt * 0.28 : dt;

    if (!isPreview && !this.ultReady) {
      this.ultChargeSec += dt;
      if (this.ultChargeSec >= this.ultRequiredSec) {
        this.ultChargeSec = this.ultRequiredSec;
        this.ultReady = true;
      }
    }

    // 1. PRIMARY WEAPON
    const pri = player.loadout.primary;
    if (pri) {
      this.priCooldown -= dt;
      if (this.priCooldown <= 0) {
        const lv = player.loadout.primaryLv;
        const pat = resolveWeaponPattern(pri, lv);
        const cmdDmgMult = cmd?.passive?.primaryDmgMult || 1.0;
        const cmdRateMult = (cmd?.passive?.fireRateMult || 1.0) * (timeSlow ? 1.85 : 1.0);
        const dmg = calcScaledPower(pri.stats.damage, lv) * cmdDmgMult;
        const rate = pri.stats.fireRate * (1 + Math.min(lv - 1, 20) * 0.015) * cmdRateMult * (player.nitroActive ? 1.25 : 1);
        this.priCooldown = 1 / rate;

        const muzzles = player.getPrimaryMuzzleWorldPoints();
        player.triggerPrimaryRecoil();
        if (!isPreview) audio.playShot(pat.id);
        if (pri.exclusiveVfx) assets.loadImage(pri.exclusiveVfx);

        const spreadList = pat.spreadAngles;
        const perBoltDmg = dmg / (spreadList.length > 1 ? spreadList.length * 0.68 : 1);

        for (const m of muzzles) {
          this._spawnFlash(m.x, m.y, pat.color, pat.flashRadius);
          for (const angOff of spreadList) {
            const ang = -Math.PI / 2 + player.bankAngle * 0.25 + angOff;
            const spd = (pri.stats.projSpeed || 920) * 1.25;
            this._spawnProjectile({
              friendly: true, kind: 'primary',
              x: m.x, y: m.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
              damage: perBoltDmg,
              color: pat.color, secondary: pat.secondary, coreColor: pat.core,
              shape: pat.shape, radius: pat.radius * 0.72, len: pat.length * 1.75,
              waveAmp: pat.waveAmp, pierce: pat.pierce,
              exclusiveSprite: pri.exclusiveVfx || null, homing: false
            });
          }
        }
      }
    }

    // 2. SIDE WEAPON
    const side = player.loadout.side;
    if (side) {
      this.sideCooldown -= dt;
      if (this.sideCooldown <= 0) {
        const lv = player.loadout.sideLv;
        const pat = resolveWeaponPattern(side, lv);
        const dmg = calcScaledPower(side.stats.damage, lv);
        const rate = (side.stats.fireRate || 2.2) * (cmd?.passive?.fireRateMult || 1.0) * (timeSlow ? 1.5 : 1);
        this.sideCooldown = 1 / rate;
        const pts = player.getSideMuzzleWorldPoints();
        if (!isPreview) audio.playSideShot();
        if (side.exclusiveVfx) assets.loadImage(side.exclusiveVfx);

        pts.forEach((pt, idx) => {
          this._spawnFlash(pt.x, pt.y, pat.color, 11);
          const sideSign = idx === 0 ? -1 : 1;
          this._spawnProjectile({
            friendly: true, kind: 'side',
            x: pt.x, y: pt.y, vx: sideSign * 36, vy: -(side.stats.projSpeed || 780) * 1.12,
            damage: dmg,
            color: pat.color, secondary: pat.secondary, coreColor: pat.core,
            shape: 'missile', radius: 3.2, len: 24,
            waveAmp: 0, pierce: 1,
            exclusiveSprite: side.exclusiveVfx || null, homing: Boolean(side.stats.homing)
          });
        });
      }
    }

    // 3. DRONE
    const drone = player.loadout.drone;
    if (drone) {
      this.droneCooldown -= dt;
      if (this.droneCooldown <= 0) {
        const lv = player.loadout.droneLv;
        const dmg = calcScaledPower(drone.stats.damage, lv);
        this.droneCooldown = 1 / (drone.stats.fireRate || 2.6);
        const dp = player.getDroneWorldPos();
        this._spawnFlash(dp.x, dp.y - 14, '#22d3ee', 10);
        this._spawnProjectile({
          friendly: true, kind: 'drone',
          x: dp.x, y: dp.y - 14, vx: 0, vy: -1100, damage: dmg,
          color: '#22d3ee', secondary: '#38bdf8', coreColor: '#ffffff',
          shape: 'beam', radius: 2.6, len: 28,
          waveAmp: 0, pierce: 1, exclusiveSprite: null, homing: true
        });
      }
    }

    for (const p of this.projectiles) {
      if (!p.active) continue;
      const stepDt = p.friendly ? dt : enemyBulletDt;
      p.age = (p.age || 0) + stepDt;
      if (p.friendly && p.kind === 'side' && !isPreview && Math.random() < 0.26) {
        this.spawnSmoke(p.x, p.y + 10, false, 9);
      }
      if (p.friendly && p.homing && !isPreview) {
        let target = boss && boss.active ? boss : null;
        if (!target) {
          let bestDist = 380;
          for (const e of enemies) {
            if (!e.active || e.isCivilian || e.y > p.y) continue;
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d < bestDist) { bestDist = d; target = e; }
          }
        }
        if (target) {
          const desiredVx = ((target.x - p.x) / Math.max(1, Math.abs(target.y - p.y))) * 580;
          p.vx += (desiredVx - p.vx) * Math.min(1, 6.5 * dt);
        }
      }
      p.x += p.vx * stepDt;
      if (p.friendly && p.waveAmp > 0) p.x += Math.cos(p.age * 26) * p.waveAmp * stepDt * 3.0;
      p.y += p.vy * stepDt;
      if (p.y < -60 || p.y > canvasH + 65 || p.x < -55 || p.x > canvasW + 55) p.active = false;
    }

    for (const f of this.flashes) { if (f.active) { f.lifeMs -= dt * 1000; if (f.lifeMs <= 0) f.active = false; } }
    for (const pt of this.particles) { if (pt.active) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; if (pt.life <= 0) pt.active = false; } }
    for (const db of this.debris) {
      if (!db.active) continue;
      db.x += db.vx * dt; db.y += db.vy * dt; db.rot += db.vrot * dt; db.life -= dt;
      if (db.life <= 0) db.active = false;
    }
    for (const sm of this.smokePuffs) {
      if (!sm.active) continue;
      sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.size += 22 * dt; sm.life -= dt;
      if (sm.life <= 0) sm.active = false;
    }
    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      this.fireballs[i].life -= dt;
      if (this.fireballs[i].life <= 0) this.fireballs.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt; sw.r = sw.maxR * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }
    for (let i = this.damageNums.length - 1; i >= 0; i--) {
      const dn = this.damageNums[i];
      dn.y -= 52 * dt; dn.life -= dt;
      if (dn.life <= 0) this.damageNums.splice(i, 1);
    }
    for (let i = this.ultEffects.length - 1; i >= 0; i--) {
      this.ultEffects[i].life -= dt;
      if (this.ultEffects[i].life <= 0) this.ultEffects.splice(i, 1);
    }
  }

  draw(ctx) {
    vfxAtlas.init();

    // 0. Pre-baked Smoke Puffs (fast drawImage!)
    for (const sm of this.smokePuffs) {
      if (!sm.active) continue;
      ctx.globalAlpha = Math.max(0, sm.life / sm.maxLife);
      const tex = sm.dark ? vfxAtlas.smokeDark : vfxAtlas.smokeLight;
      ctx.drawImage(tex, sm.x - sm.size * 0.5, sm.y - sm.size * 0.5, sm.size, sm.size);
    }
    ctx.globalAlpha = 1;

    // 1. Spinning Metal Debris Shards
    for (const db of this.debris) {
      if (!db.active) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (db.life / db.maxLife) * 1.5);
      ctx.translate(db.x, db.y);
      ctx.rotate(db.rot);
      ctx.fillStyle = db.color;
      ctx.fillRect(-db.w * 0.5, -db.h * 0.5, db.w, db.h);
      ctx.restore();
    }

    // 2. High-Contrast Enemy Plasma Bullets (1 fast GPU blit from Offscreen Atlas!)
    for (const p of this.projectiles) {
      if (!p.active || p.friendly) continue;
      const bTex = vfxAtlas.getEnemyBullet(p.color);
      const s = p.radius * 3.4;
      ctx.drawImage(bTex, p.x - s * 0.5, p.y - s * 0.5, s, s);
    }

    // 3. Friendly Tracers, Missiles, Fireballs, Flashes, Shockwaves & Ultimates
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const p of this.projectiles) {
      if (!p.active || !p.friendly) continue;

      if (p.exclusiveSprite) {
        const sp = assets.getImage(p.exclusiveSprite);
        if (sp) {
          const s = Math.max(22, p.radius * 6.0);
          ctx.drawImage(sp, p.x - s * 0.5, p.y - s * 0.5, s, s);
          continue;
        }
      }

      if (p.shape === 'orb' || p.shape === 'acid' || p.shape === 'nova') {
        const gTex = vfxAtlas.getGlow(p.color);
        const s = p.radius * 5.2;
        ctx.drawImage(gTex, p.x - s * 0.5, p.y - s * 0.5, s, s);
      } else if (p.shape === 'missile') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 4);
        ctx.lineTo(p.x + p.radius, p.y + 5);
        ctx.lineTo(p.x, p.y + p.len);
        ctx.lineTo(p.x - p.radius, p.y + 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x - 1, p.y - 2, 2, 8);
      } else if (p.shape === 'arc' || p.shape === 'crescent') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius * 1.1;
        ctx.beginPath(); ctx.arc(p.x, p.y + 6, p.radius * 3.0, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else if (p.shape === 'lightning') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius * 1.1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + (Math.random() - 0.5) * 9, p.y + p.len * 0.5);
        ctx.lineTo(p.x, p.y + p.len);
        ctx.stroke();
      } else {
        // Ultra-fast needle-sharp luminous tracer (NO per-bullet gradient!)
        const tailX = p.x - p.vx * 0.028;
        const tailY = p.y + p.len;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius * 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tailX, tailY); ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.5, p.radius * 0.8);
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 2); ctx.lineTo(p.x - p.vx * 0.015, p.y + p.len * 0.58); ctx.stroke();
      }
    }

    // Pre-baked 45ms Additive Muzzle Flashes (zero runtime gradients!)
    for (const f of this.flashes) {
      if (!f.active) continue;
      const gTex = vfxAtlas.getGlow(f.color);
      const t = f.lifeMs / f.maxLifeMs;
      const s = f.radius * (1.2 + t * 1.3);
      ctx.globalAlpha = Math.min(1, t * 1.3);
      ctx.drawImage(gTex, f.x - s * 0.5, f.y - s * 0.5, s, s);
    }

    // Expanding Multi-Layer Fireballs
    for (const fb of this.fireballs) {
      const p = 1 - fb.life / fb.maxLife;
      const s = fb.maxSize * (0.35 + p * 0.85);
      ctx.globalAlpha = Math.max(0, 1 - p * 1.15);
      ctx.drawImage(vfxAtlas.fireball, fb.x - s * 0.5, fb.y - s * 0.5, s, s);
    }
    ctx.globalAlpha = 1;

    // Shockwave Rings
    for (const sw of this.shockwaves) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.88;
      ctx.lineWidth = 3.6 * a;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Sparks
    for (const pt of this.particles) {
      if (!pt.active) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Commander Ultimates
    for (const u of this.ultEffects) {
      const alpha = Math.min(1, u.life / (u.maxLife * 0.45));
      ctx.globalAlpha = alpha;
      const img = u.sprite ? assets.getImage(u.sprite) : null;
      const s = 250 + (u.evoTier || 1) * 5;
      if (img) ctx.drawImage(img, u.x - s * 0.5, u.y - s * 0.5, s, s);
    }
    ctx.restore();

    // Floating Damage Numbers (explicit LTR so signs never flip!)
    if (this.damageNums.length > 0) {
      ctx.save();
      ctx.direction = 'ltr';
      ctx.textAlign = 'center';
      for (const dn of this.damageNums) {
        ctx.globalAlpha = Math.min(1, dn.life * 2.5);
        ctx.font = `900 ${Math.round(13 * dn.scale)}px system-ui`;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 3;
        ctx.strokeText(dn.text, dn.x, dn.y);
        ctx.fillStyle = dn.color;
        ctx.fillText(dn.text, dn.x, dn.y);
      }
      ctx.restore();
    }
  }
}
