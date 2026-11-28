/**
 * Moaath Arena World — Magic Skill Book & Pages Market UI (v51 Standalone)
 * المسار في GitHub: js/skill_book_ui.js
 * - زر «📖 كتاب المهارات السحري» في الصفحة الرئيسية
 * - نافذة الكتاب (15 مهارة)، صندوق المهارات، صهر الصفحات (5 -> 1)، وسوق الصفحات (عمولة 2%)
 * - تفعيل المهارة المجهّزة مرة واحدة في الجولة داخل برج التحدي (0 نقاط إضافية)
 */
(function initSkillBookStandaloneV51() {
  function bootSkillBookV51() {
    if (typeof window.ArenaApp === 'undefined') {
      setTimeout(bootSkillBookV51, 250);
      return;
    }
    if (window.__SKILL_BOOK_V51_LOADED__) return;
    window.__SKILL_BOOK_V51_LOADED__ = true;

    const ArenaApp = window.ArenaApp;

    const SKILLS_51 = [
      { id: 'sk_wind_slash',       name: 'ضربة الريح',      rarity: 'common',    icon: '🌪️', color: '#2dd4bf', desc: 'تفجير صف أفقي واحد لفتح الرقعة (مرة/جولة، بلا نقاط)' },
      { id: 'sk_fire_burst',       name: 'ضربة النار',      rarity: 'common',    icon: '🔥', color: '#fb923c', desc: 'تفجير مربع 3×3 في منتصف الرقعة (مرة/جولة، بلا نقاط)' },
      { id: 'sk_ice_lance',        name: 'رمح الجليد',      rarity: 'common',    icon: '❄️', color: '#38bdf8', desc: 'تفجير عمود رأسي وفك تجميد حجرين (مرة/جولة، بلا نقاط)' },
      { id: 'sk_earth_quake',      name: 'رجفة الأرض',      rarity: 'common',    icon: '🪨', color: '#d97706', desc: 'كسر الأقفال عن 3 أحجار مقفلة (مرة/جولة، بلا نقاط)' },
      { id: 'sk_spark_bolt',       name: 'شرارة البرق',     rarity: 'common',    icon: '⚡', color: '#facc15', desc: 'تدمير 4 أحجار متفرقة لفتح مسار سقوط (مرة/جولة، بلا نقاط)' },
      { id: 'sk_order_pulse',      name: 'نبضة الترتيب',    rarity: 'common',    icon: '🧭', color: '#eab308', desc: 'إعادة ترتيب ذكية لتهيئة مطابقة قوية (مرة/جولة، بلا نقاط)' },
      { id: 'sk_flame_cross',      name: 'صليب اللهب',      rarity: 'rare',      icon: '⚔️', color: '#ef4444', desc: 'تفجير تقاطع + (9 مكعبات) وفك أقفالها (مرة/جولة، بلا نقاط)' },
      { id: 'sk_frost_nova',       name: 'عاصفة الصقيع',    rarity: 'rare',      icon: '💠', color: '#22d3ee', desc: 'إزالة التجميد في 3×3 وإبراز أفضل مطابقة (مرة/جولة، بلا نقاط)' },
      { id: 'sk_shadow_veil',      name: 'عباءة الظل',      rarity: 'rare',      icon: '🌑', color: '#9333ea', desc: 'صد هجمة التشتيت القادمة من الزعيم أو الحارس (مرة/جولة، بلا نقاط)' },
      { id: 'sk_storm_chain',      name: 'سلسلة العاصفة',   rarity: 'rare',      icon: '⛈️', color: '#60a5fa', desc: 'صاعقة ترتد بين 6 أحجار لفتح مسار نظيف (مرة/جولة، بلا نقاط)' },
      { id: 'sk_phoenix_wing',     name: 'جناح العنقاء',    rarity: 'epic',      icon: '🦅', color: '#f97316', desc: 'مسح قطري X من 9 مكعبات + حماية الكومبو لحركة (بلا نقاط)' },
      { id: 'sk_crystal_prism',    name: 'منشور الكريستال', rarity: 'epic',      icon: '💎', color: '#a855f7', desc: 'فك أقفال 3 أحجار ومواءمة لونها (بلا نقاط)' },
      { id: 'sk_titan_seal',       name: 'ختم الجبابرة',    rarity: 'epic',      icon: '🛡️', color: '#f59e0b', desc: 'تدمير 3×3 + إلغاء تشويش الحارس في الطابق (بلا نقاط)' },
      { id: 'sk_galaxy_rift',      name: 'صدع المجرة',      rarity: 'legendary', icon: '🌌', color: '#c084fc', desc: 'مسح 11 مكعباً بنمط نجمة كونية + فك الأقفال وحماية الكومبو' },
      { id: 'sk_emperor_judgment', name: 'حكم الإمبراطور',  rarity: 'legendary', icon: '👑', color: '#fde047', desc: 'إنزال 3 سيوف ضوئية ملكية تمسح 11 مكعباً + صد تشتيت الحارس' }
    ];

    const RARITY_LABELS = {
      common:    { ar: 'عادية',    bg: 'rgba(148,163,184,0.2)', bd: '#94a3b8' },
      rare:      { ar: 'نادرة',    bg: 'rgba(56,189,248,0.18)',  bd: '#38bdf8' },
      epic:      { ar: 'ملحمية',   bg: 'rgba(168,85,247,0.2)',   bd: '#a855f7' },
      legendary: { ar: 'أسطورية',  bg: 'rgba(250,204,21,0.22)',  bd: '#facc15' }
    };

    if (!document.getElementById('skillBookV51Styles')) {
      const st = document.createElement('style');
      st.id = 'skillBookV51Styles';
      st.textContent = `
        #magicSkillBookBtn50 {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          width: 100%; margin: 10px 0; padding: 11px 14px; border-radius: 16px;
          background: linear-gradient(135deg, rgba(88,28,135,0.92), rgba(30,27,75,0.95));
          border: 1.5px solid rgba(250,204,21,0.65); color: #fef9c3;
          box-shadow: 0 6px 20px rgba(124,58,237,0.35); cursor: pointer;
          text-align: right; font-family: inherit;
        }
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
      `;
      document.head.appendChild(st);
    }

    const modal = document.createElement('div');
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

    let activeSbTab = 'book';
    let marketListings51 = [];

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

    async function renderSbContent() {
      const box = document.getElementById('sbContent50');
      if (!box) return;
      const stData = getSkillState();

      if (activeSbTab === 'book') {
        box.innerHTML = SKILLS_51.map((s) => {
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
        box.innerHTML = `<div style="text-align:center;font-size:0.76rem;color:#94a3b8;padding:12px;">جاري تحميل عروض السوق...</div>`;
        const res = await ArenaApp.api('/market/listings', {});
        marketListings51 = (res && Array.isArray(res.listings)) ? res.listings : [];
        if (!marketListings51.length) {
          box.innerHTML = `<div class="sb-card50" style="text-align:center;color:#94a3b8;font-size:0.78rem;">لا توجد صفحات معروضة في السوق حالياً.<br/>يمكنك عرض أي صفحة تملكها للبيع من تبويب «📖 الكتاب».</div>`;
          return;
        }
        box.innerHTML = `
          <div style="font-size:0.7rem;color:#94a3b8;margin-bottom:8px;">عمولة السوق: <b style="color:#fde047;">2% فقط</b> — العروض مرتبة من الأرخص للأغلى:</div>
          ${marketListings51.map((l) => {
            const meta = SKILLS_51.find((x) => x.id === l.skillId) || { name: l.skillId, icon: '📖', color: '#fff', rarity: 'common' };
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
      async openChest() {
        const res = await ArenaApp.api('/skills/chest/open', {});
        if (res && res.ok) {
          if (ArenaApp.toast) ArenaApp.toast(res.message, false);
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
          if (ArenaApp.toast) ArenaApp.toast(res.message, false);
          if (ArenaApp.syncProfile) await ArenaApp.syncProfile();
          renderSbContent();
        }
      },
      async promptList(skillId) {
        const meta = SKILLS_51.find((x) => x.id === skillId);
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

    function injectHomeMagicBookBtn() {
      if (document.getElementById('magicSkillBookBtn50')) return;
      const compName = document.getElementById('companionName');
      const compCard = (compName && (compName.closest('.companion-box, .companion-card, .card, .glass-card, .panel') || compName.parentElement?.parentElement?.parentElement?.parentElement))
        || document.getElementById('homeScreen')
        || document.getElementById('tab-home');
      if (!compCard) return;
      const btn = document.createElement('button');
      btn.id = 'magicSkillBookBtn50';
      btn.type = 'button';
      btn.innerHTML = `
        <div>
          <div style="font-size:0.9rem;font-weight:900;color:#fde047;">📖 كتاب المهارات السحري</div>
          <div style="font-size:0.7rem;color:#ddd6fe;">15 مهارة • صندوق الصفحات • سوق اللاعبين (2%)</div>
        </div>
        <span style="font-size:1.35rem;">✨</span>
      `;
      btn.onclick = () => window.SkillBook50.open('book');
      compCard.insertAdjacentElement('afterend', btn);
    }
    setTimeout(injectHomeMagicBookBtn, 400);
    setInterval(injectHomeMagicBookBtn, 2500);

    let usedSkillInRound51 = false;
    let skillCharge51 = 0;

    function renderInGameSkillBtn51(engineRef) {
      const eqId = ArenaApp.profile && ArenaApp.profile.equippedSkillId;
      const tVisible = document.querySelector('#towerBoard, .tower-board, #tmBoardCanvas');
      let btn = document.getElementById('inGameSkillBtn50');
      if (!eqId || !tVisible || tVisible.offsetParent === null) {
        if (btn) btn.remove();
        return;
      }
      const meta = SKILLS_51.find((s) => s.id === eqId);
      if (!meta) return;
      if (!btn) {
        btn = document.createElement('button');
        btn.id = 'inGameSkillBtn50';
        btn.type = 'button';
        document.body.appendChild(btn);
      }
      const ready = !usedSkillInRound51 && skillCharge51 >= 100;
      btn.disabled = !ready;
      btn.innerHTML = usedSkillInRound51
        ? `✅ ${meta.name} (استُخدمت)`
        : ready
          ? `${meta.icon} فعّل ${meta.name}!`
          : `${meta.icon} ${meta.name} (${Math.min(100, skillCharge51)}%)`;

      btn.onclick = () => {
        if (usedSkillInRound51 || skillCharge51 < 100) return;
        usedSkillInRound51 = true;
        if (engineRef && engineRef.board && Array.isArray(engineRef.board.grid)) {
          let cleared = 0;
          for (const row of engineRef.board.grid) {
            for (const cell of row) {
              if (cell && typeof cell === 'object' && (cell.locked || cell.frozen)) {
                cell.locked = false; cell.frozen = false; cleared++;
                if (cleared >= 3) break;
              }
            }
            if (cleared >= 3) break;
          }
        }
        if (ArenaApp.toast) ArenaApp.toast(`${meta.icon} تفعيل مهارة (${meta.name})!`, false);
        if (navigator.vibrate) { try { navigator.vibrate([30, 20, 45]); } catch (_) {} }
        renderInGameSkillBtn51(engineRef);
      };
    }

    if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
      const TEProto51 = window.MoaathTowerEngine.TowerEngine.prototype;
      const origStart51 = TEProto51.start;
      const origEmit51 = TEProto51._emit;
      const origFinish51 = TEProto51._finishGame;

      TEProto51.start = function(...args) {
        usedSkillInRound51 = false;
        skillCharge51 = 0;
        setTimeout(() => renderInGameSkillBtn51(this), 250);
        return origStart51.apply(this, args);
      };
      TEProto51._emit = function(ev, payload) {
        if (ev === 'matchCleared' || ev === 'combo') {
          skillCharge51 = Math.min(100, skillCharge51 + 20);
          renderInGameSkillBtn51(this);
        }
        return origEmit51.apply(this, arguments);
      };
      TEProto51._finishGame = function(...args) {
        document.getElementById('inGameSkillBtn50')?.remove();
        return origFinish51.apply(this, args);
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSkillBookV51);
  } else {
    bootSkillBookV51();
  }
})();
