/**
 * Infinite Evolution — Object-Pooled Weapon, Muzzle Flash & Commander Ultimate System
 * Single-frame sync: spawns projectiles at exact rotated muzzle coordinates from muzzle_anchors.json
 * + 45ms additive ('lighter') muzzle flash + 4px turret recoil.
 */
import { IE_REGISTRY } from '../config/registry.js';
import { calcScaledPower, getWeaponVisualTier } from '../config/catalog.js';
import { getUltCooldownForCast } from '../config/commanders.js';
import { assets } from './asset_loader.js';
import { audio } from './audio_synth.js';

export class WeaponSystem {
  constructor() {
    // Pre-allocated Object Pools (Zero GC spikes at 60fps)
    this.projectiles = Array.from({ length: 220 }, () => ({ active: false }));
    this.flashes = Array.from({ length: 48 }, () => ({ active: false }));
    this.particles = Array.from({ length: 180 }, () => ({ active: false }));
    this.ultEffects = [];

    this.priCooldown = 0;
    this.sideCooldown = 0;
    this.droneCooldown = 0;

    // Commander Ultimate State (Fixed 30s -> 60s -> 90s for all commanders)
    this.ultCastCount = 0;
    this.ultRequiredSec = getUltCooldownForCast(0);
    this.ultChargeSec = 0;
    this.ultReady = false;
  }

