import { fusionLabUI } from './fusion_lab_ui.js';
/**
 * Infinite Evolution — Zero-Jump Sticky Garage UI (v1.3.0)
 *  - Decoupled renderDock() vs renderGrid(): tapping any tile NEVER rebuilds the grid or resets scroll!
 *  - Pattern Pill dynamically tracks whichever Primary OR Side weapon you selected!
 *  - Uniform Western numerals via toLocaleString('en-US')
 */
import { t, localizeName, localizeTier, getLang } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcUpgradeCost, getPrimaryDisplayStat, scoreItemPower, getOverchargeSpecs, getWeaponCombatStats, getCarOverchargeProfile, getEvolutionTier, getBookMaxLevel, getCurrencySpecForBook, computeActiveSynergies } from '../config/catalog.js';
import { resolveWeaponPattern } from '../config/vfx_patterns_100.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';
import { Hangar3D } from '../engine3d/hangar_3d.js';
import { modelLoader } from '../engine3d/model_loader.js';
import { GaragePreviewRenderer } from '../engine/game_loop.js';
import { d2MetaUI } from './d2_meta_ui.js';
import { computeElementalSetBonuses, loadChipsState } from '../config/tactical_chips_sets.js';

const fmtNum = (n) => Number(n || 0).toLocaleString('en-US');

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
    this.selectedItemId = null;
    this.previewRenderer = null;
    this.shellInitialized = false;
    this.previewNextEvo = false;
    this.dockExpanded = false;
    this.showCapacitor = false;
    this.compareEqualLv = true;
    this._actionBusy = false;
  }

  enter() {
    this._ensureShell();
    this._ensureValidSelection();
    this.renderDock();
    this.renderGrid();
    const canvas = document.getElementById('garage-preview-canvas');
    if (canvas) {
      if (!this.previewRenderer) {
        try { this.previewRenderer = new Hangar3D(canvas, { fireEnabled: true, width: 320, height: 168, overlayCanvas: document.getElementById('garage-fx-overlay') }); }
        catch { this.previewRenderer = new GaragePreviewRenderer(canvas, { fireEnabled: true, width: 320, height: 168 }); }
      }
      this.previewRenderer.start(api.player, this._getPreviewOverride(), this.slot);
    }
  }

  leave() {
    if (this.previewRenderer) {
      if (typeof this.previewRenderer.destroy === 'function') this.previewRenderer.destroy();
      else this.previewRenderer.stop();
      this.previewRenderer = null;
    }
    this.shellInitialized = false;
    if (this.root) this.root.innerHTML = '';
  }

  refresh() {
    if (!this.root || this.root.classList.contains('hidden')) return;
    this._ensureShell();
    this._ensureValidSelection();
    this.renderDock();
    this.renderGrid();
    if (this.previewRenderer) {
      this.previewRenderer.updateLoadout(api.player, this._getPreviewOverride(), this.slot);
        if (['primary','side','drone'].includes(this.slot) && (performance.now() - (this._lastSfxPrevAt || 0) > 480)) { this._lastSfxPrevAt = performance.now(); const _sel = IE_REGISTRY.items.get(this.selectedId); if (_sel) audio.previewWeaponAudio?.(_sel.id, _sel.vfxFamily || 'ballistic', this.slot); }
    }
  }

  /**
   * Fast selection update — touches ONLY the Action Dock + Preview + active class!
   * ZERO DOM rebuild of the grid -> ZERO scroll jump!
   */
  _selectItemSmooth(itemId) {
    this.selectedItemId = itemId;
    this.previewNextEvo = false;
    this.dockExpanded = false;
    document.querySelectorAll('#garage-catalog-area .gear-tile').forEach((tile) => {
      tile.classList.toggle('is-selected', tile.dataset.selectId === itemId);
    });
    this.renderDock();
    // v5.9.6: Smart Prefetch next 3 cards silently in background for 0ms Crossout-style browsing!
    try {
      const list = IE_REGISTRY.getItemsBySlot(this.slot, this.tierFilter) || [];
      const curIdx = list.findIndex((x) => x.id === itemId);
      const cat = this.slot === 'car' ? 'cars' : (this.slot === 'drone' ? 'drones' : ((this.slot === 'primary' || this.slot === 'side') ? 'weapons' : null));
      if (cat && curIdx >= 0) {
        import('../engine3d/model_loader.js').then(({ modelLoader }) => {
          for (const off of [1, 2, 3, -1]) {
            const nb = list[curIdx + off];
            if (nb?.id) modelLoader.preload(cat, nb.id).catch?.(() => {});
          }
        }).catch?.(() => {});
      }
    } catch (_) {}
    if (this.previewRenderer) {
      this.previewRenderer.updateLoadout(api.player, this._getPreviewOverride(), this.slot);
        if (['primary','side','drone'].includes(this.slot) && (performance.now() - (this._lastSfxPrevAt || 0) > 480)) { this._lastSfxPrevAt = performance.now(); const _sel = IE_REGISTRY.items.get(this.selectedId); if (_sel) audio.previewWeaponAudio?.(_sel.id, _sel.vfxFamily || 'ballistic', this.slot); }
    }
  }

  _ensureValidSelection() {
    const cur = this.selectedItemId ? IE_REGISTRY.items.get(this.selectedItemId) : null;
    if (!cur || cur.slot !== this.slot) {
      const eqId = api.player?.equipped?.[this.slot];
      const list = IE_REGISTRY.getItemsBySlot(this.slot, this.tierFilter);
      this.selectedItemId = (eqId && IE_REGISTRY.items.has(eqId)) ? eqId : (list[0]?.id || null);
    }
  }

  _getPreviewOverride() {
    if (!this.selectedItemId) return null;
    const it = IE_REGISTRY.items.get(this.selectedItemId);
    if (!it) return null;
      const ov = { [it.slot]: it.id };
      if (this.previewNextEvo) {
        const isOwnedIt = Boolean(api.player?.owned?.[it.id]);
        const curLv = api.player?.owned?.[it.id]?.level || 1;
        const nxtLv = isOwnedIt ? Math.max(curLv + 1, getEvolutionTier(curLv).nextEvoLv) : 150;
        ov.__levelOverrides = { [it.id]: nxtLv };
      }
      return ov;
  }

  _ensureShell() {
    if (this.shellInitialized) return;
    this.shellInitialized = true;
    this.root.innerHTML = `
      <div class="garage-sticky-stage">
        <div class="garage-preview-box">
          <div class="preview-badge" id="garage-preview-badge">${t('livePreview')}</div>
          <div class="preview-pattern-pill hidden" id="garage-pattern-pill"></div>
          <div class="preview-dps-pill hidden" id="garage-dps-pill" dir="ltr"></div>
          <button class="preview-evo-fab hidden" id="garage-evo-fab" type="button"></button>
          <canvas id="garage-preview-canvas"></canvas>
          <canvas id="garage-fx-overlay"></canvas>
        </div>
        <div id="garage-action-dock" class="garage-action-dock"></div>
      </div>
      <div id="garage-catalog-area"></div>
    `;
  }

  renderDock() {
    const dock = document.getElementById('garage-action-dock');
    if (!dock) return;
    const p = api.player;
    const sel = this.selectedItemId ? IE_REGISTRY.items.get(this.selectedItemId) : null;
    const allowDirectFlavor = BUILD_META.flavor !== 'play';
    const isAr = getLang() !== 'en';
    const arrowChar = isAr ? '◀' : '→';

      // Update Showroom badges (v5.9.4: 100% synced Lv.150 / EVO 30/30 preview!)
      const badgeEl = document.getElementById('garage-preview-badge');
      const patEl = document.getElementById('garage-pattern-pill');
      const getPrevLv = (item) => {
        if (!item) return 1;
        const isOwn = Boolean(p.owned?.[item.id]);
        const cLv = p.owned?.[item.id]?.level || 1;
        if (!this.previewNextEvo) return cLv;
        return isOwn ? Math.max(cLv + 1, getEvolutionTier(cLv).nextEvoLv) : 150;
      };
      if (badgeEl) {
        if (this.previewNextEvo && sel) {
          const prevLv = getPrevLv(sel);
          const prevRank = getEvolutionTier(prevLv).evoRank;
          badgeEl.textContent = isAr
            ? ('\ud83d\udc41 \u0645\u0639\u0627\u064a\u0646\u0629 \u0627\u0644\u062a\u0637\u0648\u0631 (Lv.' + prevLv + ' \u2022 EVO ' + prevRank + '/30)')
            : ('\ud83d\udc41 EVO PREVIEW (Lv.' + prevLv + ' \u2022 EVO ' + prevRank + '/30)');
          badgeEl.classList.add('locked-prev');
        } else if (sel && !p.owned?.[sel.id]) {
          badgeEl.textContent = `${t('previewLockedTag')}: ${localizeName(sel)}`;
          badgeEl.classList.add('locked-prev');
        } else if (p.activeTestDrive?.itemId) {
          const td = IE_REGISTRY.items.get(p.activeTestDrive.itemId);
          badgeEl.textContent = `⚡ ${t('testDriveActiveTag')}: ${localizeName(td)}`;
          badgeEl.classList.add('locked-prev');
        } else {
          badgeEl.textContent = t('livePreview');
          badgeEl.classList.remove('locked-prev');
        }
      }

      if (patEl) {
        if (sel && sel.slot === 'car') {
          const ocP = getCarOverchargeProfile(sel);
          const cRank = getEvolutionTier(getPrevLv(sel)).evoRank;
          patEl.innerHTML = this.previewNextEvo
            ? `⚡ ${isAr ? ocP.nameAr : ocP.nameEn} • <span dir="ltr">EVO ${cRank}/30</span>`
            : `⚡ ${isAr ? ocP.nameAr : ocP.nameEn}`;
          patEl.classList.remove('hidden');
        } else if (sel && sel.slot === 'drone') {
          const pct = Math.round((sel.stats?.interceptChance || 0.25) * 100);
          const dRank = getEvolutionTier(getPrevLv(sel)).evoRank;
          patEl.innerHTML = this.previewNextEvo
            ? (isAr ? `\u26a1 \u0627\u0644\u0645\u0631\u062a\u0628\u0629 <span dir="ltr">${dRank}/30</span> \u2022 <span dir="ltr">${pct}%</span>` : `\u26a1 EVO <span dir="ltr">${dRank}/30</span> \u2022 <span dir="ltr">${pct}%</span>`)
            : `${t('droneSupportTag')} • <span dir="ltr">${pct}%</span>`;
          patEl.classList.remove('hidden');
        } else if (sel && sel.slot === 'armor') {
          const resPct = Math.round((sel.stats?.hazardResist || 0.05) * 100);
          patEl.innerHTML = `\ud83d\udee1 ${isAr ? '\u0645\u0642\u0627\u0648\u0645\u0629 \u0627\u0644\u0636\u0631\u0631' : 'Damage Resist'} <span dir="ltr">${resPct}%</span>`;
          patEl.classList.remove('hidden');
        } else {
          const activeWpn = (sel && (sel.slot === 'primary' || sel.slot === 'side'))
            ? sel
            : IE_REGISTRY.items.get(p.equipped?.primary || 'wpn_pri_std_01');
          if (activeWpn) {
            const lv = getPrevLv(activeWpn);
            const pat = resolveWeaponPattern(activeWpn, lv);
            patEl.innerHTML = isAr
              ? ('\u26a1 \u0627\u0644\u0645\u0631\u062a\u0628\u0629 <span dir="ltr">' + getEvolutionTier(lv).evoRank + '/30</span>')
              : ('\u26a1 EVO <span dir="ltr">' + getEvolutionTier(lv).evoRank + '/30</span>');
            patEl.classList.remove('hidden');
          }
        }
      }

      const dpsEl = document.getElementById('garage-dps-pill');
      if (dpsEl && sel) {
        if (sel.slot === 'primary' || sel.slot === 'side' || sel.slot === 'drone') {
          const curLv = p.owned?.[sel.id]?.level || 1;
          const showLv = getPrevLv(sel);
          const cs = getWeaponCombatStats(sel, showLv);
          const nxt = (!this.previewNextEvo && p.owned?.[sel.id]) ? getWeaponCombatStats(sel, curLv + 1) : null;
          const isBeam = cs.profile?.mode === 'laser';
          const rateTag = isBeam ? (isAr ? '\u0634\u0639\u0627\u0639' : 'Beam') : (cs.fireRate + '/s');
          dpsEl.innerHTML = this.previewNextEvo
            ? `Lv.${showLv} DPS: <strong>${fmtNum(cs.dps)}</strong> \u2022 ${rateTag}`
            : (nxt
              ? `DPS: <strong>${fmtNum(cs.dps)}</strong> <span class="up-next">\u2192 ${fmtNum(nxt.dps)}</span> \u2022 ${rateTag}`
              : `DPS: <strong>${fmtNum(cs.dps)}</strong> \u2022 ${rateTag}`);
          dpsEl.classList.remove('hidden');
        } else {
          dpsEl.classList.add('hidden');
      }
    }

    if (!sel) return;

    const owned = p.owned?.[sel.id];
    const isEquipped = p.equipped?.[sel.slot] === sel.id;
    const isTestDriving = p.activeTestDrive?.itemId === sel.id;
    const lv = owned ? owned.level : 1;
    const curBook = Math.max(1, Math.min(5, Math.floor(Number(p.currentBook || 1))));
    const bookMaxLv = getBookMaxLevel(curBook);
    const isBookLocked = Boolean(owned && lv >= bookMaxLv && lv < 150);
    const nextBookNum = Math.min(5, curBook + 1);
    const curCurr = getCurrencySpecForBook(curBook);
    const nextCurr = getCurrencySpecForBook(nextBookNum);
    const upCost = owned ? calcUpgradeCost(sel.tier, lv) : 0;
    const canAffordUp = owned && !isBookLocked && p.coins >= upCost;
    const canSalvage = owned && lv > 1 && (owned.spentCoins || 0) > 0;

    const eqId = p.equipped?.[sel.slot];
    const eqItem = eqId ? IE_REGISTRY.items.get(eqId) : null;
    const eqLv = eqId ? (p.owned?.[eqId]?.level || 1) : 1;
    const eqPower = eqItem ? scoreItemPower(eqItem, eqLv) : 0;
    const canFairCmp = Boolean(!owned && eqItem && eqLv > 1);
    const cmpLv = (canFairCmp && this.compareEqualLv) ? eqLv : lv;
    const selPower = scoreItemPower(sel, cmpLv);
    const deltaPct = eqPower > 0 ? Math.round(((selPower - eqPower) / eqPower) * 100) : 0;

    const statInfo = getPrimaryDisplayStat(sel, lv);
    const nextStatInfo = owned ? getPrimaryDisplayStat(sel, lv + 1) : null;

    const cdMs = (IE_REGISTRY.liveConfig?.test_drive_cooldown_hours || 24) * 3600 * 1000;
    const tdElapsed = Date.now() - Number(p.testDriveLastAt || 0);
    const tdReady = tdElapsed >= cdMs;
    const tdRemain = Math.max(0, cdMs - tdElapsed);

    const statHtml = nextStatInfo
      ? `${t(statInfo.key)}: <strong dir="ltr">${statInfo.value}</strong> <span class="up-next">${arrowChar} <span dir="ltr">${nextStatInfo.value}</span></span>`
      : `${t(statInfo.key)}: <strong dir="ltr">${statInfo.value}</strong>`;

    const cmpLvTag = canFairCmp ? ` <small>@Lv.${cmpLv}</small>` : '';
    const multVal = eqPower > 0 ? (selPower / eqPower) : 1;
    const cmpText = deltaPct >= 300
      ? ('\u25b2 \u00d7' + (multVal >= 10 ? Math.round(multVal) : multVal.toFixed(1)))
      : ((deltaPct >= 0 ? '\u25b2 +' : '\u25bc ') + deltaPct + '%');
    const cmpHtml = (!isEquipped && eqItem)
      ? `<button type="button" id="btn-toggle-fair-cmp" class="cmp-pill ${deltaPct >= 0 ? 'up' : 'down'} ${canFairCmp ? 'clickable' : ''}" dir="ltr">${cmpText}${cmpLvTag}</button>`
      : '';

    const curEvo = getEvolutionTier(lv);
    const nextLvEvo = getEvolutionTier(lv + 1);
    const willEvolveNext = Boolean(owned && curEvo.isPreBreakthrough);
    const evoPct = Math.round(Math.min(1, Math.max(0, curEvo.progressRatio)) * 100);
    const remAr = curEvo.levelsLeft === 1 ? '\u0645\u062a\u0628\u0642\u064a \u0645\u0633\u062a\u0648\u0649 \u0648\u0627\u062d\u062f!' : (curEvo.levelsLeft === 2 ? '\u0645\u062a\u0628\u0642\u064a \u0645\u0633\u062a\u0648\u064a\u0627\u0646' : ('\u0645\u062a\u0628\u0642\u064a ' + curEvo.levelsLeft + ' \u0645\u0633\u062a\u0648\u064a\u0627\u062a'));
    const evoStepHtml = curEvo.evoRank >= 30
      ? (isAr ? '\u0623\u0642\u0635\u0649 \u062a\u0637\u0648\u0631 \u0634\u0643\u0644\u064a (<span dir="ltr">30/30</span>)' : 'MAX EVOLUTION (<span dir="ltr">30/30</span>)')
      : (isAr
        ? ('\u26a1 \u0627\u0644\u062a\u0637\u0648\u0631 \u0627\u0644\u0642\u0627\u062f\u0645 \u0639\u0646\u062f <span dir="ltr">Lv.' + curEvo.nextEvoLv + '</span> (' + remAr + ')')
        : ('\u26a1 Next Visual Evo at <span dir="ltr">Lv.' + curEvo.nextEvoLv + '</span> (' + curEvo.levelsLeft + ' left)'));
      const evoNextPerksHtml = (owned && curEvo.evoRank < 30) ? (() => {
      const nxtEvo = getEvolutionTier(curEvo.nextEvoLv);
      const ratePct = Math.round(((nxtEvo.rateBonus / Math.max(0.1, curEvo.rateBonus)) - 1) * 100);
      const isWpn = sel.slot === 'primary' || sel.slot === 'side' || sel.slot === 'drone';
      const wMode = isWpn ? getWeaponCombatStats(sel, lv).profile?.mode : '';
      const midAr = (sel.slot === 'car' || sel.slot === 'armor')
        ? '\u26a1 \u062f\u0631\u0639 \u0648\u0647\u0627\u0644\u0629 \u0623\u0642\u0648\u0649'
        : (wMode === 'laser'
          ? '\u26a1 \u0633\u0645\u0627\u0643\u0629 \u0634\u0639\u0627\u0639 \u0648\u0636\u0631\u0631 \u0623\u0642\u0648\u0649'
          : (ratePct >= 4 ? ('\u26a1 +' + ratePct + '% \u062a\u0631\u062f\u062f') : '\u26a1 \u062d\u0631\u062c \u0648\u0636\u0631\u0631 \u0623\u0642\u0648\u0649'));
      const midEn = (sel.slot === 'car' || sel.slot === 'armor')
        ? '+Hull & Aura'
        : (wMode === 'laser'
          ? '+Beam Width & Power'
          : (ratePct >= 4 ? ('+' + ratePct + '% Rate') : '+Crit & Power'));
      const txt = isAr
        ? ('\u0639\u0646\u062f Lv.' + curEvo.nextEvoLv + ': \ud83c\udfa8 \u0644\u0648\u0646 \u062c\u062f\u064a\u062f \u2022 ' + midAr + ' \u2022 \u2728 \u062a\u0637\u0648\u064a\u0631 3D')
        : ('At Lv.' + curEvo.nextEvoLv + ': New Color \u2022 ' + midEn + ' \u2022 3D Upgrade');
      return '<div class="evo-next-perks" style="border-color:' + nxtEvo.auraHex + '66"><span class="enp-dot" style="background:' + nxtEvo.auraHex + '"></span><span>' + txt + '</span></div>';
    })() : '';

      const evoFab = document.getElementById('garage-evo-fab');
      if (evoFab) {
        if (curEvo.evoRank < 30) {
          const targetPrevLv = owned ? curEvo.nextEvoLv : 150;
          evoFab.textContent = this.previewNextEvo
            ? (isAr ? '\u2713 \u0627\u0644\u062d\u0627\u0644\u064a' : '\u2713 Current')
            : (isAr ? ('\ud83d\udc41 \u0645\u0639\u0627\u064a\u0646\u0629 Lv.' + targetPrevLv) : ('\ud83d\udc41 Lv.' + targetPrevLv));
          evoFab.classList.toggle('active', this.previewNextEvo);
        evoFab.classList.remove('hidden');
        evoFab.onclick = () => {
          audio.playClick();
          this.previewNextEvo = !this.previewNextEvo;
          this.renderDock();
          if (this.previewRenderer) this.previewRenderer.updateLoadout(api.player, this._getPreviewOverride(), this.slot);
        };
      } else {
        evoFab.classList.add('hidden');
      }
    }

    const synPillsHtml = (() => {
      const synLoadout = {
        car: IE_REGISTRY.getItemSafe(sel.slot === 'car' ? sel.id : p.equipped?.car, 'car'),
        primary: IE_REGISTRY.getItemSafe(sel.slot === 'primary' ? sel.id : p.equipped?.primary, 'primary'),
        side: IE_REGISTRY.getItemSafe(sel.slot === 'side' ? sel.id : p.equipped?.side, 'side'),
        armor: IE_REGISTRY.getItemSafe(sel.slot === 'armor' ? sel.id : p.equipped?.armor, 'armor'),
        drone: (sel.slot === 'drone' ? sel : (p.equipped?.drone ? IE_REGISTRY.getItemSafe(p.equipped.drone, 'drone') : null))
      };
      const syn = computeActiveSynergies(synLoadout);
      const setRes = computeElementalSetBonuses(synLoadout);
      const setPills = setRes.active.map((es) => {
        const maxC = es.maxCount || 4;
        const tip = es.isSovereign
          ? (es.tier >= 5 ? (isAr ? es.b4Ar : es.b4En) : (es.tier >= 3 ? (isAr ? es.b3Ar : es.b3En) : (isAr ? es.b2Ar : es.b2En)))
          : (es.tier >= 4 ? (isAr ? es.b4Ar : es.b4En) : (isAr ? es.b2Ar : es.b2En));
        const hiCls = es.isSovereign ? 'set-sov' : (es.tier >= 4 ? 'set-4' : '');
        return `<span class="syn-pill set-bonus-pill ${hiCls}" style="border-color:${es.color};color:${es.color}" title="${tip}">${es.icon} ${isAr ? es.nameAr : es.nameEn} (${es.count}/${maxC})</span>`;
      });
      const synPills = syn.list.map((sy) => `<span class="syn-pill" style="border-color:${sy.color};color:${sy.color}" title="${isAr ? sy.descAr : sy.descEn}">${sy.icon} ${isAr ? sy.nameAr : sy.nameEn}</span>`);
      const allPills = [...setPills, ...synPills];
      return allPills.length ? ('<div class="syn-pills-row">' + allPills.join('') + '</div>') : '';
    })();

    const shortPerk = (sel.perkAr || sel.perkEn)
      ? (isAr ? (sel.perkAr || sel.perkEn) : (sel.perkEn || sel.perkAr))
      : '';

    dock.innerHTML = `
      <div class="dock-meta-row compact-dock-row">
        <div class="dock-title-grp">
          <span class="tier-pill-tag ${sel.tier}">${localizeTier(sel.tier)}</span>
          <strong>${localizeName(sel)}</strong>
          ${owned ? `<span class="dock-lv">Lv.${lv}</span><span class="evo-badge-pill ${curEvo.isPrestige ? 'prestige' : ''}" style="border-color:${curEvo.auraHex};color:${curEvo.auraHex}" dir="ltr">${curEvo.shortLabel}</span>` : ''}
        </div>
        <div class="dock-stat-grp">
          <span>${statHtml}</span>
          ${cmpHtml}
        </div>
      </div>
      <div class="dock-slim-info-bar">
        <div class="dsi-left">
          ${owned ? `
            <div class="evo-prog-track slim-evo-track"><div class="evo-prog-fill" style="width:${evoPct}%;background:${curEvo.auraHex}"></div></div>
            <span class="dsi-txt">${curEvo.evoRank >= 30 ? 'MAX 30/30' : ('\u26a1 Lv.' + curEvo.nextEvoLv + ' (' + lv + '/' + curEvo.nextEvoLv + ')')}</span>
          ` : `<span class="dsi-txt">${shortPerk ? ('\u2726 ' + shortPerk) : ''}</span>`}
        </div>
        <button type="button" class="btn-dock-details ${this.dockExpanded ? 'open' : ''}" id="btn-dock-toggle-details">
          ${this.dockExpanded ? (isAr ? '\u0625\u062e\u0641\u0627\u0621 \u25b4' : 'Hide \u25b4') : (isAr ? '\u062a\u0641\u0627\u0635\u064a\u0644 \u25be' : 'Details \u25be')}
        </button>
      </div>
      ${!this.dockExpanded && synPillsHtml ? `<div class="v540-syn-inline">${synPillsHtml}</div>` : ''}
      ${this.dockExpanded ? `
        <div class="dock-details-drawer">
          ${owned ? `<div class="evo-prog-head"><span>${evoStepHtml}</span><span dir="ltr">${lv}/${curEvo.nextEvoLv}</span></div>` : ''}
          ${evoNextPerksHtml}
          ${shortPerk ? `<div class="dock-perk-pill tier-${sel.tier}">\u2726 ${shortPerk}</div>` : ''}
          ${synPillsHtml}
        </div>
      ` : ''}
      <div class="dock-actions-row compact-actions">
        ${owned ? `
          ${isBookLocked ? `
            <button class="btn-3d btn-3d-purple" data-dock-act="upgrade" data-id="${sel.id}" style="border-color:${nextCurr.color};background:linear-gradient(135deg,#0f172a,#1e293b);">
              <span>🔒 ${isAr ? `الكتاب ${nextBookNum}` : `Book ${nextBookNum}`}</span>
              <span class="btn-price-chip" dir="ltr" style="color:${nextCurr.color}"><img src="${nextCurr.icon}" alt="" />${isAr ? 'بلازما' : 'C' + nextBookNum}</span>
            </button>
          ` : `
            <button class="btn-3d ${willEvolveNext ? 'btn-3d-evo-gold' : 'btn-3d-gold'} ${canAffordUp ? 'pulse-glow' : ''}" data-dock-act="upgrade" data-id="${sel.id}">
              <span>${willEvolveNext ? `\u26a1 ${t('evoUpgradeBtn')} <span dir="ltr">${nextLvEvo.label}</span>` : t('upgrade')}</span>
              <span class="btn-price-chip" dir="ltr"><img src="${curCurr.icon}" alt="" />${fmtNum(upCost)}</span>
            </button>
          `}
          <button class="btn-3d btn-3d-cyan" data-dock-act="equip" data-id="${sel.id}" ${isEquipped ? 'disabled' : ''}>
            ${isEquipped ? '\u2713 ' + t('equipped') : t('equip')}
          </button>
          ${canSalvage ? `<button class="btn-3d btn-3d-red btn-3d-icon" data-dock-act="salvage" data-id="${sel.id}" title="${t('salvageBtn')}">\u267b</button>` : ''}
        ` : `
          ${sel.tier === 'mythic' ? `
          <button class="btn-3d btn-3d-gold" id="btn-dock-open-fusion" data-id="${sel.id}">
            <span>🔥 ${isAr ? 'اصهر في المختبر' : 'Forge in Lab'}</span>
          </button>
          ` : `
          <button class="btn-3d btn-3d-cyan" data-dock-act="buy" data-id="${sel.id}">
            <span>${t('buy')}</span>
            <span class="btn-price-chip" dir="ltr"><img src="${curCurr.icon}" alt="" />${fmtNum(sel.coinPrice)}</span>
          </button>
          `}
          ${(sel.tier === 'vip' || sel.tier === 'leg') ? `
            <button class="btn-3d btn-3d-purple" data-dock-act="test-drive" data-id="${sel.id}" ${(!tdReady && !isTestDriving) ? 'disabled' : ''}>
              ${isTestDriving ? '\u2713 ' + t('testDriveBtn') : (tdReady ? '\u26a1 ' + t('testDriveBtn') : formatHoursMin(tdRemain))}
            </button>
          ` : ''}
        `}
      </div>
      <div id="garage-toast" class="form-msg"></div>
    `;

    const showToast = (msg, ok = false) => {
      const toast = document.getElementById('garage-toast');
      if (toast) { toast.className = `form-msg ${ok ? 'ok' : 'err'}`; toast.textContent = msg; }
    };

    document.getElementById('btn-dock-toggle-details')?.addEventListener('click', () => {
      audio.playClick();
      this.dockExpanded = !this.dockExpanded;
      this.renderDock();
    });
    document.getElementById('btn-dock-open-fusion')?.addEventListener('click', () => {
      audio.playClick();
      fusionLabUI.open(sel.id, (newId) => { if (newId) { const nIt = IE_REGISTRY.items.get(newId); if (nIt) { this.slot = nIt.slot; this.selectedItemId = newId; } } this.refresh(); });
    });

    document.getElementById('btn-toggle-fair-cmp')?.addEventListener('click', () => {
      if (!canFairCmp) return;
      audio.playClick();
      this.compareEqualLv = !this.compareEqualLv;
      this.renderDock();
    });


    dock.querySelectorAll('[data-dock-act]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const act = btn.dataset.dockAct;
        const id = btn.dataset.id;
        if (act === 'salvage') { this._openSalvageModal(id); return; }
        if (act === 'direct') {
          const it = IE_REGISTRY.items.get(id);
          if (it) this.handlers.onOpenShamCash?.({ kind: 'item', targetId: it.id, label: localizeName(it), usd: it.directPriceUsd, syp: it.directPriceSyp });
          return;
        }
        if (this._actionBusy) return;
        this._actionBusy = true;
        dock.querySelectorAll('[data-dock-act]').forEach((b) => { b.disabled = true; b.classList.add('is-busy'); });
        try {
          if (act === 'equip') {
            await api.equipItem(id);
            audio.playCoin();
          } else if (act === 'upgrade') {
            const oldLv = api.player?.owned?.[id]?.level || 1;
            const oldEvo = getEvolutionTier(oldLv);
            const upRes = await api.upgradeItem(id);
            const newLv = Number(upRes?.newLevel || api.player?.owned?.[id]?.level || (oldLv + 1));
            const newEvo = getEvolutionTier(newLv);
            audio.playUpgrade();
            if (newEvo.evoRank > oldEvo.evoRank) {
              this.previewNextEvo = false;
              audio.playEvoBreakthrough?.(); haptics.medium?.(); setTimeout(() => haptics.heavy?.(), 140);
              const bLabel = isAr ? ('\u26a1 \u0637\u0641\u0631\u0629 \u062a\u0637\u0648\u0631 - \u0627\u0644\u0645\u0631\u062a\u0628\u0629 ' + newEvo.evoRank) : ('\u26a1 EVOLUTION TIER ' + newEvo.evoRank);
              try { localStorage.setItem('ie_pending_evo_flash', '1'); } catch {}
              if (this.selectedItemId === id) {
                this.previewRenderer?.triggerEvolutionBurst?.(bLabel, newEvo.auraHex, sel.slot);
                showToast(bLabel, true);
              }
            }
          } else if (act === 'buy') {
            await api.buyItem(id);
            audio.playUpgrade();
          } else if (act === 'test-drive') {
            await api.activateTestDrive(id);
            audio.playUpgrade();
            if (this.selectedItemId === id) showToast(t('testDriveActivated'), true);
          }
        } catch (err) {
          const errMap = {
            INSUFFICIENT_COINS: t('notEnoughCoins'),
            ITEM_NOT_OWNED: isAr ? '\u062c\u0627\u0631\u064a \u0645\u0632\u0627\u0645\u0646\u0629 \u0627\u0644\u0643\u0631\u0627\u062c \u2014 \u0623\u0639\u062f \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0628\u0639\u062f \u062b\u0627\u0646\u064a\u0629!' : 'Syncing garage -- please retry in a second!',
            MAX_LEVEL: isAr ? '\u0648\u0635\u0644\u062a \u0644\u0644\u062d\u062f \u0627\u0644\u0623\u0642\u0635\u0649!' : 'Already at max level!',
            BOOK_CURRENCY_LOCKED: isAr
              ? `🔒 وصلت لحد الكتاب ${curBook} (Lv.${bookMaxLv}) — التطوير فوق Lv.${bookMaxLv} يتطلب ${nextCurr.nameAr} في الكتاب ${nextBookNum}!`
              : `🔒 Book ${curBook} cap reached (Lv.${bookMaxLv}) — Lv.${bookMaxLv + 1}+ requires ${nextCurr.nameEn} in Book ${nextBookNum}!`
          };
          showToast(errMap[err.message] || err.message, false);
        } finally {
          this._actionBusy = false;
          this.renderDock();
        }
      });
    });
  }

  renderGrid() {
    const area = document.getElementById('garage-catalog-area');
    if (!area) return;
    const p = api.player;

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
      { id: 'leg', label: t('tierLeg') },
      { id: 'mythic', label: (getLang() !== 'en' ? 'سيادي' : 'Mythic') }
    ];

    const items = IE_REGISTRY.getItemsBySlot(this.slot, this.tierFilter);
    const cardsHtml = items.map((it, idx) => {
      const owned = p.owned?.[it.id];
      const isEquipped = p.equipped?.[it.slot] === it.id;
      const isSelected = this.selectedItemId === it.id;
      const lv = owned ? owned.level : 1;
      const frameSrc = it.tier === 'mythic'
        ? 'assets/ui/frames/frame_card_mythic.webp'
        : (it.tier === 'leg'
          ? 'assets/ui/frames/frame_card_leg.webp'
          : (it.tier === 'vip'
            ? 'assets/ui/frames/frame_card_vip.webp'
            : 'assets/ui/frames/frame_card_std.webp'));

      return `
        <div class="gear-tile tier-${it.tier} ${isEquipped ? 'is-equipped' : ''} ${isSelected ? 'is-selected' : ''}"
             data-select-id="${it.id}"
             style="background-image: linear-gradient(180deg, ${it.tier === 'mythic' ? 'rgba(10,18,36,0.12), rgba(7,12,24,0.48)' : 'rgba(10,18,36,0.42), rgba(7,12,24,0.86)'}), url('${frameSrc}')">
          <div class="tile-top-row">
            <span class="tier-pill-tag ${it.tier}">${it.tier === 'mythic' ? (getLang() !== 'en' ? 'سيادي' : 'MYTHIC') : localizeTier(it.tier)}</span>
            ${isEquipped
              ? `<span class="tile-eq-chip">★</span>`
              : (owned ? `<span class="tile-lv-chip">\u2713</span>` : `<span class="tile-lock-chip">🔒</span>`)
            }
          </div>
          <div class="tile-art" style="background:radial-gradient(circle at 50% 45%,#13203d 0%,#080f1f 100%)">
            <img src="${it.asset}" alt="${localizeName(it)}" loading="eager" decoding="async" style="opacity:1" onerror="this.style.opacity=1" />
          </div>
          <div class="tile-foot">
            <div class="tile-name">${localizeName(it)}</div>
            <div class="tile-sub">
              ${owned
                ? `<span class="cyan">${t('levelShort')} ${lv}</span>${lv >= 5 ? ` <span class="tile-evo-tag" style="color:${getEvolutionTier(lv).auraHex}" dir="ltr">${getEvolutionTier(lv).shortLabel}</span>` : ''}`
                : (it.tier === 'mythic'
                  ? `<span style="color:#e879f9;font-weight:900;font-size:10px">🔥 ${getLang() !== 'en' ? 'صهر فقط' : 'Forge Only'}</span>`
                  : `<span class="gold tile-coin-tag" dir="ltr"><img src="assets/pickups/pk_coin.webp" alt="" />${fmtNum(it.coinPrice)}</span>`)
              }
            </div>
          </div>
        </div>
      `;
    }).join('');

    const ocCur = getOverchargeSpecs(p.overchargeCapacitorLevel || 1);
    const ocNext = ocCur.level < ocCur.maxLevel ? getOverchargeSpecs(ocCur.level + 1) : null;
    const canAffordOc = Boolean(ocNext && p.coins >= ocCur.upgradeCost);
    const arrowCh = getLang() !== 'en' ? '◀' : '→';

    area.innerHTML = `
      <div class="capacitor-bar ${this.showCapacitor ? '' : 'hidden'}">
        <div class="cap-info">
          <div class="cap-title">⚡ ${t('capacitorTitle')} <span class="dock-lv" dir="ltr">Lv.${ocCur.level}/${ocCur.maxLevel}</span></div>
          <div class="cap-stats">
            <span>${t('capacitorUses')}: <strong dir="ltr">${ocCur.maxUses}</strong>${ocNext ? ` <span class="up-next">${arrowCh} ${ocNext.maxUses}</span>` : ''}</span>
            <span>•</span>
            <span>${t('capacitorTime')}: <strong dir="ltr">${ocCur.chargeSec}s</strong>${ocNext ? ` <span class="up-next">${arrowCh} ${ocNext.chargeSec}s</span>` : ''}</span>
          </div>
        </div>
        ${ocNext ? `
          <button class="btn-3d btn-3d-purple btn-3d-compact ${canAffordOc ? 'pulse-glow' : ''}" id="btn-upgrade-capacitor">
            <span>${t('upgrade')}</span>
            <span class="btn-price-chip" dir="ltr"><img src="assets/pickups/pk_coin.webp" alt="" />${fmtNum(ocCur.upgradeCost)}</span>
          </button>
        ` : `<span class="tier-pill-tag leg">MAX</span>`}
      </div>
      <div class="slot-tabs">
        ${slots.map((s) => `<button class="slot-tab ${this.slot === s.id ? 'active' : ''}" data-slot="${s.id}">${s.label}</button>`).join('')}
      </div>
      <div class="garage-toolbar">
        <div style="display:flex;gap:6px">
          <button class="btn-3d btn-3d-cyan btn-3d-compact" id="btn-auto-equip">⚡ ${t('autoEquipBest')}</button>
          <button class="btn-3d btn-3d-purple btn-3d-compact" id="btn-garage-cosmetics">🎨 ${t('cosmeticsTitle')}</button>
          <button class="btn-3d btn-3d-gold btn-3d-compact" id="btn-garage-fusion">🔥 ${getLang() !== 'en' ? 'مختبر الصهر' : 'Fusion Lab'}</button>
          <button class="btn-3d btn-3d-gold btn-3d-compact" id="btn-garage-chips">\ud83e\udde9 ${getLang() !== 'en' ? '\u0627\u0644\u0634\u0631\u0627\u0626\u062d' : 'Chips'} (${Object.values(loadChipsState().equipped || {}).filter(Boolean).length}/3)</button>
          <button class="btn-3d btn-3d-compact ${this.showCapacitor ? 'btn-3d-gold' : 'btn-3d-dark'} ${canAffordOc ? 'cap-ready-dot' : ''}" id="btn-garage-cap-toggle">\u26a1 ${getLang() !== 'en' ? '\u0627\u0644\u0645\u0643\u062b\u0651\u0641' : 'Cap'} Lv.${ocCur.level}</button>
        </div>
        <div class="tier-pills">
          ${tiers.map((tr) => `<button class="tier-pill ${this.tierFilter === tr.id ? 'active' : ''}" data-tier="${tr.id}">${tr.label}</button>`).join('')}
        </div>
      </div>
      <div class="gear-grid-clean">${cardsHtml}</div>
    `;

    document.getElementById('btn-upgrade-capacitor')?.addEventListener('click', async () => {
      try {
        await api.upgradeOverchargeCapacitor();
        audio.playUpgrade();
        this.refresh();
        const toast = document.getElementById('garage-toast');
        if (toast) { toast.className = 'form-msg ok'; toast.textContent = t('capacitorUpgraded'); }
      } catch (err) {
        const toast = document.getElementById('garage-toast');
        if (toast) {
          toast.className = 'form-msg err';
          toast.textContent = err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message;
        }
      }
    });

    document.getElementById('btn-garage-cosmetics')?.addEventListener('click', () => d2MetaUI.openCosmeticsModal());
    document.getElementById('btn-garage-fusion')?.addEventListener('click', () => {
      audio.playClick();
      fusionLabUI.open(this.selectedItemId, (newId) => { if (newId) { const nIt = IE_REGISTRY.items.get(newId); if (nIt) { this.slot = nIt.slot; this.selectedItemId = newId; } } this.refresh(); });
    });
    document.getElementById('btn-garage-chips')?.addEventListener('click', () => d2MetaUI.openChipsModal(() => this.refresh()));
    document.getElementById('btn-garage-cap-toggle')?.addEventListener('click', () => {
      audio.playClick();
      this.showCapacitor = !this.showCapacitor;
      this.renderGrid();
    });
    // v4.8.2 P1: Pre-warm all 2D card images of the active tab for zero blank tiles on fast scroll!
    for (const itImg of items) { const im = new Image(); im.decoding = 'async'; im.src = itImg.asset; }
    // Silently pre-warm top 8 models of current slot in memory for instant <1ms switching!
    const preloadCat = this.slot === 'car' ? 'cars' : (this.slot === 'drone' ? 'drones' : ((this.slot === 'primary' || this.slot === 'side') ? 'weapons' : null));
    if (preloadCat) {
      modelLoader.loadManifest().then(() => {
        for (const itPre of items.slice(0, 8)) modelLoader.preload(preloadCat, itPre.id).catch(() => {});
      }).catch(() => {});
    }
    document.getElementById('btn-auto-equip')?.addEventListener('click', async () => {
      await api.autoEquipBest();
      this.selectedItemId = api.player?.equipped?.[this.slot] || this.selectedItemId;
      audio.playUpgrade();
      this.refresh();
      const toast = document.getElementById('garage-toast');
      if (toast) { toast.className = 'form-msg ok'; toast.textContent = t('autoEquipDone'); }
    });

    area.querySelectorAll('.slot-tab').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.slot = b.dataset.slot;
        this.selectedItemId = null;
        this._ensureValidSelection();
        this.refresh();
      });
    });

    area.querySelectorAll('.tier-pill').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.tierFilter = b.dataset.tier;
        const list = IE_REGISTRY.getItemsBySlot(this.slot, this.tierFilter);
        if (list.length && !list.some((x) => x.id === this.selectedItemId)) this.selectedItemId = list[0].id;
        this.refresh();
      });
    });

    area.querySelectorAll('[data-select-id]').forEach((tile) => {
      tile.addEventListener('click', () => {
        audio.playClick();
        this._selectItemSmooth(tile.dataset.selectId);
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

    btnFree.innerHTML = `${t('salvageFree')} <span dir="ltr">+${fmtNum(freeRefund)}</span>`;
    btnAd.innerHTML = `${t('salvageAd')} <span dir="ltr">+${fmtNum(adRefund)}</span>`;
    btnClose.textContent = t('close');

    btnFree.onclick = async () => { await api.salvageItem(itemId, 'free'); audio.playSalvage(); this.salvageModal.classList.add('hidden'); this.refresh(); };
    btnAd.onclick = async () => { await api.salvageItem(itemId, 'ad'); audio.playSalvage(); this.salvageModal.classList.add('hidden'); this.refresh(); };
    btnClose.onclick = () => this.salvageModal.classList.add('hidden');
    this.salvageModal.classList.remove('hidden');
  }
}
