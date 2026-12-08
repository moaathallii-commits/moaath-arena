/**
 * Infinite Evolution — Modern AAA Tapered Tracer Projectiles, Missiles & 7 Ultimates
 * Eliminates flat retro yellow pills -> replaces with razor-sharp luminous gradient tracers,
 * smoke-trailing micro-missiles, additive bloom, shockwaves & vehicle damage smoke.
 */
import { calcScaledPower } from '../config/catalog.js';
import { resolveWeaponPattern } from '../config/vfx_patterns_100.js';
import { getUltCooldownForCast, getStrikeSpriteForLevel, getStrikeVisualTier } from '../config/commanders.js';
import { assets } from './asset_loader.js';
import { audio } from './audio_synth.js';

export class WeaponSystem {
  constructor() {
    this.projectiles = Array.from({ length: 260 }, () => ({ active: false }));
    this.flashes = Array.from({ length: 56 }, () => ({ active: false }));
    this.particles = Array.from({ length: 240 }, () => ({ active: false }));
    this.smokePuffs = Array.from({ length: 80 }, () => ({ active: false }));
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
    for (const p of this.projectiles) p.active = false;
    for (const f of this.flashes) f.active = false;
    for (const pt of this.particles) pt.active = false;
    for (const sm of this.smokePuffs) sm.active = false;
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

  spawnSmoke(x, y, dark = true, size = 7) {
    for (const sm of this.smokePuffs) {
      if (!sm.active) {
        sm.active = true;
        sm.x = x + (Math.random() - 0.5) * 8;
        sm.y = y;
        sm.vx = (Math.random() - 0.5) * 20;
        sm.vy = 55 + Math.random() * 40;
        sm.size = size;
        sm.dark = dark;
        sm.life = 0.36 + Math.random() * 0.22;
        sm.maxLife = sm.life;
        return;
      }
    }
  }

  spawnExplosion(x, y, color = '#fb923c', count = 16, withShockwave = false) {
    let spawned = 0;
    for (const pt of this.particles) {
      if (!pt.active) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 85 + Math.random() * 260;
        pt.active = true; pt.x = x; pt.y = y;
        pt.vx = Math.cos(ang) * spd; pt.vy = Math.sin(ang) * spd;
        pt.size = 2.0 + Math.random() * 3.8;
        pt.color = spawned % 3 === 0 ? '#fef08a' : color;
        pt.life = 0.22 + Math.random() * 0.30; pt.maxLife = pt.life;
        if (++spawned >= count) break;
      }
    }
    for (let s = 0; s < (withShockwave ? 5 : 2); s++) this.spawnSmoke(x, y, true, withShockwave ? 14 : 9);
    if (withShockwave) {
      this.shockwaves.push({ x, y, r: 10, maxR: 96, color, life: 0.34, maxLife: 0.34 });
    }
  }