  reset() {
    for (const p of this.projectiles) p.active = false;
    for (const f of this.flashes) f.active = false;
    for (const pt of this.particles) pt.active = false;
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
      if (!p.active) {
        Object.assign(p, cfg, { active: true });
        return p;
      }
    }
    return null;
  }

  _spawnFlash(x, y, color, radius = 14) {
    for (const f of this.flashes) {
      if (!f.active) {
        f.active = true;
        f.x = x;
        f.y = y;
        f.color = color;
        f.radius = radius;
        // GDD v3.2 FINAL: exact 45ms muzzle flash
        f.lifeMs = 45;
        f.maxLifeMs = 45;
        return;
      }
    }
  }

  spawnExplosion(x, y, color = '#fb923c', count = 14) {
    let spawned = 0;
    for (const pt of this.particles) {
      if (!pt.active) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 210;
        pt.active = true;
        pt.x = x;
        pt.y = y;
        pt.vx = Math.cos(ang) * spd;
        pt.vy = Math.sin(ang) * spd;
        pt.size = 2.5 + Math.random() * 4.5;
        pt.color = color;
        pt.life = 0.25 + Math.random() * 0.28;
        pt.maxLife = pt.life;
        spawned++;
        if (spawned >= count) break;
      }
    }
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
    this.ultReady = false;
    this.ultCastCount += 1;
    this.ultRequiredSec = getUltCooldownForCast(this.ultCastCount);
    this.ultChargeSec = 0;

    audio.playUltimate(cmd.ultimateType);
    audio.speakCommander(cmd);

    const strikeSprite = cmd.strikeSprites?.[0] || null;
    if (strikeSprite) assets.loadImage(strikeSprite);

    const priDmg = calcScaledPower(player.loadout.primary?.stats?.damage || 16, player.loadout.primaryLv);
    const dmgScale = Math.max(1, priDmg / 16);
    const totalDmg = Math.round((cmd.ultimateBaseDamage || 220) * dmgScale);

    if (cmd.ultimateType === 'emp_dome') {
      // Aegis-02 Protective EMP Dome
      player.empDomeTimer = cmd.ultimateDurationSec || 4.5;
      player.heal(player.maxHp * 0.22);
      this.ultEffects.push({
        type: 'emp_dome',
        sprite: strikeSprite,
        x: player.x,
        y: player.y,
        life: 1.35,
        maxLife: 1.35,
        damage: totalDmg
      });
      // Immediate EMP pulse damages all enemies & clears enemy bullets
      for (const e of enemies) {
        if (e.active && !e.isCivilian) {
          e.hp -= totalDmg;
          this.spawnExplosion(e.x, e.y, '#38bdf8', 8);
        }
      }
      if (boss && boss.active) {
        boss.hp -= totalDmg * 1.15;
        this.spawnExplosion(boss.x, boss.y, '#38bdf8', 16);
      }
      // Clear hostile projectiles
      for (const p of this.projectiles) {
        if (p.active && !p.friendly) p.active = false;
      }
    } else {
      // Tariq Orbital Missile Barrage
      this.ultEffects.push({
        type: 'orbital_missiles',
        sprite: strikeSprite,
        x: canvasW * 0.5,
        y: canvasH * 0.36,
        life: 1.8,
        maxLife: 1.8,
        damage: totalDmg
      });
      for (let i = 0; i < 8; i++) {
        const rx = 50 + (canvasW - 100) * (i / 7);
        this.spawnExplosion(rx, 140 + (i % 3) * 110, '#f59e0b', 12);
      }
      for (const e of enemies) {
        if (e.active && !e.isCivilian) {
          e.hp -= totalDmg * 1.2;
          this.spawnExplosion(e.x, e.y, '#f59e0b', 10);
        }
      }
      if (boss && boss.active) {
        boss.hp -= totalDmg * 1.35;
        this.spawnExplosion(boss.x, boss.y, '#fb923c', 22);
      }
    }
    return true;
  }

  spawnEnemyBullet(x, y, vx, vy, damage, color = '#ef4444', radius = 6) {
    this._spawnProjectile({
      friendly: false,
      kind: 'enemy',
      x, y, vx, vy,
      damage,
      color,
      coreColor: '#ffffff',
      radius,
      len: 14,
      homing: false
    });
  }

  update(dt, player, enemies, boss, canvasW, canvasH, isPreview = false) {
    if (!player?.loadout) return;

    // Ultimate charge tick (not in garage preview)
    if (!isPreview && !this.ultReady) {
      this.ultChargeSec += dt;
      if (this.ultChargeSec >= this.ultRequiredSec) {
        this.ultChargeSec = this.ultRequiredSec;
        this.ultReady = true;
      }
    }

    // --- 1. PRIMARY WEAPON FIRE ---
    const pri = player.loadout.primary;
    if (pri) {
      this.priCooldown -= dt;
      if (this.priCooldown <= 0) {
        const lv = player.loadout.primaryLv;
        const visTier = getWeaponVisualTier(lv);
        const cmdMult = player.loadout.commander?.passive?.primaryDmgMult || 1.0;
        const dmg = calcScaledPower(pri.stats.damage, lv) * cmdMult;
        const rate = pri.stats.fireRate * (1 + Math.min(lv - 1, 20) * 0.015) * (player.nitroActive ? 1.25 : 1);
        this.priCooldown = 1 / rate;

        const vfx = IE_REGISTRY.vfxFamilies.get(pri.vfxFamily || 'ballistic') || {
          primaryColor: '#fde047', coreColor: '#ffffff'
        };
        const muzzles = player.getPrimaryMuzzleWorldPoints();
        player.triggerPrimaryRecoil();
        if (!isPreview) audio.playShot(visTier);

        // Visual Evolution: Lv.1 = single bolt, Lv.2 = twin parallel, Lv.3+ = wider energized triple fan!
        const spreadList = visTier === 1 ? [0] : (visTier === 2 ? [-0.04, 0.04] : [-0.075, 0, 0.075]);
        const boltRadius = visTier === 1 ? 3.5 : (visTier === 2 ? 4.4 : 5.2);

        for (const m of muzzles) {
          this._spawnFlash(m.x, m.y, vfx.primaryColor, 12 + Math.min(visTier, 8) * 1.3);
          for (const angOff of spreadList) {
            const ang = -Math.PI / 2 + player.bankAngle * 0.35 + angOff;
            const spd = pri.stats.projSpeed || 900;
            this._spawnProjectile({
              friendly: true,
              kind: 'primary',
              x: m.x,
              y: m.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              damage: dmg / (spreadList.length > 1 ? spreadList.length * 0.72 : 1),
              color: vfx.primaryColor,
              coreColor: vfx.coreColor,
              radius: boltRadius,
              len: 16 + Math.min(visTier, 10) * 1.8,
              homing: false
            });
          }
        }
      }
    }

    // --- 2. SIDE WEAPON FIRE (Symmetrical Hardpoints) ---
    const side = player.loadout.side;
    if (side) {
      this.sideCooldown -= dt;
      if (this.sideCooldown <= 0) {
        const lv = player.loadout.sideLv;
        const dmg = calcScaledPower(side.stats.damage, lv);
        this.sideCooldown = 1 / (side.stats.fireRate || 2.2);
        const vfx = IE_REGISTRY.vfxFamilies.get(side.vfxFamily || 'incendiary') || {
          primaryColor: '#fb923c', coreColor: '#fef08a'
        };
        const pts = player.getSideMuzzleWorldPoints();
        if (!isPreview) audio.playSideShot();

        pts.forEach((pt, idx) => {
          this._spawnFlash(pt.x, pt.y, vfx.primaryColor, 11);
          const sideSign = idx === 0 ? -1 : 1;
          this._spawnProjectile({
            friendly: true,
            kind: 'side',
            x: pt.x,
            y: pt.y,
            vx: sideSign * 45,
            vy: -(side.stats.projSpeed || 760),
            damage: dmg,
            color: vfx.primaryColor,
            coreColor: vfx.coreColor,
            radius: 4.5,
            len: 18,
            homing: Boolean(side.stats.homing)
          });
        });
      }
    }

    // --- 3. DRONE AUTO-FIRE ---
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
          friendly: true,
          kind: 'drone',
          x: dp.x,
          y: dp.y - 14,
          vx: 0,
          vy: -880,
          damage: dmg,
          color: '#22d3ee',
          coreColor: '#ffffff',
          radius: 3.5,
          len: 15,
          homing: true
        });
      }
    }

    // --- UPDATE PROJECTILES ---
    for (const p of this.projectiles) {
      if (!p.active) continue;
      if (p.friendly && p.homing && !isPreview) {
        let target = boss && boss.active ? boss : null;
        if (!target) {
          let bestDist = 360;
          for (const e of enemies) {
            if (!e.active || e.isCivilian || e.y > p.y) continue;
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d < bestDist) {
              bestDist = d;
              target = e;
            }
          }
        }
        if (target) {
          const desiredVx = ((target.x - p.x) / Math.max(1, Math.abs(target.y - p.y))) * 550;
          p.vx += (desiredVx - p.vx) * Math.min(1, 6 * dt);
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -50 || p.y > canvasH + 60 || p.x < -50 || p.x > canvasW + 50) {
        p.active = false;
      }
    }

    // --- UPDATE MUZZLE FLASHES (45ms) ---
    for (const f of this.flashes) {
      if (!f.active) continue;
      f.lifeMs -= dt * 1000;
      if (f.lifeMs <= 0) f.active = false;
    }

    // --- UPDATE PARTICLES ---
    for (const pt of this.particles) {
      if (!pt.active) continue;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) pt.active = false;
    }

    // --- UPDATE ULTIMATE OVERLAYS ---
    for (let i = this.ultEffects.length - 1; i >= 0; i--) {
      this.ultEffects[i].life -= dt;
      if (this.ultEffects[i].life <= 0) this.ultEffects.splice(i, 1);
    }
  }

  draw(ctx) {
    // Projectiles
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.projectiles) {
      if (!p.active) continue;
      if (p.friendly) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius * 1.65;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.018, p.y + p.len);
        ctx.stroke();

        ctx.strokeStyle = p.coreColor || '#ffffff';
        ctx.lineWidth = p.radius * 0.75;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.012, p.y + p.len * 0.7);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 45ms Additive Muzzle Flashes
    for (const f of this.flashes) {
      if (!f.active) continue;
      const t = f.lifeMs / f.maxLifeMs;
      const r = f.radius * (0.6 + t * 0.6);
      const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, f.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Explosion Particles
    for (const pt of this.particles) {
      if (!pt.active) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Commander Ultimate Visuals
    for (const u of this.ultEffects) {
      const alpha = Math.min(1, u.life / (u.maxLife * 0.5));
      ctx.globalAlpha = alpha;
      const img = u.sprite ? assets.getImage(u.sprite) : null;
      if (img) {
        const s = u.type === 'emp_dome' ? 260 : 300;
        ctx.drawImage(img, u.x - s * 0.5, u.y - s * 0.5, s, s);
      } else {
        ctx.strokeStyle = u.type === 'emp_dome' ? '#38bdf8' : '#f59e0b';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(u.x, u.y, 120 * (1.2 - alpha * 0.3), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
