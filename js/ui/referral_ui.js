/**
 * Infinite Evolution — Smart 2% Referral Hub & Midnight Payout Celebration Modal (v1.1.0 Polished)
 * Video 2 Fixes:
 *  - 0ms instant render from cached/fallback state (NO blank screen while fetching!)
 *  - dir="ltr" on all signed numbers (+0.00 renders cleanly in Arabic RTL!)
 *  - Crisp inline SVG clock icon & 3-step visual mini-guide
 */
import { bus } from '../core/event_bus.js';
import { t, getLang } from '../config/i18n.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';

function formatCountdown(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

const SVG_CLOCK = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

export class ReferralUI {
  constructor() {
    this.container = document.getElementById('tab-referral');
    this.modal = document.getElementById('modal-referral-payout');
    this.burstCanvas = document.getElementById('referral-burst-canvas');
    this.stats = null;
    this.countdownTimer = null;
    this.nextPayoutAtMs = 0;

    bus.on('referral:payout_ready', (popup) => this.showPayoutPopup(popup));
    bus.on('i18n:changed', () => {
      if (this.container && !this.container.classList.contains('hidden')) this.render();
    });
  }

  async refresh() {
    // Video 2 Fix: Render immediately from cached/instant state in 0ms!
    if (!this.stats) {
      this.stats = api.getInstantReferralFallback();
      this.nextPayoutAtMs = this.stats.nextPayoutAtMs;
      this.render();
      this._startCountdown();
    }
    // Seamless live sync in background
    const live = await api.getReferralStats();
    this.stats = live;
    this.nextPayoutAtMs = live?.nextPayoutAtMs || (Date.now() + 3600000);
    this.render();
    this._startCountdown();
  }

  _startCountdown() {
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    this.countdownTimer = setInterval(() => {
      const el = document.getElementById('ref-countdown-clock');
      if (!el) return;
      const remain = Math.max(0, Math.floor((this.nextPayoutAtMs - Date.now()) / 1000));
      el.textContent = formatCountdown(remain);
      if (remain === 0) {
        clearInterval(this.countdownTimer);
        api.bootstrap().then(() => this.refresh());
      }
    }, 1000);
  }

  render() {
    if (!this.container) return;
    const st = this.stats || api.getInstantReferralFallback();

    const friendsHtml = st.invitedList.length
      ? st.invitedList.map((f) => `
          <div class="ref-list-item">
            <div>
              <strong>${this._escape(f.name)}</strong>
              <span class="ref-badge ${f.activeToday ? 'online' : ''}">${f.activeToday ? '● ' + t('refActiveToday') : ''}</span>
            </div>
            <div class="ref-nums">
              <span class="cyan" dir="ltr">+${Number(f.todayContributed || 0).toFixed(2)}</span>
              <small class="muted" dir="ltr">${Number(f.totalContributed || 0).toFixed(2)} ${t('coinUnit')}</small>
            </div>
          </div>
        `).join('')
      : `<div class="ref-empty">${t('refNoFriends')}</div>`;

    const historyHtml = st.payoutHistory.length
      ? st.payoutHistory.map((h) => `
          <div class="ref-list-item">
            <div>
              <strong>${this._escape(h.dayKey)}</strong>
              <small class="muted">${h.activeFriendsCount || 0} ${t('refPopupFriends')}</small>
            </div>
            <strong class="gold" dir="ltr">+${h.amountCoins} ${t('coinUnit')}</strong>
          </div>
        `).join('')
      : `<div class="ref-empty">${t('refNoHistory')}</div>`;

    this.container.innerHTML = `
      <div class="panel-header">
        <h2>${t('refTitle')}</h2>
        <p class="panel-sub">${t('refSubtitle')}</p>
      </div>

      <div class="ref-steps-bar">
        <div class="ref-step"><span>1</span>${t('refStep1')}</div>
        <div class="ref-step-arrow">←</div>
        <div class="ref-step"><span>2</span>${t('refStep2')}</div>
        <div class="ref-step-arrow">←</div>
        <div class="ref-step"><span>3</span>${t('refStep3')}</div>
      </div>

      ${st.isGuest ? `<div class="alert-banner warn">${t('refGuestWarn')}</div>` : ''}

      <div class="ref-code-card">
        <div class="ref-code-label">${t('refYourCode')}</div>
        <div class="ref-code-value" dir="ltr">${this._escape(st.referralCode)}</div>
        <div class="ref-code-actions">
          <button class="btn-gold" id="btn-ref-copy">${t('refCopy')}</button>
          <button class="btn-wa" id="btn-ref-wa">${t('refShareWa')}</button>
        </div>
      </div>

      <div class="ref-countdown-bar">
        <span class="ref-clock-lbl">${SVG_CLOCK} ${t('refCountdownLabel')}</span>
        <strong id="ref-countdown-clock" class="cyan" dir="ltr">${formatCountdown(st.secondsUntilMidnight)}</strong>
      </div>

      <div class="ref-stats-grid">
        <div class="stat-box">
          <span class="stat-lbl">${t('refTotalInvited')}</span>
          <strong class="stat-val" dir="ltr">${st.totalInvited}</strong>
        </div>
        <div class="stat-box">
          <span class="stat-lbl">${t('refActiveToday')}</span>
          <strong class="stat-val green" dir="ltr">${st.activeTodayCount}</strong>
        </div>
        <div class="stat-box">
          <span class="stat-lbl">${t('refPendingToday')}</span>
          <strong class="stat-val gold" dir="ltr">+${Number(st.todayPendingFloat || 0).toFixed(2)}</strong>
        </div>
        <div class="stat-box">
          <span class="stat-lbl">${t('refTotalEarned')}</span>
          <strong class="stat-val gold" dir="ltr">${st.totalEarnedCoins}</strong>
        </div>
      </div>

      ${Number(st.carryOverFloat || 0) > 0 ? `
        <div class="ref-carry-pill">
          <span>${t('refCarryOver')}:</span>
          <strong dir="ltr">+${Number(st.carryOverFloat).toFixed(2)} ${t('coinUnit')}</strong>
        </div>
      ` : ''}

      <div class="ref-section-card">
        <h3>${t('refBindTitle')}</h3>
        ${st.referredBy
          ? `<div class="ref-bound-ok">✓ ${t('refBoundDone')}</div>`
          : `
            <div class="ref-bind-row">
              <input id="input-ref-bind" type="text" maxlength="16" dir="ltr" placeholder="${t('refBindPlaceholder')}" />
              <button class="btn-cyan" id="btn-ref-bind">${t('refBindBtn')}</button>
            </div>
            <div id="ref-bind-msg" class="form-msg"></div>
          `
        }
      </div>

      <div class="ref-section-card">
        <h3>${t('refFriendsList')}</h3>
        <div class="ref-list">${friendsHtml}</div>
      </div>

      <div class="ref-section-card">
        <div class="ref-sec-head">
          <h3>${t('refHistoryTitle')}</h3>
          <button class="btn-mini" id="btn-ref-preview-popup">${t('refPreviewModal')}</button>
        </div>
        <div class="ref-list">${historyHtml}</div>
      </div>
    `;

    this._bindPanelEvents(st);
  }

  _bindPanelEvents(st) {
    document.getElementById('btn-ref-copy')?.addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(st.referralCode); } catch {
        const ta = document.createElement('textarea');
        ta.value = st.referralCode; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
      }
      e.target.textContent = t('refCopied');
      audio.playCoin();
      setTimeout(() => { e.target.textContent = t('refCopy'); }, 1500);
    });

    document.getElementById('btn-ref-wa')?.addEventListener('click', () => {
      const msg = getLang() === 'en' ? st.shareTextEn : st.shareTextAr;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });

    document.getElementById('btn-ref-bind')?.addEventListener('click', async () => {
      const inp = document.getElementById('input-ref-bind');
      const msgEl = document.getElementById('ref-bind-msg');
      const code = (inp?.value || '').trim().toUpperCase();
      if (!code) return;
      try {
        const res = await api.bindReferralCode(code);
        audio.playUpgrade();
        if (msgEl) { msgEl.className = 'form-msg ok'; msgEl.textContent = `✓ ${t('refBoundDone')} (${res.referrerName || code})`; }
        await this.refresh();
      } catch (err) {
        if (msgEl) { msgEl.className = 'form-msg err'; msgEl.textContent = err.message || 'Error'; }
      }
    });

    document.getElementById('btn-ref-preview-popup')?.addEventListener('click', () => {
      this.showPayoutPopup({
        id: 'preview_demo', dayKey: st.dayKey || '2026-12-08',
        amountCoins: Math.max(24, Math.floor(st.estimatedNextPayoutFloat || 24)),
        activeFriendsCount: Math.max(3, st.activeTodayCount || 3),
        carryOverFloat: Number(st.carryOverFloat || 0.42), isPreview: true
      });
    });
  }

  showPayoutPopup(popup) {
    if (!this.modal || !popup) return;
    const amount = Math.max(1, Math.floor(Number(popup.amountCoins || 0)));
    document.getElementById('ref-popup-title').textContent = t('refPopupTitle');
    document.getElementById('ref-popup-sub').textContent = t('refPopupSub');
    const numEl = document.getElementById('ref-popup-amount');
    const metaEl = document.getElementById('ref-popup-meta');
    const btnEl = document.getElementById('btn-ref-popup-confirm');
    btnEl.textContent = t('refPopupBtn');

    metaEl.innerHTML = `
      <div class="pop-meta-pill"><span>${t('refPopupDate')}:</span> <strong>${this._escape(popup.dayKey || '')}</strong></div>
      <div class="pop-meta-pill"><span>${t('refPopupFriends')}:</span> <strong class="cyan" dir="ltr">${popup.activeFriendsCount || 0}</strong></div>
      ${Number(popup.carryOverFloat || 0) > 0 ? `<div class="pop-meta-pill"><span>${t('refPopupCarry')}:</span> <strong class="gold" dir="ltr">+${Number(popup.carryOverFloat).toFixed(2)}</strong></div>` : ''}
    `;

    this.modal.classList.remove('hidden');
    audio.playReferralCelebration();

    const startTs = performance.now();
    const step = (ts) => {
      const p = Math.min(1, (ts - startTs) / 950);
      const val = Math.round((1 - Math.pow(1 - p, 3)) * amount);
      if (numEl) numEl.textContent = `+${val}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    btnEl.onclick = async () => {
      audio.playCoin();
      this._launchCoinBurst();
      if (!popup.isPreview) await api.ackReferralPopup();
      setTimeout(() => this.modal.classList.add('hidden'), 420);
    };
  }

  _launchCoinBurst() {
    const canvas = this.burstCanvas;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.classList.remove('hidden');
    const ctx = canvas.getContext('2d');
    const cx = canvas.width * 0.5, cy = canvas.height * 0.5;
    const coins = Array.from({ length: 44 }, () => {
      const ang = Math.random() * Math.PI * 2, spd = 140 + Math.random() * 320;
      return { x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 120, r: 5 + Math.random() * 6, rot: Math.random() * Math.PI, life: 0.95 + Math.random() * 0.4 };
    });
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const c of coins) {
        c.life -= dt; if (c.life <= 0) continue; alive++;
        c.vy += 680 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += 8 * dt;
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
        ctx.globalAlpha = Math.min(1, c.life * 2);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.ellipse(0, 0, c.r, c.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
      }
      if (alive > 0) requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.classList.add('hidden'); }
    };
    requestAnimationFrame(tick);
  }

  _escape(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
}
