/**
 * Infinite Evolution — Player Controller & 6-Layer Synchronized Vehicle Rig
 * All 6 layers rotate seamlessly by the exact same bankAngle using assets/muzzle_anchors.json:
 *  Layer 1: Dynamic Ground Shadow
 *  Layer 2: Legendary Aura (if leg) + Twin Nitro Exhaust Flames
 *  Layer 3: Car Chassis (car.webp) with Squash & Stretch
 *  Layer 4: Symmetrical Side Weapons on sideHardpoints
 *  Layer 5: Primary Turret on turretMount with 4px Recoil kickback
 *  Layer 6: 220ms Armor Shield Impact Flash + Orbiting Drone
 */
import { assets } from './asset_loader.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcScaledPower } from '../config/catalog.js';

export class PlayerController {
  constructor() {
    this.x = 200;
    this.y = 560;
    this.targetX = 200;
    this.vx = 0;
    this.bankAngle = 0;

    // Sprite render size on logical canvas (390px nominal width)
    this.carSize = 112;
    this.primarySize = 62;
    this.sideSize = 46;
    this.droneSize = 44;

    // Rig animation states
    this.primaryRecoilPx = 0;
    this.shieldFlashMs = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.exhaustPhase = 0;
    this.droneOrbit = 0;

    // Combat stats
    this.maxHp = 200;
    this.hp = 200;
    this.nitro = 50;
    this.maxNitro = 100;
    this.nitroActive = false;
    this.empDomeTimer = 0;

    // Equipped references
    this.loadout = null;
  }

  configure(playerState, canvasWidth, canvasHeight) {
    const eq = playerState?.equipped || {};
    const owned = playerState?.owned || {};

    const car = IE_REGISTRY.getItemSafe(eq.car, 'car');
    const primary = IE_REGISTRY.getItemSafe(eq.primary, 'primary');
    const side = IE_REGISTRY.getItemSafe(eq.side, 'side');
    const armor = IE_REGISTRY.getItemSafe(eq.armor, 'armor');
    const drone = eq.drone ? IE_REGISTRY.getItemSafe(eq.drone, 'drone') : null;
    const commander = IE_REGISTRY.getCommanderSafe(eq.commander);

    const lv = (id) => Math.max(1, Number(owned[id]?.level || 1));

    this.loadout = {
      car, carLv: lv(car?.id),
      primary, primaryLv: lv(primary?.id),
      side, sideLv: lv(side?.id),
      armor, armorLv: lv(armor?.id),
      drone, droneLv: drone ? lv(drone.id) : 1,
      commander
    };

    const carHp = calcScaledPower(car?.stats?.baseHp || 120, this.loadout.carLv);
    const armHp = calcScaledPower(armor?.stats?.maxHp || 80, this.loadout.armorLv);
    this.maxHp = Math.round(carHp + armHp);
    this.hp = this.maxHp;
    this.maxNitro = car?.stats?.nitroCap || 100;
    this.nitro = Math.round(this.maxNitro * 0.4);
    this.nitroActive = false;
    this.empDomeTimer = 0;

    this.x = canvasWidth * 0.5;
    this.targetX = this.x;
    this.y = canvasHeight * 0.78;
    this.vx = 0;
    this.bankAngle = 0;
    this.primaryRecoilPx = 0;
    this.shieldFlashMs = 0;

    // Preload equipped sprites
    assets.preloadList([
      car?.asset,
      primary?.asset,
      side?.asset,
      armor?.asset,
      drone?.asset,
      car?.tier === 'leg' ? `assets/vfx_exclusive/aura_leg_${String(car.index || 1).padStart(2, '0')}.webp` : null
    ]);
  }

  setTargetX(nx, canvasWidth) {
    const margin = Math.max(44, canvasWidth * 0.14);
    this.targetX = Math.max(margin, Math.min(canvasWidth - margin, nx));
  }

  triggerPrimaryRecoil() {
    // GDD v3.2 FINAL: 4px turret recoil
    this.primaryRecoilPx = 4.0;
  }

  triggerNitro() {
    if (this.nitro >= 25 && !this.nitroActive) {
      this.nitroActive = true;
      this.squashX = 0.88;
      this.squashY = 1.14;
      return true;
    }
    return false;
  }

