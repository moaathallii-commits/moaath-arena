/**
 * Moaath Arena World — Phase 2: Futuristic Countdown & Hero First-Place Leaderboard (v86)
 * المسار في GitHub: js/arena_ui_future.js
 * الأهداف الأساسية في المرحلة 2:
 * 1. لوحة الصدارة: إلغاء وعاء الجوائز والنسب المئوية ورسم الدخول في الأعلى، وإظهار بطاقة
 *    «👑 مكافأة المركز الأول» بشكل بارز ونابض بتوهّج ذهبي.
 * 2. عدّاد ما قبل المباراة: تحويله من شاشة إنذار حمراء إلى عدّاد مستقبلي أنيق بحلقة نيون
 *    دائرية متوهّجة (SVG Neon Ring) وتدرج سيان/ذهبي.
 */
(function initArenaUiFutureV79() {
  if (window.__ARENA_UI_FUTURE_V79__) return;
  window.__ARENA_UI_FUTURE_V79__ = true;

  if (!document.getElementById('arenaUiFutureV79Styles')) {
    const st = document.createElement('style');
    st.id = 'arenaUiFutureV79Styles';
    st.textContent = `
      /* إخفاء شريط الوعاء العلوي وزر توزيع النسب المئوية */
      #liveCountdownStrip,
      #lb74PrizeDistBtn {
        display: none !important;
      }

      /* بطاقة مكافأة المركز الأول البارزة والنابضة */
      @keyframes heroPrizePulse79 {
        0%, 100% {
          transform: scale(1);
          box-shadow: 0 0 18px rgba(250, 204, 21, 0.35), inset 0 0 16px rgba(250, 204, 21, 0.14);
          border-color: rgba(250, 204, 21, 0.72);
        }
        50% {
          transform: scale(1.018);
          box-shadow: 0 0 32px rgba(250, 204, 21, 0.65), inset 0 0 24px rgba(250, 204, 21, 0.28);
          border-color: #fde047;
        }
      }
      .hero-first-prize79 {
        margin: 10px 0 12px;
        padding: 14px 12px;
        border-radius: 18px;
        background: radial-gradient(circle at 50% 0%, rgba(250, 204, 21, 0.24), rgba(15, 23, 42, 0.96) 72%);
        border: 1.5px solid rgba(250, 204, 21, 0.78);
        text-align: center;
        animation: heroPrizePulse79 2.1s ease-in-out infinite;
        position: relative;
        overflow: hidden;
      }
      .hero-first-prize79-lbl {
        font-size: 0.76rem;
        font-weight: 900;
        color: #fef08a;
        letter-spacing: 0.2px;
        margin-bottom: 4px;
      }
      .hero-first-prize79-val {
        font-size: 1.55rem;
        font-weight: 900;
        color: #facc15;
        text-shadow: 0 0 16px rgba(250, 204, 21, 0.55);
        line-height: 1.2;
      }

      /* العدّاد المستقبلي الأنيق قبل بدء المباراة */
      #countdownOverlay.future-cd79 {
        background: radial-gradient(circle at 50% 42%, rgba(14, 116, 144, 0.32) 0%, rgba(7, 11, 25, 0.96) 68%) !important;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      .fcd79-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 14px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.14);
        border: 1px solid rgba(56, 189, 248, 0.55);
        color: #7dd3fc;
        font-size: 0.78rem;
        font-weight: 900;
        margin-bottom: 18px;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.25);
      }
      .fcd79-ring-wrap {
        position: relative;
        width: 156px;
        height: 156px;
        margin: 4px auto 18px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .fcd79-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
        filter: drop-shadow(0 0 12px rgba(56, 189, 248, 0.65));
      }
      .fcd79-track {
        fill: none;
        stroke: rgba(148, 163, 184, 0.16);
        stroke-width: 7;
      }
      .fcd79-progress {
        fill: none;
        stroke: url(#fcd79Grad);
        stroke-width: 7;
        stroke-linecap: round;
        stroke-dasharray: 427;
        stroke-dashoffset: 0;
        transition: stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #countdownOverlay.future-cd79 #countdownNumber {
        margin: 0 !important;
        font-size: 3.6rem !important;
        font-weight: 900 !important;
        color: #f8fafc !important;
        text-shadow: 0 0 22px rgba(56, 189, 248, 0.85), 0 0 8px rgba(250, 204, 21, 0.45) !important;
        transition: transform 0.2s ease;
        z-index: 2;
      }
      @keyframes fcd79NumPop {
        0% { transform: scale(1.32); opacity: 0.5; }
        100% { transform: scale(1); opacity: 1; }
      }
      .fcd79-pop {
        animation: fcd79NumPop 0.32s ease-out;
      }
      .fcd85-status-pill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 28px;
        padding: 4px 14px;
        margin: 0 auto 12px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.8);
        border: 1px solid rgba(56, 189, 248, 0.35);
        color: #bae6fd;
        font-size: 0.76rem;
        font-weight: 800;
        transition: all 0.2s ease;
      }
      @keyframes fcd85Pulse {
        0%, 100% { opacity: 0.85; border-color: rgba(56, 189, 248, 0.45); }
        50% { opacity: 1; border-color: #facc15; color: #fde047; }
      }
      .fcd85-status-pill.is-loading {
        animation: fcd85Pulse 0.9s ease-in-out infinite;
      }
      .fcd79-sub {
        font-size: 0.72rem;
        color: #94a3b8;
        max-width: 290px;
        margin: 10px auto 0;
        line-height: 1.5;
      }
      #countdownOverlay.future-cd79 #cancelMatchBtn {
        border-color: rgba(148, 163, 184, 0.38) !important;
        color: #cbd5e1 !important;
        background: rgba(15, 23, 42, 0.65) !important;
        border-radius: 12px !important;
        margin-top: 4px !important;
      }
    `;
    document.head.appendChild(st);
  }

  // 1) ترقية شاشة العدّاد قبل المباراة (#countdownOverlay) لتصبح مستقبلية وأنيقة
  function upgradeCountdownOverlay() {
    const ov = document.getElementById('countdownOverlay');
    if (!ov || ov.dataset.futureUpgraded79) return;
    ov.dataset.futureUpgraded79 = '1';
    ov.classList.add('future-cd79');

    const numEl = document.getElementById('countdownNumber');
    const cancelBtn = document.getElementById('cancelMatchBtn');

    // إخفاء العنوان الأحمر والنص التحذيري القديم
    ov.querySelectorAll('h2, p').forEach((el) => { el.style.display = 'none'; });

    const badge = document.createElement('div');
    badge.className = 'fcd79-badge';
    badge.textContent = '⚡ جاري تجهيز الساحة... استعد!';

    const ringWrap = document.createElement('div');
    ringWrap.className = 'fcd79-ring-wrap';
    ringWrap.innerHTML = `
      <svg class="fcd79-svg" viewBox="0 0 150 150">
        <defs>
          <linearGradient id="fcd79Grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="55%" stop-color="#facc15" />
            <stop offset="100%" stop-color="#4ade80" />
          </linearGradient>
        </defs>
        <circle class="fcd79-track" cx="75" cy="75" r="68"></circle>
        <circle id="fcd79ProgCircle" class="fcd79-progress" cx="75" cy="75" r="68"></circle>
      </svg>
    `;

    const sub = document.createElement('div');
    sub.className = 'fcd79-sub';
    sub.textContent = 'اتصال مستقر يضمن حفظ نقاطك فور نهاية الجولة';

    const statusPill = document.createElement('div');
    statusPill.id = 'fcd85StatusPill';
    statusPill.className = 'fcd85-status-pill';
    statusPill.textContent = 'استعد لدخول الساحة...';

    ov.insertBefore(badge, ov.firstChild);
    ov.insertBefore(ringWrap, cancelBtn || null);
    ov.insertBefore(statusPill, cancelBtn || null);
    if (numEl) ringWrap.appendChild(numEl);
    ov.appendChild(sub);

    // تحديث الحلقة المضيئة تلقائياً مع تغيّر الرقم
    const CIRC = 427;
    let maxVal = 5;
    if (numEl) {
      const obs = new MutationObserver(() => {
        const raw = (numEl.textContent || '').trim();
        const n = parseInt(raw, 10);
        const prog = document.getElementById('fcd79ProgCircle');
        if (!isNaN(n)) {
          if (n > maxVal) maxVal = n;
          if (prog) {
            const ratio = Math.max(0, Math.min(1, n / Math.max(1, maxVal)));
            prog.style.strokeDashoffset = String(CIRC * (1 - ratio));
          }
        } else if (prog) {
          prog.style.strokeDashoffset = '0';
        }
        numEl.classList.remove('fcd79-pop');
        void numEl.offsetWidth;
        numEl.classList.add('fcd79-pop');
      });
      obs.observe(numEl, { childList: true, characterData: true, subtree: true });
    }
  }

  // 2) إعادة تصميم أعلى لوحة الصدارة (مكافأة الأول النابضة فقط بدون وعاء أو نسب أو رسم دخول)
  function hookLeaderboardRedesign() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app || typeof app.renderWeekly !== 'function') {
      setTimeout(hookLeaderboardRedesign, 250);
      return;
    }
    if (app.__futureUi79Hooked) return;
    app.__futureUi79Hooked = true;

    const origRenderWeekly = app.renderWeekly.bind(app);
    app.renderWeekly = function() {
      origRenderWeekly();
      const box = document.getElementById('weeklyContainer');
      const w = this.weeklyData && this.weeklyData[this.weeklyGame || 'tower_match'];
      if (!box || !w) return;

      // استبدال شبكة الصناديق الثلاثة (وعاء الجوائز / الأول 40% / رسم الدخول) ببطاقة مكافأة الأول النابضة
      const firstPrize = Number((w.rankPrizes && w.rankPrizes[0]) || 0);
      const grids = box.querySelectorAll('div[style*="grid-template-columns:repeat(3"]');
      grids.forEach((g) => {
        if (g.textContent.includes('وعاء الجوائز') || g.textContent.includes('رسم الدخول')) {
          g.outerHTML = `
            <div class="hero-first-prize79">
              <div class="hero-first-prize79-lbl">👑 مكافأة المركز الأول</div>
              <div class="hero-first-prize79-val">🪙 ${firstPrize.toLocaleString()} عملة</div>
            </div>
          `;
        }
      });

      // إزالة أي نسب مئوية (40% / 20% / 15% ...) داخل صفوف المتصدرين
      box.querySelectorAll('.glb-row68 small, .glb-prize68').forEach((el) => {
        if (/%/.test(el.textContent || '')) {
          if (el.tagName === 'SMALL') el.remove();
          else el.textContent = '🏆 جائزة';
        }
      });
    };
  }

  upgradeCountdownOverlay();
  hookLeaderboardRedesign();
  // Apply immediately if #weeklyContainer already rendered before hook attached
  setTimeout(() => {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (app && typeof app.renderWeekly === 'function' && app.weeklyData) {
      try { app.renderWeekly(); } catch (_) {}
    }
  }, 450);
})();
