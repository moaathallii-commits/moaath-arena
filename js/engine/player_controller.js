/**
 * Infinite Evolution — 60fps 6-Layer Vehicle Rig with Visible Magnet Field Aura,
 * Strict Asphalt Containment, Dynamic Headlights & Crisp Legendary Auras.
 */
import { assets } from './asset_loader.js';
import { getTrackBounds } from './road_renderer.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcScaledPower } from '../config/catalog.js';

export class PlayerController {
  constructor() {
    this.x = 200; this.y = 560; this.baseY = 560;
    this.targetX = 200; this.vx = 0; this.bankAngle = 0;

    this.carSize = 104;
    this.primarySize = 58;
    this.droneSize = 42;

    this.primaryRecoilPx = 0;
    this.muzzleLightMs = 0;
    this.shells = [];
    this.shieldFlashMs = 0;
    this.invulnTimer = 0;
    this.squashX = 1; this.squashY = 1;
    this.exhaustPhase = 0;
    this.droneOrbit = 0;

    this.maxHp = 200; this.hp = 200;
    this.openingShield = 0;
    this.nitro = 50; this.maxNitro = 100;
    this.nitroActive = false;
    this.empDomeTimer = 0;
    this.timeDilationTimer = 0;
    this.magnetVisualTimer = 0;
    this.loadout = null;
    this.isPreviewMode = false;
    this.hittingRailSide = 0;
  }

  configure(playerState, canvasWidth, canvasHeight, previewOverrides = null, forcePreview = false) {
    this.isPreviewMode = forcePreview || Boolean(previewOverrides !== null && canvasHeight < 340);
    const eq = { ...(playerState?.equipped || {}) };
    const owned = playerState?.owned || {};

    if (!this.isPreviewMode && !previewOverrides && playerState?.activeTestDrive?.itemId && playerState?.activeTestDrive?.slot) {
      eq[playerState.activeTestDrive.slot] = playerState.activeTestDrive.itemId;
    }
    if (previewOverrides) Object.assign(eq, previewOverrides);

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
    this.openingShield = Math.round(this.maxHp * (commander?.passive?.openingShieldPct || 0));

    this.maxNitro = car?.stats?.nitroCap || 100;
    this.nitro = Math.round(this.maxNitro * 0.45);
    this.nitroActive = false;
    this.empDomeTimer = 0;
    this.timeDilationTimer = 0;
    this.magnetVisualTimer = 0;
    this.invulnTimer = 0;

    this.x = canvasWidth * 0.5;
    this.targetX = this.x;
    this.baseY = canvasHeight * 0.78;
    this.y = this.baseY;
    this.vx = 0; this.bankAngle = 0;
    this.primaryRecoilPx = 0; this.shieldFlashMs = 0;
    this.hittingRailSide = 0;

    assets.preloadList([
      car?.asset, car?.auraAsset,
      primary?.asset, primary?.exclusiveVfx,
      side?.asset, side?.exclusiveVfx,
      armor?.asset, drone?.asset
    ]);
  }

  setTargetX(nx, canvasWidth) {
    if (this.isPreviewMode) {
      this.targetX = Math.max(55, Math.min(canvasWidth - 55, nx));
      return;
    }
    const { minPlayerX, maxPlayerX } = getTrackBounds(canvasWidth);
    if (nx < minPlayerX - 4) this.hittingRailSide = -1;
    else if (nx > maxPlayerX + 4) this.hittingRailSide = 1;
    else this.hittingRailSide = 0;
    this.targetX = Math.max(minPlayerX, Math.min(maxPlayerX, nx));
  }

