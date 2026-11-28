/**
 * Moaath Arena World — Magic Skill Book, Illustrated Tomes, Parchment Pages & Grand Market UI (v59 Phase 2)
 * المسار في GitHub: js/skill_book_ui.js
 * المرحلة 2:
 * - رسم أغلفة كتب المهارات الـ 15 بتصميم SVG فني مخصص لكل مهارة وندرة
 * - تصميم بطاقات الصفحات كرقاع سحرية متدرجة (10 أختام تقدمية لكل كتاب)
 * - تنسيق نافذة كتاب المهارات وصندوق الفتح وسوق اللاعبين (عمولة 2%) بأسلوب فاخر ومتجاوب للجوال
 */
(function initSkillBookStandaloneV59() {
  function bootSkillBookV59() {
    const _app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!_app) {
      setTimeout(bootSkillBookV59, 200);
      return;
    }
    if (window.__SKILL_BOOK_V59_LOADED__) return;
    window.__SKILL_BOOK_V59_LOADED__ = true;

    const ArenaApp = _app;

    const SKILLS_59 = [
      { id: 'sk_wind_slash',       name: 'ضربة الريح',      rarity: 'common',    icon: '🌪️', color: '#2dd4bf', g1: '#0f766e', g2: '#134e4a', emblem: 'wind',    desc: 'تفجير صف أفقي واحد لفتح الرقعة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_fire_burst',       name: 'ضربة النار',      rarity: 'common',    icon: '🔥', color: '#fb923c', g1: '#9a3412', g2: '#431407', emblem: 'flame',   desc: 'تفجير مربع 3×3 في منتصف الرقعة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_ice_lance',        name: 'رمح الجليد',      rarity: 'common',    icon: '❄️', color: '#38bdf8', g1: '#075985', g2: '#0c4a6e', emblem: 'frost',   desc: 'تفجير عمود رأسي وفك تجميد حجرين (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_earth_quake',      name: 'رجفة الأرض',      rarity: 'common',    icon: '🪨', color: '#d97706', g1: '#78350f', g2: '#451a03', emblem: 'earth',   desc: 'كسر الأقفال عن 3 أحجار مقفلة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_spark_bolt',       name: 'شرارة البرق',     rarity: 'common',    icon: '⚡', color: '#facc15', g1: '#854d0e', g2: '#422006', emblem: 'bolt',    desc: 'تدمير 4 أحجار متفرقة لفتح مسار سقوط (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_order_pulse',      name: 'نبضة الترتيب',    rarity: 'common',    icon: '🧭', color: '#eab308', g1: '#713f12', g2: '#3f2305', emblem: 'compass', desc: 'إعادة ترتيب ذكية لتهيئة مطابقة قوية (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_flame_cross',      name: 'صليب اللهب',      rarity: 'rare',      icon: '⚔️', color: '#ef4444', g1: '#991b1b', g2: '#450a0a', emblem: 'cross',   desc: 'تفجير تقاطع + (9 مكعبات) وفك أقفالها (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_frost_nova',       name: 'عاصفة الصقيع',    rarity: 'rare',      icon: '💠', color: '#22d3ee', g1: '#155e75', g2: '#083344', emblem: 'nova',    desc: 'إزالة التجميد في 3×3 وإبراز أفضل مطابقة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_shadow_veil',      name: 'عباءة الظل',      rarity: 'rare',      icon: '🌑', color: '#9333ea', g1: '#581c87', g2: '#2e1065', emblem: 'shadow',  desc: 'صد هجمة التشتيت القادمة من الزعيم أو الحارس (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_storm_chain',      name: 'سلسلة العاصفة',   rarity: 'rare',      icon: '⛈️', color: '#60a5fa', g1: '#1e40af', g2: '#172554', emblem: 'storm',   desc: 'صاعقة ترتد بين 6 أحجار لفتح مسار نظيف (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_phoenix_wing',     name: 'جناح العنقاء',    rarity: 'epic',      icon: '🦅', color: '#f97316', g1: '#9a3412', g2: '#3b0764', emblem: 'phoenix', desc: 'مسح قطري X من 9 مكعبات + حماية الكومبو لحركة (بلا نقاط إضافية)' },
      { id: 'sk_crystal_prism',    name: 'منشور الكريستال', rarity: 'epic',      icon: '💎', color: '#a855f7', g1: '#6b21a8', g2: '#1e1b4b', emblem: 'prism',   desc: 'فك أقفال 3 أحجار ومواءمة لونها (بلا نقاط إضافية)' },
      { id: 'sk_titan_seal',       name: 'ختم الجبابرة',    rarity: 'epic',      icon: '🛡️', color: '#f59e0b', g1: '#92400e', g2: '#1c1917', emblem: 'titan',   desc: 'تدمير 3×3 + إلغاء تشويش الحارس في الطابق (بلا نقاط إضافية)' },
      { id: 'sk_galaxy_rift',      name: 'صدع المجرة',      rarity: 'legendary', icon: '🌌', color: '#c084fc', g1: '#4c1d95', g2: '#090d16', emblem: 'galaxy',  desc: 'مسح 11 مكعباً بنمط نجمة كونية + فك الأقفال وحماية الكومبو' },
      { id: 'sk_emperor_judgment', name: 'حكم الإمبراطور',  rarity: 'legendary', icon: '👑', color: '#fde047', g1: '#854d0e', g2: '#1e1b4b', emblem: 'emperor', desc: 'إنزال 3 سيوف ضوئية ملكية تمسح 11 مكعباً + صد تشتيت الحارس' }
    ];

    const RARITY_LABELS = {
      common:    { ar: 'عادية',    bg: 'rgba(148,163,184,0.18)', bd: '#94a3b8', trim: '#cbd5e1', glow: 'rgba(148,163,184,0.42)' },
      rare:      { ar: 'نادرة',    bg: 'rgba(56,189,248,0.18)',  bd: '#38bdf8', trim: '#7dd3fc', glow: 'rgba(56,189,248,0.62)' },
      epic:      { ar: 'ملحمية',   bg: 'rgba(168,85,247,0.22)',  bd: '#a855f7', trim: '#d8b4fe', glow: 'rgba(168,85,247,0.75)' },
      legendary: { ar: 'أسطورية',  bg: 'rgba(250,204,21,0.24)',  bd: '#facc15', trim: '#fef08a', glow: 'rgba(250,204,21,0.92)' }
    };

    // مولد رسم SVG فني لغلاف الكتاب السحري
    function renderTomeCoverSvg(skill, isUnlocked) {
      const rl = RARITY_LABELS[skill.rarity] || RARITY_LABELS.common;
      const uid = `tome_${skill.id}`;
      const lockBadge = isUnlocked
        ? `<circle cx="52" cy="14" r="5" fill="#22c55e" stroke="#fef08a" stroke-width="1.2"/>`
        : `<circle cx="52" cy="14" r="5" fill="#0f172a" stroke="${rl.bd}" stroke-width="1.2"/>`;
      return `
        <svg viewBox="0 0 68 84" width="62" height="76" style="flex:0 0 62px;filter:drop-shadow(0 4px 10px ${rl.glow});" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}_bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${skill.g1}"/>
              <stop offset="100%" stop-color="${skill.g2}"/>
            </linearGradient>
            <linearGradient id="${uid}_gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${rl.trim}"/>
              <stop offset="100%" stop-color="${rl.bd}"/>
            </linearGradient>
          </defs>
          <!-- حافة الصفحات الورقية -->
          <rect x="8" y="6" width="54" height="72" rx="7" fill="#fef3c7" opacity="0.9"/>
          <rect x="6" y="5" width="54" height="72" rx="7" fill="#fde68a" opacity="0.75"/>
          <!-- غلاف الكتاب -->
          <rect x="4" y="4" width="54" height="72" rx="7" fill="url(#${uid}_bg)" stroke="url(#${uid}_gold)" stroke-width="2.2"/>
          <!-- كعب الكتاب -->
          <rect x="4" y="4" width="9" height="72" rx="3" fill="rgba(0,0,0,0.38)"/>
          <line x1="13" y1="5" x2="13" y2="75" stroke="url(#${uid}_gold)" stroke-width="1.3"/>
          <!-- زوايا زخرفية -->
          <path d="M16 9 H24 M16 9 V17" stroke="url(#${uid}_gold)" stroke-width="1.4" fill="none"/>
          <path d="M53 9 H45 M53 9 V17" stroke="url(#${uid}_gold)" stroke-width="1.4" fill="none"/>
          <path d="M16 71 H24 M16 71 V63" stroke="url(#${uid}_gold)" stroke-width="1.4" fill="none"/>
          <path d="M53 71 H45 M53 71 V63" stroke="url(#${uid}_gold)" stroke-width="1.4" fill="none"/>
          <!-- الدائرة السحرية الوسطى -->
          <circle cx="34" cy="40" r="15" fill="rgba(2,6,23,0.45)" stroke="url(#${uid}_gold)" stroke-width="1.5"/>
          <circle cx="34" cy="40" r="11.5" fill="none" stroke="${skill.color}" stroke-width="0.9" stroke-dasharray="2.5 2"/>
          <text x="34" y="45" text-anchor="middle" font-size="16">${skill.icon}</text>
          ${lockBadge}
        </svg>
      `;
    }

    // مولد رسم SVG لرقعة الصفحة السحرية (Parchment Page)
    function renderPageScrollSvg(skill) {
      const rl = RARITY_LABELS[skill.rarity] || RARITY_LABELS.common;
      return `
        <svg viewBox="0 0 54 64" width="46" height="54" style="flex:0 0 46px;filter:drop-shadow(0 3px 8px ${rl.glow});" aria-hidden="true">
          <rect x="6" y="4" width="42" height="56" rx="5" fill="#fef3c7" stroke="${rl.bd}" stroke-width="2"/>
          <path d="M36 4 L48 16 H36 Z" fill="#fde68a" stroke="${rl.bd}" stroke-width="1.2"/>
          <line x1="12" y1="16" x2="31" y2="16" stroke="#b45309" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
          <circle cx="27" cy="34" r="11" fill="${skill.g2}" stroke="${rl.bd}" stroke-width="1.5"/>
          <text x="27" y="38.5" text-anchor="middle" font-size="13">${skill.icon}</text>
          <line x1="13" y1="51" x2="41" y2="51" stroke="#92400e" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>
        </svg>
      `;
    }

    if (!document.getElementById('skillBookV59Styles')) {
      const st = document.createElement('style');
      st.id = 'skillBookV59Styles';
      st.textContent = `
        #skillBookModal50 {
          position: fixed; inset: 0; z-index: 985;
          background: radial-gradient(circle at top, rgba(30,27,75,0.94), rgba(2,6,23,0.96));
          display: none; align-items: center; justify-content: center; padding: 10px;
          backdrop-filter: blur(8px);
        }
        #skillBookModal50.open50 { display: flex; }
        .sb-panel50 {
          width: 100%; max-width: 500px; max-height: 90vh; overflow-y: auto;
          background: linear-gradient(180deg, #0c1326 0%, #090e1d 100%);
          border: 1.5px solid rgba(250,204,21,0.55);
          border-radius: 20px; padding: 14px; color: #f1f5f9;
          box-shadow: 0 22px 55px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.08);
        }
        .sb-header59 {
          display: flex; justify-content: space-between; align-items: center; gap: 8px;
          padding-bottom: 10px; border-bottom: 1px solid rgba(250,204,21,0.2);
        }
        .sb-wallet-pill59 {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 999px;
          background: rgba(250,204,21,0.14); border: 1px solid rgba(250,204,21,0.45);
          color: #fde047; font-size: 0.74rem; font-weight: 900;
        }
        .sb-tabs50 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 10px 0; }
        .sb-tab50 {
          padding: 9px 6px; border-radius: 12px; border: 1px solid rgba(148,163,184,0.25);
          background: rgba(15,23,42,0.9); color: #cbd5e1; font-size: 0.74rem; font-weight: 800; cursor: pointer;
          transition: transform 0.14s, background 0.18s;
        }
        .sb-tab50:active { transform: scale(0.97); }
        .sb-tab50.active {
          background: linear-gradient(135deg, #facc15, #d97706);
          color: #0f172a; border-color: #fef08a; font-weight: 900;
          box-shadow: 0 4px 14px rgba(245,158,11,0.38);
        }
        .sb-filters56 { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 8px; }
        .sb-fbtn56 {
          flex: 0 0 auto; padding: 5px 11px; border-radius: 999px; font-size: 0.68rem; font-weight: 800;
          border: 1px solid rgba(148,163,184,0.28); background: rgba(15,23,42,0.88); color: #cbd5e1; cursor: pointer;
        }
        .sb-fbtn56.active { background: rgba(250,204,21,0.22); border-color: #facc15; color: #fde047; }
        .tome-card59 {
          background: linear-gradient(145deg, rgba(15,23,42,0.95), rgba(30,27,75,0.52));
          border-radius: 16px; padding: 11px; margin-bottom: 10px;
          border: 1.2px solid rgba(148,163,184,0.26);
          box-shadow: 0 6px 18px rgba(0,0,0,0.35);
        }
        .tome-top59 { display: flex; align-items: center; gap: 11px; }
        .page-runes59 {
          display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px;
          margin: 8px 0;
        }
        .rune-slot59 {
          height: 7px; border-radius: 3px;
          background: rgba(148,163,184,0.18);
          border: 1px solid rgba(148,163,184,0.2);
        }
        .rune-slot59.filled {
          box-shadow: 0 0 6px currentColor;
        }
        .market-card59 {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          background: linear-gradient(145deg, rgba(15,23,42,0.94), rgba(23,37,84,0.65));
          border-radius: 15px; padding: 10px; margin-bottom: 8px;
          border: 1.2px solid rgba(148,163,184,0.28);
        }
        #inGameSkillBtn50 {
          position: fixed; bottom: 58px; right: 12px; z-index: 945;
          padding: 8px 13px; border-radius: 14px; border: 1.5px solid #facc15;
          background: linear-gradient(135deg, #4c1d95, #1e1b4b); color: #fef08a;
          font-size: 0.74rem; font-weight: 900; cursor: pointer;
          box-shadow: 0 4px 16px rgba(124,58,237,0.55);
        }
        #inGameSkillBtn50:disabled { opacity: 0.52; cursor: not-allowed; }
        @keyframes chestPop56 {
          0%   { opacity: 0; transform: scale(0.52) rotate(-6deg); }
          48%  { opacity: 1; transform: scale(1.06) rotate(2deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        #chestRevealOverlay56 {
          position: fixed; inset: 0; z-index: 995; background: rgba(2,6,23,0.88);
          display: none; align-items: center; justify-content: center; padding: 18px;
          backdrop-filter: blur(7px);
        }
        #chestRevealOverlay56.open56 { display: flex; }
        .cr-box56 {
          width: 100%; max-width: 350px; border-radius: 22px; padding: 20px 16px;
          background: linear-gradient(160deg, #0f172a, #1e1b4b);
          text-align: center; color: #f8fafc; animation: chestPop56 0.42s cubic-bezier(0.22,1,0.36,1);
        }
        @keyframes skillWave56 {
          0%   { opacity: 0.95; transform: translate(-50%,-50%) scale(0.3); }
          100% { opacity: 0; transform: translate(-50%,-50%) scale(1.65); }
        }
        #skillFxOverlay56 {
          position: fixed; left: 50%; top: 52%; width: 280px; height: 280px;
          border-radius: 50%; pointer-events: none; z-index: 958; display: none;
        }
        #skillFxOverlay56.fire56 {
          display: block; animation: skillWave56 0.52s cubic-bezier(0.22,1,0.36,1) forwards;
        }
      `;
      document.head.appendChild(st);
    }

    let modal = document.getElementById('skillBookModal50');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'skillBookModal50';
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="sb-panel50">
        <div class="sb-header59">
          <div>
            <strong style="color:#fde047;font-size:1rem;display:block;">📖 مكتبة المهارات السحرية</strong>
            <span style="font-size:0.68rem;color:#94a3b8;">15 كتاباً • 10 صفحات لكل كتاب • سوق اللاعبين (2%)</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="sb-wallet-pill59" id="sbWalletPts59">🪙 0</span>
            <button type="button" id="closeSkillBook50" style="background:#ef4444;color:#fff;border:none;border-radius:10px;padding:6px 11px;font-weight:900;font-size:0.75rem;cursor:pointer;">✕</button>
          </div>
        </div>
        <div class="sb-tabs50">
          <button type="button" class="sb-tab50 active" data-sbtab="book">📚 الكتب (15)</button>
          <button type="button" class="sb-tab50" data-sbtab="chest">🎁 الصندوق والصهر</button>
          <button type="button" class="sb-tab50" data-sbtab="market">🏛️ سوق الصفحات</button>
        </div>
        <div id="sbContent50"></div>
      </div>
    `;

    let revealOv = document.getElementById('chestRevealOverlay56');
    if (!revealOv) {
      revealOv = document.createElement('div');
      revealOv.id = 'chestRevealOverlay56';
      document.body.appendChild(revealOv);
    }
    revealOv.innerHTML = `
      <div class="cr-box56" id="crBox56">
        <div id="crRarity56" style="display:inline-block;padding:3px 12px;border-radius:999px;font-size:0.72rem;font-weight:900;margin-bottom:8px;"></div>
        <div id="crArt56" style="display:flex;justify-content:center;margin:8px 0;"></div>
        <div id="crName56" style="font-size:1.1rem;font-weight:900;margin-bottom:4px;"></div>
        <div id="crDesc56" style="font-size:0.78rem;color:#cbd5e1;margin-bottom:14px;"></div>
        <button type="button" id="crCloseBtn56" style="width:100%;padding:10px;border:none;border-radius:12px;background:linear-gradient(135deg,#facc15,#d97706);color:#0f172a;font-weight:900;font-size:0.84rem;cursor:pointer;">✨ حفظ في المكتبة</button>
      </div>
    `;
    document.getElementById('crCloseBtn56').onclick = () => revealOv.classList.remove('open56');
    revealOv.onclick = (e) => { if (e.target === revealOv) revealOv.classList.remove('open56'); };

    let fxOv = document.getElementById('skillFxOverlay56');
    if (!fxOv) {
      fxOv = document.createElement('div');
      fxOv.id = 'skillFxOverlay56';
      document.body.appendChild(fxOv);
    }

    let activeSbTab = 'book';
    let bookFilter = 'all';
    let marketFilter = 'all';
    let marketListings59 = [];

    function getSkillState() {
      const p = ArenaApp.profile || {};
      return {
        points: Number(p.points || 0),
        pages: p.skillPages || {},
        unlocked: p.unlockedSkills || {},
        equipped: p.equippedSkillId || '',
        cfg: p.skillConfig || {
          skillChestPrice: 35,
          marketTaxRate: 0.02,
          skillMarketBounds: {
            common: { min: 5, max: 20 }, rare: { min: 25, max: 65 },
            epic: { min: 75, max: 160 }, legendary: { min: 200, max: 500 }
          }
        }
      };
    }

    function syncHomeBookSummary59() {
      const btn = document.getElementById('magicSkillBookBtn50');
      const stData = getSkillState();
      const wPill = document.getElementById('sbWalletPts59');
      if (wPill) wPill.textContent = `🪙 ${stData.points.toLocaleString()}`;
      if (!btn) return;
      const totalPages = Object.values(stData.pages).reduce((acc, v) => acc + Math.max(0, Number(v || 0)), 0);
      const unlockedCount = SKILLS_59.filter((s) => stData.unlocked[s.id] || Number(stData.pages[s.id] || 0) >= 10).length;
      const eqMeta = SKILLS_59.find((s) => s.id === stData.equipped);
      const eqLine = eqMeta
        ? `المجهّزة: ${eqMeta.icon} ${eqMeta.name} • كتب مفتوحة ${unlockedCount}/15 • ${totalPages} صفحة`
        : `15 كتاباً سحرياً • مفتوح ${unlockedCount}/15 • ${totalPages} صفحة • سوق (2%)`;
      btn.innerHTML = `
        <div>
          <div style="font-size:0.92rem;font-weight:900;color:#fde047;">📖 كتاب المهارات السحري</div>
          <div style="font-size:0.7rem;color:#ddd6fe;">${eqLine}</div>
        </div>
        <span style="font-size:1.4rem;">${eqMeta ? eqMeta.icon : '✨'}</span>
      `;
    }

    function showChestReveal59(rolled, pageCount, justUnlocked) {
      if (!rolled) return;
      const fullMeta = SKILLS_59.find((x) => x.id === rolled.id) || rolled;
      const rl = RARITY_LABELS[fullMeta.rarity] || RARITY_LABELS.common;
      const box = document.getElementById('crBox56');
      box.style.border = `2px solid ${rl.bd}`;
      box.style.boxShadow = `0 0 42px ${rl.glow}`;
      const rEl = document.getElementById('crRarity56');
      rEl.textContent = `ندرة الصفحة: ${rl.ar}`;
      rEl.style.background = rl.bg;
      rEl.style.border = `1px solid ${rl.bd}`;
      rEl.style.color = rl.bd;
      const artEl = document.getElementById('crArt56');
      artEl.innerHTML = justUnlocked ? renderTomeCoverSvg(fullMeta, true) : renderPageScrollSvg(fullMeta);
      const nEl = document.getElementById('crName56');
      nEl.textContent = fullMeta.name || fullMeta.id;
      nEl.style.color = fullMeta.color || '#fde047';
      document.getElementById('crDesc56').textContent = justUnlocked
        ? `🎉 اكتملت الصفحات العشر (10/10) وارتفع ختم الكتاب بالكامل!`
        : `رقعة سحرية جديدة أضيفت إلى الكتاب (${pageCount}/10 صفحات)`;
      revealOv.classList.add('open56');
      if (navigator.vibrate) {
        try {
          navigator.vibrate(fullMeta.rarity === 'legendary' ? [45, 30, 60, 30, 80] : (fullMeta.rarity === 'epic' ? [35, 25, 45] : [25]));
        } catch (_) {}
      }
    }

    function renderFilterBar(current, handlerName) {
      const items = [
        { k: 'all', lbl: 'الكل (15)' },
        { k: 'common', lbl: 'عادية (6)' },
        { k: 'rare', lbl: 'نادرة (4)' },
        { k: 'epic', lbl: 'ملحمية (3)' },
        { k: 'legendary', lbl: 'أسطورية (2)' }
      ];
      return `<div class="sb-filters56">${items.map((it) =>
        `<button type="button" class="sb-fbtn56 ${current === it.k ? 'active' : ''}" onclick="window.SkillBook50.${handlerName}('${it.k}')">${it.lbl}</button>`
      ).join('')}</div>`;
    }

    async function renderSbContent() {
      const box = document.getElementById('sbContent50');
      if (!box) return;
      const stData = getSkillState();
      syncHomeBookSummary59();

      if (activeSbTab === 'book') {
        const list = SKILLS_59.filter((s) => bookFilter === 'all' || s.rarity === bookFilter);
        box.innerHTML = renderFilterBar(bookFilter, 'setBookFilter') + list.map((s) => {
          const cnt = Number(stData.pages[s.id] || 0);
          const isUnlocked = Boolean(stData.unlocked[s.id] || cnt >= 10);
          const isEq = stData.equipped === s.id;
          const rl = RARITY_LABELS[s.rarity];
          const runesHtml = Array.from({ length: 10 }, (_, idx) => {
            const active = idx < Math.min(cnt, 10);
            return `<span class="rune-slot59 ${active ? 'filled' : ''}" style="${active ? `background:${s.color};color:${s.color};border-color:${rl.trim};` : ''}"></span>`;
          }).join('');

          return `
            <div class="tome-card59" style="border-color:${isEq ? '#22c55e' : rl.bd};">
              <div class="tome-top59">
                ${renderTomeCoverSvg(s, isUnlocked)}
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                    <strong style="color:${s.color};font-size:0.9rem;">${s.name}</strong>
                    <span style="font-size:0.65rem;padding:2px 8px;border-radius:999px;background:${rl.bg};border:1px solid ${rl.bd};color:${rl.trim};font-weight:800;">${rl.ar} • ${cnt}/10</span>
                  </div>
                  <div style="font-size:0.71rem;color:#cbd5e1;margin:4px 0;line-height:1.45;">${s.desc}</div>
                  <div class="page-runes59" title="تقدم الصفحات: ${cnt}/10">${runesHtml}</div>
                </div>
              </div>
              <div style="display:flex;gap:6px;margin-top:6px;">
                ${isUnlocked
                  ? `<button type="button" onclick="window.SkillBook50.equip('${isEq ? '' : s.id}')" style="flex:1;padding:7px;border:none;border-radius:10px;background:${isEq ? '#334155' : 'linear-gradient(135deg,#22c55e,#16a34a)'};color:#fff;font-weight:900;font-size:0.74rem;cursor:pointer;">${isEq ? '✅ مجهّزة للمعركة (إلغاء)' : '⚔️ تجهيز الكتاب للمعركة'}</button>`
                  : `<button type="button" disabled style="flex:1;padding:7px;border:none;border-radius:10px;background:rgba(30,41,59,0.9);color:#94a3b8;font-weight:800;font-size:0.71rem;">🔒 متبقي ${Math.max(0, 10 - cnt)} صفحات لفك الختم</button>`
                }
                ${cnt > 0
                  ? `<button type="button" onclick="window.SkillBook50.promptList('${s.id}')" style="padding:7px 11px;border:1px solid #facc15;border-radius:10px;background:rgba(250,204,21,0.14);color:#fde047;font-weight:900;font-size:0.71rem;cursor:pointer;">📜 عرض صفحة للبيع</button>`
                  : ''
                }
              </div>
            </div>
          `;
        }).join('');
      } else if (activeSbTab === 'chest') {
        const chestPrice = stData.cfg.skillChestPrice || 35;
        box.innerHTML = `
          <div class="tome-card59" style="border-color:#facc15;text-align:center;padding:16px 12px;">
            <div style="font-size:2.4rem;margin-bottom:4px;">🎁📖</div>
            <strong style="color:#fde047;font-size:1rem;">صندوق الرقاع السحرية</strong>
            <p style="font-size:0.75rem;color:#cbd5e1;margin:6px 0 12px;line-height:1.5;">يمنحك صفحة مهارة واحدة عشوائية لإكمال كتبك السحرية:<br/><span style="color:#94a3b8;">عادية 55%</span> • <span style="color:#38bdf8;">نادرة 28%</span> • <span style="color:#c084fc;">ملحمية 13%</span> • <span style="color:#fde047;">أسطورية 4%</span></p>
            <button type="button" onclick="window.SkillBook50.openChest()" style="width:100%;padding:11px;border:none;border-radius:12px;background:linear-gradient(135deg,#facc15,#d97706);color:#0f172a;font-weight:900;font-size:0.86rem;cursor:pointer;box-shadow:0 6px 18px rgba(245,158,11,0.4);">✨ فتح صندوق المهارات (${chestPrice} عملة)</button>
          </div>
          <div class="tome-card59" style="border-color:#a855f7;">
            <strong style="color:#d8b4fe;font-size:0.88rem;">🔥 مذبح صهر الصفحات المكررة (5 ⬅️ 1 أندر)</strong>
            <p style="font-size:0.71rem;color:#94a3b8;margin:4px 0 9px;">ادمج 5 صفحات من نفس الندرة لتحصل فوراً على صفحة عشوائية من الندرة الأعلى:</p>
            <div style="display:grid;gap:7px;">
              <button type="button" onclick="window.SkillBook50.forge('common')" style="padding:9px;border:1px solid #38bdf8;border-radius:10px;background:rgba(56,189,248,0.14);color:#7dd3fc;font-weight:800;font-size:0.75rem;cursor:pointer;">📜 5 صفحات عادية ⬅️ 1 صفحة نادرة</button>
              <button type="button" onclick="window.SkillBook50.forge('rare')" style="padding:9px;border:1px solid #a855f7;border-radius:10px;background:rgba(168,85,247,0.16);color:#d8b4fe;font-weight:800;font-size:0.75rem;cursor:pointer;">💠 5 صفحات نادرة ⬅️ 1 صفحة ملحمية</button>
              <button type="button" onclick="window.SkillBook50.forge('epic')" style="padding:9px;border:1px solid #facc15;border-radius:10px;background:rgba(250,204,21,0.16);color:#fde047;font-weight:800;font-size:0.75rem;cursor:pointer;">💎 5 صفحات ملحمية ⬅️ 1 صفحة أسطورية 👑</button>
            </div>
          </div>
        `;
      } else {
        box.innerHTML = renderFilterBar(marketFilter, 'setMarketFilter') + `<div style="text-align:center;font-size:0.76rem;color:#94a3b8;padding:14px;">جاري تحميل عروض سوق الصفحات...</div>`;
        const res = await ArenaApp.api('/market/listings', {});
        marketListings59 = (res && Array.isArray(res.listings)) ? res.listings : [];
        const filtered = marketListings59.filter((l) => marketFilter === 'all' || l.rarity === marketFilter);
        if (!filtered.length) {
          box.innerHTML = renderFilterBar(marketFilter, 'setMarketFilter') + `<div class="tome-card59" style="text-align:center;color:#94a3b8;font-size:0.78rem;padding:16px;">لا توجد صفحات معروضة بهذه الفئة حالياً.<br/>يمكنك عرض أي صفحة تملكها للبيع من تبويب «📚 الكتب (15)».</div>`;
          return;
        }
        box.innerHTML = renderFilterBar(marketFilter, 'setMarketFilter') + `
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.7rem;color:#94a3b8;margin-bottom:8px;padding:0 2px;">
            <span>العروض مرتبة من الأرخص للأغلى</span>
            <span>عمولة السوق: <b style="color:#fde047;">2% فقط</b></span>
          </div>
          ${filtered.map((l) => {
            const meta = SKILLS_59.find((x) => x.id === l.skillId) || { id: l.skillId, name: l.skillId, icon: '📖', color: '#fff', g1: '#1e293b', g2: '#0f172a', rarity: 'common' };
            const rl = RARITY_LABELS[meta.rarity] || RARITY_LABELS.common;
            return `
              <div class="market-card59" style="border-color:${rl.bd};">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  ${renderPageScrollSvg(meta)}
                  <div style="min-width:0;">
                    <div style="font-weight:900;color:${meta.color};font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${meta.name}</div>
                    <div style="font-size:0.68rem;color:${rl.trim};margin-top:2px;">ندرة: ${rl.ar}</div>
                    <div style="font-size:0.74rem;color:#fde047;font-weight:900;margin-top:2px;">🪙 ${l.price} عملة</div>
                  </div>
                </div>
                ${l.isMine
                  ? `<button type="button" onclick="window.SkillBook50.cancelListing('${l.id}')" style="padding:7px 11px;border:none;border-radius:10px;background:#ef4444;color:#fff;font-weight:900;font-size:0.72rem;cursor:pointer;flex:0 0 auto;">إلغاء عرضي</button>`
                  : `<button type="button" onclick="window.SkillBook50.buyListing('${l.id}', ${l.price})" style="padding:8px 13px;border:none;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:900;font-size:0.74rem;cursor:pointer;flex:0 0 auto;box-shadow:0 4px 12px rgba(34,197,94,0.35);">شراء</button>`
                }
              </div>
            `;
          }).join('')}
        `;
      }
    }

    window.SkillBook50 = {
      open(tab = 'book') {
        activeSbTab = tab;
        modal.querySelectorAll('.sb-tab50').forEach((b) => b.classList.toggle('active', b.dataset.sbtab === activeSbTab));
        modal.classList.add('open50');
        renderSbContent();
      },
      setBookFilter(f) { bookFilter = f; renderSbContent(); },
      setMarketFilter(f) { marketFilter = f; renderSbContent(); },
      async openChest() {
        const res = await ArenaApp.api('/skills/chest/open', {});
        if (res && res.ok) {
          if (res.rolled) showChestReveal59(res.rolled, res.pageCount || 1, Boolean(res.justUnlocked));
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      async equip(skillId) {
        const res = await ArenaApp.api('/skills/equip', { skillId });
        if (res && res.ok) {
          if (ArenaApp.toast) ArenaApp.toast(res.message, false);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      async forge(fromRarity) {
        const res = await ArenaApp.api('/skills/forge', { fromRarity });
        if (res && res.ok) {
          if (res.reward) showChestReveal59(res.reward, res.pageCount || 1, (res.pageCount || 0) >= 10);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      async promptList(skillId) {
        const meta = SKILLS_59.find((x) => x.id === skillId);
        const stData = getSkillState();
        const b = (stData.cfg.skillMarketBounds && stData.cfg.skillMarketBounds[meta.rarity]) || { min: 5, max: 20 };
        const inp = prompt(`أدخل سعر بيع صفحة (${meta.name}) بالعملات (المسموح: ${b.min} إلى ${b.max} | عمولة السوق 2%):`, String(b.min));
        if (!inp) return;
        const price = Math.floor(Number(inp));
        const res = await ArenaApp.api('/market/list', { skillId, price });
        if (res && res.ok) {
          if (ArenaApp.toast) ArenaApp.toast(res.message, false);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      async cancelListing(listingId) {
        const res = await ArenaApp.api('/market/cancel', { listingId });
        if (res && res.ok) {
          if (ArenaApp.toast) ArenaApp.toast(res.message, false);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      async buyListing(listingId, price) {
        if (!confirm(`تأكيد شراء الصفحة مقابل ${price} عملة؟`)) return;
        const res = await ArenaApp.api('/market/buy', { listingId, idempotencyKey: `mbuy_${listingId}_${Date.now()}` });
        if (res && res.ok) {
          if (ArenaApp.toast) ArenaApp.toast(res.message, false);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      }
    };

    modal.querySelector('#closeSkillBook50').onclick = () => modal.classList.remove('open50');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('open50'); };
    modal.querySelectorAll('.sb-tab50').forEach((btn) => {
      btn.onclick = () => {
        activeSbTab = btn.dataset.sbtab;
        modal.querySelectorAll('.sb-tab50').forEach((b) => b.classList.toggle('active', b === btn));
        renderSbContent();
      };
    });

    function fireSkillVisual59(meta) {
      if (!fxOv) return;
      const rl = RARITY_LABELS[meta.rarity] || RARITY_LABELS.common;
      fxOv.style.background = `radial-gradient(circle, ${meta.color}cc 0%, ${rl.glow} 42%, transparent 72%)`;
      fxOv.style.boxShadow = `0 0 42px ${rl.glow}`;
      fxOv.classList.remove('fire56');
      void fxOv.offsetWidth;
      fxOv.classList.add('fire56');
      setTimeout(() => fxOv && fxOv.classList.remove('fire56'), 540);
    }

    function executeSkillEffect59(engineRef, meta) {
      fireSkillVisual59(meta);
      const grid = engineRef && engineRef.board && Array.isArray(engineRef.board.grid) ? engineRef.board.grid : null;
      if (!grid || !grid.length) return;
      const rows = grid.length;
      const cols = Array.isArray(grid[0]) ? grid[0].length : 0;
      if (!cols) return;
      const midR = Math.floor(rows / 2);
      const midC = Math.floor(cols / 2);

      const unlockCell = (c) => { if (c && typeof c === 'object') { c.locked = false; c.frozen = false; } };
      const clearCoords = (coords) => {
        coords.forEach(([r, c]) => {
          if (r >= 0 && r < rows && c >= 0 && c < cols) {
            unlockCell(grid[r][c]);
            if (typeof engineRef.board.clearCell === 'function') {
              try { engineRef.board.clearCell(r, c); } catch (_) {}
            } else if (grid[r][c] && typeof grid[r][c] === 'object') {
              grid[r][c].matched = true;
            }
          }
        });
      };

      switch (meta.id) {
        case 'sk_wind_slash':
          clearCoords(Array.from({ length: cols }, (_, c) => [midR, c]));
          break;
        case 'sk_fire_burst':
        case 'sk_titan_seal': {
          const pts = [];
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) pts.push([midR + dr, midC + dc]);
          clearCoords(pts);
          break;
        }
        case 'sk_ice_lance':
          clearCoords(Array.from({ length: rows }, (_, r) => [r, midC]));
          break;
        case 'sk_earth_quake':
        case 'sk_frost_nova': {
          let n = 0;
          for (let r = 0; r < rows && n < 5; r++) {
            for (let c = 0; c < cols && n < 5; c++) {
              if (grid[r][c] && (grid[r][c].locked || grid[r][c].frozen)) { unlockCell(grid[r][c]); n++; }
            }
          }
          break;
        }
        case 'sk_spark_bolt':
          clearCoords([[0, 0], [0, cols - 1], [rows - 1, 0], [rows - 1, cols - 1]]);
          break;
        case 'sk_order_pulse':
          if (typeof engineRef.shuffleBoard === 'function') { try { engineRef.shuffleBoard(); } catch (_) {} }
          break;
        case 'sk_flame_cross': {
          const pts = [[midR, midC]];
          for (let d = 1; d <= 2; d++) pts.push([midR - d, midC], [midR + d, midC], [midR, midC - d], [midR, midC + d]);
          clearCoords(pts);
          break;
        }
        case 'sk_storm_chain':
          clearCoords([[midR, 0], [midR, 1], [midR, 2], [midR, 3], [midR, 4], [midR, 5]]);
          break;
        case 'sk_phoenix_wing': {
          const pts = [[midR, midC]];
          for (let d = 1; d <= 2; d++) pts.push([midR - d, midC - d], [midR - d, midC + d], [midR + d, midC - d], [midR + d, midC + d]);
          clearCoords(pts);
          break;
        }
        case 'sk_crystal_prism': {
          const sample = grid[midR][midC] && grid[midR][midC].type;
          if (sample !== undefined) {
            [[midR, midC - 1], [midR, midC + 1], [midR - 1, midC]].forEach(([r, c]) => {
              if (grid[r] && grid[r][c] && typeof grid[r][c] === 'object') {
                unlockCell(grid[r][c]);
                grid[r][c].type = sample;
              }
            });
          }
          break;
        }
        case 'sk_galaxy_rift':
        case 'sk_emperor_judgment': {
          const pts = [[midR, midC]];
          for (let d = 1; d <= 2; d++) {
            pts.push([midR - d, midC], [midR + d, midC], [midR, midC - d], [midR, midC + d]);
          }
          pts.push([midR - 1, midC - 1], [midR + 1, midC + 1]);
          clearCoords(pts);
          break;
        }
        case 'sk_shadow_veil':
        default:
          if (engineRef) engineRef._shadowVeilProtected56 = true;
          break;
      }

      if (typeof engineRef.render === 'function') { try { engineRef.render(); } catch (_) {} }
      if (typeof engineRef._emit === 'function') { try { engineRef._emit('skillUsed', { skillId: meta.id }); } catch (_) {} }
    }

    let usedSkillInRound59 = false;
    let skillCharge59 = 0;

    function renderInGameSkillBtn59(engineRef) {
      const eqId = ArenaApp.profile && ArenaApp.profile.equippedSkillId;
      const tVisible = document.querySelector('#towerBoard, .tower-board, #tmBoardCanvas');
      let btn = document.getElementById('inGameSkillBtn50');
      if (!eqId || !tVisible || tVisible.offsetParent === null) {
        if (btn) btn.remove();
        return;
      }
      const meta = SKILLS_59.find((s) => s.id === eqId);
      if (!meta) return;
      if (!btn) {
        btn = document.createElement('button');
        btn.id = 'inGameSkillBtn50';
        btn.type = 'button';
        document.body.appendChild(btn);
      }
      const ready = !usedSkillInRound59 && skillCharge59 >= 100;
      btn.disabled = !ready;
      btn.innerHTML = usedSkillInRound59
        ? `✅ ${meta.name} (استُخدمت)`
        : ready
          ? `${meta.icon} فعّل ${meta.name}!`
          : `${meta.icon} ${meta.name} (${Math.min(100, skillCharge59)}%)`;

      btn.onclick = () => {
        if (usedSkillInRound59 || skillCharge59 < 100) return;
        usedSkillInRound59 = true;
        executeSkillEffect59(engineRef, meta);
        if (ArenaApp.toast) ArenaApp.toast(`${meta.icon} تفعيل مهارة (${meta.name})!`, false);
        if (navigator.vibrate) { try { navigator.vibrate([30, 20, 45]); } catch (_) {} }
        renderInGameSkillBtn59(engineRef);
      };
    }

    if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
      const TEProto59 = window.MoaathTowerEngine.TowerEngine.prototype;
      const origStart59 = TEProto59.start;
      const origEmit59 = TEProto59._emit;
      const origFinish59 = TEProto59._finishGame;

      TEProto59.start = function(...args) {
        usedSkillInRound59 = false;
        skillCharge59 = 0;
        setTimeout(() => renderInGameSkillBtn59(this), 250);
        return origStart59.apply(this, args);
      };
      TEProto59._emit = function(ev, payload) {
        if (ev === 'matchCleared' || ev === 'combo') {
          skillCharge59 = Math.min(100, skillCharge59 + 20);
          renderInGameSkillBtn59(this);
        }
        return origEmit59.apply(this, arguments);
      };
      TEProto59._finishGame = function(...args) {
        document.getElementById('inGameSkillBtn50')?.remove();
        return origFinish59.apply(this, args);
      };
    }

    setTimeout(syncHomeBookSummary59, 500);
    setInterval(syncHomeBookSummary59, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSkillBookV59);
  } else {
    bootSkillBookV59();
  }
})();
