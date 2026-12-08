/**
 * Infinite Evolution — Main Shell UI (Phase 1 v1.0.0 #200)
 * Tabs: Home (Chapters 1-3), Garage (Live 6-Layer Fire Preview + Quadratic Upgrades),
 * Commanders (Tariq & Aegis-02), Smart Referral Hub (2% + 12:00 AM Auto-Payout).
 */
import { bus } from '../core/event_bus.js';
import { t, toggleLang, localizeName, getLang } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcUpgradeCost, calcScaledPower } from '../config/catalog.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { GaragePreviewRenderer } from '../engine/game_loop.js';

export class AppUI {
  constructor(gameLoop, hudUI, referralUI) {
    this.game = gameLoop;
    this.hud = hudUI;
    this.referralUI = referralUI;

    this.activeTab = 'home';
    this.garageSlot = 'primary';
    this.selectedStage = 1;
    this.authMode = 'register';
    this.previewRenderer = null;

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

  switchTab(tab) {
    this.activeTab = tab;
    if (this.previewRenderer && tab !== 'garage') {
      this.previewRenderer.stop();
    }
    document.querySelectorAll('.tab-view').forEach((v) => v.classList.add('hidden'));
    document.getElementById(`tab-${tab}`)?.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });

    if (tab === 'home') this.renderHome();
    else if (tab === 'garage') this.renderGarage();
    else if (tab === 'commander') this.renderCommanders();
    else if (tab === 'referral') this.referralUI.refresh();
  }

  refreshAll() {
    const p = api.player;
    this.selectedStage = Math.min(15, Math.max(1, p?.campaignStage || 1));

    // Top bar
    const coinsEl = document.getElementById('top-coins');
    const nameEl = document.getElementById('top-player-name');
    const langBtn = document.getElementById('btn-lang-toggle');
    const accBtn = document.getElementById('btn-account-open');

    if (coinsEl) coinsEl.textContent = String(p?.coins ?? 0);
    if (nameEl) nameEl.textContent = p?.displayName || 'بطل الطريق';
    if (langBtn) langBtn.textContent = t('langSwitch');
    if (accBtn) accBtn.textContent = p?.isGuest ? t('accountGuest') : t('accountRegistered');

    // Nav labels
    document.querySelector('[data-tab="home"] span').textContent = t('navHome');
    document.querySelector('[data-tab="garage"] span').textContent = t('navGarage');
    document.querySelector('[data-tab="commander"] span').textContent = t('navCommander');
    document.querySelector('[data-tab="referral"] span').textContent = t('navReferral');

    this._updateNetBadge(api.online);

    if (this.activeTab === 'home') this.renderHome();
    else if (this.activeTab === 'garage') this.renderGarage();
    else if (this.activeTab === 'commander') this.renderCommanders();
    else if (this.activeTab === 'referral') this.referralUI.render();
  }

  renderHome() {
    const root = document.getElementById('tab-home');
    if (!root) return;
    const p = api.player;
    const unlockedStage = Math.min(15, Math.max(1, p?.campaignStage || 1));
    const chapters = IE_REGISTRY.getAllChapters();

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
        <div class="hero-ver">v${BUILD_META.versionName} • #${BUILD_META.versionCode} (${BUILD_META.flavor})</div>
        <div class="ftue-strip">${t('ftueBanner')}</div>
        <button class="btn-launch-main" id="btn-launch-stage">
          <img src="assets/ui/buttons/btn_launch.webp" alt="" onerror="this.style.display='none'" />
          <span>${t('playNow')} — ${t('stageLabel')} ${this.selectedStage}</span>
        </button>
      </div>
      <div class="chapters-list">${chaptersHtml}</div>
    `;

    root.querySelectorAll('.stage-pill.unlocked').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedStage = Number(btn.dataset.stage);
        this.renderHome();
      });
    });

    document.getElementById('btn-launch-stage')?.addEventListener('click', () => {
      this.launchStage(this.selectedStage);
    });
  }

  async launchStage(stageNum) {
    audio.unlock();
    if (this.previewRenderer) this.previewRenderer.stop();

    document.getElementById('shell-ui')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.remove('hidden');
    this.hud.show();

    const runId = await api.startRun(stageNum, 'campaign');
    this.game.onHudTick = (snap) => this.hud.update(snap);
    this.game.onRunEnd = async (runRes) => {
      const serverRes = await api.submitRun(runRes);
      this.hud.showResult(runRes, serverRes);
    };
    await this.game.startStage(stageNum, api.player, runId);
  }

  exitToHome() {
    this.game.stop();
    this.hud.hide();
    document.getElementById('game-stage')?.classList.add('hidden');
    document.getElementById('shell-ui')?.classList.remove('hidden');
    this.switchTab('home');
  }

  renderGarage() {
    const root = document.getElementById('tab-garage');
    if (!root) return;
    const p = api.player;
    const slots = [
      { id: 'car', label: t('slotCar') },
      { id: 'primary', label: t('slotPrimary') },
      { id: 'side', label: t('slotSide') },
      { id: 'armor', label: t('slotArmor') },
      { id: 'drone', label: t('slotDrone') }
    ];
    const items = IE_REGISTRY.getItemsBySlot(this.garageSlot);

    const cardsHtml = items.map((it) => {
      const owned = p.owned?.[it.id];
      const isEquipped = p.equipped?.[it.slot] === it.id;
      const lv = owned ? owned.level : 1;
      const upCost = owned ? calcUpgradeCost(it.tier, lv) : 0;
      const baseStat = it.stats?.damage || it.stats?.maxHp || it.stats?.baseHp || 100;
      const scaled = calcScaledPower(baseStat, lv);

      return `
        <div class="gear-card tier-${it.tier} ${isEquipped ? 'is-equipped' : ''}">
          <div class="gear-img-wrap">
            <img src="${it.asset}" alt="${localizeName(it)}" />
            ${owned ? `<span class="lv-pill">${t('levelShort')} ${lv}</span>` : ''}
          </div>
          <div class="gear-info">
            <div class="gear-name">${localizeName(it)}</div>
            <div class="gear-stat">PWR: ${scaled}</div>
          </div>
          <div class="gear-actions">
            ${owned ? `
              <button class="btn-mini ${isEquipped ? 'active' : ''}" data-action="equip" data-id="${it.id}" ${isEquipped ? 'disabled' : ''}>
                ${isEquipped ? t('equipped') : t('equip')}
              </button>
              <button class="btn-gold-sm" data-action="upgrade" data-id="${it.id}">
                ${t('upgrade')} (${upCost})
              </button>
            ` : `
              <button class="btn-cyan-sm" data-action="buy" data-id="${it.id}">
                ${t('buy')} (${it.coinPrice} ${t('coinUnit')})
              </button>
            `}
          </div>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="garage-preview-box">
        <div class="preview-badge">${t('livePreview')}</div>
        <canvas id="garage-preview-canvas"></canvas>
      </div>
      <div class="slot-tabs">
        ${slots.map((s) => `<button class="slot-tab ${this.garageSlot === s.id ? 'active' : ''}" data-slot="${s.id}">${s.label}</button>`).join('')}
      </div>
      <div id="garage-toast" class="form-msg"></div>
      <div class="gear-grid">${cardsHtml}</div>
    `;

    const pvCanvas = document.getElementById('garage-preview-canvas');
    if (pvCanvas) {
      if (this.previewRenderer) this.previewRenderer.stop();
      this.previewRenderer = new GaragePreviewRenderer(pvCanvas);
      this.previewRenderer.start(p);
    }

    root.querySelectorAll('.slot-tab').forEach((b) => {
      b.addEventListener('click', () => {
        this.garageSlot = b.dataset.slot;
        this.renderGarage();
      });
    });

    root.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        const toast = document.getElementById('garage-toast');
        try {
          if (action === 'equip') {
            await api.equipItem(id);
            audio.playCoin();
          } else if (action === 'upgrade') {
            await api.upgradeItem(id);
            audio.playUpgrade();
          } else if (action === 'buy') {
            await api.buyItem(id);
            audio.playUpgrade();
          }
        } catch (err) {
          if (toast) {
            toast.className = 'form-msg err';
            toast.textContent = err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message;
          }
        }
      });
    });
  }

  renderCommanders() {
    const root = document.getElementById('tab-commander');
    if (!root) return;
    const p = api.player;
    const cmds = IE_REGISTRY.getAllCommanders();
    const lang = getLang();

    const cards = cmds.map((c) => {
      const active = p.equipped?.commander === c.id;
      const passiveDesc = lang === 'en' ? c.passiveDescEn : c.passiveDescAr;
      const ultName = lang === 'en' ? c.ultimateNameEn : c.ultimateNameAr;
      return `
        <div class="cmd-card ${active ? 'active' : ''}">
          <img src="${c.portrait}" alt="${localizeName(c)}" class="cmd-portrait" />
          <div class="cmd-body">
            <h3>${localizeName(c)}</h3>
            <div class="cmd-meta"><strong>${t('passiveLabel')}:</strong> ${passiveDesc}</div>
            <div class="cmd-meta"><strong>${t('ultLabel')}:</strong> ${ultName}</div>
            <button class="btn-gold ${active ? 'disabled' : ''}" data-cmd="${c.id}" ${active ? 'disabled' : ''}>
              ${active ? t('activeCommander') : t('selectCommander')}
            </button>
          </div>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="panel-header">
        <h2>${t('commanderTitle')}</h2>
        <p class="panel-sub">${t('ultCooldownNote')}</p>
      </div>
      <div class="cmd-list">${cards}</div>
    `;

    root.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.cmd;
        await api.equipCommander(id);
        audio.playUpgrade();
        audio.speakCommander(IE_REGISTRY.getCommanderSafe(id));
      });
    });
  }

  openAuthModal(show) {
    const modal = document.getElementById('modal-auth');
    if (!modal) return;
    if (show) {
      this._renderAuthModal();
      modal.classList.remove('hidden');
    } else {
      modal.classList.add('hidden');
    }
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
      if (this.authMode === 'register') {
        await api.register({ username, password, displayName });
      } else {
        await api.login({ username, password });
      }
      audio.playUpgrade();
      this.openAuthModal(false);
    } catch (err) {
      if (msgEl) {
        msgEl.className = 'form-msg err';
        msgEl.textContent = err.message || 'Auth Error';
      }
    }
  }
}
