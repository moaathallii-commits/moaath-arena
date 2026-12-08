/**
 * Infinite Evolution — Main Shell Controller (Phase 2 v1.1.0 #201)
 * Connects Home, Garage (155 + 5 UX), 7 Commanders, Unified Shop & Smart 2% Referral Hub.
 */
import { bus } from '../core/event_bus.js';
import { t, toggleLang, localizeName } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcUpgradeCost } from '../config/catalog.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';

const TAB_BACKGROUNDS = {
  home: 'assets/ui/backgrounds/bg_modes.webp',
  garage: 'assets/ui/backgrounds/bg_garage.webp',
  commander: 'assets/ui/backgrounds/bg_commander.webp',
  shop: 'assets/ui/backgrounds/bg_shop.webp',
  referral: 'assets/ui/backgrounds/bg_modes.webp'
};

export class AppUI {
  constructor(gameLoop, hudUI, garageUI, commanderUI, shopUI, referralUI) {
    this.game = gameLoop;
    this.hud = hudUI;
    this.garageUI = garageUI;
    this.commanderUI = commanderUI;
    this.shopUI = shopUI;
    this.referralUI = referralUI;

    this.activeTab = 'home';
    this.selectedStage = 1;
    this.authMode = 'register';

    this._bindGlobalControls();

    bus.on('player:updated', () => this.refreshAll());
    bus.on('i18n:changed', () => this.refreshAll());
    bus.on('net:status', (online) => this._updateNetBadge(online));
    bus.on('run:autopaused', () => this.hud.showPause(true));
  }

