/**
 * Moaath Arena World — Level 2 Visual Upgrade (v103)
 * المسار في GitHub: js/tower_visuals_lvl2.js
 * الترقية البصرية — المستوى الثاني (أداء 60fps خفيف ومضبوط):
 * 1. مشهد انبثاق سينمائي خاطف للبطل (Skill Cut-in) عند تفعيل مهارة الشخصية أو مهارة الكتاب أو الضربة القاضية
 *    (0.48s خاطف وممتع دون تعطيل اللعب أو حجب الرقعة).
 * 2. شارة تشقّق درع الزعيم (Boss Shield Crack / Armor Break) عند 50% و25% من صحة الزعيم.
 * 3. اختصار عنوان الحارس المطلق ليظهر بسطر واحد متناسق دون دفع شارة السقف.
 */
(function initTowerVisualsLevel2V98() {
  if (window.__TOWER_VISUALS_LVL2_V98__) return;
  window.__TOWER_VISUALS_LVL2_V98__ = true;

  const isLiteMode = () => document.body.classList.contains('lite-fx');

  if (!document.getElementById('towerVisualsLvl2V98Styles')) {
    const st = document.createElement('style');
    st.id = 'towerVisualsLvl2V98Styles';
    st.textContent = `
      @keyframes tm98CutInSlide {
        0%   { transform: translate3d(42px, 0, 0) skewX(-10deg) scale(0.92); opacity: 0; }
        22%  { transform: translate3d(0, 0, 0) skewX(-6deg) scale(1); opacity: 1; }
        78%  { transform: translate3d(0, 0, 0) skewX(-6deg) scale(1); opacity: 1; }
        100% { transform: translate3d(-46px, 0, 0) skewX(-12deg) scale(0.94); opacity: 0; }
      }
      #tm98SkillCutIn {
        position: fixed;
        top: 19%;
        right: 10px;
        z-index: 99995;
        pointer-events: none;
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 6px 12px 6px 8px;
        border-radius: 16px;
        background: linear-gradient(125deg, rgba(15, 23, 42, 0.95), rgba(88, 28, 135, 0.92) 65%, rgba(30, 58, 138, 0.94));
        border: 1.5px solid #facc15;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.7), 0 0 22px rgba(250, 204, 21, 0.45);
        max-width: min(76vw, 290px);
        animation: tm98CutInSlide 0.52s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      #tm98SkillCutIn img {
        width: 40px;
        height: 40px;
        border-radius: 11px;
        object-fit: cover;
        border: 1.5px solid #fde047;
        flex-shrink: 0;
      }
      .tm98-cutin-title {
        font-size: 0.78rem;
        font-weight: 900;
        color: #fde047;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tm98-cutin-sub {
        font-size: 0.65rem;
        font-weight: 800;
        color: #e2e8f0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      @keyframes tm98ShieldCrackPop {
        0%   { transform: scale(0.82); filter: brightness(1.6); }
        50%  { transform: scale(1.08); }
        100% { transform: scale(1); filter: none; }
      }
      .tm98-shield-crack {
        position: absolute;
        top: 33px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 6;
        pointer-events: none;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 8.5px;
        font-weight: 900;
        color: #fef08a;
        background: linear-gradient(135deg, rgba(185, 28, 28, 0.96), rgba(127, 29, 29, 0.96));
        border: 1px solid #fde047;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.8), 0 0 10px rgba(249, 115, 22, 0.65);
        white-space: nowrap;
        animation: tm98ShieldCrackPop 0.28s ease-out;
      }
    `;
    document.head.appendChild(st);
  }

  let lastCrackStage = 0;

  function triggerSkillCutIn98(title, subtitle = 'هجوم خاطف!') {
    if (isLiteMode()) return;
    const bossModal = document.getElementById('tmBossModal');
    const endModal = document.getElementById('tmEndModal');
    if ((bossModal && bossModal.style.display === 'flex') || (endModal && endModal.style.display === 'flex')) return;

    const old = document.getElementById('tm98SkillCutIn');
    if (old) old.remove();

    const heroImgEl = document.getElementById('tmHeroImg');
    const heroNameEl = document.getElementById('tmHeroName');
    const imgSrc = (heroImgEl && heroImgEl.src) || './assets/chars/buddy.jpg';
    const fallbackSrc = (window.ArenaVoice && typeof window.ArenaVoice.getCharFallbackSvg === 'function')
      ? window.ArenaVoice.getCharFallbackSvg('buddy')
      : './assets/chars/buddy.jpg';
    const mainTitle = title || (heroNameEl && heroNameEl.textContent) || 'تفعيل المهارة!';

    const el = document.createElement('div');
    el.id = 'tm98SkillCutIn';
    el.innerHTML = `
      <img src="${imgSrc}" alt="" />
      <div style="min-width:0;">
        <div class="tm98-cutin-title">⚡ ${String(mainTitle).replace(/[<>&"]/g, '')}</div>
        <div class="tm98-cutin-sub">${String(subtitle).replace(/[<>&"]/g, '')}</div>
      </div>
    `;
    const imgEl = el.querySelector('img');
    if (imgEl) {
      imgEl.onerror = () => { imgEl.onerror = null; imgEl.src = fallbackSrc; };
    }
    document.body.appendChild(el);
    setTimeout(() => { if (el.isConnected) el.remove(); }, 540);
  }

  function syncBossShieldCrack98(st) {
    const bossImg = document.getElementById('tmBossImg');
    const bossBox = bossImg ? bossImg.parentElement : null;
    if (!bossBox) return;
    let badge = document.getElementById('tm98ShieldCrackBadge');
    if (!st || !st.isBossFloor || Number(st.guardianHp || 0) <= 0 || Number(st.guardianMaxHp || 0) <= 0) {
      lastCrackStage = 0;
      if (badge) badge.remove();
      return;
    }
    const ratio = Number(st.guardianHp) / Number(st.guardianMaxHp);
    const stage = ratio <= 0.25 ? 2 : (ratio <= 0.50 ? 1 : 0);
    if (stage === 0) {
      lastCrackStage = 0;
      if (badge) badge.remove();
      return;
    }
    if (!badge || badge.parentElement !== bossBox) {
      if (badge) badge.remove();
      badge = document.createElement('div');
      badge.id = 'tm98ShieldCrackBadge';
      bossBox.appendChild(badge);
    }
    badge.className = 'tm98-shield-crack';
    badge.textContent = stage === 2 ? '🔥 درع حرج 25%' : '🛡️💥 تصدّع 50%';
    if (stage > lastCrackStage) {
      lastCrackStage = stage;
      badge.style.animation = 'none';
      void badge.offsetWidth;
      badge.style.animation = 'tm98ShieldCrackPop 0.28s ease-out';
    }
  }

  function compactSupremeTitle98() {
    const tEl = document.getElementById('tmBossTitle');
    if (!tEl) return;
    const raw = (tEl.textContent || '').trim();
    if (raw.includes('الحارس المطلق') && raw.length > 18) {
      tEl.textContent = '👑 الحارس المطلق';
    }
  }

  function hookVisualsLvl2() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookVisualsLvl2, 260);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__visualsLvl2V98Hooked) return;
    proto.__visualsLvl2V98Hooked = true;

    const origStart = proto.start;
    const origEmit = proto._emit;

    proto.start = function(...args) {
      lastCrackStage = 0;
      const r = origStart.apply(this, args);
      setTimeout(() => {
        compactSupremeTitle98();
        syncBossShieldCrack98(typeof this.getPublicState === 'function' ? this.getPublicState() : null);
      }, 100);
      return r;
    };

    proto._emit = function(ev, payload) {
      const r = origEmit.apply(this, arguments);
      try {
        if (ev === 'skillUsed' && payload) {
          const skName = (payload.persona && payload.persona.skillName) || 'مهارة البطل';
          const dmgTxt = payload.directDmg ? `ضرر -${payload.directDmg} ⚔️` : 'تأثير تكتيكي فوري';
          triggerSkillCutIn98(skName, dmgTxt);
        } else if (ev === 'bookSkillUsed' && payload) {
          triggerSkillCutIn98(payload.skillName || 'مهارة الكتاب', `ضرر -${payload.directDmg || 0} ⚔️`);
        } else if (ev === 'finisherExecuted' && payload) {
          if (!window.TowerFinishersPro103) {
            triggerSkillCutIn98('ضربة قاضية إمبراطورية!', `-${payload.damage || 0} ⚔️ • +${payload.addedSec || 3}ث`);
          }
        }

        const st = (payload && payload.state) || (typeof this.getPublicState === 'function' ? this.getPublicState() : null);
        if (ev === 'floorCleared') lastCrackStage = 0;
        compactSupremeTitle98();
        syncBossShieldCrack98(st);
      } catch (_) {}
      return r;
    };
  }

  window.TowerVisualsLvl2V98 = {
    cutIn: triggerSkillCutIn98
  };

  hookVisualsLvl2();
})();
