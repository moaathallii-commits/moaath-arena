/**
 * Infinite Evolution — AAA Circular Dual-Thumb HUD, Combo Meter, Boss Banner & 5s Revive
 */
import { bus } from '../core/event_bus.js';
import { t, localizeName } from '../config/i18n.js';
import { api } from '../net/api_client.js';

const RING_CIRCUMFERENCE = 2 * Math.PI * 30; // r=30 -> 188.5

export class HudUI {
  constructor(gameLoop, handlers = {}) {
    this.game = gameLoop;
    this.handlers = handlers;
    this.reviveTimerId = null;
    this.bossBannerTimer = null;

    this.elHud = document.getElementById('hud-layer');
    this.elLowHp = document.getElementById('hud-low-hp-vignette');
    this.elHpFill = document.getElementById('hud-hp-fill');
    this.elHpText = document.getElementById('hud-hp-text');
    this.elStageProg = document.getElementById('hud-stage-prog');
    this.elStageText = document.getElementById('hud-stage-text');
    this.elStageSkull = document.getElementById('hud-stage-skull');
    this.elCoinsText = document.getElementById('hud-coins-text');
    this.elComboBox = document.getElementById('hud-combo-box');
    this.elComboVal = document.getElementById('hud-combo-val');
    this.elComboFill = document.getElementById('hud-combo-fill');
    this.elBossBanner = document.getElementById('hud-boss-banner');
    this.elBossWrap = document.getElementById('hud-boss-wrap');
    this.elBossName = document.getElementById('hud-boss-name');
    this.elBossFill = document.getElementById('hud-boss-fill');
    this.elBossTimer = document.getElementById('hud-boss-timer');

    // Symmetrical Circular Controls (Turbo Left, Instant + Ult Right)
    this.elNitroBtn = document.getElementById('btn-hud-nitro');
    this.elNitroArc = document.getElementById('hud-nitro-arc');
    this.elNitroLbl = document.getElementById('hud-nitro-lbl');
    this.elUltBtn = document.getElementById('btn-hud-ult');
    this.elUltImg = document.getElementById('hud-ult-img');
    this.elUltPct = document.getElementById('hud-ult-pct');
    this.elInstantBtn = document.getElementById('btn-hud-instant');
    this.elInstantCount = document.getElementById('hud-instant-count');
    this.elPauseBtn = document.getElementById('btn-hud-pause');

    this.elPauseModal = document.getElementById('modal-pause');
    this.elReviveModal = document.getElementById('modal-revive');
    this.elResultModal = document.getElementById('modal-result');

    this._bindEvents();
    bus.on('boss:warning', ({ boss }) => this.showBossBanner(boss));
  }

  _bindEvents() {
    this.elNitroBtn?.addEventListener('click', () => this.game.triggerNitro());
    this.elUltBtn?.addEventListener('click', () => this.game.triggerUltimate());
    this.elInstantBtn?.addEventListener('click', () => this.game.useInstantCharge());
    this.elPauseBtn?.addEventListener('click', () => this.showPause(true));

    document.getElementById('btn-resume-run')?.addEventListener('click', () => this.showPause(false));
    document.getElementById('btn-exit-run')?.addEventListener('click', () => {
      this._clearReviveTimer();
      this.showPause(false);
      this.game.stop();
      this.hide();
      this.handlers.onExitToHome?.();
    });
  }

  resetForStage(stageNum) {
    if (this.elHpFill) this.elHpFill.style.width = '100%';
    if (this.elHpText) this.elHpText.textContent = '...';
    if (this.elStageProg) this.elStageProg.style.width = '0%';
    if (this.elStageText) this.elStageText.textContent = `${t('stageLabel')} ${stageNum}`;
    if (this.elCoinsText) this.elCoinsText.textContent = '0';
    if (this.elNitroLbl) this.elNitroLbl.textContent = t('hudTurbo');
    this.elLowHp?.classList.add('hidden');
    this.elComboBox?.classList.add('hidden');
    this.elBossBanner?.classList.add('hidden');
    this.elBossWrap?.classList.add('hidden');
    this.elReviveModal?.classList.add('hidden');
    this.elResultModal?.classList.add('hidden');
    this.elPauseModal?.classList.add('hidden');
  }

