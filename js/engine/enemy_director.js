/**
 * Infinite Evolution — Enemy Wave Director, Red Lane Warnings & Pickups
 * Uses exact sprite assets from assets/enemies/ and assets/pickups/.
 */
import { assets } from './asset_loader.js';

const ENEMY_TYPES = {
  bike: {
    sprites: ['assets/enemies/enemy_bike_01.webp', 'assets/enemies/enemy_bike_02.webp'],
    size: 72, hp: 36, speed: 245, damage: 14, coins: 2, score: 60, fires: false
  },
  car: {
    sprites: ['assets/enemies/enemy_car_01.webp', 'assets/enemies/enemy_car_02.webp', 'assets/enemies/enemy_car_03.webp'],
    size: 86, hp: 68, speed: 185, damage: 20, coins: 3, score: 110, fires: true, fireRate: 2.3
  },
  truck: {
    sprites: ['assets/enemies/enemy_truck_01.webp', 'assets/enemies/enemy_truck_02.webp', 'assets/enemies/enemy_truck_03.webp'],
    size: 108, hp: 145, speed: 135, damage: 28, coins: 5, score: 200, fires: true, fireRate: 2.0
  },
  heli: {
    sprites: ['assets/enemies/enemy_heli_01.webp', 'assets/enemies/enemy_heli_02.webp', 'assets/enemies/enemy_heli_03.webp'],
    size: 98, hp: 110, speed: 155, damage: 22, coins: 4, score: 170, fires: true, fireRate: 1.75
  },
  mine: {
    sprites: ['assets/enemies/enemy_mine_01.webp'],
    size: 56, hp: 30, speed: 210, damage: 24, coins: 1, score: 45, fires: false
  },
  civilian: {
    sprites: [
      'assets/enemies/civ_01.webp', 'assets/enemies/civ_02.webp', 'assets/enemies/civ_03.webp',
      'assets/enemies/civ_04.webp', 'assets/enemies/civ_05.webp', 'assets/enemies/civ_06.webp'
    ],
    size: 82, hp: 9999, speed: 150, damage: 18, coins: 0, score: 0, fires: false, isCivilian: true
  }
};

export class EnemyDirector {
  constructor() {
    this.enemies = [];
    this.warnings = [];
    this.pickups = [];
    this.spawnTimer = 0.8;
    this.stageConfig = null;
  }

  configure(chapterCfg, stageNum) {
    this.enemies = [];
    this.warnings = [];
    this.pickups = [];
    this.spawnTimer = 0.7;
    const subStage = ((stageNum - 1) % 5) + 1;
    this.stageConfig = {
      hpScale: (chapterCfg?.hpScale || 1.0) * (1 + (subStage - 1) * 0.14),
      warningSec: chapterCfg?.warningSec || 1.30,
      stageNum,
      chapter: chapterCfg?.chapter || 1
    };

    // Preload common sprites
    const preload = [
      'assets/pickups/pk_coin.webp',
      'assets/pickups/pk_repair.webp',
      'assets/pickups/pk_nitro.webp',
      'assets/pickups/pk_magnet.webp',
      'assets/enemies/enemy_bike_01.webp',
      'assets/enemies/enemy_car_01.webp',
      'assets/enemies/enemy_truck_01.webp',
      'assets/enemies/enemy_mine_01.webp',
      'assets/enemies/civ_01.webp'
    ];
    assets.preloadList(preload);
  }

  spawnCoinPickup(x, y, value = 2) {
    this.pickups.push({
      active: true,
      kind: 'coin',
      asset: 'assets/pickups/pk_coin.webp',
      x, y,
      vy: 150,
      value,
      size: 32
    });
  }

  maybeSpawnPowerup(x, y) {
    const r = Math.random();
    if (r > 0.17) return;
    const pick = r < 0.07
      ? { kind: 'repair', asset: 'assets/pickups/pk_repair.webp' }
      : r < 0.13
        ? { kind: 'nitro', asset: 'assets/pickups/pk_nitro.webp' }
        : { kind: 'magnet', asset: 'assets/pickups/pk_magnet.webp' };

    this.pickups.push({
      active: true,
      ...pick,
      x, y,
      vy: 145,
      size: 36
    });
  }

