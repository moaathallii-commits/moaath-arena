// Anvil Towers v3.3.0 — Consolidated Core Bridges & Init Module
// v1.6.0 (Build #105) Version Metadata — prevents legacy #96 (v1.0.0) false update prompt
    window.MOAATH_ARENA_VERSION = { versionName: '4.1.1', versionCode: 157, build: 157, catalogVersion: '4.1.1' };
    window.ARENA_APP_VERSION_NAME = '4.1.1';
    window.ARENA_APP_VERSION_CODE = 157;
    window.APP_VERSION_NAME = '4.1.1';
    window.APP_VERSION_CODE = 157;

// --- Bridge Chunk ---
if (typeof ArenaApp !== "undefined") window.ArenaApp = ArenaApp;


// ============================================================================
// المرحلة 54: نافذة تنبيه أنيقة ومحترمة بدلاً من رسائل الخطأ التقنية الفظة
// ============================================================================
(function initPoliteNoticeModalV54() {
  if (document.getElementById('politeNoticeModal54')) return;

  const st = document.createElement('style');
  st.id = 'politeNoticeV54Styles';
  st.textContent = `
    #politeNoticeModal54 {
      position: fixed; inset: 0; z-index: 995;
      background: rgba(2, 6, 23, 0.72);
      backdrop-filter: blur(4px);
      display: none; align-items: center; justify-content: center;
      padding: 16px;
    }
    #politeNoticeModal54.open54 { display: flex; }
    .pn-card54 {
      width: 100%; max-width: 390px;
      background: linear-gradient(160deg, #0f172a, #172554);
      border: 1.5px solid rgba(250, 204, 21, 0.55);
      border-radius: 18px; padding: 18px 16px;
      color: #f8fafc; text-align: center;
      box-shadow: 0 18px 45px rgba(0, 0, 0, 0.65);
    }
    .pn-badge54 {
      display: inline-block; font-size: 0.7rem; font-weight: 800;
      padding: 3px 10px; border-radius: 999px;
      background: rgba(250, 204, 21, 0.16); color: #fde047;
      border: 1px solid rgba(250, 204, 21, 0.35); margin-bottom: 8px;
    }
    .pn-title54 { font-size: 0.98rem; font-weight: 900; color: #fde047; margin-bottom: 6px; }
    .pn-msg54 { font-size: 0.82rem; line-height: 1.6; color: #e2e8f0; margin-bottom: 14px; }
    .pn-btn54 {
      width: 100%; padding: 9px 14px; border: none; border-radius: 11px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #0f172a; font-size: 0.82rem; font-weight: 900; cursor: pointer;
    }
  `;
  document.head.appendChild(st);

  const wrap = document.createElement('div');
  wrap.id = 'politeNoticeModal54';
  wrap.innerHTML = `
    <div class="pn-card54">
      <div class="pn-badge54" id="pnBadge54">إشعار أبراج السندان</div>
      <div class="pn-title54" id="pnTitle54">تنبيه لطيف</div>
      <div class="pn-msg54" id="pnMsg54"></div>
      <button type="button" class="pn-btn54" id="pnOkBtn54">حسناً</button>
    </div>
  `;
  document.body.appendChild(wrap);

  function sanitizePoliteMessage(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return 'يرجى المحاولة مرة أخرى بعد قليل.';
    const lower = txt.toLowerCase();
    if (lower.includes('err_no_gemini_key') || lower.includes('gemini_api_key')) {
      return 'خدمة توليد الأصوات السحابية بانتظار ضبط مفتاح Gemini في إعدادات الخادم.';
    }
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate')) {
      return 'تم بلوغ الحد المؤقت لطلبات التوليد حالياً؛ يُرجى المحاولة بعد قليل.';
    }
    if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
      return 'تعذر الوصول للخادم حالياً؛ يرجى التحقق من الاتصال بالإنترنت وإعادة المحاولة.';
    }
    return txt.replace(/^⚠️\s*/g, '').replace(/خطأ داخلي في الخادم:\s*/g, '');
  }

  window.showPoliteNotice54 = function(message, title = 'رسالة تنبيه') {
    const clean = sanitizePoliteMessage(message);
    const tEl = document.getElementById('pnTitle54');
    const mEl = document.getElementById('pnMsg54');
    if (tEl) tEl.textContent = title;
    if (mEl) mEl.textContent = clean;
    wrap.classList.add('open54');
  };

  document.getElementById('pnOkBtn54').onclick = () => wrap.classList.remove('open54');
  wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.classList.remove('open54'); });

  // عرض التنبيهات الهامة أو رسائل التوليد في نافذة أنيقة بدلاً من صبغة الخطأ التقني الفظ
  if (typeof window.ArenaApp !== 'undefined' && typeof window.ArenaApp.toast === 'function') {
    const origToast = window.ArenaApp.toast.bind(window.ArenaApp);
    window.ArenaApp.toast = function(msg, isErr) {
      const s = String(msg || '');
      if (isErr && (s.includes('ERR_') || s.includes('Gemini') || s.includes('الخادم') || s.includes('400') || s.includes('500'))) {
        window.showPoliteNotice54(s, 'تنبيه النظام');
        return;
      }
      return origToast(msg, isErr);
    };
  }
})();



(function cleanDuplicateTowerCardV55() {
  function sweepDupCards() {
    document.querySelectorAll('.hub-card, .card, .glass-card, .mode-card, [class*="tower-card"]').forEach((el) => {
      if (el.id === 'weeklyContainer' || el.closest('#tab-home, #tab-weekly, #tab-record_room')) return;
      const txt = (el.textContent || '');
      if (txt.includes('برج التحدي اللانهائي') && (txt.includes('الرقم القياسي') || txt.includes('كسر الرقم'))) {
        if (!el.dataset.v55Hidden) {
          el.dataset.v55Hidden = '1';
          el.style.display = 'none';
        }
      }
    });
  }
  setTimeout(sweepDupCards, 400);
  setInterval(sweepDupCards, 1500);
})();

// --- Bridge Chunk ---
function openSkillBookFallback58(tab) {
  if (window.SkillBook50 && typeof window.SkillBook50.open === 'function') {
    window.SkillBook50.open(tab || 'book');
    return;
  }
  let m = document.getElementById('skillBookModal50');
  if (m) {
    m.classList.add('open50');
    return;
  }
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;z-index:990;background:rgba(2,6,23,0.9);display:flex;align-items:center;justify-content:center;padding:14px;';
  d.innerHTML = '<div style="max-width:420px;width:100%;background:#0b1224;border:1.5px solid #facc15;border-radius:16px;padding:16px;color:#e2e8f0;text-align:center;"><div style="color:#fde047;font-weight:900;font-size:1rem;margin-bottom:8px;">📖 كتاب المهارات السحري (15 مهارة)</div><div style="font-size:0.8rem;color:#cbd5e1;margin-bottom:12px;">جاري تهيئة ملف المهارات المستقل (js/skill_book_ui.js)... تأكد من رفعه داخل مجلد js/ واكتمال النشر في Actions.</div><button type="button" onclick="this.closest(\'div\').parentElement.remove()" style="padding:8px 16px;border:none;border-radius:10px;background:#f59e0b;color:#0f172a;font-weight:900;cursor:pointer;">إغلاق</button></div>';
  document.body.appendChild(d);
}

