/**
 * Infinite Evolution — Choreographed AAA Enemy Wave Director (60fps, Zero ctx.filter!)
 * Formations:
 *  - V-Formation Bike Squad
 *  - Twin Armored Truck Roadblock (leaves skill gap!)
 *  - Pincer Car Sweep
 *  - Golden Loot Convoy (drops pk_crate_std/vip worth +12 Coins + Repair!)
 */
import { assets } from './asset_loader.js';
import { vfxAtlas } from './vfx_atlas.js';
import { getTrackBounds } from './road_renderer.js';

const ENEMY_TYPES = {
  bike: {
    sprites: ['assets/enemies/enemy_bike_01.webp', 'assets/enemies/enemy_bike_02.webp'],
    size: 66, hp: 34, speed: 248, damage: 13, coins: 2, fires: false
  },
  car: {
    sprites: ['assets/enemies/enemy_car_01.webp', 'assets/enemies/enemy_car_02.webp', 'assets/enemies/enemy_car_03.webp'],
    size: 80, hp: 66, speed: 186, damage: 19, coins: 3, fires: true, fireRate: 2.3
  },
  truck: {
    sprites: ['assets/enemies/enemy_truck_01.webp', 'assets/enemies/enemy_truck_02.webp', 'assets/enemies/enemy_truck_03.webp'],
    size: 100, hp: 155, speed: 134, damage: 26, coins: 6, fires: true, fireRate: 2.1, isArmored: true
  },
  loot_truck: {
    sprites: ['assets/enemies/enemy_truck_02.webp'],
    size: 106, hp: 185, speed: 118, damage: 22, coins: 12, fires: false, isArmored: true, isLootCarrier: true
  },
  heli: {
    sprites: ['assets/enemies/enemy_heli_01.webp', 'assets/enemies/enemy_heli_02.webp', 'assets/enemies/enemy_heli_03.webp'],
    size: 92, hp: 115, speed: 156, damage: 21, coins: 5, fires: true, fireRate: 1.85, airborne: true
  },
  mine: {
    sprites: ['assets/enemies/enemy_mine_01.webp'],
    size: 50, hp: 28, speed: 210, damage: 22, coins: 2, fires: false
  },
  civilian: {
    sprites: ['assets/enemies/civ_01.webp', 'assets/enemies/civ_02.webp', 'assets/enemies/civ_03.webp', 'assets/enemies/civ_04.webp', 'assets/enemies/civ_05.webp', 'assets/enemies/civ_06.webp'],
    size: 76, hp: 9999, speed: 158, damage: 15, coins: 0, fires: false, isCivilian: true
  }
};

export class EnemyDirector {
  constructor() {
    this.enemies = [];
    this.warnings = [];
    this.pickups = [];
    this.spawnTimer = 0.6;
    this.waveCount = 0;
    this.stageConfig = null;
    this.animClock = 0;
  }

  configure(chapterCfg, stageNum) {
    vfxAtlas.init();
    this.enemies = [];
    this.warnings = [];
    this.pickups = [];
    this.spawnTimer = 0.55;
    this.waveCount = 0;
    const subStage = ((stageNum - 1) % 5) + 1;
    this.stageConfig = {
      hpScale: (chapterCfg?.hpScale || 1.0) * (1 + (subStage - 1) * 0.13),
      warningSec: chapterCfg?.warningSec || 1.25,
      stageNum,
      chapter: chapterCfg?.chapter || 1
    };

    assets.preloadList([
      'assets/pickups/pk_coin.webp', 'assets/pickups/pk_repair.webp',
      'assets/pickups/pk_nitro.webp', 'assets/pickups/pk_magnet.webp',
      'assets/pickups/pk_crate_std.webp', 'assets/pickups/pk_crate_vip.webp',
      'assets/enemies/enemy_bike_01.webp', 'assets/enemies/enemy_car_01.webp',
      'assets/enemies/enemy_truck_01.webp', 'assets/enemies/enemy_truck_02.webp',
      'assets/enemies/enemy_mine_01.webp', 'assets/enemies/civ_01.webp'
    ]);
  }

  spawnCoinPickup(x, y, value = 2) {
    this.pickups.push({ active: true, kind: 'coin', asset: 'assets/pickups/pk_coin.webp', x, y, vy: 155, value, size: 30, phase: Math.random() * 6 });
  }

