/**
 * Infinite Evolution — Core 60fps Game Loop with Auto-Pause & Garage Live Preview
 */
import { bus } from '../core/event_bus.js';
import { IE_REGISTRY } from '../config/registry.js';
import { assets } from './asset_loader.js';
import { audio } from './audio_synth.js';
import { RoadRenderer } from './road_renderer.js';
import { PlayerController } from './player_controller.js';
import { WeaponSystem } from './weapon_system.js';
import { EnemyDirector } from './enemy_director.js';
import { BossEngine } from './boss_engine.js';

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class GameLoop {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.width = 390;
    this.height = 760;

    this.road = new RoadRenderer();
    this.player = new PlayerController();
    this.weapons = new WeaponSystem();
    this.enemies = new EnemyDirector();
    this.boss = new BossEngine();

    this.running = false;
    this.paused = false;
    this.rafId = 0;
    this.lastTs = 0;

    // Run metrics
    this.stage = 1;
    this.chapterCfg = null;
    this.meters = 0;
    this.targetMeters = 1350;
    this.roadCoins = 0;
    this.kills = 0;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.bossId = null;
    this.magnetTimer = 0;
    this.shakeMs = 0;
    this.floatingTexts = [];
    this.runId = '';
    this.pointerActive = false;
    this.onHudTick = null;
    this.onRunEnd = null;

    this._bindInputs();
    this._bindAutoPause();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(540, Math.round(rect.height || window.innerHeight));
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _bindInputs() {
    const mapX = (clientX) => {
      const rect = this.canvas.getBoundingClientRect();
      return ((clientX - rect.left) / Math.max(1, rect.width)) * this.width;
    };

    const onDown = (e) => {
      if (!this.running || this.paused) return;
      audio.unlock();
      this.pointerActive = true;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      this.player.setTargetX(mapX(clientX), this.width);
    };
    const onMove = (e) => {
      if (!this.pointerActive || !this.running || this.paused) return;
      if (e.cancelable) e.preventDefault();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      this.player.setTargetX(mapX(clientX), this.width);
    };
    const onUp = () => {
      this.pointerActive = false;
    };

    this.canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('touchstart', onDown, { passive: true });
    this.canvas.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
  }

  _bindAutoPause() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.running && !this.paused) {
        this.setPaused(true);
        bus.emit('run:autopaused');
      }
    });
    window.addEventListener('blur', () => {
      if (this.running && !this.paused) {
        this.setPaused(true);
        bus.emit('run:autopaused');
      }
    });
  }

  async startStage(stageNum, playerState, runId = '') {
    await assets.loadAnchors();
    this.resize();

    this.stage = Math.max(1, Math.min(15, Number(stageNum) || 1));
    const chapterNum = Math.ceil(this.stage / 5);
    this.chapterCfg = IE_REGISTRY.getChapterSafe(chapterNum);
    const subStage = ((this.stage - 1) % 5) + 1;

    this.road.setChapter(this.chapterCfg);
    this.player.configure(playerState, this.width, this.height);
    this.weapons.reset();
    this.enemies.configure(this.chapterCfg, this.stage);
    this.boss.reset();

    this.meters = 0;
    this.targetMeters = Math.round((this.chapterCfg.targetMeters || 1350) * (0.75 + subStage * 0.1));
    this.roadCoins = 0;
    this.kills = 0;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.magnetTimer = 0;
    this.shakeMs = 0;
    this.floatingTexts = [];
    this.runId = runId;

    // Boss stages: Stage 5 (Boss 1), Stage 10 (Boss 2), Stage 14 (Boss 4 Cryo Plow), Stage 15 (Boss 3 Laser Crawler)
    if (this.stage === 14 && this.chapterCfg.midBossId) {
      this.bossId = this.chapterCfg.midBossId;
    } else if (subStage === 5) {
      this.bossId = this.chapterCfg.bossId;
    } else {
      this.bossId = null;
    }

    this.running = true;
    this.paused = false;
    this.lastTs = performance.now();
    bus.emit('run:start', { stage: this.stage, chapter: chapterNum });
    this._tick(this.lastTs);
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
    if (!this.paused && this.running) {
      this.lastTs = performance.now();
    }
  }

  stop() {
    this.running = false;
    this.paused = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  triggerNitro() {
    if (this.running && !this.paused) {
      return this.player.triggerNitro();
    }
    return false;
  }

  triggerUltimate() {
    if (!this.running || this.paused) return false;
    const ok = this.weapons.activateUltimate(this.player, this.enemies.enemies, this.boss, this.width, this.height);
    if (ok) {
      this.shakeMs = 260;
      bus.emit('commander:ult_fired', { commander: this.player.loadout?.commander?.id });
    }
    return ok;
  }

  _addFloatText(x, y, text, color = '#facc15') {
    this.floatingTexts.push({ x, y, text, color, life: 0.75 });
  }

  _finishRun(victory) {
    this.stop();
    const result = {
      runId: this.runId,
      stage: this.stage,
      victory,
      bossDefeated: this.bossDefeated,
      bossId: this.bossId,
      roadCoins: Math.max(victory ? (this.chapterCfg?.stageCoins || 24) : 0, Math.round(this.roadCoins)),
      meters: Math.round(this.meters),
      kills: this.kills
    };
    bus.emit('run:end', result);
    if (this.onRunEnd) this.onRunEnd(result);
  }

  _tick(ts) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame((t) => this._tick(t));

    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (!this.paused) {
      this._update(dt);
    }
    this._render();
  }

  _update(dt) {
    const speedMult = (this.player.loadout?.car?.stats?.speed || 1.0) * (this.player.nitroActive ? 1.55 : 1.0);
    const roadSpeedPx = 360 * speedMult;

    this.road.update(dt, roadSpeedPx);
    this.player.update(dt, this.width);

    if (!this.boss.active) {
      this.meters += 115 * speedMult * dt;
      if (this.meters >= this.targetMeters) {
        if (this.bossId && !this.bossSpawned) {
          this.bossSpawned = true;
          this.boss.spawn(this.bossId, this.chapterCfg?.hpScale || 1.0, this.width);
          bus.emit('boss:spawned', { boss: this.boss.bossCfg });
        } else if (!this.bossId) {
          this._finishRun(true);
          return;
        }
      }
    }

    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.shakeMs > 0) this.shakeMs = Math.max(0, this.shakeMs - dt * 1000);

    this.weapons.update(dt, this.player, this.enemies.enemies, this.boss, this.width, this.height, false);
    this.enemies.update(dt, this.width, this.height, this.boss.active, this.weapons, this.player, this.magnetTimer);
    this.boss.update(dt, this.width, this.weapons, this.player);

    this._handleCollisions();

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 48 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    if (this.onHudTick) {
      this.onHudTick({
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        nitro: this.player.nitro,
        maxNitro: this.player.maxNitro,
        nitroActive: this.player.nitroActive,
        ultProgress: this.weapons.getUltProgress(),
        ultReady: this.weapons.ultReady,
        roadCoins: Math.round(this.roadCoins),
        progress: Math.min(1, this.meters / Math.max(1, this.targetMeters)),
        stage: this.stage,
        bossActive: this.boss.active,
        bossName: this.boss.bossCfg,
        bossHp: this.boss.hp,
        bossMaxHp: this.boss.maxHp,
        bossEnrageSec: Math.ceil(this.boss.enrageTimer),
        bossEnraged: this.boss.enraged
      });
    }
  }

  _handleCollisions() {
    const pBox = this.player.getHitbox();

    // 1. Projectiles vs Enemies / Boss / Player
    for (const p of this.weapons.projectiles) {
      if (!p.active) continue;
      if (p.friendly) {
        // Check boss hit
        if (this.boss.active) {
          const bBox = this.boss.getHitbox();
          if (p.x >= bBox.x && p.x <= bBox.x + bBox.w && p.y >= bBox.y && p.y <= bBox.y + bBox.h) {
            p.active = false;
            this.boss.hp -= p.damage;
            this.boss.hitFlash = 0.06;
            audio.playHit();
            if (this.boss.hp <= 0) {
              this.boss.active = false;
              this.bossDefeated = true;
              this.roadCoins += 14;
              this.weapons.spawnExplosion(this.boss.x, this.boss.y, '#f59e0b', 36);
              audio.playExplosion(true);
              this.shakeMs = 380;
              bus.emit('boss:defeated', { bossId: this.bossId });
              this._finishRun(true);
              return;
            }
            continue;
          }
        }
        // Check enemy hit
        for (const e of this.enemies.enemies) {
          if (!e.active || e.isCivilian) continue;
          const half = e.size * 0.36;
          if (Math.abs(p.x - e.x) < half && Math.abs(p.y - e.y) < half) {
            p.active = false;
            e.hp -= p.damage;
            e.hitFlash = 0.06;
            audio.playHit();
            if (e.hp <= 0) {
              e.active = false;
              this.kills += 1;
              this.weapons.spawnExplosion(e.x, e.y, '#fb923c', 12);
              audio.playExplosion(e.typeKey === 'truck' || e.typeKey === 'heli');
              this.enemies.spawnCoinPickup(e.x, e.y, e.coins);
              this.enemies.maybeSpawnPowerup(e.x + 12, e.y - 8);
              bus.emit('enemy:killed', { type: e.typeKey });
            }
            break;
          }
        }
      } else {
        // Enemy bullet vs Player
        if (p.x >= pBox.x && p.x <= pBox.x + pBox.w && p.y >= pBox.y && p.y <= pBox.y + pBox.h) {
          p.active = false;
          this.player.takeDamage(p.damage);
          this.weapons.spawnExplosion(p.x, p.y, '#38bdf8', 6);
          this.shakeMs = 140;
          if (this.player.hp <= 0) {
            this.weapons.spawnExplosion(this.player.x, this.player.y, '#ef4444', 28);
            audio.playExplosion(true);
            this._finishRun(false);
            return;
          }
        }
      }
    }

    // 2. Enemy Body Collision vs Player
    for (const e of this.enemies.enemies) {
      if (!e.active) continue;
      const eBox = { x: e.x - e.size * 0.28, y: e.y - e.size * 0.34, w: e.size * 0.56, h: e.size * 0.68 };
      if (rectsOverlap(pBox, eBox)) {
        e.active = false;
        this.player.takeDamage(e.damage);
        this.weapons.spawnExplosion(e.x, e.y, '#ef4444', 14);
        audio.playExplosion(false);
        this.shakeMs = 200;
        if (this.player.hp <= 0) {
          this._finishRun(false);
          return;
        }
      }
    }

    // 3. Pickups vs Player
    for (const pk of this.enemies.pickups) {
      if (!pk.active) continue;
      if (Math.hypot(pk.x - this.player.x, pk.y - this.player.y) < 42) {
        pk.active = false;
        if (pk.kind === 'coin') {
          this.roadCoins += pk.value;
          audio.playCoin();
          this._addFloatText(pk.x, pk.y, `+${pk.value}`, '#facc15');
        } else if (pk.kind === 'repair') {
          this.player.heal(this.player.maxHp * 0.25);
          audio.playUpgrade();
          this._addFloatText(pk.x, pk.y, '+HP', '#4ade80');
        } else if (pk.kind === 'nitro') {
          this.player.nitro = Math.min(this.player.maxNitro, this.player.nitro + 45);
          audio.playUpgrade();
          this._addFloatText(pk.x, pk.y, '+NITRO', '#38bdf8');
        } else if (pk.kind === 'magnet') {
          this.magnetTimer = 7.0;
          audio.playUpgrade();
          this._addFloatText(pk.x, pk.y, 'MAGNET', '#c084fc');
        }
      }
    }
  }

  _render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeMs > 0) {
      const mag = (this.shakeMs / 250) * 6;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this.road.draw(ctx, this.width, this.height, this.player.nitroActive);
    this.enemies.draw(ctx, this.height);
    this.boss.draw(ctx);
    this.player.draw(ctx);
    this.weapons.draw(ctx);

    // Floating coin / pickup texts
    ctx.font = 'bold 15px system-ui';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}

