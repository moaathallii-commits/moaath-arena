/**
 * Moaath Arena World — Batch 6: Competitive, Economy & Social Pro (v91)
 * المسار في GitHub: js/arena_competitive_pro.js
 * يضم كامل ميزات الدفعة 6:
 * 1. شارتا الصدارة المستقلتان («👑 ملك الأسبوع» و«🏆 أسطورة الرقم القياسي») + اللقب المجهّز
 * 2. أرشيف أبطال آخر 5 أسابيع (Weekly Archive) داخل تبويب البطولة الأسبوعية
 * 3. متتبع «أقرب منافس فوقك» حيّاً أثناء اللعب الأسبوعي (#4 -> #3 -> #2 -> #1 -> الحارس المطلق)
 * 4. زر «⚔️ التحدي الثأري» (Revenge PvP) في لوحة المتصدرين
 * 5. بطاقة انتصار مصوّرة جاهزة لواتساب (Canvas PNG Victory Card) داخل شاشة نهاية الجولة
 * 6. المهمات الأسبوعية المتدرّجة (5 / 15 / 30 جولة) + شارة أول فوز يومي 2× XP
 * 7. نافذة الإنجازات والألقاب الدائمة (Achievements & Titles) مع إمكانية التجهيز
 * 8. نظام الفرق المصغّرة (Mini Squads — 3 إلى 5 أصدقاء) مع لوحة صدارة الفرق الأسبوعية
 */
