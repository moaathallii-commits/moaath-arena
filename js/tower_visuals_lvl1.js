/**
 * Moaath Arena World — Level 1 Visual Upgrade (v97)
 * المسار في GitHub: js/tower_visuals_lvl1.js
 * الترقية البصرية — المستوى الأول (أداء 60fps خفيف ومضبوط):
 * 1. خلفيات بيئية متحركة حيّة حسب الطابق (#tm97BiomeCanvas):
 *    - الطوابق الجليدية: ندف ثلج متساقطة بعمق متفاوت (Parallax Snow)
 *    - الطوابق البركانية: جمر وشرار ناري متصاعد للأعلى (Rising Embers)
 *    - الطوابق الفضائية: نجوم متلألئة وشُهب عابرة (Cosmic Stars & Meteors)
 *    - الطوابق الملكية: غبار ذهبي ملكي صاعد وهالات نور (Royal Gold Motes)
 *    - الحارس المطلق: عاصفة شرار قرمزي وذهبي متسارعة
 * 2. إحياء البطل والزعيم بحركات قتالية كاملة (Idle Breathing / Attack Lunge / Hit Recoil / Boss Enrage / Stun)
 *    + تنفّس حيّ لبطاقة المرافق في اللوبي.
 * 3. لمعان زجاجي دوري (3D Glossy Sheen) للقطع الخارقة والذهبية والجوكر لتبدو كجواهر حيّة.
 */