  _bindGlobalControls() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        this.switchTab(btn.dataset.tab);
      });
    });

    document.getElementById('btn-lang-toggle')?.addEventListener('click', () => toggleLang());
    const muteBtn = document.getElementById('btn-mute-toggle');
    if (muteBtn) {
      muteBtn.textContent = audio.muted ? '🔇' : '🔊';
      muteBtn.addEventListener('click', () => {
        const m = audio.toggleMute();
        muteBtn.textContent = m ? '🔇' : '🔊';
      });
    }
    document.getElementById('btn-account-open')?.addEventListener('click', () => this.openAuthModal(true));
    document.getElementById('btn-auth-close')?.addEventListener('click', () => this.openAuthModal(false));
    document.getElementById('btn-auth-switch')?.addEventListener('click', () => {
      this.authMode = this.authMode === 'register' ? 'login' : 'register';
      this._renderAuthModal();
    });
    document.getElementById('form-auth')?.addEventListener('submit', (e) => this._handleAuthSubmit(e));
  }

  _updateNetBadge(online) {
    const el = document.getElementById('net-status-badge');
    if (!el) return;
    el.textContent = online ? t('onlineBadge') : t('offlineBadge');
    el.className = `net-badge ${online ? 'online' : 'offline'}`;
  }

  _hasAffordableUpgrade(player) {
    if (!player?.equipped || !player?.owned) return false;
    for (const slot of ['car', 'primary', 'side', 'armor', 'drone']) {
      const id = player.equipped[slot];
      if (!id) continue;
      const own = player.owned[id];
      const item = IE_REGISTRY.items.get(id);
      if (own && item && player.coins >= calcUpgradeCost(item.tier, own.level)) return true;
    }
    return false;
  }

  switchTab(tab) {
    if (this.activeTab === 'garage' && tab !== 'garage') {
      this.garageUI.leave();
    }
    this.activeTab = tab;

    // Dedicated Drawn Background per tab!
    const shell = document.getElementById('shell-ui');
    if (shell && TAB_BACKGROUNDS[tab]) {
      shell.style.backgroundImage = `linear-gradient(180deg, rgba(7,12,24,0.82), rgba(7,12,24,0.95)), url('${TAB_BACKGROUNDS[tab]}')`;
    }

    document.querySelectorAll('.tab-view').forEach((v) => v.classList.add('hidden'));
    document.getElementById(`tab-${tab}`)?.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });

    if (tab === 'home') this.renderHome();
    else if (tab === 'garage') this.garageUI.enter();
    else if (tab === 'commander') this.commanderUI.render();
    else if (tab === 'shop') this.shopUI.render();
    else if (tab === 'referral') this.referralUI.refresh();
  }

  refreshAll() {
    const p = api.player;
    this.selectedStage = Math.min(15, Math.max(1, p?.campaignStage || 1));

    const coinsEl = document.getElementById('top-coins');
    const nameEl = document.getElementById('top-player-name');
    const langBtn = document.getElementById('btn-lang-toggle');
    const accBtn = document.getElementById('btn-account-open');

    if (coinsEl) coinsEl.textContent = (p?.coins ?? 0).toLocaleString();
    if (nameEl) nameEl.textContent = p?.displayName || 'بطل الطريق';
    if (langBtn) langBtn.textContent = t('langSwitch');
    if (accBtn) accBtn.textContent = p?.isGuest ? t('accountGuest') : t('accountRegistered');

    // Bottom Nav labels + FTUE affordable upgrade indicator dot
    document.querySelector('[data-tab="home"] .nav-lbl').textContent = t('navHome');
    document.querySelector('[data-tab="garage"] .nav-lbl').textContent = t('navGarage');
    document.querySelector('[data-tab="commander"] .nav-lbl').textContent = t('navCommander');
    document.querySelector('[data-tab="shop"] .nav-lbl').textContent = t('navShop');
    document.querySelector('[data-tab="referral"] .nav-lbl').textContent = t('navReferral');

    const garageDot = document.getElementById('nav-garage-dot');
    if (garageDot) garageDot.classList.toggle('hidden', !this._hasAffordableUpgrade(p));

    this._updateNetBadge(api.online);

    if (this.activeTab === 'home') this.renderHome();
    else if (this.activeTab === 'garage') this.garageUI.refresh();
    else if (this.activeTab === 'commander') this.commanderUI.render();
    else if (this.activeTab === 'shop') this.shopUI.render();
    else if (this.activeTab === 'referral') this.referralUI.render();
  }

  renderHome() {
    const root = document.getElementById('tab-home');
    if (!root) return;
    const p = api.player;
    const unlockedStage = Math.min(15, Math.max(1, p?.campaignStage || 1));
    const chapters = IE_REGISTRY.getAllChapters();
    const tdItem = p?.activeTestDrive?.itemId ? IE_REGISTRY.items.get(p.activeTestDrive.itemId) : null;

    const chaptersHtml = chapters.map((ch) => {
      const startStage = (ch.chapter - 1) * 5 + 1;
      const stagePills = [0, 1, 2, 3, 4].map((offset) => {
        const s = startStage + offset;
        const unlocked = s <= unlockedStage;
        const isBoss = offset === 4 || s === 14;
        const active = s === this.selectedStage;
        return `
          <button class="stage-pill ${unlocked ? 'unlocked' : 'locked'} ${active ? 'selected' : ''} ${isBoss ? 'boss' : ''}"
                  data-stage="${s}" ${unlocked ? '' : 'disabled'}>
            ${isBoss ? '☠ ' : ''}${s}
          </button>
        `;
      }).join('');

      return `
        <div class="chapter-card" style="background-image: linear-gradient(135deg, rgba(7,12,24,0.88), rgba(7,12,24,0.68)), url('${ch.roadAsset}')">
          <div class="ch-head">
            <span class="ch-tag">${t('chapterLabel')} ${ch.chapter}</span>
            <h3>${localizeName(ch)}</h3>
          </div>
          <div class="stage-row">${stagePills}</div>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="hero-card">
        <img src="assets/branding/splash_logo.webp" alt="Infinite Evolution" class="hero-logo" onerror="this.style.display='none'" />
        <div class="hero-ver" dir="ltr">v${BUILD_META.versionName} • #${BUILD_META.versionCode} (${BUILD_META.flavor})</div>
        ${tdItem
          ? `<div class="ftue-strip td-ready">⚡ ${t('testDriveActiveTag')} — <strong>${localizeName(tdItem)}</strong></div>`
          : `<div class="ftue-strip">${t('ftueBanner')}</div>`
        }
        <button class="btn-launch-main" id="btn-launch-stage">
          <span class="launch-icon">▶</span>
          <span>${t('playNow')} — ${t('stageLabel')} ${this.selectedStage}</span>
        </button>
      </div>
      <div class="chapters-list">${chaptersHtml}</div>
    `;

    root.querySelectorAll('.stage-pill.unlocked').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedStage = Number(btn.dataset.stage);
        audio.playCoin();
        this.renderHome();
      });
    });

    document.getElementById('btn-launch-stage')?.addEventListener('click', () => {
      this.launchStage(this.selectedStage);
    });
  }

  async launchStage(stageNum) {
    audio.unlock();
    this.garageUI.leave();

    // Video 1 Fix: Wipe old canvas frame & reset HUD IMMEDIATELY before awaiting server!
    document.getElementById('shell-ui')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.remove('hidden');
    this.game.clearFrame();
    this.hud.resetForStage(stageNum);
    this.hud.show();

    // Video 3 Fix: Launch gameplay INSTANTLY (0ms) — attach server runId asynchronously!
    this.game.onHudTick = (snap) => this.hud.update(snap);
    this.game.onOfferRevive = (rid) => this.hud.showReviveOffer(rid);
    this.game.onRunEnd = async (runRes) => {
      const serverRes = await api.submitRun(runRes);
      this.hud.showResult(runRes, serverRes);
    };
    await this.game.startStage(stageNum, api.player, '');
    api.startRun(stageNum, 'campaign').then((rid) => {
      if (rid && this.game.running) this.game.runId = rid;
    }).catch(() => {});
  }

  exitToHome() {
    this.game.clearFrame();
    this.hud.hide();
    document.getElementById('game-stage')?.classList.add('hidden');
    document.getElementById('shell-ui')?.classList.remove('hidden');
    this.switchTab('home');
  }

  openAuthModal(show) {
    const modal = document.getElementById('modal-auth');
    if (!modal) return;
    if (show) { this._renderAuthModal(); modal.classList.remove('hidden'); }
    else modal.classList.add('hidden');
  }

  _renderAuthModal() {
    const isReg = this.authMode === 'register';
    document.getElementById('auth-modal-title').textContent = isReg ? t('registerTitle') : t('loginTitle');
    document.getElementById('auth-display-wrap').classList.toggle('hidden', !isReg);
    document.getElementById('btn-auth-submit').textContent = isReg ? t('registerAction') : t('loginAction');
    document.getElementById('btn-auth-switch').textContent = isReg ? t('switchLogin') : t('switchRegister');
    document.getElementById('auth-note').textContent = t('guestNote');
    document.getElementById('auth-msg').textContent = '';
  }

  async _handleAuthSubmit(e) {
    e.preventDefault();
    const username = document.getElementById('input-auth-user').value.trim();
    const password = document.getElementById('input-auth-pass').value;
    const displayName = document.getElementById('input-auth-display').value.trim();
    const msgEl = document.getElementById('auth-msg');
    try {
      if (this.authMode === 'register') await api.register({ username, password, displayName });
      else await api.login({ username, password });
      audio.playUpgrade();
      this.openAuthModal(false);
    } catch (err) {
      if (msgEl) { msgEl.className = 'form-msg err'; msgEl.textContent = err.message || 'Auth Error'; }
    }
  }
}
