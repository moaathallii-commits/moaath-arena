/**
 * Moaath Arena World — Pro Social & Competitive Module (v76 Batch 6 — Final)
 * المسار في GitHub: js/arena_social_pro.js
 * الميزات المضافة في الدفعة 6 والأخيرة:
 * 1. قاعة المشاهير (Hall of Fame): بطاقة تفاعلية تعرض بطل الرقم القياسي التاريخي وأبطال المنصة
 * 2. زر «⚔️ تحدّي المتصدر» ومعاينة بطاقة البطل مباشرة من لوحة المتصدرين (الذهبي/الفضي/البرونزي و 4..7)
 * 3. إشعار فوري داخل اللعبة عند فقدان المركز الأول (#1) في البطولة الأسبوعية مع الفارق الدقيق
 */
(function initArenaSocialProV76() {
  if (window.__ARENA_SOCIAL_PRO_V76__) return;
  window.__ARENA_SOCIAL_PRO_V76__ = true;

  const LAST_RANK_KEY = 'moaath_last_weekly_rank_v76';
  const HOF_ARCHIVE_KEY = 'moaath_hof_archive_v76';

  if (!document.getElementById('arenaSocialProV76Styles')) {
    const st = document.createElement('style');
    st.id = 'arenaSocialProV76Styles';
    st.textContent = `
      .soc76-hof-btn {
        width: 100%;
        margin: 8px 0 6px;
        padding: 9px 12px;
        border-radius: 13px;
        border: 1px solid rgba(250, 204, 21, 0.5);
        background: linear-gradient(135deg, rgba(88, 28, 135, 0.45), rgba(15, 23, 42, 0.92));
        color: #fef08a;
        font-size: 0.78rem;
        font-weight: 900;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .soc76-chal-btn {
        margin-top: 4px;
        padding: 3px 8px;
        border-radius: 999px;
        border: 1px solid rgba(250, 204, 21, 0.55);
        background: rgba(250, 204, 21, 0.14);
        color: #fde047;
        font-size: 0.64rem;
        font-weight: 900;
        cursor: pointer;
      }
      #soc76OvertakeBanner {
        position: fixed;
        top: 56px;
        left: 50%;
        transform: translateX(-50%) translateY(-20px);
        z-index: 2920;
        width: 92%;
        max-width: 400px;
        padding: 12px 14px;
        border-radius: 16px;
        background: linear-gradient(135deg, #7f1d1d, #991b1b, #0f172a);
        border: 1.5px solid #facc15;
        color: #fef2f2;
        font-size: 0.78rem;
        font-weight: 800;
        box-shadow: 0 12px 32px rgba(0,0,0,0.65);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        opacity: 0;
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      #soc76OvertakeBanner.show76 {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #soc76Modal {
        position: fixed;
        inset: 0;
        background: rgba(2, 6, 23, 0.82);
        backdrop-filter: blur(6px);
        z-index: 2950;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .soc76-modal-card {
        width: 100%;
        max-width: 380px;
        background: linear-gradient(160deg, #0f172a, #1e1b4b);
        border: 1.5px solid rgba(250, 204, 21, 0.65);
        border-radius: 20px;
        padding: 18px 15px;
        color: #f8fafc;
        text-align: center;
        box-shadow: 0 20px 50px rgba(0,0,0,0.75);
      }
      .soc76-hof-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 10px;
        border-radius: 12px;
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(250,204,21,0.2);
        margin-bottom: 6px;
        font-size: 0.76rem;
        text-align: right;
      }
    `;
    document.head.appendChild(st);
  }

  function getAvUrl(cid) {
    return (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
      ? window.ArenaVoice.getCharImgUrl(cid || 'buddy')
      : `./assets/chars/${cid || 'buddy'}.jpg`;
  }

  function closeSocialModal() {
    const m = document.getElementById('soc76Modal');
    if (m) m.remove();
  }

  // 1) إشعار فوري عند فقدان المركز الأول (#1)
  function checkRankOneOvertake(w) {
    if (!w || !Array.isArray(w.top7) || !w.top7.length) return;
    const myRank = Number(w.myRank || 0);
    const myBest = Number(w.myBest || 0);
    const prevRank = Number(localStorage.getItem(LAST_RANK_KEY) || 0);

    if (prevRank === 1 && myRank > 1) {
      const leader = w.top7[0];
      const gap = Math.max(1, Number(leader.bestScore || 0) - myBest);
      showOvertakeAlert(leader.displayName || 'منافس', gap);
    }
    if (myRank > 0) {
      localStorage.setItem(LAST_RANK_KEY, String(myRank));
    }
  }

  function showOvertakeAlert(leaderName, gapPts) {
    const old = document.getElementById('soc76OvertakeBanner');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'soc76OvertakeBanner';
    el.innerHTML = `
      <div style="text-align:right;line-height:1.45;">
        <div style="color:#fde047;font-weight:900;">🚨 تنبيه الصدارة!</div>
        <div>تجاوزك <b>${leaderName}</b> في البطولة الأسبوعية بفارق <b>${gapPts.toLocaleString()}</b> نقطة!</div>
      </div>
      <button type="button" class="btn btn-gold" style="padding:6px 10px;font-size:0.72rem;white-space:nowrap;margin:0;" id="soc76ReclaimBtn">استعد عرشك</button>
    `;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show76'));
    document.getElementById('soc76ReclaimBtn').onclick = () => {
      el.remove();
      const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
      if (app && typeof app.startWeeklyFlow === 'function') app.startWeeklyFlow('tower_match');
    };
    setTimeout(() => {
      if (el.parentNode) {
        el.classList.remove('show76');
        setTimeout(() => el.remove(), 300);
      }
    }, 8000);
  }

  // 2) بطاقة معاينة وتحدّي المتصدر مباشرة
  function openChallengePlayerModal(playerRow) {
    closeSocialModal();
    const ov = document.createElement('div');
    ov.id = 'soc76Modal';
    ov.onclick = (e) => { if (e.target === ov) closeSocialModal(); };

    const av = getAvUrl(playerRow.characterId);
    const name = playerRow.displayName || 'بطل الساحة';
    const score = Number(playerRow.bestScore || 0).toLocaleString();
    const rank = playerRow.rank || '?';

    ov.innerHTML = `
      <div class="soc76-modal-card">
        <div style="font-size:0.7rem;color:#fde047;font-weight:800;margin-bottom:8px;">⚔️ بطاقة المنافس</div>
        <img src="${av}" onerror="this.src='./assets/chars/buddy.jpg'" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2.5px solid #facc15;box-shadow:0 0 18px rgba(250,204,21,0.35);" alt="" />
        <h3 style="margin:8px 0 4px;color:#fff;font-size:1.05rem;">${name}</h3>
        <div style="font-size:0.78rem;color:#7dd3fc;margin-bottom:12px;">
          المركز <b>#${rank}</b> • أفضل نتيجة: <b>${score}</b> نقطة
        </div>
        <div style="display:grid;gap:8px;">
          <button type="button" class="btn btn-gold" style="width:100%;margin:0;" id="soc76GoPvpBtn">⚔️ تحدّي ${name} في ساحة PvP</button>
          <button type="button" class="btn btn-outline" style="width:100%;margin:0;" id="soc76CloseModalBtn">إغلاق</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    document.getElementById('soc76CloseModalBtn').onclick = closeSocialModal;
    document.getElementById('soc76GoPvpBtn').onclick = () => {
      closeSocialModal();
      const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
      if (!app) return;
      if (typeof app.switchTab === 'function') app.switchTab('pvp');
      if (typeof app.toast === 'function') app.toast(`⚔️ أنشئ تحدياً الآن وشارك الرابط مع ${name}!`);
    };
  }

  // 3) حفظ وعرض قاعة المشاهير (Hall of Fame)
  function saveHofSnapshot(app, w) {
    try {
      const data = JSON.parse(localStorage.getItem(HOF_ARCHIVE_KEY) || '{}');
      const rec = app && app.profile && app.profile.records && app.profile.records.tower_match;
      if (rec && rec.holderName && Number(rec.currentRecord || 0) > 0) {
        data.recordChampion = {
          name: rec.holderName,
          score: Number(rec.currentRecord),
          charId: rec.holderCharacterId || 'buddy'
        };
      }
      if (w && Array.isArray(w.top7) && w.top7[0]) {
        data.weeklyLeader = {
          name: w.top7[0].displayName,
          score: Number(w.top7[0].bestScore || 0),
          charId: w.top7[0].characterId || 'buddy',
          prize: Number(w.top7[0].prizePts || 0)
        };
      }
      localStorage.setItem(HOF_ARCHIVE_KEY, JSON.stringify(data));
      return data;
    } catch (_) { return {}; }
  }

  function openHallOfFameModal(app, w) {
    closeSocialModal();
    const hof = saveHofSnapshot(app, w);
    const ov = document.createElement('div');
    ov.id = 'soc76Modal';
    ov.onclick = (e) => { if (e.target === ov) closeSocialModal(); };

    const recHtml = hof.recordChampion
      ? `<div class="soc76-hof-item">
           <div style="display:flex;align-items:center;gap:8px;">
             <img src="${getAvUrl(hof.recordChampion.charId)}" onerror="this.src='./assets/chars/buddy.jpg'" style="width:36px;height:36px;border-radius:50%;border:1.5px solid #facc15;object-fit:cover;" />
             <div><div style="color:#fde047;font-weight:900;">👑 أسطورة الرقم القياسي</div><div><b>${hof.recordChampion.name}</b></div></div>
           </div>
           <b style="color:#7dd3fc;">${hof.recordChampion.score.toLocaleString()} نقطة</b>
         </div>`
      : `<div class="soc76-hof-item"><span>👑 أسطورة الرقم القياسي</span><span style="color:#94a3b8;">بانتظار البطل</span></div>`;

    const wkHtml = hof.weeklyLeader
      ? `<div class="soc76-hof-item">
           <div style="display:flex;align-items:center;gap:8px;">
             <img src="${getAvUrl(hof.weeklyLeader.charId)}" onerror="this.src='./assets/chars/buddy.jpg'" style="width:36px;height:36px;border-radius:50%;border:1.5px solid #38bdf8;object-fit:cover;" />
             <div><div style="color:#7dd3fc;font-weight:900;">🏆 متصدر الأسبوع الحالي</div><div><b>${hof.weeklyLeader.name}</b></div></div>
           </div>
           <div style="text-align:left;"><b style="color:#fff;">${hof.weeklyLeader.score.toLocaleString()}</b><br><small style="color:#4ade80;">🪙 ${hof.weeklyLeader.prize}</small></div>
         </div>`
      : `<div class="soc76-hof-item"><span>🏆 متصدر الأسبوع الحالي</span><span style="color:#94a3b8;">لا توجد نتائج بعد</span></div>`;

    ov.innerHTML = `
      <div class="soc76-modal-card">
        <div style="font-size:0.72rem;color:#fde047;font-weight:800;">🏛️ قاعة المشاهير — Hall of Fame</div>
        <h3 style="margin:4px 0 12px;color:#fff;font-size:1.02rem;">أبطال عالم تحديات معاذ</h3>
        ${recHtml}
        ${wkHtml}
        <button type="button" class="btn btn-gold" style="width:100%;margin-top:10px;" id="soc76CloseHofBtn">حسناً</button>
      </div>
    `;
    document.body.appendChild(ov);
    document.getElementById('soc76CloseHofBtn').onclick = closeSocialModal;
  }

  function hookSocialPro() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app || typeof app.renderWeekly !== 'function') {
      setTimeout(hookSocialPro, 300);
      return;
    }
    if (app.__socPro76Hooked) return;
    app.__socPro76Hooked = true;

    const origRenderWeekly = app.renderWeekly.bind(app);
    app.renderWeekly = function() {
      origRenderWeekly();
      const box = document.getElementById('weeklyContainer');
      const w = this.weeklyData && this.weeklyData[this.weeklyGame || 'tower_match'];
      if (!box || !w) return;
      box.style.display = '';

      checkRankOneOvertake(w);
      saveHofSnapshot(app, w);

      // إضافة زر «🏛️ قاعة المشاهير»
      let hofBtn = box.querySelector('#soc76HofBtn');
      if (!hofBtn) {
        hofBtn = document.createElement('button');
        hofBtn.id = 'soc76HofBtn';
        hofBtn.type = 'button';
        hofBtn.className = 'soc76-hof-btn';
        const prizeBtn = box.querySelector('#lb74PrizeDistBtn');
        if (prizeBtn && prizeBtn.nextSibling) box.insertBefore(hofBtn, prizeBtn.nextSibling);
        else box.appendChild(hofBtn);
      }
      hofBtn.innerHTML = '<span>🏛️ قاعة المشاهير (أبطال الساحة والرقم القياسي)</span><span>←</span>';
      hofBtn.onclick = () => openHallOfFameModal(app, w);

      // إضافة زر «⚔️ تحدّي» على منصات الأبطال (1..3) والصفوف (4..7)
      const wrap = box.querySelector('#globalLeaderboardWrap68');
      const top = Array.isArray(w.top7) ? w.top7 : [];
      if (wrap && top.length) {
        const slots = wrap.querySelectorAll('.glb-slot68');
        const slotOrder = [1, 0, 2];
        slots.forEach((slotEl, i) => {
          const r = top[slotOrder[i]];
          if (!r || r.isMe || slotEl.querySelector('.soc76-chal-btn')) return;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'soc76-chal-btn';
          b.textContent = '⚔️ تحدّي';
          b.onclick = (ev) => { ev.stopPropagation(); openChallengePlayerModal(r); };
          slotEl.appendChild(b);
        });

        const rows = wrap.querySelectorAll('.glb-row68');
        rows.forEach((rowEl, i) => {
          const r = top[3 + i];
          if (!r || r.isMe || rowEl.dataset.soc76Bound) return;
          rowEl.dataset.soc76Bound = '1';
          rowEl.style.cursor = 'pointer';
          rowEl.title = 'اضغط لمعاينة وتحدّي هذا اللاعب';
          rowEl.onclick = () => openChallengePlayerModal(r);
        });
      }
    };
  }

  hookSocialPro();
})();