(function initTowerVisualsLevel1V97() {
  if (window.__TOWER_VISUALS_LVL1_V97__) return;
  window.__TOWER_VISUALS_LVL1_V97__ = true;

  const isLiteMode = () => document.body.classList.contains('lite-fx');
  const isBalancedMode = () => document.body.classList.contains('gfx-balanced86');

  // 1) حقن تنسيقات الحركات الحيّة واللمعان الزجاجي (GPU Transform فقط — صفر Layout Shift)
  if (!document.getElementById('towerVisualsLvl1V97Styles')) {
    const st = document.createElement('style');
    st.id = 'towerVisualsLvl1V97Styles';
    st.textContent = `
      #moaathTowerOverlay .tm-shell {
        position: relative;
        z-index: 2;
      }
      #tm97BiomeCanvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 0;
      }
      body.lite-fx #tm97BiomeCanvas { display: none !important; }

      /* توهّج بيئي حيّ داخل إطار ساحة المعركة (#tmStage) */
      #tmStage::before {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        opacity: 0.45;
        background: radial-gradient(circle at 20% 50%, rgba(56,189,248,0.18), transparent 45%),
                    radial-gradient(circle at 80% 50%, rgba(250,204,21,0.16), transparent 45%);
        animation: tm97StageAura 4.2s ease-in-out infinite alternate;
      }
      #tmStage > * { position: relative; z-index: 1; }
      @keyframes tm97StageAura {
        0%   { opacity: 0.34; transform: scale(1); }
        100% { opacity: 0.65; transform: scale(1.03); }
      }

      /* حركة تنفّس ووقوف حيّة للبطل والزعيم (Idle Breathing) */
      @keyframes tm97HeroBreathe {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1); box-shadow: 0 0 10px rgba(56, 189, 248, 0.38); }
        50%      { transform: translate3d(0, -2.5px, 0) scale(1.045); box-shadow: 0 0 16px rgba(56, 189, 248, 0.72); }
      }
      @keyframes tm97BossBreathe {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1); box-shadow: 0 0 10px rgba(250, 204, 21, 0.35); }
        50%      { transform: translate3d(0, -3px, 0) scale(1.06); box-shadow: 0 0 18px rgba(249, 115, 22, 0.7); }
      }
      @keyframes tm97BossEnrage {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1.02); box-shadow: 0 0 14px rgba(239, 68, 68, 0.78), 0 0 26px rgba(249, 115, 22, 0.55); border-color: #ef4444; }
        50%      { transform: translate3d(0, -3px, 0) scale(1.09); box-shadow: 0 0 24px rgba(239, 68, 68, 1), 0 0 38px rgba(250, 204, 21, 0.75); border-color: #fde047; }
      }

      /* اندفاع هجوم البطل نحو الزعيم (RTL: البطل يمين -> يندفع يساراً) */
      @keyframes tm97HeroLunge {
        0%   { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
        34%  { transform: translate3d(-15px, -4px, 0) scale(1.16) rotate(-7deg); filter: brightness(1.28) drop-shadow(0 0 12px #38bdf8); }
        70%  { transform: translate3d(3px, 0, 0) scale(0.97) rotate(2deg); }
        100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
      }
      /* اندفاع هجوم الزعيم نحو البطل (RTL: الزعيم يسار -> يندفع يميناً) */
      @keyframes tm97BossLunge {
        0%   { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
        35%  { transform: translate3d(16px, -4px, 0) scale(1.2) rotate(8deg); filter: brightness(1.35) drop-shadow(0 0 16px #ef4444); }
        72%  { transform: translate3d(-4px, 0, 0) scale(0.96) rotate(-2deg); }
        100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
      }
      /* ارتداد وتألّم الزعيم عند تلقي الضربة */
      @keyframes tm97BossRecoil {
        0%   { transform: translate3d(0, 0, 0) scale(1); }
        28%  { transform: translate3d(-9px, -2px, 0) scale(0.88) rotate(-8deg); filter: brightness(1.9) saturate(1.8) drop-shadow(0 0 12px #ef4444); }
        65%  { transform: translate3d(4px, 1px, 0) scale(1.03) rotate(3deg); }
        100% { transform: translate3d(0, 0, 0) scale(1); }
      }
      /* ارتداد البطل عند هجمة الزعيم */
      @keyframes tm97HeroHit {
        0%   { transform: translate3d(0, 0, 0) scale(1); }
        30%  { transform: translate3d(9px, 2px, 0) scale(0.88) rotate(8deg); filter: brightness(1.75) drop-shadow(0 0 12px #ef4444); }
        100% { transform: translate3d(0, 0, 0) scale(1); }
      }
      /* صعق وإذهال الزعيم */
      @keyframes tm97BossStun {
        0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); filter: drop-shadow(0 0 14px #facc15); }
        25%      { transform: translate3d(-4px, -2px, 0) rotate(-10deg); filter: brightness(1.5) drop-shadow(0 0 18px #fde047); }
        75%      { transform: translate3d(4px, -2px, 0) rotate(10deg); filter: brightness(1.5) drop-shadow(0 0 18px #38bdf8); }
      }

      body:not(.lite-fx) #tmHeroImg {
        animation: tm97HeroBreathe 2.6s ease-in-out infinite;
      }
      body:not(.lite-fx) #tmBossImg {
        animation: tm97BossBreathe 2.3s ease-in-out infinite;
      }
      body:not(.lite-fx) #tmBossImg.is-boss-enraged97 {
        animation: tm97BossEnrage 1.15s ease-in-out infinite;
      }
      body:not(.lite-fx) #tmHeroImg.is-lunge-attack97 {
        animation: tm97HeroLunge 0.34s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      body:not(.lite-fx) #tmHeroImg.is-hero-hit97 {
        animation: tm97HeroHit 0.32s ease-out !important;
      }
      body:not(.lite-fx) #tmBossImg.is-boss-recoil97 {
        animation: tm97BossRecoil 0.3s ease-out !important;
      }
      body:not(.lite-fx) #tmBossImg.is-boss-lunge97 {
        animation: tm97BossLunge 0.38s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      body:not(.lite-fx) #tmBossImg.is-boss-stunned97 {
        animation: tm97BossStun 0.45s ease-in-out 2 !important;
      }

      /* تنفّس ناعم لبطاقة المرافق في اللوبي الرئيسي */
      @keyframes tm97LobbyBreathe {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
        50%      { transform: translate3d(0, -2px, 0) scale(1.035); }
      }
      body:not(.lite-fx) #companionFramedBox {
        animation: tm97LobbyBreathe 3.2s ease-in-out infinite;
        will-change: transform;
      }

      /* لمعان زجاجي دوري (3D Glossy Sheen) للقطع الخارقة والذهبية والجوكر */
      @keyframes tm97TileSheen {
        0%, 62%  { transform: translate3d(-145%, 0, 0) skewX(-24deg); opacity: 0; }
        74%      { opacity: 0.72; }
        100%     { transform: translate3d(165%, 0, 0) skewX(-24deg); opacity: 0; }
      }
      body:not(.lite-fx) .tm-tile.is-sp-prism90,
      body:not(.lite-fx) .tm-tile.is-sp-bomb90,
      body:not(.lite-fx) .tm-tile.is-sp-line90,
      body:not(.lite-fx) .tm-tile.is-golden,
      body:not(.lite-fx) .tm-tile.is-wildcard {
        overflow: hidden;
      }
      body:not(.lite-fx) .tm-tile.is-sp-prism90::after,
      body:not(.lite-fx) .tm-tile.is-sp-bomb90::after,
      body:not(.lite-fx) .tm-tile.is-sp-line90::after,
      body:not(.lite-fx) .tm-tile.is-golden::after,
      body:not(.lite-fx) .tm-tile.is-wildcard::after {
        content: "";
        position: absolute;
        top: -10%;
        bottom: -10%;
        left: 0;
        width: 46%;
        pointer-events: none;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.58), transparent);
        animation: tm97TileSheen 2.7s ease-in-out infinite;
        z-index: 3;
      }
    `;
    document.head.appendChild(st);
  }

  // 2) محرك الخلفية البيئية المتحركة (#tm97BiomeCanvas)
  let biomeCanvas = null;
  let biomeCtx = null;
  let biomeRaf = null;
  let currentBiome = 'royal';
  let particles = [];
  let meteors = [];
  let lastFrameTs = 0;

  function detectBiomeFromOverlay(ov) {
    if (!ov) return 'royal';
    if (ov.classList.contains('supreme-overlord-active82')) return 'supreme';
    if (ov.classList.contains('floor-theme-ice82')) return 'ice';
    if (ov.classList.contains('floor-theme-inferno82')) return 'inferno';
    if (ov.classList.contains('floor-theme-cosmic82')) return 'cosmic';
    return 'royal';
  }

  function biomeFromFloorNum(floorNum, isSupreme) {
    if (isSupreme) return 'supreme';
    const f = Math.max(1, Number(floorNum || 1));
    const idx = Math.floor((f - 1) / 5) % 4;
    return ['royal', 'ice', 'inferno', 'cosmic'][idx] || 'royal';
  }

  function makeBiomeParticle(biome, w, h, randomY = true) {
    const y = randomY ? Math.random() * h : (biome === 'ice' ? -10 : h + 10);
    if (biome === 'ice') {
      return {
        x: Math.random() * w, y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.45 + Math.random() * 1.15,
        r: 1.4 + Math.random() * 2.8,
        alpha: 0.28 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? '#e0f2fe' : '#7dd3fc'
      };
    }
    if (biome === 'inferno' || biome === 'supreme') {
      const isSup = biome === 'supreme';
      return {
        x: Math.random() * w, y,
        vx: (Math.random() - 0.5) * (isSup ? 1.1 : 0.65),
        vy: -(0.85 + Math.random() * (isSup ? 2.1 : 1.5)),
        r: 1.4 + Math.random() * 2.6,
        alpha: 0.45 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        color: isSup
          ? (Math.random() > 0.45 ? '#f43f5e' : '#facc15')
          : (Math.random() > 0.4 ? '#fb923c' : '#fde047')
      };
    }
    if (biome === 'cosmic') {
      return {
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.12 - Math.random() * 0.22,
        r: 1.0 + Math.random() * 2.1,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.5 ? '#e9d5ff' : (Math.random() > 0.5 ? '#7dd3fc' : '#ffffff')
      };
    }
    // royal (الافتراضي الملكي)
    return {
      x: Math.random() * w, y,
      vx: (Math.random() - 0.5) * 0.32,
      vy: -(0.35 + Math.random() * 0.72),
      r: 1.3 + Math.random() * 2.5,
      alpha: 0.22 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.35 ? '#fde047' : '#38bdf8'
    };
  }

  function seedBiomeParticles(biome) {
    currentBiome = biome;
    const w = (biomeCanvas && biomeCanvas.width) || window.innerWidth;
    const h = (biomeCanvas && biomeCanvas.height) || window.innerHeight;
    const targetCount = isBalancedMode() ? 18 : (biome === 'supreme' ? 38 : 30);
    particles = [];
    meteors = [];
    for (let i = 0; i < targetCount; i++) {
      particles.push(makeBiomeParticle(biome, w, h, true));
    }
  }

  function ensureBiomeCanvas() {
    const ov = document.getElementById('moaathTowerOverlay');
    if (!ov) return null;
    if (!biomeCanvas || !biomeCanvas.isConnected) {
      biomeCanvas = document.getElementById('tm97BiomeCanvas');
      if (!biomeCanvas) {
        biomeCanvas = document.createElement('canvas');
        biomeCanvas.id = 'tm97BiomeCanvas';
        ov.insertBefore(biomeCanvas, ov.firstChild);
      }
      biomeCtx = biomeCanvas.getContext('2d');
      resizeBiomeCanvas();
    }
    return biomeCanvas;
  }

  function resizeBiomeCanvas() {
    if (!biomeCanvas) return;
    biomeCanvas.width = Math.max(320, Math.floor(window.innerWidth));
    biomeCanvas.height = Math.max(480, Math.floor(window.innerHeight));
  }
  window.addEventListener('resize', resizeBiomeCanvas, { passive: true });

  function isOverlayVisible() {
    const ov = document.getElementById('moaathTowerOverlay');
    return Boolean(ov && ov.style.display && ov.style.display !== 'none');
  }

  function tickBiome(ts) {
    if (isLiteMode() || document.hidden || !isOverlayVisible()) {
      biomeRaf = null;
      return;
    }
    // تقييد ناعم ~40fps للخلفية البيئية لتوفير طاقة البطارية مع بقاء الرقعة عند 60fps
    if (ts - lastFrameTs < 24) {
      biomeRaf = requestAnimationFrame(tickBiome);
      return;
    }
    lastFrameTs = ts;

    const c = ensureBiomeCanvas();
    if (!c || !biomeCtx) { biomeRaf = null; return; }
    const ov = document.getElementById('moaathTowerOverlay');
    const detected = detectBiomeFromOverlay(ov);
    if (detected !== currentBiome) {
      seedBiomeParticles(detected);
    }

    const w = c.width;
    const h = c.height;
    biomeCtx.clearRect(0, 0, w, h);

    // رسم الجزيئات البيئية
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.045;
      p.x += p.vx + Math.sin(p.phase) * (currentBiome === 'ice' ? 0.38 : 0.22);
      p.y += p.vy;

      if (currentBiome === 'ice' && p.y > h + 12) {
        particles[i] = makeBiomeParticle(currentBiome, w, h, false);
        continue;
      }
      if (currentBiome !== 'ice' && p.y < -12) {
        particles[i] = makeBiomeParticle(currentBiome, w, h, false);
        continue;
      }
      if (p.x < -12) p.x = w + 10;
      if (p.x > w + 12) p.x = -10;

      const twinkle = currentBiome === 'cosmic' ? (0.45 + 0.55 * Math.abs(Math.sin(p.phase))) : 1;
      biomeCtx.save();
      biomeCtx.globalAlpha = Math.max(0.08, p.alpha * twinkle);
      biomeCtx.fillStyle = p.color;
      biomeCtx.beginPath();
      biomeCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      biomeCtx.fill();
      biomeCtx.restore();
    }

    // شُهب كونية خفيفة في الطوابق الفضائية
    if (currentBiome === 'cosmic' && meteors.length < 2 && Math.random() < 0.015) {
      meteors.push({
        x: Math.random() * w * 0.8 + w * 0.1,
        y: Math.random() * h * 0.3,
        vx: -5.2 - Math.random() * 3.0,
        vy: 3.1 + Math.random() * 2.0,
        alpha: 0.9
      });
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const mt = meteors[i];
      mt.x += mt.vx;
      mt.y += mt.vy;
      mt.alpha -= 0.032;
      if (mt.alpha <= 0.02 || mt.x < -40 || mt.y > h + 40) {
        meteors.splice(i, 1);
        continue;
      }
      biomeCtx.save();
      biomeCtx.globalAlpha = mt.alpha;
      const grad = biomeCtx.createLinearGradient(mt.x, mt.y, mt.x - mt.vx * 5, mt.y - mt.vy * 5);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, '#7dd3fc');
      grad.addColorStop(1, 'transparent');
      biomeCtx.strokeStyle = grad;
      biomeCtx.lineWidth = 2;
      biomeCtx.beginPath();
      biomeCtx.moveTo(mt.x, mt.y);
      biomeCtx.lineTo(mt.x - mt.vx * 5, mt.y - mt.vy * 5);
      biomeCtx.stroke();
      biomeCtx.restore();
    }

    biomeRaf = requestAnimationFrame(tickBiome);
  }

  function startBiomeLoop(biome = null) {
    if (isLiteMode()) return;
    if (!ensureBiomeCanvas()) return;
    const ov = document.getElementById('moaathTowerOverlay');
    const targetBiome = biome || detectBiomeFromOverlay(ov);
    if (!particles.length || targetBiome !== currentBiome) {
      seedBiomeParticles(targetBiome);
    }
    if (!biomeRaf) {
      lastFrameTs = 0;
      biomeRaf = requestAnimationFrame(tickBiome);
    }
  }

  function stopBiomeLoop() {
    if (biomeRaf) {
      cancelAnimationFrame(biomeRaf);
      biomeRaf = null;
    }
    if (biomeCtx && biomeCanvas) {
      biomeCtx.clearRect(0, 0, biomeCanvas.width, biomeCanvas.height);
    }
  }

  // 3) دوال إطلاق حركات القتال الحيّة للبطل والزعيم
  function pulseClass97(elId, cls, durMs = 360) {
    if (isLiteMode()) return;
    const el = document.getElementById(elId);
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el[`_t_${cls}`]);
    el[`_t_${cls}`] = setTimeout(() => el.classList.remove(cls), durMs);
  }

  function updateBossEnrage97(st) {
    const bossEl = document.getElementById('tmBossImg');
    if (!bossEl || !st) return;
    const hpRatio = Number(st.guardianMaxHp || 1) > 0 ? (Number(st.guardianHp || 0) / Number(st.guardianMaxHp || 1)) : 1;
    const enraged = Boolean(st.guardianHp > 0 && (hpRatio <= 0.35 || st.isSupremeGuardian));
    bossEl.classList.toggle('is-boss-enraged97', enraged);
  }

  // 4) ربط المحرك بالأحداث القتالية والبيئية
  function attachVisualsHooks97() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(attachVisualsHooks97, 260);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__visualsLvl1V97Hooked) return;
    proto.__visualsLvl1V97Hooked = true;

    const origStart = proto.start;
    const origEmit = proto._emit;
    const origFinish = proto._finishGame;

    proto.start = function(...args) {
      const r = origStart.apply(this, args);
      setTimeout(() => {
        const st = typeof this.getPublicState === 'function' ? this.getPublicState() : null;
        startBiomeLoop(biomeFromFloorNum(st ? st.floor : 1, st && st.isSupremeGuardian));
        updateBossEnrage97(st);
      }, 90);
      return r;
    };

    proto._emit = function(ev, payload) {
      const r = origEmit.apply(this, arguments);
      try {
        if (ev === 'move' && payload) {
          pulseClass97('tmHeroImg', 'is-lunge-attack97', 350);
          if (payload.bossStunned) {
            pulseClass97('tmBossImg', 'is-boss-stunned97', 920);
          } else {
            pulseClass97('tmBossImg', 'is-boss-recoil97', 310);
          }
          updateBossEnrage97(payload.state || this.getPublicState());
        } else if (ev === 'skillUsed' || ev === 'bookSkillUsed' || ev === 'finisherExecuted') {
          pulseClass97('tmHeroImg', 'is-lunge-attack97', 380);
          pulseClass97('tmBossImg', 'is-boss-recoil97', 340);
          updateBossEnrage97((payload && payload.state) || this.getPublicState());
        } else if (ev === 'bossAttack') {
          pulseClass97('tmBossImg', 'is-boss-lunge97', 400);
          pulseClass97('tmHeroImg', 'is-hero-hit97', 340);
        } else if (ev === 'floorCleared' && payload) {
          const st = payload.state || this.getPublicState();
          startBiomeLoop(biomeFromFloorNum(payload.newFloor || (st && st.floor) || 1, st && st.isSupremeGuardian));
          updateBossEnrage97(st);
        } else if (ev === 'gameOver') {
          stopBiomeLoop();
        }
      } catch (_) {}
      return r;
    };

    proto._finishGame = function(...args) {
      stopBiomeLoop();
      return origFinish.apply(this, args);
    };
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopBiomeLoop();
    else if (isOverlayVisible()) startBiomeLoop();
  });

  window.TowerVisualsLvl1V97 = {
    startBiome: startBiomeLoop,
    stopBiome: stopBiomeLoop,
    setBiome: (b) => { seedBiomeParticles(b); startBiomeLoop(b); }
  };

  attachVisualsHooks97();
})();
