/**
 * Infinite Evolution — All 7 Commanders Deck with Tactile 3D Buttons & Skill Tree
 */
import { t, localizeName, localizeTier, getLang } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcCommanderUpgradeCost, getStrikeVisualTier, getStrikeSpriteForLevel } from '../config/commanders.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';

export class CommanderUI {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.root = document.getElementById('tab-commander');
    this.strikeModal = document.getElementById('modal-strike-preview');
    this.selectedId = 'cmd_01_tariq';
  }

  render() {
    if (!this.root) return;
    const p = api.player;
    const cmds = IE_REGISTRY.getAllCommanders();
    const lang = getLang();
    const allowDirectFlavor = BUILD_META.flavor !== 'play';

    if (!IE_REGISTRY.commanders.has(this.selectedId)) {
      this.selectedId = p.equipped?.commander || 'cmd_01_tariq';
    }

    const sel = IE_REGISTRY.getCommanderSafe(this.selectedId);
    const ownedSel = p.commanders?.[sel.id];
    const isEquipped = p.equipped?.commander === sel.id;
    const strikeLv = ownedSel?.strikeLevel || 1;
    const evoTier = getStrikeVisualTier(strikeLv);
    const upCost = ownedSel ? calcCommanderUpgradeCost(sel.tier, strikeLv) : 0;
    const tree = { offense: 0, duration_range: 0, tactics: 0, ...(ownedSel?.tree || {}) };
    const totalPts = Math.floor(strikeLv / 5);
    const availPts = Math.max(0, totalPts - (tree.offense + tree.duration_range + tree.tactics));

    const chips = (lang === 'en' ? sel.passiveChipsEn : sel.passiveChipsAr) || [];
    const ultName = lang === 'en' ? sel.ultimateNameEn : sel.ultimateNameAr;

    const rosterHtml = cmds.map((c) => {
      const own = Boolean(p.commanders?.[c.id]);
      const eq = p.equipped?.commander === c.id;
      const active = c.id === sel.id;
      return `
        <button class="cmd-avatar-btn tier-${c.tier} ${active ? 'selected' : ''} ${own ? 'owned' : 'locked'}" data-pick-cmd="${c.id}">
          <img src="${c.avatar}" alt="${localizeName(c)}" />
          ${eq ? '<span class="eq-dot">★</span>' : ''}
          ${!own ? '<span class="lock-dot">🔒</span>' : ''}
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="panel-header">
        <h2>${t('commanderTitle')}</h2>
        <p class="panel-sub">${t('ultCooldownNote')}</p>
      </div>

      <div class="cmd-roster-strip">${rosterHtml}</div>

      <div class="cmd-hero-card tier-${sel.tier}">
        <div class="cmd-hero-top">
          <img src="${sel.portrait}" alt="${localizeName(sel)}" class="cmd-hero-portrait" />
          <div class="cmd-hero-info">
            <span class="tier-pill-tag ${sel.tier}">${localizeTier(sel.tier)}</span>
            <h3>${localizeName(sel)}</h3>
            <div class="passive-chips">
              ${chips.map((ch) => `<span class="passive-chip">${ch}</span>`).join('')}
            </div>
            <div class="cmd-ult-box">
              <small>${t('ultLabel')} • ${t('strikeEvoLabel')} <span dir="ltr">${evoTier}/20</span></small>
              <strong>${ultName}</strong>
            </div>
            <button class="btn-3d btn-3d-dark btn-3d-compact" id="btn-cmd-test-voice">🔊 ${t('testVoiceStrike')}</button>
          </div>
        </div>

        <div id="cmd-toast" class="form-msg"></div>

        <div class="cmd-action-row">
          ${ownedSel ? `
            <button class="btn-3d btn-3d-cyan" id="btn-cmd-equip" ${isEquipped ? 'disabled' : ''}>
              ${isEquipped ? '✓ ' + t('activeCommander') : t('selectCommander')}
            </button>
            <button class="btn-3d btn-3d-gold" id="btn-cmd-upgrade">
              <span>${t('upgradeStrike')} • ${t('levelShort')} ${strikeLv}</span>
              <span class="btn-price-chip"><img src="assets/pickups/pk_coin.webp" alt="" />${upCost.toLocaleString('en-US')}</span>
            </button>
          ` : `
            <button class="btn-3d btn-3d-gold" id="btn-cmd-buy">
              <span>${t('unlockCommander')}</span>
              <span class="btn-price-chip"><img src="assets/pickups/pk_coin.webp" alt="" />${sel.coinPrice.toLocaleString('en-US')}</span>
            </button>
            <!-- v3.1.0: All Commanders are unlocked exclusively with Game Coins -->
          `}
        </div>
      </div>

      <div class="skill-tree-card ${ownedSel ? '' : 'locked-preview'}">
          <div class="tree-head">
            <h3>${t('skillTreeTitle')}</h3>
            ${ownedSel
              ? `<span class="pts-pill">${t('skillPointsAvail')}: <strong>${availPts}</strong></span>`
              : `<span class="pts-pill preview-tag">${lang === 'en' ? '\ud83d\udd12 Preview (Unlock to Upgrade)' : '\ud83d\udd12 \u0645\u0639\u0627\u064a\u0646\u0629 (\u062a\u064f\u0641\u062a\u062d \u0628\u0639\u062f \u0627\u0644\u062a\u062c\u0646\u064a\u062f)'}</span>`
            }
          </div>
          <p class="panel-sub">${t('skillUnlockHint')}</p>
          <div class="tree-branches">
            ${[
              { key: 'offense', name: t('branchOffense'), desc: t('branchOffenseDesc'), val: tree.offense },
              { key: 'duration_range', name: t('branchDuration'), desc: t('branchDurationDesc'), val: tree.duration_range },
              { key: 'tactics', name: t('branchTactics'), desc: t('branchTacticsDesc'), val: tree.tactics }
            ].map((br) => `
              <div class="tree-node">
                <div class="node-icon-wrap">
                  <img src="assets/ui/frames/frame_skill_node.webp" alt="" />
                  <span>${br.val}</span>
                </div>
                <div class="node-text">
                  <strong>${br.name}</strong>
                  <small>${br.desc}</small>
                </div>
                <button class="btn-3d btn-3d-gold btn-3d-compact" dir="ltr" data-branch="${br.key}" ${(!ownedSel || availPts <= 0) ? 'disabled' : ''}>+1</button>
              </div>
            `).join('')}
          </div>
        </div>
    `;

    this._bindEvents(sel, strikeLv);
  }

  _bindEvents(sel, strikeLv) {
    const showToast = (msg) => {
      const el = document.getElementById('cmd-toast');
      if (el) { el.className = 'form-msg err'; el.textContent = msg; }
    };

    this.root.querySelectorAll('[data-pick-cmd]').forEach((b) => {
      b.addEventListener('click', () => { this.selectedId = b.dataset.pickCmd; audio.playClick(); this.render(); });
    });

    document.getElementById('btn-cmd-test-voice')?.addEventListener('click', () => {
      audio.playUltimate(sel.ultimateType);
      audio.speakCommander(sel, 'ult');
      this._openStrikePreview(sel, strikeLv);
    });

    document.getElementById('btn-cmd-equip')?.addEventListener('click', async () => {
      await api.equipCommander(sel.id);
      audio.playUpgrade();
      audio.speakCommander(sel, 'select');
      this.render();
    });

    document.getElementById('btn-cmd-buy')?.addEventListener('click', async () => {
      try { await api.buyCommander(sel.id); audio.playUpgrade(); audio.speakCommander(sel); this.render(); }
      catch (err) { showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message); }
    });

    document.getElementById('btn-cmd-direct')?.addEventListener('click', () => {
      this.handlers.onOpenShamCash?.({
        kind: 'commander', targetId: sel.id, label: localizeName(sel),
        usd: sel.directPriceUsd, syp: sel.directPriceSyp
      });
    });

    document.getElementById('btn-cmd-upgrade')?.addEventListener('click', async () => {
      try { await api.upgradeCommander(sel.id); audio.playUpgrade(); this.render(); }
      catch (err) { showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message); }
    });

    this.root.querySelectorAll('[data-branch]').forEach((b) => {
      b.addEventListener('click', async () => {
        try { await api.unlockSkillNode(sel.id, b.dataset.branch); audio.playUpgrade(); this.render(); }
        catch (err) { showToast(err.message); }
      });
    });
  }

  _openStrikePreview(cmd, strikeLv) {
    if (!this.strikeModal) return;
    const sprite = getStrikeSpriteForLevel(cmd, strikeLv);
    const evo = getStrikeVisualTier(strikeLv);
    const lang = getLang();
    document.getElementById('strike-prev-title').textContent = `${localizeName(cmd)} — ${t('strikeEvoLabel')} ${evo}/20`;
    document.getElementById('strike-prev-name').textContent = lang === 'en' ? cmd.ultimateNameEn : cmd.ultimateNameAr;
    document.getElementById('strike-prev-img').src = sprite;
    document.getElementById('btn-strike-prev-close').textContent = t('close');
    document.getElementById('btn-strike-prev-close').onclick = () => this.strikeModal.classList.add('hidden');
    this.strikeModal.classList.remove('hidden');
  }
}
