/**
 * Infinite Evolution — Enemy Wave Director, Animated Lane Warnings & Near Miss Detection
 */
import { assets } from './asset_loader.js';

const ENEMY_TYPES = {
  bike: {
    sprites: ['assets/enemies/enemy_bike_01.webp', 'assets/enemies/enemy_bike_02.webp'],
    size: 72, hp: 38, speed: 245, damage: 14, coins: 2, fires: false
  },
  car: {
    sprites: ['assets/enemies/enemy_car_01.webp', 'assets/enemies/enemy_car_02.webp', 'assets/enemies/enemy_car_03.webp'],
    size: 86, hp: 72, speed: 185, damage: 20, coins: 3, fires: true, fireRate: 2.25
  },
  truck: {
    sprites: ['assets/enemies/enemy_truck_01.webp', 'assets/enemies/enemy_truck_02.webp', 'assets/enemies/enemy_truck_03.webp'],
    size: 110, hp: 165, speed: 132, damage: 28, coins: 6, fires: true, fireRate: 2.0, isArmored: true
  },
  heli: {
    sprites: ['assets/enemies/enemy_heli_01.webp', 'assets/enemies/enemy_heli_02.webp', 'assets/enemies/enemy_heli_03.webp'],
    size: 98, hp: 120, speed: 155, damage: 22, coins: 5, fires: true, fireRate: 1.75
  },
  mine: {
    sprites: ['assets/enemies/enemy_mine_01.webp'],
    size: 56, hp: 32, speed: 210, damage: 24, coins: 2, fires: false
  },
  civilian: {
    sprites: ['assets/enemies/civ_01.webp', 'assets/enemies/civ_02.webp', 'assets/enemies/civ_03.webp', 'assets/enemies/civ_04.webp', 'assets/enemies/civ_05.webp', 'assets/enemies/civ_06.webp'],
    size: 82, hp: 9999, speed: 155, damage: 16, coins: 0, fires: false, isCivilian: true
  }
};

export class EnemyDirector {
  constructor() {
    this.enemies = [];
    this.warnings = [];
    this.pickups = [];
    this.spawnTimer = 0.7;
    this.stageConfig = null;
    this.animClock = 0;
  }

  configure(chapterCfg, stageNum) {
    this.enemies = [];
    this.warnings = [];
    this.pickups = [];
    this.spawnTimer = 0.65;
    const subStage = ((stageNum - 1) % 5) + 1;
    this.stageConfig = {
      hpScale: (chapterCfg?.hpScale || 1.0) * (1 + (subStage - 1) * 0.14),
      warningSec: chapterCfg?.warningSec || 1.30,
      stageNum,
      chapter: chapterCfg?.chapter || 1
    };

    assets.preloadList([
      'assets/pickups/pk_coin.webp', 'assets/pickups/pk_repair.webp',
      'assets/pickups/pk_nitro.webp', 'assets/pickups/pk_magnet.webp',
      'assets/enemies/enemy_bike_01.webp', 'assets/enemies/enemy_car_01.webp',
      'assets/enemies/enemy_truck_01.webp', 'assets/enemies/enemy_mine_01.webp',
      'assets/enemies/civ_01.webp'
    ]);
  }

  spawnCoinPickup(x, y, value = 2) {
    this.pickups.push({ active: true, kind: 'coin', asset: 'assets/pickups/pk_coin.webp', x, y, vy: 155, value, size: 32 });
  }

  maybeSpawnPowerup(x, y) {
    const r = Math.random();
    if (r > 0.18) return;
    const pick = r < 0.07 ? { kind: 'repair', asset: 'assets/pickups/pk_repair.webp' }
      : r < 0.13 ? { kind: 'nitro', asset: 'assets/pickups/pk_nitro.webp' }
      : { kind: 'magnet', asset: 'assets/pickups/pk_magnet.webp' };
    this.pickups.push({ active: true, ...pick, x, y, vy: 145, size: 36 });
  }

  _queueWave(canvasW) {
    const lanes = [0.20, 0.40, 0.60, 0.80];
    const laneIdx = Math.floor(Math.random() * lanes.length);
    const x = canvasW * lanes[laneIdx];
    const roll = Math.random();
    let typeKey = 'car';
    if (roll < 0.24) typeKey = 'bike';
    else if (roll < 0.50) typeKey = 'car';
    else if (roll < 0.68) typeKey = 'truck';
    else if (roll < 0.80 && this.stageConfig.chapter >= 2) typeKey = 'heli';
    else if (roll < 0.89) typeKey = 'mine';
    else typeKey = 'civilian';

    if (typeKey === 'truck' || typeKey === 'heli' || typeKey === 'mine') {
      this.warnings.push({ x, laneW: canvasW * 0.19, timer: this.stageConfig.warningSec, maxTimer: this.stageConfig.warningSec, typeKey });
    } else {
      this._spawnEnemy(typeKey, x);
    }
  }