// --- Bridge Chunk ---
(function initArenaV68Upgrades() {
  const st = document.createElement('style');
  st.id = 'v68GlobalLeaderboardStyles';
  st.textContent = `
    .glb-podium68 {
      display: grid; grid-template-columns: 1fr 1.15fr 1fr; gap: 8px;
      align-items: end; margin: 12px 0 14px; text-align: center;
    }
    .glb-slot68 {
      border-radius: 16px; padding: 10px 6px; position: relative;
      display: flex; flex-direction: column; align-items: center; gap: 4px;
    }
    .glb-slot68.gold {
      background: linear-gradient(180deg, rgba(250,204,21,0.26), rgba(15,23,42,0.92));
      border: 1.5px solid #facc15; box-shadow: 0 8px 24px rgba(250,204,21,0.22);
      padding-top: 14px; padding-bottom: 12px; transform: translateY(-4px);
    }
    .glb-slot68.silver {
      background: linear-gradient(180deg, rgba(203,213,225,0.2), rgba(15,23,42,0.9));
      border: 1.2px solid #cbd5e1;
    }
    .glb-slot68.bronze {
      background: linear-gradient(180deg, rgba(217,119,6,0.22), rgba(15,23,42,0.9));
      border: 1.2px solid #d97706;
    }
    .glb-av68 {
      width: 48px; height: 48px; border-radius: 50%; object-fit: cover;
      border: 2px solid currentColor; background: #0f172a;
    }
    .glb-slot68.gold .glb-av68 { width: 58px; height: 58px; border-color: #fde047; }
    .glb-name68 { font-size: 0.75rem; font-weight: 900; color: #f8fafc; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .glb-score68 { font-size: 0.72rem; font-weight: 800; color: #7dd3fc; }
    .glb-prize68 { font-size: 0.68rem; font-weight: 900; color: #4ade80; background: rgba(34,197,94,0.14); padding: 2px 7px; border-radius: 999px; }
    .glb-row68 {
      display: flex; justify-content: space-between; align-items: center;
      padding: 8px 10px; border-radius: 12px; margin-bottom: 6px;
      background: rgba(15,23,42,0.78); border: 1px solid rgba(148,163,184,0.16);
      font-size: 0.78rem;
    }
    .glb-row68.me { background: rgba(34,197,94,0.16); border-color: #22c55e; }
  `;
  document.head.appendChild(st);

  function hookAppV68() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app) { setTimeout(hookAppV68, 250); return; }

    // 1. منع دخول التبويب المقفل من الإدارة (كسر الرقم / الأسبوعية / PvP / الأحداث)
    if (typeof app.switchTab === 'function' && !app.__v68TabGuarded) {
      app.__v68TabGuarded = true;
      const origSwitch = app.switchTab.bind(app);
      app.switchTab = function(tab) {
        const lm = (this.profile && this.profile.config && this.profile.config.lockedModes) || {};
        if (tab === 'record_room' && (lm.record || lm.tower_match)) {
          this.showError('ERR_MODE_LOCKED', 'مسابقة كسر الرقم القياسي مغلقة مؤقتاً من الإدارة.');
          return;
        }
        if (tab === 'weekly' && lm.weekly) {
          this.showError('ERR_MODE_LOCKED', 'البطولة الأسبوعية مغلقة مؤقتاً من الإدارة.');
          return;
        }
        if (tab === 'pvp' && lm.pvp) {
          this.showError('ERR_MODE_LOCKED', 'ساحة التحدي المباشر (PvP) مغلقة مؤقتاً من الإدارة.');
          return;
        }
        if (tab === 'events' && lm.events) {
          this.showError('ERR_MODE_LOCKED', 'أحداث التحدي مغلقة مؤقتاً من الإدارة.');
          return;
        }
        return origSwitch(tab);
      };
    }

    // 2. عرض المتصدرين بطريقة الألعاب العالمية (ذهبي #1، فضي #2، برونزي #3، ثم 4..7)
    if (typeof app.renderWeekly === 'function' && !app.__v68WeeklyUpgraded) {
      app.__v68WeeklyUpgraded = true;
      const origRenderWeekly = app.renderWeekly.bind(app);
      app.renderWeekly = function() {
        origRenderWeekly();
        const box = document.getElementById('weeklyContainer');
        const w = this.weeklyData && this.weeklyData[this.weeklyGame || 'tower_match'];
        if (!box || !w) return;
        const top = Array.isArray(w.top7) ? w.top7 : [];
        if (!top.length) return;
        const pctLabels = ['40%', '20%', '15%', '5%', '4%', '3.5%', '2.5%'];
        const getAv = (cid) => (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
          ? window.ArenaVoice.getCharImgUrl(cid || 'buddy')
          : `./assets/chars/${cid || 'buddy'}.jpg`;

        const slotHtml = (idx, cls, medal) => {
          const r = top[idx];
          if (!r) {
            return `<div class="glb-slot68 ${cls}"><div style="font-size:1.1rem;">${medal}</div><div style="font-size:0.7rem;color:#64748b;padding:12px 0;">بانتظار البطل</div><div class="glb-prize68">🏆 جائزة</div></div>`;
          }
          return `
            <div class="glb-slot68 ${cls}">
              <div style="font-size:1.15rem;">${medal}</div>
              <img class="glb-av68" src="${getAv(r.characterId)}" onerror="this.src='./assets/chars/hero_kael.webp'" alt="" />
              <div class="glb-name68">${r.displayName}</div>
              <div class="glb-score68">${Number(r.bestScore || 0).toLocaleString("en-US")} نقطة</div>
              <div class="glb-prize68">🪙 ${r.prizePts} عملة</div>
            </div>
          `;
        };

        const restRows = top.slice(3).map((r) => `
          <div class="glb-row68 ${r.isMe ? 'me' : ''}">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-weight:900;color:#fde047;min-width:24px;">#${r.rank}</span>
              <img src="${getAv(r.characterId)}" onerror="this.src='./assets/chars/hero_kael.webp'" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:1px solid rgba(250,204,21,0.4);" alt="" />
              <span><b>${r.displayName}</b></span>
            </div>
            <div style="text-align:left;">
              <b style="color:#7dd3fc;">${Number(r.bestScore || 0).toLocaleString("en-US")}</b> • <b style="color:#4ade80;">${r.prizePts} عملة</b>
            </div>
          </div>
        `).join('');

        let wrap = box.querySelector('#globalLeaderboardWrap68');
        if (!wrap) {
          wrap = document.createElement('div');
          wrap.id = 'globalLeaderboardWrap68';
          box.appendChild(wrap);
        }
        // إخفاء القائمة النصية القديمة داخل weeklyContainer إن وجدت
        box.querySelectorAll('.stat-row').forEach((sr) => {
          if (/#[1-7]\b/.test(sr.textContent || '')) {
            sr.style.display = 'none';
          }
        });
        wrap.innerHTML = `
          <div style="font-size:0.78rem;font-weight:900;color:#fde047;margin:10px 0 4px;display:flex;justify-content:space-between;align-items:center;">
            <span>👑 منصة الأبطال (الذهبي • الفضي • البرونزي)</span>
            <span style="font-size:0.66rem;color:#4ade80;">● تحديث مباشر</span>
          </div>
          <div class="glb-podium68">
            ${slotHtml(1, 'silver', '🥈 #2')}
            ${slotHtml(0, 'gold', '👑 #1')}
            ${slotHtml(2, 'bronze', '🥉 #3')}
          </div>
          ${restRows}
        `;
      };
    }

    // 3. إخفاء ألعاب قيادة التلال وميجا شوتر داخل مساحة البرج
    function hideOtherGames() {
      document.querySelectorAll('.filter-pill').forEach((btn) => {
        const t = btn.textContent || '';
        if ((t.includes('قيادة التلال') || t.includes('ميجا شوتر')) && btn.closest('#tab-home, #tab-weekly, #tab-pvp, #lobbyScreen')) {
          btn.style.display = 'none';
        }
      });
      document.querySelectorAll('#pvpGameSelect option').forEach((opt) => {
        if (opt.value === 'hill_drive' || opt.value === 'cyber_shooter') { opt.hidden = true; opt.disabled = true; }
      });
    }
    hideOtherGames();

    // 4. تحديث تلقائي لنتائج المتصدرين كل 15 ثانية دون تحديث الصفحة (مع إيقافه أثناء اللعب داخل البرج)
    setInterval(async () => {
      if (!document.hasFocus() || !app.token) return;
      const tOv921 = document.getElementById('moaathTowerOverlay');
      if (tOv921 && tOv921.style.display && tOv921.style.display !== 'none') return;
      try {
        if (typeof app.syncProfile === 'function') await app.syncProfile();
        const wk = document.getElementById('tab-weekly');
        if (wk && !wk.classList.contains('hidden') && typeof app.loadWeeklyStatus === 'function') {
          await app.loadWeeklyStatus();
        }
      } catch (_) {}
    }, 15000);
  }

  hookAppV68();
})();

