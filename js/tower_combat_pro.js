/**
 * Moaath Arena World — Batch 3: Deep Combat Pro HUD & Tactical Mechanics (v94.1)
 * المسار في GitHub: js/tower_combat_pro.js
 * يغطي الواجهة والتفاعل والمؤثرات للبنود الستة في الدفعة 3:
 * 1. دمج القطع الخارقة (Special + Special Combos: مدفع+قنبلة 3×3، طيف+طيف، طيف+خارق، قنبلتين 5×5)
 * 2. شارة نقطة ضعف الزعيم العنصرية (+35%) أسفل اسمه مع وميض عند إصابتها
 * 3. زر الضربة القاضية النابض (⚡ ضربة قاضية! +3ث) عند انخفاض صحة الزعيم لأقل من 25%
 * 4. تنبيهات القنابل الموقوتة (زرع / تفكيك وانعكاس على الزعيم / انفجار)
 * 5. إشعار نقل الضرر الفائض (Overkill Carry-Over 30%) كضربة افتتاحية للطابق التالي
 * 6. إشعار نظام «الفرصة الأخيرة» (Last-Second Grace) والنجاة في اللحظة الحاسمة
 */
(function initTowerCombatProV87() {
  if (window.__TOWER_COMBAT_PRO_V87__) return;
  window.__TOWER_COMBAT_PRO_V87__ = true;

  if (!document.getElementById('towerCombatProV87Styles')) {
    const st = document.createElement('style');
    st.id = 'towerCombatProV87Styles';
    st.textContent = `
      #tm87WeaknessChip {
        display: none;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 9px;
        font-weight: 900;
        color: #fef08a;
        background: rgba(234, 88, 12, 0.25);
        border: 1px solid rgba(250, 204, 21, 0.6);
        box-shadow: 0 0 10px rgba(234, 88, 12, 0.3);
        margin-top: 1px;
        white-space: nowrap;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tm87WeaknessChip.is-visible87 { display: inline-flex; }
      @keyframes tm87WeakHitPulse {
        0% { transform: scale(1); background: rgba(250, 204, 21, 0.55); color: #090d1a; }
        100% { transform: scale(1.12); background: rgba(234, 88, 12, 0.3); color: #fef08a; }
      }
      #tm87WeaknessChip.is-hit87 { animation: tm87WeakHitPulse 0.35s ease; }

      @keyframes tm87FinisherPulse {
        0%, 100% { transform: translateX(-50%) scale(1); box-shadow: 0 0 18px rgba(244, 63, 94, 0.85), 0 0 32px rgba(250, 204, 21, 0.55); }
        50% { transform: translateX(-50%) scale(1.035); box-shadow: 0 0 30px rgba(250, 204, 21, 1), 0 0 46px rgba(239, 68, 68, 0.9); }
      }
      #tm87FinisherBtn {
        display: none;
        position: fixed;
        left: 50%;
        bottom: 58px;
        width: min(92vw, 430px);
        z-index: 99993;
        padding: 10px 14px;
        border: 2px solid #fde047;
        border-radius: 14px;
        background: linear-gradient(135deg, #dc2626, #ea580c, #facc15);
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.9);
        cursor: pointer;
        animation: tm87FinisherPulse 0.72s ease-in-out infinite;
      }
      #tm87FinisherBtn.is-visible87 { display: block; }

      @keyframes tm87BannerPop {
        0% { transform: translate(-50%, 16px) scale(0.88); opacity: 0; }
        18% { transform: translate(-50%, 0) scale(1.04); opacity: 1; }
        82% { transform: translate(-50%, 0) scale(1); opacity: 1; }
        100% { transform: translate(-50%, 10px) scale(0.96); opacity: 0; }
      }
      .tm87-combat-banner {
        position: fixed;
        top: auto;
        bottom: 66px;
        left: 50%;
        z-index: 99993;
        padding: 7px 16px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 900;
        color: #090d1a;
        background: linear-gradient(135deg, #fde047, #fb923c);
        border: 1.5px solid #ffffff;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.65), 0 0 22px rgba(250, 204, 21, 0.75);
        pointer-events: none;
        white-space: nowrap;
        max-width: 92vw;
        overflow: hidden;
        text-overflow: ellipsis;
        animation: tm87BannerPop 1.85s ease forwards;
      }
      .tm87-combat-banner.is-crimson {
        background: linear-gradient(135deg, #ef4444, #f97316);
        color: #ffffff;
      }
      .tm87-combat-banner.is-emerald {
        background: linear-gradient(135deg, #22c55e, #38bdf8);
        color: #052e16;
      }
      .tm87-combat-banner.is-above-finisher941 {
        bottom: 114px !important;
      }
    `;
    document.head.appendChild(st);
  }

  let currentEngine87 = null;

  function showCombatBanner87(text, variant = 'gold') {
    if (!text) return;
    const bm = document.getElementById('tmBossModal');
    const ft = document.getElementById('tm80FloorTransition');
    if ((bm && bm.style.display && bm.style.display !== 'none') || (ft && ft.classList.contains('active80'))) return;
    document.querySelectorAll('.tm87-combat-banner').forEach((n) => n.remove());
    const finBtn = document.getElementById('tm87FinisherBtn');
    const liftAboveFin = Boolean(finBtn && finBtn.classList.contains('is-visible87'));
    const el = document.createElement('div');
    el.className = `tm87-combat-banner ${variant === 'crimson' ? 'is-crimson' : (variant === 'emerald' ? 'is-emerald' : '')} ${liftAboveFin ? 'is-above-finisher941' : ''}`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1900);
  }
  window.ArenaCombatPro941 = { showBanner: showCombatBanner87 };

  function ensureCombatHudElements() {
    const centerCol = document.querySelector('#tmStage .tm-center-col');
    let weakChip = document.getElementById('tm87WeaknessChip');
    if (centerCol && !weakChip) {
      weakChip = document.createElement('div');
      weakChip.id = 'tm87WeaknessChip';
      centerCol.appendChild(weakChip);
    }

    const towerOv = document.getElementById('moaathTowerOverlay');
    let finBtn = document.getElementById('tm87FinisherBtn');
    if (towerOv && !finBtn) {
      finBtn = document.createElement('button');
      finBtn.type = 'button';
      finBtn.id = 'tm87FinisherBtn';
      finBtn.textContent = '⚡ تنفيذ الضربة القاضية! (+3ث مكافأة)';
      finBtn.onclick = () => {
        if (currentEngine87 && typeof currentEngine87.executeFinisher === 'function') {
          currentEngine87.executeFinisher();
        }
      };
      towerOv.appendChild(finBtn);
    }
    return { weakChip, finBtn };
  }

  function syncCombatHud87(st) {
    const { weakChip, finBtn } = ensureCombatHudElements();
    if (weakChip) {
      const showWeak = Boolean(st && st.isBossFloor && st.bossWeakness);
      weakChip.classList.toggle('is-visible87', showWeak);
      if (showWeak) {
        weakChip.textContent = `${st.bossWeakness.icon || '🎯'} ${st.bossWeakness.label}`;
      }
    }
    if (finBtn) {
      const showFin = Boolean(st && st.finisherReady && st.status === 'playing' && st.guardianHp > 0);
      finBtn.classList.toggle('is-visible87', showFin);
    }
  }

  function fireSpecialComboVfx87(comboType) {
    if (!window.ArenaVfxPro81) return;
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.55;
    if (comboType === 'prism_double' || comboType === 'prism_mega') {
      window.ArenaVfxPro81.goldenCelebration();
      window.ArenaVfxPro81.laser(cx, cy, 'h', '#facc15');
      window.ArenaVfxPro81.laser(cx, cy, 'v', '#c084fc');
      window.ArenaVfxPro81.shake('lg');
    } else if (comboType === 'mega_cross_3x3' || comboType === 'cross_laser') {
      window.ArenaVfxPro81.laser(cx, cy - 36, 'h', '#38bdf8');
      window.ArenaVfxPro81.laser(cx, cy, 'h', '#facc15');
      window.ArenaVfxPro81.laser(cx, cy + 36, 'h', '#38bdf8');
      window.ArenaVfxPro81.laser(cx, cy, 'v', '#f43f5e');
      window.ArenaVfxPro81.shockwave(cx, cy, 160, '#facc15');
      window.ArenaVfxPro81.shake('lg');
    } else if (comboType === 'mega_nuke_5x5') {
      window.ArenaVfxPro81.shockwave(cx, cy, 190, '#ef4444');
      window.ArenaVfxPro81.shards(cx, cy, 34, ['#ef4444', '#fb923c', '#facc15', '#ffffff'], 6.2);
      window.ArenaVfxPro81.shake('lg');
    }
    if (window.ArenaAudioPro81) window.ArenaAudioPro81.playLaserExplosion();
  }

  function hookCombatEngine87() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookCombatEngine87, 250);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__combatProV87Hooked) return;
    proto.__combatProV87Hooked = true;

    const origStart = proto.start;
    const origEmit = proto._emit;
    const origFinish = proto._finishGame;

    proto.start = function(...args) {
      currentEngine87 = this;
      const res = origStart.apply(this, args);
      setTimeout(() => syncCombatHud87(this.getPublicState()), 60);
      return res;
    };

    proto._emit = function(ev, payload) {
      const res = origEmit.apply(this, arguments);
      try {
        if (ev === 'move' && payload) {
          syncCombatHud87(payload.state || this.getPublicState());

          if (payload.specialComboType && payload.specialComboLabel) {
            showCombatBanner87(payload.specialComboLabel, 'gold');
            fireSpecialComboVfx87(payload.specialComboType);
          } else if (payload.bombsDefused > 0) {
            showCombatBanner87(`💣 عكست القنبلة على الزعيم! -${payload.bombReflectDmg} ⚔️ (+${(1.5 * payload.bombsDefused).toFixed(1)}ث)`, 'emerald');
            if (window.ArenaVfxPro81) window.ArenaVfxPro81.orbToBoss();
          } else if (payload.finisherKill) {
            showCombatBanner87('⚡ ضربة قاضية حاسمة! +3 ثوانٍ مكافأة!', 'crimson');
            if (window.ArenaVfxPro81) window.ArenaVfxPro81.goldenCelebration();
          } else if (payload.weaknessHit) {
            const wc = document.getElementById('tm87WeaknessChip');
            if (wc) {
              wc.classList.remove('is-hit87');
              void wc.offsetWidth;
              wc.classList.add('is-hit87');
            }
          }
        } else if (ev === 'finisherReady' && payload) {
          syncCombatHud87(payload.state || this.getPublicState());
        } else if (ev === 'finisherExecuted' && payload) {
          syncCombatHud87(payload.state || this.getPublicState());
          showCombatBanner87(`⚡ ضربة قاضية ساحقة! -${payload.damage} ⚔️ (+${payload.addedSec}ث)`, 'crimson');
          fireSpecialComboVfx87('mega_cross_3x3');
          if (window.ArenaAudioPro81) window.ArenaAudioPro81.playBossDefeat();
        } else if (ev === 'floorCleared' && payload) {
          syncCombatHud87(payload.state || this.getPublicState());
          if (Number(payload.overkillDmg || 0) >= 15) {
            setTimeout(() => {
              showCombatBanner87(`⚡ ضرر فائض (30%): -${payload.overkillDmg} ⚔️ على حارس ط${payload.newFloor}`, 'gold');
              if (window.ArenaVfxPro81) window.ArenaVfxPro81.orbToBoss();
            }, 820);
          }
        } else if (ev === 'lastSecondGraceStart') {
          showCombatBanner87('⏳ الفرصة الأخيرة! انتظار اكتمال الكومبو...', 'crimson');
        } else if (ev === 'graceSurvived') {
          showCombatBanner87('🔥 نجاة أسطورية في اللحظة الأخيرة!', 'emerald');
          if (window.ArenaVfxPro81) window.ArenaVfxPro81.goldenCelebration();
        } else if (ev === 'bossDecision' || ev === 'gameOver') {
          const finBtn = document.getElementById('tm87FinisherBtn');
          if (finBtn) finBtn.classList.remove('is-visible87');
          const weakChip = document.getElementById('tm87WeaknessChip');
          if (weakChip) weakChip.classList.remove('is-visible87');
        }
      } catch (_) {}
      return res;
    };

    proto._finishGame = function(...args) {
      currentEngine87 = null;
      const finBtn = document.getElementById('tm87FinisherBtn');
      if (finBtn) finBtn.classList.remove('is-visible87');
      const weakChip = document.getElementById('tm87WeaknessChip');
      if (weakChip) weakChip.classList.remove('is-visible87');
      return origFinish.apply(this, args);
    };
  }

  hookCombatEngine87();
})();
