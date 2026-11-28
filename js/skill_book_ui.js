/**
 * Moaath Arena World — Magic Skill Book & Pages Market UI (v56 Standalone)
 * المسار في GitHub: js/skill_book_ui.js
 * الميزات الأربع في v56:
 * 1. تأثيرات قتالية وبصرية فعلية للمهارات الـ 15 داخل برج التحدي (مرة/جولة، 0 نقاط إضافية، 0 وقت إضافي)
 * 2. أنيميشن فتح صندوق المهارات (Chest Reveal) بوميض يتدرج حسب الندرة (عادية / نادرة / ملحمية / أسطورية)
 * 3. تصفية سريعة حسب الندرة داخل «الكتاب» وداخل «سوق الصفحات (2%)»
 * 4. ملخص حيّ على زر «📖 كتاب المهارات السحري» في الصفحة الرئيسية (المهارة المجهّزة + عدد الصفحات)
 */
(function initSkillBookStandaloneV56() {
  function bootSkillBookV56() {
    const _app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!_app) {
      setTimeout(bootSkillBookV56, 200);
      return;
    }
    if (window.__SKILL_BOOK_V56_LOADED__) return;
    window.__SKILL_BOOK_V56_LOADED__ = true;

    const ArenaApp = _app;

    const SKILLS_56 = [
      { id: 'sk_wind_slash',       name: 'ضربة الريح',      rarity: 'common',    icon: '🌪️', color: '#2dd4bf', desc: 'تفجير صف أفقي واحد لفتح الرقعة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_fire_burst',       name: 'ضربة النار',      rarity: 'common',    icon: '🔥', color: '#fb923c', desc: 'تفجير مربع 3×3 في منتصف الرقعة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_ice_lance',        name: 'رمح الجليد',      rarity: 'common',    icon: '❄️', color: '#38bdf8', desc: 'تفجير عمود رأسي وفك تجميد حجرين (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_earth_quake',      name: 'رجفة الأرض',      rarity: 'common',    icon: '🪨', color: '#d97706', desc: 'كسر الأقفال عن 3 أحجار مقفلة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_spark_bolt',       name: 'شرارة البرق',     rarity: 'common',    icon: '⚡', color: '#facc15', desc: 'تدمير 4 أحجار متفرقة لفتح مسار سقوط (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_order_pulse',      name: 'نبضة الترتيب',    rarity: 'common',    icon: '🧭', color: '#eab308', desc: 'إعادة ترتيب ذكية لتهيئة مطابقة قوية (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_flame_cross',      name: 'صليب اللهب',      rarity: 'rare',      icon: '⚔️', color: '#ef4444', desc: 'تفجير تقاطع + (9 مكعبات) وفك أقفالها (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_frost_nova',       name: 'عاصفة الصقيع',    rarity: 'rare',      icon: '💠', color: '#22d3ee', desc: 'إزالة التجميد في 3×3 وإبراز أفضل مطابقة (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_shadow_veil',      name: 'عباءة الظل',      rarity: 'rare',      icon: '🌑', color: '#9333ea', desc: 'صد هجمة التشتيت القادمة من الزعيم أو الحارس (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_storm_chain',      name: 'سلسلة العاصفة',   rarity: 'rare',      icon: '⛈️', color: '#60a5fa', desc: 'صاعقة ترتد بين 6 أحجار لفتح مسار نظيف (مرة/جولة، بلا نقاط إضافية)' },
      { id: 'sk_phoenix_wing',     name: 'جناح العنقاء',    rarity: 'epic',      icon: '🦅', color: '#f97316', desc: 'مسح قطري X من 9 مكعبات + حماية الكومبو لحركة (بلا نقاط إضافية)' },
      { id: 'sk_crystal_prism',    name: 'منشور الكريستال', rarity: 'epic',      icon: '💎', color: '#a855f7', desc: 'فك أقفال 3 أحجار ومواءمة لونها لتهيئة مطابقة (بلا نقاط إضافية)' },
      { id: 'sk_titan_seal',       name: 'ختم الجبابرة',    rarity: 'epic',      icon: '🛡️', color: '#f59e0b', desc: 'تدمير 3×3 + إلغاء تشويش الحارس في الطابق (بلا نقاط إضافية)' },
      { id: 'sk_galaxy_rift',      name: 'صدع المجرة',      rarity: 'legendary', icon: '🌌', color: '#c084fc', desc: 'مسح 11 مكعباً بنمط نجمة كونية + فك الأقفال وحماية الكومبو' },
      { id: 'sk_emperor_judgment', name: 'حكم الإمبراطور',  rarity: 'legendary', icon: '👑', color: '#fde047', desc: 'إنزال 3 سيوف ضوئية ملكية تمسح 11 مكعباً + صد تشتيت الحارس' }
    ];

    const RARITY_LABELS = {
      common:    { ar: 'عادية',    bg: 'rgba(148,163,184,0.2)', bd: '#94a3b8', glow: 'rgba(148,163,184,0.45)' },
      rare:      { ar: 'نادرة',    bg: 'rgba(56,189,248,0.18)',  bd: '#38bdf8', glow: 'rgba(56,189,248,0.65)' },
      epic:      { ar: 'ملحمية',   bg: 'rgba(168,85,247,0.2)',   bd: '#a855f7', glow: 'rgba(168,85,247,0.75)' },
      legendary: { ar: 'أسطورية',  bg: 'rgba(250,204,21,0.22)',  bd: '#facc15', glow: 'rgba(250,204,21,0.88)' }
    };

    if (!document.getElementById('skillBookV56Styles')) {
      const st = document.createElement('style');
      st.id = 'skillBookV56Styles';
      st.textContent = `
        #skillBookModal50 {
          position: fixed; inset: 0; z-index: 980; background: rgba(2,6,23,0.88);
          display: none; align-items: center; justify-content: center; padding: 12px;
          backdrop-filter: blur(6px);
        }
        #skillBookModal50.open50 { display: flex; }
        .sb-panel50 {
          width: 100%; max-width: 480px; max-height: 88vh; overflow-y: auto;
          background: #0b1224; border: 1.5px solid rgba(250,204,21,0.45);
          border-radius: 18px; padding: 14px; color: #e2e8f0;
        }
        .sb-tabs50 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 10px 0; }
        .sb-tab50 {
          padding: 8px 6px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.28);
          background: rgba(15,23,42,0.85); color: #cbd5e1; font-size: 0.74rem; font-weight: 800; cursor: pointer;
        }
        .sb-tab50.active { background: linear-gradient(135deg, #f59e0b, #d97706); color: #0f172a; border-color: #fde047; }
        .sb-filters56 { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 8px; }
        .sb-fbtn56 {
          flex: 0 0 auto; padding: 5px 10px; border-radius: 999px; font-size: 0.68rem; font-weight: 800;
          border: 1px solid rgba(148,163,184,0.3); background: rgba(15,23,42,0.85); color: #cbd5e1; cursor: pointer;
        }
        .sb-fbtn56.active { background: rgba(250,204,21,0.22); border-color: #facc15; color: #fde047; }
        .sb-card50 {
          background: rgba(15,23,42,0.82); border-radius: 13px; padding: 10px; margin-bottom: 8px;
          border: 1px solid rgba(148,163,184,0.22);
        }
        #inGameSkillBtn50 {
          position: fixed; bottom: 58px; right: 12px; z-index: 945;
          padding: 8px 12px; border-radius: 14px; border: 1.5px solid #facc15;
          background: linear-gradient(135deg, #4c1d95, #1e1b4b); color: #fef08a;
          font-size: 0.74rem; font-weight: 900; cursor: pointer;
          box-shadow: 0 4px 16px rgba(124,58,237,0.5);
        }
        #inGameSkillBtn50:disabled { opacity: 0.52; cursor: not-allowed; }
        @keyframes chestPop56 {
          0%   { opacity: 0; transform: scale(0.55) rotate(-6deg); }
          45%  { opacity: 1; transform: scale(1.08) rotate(3deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        #chestRevealOverlay56 {
          position: fixed; inset: 0; z-index: 992; background: rgba(2,6,23,0.86);
          display: none; align-items: center; justify-content: center; padding: 18px;
          backdrop-filter: blur(6px);
        }
        #chestRevealOverlay56.open56 { display: flex; }
        .cr-box56 {
          width: 100%; max-width: 340px; border-radius: 20px; padding: 20px 16px;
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

    // نافذة الكتاب والسوق
    let modal = document.getElementById('skillBookModal50');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'skillBookModal50';
      modal.innerHTML = `
        <div class="sb-panel50">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="color:#fde047;font-size:1rem;">📖 كتاب المهارات السحري (15 مهارة)</strong>
            <button type="button" id="closeSkillBook50" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:4px 10px;font-weight:800;cursor:pointer;">إغلاق</button>
          </div>
          <div class="sb-tabs50">
            <button type="button" class="sb-tab50 active" data-sbtab="book">📖 الكتاب (15)</button>
            <button type="button" class="sb-tab50" data-sbtab="chest">🎁 الصندوق والصهر</button>
            <button type="button" class="sb-tab50" data-sbtab="market">🏪 سوق الصفحات (2%)</button>
          </div>
          <div id="sbContent50"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    // نافذة أنيميشن فتح الصندوق (Chest Reveal)
    let revealOv = document.getElementById('chestRevealOverlay56');
    if (!revealOv) {
      revealOv = document.createElement('div');
      revealOv.id = 'chestRevealOverlay56';
      revealOv.innerHTML = `
        <div class="cr-box56" id="crBox56">
          <div id="crRarity56" style="display:inline-block;padding:3px 12px;border-radius:999px;font-size:0.72rem;font-weight:900;margin-bottom:8px;"></div>
          <div id="crIcon56" style="font-size:3.2rem;margin:6px 0;">📖</div>
          <div id="crName56" style="font-size:1.1rem;font-weight:900;margin-bottom:4px;"></div>
          <div id="crDesc56" style="font-size:0.78rem;color:#cbd5e1;margin-bottom:14px;"></div>
          <button type="button" id="crCloseBtn56" style="width:100%;padding:9px;border:none;border-radius:11px;background:linear-gradient(135deg,#facc15,#d97706);color:#0f172a;font-weight:900;font-size:0.84rem;cursor:pointer;">✨ رائع!</button>
        </div>
      `;
      document.body.appendChild(revealOv);
      document.getElementById('crCloseBtn56').onclick = () => revealOv.classList.remove('open56');
      revealOv.onclick = (e) => { if (e.target === revealOv) revealOv.classList.remove('open56'); };
    }

    // طبقة المؤثر البصري السريع للمهارة داخل البرج
    let fxOv = document.getElementById('skillFxOverlay56');
    if (!fxOv) {
      fxOv = document.createElement('div');
      fxOv.id = 'skillFxOverlay56';
      document.body.appendChild(fxOv);
    }

    let activeSbTab = 'book';
    let bookFilter = 'all';
    let marketFilter = 'all';
    let marketListings56 = [];

    function getSkillState() {
      const p = ArenaApp.profile || {};
      return {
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

    // 4) تحديث الملخص الحيّ على زر «📖 كتاب المهارات السحري» في الصفحة الرئيسية
    function syncHomeBookSummary56() {
      const btn = document.getElementById('magicSkillBookBtn50');
      if (!btn) return;
      const stData = getSkillState();
      const totalPages = Object.values(stData.pages).reduce((acc, v) => acc + Math.max(0, Number(v || 0)), 0);
      const unlockedCount = SKILLS_56.filter((s) => stData.unlocked[s.id] || Number(stData.pages[s.id] || 0) >= 10).length;
      const eqMeta = SKILLS_56.find((s) => s.id === stData.equipped);
      const eqLine = eqMeta
        ? `المجهّزة: ${eqMeta.icon} ${eqMeta.name} • مفتوح ${unlockedCount}/15 • ${totalPages} صفحة`
        : `15 مهارة • مفتوح ${unlockedCount}/15 • ${totalPages} صفحة • سوق اللاعبين (2%)`;
      btn.innerHTML = `
        <div>
          <div style="font-size:0.92rem;font-weight:900;color:#fde047;">📖 كتاب المهارات السحري</div>
          <div style="font-size:0.7rem;color:#ddd6fe;">${eqLine}</div>
        </div>
        <span style="font-size:1.35rem;">${eqMeta ? eqMeta.icon : '✨'}</span>
      `;
    }

    function showChestReveal56(rolled, pageCount, justUnlocked) {
      if (!rolled) return;
      const rl = RARITY_LABELS[rolled.rarity] || RARITY_LABELS.common;
      const box = document.getElementById('crBox56');
      box.style.border = `2px solid ${rl.bd}`;
      box.style.boxShadow = `0 0 38px ${rl.glow}`;
      const rEl = document.getElementById('crRarity56');
      rEl.textContent = `ندرة: ${rl.ar}`;
      rEl.style.background = rl.bg;
      rEl.style.border = `1px solid ${rl.bd}`;
      rEl.style.color = rl.bd;
      document.getElementById('crIcon56').textContent = rolled.icon || '📖';
      const nEl = document.getElementById('crName56');
      nEl.textContent = rolled.name || rolled.id;
      nEl.style.color = rolled.color || '#fde047';
      document.getElementById('crDesc56').textContent = justUnlocked
        ? `🎉 اكتملت 10/10 صفحات وتم فتح المهارة بالكامل!`
        : `حصلت على صفحة جديدة — تقدمك الآن: ${pageCount}/10 صفحات`;
      revealOv.classList.add('open56');
      if (navigator.vibrate) {
        try {
          navigator.vibrate(rolled.rarity === 'legendary' ? [45, 30, 60, 30, 80] : (rolled.rarity === 'epic' ? [35, 25, 45] : [25]));
        } catch (_) {}
      }
    }

    function renderFilterBar(current, handlerName) {
      const items = [
        { k: 'all', lbl: 'الكل' },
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
      syncHomeBookSummary56();

      if (activeSbTab === 'book') {
        const list = SKILLS_56.filter((s) => bookFilter === 'all' || s.rarity === bookFilter);
        box.innerHTML = renderFilterBar(bookFilter, 'setBookFilter') + list.map((s) => {
          const cnt = Number(stData.pages[s.id] || 0);
          const isUnlocked = Boolean(stData.unlocked[s.id] || cnt >= 10);
          const isEq = stData.equipped === s.id;
          const rl = RARITY_LABELS[s.rarity];
          const pct = Math.min(100, Math.round((Math.min(cnt, 10) / 10) * 100));
          return `
            <div class="sb-card50" style="border-color:${rl.bd};">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <div><span style="font-size:1.1rem;">${s.icon}</span> <strong style="color:${s.color};">${s.name}</strong></div>
                <span style="font-size:0.66rem;padding:2px 7px;border-radius:999px;background:${rl.bg};border:1px solid ${rl.bd};">${rl.ar} • ${cnt}/10</span>
              </div>
              <div style="font-size:0.72rem;color:#cbd5e1;margin:5px 0;">${s.desc}</div>
              <div style="height:6px;background:rgba(148,163,184,0.2);border-radius:999px;overflow:hidden;margin-bottom:7px;">
                <div style="height:100%;width:${pct}%;background:${s.color};"></div>
              </div>
              <div style="display:flex;gap:6px;">
                ${isUnlocked
                  ? `<button type="button" onclick="window.SkillBook50.equip('${isEq ? '' : s.id}')" style="flex:1;padding:6px;border:none;border-radius:8px;background:${isEq ? '#334155' : 'linear-gradient(135deg,#22c55e,#16a34a)'};color:#fff;font-weight:800;font-size:0.72rem;cursor:pointer;">${isEq ? '✅ مجهّزة (إلغاء)' : '⚔️ تجهيز للمعركة'}</button>`
                  : `<button type="button" disabled style="flex:1;padding:6px;border:none;border-radius:8px;background:#1e293b;color:#64748b;font-weight:700;font-size:0.7rem;">🔒 اجمع ${Math.max(0, 10 - cnt)} صفحات</button>`
                }
                ${cnt > 0
                  ? `<button type="button" onclick="window.SkillBook50.promptList('${s.id}')" style="padding:6px 10px;border:1px solid #facc15;border-radius:8px;background:rgba(250,204,21,0.12);color:#fde047;font-weight:800;font-size:0.7rem;cursor:pointer;">🏪 بيع صفحة</button>`
                  : ''
                }
              </div>
            </div>
          `;
        }).join('');
      } else if (activeSbTab === 'chest') {
        const chestPrice = stData.cfg.skillChestPrice || 35;
        box.innerHTML = `
          <div class="sb-card50" style="border-color:#facc15;text-align:center;">
            <div style="font-size:2rem;">🎁📖</div>
            <strong style="color:#fde047;font-size:0.95rem;">صندوق صفحات المهارات</strong>
            <p style="font-size:0.74rem;color:#cbd5e1;margin:6px 0;">يمنحك صفحة مهارة واحدة عشوائية (عادية 55% • نادرة 28% • ملحمية 13% • أسطورية 4%)</p>
            <button type="button" onclick="window.SkillBook50.openChest()" style="width:100%;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg,#facc15,#d97706);color:#0f172a;font-weight:900;font-size:0.84rem;cursor:pointer;">✨ فتح صندوق المهارات (${chestPrice} عملة)</button>
          </div>
          <div class="sb-card50" style="border-color:#a855f7;">
            <strong style="color:#d8b4fe;font-size:0.86rem;">🔥 صهر الصفحات المكررة (5 ← 1 أندر)</strong>
            <p style="font-size:0.7rem;color:#94a3b8;margin:4px 0 8px;">احرق 5 صفحات من نفس الندرة لتحصل على صفحة واحدة عشوائية من الندرة الأعلى مباشرة:</p>
            <div style="display:grid;gap:6px;">
              <button type="button" onclick="window.SkillBook50.forge('common')" style="padding:8px;border:1px solid #38bdf8;border-radius:9px;background:rgba(56,189,248,0.12);color:#7dd3fc;font-weight:800;font-size:0.74rem;cursor:pointer;">5 صفحات عادية ⬅️ 1 صفحة نادرة</button>
              <button type="button" onclick="window.SkillBook50.forge('rare')" style="padding:8px;border:1px solid #a855f7;border-radius:9px;background:rgba(168,85,247,0.14);color:#d8b4fe;font-weight:800;font-size:0.74rem;cursor:pointer;">5 صفحات نادرة ⬅️ 1 صفحة ملحمية</button>
              <button type="button" onclick="window.SkillBook50.forge('epic')" style="padding:8px;border:1px solid #facc15;border-radius:9px;background:rgba(250,204,21,0.14);color:#fde047;font-weight:800;font-size:0.74rem;cursor:pointer;">5 صفحات ملحمية ⬅️ 1 صفحة أسطورية 👑</button>
            </div>
          </div>
        `;
      } else {
        box.innerHTML = renderFilterBar(marketFilter, 'setMarketFilter') + `<div style="text-align:center;font-size:0.76rem;color:#94a3b8;padding:12px;">جاري تحميل عروض السوق...</div>`;
        const res = await ArenaApp.api('/market/listings', {});
        marketListings56 = (res && Array.isArray(res.listings)) ? res.listings : [];
        const filtered = marketListings56.filter((l) => marketFilter === 'all' || l.rarity === marketFilter);
        if (!filtered.length) {
          box.innerHTML = renderFilterBar(marketFilter, 'setMarketFilter') + `<div class="sb-card50" style="text-align:center;color:#94a3b8;font-size:0.78rem;">لا توجد صفحات معروضة بهذه الفئة حالياً.<br/>يمكنك عرض أي صفحة تملكها للبيع من تبويب «📖 الكتاب».</div>`;
          return;
        }
        box.innerHTML = renderFilterBar(marketFilter, 'setMarketFilter') + `
          <div style="font-size:0.7rem;color:#94a3b8;margin-bottom:8px;">عمولة السوق: <b style="color:#fde047;">2% فقط</b> — العروض مرتبة من الأرخص للأغلى:</div>
          ${filtered.map((l) => {
            const meta = SKILLS_56.find((x) => x.id === l.skillId) || { name: l.skillId, icon: '📖', color: '#fff', rarity: 'common' };
            const rl = RARITY_LABELS[meta.rarity] || RARITY_LABELS.common;
            return `
              <div class="sb-card50" style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-color:${rl.bd};">
                <div>
                  <div><span>${meta.icon}</span> <strong style="color:${meta.color};font-size:0.82rem;">${meta.name}</strong></div>
                  <div style="font-size:0.68rem;color:#94a3b8;">الندرة: ${rl.ar} • السعر: <b style="color:#fde047;">${l.price} عملة</b></div>
                </div>
                ${l.isMine
                  ? `<button type="button" onclick="window.SkillBook50.cancelListing('${l.id}')" style="padding:6px 10px;border:none;border-radius:8px;background:#ef4444;color:#fff;font-weight:800;font-size:0.72rem;cursor:pointer;">إلغاء عرضي</button>`
                  : `<button type="button" onclick="window.SkillBook50.buyListing('${l.id}', ${l.price})" style="padding:6px 12px;border:none;border-radius:8px;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:800;font-size:0.72rem;cursor:pointer;">شراء (${l.price})</button>`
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
          if (res.rolled) showChestReveal56(res.rolled, res.pageCount || 1, Boolean(res.justUnlocked));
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
          if (res.reward) showChestReveal56(res.reward, res.pageCount || 1, (res.pageCount || 0) >= 10);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      async promptList(skillId) {
        const meta = SKILLS_56.find((x) => x.id === skillId);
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
    modal.querySelectorAll('.sb-tab50').forEach((btn) => {
      btn.onclick = () => {
        activeSbTab = btn.dataset.sbtab;
        modal.querySelectorAll('.sb-tab50').forEach((b) => b.classList.toggle('active', b === btn));
        renderSbContent();
      };
    });

    // 1) التنفيذ القتالي والبصري الفعلي للمهارات الـ 15 داخل برج التحدي (مرة/جولة، 0 نقاط إضافية)
    function fireSkillVisual56(meta) {
      if (!fxOv) return;
      const rl = RARITY_LABELS[meta.rarity] || RARITY_LABELS.common;
      fxOv.style.background = `radial-gradient(circle, ${meta.color}cc 0%, ${rl.glow} 42%, transparent 72%)`;
      fxOv.style.boxShadow = `0 0 42px ${rl.glow}`;
      fxOv.classList.remove('fire56');
      void fxOv.offsetWidth;
      fxOv.classList.add('fire56');
      setTimeout(() => fxOv && fxOv.classList.remove('fire56'), 540);
    }

    function executeSkillEffect56(engineRef, meta) {
      fireSkillVisual56(meta);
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

    let usedSkillInRound56 = false;
    let skillCharge56 = 0;

    function renderInGameSkillBtn56(engineRef) {
      const eqId = ArenaApp.profile && ArenaApp.profile.equippedSkillId;
      const tVisible = document.querySelector('#towerBoard, .tower-board, #tmBoardCanvas');
      let btn = document.getElementById('inGameSkillBtn50');
      if (!eqId || !tVisible || tVisible.offsetParent === null) {
        if (btn) btn.remove();
        return;
      }
      const meta = SKILLS_56.find((s) => s.id === eqId);
      if (!meta) return;
      if (!btn) {
        btn = document.createElement('button');
        btn.id = 'inGameSkillBtn50';
        btn.type = 'button';
        document.body.appendChild(btn);
      }
      const ready = !usedSkillInRound56 && skillCharge56 >= 100;
      btn.disabled = !ready;
      btn.innerHTML = usedSkillInRound56
        ? `✅ ${meta.name} (استُخدمت)`
        : ready
          ? `${meta.icon} فعّل ${meta.name}!`
          : `${meta.icon} ${meta.name} (${Math.min(100, skillCharge56)}%)`;

      btn.onclick = () => {
        if (usedSkillInRound56 || skillCharge56 < 100) return;
        usedSkillInRound56 = true;
        executeSkillEffect56(engineRef, meta);
        if (ArenaApp.toast) ArenaApp.toast(`${meta.icon} تفعيل مهارة (${meta.name})!`, false);
        if (navigator.vibrate) { try { navigator.vibrate([30, 20, 45]); } catch (_) {} }
        renderInGameSkillBtn56(engineRef);
      };
    }

    if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
      const TEProto56 = window.MoaathTowerEngine.TowerEngine.prototype;
      const origStart56 = TEProto56.start;
      const origEmit56 = TEProto56._emit;
      const origFinish56 = TEProto56._finishGame;

      TEProto56.start = function(...args) {
        usedSkillInRound56 = false;
        skillCharge56 = 0;
        setTimeout(() => renderInGameSkillBtn56(this), 250);
        return origStart56.apply(this, args);
      };
      TEProto56._emit = function(ev, payload) {
        if (ev === 'matchCleared' || ev === 'combo') {
          skillCharge56 = Math.min(100, skillCharge56 + 20);
          renderInGameSkillBtn56(this);
        }
        return origEmit56.apply(this, arguments);
      };
      TEProto56._finishGame = function(...args) {
        document.getElementById('inGameSkillBtn50')?.remove();
        return origFinish56.apply(this, args);
      };
    }

    setTimeout(syncHomeBookSummary56, 600);
    setInterval(syncHomeBookSummary56, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSkillBookV56);
  } else {
    bootSkillBookV56();
  }
})();
