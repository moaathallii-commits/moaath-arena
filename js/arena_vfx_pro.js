/**
 * Moaath Arena World — Pro Visual Effects Engine v81 (Phase 4: Lasers, Shockwaves, Shards & Projectiles)
 * المسار في GitHub: js/arena_vfx_pro.js
 * الترقية الشاملة في المرحلة 4:
 * 1. أشعة ليزر بلازمية عرضية وطولية (Laser Beams) عند تفجير 4+ أحجار أو تفعيل مهارة
 * 2. موجات صدمية دائرية متوسعة (Shockwave Rings) بألوان ديناميكية
 * 3. شظايا تكسّر كريستالية حادة (Crystal Shard Shatter) تطير بسرعات وزوايا متنوعة
 * 4. كرات طاقة هجومية (Damage Energy Projectiles) تنطلق من مكان التكسير وتضرب صورة الزعيم
 * 5. اهتزاز شاشة متدرج + وميض إصابة الزعيم + توهّج حدود الرقعة مع الكومبو (60fps + lite-fx)
 */
(function initArenaVfxProV81() {
  if (window.__ARENA_VFX_PRO_V81__) return;
  window.__ARENA_VFX_PRO_V81__ = true;

  const isLiteMode = () => document.body.classList.contains('lite-fx');

  if (!document.getElementById('arenaVfxProV81Styles')) {
    const st = document.createElement('style');
    st.id = 'arenaVfxProV81Styles';
    st.textContent = `
      #vfxProCanvas81 {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 99992;
      }
      body.lite-fx #vfxProCanvas81 { display: none !important; }

      @keyframes vfxShakeSm81 {
        0%, 100% { transform: translate3d(0, 0, 0); }
        25% { transform: translate3d(-3px, 2px, 0); }
        50% { transform: translate3d(3px, -2px, 0); }
        75% { transform: translate3d(-2px, -1px, 0); }
      }
      @keyframes vfxShakeLg81 {
        0%, 100% { transform: translate3d(0, 0, 0); }
        20% { transform: translate3d(-6px, 4px, 0); }
        40% { transform: translate3d(6px, -4px, 0); }
        60% { transform: translate3d(-4px, -3px, 0); }
        80% { transform: translate3d(4px, 2px, 0); }
      }
      .vfx-shake-sm81 { animation: vfxShakeSm81 0.18s ease-out; }
      .vfx-shake-lg81 { animation: vfxShakeLg81 0.28s ease-out; }

      @keyframes bossHitFlash81 {
        0% { filter: brightness(2.5) saturate(1.9); transform: scale(1.06); }
        50% { filter: brightness(1.45) drop-shadow(0 0 14px rgba(239,68,68,0.9)); }
        100% { filter: none; transform: scale(1); }
      }
      .vfx-boss-hit81 { animation: bossHitFlash81 0.24s ease-out; }

      .vfx-board-glow-2 { box-shadow: 0 0 18px rgba(56,189,248,0.55), inset 0 0 12px rgba(56,189,248,0.25) !important; transition: box-shadow 0.25s ease; }
      .vfx-board-glow-3 { box-shadow: 0 0 26px rgba(250,204,21,0.75), inset 0 0 16px rgba(250,204,21,0.32) !important; transition: box-shadow 0.25s ease; }
      .vfx-board-glow-5 { box-shadow: 0 0 34px rgba(249,115,22,0.92), inset 0 0 22px rgba(239,68,68,0.4) !important; transition: box-shadow 0.25s ease; }
    `;
    document.head.appendChild(st);
  }

  let canvas = document.getElementById('vfxProCanvas81');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'vfxProCanvas81';
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');

  let shards = [];
  let shockwaves = [];
  let lasers = [];
  let orbs = [];
  let rafId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const PALETTE = ['#38bdf8', '#facc15', '#fb923c', '#c084fc', '#4ade80', '#f43f5e'];

  function ensureLoop() {
    if (!rafId) rafId = requestAnimationFrame(tickAllVfx);
  }

  // 1) Crystal Shard Shatter
  function spawnShards(x, y, count = 16, colors = PALETTE, speed = 4.6) {
    if (isLiteMode()) return;
    const cols = Array.isArray(colors) && colors.length ? colors : PALETTE;
    const allowed = Math.max(0, 90 - shards.length);
    const n = Math.min(count, allowed);
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / Math.max(1, n) + (Math.random() - 0.5) * 0.55;
      const spd = speed * (0.55 + Math.random() * 0.95);
      shards.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.4,
        g: 0.17,
        size: 3.5 + Math.random() * 4.2,
        color: cols[i % cols.length],
        alpha: 1,
        decay: 0.024 + Math.random() * 0.018,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.28
      });
    }
    ensureLoop();
  }

  // 2) Expanding Shockwave Ring
  function spawnShockwave(x, y, maxRadius = 110, color = '#facc15') {
    if (isLiteMode() || isTowerModalBlocking92()) return;
    if (shockwaves.length >= 8) shockwaves.shift();
    shockwaves.push({ x, y, r: 10, maxR: maxRadius, color, alpha: 0.92 });
    ensureLoop();
  }

  // 3) Plasma Laser Beam (horizontal or vertical)
  function spawnLaser(x, y, axis = 'h', color = '#38bdf8') {
    if (isLiteMode()) return;
    if (lasers.length >= 6) lasers.shift();
    lasers.push({ x, y, axis, color, alpha: 1, width: 16 });
    ensureLoop();
  }

  // 4) Homing Damage Energy Orb -> flies to Boss portrait
  function spawnDamageOrb(sx, sy, tx, ty, color = '#facc15') {
    if (isLiteMode()) return;
    if (orbs.length >= 12) orbs.shift();
    const ctrlX = (sx + tx) * 0.5 + (Math.random() - 0.5) * 90;
    const ctrlY = Math.min(sy, ty) - 45;
    orbs.push({ sx, sy, cx: ctrlX, cy: ctrlY, tx, ty, t: 0, speed: 0.065, color, trail: [] });
    ensureLoop();
  }

  function tickAllVfx() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Draw & update Laser Beams
    for (let i = lasers.length - 1; i >= 0; i--) {
      const l = lasers[i];
      l.alpha -= 0.065;
      l.width *= 0.92;
      if (l.alpha <= 0.02) { lasers.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = l.alpha;
      ctx.shadowBlur = 18;
      ctx.shadowColor = l.color;
      ctx.fillStyle = l.color;
      if (l.axis === 'h') {
        ctx.fillRect(0, l.y - l.width / 2, window.innerWidth, l.width);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, l.y - l.width * 0.2, window.innerWidth, l.width * 0.4);
      } else {
        ctx.fillRect(l.x - l.width / 2, 0, l.width, window.innerHeight);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(l.x - l.width * 0.2, 0, l.width * 0.4, window.innerHeight);
      }
      ctx.restore();
    }

    // Draw & update Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.18 + 2.5;
      sw.alpha -= 0.048;
      if (sw.alpha <= 0.02) { shockwaves.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw & update Diamond Shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const p = shards[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.rot += p.vrot;
      p.alpha -= p.decay;
      if (p.alpha <= 0.02) { shards.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.65, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Draw & update Homing Damage Orbs
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.t += o.speed;
      const u = Math.min(1, o.t);
      const inv = 1 - u;
      const x = inv * inv * o.sx + 2 * inv * u * o.cx + u * u * o.tx;
      const y = inv * inv * o.sy + 2 * inv * u * o.cy + u * u * o.ty;
      o.trail.push({ x, y });
      if (o.trail.length > 6) o.trail.shift();

      ctx.save();
      for (let j = 0; j < o.trail.length; j++) {
        const tr = o.trail[j];
        const ratio = (j + 1) / o.trail.length;
        ctx.globalAlpha = ratio * 0.75;
        ctx.fillStyle = o.color;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, 3 + ratio * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (u >= 1) {
        spawnShockwave(o.tx, o.ty, 44, o.color);
        flashBossCard();
        orbs.splice(i, 1);
      }
    }

    if (shards.length || shockwaves.length || lasers.length || orbs.length) {
      rafId = requestAnimationFrame(tickAllVfx);
    } else {
      rafId = null;
    }
  }

  function getBoardImpactPoint() {
    const b = document.querySelector('#tmBoard, .tm-board-box, #towerBoard');
    if (b) {
      const r = b.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        return {
          x: r.left + r.width * (0.25 + Math.random() * 0.5),
          y: r.top + r.height * (0.25 + Math.random() * 0.5),
          box: r
        };
      }
    }
    return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.55, box: null };
  }

  function getBossTargetPoint() {
    const boss = document.querySelector('#tmBossImg, .tm-boss-card, #tmBossCard');
    if (boss) {
      const r = boss.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
      }
    }
    return { x: window.innerWidth * 0.25, y: window.innerHeight * 0.22 };
  }

  function triggerShake(level) {
    if (isLiteMode()) return;
    const target = document.querySelector('.tm-board-box, #tmBoard, #towerBoard') || document.body;
    const cls = level === 'lg' ? 'vfx-shake-lg81' : 'vfx-shake-sm81';
    target.classList.remove('vfx-shake-sm81', 'vfx-shake-lg81');
    void target.offsetWidth;
    target.classList.add(cls);
    setTimeout(() => target.classList.remove(cls), 300);
  }

  function setBoardComboGlow(comboCount) {
    const b = document.querySelector('.tm-board-box, #tmBoard, #towerBoard');
    if (!b) return;
    b.classList.remove('vfx-board-glow-2', 'vfx-board-glow-3', 'vfx-board-glow-5');
    if (isLiteMode() || comboCount < 2) return;
    if (comboCount >= 5) b.classList.add('vfx-board-glow-5');
    else if (comboCount >= 3) b.classList.add('vfx-board-glow-3');
    else b.classList.add('vfx-board-glow-2');
  }

  function flashBossCard() {
    const bossEl = document.querySelector('#tmBossImg, .tm-boss-card, #tmBossCard');
    if (!bossEl) return;
    bossEl.classList.remove('vfx-boss-hit81');
    void bossEl.offsetWidth;
    bossEl.classList.add('vfx-boss-hit81');
    setTimeout(() => bossEl.classList.remove('vfx-boss-hit81'), 260);
  }

  function clearAllVfx92() {
    shards = [];
    shockwaves = [];
    lasers = [];
    orbs = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function isTowerModalBlocking92() {
    const ids = ['tmBossModal', 'tmEndModal', 'tmPauseModal', 'tmRetreatConfirmModal85'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el && el.style.display && el.style.display !== 'none') return true;
    }
    const ft = document.getElementById('tm80FloorTransition');
    if (ft && ft.classList.contains('active80')) return true;
    return false;
  }

  window.ArenaVfxPro81 = {
    clearAll: clearAllVfx92,
    shards: spawnShards,
    shockwave: spawnShockwave,
    laser: spawnLaser,
    orbToBoss() {
      const src = getBoardImpactPoint();
      const dst = getBossTargetPoint();
      spawnDamageOrb(src.x, src.y, dst.x, dst.y, '#facc15');
    },
    shake: triggerShake,
    goldenCelebration() {
      const cx = window.innerWidth * 0.5;
      const cy = window.innerHeight * 0.42;
      spawnShockwave(cx, cy, 180, '#facc15');
      spawnShards(cx, cy, 38, ['#fde047', '#facc15', '#fb923c', '#ffffff'], 6.6);
    }
  };
  // Backward compatibility alias
  window.ArenaVfxPro71 = window.ArenaVfxPro81;

  function attachEngineHooks() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(attachEngineHooks, 280);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__vfxPro81Hooked) return;
    proto.__vfxPro81Hooked = true;

    const origEmit = proto._emit;
    let comboResetTimer = null;

    proto._emit = function(ev, payload) {
      try {
        if (ev === 'move' && payload) {
          const pos = getBoardImpactPoint();
          const dst = getBossTargetPoint();
          const totals = payload.totals || {};
          const maxC = Number(totals.maxCombo || 1);
          const specials = Number(totals.specialsTriggered || 0);

          spawnShards(pos.x, pos.y, 14 + Math.min(18, maxC * 4), PALETTE, 4.4);
          spawnDamageOrb(pos.x, pos.y, dst.x, dst.y, specials > 0 ? '#f43f5e' : '#facc15');

          if (specials > 0 || maxC >= 3) {
            spawnLaser(pos.x, pos.y, Math.random() > 0.5 ? 'h' : 'v', specials > 0 ? '#facc15' : '#38bdf8');
            spawnShockwave(pos.x, pos.y, 115, '#facc15');
            triggerShake(maxC >= 4 ? 'lg' : 'sm');
          }

          setBoardComboGlow(maxC);
          clearTimeout(comboResetTimer);
          comboResetTimer = setTimeout(() => setBoardComboGlow(0), 2200);
        } else if (ev === 'skillUsed') {
          const pos = getBoardImpactPoint();
          const dst = getBossTargetPoint();
          spawnLaser(pos.x, pos.y, 'h', '#c084fc');
          spawnLaser(pos.x, pos.y, 'v', '#38bdf8');
          spawnShockwave(pos.x, pos.y, 140, '#c084fc');
          spawnShards(pos.x, pos.y, 26, ['#c084fc', '#38bdf8', '#facc15'], 5.8);
          spawnDamageOrb(pos.x, pos.y, dst.x, dst.y, '#c084fc');
          triggerShake('lg');
        } else if (ev === 'bossDecision' || ev === 'paused' || ev === 'gameOver') {
          clearAllVfx92();
        } else if (ev === 'bossDefeated') {
          triggerShake('lg');
          if (!isTowerModalBlocking92()) window.ArenaVfxPro81.goldenCelebration();
        }
      } catch (_) {}
      return origEmit.apply(this, arguments);
    };
  }

  attachEngineHooks();
})();