  show() { this.elHud?.classList.remove('hidden'); }

  hide() {
    this._clearReviveTimer();
    if (this.bossBannerTimer) clearTimeout(this.bossBannerTimer);
    this.elHud?.classList.add('hidden');
    this.elLowHp?.classList.add('hidden');
    this.elBossBanner?.classList.add('hidden');
    this.elReviveModal?.classList.add('hidden');
    this.elResultModal?.classList.add('hidden');
    this.elPauseModal?.classList.add('hidden');
  }

  showBossBanner(boss) {
    if (!this.elBossBanner) return;
    if (this.bossBannerTimer) clearTimeout(this.bossBannerTimer);
    document.getElementById('boss-banner-title').textContent = t('bossIncomingTitle');
    document.getElementById('boss-banner-sub').textContent = boss ? localizeName(boss) : t('bossIncomingSub');
    this.elBossBanner.classList.remove('hidden');
    this.bossBannerTimer = setTimeout(() => {
      this.elBossBanner?.classList.add('hidden');
    }, 2400);
  }

  showPause(flag) {
    this.game.setPaused(flag);
    if (flag) {
      document.getElementById('pause-title').textContent = t('paused');
      document.getElementById('btn-resume-run').textContent = t('resume');
      document.getElementById('btn-exit-run').textContent = t('exitRun');
      this.elPauseModal?.classList.remove('hidden');
    } else {
      this.elPauseModal?.classList.add('hidden');
    }
  }

  update(snap) {
    if (!snap) return;
    const hpPct = Math.max(0, Math.min(100, (snap.hp / Math.max(1, snap.maxHp)) * 100));
    if (this.elHpFill) {
      this.elHpFill.style.width = `${hpPct.toFixed(1)}%`;
      this.elHpFill.classList.toggle('danger', Boolean(snap.lowHp));
    }
    if (this.elHpText) {
      const shTxt = snap.openingShield > 0 ? ` (+${Math.ceil(snap.openingShield)})` : '';
      this.elHpText.textContent = `${Math.ceil(snap.hp)}/${snap.maxHp}${shTxt}`;
    }
    this.elLowHp?.classList.toggle('hidden', !snap.lowHp);

    if (this.elStageProg) this.elStageProg.style.width = `${(snap.progress * 100).toFixed(1)}%`;
    if (this.elStageText) this.elStageText.textContent = `${t('stageLabel')} ${snap.stage}`;
    this.elStageSkull?.classList.toggle('hidden', !snap.hasBoss);
    if (this.elCoinsText) this.elCoinsText.textContent = String(snap.roadCoins);

    // Combo Multiplier Badge
    if (this.elComboBox) {
      const showCombo = snap.combo >= 2;
      this.elComboBox.classList.toggle('hidden', !showCombo);
      if (showCombo) {
        if (this.elComboVal) this.elComboVal.textContent = `${t('comboLabel')} x${snap.combo}`;
        if (this.elComboFill) this.elComboFill.style.width = `${Math.round(snap.comboRatio * 100)}%`;
      }
    }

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

    // Symmetrical Circular Turbo Ring
    const nRatio = Math.max(0, Math.min(1, snap.nitro / Math.max(1, snap.maxNitro)));
    if (this.elNitroArc) {
      this.elNitroArc.style.strokeDasharray = `${RING_CIRCUMFERENCE.toFixed(1)}`;
      this.elNitroArc.style.strokeDashoffset = `${(RING_CIRCUMFERENCE * (1 - nRatio)).toFixed(1)}`;
    }
    if (this.elNitroLbl) this.elNitroLbl.textContent = t('hudTurbo');
    this.elNitroBtn?.classList.toggle('ready', snap.nitro >= 25 && !snap.nitroActive);
    this.elNitroBtn?.classList.toggle('active', Boolean(snap.nitroActive));

    // Circular Ultimate Ring
    if (this.elUltImg) {
      const wantSrc = snap.ultReady ? 'assets/ui/hud/hud_ult_ring_ready.webp' : 'assets/ui/hud/hud_ult_ring_charge.webp';
      if (!this.elUltImg.src.endsWith(wantSrc)) this.elUltImg.src = wantSrc;
    }
    if (this.elUltPct) this.elUltPct.textContent = snap.ultReady ? t('hudUlt') : `${Math.floor(snap.ultProgress * 100)}%`;
    this.elUltBtn?.classList.toggle('ready', Boolean(snap.ultReady));

    // Instant Charge button cleanly positioned beside Ultimate
    if (this.elInstantBtn) {
      const showInst = snap.instantCharges > 0 && !snap.ultReady;
      this.elInstantBtn.classList.toggle('hidden', !showInst);
      if (this.elInstantCount) this.elInstantCount.textContent = String(snap.instantCharges);
    }
  }

