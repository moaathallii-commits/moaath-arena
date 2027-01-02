import { CARDS_24_CATALOG, loadCards24State, getCardRadarCost, activateCardRadar, claimExtractedCard24 } from '../config/cards_24_radar.js';
import { tacticalGuideUI } from './tactical_guide.js';
/**
 * Infinite Evolution — AAA Shell Controller (v1.2.0 Radical UI Overhaul)
 *  - Clean 3-Element Top Bar: Avatar Pill | 3D Coin Capsule (+ Shop) | Settings Gear
 *  - Live Hangar Home Lobby showing your actual equipped car + commander + swipeable Chapter Carousel
 *  - Unified Settings Modal (SFX, Music, Language, Server Status, Account)
 */
import { bus } from '../core/event_bus.js';
import { assetStreamer } from '../core/asset_streamer.js';
import { t, toggleLang, localizeName } from '../config/i18n.js';
import { IE_REGISTRY, STAGES_PER_CHAPTER } from '../config/registry.js';
import { calcUpgradeCost } from '../config/catalog.js';
import { DIFFICULTY_TIERS, getDifficultyConfig, getStageDifficultyUnlock, getStageStarsForDifficulty, isStagePlayableInDifficulty, recordDifficultyClear } from '../config/waves_choreographed.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { Hangar3D } from '../engine3d/hangar_3d.js';
import { getGfxQuality, cycleGfxQuality } from '../engine3d/three_bridge.js';
import { haptics } from '../core/haptics.js';
import { GaragePreviewRenderer } from '../engine/game_loop.js';
import { computeBonusCardStats } from '../config/meta_d2.js';
import { d2MetaUI } from './d2_meta_ui.js';
import { liveopsUI } from './liveops_e1_ui.js';
import { storyUI } from './story_ui.js';
import { endgameE2UI } from './endgame_e2_ui.js';
import { ENDLESS_CONFIG, RAID_BOSS_MAP, countUnclaimedAchievements, getRaidDailyState, calcPlayerCombatPower, calcRecommendedStageCP, getCpReadiness } from '../config/endgame_e2.js';
import { hasSeenChapterBriefing } from '../config/story_lore.js';
import { countUnclaimedLiveOps, getLoginStreakState, getDailyMissionState, getSeasonProgress } from '../config/liveops_e1.js';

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
    this.highestUnlockedSeen = 1;
    this.selectedDifficulty = 'normal';
    this.viewChapter = 1;
    this.authMode = 'register';
    this.hangarRenderer = null;
    this.energyTickId = null;
    this._launching = false;

    this._bindGlobalControls();

    bus.on('player:updated', () => this.refreshAll());
    bus.on('i18n:changed', () => this.refreshAll());
    bus.on('net:status', () => this._updateSettingsStatus());
    bus.on('run:autopaused', () => this.hud.showPause(true));
    bus.on('assets:progress', (st) => this._updateAssetSyncPill(st));
    bus.on('shop:coins_granted', (payload) => this._showCoinGrantBanner(payload));
  }

  _bindGlobalControls() {
    // Unlock & gently fade in Hangar Menu Music on first user touch!
    const unlockOnce = () => {
      audio.unlock();
      if (document.getElementById('game-stage')?.classList.contains('hidden')) audio.startMenuMusic();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    // v3.3.0 (#330): Auto-sync player balance when returning from WhatsApp / Sham Cash!
    const triggerResumeSync = (force = false) => {
      if (document.hidden) return;
      const inStage = !document.getElementById('game-stage')?.classList.contains('hidden');
      if (!inStage) {
        api.syncPlayerState?.(force).then((res) => {
          if (!res) setTimeout(() => api.syncPlayerState?.(true).catch(() => {}), 2200);
        }).catch(() => {});
      }
    };
    // v4.8.1: P1 Auto-Pause battle immediately on Android system dialogs (low battery / calls / app switch)
    const triggerAutoPause = () => {
      try {
        const gScreen = document.getElementById('screen-game');
        const pBtn = document.getElementById('btn-hud-pause');
        const pModal = document.getElementById('modal-pause') || document.getElementById('pause-modal');
        const alreadyPaused = pModal && !pModal.classList.contains('hidden');
        if (gScreen && !gScreen.classList.contains('hidden') && !alreadyPaused && pBtn) {
          pBtn.click();
        }
      } catch {}
    };
    window.addEventListener('blur', triggerAutoPause);
    window.addEventListener('focus', () => triggerResumeSync(false));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) triggerAutoPause();
      else triggerResumeSync(true);
    });
    const capApp = window.Capacitor?.Plugins?.App;
    if (capApp?.addListener) {
      capApp.addListener('appStateChange', (st) => {
        if (st?.isActive) triggerResumeSync(true);
        else triggerAutoPause();
      });
    }
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        this.switchTab(btn.dataset.tab);
      });
    });

    // 3-Element Top Bar bindings
    document.getElementById('btn-top-profile')?.addEventListener('click', () => {
      audio.playClick();
      this.openAuthModal(true);
    });
    document.getElementById('btn-top-add-coins')?.addEventListener('click', () => {
      audio.playClick();
      this.switchTab('shop');
    });
    document.getElementById('btn-top-energy')?.addEventListener('click', () => {
      audio.playClick();
      this.openEnergyModal();
    });
    if (!this.energyTickId) {
      this.energyTickId = setInterval(() => this._updateEnergyTopBar(), 1000);
    }
    document.getElementById('btn-top-settings')?.addEventListener('click', () => {
      audio.playClick();
      this.openSettingsModal(true);
    });

    // Settings Modal bindings
    document.getElementById('btn-set-sfx')?.addEventListener('click', () => {
      audio.setSfxEnabled(!audio.sfxEnabled);
      audio.playClick();
      this._renderSettingsModal();
    });
    
    // v5.3.0 Independent Tactical Radio Toggle
    const btnRadio = document.getElementById('btn-set-radio');
    const syncRadioBtn = () => {
      if (!btnRadio) return;
      const isEn = document.documentElement.lang === 'en';
      const lbl = document.getElementById('lbl-set-radio');
      if (lbl) lbl.textContent = isEn ? 'Tactical Radio' : 'الراديو القتالي';
      btnRadio.textContent = audio.radioEnabled
        ? (isEn ? '📻 ON' : '📻 مفعّل')
        : (isEn ? '🔇 OFF' : '🔇 مكتوم');
      btnRadio.className = `btn-3d btn-3d-compact ${audio.radioEnabled ? 'btn-3d-cyan' : 'btn-3d-dark'}`;
    };
    syncRadioBtn();
    btnRadio?.addEventListener('click', () => {
      audio.unlock();
      audio.setRadioEnabled(!audio.radioEnabled);
      syncRadioBtn();
    });
    bus.on('lang:changed', syncRadioBtn);

    document.getElementById('btn-set-music')?.addEventListener('click', () => {
      audio.setMusicEnabled(!audio.musicEnabled);
      audio.playClick();
      this._renderSettingsModal();
    });
    document.getElementById('btn-set-haptics')?.addEventListener('click', () => {
      haptics.setEnabled(!haptics.enabled);
      haptics.light();
      audio.playClick();
      this._renderSettingsModal();
    });
    document.getElementById('btn-set-quality')?.addEventListener('click', () => {
      cycleGfxQuality();
      audio.playClick();
      this._renderSettingsModal();
    });
    document.getElementById('btn-set-prologue')?.addEventListener('click', () => { try { localStorage.removeItem('ie_opening_story_seen_v1'); } catch {}
      this.openSettingsModal(false);
      this.launchPrologue();
    });
    document.getElementById('btn-set-lang')?.addEventListener('click', () => {
      toggleLang();
      this._renderSettingsModal();
    });
    document.getElementById('btn-set-account')?.addEventListener('click', () => {
      this.openSettingsModal(false);
      this.openAuthModal(true);
    });
    document.getElementById('btn-settings-close')?.addEventListener('click', () => this.openSettingsModal(false));

    // Auth Modal bindings
    document.getElementById('btn-auth-close')?.addEventListener('click', () => this.openAuthModal(false));
    document.getElementById('btn-auth-switch')?.addEventListener('click', () => {
      this.authMode = this.authMode === 'register' ? 'login' : 'register';
      this._renderAuthModal();
    });
    document.getElementById('form-auth')?.addEventListener('submit', (e) => this._handleAuthSubmit(e));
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

  _destroyHangar() {
    if (this.hangarRenderer) {
      if (typeof this.hangarRenderer.destroy === 'function') this.hangarRenderer.destroy();
      else this.hangarRenderer.stop();
      this.hangarRenderer = null;
    }
  }

  switchTab(tab) {
    tacticalGuideUI.init(this.game);

    if (this.activeTab === 'garage' && tab !== 'garage') this.garageUI.leave();
    if (this.activeTab === 'home' && tab !== 'home') this._destroyHangar();
    this.activeTab = tab;

    const shell = document.getElementById('shell-ui');
    if (shell && TAB_BACKGROUNDS[tab]) {
      shell.style.backgroundImage = `linear-gradient(180deg, rgba(7,12,24,0.78), rgba(7,12,24,0.94)), url('${TAB_BACKGROUNDS[tab]}')`;
    }

    document.querySelectorAll('.tab-view').forEach((v) => v.classList.add('hidden'));
    document.getElementById(`tab-${tab}`)?.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });

    if (tab === 'shop' || tab === 'garage' || tab === 'home') api.syncPlayerState?.(false).catch(() => {});
    if (tab === 'home') this.renderHome();
    else if (tab === 'garage') this.garageUI.enter();
    else if (tab === 'commander') this.commanderUI.render();
    else if (tab === 'shop') this.shopUI.render();
    else if (tab === 'referral') this.referralUI.refresh();
  }

  refreshAll() {
    /* v560_no_hangar_during_game */ const _gsEl = document.getElementById('game-stage'); const _inArenaNow = Boolean(_gsEl && !_gsEl.classList.contains('hidden')); if (_inArenaNow) { try { this._renderTopBar?.(); } catch {} try { this._renderEnergyModalBody?.(); } catch {} return; }

    const p = api.player;
    const unlockedStage = Math.min(IE_REGISTRY.getMaxCampaignStage(), Math.max(1, p?.campaignStage || 1));
    if (unlockedStage > this.highestUnlockedSeen) {
      this.highestUnlockedSeen = unlockedStage;
      this.selectedStage = unlockedStage;
    } else if (this.selectedStage > unlockedStage) {
      this.selectedStage = unlockedStage;
    }
    this.viewChapter = Math.ceil(this.selectedStage / STAGES_PER_CHAPTER);

    // Update Clean 3-Element Top Bar
    const cmd = IE_REGISTRY.getCommanderSafe(p?.equipped?.commander);
    const avImg = document.getElementById('top-cmd-avatar');
    if (avImg && cmd?.avatar) avImg.src = cmd.avatar;
    const nameEl = document.getElementById('top-player-name');
    if (nameEl) {
      const isEnLang = document.documentElement.lang === 'en';
      const rawName = p?.displayName || '';
      nameEl.textContent = (!rawName || (isEnLang && rawName === '\u0628\u0637\u0644 \u0627\u0644\u0637\u0631\u064a\u0642')) ? (isEnLang ? 'Road Champion' : '\u0628\u0637\u0644 \u0627\u0644\u0637\u0631\u064a\u0642') : rawName;
    }
    const subEl = document.getElementById('top-player-sub');
    const maxCh = Math.max(1, IE_REGISTRY.getAllChapters().length || 3);
    const curCh = Math.min(maxCh, Math.max(1, Math.ceil(unlockedStage / STAGES_PER_CHAPTER)));
    const activeTitle = p?.achievements?.activeTitle || '';
      if (subEl) subEl.textContent = activeTitle ? `👑 ${activeTitle} • ${t('chapterLabel')} ${curCh}` : `${t('chapterLabel')} ${curCh} • ${p?.isGuest ? t('accountGuest') : t('accountRegistered')}`;

    const coinsEl = document.getElementById('top-coins');
    if (coinsEl) coinsEl.textContent = (p?.coins ?? 0).toLocaleString('en-US');
    this._updateEnergyTopBar();

    // Bottom Nav labels + FTUE upgrade indicator
    document.querySelector('[data-tab="home"] .nav-lbl').textContent = t('navHome');
    document.querySelector('[data-tab="garage"] .nav-lbl').textContent = t('navGarage');
    document.querySelector('[data-tab="commander"] .nav-lbl').textContent = t('navCommander');
    document.querySelector('[data-tab="shop"] .nav-lbl').textContent = t('navShop');
    document.querySelector('[data-tab="referral"] .nav-lbl').textContent = t('navReferral');

    const garageDot = document.getElementById('nav-garage-dot');
    if (garageDot) garageDot.classList.toggle('hidden', !this._hasAffordableUpgrade(p));

    const shellHidden = document.getElementById('shell-ui')?.classList.contains('hidden');
    if (shellHidden) return;
    if (this.activeTab === 'home') this.renderHome();
    else if (this.activeTab === 'garage') this.garageUI.refresh();
    else if (this.activeTab === 'commander') this.commanderUI.render();
    else if (this.activeTab === 'shop') this.shopUI.render();
    else if (this.activeTab === 'referral') this.referralUI.render();
  }

  /**
   * AAA Live Hangar Home Screen — Equipped Vehicle Bay + Active Commander + Swipeable Chapter Carousel + Massive 3D Launch Button!
   */
  renderHome() {
    if (document.getElementById('shell-ui')?.classList.contains('hidden')) return;
    const root = document.getElementById('tab-home');
    if (!root) return;
    this._destroyHangar();
    const p = api.player;
    const unlockedStage = Math.min(IE_REGISTRY.getMaxCampaignStage(), Math.max(1, p?.campaignStage || 1));
    const chapters = IE_REGISTRY.getAllChapters();
    const ch = IE_REGISTRY.getChapterSafe(this.viewChapter);
    const boss = IE_REGISTRY.getBossSafe(ch.bossId);
    const cmd = IE_REGISTRY.getCommanderSafe(p?.equipped?.commander);
    const car = IE_REGISTRY.getItemSafe(p?.equipped?.car, 'car');
    const tdItem = p?.activeTestDrive?.itemId ? IE_REGISTRY.items.get(p.activeTestDrive.itemId) : null;

    const startStage = (ch.chapter - 1) * STAGES_PER_CHAPTER + 1;
    const curDiffPill = this.selectedDifficulty || 'normal';
    const stagePills = [0, 1, 2, 3, 4, 5, 6].map((offset) => {
      const s = startStage + offset;
      const unlocked = isStagePlayableInDifficulty(s, curDiffPill, p);
      const starsCnt = getStageStarsForDifficulty(s, curDiffPill, p);
      const isBoss = offset === STAGES_PER_CHAPTER - 1;
      const isConvoy = offset === 3;
      const active = s === this.selectedStage;
      const starsHtml = starsCnt > 0
        ? `<span class="stage-pill-stars s${starsCnt}">${'★'.repeat(starsCnt)}${'☆'.repeat(3 - starsCnt)}</span>`
        : (!unlocked ? `<span class="stage-pill-lock">🔒</span>` : `<span class="stage-pill-stars empty">☆☆☆</span>`);
      return `
        <button class="stage-pill-3d ${unlocked ? 'unlocked' : 'locked'} ${starsCnt > 0 ? 'cleared' : ''} ${active ? 'selected' : ''} ${isBoss ? 'boss' : ''} ${isConvoy ? 'convoy' : ''}"
          data-stage="${s}" ${unlocked ? '' : 'disabled'}>
          <span class="stage-pill-num">${isBoss ? '<span class="skull">☠</span>' : (isConvoy ? '<span class="convoy-ico">🎁</span>' : '')}${s}</span>
          ${starsHtml}
        </button>
      `;
    }).join('');

    const albSt = computeBonusCardStats(p?.bonusCards);
    const ls = getLoginStreakState(p, undefined);
    const dm = getDailyMissionState(p, undefined);
    const sp = getSeasonProgress(p);
    const mReady = [2, 12000, 100, 1, 1].filter((tgt, idx) => {
      const ids = ['m_runs_2', 'm_meters_12k', 'm_coins_100', 'm_upgrade_1', 'm_win_1'];
      return !dm.claimed[ids[idx]] && Number(dm.progress[ids[idx]] || 0) >= tgt;
    }).length + (dm.bonusReady ? 1 : 0);
    let pReady = 0;
    for (let lv = 1; lv <= sp.tier; lv++) {
      if (!sp.claimedFree[`t${lv}`]) pReady++;
      if (sp.vip && !sp.claimedVip[`t${lv}`]) pReady++;
    }

    root.innerHTML = `
    <div class="aaa-lobby-stage">
      <div class="hangar-top-strip">
        <span class="hangar-car-tag">${localizeName(car)}</span>
        <span class="hangar-ver-tag" dir="ltr">v${BUILD_META.versionName} #${BUILD_META.versionCode}</span>
      </div>
        <button type="button" class="asset-sync-pill hidden" id="lobby-asset-sync-pill"></button>

      <div class="aaa-hangar-canvas-wrap">
        <span class="orbit-hint-pill">↻ ${t('hangarOrbitHint')}</span>
        <canvas id="home-hangar-canvas"></canvas>

        <!-- Start Floating Rail: Meta (Album / 3D Crates / Cosmetics) -->
        <div class="lobby-side-rail rail-start">
          <button class="rail-fab cyan" id="btn-home-album">
            <span class="rf-ico">🃏</span>
            <span class="rf-lbl">${t('albumTitle').split(' ')[0]}</span>
            <span class="rf-sub" dir="ltr">${albSt.ownedCount}/30</span>
          </button>
          <button class="rail-fab gold" id="btn-home-crates">
            <span class="rf-ico">🎁</span>
            <span class="rf-lbl">${t('openCrates3D')}</span>
          </button>
          
        </div>

        <!-- End Floating Rail: LiveOps (7-Day Login / Daily Missions / Season Pass S1) -->
        <div class="lobby-side-rail rail-end">
          <button class="rail-fab gold" id="btn-home-daily">
            <span class="rf-ico">\ud83c\udfaf</span>
            <span class="rf-lbl">${document.documentElement.lang === 'en' ? 'Daily' : '\u064a\u0648\u0645\u064a'}</span>
            ${((ls.canClaim ? 1 : 0) + mReady) > 0 ? `<span class="lo-badge-dot">${(ls.canClaim ? 1 : 0) + mReady}</span>` : ''}
          </button>
          <button class="rail-fab purple" id="btn-home-pass">
            <span class="rf-ico">🏆</span>
            <span class="rf-lbl">${t('loTabPass')}</span>
            <span class="rf-sub" dir="ltr">Lv.${sp.tier}</span>
            ${pReady > 0 ? `<span class="lo-badge-dot">${pReady}</span>` : ''}
          </button>
        </div>

        <!-- Sleek Commander Avatar Chip -->
        <button class="aaa-cmd-chip" id="btn-home-cmd-jump">
          <img src="${cmd.avatar || cmd.portrait}" alt="${localizeName(cmd)}" />
          <span>${localizeName(cmd).split('-')[0].trim()}</span>
        </button>
      </div>

      ${tdItem
        ? `<div class="hangar-tip-strip td">⚡ ${t('testDriveActiveTag')}: <strong>${localizeName(tdItem)}</strong></div>`
        : (unlockedStage > 3 && albSt.ownedCount > 0
          ? `<div class="hangar-tip-strip">🃏 ${t('albumTitle')} (${albSt.ownedCount}/30): <strong dir="ltr">🔥+${albSt.dmgPct}% • 🛡+${albSt.hpPct}% • 🪙+${albSt.coinsPct}%</strong></div>`
          : `<div class="hangar-tip-strip">${t('ftueBanner')}</div>`)
      }
    </div>

    <div class="e2-lobby-strip">
      <button class="e2-strip-btn endless" id="btn-home-endless">∞ ${document.documentElement.lang === 'en' ? 'Endless' : 'اللانهائي'}</button>
      <button class="e2-strip-btn raids" id="btn-home-raids">👹 ${document.documentElement.lang === 'en' ? '10 Raids' : 'غارات 10'}${getRaidDailyState(p, api.getTrustedNowMs()).left > 0 ? `<span class="e2-strip-dot">${getRaidDailyState(p, api.getTrustedNowMs()).left}</span>` : ''}</button>
      <button class="e2-strip-btn clans" id="btn-home-clans">🛡️ ${document.documentElement.lang === 'en' ? 'League & Clans' : 'دوري وعشائر'}${countUnclaimedAchievements(p) > 0 ? `<span class="e2-strip-dot">${countUnclaimedAchievements(p)}</span>` : ''}</button>
    </div>

    <div class="chapter-carousel-card compact-aaa" id="home-chapter-card" style="background-image: linear-gradient(135deg, rgba(7,12,24,0.88), rgba(7,12,24,0.68)), url('${ch.roadAsset}')">
        <div class="carousel-head">
          <button class="carousel-arrow" id="btn-ch-prev" ${this.viewChapter <= 1 ? 'disabled' : ''}>‹</button>
          <div class="carousel-title-mid">
            <span class="ch-tag">${t('chapterLabel')} ${ch.chapter} / ${chapters.length}</span>
            <h3>${localizeName(ch)}</h3>
          </div>
          <button class="carousel-arrow" id="btn-ch-next" ${this.viewChapter >= chapters.length ? 'disabled' : ''}>›</button>
        </div>

        <div class="carousel-boss-mini">
          <div class="cbm-left">
            <img src="${boss.asset}" alt="${localizeName(boss)}" />
            <div>
              <small>${t('bossStageTag')} ${t('chapterLabel')} ${ch.chapter}</small>
              <strong>${localizeName(boss)}</strong>
            </div>
          </div>
          <button class="btn-ch-story" id="btn-home-story">📖 ${document.documentElement.lang === 'en' ? 'Story 25' : 'القصة 25'}</button>
        </div>

        ${(() => {
          const myCp = calcPlayerCombatPower(p);
          this._syncDifficultyForStage(p);
        const diffCfg = getDifficultyConfig(this.selectedDifficulty);
        const recCp = Math.round(calcRecommendedStageCP(this.selectedStage) * (diffCfg.cpMult || 1));
        const rd = getCpReadiness(myCp, recCp);
        const isAr = document.documentElement.lang !== 'en';
        return this._renderDifficultyStrip(p) + `<div id="home-cp-bar-main" class="cp-compare-bar ${rd.status}">
            <span class="cp-nums">⚡ ${isAr ? 'قوتك' : 'CP'} <strong class="cyan" dir="ltr">${myCp.toLocaleString('en-US')}</strong> / <span dir="ltr">${recCp.toLocaleString('en-US')}</span></span>
            <span class="cp-status-tag" style="color:${rd.color}">${isAr ? rd.labelAr : rd.labelEn}</span>
          </div>`;
        })()}
        <div class="stage-row stages-7">${stagePills}</div>
      </div>

      <div class="c24-bar">
            <button class="c24-btn" id="btn-c24-album" type="button">🃏 البطاقات (${loadCards24State().unlocked.length}/24)</button>
            <button class="c24-btn radar" id="btn-c24-radar" type="button">📡 رادار ${loadCards24State().radarStage ? ('م' + loadCards24State().radarStage) : (getCardRadarCost() + '🪙')}</button>
          </div>
          <button class="btn-3d btn-3d-launch" id="btn-launch-stage">
        <span class="btn-sweep"></span>
        <span class="launch-play-tri">▶</span>
        <span>${t('playNow')} — ${t('stageLabel')} ${this.selectedStage}</span>
      </button>
    `;

    // Start Live Hangar Showcase Renderer
    const hCanvas = document.getElementById('home-hangar-canvas');
    if (hCanvas) {
      try { this.hangarRenderer = new Hangar3D(hCanvas, { fireEnabled: false, width: 340, height: 222 }); }
      catch { this.hangarRenderer = new GaragePreviewRenderer(hCanvas, { fireEnabled: false, width: 340, height: 222 }); }
      this.hangarRenderer.start(p, null);
    }

    document.getElementById('lobby-asset-sync-pill')?.addEventListener('click', () => { audio.playClick(); assetStreamer.togglePause(); });
    this._updateAssetSyncPill(assetStreamer.getStatus());
    document.getElementById('btn-home-album')?.addEventListener('click', () => d2MetaUI.openAlbumModal());
    document.getElementById('btn-home-crates')?.addEventListener('click', () => d2MetaUI.openCrateSelector());
    liveopsUI.setShamCashHandler((order) => this.shopUI.openShamCashModal(order));
    document.getElementById('btn-home-daily')?.addEventListener('click', () => liveopsUI.open(ls.canClaim ? 'login' : 'missions'));
    document.getElementById('btn-home-pass')?.addEventListener('click', () => liveopsUI.open('pass'));
    document.getElementById('btn-home-cmd-jump')?.addEventListener('click', () => {
      audio.playClick();
      this.switchTab('commander');
    });
    endgameE2UI.setLaunchHandlers({
      onLaunchEndless: () => this.launchEndless(),
      onLaunchRaid: (rbId) => this.launchRaidBoss(rbId),
      onLaunchSkillLeague: () => this.launchSkillLeague()
    });
    document.getElementById('btn-home-endless')?.addEventListener('click', () => endgameE2UI.open('endless'));
    document.getElementById('btn-home-raids')?.addEventListener('click', () => endgameE2UI.open('raids'));
    document.getElementById('btn-home-clans')?.addEventListener('click', () => endgameE2UI.open(countUnclaimedAchievements(p) > 0 ? 'league' : 'clans'));
    this._bindChapterCardEvents();
    document.getElementById('btn-c24-album')?.addEventListener('click', () => {
      const st = loadCards24State();
      const isAr = document.documentElement.lang !== 'en';
      const set = new Set(st.unlocked);
      const tEl = document.getElementById('c24-title');
      if (tEl) tEl.textContent = isAr ? `🃏 ألبوم البطاقات الدائمة (${st.unlocked.length}/24)` : `🃏 Permanent Cards (${st.unlocked.length}/24)`;
      const rEl = document.getElementById('c24-radar-info');
      if (rEl) rEl.textContent = st.radarStage
        ? (isAr ? `📡 الرادار نشط: صندوق بطاقة مضمون 100% في المرحلة ${st.radarStage}!` : `📡 Radar Active: 100% Card Crate in Stage ${st.radarStage}!`)
        : (isAr ? 'فرصة السقوط الطبيعية 3.5%–6.5%، أو استخدم الرادار لضمان 100%.' : 'Natural drop 3.5%–6.5%, or use Radar for 100% guarantee.');
      const gEl = document.getElementById('c24-grid');
      if (gEl) gEl.innerHTML = CARDS_24_CATALOG.map(c => {
        const own = set.has(c.id);
        return `<div class="c24-card ${own ? 'owned' : ''}"><img src="${c.img}" alt="${c.en}" loading="lazy" /><div style="font-size:12px;color:${own ? '#fef08a' : '#94a3b8'};"><strong>${isAr ? c.ar : c.en}</strong></div><div style="color:#cbd5e1;margin-top:2px;font-size:10px;">${isAr ? c.descAr : c.descEn}</div></div>`;
      }).join('');
      document.getElementById('c24-modal')?.classList.add('open');
    });
    document.getElementById('btn-c24-radar')?.addEventListener('click', () => {
      const st = loadCards24State();
      const isAr = document.documentElement.lang !== 'en';
      if (st.radarStage) {
        this.toast?.(isAr ? `📡 الرادار يحدد المرحلة ${st.radarStage} حالياً!` : `📡 Radar already locked on Stage ${st.radarStage}!`);
        return;
      }
      const cost = getCardRadarCost();
      if ((api.player?.coins || 0) < cost) {
        this.toast?.(isAr ? `تحتاج ${cost} عملة لتشغيل الرادار` : `Need ${cost} coins for Card Radar`);
        return;
      }
      api.player.coins = Math.max(0, (api.player.coins || 0) - cost);
      api._saveLocalPlayer?.();
      const target = activateCardRadar(api.player?.campaignStage || 1);
      const rBtn = document.getElementById('btn-c24-radar');
      if (rBtn) rBtn.textContent = `📡 رادار م${target}`;
      this.toast?.(isAr ? `📡 تم رصد بطاقة نادرة في المرحلة ${target} (مضمونة 100%)!` : `📡 Rare Card detected in Stage ${target} (100%)!`);
    });
    document.getElementById('btn-launch-stage')?.addEventListener('click', () => {
      const targetCh = Math.ceil(this.selectedStage / STAGES_PER_CHAPTER);
      if (!hasSeenChapterBriefing(targetCh)) {
        storyUI.openChapterBriefing(targetCh, () => this.launchStage(this.selectedStage));
      } else {
        this.launchStage(this.selectedStage);
      }
    });
  }

  _syncDifficultyForStage(p, stageOverride = null) {
    const stg = stageOverride != null ? stageOverride : this.selectedStage;
    const unl = getStageDifficultyUnlock(stg, p || api.player);
    if (this.selectedDifficulty === 'nightmare' && !unl.nightmare) {
      this.selectedDifficulty = unl.heroic ? 'heroic' : 'normal';
    } else if (this.selectedDifficulty === 'heroic' && !unl.heroic) {
      this.selectedDifficulty = 'normal';
    }
    return unl;
  }

  _renderDifficultyStrip(p) {
    const unl = this._syncDifficultyForStage(p);
    const isAr = document.documentElement.lang !== 'en';
    const order = ['normal', 'heroic', 'nightmare'];
    return '<div class="diff-selector-row">' + order.map((id) => {
      const df = DIFFICULTY_TIERS[id];
      const ok = Boolean(unl[id]);
      const active = this.selectedDifficulty === id;
      const done = Boolean(unl.cleared[id]);
      const bonusTxt = df.coinMult > 1 ? (' +' + Math.round((df.coinMult - 1) * 100) + '%') : '';
      const lbl = (isAr ? df.nameAr : df.nameEn) + bonusTxt;
      return `<button type="button" class="diff-pill ${id} ${active ? 'active' : ''} ${ok ? '' : 'locked'}" data-diff="${id}" ><span>${ok ? df.starsTag : '\ud83d\udd12'} ${lbl}${done ? ' \u2713' : ''}</span></button>`;
    }).join('') + '</div>';
  }

  _bindChapterCardEvents() {
    const chapters = IE_REGISTRY.getAllChapters();
    const syncStageForViewChapter = () => { const uMax = Math.min(IE_REGISTRY.getMaxCampaignStage(), Math.max(1, api.player?.campaignStage || 1)); const cStart = (this.viewChapter - 1) * STAGES_PER_CHAPTER + 1; if (cStart <= uMax) this.selectedStage = Math.min(this.viewChapter * STAGES_PER_CHAPTER, uMax); };
    document.getElementById('btn-ch-prev')?.addEventListener('click', () => { if (this.viewChapter > 1) { audio.playClick(); this.viewChapter -= 1; syncStageForViewChapter(); this._updateChapterCardOnly(); } });
    document.getElementById('btn-ch-next')?.addEventListener('click', () => { if (this.viewChapter < chapters.length) { audio.playClick(); this.viewChapter += 1; syncStageForViewChapter(); this._updateChapterCardOnly(); } });
    document.querySelectorAll('#home-chapter-card .stage-pill-3d.unlocked').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedStage = Number(btn.dataset.stage);
        audio.playCoin();
        this._updateChapterCardOnly();
      });
    });
    document.getElementById('btn-home-story')?.addEventListener('click', () => {
      storyUI.openChapterBriefing(this.viewChapter, null);
    });
    document.querySelectorAll('#home-chapter-card [data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const diffId = btn.dataset.diff || 'normal';
        const unlNow = getStageDifficultyUnlock(this.selectedStage, api.player);
        if (!unlNow[diffId]) {
          audio.playClick();
          const isArD = document.documentElement.lang !== 'en';
          const reqName = diffId === 'nightmare' ? (isArD ? 'كابوس' : 'Nightmare') : (isArD ? 'بطولي' : 'Heroic');
          const msg = this.selectedStage > 1
            ? (isArD ? `🔒 يجب إنهاء المراحل 1 إلى ${this.selectedStage - 1} بصعوبة «${reqName}» أولاً!` : `🔒 Clear Stages 1–${this.selectedStage - 1} on ${reqName} first!`)
            : (isArD ? `🔒 أكمل المرحلة 1 بالصعوبة السابقة أولاً!` : `🔒 Clear Stage 1 on previous difficulty first!`);
          this._showToast?.(msg);
          return;
        }
        this.selectedDifficulty = diffId;
        audio.playClick();
        this._updateChapterCardOnly();
      });
    });
  }

  /**
   * Zero-Flicker Chapter & Stage Switcher: updates ONLY the Chapter Card & Launch button
   * while keeping the live 3D Hangar WebGL scene untouched!
   */
  _updateChapterCardOnly() {
    const card = document.getElementById('home-chapter-card');
    if (!card) { this.renderHome(); return; }
    const p = api.player;
    const unlockedStage = Math.min(IE_REGISTRY.getMaxCampaignStage(), Math.max(1, p?.campaignStage || 1));
    const chapters = IE_REGISTRY.getAllChapters();
    const ch = IE_REGISTRY.getChapterSafe(this.viewChapter);
    const boss = IE_REGISTRY.getBossSafe(ch.bossId);
    const startStage = (ch.chapter - 1) * STAGES_PER_CHAPTER + 1;
    const curDiffPill = this.selectedDifficulty || 'normal';
    const stagePills = [0, 1, 2, 3, 4, 5, 6].map((offset) => {
      const s = startStage + offset;
      const unlocked = isStagePlayableInDifficulty(s, curDiffPill, p);
      const starsCnt = getStageStarsForDifficulty(s, curDiffPill, p);
      const isBoss = offset === STAGES_PER_CHAPTER - 1;
      const isConvoy = offset === 3;
      const active = s === this.selectedStage;
      const starsHtml = starsCnt > 0
        ? `<span class="stage-pill-stars s${starsCnt}">${'★'.repeat(starsCnt)}${'☆'.repeat(3 - starsCnt)}</span>`
        : (!unlocked ? `<span class="stage-pill-lock">🔒</span>` : `<span class="stage-pill-stars empty">☆☆☆</span>`);
      return `
        <button class="stage-pill-3d ${unlocked ? 'unlocked' : 'locked'} ${starsCnt > 0 ? 'cleared' : ''} ${active ? 'selected' : ''} ${isBoss ? 'boss' : ''} ${isConvoy ? 'convoy' : ''}"
          data-stage="${s}" ${unlocked ? '' : 'disabled'}>
          <span class="stage-pill-num">${isBoss ? '<span class="skull">☠</span>' : (isConvoy ? '<span class="convoy-ico">🎁</span>' : '')}${s}</span>
          ${starsHtml}
        </button>
      `;
    }).join('');

    card.style.backgroundImage = `linear-gradient(135deg, rgba(7,12,24,0.88), rgba(7,12,24,0.68)), url('${ch.roadAsset}')`;
    card.innerHTML = `
      <div class="carousel-head">
        <button class="carousel-arrow" id="btn-ch-prev" ${this.viewChapter <= 1 ? 'disabled' : ''}>‹</button>
        <div class="carousel-title-mid">
          <span class="ch-tag">${t('chapterLabel')} ${ch.chapter} / ${chapters.length}</span>
          <h3>${localizeName(ch)}</h3>
        </div>
        <button class="carousel-arrow" id="btn-ch-next" ${this.viewChapter >= chapters.length ? 'disabled' : ''}>›</button>
      </div>
      <div class="carousel-boss-mini">
        <div class="cbm-left">
          <img src="${boss.asset}" alt="${localizeName(boss)}" />
          <div>
            <small>${t('bossStageTag')} ${t('chapterLabel')} ${ch.chapter}</small>
            <strong>${localizeName(boss)}</strong>
          </div>
        </div>
        <button class="btn-ch-story" id="btn-home-story">📖 ${document.documentElement.lang === 'en' ? 'Story 25' : 'القصة 25'}</button>
        </div>
        ${(() => {
          const myCp = calcPlayerCombatPower(p);
          this._syncDifficultyForStage(p);
        const diffCfg = getDifficultyConfig(this.selectedDifficulty);
        const recCp = Math.round(calcRecommendedStageCP(this.selectedStage) * (diffCfg.cpMult || 1));
        const rd = getCpReadiness(myCp, recCp);
        const isAr = document.documentElement.lang !== 'en';
        return this._renderDifficultyStrip(p) + `<div id="home-cp-bar-dyn" class="cp-compare-bar ${rd.status}">
            <span class="cp-nums">⚡ ${isAr ? 'قوتك' : 'CP'} <strong class="cyan" dir="ltr">${myCp.toLocaleString('en-US')}</strong> / <span dir="ltr">${recCp.toLocaleString('en-US')}</span></span>
            <span class="cp-status-tag" style="color:${rd.color}">${isAr ? rd.labelAr : rd.labelEn}</span>
          </div>`;
        })()}
        <div class="stage-row stages-7">${stagePills}</div>
    `;
    const lBtn = document.getElementById('btn-launch-stage');
    if (lBtn) {
      const dCfgBtn = getDifficultyConfig(this.selectedDifficulty);
      const dSuffix = this.selectedDifficulty !== 'normal' ? (' \u2022 ' + dCfgBtn.starsTag + ' ' + (document.documentElement.lang !== 'en' ? dCfgBtn.nameAr : dCfgBtn.nameEn)) : '';
      lBtn.innerHTML = `<span class="btn-sweep"></span><span class="launch-play-tri">\u25b6</span><span>${t('playNow')} \u2014 ${t('stageLabel')} ${this.selectedStage}${dSuffix}</span>`;
    }
    this._bindChapterCardEvents();
  }

  async launchEndless() {
    if (this._launching) return;
    const eState = api.getEnergyState();
    if (eState.energy < 1) {
      audio.playClick();
      this.openEnergyModal(eState.offlineLocked ? t('energyOfflineSync') : t('energyEmptyMsg'));
      return;
    }
    this._launching = true;
    audio.unlock();
    let runId = '';
    try {
      const runPromise = api.startRun(1, 'endless');
      runId = await Promise.race([runPromise, new Promise((res) => setTimeout(() => res('__FAST__'), 1200))]);
      if (runId === '__FAST__') {
        runId = '';
        runPromise.then((rid) => { if (rid && this.game) this.game.runId = rid; }).catch(() => {});
      }
    } catch (err) {
      if (err?.message === 'NO_ENERGY') { this._launching = false; this.openEnergyModal(t('energyEmptyMsg')); return; }
    }
    this.garageUI.leave();
    this._destroyHangar();
    document.getElementById('shell-ui')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.remove('hidden');
    this.game.clearFrame();
    this._showArenaCurtain(document.documentElement.lang === 'en' ? 'Endless Mode' : '\u0627\u0644\u0637\u0648\u0631 \u0627\u0644\u0644\u0627\u0646\u0647\u0627\u0626\u064a');
    this.hud.resetForStage(1, false, 'endless');
    
    this.hud.handlers.onReplayMode = () => this.launchEndless();
    tacticalGuideUI.init(this.game);
    this.game.onHudTick = (snap) => { this.hud.update(snap); tacticalGuideUI.updatePrologueCoach?.(snap); };
    this.game.onOfferRevive = (rid) => this.hud.showReviveOffer(rid);
    this.game.onRunEnd = (runRes) => {
      const kmBonus = Math.round((Number(runRes.meters || 0) / 1000) * ENDLESS_CONFIG.coinsPerKm);
      const collected = Math.min(ENDLESS_CONFIG.maxRoadCoinsCap, (runRes.roadCoins || 0) + (runRes.nearMissCoins || 0));
      const endBk = Math.min(20, Math.floor(Number(runRes.endlessBossKills || 0)));
      const endBossCoins = endBk > 0 ? Math.round(endBk * 50 + 15 * ((endBk * (endBk - 1)) / 2)) : 0;
      const optimistic = {
        stageClearBonus: kmBonus,
        roadAwarded: Math.floor(collected * Number(IE_REGISTRY.liveConfig?.defeat_keep_coins_ratio ?? 0.25)),
        firstBossBonus: endBossCoins,
        mythicShardsGain: Math.min(4, endBk),
        xpEarned: Math.min(75, 10 + Math.floor(Number(runRes.meters || 0) / 1000) * 8),
        totalEarned: kmBonus + Math.floor(collected * Number(IE_REGISTRY.liveConfig?.defeat_keep_coins_ratio ?? 0.25)) + endBossCoins
      };
      this.hud.showResult(runRes, optimistic, false);
      api.submitRun(runRes).then((srvRes) => {
        const resModal = document.getElementById('modal-result');
        if (srvRes && resModal && !resModal.classList.contains('hidden')) {
          this.hud.showResult(runRes, { ...optimistic, ...srvRes }, true);
        }
      }).catch(() => {});
    };
    try { await this.game.startEndless(api.player, runId); this.hud.show(); }
    finally { this._hideArenaCurtain(); this._launching = false; }
  }

  async launchSkillLeague() {
    if (this._launching) return;
    this._launching = true;
    audio.unlock();
    let runId = '';
    try {
      const runPromise = api.startRun(1, 'skill_league');
      runId = await Promise.race([runPromise, new Promise((res) => setTimeout(() => res('__FAST__'), 1200))]);
      if (runId === '__FAST__') {
        runId = '';
        runPromise.then((rid) => { if (rid && this.game) this.game.runId = rid; }).catch(() => {});
      }
    } catch { /* skill league uses daily free runs, never campaign energy */ }
    this.garageUI.leave();
    this._destroyHangar();
    document.getElementById('shell-ui')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.remove('hidden');
    this.game.clearFrame();
    this.hud.resetForStage(1, false, 'endless');
    this.hud.show();
    this.hud.handlers.onReplayMode = () => this.launchSkillLeague();
    tacticalGuideUI.init(this.game);
    this.game.onHudTick = (snap) => { this.hud.update(snap); tacticalGuideUI.updatePrologueCoach?.(snap); };
    this.game.onOfferRevive = (rid) => this.hud.showReviveOffer(rid);
    this.game.onRunEnd = (runRes) => {
      const m = Number(runRes.meters || 0);
      const kmBonus = Math.min(45, Math.round((m / 1000) * 6));
      const collected = Math.min(45, (runRes.roadCoins || 0) + (runRes.nearMissCoins || 0));
      const optimistic = {
        stageClearBonus: kmBonus,
        roadAwarded: collected,
        firstBossBonus: 0,
        xpEarned: Math.min(60, 15 + Math.floor(m / 1000) * 8),
        totalEarned: kmBonus + collected
      };
      this.hud.showResult(runRes, optimistic);
      api.submitRun({ ...runRes, mode: 'skill_league' }).catch(() => {});
    };
    try { await this.game.startSkillLeague(api.player, runId); }
    finally { this._launching = false; }
  }

  async launchRaidBoss(raidBossId) {
    if (this._launching) return;
    const rSt = getRaidDailyState(api.player, api.getTrustedNowMs());
    if (rSt.left <= 0) {
      audio.playClick();
      return;
    }
    const rbCfg = RAID_BOSS_MAP.get(raidBossId);
    if (!rbCfg) return;
    this._launching = true;
    audio.unlock();
    let runId = '';
    try {
      const runPromise = api.startRun(rbCfg.tier, 'raid');
      runId = await Promise.race([runPromise, new Promise((res) => setTimeout(() => res('__FAST__'), 1200))]);
      if (runId === '__FAST__') {
        runId = '';
        runPromise.then((rid) => { if (rid && this.game) this.game.runId = rid; }).catch(() => {});
      }
    } catch { /* raid runs do not consume campaign energy */ }
    this.garageUI.leave();
    this._destroyHangar();
    document.getElementById('shell-ui')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.remove('hidden');
    this.game.clearFrame();
    this._showArenaCurtain(localizeName(rbCfg));
    this.hud.resetForStage(rbCfg.tier, false, 'raid');
    
    this.hud.handlers.onReplayMode = () => this.launchRaidBoss(raidBossId);
    tacticalGuideUI.init(this.game);
    this.game.onHudTick = (snap) => { this.hud.update(snap); tacticalGuideUI.updatePrologueCoach?.(snap); };
    this.game.onOfferRevive = (rid) => this.hud.showReviveOffer(rid);
    this.game.onRunEnd = (runRes) => {
      const win = Boolean(runRes.victory && runRes.bossDefeated);
      const rewardCoins = win ? rbCfg.rewardCoins : Math.floor((runRes.roadCoins || 0) * 0.25);
      const optimistic = {
        stageClearBonus: win ? rbCfg.rewardCoins : 0,
        roadAwarded: win ? (runRes.roadCoins || 0) : rewardCoins,
        firstBossBonus: 0,
        mythicShardsGain: win ? (rbCfg.tier >= 8 ? 3 : (rbCfg.tier >= 5 ? 2 : 1)) : 0,
        xpEarned: win ? 75 : 20,
        totalEarned: win ? (rbCfg.rewardCoins + (runRes.roadCoins || 0)) : rewardCoins
      };
      this.hud.showResult(runRes, optimistic, false);
      api.submitRun(runRes).then((srvRes) => {
        const resModal = document.getElementById('modal-result');
        if (srvRes && resModal && !resModal.classList.contains('hidden')) {
          this.hud.showResult(runRes, { ...optimistic, ...srvRes }, true);
        }
      }).catch(() => {});
    };
    try { await this.game.startRaidBoss(raidBossId, api.player, runId); this.hud.show(); }
    finally { this._hideArenaCurtain(); this._launching = false; }
  }

  async launchPrologue() {
    /* v561_opening_hook_guard */ if (!this._skipOpeningOnce && typeof storyUI?.openOpeningHook === 'function' && !storyUI.hasSeenOpeningHook()) {
      this.game?.preloadPrologueShowcase?.();
      storyUI.openOpeningHook(() => { this._skipOpeningOnce = true; this.launchPrologue(); }, false);
      return;
    }
    this._skipOpeningOnce = false;

    if (typeof this.game.startPrologue !== 'function') return;
    audio.unlock();
    this.garageUI.leave();
    this._destroyHangar();

    document.getElementById('shell-ui')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.remove('hidden');
    this.game.clearFrame();
    this.hud.resetForStage(0, true);
    this.hud.show();

    tacticalGuideUI.init(this.game);
    this.game.onHudTick = (snap) => { this.hud.update(snap); tacticalGuideUI.updatePrologueCoach?.(snap); };
    this.game.onPrologueEnd = () => {
      const hadDone = Boolean(api.player?.prologueDone);
      api.completePrologue().catch(() => {});
      const res = { bonusCoins: hadDone ? 0 : 40 };
      this.hud.hide(); tacticalGuideUI.updatePrologueCoach?.(null);
      const modal = document.getElementById('modal-prologue-done');
      if (modal) {
        document.getElementById('prologue-done-title').textContent = t('prologueDoneTitle');
        document.getElementById('prologue-done-sub').textContent = res?.bonusCoins > 0
          ? t('prologueDoneSub')
          : t('appTitle');
        const btn = document.getElementById('btn-prologue-start');
        btn.textContent = t('prologueStartJourney');
        btn.onclick = () => {
          modal.classList.add('hidden');
          audio.playUpgrade();
          this.exitToHome();
        };
        modal.classList.remove('hidden');
      } else {
        this.exitToHome();
      }
    };
    /* v551_safe_prologue */ try { await this.game.startPrologue(); } catch (err) { console.error('[UI] Prologue err:', err); this.game.skipPrologue?.(); }
  }

  _fmtCountdown(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  _updateEnergyTopBar() {
    const st = api.getEnergyState();
    const valEl = document.getElementById('top-energy-val');
    const tmrEl = document.getElementById('top-energy-timer');
    const capEl = document.getElementById('btn-top-energy');
    if (valEl) valEl.textContent = `${st.energy}/${st.maxFree}`;
    if (capEl) capEl.classList.toggle('empty', st.energy <= 0);
    if (tmrEl) {
      if (st.energy < st.maxFree) {
        tmrEl.textContent = st.offlineLocked ? 'SYNC' : this._fmtCountdown(st.nextInMs);
        tmrEl.classList.remove('hidden');
      } else {
        tmrEl.classList.add('hidden');
      }
    }
    const modal = document.getElementById('modal-energy');
    if (modal && !modal.classList.contains('hidden')) {
      this._renderEnergyModalBody();
    }
  }

  openEnergyModal(reasonMsg = '') {
    const modal = document.getElementById('modal-energy');
    if (!modal) return;
    this._renderEnergyModalBody(reasonMsg);
    modal.classList.remove('hidden');
  }

  _renderEnergyModalBody(reasonMsg = '') {
    const st = api.getEnergyState();
    const titleEl = document.getElementById('energy-modal-title');
    const statusEl = document.getElementById('energy-modal-status');
    const ruleEl = document.getElementById('energy-modal-rule');
    const msgEl = document.getElementById('energy-modal-msg');
    const btn1 = document.getElementById('btn-energy-buy-1');
    const btn5 = document.getElementById('btn-energy-buy-5');
    const btnAd = document.getElementById('btn-energy-ad');
    const btnClose = document.getElementById('btn-energy-close');

    if (titleEl) titleEl.textContent = t('energyModalTitle');
    if (statusEl) {
      const nextTxt = st.energy >= st.maxFree
        ? t('energyFullLbl')
        : (st.offlineLocked ? t('energyOfflineSync') : `${t('energyNextFree')}: <strong dir="ltr">${this._fmtCountdown(st.nextInMs)}</strong>`);
      statusEl.innerHTML = `
        <div class="energy-big-count" dir="ltr">⚡ ${st.energy} / ${st.maxFree}</div>
        <div class="energy-next-sub">${nextTxt}</div>
      `;
    }
    if (ruleEl) {
      const dailyPct = Math.round((st.pricing.dailyMult - 1) * 100);
      const dailyTag = dailyPct > 0 ? ` • +${dailyPct}% ${t('energyDailyScaleTag')}` : '';
      ruleEl.textContent = `${t('energyRuleDesc')} (${t('chapterLabel')} ${st.pricing.chapter}${dailyTag})`;
    }
    if (msgEl && reasonMsg) {
      msgEl.className = 'form-msg err';
      msgEl.textContent = reasonMsg;
    } else if (msgEl && !reasonMsg && msgEl.className === 'form-msg') {
      msgEl.textContent = '';
    }

    if (btn1) {
      btn1.innerHTML = `${t('energyBuy1')} — <span dir="ltr">${st.pricing.price1.toLocaleString('en-US')}</span> ${t('coinUnit')}`;
      btn1.onclick = async () => {
        /* v560_safe_energy_buy */ if (this._buyingEnergy) return;
        this._buyingEnergy = true; btn1.disabled = true;
        try {
          await api.buyEnergy(1);
          audio.playUpgrade();
          if (msgEl) { msgEl.className = 'form-msg ok'; msgEl.textContent = t('energyAddedOk'); }
          this._renderTopBar?.(); this._renderEnergyModalBody();
        } catch (err) {
          if (msgEl) { msgEl.className = 'form-msg err'; msgEl.textContent = err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message; }
        } finally { this._buyingEnergy = false; if (btn1) btn1.disabled = false; if (btn5) btn5.disabled = false; }
      };
    }
    if (btn5) {
      btn5.innerHTML = `${t('energyBuy5')} — <span dir="ltr">${st.pricing.price5.toLocaleString('en-US')}</span> ${t('coinUnit')}`;
      btn5.onclick = async () => {
        if (this._buyingEnergy) return;
        this._buyingEnergy = true; btn5.disabled = true;
        try {
          await api.buyEnergy(5);
          audio.playUpgrade();
          if (msgEl) { msgEl.className = 'form-msg ok'; msgEl.textContent = t('energyAddedOk'); }
          this._renderTopBar?.(); this._renderEnergyModalBody();
        } catch (err) {
          if (msgEl) { msgEl.className = 'form-msg err'; msgEl.textContent = err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message; }
        } finally { this._buyingEnergy = false; if (btn1) btn1.disabled = false; if (btn5) btn5.disabled = false; }
      };
    }
    if (btnAd) {
      btnAd.disabled = st.adsLeft <= 0;
      btnAd.textContent = st.adsLeft > 0
        ? `${t('energyWatchAd')} (${st.adsLeft}/${st.adMax})`
        : t('energyAdLimitHit');
      btnAd.onclick = async () => {
        try {
          await api.claimAdEnergy();
          audio.playUpgrade();
          if (msgEl) { msgEl.className = 'form-msg ok'; msgEl.textContent = t('energyAddedOk'); }
          this.refreshAll();
        } catch (err) {
          if (msgEl) { msgEl.className = 'form-msg err'; msgEl.textContent = t('energyAdLimitHit'); }
        }
      };
    }
    if (btnClose) {
      btnClose.textContent = t('close');
      btnClose.onclick = () => { document.getElementById('modal-energy')?.classList.add('hidden'); this._buyingEnergy = false; };
    }
  }

  async launchStage(stageNum) {
    if (this._launching) return;
    this.selectedStage = stageNum;
    this._syncDifficultyForStage(api.player, stageNum);
    setTimeout(() => { if (this._launching) this._launching = false; }, 4500);
    const eState = api.getEnergyState();
    if (eState.energy < 1) {
      audio.playClick();
      this.openEnergyModal(eState.offlineLocked ? t('energyOfflineSync') : t('energyEmptyMsg'));
      return;
    }
    /* v560_launch_clean_modals */ this._launching = true;
    document.getElementById('modal-energy')?.classList.add('hidden');
    document.getElementById('modal-result')?.classList.add('hidden');
    const launchBtn = document.getElementById('btn-launch-stage');
    const prevBtnHtml = launchBtn ? launchBtn.innerHTML : '';
    if (launchBtn) {
      launchBtn.disabled = true;
      launchBtn.innerHTML = `<span>⏳ ${document.documentElement.lang === 'en' ? 'Loading Arena...' : 'جاري تجهيز الساحة...'}</span>`;
    }
    const resetLaunchBtn = () => {
      this._launching = false;
      if (launchBtn) {
        launchBtn.disabled = false;
        if (prevBtnHtml) launchBtn.innerHTML = prevBtnHtml;
      }
    };
    audio.unlock();

    const _imCh = Math.ceil(stageNum / STAGES_PER_CHAPTER);
    const _imChCfg = IE_REGISTRY.getChapterSafe(_imCh);
    const _isArIm = document.documentElement.lang !== 'en';
    this._showArenaCurtain(
      `${t('stageLabel')} ${stageNum} \u2014 ${localizeName(_imChCfg)}`,
      _isArIm ? '\u062c\u0627\u0631\u064a \u062a\u062c\u0647\u064a\u0632 \u0627\u0644\u0633\u0627\u062d\u0629 \u0648\u0627\u0644\u0645\u062c\u0633\u0645\u0627\u062a 3D...' : 'Preparing 3D Arena & Models...'
    );
    const _cBar = document.getElementById('ie-curtain-bar');
    if (_cBar) { _cBar.style.width = '24%'; setTimeout(() => { if (_cBar) _cBar.style.width = '68%'; }, 220); }
    // Parallel fast-launch: cap network wait at 1.4s so arena opens in <1s even on slow mobile links!
    const runPromise = api.startRun(stageNum, 'campaign');
    let runId = '';
    try {
      runId = await Promise.race([
        runPromise,
        new Promise((resolve) => setTimeout(() => resolve('__FAST_LAUNCH__'), 1400))
      ]);
      if (runId === '__FAST_LAUNCH__') {
        runId = '';
        runPromise.then((rid) => { if (rid && this.game) this.game.runId = rid; }).catch(() => {});
      }
    } catch (err) {
      if (err?.message === 'NO_ENERGY') {
        resetLaunchBtn();
        this._hideArenaCurtain(true);
        this.openEnergyModal(t('energyEmptyMsg'));
        return;
      }
    }
    const stCh = Math.ceil(stageNum / STAGES_PER_CHAPTER);
    const stSub = ((stageNum - 1) % STAGES_PER_CHAPTER) + 1;
    const stChCfg = IE_REGISTRY.getChapterSafe(stCh);
    const preBoss = stSub === STAGES_PER_CHAPTER ? stChCfg?.bossId : null;
    try {
      await Promise.race([
        Promise.all([
          import('../engine3d/model_loader.js').then((m) => m.modelLoader.preloadLoadout(api.player?.equipped || {}, preBoss)),
          this.game.road?.preloadChapterAssets?.(stCh)
        ]),
        new Promise((r) => setTimeout(r, 2200))
      ]);
    } catch {}
    const isArC = document.documentElement.lang !== 'en';
    this._showArenaCurtain(
      `${t('stageLabel')} ${stageNum} \u2014 ${localizeName(stChCfg)}`,
      isArC ? '\u062c\u0627\u0631\u064a \u062a\u062c\u0647\u064a\u0632 \u0627\u0644\u0633\u0627\u062d\u0629 \u0648\u0627\u0644\u0625\u0636\u0627\u0621\u0629 3D...' : 'Preparing 3D Arena & Lighting...'
    );
    this.garageUI.leave(); this._destroyHangar();
    document.getElementById('shell-ui')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.remove('hidden');
    this.game.clearFrame();
    this.hud.resetForStage(stageNum);

    tacticalGuideUI.init(this.game);
    this.game.onHudTick = (snap) => { this.hud.update(snap); tacticalGuideUI.updatePrologueCoach?.(snap); };
    this.game.onOfferRevive = (rid) => this.hud.showReviveOffer(rid);
    this.game.onRunEnd = (runRes) => {
      const ch = Math.ceil((runRes.stage || 1) / STAGES_PER_CHAPTER);
      const sub = (((runRes.stage || 1) - 1) % STAGES_PER_CHAPTER) + 1;
      const dCfgEnd = getDifficultyConfig(runRes.difficulty || this.selectedDifficulty);
      const _mCntE = runRes.medals ? Object.values(runRes.medals).filter(Boolean).length : 0;
      const _earnedStarsE = runRes.victory ? Math.max(1, Math.min(3, Math.max(Number(runRes.stars || 0), _mCntE >= 3 ? 3 : (_mCntE >= 2 ? 2 : 1)))) : 0;
      if (runRes.victory) recordDifficultyClear(runRes.stage || stageNum, dCfgEnd.id, _earnedStarsE);
      const maxReachedCh = Math.ceil(Math.max(1, Number(api.player?.campaignStage || 1)) / STAGES_PER_CHAPTER);
      const farmMult = (dCfgEnd.id === 'normal' && ch < maxReachedCh - 2) ? 0.50 : 1.0;
      if (runRes.cardCrateExtracted) {
        const resC = claimExtractedCard24(runRes.stage || stageNum);
        const isAr = document.documentElement.lang !== 'en';
        const im = document.getElementById('c24-rev-img');
        const ic = document.getElementById('c24-rev-icon');
        const ti = document.getElementById('c24-rev-title');
        const de = document.getElementById('c24-rev-desc');
        if (resC.card) {
          if (im) { im.src = resC.card.img; im.style.display = 'block'; }
          if (ic) ic.style.display = 'none';
          if (ti) ti.textContent = isAr ? `بطاقة دائمة جديدة: ${resC.card.ar}` : `New Permanent Card: ${resC.card.en}`;
          if (de) de.textContent = isAr ? `${resC.card.descAr} (${resC.total}/24)` : `${resC.card.descEn} (${resC.total}/24)`;
        } else {
          api.player.coins = (api.player.coins || 0) + (resC.bonusCoins || 350);
          api._saveLocalPlayer?.();
          if (im) im.style.display = 'none';
          if (ic) { ic.textContent = '🪙'; ic.style.display = 'block'; }
          if (ti) ti.textContent = isAr ? 'مكافأة بطاقة مكررة!' : 'Duplicate Card Bonus!';
          if (de) de.textContent = isAr ? `+${resC.bonusCoins} عملة إضافية` : `+${resC.bonusCoins} bonus coins`;
        }
        setTimeout(() => document.getElementById('c24-reveal')?.classList.add('open'), 450);
      }
      const isFirstClear = Boolean(runRes.victory && (runRes.stage || stageNum) >= Math.max(1, Number(api.player?.campaignStage || 1)));
      const cmdDefEnd = IE_REGISTRY.getCommanderSafe?.(api.player?.equipped?.commander || 'cmd_01_tariq');
      const tacticsRk = Number(api.player?.commanders?.[api.player?.equipped?.commander || 'cmd_01_tariq']?.tree?.tactics || 0);
      const coinMult = (cmdDefEnd?.passive?.coinsMult || 1.0) * (1 + tacticsRk * 0.06);
      const starMultClr = _earnedStarsE >= 3 ? 1.35 : (_earnedStarsE === 2 ? 1.15 : 1.0);
      const baseClear = runRes.victory ? Math.round((24 + (ch - 1) * 8 + (sub - 1) * 2) * (dCfgEnd.coinMult || 1) * (isFirstClear ? 2.0 : 1.0) * starMultClr) : 0;
      const stageClearBonus = Math.round(baseClear * coinMult);
      const maxRoadCap = Math.round((22 + ch * 14) * (dCfgEnd.coinMult || 1));
      const collected = Math.min(maxRoadCap, (runRes.roadCoins || 0) + Math.min(runRes.nearMissCoins || 0, 20));
      const keepRatio = Number(IE_REGISTRY.liveConfig?.defeat_keep_coins_ratio ?? 0.25);
      const starMultOpt = _earnedStarsE >= 3 ? 1.35 : (_earnedStarsE === 2 ? 1.15 : 1.0);
      const roadBase = runRes.victory ? Math.round(collected * starMultOpt * farmMult) : Math.floor(collected * keepRatio * farmMult);
      const roadAwarded = Math.round(roadBase * coinMult);
      const firstBossBonus = (runRes.victory && runRes.bossDefeated && runRes.bossId && !api.player?.firstBossKills?.[runRes.bossId])
        ? (120 + (ch - 1) * 45)
        : 0;
      let medalBonus = 0;
      if (runRes.victory && runRes.medals) {
        const prevM = api.player?.stageMedals?.[`s${runRes.stage || 1}`] || {};
        for (const mk of ['clear', 'kills85', 'rescue', 'noDmg']) {
          if (runRes.medals[mk] && !prevM[mk]) medalBonus += 5;
        }
      }
      const xpEarned = (runRes.victory ? 25 : 10) + (runRes.bossDefeated ? 15 : 0) + (medalBonus > 0 ? 10 : 0);
      const optimistic = {
        stageClearBonus, roadAwarded, firstBossBonus, medalBonus, xpEarned,
        mythicShardsGain: (runRes.victory && runRes.bossDefeated) ? (this.selectedDifficulty === 'nightmare' ? 2 : ((this.selectedDifficulty === 'heroic' || ch >= 5) ? 1 : 0)) : 0,
        totalEarned: stageClearBonus + roadAwarded + firstBossBonus + medalBonus
      };
      this.hud.showResult(runRes, optimistic, false);
      api.submitRun(runRes).then((srvRes) => {
        const resModal = document.getElementById('modal-result');
        if (srvRes && resModal && !resModal.classList.contains('hidden')) {
          this.hud.showResult(runRes, { ...optimistic, ...srvRes }, true);
        }
      }).catch(() => {});
      if (runRes.victory && runRes.stage === 175 && runRes.bossDefeated) {
        setTimeout(() => storyUI.openFinaleCoreEscape(), 1400);
      }
    };
    const _cBarDone = document.getElementById('ie-curtain-bar'); if (_cBarDone) _cBarDone.style.width = '100%';
    try {
      await this.game.startStage(stageNum, api.player, runId, this.selectedDifficulty || 'normal');
      this.hud.show();
    } catch (stageErr) {
      console.error('[UI] launchStage recovery:', stageErr);
      try { this.game.stop(); } catch {}
      try { this.hud.hide(); tacticalGuideUI.updatePrologueCoach?.(null); } catch {}
      document.getElementById('game-stage')?.classList.add('hidden');
      document.getElementById('shell-ui')?.classList.remove('hidden');
      this._showToast?.(document.documentElement.lang === 'en' ? 'Arena load interrupted — please tap Launch again.' : 'تعذّر تجهيز الساحة مؤقتاً — أعد المحاولة الآن.');
    } finally {
      this._hideArenaCurtain(true);
      resetLaunchBtn();
    }
  }

  _showArenaCurtain(titleText = '', subText = '') {
    let el = document.getElementById('ie-arena-curtain');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ie-arena-curtain';
      el.style.cssText = 'position:fixed;inset:0;z-index:9998;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:radial-gradient(circle at 50% 35%, #132344 0%, #070d1c 78%);color:#f8fafc;transition:opacity 180ms ease;pointer-events:auto;font-family:Cairo,system-ui,sans-serif;';
      el.innerHTML = '<div id="ie-curtain-ring" style="width:46px;height:46px;border-radius:50%;border:3px solid rgba(56,189,248,0.22);border-top-color:#38bdf8;animation:spin 0.72s linear infinite;"></div>'
        + '<div id="ie-curtain-title" style="font-size:20px;font-weight:900;letter-spacing:0.4px;color:#fef08a;text-shadow:0 2px 12px rgba(250,204,21,0.35);"></div>'
        + '<div id="ie-curtain-sub" style="font-size:13px;font-weight:700;color:#93c5fd;"></div>'
        + '<div style="width:210px;height:6px;border-radius:999px;background:rgba(15,23,42,0.85);border:1px solid rgba(56,189,248,0.35);overflow:hidden;margin-top:4px;"><div id="ie-curtain-bar" style="width:18%;height:100%;background:linear-gradient(90deg,#38bdf8,#facc15);transition:width 260ms ease;"></div></div>';
      document.body.appendChild(el);
    }
    const isAr = document.documentElement.lang !== 'en';
    const tEl = el.querySelector('#ie-curtain-title');
    const sEl = el.querySelector('#ie-curtain-sub');
    if (tEl) tEl.textContent = titleText || (isAr ? '\u062a\u062c\u0647\u064a\u0632 \u0627\u0644\u0633\u0627\u062d\u0629...' : 'Preparing Arena...');
    if (sEl) sEl.textContent = subText || (isAr ? '\u062c\u0627\u0631\u064a \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0637\u0631\u064a\u0642 \u0648\u0627\u0644\u0645\u062c\u0633\u0645\u0627\u062a 3D...' : 'Loading 3D Road & Models...');
    el.style.opacity = '1';
    el.style.display = 'flex';
  }

  _hideArenaCurtain(immediate = false) {
    const el = document.getElementById('ie-arena-curtain');
    if (!el) return;
    if (immediate) {
      el.style.opacity = '0';
      el.style.display = 'none';
      return;
    }
    requestAnimationFrame(() => {
      el.style.opacity = '0';
      setTimeout(() => { if (el.style.opacity === '0') el.style.display = 'none'; }, 200);
    });
  }

  exitToHome() {
    this._launching = false;
    this._hideArenaCurtain(true);
    // Switch DOM visibility FIRST so player NEVER gets stuck on frozen stage frame!
    try { this.hud.hide(); tacticalGuideUI.updatePrologueCoach?.(null); } catch { /* ignore */ }
    document.getElementById('modal-result')?.classList.add('hidden');
    document.getElementById('modal-pause')?.classList.add('hidden');
    document.getElementById('modal-revive')?.classList.add('hidden');
    document.getElementById('modal-prologue-done')?.classList.add('hidden');
    document.getElementById('game-stage')?.classList.add('hidden');
    document.getElementById('shell-ui')?.classList.remove('hidden');

    try { this.game.clearFrame(); } catch (err) {
      console.warn('[AppUI] clearFrame recovered:', err?.message);
      try { this.game.stop(); } catch { /* ignore */ }
    }
    audio.startMenuMusic();
    this.switchTab('home');
  }

  openSettingsModal(show) {
    const modal = document.getElementById('modal-settings');
    if (!modal) return;
    if (show) { this._renderSettingsModal(); modal.classList.remove('hidden'); }
    else modal.classList.add('hidden');
  }

  _updateSettingsStatus() {
    const stEl = document.getElementById('set-net-val');
    if (stEl) {
      stEl.textContent = api.online ? t('onlineBadge') : t('offlineBadge');
      stEl.className = api.online ? 'green' : 'gold';
    }
  }

  _showCoinGrantBanner(payload) {
    if (!payload || !payload.coins) return;
    const isSyncOnly = payload.source === 'sync';
    if (!isSyncOnly) {
      document.getElementById('modal-sham-cash')?.classList.add('hidden');
      audio.playReferralCelebration?.();
      haptics.success?.();
    } else {
      audio.playCoin?.();
    }
    let el = document.getElementById('ie-coin-grant-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ie-coin-grant-toast';
      el.className = 'coin-grant-toast';
      document.body.appendChild(el);
    }
    el.classList.toggle('sync-mode', isSyncOnly);
    const isAr = document.documentElement.lang !== 'en';
    const amt = Number(payload.coins || 0).toLocaleString('en-US');
    const bal = Number(payload.newBalance || api.player?.coins || 0).toLocaleString('en-US');
    if (isSyncOnly) {
      el.innerHTML = isAr
        ? ('\ud83d\udd04 \u062a\u0645\u062a \u0645\u0632\u0627\u0645\u0646\u0629 \u0631\u0635\u064a\u062f\u0643! <strong dir="ltr">+' + amt + '</strong> \u0639\u0645\u0644\u0629 \u2022 \u0627\u0644\u0631\u0635\u064a\u062f: <span dir="ltr">' + bal + '</span>')
        : ('\ud83d\udd04 Balance Synced! <strong dir="ltr">+' + amt + '</strong> Coins \u2022 Balance: <span dir="ltr">' + bal + '</span>');
    } else {
      el.innerHTML = isAr
        ? ('\ud83c\udf89 \u062a\u0645 \u0634\u062d\u0646 \u0631\u0635\u064a\u062f\u0643! <strong dir="ltr">+' + amt + '</strong> \u0639\u0645\u0644\u0629 \u2022 \u0627\u0644\u0631\u0635\u064a\u062f: <span dir="ltr">' + bal + '</span>')
        : ('\ud83c\udf89 Balance Topped Up! <strong dir="ltr">+' + amt + '</strong> Coins \u2022 Balance: <span dir="ltr">' + bal + '</span>');
    }
    el.style.zIndex = '99999';
    requestAnimationFrame(() => el.classList.add('show'));
    if (this._grantToastTmr) clearTimeout(this._grantToastTmr);
    this._grantToastTmr = setTimeout(() => el?.classList.remove('show'), isSyncOnly ? 3200 : 4800);
  }

  _updateAssetSyncPill(st) {
    const el = document.getElementById('lobby-asset-sync-pill');
    if (!el || !st) return;
    if (!st.hasRemote || st.ready) {
      el.classList.add('hidden');
      return;
    }
    const isAr = document.documentElement.lang !== 'en';
    const doneMb = (st.doneBytes / (1024 * 1024)).toFixed(1);
    const totMb = Math.max(0.1, st.totalBytes / (1024 * 1024)).toFixed(1);
    el.classList.remove('hidden');
    if (st.mode === 'ondemand' || st.pausedByUser) {
      el.className = 'asset-sync-pill paused';
      el.innerHTML = isAr
        ? ('\u23f8 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0623\u0635\u0648\u0644 \u0645\u062a\u0648\u0642\u0641 (<span dir="ltr">' + st.pct + '%</span>) \u2022 \u0627\u0636\u063a\u0637 \u0644\u0644\u0627\u0633\u062a\u0626\u0646\u0627\u0641')
        : ('\u23f8 Assets paused (<span dir="ltr">' + st.pct + '%</span>) \u2022 Tap to resume');
    } else {
      el.className = 'asset-sync-pill active';
      el.innerHTML = isAr
        ? ('\u2b07 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0623\u0635\u0648\u0644 \u0628\u0627\u0644\u062e\u0644\u0641\u064a\u0629 <span dir="ltr">' + st.pct + '% (' + doneMb + '/' + totMb + ' MB)</span>')
        : ('\u2b07 Downloading assets <span dir="ltr">' + st.pct + '% (' + doneMb + '/' + totMb + ' MB)</span>');
    }
  }

  _renderSettingsModal() {
    document.getElementById('settings-modal-title').textContent = t('settingsTitle');
    document.getElementById('lbl-set-sfx').textContent = t('settingSfx');
    document.getElementById('lbl-set-music').textContent = t('settingMusic');
    document.getElementById('lbl-set-lang').textContent = t('settingLang');
    document.getElementById('lbl-set-status').textContent = t('settingStatus');

    const btnSfx = document.getElementById('btn-set-sfx');
    btnSfx.textContent = audio.sfxEnabled ? `🔊 ${t('onLabel')}` : `🔇 ${t('offLabel')}`;
    btnSfx.className = `btn-3d btn-3d-compact ${audio.sfxEnabled ? 'btn-3d-green' : 'btn-3d-dark'}`;

    const btnMus = document.getElementById('btn-set-music');
    btnMus.textContent = audio.musicEnabled ? `🎵 ${t('onLabel')}` : `🔇 ${t('offLabel')}`;
    btnMus.className = `btn-3d btn-3d-compact ${audio.musicEnabled ? 'btn-3d-cyan' : 'btn-3d-dark'}`;

    const lblHap = document.getElementById('lbl-set-haptics');
    if (lblHap) lblHap.textContent = t('settingHaptics');
    const btnHap = document.getElementById('btn-set-haptics');
    if (btnHap) {
      btnHap.textContent = haptics.enabled ? `📳 ${t('onLabel')}` : `✖ ${t('offLabel')}`;
      btnHap.className = `btn-3d btn-3d-compact ${haptics.enabled ? 'btn-3d-green' : 'btn-3d-dark'}`;
    }

    const lblQ = document.getElementById('lbl-set-quality');
    if (lblQ) lblQ.textContent = t('settingQuality');
    const btnQ = document.getElementById('btn-set-quality');
    if (btnQ) {
      const q = getGfxQuality();
      btnQ.textContent = q === 'ultra' ? t('qualUltra') : (q === 'low' ? (document.documentElement.lang === 'en' ? 'Low (60 FPS)' : 'منخفض (60 FPS)') : q === 'medium' ? t('qualMedium') : t('qualHigh'));
      btnQ.className = `btn-3d btn-3d-compact ${q === 'ultra' ? 'btn-3d-gold' : (q === 'high' ? 'btn-3d-cyan' : 'btn-3d-dark')}`;
    }

    const stBg = assetStreamer.getStatus();
    let bgRow = document.getElementById('set-bg-dl-row');
    const qBtnRef = document.getElementById('btn-set-quality');
    if (!bgRow && qBtnRef?.parentElement?.parentElement) {
      bgRow = document.createElement('div');
      bgRow.id = 'set-bg-dl-row';
      bgRow.className = 'setting-row';
      bgRow.innerHTML = '<span id="lbl-set-bgdl"></span><button type="button" id="btn-set-bgdl" class="btn-3d btn-3d-compact btn-3d-cyan"></button>';
      qBtnRef.parentElement.parentElement.insertBefore(bgRow, qBtnRef.parentElement.nextSibling);
      document.getElementById('btn-set-bgdl')?.addEventListener('click', () => {
        audio.playClick();
        const cur = assetStreamer.getStatus().mode;
        assetStreamer.setMode(cur === 'auto' ? 'ondemand' : 'auto');
        this._renderSettingsModal();
      });
    }
    if (bgRow) {
      const isArS = document.documentElement.lang !== 'en';
      const lblBg = document.getElementById('lbl-set-bgdl');
      const btnBg = document.getElementById('btn-set-bgdl');
      if (lblBg) lblBg.textContent = isArS ? '\u0627\u0644\u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u062a\u062f\u0631\u064a\u062c\u064a \u0644\u0644\u0623\u0635\u0648\u0644' : 'Background Asset Sync';
      if (btnBg) {
        const isAuto = stBg.mode === 'auto';
        btnBg.textContent = stBg.ready
          ? (isArS ? '\u2713 \u0645\u0643\u062a\u0645\u0644 100%' : '\u2713 Complete')
          : (isAuto ? (isArS ? '\u062a\u0644\u0642\u0627\u0626\u064a (' + stBg.pct + '%)' : 'Auto (' + stBg.pct + '%)') : (isArS ? '\u0639\u0646\u062f \u0627\u0644\u0637\u0644\u0628 \u0641\u0642\u0637' : 'On-Demand'));
        btnBg.className = 'btn-3d btn-3d-compact ' + (stBg.ready ? 'btn-3d-green' : (isAuto ? 'btn-3d-cyan' : 'btn-3d-dark'));
      }
    }
    const btnPro = document.getElementById('btn-set-prologue');
    if (btnPro) btnPro.textContent = `🎬 ${t('replayPrologue')}`;

    document.getElementById('btn-set-lang').textContent = document.documentElement.lang === 'en' ? 'English \u21c4 \u0627\u0644\u0639\u0631\u0628\u064a\u0629' : '\u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u21c4 English';
    document.getElementById('btn-set-account').textContent = t('settingAccount');
    document.getElementById('btn-settings-close').textContent = t('close');
    this._updateSettingsStatus();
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
