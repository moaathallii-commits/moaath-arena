/**
 * Infinite Evolution — Phase D2 Meta UI Controller (v2.3.1 #230)
 * Manages:
 *  1) 30-Card Bonus Album Modal (with 6 Thematic Set Progress Bars + Permanent Stat Summary)
 *  2) Interactive 3D Loot Crate Opening Ritual Modal (3-Tap Charge -> 3D Lid Burst -> Flip Cards)
 *  3) Vehicle Cosmetic Customization Modal (10 Paints, 10 Neon Underglows, Custom 3D License Plate)
 */
import { t, getLang } from '../config/i18n.js';
import {
  CARD_SETS, BONUS_CARDS_30, BONUS_CARD_MAP, CARD_RARITY_META,
  CRATE_DEFS, CRATE_MAP, COSMETIC_PAINTS, COSMETIC_UNDERGLOWS,
  computeBonusCardStats
} from '../config/meta_d2.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';
import { Crate3DRitual } from '../engine3d/crate_3d.js';

const fmtNum = (n) => Number(n || 0).toLocaleString('en-US');

class D2MetaUI {
  constructor() {
    this.activeAlbumSet = 'all';
    this.activeCosTab = 'paint';
    this.crateRenderer = null;
    this.crateBusy = false;
  }

  // ==========================================================================
  // 1. 30-CARD BONUS ALBUM MODAL
  // ==========================================================================
  openAlbumModal() {
    const modal = document.getElementById('modal-album');
    if (!modal) return;
    audio.playClick();
    this.renderAlbum();
    modal.classList.remove('hidden');
  }

  closeAlbumModal() {
    document.getElementById('modal-album')?.classList.add('hidden');
  }