  takeDamage(rawAmount) {
    if (this.empDomeTimer > 0) {
      // Aegis-02 EMP Dome blocks 75% incoming damage!
      rawAmount *= 0.25;
    }
    const resist = this.loadout?.armor?.stats?.hazardResist || 0;
    const dmg = Math.max(1, rawAmount * (1 - resist));
    this.hp = Math.max(0, this.hp - dmg);
    // GDD v3.2 FINAL: 220ms armor shield impact flash
    this.shieldFlashMs = 220;
    this.squashX = 1.12;
    this.squashY = 0.90;
    return dmg;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  getHitbox() {
    const anchor = assets.getCarAnchor(this.loadout?.car?.id);
    const w = (anchor.hitbox?.w || 0.34) * this.carSize;
    const h = (anchor.hitbox?.h || 0.70) * this.carSize;
    return {
      x: this.x - w * 0.5,
      y: this.y - h * 0.5,
      w,
      h
    };
  }

  /**
   * Pixel-accurate world point transform rotated by bankAngle around (this.x, this.y)
   */
  localToWorld(lx, ly) {
    const c = Math.cos(this.bankAngle);
    const s = Math.sin(this.bankAngle);
    return {
      x: this.x + lx * c - ly * s,
      y: this.y + lx * s + ly * c
    };
  }

  /**
   * Compute world positions of all primary weapon muzzles using assets/muzzle_anchors.json
   */
  getPrimaryMuzzleWorldPoints() {
    const carAnchor = assets.getCarAnchor(this.loadout?.car?.id);
    const priAnchor = assets.getPrimaryAnchor(this.loadout?.primary?.id);
    const mountX = (carAnchor.turretMount?.x || 0) * this.carSize;
    const mountY = (carAnchor.turretMount?.y || -0.04) * this.carSize + this.primaryRecoilPx;
    const muzzles = priAnchor.muzzles || [{ x: 0, y: -0.45 }];

    return muzzles.map((m) => {
      const lx = mountX + m.x * this.primarySize;
      const ly = mountY + m.y * this.primarySize;
      return this.localToWorld(lx, ly);
    });
  }

  /**
   * Compute world positions of symmetrical side weapon muzzles using assets/muzzle_anchors.json
   */
  getSideMuzzleWorldPoints() {
    if (!this.loadout?.side) return [];
    const carAnchor = assets.getCarAnchor(this.loadout?.car?.id);
    const sideAnchor = assets.getSideAnchor(this.loadout?.side?.id);
    const hardpoints = carAnchor.sideHardpoints || [{ x: -0.19, y: 0.02 }, { x: 0.19, y: 0.02 }];
    const muzzles = sideAnchor.muzzles || [{ x: 0, y: -0.45 }];
    const pts = [];

    hardpoints.forEach((hp, idx) => {
      const baseLx = hp.x * this.carSize;
      const baseLy = hp.y * this.carSize;
      const m = muzzles[idx % muzzles.length] || muzzles[0];
      pts.push(this.localToWorld(baseLx + m.x * this.sideSize * 0.45, baseLy + m.y * this.sideSize));
    });
    return pts;
  }

  getDroneWorldPos() {
    return {
      x: this.x + Math.cos(this.droneOrbit) * 62,
      y: this.y - 34 + Math.sin(this.droneOrbit * 2) * 10
    };
  }

  update(dt, canvasWidth) {
    const handling = this.loadout?.car?.stats?.handling || 1.0;
    const followSpeed = 13.5 * handling;
    const prevX = this.x;
    this.x += (this.targetX - this.x) * Math.min(1, followSpeed * dt);
    const margin = Math.max(44, canvasWidth * 0.14);
    this.x = Math.max(margin, Math.min(canvasWidth - margin, this.x));

    this.vx = dt > 0 ? (this.x - prevX) / dt : 0;
    const desiredBank = Math.max(-0.28, Math.min(0.28, this.vx / 1100));
    this.bankAngle += (desiredBank - this.bankAngle) * Math.min(1, 14 * dt);

    // Recover recoil & squash/stretch smoothly
    this.primaryRecoilPx = Math.max(0, this.primaryRecoilPx - 28 * dt);
    this.squashX += (1 - this.squashX) * Math.min(1, 10 * dt);
    this.squashY += (1 - this.squashY) * Math.min(1, 10 * dt);
    if (this.shieldFlashMs > 0) this.shieldFlashMs = Math.max(0, this.shieldFlashMs - dt * 1000);
    if (this.empDomeTimer > 0) this.empDomeTimer = Math.max(0, this.empDomeTimer - dt);

    this.exhaustPhase += dt * (this.nitroActive ? 38 : 20);
    this.droneOrbit += dt * 2.4;

    // Armor & Aegis-02 passive self-repair
    const armorRegen = this.loadout?.armor?.stats?.regenPerSec || 0;
    const cmdRegen = this.loadout?.commander?.passive?.selfRepairPerSec || 0;
    if (this.hp > 0 && this.hp < this.maxHp) {
      this.heal((armorRegen + cmdRegen) * dt);
    }

    // Nitro consumption / recharge
    if (this.nitroActive) {
      this.nitro = Math.max(0, this.nitro - 28 * dt);
      if (this.nitro <= 0) this.nitroActive = false;
    } else {
      this.nitro = Math.min(this.maxNitro, this.nitro + 6.5 * dt);
    }
  }

  draw(ctx) {
    if (!this.loadout) return;
    const carAnchor = assets.getCarAnchor(this.loadout.car?.id);
    const size = this.carSize;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.bankAngle);

    // --- LAYER 1: DYNAMIC GROUND SHADOW ---
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(6 - this.bankAngle * 18, 12, size * 0.25, size * 0.40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- LAYER 2: LEGENDARY AURA (if leg) + TWIN NITRO EXHAUSTS ---
    if (this.loadout.car?.tier === 'leg') {
      const auraIdx = String(this.loadout.car.index || 1).padStart(2, '0');
      const auraImg = assets.getImage(`assets/vfx_exclusive/aura_leg_${auraIdx}.webp`);
      if (auraImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.72 + Math.sin(this.exhaustPhase * 0.25) * 0.18;
        ctx.drawImage(auraImg, -size * 0.78, -size * 0.78, size * 1.56, size * 1.56);
        ctx.restore();
      }
    }

    const exhausts = carAnchor.exhausts || [{ x: -0.08, y: 0.45 }, { x: 0.08, y: 0.45 }];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const ex of exhausts) {
      const exX = ex.x * size;
      const exY = ex.y * size;
      const flameLen = (this.nitroActive ? 34 : 15) + Math.sin(this.exhaustPhase + exX) * (this.nitroActive ? 8 : 3.5);
      const flameW = this.nitroActive ? 9 : 5.5;
      const grad = ctx.createLinearGradient(exX, exY, exX, exY + flameLen);
      if (this.nitroActive) {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, '#38bdf8');
        grad.addColorStop(1, 'rgba(37, 99, 235, 0)');
      } else {
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.5, '#f97316');
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(exX - flameW, exY);
      ctx.lineTo(exX + flameW, exY);
      ctx.lineTo(exX, exY + flameLen);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // --- LAYER 3: CAR CHASSIS WITH SQUASH & STRETCH ---
    ctx.save();
    ctx.scale(this.squashX, this.squashY);
    const carImg = assets.getImage(this.loadout.car?.asset);
    if (carImg) {
      ctx.drawImage(carImg, -size * 0.5, -size * 0.5, size, size);
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-size * 0.22, -size * 0.36, size * 0.44, size * 0.72);
    }
    ctx.restore();

