/**
 * Moaath Arena World — Batch 4: Bonus Treasure, Synergy Perks, Daily Seed, Breakdown & Quick Loadout (v92)
 * المسار في GitHub: js/tower_modes_pro.js
 * البنود الخمسة للدفعة 4:
 * 1. طوابق الكنز السريع (12ث) كل 10 طوابق — إشعار ومؤثرات ذهبية عند البدء والانتهاء
 * 2. تآزر البركات الذهبي (Synergy Perks) — احتفالية وإشعار فوري عند فتح التآزر
 * 3. التحدي اليومي ببذرة موحّدة (Daily Seed Challenge) — بطاقة في الرئيسية برقعة يومية موحّدة للجميع
 * 4. شاشة التحليل التفصيلي لما بعد الجولة (Match Breakdown) داخل نافذة نهاية الجولة #tmEndModal
 * 5. اختصار «تغيير الشخصية والكتاب» قبل الدخول للبرج مباشرة من بطاقة برج التحدي
 */
(function initTowerModesProV88() {
  if (window.__TOWER_MODES_PRO_V88__) return;
  window.__TOWER_MODES_PRO_V88__ = true;

  const DAILY_STORE_KEY = 'moaath_daily_seed_record_v88';

  const TILE_AR_NAMES_88 = {
    sword:   { icon: '⚔️', name: 'السيوف' },
    clock:   { icon: '⏱️', name: 'الساعات' },
    coin:    { icon: '🪙', name: 'العملات' },
    star:    { icon: '⭐', name: 'النجوم' },
    emerald: { icon: '💎', name: 'الزمرد' },
    bolt:    { icon: '⚡', name: 'البرق' }
  };

  if (!document.getElementById('towerModesProV88Styles')) {
    const st = document.createElement('style');
    st.id = 'towerModesProV88Styles';
    st.textContent = `
      #tm88LoadoutStrip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 9px;
        margin: 8px 0 7px;
        border-radius: 12px;
        background: rgba(7, 12, 24, 0.85);
        border: 1px solid rgba(56, 189, 248, 0.35);
      }
      .tm88-lo-left {
        display: flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        flex: 1;
      }
      .tm88-lo-av {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        border: 1.5px solid #facc15;
        flex-shrink: 0;
        background: #0f172a;
      }
      .tm88-lo-meta {
        min-width: 0;
        text-align: right;
      }
      .tm88-lo-name {
        font-size: 0.74rem;
        font-weight: 900;
        color: #f8fafc;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tm88-lo-sub {
        font-size: 0.64rem;
        color: #7dd3fc;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tm88-lo-btns {
        display: flex;
        gap: 5px;
        flex-shrink: 0;
      }
      .tm88-mini-btn {
        padding: 5px 8px;
        border-radius: 9px;
        border: 1px solid rgba(250, 204, 21, 0.5);
        background: rgba(250, 204, 21, 0.14);
        color: #fde047;
        font-size: 0.68rem;
        font-weight: 900;
        cursor: pointer;
        white-space: nowrap;
      }
      .tm88-mini-btn.book {
        border-color: rgba(192, 132, 252, 0.55);
        background: rgba(147, 51, 234, 0.18);
        color: #e9d5ff;
      }

      #tm88DailySeedBar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 7px;
        padding: 8px 10px;
        border-radius: 12px;
        background: linear-gradient(135deg, rgba(14, 116, 144, 0.25), rgba(30, 58, 138, 0.35));
        border: 1px solid rgba(56, 189, 248, 0.5);
      }
      .tm88-daily-btn {
        padding: 6px 11px;
        border-radius: 10px;
        border: none;
        background: linear-gradient(135deg, #38bdf8, #0284c7);
        color: #082f49;
        font-size: 0.72rem;
        font-weight: 900;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
      }

      #tm88QuickCharModal {
        position: fixed;
        inset: 0;
        z-index: 99996;
        background: rgba(2, 6, 23, 0.86);
        backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      #tm88QuickCharModal.open88 { display: flex; }
      .tm88-qc-card {
        width: 100%;
        max-width: 420px;
        max-height: 82vh;
        overflow-y: auto;
        background: linear-gradient(160deg, #0f172a, #090d1a);
        border: 1.5px solid #facc15;
        border-radius: 18px;
        padding: 14px;
        text-align: right;
      }
      .tm88-qc-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
        margin: 10px 0 12px;
      }
      .tm88-qc-item {
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-radius: 12px;
        padding: 7px 5px;
        text-align: center;
        cursor: pointer;
        color: #e2e8f0;
      }
      .tm88-qc-item.active88 {
        border: 2px solid #4ade80;
        background: rgba(20, 83, 45, 0.35);
      }
      .tm88-qc-item.locked88 {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .tm88-qc-item img {
        width: 46px;
        height: 46px;
        border-radius: 50%;
        object-fit: cover;
        border: 1.5px solid #facc15;
        margin-bottom: 4px;
      }

      #tm88BreakdownBox {
        background: rgba(7, 12, 24, 0.9);
        border: 1px solid rgba(56, 189, 248, 0.35);
        border-radius: 12px;
        padding: 9px 10px;
        margin: 0 0 10px;
        text-align: right;
        font-size: 11px;
        color: #cbd5e1;
      }
      .tm88-bd-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 900;
        color: #7dd3fc;
        margin-bottom: 6px;
        font-size: 11.5px;
      }
      .tm88-bd-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 3px 0;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
      }
      .tm88-dmg-bar {
        display: flex;
        height: 8px;
        width: 100%;
        border-radius: 999px;
        overflow: hidden;
        background: rgba(148, 163, 184, 0.16);
        margin: 5px 0 6px;
      }
      .tm88-bd-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 5px;
      }
      .tm88-bd-chip {
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        background: rgba(250, 204, 21, 0.15);
        border: 1px solid rgba(250, 204, 21, 0.4);
        color: #fde047;
      }
    `;
    document.head.appendChild(st);
  }

  function getTodayIso88() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadDailyRecord88() {
    const today = getTodayIso88();
    try {
      const saved = JSON.parse(localStorage.getItem(DAILY_STORE_KEY) || 'null');
      if (saved && saved.day === today) return saved;
    } catch (_) {}
    return { day: today, bestScore: 0, bestFloor: 1, tries: 0 };
  }

  function saveDailyResult88(score, highestFloor) {
    const rec = loadDailyRecord88();
    const s = Math.max(0, Math.round(Number(score || 0)));
    const f = Math.max(1, Math.round(Number(highestFloor || 1)));
    const isNewBest = s > rec.bestScore;
    rec.tries = Number(rec.tries || 0) + 1;
    if (isNewBest) {
      rec.bestScore = s;
      rec.bestFloor = f;
    } else if (f > rec.bestFloor) {
      rec.bestFloor = f;
    }
    try { localStorage.setItem(DAILY_STORE_KEY, JSON.stringify(rec)); } catch (_) {}
    renderTowerPreGameBars88();
    return { rec, isNewBest };
  }

  function showModesBanner88(text, isGold = true) {
    if (!text) return;
    const el = document.createElement('div');
    el.style.cssText = isGold
      ? 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:99998;padding:8px 16px;border-radius:999px;font-size:0.8rem;font-weight:900;background:linear-gradient(135deg,#facc15,#f59e0b);color:#090d1a;box-shadow:0 8px 24px rgba(0,0,0,0.65),0 0 22px rgba(250,204,21,0.8);pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;'
      : 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:99998;padding:8px 16px;border-radius:999px;font-size:0.8rem;font-weight:900;background:linear-gradient(135deg,#22c55e,#38bdf8);color:#052e16;box-shadow:0 8px 24px rgba(0,0,0,0.65),0 0 22px rgba(56,189,248,0.75);pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }

  function openSkillBookShortcut88() {
    if (window.SkillBook50 && typeof window.SkillBook50.open === 'function') {
      window.SkillBook50.open('book');
    } else if (typeof window.openSkillBookFallback58 === 'function') {
      window.openSkillBookFallback58('book');
    } else {
      const btn = document.getElementById('magicSkillBookBtn50');
      if (btn) btn.click();
    }
  }

  function openQuickCharModal88() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    let modal = document.getElementById('tm88QuickCharModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'tm88QuickCharModal';
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open88'); });
      document.body.appendChild(modal);
    }

    const prof = (app && app.profile) || {};
    const activeId = prof.activeCharacterId || 'buddy';
    const unlockedVips = Array.isArray(prof.unlockedVips) ? prof.unlockedVips : [];
    const unlockedMap = prof.unlockedChars || {};
    const chars = Array.isArray(window.ARENA_CHARACTERS) ? window.ARENA_CHARACTERS : [];

    const cardsHtml = chars.map((ch) => {
      const isVip = ch.tier === 'vip';
      const unlocked = !isVip || unlockedVips.includes(ch.id) || Boolean(unlockedMap[ch.id]);
      const isSel = ch.id === activeId;
      const imgUrl = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
        ? window.ArenaVoice.getCharImgUrl(ch.id)
        : `./assets/chars/${ch.id}.jpg`;
      const shortName = String(ch.name || ch.id).split('-')[0].split('—')[0].trim();
      return `
        <div class="tm88-qc-item ${isSel ? 'active88' : ''} ${unlocked ? '' : 'locked88'}" data-cid="${ch.id}" data-unlocked="${unlocked ? '1' : '0'}">
          <img src="${imgUrl}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=(window.ArenaVoice&&window.ArenaVoice.getCharFallbackSvg)?window.ArenaVoice.getCharFallbackSvg('${ch.id}'):'./assets/chars/buddy.jpg';" alt="" />
          <div style="font-size:0.68rem;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${shortName}</div>
          <div style="font-size:0.6rem;color:${isSel ? '#4ade80' : (unlocked ? '#fde047' : '#94a3b8')};">${isSel ? '✅ مفعّل' : (unlocked ? 'اختيار' : '🔒 مقفل')}</div>
          <button type="button" class="tm92-qc-voice-btn" data-vcid="${ch.id}" style="margin-top:4px;padding:2px 7px;border-radius:999px;border:1px solid rgba(56,189,248,0.5);background:rgba(56,189,248,0.16);color:#7dd3fc;font-size:0.6rem;font-weight:900;cursor:pointer;">🔊 صوت</button>
        </div>
      `;
    }).join('');

    modal.innerHTML = `
      <div class="tm88-qc-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h3 style="margin:0;color:#fde047;font-size:0.95rem;">⚔️ تبديل المقاتل السريع</h3>
          <button type="button" id="tm88CloseQcBtn" style="background:rgba(255,255,255,0.08);border:1px solid #64748b;color:#fff;border-radius:8px;padding:4px 9px;cursor:pointer;font-weight:900;">✕</button>
        </div>
        <div style="font-size:0.72rem;color:#94a3b8;">اختر مقاتلك مباشرة قبل دخول البرج دون مغادرة الرئيسية:</div>
        <div class="tm88-qc-grid">${cardsHtml}</div>
        <button type="button" id="tm88GoBookBtn" class="btn btn-gold" style="margin:0;">📖 فتح كتاب المهارات السحري</button>
      </div>
    `;
    modal.classList.add('open88');

    const closeBtn = document.getElementById('tm88CloseQcBtn');
    if (closeBtn) closeBtn.onclick = () => modal.classList.remove('open88');
    const goBook = document.getElementById('tm88GoBookBtn');
    if (goBook) goBook.onclick = () => { modal.classList.remove('open88'); openSkillBookShortcut88(); };

    modal.querySelectorAll('.tm92-qc-voice-btn').forEach((vb) => {
      vb.onclick = (e) => {
        e.stopPropagation();
        if (window.ArenaVoice && typeof window.ArenaVoice.preview === 'function') {
          window.ArenaVoice.preview(vb.dataset.vcid, 'welcome');
        } else if (window.ArenaVoice && typeof window.ArenaVoice.speak === 'function') {
          window.ArenaVoice.speak(vb.dataset.vcid, 'welcome');
        }
      };
    });
    modal.querySelectorAll('.tm88-qc-item').forEach((el) => {
      el.onclick = async () => {
        if (el.dataset.unlocked !== '1') {
          if (app && typeof app.toast === 'function') app.toast('🔒 هذه الشخصية مقفلة — افتحها من تبويب الشخصيات.', true);
          return;
        }
        const cid = el.dataset.cid;
        modal.classList.remove('open88');
        if (app && typeof app.selectCharacter === 'function') {
          await app.selectCharacter(cid);
          renderTowerPreGameBars88();
        }
      };
    });
  }

  function launchDailySeedChallenge88() {
    if (!window.MoaathTowerUI || typeof window.MoaathTowerUI.launch !== 'function') return;
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    const today = getTodayIso88();
    const dailyRec = loadDailyRecord88();
    const cid = (app && app.profile && app.profile.activeCharacterId) || 'buddy';
    if (app) app._activeArenaMode85 = 'daily_boss';
    if (window.ArenaGuardian38 && typeof window.ArenaGuardian38.removeHud === 'function') {
      window.ArenaGuardian38.data = null;
      window.ArenaGuardian38.removeHud();
    }
    window.MoaathTowerUI.launch({
      mode: 'daily_boss',
      arenaMode: 'daily_boss',
      seed: `daily_${today}`,
      personaId: cid,
      equippedSkillId: (app && app.profile && app.profile.equippedSkillId) || '',
      opponentTargetScore: dailyRec.bestScore > 0 ? dailyRec.bestScore : 0,
      onComplete: (summary) => {
        const res = saveDailyResult88(summary.score, summary.highestFloor);
        if (app && typeof app.toast === 'function') {
          app.toast(
            res.isNewBest
              ? `📅 رقم قياسي جديد لك في التحدي اليومي: ${Number(summary.score || 0).toLocaleString("en-US")} نقطة!`
              : `📅 أنهيت التحدي اليومي بنتيجة ${Number(summary.score || 0).toLocaleString("en-US")} نقطة!`,
            false
          );
        }
      }
    });
  }

  function renderTowerPreGameBars88() {
    const card = document.querySelector('#tab-home .hero-game-card.tower');
    if (!card) return;
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    const prof = (app && app.profile) || {};
    const cid = prof.activeCharacterId || 'buddy';
    const chars = Array.isArray(window.ARENA_CHARACTERS) ? window.ARENA_CHARACTERS : [];
    const charObj = chars.find((c) => c.id === cid);
    const charName = (charObj && charObj.name) || cid;
    const charImg = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
      ? window.ArenaVoice.getCharImgUrl(cid)
      : `./assets/chars/${cid}.jpg`;
    const eqSkill = prof.equippedSkillId ? '📖 مهارة مجهزة' : '📖 اختر مهارة من الكتاب';

    const btnGrid = card.querySelector('div[style*="grid-template-columns"]');

    let lo = document.getElementById('tm88LoadoutStrip');
    if (!lo) {
      lo = document.createElement('div');
      lo.id = 'tm88LoadoutStrip';
      if (btnGrid) card.insertBefore(lo, btnGrid);
      else card.appendChild(lo);
    }
    lo.innerHTML = `
      <div class="tm88-lo-left">
        <img class="tm88-lo-av" src="${charImg}" onerror="this.onerror=null;this.src=(window.ArenaVoice&&window.ArenaVoice.getCharFallbackSvg)?window.ArenaVoice.getCharFallbackSvg('${cid}'):'./assets/chars/buddy.jpg';" alt="" />
        <div class="tm88-lo-meta">
          <div class="tm88-lo-name">⚔️ ${charName}</div>
          <div class="tm88-lo-sub">${eqSkill}</div>
        </div>
      </div>
      <div class="tm88-lo-btns">
        <button type="button" class="tm88-mini-btn" id="tm88QuickCharBtn">🔄 شخصية</button>
        <button type="button" class="tm88-mini-btn book" id="tm88QuickBookBtn">📖 الكتاب</button>
      </div>
    `;
    const qcBtn = document.getElementById('tm88QuickCharBtn');
    if (qcBtn) qcBtn.onclick = openQuickCharModal88;
    const qbBtn = document.getElementById('tm88QuickBookBtn');
    if (qbBtn) qbBtn.onclick = openSkillBookShortcut88;

    const dailyRec = loadDailyRecord88();
    let dBar = document.getElementById('tm88DailySeedBar');
    if (!dBar) {
      dBar = document.createElement('div');
      dBar.id = 'tm88DailySeedBar';
      card.appendChild(dBar);
    }
    dBar.innerHTML = `
      <div style="text-align:right;min-width:0;flex:1;">
        <div style="font-size:0.75rem;font-weight:900;color:#e0f2fe;">📅 التحدي اليومي (بذرة موحّدة مجانية)</div>
        <div style="font-size:0.66rem;color:#94a3b8;margin-top:2px;">
          بذرة ${dailyRec.day} • أفضل نتيجة لك اليوم: <b style="color:#fde047;">${dailyRec.bestScore > 0 ? dailyRec.bestScore.toLocaleString("en-US") : 'لم تلعب بعد'}</b>
        </div>
      </div>
      <button type="button" class="tm88-daily-btn" id="tm88PlayDailyBtn">▶ ابدأ الآن</button>
    `;
    const playDaily = document.getElementById('tm88PlayDailyBtn');
    if (playDaily) playDaily.onclick = launchDailySeedChallenge88;
  }

  function renderMatchBreakdownInEndModal88(summary) {
    const endCard = document.querySelector('#tmEndModal .tm-modal-card');
    if (!endCard || !summary || !summary.breakdown) return;

    const bd = summary.breakdown;
    const tiles = bd.tilesByType || {};
    let topKey = 'sword', topCnt = 0;
    Object.keys(tiles).forEach((k) => {
      const c = Number(tiles[k] || 0);
      if (c > topCnt) { topCnt = c; topKey = k; }
    });
    const topMeta = TILE_AR_NAMES_88[topKey] || { icon: '⚔️', name: 'السيوف' };

    const dSw = Math.max(0, Number(bd.dmgFromSwords || 0));
    const dSk = Math.max(0, Number(bd.dmgFromSkills || 0));
    const dSp = Math.max(0, Number(bd.dmgFromSpecials || 0));
    const dTot = Math.max(1, Number(bd.dmgTotal || (dSw + dSk + dSp)));
    const pSw = Math.min(100, Math.round((dSw / dTot) * 100));
    const pSk = Math.min(100 - pSw, Math.round((dSk / dTot) * 100));
    const pSp = Math.max(0, 100 - pSw - pSk);

    const totalTimeAdded = Number((
      Number(bd.timeFromClocks || 0) +
      Number(bd.timeFromCombos || 0) +
      Number(bd.timeFromFloors || 0) +
      Number(bd.timeFromFinishers || 0)
    ).toFixed(1));

    const chips = [];
    if (Array.isArray(bd.activeSynergies)) {
      bd.activeSynergies.forEach((s) => chips.push(s));
    }
    if (bd.chestsOpened > 0) chips.push(`🎁 صناديق: ${bd.chestsOpened}`);
    if (bd.goldenCollected > 0) chips.push(`✨ ذهب: ${bd.goldenCollected}`);
    if (bd.finishersUsed > 0) chips.push(`⚡ ضربات قاضية: ${bd.finishersUsed}`);
    if (bd.bombsDefused > 0) chips.push(`💣 قنابل مفككة: ${bd.bombsDefused}`);

    let box = document.getElementById('tm88BreakdownBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'tm88BreakdownBox';
      const statsEl = endCard.querySelector('.tm-modal-stats');
      if (statsEl && statsEl.nextSibling) endCard.insertBefore(box, statsEl.nextSibling);
      else endCard.appendChild(box);
    }

    box.innerHTML = `
      <div class="tm88-bd-head">
        <span>📊 تحليل الجولة التفصيلي</span>
        <span style="color:#fde047;">إجمالي الضرر: ${Number(bd.dmgTotal || 0).toLocaleString("en-US")}</span>
      </div>
      <div class="tm88-bd-row">
        <span>أكثر حجر طابقته</span>
        <b style="color:#fde047;">${topMeta.icon} ${topMeta.name} (${topCnt})</b>
      </div>
      <div class="tm88-bd-row">
        <span>مصادر الضرر (⚔️ سيوف / ⚡ مهارات / 💥 خارقة)</span>
        <b style="color:#e2e8f0;">${pSw}% / ${pSk}% / ${pSp}%</b>
      </div>
      <div class="tm88-dmg-bar">
        <div style="width:${pSw}%;background:#ef4444;"></div>
        <div style="width:${pSk}%;background:#a855f7;"></div>
        <div style="width:${pSp}%;background:#facc15;"></div>
      </div>
      <div class="tm88-bd-row">
        <span>الوقت المكتسب (ساعات + كومبو + طوابق)</span>
        <b style="color:#4ade80;">+${totalTimeAdded}ث (⏱️ ${bd.timeFromClocks}ث)</b>
      </div>
      ${chips.length ? `<div class="tm88-bd-chips">${chips.map((c) => `<span class="tm88-bd-chip">${c}</span>`).join('')}</div>` : ''}
    `;

    if (summary.mode === 'daily_boss') {
      saveDailyResult88(summary.score, summary.highestFloor);
    }
  }

  function hookEngineModes88() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookEngineModes88, 250);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__modesProV88Hooked) return;
    proto.__modesProV88Hooked = true;

    const origEmit = proto._emit;
    proto._emit = function(ev, payload) {
      const res = origEmit.apply(this, arguments);
      try {
        if (ev === 'synergyUnlocked' && payload && payload.synergy) {
          showModesBanner88(`✨ تفعيل ${payload.synergy.title}!`, true);
          if (window.ArenaVfxPro81) window.ArenaVfxPro81.goldenCelebration();
          if (window.ArenaAudioPro81) window.ArenaAudioPro81.playBossDefeat();

        } else if (ev === 'gameOver' && payload) {
          setTimeout(() => renderMatchBreakdownInEndModal88(payload), 25);
        }
      } catch (_) {}
      return res;
    };
  }

  function hookAppLoadout88() {
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!app) {
      setTimeout(hookAppLoadout88, 300);
      return;
    }
    if (!app.__modesProV88AppHooked) {
      app.__modesProV88AppHooked = true;
      if (typeof app.syncProfile === 'function') {
        const origSync = app.syncProfile.bind(app);
        app.syncProfile = async function(...args) {
          const r = await origSync(...args);
          setTimeout(renderTowerPreGameBars88, 120);
          return r;
        };
      }
      if (typeof app.selectCharacter === 'function') {
        const origSel = app.selectCharacter.bind(app);
        app.selectCharacter = async function(...args) {
          const r = await origSel(...args);
          setTimeout(renderTowerPreGameBars88, 120);
          return r;
        };
      }
    }
    renderTowerPreGameBars88();
  }

  hookEngineModes88();
  hookAppLoadout88();
  setTimeout(renderTowerPreGameBars88, 900);
})();