  _clearReviveTimer() {
    if (this.reviveTimerId) { clearInterval(this.reviveTimerId); this.reviveTimerId = null; }
  }

  showReviveOffer(runId) {
    if (!this.elReviveModal) { this.game.declineRevive(); return; }
    this._clearReviveTimer();
    document.getElementById('revive-title').textContent = t('reviveTitle');
    document.getElementById('revive-desc').textContent = t('reviveDesc');
    const btnAd = document.getElementById('btn-revive-ad');
    const btnCoins = document.getElementById('btn-revive-coins');
    const btnSkip = document.getElementById('btn-revive-skip');
    const countEl = document.getElementById('revive-countdown');

    btnAd.textContent = t('reviveAdBtn');
    btnCoins.textContent = t('reviveCoinsBtn');
    btnSkip.textContent = t('reviveSkipBtn');
    btnCoins.disabled = (api.player?.coins || 0) < 30;

    let remain = 5;
    countEl.textContent = String(remain);
    this.elReviveModal.classList.remove('hidden');

    const closeAndDecline = () => {
      this._clearReviveTimer();
      this.elReviveModal.classList.add('hidden');
      this.game.declineRevive();
    };

    this.reviveTimerId = setInterval(() => {
      remain -= 1;
      if (countEl) countEl.textContent = String(Math.max(0, remain));
      if (remain <= 0) closeAndDecline();
    }, 1000);

    btnAd.onclick = async () => {
      this._clearReviveTimer();
      this.elReviveModal.classList.add('hidden');
      try { await api.reviveRun(runId, 'ad'); this.game.applyRevive(0.5); }
      catch { this.game.declineRevive(); }
    };
    btnCoins.onclick = async () => {
      this._clearReviveTimer();
      this.elReviveModal.classList.add('hidden');
      try { await api.reviveRun(runId, 'coins'); this.game.applyRevive(0.5); }
      catch { this.game.declineRevive(); }
    };
    btnSkip.onclick = closeAndDecline;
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

    const clearBonus = serverRes?.stageClearBonus ?? 0;
    const roadAwarded = serverRes?.roadAwarded ?? runRes.roadCoins;
    const bossBonus = serverRes?.firstBossBonus ?? 0;
    const total = serverRes?.totalEarned ?? (clearBonus + roadAwarded + bossBonus);

    if (detailsEl) {
      detailsEl.innerHTML = `
        ${victory && clearBonus > 0 ? `
        <div class="res-row">
          <span>${t('stageClearBonus')}</span>
          <strong class="gold"><span dir="ltr">+${clearBonus}</span> ${t('coinUnit')}</strong>
        </div>` : ''}
        <div class="res-row">
          <span>${victory ? t('roadCoins') : t('fairConsolation')}</span>
          <strong class="gold"><span dir="ltr">+${roadAwarded}</span> ${t('coinUnit')}</strong>
        </div>
        ${bossBonus > 0 ? `
        <div class="res-row bonus">
          <span>${t('firstBossBonus')}</span>
          <strong class="cyan"><span dir="ltr">+${bossBonus}</span> ${t('coinUnit')}</strong>
        </div>` : ''}
        <div class="res-row total">
          <span>${t('totalReward')}</span>
          <strong class="gold"><span dir="ltr">+${total}</span> ${t('coinUnit')}</strong>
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