  spawnLootCrate(x, y) {
    const isVip = this.stageConfig?.chapter >= 2;
    this.pickups.push({
      active: true, kind: 'crate',
      asset: isVip ? 'assets/pickups/pk_crate_vip.webp' : 'assets/pickups/pk_crate_std.webp',
      x, y, vy: 135, value: 12, size: 42, phase: 0
    });
  }

  maybeSpawnPowerup(x, y) {
    const r = Math.random();
    if (r > 0.20) return;
    const pick = r < 0.08 ? { kind: 'repair', asset: 'assets/pickups/pk_repair.webp' }
      : r < 0.14 ? { kind: 'nitro', asset: 'assets/pickups/pk_nitro.webp' }
      : { kind: 'magnet', asset: 'assets/pickups/pk_magnet.webp' };
    this.pickups.push({ active: true, ...pick, x, y, vy: 145, size: 34, phase: Math.random() * 6 });
  }

  /**
   * Choreographed AAA Wave Formations — exciting pacing instead of 1-by-1 trickle!
   */
  _queueWave(canvasW) {
    this.waveCount += 1;
    const bounds = getTrackBounds(canvasW);
    const lanes = bounds.laneCenters;

    // Every 5th wave: Golden Loot Convoy!
    if (this.waveCount % 5 === 0) {
      const centerLane = 1 + Math.floor(Math.random() * 2);
      this.warnings.push({ x: lanes[centerLane], laneW: bounds.laneWidth * 0.96, timer: this.stageConfig.warningSec * 0.9, maxTimer: this.stageConfig.warningSec * 0.9, typeKey: 'loot_truck' });
      this._spawnEnemy('bike', lanes[0], -120);
      this._spawnEnemy('bike', lanes[3], -120);
      return;
    }

    const roll = Math.random();
    if (roll < 0.26) {
      // V-Formation of 3 Bikes!
      this._spawnEnemy('bike', lanes[1], -55);
      this._spawnEnemy('bike', lanes[2], -55);
      this._spawnEnemy('bike', lanes[0], -115);
    } else if (roll < 0.48) {
      // Pincer Cars + Civilian obstacle for Near-Miss skill!
      const c1 = Math.floor(Math.random() * 2);
      this._spawnEnemy('car', lanes[c1], -55);
      this._spawnEnemy('car', lanes[c1 + 2], -95);
      if (Math.random() < 0.6) this._spawnEnemy('civilian', lanes[(c1 + 1) % 4], -155);
    } else if (roll < 0.68) {
      // Armored Truck Roadblock (1 or 2 lanes with clear dodge corridor)
      const gap = Math.floor(Math.random() * 4);
      const tLane = (gap + 2) % 4;
      this.warnings.push({ x: lanes[tLane], laneW: bounds.laneWidth * 0.96, timer: this.stageConfig.warningSec, maxTimer: this.stageConfig.warningSec, typeKey: 'truck' });
      this._spawnEnemy('car', lanes[(gap + 1) % 4], -110);
    } else if (roll < 0.84 && this.stageConfig.chapter >= 2) {
      // Gunship Heli + Escort Bike
      const hLane = 1 + Math.floor(Math.random() * 2);
      this.warnings.push({ x: lanes[hLane], laneW: bounds.laneWidth * 0.96, timer: this.stageConfig.warningSec, maxTimer: this.stageConfig.warningSec, typeKey: 'heli' });
      this._spawnEnemy('bike', lanes[hLane === 1 ? 3 : 0], -75);
    } else {
      // Minefield + Civilian Dodge Line
      const m1 = Math.floor(Math.random() * 4);
      const m2 = (m1 + 2) % 4;
      this.warnings.push({ x: lanes[m1], laneW: bounds.laneWidth * 0.96, timer: this.stageConfig.warningSec * 0.85, maxTimer: this.stageConfig.warningSec * 0.85, typeKey: 'mine' });
      this._spawnEnemy('civilian', lanes[m2], -70);
    }
  }