  _queueWave(canvasW) {
    const lanes = [0.22, 0.41, 0.59, 0.78];
    const laneIdx = Math.floor(Math.random() * lanes.length);
    const x = canvasW * lanes[laneIdx];

    const roll = Math.random();
    let typeKey = 'car';
    if (roll < 0.24) typeKey = 'bike';
    else if (roll < 0.52) typeKey = 'car';
    else if (roll < 0.70) typeKey = 'truck';
    else if (roll < 0.82 && this.stageConfig.chapter >= 2) typeKey = 'heli';
    else if (roll < 0.90) typeKey = 'mine';
    else typeKey = 'civilian';

    const def = ENEMY_TYPES[typeKey];
    if (typeKey === 'truck' || typeKey === 'heli' || typeKey === 'mine') {
      // Show Red Lane Warning before high-threat unit arrives
      this.warnings.push({
        x,
        laneW: canvasW * 0.19,
        timer: this.stageConfig.warningSec,
        maxTimer: this.stageConfig.warningSec,
        typeKey
      });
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
      active: true,
      typeKey,
      sprite,
      x,
      y: -60,
      size: def.size,
      hp: maxHp,
      maxHp,
      speed: def.speed,
      damage: def.damage,
      coins: def.coins,
      score: def.score,
      fires: def.fires,
      fireTimer: 0.9 + Math.random() * 1.1,
      fireRate: def.fireRate || 2.2,
      isCivilian: Boolean(def.isCivilian),
      swayPhase: Math.random() * Math.PI * 2,
      hitFlash: 0
    });
  }

  update(dt, canvasW, canvasH, bossActive, weaponSys, player, magnetTimer) {
    // Pause regular spawns while boss is fighting
    if (!bossActive) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this._queueWave(canvasW);
        const baseInterval = Math.max(0.62, 1.35 - this.stageConfig.stageNum * 0.035);
        this.spawnTimer = baseInterval + Math.random() * 0.45;
      }
    }

    // Update red warnings
    for (let i = this.warnings.length - 1; i >= 0; i--) {
      const w = this.warnings[i];
      w.timer -= dt;
      if (w.timer <= 0) {
        this._spawnEnemy(w.typeKey, w.x);
        this.warnings.splice(i, 1);
      }
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.active) {
        this.enemies.splice(i, 1);
        continue;
      }
      e.y += e.speed * (player.nitroActive ? 1.25 : 1.0) * dt;
      if (e.typeKey === 'bike' || e.typeKey === 'heli') {
        e.swayPhase += dt * 2.5;
        e.x += Math.sin(e.swayPhase) * 42 * dt;
      }
      if (e.hitFlash > 0) e.hitFlash -= dt;

      if (e.fires && e.y > 40 && e.y < canvasH * 0.65) {
        e.fireTimer -= dt;
        if (e.fireTimer <= 0) {
          e.fireTimer = e.fireRate;
          const dx = player.x - e.x;
          const dy = Math.max(80, player.y - e.y);
          const len = Math.hypot(dx, dy);
          const spd = 285;
          weaponSys.spawnEnemyBullet(e.x, e.y + e.size * 0.35, (dx / len) * spd, (dy / len) * spd, e.damage * 0.55);
        }
      }

      if (e.y > canvasH + 90) {
        e.active = false;
        this.enemies.splice(i, 1);
      }
    }

    // Update pickups with Commander magnet bonus
    const cmdMagnet = player.loadout?.commander?.passive?.magnetMult || 1.0;
    const pullRadius = (magnetTimer > 0 ? 280 : 105) * cmdMagnet;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (!pk.active) {
        this.pickups.splice(i, 1);
        continue;
      }
      const dx = player.x - pk.x;
      const dy = player.y - pk.y;
      const dist = Math.hypot(dx, dy);
      if (dist < pullRadius) {
        const pull = 540 * dt;
        pk.x += (dx / Math.max(1, dist)) * pull;
        pk.y += (dy / Math.max(1, dist)) * pull;
      } else {
        pk.y += pk.vy * dt;
      }
      if (pk.y > canvasH + 50) {
        this.pickups.splice(i, 1);
      }
    }
  }

  draw(ctx, canvasH) {
    // Red Warning Lanes
    for (const w of this.warnings) {
      const pulse = 0.25 + Math.abs(Math.sin(w.timer * 14)) * 0.32;
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse.toFixed(2)})`;
      ctx.fillRect(w.x - w.laneW * 0.5, 0, w.laneW, canvasH);
      ctx.fillStyle = '#fef2f2';
      ctx.font = 'bold 20px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('⚠', w.x, 72);
    }

    // Pickups
    for (const pk of this.pickups) {
      if (!pk.active) continue;
      const img = assets.getImage(pk.asset);
      if (img) {
        ctx.drawImage(img, pk.x - pk.size * 0.5, pk.y - pk.size * 0.5, pk.size, pk.size);
      } else {
        ctx.fillStyle = pk.kind === 'coin' ? '#facc15' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Enemies
    for (const e of this.enemies) {
      if (!e.active) continue;
      const img = assets.getImage(e.sprite);
      ctx.save();
      ctx.translate(e.x, e.y);
      if (e.hitFlash > 0) {
        ctx.filter = 'brightness(1.75)';
      }
      if (img) {
        ctx.drawImage(img, -e.size * 0.5, -e.size * 0.5, e.size, e.size);
      } else {
        ctx.fillStyle = e.isCivilian ? '#94a3b8' : '#ef4444';
        ctx.fillRect(-e.size * 0.3, -e.size * 0.4, e.size * 0.6, e.size * 0.8);
      }
      ctx.restore();

      // HP bar for damaged non-civilians
      if (!e.isCivilian && e.hp < e.maxHp) {
        const bw = e.size * 0.62;
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(e.x - bw * 0.5, e.y - e.size * 0.52, bw, 5);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(e.x - bw * 0.5, e.y - e.size * 0.52, bw * pct, 5);
      }
    }
  }
}
