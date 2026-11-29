/**
 * Moaath Arena World — Futuristic Reward & Top-up Notification Modal (v89)
 * المسار في GitHub: js/arena_rewards_modal.js
 * نافذة إشعار مستقبلية أنيقة تصل للاعب تلقائياً عند:
 * 1. اعتماد شحن الرصيد عبر شام كاش (topup_approved)
 * 2. تسليم أرباح الفوز بمسابقة أسبوعية أو حدث إداري (weekly_winner / admin_event_winner)
 * 3. تحويل سحب الأرباح عبر شام كاش (cashout_approved)
 * 4. مكافآت الإحالة أو إضافة رصيد إداري (referral_bonus / admin_bonus)
 */
(function initArenaRewardsModalV89() {
  if (window.__ARENA_REWARDS_MODAL_V89__) return;
  window.__ARENA_REWARDS_MODAL_V89__ = true;

  const SEEN_LS_PREFIX = 'moaath_seen_reward_notif_v89_';
  const REWARD_KINDS = new Set([
    'topup_approved',
    'weekly_winner',
    'admin_event_winner',
    'cashout_approved',
    'referral_bonus',
    'admin_bonus',
    'admin_direct_msg'
  ]);

  if (!document.getElementById('arenaRewardsModalV89Styles')) {
    const st = document.createElement('style');
    st.id = 'arenaRewardsModalV89Styles';
    st.textContent = `
      @keyframes arm89BackdropIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes arm89CardPop {
        0%   { opacity: 0; transform: scale(0.82) translateY(24px); }
        65%  { opacity: 1; transform: scale(1.03) translateY(-3px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes arm89RingSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      @keyframes arm89ScanLine {
        0%   { transform: translateY(-100%); opacity: 0; }
        40%  { opacity: 0.55; }
        100% { transform: translateY(280%); opacity: 0; }
      }
      #arenaRewardModal89 {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at 50% 40%, rgba(15, 23, 42, 0.84), rgba(2, 6, 23, 0.96));
        backdrop-filter: blur(8px);
        animation: arm89BackdropIn 0.25s ease;
      }
      #arenaRewardModal89.open89 { display: flex; }

      .arm89-card {
        position: relative;
        width: 100%;
        max-width: 390px;
        border-radius: 24px;
        padding: 22px 18px 18px;
        text-align: center;
        overflow: hidden;
        background: linear-gradient(165deg, rgba(15, 23, 42, 0.96), rgba(9, 13, 28, 0.98));
        border: 1.5px solid rgba(56, 189, 248, 0.65);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.78), 0 0 38px rgba(56, 189, 248, 0.28);
        animation: arm89CardPop 0.36s cubic-bezier(0.2, 1.15, 0.35, 1) forwards;
      }
      .arm89-card.theme-gold {
        border-color: rgba(250, 204, 21, 0.85);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.8), 0 0 42px rgba(250, 204, 21, 0.38);
      }
      .arm89-card.theme-emerald {
        border-color: rgba(74, 222, 128, 0.82);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.8), 0 0 42px rgba(34, 197, 94, 0.34);
      }
      .arm89-card::before {
        content: "";
        position: absolute;
        left: 0; right: 0; top: 0;
        height: 44px;
        background: linear-gradient(180deg, rgba(56, 189, 248, 0.26), transparent);
        animation: arm89ScanLine 2.4s ease-in-out infinite;
        pointer-events: none;
      }
      .arm89-card.theme-gold::before { background: linear-gradient(180deg, rgba(250, 204, 21, 0.28), transparent); }
      .arm89-card.theme-emerald::before { background: linear-gradient(180deg, rgba(74, 222, 128, 0.28), transparent); }

      .arm89-emblem-wrap {
        position: relative;
        width: 84px;
        height: 84px;
        margin: 0 auto 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .arm89-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 2px dashed rgba(56, 189, 248, 0.78);
        animation: arm89RingSpin 9s linear infinite;
      }
      .arm89-card.theme-gold .arm89-ring { border-color: rgba(250, 204, 21, 0.85); }
      .arm89-card.theme-emerald .arm89-ring { border-color: rgba(74, 222, 128, 0.85); }

      .arm89-core-ico {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2rem;
        background: radial-gradient(circle at 35% 30%, rgba(56, 189, 248, 0.35), rgba(15, 23, 42, 0.95));
        border: 1.5px solid rgba(255, 255, 255, 0.22);
        box-shadow: inset 0 0 18px rgba(56, 189, 248, 0.35);
      }
      .arm89-card.theme-gold .arm89-core-ico {
        background: radial-gradient(circle at 35% 30%, rgba(250, 204, 21, 0.38), rgba(28, 20, 7, 0.95));
        box-shadow: inset 0 0 18px rgba(250, 204, 21, 0.45);
      }
      .arm89-card.theme-emerald .arm89-core-ico {
        background: radial-gradient(circle at 35% 30%, rgba(34, 197, 94, 0.38), rgba(6, 28, 18, 0.95));
        box-shadow: inset 0 0 18px rgba(74, 222, 128, 0.45);
      }

      .arm89-pill {
        display: inline-block;
        padding: 3px 12px;
        border-radius: 999px;
        font-size: 0.7rem;
        font-weight: 900;
        color: #7dd3fc;
        background: rgba(56, 189, 248, 0.14);
        border: 1px solid rgba(56, 189, 248, 0.45);
        margin-bottom: 8px;
      }
      .arm89-card.theme-gold .arm89-pill {
        color: #fde047;
        background: rgba(250, 204, 21, 0.16);
        border-color: rgba(250, 204, 21, 0.55);
      }
      .arm89-card.theme-emerald .arm89-pill {
        color: #86efac;
        background: rgba(34, 197, 94, 0.16);
        border-color: rgba(74, 222, 128, 0.55);
      }

      .arm89-title {
        font-size: 1.08rem;
        font-weight: 900;
        color: #ffffff;
        margin: 0 0 8px;
        line-height: 1.35;
      }
      .arm89-amount-box {
        margin: 10px 0;
        padding: 11px 12px;
        border-radius: 16px;
        background: rgba(6, 11, 22, 0.88);
        border: 1px solid rgba(250, 204, 21, 0.38);
      }
      .arm89-amount-val {
        font-size: 1.55rem;
        font-weight: 900;
        color: #fde047;
        text-shadow: 0 0 18px rgba(250, 204, 21, 0.45);
        direction: ltr;
        unicode-bidi: isolate;
      }
      .arm89-card.theme-emerald .arm89-amount-val {
        color: #4ade80;
        text-shadow: 0 0 18px rgba(74, 222, 128, 0.45);
      }
      .arm89-amount-sub {
        font-size: 0.72rem;
        color: #94a3b8;
        margin-top: 3px;
        font-weight: 700;
      }
      .arm89-body {
        font-size: 0.78rem;
        color: #cbd5e1;
        line-height: 1.65;
        margin: 8px 0 14px;
      }
      .arm89-cta {
        width: 100%;
        padding: 11px 14px;
        border: none;
        border-radius: 14px;
        font-size: 0.88rem;
        font-weight: 900;
        cursor: pointer;
        color: #090d1a;
        background: linear-gradient(135deg, #38bdf8, #818cf8);
        box-shadow: 0 8px 22px rgba(56, 189, 248, 0.35);
      }
      .arm89-card.theme-gold .arm89-cta {
        background: linear-gradient(135deg, #fde047, #f59e0b);
        box-shadow: 0 8px 22px rgba(250, 204, 21, 0.42);
      }
      .arm89-card.theme-emerald .arm89-cta {
        background: linear-gradient(135deg, #4ade80, #16a34a);
        color: #052e16;
        box-shadow: 0 8px 22px rgba(34, 197, 94, 0.42);
      }
      .arm89-queue-hint {
        margin-top: 8px;
        font-size: 0.68rem;
        color: #94a3b8;
        font-weight: 700;
      }
    `;
    document.head.appendChild(st);
  }

  const queue = [];
  let isShowing = false;
  let rollRaf = null;
  const acknowledgedIds = new Set();

  function esc89(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function isNotifSeen(id) {
    if (!id) return false;
    if (acknowledgedIds.has(id)) return true;
    try { return localStorage.getItem(SEEN_LS_PREFIX + id) === '1'; } catch (_) { return false; }
  }

  function markNotifSeenLocal(id) {
    if (!id) return;
    acknowledgedIds.add(id);
    try { localStorage.setItem(SEEN_LS_PREFIX + id, '1'); } catch (_) {}
    try { sessionStorage.setItem('seen_notif_' + id, '1'); } catch (_) {}
  }

  function extractAmountFromNotif(n) {
    if (Number(n.amountPts || 0) > 0) return Number(n.amountPts);
    const txt = `${n.title || ''} ${n.body || ''}`;
    const m = txt.match(/\+?\s*([0-9][0-9,]*)\s*(?:عملة|ل\.س)/);
    if (m) return parseInt(m[1].replace(/,/g, ''), 10) || 0;
    return 0;
  }

  function classifyNotifVisuals(n) {
    const k = String(n.kind || '');
    if (k === 'topup_approved') {
      return {
        theme: 'theme-emerald',
        icon: '💳',
        pill: '⚡ شحن شام كاش معتمد',
        unit: 'عملة معاذ',
        sub: n.sypAmount ? `قيمة الشحن: ${Number(n.sypAmount).toLocaleString()} ل.س • تمت الإضافة لمحفظتك` : 'تمت الإضافة إلى رصيدك فوراً'
      };
    }
    if (k === 'weekly_winner') {
      return {
        theme: 'theme-gold',
        icon: n.rank === 1 ? '👑' : '🏆',
        pill: n.contestName || `🏆 البطولة الأسبوعية — المركز #${n.rank || 1}`,
        unit: 'عملة معاذ',
        sub: 'تم تسليم جائزة المسابقة مباشرة إلى محفظتك'
      };
    }
    if (k === 'admin_event_winner') {
      return {
        theme: 'theme-gold',
        icon: '🎪',
        pill: `🏆 فائز حدث: ${n.contestName || 'تحدي الإدارة'}`,
        unit: 'عملة معاذ',
        sub: n.badgeName ? `شامل: ${n.badgeName}${n.frameName ? ' + ' + n.frameName : ''}` : 'تم تسليم مكافأة الحدث لحسابك'
      };
    }
    if (k === 'cashout_approved') {
      return {
        theme: 'theme-emerald',
        icon: '💸',
        pill: '✅ تحويل أرباح شام كاش',
        unit: 'ل.س',
        sub: n.shamCashId ? `تم الإرسال إلى المحفظة: ${n.shamCashId}` : 'تم تحويل المبلغ بنجاح'
      };
    }
    if (k === 'referral_bonus' || k === 'admin_bonus') {
      return {
        theme: 'theme-gold',
        icon: '🎁',
        pill: n.contestName || '🎁 مكافأة رصيد فورية',
        unit: 'عملة معاذ',
        sub: 'تمت إضافة المكافأة إلى رصيدك الحالي'
      };
    }
    return {
      theme: 'theme-cyber',
      icon: '📢',
      pill: '✨ إشعار رسمي من عالم التحديات',
      unit: 'عملة معاذ',
      sub: ''
    };
  }

  function animateAmountCounter(el, target, prefix, suffix) {
    if (!el) return;
    cancelAnimationFrame(rollRaf);
    const goal = Math.max(0, Math.round(Number(target || 0)));
    if (goal <= 0) return;
    let cur = 0;
    const step = () => {
      const diff = goal - cur;
      if (diff <= 2) {
        cur = goal;
        el.textContent = `${prefix}${cur.toLocaleString()} ${suffix}`;
        return;
      }
      cur += Math.max(1, Math.ceil(diff * 0.22));
      el.textContent = `${prefix}${cur.toLocaleString()} ${suffix}`;
      rollRaf = requestAnimationFrame(step);
    };
    rollRaf = requestAnimationFrame(step);
  }

  function ensureModalEl() {
    let modal = document.getElementById('arenaRewardModal89');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'arenaRewardModal89';
      document.body.appendChild(modal);
    }
    return modal;
  }

  function markReadOnServer(ids) {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app || typeof app.api !== 'function' || !ids.length) return;
    app.api('/player/notifications/read', { ids }).catch(() => {});
  }

  function showNextInQueue() {
    if (isShowing || !queue.length) return;
    isShowing = true;
    const notif = queue.shift();
    const modal = ensureModalEl();
    const vis = classifyNotifVisuals(notif);
    const amount = notif.kind === 'cashout_approved'
      ? Number(notif.sypAmount || notif.amountPts || 0)
      : extractAmountFromNotif(notif);
    const remainingCount = queue.length;

    modal.innerHTML = `
      <div class="arm89-card ${vis.theme}">
        <div class="arm89-emblem-wrap">
          <div class="arm89-ring"></div>
          <div class="arm89-core-ico">${vis.icon}</div>
        </div>
        <div class="arm89-pill">${esc89(vis.pill)}</div>
        <h3 class="arm89-title">${esc89(notif.title || 'إشعار رصيد ومكافأة')}</h3>
        ${amount > 0 ? `
          <div class="arm89-amount-box">
            <div id="arm89AmountVal" class="arm89-amount-val">+0 ${esc89(vis.unit)}</div>
            ${vis.sub ? `<div class="arm89-amount-sub">${esc89(vis.sub)}</div>` : ''}
          </div>
        ` : ''}
        <div class="arm89-body">${esc89(notif.body || '')}</div>
        <button type="button" id="arm89ClaimBtn" class="arm89-cta">✨ استلام ومتابعة</button>
        ${remainingCount > 0 ? `<div class="arm89-queue-hint">يتبقّى ${remainingCount} إشعار جديد آخر...</div>` : ''}
      </div>
    `;

    modal.classList.add('open89');

    if (amount > 0) {
      const prefix = notif.kind === 'cashout_approved' ? '' : '+';
      animateAmountCounter(document.getElementById('arm89AmountVal'), amount, prefix, vis.unit);
    }

    if (window.ArenaVfxPro81 && typeof window.ArenaVfxPro81.goldenCelebration === 'function') {
      window.ArenaVfxPro81.goldenCelebration();
    }
    if (window.ArenaAudioPro89 && typeof window.ArenaAudioPro89.playRewardFanfare === 'function') {
      window.ArenaAudioPro89.playRewardFanfare();
    } else if (window.ArenaAudioPro81 && typeof window.ArenaAudioPro81.playBossDefeat === 'function') {
      window.ArenaAudioPro81.playBossDefeat();
    }

    const closeAction = () => {
      cancelAnimationFrame(rollRaf);
      modal.classList.remove('open89');
      if (notif.id) {
        markNotifSeenLocal(notif.id);
        markReadOnServer([notif.id]);
      }
      isShowing = false;
      if (queue.length > 0) {
        setTimeout(showNextInQueue, 240);
      }
    };

    const btn = document.getElementById('arm89ClaimBtn');
    if (btn) btn.onclick = closeAction;
  }

  function enqueueFromProfile(profile) {
    if (!profile || !Array.isArray(profile.notifications)) return;
    const unread = profile.notifications
      .filter((n) => n && n.id && !n.read && !isNotifSeen(n.id))
      .filter((n) => {
        const k = String(n.kind || '');
        if (REWARD_KINDS.has(k)) return true;
        const txt = `${n.title || ''} ${n.body || ''}`;
        return txt.includes('شحن') || txt.includes('فزت') || txt.includes('جائز') || txt.includes('مكافأ') || txt.includes('أرباح');
      })
      .slice(0, 4);

    if (!unread.length) return;
    unread.forEach((n) => {
      markNotifSeenLocal(n.id);
      queue.push(n);
    });
    showNextInQueue();
  }

  window.ArenaRewardModal89 = {
    show(customNotif) {
      if (!customNotif) return;
      queue.push({ id: customNotif.id || '', ...customNotif });
      showNextInQueue();
    },
    checkProfile: enqueueFromProfile
  };

  function hookProfileSync89() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app || typeof app.syncProfile !== 'function') {
      setTimeout(hookProfileSync89, 280);
      return;
    }
    if (app.__rewardsModalV89Hooked) return;
    app.__rewardsModalV89Hooked = true;

    const origSync = app.syncProfile.bind(app);
    app.syncProfile = async function(...args) {
      const res = await origSync(...args);
      try {
        if (this.profile) setTimeout(() => enqueueFromProfile(this.profile), 280);
      } catch (_) {}
      return res;
    };

    if (app.profile) {
      setTimeout(() => enqueueFromProfile(app.profile), 350);
    }
  }

  hookProfileSync89();
})();
