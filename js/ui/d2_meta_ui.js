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
import {
  CHIP_SLOTS, TACTICAL_CHIPS_9, TACTICAL_CHIP_MAP,
  loadChipsState, equipTacticalChip, unlockTacticalChip,
  loadPityState, addCardShards, applyCratePityAndShards,
  loadWeeklyMarketState, markWeeklyMarketBought, getWeeklyMarketOffers
} from '../config/tactical_chips_sets.js';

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
      ${(() => {
      const pSt = loadPityState();
      return `<div class="v430-quick-bar"><span>\ud83d\udc8e ${isAr ? '\u0634\u0638\u0627\u064a\u0627 \u0627\u0644\u0645\u0642\u0627\u064a\u0636\u0629' : 'Exchange Shards'}: <strong class="cyan" dir="ltr">${fmtNum(pSt.shards)}</strong></span><button type="button" class="btn-3d btn-3d-gold btn-3d-compact" id="btn-album-open-market">\ud83d\udd04 ${isAr ? '\u0633\u0648\u0642 \u0627\u0644\u0645\u0642\u0627\u064a\u0636\u0629' : 'Weekly Market'}</button></div>`;
    })()}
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
    document.getElementById('btn-album-open-market')?.addEventListener('click', () => {
      this.closeAlbumModal();
      this.openWeeklyMarketModal();
    });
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
      ${(() => {
        const pst = loadPityState();
        const rPct = Math.min(100, Math.round((pst.sinceRare / 10) * 100));
        const lPct = Math.min(100, Math.round((pst.sinceLeg / 30) * 100));
        return `<div class="pity-strip-box">
          <div class="pity-row">
            <span>\ud83c\udfaf ${isAr ? '\u0636\u0645\u0627\u0646 \u0646\u0627\u062f\u0631' : 'Rare Pity'} <strong class="cyan" dir="ltr">${pst.sinceRare}/10</strong></span>
            <span>\ud83d\udc51 ${isAr ? '\u0636\u0645\u0627\u0646 \u0623\u0633\u0637\u0648\u0631\u064a' : 'Legend Pity'} <strong class="gold" dir="ltr">${pst.sinceLeg}/30</strong></span>
          </div>
          <div class="pity-bars">
            <div class="pity-track"><div class="pity-fill cyan" style="width:${rPct}%"></div></div>
            <div class="pity-track"><div class="pity-fill gold" style="width:${lPct}%"></div></div>
          </div>
          <div class="pity-foot">
            <span>\ud83d\udc8e ${isAr ? '\u0634\u0638\u0627\u064a\u0627' : 'Shards'}: <strong class="cyan" dir="ltr">${fmtNum(pst.shards)}</strong></span>
            <button type="button" class="btn-3d btn-3d-purple btn-3d-compact" id="btn-crate-open-market">\ud83d\udd04 ${isAr ? '\u0633\u0648\u0642 \u0627\u0644\u0645\u0642\u0627\u064a\u0636\u0629' : 'Weekly Market'}</button>
          </div>
        </div>`;
      })()}
      <div id="crate-toast" class="form-msg"></div>
      <div class="crate-pick-grid">${cardsHtml}</div>
    `;

    wrap.querySelectorAll('[data-open-crate]').forEach((btn) => {
      btn.addEventListener('click', () => this.launchCrateRitual(btn.dataset.openCrate));
    });
    document.getElementById('btn-crate-open-market')?.addEventListener('click', () => {
      this.closeCrateModal();
      this.openWeeklyMarketModal();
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
      if (rollResult) {
        const pityRes = applyCratePityAndShards(rollResult, api.player?.bonusCards || {});
        rollResult.cards = pityRes.cards;
        rollResult.pityTriggered = pityRes.pityTriggered;
        rollResult.shardsGained = pityRes.shardsGained;
        if (pityRes.pityTriggered && pityRes.cards?.[0] && api.player) {
          const pc = pityRes.cards[0];
          const pClone = structuredClone(api.player);
          pClone.bonusCards = { ...(pClone.bonusCards || {}), [pc.id]: { level: pc.newLevel, unlockedAt: Date.now() } };
          api._savePlayer?.(pClone);
        }
      }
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
          ${rollResult.shardsGained > 0 ? `<span class="cyan" dir="ltr">\ud83d\udc8e +${rollResult.shardsGained} ${isAr ? '\u0634\u0638\u0627\u064a\u0627' : 'Shards'}</span>` : ''}
          ${rollResult.pityTriggered ? `<span class="gold">\u2728 ${isAr ? '\u0636\u0645\u0627\u0646 \u0627\u0644\u062d\u0638!' : 'PITY GUARANTEED!'}</span>` : ''}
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

  // ==========================================================================
  // 4. v4.3.0 DYNAMIC OVERLAY HUB (3-SLOT TACTICAL CHIPS + WEEKLY MARKET)
  // ==========================================================================
  _ensureV430Modal() {
    let modal = document.getElementById('modal-v430-hub');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-v430-hub';
      modal.className = 'modal-backdrop hidden';
      modal.innerHTML = `
        <div class="modal-card modal-card-wide">
          <div class="modal-head">
            <h3 id="v430-hub-title"></h3>
            <button type="button" class="btn-3d btn-3d-dark btn-3d-compact" id="btn-v430-hub-close">\u2715</button>
          </div>
          <div id="v430-hub-body" class="v430-hub-body"></div>
        </div>`;
      document.body.appendChild(modal);
      document.getElementById('btn-v430-hub-close')?.addEventListener('click', () => modal.classList.add('hidden'));
    }
    return modal;
  }

  openChipsModal(onChanged = null) {
    const modal = this._ensureV430Modal();
    audio.playClick();
    this._renderChipsModal(onChanged);
    modal.classList.remove('hidden');
  }

  _renderChipsModal(onChanged = null) {
    const isAr = getLang() !== 'en';
    const titleEl = document.getElementById('v430-hub-title');
    const body = document.getElementById('v430-hub-body');
    if (!body) return;
    if (titleEl) titleEl.textContent = isAr ? '\ud83e\udde9 \u0627\u0644\u0634\u0631\u0627\u0626\u062d \u0627\u0644\u062a\u0643\u062a\u064a\u0643\u064a\u0629 (3 \u062e\u0627\u0646\u0627\u062a)' : '\ud83e\udde9 Tactical Chips (3 Slots)';

    const st = loadChipsState();
    const pitySt = loadPityState();
    const coins = Number(api.player?.coins || 0);

    const slotsHtml = CHIP_SLOTS.map((sl) => {
      const eqId = st.equipped?.[sl.id];
      const eqChip = eqId ? TACTICAL_CHIP_MAP.get(eqId) : null;
      const list = TACTICAL_CHIPS_9.filter((c) => c.slot === sl.id);
      const cards = list.map((ch) => {
        const owned = st.owned.includes(ch.id);
        const eq = eqId === ch.id;
        return `
          <div class="chip-card ${eq ? 'equipped' : ''} ${owned ? 'owned' : 'locked'}" style="--chcol:${ch.color}">
            <div class="cc-head">
              <span class="cc-ico">${ch.icon}</span>
              <strong>${isAr ? ch.nameAr : ch.nameEn}</strong>
            </div>
            <div class="cc-desc">${isAr ? ch.descAr : ch.descEn}</div>
            <div class="cc-actions">
              ${owned
                ? `<button type="button" class="btn-3d btn-3d-compact ${eq ? 'btn-3d-green' : 'btn-3d-cyan'}" data-chip-equip="${ch.id}" ${eq ? 'disabled' : ''}>${eq ? '\u2713 ' + t('equipped') : t('equip')}</button>`
                : `<button type="button" class="btn-3d btn-3d-compact btn-3d-gold" data-chip-buy-coin="${ch.id}">\ud83e\ude99 ${fmtNum(ch.coinPrice)}</button>
                   <button type="button" class="btn-3d btn-3d-compact btn-3d-purple" data-chip-buy-shard="${ch.id}">\ud83d\udc8e ${ch.shardPrice}</button>`
              }
            </div>
          </div>`;
      }).join('');
      return `
        <div class="chip-slot-sec">
          <div class="chip-slot-head" style="border-color:${sl.color}">
            <span>${sl.icon} <strong>${isAr ? sl.nameAr : sl.nameEn}</strong></span>
            <span class="cyan">${eqChip ? (isAr ? eqChip.nameAr : eqChip.nameEn) : '---'}</span>
          </div>
          <div class="chip-grid">${cards}</div>
        </div>`;
    }).join('');

    body.innerHTML = `
      <div class="v430-bal-row">
        <span>\ud83e\ude99 <strong class="gold" dir="ltr">${fmtNum(coins)}</strong></span>
        <span>\ud83d\udc8e <strong class="cyan" dir="ltr">${fmtNum(pitySt.shards)}</strong></span>
        <button type="button" class="btn-3d btn-3d-purple btn-3d-compact" id="btn-chips-go-market">\ud83d\udd04 ${isAr ? '\u0633\u0648\u0642 \u0627\u0644\u0645\u0642\u0627\u064a\u0636\u0629' : 'Market'}</button>
      </div>
      <div id="v430-hub-toast" class="form-msg"></div>
      ${slotsHtml}`;

    const toast = (msg, ok = false) => {
      const el = document.getElementById('v430-hub-toast');
      if (el) { el.className = 'form-msg ' + (ok ? 'ok' : 'err'); el.textContent = msg; }
    };

    document.getElementById('btn-chips-go-market')?.addEventListener('click', () => this.openWeeklyMarketModal());

    body.querySelectorAll('[data-chip-equip]').forEach((b) => {
      b.addEventListener('click', () => {
        equipTacticalChip(b.dataset.chipEquip);
        audio.playCoin();
        haptics.light();
        this._renderChipsModal(onChanged);
        onChanged?.();
      });
    });

    body.querySelectorAll('[data-chip-buy-coin]').forEach((b) => {
      b.addEventListener('click', async () => {
        const ch = TACTICAL_CHIP_MAP.get(b.dataset.chipBuyCoin);
        if (!ch) return;
        b.disabled = true;
        try {
          await api.buyTacticalChip(ch.id, ch.coinPrice);
          unlockTacticalChip(ch.id);
          audio.playUpgrade();
          haptics.success();
          this._renderChipsModal(onChanged);
          toast(isAr ? '\u2713 \u062a\u0645 \u0641\u062a\u062d \u0648\u062a\u0631\u0643\u064a\u0628 \u0627\u0644\u0634\u0631\u064a\u062d\u0629!' : '\u2713 Chip Unlocked & Equipped!', true);
          onChanged?.();
        } catch (err) {
          b.disabled = false;
          toast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message, false);
        }
      });
    });

    body.querySelectorAll('[data-chip-buy-shard]').forEach((b) => {
      b.addEventListener('click', () => {
        const ch = TACTICAL_CHIP_MAP.get(b.dataset.chipBuyShard);
        if (!ch) return;
        if (loadPityState().shards < ch.shardPrice) {
          toast(isAr ? '\u0634\u0638\u0627\u064a\u0627 \u063a\u064a\u0631 \u0643\u0627\u0641\u064a\u0629 \u2014 \u0627\u0641\u062a\u062d \u0627\u0644\u0635\u0646\u0627\u062f\u064a\u0642 \u0644\u062c\u0645\u0639 \u0627\u0644\u0634\u0638\u0627\u064a\u0627!' : 'Not enough Shards -- open crates to earn Shards!', false);
          return;
        }
        addCardShards(-ch.shardPrice);
        unlockTacticalChip(ch.id);
        audio.playUpgrade();
        haptics.success();
        this._renderChipsModal(onChanged);
        toast(isAr ? '\u2713 \u062a\u0645 \u0627\u0633\u062a\u0628\u062f\u0627\u0644 \u0627\u0644\u0634\u0631\u064a\u062d\u0629 \u0648\u062a\u0631\u0643\u064a\u0628\u0647\u0627!' : '\u2713 Chip Exchanged & Equipped!', true);
        onChanged?.();
      });
    });
  }

  openWeeklyMarketModal() {
    const modal = this._ensureV430Modal();
    audio.playClick();
    this._renderWeeklyMarket();
    modal.classList.remove('hidden');
  }

  _renderWeeklyMarket() {
    const isAr = getLang() !== 'en';
    const titleEl = document.getElementById('v430-hub-title');
    const body = document.getElementById('v430-hub-body');
    if (!body) return;
    if (titleEl) titleEl.textContent = isAr ? '\ud83d\udd04 \u0633\u0648\u0642 \u0627\u0644\u0645\u0642\u0627\u064a\u0636\u0629 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064a' : '\ud83d\udd04 Weekly Exchange Market';

    const nowMs = api.getTrustedNowMs ? api.getTrustedNowMs() : Date.now();
    const { weekKey, offers } = getWeeklyMarketOffers(nowMs);
    const mSt = loadWeeklyMarketState(nowMs);
    const pitySt = loadPityState();
    const chipSt = loadChipsState();

    const cardsHtml = offers.map((of) => {
      const done = Boolean(mSt.bought[of.id]) || (of.kind === 'chip' && chipSt.owned.includes(of.targetId));
      const canBuy = !done && pitySt.shards >= of.shardCost;
      const badge = of.kind === 'card'
        ? (isAr ? (CARD_RARITY_META[of.card.rarity]?.labelAr || '') : (CARD_RARITY_META[of.card.rarity]?.labelEn || ''))
        : (of.kind === 'chip' ? (isAr ? '\u0634\u0631\u064a\u062d\u0629 \u062a\u0643\u062a\u064a\u0643\u064a\u0629' : 'Tactical Chip') : (isAr ? '\u0625\u0645\u062f\u0627\u062f' : 'Supply'));
      const sub = of.kind === 'card'
        ? (isAr ? ('\u0628\u0637\u0627\u0642\u0629 \u0623\u0644\u0628\u0648\u0645 +' + Math.round(of.card.val * 100) + '%') : ('Album Card +' + Math.round(of.card.val * 100) + '%'))
        : (of.kind === 'chip' ? (isAr ? of.chip.descAr : of.chip.descEn) : (isAr ? '\u0634\u062d\u0646 \u0641\u0648\u0631\u064a \u0644\u0644\u0636\u0631\u0628\u0629 \u0627\u0644\u062e\u0627\u0635\u0629' : 'Instant Ult Charges'));
      const ico = of.kind === 'card' ? of.card.icon : (of.kind === 'chip' ? of.chip.icon : '\u26a1');
      const col = of.kind === 'card' ? (CARD_RARITY_META[of.card.rarity]?.color || '#38bdf8') : (of.kind === 'chip' ? of.chip.color : '#facc15');
      return `
        <div class="mkt-card ${done ? 'bought' : ''}" style="--mcol:${col}">
          <div class="mc-top"><span class="mc-badge">${badge}</span><span class="mc-ico">${ico}</span></div>
          <div class="mc-name">${isAr ? of.labelAr : of.labelEn}</div>
          <div class="mc-sub">${sub}</div>
          <button type="button" class="btn-3d btn-3d-compact ${done ? 'btn-3d-dark' : (canBuy ? 'btn-3d-gold' : 'btn-3d-purple')}" data-mkt-buy="${of.id}" ${done ? 'disabled' : ''}>
            ${done ? ('\u2713 ' + (isAr ? '\u062a\u0645 \u0627\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644' : 'Claimed')) : ('\ud83d\udc8e ' + of.shardCost)}
          </button>
        </div>`;
    }).join('');

    body.innerHTML = `
      <div class="v430-bal-row">
        <span>\ud83d\udc8e ${isAr ? '\u0631\u0635\u064a\u062f \u0627\u0644\u0634\u0638\u0627\u064a\u0627' : 'Your Shards'}: <strong class="cyan" dir="ltr">${fmtNum(pitySt.shards)}</strong></span>
        <span class="muted" dir="ltr">${weekKey}</span>
      </div>
      <div class="mkt-hint">${isAr ? '\u0627\u0633\u062a\u0628\u062f\u0644 \u0634\u0638\u0627\u064a\u0627 \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062a \u0627\u0644\u0645\u0643\u0631\u0631\u0629 \u0628\u0628\u0637\u0627\u0642\u0627\u062a \u0645\u062d\u062f\u062f\u0629 \u0623\u0648 \u0634\u0631\u0627\u0626\u062d \u062a\u0643\u062a\u064a\u0643\u064a\u0629 \u0643\u0644 \u0623\u0633\u0628\u0648\u0639!' : 'Trade duplicate card shards for guaranteed target cards or Tactical Chips every week!'}</div>
      <div id="v430-hub-toast" class="form-msg"></div>
      <div class="mkt-grid">${cardsHtml}</div>`;

    const toast = (msg, ok = false) => {
      const el = document.getElementById('v430-hub-toast');
      if (el) { el.className = 'form-msg ' + (ok ? 'ok' : 'err'); el.textContent = msg; }
    };

    body.querySelectorAll('[data-mkt-buy]').forEach((b) => {
      b.addEventListener('click', () => {
        const of = offers.find((x) => x.id === b.dataset.mktBuy);
        if (!of) return;
        const haveSh = loadPityState().shards;
        if (haveSh < of.shardCost) {
          audio.playClick();
          haptics.light();
          toast(isAr ? ('\u0634\u0638\u0627\u064a\u0627 \u063a\u064a\u0631 \u0643\u0627\u0641\u064a\u0629 (\u0644\u062f\u064a\u0643 ' + haveSh + ' \u0648\u062a\u062d\u062a\u0627\u062c ' + of.shardCost + ' \ud83d\udc8e)') : ('Need ' + of.shardCost + ' Shards (you have ' + haveSh + ')'), false);
          document.getElementById('v430-hub-toast')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
        addCardShards(-of.shardCost);
        markWeeklyMarketBought(of.id, nowMs);
        if (of.kind === 'card' && api.player) {
          const pClone = structuredClone(api.player);
          pClone.bonusCards = pClone.bonusCards || {};
          const prevRaw = pClone.bonusCards[of.targetId];
          const prevLv = typeof prevRaw === 'number' ? prevRaw : Number(prevRaw?.level || 0);
          pClone.bonusCards[of.targetId] = { level: Math.min(5, prevLv + 1), unlockedAt: prevRaw?.unlockedAt || Date.now() };
          api._savePlayer?.(pClone);
        } else if (of.kind === 'chip') {
          unlockTacticalChip(of.targetId);
        } else if (of.kind === 'instant' && api.player) {
          const pClone = structuredClone(api.player);
          pClone.instantCharges = Math.max(0, Number(pClone.instantCharges || 0)) + (of.qty || 2);
          api._savePlayer?.(pClone);
        }
        audio.playUpgrade();
        haptics.success();
        this._renderWeeklyMarket();
        toast(isAr ? '\u2713 \u062a\u0645\u062a \u0627\u0644\u0645\u0642\u0627\u064a\u0636\u0629 \u0628\u0646\u062c\u0627\u062d!' : '\u2713 Exchange Complete!', true);
      });
    });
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