  spawnSparks(x, y, color = '#fef08a', count = 6) {
    let spawned = 0;
    for (const pt of this.particles) {
      if (!pt.active) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 110 + Math.random() * 170;
        pt.active = true; pt.x = x; pt.y = y;
        pt.vx = Math.cos(ang) * spd; pt.vy = Math.sin(ang) * spd;
        pt.size = 1.9; pt.color = color;
        pt.life = 0.14; pt.maxLife = 0.14;
        if (++spawned >= count) break;
      }
    }
  }

  spawnDamageNum(x, y, amount, isCrit = false) {
    if (this.damageNums.length > 26) this.damageNums.shift();
    this.damageNums.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y - 10,
      text: isCrit ? `${Math.round(amount)}!` : `${Math.round(amount)}`,
      color: isCrit ? '#facc15' : '#f8fafc',
      scale: isCrit ? 1.25 : 1.0,
      life: 0.50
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
      type: cmd.ultimateType,
      sprite: strikeSprite,
      color: cmd.accentColor || '#f59e0b',
      evoTier,
      x: cmd.ultimateType === 'emp_dome' ? player.x : canvasW * 0.5,
      y: cmd.ultimateType === 'emp_dome' ? player.y : canvasH * 0.36,
      life: Math.min(2.6, dur * 0.6),
      maxLife: Math.min(2.6, dur * 0.6)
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

    const burstCount = Math.min(14, 6 + Math.floor(evoTier / 2));
    for (let i = 0; i < burstCount; i++) {
      const rx = 70 + (canvasW - 140) * (i / Math.max(1, burstCount - 1));
      const ry = cmd.ultimateType === 'railgun_beam' ? 120 + i * 42 : 120 + (i % 3) * 120;
      this.spawnExplosion(rx, ry, cmd.accentColor || '#f59e0b', 10, i % 3 === 0);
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
        this.spawnExplosion(e.x, e.y, cmd.accentColor || '#f59e0b', 8);
      }
    }
    if (boss && boss.active) {
      const bDmg = Math.round(totalDmg * bossMult);
      boss.hp -= bDmg;
      this.spawnDamageNum(boss.x, boss.y, bDmg, true);
      this.spawnExplosion(boss.x, boss.y, cmd.accentColor || '#fb923c', 22, true);
    }
    return true;
  }

  spawnEnemyBullet(x, y, vx, vy, damage, color = '#f43f5e', radius = 6.5) {
    this._spawnProjectile({
      friendly: false, kind: 'enemy',
      x, y, vx, vy, damage,
      color, coreColor: '#ffffff',
      radius, len: 14, shape: 'enemy_orb',
      homing: false, pierce: 1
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

    // 1. PRIMARY WEAPON (Fast, sleek needle tracers!)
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
            const spd = (pri.stats.projSpeed || 920) * 1.25; // Crisper, faster modern muzzle velocity!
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

    // 2. SIDE WEAPON (Sleek micro-missiles with thruster glow & smoke!)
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

    // 3. DRONE AUTO-FIRE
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

    // Update projectiles
    for (const p of this.projectiles) {
      if (!p.active) continue;
      const stepDt = p.friendly ? dt : enemyBulletDt;
      p.age = (p.age || 0) + stepDt;

      if (p.friendly && p.kind === 'side' && !isPreview && Math.random() < 0.35) {
        this.spawnSmoke(p.x, p.y + 10, false, 4.5);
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
    for (const sm of this.smokePuffs) {
      if (!sm.active) continue;
      sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.size += 16 * dt; sm.life -= dt;
      if (sm.life <= 0) sm.active = false;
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
    // 0. Smoke puffs (under additive glow for depth)
    for (const sm of this.smokePuffs) {
      if (!sm.active) continue;
      const a = Math.max(0, sm.life / sm.maxLife);
      ctx.fillStyle = sm.dark
        ? `rgba(28, 32, 42, ${(a * 0.45).toFixed(2)})`
        : `rgba(226, 232, 240, ${(a * 0.28).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1. High-Contrast Pulsing Enemy Plasma Orbs
    const nowPulse = Math.sin(performance.now() * 0.02) * 1.4;
    for (const p of this.projectiles) {
      if (!p.active || p.friendly) continue;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 5, 18, 0.85)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius + 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius + 1 + nowPulse * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 2. Modern Sleek Luminous Tracers, Missiles, Flashes, Shockwaves & Ultimates
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const p of this.projectiles) {
      if (!p.active || !p.friendly) continue;

      if (p.exclusiveSprite) {
        const sp = assets.getImage(p.exclusiveSprite);
        if (sp) {
          const s = Math.max(22, p.radius * 6.2);
          ctx.drawImage(sp, p.x - s * 0.5, p.y - s * 0.5, s, s);
          continue;
        }
      }

      if (p.shape === 'missile') {
        // Sleek tapered micro-missile with hot thruster tail
        const tailY = p.y + p.len;
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, tailY);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.25, p.color);
        grad.addColorStop(0.7, p.secondary || '#f97316');
        grad.addColorStop(1, 'rgba(255, 120, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 4);
        ctx.lineTo(p.x + p.radius, p.y + 5);
        ctx.lineTo(p.x + 1.2, tailY);
        ctx.lineTo(p.x - 1.2, tailY);
        ctx.lineTo(p.x - p.radius, p.y + 5);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'orb' || p.shape === 'acid' || p.shape === 'nova') {
        const r = p.radius * 2.5;
        const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
        grad.addColorStop(0, p.coreColor);
        grad.addColorStop(0.45, p.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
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
        // MODERN NEEDLE-SHARP LUMINOUS TRACER (No fat yellow pill!)
        const tailX = p.x - p.vx * 0.032;
        const tailY = p.y + p.len;

        // Outer soft bloom trail
        const outerGrad = ctx.createLinearGradient(p.x, p.y, tailX, tailY);
        outerGrad.addColorStop(0, p.color);
        outerGrad.addColorStop(0.5, p.secondary || p.color);
        outerGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = outerGrad;
        ctx.lineWidth = p.radius * 2.3;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tailX, tailY); ctx.stroke();

        // Razor-sharp white-hot core
        const coreGrad = ctx.createLinearGradient(p.x, p.y, tailX, tailY);
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.45, p.coreColor || '#fef9c3');
        coreGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = coreGrad;
        ctx.lineWidth = Math.max(1.6, p.radius * 0.85);
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 2); ctx.lineTo(p.x - p.vx * 0.018, p.y + p.len * 0.65); ctx.stroke();
      }
    }

    // 45ms Additive Muzzle Flashes
    for (const f of this.flashes) {
      if (!f.active) continue;
      const t = f.lifeMs / f.maxLifeMs;
      const r = f.radius * (0.55 + t * 0.7);
      const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, f.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.fill();
    }

    // Shockwave Rings
    for (const sw of this.shockwaves) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.88;
      ctx.lineWidth = 3.8 * a;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Luminous Sparks & Debris
    for (const pt of this.particles) {
      if (!pt.active) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Commander Ultimate Overlays
    for (const u of this.ultEffects) {
      const alpha = Math.min(1, u.life / (u.maxLife * 0.45));
      ctx.globalAlpha = alpha;
      const img = u.sprite ? assets.getImage(u.sprite) : null;
      const s = 260 + (u.evoTier || 1) * 5;
      if (img) ctx.drawImage(img, u.x - s * 0.5, u.y - s * 0.5, s, s);
    }
    ctx.restore();

    // Floating Damage Numbers
    ctx.save();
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