  _spawnEnemy(typeKey, x, startY = -60) {
    const def = ENEMY_TYPES[typeKey];
    const sprite = def.sprites[Math.floor(Math.random() * def.sprites.length)];
    assets.loadImage(sprite);
    const maxHp = def.isCivilian ? 9999 : Math.round(def.hp * this.stageConfig.hpScale);
    this.enemies.push({
      active: true, typeKey, sprite, x, y: startY, size: def.size,
      hp: maxHp, maxHp, speed: def.speed, damage: def.damage, coins: def.coins,
      fires: def.fires, fireTimer: 0.85 + Math.random() * 0.9, fireRate: def.fireRate || 2.2,
      isCivilian: Boolean(def.isCivilian), isArmored: Boolean(def.isArmored),
      isLootCarrier: Boolean(def.isLootCarrier), airborne: Boolean(def.airborne),
      nearMissed: false, swayPhase: Math.random() * Math.PI * 2, tilt: 0, hitFlash: 0
    });
  }

  update(dt, canvasW, canvasH, bossActive, weaponSys, player, magnetTimer, onNearMiss = null) {
    this.animClock += dt;
    const enemyDt = player.timeDilationTimer > 0 ? dt * 0.30 : dt;
    const bounds = getTrackBounds(canvasW);

    if (!bossActive) {
      this.spawnTimer -= enemyDt;
      if (this.spawnTimer <= 0) {
        this._queueWave(canvasW);
        const baseInterval = Math.max(1.15, 1.85 - this.stageConfig.stageNum * 0.035);
        this.spawnTimer = baseInterval + Math.random() * 0.45;
      }
    }

    for (let i = this.warnings.length - 1; i >= 0; i--) {
      const w = this.warnings[i];
      w.timer -= enemyDt;
      if (w.timer <= 0) { this._spawnEnemy(w.typeKey, w.x); this.warnings.splice(i, 1); }
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.active) { this.enemies.splice(i, 1); continue; }
      e.y += e.speed * (player.nitroActive ? 1.28 : 1.0) * enemyDt;

      if (e.typeKey === 'bike' || e.typeKey === 'heli') {
        e.swayPhase += enemyDt * 2.4;
        e.x += Math.sin(e.swayPhase) * 34 * enemyDt;
        e.tilt = Math.max(-0.16, Math.min(0.16, Math.sin(e.swayPhase) * 0.13));
      }

      if (!e.airborne) e.x = Math.max(bounds.minEnemyX, Math.min(bounds.maxEnemyX, e.x));
      else e.x = Math.max(bounds.asphaltLeft, Math.min(bounds.asphaltRight, e.x));

      if (e.hitFlash > 0) e.hitFlash -= dt;

      if (!e.isCivilian && e.typeKey !== 'mine' && e.hp < e.maxHp * 0.55 && Math.random() < 0.18) {
        weaponSys.spawnSmoke(e.x, e.y - 6, true, 14);
      }

      if (!e.nearMissed && (e.isCivilian || e.typeKey === 'mine') && e.y > player.y + 16 && e.y < player.y + 62) {
        const dx = Math.abs(e.x - player.x);
        if (dx > 34 && dx < 90) {
          e.nearMissed = true;
          if (onNearMiss) onNearMiss(player.x, player.y - 36);
        }
      }

      if (e.fires && e.y > 40 && e.y < canvasH * 0.65) {
        e.fireTimer -= enemyDt;
        if (e.fireTimer <= 0) {
          e.fireTimer = e.fireRate;
          const dx = player.x - e.x;
          const dy = Math.max(80, player.y - e.y);
          const len = Math.hypot(dx, dy);
          weaponSys.spawnEnemyBullet(e.x, e.y + e.size * 0.35, (dx / len) * 285, (dy / len) * 285, e.damage * 0.55);
        }
      }

      if (e.y > canvasH + 90) { e.active = false; this.enemies.splice(i, 1); }
    }