  renderAlbum() {
    const body = document.getElementById('album-modal-body');
    if (!body) return;
    const isAr = getLang() !== 'en';
    const p = api.player || {};
    const stats = computeBonusCardStats(p.bonusCards);

    const titleEl = document.getElementById('album-modal-title');
    if (titleEl) titleEl.textContent = `${t('albumTitle')} (${stats.ownedCount}/${stats.totalCards})`;

    const setTabsHtml = [
      `<button class="d2-pill ${this.activeAlbumSet === 'all' ? 'active' : ''}" data-alb-set="all">${t('tierAll')} (${stats.ownedCount}/30)</button>`,
      ...CARD_SETS.map((s) => {
        const cnt = stats.setCounts[s.id] || 0;
        return `<button class="d2-pill ${this.activeAlbumSet === s.id ? 'active' : ''}" data-alb-set="${s.id}">${s.icon} ${isAr ? s.nameAr : s.nameEn} (${cnt}/5)</button>`;
      })
    ].join('');

    const visibleSets = this.activeAlbumSet === 'all' ? CARD_SETS : CARD_SETS.filter((s) => s.id === this.activeAlbumSet);
    const setsHtml = visibleSets.map((s) => {
      const cnt = stats.setCounts[s.id] || 0;
      const done = cnt >= 5;
      const cards = BONUS_CARDS_30.filter((c) => c.set === s.id);
      const cardsHtml = cards.map((c) => {
        const raw = p.bonusCards?.[c.id];
        const lv = typeof raw === 'number' ? raw : Number(raw?.level || 0);
        const unlocked = lv > 0;
        const rMeta = CARD_RARITY_META[c.rarity] || CARD_RARITY_META.common;
        const pctVal = Math.round(c.val * (1 + Math.max(0, Math.min(4, lv - 1)) * 0.15) * 100);
        const statLbl = {
          dmg: isAr ? 'ضرر' : 'DMG',
          hp: isAr ? 'درع' : 'SHD',
          coins: isAr ? 'عملات' : 'COINS',
          nitro: isAr ? 'توربو' : 'NITRO',
          ult: isAr ? 'ضربة' : 'ULT',
          all: isAr ? 'شامل' : 'ALL'
        }[c.stat] || '';
        return `
          <div class="album-card rarity-${c.rarity} ${unlocked ? 'unlocked' : 'locked'}" style="--rcol:${rMeta.color}">
            <div class="ac-top">
              <span class="ac-rar">${isAr ? rMeta.labelAr : rMeta.labelEn}</span>
              ${unlocked ? `<span class="ac-lv" dir="ltr">Lv.${lv}</span>` : `<span class="ac-lock-dot">—</span>`}
            </div>
            <div class="ac-art-wrap ${unlocked ? '' : 'is-locked'}">
              <img class="ac-art-img" src="${c.art || `assets/cards/${c.id}.webp`}" alt="${isAr ? c.nameAr : c.nameEn}" loading="lazy" decoding="async" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />
              <div class="ac-ico-fb" style="display:none">${unlocked ? c.icon : '❓'}</div>
              ${!unlocked ? '<div class="ac-lock-veil"><span>🔒</span></div>' : ''}
            </div>
            <div class="ac-name">${isAr ? c.nameAr : c.nameEn}</div>
            <div class="ac-stat" dir="ltr">+${pctVal}% ${statLbl}</div>
          </div>
        `;
      }).join('');

      return `
        <div class="album-set-block ${done ? 'complete' : ''}">
          <div class="album-set-head">
            <div class="ash-title">${s.icon} <strong>${isAr ? s.nameAr : s.nameEn}</strong> <span class="ash-cnt" dir="ltr">${cnt}/5</span></div>
            <div class="ash-bonus ${done ? 'lit' : ''}">${done ? '✓ ' : '🎁 '}${isAr ? s.bonusTextAr : s.bonusTextEn}</div>
          </div>
          <div class="album-cards-grid">${cardsHtml}</div>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="album-buffs-strip">
        <div class="ab-chip"><span>🔥 ${isAr ? 'ضرر' : 'DMG'}</span><strong dir="ltr">+${stats.dmgPct}%</strong></div>
        <div class="ab-chip"><span>🛡 ${isAr ? 'درع' : 'HP'}</span><strong dir="ltr">+${stats.hpPct}%</strong></div>
        <div class="ab-chip"><span>🪙 ${isAr ? 'عملات' : 'COINS'}</span><strong dir="ltr">+${stats.coinsPct}%</strong></div>
        <div class="ab-chip"><span>⚡ ${isAr ? 'توربو' : 'NITRO'}</span><strong dir="ltr">+${stats.nitroPct}%</strong></div>
        <div class="ab-chip"><span>🎯 ${isAr ? 'ضربة' : 'ULT'}</span><strong dir="ltr">+${stats.ultPct}%</strong></div>
      </div>
      <div class="d2-pills-row">${setTabsHtml}</div>
      <div class="album-sets-list">${setsHtml}</div>
    `;

    body.querySelectorAll('[data-alb-set]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.activeAlbumSet = b.dataset.albSet;
        this.renderAlbum();
      });
    });