/**
 * Lightweight Garage Live Firing Preview Renderer (Shows real 6-Layer Rig & Visual Evolution!)
 */
export class GaragePreviewRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.player = new PlayerController();
    this.weapons = new WeaponSystem();
    this.active = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.phase = 0;
  }

  async start(playerState) {
    await assets.loadAnchors();
    const w = 280;
    const h = 210;
    this.canvas.width = w;
    this.canvas.height = h;
    this.player.carSize = 94;
    this.player.primarySize = 52;
    this.player.sideSize = 38;
    this.player.droneSize = 36;
    this.player.configure(playerState, w, h);
    this.player.x = w * 0.5;
    this.player.targetX = w * 0.5;
    this.player.y = h * 0.68;
    this.weapons.reset();
    this.active = true;
    this.lastTs = performance.now();
    this._loop(this.lastTs);
  }

  refreshLoadout(playerState) {
    const w = this.canvas.width || 280;
    const h = this.canvas.height || 210;
    this.player.configure(playerState, w, h);
    this.player.x = w * 0.5;
    this.player.targetX = w * 0.5;
    this.player.y = h * 0.68;
  }

  stop() {
    this.active = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  _loop(ts) {
    if (!this.active) return;
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.phase += dt;

    const w = this.canvas.width;
    const h = this.canvas.height;
    // Gentle showroom sway so player sees synchronized 6-layer bankAngle!
    this.player.targetX = w * 0.5 + Math.sin(this.phase * 1.4) * 28;
    this.player.update(dt, w);
    this.weapons.update(dt, this.player, [], null, w, h, true);

    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.65, 16, w * 0.5, h * 0.5, 160);
    bg.addColorStop(0, 'rgba(30, 58, 138, 0.42)');
    bg.addColorStop(1, 'rgba(7, 12, 24, 0.92)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    this.player.draw(ctx);
    this.weapons.draw(ctx);
  }
}