// --- Bridge Chunk ---
(function initArenaQuickFixesV69() {
  // 1) CSS لمنع تداخل النصوص العائمة والكومبو مع اسم الزعيم وشريط صحته (HP) داخل ساحة البرج
  const st69 = document.createElement('style');
  st69.id = 'v69BossHudSafeZoneStyles';
  st69.textContent = `
    #superComboBanner48 {
      top: auto !important;
      bottom: 118px !important;
      font-size: 0.78rem !important;
      padding: 6px 14px !important;
    }
    .combo-meter-pill {
      top: auto !important;
      bottom: 152px !important;
      left: 10px !important;
    }
    #tmPhase10Hud {
      top: auto !important;
      bottom: 72px !important;
      width: 90% !important;
    }
    .tm-float-dmg, .tm-floating-text, .tm-combo-pop {
      top: 58% !important;
    }
    .dock-lock-badge69 {
      position: absolute;
      top: 2px;
      left: 6px;
      font-size: 0.58rem;
      line-height: 1;
      opacity: 0.9;
    }
  `;
  document.head.appendChild(st69);

  function hookV69() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app) { setTimeout(hookV69, 250); return; }

    function checkLockBeforeStart(gameId, mode) {
      const lm = (app.profile && app.profile.config && app.profile.config.lockedModes) || {};
      if (gameId && lm[gameId]) {
        app.showError('ERR_MODE_LOCKED', 'هذه اللعبة قيد الصيانة مؤقتاً من الإدارة.');
        return true;
      }
      if (mode === 'record' && lm.record) {
        app.showError('ERR_MODE_LOCKED', 'مسابقة كسر الرقم القياسي قيد الصيانة مؤقتاً من الإدارة.');
        return true;
      }
      if (mode === 'weekly' && lm.weekly) {
        app.showError('ERR_MODE_LOCKED', 'البطولة الأسبوعية قيد الصيانة مؤقتاً من الإدارة.');
        return true;
      }
      if ((mode === 'pvp' || mode === 'pvp_create' || mode === 'pvp_join') && lm.pvp) {
        app.showError('ERR_MODE_LOCKED', 'ساحة التحدي المباشر (PvP) قيد الصيانة مؤقتاً من الإدارة.');
        return true;
      }
      if (mode === 'events' && lm.events) {
        app.showError('ERR_MODE_LOCKED', 'أحداث التحدي قيد الصيانة مؤقتاً من الإدارة.');
        return true;
      }
      return false;
    }

    // 2) منع العدّ التنازلي (3..2..1) فوراً إذا كان النمط أو اللعبة مقفلاً من الإدارة
    if (typeof app.startFlow === 'function' && !app.__v69StartGuarded) {
      app.__v69StartGuarded = true;
      const origStartFlow = app.startFlow.bind(app);
      app.startFlow = function(gameId, mode, stakePts, pvpMatchId) {
        if (checkLockBeforeStart(gameId, mode)) return;
        return origStartFlow(gameId, mode, stakePts, pvpMatchId);
      };
    }

    if (typeof app.startRecordFlow === 'function' && !app.__v69RecGuarded) {
      app.__v69RecGuarded = true;
      const origRec = app.startRecordFlow.bind(app);
      app.startRecordFlow = function(gameId) {
        if (checkLockBeforeStart(gameId, 'record')) return;
        return origRec(gameId);
      };
    }

    if (typeof app.startWeeklyFlow === 'function' && !app.__v69WkGuarded) {
      app.__v69WkGuarded = true;
      const origWk = app.startWeeklyFlow.bind(app);
      app.startWeeklyFlow = function(gameId) {
        if (checkLockBeforeStart(gameId, 'weekly')) return;
        return origWk(gameId);
      };
    }

    // 3) إضافة شارة قفل صغيرة (🔒) على التبويبات المقفلة في الشريط السفلي
    function updateDockLockBadges() {
      const lm = (app.profile && app.profile.config && app.profile.config.lockedModes) || {};
      const map = {
        record_room: Boolean(lm.record || lm.tower_match),
        weekly: Boolean(lm.weekly),
        events: Boolean(lm.events),
        pvp: Boolean(lm.pvp)
      };
      document.querySelectorAll('#bottomDock .dock-btn').forEach((btn) => {
        const tab = btn.dataset.tab;
        if (!(tab in map)) return;
        btn.style.position = 'relative';
        let b = btn.querySelector('.dock-lock-badge69');
        if (map[tab]) {
          if (!b) {
            b = document.createElement('span');
            b.className = 'dock-lock-badge69';
            b.textContent = '🔒';
            btn.appendChild(b);
          }
          btn.style.opacity = '0.72';
        } else {
          if (b) b.remove();
          btn.style.opacity = '';
        }
      });
    }

    if (typeof app.syncProfile === 'function' && !app.__v69DockHooked) {
      app.__v69DockHooked = true;
      const origSync = app.syncProfile.bind(app);
      app.syncProfile = async function(...args) {
        const r = await origSync(...args);
        updateDockLockBadges();
        return r;
      };
    }
    setTimeout(updateDockLockBadges, 800);
  }

  hookV69();
})();

