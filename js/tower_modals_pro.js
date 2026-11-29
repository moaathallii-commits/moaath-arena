/**
 * Moaath Arena World — Phase 3: Side-by-Side Perks, Retreat/Continue Polish & 2s Floor Transition (v83)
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
        min-height: 118px;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        text-align: center !important;
        padding: 10px 6px !important;
        border-radius: 15px !important;
        border: 1.5px solid rgba(250, 204, 21, 0.55) !important;
        background: linear-gradient(180deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98)) !important;
        transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease !important;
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

      #tm80FloorTransition {
        position: fixed;
        inset: 0;
        z-index: 99995;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at 50% 50%, rgba(30, 58, 138, 0.88), rgba(5, 8, 17, 0.96));
        backdrop-filter: blur(6px);
        color: #f8fafc;
        text-align: center;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.28s ease;
      }
      #tm80FloorTransition.active80 {
        display: flex;
        opacity: 1;
      }
      @keyframes tm80AscendPulse {
        0% { transform: translateY(22px) scale(0.9); opacity: 0.2; }
        35% { transform: translateY(0) scale(1.06); opacity: 1; }
        80% { transform: translateY(-4px) scale(1); opacity: 1; }
        100% { transform: translateY(-18px) scale(0.96); opacity: 0; }
      }
      .tm80-ascend-badge {
        font-size: 2.2rem;
        animation: tm80AscendPulse 2s ease-in-out forwards;
        margin-bottom: 8px;
      }
      .tm80-ascend-title {
        font-size: 1.35rem;
        font-weight: 900;
        color: #fde047;
        text-shadow: 0 0 20px rgba(250, 204, 21, 0.6);
        animation: tm80AscendPulse 2s ease-in-out forwards;
      }
      .tm80-ascend-sub {
        font-size: 0.82rem;
        color: #7dd3fc;
        margin-top: 6px;
        font-weight: 800;
        animation: tm80AscendPulse 2s ease-in-out forwards;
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
        <div class="tm80-ascend-badge">⬆️🏰</div>
        <div id="tm80AscendTitle" class="tm80-ascend-title">الصعود إلى الطابق التالي</div>
        <div id="tm80AscendSub" class="tm80-ascend-sub">استعد للمواجهة...</div>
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

      item.innerHTML = `
        <div class="tm80-perk-ico">${ico}</div>
        <div class="tm80-perk-title">${title}</div>
        <div class="tm80-perk-desc">${desc}</div>
      `;
    });
  }

  function enhanceBossDecisionModal() {
    const modal = document.getElementById('tmBossModal');
    if (!modal || modal.style.display === 'none') return;

    const sub = document.getElementById('tmBossModalSub');
    if (sub && !sub.dataset.v83Enhanced) {
      sub.dataset.v83Enhanced = '1';
      const rawTxt = sub.innerText || sub.textContent || '';
      const scoreMatch = rawTxt.match(/نقاطك المضمونة[:\s]*([0-9,]+)/);
      const multMatch = rawTxt.match(/المضاعف القادم[:\s]*([×x]?\s*[0-9.]+)/i);
      const safeVal = scoreMatch ? scoreMatch[1] : 'آمنة';
      const multVal = multMatch ? multMatch[1] : 'أعلى';

      const cmp = document.createElement('div');
      cmp.className = 'tm80-decision-compare';
      cmp.innerHTML = `
        <div class="tm80-cmp-box safe">
          <div class="tm80-cmp-lbl">🛡️ نقاطك المضمونة الآن</div>
          <div class="tm80-cmp-val" style="color:#4ade80;">${safeVal}</div>
        </div>
        <div class="tm80-cmp-box risk">
          <div class="tm80-cmp-lbl">🚀 المضاعف عند المتابعة</div>
          <div class="tm80-cmp-val" style="color:#facc15;">${multVal}</div>
        </div>
      `;
      sub.parentNode.insertBefore(cmp, sub.nextSibling);
    }

    formatPerkCardsSideBySide();
  }

  function attachBossModalObserver() {
    const bossModalEl = document.getElementById('tmBossModal');
    if (!bossModalEl) {
      setTimeout(attachBossModalObserver, 250);
      return;
    }
    if (bossModalEl.dataset.v83ObsBound) return;
    bossModalEl.dataset.v83ObsBound = '1';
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
  function playTwoSecondFloorTransition(newFloor, isBossFloor, engineInstance) {
    const ov = ensureFloorTransitionOverlay();
    const titleEl = document.getElementById('tm80AscendTitle');
    const subEl = document.getElementById('tm80AscendSub');
    if (titleEl) {
      titleEl.textContent = isBossFloor ? `👑 طابق الزعيم ${newFloor}!` : `⬆️ الصعود إلى الطابق ${newFloor}`;
    }
    if (subEl) {
      subEl.textContent = isBossFloor ? 'استعد لمعركة الزعيم الكبرى...' : 'تجهيز رقعة الطابق الأعلى...';
    }

    let pausedByTransition = false;
    if (engineInstance && engineInstance.status === 'playing' && typeof engineInstance.pause === 'function') {
      engineInstance.pause();
      pausedByTransition = true;
    }

    ov.classList.add('active80');
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => {
      ov.classList.remove('active80');
      if (pausedByTransition && engineInstance && engineInstance.status === 'paused' && typeof engineInstance.resume === 'function') {
        engineInstance.resume();
      }
    }, 2000);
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
