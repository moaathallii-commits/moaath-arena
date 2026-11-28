/**
 * Moaath Arena World — Magic Skill Book, 15 Illustrated Book Covers & Pro UX (v68)
 * المسار في GitHub: js/skill_book_ui.js
 * الميزات المضافة في v68:
 * 1. ربط صور الكتب الـ 15 المستقلة عالية الدقة (./assets/books/{skill_id}.jpg?v=61) مع بديل SVG تلقائي
 * 2. معاينة الشبكة التكتيكية المصغّرة (5×5 Mini Grid Preview) داخل كل بطاقة كتاب لإظهار نمط التفجير
 * 3. شارة الصفحات الفائضة (+N) وفلتر «الجاهز للتجهيز» و«الفائض للبيع» في المكتبة
 * 4. فلتر «الكتب الناقصة عندي فقط (<10)» في سوق الصفحات + حاسبة صافي البائع الفورية (بعد عمولة 2%)
 */
(function initSkillBookStandaloneV61() {
  function bootSkillBookV61() {
    const _app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!_app) {
      setTimeout(bootSkillBookV61, 200);
      return;
    }
    if (window.__SKILL_BOOK_V61_LOADED__) return;
    window.__SKILL_BOOK_V61_LOADED__ = true;

    const ArenaApp = _app;

    // نمط المعاينة المصغرة 5x5: مصفوفة من 25 خانة (1 = متأثر بالضربة، 0 = عادي)
    const PATTERNS_5X5 = {
      row:     [0,0,0,0,0, 0,0,0,0,0, 1,1,1,1,1, 0,0,0,0,0, 0,0,0,0,0],
      box3:    [0,0,0,0,0, 0,1,1,1,0, 0,1,1,1,0, 0,1,1,1,0, 0,0,0,0,0],
      col:     [0,0,1,0,0, 0,0,1,0,0, 0,0,1,0,0, 0,0,1,0,0, 0,0,1,0,0],
      locks:   [0,1,0,0,0, 0,0,0,1,0, 0,0,0,0,0, 1,0,0,0,0, 0,0,0,0,0],
      corners: [1,0,0,0,1, 0,0,0,0,0, 0,0,0,0,0, 0,0,0,0,0, 1,0,0,0,1],
      shuffle: [0,1,0,1,0, 1,0,1,0,1, 0,1,0,1,0, 1,0,1,0,1, 0,1,0,1,0],
      plus:    [0,0,1,0,0, 0,0,1,0,0, 1,1,1,1,1, 0,0,1,0,0, 0,0,1,0,0],
      shield:  [1,1,1,1,1, 1,0,0,0,1, 1,0,1,0,1, 1,0,0,0,1, 1,1,1,1,1],
      chain:   [0,0,0,0,0, 1,1,0,0,0, 0,1,1,0,0, 0,0,1,1,0, 0,0,0,0,0],
      diagX:   [1,0,0,0,1, 0,1,0,1,0, 0,0,1,0,0, 0,1,0,1,0, 1,0,0,0,1],
      prism:   [0,0,0,0,0, 0,0,1,0,0, 0,1,1,1,0, 0,0,0,0,0, 0,0,0,0,0],
      star11:  [0,0,1,0,0, 0,1,1,1,0, 1,1,1,1,1, 0,1,1,1,0, 0,0,1,0,0],
      swords3: [0,1,0,1,0, 0,1,1,1,0, 0,1,1,1,0, 0,1,1,1,0, 0,0,1,0,0]
    };

    const SKILLS_61 = [
      { id: 'sk_wind_slash',       name: 'ضربة الريح',      rarity: 'common',    icon: '🌪️', color: '#2dd4bf', g1: '#0f766e', g2: '#134e4a', pat: 'row',     desc: 'تفجير صف أفقي واحد لفتح الرقعة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_fire_burst',       name: 'ضربة النار',      rarity: 'common',    icon: '🔥', color: '#fb923c', g1: '#9a3412', g2: '#431407', pat: 'box3',    desc: 'تفجير مربع 3×3 في منتصف الرقعة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_ice_lance',        name: 'رمح الجليد',      rarity: 'common',    icon: '❄️', color: '#38bdf8', g1: '#075985', g2: '#0c4a6e', pat: 'col',     desc: 'تفجير عمود رأسي وفك تجميد حجرين (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_earth_quake',      name: 'رجفة الأرض',      rarity: 'common',    icon: '🪨', color: '#d97706', g1: '#78350f', g2: '#451a03', pat: 'locks',   desc: 'كسر الأقفال عن 3 أحجار مقفلة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_spark_bolt',       name: 'شرارة البرق',     rarity: 'common',    icon: '⚡', color: '#facc15', g1: '#854d0e', g2: '#422006', pat: 'corners', desc: 'تدمير 4 أحجار متفرقة لفتح مسار سقوط (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_order_pulse',      name: 'نبضة الترتيب',    rarity: 'common',    icon: '🧭', color: '#eab308', g1: '#713f12', g2: '#3f2305', pat: 'shuffle', desc: 'إعادة ترتيب ذكية لتهيئة مطابقة قوية (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_flame_cross',      name: 'صليب اللهب',      rarity: 'rare',      icon: '⚔️', color: '#ef4444', g1: '#991b1b', g2: '#450a0a', pat: 'plus',    desc: 'تفجير تقاطع + (9 مكعبات) وفك أقفالها (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_frost_nova',       name: 'عاصفة الصقيع',    rarity: 'rare',      icon: '💠', color: '#22d3ee', g1: '#155e75', g2: '#083344', pat: 'box3',    desc: 'إزالة التجميد في 3×3 وإبراز أفضل مطابقة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_shadow_veil',      name: 'عباءة الظل',      rarity: 'rare',      icon: '🌑', color: '#9333ea', g1: '#581c87', g2: '#2e1065', pat: 'shield',  desc: 'صد هجمة التشتيت القادمة من الزعيم أو الحارس (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_storm_chain',      name: 'سلسلة العاصفة',   rarity: 'rare',      icon: '⛈️', color: '#60a5fa', g1: '#1e40af', g2: '#172554', pat: 'chain',   desc: 'صاعقة ترتد بين 6 أحجار لفتح مسار نظيف (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_phoenix_wing',     name: 'جناح العنقاء',    rarity: 'epic',      icon: '🦅', color: '#f97316', g1: '#9a3412', g2: '#3b0764', pat: 'diagX',   desc: 'مسح قطري X من 9 مكعبات + حماية الكومبو لحركة (بلا نقاط إضافية)' },
      { id: 'sk_crystal_prism',    name: 'منشور الكريستال', rarity: 'epic',      icon: '💎', color: '#a855f7', g1: '#6b21a8', g2: '#1e1b4b', pat: 'prism',   desc: 'فك أقفال 3 أحجار ومواءمة لونها (بلا نقاط إضافية)' },
      { id: 'sk_titan_seal',       name: 'ختم الجبابرة',    rarity: 'epic',      icon: '🛡️', color: '#f59e0b', g1: '#92400e', g2: '#1c1917', pat: 'box3',    desc: 'تدمير 3×3 + إلغاء تشويش الحارس في الطابق (بلا نقاط إضافية)' },
      { id: 'sk_galaxy_rift',      name: 'صدع المجرة',      rarity: 'legendary', icon: '🌌', color: '#c084fc', g1: '#4c1d95', g2: '#090d16', pat: 'star11',  desc: 'مسح 11 مكعباً بنمط نجمة كونية + فك الأقفال وحماية الكومبو' },
      { id: 'sk_emperor_judgment', name: 'حكم الإمبراطور',  rarity: 'legendary', icon: '👑', color: '#fde047', g1: '#854d0e', g2: '#1e1b4b', pat: 'swords3', desc: 'إنزال 3 سيوف ضوئية ملكية تمسح 11 مكعباً + صد تشتيت الحارس' }
    ];

    const RARITY_LABELS = {
      common:    { ar: 'عادية',    bg: 'rgba(148,163,184,0.18)', bd: '#94a3b8', trim: '#cbd5e1', glow: 'rgba(148,163,184,0.42)' },
      rare:      { ar: 'نادرة',    bg: 'rgba(56,189,248,0.18)',  bd: '#38bdf8', trim: '#7dd3fc', glow: 'rgba(56,189,248,0.62)' },
      epic:      { ar: 'ملحمية',   bg: 'rgba(168,85,247,0.22)',  bd: '#a855f7', trim: '#d8b4fe', glow: 'rgba(168,85,247,0.75)' },
      legendary: { ar: 'أسطورية',  bg: 'rgba(250,204,21,0.24)',  bd: '#facc15', trim: '#fef08a', glow: 'rgba(250,204,21,0.92)' }
    };

    function getBookArtUrl(skillId) {
      return `./assets/books/${skillId}.jpg?v=61`;
    }

    function renderFallbackSvg(skill) {
      const rl = RARITY_LABELS[skill.rarity] || RARITY_LABELS.common;
      return `<svg viewBox="0 0 60 80" width="66" height="88" style="border-radius:10px;border:1.5px solid ${rl.bd};background:linear-gradient(145deg,${skill.g1},${skill.g2});"><text x="30" y="46" text-anchor="middle" font-size="24">${skill.icon}</text></svg>`;
    }

    // عرض صورة الكتاب المستقلة عالية الدقة مع بديل تلقائي عند عدم الرفع بعد
    function renderBookCoverArt(skill, isUnlocked, size = 'card') {
      const rl = RARITY_LABELS[skill.rarity] || RARITY_LABELS.common;
      const w = size === 'reveal' ? 112 : 68;
      const h = size === 'reveal' ? 148 : 90;
      const url = getBookArtUrl(skill.id);
      return `
        <div style="position:relative;width:${w}px;height:${h}px;flex:0 0 ${w}px;border-radius:12px;overflow:hidden;border:1.8px solid ${rl.bd};box-shadow:0 6px 16px ${rl.glow};background:linear-gradient(145deg,${skill.g1},${skill.g2});">
          <img src="${url}" alt="${skill.name}" style="width:100%;height:100%;object-fit:cover;display:block;${isUnlocked ? '' : 'filter:saturate(0.85) brightness(0.92);'}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
          <div style="display:none;width:100%;height:100%;align-items:center;justify-content:center;font-size:${size === 'reveal' ? '2.6rem' : '1.7rem'};">${skill.icon}</div>
          ${isUnlocked ? `<span style="position:absolute;top:4px;left:4px;width:16px;height:16px;border-radius:50%;background:#22c55e;color:#fff;font-size:0.62rem;font-weight:900;display:flex;align-items:center;justify-content:center;border:1px solid #fef08a;">✓</span>` : ''}
        </div>
      `;
    }

    // معاينة الشبكة التكتيكية المصغّرة 5x5
    function renderMiniGridPreview(skill) {
      const cells = PATTERNS_5X5[skill.pat] || PATTERNS_5X5.box3;
      const dots = cells.map((on) =>
        `<span style="width:6px;height:6px;border-radius:1.5px;background:${on ? skill.color : 'rgba(148,163,184,0.18)'};${on ? `box-shadow:0 0 4px ${skill.color};` : ''}"></span>`
      ).join('');
      return `
        <div title="نطاق تأثير المهارة على الرقعة" style="display:grid;grid-template-columns:repeat(5,6px);gap:2px;padding:4px;border-radius:7px;background:rgba(2,6,23,0.75);border:1px solid rgba(148,163,184,0.22);flex:0 0 auto;">
          ${dots}
        </div>
      `;
    }

    if (!document.getElementById('skillBookV61Styles')) {
      const st = document.createElement('style');
      st.id = 'skillBookV61Styles';
      st.textContent = `
        #skillBookModal50 {
          position: fixed; inset: 0; z-index: 985;
          background: radial-gradient(circle at top, rgba(30,27,75,0.95), rgba(2,6,23,0.97));
          display: none; align-items: center; justify-content: center; padding: 10px;
          backdrop-filter: blur(8px);
        }
        #skillBookModal50.open50 { display: flex; }
        .sb-panel50 {
          width: 100%; max-width: 500px; max-height: 90vh; overflow-y: auto;
          background: linear-gradient(180deg, #0c1326 0%, #090e1d 100%);
          border: 1.5px solid rgba(250,204,21,0.55);
          border-radius: 20px; padding: 14px; color: #f1f5f9;
          box-shadow: 0 22px 55px rgba(0,0,0,0.82);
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
        }
        .sb-tab50.active {
          background: linear-gradient(135deg, #facc15, #d97706);
          color: #0f172a; border-color: #fef08a; font-weight: 900;
        }
        .sb-filters56 { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 8px; }
        .sb-fbtn56 {
          flex: 0 0 auto; padding: 5px 10px; border-radius: 999px; font-size: 0.67rem; font-weight: 800;
          border: 1px solid rgba(148,163,184,0.28); background: rgba(15,23,42,0.88); color: #cbd5e1; cursor: pointer;
        }
        .sb-fbtn56.active { background: rgba(250,204,21,0.22); border-color: #facc15; color: #fde047; }
        .tome-card59 {
          background: linear-gradient(145deg, rgba(15,23,42,0.95), rgba(30,27,75,0.52));
          border-radius: 16px; padding: 11px; margin-bottom: 10px;
          border: 1.2px solid rgba(148,163,184,0.26);
        }
        .tome-top59 { display: flex; align-items: center; gap: 10px; }
        .page-runes59 { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px; margin: 7px 0; }
        .rune-slot59 { height: 7px; border-radius: 3px; background: rgba(148,163,184,0.18); border: 1px solid rgba(148,163,184,0.2); }
        .rune-slot59.filled { box-shadow: 0 0 6px currentColor; }
        .market-card59 {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          background: linear-gradient(145deg, rgba(15,23,42,0.94), rgba(23,37,84,0.65));
          border-radius: 15px; padding: 10px; margin-bottom: 8px;
          border: 1.2px solid rgba(148,163,184,0.28);
        }
        #sellModal61 {
          position: fixed; inset: 0; z-index: 996; background: rgba(2,6,23,0.86);
          display: none; align-items: center; justify-content: center; padding: 16px;
          backdrop-filter: blur(6px);
        }
        #sellModal61.open61 { display: flex; }
        #inGameSkillBtn50 {
          position: fixed; bottom: 58px; right: 12px; z-index: 945;
          padding: 8px 13px; border-radius: 14px; border: 1.5px solid #facc15;
          background: linear-gradient(135deg, #4c1d95, #1e1b4b); color: #fef08a;
          font-size: 0.74rem; font-weight: 900; cursor: pointer;
          box-shadow: 0 4px 16px rgba(124,58,237,0.55);
        }
        #inGameSkillBtn50:disabled { opacity: 0.52; cursor: not-allowed; }
        #chestRevealOverlay56 {
          position: fixed; inset: 0; z-index: 995; background: rgba(2,6,23,0.88);
          display: none; align-items: center; justify-content: center; padding: 18px;
          backdrop-filter: blur(7px);
        }
        #chestRevealOverlay56.open56 { display: flex; }
        .cr-box56 {
          width: 100%; max-width: 350px; border-radius: 22px; padding: 20px 16px;
          background: linear-gradient(160deg, #0f172a, #1e1b4b);
          text-align: center; color: #f8fafc;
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

    // نافذة بيع صفحة مع حاسبة صافي البائع الفورية (بعد عمولة 2%)
    let sellModal = document.getElementById('sellModal61');
    if (!sellModal) {
      sellModal = document.createElement('div');
      sellModal.id = 'sellModal61';
      document.body.appendChild(sellModal);
    }
    sellModal.innerHTML = `
      <div style="width:100%;max-width:360px;background:#0f172a;border:1.5px solid #facc15;border-radius:18px;padding:16px;color:#f8fafc;">
        <strong id="sellTitle61" style="color:#fde047;font-size:0.95rem;display:block;margin-bottom:4px;">عرض صفحة للبيع</strong>
        <div id="sellBounds61" style="font-size:0.72rem;color:#94a3b8;margin-bottom:10px;"></div>
        <input type="number" id="sellPriceInp61" style="width:100%;padding:9px 11px;border-radius:10px;border:1px solid rgba(250,204,21,0.45);background:#020617;color:#fde047;font-weight:900;font-size:0.95rem;text-align:center;" />
        <div id="sellNetCalc61" style="margin:9px 0 12px;padding:8px 10px;border-radius:10px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.35);font-size:0.74rem;color:#bbf7d0;text-align:center;"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="sellConfirmBtn61" style="padding:9px;border:none;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:900;font-size:0.8rem;cursor:pointer;">✅ نشر العرض</button>
          <button type="button" id="sellCancelBtn61" style="padding:9px;border:none;border-radius:10px;background:#334155;color:#e2e8f0;font-weight:800;font-size:0.8rem;cursor:pointer;">إلغاء</button>
        </div>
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
    let marketFilter = 'missing';
    let marketListings61 = [];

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

    function syncHomeBookSummary61() {
      const btn = document.getElementById('magicSkillBookBtn50');
      const stData = getSkillState();
      const wPill = document.getElementById('sbWalletPts59');
      if (wPill) wPill.textContent = `🪙 ${stData.points.toLocaleString()}`;
      if (!btn) return;
      const totalPages = Object.values(stData.pages).reduce((acc, v) => acc + Math.max(0, Number(v || 0)), 0);
      const unlockedCount = SKILLS_61.filter((s) => stData.unlocked[s.id] || Number(stData.pages[s.id] || 0) >= 10).length;
      const eqMeta = SKILLS_61.find((s) => s.id === stData.equipped);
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

    function showChestReveal61(rolled, pageCount, justUnlocked) {
      if (!rolled) return;
      const fullMeta = SKILLS_61.find((x) => x.id === rolled.id) || rolled;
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
      artEl.innerHTML = renderBookCoverArt(fullMeta, justUnlocked, 'reveal');
      const nEl = document.getElementById('crName56');
      nEl.textContent = fullMeta.name || fullMeta.id;
      nEl.style.color = fullMeta.color || '#fde047';
      document.getElementById('crDesc56').textContent = justUnlocked
        ? `🎉 اكتملت الصفحات العشر (10/10) وارتفع ختم الكتاب بالكامل!`
        : `صفحة جديدة أضيفت إلى كتاب ${fullMeta.name} (${pageCount}/10 صفحات)`;
      revealOv.classList.add('open56');
    }

    function renderBookFilterBar(current) {
      const items = [
        { k: 'all', lbl: 'الكل (15)' },
        { k: 'ready', lbl: '✅ الجاهز للتجهيز' },
        { k: 'surplus', lbl: '💰 الفائض للبيع (+)' },
        { k: 'common', lbl: 'عادية (6)' },
        { k: 'rare', lbl: 'نادرة (4)' },
        { k: 'epic', lbl: 'ملحمية (3)' },
        { k: 'legendary', lbl: 'أسطورية (2)' }
      ];
      return `<div class="sb-filters56">${items.map((it) =>
        `<button type="button" class="sb-fbtn56 ${current === it.k ? 'active' : ''}" onclick="window.SkillBook50.setBookFilter('${it.k}')">${it.lbl}</button>`
      ).join('')}</div>`;
    }

    function renderMarketFilterBar(current) {
      const items = [
        { k: 'missing', lbl: '🎯 الناقصة عندي (<10)' },
        { k: 'all', lbl: 'كل العروض' },
        { k: 'common', lbl: 'عادية' },
        { k: 'rare', lbl: 'نادرة' },
        { k: 'epic', lbl: 'ملحمية' },
        { k: 'legendary', lbl: 'أسطورية' }
      ];
      return `<div class="sb-filters56">${items.map((it) =>
        `<button type="button" class="sb-fbtn56 ${current === it.k ? 'active' : ''}" onclick="window.SkillBook50.setMarketFilter('${it.k}')">${it.lbl}</button>`
      ).join('')}</div>`;
    }

    async function renderSbContent() {
      const box = document.getElementById('sbContent50');
      if (!box) return;
      const stData = getSkillState();
      syncHomeBookSummary61();

      if (activeSbTab === 'book') {
        let list = SKILLS_61.filter((s) => {
          const cnt = Number(stData.pages[s.id] || 0);
          const isUnl = Boolean(stData.unlocked[s.id] || cnt >= 10);
          if (bookFilter === 'ready') return isUnl;
          if (bookFilter === 'surplus') return cnt > 10;
          if (bookFilter !== 'all') return s.rarity === bookFilter;
          return true;
        });
        // إبراز الكتاب المجهّز في أعلى القائمة
        list = [...list].sort((a, b) => (b.id === stData.equipped ? 1 : 0) - (a.id === stData.equipped ? 1 : 0));

        box.innerHTML = renderBookFilterBar(bookFilter) + (list.length ? list.map((s) => {
          const cnt = Number(stData.pages[s.id] || 0);
          const surplus = Math.max(0, cnt - 10);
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
                ${renderBookCoverArt(s, isUnlocked, 'card')}
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                    <strong style="color:${s.color};font-size:0.9rem;">${s.name}</strong>
                    <div style="display:flex;align-items:center;gap:4px;">
                      ${surplus > 0 ? `<span style="font-size:0.62rem;padding:2px 6px;border-radius:999px;background:rgba(250,204,21,0.2);border:1px solid #facc15;color:#fde047;font-weight:900;">+${surplus} فائض</span>` : ''}
                      <span style="font-size:0.64rem;padding:2px 7px;border-radius:999px;background:${rl.bg};border:1px solid ${rl.bd};color:${rl.trim};font-weight:800;">${rl.ar} • ${cnt}/10</span>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
                    <div style="font-size:0.7rem;color:#cbd5e1;line-height:1.45;">${s.desc}</div>
                    ${renderMiniGridPreview(s)}
                  </div>
                  <div class="page-runes59" title="تقدم الصفحات: ${cnt}/10">${runesHtml}</div>
                </div>
              </div>
              <div style="display:flex;gap:6px;margin-top:6px;">
                ${isUnlocked
                  ? `<button type="button" onclick="window.SkillBook50.equip('${isEq ? '' : s.id}')" style="flex:1;padding:7px;border:none;border-radius:10px;background:${isEq ? '#334155' : 'linear-gradient(135deg,#22c55e,#16a34a)'};color:#fff;font-weight:900;font-size:0.74rem;cursor:pointer;">${isEq ? '✅ مجهّزة للمعركة (إلغاء)' : '⚔️ تجهيز الكتاب للمعركة'}</button>`
                  : `<button type="button" disabled style="flex:1;padding:7px;border:none;border-radius:10px;background:rgba(30,41,59,0.9);color:#94a3b8;font-weight:800;font-size:0.71rem;">🔒 متبقي ${Math.max(0, 10 - cnt)} صفحات لفك الختم</button>`
                }
                ${cnt > 0
                  ? `<button type="button" onclick="window.SkillBook50.promptList('${s.id}')" style="padding:7px 11px;border:1px solid #facc15;border-radius:10px;background:rgba(250,204,21,0.14);color:#fde047;font-weight:900;font-size:0.71rem;cursor:pointer;">📜 بيع صفحة</button>`
                  : ''
                }
              </div>
            </div>
          `;
        }).join('') : `<div class="tome-card59" style="text-align:center;color:#94a3b8;font-size:0.78rem;padding:16px;">لا توجد كتب تطابق هذا الفلتر حالياً.</div>`);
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
        box.innerHTML = renderMarketFilterBar(marketFilter) + `<div style="text-align:center;font-size:0.76rem;color:#94a3b8;padding:14px;">جاري تحميل عروض سوق الصفحات...</div>`;
        const res = await ArenaApp.api('/market/listings', {});
        marketListings61 = (res && Array.isArray(res.listings)) ? res.listings : [];
        const filtered = marketListings61.filter((l) => {
          if (marketFilter === 'missing') {
            const have = Number(stData.pages[l.skillId] || 0);
            return have < 10 && !stData.unlocked[l.skillId];
          }
          if (marketFilter !== 'all') return l.rarity === marketFilter;
          return true;
        });
        if (!filtered.length) {
          box.innerHTML = renderMarketFilterBar(marketFilter) + `<div class="tome-card59" style="text-align:center;color:#94a3b8;font-size:0.78rem;padding:16px;">لا توجد صفحات معروضة ضمن هذا الفلتر حالياً.<br/>جرّب اختيار «كل العروض» أو اعرض صفحتك الفائضة من تبويب «📚 الكتب».</div>`;
          return;
        }
        box.innerHTML = renderMarketFilterBar(marketFilter) + `
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.7rem;color:#94a3b8;margin-bottom:8px;padding:0 2px;">
            <span>مرتبة من الأرخص للأغلى</span>
            <span>عمولة السوق: <b style="color:#fde047;">2% فقط</b></span>
          </div>
          ${filtered.map((l) => {
            const meta = SKILLS_61.find((x) => x.id === l.skillId) || { id: l.skillId, name: l.skillId, icon: '📖', color: '#fff', g1: '#1e293b', g2: '#0f172a', rarity: 'common', pat: 'box3' };
            const rl = RARITY_LABELS[meta.rarity] || RARITY_LABELS.common;
            const myCnt = Number(stData.pages[l.skillId] || 0);
            return `
              <div class="market-card59" style="border-color:${rl.bd};">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  ${renderBookCoverArt(meta, false, 'card')}
                  <div style="min-width:0;">
                    <div style="font-weight:900;color:${meta.color};font-size:0.84rem;">${meta.name}</div>
                    <div style="font-size:0.67rem;color:${rl.trim};margin-top:2px;">ندرة: ${rl.ar} • لديك: <b>${myCnt}/10</b></div>
                    <div style="font-size:0.76rem;color:#fde047;font-weight:900;margin-top:3px;">🪙 ${l.price} عملة</div>
                  </div>
                </div>
                ${l.isMine
                  ? `<button type="button" onclick="window.SkillBook50.cancelListing('${l.id}')" style="padding:7px 11px;border:none;border-radius:10px;background:#ef4444;color:#fff;font-weight:900;font-size:0.72rem;cursor:pointer;flex:0 0 auto;">إلغاء عرضي</button>`
                  : `<button type="button" onclick="window.SkillBook50.buyListing('${l.id}', ${l.price})" style="padding:8px 13px;border:none;border-radius:10px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:900;font-size:0.74rem;cursor:pointer;flex:0 0 auto;">شراء</button>`
                }
              </div>
            `;
          }).join('')}
        `;
      }
    }

    function openSellCalculatorModal(skillId) {
      const meta = SKILLS_61.find((x) => x.id === skillId);
      if (!meta) return;
      const stData = getSkillState();
      const b = (stData.cfg.skillMarketBounds && stData.cfg.skillMarketBounds[meta.rarity]) || { min: 5, max: 20 };
      const inp = document.getElementById('sellPriceInp61');
      const calcBox = document.getElementById('sellNetCalc61');
      document.getElementById('sellTitle61').textContent = `📜 بيع صفحة: ${meta.name}`;
      document.getElementById('sellBounds61').textContent = `النطاق المسموح: من ${b.min} إلى ${b.max} عملة`;
      inp.min = b.min;
      inp.max = b.max;
      inp.value = b.min;

      const updateNet = () => {
        const val = Math.max(0, Math.floor(Number(inp.value || 0)));
        const tax = Math.max(1, Math.floor(val * 0.02));
        const net = Math.max(0, val - tax);
        calcBox.innerHTML = `سعر العرض: <b>${val}</b> − عمولة السوق (2%): <b>${tax}</b> = صافي ربحك: <b style="color:#fde047;">${net} عملة</b>`;
      };
      updateNet();
      inp.oninput = updateNet;
      sellModal.classList.add('open61');

      document.getElementById('sellCancelBtn61').onclick = () => sellModal.classList.remove('open61');
      document.getElementById('sellConfirmBtn61').onclick = async () => {
        const price = Math.floor(Number(inp.value || 0));
        sellModal.classList.remove('open61');
        const res = await ArenaApp.api('/market/list', { skillId, price });
        if (res && res.ok) {
          if (ArenaApp.toast) ArenaApp.toast(res.message, false);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      };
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
          if (res.rolled) showChestReveal61(res.rolled, res.pageCount || 1, Boolean(res.justUnlocked));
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
          if (res.reward) showChestReveal61(res.reward, res.pageCount || 1, (res.pageCount || 0) >= 10);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      promptList(skillId) {
        openSellCalculatorModal(skillId);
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

    function fireSkillVisual61(meta) {
      if (!fxOv) return;
      const rl = RARITY_LABELS[meta.rarity] || RARITY_LABELS.common;
      fxOv.style.background = `radial-gradient(circle, ${meta.color}cc 0%, ${rl.glow} 42%, transparent 72%)`;
      fxOv.style.boxShadow = `0 0 42px ${rl.glow}`;
      fxOv.classList.remove('fire56');
      void fxOv.offsetWidth;
      fxOv.classList.add('fire56');
      setTimeout(() => fxOv && fxOv.classList.remove('fire56'), 540);
    }

    function executeSkillEffect61(engineRef, meta) {
      fireSkillVisual61(meta);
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

    let usedSkillInRound61 = false;
    let skillCharge61 = 0;

    function renderInGameSkillBtn61(engineRef) {
      const eqId = ArenaApp.profile && ArenaApp.profile.equippedSkillId;
      const tVisible = document.querySelector('#towerBoard, .tower-board, #tmBoardCanvas');
      let btn = document.getElementById('inGameSkillBtn50');
      if (!eqId || !tVisible || tVisible.offsetParent === null) {
        if (btn) btn.remove();
        return;
      }
      const meta = SKILLS_61.find((s) => s.id === eqId);
      if (!meta) return;
      if (!btn) {
        btn = document.createElement('button');
        btn.id = 'inGameSkillBtn50';
        btn.type = 'button';
        document.body.appendChild(btn);
      }
      const ready = !usedSkillInRound61 && skillCharge61 >= 100;
      btn.disabled = !ready;
      btn.innerHTML = usedSkillInRound61
        ? `✅ ${meta.name} (استُخدمت)`
        : ready
          ? `${meta.icon} فعّل ${meta.name}!`
          : `${meta.icon} ${meta.name} (${Math.min(100, skillCharge61)}%)`;

      btn.onclick = () => {
        if (usedSkillInRound61 || skillCharge61 < 100) return;
        usedSkillInRound61 = true;
        executeSkillEffect61(engineRef, meta);
        if (ArenaApp.toast) ArenaApp.toast(`${meta.icon} تفعيل مهارة (${meta.name})!`, false);
        if (navigator.vibrate) { try { navigator.vibrate([30, 20, 45]); } catch (_) {} }
        renderInGameSkillBtn61(engineRef);
      };
    }

    if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
      const TEProto61 = window.MoaathTowerEngine.TowerEngine.prototype;
      const origStart61 = TEProto61.start;
      const origEmit61 = TEProto61._emit;
      const origFinish61 = TEProto61._finishGame;

      TEProto61.start = function(...args) {
        usedSkillInRound61 = false;
        skillCharge61 = 0;
        setTimeout(() => renderInGameSkillBtn61(this), 250);
        return origStart61.apply(this, args);
      };
      TEProto61._emit = function(ev, payload) {
        if (ev === 'matchCleared' || ev === 'combo') {
          skillCharge61 = Math.min(100, skillCharge61 + 20);
          renderInGameSkillBtn61(this);
        }
        return origEmit61.apply(this, arguments);
      };
      TEProto61._finishGame = function(...args) {
        document.getElementById('inGameSkillBtn50')?.remove();
        return origFinish61.apply(this, args);
      };
    }

    setTimeout(syncHomeBookSummary61, 500);
    setInterval(syncHomeBookSummary61, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSkillBookV61);
  } else {
    bootSkillBookV61();
  }
})();
