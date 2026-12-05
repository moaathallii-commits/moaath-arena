/**
 * Moaath Arena World — Phase 5: World-Class Game Feel & Supreme Guardian Overlord (v91)
 * المسار في GitHub: js/tower_worldclass_fx.js
 * الميزات العالمية المضافة في المرحلة 5:
 * 1. التوقف اللحظي للضربة (Hit-Stop 40ms) عند التفجيرات الكبرى وهزيمة الزعيم لتعظيم الإحساس بالقوة
 * 2. شريط الضرر المتأخر للزعيم (Delayed White HP Bar) خلف الشريط الأحمر لإظهار حجم الضربة
 * 3. عدّاد النقاط المتدحرج (Rolling Score Counter) لتزايد النقاط بسلاسة احترافية
 * 4. تغيّر ألوان إضاءة الطوابق كل 5 طوابق (برونزي -> جليدي -> ناري -> كوني -> ملكي)
 * 5. الحضور المهيب والطاغي للحارس المطلق (Supreme Guardian Overlord): يظهر دائماً عند بلوغ
 *    الرقم القياسي حتى لو كان اللاعب الحالي هو نفسه صاحب الرقم القياسي السابق!
 */
(function initTowerWorldClassFxV82() {
  if (window.__TOWER_WORLDCLASS_FX_V82__) return;
  window.__TOWER_WORLDCLASS_FX_V82__ = true;

  if (!document.getElementById('towerWorldClassV82Styles')) {
    const st = document.createElement('style');
    st.id = 'towerWorldClassV82Styles';
    st.textContent = `
      #tmHpDelayedTrail82 {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 100%;
        background: rgba(255, 255, 255, 0.55);
        border-radius: 999px;
        transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.12s;
        z-index: 1;
        pointer-events: none;
      }
      #tmHpFill {
        position: relative;
        z-index: 2;
      }
      #tmHpText {
        z-index: 3 !important;
      }

      @keyframes supremeAuraPulse82 {
        0%, 100% {
          box-shadow: inset 0 0 42px rgba(220, 38, 38, 0.55), 0 0 26px rgba(250, 204, 21, 0.35);
        }
        50% {
          box-shadow: inset 0 0 74px rgba(147, 51, 234, 0.75), 0 0 42px rgba(250, 204, 21, 0.65);
        }
      }
      #moaathTowerOverlay.supreme-overlord-active82 {
        animation: supremeAuraPulse82 1.8s ease-in-out infinite !important;
      }
      #moaathTowerOverlay.supreme-overlord-active82 .tm-board-box {
        border-color: #facc15 !important;
        box-shadow: 0 0 28px rgba(220, 38, 38, 0.65), inset 0 0 20px rgba(250, 204, 21, 0.25) !important;
      }

      @keyframes crownFloat82 {
        0%, 100% { transform: translateY(0) scale(1); }
        50% { transform: translateY(-4px) scale(1.08); }
      }
      .supreme-crown-tag82 {
        display: inline-block;
        padding: 3px 12px;
        border-radius: 999px;
        background: linear-gradient(135deg, #facc15, #ea580c);
        color: #090d1a;
        font-size: 0.74rem;
        font-weight: 900;
        margin-bottom: 6px;
        animation: crownFloat82 1.4s ease-in-out infinite;
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.7);
      }

      #moaathTowerOverlay.floor-theme-ice82 {
        background: radial-gradient(circle at 50% 18%, #0c4a6e 0%, #091326 65%, #040812 100%) !important;
      }
      #moaathTowerOverlay.floor-theme-inferno82 {
        background: radial-gradient(circle at 50% 18%, #7f1d1d 0%, #1c0b14 65%, #070409 100%) !important;
      }
      #moaathTowerOverlay.floor-theme-cosmic82 {
        background: radial-gradient(circle at 50% 18%, #4c1d95 0%, #110c29 65%, #05040f 100%) !important;
      }
      #moaathTowerOverlay.floor-theme-royal82 {
        background: radial-gradient(circle at 50% 18%, #78350f 0%, #1a1207 65%, #070502 100%) !important;
      }

      /* وميض الدخول البرقي القطري للزعيم المطلق (Boss Entrance Slash) */
      @keyframes tm85SlashSweep {
        0% { transform: translate(-50%, -50%) rotate(-24deg) scaleX(0.05); opacity: 0; }
        25% { transform: translate(-50%, -50%) rotate(-24deg) scaleX(1.15); opacity: 1; }
        100% { transform: translate(-50%, -50%) rotate(-24deg) scaleX(1.3); opacity: 0; }
      }
      #tm85BossSlash {
        position: fixed;
        top: 50%;
        left: 50%;
        width: 150vw;
        height: 18px;
        z-index: 99999;
        pointer-events: none;
        background: linear-gradient(90deg, transparent, #facc15 20%, #ffffff 50%, #f43f5e 80%, transparent);
        box-shadow: 0 0 38px #facc15, 0 0 70px #ef4444;
        animation: tm85SlashSweep 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      /* شريط ذهبي مؤقت عند كسر الرقم (New Record Fireworks Banner) */
      @keyframes tm85RecordBannerPop {
        0% { transform: translate(-50%, -24px) scale(0.85); opacity: 0; }
        20% { transform: translate(-50%, 0) scale(1.04); opacity: 1; }
        85% { transform: translate(-50%, 0) scale(1); opacity: 1; }
        100% { transform: translate(-50%, -18px) scale(0.95); opacity: 0; }
      }
      #supremeGuardianHud38 { display: none !important; }
      .tm-board-box.supreme-mist851::after {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(circle, rgba(88, 28, 135, 0.35), rgba(15, 23, 42, 0.72));
        pointer-events: none;
        z-index: 12;
        animation: fadeIn 0.25s ease;
      }
      @keyframes tm90ExecOverlayPop {
        0% { opacity: 0; transform: scale(0.82); }
        100% { opacity: 1; transform: scale(1); }
      }
      #tm90ExecutionOverlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle, rgba(153,27,27,0.78), rgba(5,5,15,0.96));
        backdrop-filter: blur(5px);
        animation: tm90ExecOverlayPop 0.25s ease forwards;
      }
      .tm90-exec-card {
        width: 100%;
        max-width: 390px;
        border-radius: 22px;
        padding: 20px 16px;
        text-align: center;
        background: linear-gradient(160deg, #2a0612, #090d1a);
        border: 2.5px solid #facc15;
        box-shadow: 0 0 48px rgba(239,68,68,0.9), 0 0 70px rgba(250,204,21,0.45);
      }
      #tm85RecordFireworksBanner {
        position: fixed;
        top: 12px;
        left: 50%;
        z-index: 99999;
        padding: 7px 18px;
        border-radius: 999px;
        background: linear-gradient(135deg, #facc15, #f59e0b);
        color: #090d1a;
        font-weight: 900;
        font-size: 0.85rem;
        box-shadow: 0 0 28px rgba(250, 204, 21, 0.85);
        pointer-events: none;
        white-space: nowrap;
        animation: tm85RecordBannerPop 2.4s ease forwards;
      }
    `;
    document.head.appendChild(st);
  }

  function triggerHitStop(ms = 42) {
    if (document.body.classList.contains('lite-fx')) return;
    const board = document.querySelector('.tm-board-box');
    if (!board) return;
    board.style.filter = 'contrast(1.18) brightness(1.12)';
    setTimeout(() => { board.style.filter = ''; }, ms);
  }

  function syncDelayedHpTrail() {
    const hpWrap = document.querySelector('.tm-hp-wrap');
    const hpFill = document.getElementById('tmHpFill');
    if (!hpWrap || !hpFill) return;
    let trail = document.getElementById('tmHpDelayedTrail82');
    if (!trail) {
      trail = document.createElement('div');
      trail.id = 'tmHpDelayedTrail82';
      hpWrap.insertBefore(trail, hpFill);
    }
    const targetW = hpFill.style.width || '100%';
    if (trail.style.width !== targetW) {
      trail.style.width = targetW;
    }
  }

  let displayedScore = 0;
  let scoreRaf = null;
  function animateScoreTo(targetScore) {
    const pill = document.getElementById('tmScorePill');
    if (!pill) return;
    const rawTarget = Math.max(0, Math.round(Number(targetScore || 0)));
    // Monotonic guard: score during an active round only increases
    const target = Math.max(displayedScore, rawTarget);
    if (target === displayedScore) {
      pill.textContent = `🪙 ${target.toLocaleString("en-US")}`;
      return;
    }
    cancelAnimationFrame(scoreRaf);
    const step = () => {
      const diff = target - displayedScore;
      if (diff <= 2) {
        displayedScore = target;
        pill.textContent = `🪙 ${displayedScore.toLocaleString("en-US")}`;
        return;
      }
      displayedScore += Math.max(1, Math.ceil(diff * 0.32));
      pill.textContent = `🪙 ${displayedScore.toLocaleString("en-US")}`;
      scoreRaf = requestAnimationFrame(step);
    };
    scoreRaf = requestAnimationFrame(step);
  }

  function applyDynamicFloorTheme(floorNum) {
    const ov = document.getElementById('moaathTowerOverlay');
    if (!ov) return;
    ov.classList.remove('floor-theme-ice82', 'floor-theme-inferno82', 'floor-theme-cosmic82', 'floor-theme-royal82');
    const tier = Math.floor((Math.max(1, Number(floorNum || 1)) - 1) / 5);
    if (tier === 1) ov.classList.add('floor-theme-ice82');
    else if (tier === 2) ov.classList.add('floor-theme-inferno82');
    else if (tier === 3) ov.classList.add('floor-theme-cosmic82');
    else if (tier >= 4) ov.classList.add('floor-theme-royal82');
  }

  let activeTowerEngine85 = null;
  let guardianPauseTimer85 = null;
  let supremePhase851 = 1;
  let supremeMoveCounter851 = 0;
  let activeSupremeTheme851 = null;
  let supremeExecutionFired90 = false;

  function getGuardianCapInfo90(gSys, app) {
    const d = (gSys && gSys.data) || {};
    const cfgPct = Number(
      d.maxOverPct ||
      (app && app.profile && app.profile.config && app.profile.config.guardianMaxOverPct) ||
      15
    );
    const pct = Math.min(100, Math.max(5, Math.floor(cfgPct || 15)));
    const target = Number(d.targetScore || 0);
    if (d.isWeeklyStarter) return { pct, ceiling: 0 };
    const explicitCeiling = Number(d.ceilingScore || 0);
    const ceiling = explicitCeiling > 0 ? explicitCeiling : (target > 0 ? Math.ceil(target * (1 + pct / 100)) : 0);
    return { pct, ceiling };
  }

  function triggerSupremeExecutionStrike90(eng, ceilingScore, pct) {
    if (supremeExecutionFired90 || !eng || eng.status === 'ended') return;
    supremeExecutionFired90 = true;
    eng.score = ceilingScore;
    if (typeof eng.stopTimer === 'function') eng.stopTimer();
    eng.timeLeftSec = 0;

    const oldSlash = document.getElementById('tm85BossSlash');
    if (oldSlash) oldSlash.remove();
    const slash = document.createElement('div');
    slash.id = 'tm85BossSlash';
    document.body.appendChild(slash);
    setTimeout(() => slash.remove(), 750);

    if (window.ArenaVfxPro81) {
      window.ArenaVfxPro81.shake('lg');
      window.ArenaVfxPro81.goldenCelebration();
    }
    if (window.ArenaAudioPro81) {
      window.ArenaAudioPro81.playLaserExplosion();
    }

    const oldOv = document.getElementById('tm90ExecutionOverlay');
    if (oldOv) oldOv.remove();
    const ov = document.createElement('div');
    ov.id = 'tm90ExecutionOverlay';
    ov.innerHTML = `
      <div class="tm90-exec-card">
        <div style="font-size:2.4rem;margin-bottom:6px;">👑⚡⚔️</div>
        <div style="display:inline-block;padding:3px 12px;border-radius:999px;background:rgba(239,68,68,0.28);border:1px solid #f87171;color:#fecaca;font-size:0.72rem;font-weight:900;margin-bottom:8px;">
          غضب حارس العرش المطلق!
        </div>
        <h3 style="color:#fde047;margin:0 0 8px;font-size:1.1rem;">الضربة القاضية الإمبراطورية!</h3>
        <div style="font-size:0.8rem;color:#e2e8f0;line-height:1.65;">
          بلغت أقصى حد مسموح لكسر الرقم القياسي (<b>+${pct}%</b>).<br>
          أطلق الحارس ضربته الساحقة وثبّت رقمك القياسي الجديد عند:<br>
          <div style="font-size:1.45rem;font-weight:900;color:#4ade80;margin-top:6px;">🏆 ${Number(ceilingScore).toLocaleString("en-US")} نقطة</div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    setTimeout(() => {
      if (ov && ov.parentNode) ov.remove();
      if (eng && eng.status !== 'ended' && typeof eng._finishGame === 'function') {
        eng._finishGame('guardian_execution');
      }
    }, 1650);
  }

  function fireBossSlashAndFireworks85(isWeekly) {
    const oldSlash = document.getElementById('tm85BossSlash');
    if (oldSlash) oldSlash.remove();
    const slash = document.createElement('div');
    slash.id = 'tm85BossSlash';
    document.body.appendChild(slash);
    setTimeout(() => slash.remove(), 700);

    const oldBanner = document.getElementById('tm85RecordFireworksBanner');
    if (oldBanner) oldBanner.remove();
    const banner = document.createElement('div');
    banner.id = 'tm85RecordFireworksBanner';
    banner.textContent = isWeekly
      ? '🎆 كسرت رقم متصدر الأسبوع! استيقظ الحارس المطلق للمواجهة!'
      : '🎆 كسرت الرقم القياسي العام! استيقظ الحارس المطلق للمواجهة!';
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 2500);

    if (window.ArenaVfxPro81) {
      window.ArenaVfxPro81.shake('lg');
      window.ArenaVfxPro81.goldenCelebration();
      setTimeout(() => {
        if (window.ArenaVfxPro81) window.ArenaVfxPro81.goldenCelebration();
      }, 450);
    }
  }

  function buildSupremeThemeObj851(gSys, phase) {
    const d = (gSys && gSys.data) || {};
    const cid = String(d.characterId || 'anime_ryu');
    const sk = (gSys && typeof gSys.getElementSkill === 'function')
      ? gSys.getElementSkill(cid)
      : { elem: 'shadow_basic', isVip: true, color: '#f43f5e', badge: '💀 ظل الحارس', skillName: 'ضربة ظل الحارس' };
    const evilUrl = (gSys && typeof gSys.getGuardianPortraitUrl === 'function')
      ? gSys.getGuardianPortraitUrl(cid)
      : `./assets/guardians/${cid}_evil.jpg?v=48`;
    const fallbackUrl = (gSys && typeof gSys.getFallbackCharUrl === 'function')
      ? gSys.getFallbackCharUrl(cid)
      : `./assets/chars/${cid}.jpg`;
    const titlePrefix = phase > 1 ? `الحارس المطلق (طور ${phase})` : 'الحارس المطلق';
    return {
      name: `${titlePrefix}: ${d.name || 'حامي العرش'}`,
      src: evilUrl,
      fallbackSrc: fallbackUrl,
      isSupreme: true,
      tag: (() => {
        const appRef = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
        const capInfo = getGuardianCapInfo90(gSys, appRef);
        return capInfo.ceiling > 0 ? `سقف الحارس: ${capInfo.ceiling.toLocaleString("en-US")} (+${capInfo.pct}%)` : `نقاط 50% • ${sk.skillName}`;
      })(),
      ability: sk.badge,
      elem: sk.elem,
      skillName: sk.skillName,
      color: sk.color,
      bgTop: '#160512',
      bgBot: '#450a1e'
    };
  }

  function paintSupremeStageDirectly851(eng, theme) {
    if (!eng || !theme) return;
    const stage = document.getElementById('tmStage');
    if (stage) {
      stage.classList.add('is-boss', 'is-supreme-boss851');
    }
    const bImg = document.getElementById('tmBossImg');
    if (bImg) {
      bImg.onerror = () => { bImg.onerror = null; bImg.src = theme.fallbackSrc; };
      bImg.src = theme.src;
    }
    const bTitle = document.getElementById('tmBossTitle');
    if (bTitle) bTitle.textContent = `👑 ${theme.name}`;
    const bTag = document.getElementById('tmBossTag');
    if (bTag) bTag.textContent = theme.tag;
    const hpFill = document.getElementById('tmHpFill');
    const hpText = document.getElementById('tmHpText');
    const maxHp = Math.max(1, Number(eng.guardianMaxHp || 2000));
    const curHp = Math.max(0, Math.min(maxHp, Number(eng.guardianHp || maxHp)));
    if (hpFill) hpFill.style.width = `${(curHp / maxHp) * 100}%`;
    if (hpText) hpText.textContent = `${curHp} / ${maxHp}`;
    const flPill = document.getElementById('tmFloorPill');
    if (flPill) flPill.textContent = `👑 الحارس ط${eng.floor || 1}`;
    syncDelayedHpTrail();
  }

  function takeoverEngineAsSupremeGuardian851(eng, phase = 1) {
    const gSys = window.ArenaGuardian38;
    if (!eng || !gSys || !gSys.data) return;
    supremePhase851 = phase;
    supremeMoveCounter851 = 0;
    const theme = buildSupremeThemeObj851(gSys, phase);
    activeSupremeTheme851 = theme;

    const target = Number(gSys.data.targetScore || 1200);
    const bossHp = Math.max(1800, Math.round(target * 1.15 * phase));

    eng.isBossFloor = true;
    eng.bossTheme = theme;
    eng.guardianMaxHp = bossHp;
    eng.guardianHp = bossHp;
    eng.bossAttackMaxSec = 9;
    eng.bossAttackCooldownSec = 9;
    gSys.maxHp = bossHp;
    gSys.hp = bossHp;

    const oldFloatHud = document.getElementById('supremeGuardianHud38');
    if (oldFloatHud) oldFloatHud.remove();

    paintSupremeStageDirectly851(eng, theme);
  }

  function triggerSupremeElementalAttack851(eng, theme) {
    if (!eng || !eng.board || !Array.isArray(eng.board.grid) || !theme) return;
    const grid = eng.board.grid;
    const rows = grid.length;
    const cols = Array.isArray(grid[0]) ? grid[0].length : 0;
    if (!rows || !cols) return;

    const pickCells = (count) => {
      const list = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r][c];
          if (cell && !cell.stone && !cell.special && !cell.locked && !cell.ice) list.push(cell);
        }
      }
      const picked = [];
      while (picked.length < count && list.length) {
        const idx = Math.floor(Math.random() * list.length);
        picked.push(list.splice(idx, 1)[0]);
      }
      return picked;
    };

    const elem = theme.elem || 'shadow_basic';
    let msg = `👑 الحارس أطلق: ${theme.skillName}!`;
    if (elem === 'fire') {
      pickCells(2).forEach((c) => { c.locked = 1; });
      msg = `🔥 ${theme.skillName}: قفل حجرين باللهب!`;
    } else if (elem === 'frost') {
      pickCells(2).forEach((c) => { c.ice = 1; });
      msg = `❄️ ${theme.skillName}: جمّد حجرين بالصقيع!`;
    } else if (elem === 'lightning') {
      if (typeof eng.skillCharge === 'number') eng.skillCharge = Math.max(0, eng.skillCharge - 18);
      msg = `⚡ ${theme.skillName}: استنزف 18% من شحن مهارتك!`;
    } else if (elem === 'shadow') {
      const box = document.querySelector('.tm-board-box');
      if (box) {
        box.classList.add('supreme-mist851');
        setTimeout(() => box.classList.remove('supreme-mist851'), 1900);
      }
      msg = `🌑 ${theme.skillName}: غطّى الرقعة بضباب الظلال!`;
    } else {
      pickCells(1).forEach((c) => { c.locked = 1; });
      msg = `💀 ${theme.skillName}: أربك الرقعة!`;
    }

    if (window.MoaathTowerUI && typeof window.MoaathTowerUI.syncBoard === 'function') {
      window.MoaathTowerUI.syncBoard();
    }
    if (window.ArenaVfxPro81) window.ArenaVfxPro81.shake('sm');

    const stage = document.getElementById('tmStage');
    if (stage) {
      const el = document.createElement('div');
      el.className = 'tm-float-fx lane-aux';
      el.style.color = theme.color || '#f43f5e';
      el.style.top = '18%';
      el.textContent = msg;
      stage.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    }
  }

  function buildFallbackGuardianData(app, mode, explicitTarget = 0) {
    const prof = (app && app.profile) || {};
    const myName = prof.displayName || 'بطل الساحة';
    const myChar = prof.activeCharacterId || 'anime_ryu';
    const resolvedMode = mode || (app && (app._activeArenaMode85 || (app.lastSessionCtx && app.lastSessionCtx.mode))) || 'record';

    if (resolvedMode === 'weekly') {
      const w = app && app.weeklyData && app.weeklyData.tower_match;
      const top1 = w && Array.isArray(w.top7) && w.top7[0];
      if (top1 && Number(top1.bestScore || 0) > 0) {
        return {
          source: 'weekly',
          name: top1.displayName || myName,
          characterId: top1.characterId || myChar,
          targetScore: Number(explicitTarget || top1.bestScore),
          isVip: true
        };
      }
      return {
        source: 'weekly',
        name: 'حارس البطولة الأسبوعية',
        characterId: 'anime_ryu',
        targetScore: Number(explicitTarget || 500),
        isVip: true
      };
    }

    if (resolvedMode === 'pvp_create' || resolvedMode === 'pvp_join' || resolvedMode === 'pvp') {
      return null;
    }

    const rec = prof.records && prof.records.tower_match;
    const recScore = Number(explicitTarget || (rec && rec.currentRecord) || 1200);
    const holder = (rec && rec.holderName && rec.holderName !== 'إدارة العالم') ? rec.holderName : myName;
    const holderChar = (rec && rec.holderCharacterId) || myChar;
    return {
      source: 'record',
      name: holder,
      characterId: holderChar,
      targetScore: Math.max(500, recScore),
      isVip: true
    };
  }

  function enhanceSupremeGuardianPresence() {
    const gSys = window.ArenaGuardian38;
    const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
    if (!gSys || gSys.__overlordV851Patched) return;
    gSys.__overlordV851Patched = true;

    gSys.renderHud = function() {
      const oldFloatHud = document.getElementById('supremeGuardianHud38');
      if (oldFloatHud) oldFloatHud.remove();
      if (this.active && activeTowerEngine85 && activeSupremeTheme851) {
        paintSupremeStageDirectly851(activeTowerEngine85, activeSupremeTheme851);
      }
    };

    const origReset = gSys.resetForSession.bind(gSys);
    gSys.resetForSession = function(sesRes, explicitMode, explicitTarget) {
      clearTimeout(guardianPauseTimer85);
      supremePhase851 = 1;
      supremeMoveCounter851 = 0;
      activeSupremeTheme851 = null;
      supremeExecutionFired90 = false;
      origReset(sesRes);
      const mode = explicitMode || (sesRes && sesRes.playMode) || (app && (app._activeArenaMode85 || (app.lastSessionCtx && app.lastSessionCtx.mode))) || 'record';
      if (mode === 'pvp_create' || mode === 'pvp_join' || mode === 'pvp') {
        this.data = null;
      } else if (!this.data || !Number(this.data.targetScore || 0) || (this.data.source && this.data.source !== mode)) {
        this.data = buildFallbackGuardianData(app, mode, explicitTarget || 0);
      }
      const ov = document.getElementById('moaathTowerOverlay');
      if (ov) ov.classList.remove('supreme-overlord-active82');
      const stage = document.getElementById('tmStage');
      if (stage) stage.classList.remove('is-supreme-boss851');
    };

    const origAwaken = gSys.awakenIfReached.bind(gSys);
    gSys.awakenIfReached = function(currentScore) {
      const mode = (app && (app._activeArenaMode85 || (app.lastSessionCtx && app.lastSessionCtx.mode))) || 'record';
      if (mode === 'pvp_create' || mode === 'pvp_join' || mode === 'pvp') return;
      if (!this.data) {
        this.data = buildFallbackGuardianData(app, mode);
      }
      const wasActive = this.active;
      origAwaken(currentScore);
      if (!wasActive && this.active) {
        const isWeekly = (this.data && this.data.source === 'weekly') || mode === 'weekly';
        const ov = document.getElementById('moaathTowerOverlay');
        if (ov) ov.classList.add('supreme-overlord-active82');

        if (activeTowerEngine85) {
          takeoverEngineAsSupremeGuardian851(activeTowerEngine85, 1);
        }

        let pausedByGuardian = false;
        const engRef = activeTowerEngine85;
        if (engRef && engRef.status === 'playing' && typeof engRef.pause === 'function') {
          engRef.pause();
          pausedByGuardian = true;
        }
        const resumeSafe = () => {
          clearTimeout(guardianPauseTimer85);
          if (pausedByGuardian && engRef && engRef.status === 'paused' && typeof engRef.resume === 'function') {
            pausedByGuardian = false;
            engRef.resume();
          }
        };
        guardianPauseTimer85 = setTimeout(resumeSafe, 3200);

        fireBossSlashAndFireworks85(isWeekly);
        if (window.ArenaAudioPro81) {
          window.ArenaAudioPro81.playBossDefeat();
        }

        const awakenOv = document.getElementById('supremeGuardianOverlay38');
        if (awakenOv) {
          awakenOv.style.zIndex = '99999';
          const card = awakenOv.firstElementChild;
          if (card) {
            card.style.boxShadow = '0 0 48px rgba(220,38,38,0.85), 0 0 80px rgba(250,204,21,0.45)';
            const crown = document.createElement('div');
            crown.className = 'supreme-crown-tag82';
            crown.textContent = isWeekly
              ? '👑 مواجهة مباشرة — حامي صدارة البطولة الأسبوعية'
              : '👑 مواجهة مباشرة — حامي عرش الرقم القياسي';
            card.insertBefore(crown, card.firstChild);
          }
          const closeBtn = document.getElementById('closeGuardianOvBtn38');
          if (closeBtn) closeBtn.addEventListener('click', resumeSafe, { once: true });
        }
      }
    };

    const origRemove = gSys.removeHud.bind(gSys);
    gSys.removeHud = function() {
      origRemove();
      activeSupremeTheme851 = null;
      const ov = document.getElementById('moaathTowerOverlay');
      if (ov) ov.classList.remove('supreme-overlord-active82');
      const stage = document.getElementById('tmStage');
      if (stage) stage.classList.remove('is-supreme-boss851');
    };
  }

  function hookEngineWorldClass() {
    enhanceSupremeGuardianPresence();
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookEngineWorldClass, 250);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__worldClassV851Hooked) return;
    proto.__worldClassV851Hooked = true;

    const origStart = proto.start;
    const origEmit = proto._emit;
    const origFinish = proto._finishGame;

    proto.start = function(...args) {
      activeTowerEngine85 = this;
      displayedScore = 0;
      supremePhase851 = 1;
      supremeMoveCounter851 = 0;
      activeSupremeTheme851 = null;
      supremeExecutionFired90 = false;
      const res = origStart.apply(this, args);
      applyDynamicFloorTheme(this.floor || 1);
      setTimeout(syncDelayedHpTrail, 80);

      if (window.ArenaGuardian38 && !window.ArenaGuardian38.data) {
        const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
        const trueMode = (app && (app._activeArenaMode85 || (app.lastSessionCtx && app.lastSessionCtx.mode))) || this.mode || 'record';
        if (trueMode !== 'pvp' && trueMode !== 'pvp_create' && trueMode !== 'pvp_join' && this.mode !== 'practice') {
          window.ArenaGuardian38.data = buildFallbackGuardianData(app, trueMode, this.opponentTargetScore || 0);
        }
      }
      return res;
    };

    proto._emit = function(ev, payload) {
      const gSys = window.ArenaGuardian38;
      try {
        if (ev === 'move' && payload) {
          const st = payload.state || {};
          if (gSys && gSys.active && activeSupremeTheme851) {
            if (typeof payload.gainedScore === 'number' && payload.gainedScore > 1 && !payload._v851Halved) {
              payload._v851Halved = true;
              const trim = Math.floor(payload.gainedScore * 0.5);
              const floorMin = Number((gSys.data && gSys.data.targetScore) || 0) + 1;
              if (typeof this.score === 'number') {
                this.score = Math.max(floorMin, this.score - trim);
              }
              payload.gainedScore = Math.max(1, payload.gainedScore - trim);
              if (payload.state) payload.state.score = this.score;
            }
            const appRef90 = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
            const cap90 = getGuardianCapInfo90(gSys, appRef90);
            if (cap90.ceiling > 0 && Number(this.score || 0) >= cap90.ceiling) {
              this.score = cap90.ceiling;
              if (payload.state) payload.state.score = cap90.ceiling;
              setTimeout(() => triggerSupremeExecutionStrike90(this, cap90.ceiling, cap90.pct), 60);
            }
            this.isBossFloor = true;
            this.bossTheme = activeSupremeTheme851;
            if (payload.state) {
              payload.state.isBossFloor = true;
              payload.state.bossTheme = activeSupremeTheme851;
              payload.state.guardianHp = this.guardianHp;
              payload.state.guardianMaxHp = this.guardianMaxHp;
            }
            gSys.hp = Math.max(0, Number(this.guardianHp || 0));

            supremeMoveCounter851++;
            if (supremeMoveCounter851 % 3 === 0) {
              setTimeout(() => triggerSupremeElementalAttack851(this, activeSupremeTheme851), 160);
            }
          } else if (gSys && typeof gSys.awakenIfReached === 'function') {
            const curScore = typeof st.score === 'number' ? st.score : Number(this.score || 0);
            gSys.awakenIfReached(curScore);
            if (gSys.active && activeSupremeTheme851 && payload.state) {
              payload.state.isBossFloor = true;
              payload.state.bossTheme = activeSupremeTheme851;
              payload.state.guardianHp = this.guardianHp;
              payload.state.guardianMaxHp = this.guardianMaxHp;
              const appRef90 = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
              const cap90 = getGuardianCapInfo90(gSys, appRef90);
              if (cap90.ceiling > 0 && Number(this.score || 0) >= cap90.ceiling) {
                this.score = cap90.ceiling;
                payload.state.score = cap90.ceiling;
                setTimeout(() => triggerSupremeExecutionStrike90(this, cap90.ceiling, cap90.pct), 320);
              }
            }
          }
        } else if (ev === 'floorCleared' && payload && gSys && gSys.active) {
          this.supremeDefeatedCount = Number(this.supremeDefeatedCount || 0) + 1;
          const nextPhase = supremePhase851 + 1;
          if (typeof this.score === 'number') this.score += 300;
          const appRef90 = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
          const cap90 = getGuardianCapInfo90(gSys, appRef90);
          if (cap90.ceiling > 0 && Number(this.score || 0) >= cap90.ceiling) {
            this.score = cap90.ceiling;
            if (payload.state) payload.state.score = cap90.ceiling;
            setTimeout(() => triggerSupremeExecutionStrike90(this, cap90.ceiling, cap90.pct), 80);
            return origEmit.apply(this, arguments);
          }
          if (typeof this.timeLeftSec === 'number') this.timeLeftSec = Math.min(Number(this.maxTimeSec || 60), this.timeLeftSec + 6);
          takeoverEngineAsSupremeGuardian851(this, nextPhase);
          if (payload.state) {
            payload.state.isBossFloor = true;
            payload.state.bossTheme = activeSupremeTheme851;
            payload.state.guardianHp = this.guardianHp;
            payload.state.guardianMaxHp = this.guardianMaxHp;
            payload.state.score = this.score;
          }
          if (window.ArenaApp && typeof window.ArenaApp.toast === 'function') {
            window.ArenaApp.toast(`🏆 أسقطت الحارس المطلق! +300 نقطة و +6ث — استعد للطور ${nextPhase}!`, false);
          }
        } else if ((ev === 'floorCleared' || ev === 'skillUsed' || ev === 'bonusTreasureEnded') && gSys && !gSys.active && typeof gSys.awakenIfReached === 'function') {
          // v91 (v90.1 fix): إيقاظ فوري للحارس المطلق بصفر تأخير عند كسر الرقم عبر مكافأة الطابق أو المهارة أو طابق الكنز!
          const curScore91 = Number((payload && payload.state && payload.state.score) || this.score || 0);
          gSys.awakenIfReached(curScore91);
          if (gSys.active && activeSupremeTheme851 && payload && payload.state) {
            payload.state.isBossFloor = true;
            payload.state.bossTheme = activeSupremeTheme851;
            payload.state.guardianHp = this.guardianHp;
            payload.state.guardianMaxHp = this.guardianMaxHp;
          }
        }
      } catch (_) {}

      const res = origEmit.apply(this, arguments);

      try {
        if (ev === 'move' && payload) {
          const st = payload.state || {};
          const totals = payload.totals || {};
          if (Number(totals.specialsTriggered || 0) > 0 || Number(totals.maxCombo || 1) >= 4) {
            triggerHitStop(42);
          }
          if (typeof st.score === 'number') {
            animateScoreTo(st.score);
          }
          if (gSys && gSys.active && activeSupremeTheme851) {
            paintSupremeStageDirectly851(this, activeSupremeTheme851);
          }
          setTimeout(syncDelayedHpTrail, 30);
        } else if (ev === 'floorCleared' && payload) {
          applyDynamicFloorTheme(payload.newFloor || this.floor || 1);
          if (gSys && gSys.active && activeSupremeTheme851) {
            paintSupremeStageDirectly851(this, activeSupremeTheme851);
          }
          setTimeout(syncDelayedHpTrail, 60);
        } else if (ev === 'bossDecision' || ev === 'bossDefeated') {
          triggerHitStop(55);
          setTimeout(syncDelayedHpTrail, 40);
        }
      } catch (_) {}
      return res;
    };

    proto._finishGame = function(...args) {
      activeTowerEngine85 = null;
      activeSupremeTheme851 = null;
      clearTimeout(guardianPauseTimer85);
      cancelAnimationFrame(scoreRaf);
      if (window.ArenaGuardian38 && typeof window.ArenaGuardian38.removeHud === 'function') {
        window.ArenaGuardian38.removeHud();
      }
      return origFinish.apply(this, args);
    };
  }

  hookEngineWorldClass();
})();
