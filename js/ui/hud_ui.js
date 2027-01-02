/**
 * Infinite Evolution — World-Class HUD, Roll-In Ready/GO Banner,
 * Commander Tactical Radio Comms & 3-Star Animated Victory Spectacle!
 */
import { bus } from '../core/event_bus.js';
import { t, localizeName, getLang } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { DAILY_MISSIONS, getSeasonProgress, getDailyMissionState, getSyriaDayKey } from '../config/liveops_e1.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';
import { recordClanWarRun } from '../config/clan_wars_v440.js';
import { openVictoryShareModal } from './victory_share_card.js';

const RING_CIRCUMFERENCE = 2 * Math.PI * 30;
const fmtNum = (n) => Number(n || 0).toLocaleString('en-US');

export class HudUI {
  constructor(gameLoop, handlers = {}) {
    this.game = gameLoop;
    this.handlers = handlers;
    this.reviveTimerId = null;
    this.bossBannerTimer = null;
    this.bossDlgTimer = null;
    this.commsTimer = null;
    this.readyTimers = [];

    this.elHud = document.getElementById('hud-layer');
    this.elLowHp = document.getElementById('hud-low-hp-vignette');
    this.elReadyBanner = document.getElementById('hud-ready-banner');
    this.elCommsBar = document.getElementById('hud-comms-bar');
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
    this.elBossPhase = document.getElementById('hud-boss-phase');
    this.elBossFill = document.getElementById('hud-boss-fill');
    this.elBossTimer = document.getElementById('hud-boss-timer');
    this.elBossDialogue = document.getElementById('hud-boss-dialogue');
    this.elOcBadge = document.getElementById('hud-oc-badge');
    this.elTransformBar = document.getElementById('hud-transform-bar');
    this.elTransformLbl = document.getElementById('hud-transform-lbl');
    this.elTransformFill = document.getElementById('hud-transform-fill');
    this.elTransformSec = document.getElementById('hud-transform-sec');

    this.elNitroBtn = document.getElementById('btn-hud-nitro');
    this.elNitroArc = document.getElementById('hud-nitro-arc');
    this.elNitroLbl = document.getElementById('hud-nitro-lbl');
    this.elUltBtn = document.getElementById('btn-hud-ult');
    this.elUltImg = document.getElementById('hud-ult-img');
    this.elUltPct = document.getElementById('hud-ult-pct');
    this.elInstantBtn = document.getElementById('btn-hud-instant');
    this.elInstantCount = document.getElementById('hud-instant-count');
    this.elPauseBtn = document.getElementById('btn-hud-pause');
    this.elPrologueBar = document.getElementById('hud-prologue-bar');
    this.elPrologueSkip = document.getElementById('btn-prologue-skip');

    this.elPauseModal = document.getElementById('modal-pause');
    this.elReviveModal = document.getElementById('modal-revive');
    this.elResultModal = document.getElementById('modal-result');

    this._bindEvents();
    bus.on('run:start', () => this.triggerReadyGoBanner());
    bus.on('boss:warning', ({ boss }) => this.showBossBanner(boss));
    bus.on('boss:dialogue', (payload) => this.showBossDialogue(payload));
    bus.on('boss:defeated', () => { this.elBossDialogue?.classList.add('hidden'); this.elBossBanner?.classList.add('hidden'); });
    bus.on('boss:spawned', () => { this.elBossBanner?.classList.add('hidden'); });
    bus.on('boss:special_banner', () => { this.elBossDialogue?.classList.add('hidden'); this.elCommsBar?.classList.add('hidden'); });
    bus.on('comms:show', (payload) => this.showComms(payload));
  }

