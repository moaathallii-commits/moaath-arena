/**
 * Infinite Evolution — World-Class 60fps Game Loop (v1.3.0)
 *  - Dynamic Action Camera (smooth horizontal pan ±12px + Nitro FOV zoom-out + Boss Bullet-Time Finisher!)
 *  - Roll-In Stage Intro (car roars onto highway from bottom while "استعد... انطلق!" flashes)
 *  - 3D Overhead Parallax Layer (highway steel bridges & clouds passing OVER vehicles!)
 *  - Tumbling Flaming Wrecks + Physics Coin Fountains + Commander Tactical Radio Comms
 *  - 3-Star Battle Rating + Interactive Holographic Target Practice in Garage Showroom!
 */
import { bus } from '../core/event_bus.js';
import { t } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { assets } from './asset_loader.js';
import { vfxAtlas } from './vfx_atlas.js';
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
    this.targetMeters = 3750;
    this.roadCoins = 0;
    this.nearMissCoins = 0;
    this.kills = 0;
    this.bossWarningFired = false;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.bossId = null;
    this.magnetTimer = 0;
    this.shakeMs = 0;
    this.hitStopMs = 0;
    this.tireTrailTimer = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.comboCommsFired = false;
    this.ultCommsFired = false;
    this.floatingTexts = [];
    this.runId = '';
    this.revivedOnce = false;
    this.availableInstantCharges = 0;
    this.usedInstantCharges = 0;

    // Cinematic Dynamic Camera & Roll-In / Bullet-Time Finisher
    this.camPanX = 0;
    this.camZoom = 1.0;
    this.introTimer = 0;
    this.finisherTimer = 0;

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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(540, Math.round(rect.height || window.innerHeight));
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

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
      this.player.setTargetX(this.dragAnchorCarX + deltaLogical * 1.28, this.width);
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
    vfxAtlas.init();
    await assets.loadAnchors();
    this.resize();

    this.stage = Math.max(1, Math.min(15, Number(stageNum) || 1));
    const chapterNum = Math.ceil(this.stage / 5);
    this.chapterCfg = IE_REGISTRY.getChapterSafe(chapterNum);
    const subStage = ((this.stage - 1) % 5) + 1;

    this.road.setChapter(this.chapterCfg);
    this.player.configure(playerState, this.width, this.height);
    // Start car slightly below bottom edge so it ROARS onto track during 0.85s Roll-In!
    this.player.y = this.height + 70;
    this.introTimer = 0.85;
    this.finisherTimer = 0;
    this.camPanX = 0;
    this.camZoom = 1.0;

    this.weapons.reset();
    this.enemies.configure(this.chapterCfg, this.stage);
    this.boss.reset();

    this.meters = 0;
    const isBossStage = subStage === 5 || this.stage === 14;
    const baseMeters = this.chapterCfg.targetMeters || 3750;
    // Stage 1 lasts ~34s so 30s Ultimate reaches 100% cleanly before stage clear!
    this.targetMeters = Math.round(isBossStage ? baseMeters * 0.78 : baseMeters * (0.94 + subStage * 0.04));

    this.roadCoins = 0;
    this.nearMissCoins = 0;
    this.kills = 0;
    this.bossWarningFired = false;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.magnetTimer = 0;
    this.shakeMs = 0;
    this.hitStopMs = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.comboCommsFired = false;
    this.ultCommsFired = false;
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
    audio.startCombatMusic(false);
    this.lastTs = performance.now();
    this._emitHud();
    bus.emit('run:start', { stage: this.stage, chapter: chapterNum, hasBoss: Boolean(this.bossId) });
    this._tick(this.lastTs);
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
    if (this.paused) audio.stopCombatMusic();
    else if (this.running) { audio.startCombatMusic(this.boss.active); this.lastTs = performance.now(); }
  }

  stop() {
    this.running = false;
    this.paused = false;
    audio.stopCombatMusic();
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  triggerNitro() {
    if (this.running && !this.paused && this.introTimer <= 0 && this.player.triggerNitro()) {
      audio.playNitro();
      return true;
    }
    return false;
  }

  triggerUltimate() {
    if (!this.running || this.paused) return false;
    const ok = this.weapons.activateUltimate(this.player, this.enemies.enemies, this.boss, this.width, this.height);
    if (ok) {
      this.shakeMs = 300;
      this.ultCommsFired = false;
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
    this._addFloatText(this.player.x, this.player.y - 46, t('floatUltReady'), '#38bdf8', false);
    return true;
  }

  applyRevive(shieldRatio = 0.5) {
    this.revivedOnce = true;
    this.player.revive(shieldRatio);
    for (const p of this.weapons.projectiles) if (p.active && !p.friendly) p.active = false;
    this.weapons.spawnExplosion(this.player.x, this.player.y, '#38bdf8', 20, true);
    audio.playUpgrade();
    this.setPaused(false);
  }

  declineRevive() { this._finishRun(false); }

  _emitComms(messageKey) {
    const cmd = this.player.loadout?.commander;
    if (!cmd) return;
    bus.emit('comms:show', { commander: cmd, text: t(messageKey) });
  }

  _handlePlayerDeath() {
    this.weapons.spawnExplosion(this.player.x, this.player.y, '#ef4444', 24, true);
    this.road.addScorchMark(this.player.x, this.player.y, 76);
    audio.playExplosion(true);
    if (!this.revivedOnce && this.onOfferRevive) {
      this.setPaused(true);
      this.onOfferRevive(this.runId);
    } else {
      this._finishRun(false);
    }
  }

  _bumpCombo(x, y) {
    this.combo = Math.min(10, this.combo + 1);
    this.comboTimer = 3.8;
    if (this.combo >= 3) {
      audio.playCombo(this.combo);
      if (this.combo === 5 && !this.comboCommsFired) {
        this.comboCommsFired = true;
        this._emitComms('commsComboHot');
      }
      if (this.combo % 3 === 0) {
        this.nearMissCoins += 2;
        this._addFloatText(x, y - 22, `${t('comboLabel')} x${this.combo}!`, '#facc15', false);
      }
    }
  }

  _addFloatText(x, y, text, color = '#facc15', forceLtr = false) {
    if (this.floatingTexts.length > 18) this.floatingTexts.shift();
    this.floatingTexts.push({ x, y, text, color, forceLtr, life: 0.85 });
  }

  _calcBattleStars(victory) {
    if (!victory) return 0;
    const hpRatio = this.player.hp / Math.max(1, this.player.maxHp);
    if (hpRatio >= 0.65 && (this.kills >= 10 || this.bossDefeated)) return 3;
    if (hpRatio >= 0.40) return 2;
    return 1;
  }

  _finishRun(victory) {
    this.stop();
    const result = {
      runId: this.runId, stage: this.stage, victory,
      stars: this._calcBattleStars(victory),
      bossDefeated: this.bossDefeated, bossId: this.bossId,
      roadCoins: Math.round(this.roadCoins),
      nearMissCoins: Math.round(this.nearMissCoins),
      usedInstantCharges: this.usedInstantCharges,
      meters: Math.round(this.meters), kills: this.kills
    };
    bus.emit('run:end', result);
    if (this.onRunEnd) this.onRunEnd(result);
  }

  _emitHud() {
    if (!this.onHudTick) return;
    this.onHudTick({
      hp: this.player.hp, maxHp: this.player.maxHp,
      openingShield: this.player.openingShield,
      lowHp: this.player.hp > 0 && (this.player.hp / Math.max(1, this.player.maxHp)) < 0.28,
      nitro: this.player.nitro, maxNitro: this.player.maxNitro, nitroActive: this.player.nitroActive,
      ultProgress: this.weapons.getUltProgress(), ultReady: this.weapons.ultReady,
      instantCharges: this.availableInstantCharges,
      roadCoins: Math.round(this.roadCoins + this.nearMissCoins),
      combo: this.combo,
      comboRatio: Math.max(0, this.comboTimer / 3.8),
      progress: Math.min(1, this.meters / Math.max(1, this.targetMeters)),
      hasBoss: Boolean(this.bossId),
      stage: this.stage,
      bossActive: this.boss.active, bossName: this.boss.bossCfg,
      bossHp: this.boss.hp, bossMaxHp: this.boss.maxHp,
      bossEnrageSec: Math.ceil(this.boss.enrageTimer), bossEnraged: this.boss.enraged
    });
  }

  _tick(ts) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame((t) => this._tick(t));
    const rawDt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (!this.paused) {
      if (this.hitStopMs > 0) {
        this.hitStopMs = Math.max(0, this.hitStopMs - rawDt * 1000);
      } else if (this.finisherTimer > 0) {
        // Boss Kill Slow-Motion Finisher (0.26x Bullet-Time!)
        this.finisherTimer -= rawDt;
        this._update(rawDt * 0.26, true);
        if (this.finisherTimer <= 0) {
          this._finishRun(true);
          return;
        }
      } else {
        this._update(rawDt, false);
      }
    }
    this._render();
  }

  _update(dt, inBulletTime = false) {
    const speedMult = Math.min(2.2, this.player.loadout?.car?.stats?.speed || 1.0) * (this.player.nitroActive ? 1.55 : 1.0);
    const roadSpeedPx = 390 * speedMult;

    this.road.update(dt, roadSpeedPx);

    // Dynamic Action Camera Pan & Nitro FOV Zoom
    const normalizedCarX = (this.player.x / Math.max(1, this.width)) - 0.5;
    const targetPanX = -normalizedCarX * 26;
    this.camPanX += (targetPanX - this.camPanX) * Math.min(1, 6.5 * dt);
    const targetZoom = inBulletTime ? 1.06 : (this.player.nitroActive ? 0.945 : 1.0);
    this.camZoom += (targetZoom - this.camZoom) * Math.min(1, 5.0 * dt);

    // Roll-In Stage Intro (0.85s)
    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt);
      const ease = 1 - Math.pow(this.introTimer / 0.85, 3);
      this.player.y = (this.height + 70) + (this.player.baseY - (this.height + 70)) * ease;
      this.player.exhaustPhase += dt * 36;
      this._emitHud();
      return;
    }

    this.player.update(dt, this.width);

    this.tireTrailTimer -= dt;
    if (this.tireTrailTimer <= 0 && (this.player.nitroActive || Math.abs(this.player.bankAngle) > 0.08)) {
      this.tireTrailTimer = 0.035;
      const [tL, tR] = this.player.getRearTireWorldPoints();
      this.road.addTireMark(tL.x, tR.x, tL.y, this.player.nitroActive);
    }
    if (this.player.hittingRailSide !== 0 && this.pointerActive) {
      const sx = this.player.x + this.player.hittingRailSide * (this.player.carSize * 0.25);
      this.weapons.spawnSparks(sx, this.player.y, '#fde047', 2);
      audio.playGuardrailScrape();
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    if (!this.boss.active && !inBulletTime) {
      this.meters += 112 * speedMult * dt;
      if (this.bossId && !this.bossWarningFired && this.meters >= this.targetMeters * 0.88) {
        this.bossWarningFired = true;
        audio.playBossWarning();
        this._emitComms('commsBossAlert');
        bus.emit('boss:warning', { boss: IE_REGISTRY.getBossSafe(this.bossId) });
      }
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

    if (this.magnetTimer > 0) {
      this.magnetTimer = Math.max(0, this.magnetTimer - dt);
      this.player.magnetVisualTimer = this.magnetTimer;
    }
    if (this.shakeMs > 0) this.shakeMs = Math.max(0, this.shakeMs - dt * 1000);

    const prevUltReady = this.weapons.ultReady;
    this.weapons.update(dt, this.player, this.enemies.enemies, this.boss, this.width, this.height, false);
    if (!prevUltReady && this.weapons.ultReady && !this.ultCommsFired) {
      this.ultCommsFired = true;
      this._emitComms('commsUltReady');
    }

    this.enemies.update(
      dt, this.width, this.height, this.boss.active || inBulletTime,
      this.weapons, this.player, this.magnetTimer,
      (nx, ny) => {
        this.nearMissCoins += 2;
        this._bumpCombo(nx, ny);
        audio.playNearMiss();
        this.weapons.spawnSparks(nx, ny, '#38bdf8', 7);
        this._addFloatText(nx, ny, t('nearMissBonus'), '#38bdf8', false);
      },
      (wx, wy) => {
        this.weapons.spawnExplosion(wx, wy, '#fb923c', 8, false);
        this.road.addScorchMark(wx, wy, 48);
      }
    );
    this.boss.update(dt, this.width, this.weapons, this.player);

    if (!inBulletTime) this._handleCollisions();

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
            this.weapons.spawnSparks(p.x, p.y, p.color, 3);
            this.weapons.spawnDamageNum(p.x, p.y, dmg, bossArmorMult > 1);
            audio.playHit();
            if (this.boss.hp <= 0) {
              this.boss.active = false;
              this.bossDefeated = true;
              this.roadCoins += 18;
              this.weapons.spawnExplosion(this.boss.x, this.boss.y, '#f59e0b', 42, true);
              this.road.addScorchMark(this.boss.x, this.boss.y, 130);
              this.enemies.spawnCoinFountain(this.boss.x, this.boss.y, 12);
              audio.playExplosion(true);
              this.shakeMs = 460;
              this.finisherTimer = 0.72; // Epic Bullet-Time Boss Finisher!
              bus.emit('boss:defeated', { bossId: this.bossId });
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
              p.active = false;
              this.weapons.spawnSparks(p.x, p.y, '#94a3b8', 3);
              audio.playRicochet();
              break;
            }
            if ((p.pierce || 1) <= 1) p.active = false; else p.pierce -= 1;
            const dmg = e.isArmored ? p.damage * bossArmorMult : p.damage;
            e.hp -= dmg;
            e.hitFlash = 0.055;
            this.weapons.spawnSparks(p.x, p.y, p.color, 3);
            if (e.hp <= 0) {
              e.active = false;
              this.kills += 1;
              this._bumpCombo(e.x, e.y);
              const isBig = e.typeKey === 'truck' || e.typeKey === 'heli' || e.isLootCarrier;
              this.weapons.spawnExplosion(e.x, e.y, e.isLootCarrier ? '#facc15' : '#fb923c', isBig ? 22 : 12, isBig);
              this.enemies.spawnWreck(e);
              if (!e.airborne) this.road.addScorchMark(e.x, e.y, isBig ? 74 : 46);
              audio.playExplosion(isBig);
              if (isBig) { this.hitStopMs = 22; this.shakeMs = 150; }
              if (e.isLootCarrier) {
                this.enemies.spawnLootCrate(e.x, e.y);
              } else {
                this.enemies.spawnCoinFountain(e.x, e.y, e.coins);
                this.enemies.maybeSpawnPowerup(e.x + 12, e.y - 8);
              }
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
          audio.playShieldImpact();
          this.weapons.spawnExplosion(p.x, p.y, '#38bdf8', 6, false);
          this.shakeMs = 150;
          if (this.player.hp <= 0) { this._handlePlayerDeath(); return; }
        }
      }
    }

    for (const e of this.enemies.enemies) {
      if (!e.active) continue;
      const eBox = { x: e.x - e.size * 0.28, y: e.y - e.size * 0.34, w: e.size * 0.56, h: e.size * 0.68 };
      if (rectsOverlap(pBox, eBox)) {
        e.active = false;
        this.player.takeDamage(e.damage);
        audio.playShieldImpact();
        this.weapons.spawnExplosion(e.x, e.y, '#ef4444', 14, true);
        if (!e.airborne) this.road.addScorchMark(e.x, e.y, 58);
        audio.playExplosion(false);
        this.shakeMs = 210;
        if (this.player.hp <= 0) { this._handlePlayerDeath(); return; }
      }
    }

    for (const pk of this.enemies.pickups) {
      if (!pk.active) continue;
      if (Math.hypot(pk.x - this.player.x, pk.y - this.player.y) < 48) {
        pk.active = false;
        if (pk.kind === 'coin') {
          this.roadCoins += pk.value;
          audio.playCoin();
          this._addFloatText(pk.x, pk.y, `+${pk.value}`, '#facc15', true);
        } else if (pk.kind === 'crate') {
          this.roadCoins += pk.value;
          this.player.heal(this.player.maxHp * 0.22);
          audio.playCrateOpen();
          this.weapons.spawnSparks(pk.x, pk.y, '#facc15', 14);
          this._addFloatText(pk.x, pk.y, t('floatCrate'), '#facc15', false);
        } else if (pk.kind === 'repair') {
          this.player.heal(this.player.maxHp * 0.25);
          audio.playUpgrade();
          this._addFloatText(pk.x, pk.y, t('floatRepair'), '#4ade80', false);
        } else if (pk.kind === 'nitro') {
          this.player.nitro = Math.min(this.player.maxNitro, this.player.nitro + 45);
          audio.playUpgrade();
          this._addFloatText(pk.x, pk.y, t('floatNitro'), '#38bdf8', false);
        } else if (pk.kind === 'magnet') {
          this.magnetTimer = 7.5;
          this.player.magnetVisualTimer = 7.5;
          audio.playUpgrade();
          this._addFloatText(pk.x, pk.y, t('floatMagnet'), '#c084fc', false);
        }
      }
    }
  }

  _render() {
    const ctx = this.ctx;
    ctx.fillStyle = '#060a14';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    // Apply Dynamic Camera Zoom + Smooth Horizontal Parallax Pan + Impact Shake!
    const cx = this.width * 0.5;
    const cy = this.height * 0.52;
    ctx.translate(cx + this.camPanX, cy);
    ctx.scale(this.camZoom, this.camZoom);
    if (this.shakeMs > 0) {
      const mag = (this.shakeMs / 280) * 6.5;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    ctx.translate(-cx, -cy);

    this.road.draw(ctx, this.width, this.height, this.player.nitroActive, this.player.timeDilationTimer > 0);
    this.enemies.draw(ctx, this.height);
    this.boss.draw(ctx);
    this.player.draw(ctx);
    this.weapons.draw(ctx);
    // 3D OVERHEAD PARALLAX LAYER (Gantries & Cloud Shadows sweep OVER cars!)
    this.road.drawOverhead(ctx, this.width, this.height, this.player.nitroActive);

    ctx.font = '900 15px system-ui';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.direction = ft.forceLtr ? 'ltr' : document.documentElement.dir || 'rtl';
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.88)';
      ctx.lineWidth = 3.2;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
    ctx.restore();
  }
}