// --- Bridge Chunk ---
(function initMoaathV105PatchAndPushBridge() {
  const CURRENT_BUILD_CODE = 157;
  const FORGE_WORKER_URL = 'https://moaath-arena-forge-worker.moaathallii.workers.dev';

  // 1) منع ظهور نافذة التحديث الكاذبة القديمة (#96 v1.0.0 -> #104 v1.5.0) عند تثبيت Build #105
  // مع الإبقاء على عمل نافذة التحديث تلقائياً لأي إصدار مستقبلي حقيقي أعلى من #105 (مثل #106+)
  function suppressStaleUpdateModal105() {
    try {
      const nodes = document.querySelectorAll('div, section');
      for (const el of nodes) {
        if (!el || el.id === 'lobbyScreen' || el.id === 'loginScreen') continue;
        const st = window.getComputedStyle(el);
        if (st.position !== 'fixed') continue;
        const txt = (el.textContent || '').trim();
        if (!txt || txt.length > 900) continue;
        if (txt.includes('تحديث جديد لتطبيق أبراج السندان') && txt.includes('إصدارك الحالي')) {
          const availMatch = txt.match(/#(\d+)/);
          const availCode = availMatch ? parseInt(availMatch[1], 10) : 0;
          const isStaleLegacy = txt.includes('#96') || (availCode > 0 && availCode <= CURRENT_BUILD_CODE);
          if (isStaleLegacy) {
            el.style.display = 'none';
            el.setAttribute('data-v105-suppressed', '1');
          }
        }
      }
    } catch (_) {}
  }

  const mo105 = new MutationObserver(() => suppressStaleUpdateModal105());
  mo105.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(suppressStaleUpdateModal105, 300);
  setTimeout(suppressStaleUpdateModal105, 1200);
  setTimeout(suppressStaleUpdateModal105, 3000);

  // 2) تمرير هوية اللاعب للحدادة والأبراج تلقائياً فور جاهزية MoaathForgeHub
  function wireForgeAuth105() {
    const hub = window.MoaathForgeHub;
    if (!hub) return;
    if (typeof hub.setTokenProvider === 'function') {
      hub.setTokenProvider(async () => {
        if (window.firebase && window.firebase.auth && window.firebase.auth().currentUser) {
          return window.firebase.auth().currentUser.getIdToken();
        }
        return (window.ArenaApp && window.ArenaApp.token) || localStorage.getItem('arena_device_token') || '';
      });
    }
  }
  window.addEventListener('moaath:forge:ready', wireForgeAuth105);
  setTimeout(wireForgeAuth105, 1500);

  // 3) جسر الإشعارات الأصلي (FCM عبر Capacitor PushNotifications) للعمل حتى والتطبيق مغلق بالكامل
  const PushBridge105 = {
    initialized: false,
    fcmToken: localStorage.getItem('moaath_fcm_token') || '',

    async syncTokenToServer(fcmToken) {
      if (!fcmToken) return;
      this.fcmToken = fcmToken;
      try { localStorage.setItem('moaath_fcm_token', fcmToken); } catch (_) {}
      const authTok = (window.ArenaApp && window.ArenaApp.token) || localStorage.getItem('arena_device_token') || '';
      const deviceId = localStorage.getItem('arena_device_fp') || '';
      const phone = (window.ArenaApp && window.ArenaApp.profile && window.ArenaApp.profile.phone) || '';
      if (!authTok && !deviceId) return;
      try {
        await fetch(`${FORGE_WORKER_URL}/api/push/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': authTok ? `Bearer ${authTok}` : '',
            'X-Device-Id': deviceId
          },
          body: JSON.stringify({
            fcmToken,
            platform: 'android',
            appVersion: '4.1.1',
            buildCode: CURRENT_BUILD_CODE,
            phone,
            deviceId
          })
        });
      } catch (_) {}
    },

    async init() {
      if (this.initialized) return;
      const cap = window.Capacitor;
      const PushPlugin = cap && cap.Plugins && cap.Plugins.PushNotifications;
      if (!PushPlugin) return; // يعمل تلقائياً عند تضمين @capacitor/push-notifications و google-services.json
      this.initialized = true;

      try {
        // إنشاء قناة إشعارات عالية الأولوية على أندرويد لتظهر بالصوت والتنبيه حتى والشاشة مقفلة
        if (typeof PushPlugin.createChannel === 'function') {
          await PushPlugin.createChannel({
            id: 'moaath_arena_alerts',
            name: 'تنبيهات أبراج السندان',
            description: 'إشعارات الحدادة والأبراج وصندوق الـ 6 ساعات وتحديات PvP',
            importance: 5,
            visibility: 1,
            sound: 'default',
            vibration: true
          }).catch(() => {});
        }

        let perm = await PushPlugin.checkPermissions();
        if (perm && perm.receive === 'prompt') {
          perm = await PushPlugin.requestPermissions();
        }
        if (!perm || perm.receive !== 'granted') return;

        PushPlugin.addListener('registration', (tok) => {
          if (tok && tok.value) this.syncTokenToServer(tok.value);
        });

        PushPlugin.addListener('pushNotificationReceived', (notif) => {
          if (window.ArenaApp && typeof window.ArenaApp.toast === 'function') {
            const msg = [notif.title, notif.body].filter(Boolean).join(': ');
            if (msg) window.ArenaApp.toast('🔔 ' + msg);
          }
        });

        PushPlugin.addListener('pushNotificationActionPerformed', (action) => {
          const data = (action && action.notification && action.notification.data) || {};
          const target = data.openTab || data.route || '';
          if ((target === 'forge' || target === 'towers' || target === 'market' || target === 'blacksmith') && window.MoaathForgeHub) {
            window.MoaathForgeHub.open(target);
          } else if (target && window.ArenaApp && typeof window.ArenaApp.switchTab === 'function') {
            window.ArenaApp.switchTab(target);
          }
        });

        await PushPlugin.register();
      } catch (_) {}
    }
  };

  window.MoaathPushBridge105 = PushBridge105;

  // تفعيل الجسر بعد تحميل التطبيق وإعادة مزامنة رمز FCM بعد تسجيل الدخول
  window.addEventListener('DOMContentLoaded', () => setTimeout(() => PushBridge105.init(), 1200));
  if (document.readyState !== 'loading') setTimeout(() => PushBridge105.init(), 1200);

  const waitSync105 = setInterval(() => {
    if (window.ArenaApp && typeof window.ArenaApp.syncProfile === 'function' && !window.ArenaApp.__v105PushHooked) {
      window.ArenaApp.__v105PushHooked = true;
      const origSync105 = window.ArenaApp.syncProfile.bind(window.ArenaApp);
      window.ArenaApp.syncProfile = async function(...args) {
        const res = await origSync105(...args);
        if (PushBridge105.fcmToken) PushBridge105.syncTokenToServer(PushBridge105.fcmToken);
        return res;
      };
      clearInterval(waitSync105);
    }
  }, 600);
})();

// --- Bridge Chunk ---
(function initAnvilTowersV231() {
  const fmt = (n) => Number(n || 0).toLocaleString('en-US');

  function hookV231() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app) { setTimeout(hookV231, 200); return; }
    if (app.__v231Patched) return;
    app.__v231Patched = true;

    // 1) Keep Western digits on header wallet + fix silent background weekly refresh (no popup over rewards!)
    const origSync = typeof app.syncProfile === 'function' ? app.syncProfile.bind(app) : null;
    if (origSync) {
      app.syncProfile = async function(...args) {
        const res = await origSync(...args);
        if (this.profile) {
          const cEl = document.getElementById('coinsDisplay');
          if (cEl) cEl.textContent = fmt(this.profile.points);
          const hubEl = document.getElementById('hubCoinsVal');
          if (hubEl) hubEl.textContent = fmt(this.profile.points);
          const xpEl = document.getElementById('xpDisplay');
          if (xpEl) xpEl.textContent = fmt(this.profile.xp);
          const refEarn = document.getElementById('refEarnedSpan');
          if (refEarn) refEarn.textContent = `${fmt(this.profile.referralStats && this.profile.referralStats.totalEarnedPts)} سبيكة`;
          if (Array.isArray(this.profile.shopCatalog) && Array.isArray(window.ARENA_SHOP_ITEMS)) {
            const catMap = {};
            this.profile.shopCatalog.forEach((sc) => { if (sc && sc.id) catMap[sc.id] = sc; });
            window.ARENA_SHOP_ITEMS.forEach((it) => {
              const liveIt = catMap[it.id];
              if (liveIt && typeof liveIt.price === 'number') it.price = liveIt.price;
              if (liveIt && typeof liveIt.reqXp === 'number') it.reqXp = liveIt.reqXp;
            });
          }
        }
        return res;
      };
    }

    // Prevent background /weekly/status from triggering lock error modal over prize notifications
    app.loadWeeklyStatus = async function(explicitUserOpen = false) {
      const lm = (this.profile && ((this.profile.economy && this.profile.economy.lockedModes) || (this.profile.config && this.profile.config.lockedModes))) || {};
      if (lm.weekly && !explicitUserOpen) {
        return null;
      }
      if (!navigator.onLine) return null;
      try {
        const resp = await fetch(`${WORKER_URL}/weekly/status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token || ''}`,
            'X-Device-Id': localStorage.getItem('arena_device_fp') || ''
          },
          body: '{}'
        });
        const data = await resp.json().catch(() => null);
        if (!resp.ok || !data || !data.tournaments) {
          if (explicitUserOpen && data && data.message) {
            this.showError(data.code || 'ERR_WEEKLY', data.message);
          }
          return null;
        }
        this.weeklyData = data.tournaments;
        this.weeklyArchive = Array.isArray(data.weeklyArchive) ? data.weeklyArchive : [];
        if (typeof this.renderRoyalPodium === 'function') this.renderRoyalPodium();
        if (typeof this.renderWeekly === 'function') this.renderWeekly();

        const w = this.weeklyData[this.podiumGame || 'tower_match'];
        const strip = document.getElementById('liveCountdownStrip');
        if (strip && w) {
          if (w.status === 'settling') {
            strip.textContent = w.statusMessageAr || '⏳ انتهى وقت الدخول — نجهّز الجوائز لتوزيعها بشفافية...';
            strip.classList.remove('hidden');
          } else if (w.status === 'active') {
            const diff = Math.max(0, Number(w.endAt || 0) - Date.now());
            const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000);
            const otTxt = Number(w.overtimeExtensions || 0) > 0 ? ` • ⚡ وقت إضافي #${w.overtimeExtensions}` : '';
            strip.textContent = `⏳ ينتهي تحدي الأسبوع خلال: ${d}ي ${h}س • الوعاء: ${fmt(w.poolPts)} عملة${otTxt}`;
            strip.classList.remove('hidden');
          }
        }
        return data;
      } catch (_) {
        return null;
      }
    };

    // 2) Full Transparent Top-3 Sum Weekly Tournament Renderer (replaces stale 40% & single-run display!)
    app.renderWeekly = function() {
      const box = document.getElementById('weeklyContainer');
      if (!box || !this.weeklyData) return;
      const gId = this.weeklyGame || 'tower_match';
      const w = this.weeklyData[gId];
      if (!w) return;

      const fee = Number(w.entryFeePts || 5);
      const minRuns = Number(w.minQualifyingRuns || 3);
      const now = Date.now();
      const diff = Math.max(0, Number(w.endAt || 0) - now);
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const isSettling = w.status === 'settling';
      const isActive = w.status === 'active';
      const timeStr = isActive
        ? `ينتهي خلال: ${d}ي ${h}س ${m}د`
        : (isSettling ? '⏳ جاري تجهيز الجوائز...' : 'البطولة مغلقة حالياً');

      const top = Array.isArray(w.top7) ? w.top7 : [];
      const getAv = (cid) => (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
        ? window.ArenaVoice.getCharImgUrl(cid || 'buddy')
        : `./assets/chars/${cid || 'buddy'}.jpg`;

      const formatTop3Line = (r) => {
        const arr = Array.isArray(r.top3Scores) ? r.top3Scores : [];
        return arr.length ? arr.map((x) => fmt(x)).join(' + ') : fmt(r.bestScore);
      };

      const qualBadge = (r) => {
        if (r.qualified) {
          return `<span class="wk231-runs-chip ok">✓ مؤهّل (${Number(r.attempts || minRuns)} جولات)</span>`;
        }
        const rem = Math.max(1, Number(r.runsRemaining || (minRuns - Number(r.attempts || 0))));
        return `<span class="wk231-runs-chip wait">⏳ متبقّي ${rem} للتأهل</span>`;
      };

      const slotHtml = (idx, cls, medal) => {
        const r = top[idx];
        if (!r) {
          return `<div class="glb-slot68 ${cls}"><div style="font-size:1.1rem;">${medal}</div><div style="font-size:0.7rem;color:#64748b;padding:12px 0;">بانتظار البطل</div><div class="glb-prize68">🪙 ${fmt((w.rankPrizes && w.rankPrizes[idx]) || 0)}</div></div>`;
        }
        return `
          <div class="glb-slot68 ${cls}">
            <div style="font-size:1.12rem;">${medal}</div>
            <img class="glb-av68" src="${getAv(r.characterId)}" onerror="this.src='./assets/chars/hero_kael.webp'" alt="" />
            <div class="glb-name68">${r.displayName}</div>
            <div class="glb-score68">${fmt(r.bestScore)} نقطة</div>
            <div class="wk231-top3-mini">[${formatTop3Line(r)}]</div>
            ${qualBadge(r)}
            <div class="glb-prize68">${r.qualified ? `🪙 ${fmt(r.prizePts)} عملة` : '🔒 غير متأهل بعد'}</div>
          </div>
        `;
      };

      const restRows = top.slice(3).map((r) => `
        <div class="glb-row68 ${r.isMe ? 'me' : ''}">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span style="font-weight:900;color:#fde047;min-width:24px;">#${r.rank}</span>
            <img src="${getAv(r.characterId)}" onerror="this.src='./assets/chars/hero_kael.webp'" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:1px solid rgba(250,204,21,0.4);flex-shrink:0;" alt="" />
            <div style="min-width:0;">
              <div style="font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.displayName}</div>
              <div class="wk231-top3-mini">[${formatTop3Line(r)}] • ${r.qualified ? '✓ مؤهّل' : `⏳ متبقّي ${r.runsRemaining}`}</div>
            </div>
          </div>
          <div style="text-align:left;flex-shrink:0;">
            <b style="color:#7dd3fc;">${fmt(r.bestScore)}</b><br/>
            <small style="color:${r.qualified ? '#4ade80' : '#94a3b8'};font-weight:800;">${r.qualified ? `🪙 ${fmt(r.prizePts)}` : 'بانتظار التأهل'}</small>
          </div>
        </div>
      `).join('');

      const myTop3Arr = Array.isArray(w.myTop3) ? w.myTop3 : [];
      const myAtt = Number(w.myAttempts || 0);
      const myRem = Math.max(0, minRuns - myAtt);
      const myStatusHtml = myAtt > 0
        ? `<div class="my-rank-bar" style="margin:8px 0;">
             <div>
               <div>🏅 مركزك: <b>#${w.myRank || '-'}</b> • مجموع أفضل 3: <b style="color:#fde047;">${fmt(w.myBest)}</b></div>
               <div style="font-size:0.68rem;color:#94a3b8;">جولاتك: [${myTop3Arr.map((x) => fmt(x)).join(' + ')}] (${myAtt} محاولة)</div>
             </div>
             <span class="wk231-runs-chip ${w.myQualified ? 'ok' : 'wait'}">${w.myQualified ? '✓ مؤهّل للجوائز' : `⏳ متبقّي ${myRem}`}</span>
           </div>`
        : `<div class="my-rank-bar" style="margin:8px 0;"><span>لم تشارك بعد — أكمل <b>${minRuns} جولات</b> (${fee} عملة/جولة) للتأهل!</span></div>`;

      const overtimeHtml = Number(w.overtimeExtensions || 0) > 0
        ? `<div class="wk231-overtime-pill">⚡ وقت إضافي شفاف مفعّل (#${w.overtimeExtensions}/${w.maxOvertimeExtensions || 3}) — اشتعلت المنافسة على المراكز الثلاثة الأولى!</div>`
        : '';

      const actionAreaHtml = isSettling
        ? `<div class="wk231-settling-banner">${w.statusMessageAr || '⏳ انتهى وقت الدخول — نجهّز الجوائز لتوزيعها بشفافية خلال دقائق...'}</div>`
        : (isActive
          ? `<button class="btn btn-gold" onclick="ArenaApp.startFlow('${w.gameId}', 'weekly', ${fee})">🔥 دخول جولة البطولة (${fmt(fee)} سبيكة)</button>`
          : `<button class="btn btn-outline" disabled>البطولة مغلقة حالياً</button>`);

      const archList = (Array.isArray(w.recentHistory) && w.recentHistory.length)
        ? w.recentHistory
        : (Array.isArray(this.weeklyArchive) ? this.weeklyArchive.filter((a) => !a.gameId || a.gameId === gId) : []);

      const archiveHtml = archList.length ? `
        <div class="wk231-archive-box">
          <div style="font-size:0.78rem;font-weight:900;color:#cbd5e1;margin-bottom:6px;">📜 سجل البطولات السابقة (شفافية التوزيع)</div>
          ${archList.slice(0, 3).map((h) => {
            const top3W = h.top3 || (Array.isArray(h.winners) ? h.winners.slice(0, 3) : []);
            const dtStr = h.settledAt ? new Date(h.settledAt).toLocaleDateString('en-GB') : '';
            return `
              <div style="background:rgba(7,12,24,0.72);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:8px;margin-bottom:6px;font-size:0.72rem;">
                <div style="display:flex;justify-content:space-between;color:#94a3b8;margin-bottom:4px;">
                  <span>دورة ${dtStr}</span>
                  <span style="color:#4ade80;">الوعاء: 🪙 ${fmt(h.poolPts)}</span>
                </div>
                ${top3W.map((win) => `<div>${win.rank === 1 ? '👑' : (win.rank === 2 ? '🥈' : '🥉')} <b>${win.displayName}</b> — ${fmt(win.score)} نقطة (<b style="color:#fde047;">+${fmt(win.prize)}</b>)</div>`).join('')}
              </div>
            `;
          }).join('')}
        </div>
      ` : '';

      box.innerHTML = `
        <div style="text-align:right;">
          <div class="stat-row">
            <strong style="color:var(--gold-light);">🏆 ${w.title}</strong>
            <span style="color:#7dd3fc; font-size:0.76rem; font-weight:800;">${timeStr}</span>
          </div>
          ${overtimeHtml}
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 8px;">
            <span style="font-size:0.68rem;padding:3px 8px;border-radius:999px;background:#0b1120;border:1px solid #facc1566;color:#fde047;font-weight:800;">🏆 أفضل ${minRuns} جولات</span>
            <span style="font-size:0.68rem;padding:3px 8px;border-radius:999px;background:#0b1120;border:1px solid #22c55e66;color:#86efac;font-weight:800;">👁️ شفافية 100%</span>
            <span style="font-size:0.68rem;padding:3px 8px;border-radius:999px;background:#0b1120;border:1px solid #38bdf866;color:#7dd3fc;font-weight:800;">⏱️ ضد القنص +5د</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin:8px 0; text-align:center;">
            <div style="background:#070c18; border:1px solid rgba(212,175,55,0.35); border-radius:10px; padding:7px;"><div style="font-size:0.68rem; color:#94a3b8;">وعاء الجوائز (82%)</div><strong style="color:#facc15;">${fmt(w.poolPts)}</strong></div>
            <div style="background:#070c18; border:1px solid rgba(34,197,94,0.35); border-radius:10px; padding:7px;"><div style="font-size:0.68rem; color:#94a3b8;">المركز #1</div><strong style="color:#4ade80;">${fmt((w.rankPrizes && w.rankPrizes[0]) || 0)}</strong></div>
            <div style="background:#070c18; border:1px solid rgba(56,189,248,0.35); border-radius:10px; padding:7px;"><div style="font-size:0.68rem; color:#94a3b8;">رسم الجولة</div><strong style="color:#7dd3fc;">${fmt(fee)} سبيكة</strong></div>
          </div>
          ${actionAreaHtml}
          ${myStatusHtml}
          <div style="font-size:0.78rem;font-weight:900;color:#fde047;margin:10px 0 4px;display:flex;justify-content:space-between;align-items:center;">
            <span>👑 منصة الأبطال (مجموع أفضل 3 جولات)</span>
            <span style="font-size:0.66rem;color:#4ade80;">● شفافية 100%</span>
          </div>
          ${top.length ? `
            <div class="glb-podium68">
              ${slotHtml(1, 'silver', '🥈 #2')}
              ${slotHtml(0, 'gold', '👑 #1')}
              ${slotHtml(2, 'bronze', '🥉 #3')}
            </div>
            ${restRows}
          ` : '<p style="font-size:0.8rem;color:var(--silver);padding:12px;text-align:center;">كن أول من يسجل 3 جولات هذا الأسبوع ويتصدر المنصة!</p>'}
          ${archiveHtml}
          ${(top.length < 3 && window.AnvilJourneyV410) ? window.AnvilJourneyV410.renderGuardianTrialsHtml() : ''}
        </div>
      `;
      if (top.length < 3 && window.AnvilJourneyV410) window.AnvilJourneyV410.bindGuardianTrialButtons(box);
    };

    // Also update Home Royal Podium with Top-3 Sum clarity & Western digits
    const origPodium = typeof app.renderRoyalPodium === 'function' ? app.renderRoyalPodium.bind(app) : null;
    if (origPodium) {
      app.renderRoyalPodium = function() {
        origPodium();
        const w = this.weeklyData && this.weeklyData[this.podiumGame || 'tower_match'];
        if (!w) return;
        const pBadge = document.getElementById('podiumPoolBadge');
        if (pBadge) pBadge.textContent = `الوعاء: ${fmt(w.poolPts)} سبيكة • أفضل 3 جولات`;
        const myBar = document.getElementById('podiumMyRank');
        if (myBar && w.myAttempts > 0) {
          const rem = Math.max(0, Number(w.minQualifyingRuns || 3) - Number(w.myAttempts || 0));
          myBar.innerHTML = `<span>🏅 مركزك: <b>#${w.myRank || '-'}</b> (مجموع 3: <b>${fmt(w.myBest)}</b>)</span><span style="color:${w.myQualified ? '#4ade80' : '#fde047'};">${w.myQualified ? '✓ مؤهّل' : `⏳ متبقّي ${rem} للتأهل`}</span>`;
        }
      };
    }

    // 3) Update startWeeklyFlow default fee to 5 coins
    app.startWeeklyFlow = function(gameId) {
      const lm = (this.profile && ((this.profile.economy && this.profile.economy.lockedModes) || (this.profile.config && this.profile.config.lockedModes))) || {};
      if (lm.weekly) {
        this.showError('ERR_MODE_LOCKED', 'البطولة الأسبوعية مغلقة مؤقتاً من الإدارة.');
        return;
      }
      const w = this.weeklyData && this.weeklyData[gameId];
      if (w && w.status === 'settling') {
        this.showError('ERR_WEEKLY_SETTLING', w.statusMessageAr || '⏳ انتهى وقت الدخول — نجهّز الجوائز لتوزيعها بشفافية خلال دقائق!');
        return;
      }
      const fee = Number((w && w.entryFeePts) || (this.profile && this.profile.config && this.profile.config.weeklyEntryCostPts) || 15);
      const myIngots = Math.floor(Number((this.profile && this.profile.points) || 0));
      if (myIngots < fee) {
        this.toast(`⚠️ رصيدك (${myIngots} سبيكة) غير كافٍ لدخول الأسبوعية (المطلوب ${fee} سبيكة) — اشحن رصيدك أولاً!`, true);
        if (typeof this.openTopupVault === 'function') this.openTopupVault();
        return;
      }
      return this.startFlow(gameId, 'weekly', fee);
    };

    // 4) Show Bonus Shop Balance & 1x Deposit Wager Progress inside Withdraw Vault
    const origOpenWithdraw = typeof app.openWithdrawVault === 'function' ? app.openWithdrawVault.bind(app) : null;
    if (origOpenWithdraw) {
      app.openWithdrawVault = function() {
        origOpenWithdraw();
        const p = this.profile || {};
        const bonusPts = Math.max(0, Math.floor(Number(p.bonusPoints || 0)));
        const reqWager = Math.max(0, Math.ceil(Number(p.requiredWagerPts || 0)));
        const modal = document.getElementById('withdrawVaultModal');
        const box = modal && modal.querySelector('.vault-modal-box');
        if (!box) return;

        let infoEl = document.getElementById('wvV231WagerInfo');
        if (!infoEl) {
          infoEl = document.createElement('div');
          infoEl.id = 'wvV231WagerInfo';
          infoEl.className = 'wk231-wager-box';
          const balCard = box.querySelector('#wvBalCoins') && box.querySelector('#wvBalCoins').closest('div[style*="margin-bottom"]');
          if (balCard && balCard.parentNode) balCard.parentNode.insertBefore(infoEl, balCard.nextSibling);
          else box.insertBefore(infoEl, box.firstChild);
        }
        if (bonusPts > 0 || reqWager > 0) {
          infoEl.classList.remove('hidden');
          infoEl.innerHTML = [
            bonusPts > 0 ? `🎁 <b>رصيد متجر غير قابل للسحب:</b> ${fmt(bonusPts)} جمر (يُستخدم تلقائياً في المتجر).` : '',
            reqWager > 0 ? `🛡️ <b>شرط التدوير (×1 للرصيد المشحون):</b> متبقّي لعب بـ <b style="color:#fca5a5;">${fmt(reqWager)} سبيكة</b> قبل فتح السحب.` : '✅ <b>شرط التدوير مكتمل:</b> يمكنك السحب بحرية الآن.'
          ].filter(Boolean).join('<br/>');
        } else {
          infoEl.classList.add('hidden');
        }
      };
    }

    // 5) v2.3.2 Instant 0ms PvP Cache + Single Clean Unified Renderer (eliminates empty skel-card forever!)
    app._pvpCache232 = null;
    app.refreshPvpBadge = async function() {
      try {
        const res = await this.api('/pvp/list');
        if (res && Array.isArray(res.matches)) {
          this._pvpCache232 = res.matches;
          const b = document.getElementById('pvpCountBadge');
          if (b) {
            b.textContent = fmt(res.matches.length);
            b.classList.toggle('hidden', res.matches.length === 0);
          }
        }
      } catch (_) {}
    };

    app._renderPvpCards232 = function(matches) {
      const box = document.getElementById('pvpListContainer');
      if (!box) return;
      const curF = this.pvpStakeFilter || 'all';
      const filterHtml = `
        <div class="filter-row" style="margin-bottom:8px;">
          <button type="button" class="filter-pill ${curF === 'all' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('all')">الكل</button>
          <button type="button" class="filter-pill ${curF === 'low' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('low')">≤ 50</button>
          <button type="button" class="filter-pill ${curF === 'mid' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('mid')">50–200</button>
          <button type="button" class="filter-pill ${curF === 'high' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('high')">+200</button>
        </div>
      `;
      if (!Array.isArray(matches) || matches.length === 0) {
        const trialsHtml = (window.AnvilJourneyV410 && window.AnvilJourneyV410.renderGuardianTrialsHtml) ? window.AnvilJourneyV410.renderGuardianTrialsHtml() : '';
        box.innerHTML = filterHtml + '<div style="text-align:center; padding:10px; color:#94a3b8; font-size:0.8rem;">لا توجد تحديات لاعبين مفتوحة حالياً — انشر تحديك أو واجه حراس السندان فوراً!</div>' + trialsHtml;
        if (window.AnvilJourneyV410) window.AnvilJourneyV410.bindGuardianTrialButtons(box);
        return;
      }
      const filtered = matches.filter((m) => {
        const s = Number(m.stakePts || 0);
        if (curF === 'low') return s <= 50;
        if (curF === 'mid') return s > 50 && s <= 200;
        if (curF === 'high') return s > 200;
        return true;
      });
      const allPres = [...((this.profile && this.profile.pvpDefenseCatalog) || []), ...((this.profile && this.profile.pvpStreakCatalog) || [])];
      box.innerHTML = filterHtml + `
        <div style="display:flex; justify-content:space-between; font-size:0.74rem; color:#fde047; font-weight:900; margin-bottom:8px;">
          <span>🎯 مطلوبون للعدالة (${fmt(filtered.length)})</span>
          <span style="color:#4ade80;">🟢 الساحة نشطة الآن</span>
        </div>
        ${filtered.length === 0 ? '<div style="text-align:center;color:#94a3b8;padding:10px;">لا توجد تحديات ضمن هذا النطاق المالي.</div>' : filtered.map((m) => {
          const stakeN = Number(m.stakePts || 0);
          const bountyN = Number(m.bountyPts || 0);
          const winReward = Math.floor(stakeN * 2 * 0.90) + bountyN;
          const isHot = bountyN > 0 || Number(m.defensesCount || 0) >= 3;
          const avUrl = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(m.creatorCharId || 'buddy') : './assets/chars/hero_kael.webp';
          const presObj = m.creatorPrestigeId ? allPres.find((x) => x.id === m.creatorPrestigeId) : null;
          const presImg = presObj && presObj.file ? `<img src="${presObj.file}" class="prestige-mini-ico fx-pr-${presObj.rarity || 'rare'}" title="${presObj.name}" onerror="this.style.display='none'" />` : '';
          const safeName = String(m.creatorName || '').replace(/'/g, '');
          let actionHtml = '';
          if (m.isMine) {
            actionHtml = m.inBattle
              ? `<div class="in-battle-pill" style="margin-top:8px;">⚔️ في منافسة حالياً</div>`
              : `<button class="btn btn-outline btn-sm" style="border-color:#f43f5e;color:#fda4af;margin-top:8px;" onclick="ArenaApp.confirmCancelPvp('${m.matchId}', ${stakeN})">🚫 إلغاء التحدي (استرداد 50% = ${fmt(Math.floor(stakeN * 0.5))} عملة)</button>`;
          } else if (m.inBattle) {
            actionHtml = `<div class="in-battle-pill" style="margin-top:8px;">⚔️ في منافسة حالياً — انتظر انتهاء الجولة</div>`;
          } else {
            actionHtml = `
              <div style="display:flex; gap:6px; margin-top:8px;">
                <button class="btn btn-gold btn-sm" style="flex:1; margin:0;" onclick="ArenaApp._pvpActiveOpponent={ name:'${safeName}', charId:'${m.creatorCharId || 'buddy'}', stakePts:${stakeN} }; ArenaApp.startFlow('${m.gameId}', 'pvp_join', ${stakeN}, '${m.matchId}')">⚔️ اقبل (${fmt(stakeN)} ← اربح ${fmt(winReward)})</button>
                <button class="btn btn-outline btn-sm" style="width:auto; margin:0; padding:6px 10px;" title="إرسال استفزاز" onclick="ArenaApp.sendQuickPvpTaunt('${m.creatorPhone || ''}')">😏</button>
              </div>`;
          }
          return `
            <div class="bounty-card ${isHot ? 'hot' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <div style="display:flex; align-items:center; gap:8px; cursor:pointer;" onclick="ArenaApp.openOpponentProfile('${safeName}','${m.creatorCharId || 'buddy'}',${Number(m.defensesCount || 0)},${bountyN})">
                  <img src="${avUrl}" class="pvp-challenger-av" onerror="this.src='./assets/chars/hero_kael.webp'" />
                  <div>
                    <strong style="color:#fff; font-size:0.9rem;">${presImg}${m.creatorName} ${m.isMine ? '<small style="color:#4ade80;">(تحديك)</small>' : ''}</strong>
                    <div style="font-size:0.72rem; color:#94a3b8; margin-top:2px;">قيمة التحدي: <b style="color:#fde047;">${fmt(stakeN)} عملة</b></div>
                  </div>
                </div>
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                  <span class="skull-pill">💀 ${fmt(m.defensesCount || 0)} ضحايا</span>
                  ${bountyN > 0 ? `<span class="bounty-pill">🎯 صيد +${fmt(bountyN)}</span>` : ''}
                </div>
              </div>
              ${actionHtml}
            </div>
          `;
        }).join('')}
      `;
    };

    app.loadPvpList = async function() {
      const box = document.getElementById('pvpListContainer');
      if (!box) return;
      if (Array.isArray(this._pvpCache232)) {
        this._renderPvpCards232(this._pvpCache232);
      } else {
        box.innerHTML = '<div style="text-align:center;padding:12px;color:#7dd3fc;font-size:0.8rem;">⏳ جاري تحميل تحديات الساحة...</div>';
      }
      try {
        const res = await Promise.race([
          this.api('/pvp/list'),
          new Promise((resolve) => setTimeout(() => resolve(null), 4500))
        ]);
        if (res && Array.isArray(res.matches)) {
          this._pvpCache232 = res.matches;
          this._renderPvpCards232(res.matches);
          const b = document.getElementById('pvpCountBadge');
          if (b) {
            b.textContent = fmt(res.matches.length);
            b.classList.toggle('hidden', res.matches.length === 0);
          }
        } else if (!Array.isArray(this._pvpCache232)) {
          this._renderPvpCards232([]);
        }
      } catch (_) {
        if (!Array.isArray(this._pvpCache232)) this._renderPvpCards232([]);
      }
    };

    // 6) v2.3.2 Voice Anti-Spam Guard (25s cooldown per cue to stop repeated cut-off clips)
    if (window.ArenaVoice && typeof window.ArenaVoice.speak === 'function' && !window.ArenaVoice.__v232Guarded) {
      window.ArenaVoice.__v232Guarded = true;
      const origSpeak = window.ArenaVoice.speak.bind(window.ArenaVoice);
      const lastCueAt = {};
      window.ArenaVoice.speak = function(characterId, cue = 'welcome', customText = '') {
        const k = `${characterId || 'buddy'}__${cue || 'welcome'}`;
        const nowTs = Date.now();
        if (cue === 'start' && (nowTs - (lastCueAt[k] || 0)) < 25000) return Promise.resolve();
        lastCueAt[k] = nowTs;
        return origSpeak(characterId, cue, customText);
      };
    }

    // Also pass explicitUserOpen=true when clicking the Weekly tab directly
    const origSwitch = typeof app.switchTab === 'function' ? app.switchTab.bind(app) : null;
    if (origSwitch) {
      app.switchTab = function(tab) {
        const out = origSwitch(tab);
        if (tab === 'weekly') {
          this.loadWeeklyStatus(true);
        }
        return out;
      };
    }
  }

  setInterval(() => {
    const ov = document.getElementById('moaathTowerOverlay');
    if (!ov || ov.style.display === 'none') return;
    ['tmScorePill', 'tmTimerLabel', 'tmHpText', 'tmBossAtkTxt94', 'tmSkillTxt'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && /[٠-٩]/.test(el.textContent || '')) {
        el.textContent = el.textContent.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
      }
    });
  }, 450);

  hookV231();
  window.addEventListener('DOMContentLoaded', () => setTimeout(hookV231, 400));
})();