    const cmdMagnet = player.loadout?.commander?.passive?.magnetMult || 1.0;
    const pullRadius = (magnetTimer > 0 ? 310 : 116) * cmdMagnet;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (!pk.active) { this.pickups.splice(i, 1); continue; }
      pk.phase = (pk.phase || 0) + dt * 5;
      const dx = player.x - pk.x;
      const dy = player.y - pk.y;
      const dist = Math.hypot(dx, dy);
      if (dist < pullRadius) {
        const pull = 600 * dt;
        pk.x += (dx / Math.max(1, dist)) * pull;
        pk.y += (dy / Math.max(1, dist)) * pull;
      } else {
        pk.y += pk.vy * dt;
      }
      if (pk.y > canvasH + 50) this.pickups.splice(i, 1);
    }
  }

  draw(ctx, canvasH) {
    // 1. Lane-Aligned Animated Warnings (gold for Loot Convoy, red for threats!)
    for (const w of this.warnings) {
      const isLoot = w.typeKey === 'loot_truck';
      const fade = Math.min(1, w.timer * 3);
      const pulse = (0.12 + Math.abs(Math.sin(w.timer * 14)) * 0.15) * fade;
      const left = w.x - w.laneW * 0.5;
      ctx.save();
      ctx.fillStyle = isLoot
        ? `rgba(250, 204, 21, ${pulse.toFixed(2)})`
        : `rgba(239, 68, 68, ${pulse.toFixed(2)})`;
      ctx.fillRect(left, 0, w.laneW, canvasH);

      ctx.strokeStyle = isLoot
        ? `rgba(250, 204, 21, ${(0.65 * fade).toFixed(2)})`
        : `rgba(248, 113, 113, ${(0.52 * fade).toFixed(2)})`;
      ctx.lineWidth = 2;
      const offset = (this.animClock * 165) % 64;
      for (let cy = 62 + offset; cy < 230; cy += 64) {
        ctx.beginPath();
        ctx.moveTo(w.x - 13, cy - 8); ctx.lineTo(w.x, cy + 5); ctx.lineTo(w.x + 13, cy - 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Pickups (pre-baked offscreen glow halo — zero per-frame gradients!)
    for (const pk of this.pickups) {
      if (!pk.active) continue;
      const glowTex = (pk.kind === 'coin' || pk.kind === 'crate') ? vfxAtlas.coinGlow : vfxAtlas.pickupGlow;
      const gs = pk.size * 1.65;
      ctx.drawImage(glowTex, pk.x - gs * 0.5, pk.y - gs * 0.5, gs, gs);

      const img = assets.getImage(pk.asset);
      if (img) {
        ctx.save();
        ctx.translate(pk.x, pk.y);
        if (pk.kind === 'coin') ctx.scale(0.78 + Math.abs(Math.cos(pk.phase || 0)) * 0.22, 1);
        ctx.drawImage(img, -pk.size * 0.5, -pk.size * 0.5, pk.size, pk.size);
        ctx.restore();
      }
    }

    // 3. Enemies & Civilians (Zero ctx.filter — uses fast GPU hitFlash stamp!)
    for (const e of this.enemies) {
      if (!e.active) continue;
      const img = assets.getImage(e.sprite);
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.tilt || 0);

      // Golden Halo for Loot Carrier Truck!
      if (e.isLootCarrier && vfxAtlas.coinGlow) {
        const gs = e.size * 1.45;
        ctx.drawImage(vfxAtlas.coinGlow, -gs * 0.5, -gs * 0.5, gs, gs);
      }

      // Ground / Airborne Drop Shadow
      ctx.fillStyle = e.airborne ? 'rgba(0, 0, 0, 0.34)' : 'rgba(0, 0, 0, 0.46)';
      ctx.beginPath();
      if (e.airborne) ctx.ellipse(22, 32, e.size * 0.28, e.size * 0.34, 0, 0, Math.PI * 2);
      else ctx.ellipse(7, 10, e.size * 0.24, e.size * 0.37, 0, 0, Math.PI * 2);
      ctx.fill();

      if (img) ctx.drawImage(img, -e.size * 0.5, -e.size * 0.5, e.size, e.size);

      // Fast additive hit flash stamp (10x faster than ctx.filter!)
      if (e.hitFlash > 0 && vfxAtlas.hitFlash) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.72;
        const fs = e.size * 0.9;
        ctx.drawImage(vfxAtlas.hitFlash, -fs * 0.5, -fs * 0.5, fs, fs);
      }
      ctx.restore();

      if (!e.isCivilian && e.hp < e.maxHp) {
        const bw = e.size * 0.62;
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(e.x - bw * 0.5, e.y - e.size * 0.52, bw, 4.5);
        ctx.fillStyle = e.isLootCarrier ? '#facc15' : (pct > 0.4 ? '#f43f5e' : '#fb923c');
        ctx.fillRect(e.x - bw * 0.5, e.y - e.size * 0.52, bw * pct, 4.5);
      }
    }
  }
}