/**
 * Live Hangar Showroom & Interactive Garage Target-Practice Renderer!
 * In Garage mode (fireEnabled=true), holographic target drones spawn at the top
 * and get visibly blasted and exploded by whichever weapon you preview!
 */
export class GaragePreviewRenderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.player = new PlayerController();
    this.weapons = new WeaponSystem();
    this.active = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.phase = 0;
    this.previewOverrides = null;
    this.fireEnabled = options.fireEnabled !== false;
    this.w = options.width || 320;
    this.h = options.height || 168;
    this.holoTargets = [];
  }

  _resetHoloTargets() {
    this.holoTargets = [
      { x: this.w * 0.28, y: 34, hp: 90, maxHp: 90, hit: 0, respawn: 0 },
      { x: this.w * 0.50, y: 28, hp: 110, maxHp: 110, hit: 0, respawn: 0 },
      { x: this.w * 0.72, y: 34, hp: 90, maxHp: 90, hit: 0, respawn: 0 }
    ];
  }

  async start(playerState, previewOverrides = null) {
    vfxAtlas.init();
    await assets.loadAnchors();
    this.previewOverrides = previewOverrides;
    if (this.canvas.width !== this.w || this.canvas.height !== this.h) {
      this.canvas.width = this.w;
      this.canvas.height = this.h;
    }
    this.player.carSize = this.fireEnabled ? 86 : 112;
    this.player.primarySize = this.fireEnabled ? 46 : 62;
    this.player.droneSize = this.fireEnabled ? 34 : 42;
    this.player.configure(playerState, this.w, this.h, this.previewOverrides, true);
    this.player.x = this.w * 0.5;
    this.player.targetX = this.w * 0.5;
    this.player.baseY = this.h * (this.fireEnabled ? 0.70 : 0.56);
    this.player.y = this.player.baseY;
    this.weapons.reset();
    if (this.fireEnabled) this._resetHoloTargets();
    if (!this.active) {
      this.active = true;
      this.lastTs = performance.now();
      this._loop(this.lastTs);
    }
  }

  updateLoadout(playerState, previewOverrides = null) {
    this.previewOverrides = previewOverrides;
    const curX = this.player.x;
    this.player.configure(playerState, this.w, this.h, this.previewOverrides, true);
    this.player.x = curX || this.w * 0.5;
    this.player.baseY = this.h * (this.fireEnabled ? 0.70 : 0.56);
    this.player.y = this.player.baseY;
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

    const w = this.w, h = this.h;
    this.player.targetX = w * 0.5 + Math.sin(this.phase * (this.fireEnabled ? 1.45 : 0.9)) * (this.fireEnabled ? 46 : 12);
    this.player.update(dt, w);

    if (this.fireEnabled) {
      this.weapons.update(dt, this.player, [], null, w, h, true);
      // Holographic Target Practice collision!
      for (const tg of this.holoTargets) {
        if (tg.respawn > 0) {
          tg.respawn -= dt;
          if (tg.respawn <= 0) tg.hp = tg.maxHp;
          continue;
        }
        if (tg.hit > 0) tg.hit -= dt;
        for (const p of this.weapons.projectiles) {
          if (!p.active || !p.friendly) continue;
          if (Math.abs(p.x - tg.x) < 20 && Math.abs(p.y - tg.y) < 16) {
            p.active = false;
            tg.hp -= Math.max(12, Math.min(45, p.damage));
            tg.hit = 0.08;
            this.weapons.spawnSparks(p.x, p.y, p.color, 3);
            if (tg.hp <= 0) {
              this.weapons.spawnExplosion(tg.x, tg.y, p.color || '#38bdf8', 10, false);
              tg.respawn = 1.4;
              break;
            }
          }
        }
      }
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.64, 14, w * 0.5, h * 0.54, w * 0.58);
    bg.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    bg.addColorStop(0.55, 'rgba(15, 23, 42, 0.85)');
    bg.addColorStop(1, 'rgba(5, 9, 20, 0.96)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(w * 0.5, this.player.y + 18, 72, 20, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -this.phase * 28;
    ctx.beginPath(); ctx.ellipse(w * 0.5, this.player.y + 18, 86, 25, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Draw Holographic Practice Targets in Garage!
    if (this.fireEnabled) {
      for (const tg of this.holoTargets) {
        if (tg.respawn > 0) continue;
        ctx.save();
        ctx.translate(tg.x, tg.y + Math.sin(this.phase * 4 + tg.x) * 3);
        ctx.strokeStyle = tg.hit > 0 ? '#ffffff' : 'rgba(56, 189, 248, 0.85)';
        ctx.fillStyle = tg.hit > 0 ? 'rgba(255,255,255,0.4)' : 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-8, 0); ctx.moveTo(8, 0); ctx.lineTo(16, 0); ctx.stroke();
        // Tiny HP bar
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(-13, -18, 26, 3);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(-13, -18, 26 * Math.max(0, tg.hp / tg.maxHp), 3);
        ctx.restore();
      }
    }

    this.player.draw(ctx);
    if (this.fireEnabled) this.weapons.draw(ctx);
  }
}
