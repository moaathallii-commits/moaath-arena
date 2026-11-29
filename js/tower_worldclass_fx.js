/**
 * Moaath Arena World — Phase 5: World-Class Game Feel & Supreme Guardian Overlord (v84)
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
      pill.textContent = `🪙 ${target.toLocaleString()}`;
      return;
    }
    cancelAnimationFrame(scoreRaf);
    const step = () => {
      const diff = target - displayedScore;
      if (diff <= 2) {
        displayedScore = target;
        pill.textContent = `🪙 ${displayedScore.toLocaleString()}`;
        return;
      }
      displayedScore += Math.max(1, Math.ceil(diff * 0.32));
      pill.textContent = `🪙 ${displayedScore.toLocaleString()}`;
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

  function buildFallbackGuardianData(app, mode) {
    const prof = (app && app.profile) || {};
    const myName = prof.displayName || 'بطل الساحة';
    const myChar = prof.activeCharacterId || 'anime_ryu';
    if (mode === 'weekly') {
      const w = app && app.weeklyData && app.weeklyData.tower_match;
      const top1 = w && Array.isArray(w.top7) && w.top7[0];
      if (top1 && Number(top1.bestScore || 0) > 0) {
        return {
          source: 'weekly',
          name: top1.displayName || myName,
          characterId: top1.characterId || myChar,
          targetScore: Number(top1.bestScore),
          isVip: true
        };
      }
    }
    const rec = prof.records && prof.records.tower_match;
    const recScore = Number((rec && rec.currentRecord) || 1200);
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
    if (!gSys || gSys.__overlordV82Patched) return;
    gSys.__overlordV82Patched = true;

    const origReset = gSys.resetForSession.bind(gSys);
    gSys.resetForSession = function(sesRes) {
      origReset(sesRes);
      if (!this.data || !Number(this.data.targetScore || 0)) {
        const mode = (app && app.lastSessionCtx && app.lastSessionCtx.mode) || 'record';
        this.data = buildFallbackGuardianData(app, mode);
      }
      const ov = document.getElementById('moaathTowerOverlay');
      if (ov) ov.classList.remove('supreme-overlord-active82');
    };

    const origAwaken = gSys.awakenIfReached.bind(gSys);
    gSys.awakenIfReached = function(currentScore) {
      if (!this.data) {
        const mode = (app && app.lastSessionCtx && app.lastSessionCtx.mode) || 'record';
        this.data = buildFallbackGuardianData(app, mode);
      }
      const wasActive = this.active;
      origAwaken(currentScore);
      if (!wasActive && this.active) {
        const ov = document.getElementById('moaathTowerOverlay');
        if (ov) ov.classList.add('supreme-overlord-active82');

        if (window.ArenaVfxPro81) {
          window.ArenaVfxPro81.shake('lg');
          window.ArenaVfxPro81.goldenCelebration();
        }
        if (window.ArenaAudioPro81) {
          window.ArenaAudioPro81.playBossDefeat();
        }

        const awakenOv = document.getElementById('supremeGuardianOverlay38');
        if (awakenOv) {
          awakenOv.style.zIndex = '99998';
          const card = awakenOv.firstElementChild;
          if (card) {
            card.style.boxShadow = '0 0 48px rgba(220,38,38,0.85), 0 0 80px rgba(250,204,21,0.45)';
            const crown = document.createElement('div');
            crown.className = 'supreme-crown-tag82';
            crown.textContent = '👑 حضور أسطوري طاغٍ — حامي عرش الرقم القياسي';
            card.insertBefore(crown, card.firstChild);
          }
        }
      }
    };

    const origRemove = gSys.removeHud.bind(gSys);
    gSys.removeHud = function() {
      origRemove();
      const ov = document.getElementById('moaathTowerOverlay');
      if (ov) ov.classList.remove('supreme-overlord-active82');
    };
  }

  function hookEngineWorldClass() {
    enhanceSupremeGuardianPresence();
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookEngineWorldClass, 250);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__worldClassV82Hooked) return;
    proto.__worldClassV82Hooked = true;

    const origStart = proto.start;
    const origEmit = proto._emit;
    const origFinish = proto._finishGame;

    proto.start = function(...args) {
      displayedScore = 0;
      const res = origStart.apply(this, args);
      applyDynamicFloorTheme(this.floor || 1);
      setTimeout(syncDelayedHpTrail, 80);

      if (window.ArenaGuardian38 && !window.ArenaGuardian38.data) {
        const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
        window.ArenaGuardian38.data = buildFallbackGuardianData(app, this.mode || 'record');
      }
      return res;
    };

    proto._emit = function(ev, payload) {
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
            if (window.ArenaGuardian38 && typeof window.ArenaGuardian38.awakenIfReached === 'function') {
              window.ArenaGuardian38.awakenIfReached(st.score);
            }
          }
          setTimeout(syncDelayedHpTrail, 30);
        } else if (ev === 'floorCleared' && payload) {
          applyDynamicFloorTheme(payload.newFloor || this.floor || 1);
          setTimeout(syncDelayedHpTrail, 60);
        } else if (ev === 'bossDecision' || ev === 'bossDefeated') {
          triggerHitStop(55);
          setTimeout(syncDelayedHpTrail, 40);
        }
      } catch (_) {}
      return res;
    };

    proto._finishGame = function(...args) {
      cancelAnimationFrame(scoreRaf);
      if (window.ArenaGuardian38 && typeof window.ArenaGuardian38.removeHud === 'function') {
        window.ArenaGuardian38.removeHud();
      }
      return origFinish.apply(this, args);
    };
  }

  hookEngineWorldClass();
})();
