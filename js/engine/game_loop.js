/**
 * Infinite Evolution — Core 60fps Game Loop (Phase 2 Polished Edition)
 * Video 1 Fixes Included:
 *  - Zero stale frame flash: clearFrame() runs immediately before stage start
 *  - Pro Relative Drag (1.25x sensitivity) so thumb never blocks car or bullets
 *  - 35-42s thrilling stage pacing so Commander Ultimate charges to 100%
 *  - 5-Second Revive opportunity once per run + 75% Fair Consolation
 *  - Instant Charge button integration + Hit-Stop 25ms + Civilian ricochet & Near Miss
 */
import { bus } from '../core/event_bus.js';
import { t } from '../config/i18n.js';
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

    this.stage = 1;
    this.chapterCfg = null;
    this.meters = 0;
    this.targetMeters = 4200;
    this.roadCoins = 0;
    this.nearMissCoins = 0;
    this.kills = 0;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.bossId = null;
    this.magnetTimer = 0;
    this.shakeMs = 0;
    this.hitStopMs = 0;
    this.tireTrailTimer = 0;
    this.floatingTexts = [];
    this.runId = '';
    this.revivedOnce = false;
    this.availableInstantCharges = 0;
    this.usedInstantCharges = 0;

    // Pro Relative Drag state (thumb never obscures the vehicle!)
    this.pointerActive = false;
    this.dragAnchorClientX = 0;
    this.dragAnchorCarX = 0;

    this.onHudTick = null;
    this.onRunEnd = null;
    this.onOfferRevive = null;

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

  /**
   * Fixes Video 1 Bug: wipes any stale previous-run canvas frame instantly!
   */
  clearFrame() {
    this.stop();
    this.resize();
    this.ctx.fillStyle = '#070c18';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  _bindInputs() {
    const getClientX = (e) => (e.touches && e.touches.length ? e.touches[0].clientX : e.clientX);
    const onDown = (e) => {
      if (!this.running || this.paused) return;
      audio.unlock();
      this.pointerActive = true;
      this.dragAnchorClientX = getClientX(e);
      this.dragAnchorCarX = this.player.targetX;
    };
    const onMove = (e) => {
      if (!this.pointerActive || !this.running || this.paused) return;
      if (e.cancelable) e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const deltaLogical = ((getClientX(e) - this.dragAnchorClientX) / Math.max(1, rect.width)) * this.width;
      // 1.25x relative steering sensitivity: comfortable thumb steering below the car
      this.player.setTargetX(this.dragAnchorCarX + deltaLogical * 1.25, this.width);
    };
    const onUp = () => { this.pointerActive = false; };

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
    // Calibrated for thrilling 35–42s stage duration (guarantees 100% Ultimate charge!)
    this.targetMeters = Math.round((this.chapterCfg.targetMeters || 4200) * (0.88 + subStage * 0.05));
    this.roadCoins = 0;
    this.nearMissCoins = 0;
    this.kills = 0;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.magnetTimer = 0;
    this.shakeMs = 0;
    this.hitStopMs = 0;
    this.tireTrailTimer = 0;
    this.floatingTexts = [];
    this.runId = runId;
    this.revivedOnce = false;
    this.availableInstantCharges = Math.max(0, Number(playerState?.instantCharges || 0));
    this.usedInstantCharges = 0;

    if (this.stage === 14 && this.chapterCfg.midBossId) this.bossId = this.chapterCfg.midBossId;
    else if (subStage === 5) this.bossId = this.chapterCfg.bossId;
    else this.bossId = null;

    this.running = true;
    this.paused = false;
    audio.startEngine();
    this.lastTs = performance.now();
    this._emitHud();
    bus.emit('run:start', { stage: this.stage, chapter: chapterNum });
    this._tick(this.lastTs);
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
    if (this.paused) audio.stopEngine();
    else if (this.running) { audio.startEngine(); this.lastTs = performance.now(); }
  }

  stop() {
    this.running = false;
    this.paused = false;
    audio.stopEngine();
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  triggerNitro() {
    if (this.running && !this.paused && this.player.triggerNitro()) {
      audio.playNitro();
      return true;
    }
    return false;
  }

  triggerUltimate() {
    if (!this.running || this.paused) return false;
    const ok = this.weapons.activateUltimate(this.player, this.enemies.enemies, this.boss, this.width, this.height);
    if (ok) {
      this.shakeMs = 280;
      bus.emit('commander:ult_fired', { commander: this.player.loadout?.commander?.id });
    }
    return ok;
  }

  useInstantCharge() {
    if (!this.running || this.paused) return false;
    if (this.weapons.ultReady || this.availableInstantCharges <= 0) return false;
    this.availableInstantCharges -= 1;
    this.usedInstantCharges += 1;
    this.weapons.instantChargeUlt();
    audio.playUpgrade();
    this._addFloatText(this.player.x, this.player.y - 46, 'ULT 100%!', '#38bdf8');
    return true;
  }

  /**
   * Called after player accepts 5s Revive (Ad or 30 Coins)
   */
  applyRevive(shieldRatio = 0.5) {
    this.revivedOnce = true;
    this.player.revive(shieldRatio);
    for (const p of this.weapons.projectiles) if (p.active && !p.friendly) p.active = false;
    this.weapons.spawnExplosion(this.player.x, this.player.y, '#38bdf8', 24, true);
    audio.playUpgrade();
    this.setPaused(false);
  }

  declineRevive() {
    this._finishRun(false);
  }

  _handlePlayerDeath() {
    this.weapons.spawnExplosion(this.player.x, this.player.y, '#ef4444', 28, true);
    audio.playExplosion(true);
    if (!this.revivedOnce && this.onOfferRevive) {
      this.setPaused(true);
      this.onOfferRevive(this.runId);
    } else {
      this._finishRun(false);
    }
  }

  _addFloatText(x, y, text, color = '#facc15') {
    this.floatingTexts.push({ x, y, text, color, life: 0.85 });
  }

  _finishRun(victory) {
    this.stop();
    const result = {
      runId: this.runId,
      stage: this.stage,
      victory,
      bossDefeated: this.bossDefeated,
      bossId: this.bossId,
      roadCoins: Math.round(this.roadCoins),
      nearMissCoins: Math.round(this.nearMissCoins),
      usedInstantCharges: this.usedInstantCharges,
      meters: Math.round(this.meters),
      kills: this.kills
    };
    bus.emit('run:end', result);
    if (this.onRunEnd) this.onRunEnd(result);
  }

  _emitHud() {
    if (!this.onHudTick) return;
    this.onHudTick({
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      openingShield: this.player.openingShield,
      nitro: this.player.nitro,
      maxNitro: this.player.maxNitro,
      nitroActive: this.player.nitroActive,
      ultProgress: this.weapons.getUltProgress(),
      ultReady: this.weapons.ultReady,
      instantCharges: this.availableInstantCharges,
      roadCoins: Math.round(this.roadCoins + this.nearMissCoins),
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

  _tick(ts) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame((t) => this._tick(t));
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (!this.paused) {
      if (this.hitStopMs > 0) {
        this.hitStopMs = Math.max(0, this.hitStopMs - dt * 1000);
      } else {
        this._update(dt);
      }
    }
    this._render();
  }

  _update(dt) {
    const speedMult = Math.min(2.2, this.player.loadout?.car?.stats?.speed || 1.0) * (this.player.nitroActive ? 1.55 : 1.0);
    const roadSpeedPx = 370 * speedMult;

    this.road.update(dt, roadSpeedPx);
    this.player.update(dt, this.width);
    audio.updateEngine(this.player.nitroActive, speedMult);
    this.tireTrailTimer -= dt;
    if (this.tireTrailTimer <= 0 && (this.player.nitroActive || Math.abs(this.player.bankAngle) > 0.08)) {
      this.tireTrailTimer = 0.032;
      const [tL, tR] = this.player.getRearTireWorldPoints();
      this.road.addTireMark(tL.x, tR.x, tL.y, this.player.nitroActive);
    }
    if (this.player.hittingRailSide !== 0 && this.pointerActive) {
      const sx = this.player.x + this.player.hittingRailSide * (this.player.carSize * 0.25);
      this.weapons.spawnSparks(sx, this.player.y, '#fde047', 2);
      audio.playGuardrailScrape();
    }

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
    this.enemies.update(dt, this.width, this.height, this.boss.active, this.weapons, this.player, this.magnetTimer, (nx, ny) => {
      // Near Miss Bonus!
      this.nearMissCoins += 2;
      audio.playNearMiss();
      this.weapons.spawnSparks(nx, ny, '#38bdf8', 8);
      this._addFloatText(nx, ny, t('nearMissBonus'), '#38bdf8');
    });
    this.boss.update(dt, this.width, this.weapons, this.player);

    this._handleCollisions();

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 50 * dt; ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    this._emitHud();
  }

  _handleCollisions() {
    const pBox = this.player.getHitbox();
    const cmd = this.player.loadout?.commander;
    const bossArmorMult = cmd?.passive?.bossArmorDmgMult || 1.0;

    // 1. Projectiles vs Boss / Enemies / Civilians / Player
    for (const p of this.weapons.projectiles) {
      if (!p.active) continue;
      if (p.friendly) {
        if (this.boss.active) {
          const bBox = this.boss.getHitbox();
          if (p.x >= bBox.x && p.x <= bBox.x + bBox.w && p.y >= bBox.y && p.y <= bBox.y + bBox.h) {
            if ((p.pierce || 1) <= 1) p.active = false; else p.pierce -= 1;
            const dmg = p.damage * bossArmorMult;
            this.boss.hp -= dmg;
            this.boss.hitFlash = 0.05;
            this.weapons.spawnSparks(p.x, p.y, p.color, 4);
            this.weapons.spawnDamageNum(p.x, p.y, dmg, bossArmorMult > 1);
            audio.playHit();
            if (this.boss.hp <= 0) {
              this.boss.active = false;
              this.bossDefeated = true;
              this.roadCoins += 18;
              this.weapons.spawnExplosion(this.boss.x, this.boss.y, '#f59e0b', 44, true);
              audio.playExplosion(true);
              this.shakeMs = 420;
              this.hitStopMs = 35;
              bus.emit('boss:defeated', { bossId: this.bossId });
              this._finishRun(true);
              return;
            }
            continue;
          }
        }
        for (const e of this.enemies.enemies) {
          if (!e.active) continue;
          const half = e.size * 0.36;
          if (Math.abs(p.x - e.x) < half && Math.abs(p.y - e.y) < half) {
            if (e.isCivilian) {
              // Video 1 Fix: Clean ricochet spark on civilian vehicle instead of silent ghost pass-through!
              p.active = false;
              this.weapons.spawnSparks(p.x, p.y, '#94a3b8', 4);
              audio.playRicochet();
              break;
            }
            if ((p.pierce || 1) <= 1) p.active = false; else p.pierce -= 1;
            const dmg = e.isArmored ? p.damage * bossArmorMult : p.damage;
            e.hp -= dmg;
            e.hitFlash = 0.055;
            this.weapons.spawnSparks(p.x, p.y, p.color, 4);
            if (e.hp <= 0) {
              e.active = false;
              this.kills += 1;
              const isBig = e.typeKey === 'truck' || e.typeKey === 'heli';
              this.weapons.spawnExplosion(e.x, e.y, '#fb923c', isBig ? 22 : 12, isBig);
              audio.playExplosion(isBig);
              if (isBig) { this.hitStopMs = 25; this.shakeMs = 150; }
              this.enemies.spawnCoinPickup(e.x, e.y, e.coins);
              this.enemies.maybeSpawnPowerup(e.x + 12, e.y - 8);
              bus.emit('enemy:killed', { type: e.typeKey });
            } else {
              audio.playHit();
            }
            break;
          }
        }
      } else {
        if (p.x >= pBox.x && p.x <= pBox.x + pBox.w && p.y >= pBox.y && p.y <= pBox.y + pBox.h) {
          p.active = false;
          this.player.takeDamage(p.damage);
          this.weapons.spawnExplosion(p.x, p.y, '#38bdf8', 7);
          this.shakeMs = 150;
          if (this.player.hp <= 0) { this._handlePlayerDeath(); return; }
        }
      }
    }

    // 2. Enemy Body vs Player
    for (const e of this.enemies.enemies) {
      if (!e.active) continue;
      const eBox = { x: e.x - e.size * 0.28, y: e.y - e.size * 0.34, w: e.size * 0.56, h: e.size * 0.68 };
      if (rectsOverlap(pBox, eBox)) {
        e.active = false;
        this.player.takeDamage(e.damage);
        this.weapons.spawnExplosion(e.x, e.y, '#ef4444', 15, true);
        audio.playExplosion(false);
        this.shakeMs = 210;
        if (this.player.hp <= 0) { this._handlePlayerDeath(); return; }
      }
    }

    // 3. Pickups vs Player
    for (const pk of this.enemies.pickups) {
      if (!pk.active) continue;
      if (Math.hypot(pk.x - this.player.x, pk.y - this.player.y) < 44) {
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
          this.magnetTimer = 7.5;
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
      const mag = (this.shakeMs / 260) * 6.5;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this.road.draw(ctx, this.width, this.height, this.player.nitroActive, this.player.timeDilationTimer > 0);
    this.enemies.draw(ctx, this.height);
    this.boss.draw(ctx);
    this.player.draw(ctx);
    this.weapons.draw(ctx);

    ctx.font = 'bold 15px system-ui';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}

/**
 * Persistent Garage Live Preview Renderer (Video 2 Fix: NEVER blinks/restarts when switching slots!)
 * Supports live previewing of LOCKED VIP/Legendary weapons & cars!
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
    this.previewOverrides = null;
  }

  async start(playerState, previewOverrides = null) {
    await assets.loadAnchors();
    this.previewOverrides = previewOverrides;
    const w = 320;
    const h = 205;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.player.carSize = 94;
    this.player.primarySize = 52;
    this.player.droneSize = 36;
    this.player.configure(playerState, w, h, this.previewOverrides);
    this.player.x = w * 0.5;
    this.player.targetX = w * 0.5;
    this.player.y = h * 0.69;
    this.weapons.reset();
    if (!this.active) {
      this.active = true;
      this.lastTs = performance.now();
      this._loop(this.lastTs);
    }
  }

  updateLoadout(playerState, previewOverrides = null) {
    this.previewOverrides = previewOverrides;
    const w = this.canvas.width || 320;
    const h = this.canvas.height || 205;
    const curX = this.player.x;
    this.player.configure(playerState, w, h, this.previewOverrides);
    this.player.x = curX || w * 0.5;
    this.player.y = h * 0.69;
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
    this.player.targetX = w * 0.5 + Math.sin(this.phase * 1.45) * 32;
    this.player.update(dt, w);
    this.weapons.update(dt, this.player, [], null, w, h, true);

    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.66, 18, w * 0.5, h * 0.5, 185);
    bg.addColorStop(0, 'rgba(30, 64, 175, 0.38)');
    bg.addColorStop(1, 'rgba(7, 12, 24, 0.94)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    this.player.draw(ctx);
    this.weapons.draw(ctx);
  }
}