  triggerPrimaryRecoil(ejectBrass = true) {
    this.primaryRecoilPx = 3.8;
    this.muzzleLightMs = 55;
    if (ejectBrass && this.shells.length < 18) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      this.shells.push({
        x: this.x + dir * 10, y: this.y - 6,
        vx: dir * (75 + Math.random() * 65), vy: 45 + Math.random() * 75,
        rot: Math.random() * 6, vrot: dir * 18, life: 0.36
      });
    }
  }

  triggerNitro() {
    if (this.nitro >= 25 && !this.nitroActive) {
      this.nitroActive = true;
      this.squashX = 0.88; this.squashY = 1.14;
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
    if (this.openingShield > 0) {
      const absorbed = Math.min(this.openingShield, dmg);
      this.openingShield -= absorbed;
      dmg -= absorbed;
    }
    if (dmg > 0) this.hp = Math.max(0, this.hp - dmg);
    this.shieldFlashMs = 220;
    this.squashX = 1.11; this.squashY = 0.91;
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

  _getSideWingMetrics() {
    const carAnchor = assets.getCarAnchor(this.loadout?.car?.id);
    const sideAnchor = assets.getSideAnchor(this.loadout?.side?.id);
    const hps = carAnchor.sideHardpoints || [{ x: -0.19, y: 0.02 }, { x: 0.19, y: 0.02 }];
    const hpSpanX = Math.max(0.16, Math.abs(hps[0]?.x || 0.19));
    const avgHpY = ((hps[0]?.y || 0.02) + (hps[1]?.y || 0.02)) * 0.5;
    const muzzles = sideAnchor.muzzles || [{ x: -0.13, y: -0.45 }, { x: 0.13, y: -0.45 }];
    const muzSpanX = Math.max(0.11, Math.abs(muzzles[0]?.x || 0.13));

    const drawW = Math.max(this.carSize * 1.14, Math.min(this.carSize * 1.56, this.carSize * (hpSpanX / muzSpanX) * 1.06));
    const drawH = this.carSize * 0.56;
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

  getRearTireWorldPoints() {
    const halfW = this.carSize * 0.15;
    const rearY = this.carSize * 0.34;
    return [this.localToWorld(-halfW, rearY), this.localToWorld(halfW, rearY)];
  }

  getDroneWorldPos() {
    return { x: this.x + Math.cos(this.droneOrbit) * 60, y: this.y - 34 + Math.sin(this.droneOrbit * 2) * 10 };
  }

  update(dt, canvasWidth) {
    const handling = Math.min(2.2, this.loadout?.car?.stats?.handling || 1.0);
    const followSpeed = 15.0 * Math.sqrt(handling);
    const prevX = this.x;
    this.x += (this.targetX - this.x) * Math.min(1, followSpeed * dt);

    if (!this.isPreviewMode) {
      const { minPlayerX, maxPlayerX } = getTrackBounds(canvasWidth);
      this.x = Math.max(minPlayerX, Math.min(maxPlayerX, this.x));
    }

    const desiredY = this.isPreviewMode ? this.baseY : (this.nitroActive ? this.baseY - 26 : this.baseY);
    this.y += (desiredY - this.y) * Math.min(1, 6.5 * dt);

    this.vx = dt > 0 ? (this.x - prevX) / dt : 0;
    const desiredBank = Math.max(-0.24, Math.min(0.24, this.vx / 1150));
    this.bankAngle += (desiredBank - this.bankAngle) * Math.min(1, 14 * dt);

    this.primaryRecoilPx = Math.max(0, this.primaryRecoilPx - 28 * dt);
    if (this.muzzleLightMs > 0) this.muzzleLightMs = Math.max(0, this.muzzleLightMs - dt * 1000);
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const s = this.shells[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.rot += s.vrot * dt; s.life -= dt;
      if (s.life <= 0) this.shells.splice(i, 1);
    }
    this.squashX += (1 - this.squashX) * Math.min(1, 10 * dt);
    this.squashY += (1 - this.squashY) * Math.min(1, 10 * dt);
    if (this.shieldFlashMs > 0) this.shieldFlashMs = Math.max(0, this.shieldFlashMs - dt * 1000);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.empDomeTimer > 0) this.empDomeTimer = Math.max(0, this.empDomeTimer - dt);
    if (this.timeDilationTimer > 0) this.timeDilationTimer = Math.max(0, this.timeDilationTimer - dt);
    if (this.magnetVisualTimer > 0) this.magnetVisualTimer = Math.max(0, this.magnetVisualTimer - dt);

    this.exhaustPhase += dt * (this.nitroActive ? 40 : 22);
    this.droneOrbit += dt * 2.4;

    const armorRegen = 0; // v5.5.0 Gold Master: Zero shield regeneration enforced
    const cmdRegen = this.loadout?.commander?.passive?.selfRepairPerSec || 0;
    if (this.hp > 0 && this.hp < this.maxHp) this.heal((armorRegen + cmdRegen) * dt);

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

    // Visible Pulsing Magnet Field Ring around the car when Magnet is active!
    if (this.magnetVisualTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = (performance.now() * 0.003) % 1;
      const r1 = size * (0.62 + pulse * 0.65);
      ctx.strokeStyle = `rgba(192, 132, 252, ${((1 - pulse) * 0.72).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(this.x, this.y, r1, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -this.exhaustPhase * 2;
      ctx.beginPath(); ctx.arc(this.x, this.y, size * 0.76, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.bankAngle);

    // LAYER 0: Fast Headlight Cones (no per-frame gradient allocation!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = this.nitroActive ? 'rgba(56, 189, 248, 0.14)' : 'rgba(254, 249, 195, 0.11)';
    const beamLen = this.nitroActive ? 140 : 102;
    for (const side of [-1, 1]) {
      const hx = side * size * 0.13;
      const hy = -size * 0.35;
      ctx.beginPath();
      ctx.moveTo(hx - 4, hy);
      ctx.lineTo(hx + 4, hy);
      ctx.lineTo(hx + side * 22 + 20, hy - beamLen);
      ctx.lineTo(hx + side * 22 - 20, hy - beamLen);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // LAYER 1: Angled Ground Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(8 - this.bankAngle * 18, 13, size * 0.24, size * 0.39, 0, 0, Math.PI * 2);
    ctx.fill();

    // LAYER 2: Crisp Legendary Wing Aura + Fast Layered Twin Exhausts
    if (this.loadout.car?.auraAsset) {
      const auraImg = assets.getImage(this.loadout.car.auraAsset);
      if (auraImg) {
        ctx.save();
        ctx.globalAlpha = 0.86 + Math.sin(this.exhaustPhase * 0.20) * 0.10;
        const aScale = 1.44;
        ctx.drawImage(auraImg, -size * aScale * 0.5, -size * aScale * 0.5, size * aScale, size * aScale);
        ctx.restore();
      }
    }

    const exhausts = carAnchor.exhausts || [{ x: -0.08, y: 0.45 }, { x: 0.08, y: 0.45 }];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const ex of exhausts) {
      const exX = ex.x * size;
      const exY = ex.y * size;
      const flameLen = (this.nitroActive ? 42 : 17) + Math.sin(this.exhaustPhase + exX) * (this.nitroActive ? 8 : 3.5);
      const flameW = this.nitroActive ? 9 : 5;
      // Outer flame cone
      ctx.fillStyle = this.nitroActive ? 'rgba(56, 189, 248, 0.82)' : 'rgba(249, 115, 22, 0.78)';
      ctx.beginPath();
      ctx.moveTo(exX - flameW, exY); ctx.lineTo(exX + flameW, exY); ctx.lineTo(exX, exY + flameLen);
      ctx.closePath(); ctx.fill();
      // White-hot inner core
      ctx.fillStyle = this.nitroActive ? '#e0f2fe' : '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(exX - flameW * 0.48, exY); ctx.lineTo(exX + flameW * 0.48, exY); ctx.lineTo(exX, exY + flameLen * 0.55);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // LAYER 3: Single Symmetrical Side Weapon Wing Mount
    if (this.loadout.side) {
      const sideImg = assets.getImage(this.loadout.side.asset);
      const { drawW, drawH, mountY } = this._getSideWingMetrics();
      if (sideImg) ctx.drawImage(sideImg, -drawW * 0.5, mountY - drawH * 0.5, drawW, drawH);
    }

    // LAYER 4: Car Chassis with Squash & Stretch
    ctx.save();
    ctx.scale(this.squashX, this.squashY);
    const carImg = assets.getImage(this.loadout.car?.asset);
    if (carImg) ctx.drawImage(carImg, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();

    // Muzzle Flash Illumination cast onto car hood!
    if (this.muzzleLightMs > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(254, 240, 138, ${((this.muzzleLightMs / 55) * 0.32).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(0, -size * 0.24, size * 0.24, size * 0.20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // LAYER 5: Primary Weapon on turretMount with Recoil
    if (this.loadout.primary) {
      const priImg = assets.getImage(this.loadout.primary.asset);
      const tx = (carAnchor.turretMount?.x || 0) * size;
      const ty = (carAnchor.turretMount?.y || -0.04) * size + this.primaryRecoilPx;
      if (priImg) ctx.drawImage(priImg, tx - this.primarySize * 0.5, ty - this.primarySize * 0.5, this.primarySize, this.primarySize);
    }

    // LAYER 6: Shield Flash + Opening Shield + EMP Dome
    if (this.openingShield > 0) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 0, size * 0.44, size * 0.56, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (this.shieldFlashMs > 0) {
      const alpha = (this.shieldFlashMs / 220) * 0.85;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.fillStyle = `rgba(56, 189, 248, ${(alpha * 0.28).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(0, 0, size * 0.42, size * 0.54, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (this.empDomeTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
      ctx.lineWidth = 3.5;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.beginPath(); ctx.arc(0, 0, size * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Spinning Ejected Brass Shell Casings
    for (const s of this.shells) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.life * 3.5);
      ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.fillStyle = '#facc15'; ctx.fillRect(-2.5, -1, 5, 2);
      ctx.restore();
    }

    if (this.loadout.drone) {
      const dp = this.getDroneWorldPos();
      const dImg = assets.getImage(this.loadout.drone.asset);
      if (dImg) ctx.drawImage(dImg, dp.x - this.droneSize * 0.5, dp.y - this.droneSize * 0.5, this.droneSize, this.droneSize);
    }
  }
}