    const btnOpenShop = document.getElementById('btn-album-go-crates');
    if (btnOpenShop) {
      btnOpenShop.textContent = `🎁 ${t('openCrates3D')}`;
      btnOpenShop.onclick = () => {
        this.closeAlbumModal();
        this.openCrateSelector();
      };
    }
    const btnClose = document.getElementById('btn-album-close');
    if (btnClose) {
      btnClose.textContent = t('close');
      btnClose.onclick = () => this.closeAlbumModal();
    }
  }

  // ==========================================================================
  // 2. INTERACTIVE 3D CRATE OPENING RITUAL MODAL
  // ==========================================================================
  openCrateSelector() {
    const modal = document.getElementById('modal-crate-ritual');
    if (!modal) return;
    this._destroyCrate3D();
    audio.playClick();
    this._renderCratePicker();
    modal.classList.remove('hidden');
  }

  closeCrateModal() {
    this._destroyCrate3D();
    document.getElementById('modal-crate-ritual')?.classList.add('hidden');
  }

  _destroyCrate3D() {
    if (this.crateRenderer) {
      this.crateRenderer.destroy();
      this.crateRenderer = null;
    }
    this.crateBusy = false;
  }

  _renderCratePicker() {
    const wrap = document.getElementById('crate-ritual-stage');
    if (!wrap) return;
    const isAr = getLang() !== 'en';
    const coins = api.player?.coins || 0;
    const titleEl = document.getElementById('crate-modal-title');
    if (titleEl) titleEl.textContent = `🎁 ${t('crates3DTitle')}`;

    const cardsHtml = CRATE_DEFS.map((cr) => {
      const afford = coins >= cr.coinPrice;
      return `
        <div class="crate-pick-card tier-${cr.tier}" style="--crcol:${cr.colorHex};--cracc:${cr.accentHex}">
          <div class="cp-art"><img src="${cr.art}" alt="" /></div>
          <div class="cp-name">${isAr ? cr.nameAr : cr.nameEn}</div>
          <div class="cp-desc">${isAr ? cr.descAr : cr.descEn}</div>
          <button class="btn-3d ${cr.tier === 'omega' ? 'btn-3d-purple' : (cr.tier === 'gold' ? 'btn-3d-gold' : 'btn-3d-cyan')} ${afford ? '' : 'dimmed'}" data-open-crate="${cr.id}">
            <span>${t('openNowBtn')}</span>
            <span class="btn-price-chip" dir="ltr"><img src="assets/pickups/pk_coin.webp" alt="" />${fmtNum(cr.coinPrice)}</span>
          </button>
        </div>
      `;
    }).join('');

    wrap.innerHTML = `
      <div class="crate-bal-strip">${t('yourCoinsLbl')}: <strong class="gold" dir="ltr">${fmtNum(coins)}</strong> ${t('coinUnit')}</div>
      <div id="crate-toast" class="form-msg"></div>
      <div class="crate-pick-grid">${cardsHtml}</div>
    `;

    wrap.querySelectorAll('[data-open-crate]').forEach((btn) => {
      btn.addEventListener('click', () => this.launchCrateRitual(btn.dataset.openCrate));
    });

    const btnClose = document.getElementById('btn-crate-close');
    if (btnClose) {
      btnClose.textContent = t('close');
      btnClose.onclick = () => this.closeCrateModal();
    }
  }

  async launchCrateRitual(crateId) {
    if (this.crateBusy) return;
    const crate = CRATE_MAP.get(crateId);
    if (!crate) return;
    const isAr = getLang() !== 'en';

    if ((api.player?.coins || 0) < crate.coinPrice) {
      const msg = document.getElementById('crate-toast');
      if (msg) { msg.className = 'form-msg err'; msg.textContent = t('notEnoughCoins'); }
      audio.playClick();
      return;
    }

    this.crateBusy = true;
    const modal = document.getElementById('modal-crate-ritual');
    if (modal) modal.classList.remove('hidden');

    let rollResult = null;
    try {
      rollResult = await api.openCrate(crateId);
    } catch (err) {
      this.crateBusy = false;
      const msg = document.getElementById('crate-toast');
      if (msg) { msg.className = 'form-msg err'; msg.textContent = err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message; }
      return;
    }

    const wrap = document.getElementById('crate-ritual-stage');
    if (!wrap) { this.crateBusy = false; return; }
    const titleEl = document.getElementById('crate-modal-title');
    if (titleEl) titleEl.textContent = `✨ ${isAr ? crate.nameAr : crate.nameEn}`;

    wrap.innerHTML = `
      <div class="crate-3d-box" id="crate-tap-zone">
        <canvas id="crate-3d-canvas" width="280" height="200"></canvas>
        <div class="crate-tap-hint" id="crate-tap-hint">👆 ${t('crateTapHint')} (0/3)</div>
      </div>
      <div id="crate-rewards-reveal" class="crate-rewards-grid hidden"></div>
      <div id="crate-post-actions" class="dock-actions-row hidden" style="margin-top:10px">
        <button class="btn-3d btn-3d-gold" id="btn-crate-again">${t('openAnotherBtn')}</button>
        <button class="btn-3d btn-3d-cyan" id="btn-crate-view-album">🃏 ${t('albumTitle')}</button>
      </div>
    `;

    const canvas = document.getElementById('crate-3d-canvas');
    this._destroyCrate3D();
    this.crateBusy = true;
    try {
      this.crateRenderer = new Crate3DRitual(canvas, { width: 280, height: 200, colorHex: crate.colorHex, accentHex: crate.accentHex });
      this.crateRenderer.start();
    } catch { /* fallback if WebGL unavailable */ }

    let taps = 0;
    let opened = false;
    const tapZone = document.getElementById('crate-tap-zone');
    const hintEl = document.getElementById('crate-tap-hint');

    const doOpen = () => {
      if (opened) return;
      opened = true;
      this.crateRenderer?.triggerOpen();
      audio.playCrateOpen();
      audio.playExplosion(false);
      haptics.heavy();
      if (hintEl) hintEl.classList.add('hidden');
      tapZone?.classList.add('is-opened');

      setTimeout(() => {
        const rev = document.getElementById('crate-rewards-reveal');
        if (rev) rev.classList.toggle('cols-3', (rollResult.cards || []).length === 3);
        const post = document.getElementById('crate-post-actions');
        if (!rev) return;

        const cardItemsHtml = (rollResult.cards || []).map((rc, idx) => {
          const def = BONUS_CARD_MAP.get(rc.id);
          const rMeta = CARD_RARITY_META[rc.rarity || def?.rarity || 'common'];
          return `
            <div class="reveal-card rarity-${rc.rarity || 'common'}" style="--rcol:${rMeta.color};animation-delay:${idx * 120}ms">
              <span class="rc-badge">${rc.isNew ? t('cardNewTag') : `Lv.${rc.newLevel} (+${rc.dupRefund})`}</span>
              <div class="rc-art-wrap">
                <img class="rc-art-img" src="${def?.art || `assets/cards/${rc.id}.webp`}" alt="${isAr ? (def?.nameAr || rc.id) : (def?.nameEn || rc.id)}" decoding="async" onerror="this.style.display='none';this.nextElementSibling.style.display='block'" />
                <div class="rc-ico" style="display:none">${def?.icon || '🃏'}</div>
              </div>
              <div class="rc-name">${isAr ? (def?.nameAr || rc.id) : (def?.nameEn || rc.id)}</div>
              <div class="rc-rar">${isAr ? rMeta.labelAr : rMeta.labelEn}</div>
            </div>
          `;
        }).join('');

        const extrasHtml = `
          <div class="reveal-summary-row">
            <span class="gold" dir="ltr">🪙 +${fmtNum(rollResult.totalCoinsBack || rollResult.bonusCoins || 0)} ${t('coinUnit')}</span>
            ${rollResult.bonusInstant > 0 ? `<span class="cyan">⚡ +${rollResult.bonusInstant} ${t('shopInstantTitle')}</span>` : ''}
          </div>
        `;

        rev.innerHTML = cardItemsHtml + extrasHtml;
        rev.classList.remove('hidden');
        post?.classList.remove('hidden');
        audio.playStarSlam(1);
        this.crateBusy = false;

        document.getElementById('btn-crate-again')?.addEventListener('click', () => {
          this._destroyCrate3D();
          this._renderCratePicker();
        });
        document.getElementById('btn-crate-view-album')?.addEventListener('click', () => {
          this.closeCrateModal();
          this.openAlbumModal();
        });
      }, 360);
    };

    tapZone?.addEventListener('click', () => {
      if (opened) return;
      taps += 1;
      if (taps < 3) {
        this.crateRenderer?.tapCharge(taps);
        audio.playCombo(taps + 2);
        haptics.medium();
        if (hintEl) hintEl.textContent = `👆 ${t('crateTapHint')} (${taps}/3)`;
      } else {
        doOpen();
      }
    });

    const btnClose = document.getElementById('btn-crate-close');
    if (btnClose) {
      btnClose.textContent = t('close');
      btnClose.onclick = () => this.closeCrateModal();
    }
  }

  // ==========================================================================
  // 3. VEHICLE COSMETICS CUSTOMIZATION MODAL (Paint / Underglow / 3D Plate)
  // ==========================================================================
  openCosmeticsModal() {
    const modal = document.getElementById('modal-cosmetics');
    if (!modal) return;
    audio.playClick();
    this.renderCosmetics();
    modal.classList.remove('hidden');
  }

  closeCosmeticsModal() {
    document.getElementById('modal-cosmetics')?.classList.add('hidden');
  }

  renderCosmetics() {
    const body = document.getElementById('cosmetics-modal-body');
    if (!body) return;
    const isAr = getLang() !== 'en';
    const p = api.player || {};
    const cos = { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [], ...(p.cosmetics || {}) };
    const ownedSet = new Set(Array.isArray(cos.owned) ? cos.owned : []);

    const titleEl = document.getElementById('cosmetics-modal-title');
    if (titleEl) titleEl.textContent = `🎨 ${t('cosmeticsTitle')}`;

    const list = this.activeCosTab === 'paint' ? COSMETIC_PAINTS : COSMETIC_UNDERGLOWS;
    const activeVal = this.activeCosTab === 'paint' ? cos.paint : cos.underglow;

    const tilesHtml = list.map((item) => {
      const fullKey = `${this.activeCosTab}:${item.id}`;
      const isOwned = item.price === 0 || ownedSet.has(fullKey);
      const isEq = activeVal === item.id;
      return `
        <button class="cos-tile ${isEq ? 'equipped' : ''}" data-cos-kind="${this.activeCosTab}" data-cos-id="${item.id}">
          <span class="cos-swatch" style="background:${item.swatch}"></span>
          <span class="cos-name">${isAr ? item.nameAr : item.nameEn}</span>
          <span class="cos-tag ${isEq ? 'cyan' : (isOwned ? 'green' : 'gold')}" dir="ltr">
            ${isEq ? '✓ ' + t('equipped') : (isOwned ? t('equip') : `🪙 ${fmtNum(item.price)}`)}
          </span>
        </button>
      `;
    }).join('');

    body.innerHTML = `
      <div class="d2-pills-row">
        <button class="d2-pill ${this.activeCosTab === 'paint' ? 'active' : ''}" data-cos-tab="paint">🎨 ${t('cosPaintTab')}</button>
        <button class="d2-pill ${this.activeCosTab === 'underglow' ? 'active' : ''}" data-cos-tab="underglow">✨ ${t('cosGlowTab')}</button>
      </div>
      <div id="cos-toast" class="form-msg"></div>
      <div class="cos-grid">${tilesHtml}</div>
      <div class="cos-plate-box">
        <label class="cos-plate-lbl">🪪 ${t('cosPlateLbl')}</label>
        <div class="cos-plate-row">
          <input id="input-cos-plate" type="text" maxlength="8" dir="ltr" value="${String(cos.plate || 'SY-001').replace(/"/g, '')}" placeholder="SY-001" />
          <button class="btn-3d btn-3d-cyan btn-3d-compact" id="btn-save-plate">${t('saveBtn')}</button>
        </div>
      </div>
    `;

    const showToast = (msg, ok = false) => {
      const el = document.getElementById('cos-toast');
      if (el) { el.className = `form-msg ${ok ? 'ok' : 'err'}`; el.textContent = msg; }
    };

    body.querySelectorAll('[data-cos-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.activeCosTab = b.dataset.cosTab;
        this.renderCosmetics();
      });
    });

    body.querySelectorAll('[data-cos-id]').forEach((b) => {
      b.addEventListener('click', async () => {
        const kind = b.dataset.cosKind;
        const id = b.dataset.cosId;
        const def = list.find((x) => x.id === id);
        if (!def) return;
        const fullKey = `${kind}:${id}`;
        const isOwned = def.price === 0 || ownedSet.has(fullKey);
        try {
          if (!isOwned) {
            await api.buyCosmetic(kind, id);
            audio.playUpgrade();
            showToast(t('cosBoughtOk'), true);
          } else {
            await api.equipCosmetic(kind, id);
            audio.playCoin();
            showToast(t('cosEquippedOk'), true);
          }
          this.renderCosmetics();
        } catch (err) {
          showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message, false);
        }
      });
    });

    document.getElementById('btn-save-plate')?.addEventListener('click', async () => {
      const inp = document.getElementById('input-cos-plate');
      const val = (inp?.value || 'SY-001').trim().toUpperCase().replace(/[^A-Z0-9\- ]/g, '').slice(0, 8) || 'SY-001';
      await api.equipCosmetic('plate', val);
      audio.playUpgrade();
      showToast(`${t('cosPlateSaved')} [${val}]`, true);
    });

    const btnClose = document.getElementById('btn-cosmetics-close');
    if (btnClose) {
      btnClose.textContent = t('close');
      btnClose.onclick = () => this.closeCosmeticsModal();
    }
  }
}

export const d2MetaUI = new D2MetaUI();
