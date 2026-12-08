/**
 * Infinite Evolution — Full 155-Item Garage UI (Phase 2 Pro-Gamer UX)
 * Video 2 Fixes + Phase 2 UX:
 *  - Persistent Live Preview Canvas (NEVER flickers/restarts when switching slots or upgrading!)
 *  - Interactive Preview of LOCKED VIP/Legendary items right in the live firing canvas!
 *  - UX #1: Upgrade Salvage (70% Free / 90% Ad)
 *  - UX #2: Free 24h Test Drive on locked VIP/Legendary items
 *  - UX #3: FTUE glowing pulse on affordable upgrades
 *  - UX #5: Auto-Equip Best button + Clear Green/Red comparison deltas (Arabic labels, zero PWR!)
 */
import { t, localizeName } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcUpgradeCost, calcScaledPower, getPrimaryDisplayStat, scoreItemPower } from '../config/catalog.js';
import { resolveWeaponPattern } from '../config/vfx_patterns_100.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { GaragePreviewRenderer } from '../engine/game_loop.js';

function formatHoursMin(ms) {
  const hrs = Math.floor(ms / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  return `${hrs}h ${mins}m`;
}

export class GarageUI {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.root = document.getElementById('tab-garage');
    this.salvageModal = document.getElementById('modal-salvage');
    this.slot = 'primary';
    this.tierFilter = 'all';
    this.previewItemId = null; // Allows inspecting locked VIP/Leg items live!
    this.previewRenderer = null;
    this.shellInitialized = false;
  }

  enter() {
    this._ensureShell();
    this.renderBody();
    const canvas = document.getElementById('garage-preview-canvas');
    if (canvas) {
      if (!this.previewRenderer) this.previewRenderer = new GaragePreviewRenderer(canvas);
      this.previewRenderer.start(api.player, this._getPreviewOverride());
    }
  }

  leave() {
    if (this.previewRenderer) this.previewRenderer.stop();
  }

  refresh() {
    if (!this.root || this.root.classList.contains('hidden')) return;
    this._ensureShell();
    this.renderBody();
    if (this.previewRenderer) {
      this.previewRenderer.updateLoadout(api.player, this._getPreviewOverride());
    }
  }

  _getPreviewOverride() {
    if (!this.previewItemId) return null;
    const it = IE_REGISTRY.items.get(this.previewItemId);
    if (!it) return null;
    return { [it.slot]: it.id };
  }

  /**
   * Builds the Persistent Live Preview box ONCE so switching tabs/tiers NEVER kills the canvas!
   */
  _ensureShell() {
    if (this.shellInitialized) return;
    this.shellInitialized = true;
    this.root.innerHTML = `
      <div class="garage-preview-box">
        <div class="preview-badge" id="garage-preview-badge">${t('livePreview')}</div>
        <div class="preview-pattern-pill hidden" id="garage-pattern-pill"></div>
        <canvas id="garage-preview-canvas"></canvas>
      </div>
      <div id="garage-dynamic-body"></div>
    `;
  }

  renderBody() {
    const body = document.getElementById('garage-dynamic-body');
    if (!body) return;
    const p = api.player;

    // Update preview badge text cleanly without touching the canvas
    const badgeEl = document.getElementById('garage-preview-badge');
    const patEl = document.getElementById('garage-pattern-pill');
    const previewItem = this.previewItemId ? IE_REGISTRY.items.get(this.previewItemId) : null;
    if (badgeEl) {
      if (previewItem && !p.owned?.[previewItem.id]) {
        badgeEl.textContent = `${t('previewLockedTag')}: ${localizeName(previewItem)}`;
        badgeEl.classList.add('locked-prev');
      } else if (p.activeTestDrive?.itemId) {
        const td = IE_REGISTRY.items.get(p.activeTestDrive.itemId);
        badgeEl.textContent = `${t('testDriveActiveTag')} (${localizeName(td)})`;
        badgeEl.classList.add('locked-prev');
      } else {
        badgeEl.textContent = t('livePreview');
        badgeEl.classList.remove('locked-prev');
      }
    }

    const activePriId = (previewItem?.slot === 'primary' ? previewItem.id : null) || p.equipped?.primary || 'wpn_pri_std_01';
    const activePri = IE_REGISTRY.items.get(activePriId);
    if (patEl && activePri) {
      const lv = p.owned?.[activePri.id]?.level || 1;
      const pat = resolveWeaponPattern(activePri, lv);
      patEl.innerHTML = `${t('statPattern')} <span dir="ltr">#${pat.id}/100</span>`;
      patEl.classList.remove('hidden');
    }

    const slots = [
      { id: 'car', label: t('slotCar') },
      { id: 'primary', label: t('slotPrimary') },
      { id: 'side', label: t('slotSide') },
      { id: 'armor', label: t('slotArmor') },
      { id: 'drone', label: t('slotDrone') }
    ];
    const tiers = [
      { id: 'all', label: t('tierAll') },
      { id: 'std', label: t('tierStd') },
      { id: 'vip', label: t('tierVip') },
      { id: 'leg', label: t('tierLeg') }
    ];

    const items = IE_REGISTRY.getItemsBySlot(this.slot, this.tierFilter);
    const eqId = p.equipped?.[this.slot];
    const eqItem = eqId ? IE_REGISTRY.items.get(eqId) : null;
    const eqLv = eqId ? (p.owned?.[eqId]?.level || 1) : 1;
    const eqPower = eqItem ? scoreItemPower(eqItem, eqLv) : 0;

    const cdMs = (IE_REGISTRY.liveConfig?.test_drive_cooldown_hours || 24) * 3600 * 1000;
    const tdElapsed = Date.now() - Number(p.testDriveLastAt || 0);
    const tdReady = tdElapsed >= cdMs;
    const tdRemain = Math.max(0, cdMs - tdElapsed);
    const allowDirectFlavor = BUILD_META.flavor !== 'play';

    const cardsHtml = items.map((it) => {
      const owned = p.owned?.[it.id];
      const isEquipped = p.equipped?.[it.slot] === it.id;
      const isPreviewing = this.previewItemId === it.id;
      const isTestDriving = p.activeTestDrive?.itemId === it.id;
      const lv = owned ? owned.level : 1;
      const upCost = owned ? calcUpgradeCost(it.tier, lv) : 0;
      const canAffordUp = owned && p.coins >= upCost;
      const canSalvage = owned && lv > 1 && (owned.spentCoins || 0) > 0;

      const statInfo = getPrimaryDisplayStat(it, lv);
      const nextStatInfo = owned ? getPrimaryDisplayStat(it, lv + 1) : null;
      const itemPower = scoreItemPower(it, lv);
      const deltaPct = eqPower > 0 ? Math.round(((itemPower - eqPower) / eqPower) * 100) : 0;

      const deltaHtml = !isEquipped && eqItem
        ? (deltaPct >= 0
          ? `<span class="cmp-up" dir="ltr">▲ +${deltaPct}%</span>`
          : `<span class="cmp-down" dir="ltr">▼ ${deltaPct}%</span>`)
        : '';

      const patBadge = (it.slot === 'primary' || it.slot === 'side')
        ? `<span class="pat-tag">#${resolveWeaponPattern(it, lv).id}</span>`
        : '';

      return `
        <div class="gear-card tier-${it.tier} ${isEquipped ? 'is-equipped' : ''} ${isPreviewing ? 'is-previewing' : ''}" data-preview-id="${it.id}">
          <div class="gear-img-wrap">
            <img src="${it.asset}" alt="${localizeName(it)}" loading="lazy" />
            <span class="tier-badge ${it.tier}">${it.tier.toUpperCase()}</span>
            ${owned ? `<span class="lv-pill">${t('levelShort')} ${lv}</span>` : patBadge}
          </div>
          <div class="gear-info">
            <div class="gear-name">${localizeName(it)}</div>
            <div class="gear-stat-row">
              <span>${t(statInfo.key)}: <strong dir="ltr" style="display:inline-block">${statInfo.value}${nextStatInfo ? `<em class="up-next"> → ${nextStatInfo.value}</em>` : ''}</strong></span>
              ${deltaHtml}
            </div>
          </div>
          <div class="gear-actions">
            ${owned ? `
              <div class="gear-btn-row">
                <button class="btn-mini ${isEquipped ? 'active' : ''}" data-action="equip" data-id="${it.id}" ${isEquipped ? 'disabled' : ''}>
                  ${isEquipped ? t('equipped') : t('equip')}
                </button>
                ${canSalvage ? `<button class="btn-salvage" data-action="salvage" data-id="${it.id}">♻</button>` : ''}
              </div>
              <button class="btn-gold-sm ${canAffordUp ? 'pulse-glow' : ''}" data-action="upgrade" data-id="${it.id}">
                ${t('upgrade')} (${upCost})
              </button>
            ` : `
              <button class="btn-cyan-sm" data-action="buy" data-id="${it.id}">
                ${t('buy')} (${it.coinPrice.toLocaleString()})
              </button>
              <div class="gear-btn-row">
                ${allowDirectFlavor && it.allowDirect && it.directPriceSyp > 0 ? `
                  <button class="btn-direct-sm" data-action="direct" data-id="${it.id}">
                    ${Number(it.directPriceSyp).toLocaleString()} ${t('sypUnit')}
                  </button>
                ` : ''}
                ${(it.tier === 'vip' || it.tier === 'leg') ? `
                  <button class="btn-td-sm ${isTestDriving ? 'active' : ''}" data-action="test-drive" data-id="${it.id}" ${(!tdReady && !isTestDriving) ? 'disabled' : ''}>
                    ${isTestDriving ? '✓ TD' : (tdReady ? '⚡ ' + t('testDriveBtn').split(' ')[0] : formatHoursMin(tdRemain))}
                  </button>
                ` : ''}
              </div>
            `}
          </div>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="garage-toolbar">
        <button class="btn-auto-equip" id="btn-auto-equip">⚡ ${t('autoEquipBest')}</button>
        <div class="tier-pills">
          ${tiers.map((tr) => `<button class="tier-pill ${this.tierFilter === tr.id ? 'active' : ''}" data-tier="${tr.id}">${tr.label}</button>`).join('')}
        </div>
      </div>
      <div class="slot-tabs">
        ${slots.map((s) => `<button class="slot-tab ${this.slot === s.id ? 'active' : ''}" data-slot="${s.id}">${s.label}</button>`).join('')}
      </div>
      <div id="garage-toast" class="form-msg"></div>
      <div class="gear-grid">${cardsHtml}</div>
    `;

    this._bindDynamicEvents(body);
  }

  _bindDynamicEvents(body) {
    const showToast = (msg, ok = false) => {
      const toast = document.getElementById('garage-toast');
      if (toast) { toast.className = `form-msg ${ok ? 'ok' : 'err'}`; toast.textContent = msg; }
    };

    document.getElementById('btn-auto-equip')?.addEventListener('click', async () => {
      await api.autoEquipBest();
      this.previewItemId = null;
      audio.playUpgrade();
      showToast(t('autoEquipDone'), true);
      this.refresh();
    });

    body.querySelectorAll('.slot-tab').forEach((b) => {
      b.addEventListener('click', () => {
        this.slot = b.dataset.slot;
        this.renderBody();
      });
    });

    body.querySelectorAll('.tier-pill').forEach((b) => {
      b.addEventListener('click', () => {
        this.tierFilter = b.dataset.tier;
        this.renderBody();
      });
    });

    // Tap ANY card (owned or locked!) to mount it live in the showroom preview!
    body.querySelectorAll('.gear-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const id = card.dataset.previewId;
        this.previewItemId = (this.previewItemId === id) ? null : id;
        audio.playCoin();
        this.refresh();
      });
    });

    body.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        try {
          if (action === 'equip') {
            await api.equipItem(id);
            this.previewItemId = null;
            audio.playCoin();
          } else if (action === 'upgrade') {
            await api.upgradeItem(id);
            audio.playUpgrade();
          } else if (action === 'buy') {
            await api.buyItem(id);
            this.previewItemId = null;
            audio.playUpgrade();
          } else if (action === 'salvage') {
            this._openSalvageModal(id);
          } else if (action === 'test-drive') {
            await api.activateTestDrive(id);
            this.previewItemId = id;
            audio.playUpgrade();
            showToast(t('testDriveActivated'), true);
          } else if (action === 'direct') {
            const it = IE_REGISTRY.items.get(id);
            if (it) this.handlers.onOpenShamCash?.({ kind: 'item', targetId: it.id, label: localizeName(it), usd: it.directPriceUsd, syp: it.directPriceSyp });
          }
        } catch (err) {
          showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message, false);
        }
      });
    });
  }

  _openSalvageModal(itemId) {
    if (!this.salvageModal) return;
    const it = IE_REGISTRY.items.get(itemId);
    const owned = api.player?.owned?.[itemId];
    if (!it || !owned || !owned.spentCoins) return;

    const freeRefund = Math.floor(owned.spentCoins * 0.70);
    const adRefund = Math.floor(owned.spentCoins * 0.90);

    document.getElementById('salvage-title').textContent = `${t('salvageTitle')} — ${localizeName(it)}`;
    document.getElementById('salvage-desc').textContent = t('salvageDesc');
    const btnFree = document.getElementById('btn-salvage-free');
    const btnAd = document.getElementById('btn-salvage-ad');
    const btnClose = document.getElementById('btn-salvage-close');

    btnFree.textContent = `${t('salvageFree')} (+${freeRefund})`;
    btnAd.textContent = `${t('salvageAd')} (+${adRefund})`;
    btnClose.textContent = t('close');

    btnFree.onclick = async () => {
      await api.salvageItem(itemId, 'free');
      audio.playSalvage();
      this.salvageModal.classList.add('hidden');
      this.refresh();
    };
    btnAd.onclick = async () => {
      await api.salvageItem(itemId, 'ad');
      audio.playSalvage();
      this.salvageModal.classList.add('hidden');
      this.refresh();
    };
    btnClose.onclick = () => this.salvageModal.classList.add('hidden');

    this.salvageModal.classList.remove('hidden');
  }
}
