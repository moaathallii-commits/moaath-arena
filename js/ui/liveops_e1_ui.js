/**
 * Infinite Evolution — Phase E1 LiveOps Hub UI (AAA Overhaul v2.4.5 Build #233)
 * Upgrades:
 *  - Sticky top tab bar (.lo-sticky-head) so tabs NEVER scroll out of view!
 *  - Sticky bottom Claim CTA (.lo-sticky-foot) on 7-Day Login tab so Claim button is ALWAYS visible!
 *  - Proper dir="ltr" reward chips so +40 / +350 NEVER flip in Arabic RTL!
 */
import { t, getLang } from '../config/i18n.js';
import {
  LOGIN_STREAK_7, DAILY_MISSIONS, DAILY_BONUS_CHEST,
  SEASON_PASS_CONFIG, SEASON_PASS_TIERS,
  getSyriaDayKey, getMsUntilSyriaMidnight,
  getLoginStreakState, getDailyMissionState, getSeasonProgress
} from '../config/liveops_e1.js';
import { BONUS_CARD_MAP } from '../config/meta_d2.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';

const fmtNum = (n) => Number(n || 0).toLocaleString('en-US');

function fmtHms(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderRewardChipsHtml(rew, isAr = true) {
  if (!rew) return '';
  const chips = [];
  if (rew.crateId) {
    const names = {
      crate_bronze: isAr ? 'برونزي' : 'Bronze',
      crate_silver: isAr ? 'فضي' : 'Silver',
      crate_gold:   isAr ? 'ذهبي' : 'Gold',
      crate_omega:  isAr ? 'أوميغا' : 'Omega'
    };
    chips.push(`<span class="rew-chip epic">🎁 ${names[rew.crateId] || rew.crateId}</span>`);
  }
  if (rew.cosmetic) {
    chips.push(`<span class="rew-chip epic">🎨 ${isAr ? 'مظهر حصري' : 'Style'}</span>`);
  }
  if (rew.coins > 0)   chips.push(`<span class="rew-chip gold" dir="ltr">🪙 +${fmtNum(rew.coins)}</span>`);
  if (rew.instant > 0) chips.push(`<span class="rew-chip cyan" dir="ltr">🚀 +${rew.instant}</span>`);
  if (rew.energy > 0)  chips.push(`<span class="rew-chip cyan" dir="ltr">⚡ +${rew.energy}</span>`);
  if (rew.xp > 0)      chips.push(`<span class="rew-chip cyan" dir="ltr">⭐ +${rew.xp} XP</span>`);
  return `<div class="rew-chips-wrap">${chips.join('')}</div>`;
}

class LiveOpsUI {
  constructor() {
    this.activeTab = 'login';
    this.shamCashHandler = null;
    this.timerId = null;
  }

  setShamCashHandler(fn) {
    this.shamCashHandler = fn;
  }

  open(tab = 'login') {
    const modal = document.getElementById('modal-liveops');
    if (!modal) return;
    this.activeTab = ['login', 'missions', 'pass'].includes(tab) ? tab : 'login';
    audio.playClick();
    this.render();
    modal.classList.remove('hidden');
    if (this.timerId) clearInterval(this.timerId);
    this.timerId = setInterval(() => {
      const el = document.getElementById('lo-midnight-cd');
      if (el) el.textContent = fmtHms(getMsUntilSyriaMidnight(api.getTrustedNowMs()));
    }, 1000);
  }

  close() {
    if (this.timerId) { clearInterval(this.timerId); this.timerId = null; }
    document.getElementById('modal-liveops')?.classList.add('hidden');
  }

  _formatGrantedToast(res, isAr) {
    const parts = [];
    if (res?.coinsAwarded > 0)   parts.push(`🪙 +${fmtNum(res.coinsAwarded)}`);
    if (res?.xpAwarded > 0)      parts.push(`⭐ +${res.xpAwarded} XP`);
    if (res?.instantAwarded > 0) parts.push(`🚀 +${res.instantAwarded}`);
    if (res?.energyAwarded > 0)  parts.push(`⚡ +${res.energyAwarded}`);
    if (Array.isArray(res?.cards) && res.cards.length) {
      const names = res.cards.map((c) => {
        const def = BONUS_CARD_MAP.get(c.id);
        return def ? (isAr ? def.nameAr : def.nameEn) : c.id;
      });
      parts.push(`🃏 ${names.join('، ')}`);
    }
    return `✓ ${parts.join(' • ') || t('loClaimedOk')}`;
  }

  render(toastMsg = '', toastOk = true) {
    const body = document.getElementById('liveops-modal-body');
    if (!body) return;
    const isAr = getLang() !== 'en';
    const p = api.player || {};
    const nowMs = api.getTrustedNowMs();
    const dayKey = getSyriaDayKey(nowMs);

    const ls = getLoginStreakState(p, dayKey);
    const dm = getDailyMissionState(p, dayKey);
    const sp = getSeasonProgress(p);

    const titleEl = document.getElementById('liveops-modal-title');
    if (titleEl) titleEl.textContent = `🏆 ${t('loHubTitle')}`;

    const mReadyCount = DAILY_MISSIONS.filter((m) => !dm.claimed[m.id] && Number(dm.progress[m.id] || 0) >= m.target).length + (dm.bonusReady ? 1 : 0);
    let passReadyCount = 0;
    for (let lv = 1; lv <= sp.tier; lv++) {
      if (!sp.claimedFree[`t${lv}`]) passReadyCount++;
      if (sp.vip && !sp.claimedVip[`t${lv}`]) passReadyCount++;
    }

    const stickyHeaderHtml = `
      <div class="lo-sticky-head">
        <div class="lo-tabs-bar">
          <button class="lo-tab-btn ${this.activeTab === 'login' ? 'active' : ''}" data-lo-tab="login">
            <span>📅 ${t('loTabLogin')}</span>
            ${ls.canClaim ? '<span class="lo-dot">1</span>' : ''}
          </button>
          <button class="lo-tab-btn ${this.activeTab === 'missions' ? 'active' : ''}" data-lo-tab="missions">
            <span>🎯 ${t('loTabMissions')}</span>
            ${mReadyCount > 0 ? `<span class="lo-dot">${mReadyCount}</span>` : ''}
          </button>
          <button class="lo-tab-btn ${this.activeTab === 'pass' ? 'active' : ''}" data-lo-tab="pass">
            <span>🏆 ${t('loTabPass')}</span>
            ${passReadyCount > 0 ? `<span class="lo-dot">${passReadyCount}</span>` : ''}
          </button>
        </div>
        ${toastMsg ? `<div id="lo-toast" class="form-msg ${toastOk ? 'ok' : 'err'}" dir="ltr">${toastMsg}</div>` : '<div id="lo-toast" class="form-msg"></div>'}
      </div>
    `;

    let scrollContentHtml = '';
    let stickyFooterHtml = '';

    if (this.activeTab === 'login') {
      scrollContentHtml = this._buildLoginCardsHtml(ls, isAr);
      stickyFooterHtml = `
        <div class="lo-sticky-foot">
          <button class="btn-3d ${ls.canClaim ? 'btn-3d-gold pulse-glow' : 'btn-3d-dark'}" style="width:100%" id="btn-lo-claim-login" ${ls.canClaim ? '' : 'disabled'}>
            ${ls.canClaim ? `🎁 ${t('loClaimTodayBtn')} (${t('loDayLbl')} ${ls.currentDay})` : `✓ ${t('loAlreadyClaimedToday')}`}
          </button>
        </div>
      `;
    } else if (this.activeTab === 'missions') {
      scrollContentHtml = this._buildMissionsHtml(dm, nowMs, isAr);
    } else {
      scrollContentHtml = this._buildPassHtml(sp, p, isAr);
    }

    body.innerHTML = `${stickyHeaderHtml}<div class="lo-inner-scroll">${scrollContentHtml}</div>${stickyFooterHtml}`;

    body.querySelectorAll('[data-lo-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.activeTab = b.dataset.loTab;
        this.render();
      });
    });

    this._bindTabHandlers(isAr);

    const btnClose = document.getElementById('btn-liveops-close');
    if (btnClose) {
      btnClose.textContent = t('close');
      btnClose.onclick = () => this.close();
    }
  }

  _buildLoginCardsHtml(ls, isAr) {
    const cards = LOGIN_STREAK_7.map((d) => {
      const isPast = ls.claimedToday ? d.day <= ls.currentDay : d.day < ls.currentDay;
      const isCurrent = !ls.claimedToday && d.day === ls.currentDay;
      const isDay7 = d.day === 7;
      return `
        <div class="lo-day-card ${isDay7 ? 'day-7' : ''} ${isPast ? 'claimed' : ''} ${isCurrent ? 'ready' : ''}">
          <div class="ld-head">
            <span>${t('loDayLbl')} ${d.day}</span>
            <span class="ld-xp" dir="ltr">+${d.xp} XP</span>
          </div>
          <div class="ld-ico">${d.icon}</div>
          <div class="ld-rew">${renderRewardChipsHtml({ coins: d.coins, instant: d.instant, energy: d.energy, crateId: d.crateId }, isAr)}</div>
          <div class="ld-state">
            ${isPast ? `✓ ${t('loClaimedLbl')}` : (isCurrent ? `✨ ${t('loReadyLbl')}` : '🔒')}
          </div>
        </div>
      `;
    }).join('');
    return `<div class="lo-login-grid">${cards}</div>`;
  }

  _buildMissionsHtml(dm, nowMs, isAr) {
    const pctChest = Math.min(100, Math.round((dm.claimedCount / DAILY_BONUS_CHEST.requiredClaimed) * 100));
    const listHtml = DAILY_MISSIONS.map((m) => {
      const cur = Math.min(m.target, Math.floor(Number(dm.progress[m.id] || 0)));
      const pct = Math.min(100, Math.round((cur / m.target) * 100));
      const isClaimed = Boolean(dm.claimed[m.id]);
      const isReady = !isClaimed && cur >= m.target;
      return `
        <div class="lo-mission-row ${isClaimed ? 'claimed' : ''} ${isReady ? 'ready' : ''}">
          <div class="lm-ico">${m.icon}</div>
          <div class="lm-body">
            <div class="lm-name">${isAr ? m.nameAr : m.nameEn}</div>
            <div class="lm-prog-track"><div class="lm-prog-fill" style="width:${pct}%"></div></div>
            <div class="lm-meta">
              <span dir="ltr">${fmtNum(cur)} / ${fmtNum(m.target)}</span>
              <span class="gold" dir="ltr">🪙 +${m.coins} • ⭐ +${m.xp} XP</span>
            </div>
          </div>
          <button class="btn-3d btn-3d-compact ${isReady ? 'btn-3d-gold pulse-glow' : 'btn-3d-dark'}" data-claim-mission="${m.id}" ${isReady ? '' : 'disabled'}>
            ${isClaimed ? '✓' : (isReady ? t('loClaimBtn') : `${pct}%`)}
          </button>
        </div>
      `;
    }).join('');

    return `
      <div class="lo-chest-banner">
        <div class="lcb-top">
          <strong>🎁 ${t('loDailyChestTitle')} (<span dir="ltr">${dm.claimedCount}/${DAILY_BONUS_CHEST.requiredClaimed}</span>)</strong>
          <small>${t('loResetIn')}: <strong id="lo-midnight-cd" dir="ltr">${fmtHms(getMsUntilSyriaMidnight(nowMs))}</strong></small>
        </div>
        <div class="lm-prog-track" style="height:8px;margin:6px 0"><div class="lm-prog-fill gold" style="width:${pctChest}%"></div></div>
        <div class="lcb-foot">
          <div>${renderRewardChipsHtml(DAILY_BONUS_CHEST, isAr)}</div>
          <button class="btn-3d btn-3d-compact ${dm.bonusReady ? 'btn-3d-gold pulse-glow' : 'btn-3d-dark'}" id="btn-lo-claim-bonus" ${dm.bonusReady ? '' : 'disabled'}>
            ${dm.bonusClaimed ? `✓ ${t('loClaimedLbl')}` : t('loClaimBtn')}
          </button>
        </div>
      </div>
      <div class="lo-missions-list">${listHtml}</div>
    `;
  }

  _buildPassHtml(sp, player, isAr) {
    const pct = Math.min(100, Math.round((sp.tierXp / sp.xpPerTier) * 100));
    const isDirect = BUILD_META.flavor !== 'play';

    const rowsHtml = SEASON_PASS_TIERS.map((row) => {
      const unlocked = row.tier <= sp.tier;
      const freeClaimed = Boolean(sp.claimedFree[`t${row.tier}`]);
      const vipClaimed = Boolean(sp.claimedVip[`t${row.tier}`]);
      const canFree = unlocked && !freeClaimed;
      const canVip = unlocked && sp.vip && !vipClaimed;

      return `
        <div class="lo-pass-row ${unlocked ? 'unlocked' : 'locked'} ${row.tier === sp.tier ? 'current' : ''}">
          <div class="lp-tier" dir="ltr">${row.tier}</div>
          <div class="lp-cell free ${freeClaimed ? 'claimed' : ''} ${canFree ? 'ready' : ''}">
            <div class="lp-rew">${renderRewardChipsHtml(row.free, isAr)}</div>
            <button class="lp-btn ${canFree ? 'can' : ''}" data-claim-pass="${row.tier}" data-track="free" ${canFree ? '' : 'disabled'}>
              ${freeClaimed ? '✓' : (canFree ? t('loClaimBtn') : '🔒')}
            </button>
          </div>
          <div class="lp-cell vip ${vipClaimed ? 'claimed' : ''} ${canVip ? 'ready' : ''}">
            <div class="lp-rew">${renderRewardChipsHtml(row.vip, isAr)}</div>
            <button class="lp-btn vip ${canVip ? 'can' : ''}" data-claim-pass="${row.tier}" data-track="vip" ${canVip ? '' : 'disabled'}>
              ${vipClaimed ? '✓' : (canVip ? t('loClaimBtn') : (sp.vip ? '🔒' : '👑 VIP'))}
            </button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="lo-pass-hero">
        <div class="lph-top">
          <div>
            <strong class="gold">${isAr ? SEASON_PASS_CONFIG.nameAr : SEASON_PASS_CONFIG.nameEn}</strong>
            <div class="lph-sub">${t('levelShort')} <strong dir="ltr">${sp.tier}/${sp.maxTier}</strong> • <span dir="ltr">${sp.tierXp}/${sp.xpPerTier} XP</span></div>
          </div>
          <span class="tier-pill-tag ${sp.vip ? 'leg' : 'std'}">${sp.vip ? '👑 VIP' : 'FREE'}</span>
        </div>
        <div class="lm-prog-track" style="height:8px;margin:7px 0"><div class="lm-prog-fill gold" style="width:${pct}%"></div></div>
        ${!sp.vip ? `
          <div class="dock-actions-row" style="margin-top:6px">
            <button class="btn-3d btn-3d-gold btn-3d-compact" id="btn-lo-buy-vip-coins">
              <span>👑 ${t('loUnlockVipPass')}</span>
              <span class="btn-price-chip" dir="ltr"><img src="assets/pickups/pk_coin.webp" alt="" />${fmtNum(SEASON_PASS_CONFIG.vipPriceCoins)}</span>
            </button>
            ${isDirect ? `
              <button class="btn-3d btn-3d-green btn-3d-compact" id="btn-lo-buy-vip-sham">
                <span dir="ltr">${fmtNum(SEASON_PASS_CONFIG.vipPriceSyp)}</span> ${t('sypUnit')}
              </button>
            ` : ''}
          </div>
        ` : `<div class="cyan" style="font-size:11.5px;font-weight:800">✓ ${t('loVipActiveNote')}</div>`}
      </div>
      <div class="lo-pass-head-cols">
        <span>#</span>
        <span>${t('loTrackFree')}</span>
        <span class="gold">👑 ${t('loTrackVip')}</span>
      </div>
      <div class="lo-pass-list">${rowsHtml}</div>
    `;
  }

  _bindTabHandlers(isAr) {
    document.getElementById('btn-lo-claim-login')?.addEventListener('click', async () => {
      try {
        const res = await api.claimLoginStreak();
        audio.playUpgrade();
        haptics.medium();
        this.render(this._formatGrantedToast(res, isAr), true);
      } catch (err) {
        this.render(err.message, false);
      }
    });

    document.querySelectorAll('[data-claim-mission]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const res = await api.claimDailyMission(btn.dataset.claimMission);
          audio.playUpgrade();
          haptics.medium();
          this.render(this._formatGrantedToast(res, isAr), true);
        } catch (err) {
          this.render(err.message, false);
        }
      });
    });

    document.getElementById('btn-lo-claim-bonus')?.addEventListener('click', async () => {
      try {
        const res = await api.claimDailyBonus();
        audio.playCrateOpen();
        haptics.heavy();
        this.render(this._formatGrantedToast(res, isAr), true);
      } catch (err) {
        this.render(err.message, false);
      }
    });

    document.querySelectorAll('[data-claim-pass]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const res = await api.claimSeasonPassTier(Number(btn.dataset.claimPass), btn.dataset.track);
          audio.playUpgrade();
          haptics.medium();
          this.render(this._formatGrantedToast(res, isAr), true);
        } catch (err) {
          this.render(err.message, false);
        }
      });
    });

    document.getElementById('btn-lo-buy-vip-coins')?.addEventListener('click', async () => {
      try {
        await api.buySeasonPassVip();
        audio.playCrateOpen();
        haptics.heavy();
        this.render(`👑 ${t('loVipActiveNote')}`, true);
      } catch (err) {
        this.render(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message, false);
      }
    });

    document.getElementById('btn-lo-buy-vip-sham')?.addEventListener('click', () => {
      this.close();
      this.shamCashHandler?.({
        kind: 'season_pass_vip',
        targetId: 'pass_s1_vip',
        label: isAr ? 'البطاقة الموسمية VIP — الموسم 1' : 'Season 1 VIP Pass',
        usd: SEASON_PASS_CONFIG.vipPriceUsd,
        syp: SEASON_PASS_CONFIG.vipPriceSyp
      });
    });
  }
}

export const liveopsUI = new LiveOpsUI();
