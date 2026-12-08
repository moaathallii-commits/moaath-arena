/**
 * Infinite Evolution — Player Controller & 6-Layer Synchronized Vehicle Rig (v1.1.0 FIXED)
 * Fixes Video 1 Bug: wpn_side_*.webp is ALREADY a symmetrical twin-wing sprite —
 * drawn ONCE centered cleanly underneath the car chassis and scaled mathematically
 * to align its exact muzzles onto carAnchor.sideHardpoints!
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

    this.carSize = 112;
    this.primarySize = 62;
    this.droneSize = 44;

    this.primaryRecoilPx = 0;
    this.shieldFlashMs = 0;
    this.invulnTimer = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.exhaustPhase = 0;
    this.droneOrbit = 0;

    this.maxHp = 200;
    this.hp = 200;
    this.openingShield = 0;
    this.nitro = 50;
    this.maxNitro = 100;
    this.nitroActive = false;
    this.empDomeTimer = 0;
    this.timeDilationTimer = 0;
    this.loadout = null;
  }

  /**
   * Configure loadout with support for Active Test Drive (1-run VIP/Leg trial)
   * AND Garage interactive locked item previewOverrides!
   */
  configure(playerState, canvasWidth, canvasHeight, previewOverrides = null) {
    const eq = { ...(playerState?.equipped || {}) };
    const owned = playerState?.owned || {};

    // Apply 24h Free Test Drive item automatically for the run
    if (!previewOverrides && playerState?.activeTestDrive?.itemId && playerState?.activeTestDrive?.slot) {
      eq[playerState.activeTestDrive.slot] = playerState.activeTestDrive.itemId;
    }
    // Apply interactive Garage preview overrides (lets players test locked VIP/Leg gear live!)
    if (previewOverrides) {
      Object.assign(eq, previewOverrides);
    }

    const car = IE_REGISTRY.getItemSafe(eq.car, 'car');
    const primary = IE_REGISTRY.getItemSafe(eq.primary, 'primary');
    const side = IE_REGISTRY.getItemSafe(eq.side, 'side');
    const armor = IE_REGISTRY.getItemSafe(eq.armor, 'armor');
    const drone = eq.drone ? IE_REGISTRY.getItemSafe(eq.drone, 'drone') : null;
    const commander = IE_REGISTRY.getCommanderSafe(eq.commander);
    const cmdOwned = playerState?.commanders?.[commander?.id] || { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } };

    const lv = (id) => Math.max(1, Number(owned[id]?.level || 1));

    this.loadout = {
      car, carLv: lv(car?.id),
      primary, primaryLv: lv(primary?.id),
      side, sideLv: lv(side?.id),
      armor, armorLv: lv(armor?.id),
      drone, droneLv: drone ? lv(drone.id) : 1,
      commander,
      cmdStrikeLv: Math.max(1, Number(cmdOwned.strikeLevel || 1)),
      cmdTree: { offense: 0, duration_range: 0, tactics: 0, ...(cmdOwned.tree || {}) }
    };

    const carHp = calcScaledPower(car?.stats?.baseHp || 120, this.loadout.carLv);
    const armHp = calcScaledPower(armor?.stats?.maxHp || 80, this.loadout.armorLv);
    const tacticsMult = 1 + (this.loadout.cmdTree.tactics || 0) * 0.08;
    this.maxHp = Math.round((carHp + armHp) * tacticsMult);
    this.hp = this.maxHp;

    // Omega Commander Passive: Opening Shield (+25% bonus buffer!)
    const openPct = commander?.passive?.openingShieldPct || 0;
    this.openingShield = Math.round(this.maxHp * openPct);

    this.maxNitro = car?.stats?.nitroCap || 100;
    this.nitro = Math.round(this.maxNitro * 0.45);
    this.nitroActive = false;
    this.empDomeTimer = 0;
    this.timeDilationTimer = 0;
    this.invulnTimer = 0;

    this.x = canvasWidth * 0.5;
    this.targetX = this.x;
    this.y = canvasHeight * 0.78;
    this.vx = 0;
    this.bankAngle = 0;
    this.primaryRecoilPx = 0;
    this.shieldFlashMs = 0;

    assets.preloadList([
      car?.asset, car?.auraAsset,
      primary?.asset, primary?.exclusiveVfx,
      side?.asset, side?.exclusiveVfx,
      armor?.asset, drone?.asset
    ]);
  }

  setTargetX(nx, canvasWidth) {
    const margin = Math.max(44, canvasWidth * 0.13);
    this.targetX = Math.max(margin, Math.min(canvasWidth - margin, nx));
  }

  triggerPrimaryRecoil() { this.primaryRecoilPx = 4.0; }

  triggerNitro() {
    if (this.nitro >= 25 && !this.nitroActive) {
      this.nitroActive = true;
      this.squashX = 0.88;
      this.squashY = 1.14;
      return true;
    }
    return false;
  }

  revive(shieldRatio = 0.5) {
    this.hp = Math.max(20, Math.round(this.maxHp * shieldRatio));
    this.invulnTimer = 2.6;
    this.shieldFlashMs = 220;
  }

  takeDamage(rawAmount) {
    if (this.invulnTimer > 0) return 0;
    if (this.empDomeTimer > 0) rawAmount *= 0.25;
    const resist = this.loadout?.armor?.stats?.hazardResist || 0;
    let dmg = Math.max(1, rawAmount * (1 - resist));

    // Absorb with Omega Opening Shield first
    if (this.openingShield > 0) {
      const absorbed = Math.min(this.openingShield, dmg);
      this.openingShield -= absorbed;
      dmg -= absorbed;
    }
    if (dmg > 0) this.hp = Math.max(0, this.hp - dmg);

    this.shieldFlashMs = 220;
    this.squashX = 1.12;
    this.squashY = 0.90;
    return dmg;
  }

  heal(amount) { this.hp = Math.min(this.maxHp, this.hp + amount); }

  getHitbox() {
    const anchor = assets.getCarAnchor(this.loadout?.car?.id);
    const w = (anchor.hitbox?.w || 0.34) * this.carSize;
    const h = (anchor.hitbox?.h || 0.70) * this.carSize;
    return { x: this.x - w * 0.5, y: this.y - h * 0.5, w, h };
  }

  localToWorld(lx, ly) {
    const c = Math.cos(this.bankAngle);
    const s = Math.sin(this.bankAngle);
    return { x: this.x + lx * c - ly * s, y: this.y + lx * s + ly * c };
  }

  /**
   * Computes exact draw dimensions for the single symmetrical twin-wing side weapon sprite
   * so its muzzles align directly with carAnchor.sideHardpoints outside the fenders.
   */
  _getSideWingMetrics() {
    const carAnchor = assets.getCarAnchor(this.loadout?.car?.id);
    const sideAnchor = assets.getSideAnchor(this.loadout?.side?.id);
    const hps = carAnchor.sideHardpoints || [{ x: -0.19, y: 0.02 }, { x: 0.19, y: 0.02 }];
    const hpSpanX = Math.max(0.16, Math.abs(hps[0]?.x || 0.19));
    const avgHpY = ((hps[0]?.y || 0.02) + (hps[1]?.y || 0.02)) * 0.5;
    const muzzles = sideAnchor.muzzles || [{ x: -0.13, y: -0.45 }, { x: 0.13, y: -0.45 }];
    const muzSpanX = Math.max(0.11, Math.abs(muzzles[0]?.x || 0.13));

    const drawW = Math.max(this.carSize * 1.24, Math.min(this.carSize * 1.78, this.carSize * (hpSpanX / muzSpanX) * 1.16));
    const drawH = this.carSize * 0.62;
    const mountY = avgHpY * this.carSize;
    return { drawW, drawH, mountY, muzzles };
  }

  getPrimaryMuzzleWorldPoints() {
    const carAnchor = assets.getCarAnchor(this.loadout?.car?.id);
    const priAnchor = assets.getPrimaryAnchor(this.loadout?.primary?.id);
    const mountX = (carAnchor.turretMount?.x || 0) * this.carSize;
    const mountY = (carAnchor.turretMount?.y || -0.04) * this.carSize + this.primaryRecoilPx;
    const muzzles = priAnchor.muzzles || [{ x: 0, y: -0.45 }];
    return muzzles.map((m) => this.localToWorld(mountX + m.x * this.primarySize, mountY + m.y * this.primarySize));
  }

  getSideMuzzleWorldPoints() {
    if (!this.loadout?.side) return [];
    const { drawW, drawH, mountY, muzzles } = this._getSideWingMetrics();
    return muzzles.map((m) => this.localToWorld(m.x * drawW, mountY + m.y * drawH));
  }

  getDroneWorldPos() {
    return {
      x: this.x + Math.cos(this.droneOrbit) * 66,
      y: this.y - 34 + Math.sin(this.droneOrbit * 2) * 10
    };
  }

  update(dt, canvasWidth) {
    const handling = Math.min(2.2, this.loadout?.car?.stats?.handling || 1.0);
    const followSpeed = 14.5 * Math.sqrt(handling);
    const prevX = this.x;
    this.x += (this.targetX - this.x) * Math.min(1, followSpeed * dt);
    const margin = Math.max(44, canvasWidth * 0.13);
    this.x = Math.max(margin, Math.min(canvasWidth - margin, this.x));

    this.vx = dt > 0 ? (this.x - prevX) / dt : 0;
    const desiredBank = Math.max(-0.26, Math.min(0.26, this.vx / 1150));
    this.bankAngle += (desiredBank - this.bankAngle) * Math.min(1, 14 * dt);

    this.primaryRecoilPx = Math.max(0, this.primaryRecoilPx - 28 * dt);
    this.squashX += (1 - this.squashX) * Math.min(1, 10 * dt);
    this.squashY += (1 - this.squashY) * Math.min(1, 10 * dt);
    if (this.shieldFlashMs > 0) this.shieldFlashMs = Math.max(0, this.shieldFlashMs - dt * 1000);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.empDomeTimer > 0) this.empDomeTimer = Math.max(0, this.empDomeTimer - dt);
    if (this.timeDilationTimer > 0) this.timeDilationTimer = Math.max(0, this.timeDilationTimer - dt);

    this.exhaustPhase += dt * (this.nitroActive ? 38 : 20);
    this.droneOrbit += dt * 2.4;

    const armorRegen = this.loadout?.armor?.stats?.regenPerSec || 0;
    const cmdRegen = this.loadout?.commander?.passive?.selfRepairPerSec || 0;
    if (this.hp > 0 && this.hp < this.maxHp) this.heal((armorRegen + cmdRegen) * dt);

    // Rakan Passive: +15% Nitro duration (slower drain!)
    const nitroDurMult = this.loadout?.commander?.passive?.nitroDurationMult || 1.0;
    if (this.nitroActive) {
      this.nitro = Math.max(0, this.nitro - (27 / nitroDurMult) * dt);
      if (this.nitro <= 0) this.nitroActive = false;
    } else {
      this.nitro = Math.min(this.maxNitro, this.nitro + 7.2 * dt);
    }
  }

  draw(ctx) {
    if (!this.loadout) return;
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) return;

    const carAnchor = assets.getCarAnchor(this.loadout.car?.id);
    const size = this.carSize;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.bankAngle);

    // --- LAYER 1: DYNAMIC GROUND SHADOW ---
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(6 - this.bankAngle * 18, 12, size * 0.25, size * 0.40, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- LAYER 2: LEGENDARY WING AURA + TWIN NITRO EXHAUSTS ---
    if (this.loadout.car?.auraAsset) {
      const auraImg = assets.getImage(this.loadout.car.auraAsset);
      if (auraImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.78 + Math.sin(this.exhaustPhase * 0.22) * 0.16;
        ctx.drawImage(auraImg, -size * 0.84, -size * 0.84, size * 1.68, size * 1.68);
        ctx.restore();
      }
    }

    const exhausts = carAnchor.exhausts || [{ x: -0.08, y: 0.45 }, { x: 0.08, y: 0.45 }];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const ex of exhausts) {
      const exX = ex.x * size;
      const exY = ex.y * size;
      const flameLen = (this.nitroActive ? 38 : 16) + Math.sin(this.exhaustPhase + exX) * (this.nitroActive ? 9 : 3.5);
      const flameW = this.nitroActive ? 9.5 : 5.5;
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

    // --- LAYER 3 (FIXED!): SYMMETRICAL SIDE WEAPON WING MOUNT (DRAWN ONCE UNDER CHASSIS!) ---
    if (this.loadout.side) {
      const sideImg = assets.getImage(this.loadout.side.asset);
      const { drawW, drawH, mountY } = this._getSideWingMetrics();
      if (sideImg) {
        ctx.drawImage(sideImg, -drawW * 0.5, mountY - drawH * 0.5, drawW, drawH);
      }
    }

    // --- LAYER 4: CAR CHASSIS WITH SQUASH & STRETCH ---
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

    // --- LAYER 5: PRIMARY WEAPON ON turretMount WITH 4px RECOIL ---
    if (this.loadout.primary) {
      const priImg = assets.getImage(this.loadout.primary.asset);
      const tx = (carAnchor.turretMount?.x || 0) * size;
      const ty = (carAnchor.turretMount?.y || -0.04) * size + this.primaryRecoilPx;
      if (priImg) {
        ctx.drawImage(priImg, tx - this.primarySize * 0.5, ty - this.primarySize * 0.5, this.primarySize, this.primarySize);
      }
    }

    // --- LAYER 6: ARMOR SHIELD FLASH (220ms) + OPENING SHIELD + EMP DOME ---
    if (this.openingShield > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.44, size * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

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

    ctx.restore();

    // Orbiting Drone
    if (this.loadout.drone) {
      const dp = this.getDroneWorldPos();
      const dImg = assets.getImage(this.loadout.drone.asset);
      if (dImg) {
        ctx.drawImage(dImg, dp.x - this.droneSize * 0.5, dp.y - this.droneSize * 0.5, this.droneSize, this.droneSize);
      }
    }
  }
}