    // --- LAYER 4: SYMMETRICAL SIDE WEAPONS ON sideHardpoints ---
    if (this.loadout.side) {
      const sideImg = assets.getImage(this.loadout.side.asset);
      const hps = carAnchor.sideHardpoints || [{ x: -0.19, y: 0.02 }, { x: 0.19, y: 0.02 }];
      for (const hp of hps) {
        const hx = hp.x * size;
        const hy = hp.y * size;
        if (sideImg) {
          ctx.drawImage(sideImg, hx - this.sideSize * 0.5, hy - this.sideSize * 0.5, this.sideSize, this.sideSize);
        } else {
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(hx - 6, hy - 14, 12, 22);
        }
      }
    }

    // --- LAYER 5: PRIMARY WEAPON ON turretMount WITH 4px RECOIL ---
    if (this.loadout.primary) {
      const priImg = assets.getImage(this.loadout.primary.asset);
      const tx = (carAnchor.turretMount?.x || 0) * size;
      const ty = (carAnchor.turretMount?.y || -0.04) * size + this.primaryRecoilPx;
      if (priImg) {
        ctx.drawImage(priImg, tx - this.primarySize * 0.5, ty - this.primarySize * 0.5, this.primarySize, this.primarySize);
      } else {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(tx - 8, ty - 22, 16, 36);
      }
    }

    // --- LAYER 6: ARMOR SHIELD FLASH (220ms) & EMP DOME ---
    if (this.shieldFlashMs > 0) {
      const alpha = (this.shieldFlashMs / 220) * 0.85;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.fillStyle = `rgba(56, 189, 248, ${(alpha * 0.28).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.42, size * 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (this.empDomeTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.55 + Math.sin(performance.now() * 0.015) * 0.25;
      ctx.strokeStyle = `rgba(34, 211, 238, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // End 6-Layer Vehicle Rig transform

    // Orbiting Drone (independent hover above wing)
    if (this.loadout.drone) {
      const dp = this.getDroneWorldPos();
      const dImg = assets.getImage(this.loadout.drone.asset);
      if (dImg) {
        ctx.drawImage(dImg, dp.x - this.droneSize * 0.5, dp.y - this.droneSize * 0.5, this.droneSize, this.droneSize);
      }
    }
  }
}
