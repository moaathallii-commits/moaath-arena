/**
 * Infinite Evolution — In-Game Drawn HUD, Pause Overlay & Result Modal
 * Uses exact HUD assets from assets/ui/hud/ and assets/ui/frames/frame_modal_result.webp.
 */
import { t, localizeName } from '../config/i18n.js';

export class HudUI {
  constructor(gameLoop, handlers = {}) {
    this.game = gameLoop;
    this.handlers = handlers;

    this.elHud = document.getElementById('hud-layer');
    this.elHpFill = document.getElementById('hud-hp-fill');
    this.elHpText = document.getElementById('hud-hp-text');
    this.elStageProg = document.getElementById('hud-stage-prog');
    this.elStageText = document.getElementById('hud-stage-text');
    this.elCoinsText = document.getElementById('hud-coins-text');
    this.elBossWrap = document.getElementById('hud-boss-wrap');
    this.elBossName = document.getElementById('hud-boss-name');
    this.elBossFill = document.getElementById('hud-boss-fill');
    this.elBossTimer = document.getElementById('hud-boss-timer');
    this.elNitroFill = document.getElementById('hud-nitro-fill');
    this.elNitroBtn = document.getElementById('btn-hud-nitro');
    this.elUltBtn = document.getElementById('btn-hud-ult');
    this.elUltImg = document.getElementById('hud-ult-img');
    this.elUltPct = document.getElementById('hud-ult-pct');
    this.elPauseBtn = document.getElementById('btn-hud-pause');
    this.elPauseModal = document.getElementById('modal-pause');
    this.elResultModal = document.getElementById('modal-result');

    this._bindEvents();
  }

  _bindEvents() {
    this.elNitroBtn?.addEventListener('click', () => this.game.triggerNitro());
    this.elUltBtn?.addEventListener('click', () => this.game.triggerUltimate());
    this.elPauseBtn?.addEventListener('click', () => this.showPause(true));

    document.getElementById('btn-resume-run')?.addEventListener('click', () => this.showPause(false));
    document.getElementById('btn-exit-run')?.addEventListener('click', () => {
      this.showPause(false);
      this.game.stop();
      this.hide();
      this.handlers.onExitToHome?.();
    });
  }

  show() {
    this.elHud?.classList.remove('hidden');
    this.elResultModal?.classList.add('hidden');
    this.elPauseModal?.classList.add('hidden');
  }

  hide() {
    this.elHud?.classList.add('hidden');
    this.elResultModal?.classList.add('hidden');
    this.elPauseModal?.classList.add('hidden');
  }

  showPause(flag) {
    this.game.setPaused(flag);
    if (flag) this.elPauseModal?.classList.remove('hidden');
    else this.elPauseModal?.classList.add('hidden');
  }

  update(snap) {
    if (!snap) return;
    const hpPct = Math.max(0, Math.min(100, (snap.hp / Math.max(1, snap.maxHp)) * 100));
    if (this.elHpFill) this.elHpFill.style.width = `${hpPct.toFixed(1)}%`;
    if (this.elHpText) this.elHpText.textContent = `${Math.ceil(snap.hp)}/${snap.maxHp}`;

    if (this.elStageProg) this.elStageProg.style.width = `${(snap.progress * 100).toFixed(1)}%`;
    if (this.elStageText) this.elStageText.textContent = `${t('stageLabel')} ${snap.stage}`;
    if (this.elCoinsText) this.elCoinsText.textContent = String(snap.roadCoins);

    // Boss HP Bar
    if (snap.bossActive && snap.bossName) {
      this.elBossWrap?.classList.remove('hidden');
      if (this.elBossName) this.elBossName.textContent = localizeName(snap.bossName);
      const bPct = Math.max(0, Math.min(100, (snap.bossHp / Math.max(1, snap.bossMaxHp)) * 100));
      if (this.elBossFill) this.elBossFill.style.width = `${bPct.toFixed(1)}%`;
      if (this.elBossTimer) {
        this.elBossTimer.textContent = snap.bossEnraged ? t('bossEnrage') : `${snap.bossEnrageSec}s`;
        this.elBossTimer.classList.toggle('enraged', Boolean(snap.bossEnraged));
      }
    } else {
      this.elBossWrap?.classList.add('hidden');
    }

    // Nitro Gauge
    const nPct = Math.max(0, Math.min(100, (snap.nitro / Math.max(1, snap.maxNitro)) * 100));
    if (this.elNitroFill) this.elNitroFill.style.height = `${nPct.toFixed(1)}%`;
    this.elNitroBtn?.classList.toggle('ready', snap.nitro >= 25 && !snap.nitroActive);
    this.elNitroBtn?.classList.toggle('active', Boolean(snap.nitroActive));

    // Ultimate Ring (Charge vs Ready asset swap!)
    if (this.elUltImg) {
      const wantSrc = snap.ultReady
        ? 'assets/ui/hud/hud_ult_ring_ready.webp'
        : 'assets/ui/hud/hud_ult_ring_charge.webp';
      if (!this.elUltImg.src.endsWith(wantSrc)) this.elUltImg.src = wantSrc;
    }
    if (this.elUltPct) {
      this.elUltPct.textContent = snap.ultReady ? 'ULT!' : `${Math.floor(snap.ultProgress * 100)}%`;
    }
    this.elUltBtn?.classList.toggle('ready', Boolean(snap.ultReady));
  }

  showResult(runRes, serverRes) {
    if (!this.elResultModal) return;
    const victory = Boolean(runRes.victory);
    const titleEl = document.getElementById('result-title');
    const detailsEl = document.getElementById('result-details');
    const nextBtn = document.getElementById('btn-result-next');
    const homeBtn = document.getElementById('btn-result-home');

    if (titleEl) {
      titleEl.textContent = victory ? t('victory') : t('defeat');
      titleEl.className = `result-title ${victory ? 'win' : 'lose'}`;
    }

    const awarded = serverRes?.stageCoinsAwarded ?? runRes.roadCoins;
    const bossBonus = serverRes?.firstBossBonus ?? 0;
    const total = serverRes?.totalEarned ?? (awarded + bossBonus);

    if (detailsEl) {
      detailsEl.innerHTML = `
        <div class="res-row">
          <span>${victory ? t('roadCoins') : t('fairConsolation')}</span>
          <strong class="gold">+${awarded} ${t('coinUnit')}</strong>
        </div>
        ${bossBonus > 0 ? `
        <div class="res-row bonus">
          <span>${t('firstBossBonus')}</span>
          <strong class="cyan">+${bossBonus} ${t('coinUnit')}</strong>
        </div>` : ''}
        <div class="res-row total">
          <span>${t('totalReward')}</span>
          <strong class="gold">+${total} ${t('coinUnit')}</strong>
        </div>
      `;
    }

    if (nextBtn) {
      nextBtn.textContent = victory && runRes.stage < 15 ? t('playNext') : t('retry');
      nextBtn.onclick = () => {
        this.elResultModal.classList.add('hidden');
        const nextStage = victory && runRes.stage < 15 ? runRes.stage + 1 : runRes.stage;
        this.handlers.onReplayStage?.(nextStage);
      };
    }
    if (homeBtn) {
      homeBtn.textContent = t('backHome');
      homeBtn.onclick = () => {
        this.hide();
        this.handlers.onExitToHome?.();
      };
    }

    this.elResultModal.classList.remove('hidden');
  }
}
