/**
 * Moaath Arena World — Phase 3: Side-by-Side Perks, Retreat/Continue Polish & 2s Floor Transition (v95)
 * المسار في GitHub: js/tower_modals_pro.js
 * الأهداف الأساسية في المرحلة 3:
 * 1. عرض بطاقات البركة الثلاث بجانب بعضها أفقياً (3 أعمدة) في وسط الشاشة بحجم أكبر وتصميم بارز
 * 2. تحسين نافذة الانسحاب أو المتابعة بمقارنة واضحة بين «النقاط المضمونة الآن» و«المضاعف القادم»
 * 3. إضافة تأثير انتقال سينمائي عند الصعود لطابق أعلى يستغرق 2 ثانية (2.0s) مع إيقاف مؤقت للمؤقت
 *    حتى لا يخسر اللاعب ثانيتين من وقته أثناء الانتقال
 */
(function initTowerModalsProV80() {
  if (window.__TOWER_MODALS_PRO_V80__) return;
  window.__TOWER_MODALS_PRO_V80__ = true;

  if (!document.getElementById('towerModalsProV80Styles')) {
    const st = document.createElement('style');
    st.id = 'towerModalsProV80Styles';
    st.textContent = `
      #tmBossModal .tm-modal-card {
        max-width: 430px !important;
        width: 96% !important;
        background: linear-gradient(165deg, #0f172a, #1e1b4b) !important;
        border: 2px solid #facc15 !important;
        padding: 18px 12px !important;
      }
      .tm80-decision-compare {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin: 8px 0 12px;
      }
      .tm80-cmp-box {
        background: rgba(7, 12, 24, 0.9);
        border-radius: 13px;
        padding: 9px 8px;
        border: 1px solid rgba(148, 163, 184, 0.25);
      }
      .tm80-cmp-box.safe { border-color: rgba(74, 222, 128, 0.55); }
      .tm80-cmp-box.risk { border-color: rgba(250, 204, 21, 0.65); }
      .tm80-cmp-lbl { font-size: 0.68rem; color: #94a3b8; font-weight: 800; }
      .tm80-cmp-val { font-size: 1.05rem; font-weight: 900; margin-top: 2px; }

      #tmBossModal #tmPerksBox {
        display: grid !important;
        grid-template-columns: repeat(3, 1fr) !important;
        gap: 8px !important;
        margin: 10px 0 12px !important;
        align-items: stretch;
      }
      #tmBossModal #tmPerksBox .tm-perk-btn,
      #tmBossModal #tmPerksBox > div {
        margin-bottom: 0 !important;
        min-height: 132px;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 4px !important;
        text-align: center !important;
        padding: 10px 6px 9px !important;
        border-radius: 15px !important;
        border: 1.5px solid rgba(250, 204, 21, 0.55) !important;
        background: linear-gradient(180deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98)) !important;
        transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease !important;
      }
      @keyframes tm93QuickFloorPop {
        0% { transform: translate(-50%, -18px) scale(0.9); opacity: 0; }
        18% { transform: translate(-50%, 0) scale(1.03); opacity: 1; }
        82% { transform: translate(-50%, 0) scale(1); opacity: 1; }
        100% { transform: translate(-50%, -12px) scale(0.96); opacity: 0; }
      }
      #tm93QuickFloorBanner {
        position: fixed;
        top: 52px;
        left: 50%;
        z-index: 99996;
        padding: 6px 18px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(15,23,42,0.95), rgba(30,58,138,0.95));
        border: 1.5px solid #facc15;
        color: #fde047;
        font-size: 0.84rem;
        font-weight: 900;
        box-shadow: 0 8px 24px rgba(0,0,0,0.65), 0 0 18px rgba(56,189,248,0.45);
        pointer-events: none;
        white-space: nowrap;
        animation: tm93QuickFloorPop 0.92s ease forwards;
      }
      #tmBossModal #tmPerksBox .tm-perk-btn:active {
        transform: scale(0.96);
        border-color: #fde047 !important;
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.45);
      }
      .tm80-perk-ico {
        font-size: 1.45rem;
        margin-bottom: 5px;
        line-height: 1;
      }
      .tm80-perk-title {
        font-size: 0.78rem !important;
        font-weight: 900 !important;
        color: #fde047 !important;
        line-height: 1.25;
        margin-bottom: 4px;
      }
      .tm80-perk-desc {
        font-size: 0.65rem !important;
        color: #cbd5e1 !important;
        line-height: 1.3;
      }
      .tm88-synergy-pill {
        margin-top: 4px;
        padding: 3px 6px;
        border-radius: 8px;
        width: 100%;
        background: linear-gradient(135deg, #facc15, #ea580c);
        color: #090d1a;
        font-size: 0.58rem;
        font-weight: 900;
        line-height: 1.2;
        box-shadow: 0 0 10px rgba(250, 204, 21, 0.65);
      }
      #tmBossModal #tmPerksBox .tm-perk-btn.is-synergy-ready88 {
        border-color: #fde047 !important;
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.5), inset 0 0 14px rgba(234, 88, 12, 0.25) !important;
      }

      #tm80FloorTransition {
        position: fixed;
        inset: 0;
        z-index: 99998;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at 50% 45%, rgba(30, 58, 138, 0.88), rgba(5, 8, 17, 0.97));
        backdrop-filter: blur(6px);
        color: #f8fafc;
        text-align: center;
        pointer-events: none;
        opacity: 0;
        overflow: hidden;
        transition: opacity 0.26s ease;
      }
      @keyframes tm89PillarScroll {
        0%   { background-position: 0 0; }
        100% { background-position: 0 420px; }
      }
      @keyframes tm89WindRush {
        0%   { transform: translateY(-35%); opacity: 0.2; }
        50%  { opacity: 0.75; }
        100% { transform: translateY(135%); opacity: 0.1; }
      }
      .tm89-parallax-pillar {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 66px;
        opacity: 0.86;
        background-image:
          repeating-linear-gradient(180deg, rgba(250,204,21,0.78) 0 4px, rgba(56,189,248,0.45) 4px 8px, transparent 8px 66px),
          repeating-linear-gradient(180deg, rgba(51,65,85,0.72) 0 32px, rgba(15,23,42,0.92) 32px 66px);
        background-size: 100% 66px;
        box-shadow: inset 0 0 22px rgba(56, 189, 248, 0.35);
        animation: tm89PillarScroll 0.68s linear infinite;
        pointer-events: none;
      }
      .tm89-parallax-pillar.left  { left: 0; border-right: 2.5px solid rgba(250, 204, 21, 0.8); }
      .tm89-parallax-pillar.right { right: 0; border-left: 2.5px solid rgba(250, 204, 21, 0.8); }
      .tm89-wind-streaks {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(180deg, transparent, rgba(56,189,248,0.88), transparent),
          linear-gradient(180deg, transparent, rgba(250,204,21,0.82), transparent),
          linear-gradient(180deg, transparent, rgba(192,132,252,0.78), transparent),
          linear-gradient(180deg, transparent, rgba(74,222,128,0.72), transparent);
        background-size: 3px 150px, 3px 190px, 3px 130px, 2px 160px;
        background-position: 20% 0, 80% 15%, 34% 25%, 66% 5%;
        background-repeat: no-repeat;
        animation: tm89WindRush 0.52s linear infinite;
        pointer-events: none;
      }
      .tm89-ascend-core {
        position: relative;
        z-index: 3;
        padding: 16px 26px;
        border-radius: 22px;
        background: rgba(7, 12, 24, 0.72);
        border: 1.5px solid rgba(250, 204, 21, 0.55);
        box-shadow: 0 12px 38px rgba(0, 0, 0, 0.65), 0 0 28px rgba(56, 189, 248, 0.25);
      }
      body.lite-fx .tm89-wind-streaks { opacity: 0.45; }
      #tm80FloorTransition.active80 {
        display: flex;
        opacity: 1;
      }
      @keyframes tm84AscendPulse {
        0% { transform: translateY(18px) scale(0.92); opacity: 0.25; }
        25% { transform: translateY(0) scale(1.05); opacity: 1; }
        85% { transform: translateY(-3px) scale(1); opacity: 1; }
        100% { transform: translateY(-12px) scale(0.98); opacity: 0.9; }
      }
      .tm80-ascend-badge {
        font-size: 2.5rem;
        margin-bottom: 10px;
        opacity: 1;
        filter: drop-shadow(0 0 14px rgba(250, 204, 21, 0.65));
      }
      .tm80-ascend-title {
        font-size: 1.45rem;
        font-weight: 900;
        color: #fde047;
        text-shadow: 0 2px 18px rgba(250, 204, 21, 0.7), 0 2px 6px rgba(0, 0, 0, 0.9);
        opacity: 1;
      }
      .tm80-ascend-sub {
        font-size: 0.86rem;
        color: #bae6fd;
        margin-top: 8px;
        font-weight: 800;
        text-shadow: 0 1px 6px rgba(0, 0, 0, 0.85);
        opacity: 1;
      }
      .tm84-anim-run {
        animation: tm84AscendPulse 0.78s ease-in-out both;
      }
    `;
    document.head.appendChild(st);
  }

  function ensureFloorTransitionOverlay() {
    let el = document.getElementById('tm80FloorTransition');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tm80FloorTransition';
      el.innerHTML = `
        <div class="tm89-parallax-pillar left"></div>
        <div class="tm89-parallax-pillar right"></div>
        <div class="tm89-wind-streaks"></div>
        <div class="tm89-ascend-core">
          <div class="tm80-ascend-badge">⬆️🏰</div>
          <div id="tm80AscendTitle" class="tm80-ascend-title">الصعود إلى الطابق التالي</div>
          <div id="tm80AscendSub" class="tm80-ascend-sub">استعد للمواجهة...</div>
        </div>
      `;
      document.body.appendChild(el);
    }
    return el;
  }

  function pickPerkIcon(text) {
    const t = String(text || '');
    if (t.includes('سيف') || t.includes('ضرر') || t.includes('هجوم')) return '⚔️';
    if (t.includes('وقت') || t.includes('ثان') || t.includes('زمن') || t.includes('ساعة')) return '⏳';
    if (t.includes('مهار') || t.includes('شحن') || t.includes('طاقة')) return '⚡';
    if (t.includes('نقاط') || t.includes('مضاعف') || t.includes('عملة')) return '🪙';
    return '✨';
  }

  function formatPerkCardsSideBySide() {
    const perksBox = document.getElementById('tmPerksBox');
    if (!perksBox) return;
    const items = Array.from(perksBox.children);
    if (!items.length) return;

    items.forEach((item) => {
      item.querySelectorAll('img').forEach((im) => im.remove());
      const lines = (item.innerText || item.textContent || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const title = lines[0] || 'بركة الجولة';
      const desc = lines.slice(1).join(' ') || 'تعزيز فوري لصعودك';
      const ico = pickPerkIcon(`${title} ${desc}`);

      const willSyn = item.dataset && item.dataset.synergy === '1';
      const stacks = Number((item.dataset && item.dataset.stacks) || 0);
      item.classList.toggle('is-synergy-ready88', willSyn);
      const synBadge = willSyn
        ? '<div class="tm88-synergy-pill">✨ يفعّل التآزر الذهبي!</div>'
        : (stacks >= 2 ? '<div class="tm88-synergy-pill" style="background:rgba(74,222,128,0.22);color:#86efac;box-shadow:none;">✅ تآزر مفعّل</div>' : '');

      item.innerHTML = `
        <div class="tm80-perk-ico">${ico}</div>
        <div class="tm80-perk-title">${title}</div>
        <div class="tm80-perk-desc">${desc}</div>
        ${synBadge}
      `;
    });
  }

  function enhanceBossDecisionModal() {
    const modal = document.getElementById('tmBossModal');
    if (!modal || modal.style.display === 'none') return;
    const perksPre = document.getElementById('tmPerksBox');
    if (perksPre && perksPre.dataset && perksPre.dataset.v941Formatted === '1') return;

    const sub = document.getElementById('tmBossModalSub');
    if (sub) {
      const rawTxt = sub.innerText || sub.textContent || '';
      const scoreMatch = rawTxt.match(/نقاطك المضمونة[:\s]*([0-9,]+)/);
      const multMatch = rawTxt.match(/المضاعف القادم[:\s]*([×x]?\s*[0-9.]+)/i);
      const safeVal = scoreMatch ? scoreMatch[1] : null;
      const multVal = multMatch ? multMatch[1] : null;

      let cmp = document.getElementById('tm85DecisionCompare');
      if (!cmp) {
        cmp = document.createElement('div');
        cmp.id = 'tm85DecisionCompare';
        cmp.className = 'tm80-decision-compare';
        sub.parentNode.insertBefore(cmp, sub.nextSibling);
      }
      if (safeVal || multVal) {
        cmp.innerHTML = `
          <div class="tm80-cmp-box safe">
            <div class="tm80-cmp-lbl">🛡️ نقاطك المضمونة الآن</div>
            <div class="tm80-cmp-val" style="color:#4ade80;">${safeVal || 'آمنة'}</div>
          </div>
          <div class="tm80-cmp-box risk">
            <div class="tm80-cmp-lbl">🚀 المضاعف عند المتابعة</div>
            <div class="tm80-cmp-val" style="color:#facc15;">${multVal || 'أعلى'}</div>
          </div>
        `;
        // إزالة سطر النقاط والمضاعف المكرر من الفقرة النصية لتبقى الشاشة نظيفة
        const lines = rawTxt.split('\n').map((l) => l.trim()).filter(Boolean);
        const headline = lines[0] || 'هزمت زعيم الطابق بنجاح!';
        sub.innerHTML = `${headline}<br><span style="color:#94a3b8;font-size:11px;">اختر بركة الجولة للمواصلة أو انسحب بأمان:</span>`;
      }
    }

    formatPerkCardsSideBySide();
  }

  function attachBossModalObserver() {
    const bossModalEl = document.getElementById('tmBossModal');
    if (!bossModalEl) {
      setTimeout(attachBossModalObserver, 250);
      return;
    }
    if (bossModalEl.dataset.v95ObsBound) return;
    bossModalEl.dataset.v95ObsBound = '1';
    const obs = new MutationObserver(() => {
      const visible = bossModalEl.style.display !== 'none' && !bossModalEl.classList.contains('hidden');
      if (visible) {
        setTimeout(enhanceBossDecisionModal, 20);
      }
    });
    obs.observe(bossModalEl, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  attachBossModalObserver();

  let transitionTimer = null;
  function showQuickFloorToast93(newFloor) {
    const old = document.getElementById('tm93QuickFloorBanner');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'tm93QuickFloorBanner';
    el.textContent = `⬆️🏰 الطابق ${newFloor} — واصل الانطلاق!`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  function playTwoSecondFloorTransition(newFloor, isBossFloor, engineInstance) {
    // v95: حماية حالة التدفق (Flow State) — الطوابق العادية تستخدم شريط صعود خاطف بدون إيقاف يد اللاعب،
    // بينما تحتفظ طوابق الزعماء (5، 10، 15...) بمصعد البرج السينمائي الكامل!
    if (!isBossFloor) {
      showQuickFloorToast93(newFloor);
      return;
    }
    // v2.7.0: Boss floors immediately present #tmBossIntroModal242 — skip redundant interstitial transition!
    return;
    const ov = ensureFloorTransitionOverlay();
    const badgeEl = ov.querySelector('.tm80-ascend-badge');
    const titleEl = document.getElementById('tm80AscendTitle');
    const subEl = document.getElementById('tm80AscendSub');
    if (badgeEl) badgeEl.textContent = isBossFloor ? '👑⚔️' : '⬆️🏰';
    if (titleEl) {
      titleEl.textContent = isBossFloor ? `👑 طابق الزعيم ${newFloor}!` : `⬆️ الصعود إلى الطابق ${newFloor}`;
    }
    if (subEl) {
      subEl.textContent = isBossFloor ? 'استعد لمعركة الزعيم الكبرى...' : 'تجهيز رقعة الطابق الأعلى...';
    }

    // Re-trigger text entrance animation cleanly on every floor
    [badgeEl, titleEl, subEl].forEach((el) => {
      if (!el) return;
      el.classList.remove('tm84-anim-run');
      void el.offsetWidth;
      el.classList.add('tm84-anim-run');
    });

    let pausedByTransition = false;
    if (engineInstance && engineInstance.status === 'playing' && typeof engineInstance.pause === 'function') {
      engineInstance.pause();
      pausedByTransition = true;
    }

    const durMs92 = isBossFloor ? 1350 : 750;
    ov.classList.add('active80');
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => {
      ov.classList.remove('active80');
      if (pausedByTransition && engineInstance && engineInstance.status === 'paused' && typeof engineInstance.resume === 'function') {
        engineInstance.resume();
      }
    }, durMs92);
  }

  function hookTowerEngineTransition() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookTowerEngineTransition, 250);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__transitionV80Hooked) return;
    proto.__transitionV80Hooked = true;

    const origEmit = proto._emit;
    let lastTransitionFloor = 1;

    proto._emit = function(ev, payload) {
      const res = origEmit.apply(this, arguments);
      if (ev === 'floorCleared' && payload) {
        const nf = Number(payload.newFloor || (this.floor || 1));
        if (nf > lastTransitionFloor) {
          lastTransitionFloor = nf;
          playTwoSecondFloorTransition(nf, Boolean(payload.isBossFloor), this);
        }
      } else if (ev === 'gameOver') {
        lastTransitionFloor = 1;
        clearTimeout(transitionTimer);
        const ft = document.getElementById('tm80FloorTransition');
        if (ft) ft.classList.remove('active80');
      }
      return res;
    };
  }

  hookTowerEngineTransition();
})();