  _spawnEnemy(typeKey, x) {
    const def = ENEMY_TYPES[typeKey];
    const sprite = def.sprites[Math.floor(Math.random() * def.sprites.length)];
    assets.loadImage(sprite);
    const maxHp = def.isCivilian ? 9999 : Math.round(def.hp * this.stageConfig.hpScale);
    this.enemies.push({
      active: true, typeKey, sprite, x, y: -60, size: def.size,
      hp: maxHp, maxHp, speed: def.speed, damage: def.damage, coins: def.coins,
      fires: def.fires, fireTimer: 0.9 + Math.random() * 1.1, fireRate: def.fireRate || 2.2,
      isCivilian: Boolean(def.isCivilian), isArmored: Boolean(def.isArmored),
      nearMissed: false, swayPhase: Math.random() * Math.PI * 2, hitFlash: 0
    });
  }

  update(dt, canvasW, canvasH, bossActive, weaponSys, player, magnetTimer, onNearMiss = null) {
    this.animClock += dt;
    const enemyDt = player.timeDilationTimer > 0 ? dt * 0.30 : dt;

    if (!bossActive) {
      this.spawnTimer -= enemyDt;
      if (this.spawnTimer <= 0) {
        this._queueWave(canvasW);
        const baseInterval = Math.max(0.58, 1.25 - this.stageConfig.stageNum * 0.03);
        this.spawnTimer = baseInterval + Math.random() * 0.42;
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
        e.swayPhase += enemyDt * 2.5;
        e.x += Math.sin(e.swayPhase) * 42 * enemyDt;
      }
      if (e.hitFlash > 0) e.hitFlash -= dt;

      // Near Miss detection on Civilians & Mines!
      if (!e.nearMissed && (e.isCivilian || e.typeKey === 'mine') && e.y > player.y + 16 && e.y < player.y + 62) {
        const dx = Math.abs(e.x - player.x);
        if (dx > 36 && dx < 92) {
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
    const pullRadius = (magnetTimer > 0 ? 290 : 112) * cmdMagnet;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (!pk.active) { this.pickups.splice(i, 1); continue; }
      const dx = player.x - pk.x;
      const dy = player.y - pk.y;
      const dist = Math.hypot(dx, dy);
      if (dist < pullRadius) {
        const pull = 560 * dt;
        pk.x += (dx / Math.max(1, dist)) * pull;
        pk.y += (dy / Math.max(1, dist)) * pull;
      } else {
        pk.y += pk.vy * dt;
      }
      if (pk.y > canvasH + 50) this.pickups.splice(i, 1);
    }
  }

  draw(ctx, canvasH) {
    // Upgraded Animated Red Chevron Lane Warnings (Video 1 Polish!)
    for (const w of this.warnings) {
      const fade = Math.min(1, w.timer * 3);
      const pulse = (0.14 + Math.abs(Math.sin(w.timer * 14)) * 0.18) * fade;
      const left = w.x - w.laneW * 0.5;
      ctx.save();
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse.toFixed(2)})`;
      ctx.fillRect(left, 0, w.laneW, canvasH);

      // Glowing side border lines
      ctx.strokeStyle = `rgba(248, 113, 113, ${(0.55 * fade).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -this.animClock * 90;
      ctx.beginPath();
      ctx.moveTo(left, 0); ctx.lineTo(left, canvasH);
      ctx.moveTo(left + w.laneW, 0); ctx.lineTo(left + w.laneW, canvasH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving downward warning chevrons
      ctx.strokeStyle = `rgba(254, 202, 202, ${(0.75 * fade).toFixed(2)})`;
      ctx.lineWidth = 3;
      const offset = (this.animClock * 160) % 64;
      for (let cy = 62 + offset; cy < 240; cy += 64) {
        ctx.beginPath();
        ctx.moveTo(w.x - 14, cy - 8);
        ctx.lineTo(w.x, cy + 5);
        ctx.lineTo(w.x + 14, cy - 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const pk of this.pickups) {
      if (!pk.active) continue;
      const img = assets.getImage(pk.asset);
      if (img) ctx.drawImage(img, pk.x - pk.size * 0.5, pk.y - pk.size * 0.5, pk.size, pk.size);
    }

    for (const e of this.enemies) {
      if (!e.active) continue;
      const img = assets.getImage(e.sprite);
      ctx.save();
      ctx.translate(e.x, e.y);
      if (e.hitFlash > 0) ctx.filter = 'brightness(1.8)';
      if (img) ctx.drawImage(img, -e.size * 0.5, -e.size * 0.5, e.size, e.size);
      ctx.restore();

      if (!e.isCivilian && e.hp < e.maxHp) {
        const bw = e.size * 0.64;
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(e.x - bw * 0.5, e.y - e.size * 0.52, bw, 5);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(e.x - bw * 0.5, e.y - e.size * 0.52, bw * pct, 5);
      }
    }
  }
}