(function initArenaCompetitiveProV90() {
  if (window.__ARENA_COMPETITIVE_PRO_V90__) return;
  window.__ARENA_COMPETITIVE_PRO_V90__ = true;

  if (!document.getElementById('arenaCompetitiveProV90Styles')) {
    const st = document.createElement('style');
    st.id = 'arenaCompetitiveProV90Styles';
    st.textContent = `
      .cp90-badge-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
      .cp90-champ-pill {
        display: inline-flex; align-items: center; gap: 3px;
        padding: 2px 8px; border-radius: 999px; font-size: 0.64rem; font-weight: 900; white-space: nowrap;
      }
      .cp90-champ-pill.weekly-king {
        background: linear-gradient(135deg, rgba(250,204,21,0.28), rgba(234,88,12,0.32));
        border: 1px solid #facc15; color: #fef08a; box-shadow: 0 0 10px rgba(250,204,21,0.35);
      }
      .cp90-champ-pill.record-legend {
        background: linear-gradient(135deg, rgba(168,85,247,0.3), rgba(56,189,248,0.28));
        border: 1px solid #c084fc; color: #f3e8ff; box-shadow: 0 0 10px rgba(192,132,252,0.35);
      }
      .cp90-champ-pill.ach-title {
        background: rgba(34, 197, 94, 0.16); border: 1px solid rgba(74, 222, 128, 0.55); color: #86efac;
      }
      .cp90-card {
        margin-top: 10px; padding: 10px 11px; border-radius: 14px;
        background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(56, 189, 248, 0.35); text-align: right;
      }
      .cp90-card-head {
        display: flex; justify-content: space-between; align-items: center; gap: 6px;
        margin-bottom: 8px; font-size: 0.78rem; font-weight: 900; color: #fde047;
      }
      .cp90-ms-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .cp90-ms-item {
        background: rgba(7, 12, 24, 0.9); border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 11px; padding: 7px 5px; text-align: center; font-size: 0.66rem;
      }
      .cp90-ms-item.ready { border-color: #facc15; background: rgba(250, 204, 21, 0.12); }
      .cp90-ms-item.done { border-color: #22c55e; opacity: 0.85; }
      .cp90-quick-hub { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin: 8px 0; }
      .cp90-hub-btn {
        padding: 8px 10px; border-radius: 12px; border: 1px solid rgba(250, 204, 21, 0.45);
        background: linear-gradient(135deg, rgba(30, 41, 59, 0.92), rgba(15, 23, 42, 0.95));
        color: #fde047; font-size: 0.74rem; font-weight: 900; cursor: pointer; text-align: center;
      }
      .cp90-hub-btn.squad { border-color: rgba(56, 189, 248, 0.55); color: #7dd3fc; }
      .cp90-arch-row {
        padding: 7px 9px; border-radius: 10px; background: rgba(7, 12, 24, 0.82);
        border: 1px solid rgba(148, 163, 184, 0.18); margin-bottom: 6px; font-size: 0.72rem;
      }
      #cp90Modal {
        position: fixed; inset: 0; z-index: 99997; background: rgba(2, 6, 23, 0.88);
        backdrop-filter: blur(6px); display: none; align-items: center; justify-content: center; padding: 14px;
      }
      #cp90Modal.open90 { display: flex; }
      .cp90-modal-card {
        width: 100%; max-width: 430px; max-height: 85vh; overflow-y: auto;
        background: linear-gradient(160deg, #0f172a, #090d1a); border: 1.5px solid #facc15;
        border-radius: 18px; padding: 14px; text-align: right; color: #e2e8f0;
      }
      .cp90-ach-row {
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
        padding: 8px 9px; border-radius: 11px; background: rgba(7, 12, 24, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.2); margin-bottom: 6px;
      }
      .cp90-ach-row.unlocked { border-color: rgba(250, 204, 21, 0.55); }
      .cp90-revenge-btn {
        padding: 5px 9px; border-radius: 9px; border: 1px solid #f43f5e;
        background: rgba(225, 29, 72, 0.22); color: #fda4af; font-size: 0.68rem; font-weight: 900;
        cursor: pointer; white-space: nowrap;
      }
    `;
    document.head.appendChild(st);
  }

  let cachedWeeklyArchive90 = [];
  let cachedChampionsMeta90 = null;
  let lastOvertakenRank90 = 99;

  function esc90(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getApp90() {
    return window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
  }

  function ensureModal90() {
    let m = document.getElementById('cp90Modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'cp90Modal';
      m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open90'); });
      document.body.appendChild(m);
    }
    return m;
  }

  function renderPlayerBadgesAndTitle90() {
    const app = getApp90();
    const prof = app && app.profile;
    if (!prof) return;
    const cm = prof.championsMeta || cachedChampionsMeta90 || {};
    const myPhone = String(prof.phone || '');
    const myName = String(prof.displayName || '');

    const isWeeklyKing = Boolean((cm.weeklyKingPhone && cm.weeklyKingPhone === myPhone) || (cm.weeklyKingName && cm.weeklyKingName === myName));
    const isRecordLegend = Boolean((cm.recordLegendPhone && cm.recordLegendPhone === myPhone) || (cm.recordLegendName && cm.recordLegendName === myName));
    const eqTitle = String(prof.equippedTitle || '').trim();
    const firstWinAvail = Boolean(prof.firstWinAvailableToday);

    const pills = [];
    if (isWeeklyKing) pills.push('<span class="cp90-champ-pill weekly-king">👑 ملك الأسبوع</span>');
    if (isRecordLegend) pills.push('<span class="cp90-champ-pill record-legend">🏆 أسطورة الرقم القياسي</span>');
    if (eqTitle) pills.push(`<span class="cp90-champ-pill ach-title">${esc90(eqTitle)}</span>`);
    if (firstWinAvail) pills.push('<span class="cp90-champ-pill weekly-king" style="border-color:#38bdf8;color:#7dd3fc;">⚡ أول فوز يومي 2× XP</span>');

    const compName = document.getElementById('companionName');
    if (compName && compName.parentNode) {
      let row = document.getElementById('cp90HomeBadgeRow');
      if (!row) {
        row = document.createElement('div');
        row.id = 'cp90HomeBadgeRow';
        row.className = 'cp90-badge-row';
        compName.parentNode.appendChild(row);
      }
      row.innerHTML = pills.join('');
    }
  }

  function triggerRevengePvp90(targetName = '') {
    const app = getApp90();
    if (!app) return;
    if (typeof app.switchTab === 'function') app.switchTab('pvp');
    if (typeof app.toast === 'function') {
      app.toast(targetName ? `⚔️ تحدّي ثأري مفتوح ضد ${targetName}! اختر الرهان وابدأ المواجهة.` : '⚔️ اختر قيمة التحدي الثأري وانطلق!', false);
    }
    const stakeInp = document.getElementById('pvpStakeInput');
    if (stakeInp) {
      stakeInp.focus();
      stakeInp.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function openAchievementsModal90() {
    const app = getApp90();
    const prof = (app && app.profile) || {};
    const list = Array.isArray(prof.achievements) ? prof.achievements : [];
    const eqTitle = String(prof.equippedTitle || '');
    const modal = ensureModal90();

    const rowsHtml = list.length
      ? list.map((a) => {
          const isEq = eqTitle && eqTitle === a.title;
          const pct = Math.min(100, Math.round((Number(a.progress || 0) / Math.max(1, Number(a.target || 1))) * 100));
          return `
            <div class="cp90-ach-row ${a.unlocked ? 'unlocked' : ''}">
              <div style="flex:1;min-width:0;">
                <div style="font-weight:900;font-size:0.8rem;color:${a.unlocked ? '#fde047' : '#cbd5e1'};">${esc90(a.title)}</div>
                <div style="font-size:0.68rem;color:#94a3b8;margin-top:2px;">${esc90(a.desc)} (${a.progress}/${a.target})</div>
                <div style="height:5px;border-radius:999px;background:rgba(148,163,184,0.18);margin-top:4px;overflow:hidden;">
                  <div style="height:100%;width:${pct}%;background:${a.unlocked ? '#4ade80' : '#38bdf8'};"></div>
                </div>
              </div>
              <div>
                ${a.unlocked
                  ? `<button type="button" class="btn ${isEq ? 'btn-outline' : 'btn-gold'}" style="padding:5px 9px;font-size:0.68rem;margin:0;width:auto;" data-eq-ach="${isEq ? '' : esc90(a.id)}">${isEq ? '✅ مفعّل' : 'تجهيز اللقب'}</button>`
                  : '<span style="font-size:0.7rem;color:#64748b;">🔒</span>'
                }
              </div>
            </div>
          `;
        }).join('')
      : '<div style="font-size:0.76rem;color:#94a3b8;text-align:center;padding:14px;">العب جولات في البرج لبدء فتح إنجازاتك الدائمة!</div>';

    modal.innerHTML = `
      <div class="cp90-modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;color:#fde047;font-size:0.96rem;">🏅 الإنجازات والشارات الدائمة</h3>
          <button type="button" id="cp90CloseBtn" style="background:rgba(255,255,255,0.08);border:1px solid #64748b;color:#fff;border-radius:8px;padding:4px 9px;cursor:pointer;font-weight:900;">✕</button>
        </div>
        ${rowsHtml}
      </div>
    `;
    modal.classList.add('open90');
    document.getElementById('cp90CloseBtn').onclick = () => modal.classList.remove('open90');
    modal.querySelectorAll('[data-eq-ach]').forEach((btn) => {
      btn.onclick = async () => {
        btn.disabled = true;
        try {
          const r = await app.api('/player/title/equip', { achId: btn.dataset.eqAch });
          if (r && r.ok) {
            app.profile.equippedTitle = r.equippedTitle || '';
            if (app.toast) app.toast(r.message, false);
            renderPlayerBadgesAndTitle90();
            openAchievementsModal90();
          }
        } catch (_) {}
      };
    });
  }

  async function openSquadsModal90() {
    const app = getApp90();
    if (!app || typeof app.api !== 'function') return;
    const modal = ensureModal90();
    modal.innerHTML = '<div class="cp90-modal-card" style="text-align:center;padding:24px;">⏳ جاري تحميل لوحة الفرق المصغّرة...</div>';
    modal.classList.add('open90');

    const res = await app.api('/squad/status', {});
    if (!res || !res.ok) {
      modal.innerHTML = '<div class="cp90-modal-card" style="text-align:center;">تعذر تحميل بيانات الفرق حالياً.<br><button type="button" class="btn btn-gold" style="margin-top:10px;" onclick="document.getElementById(\'cp90Modal\').classList.remove(\'open90\')">إغلاق</button></div>';
      return;
    }

    const mySq = res.mySquad;
    const lb = Array.isArray(res.leaderboard) ? res.leaderboard : [];

    const mySection = mySq ? `
      <div style="background:rgba(14,116,144,0.2);border:1px solid #38bdf8;border-radius:12px;padding:10px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <b style="color:#fde047;font-size:0.88rem;">🛡️ ${esc90(mySq.name)}</b>
          <span style="background:rgba(250,204,21,0.18);border:1px solid #facc15;color:#fde047;border-radius:8px;padding:2px 8px;font-size:0.72rem;font-weight:900;">كود: ${esc90(mySq.code)}</span>
        </div>
        <div style="font-size:0.72rem;color:#7dd3fc;margin:5px 0;">مجموع نقاط الفرقة هذا الأسبوع: <b style="color:#4ade80;">${Number(mySq.totalScore || 0).toLocaleString()}</b> (${mySq.memberCount}/5 أصدقاء)</div>
        <div style="margin:6px 0;">
          ${(mySq.members || []).map((m) => `<div style="display:flex;justify-content:space-between;font-size:0.72rem;padding:3px 0;border-top:1px solid rgba(255,255,255,0.06);"><span>${m.isLeader ? '👑 ' : '• '}${esc90(m.displayName)}</span><b style="color:#fde047;">${Number(m.weeklyScore || 0).toLocaleString()}</b></div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
          <button type="button" class="btn btn-green" style="margin:0;font-size:0.72rem;" id="cp90ShareSquadWa">📲 دعوة عبر واتساب</button>
          <button type="button" class="btn btn-outline" style="margin:0;font-size:0.72rem;border-color:#ef4444;color:#fca5a5;" id="cp90LeaveSquadBtn">مغادرة الفرقة</button>
        </div>
      </div>
    ` : `
      <div style="background:rgba(7,12,24,0.85);border:1px solid rgba(56,189,248,0.35);border-radius:12px;padding:10px;margin-bottom:10px;">
        <div style="font-size:0.76rem;color:#7dd3fc;font-weight:900;margin-bottom:6px;">أنشئ فرقة (3 إلى 5 أصدقاء) أو انضم بكود دعوة:</div>
        <div style="display:flex;gap:6px;margin-bottom:7px;">
          <input type="text" id="cp90NewSqName" placeholder="اسم الفرقة الجديدة..." style="margin:0;flex:1;" />
          <button type="button" class="btn btn-gold" id="cp90CreateSqBtn" style="width:auto;margin:0;white-space:nowrap;">تأسيس</button>
        </div>
        <div style="display:flex;gap:6px;">
          <input type="text" id="cp90JoinSqCode" placeholder="كود الدعوة (مثال: SQAB12)" style="margin:0;flex:1;text-transform:uppercase;" />
          <button type="button" class="btn btn-green" id="cp90JoinSqBtn" style="width:auto;margin:0;white-space:nowrap;">انضمام</button>
        </div>
      </div>
    `;

    const lbHtml = lb.length
      ? lb.map((s, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:9px;background:${s.isMine ? 'rgba(34,197,94,0.16)' : 'rgba(7,12,24,0.75)'};border:1px solid ${s.isMine ? '#22c55e' : 'rgba(148,163,184,0.16)'};margin-bottom:5px;font-size:0.74rem;">
            <span><b style="color:#fde047;">#${idx + 1}</b> ${esc90(s.name)} <small style="color:#94a3b8;">(${s.memberCount}/5)</small></span>
            <b style="color:#4ade80;">${Number(s.totalScore || 0).toLocaleString()} نقطة</b>
          </div>
        `).join('')
      : '<div style="font-size:0.74rem;color:#94a3b8;text-align:center;padding:8px;">كن أول من يؤسس فرقة هذا الأسبوع!</div>';

    modal.innerHTML = `
      <div class="cp90-modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;color:#7dd3fc;font-size:0.96rem;">🛡️ الفرق المصغّرة (تحدي الأصدقاء)</h3>
          <button type="button" id="cp90CloseSqBtn" style="background:rgba(255,255,255,0.08);border:1px solid #64748b;color:#fff;border-radius:8px;padding:4px 9px;cursor:pointer;font-weight:900;">✕</button>
        </div>
        ${mySection}
        <div style="font-size:0.76rem;color:#fde047;font-weight:900;margin-bottom:6px;">🏆 ترتيب الفرق الأسبوعي:</div>
        ${lbHtml}
      </div>
    `;

    document.getElementById('cp90CloseSqBtn').onclick = () => modal.classList.remove('open90');
    const cBtn = document.getElementById('cp90CreateSqBtn');
    if (cBtn) cBtn.onclick = async () => {
      const nm = document.getElementById('cp90NewSqName').value.trim();
      const r = await app.api('/squad/create', { name: nm });
      if (r && r.ok) { if (app.toast) app.toast(r.message, false); openSquadsModal90(); }
    };
    const jBtn = document.getElementById('cp90JoinSqBtn');
    if (jBtn) jBtn.onclick = async () => {
      const cd = document.getElementById('cp90JoinSqCode').value.trim();
      const r = await app.api('/squad/join', { code: cd });
      if (r && r.ok) { if (app.toast) app.toast(r.message, false); openSquadsModal90(); }
    };
    const lBtn = document.getElementById('cp90LeaveSquadBtn');
    if (lBtn) lBtn.onclick = async () => {
      const r = await app.api('/squad/leave', {});
      if (r && r.ok) { if (app.toast) app.toast(r.message, false); openSquadsModal90(); }
    };
    const waBtn = document.getElementById('cp90ShareSquadWa');
    if (waBtn && mySq) waBtn.onclick = () => {
      const txt = encodeURIComponent(`🛡️ انضم إلى فرقتي «${mySq.name}» في عالم تحديات معاذ لنجمع نقاطنا ونحتل صدارة الفرق الأسبوعية!\n🔑 كود الدعوة: ${mySq.code}`);
      window.open(`https://wa.me/?text=${txt}`, '_blank');
    };
  }

  async function generateAndShareVictoryCard90(summary) {
    const app = getApp90();
    const prof = (app && app.profile) || {};
    const playerName = prof.displayName || 'بطل الساحة';
    const charId = (summary && summary.personaId) || prof.activeCharacterId || 'buddy';
    const score = Number((summary && summary.score) || 0);
    const floor = Number((summary && summary.highestFloor) || 1);
    const bosses = Number((summary && summary.bossesDefeated) || 0);
    const combo = Math.max(1, Number((summary && summary.maxCombo) || 1));

    const cvs = document.createElement('canvas');
    cvs.width = 900;
    cvs.height = 1120;
    const ctx = cvs.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 900, 1120);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.5, '#1e1b4b');
    bg.addColorStop(1, '#060914');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 1120);

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 28, 844, 1064);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, 812, 1032);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 42px Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👑 عالم تحديات معاذ — بطاقة انتصار', 450, 120);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 28px Tahoma, sans-serif';
    ctx.fillText('برج التحدي اللانهائي', 450, 168);

    const imgUrl = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
      ? window.ArenaVoice.getCharImgUrl(charId)
      : `./assets/chars/${charId}.jpg`;
    await new Promise((resolve) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(450, 310, 106, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(im, 344, 204, 212, 212);
        ctx.restore();
        resolve();
      };
      im.onerror = () => resolve();
      im.src = imgUrl;
    });
    ctx.beginPath();
    ctx.arc(450, 310, 108, 0, Math.PI * 2);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px Tahoma, sans-serif';
    ctx.fillText(playerName, 450, 478);
    if (prof.equippedTitle) {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 26px Tahoma, sans-serif';
      ctx.fillText(prof.equippedTitle, 450, 522);
    }

    ctx.fillStyle = 'rgba(7, 12, 24, 0.9)';
    ctx.fillRect(110, 565, 680, 175);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(110, 565, 680, 175);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 26px Tahoma, sans-serif';
    ctx.fillText('النقاط النهائية', 450, 616);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 76px Tahoma, sans-serif';
    ctx.fillText(score.toLocaleString(), 450, 706);

    const boxes = [
      { lbl: 'أعلى طابق', val: `ط ${floor}`, col: '#38bdf8' },
      { lbl: 'زعماء مهزومون', val: `${bosses}`, col: '#f43f5e' },
      { lbl: 'أعلى كومبو', val: `×${combo}`, col: '#4ade80' }
    ];
    boxes.forEach((b, idx) => {
      const bx = 110 + idx * 234;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(bx, 775, 212, 145);
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, 775, 212, 145);
      ctx.fillStyle = b.col;
      ctx.font = 'bold 46px Tahoma, sans-serif';
      ctx.fillText(b.val, bx + 106, 845);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 22px Tahoma, sans-serif';
      ctx.fillText(b.lbl, bx + 106, 892);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 24px Tahoma, sans-serif';
    ctx.fillText('هل تستطيع كسر رقمي؟ تحدّاني الآن في عالم تحديات معاذ!', 450, 1005);

    try {
      const blob = await new Promise((res) => cvs.toBlob(res, 'image/png'));
      if (!blob) throw new Error('no_blob');
      const file = new File([blob], `moaath-arena-${score}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'بطاقة انتصار — عالم تحديات معاذ',
          text: `👑 حققت ${score.toLocaleString()} نقطة في الطابق ${floor}! هل تستطيع كسر رقمي؟`
        });
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `moaath-arena-${score}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (app && app.toast) app.toast('📸 تم حفظ بطاقة الانتصار في جهازك — شاركها الآن على واتساب!', false);
    } catch (_) {
      if (app && app.toast) app.toast('تم تجهيز المشاركة النصية عبر واتساب.', false);
    }
  }

  function injectVictoryCardButton90(summary) {
    const shareBtn = document.getElementById('tmShareWaBtn');
    if (!shareBtn || !shareBtn.parentNode) return;
    let cardBtn = document.getElementById('tmShareCardPngBtn90');
    if (!cardBtn) {
      cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.id = 'tmShareCardPngBtn90';
      cardBtn.className = 'tm-btn';
      cardBtn.style.cssText = 'background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff;';
      cardBtn.textContent = '📸 مشاركة بطاقة انتصار مصوّرة';
      shareBtn.parentNode.insertBefore(cardBtn, shareBtn);
    }
    cardBtn.onclick = () => generateAndShareVictoryCard90(summary);
  }

  function enhanceWeeklyTab90() {
    const app = getApp90();
    const box = document.getElementById('weeklyContainer');
    if (!app || !box) return;
    const prof = app.profile || {};

    let hub = box.querySelector('#cp90QuickHub');
    if (!hub) {
      hub = document.createElement('div');
      hub.id = 'cp90QuickHub';
      hub.className = 'cp90-quick-hub';
      hub.innerHTML = `
        <button type="button" class="cp90-hub-btn" id="cp90OpenAchBtn">🏅 الإنجازات والألقاب</button>
        <button type="button" class="cp90-hub-btn squad" id="cp90OpenSquadBtn">🛡️ الفرق المصغّرة (3-5)</button>
      `;
      box.appendChild(hub);
      document.getElementById('cp90OpenAchBtn').onclick = openAchievementsModal90;
      document.getElementById('cp90OpenSquadBtn').onclick = openSquadsModal90;
    }

    const ms = prof.weeklyMilestones;
    if (ms && Array.isArray(ms.tiers)) {
      let msCard = box.querySelector('#cp90MilestonesCard');
      if (!msCard) {
        msCard = document.createElement('div');
        msCard.id = 'cp90MilestonesCard';
        msCard.className = 'cp90-card';
        box.appendChild(msCard);
      }
      msCard.innerHTML = `
        <div class="cp90-card-head">
          <span>🎯 مهمات الأسبوع المتدرّجة</span>
          <span style="color:#7dd3fc;">جولاتك: ${Number(ms.rounds || 0)}</span>
        </div>
        <div class="cp90-ms-grid">
          ${ms.tiers.map((t) => `
            <div class="cp90-ms-item ${t.claimed ? 'done' : (t.reached ? 'ready' : '')}">
              <div style="font-weight:900;color:#fde047;">${t.rounds} جولات</div>
              <div style="color:#cbd5e1;margin:3px 0;min-height:24px;">${esc90(t.rewardText)}</div>
              ${t.claimed
                ? '<span style="color:#4ade80;font-weight:900;">✅ مُستلم</span>'
                : (t.reached
                  ? `<button type="button" class="btn btn-gold" style="padding:3px 6px;font-size:0.64rem;margin:0;" data-claim-ms="${t.id}">استلام!</button>`
                  : `<span style="color:#64748b;">${Math.min(ms.rounds, t.rounds)}/${t.rounds}</span>`)
              }
            </div>
          `).join('')}
        </div>
      `;
      msCard.querySelectorAll('[data-claim-ms]').forEach((btn) => {
        btn.onclick = async () => {
          btn.disabled = true;
          const r = await app.api('/player/milestone/claim', { tierId: btn.dataset.claimMs });
          if (r && r.ok) {
            if (app.toast) app.toast(r.message, false);
            if (typeof app.syncProfile === 'function') await app.syncProfile();
            enhanceWeeklyTab90();
          }
        };
      });
    }

    if (cachedWeeklyArchive90.length > 0) {
      let archCard = box.querySelector('#cp90ArchiveCard');
      if (!archCard) {
        archCard = document.createElement('div');
        archCard.id = 'cp90ArchiveCard';
        archCard.className = 'cp90-card';
        box.appendChild(archCard);
      }
      archCard.innerHTML = `
        <div class="cp90-card-head">
          <span>🏛️ أرشيف أبطال آخر 5 أسابيع</span>
          <span style="color:#94a3b8;font-size:0.66rem;">سجل الشرف الدائم</span>
        </div>
        ${cachedWeeklyArchive90.map((cy, i) => {
          const w1 = cy.top3 && cy.top3[0];
          const dt = cy.settledAt ? new Date(cy.settledAt).toLocaleDateString('ar-SY') : `أسبوع #${i + 1}`;
          return `
            <div class="cp90-arch-row">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span>👑 <b style="color:#fde047;">${esc90((w1 && w1.displayName) || 'بطل الأسبوع')}</b></span>
                <span style="color:#4ade80;font-weight:900;">${Number((w1 && w1.score) || 0).toLocaleString()} نقطة • 🪙 ${Number((w1 && w1.prize) || 0)}</span>
              </div>
              <div style="font-size:0.65rem;color:#94a3b8;margin-top:3px;">${esc90(dt)} • وعاء البطولة: ${Number(cy.poolPts || 0).toLocaleString()} عملة</div>
            </div>
          `;
        }).join('')}
      `;
    }

    const top1Slot = box.querySelector('.glb-slot68.gold');
    const w = app.weeklyData && app.weeklyData[app.weeklyGame || 'tower_match'];
    const top1 = w && Array.isArray(w.top7) ? w.top7[0] : null;
    if (top1Slot && top1 && !top1.isMe && !top1Slot.querySelector('.cp90-revenge-btn')) {
      const rBtn = document.createElement('button');
      rBtn.type = 'button';
      rBtn.className = 'cp90-revenge-btn';
      rBtn.style.marginTop = '5px';
      rBtn.textContent = '⚔️ تحدي ثأري';
      rBtn.onclick = (e) => { e.stopPropagation(); triggerRevengePvp90(top1.displayName); };
      top1Slot.appendChild(rBtn);
    }
  }

  function updateLiveNextRival90(score) {
    const app = getApp90();
    if (!app || app._activeArenaMode85 !== 'weekly') return;
    const rivals = Array.isArray(window.__WEEKLY_RIVALS_90__) ? window.__WEEKLY_RIVALS_90__ : [];
    if (!rivals.length) return;

    const above = rivals
      .filter((r) => !r.isMe && Number(r.bestScore || 0) >= Number(score || 0))
      .sort((a, b) => Number(a.bestScore || 0) - Number(b.bestScore || 0));

    const nextRival = above[0] || null;
    const gLbl = document.getElementById('tmGhostLabel85');
    const gTarget = document.getElementById('tmGhostTarget');
    const gStatus = document.getElementById('tmGhostStatus');

    if (nextRival && gLbl && gTarget && gStatus) {
      const need = Math.max(1, Number(nextRival.bestScore) - Number(score || 0) + 1);
      gLbl.textContent = `🎯 تجاوز #${nextRival.rank} ${nextRival.displayName}:`;
      gTarget.textContent = Number(nextRival.bestScore).toLocaleString();
      gStatus.textContent = `متبقٍ ${need.toLocaleString()}`;
      if (nextRival.rank < lastOvertakenRank90 && lastOvertakenRank90 < 99) {
        if (app.toast) app.toast(`🔥 تجاوزت المركز #${lastOvertakenRank90}! هدفك التالي: #${nextRival.rank} ${nextRival.displayName}`, false);
      }
      lastOvertakenRank90 = nextRival.rank;
    } else if (gLbl && gTarget && gStatus) {
      gLbl.textContent = '👑 تجاوزت كل المتصدرين!';
      gTarget.textContent = '';
      gStatus.textContent = '⚔️ صمد أمام الحارس المطلق!';
    }
  }

  function hookEngine90() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookEngine90, 260);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__compProV90Hooked) return;
    proto.__compProV90Hooked = true;

    const origStart = proto.start;
    const origEmit = proto._emit;

    proto.start = function(...args) {
      lastOvertakenRank90 = 99;
      return origStart.apply(this, args);
    };

    proto._emit = function(ev, payload) {
      const res = origEmit.apply(this, arguments);
      try {
        if ((ev === 'move' || ev === 'floorCleared' || ev === 'state') && payload) {
          const sc91 = payload.state ? payload.state.score : this.score;
          updateLiveNextRival90(sc91);
        } else if (ev === 'gameOver' && payload) {
          setTimeout(() => injectVictoryCardButton90(payload), 40);
        }
      } catch (_) {}
      return res;
    };
  }

  function hookApp90() {
    const app = getApp90();
    if (!app) { setTimeout(hookApp90, 280); return; }
    if (app.__compProV90AppHooked) return;
    app.__compProV90AppHooked = true;

    if (typeof app.syncProfile === 'function') {
      const origSync = app.syncProfile.bind(app);
      app.syncProfile = async function(...args) {
        const r = await origSync(...args);
        setTimeout(() => { renderPlayerBadgesAndTitle90(); enhanceWeeklyTab90(); }, 150);
        return r;
      };
    }

    if (typeof app.loadWeeklyStatus === 'function') {
      const origLoadWk = app.loadWeeklyStatus.bind(app);
      app.loadWeeklyStatus = async function(...args) {
        const res = await this.api('/weekly/status');
        if (res && res.ok) {
          if (Array.isArray(res.weeklyArchive)) cachedWeeklyArchive90 = res.weeklyArchive;
          if (res.championsMeta) cachedChampionsMeta90 = res.championsMeta;
          if (res.tournaments) {
            this.weeklyData = res.tournaments;
            this.renderRoyalPodium();
            this.renderWeekly();
          }
          renderPlayerBadgesAndTitle90();
          enhanceWeeklyTab90();
          return res;
        }
        return origLoadWk(...args);
      };
    }

    if (typeof app.renderWeekly === 'function') {
      const origRw = app.renderWeekly.bind(app);
      app.renderWeekly = function(...args) {
        const r = origRw(...args);
        setTimeout(enhanceWeeklyTab90, 50);
        return r;
      };
    }

    window.ArenaCompetitive90 = {
      openAchievements: openAchievementsModal90,
      openSquads: openSquadsModal90,
      triggerRevengePvp: triggerRevengePvp90,
      shareVictoryCard: generateAndShareVictoryCard90,
      syncLiveRival: updateLiveNextRival90
    };

    renderPlayerBadgesAndTitle90();
    setTimeout(enhanceWeeklyTab90, 500);
  }

  hookEngine90();
  hookApp90();
})();