  _bindEvents() {
    // True Multi-Touch HUD: fires instantaneously on pointerdown while the other thumb steers!
    const bindMultiTap = (el, fn) => {
      if (!el) return;
      let lastTap = 0;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = performance.now();
        if (now - lastTap < 140) return;
        lastTap = now;
        audio.unlock();
        fn();
      });
    };
    bindMultiTap(this.elNitroBtn, () => this.game.triggerNitro());
    bindMultiTap(this.elUltBtn, () => this.game.triggerUltimate());
    bindMultiTap(this.elInstantBtn, () => this.game.useInstantCharge());
    bindMultiTap(this.elPauseBtn, () => this.showPause(true));
    bindMultiTap(this.elPrologueSkip, () => this.game.skipPrologue?.());

    document.getElementById('btn-resume-run')?.addEventListener('click', () => this.showPause(false));
    document.getElementById('btn-exit-run')?.addEventListener('click', () => {
      this._clearTimers();
      this.showPause(false);
      this.game.stop();
      this.hide();
      this.handlers.onExitToHome?.();
    });
  }

  _clearTimers() {
    if (this.reviveTimerId) { clearInterval(this.reviveTimerId); this.reviveTimerId = null; }
    if (this.bossBannerTimer) { clearTimeout(this.bossBannerTimer); this.bossBannerTimer = null; }
    if (this.bossDlgTimer) { clearTimeout(this.bossDlgTimer); this.bossDlgTimer = null; }
    if (this.commsTimer) { clearTimeout(this.commsTimer); this.commsTimer = null; }
    for (const id of this.readyTimers) clearTimeout(id);
    this.readyTimers = [];
  }

  resetForStage(stageNum, isPrologue = false, runMode = 'campaign') {
    this._clearTimers();
    if (this.elHpFill) { this.elHpFill.style.width = '100%'; this.elHpFill.classList.remove('danger'); }
    if (this.elHpText) this.elHpText.textContent = '...';
    if (this.elStageProg) this.elStageProg.style.width = '0%';
    if (this.elStageText) {
      this.elStageText.textContent = isPrologue
        ? 'OMEGA 3D'
        : (runMode === 'raid' ? '\ud83d\udc79 RAID' : (runMode === 'endless' ? '\u221e 0m' : `${t('stageLabel')} ${stageNum}`));
    }
    if (this.elUltPct) this.elUltPct.textContent = '0%';
    this.elUltBtn?.classList.remove('ready', 'urgent');
    if (this.elOcBadge) { this.elOcBadge.textContent = '\u26a1 1/1'; this.elOcBadge.classList.remove('empty'); }
    if (this.elCoinsText) this.elCoinsText.textContent = '0';
    if (this.elNitroLbl) this.elNitroLbl.textContent = t('hudTurbo');
    this.elLowHp?.classList.add('hidden');
    this.elComboBox?.classList.add('hidden');
    document.getElementById('hud-graze-pill')?.classList.add('hidden');
    this.elBossBanner?.classList.add('hidden');
    this.elBossWrap?.classList.add('hidden');
    this.elBossDialogue?.classList.add('hidden');
    this.elTransformBar?.classList.add('hidden');
    this.elCommsBar?.classList.add('hidden');
    this.elReviveModal?.classList.add('hidden');
    this.elResultModal?.classList.add('hidden');
    this.elPauseModal?.classList.add('hidden');
    if (this.elPrologueBar) {
      this.elPrologueBar.classList.toggle('hidden', !isPrologue);
      const bEl = document.getElementById('prologue-badge-text');
      if (bEl) bEl.textContent = t('prologueBadge');
      if (this.elPrologueSkip) this.elPrologueSkip.textContent = t('prologueSkip');
    }

    // Ready/GO banner now fires cleanly on 'run:start' once 3D Frame 1 is painted (zero black-screen delay!)
    this.elReadyBanner?.classList.add('hidden');
  }

  triggerReadyGoBanner() {
    if (!this.elReadyBanner) return;
    for (const id of this.readyTimers) clearTimeout(id);
    this.readyTimers = [];
    const txtEl = document.getElementById('ready-banner-text');
    if (txtEl) txtEl.textContent = t('readyGoReady');
    this.elReadyBanner.className = 'ready-banner show-ready';
    this.readyTimers.push(setTimeout(() => {
      if (txtEl) txtEl.textContent = t('readyGoLaunch');
      this.elReadyBanner.className = 'ready-banner show-go';
      audio.playUpgrade();
    }, 460));
    this.readyTimers.push(setTimeout(() => {
      this.elReadyBanner?.classList.add('hidden');
    }, 980));
  }

  show() { this.elHud?.classList.remove('hidden'); }

  hide() {
    this._clearTimers();
    this.elHud?.classList.add('hidden');
    this.elHud?.classList.remove('victory-celeb-mode');
    document.getElementById('hud-graze-pill')?.classList.add('hidden');
    this.elPrologueBar?.classList.add('hidden');
    this.elLowHp?.classList.add('hidden');
    this.elBossBanner?.classList.add('hidden');
    this.elBossDialogue?.classList.add('hidden');
    this.elTransformBar?.classList.add('hidden');
    this.elReadyBanner?.classList.add('hidden');
    this.elCommsBar?.classList.add('hidden');
    this.elReviveModal?.classList.add('hidden');
    this.elResultModal?.classList.add('hidden');
    this.elPauseModal?.classList.add('hidden');
  }

  showComms({ commander, text }) {
    if (!this.elCommsBar || !commander) return;
    if (this.elBossDialogue && !this.elBossDialogue.classList.contains('hidden')) {
      // Never stack Commander Radio on top of Boss Dialogue!
      this.elBossDialogue.classList.add('hidden');
    }
    if (this.commsTimer) clearTimeout(this.commsTimer);
    document.getElementById('comms-avatar').src = commander.avatar;
    document.getElementById('comms-name').textContent = localizeName(commander).split('-')[0].trim();
    document.getElementById('comms-text').textContent = text;
    const bossVisible = Boolean(this.elBossWrap && !this.elBossWrap.classList.contains('hidden'));
    this.elCommsBar.classList.toggle('below-boss', bossVisible);
    if (this.elBossBanner && !this.elBossBanner.classList.contains('hidden')) return;
    this.elCommsBar.classList.remove('hidden');
    this.commsTimer = setTimeout(() => this.elCommsBar?.classList.add('hidden'), 2300);
  }

  showBossBanner(boss) {
    if (!this.elBossBanner) return;
    /* v6.0.14: Cancel pending comms timer & hide comms during boss banner */
    if (this.commsTimer) { clearTimeout(this.commsTimer); this.commsTimer = null; }
    this.elCommsBar?.classList.add('hidden');
    if (this.bossBannerTimer) clearTimeout(this.bossBannerTimer);
    document.getElementById('boss-banner-title').textContent = t('bossIncomingTitle');
    document.getElementById('boss-banner-sub').textContent = boss ? localizeName(boss) : t('bossIncomingSub');
    this.elBossBanner.classList.remove('hidden');
    this.bossBannerTimer = setTimeout(() => this.elBossBanner?.classList.add('hidden'), 1650);
  }

  showBossDialogue({ boss, text }) {
    if (!this.elBossDialogue || !boss) return;
    // Hide Commander Radio Comms while Boss speaks to eliminate UI overlap!
    this.elCommsBar?.classList.add('hidden');
    if (this.bossDlgTimer) clearTimeout(this.bossDlgTimer);
    const imgEl = document.getElementById('boss-dlg-img');
    if (imgEl && boss.asset) imgEl.src = boss.asset;
    const nameEl = document.getElementById('boss-dlg-name');
    if (nameEl) nameEl.textContent = localizeName(boss);
    const txtEl = document.getElementById('boss-dlg-text');
    if (txtEl) txtEl.textContent = text || '';
    this.elBossDialogue.classList.remove('hidden');
    this.bossDlgTimer = setTimeout(() => this.elBossDialogue?.classList.add('hidden'), 2350);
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
    /* v581_clamp_hud_hp */
    const _safeMaxHp = Math.max(1, Math.round(snap.maxHp || 1));
    const _safeHp = Math.max(0, Math.min(_safeMaxHp, Math.round(snap.hp || 0)));
    const hpPct = Math.max(0, Math.min(100, (_safeHp / _safeMaxHp) * 100));
    if (this.elHpFill) {
      this.elHpFill.style.width = `${hpPct.toFixed(1)}%`;
      this.elHpFill.classList.toggle('danger', Boolean(snap.lowHp));
    }
    if (this.elHpText) {
      const clampedHp = Math.min(snap.maxHp, Math.max(0, Math.ceil(snap.hp)));
      const shVal = Math.ceil(Number(snap.openingShield || 0));
      this.elHpText.innerHTML = shVal > 0
        ? (`${_safeHp}/${_safeMaxHp} <span class="hud-shield-chip" dir="ltr">\ud83d\udee1 +${shVal}</span>`)
        : `${_safeHp}/${_safeMaxHp}`;
    }
    this.elLowHp?.classList.toggle('hidden', !snap.lowHp);
    this.elHud?.classList.toggle('victory-celeb-mode', Boolean(snap.victoryCelebActive));

    if (this.elStageProg) this.elStageProg.style.width = `${(snap.progress * 100).toFixed(1)}%`;
    if (this.elStageText) {
      const dTag = snap.difficulty === 'nightmare' ? ' \u2605\u2605\u2605' : (snap.difficulty === 'heroic' ? ' \u2605\u2605' : '');
      this.elStageText.textContent = snap.isPrologue ? 'OMEGA 3D' : (snap.runMode === 'endless' ? `\u221e ${fmtNum(snap.meters || 0)}m` : (snap.runMode === 'raid' ? '\ud83d\udc79 RAID' : `${t('stageLabel')} ${snap.stage}${dTag}`));
    }
    this.elStageSkull?.classList.toggle('hidden', !snap.hasBoss);
    if (this.elCoinsText) { const atCap = snap.roadCoinsCap && (snap.roadCoinsOnly ?? snap.roadCoins) >= snap.roadCoinsCap; this.elCoinsText.innerHTML = atCap ? (fmtNum(snap.roadCoins) + '<span class="hud-coins-max">MAX</span>') : fmtNum(snap.roadCoins); }

    if (this.elComboBox) {
      const showCombo = snap.combo >= 2;
      this.elComboBox.classList.toggle('hidden', !showCombo);
      if (showCombo) {
        if (this.elComboVal) this.elComboVal.textContent = `${t('comboLabel')} x${snap.combo}`;
        if (this.elComboFill) this.elComboFill.style.width = `${Math.round(snap.comboRatio * 100)}%`;
      }
      let gEl = document.getElementById('hud-graze-pill');
      if (!gEl) {
        gEl = document.createElement('div');
        gEl.id = 'hud-graze-pill';
        gEl.className = 'hud-graze-pill hidden';
        this.elComboBox.parentElement?.appendChild(gEl);
      }
      const fTier = Number(snap.grazeFeverTier || 0);
      const fMult = Number(snap.grazeFeverMult || 1.0);
      if (fTier > 0) {
        const isArG = getLang() !== 'en';
        gEl.textContent = isArG ? ('\u26a1 \u062d\u0645\u0651\u0649 x' + fMult.toFixed(1)) : ('\u26a1 FEVER x' + fMult.toFixed(1));
        gEl.className = 'hud-graze-pill tier-' + fTier;
      } else {
        gEl.classList.add('hidden');
      }
    }

    if (snap.bossActive && snap.bossName) {
      this.elBossWrap?.classList.remove('hidden');
      if (this.elBossName) this.elBossName.textContent = localizeName(snap.bossName);
      if (this.elBossPhase) {
        const ph = snap.bossEnraged ? 3 : (snap.bossPhase || 1);
        this.elBossPhase.textContent = ph === 3 ? t('bossPhase3') : (ph === 2 ? t('bossPhase2') : t('bossPhase1'));
        this.elBossPhase.className = `boss-phase-pill${ph === 3 ? ' p3' : (ph === 2 ? ' p2' : '')}`;
      }
      const bPct = Math.max(0, Math.min(100, (snap.bossHp / Math.max(1, snap.bossMaxHp)) * 100));
      if (this.elBossFill) this.elBossFill.style.width = `${bPct.toFixed(1)}%`;
      if (this.elBossTimer) {
        this.elBossTimer.textContent = snap.bossEnraged ? t('bossEnrage') : `${snap.bossEnrageSec}s`;
        this.elBossTimer.classList.toggle('enraged', Boolean(snap.bossEnraged));
      }
    } else {
      this.elBossWrap?.classList.add('hidden');
    }

    const nRatio = Math.max(0, Math.min(1, snap.nitro / Math.max(1, snap.maxNitro)));
    if (this.elNitroArc) {
      this.elNitroArc.style.strokeDasharray = `${RING_CIRCUMFERENCE.toFixed(1)}`;
      this.elNitroArc.style.strokeDashoffset = `${(RING_CIRCUMFERENCE * (1 - nRatio)).toFixed(1)}`;
    }
    if (this.elNitroLbl) this.elNitroLbl.textContent = t('hudTurbo');
    this.elNitroBtn?.classList.toggle('ready', snap.nitro >= 25 && !snap.nitroActive);
    this.elNitroBtn?.classList.toggle('active', Boolean(snap.nitroActive));

    if (this.elUltImg) {
      const wantSrc = snap.ultReady ? 'assets/ui/hud/hud_ult_ring_ready.webp' : 'assets/ui/hud/hud_ult_ring_charge.webp';
      if (!this.elUltImg.src.endsWith(wantSrc)) this.elUltImg.src = wantSrc;
    }
    if (this.elUltPct) this.elUltPct.textContent = snap.ultReady ? t('hudUlt') : `${Math.floor(snap.ultProgress * 100)}%`;
    this.elUltBtn?.classList.toggle('ready', Boolean(snap.ultReady));
    this.elUltBtn?.classList.toggle('urgent', Boolean(snap.ultReady && (snap.hp / Math.max(1, snap.maxHp)) < 0.35));

    if (this.elInstantBtn) {
      const showInst = snap.instantCharges > 0 && !snap.ultReady;
      this.elInstantBtn.classList.toggle('hidden', !showInst);
      if (this.elInstantCount) this.elInstantCount.textContent = String(snap.instantCharges);
    }

    if (this.elOcBadge && snap.overchargeMaxUses != null) {
      const left = Number(snap.overchargeUsesLeft || 0);
      const maxU = Number(snap.overchargeMaxUses || 1);
      this.elOcBadge.textContent = `⚡ ${left}/${maxU}`;
      this.elOcBadge.classList.toggle('empty', left <= 0);
    }

    if (this.elTransformBar) {
      const trOn = Boolean(snap.cmdTransformActive);
      this.elTransformBar.classList.toggle('hidden', !trOn);
      if (trOn) {
        if (this.elTransformLbl) this.elTransformLbl.textContent = `⚡ ${snap.cmdTransformName || t('cmdTransformLbl')}`;
        if (this.elTransformFill) this.elTransformFill.style.width = `${Math.round((snap.cmdTransformRatio || 0) * 100)}%`;
        if (this.elTransformSec) this.elTransformSec.textContent = `${Number(snap.cmdTransformSec || 0).toFixed(1)}s`;
      }
    }
  }

  showReviveOffer(runId) {
    if (!this.elReviveModal) { this.game.declineRevive(); return; }
    audio.stopVoice();
    if (this.reviveTimerId) clearInterval(this.reviveTimerId);
    document.getElementById('revive-title').textContent = t('reviveTitle');
    const isArR = getLang() !== 'en';
    const isEndlessR = this.game?.runMode === 'endless' || this.game?.runMode === 'skill_league';
    document.getElementById('revive-desc').textContent = isEndlessR
      ? (isArR ? '\u0627\u0631\u062c\u0639 \u0644\u0644\u0633\u0628\u0627\u0642 \u0627\u0644\u0644\u0627\u0646\u0647\u0627\u0626\u064a \u0628\u062f\u0631\u0639 \u206650%\u2069 \u0648\u062d\u0645\u0627\u064a\u0629 \u0641\u0648\u0631\u064a\u0629 \u0644\u0645\u0648\u0627\u0635\u0644\u0629 \u062a\u062d\u0637\u064a\u0645 \u0631\u0642\u0645\u0643 \u0627\u0644\u0642\u064a\u0627\u0633\u064a!' : 'Return to your Endless run with 50% Shield & invulnerability to push your record!')
      : t('reviveDesc');
    const btnAd = document.getElementById('btn-revive-ad');
    const btnCoins = document.getElementById('btn-revive-coins');
    const btnSkip = document.getElementById('btn-revive-skip');
    const countEl = document.getElementById('revive-countdown');

    btnAd.textContent = t('reviveAdBtn');
    btnCoins.textContent = t('reviveCoinsBtn');
    btnSkip.textContent = isEndlessR
      ? (isArR ? '\u0625\u0646\u0647\u0627\u0621 \u0627\u0644\u0633\u0628\u0627\u0642 \u0648\u062d\u0641\u0638 \u0627\u0644\u0645\u0633\u0627\u0641\u0629' : 'End Run & Save Record')
      : t('reviveSkipBtn');
    btnCoins.disabled = (api.player?.coins || 0) < 30;

    let remain = 5;
    countEl.textContent = String(remain);
    this.elReviveModal.classList.remove('hidden');

    const closeAndDecline = () => {
      if (this.reviveTimerId) { clearInterval(this.reviveTimerId); this.reviveTimerId = null; }
      this.elReviveModal.classList.add('hidden');
      this.game.declineRevive();
    };

    this.reviveTimerId = setInterval(() => {
      remain -= 1;
      if (countEl) countEl.textContent = String(Math.max(0, remain));
      if (remain <= 0) closeAndDecline();
    }, 1000);

    btnAd.onclick = async () => {
      clearInterval(this.reviveTimerId); this.reviveTimerId = null;
      this.elReviveModal.classList.add('hidden');
      try { await api.reviveRun(runId, 'ad'); this.game.applyRevive(0.5); }
      catch { this.game.declineRevive(); }
    };
    btnCoins.onclick = async () => {
      clearInterval(this.reviveTimerId); this.reviveTimerId = null;
      this.elReviveModal.classList.add('hidden');
      try { await api.reviveRun(runId, 'coins'); this.game.applyRevive(0.5); }
      catch { this.game.declineRevive(); }
    };
    btnSkip.onclick = closeAndDecline;
  }

  /**
   * 3-Star AAA Victory Spectacle with slamming golden stars & rolling coin counter!
   */
  showResult(runRes, serverRes, isRefresh = false) {
    /* v563_clear_tut_on_result */ try {
      document.querySelectorAll('.tut-toast,.combat-tut,.hud-tut,.tutorial-toast,#hud-tut-banner,#tut-banner,#hud-tutorial').forEach((el) => { el.classList.add('hidden'); el.style.display = 'none'; });
    } catch {}

    queueMicrotask(() => {
      try {
        const _rm = document.getElementById('modal-result');
        const _shGain = Math.max(0, Math.floor(Number(serverRes?.mythicShardsGain || 0)));
        if (!_rm) return;
        let _shBox = _rm.querySelector('#ie-result-shards-pill');
        if (_shGain > 0) {
          if (!_shBox) {
            _shBox = document.createElement('div');
            _shBox.id = 'ie-result-shards-pill';
            _shBox.style.cssText = 'margin:8px auto 6px;padding:7px 14px;border-radius:10px;background:linear-gradient(90deg,rgba(126,34,206,0.38),rgba(234,179,8,0.24));border:1px solid rgba(192,132,252,0.72);color:#fef08a;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 0 14px rgba(168,85,247,0.45);';
            const _acts = _rm.querySelector('.result-actions, .modal-actions, .btn-row');
            const _host = _rm.querySelector('#res-rewards, .result-rewards, .result-breakdown, .modal-card, .modal-box');
            if (_acts && _acts.parentNode) _acts.parentNode.insertBefore(_shBox, _acts);
            else if (_host) _host.appendChild(_shBox);
            else _rm.appendChild(_shBox);
          }
          const _isArSh = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
          _shBox.textContent = _isArSh
            ? ('🔮 +' + _shGain + ' شظايا سيادية (مختبر الصهر)')
            : ('🔮 +' + _shGain + ' Sovereign Shards (Fusion Lab)');
          _shBox.style.display = 'flex';
        } else if (_shBox) {
          _shBox.style.display = 'none';
        }
      } catch {}
    });
    if (!this.elResultModal) return;
    const isEndless = runRes.mode === 'endless';
    const isRaid = runRes.mode === 'raid';
    const isAr = getLang() !== 'en';
    const victory = !isEndless && Boolean(runRes.victory);
    if (!isRefresh && runRes && !runRes._cwRecorded) { runRes._cwRecorded = true; recordClanWarRun(runRes, api.getTrustedNowMs ? api.getTrustedNowMs() : Date.now()); }
    const _mCnt = runRes.medals ? Object.values(runRes.medals).filter(Boolean).length : 0;
    const stars = victory ? Math.max(1, Math.min(3, Math.max(Number(runRes.stars || 0), _mCnt >= 3 ? 3 : (_mCnt >= 2 ? 2 : 1)))) : 0;

    const titleEl = document.getElementById('result-title');
    const starsEl = document.getElementById('result-stars-row');
    const detailsEl = document.getElementById('result-details');
    const nextBtn = document.getElementById('btn-result-next');
    const homeBtn = document.getElementById('btn-result-home');

    if (titleEl) {
      if (isEndless) {
        titleEl.textContent = isAr ? '∞ ملخص الرحلة اللانهائية' : '∞ ENDLESS SUMMARY';
        titleEl.className = 'result-title endless';
      } else {
        titleEl.textContent = victory ? t('victory') : t('defeat');
        titleEl.className = `result-title ${victory ? 'win' : 'lose'}`;
      }
    }

    if (starsEl) {
      starsEl.classList.toggle('hidden', !victory || isEndless || isRaid);
      starsEl.innerHTML = [1, 2, 3].map((i) => `<span class="res-star${(isRefresh && i <= stars) ? ' lit' : ''}" id="res-star-${i}">\u2605</span>`).join('');
      if (!isRefresh && victory && !isEndless && !isRaid) {
        for (let i = 1; i <= stars; i++) {
          setTimeout(() => {
            document.getElementById(`res-star-${i}`)?.classList.add('lit');
            audio.playStarSlam(i - 1);
            haptics.medium();
          }, 180 + (i - 1) * 240);
        }
      }
    }

    const clearBonus = Math.floor(Number(serverRes?.stageClearBonus ?? 0));
    const bossBonus = Math.floor(Number(serverRes?.firstBossBonus ?? (isEndless ? (runRes.endlessBossBonusCoins || 0) : 0)));
    const medalBonus = Math.floor(Number(serverRes?.medalBonus ?? 0));
    const rawRoad = Math.floor(Number(serverRes?.roadAwarded ?? runRes.roadCoins ?? 0));
    const total = serverRes?.totalEarned != null
      ? Math.floor(Number(serverRes.totalEarned))
      : (clearBonus + rawRoad + bossBonus + medalBonus);
    // v3.9.7: Keep road/consolation row strictly consistent with credited totalEarned (zero +9 vs +8!)
    const roadAwarded = Math.max(0, total - clearBonus - bossBonus - medalBonus);
    const m = runRes.medals || {};
    let medalsHtml = '';
    if (isEndless) {
      const dist = Math.floor(Number(runRes.meters || 0));
      const prevBest = Math.floor(Number(api.player?.bestEndlessMeters || 0));
      const isNewRec = dist > prevBest && dist >= 500;
      const bestShow = Math.max(dist, prevBest);
      const bKills = Number(runRes.endlessBossKills || 0);
      medalsHtml = `
        ${isNewRec ? `<div class="es-record-badge">✨ ${isAr ? 'رقم قياسي جديد!' : 'NEW PERSONAL RECORD!'}</div>` : ''}
        <div class="endless-summary-grid">
          <div class="es-box"><small>${isAr ? 'المسافة' : 'Distance'}</small><strong class="cyan" dir="ltr">${fmtNum(dist)}m</strong></div>
          <div class="es-box"><small>${isAr ? 'أفضل رقم' : 'Best'}</small><strong class="gold" dir="ltr">${fmtNum(bestShow)}m</strong></div>
          <div class="es-box"><small>${isAr ? 'الزعماء' : 'Bosses'}</small><strong dir="ltr">☠ ${bKills}</strong></div>
        </div>
      `;
    } else if (victory && !isRaid) {
      medalsHtml = `
        <div class="medals-grid">
          <div class="medal-chip ${m.clear ? 'earned' : ''}"><span>${m.clear ? '🏅' : '○'}</span><span>${t('medalClear')}</span></div>
          <div class="medal-chip ${m.kills85 ? 'earned' : ''}"><span>${m.kills85 ? '🏅' : '○'}</span><span>${t('medalKills85')}</span></div>
          <div class="medal-chip ${m.rescue ? 'earned' : ''}"><span>${m.rescue ? '🏅' : '○'}</span><span>${t('medalRescue')}</span></div>
          <div class="medal-chip ${m.noDmg ? 'earned' : ''}"><span>${m.noDmg ? '🏅' : '○'}</span><span>${t('medalNoDmg')}</span></div>
        </div>`;
    }

    if (detailsEl) {
      detailsEl.innerHTML = `
        ${medalsHtml}
      ${(runRes.difficulty === 'heroic' || runRes.difficulty === 'nightmare') ? `<div class="res-diff-banner ${runRes.difficulty}">${runRes.difficulty === 'nightmare' ? '\u2605\u2605\u2605 ' + (isAr ? '\u0643\u0627\u0628\u0648\u0633 (+110% \u0645\u0643\u0627\u0641\u0623\u0629)' : 'NIGHTMARE (+110% REWARD)') : '\u2605\u2605 ' + (isAr ? '\u0628\u0637\u0648\u0644\u064a (+50% \u0645\u0643\u0627\u0641\u0623\u0629)' : 'HEROIC (+50% REWARD)')}</div>` : ''}
        ${medalBonus > 0 ? `
        <div class="res-row bonus">
          <span>${t('medalBonusLbl')}</span>
          <strong class="gold"><span dir="ltr">+${fmtNum(medalBonus)}</span> ${t('coinUnit')}</strong>
        </div>` : ''}
        ${(victory || isEndless) && clearBonus > 0 ? `
        <div class="res-row">
          <span>${isEndless ? (isAr ? 'مكافأة المسافة' : 'Distance Bonus') : t('stageClearBonus')}</span>
          <strong class="gold"><span dir="ltr">+${fmtNum(clearBonus)}</span> ${t('coinUnit')}</strong>
        </div>` : ''}
        <div class="res-row">
          <span>${victory ? t('roadCoins') : (isEndless ? (isAr ? 'عملات الطريق (احتفاظ 25%)' : 'Road Coins (25% Kept)') : `${t('fairConsolation')} (25%)`)}</span>
          <strong class="gold"><span dir="ltr">+${fmtNum(roadAwarded)}</span> ${t('coinUnit')}</strong>
        </div>
        ${bossBonus > 0 ? `
        <div class="res-row bonus">
          <span>${isEndless ? (isAr ? '\u0645\u0643\u0627\u0641\u0623\u0629 \u0632\u0639\u0645\u0627\u0621 \u0627\u0644\u0644\u0627\u0646\u0647\u0627\u0626\u064a' : 'Endless Boss Rewards') : t('firstBossBonus')}</span>
          <strong class="cyan"><span dir="ltr">+${fmtNum(bossBonus)}</span> ${t('coinUnit')}</strong>
        </div>` : ''}
        <div class="res-row total">
          <span>${t('totalReward')}</span>
          <strong class="gold"><span id="res-total-rollup" dir="ltr">+0</span> ${t('coinUnit')}</strong>
        </div>
        ${(() => {
          const db = runRes.dmgBreakdown || {};
          const pD = Math.round(db.primary || 0), sD = Math.round(db.side || 0), dD = Math.round(db.drone || 0), spD = Math.round(db.special || 0);
          const totD = pD + sD + dD + spD;
          if (totD <= 0) return '';
          /* v560_dmg_100pct */ const rawP = [pD, sD, dD, spD].map((v) => (v / totD) * 100); const flP = rawP.map(Math.floor); let rem = 100 - flP.reduce((a, b) => a + b, 0); const ord = [0, 1, 2, 3].sort((a, b) => (rawP[b] - flP[b]) - (rawP[a] - flP[a])); for (let i = 0; i < rem; i++) flP[ord[i % 4]] += 1; const [pP, sP, dP, spP] = flP;
          return `
            <div class="res-dmg-card">
              <div class="rdc-head"><span>\u2694 ${isAr ? '\u062a\u0641\u0635\u064a\u0644 \u0627\u0644\u0636\u0631\u0631' : 'Damage Breakdown'}</span><strong dir="ltr">${fmtNum(totD)}</strong></div>
              <div class="rdc-bar" dir="ltr">
                <span style="width:${pP}%;background:#38bdf8"></span>
                <span style="width:${sP}%;background:#f59e0b"></span>
                <span style="width:${dP}%;background:#4ade80"></span>
                <span style="width:${spP}%;background:#c084fc"></span>
              </div>
              <div class="rdc-legend">
                <span><i style="background:#38bdf8"></i>${isAr ? '\u0623\u0633\u0627\u0633\u064a' : 'Pri'} ${pP}%</span>
                <span><i style="background:#f59e0b"></i>${isAr ? '\u062c\u0627\u0646\u0628\u064a' : 'Side'} ${sP}%</span>
                <span><i style="background:#4ade80"></i>${isAr ? '\u062f\u0631\u0648\u0646' : 'Drone'} ${dP}%</span>
                <span><i style="background:#c084fc"></i>${isAr ? '\u062e\u0627\u0635' : 'Spec'} ${spP}%</span>
              </div>
            </div>
          `;
        })()}
        ${(() => {
          const isAr = getLang() !== 'en';
          const xpGain = Number(serverRes?.xpEarned ?? ((victory ? 25 : 10) + (runRes.bossDefeated ? 15 : 0)));
          const sp = getSeasonProgress(api.player);
          const nextXp = sp.xp + xpGain;
          const nextTier = Math.min(sp.maxTier, Math.floor(nextXp / sp.xpPerTier) + 1);
          const nextTierXp = nextTier >= sp.maxTier ? sp.xpPerTier : (nextXp % sp.xpPerTier);
          const barPct = Math.min(100, Math.round((nextTierXp / sp.xpPerTier) * 100));
          const dm = getDailyMissionState(api.player, getSyriaDayKey(api.getTrustedNowMs()));
          const doneMissions = DAILY_MISSIONS.filter((mi) => Boolean(dm.claimed[mi.id]) || Number(dm.progress[mi.id] || 0) >= mi.target).length;
          const readyToClaim = DAILY_MISSIONS.filter((mi) => !dm.claimed[mi.id] && Number(dm.progress[mi.id] || 0) >= mi.target).length;
          return `
            ${(victory || isEndless) ? `<button type="button" class="btn-3d btn-3d-purple" id="btn-res-share-card" style="width:100%;margin:6px 0">\ud83d\udce4 ${isAr ? '\u0645\u0634\u0627\u0631\u0643\u0629 \u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u0627\u0646\u062a\u0635\u0627\u0631 (HD)' : 'Share Victory Card (HD)'}</button>` : ''}
      <div class="res-liveops-card">
              <div class="rlc-head">
                <span class="gold">🏆 ${t('loTabPass')} • ${t('levelShort')} <span dir="ltr">${nextTier}/${sp.maxTier}</span></span>
                <span class="cyan" dir="ltr">+${xpGain} XP</span>
              </div>
              <div class="rlc-bar-track"><div class="rlc-bar-fill" style="width:${barPct}%"></div></div>
              <div class="rlc-foot">
                <span>🎯 ${isAr ? 'المهام اليومية' : 'Daily Missions'}: <strong dir="ltr">${doneMissions}/${DAILY_MISSIONS.length}</strong></span>
                ${readyToClaim > 0 ? `<button type="button" id="btn-res-claim-missions" class="rlc-ready-pill clickable">${isAr ? `\u2728 \u0627\u0633\u062a\u0644\u0627\u0645 (${readyToClaim})` : `\u2728 Claim (${readyToClaim})`}</button>` : `<span dir="ltr">${nextTierXp}/${sp.xpPerTier} XP</span>`}
              </div>
            </div>
          `;
        })()}
        `;

      // Smooth animated total counter roll-up
      const startTs = performance.now();
      const rollStep = (ts) => {
        const p = Math.min(1, (ts - startTs) / 720);
        const val = Math.round((1 - Math.pow(1 - p, 3)) * total);
        const el = document.getElementById('res-total-rollup');
        if (el) el.textContent = `+${fmtNum(val)}`;
        if (p < 1) requestAnimationFrame(rollStep);
      }
      document.getElementById('btn-res-share-card')?.addEventListener('click', () => {
        openVictoryShareModal(runRes, total);
      });
      document.getElementById('btn-res-claim-missions')?.addEventListener('click', async (ev) => {
        const btn = ev.currentTarget;
        btn.disabled = true;
        const dmNow = getDailyMissionState(api.player, getSyriaDayKey(api.getTrustedNowMs()));
        const readyList = DAILY_MISSIONS.filter((mi) => !dmNow.claimed[mi.id] && Number(dmNow.progress[mi.id] || 0) >= mi.target);
        let claimedCnt = 0;
        for (const mi of readyList) {
          try { await api.claimDailyMission?.(mi.id); claimedCnt++; } catch {}
        }
        if (claimedCnt > 0) {
          audio.playUpgrade();
          haptics.success();
          btn.textContent = isAr ? '\u2713 \u062a\u0645 \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645!' : '\u2713 Claimed!';
          btn.classList.add('claimed');
        }
      });;
      requestAnimationFrame(rollStep);
    }

    if (nextBtn) {
      const maxStg = IE_REGISTRY.getMaxCampaignStage();
      if (runRes.mode === 'endless' || runRes.mode === 'raid') {
        nextBtn.textContent = t('retry');
        nextBtn.onclick = () => {
        this.game.clearFrame?.();
        this.resetForStage(runRes.stage || 1);
        this.elResultModal.classList.add('hidden');
        this.handlers.onReplayMode?.(runRes);
      };
      } else {
        nextBtn.textContent = victory && runRes.stage < maxStg ? t('playNext') : t('retry');
        nextBtn.onclick = () => {
        const nextStage = victory && runRes.stage < maxStg ? runRes.stage + 1 : runRes.stage;
        this.game.clearFrame?.();
        this.resetForStage(nextStage);
        this.elResultModal.classList.add('hidden');
        this.handlers.onReplayStage?.(nextStage);
      };
      }
    }
    if (homeBtn) {
      homeBtn.textContent = t('backHome');
      homeBtn.onclick = () => { audio.stopVoice(); this.hide(); this.handlers.onExitToHome?.(); };
    }
    this.elResultModal.classList.remove('hidden');
  }
}
