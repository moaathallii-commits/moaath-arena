/**
 * Moaath Arena World — Precision Board-Clipped VFX Engine (v102)
 * المسار في GitHub: js/arena_vfx_pro.js
 * الترقية الاحترافية في v95:
 * 1. حصر جميع مؤثرات الرقعة (الليزر، الانفجارات، البرق، الشظايا) داخل إطار .tm-board-box (Canvas Clip)
 *    حتى لا يعبر أي شعاع أو انفجار فوق شريط الوقت أو بطاقة الزعيم أو الأزرار السفلية أبداً.
 * 2. ربط كل مؤثر بموقع القطعة الفعلي (r, c) على رقعة 6×8 بدقة البكسل:
 *    - مدفع الصف (row_blast): شعاع بلازمي أفقي ساطع على الصف r بالضبط
 *    - مدفع العمود (col_blast): شعاع بلازمي عمودي ساطع على العمود c بالضبط
 *    - القنبلة (bomb_3x3 / barrel_blast / mega_nuke_5x5): كرة لهب متمددة + موجة صدمية + شرر ناري في (r, c)
 *    - الطيف (prism_core / prism_mega / prism_double): صواعق برق متشعبة تنطلق من (r, c) لكل حجر مدمّر
 *    - دمج الخوارق (mega_cross_3x3 / cross_laser): تقاطع ليزر دقيق 3×3 أو 1×1 على الصفوف والأعمدة الفعلية
 *    - مهارات «كتاب المهارات السحري» (شرارة البرق، انفجار اللهب، رمح الجليد، زلزال الأرض، قاطع الرياح):
 *      صواعق برق حقيقية تضرب كل حجر مستهدف فعلياً (أو انفجار/صقيع/ليزر مطابق للمهارة).
 * 3. طبقة علوية مستقلة لكرات الطاقة الهجومية المتجهة نحو صورة الزعيم مع وميض إصابة نظيف.
 */
(function initArenaVfxProV95() {
  if (window.__ARENA_VFX_PRO_V81__) return;
  window.__ARENA_VFX_PRO_V81__ = true;

  const isLiteMode = () => document.body.classList.contains('lite-fx');

  const TILE_COLORS_95 = {
    sword:   '#ef4444',
    clock:   '#38bdf8',
    coin:    '#facc15',
    star:    '#c084fc',
    emerald: '#22c55e',
    bolt:    '#f59e0b'
  };
  const PALETTE = ['#38bdf8', '#facc15', '#fb923c', '#c084fc', '#4ade80', '#f43f5e'];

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
        20% { transform: translate3d(-5px, 3px, 0); }
        40% { transform: translate3d(5px, -3px, 0); }
        60% { transform: translate3d(-3px, -2px, 0); }
        80% { transform: translate3d(3px, 2px, 0); }
      }
      .vfx-shake-sm81 { animation: vfxShakeSm81 0.18s ease-out; }
      .vfx-shake-lg81 { animation: vfxShakeLg81 0.26s ease-out; }

      @keyframes bossHitFlash81 {
        0% { filter: brightness(2.2) saturate(1.7); transform: scale(1.06); }
        50% { filter: brightness(1.35) drop-shadow(0 0 12px rgba(239,68,68,0.85)); }
        100% { filter: none; transform: scale(1); }
      }
      .vfx-boss-hit81 { animation: bossHitFlash81 0.22s ease-out; }

      .vfx-board-glow-2 { box-shadow: 0 0 16px rgba(56,189,248,0.52), inset 0 0 12px rgba(56,189,248,0.22) !important; transition: box-shadow 0.24s ease; }
      .vfx-board-glow-3 { box-shadow: 0 0 24px rgba(250,204,21,0.72), inset 0 0 15px rgba(250,204,21,0.3) !important; transition: box-shadow 0.24s ease; }
      .vfx-board-glow-5 { box-shadow: 0 0 32px rgba(249,115,22,0.88), inset 0 0 20px rgba(239,68,68,0.38) !important; transition: box-shadow 0.24s ease; }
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

  // Board-clipped effect pools (never bleed outside .tm-board-box!)
  let boardLasers = [];
  let fireballs = [];
  let lightningArcs = [];
  let boardShockwaves = [];
  let boardShards = [];

  // Unclipped overlay pools (homing orbs to boss + boss hit ring + celebrations)
  let orbs = [];
  let overlayShockwaves = [];
  let overlayShards = [];

  let rafId = null;
  let activeGridRows = 8;
  let activeGridCols = 6;
  let pendingStepTimers = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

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

  function getBoardMetrics95() {
    const inner = document.getElementById('tmBoard');
    const box = document.querySelector('.tm-board-box');
    if (inner) {
      const ir = inner.getBoundingClientRect();
      const br = box ? box.getBoundingClientRect() : ir;
      if (ir.width > 40 && ir.height > 40) {
        const rows = Math.max(5, activeGridRows || 8);
        const cols = Math.max(5, activeGridCols || 6);
        const gap = 4;
        const cellW = (ir.width - gap * (cols - 1)) / cols;
        const cellH = (ir.height - gap * (rows - 1)) / rows;
        return {
          inner: ir,
          clip: br,
          rows, cols, gap, cellW, cellH,
          stepX: cellW + gap,
          stepY: cellH + gap
        };
      }
    }
    return null;
  }

  function getCellCenter95(r, c, metrics = null) {
    const m = metrics || getBoardMetrics95();
    if (!m) {
      return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.55, cellW: 48 };
    }
    const rr = Math.max(0, Math.min(m.rows - 1, Number(r || 0)));
    const cc = Math.max(0, Math.min(m.cols - 1, Number(c || 0)));
    return {
      x: m.inner.left + cc * m.stepX + m.cellW * 0.5,
      y: m.inner.top + rr * m.stepY + m.cellH * 0.5,
      cellW: m.cellW
    };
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

  function ensureLoop() {
    if (!rafId) rafId = requestAnimationFrame(tickAllVfx);
  }

  // 1) Board-Clipped Crystal Shards
  function spawnShards(x, y, count = 12, colors = PALETTE, speed = 4.2, onOverlay = false) {
    if (isLiteMode()) return;
    if (!onOverlay && isTowerModalBlocking92()) return;
    const pool = onOverlay ? overlayShards : boardShards;
    const cap = onOverlay ? 50 : 85;
    const cols = Array.isArray(colors) && colors.length ? colors : PALETTE;
    const n = Math.min(count, Math.max(0, cap - pool.length));
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / Math.max(1, n) + (Math.random() - 0.5) * 0.65;
      const spd = speed * (0.48 + Math.random() * 0.88);
      pool.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.1,
        g: 0.16,
        size: 3 + Math.random() * 3.8,
        color: cols[i % cols.length],
        alpha: 1,
        decay: 0.032 + Math.random() * 0.02,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.3
      });
    }
    ensureLoop();
  }

  // 2) Shockwave Ring (board-clipped by default)
  function spawnShockwave(x, y, maxRadius = 90, color = '#facc15', onOverlay = false) {
    if (isLiteMode() || isTowerModalBlocking92()) return;
    const pool = onOverlay ? overlayShockwaves : boardShockwaves;
    if (pool.length >= 10) pool.shift();
    pool.push({ x, y, r: 8, maxR: maxRadius, color, alpha: 0.95, lineW: 3.6 });
    ensureLoop();
  }

  // 3) Board-Clipped Plasma Laser Beam (strictly constrained to board row/col!)
  function spawnLaser(x, y, axis = 'h', color = '#38bdf8', thickness = 18) {
    if (isLiteMode() || isTowerModalBlocking92()) return;
    if (boardLasers.length >= 10) boardLasers.shift();
    boardLasers.push({ x, y, axis, color, alpha: 1, width: thickness, maxW: thickness });
    ensureLoop();
  }

  // 4) Fiery Bomb Explosion (radial fireball + ember burst centered on bomb cell)
  function spawnFireball95(x, y, maxRadius = 92, colorOuter = '#ef4444', colorMid = '#f97316') {
    if (isLiteMode() || isTowerModalBlocking92()) return;
    if (fireballs.length >= 6) fireballs.shift();
    fireballs.push({ x, y, r: 12, maxR: maxRadius, alpha: 1, colorOuter, colorMid });
    spawnShockwave(x, y, maxRadius * 1.15, '#fde047', false);
    spawnShards(x, y, 22, ['#fef08a', '#facc15', colorMid, colorOuter, '#ffffff'], 5.4, false);
    ensureLoop();
  }

  // 5) Jagged Electric Lightning Arc (from (sx, sy) to (tx, ty))
  function spawnLightningArc95(sx, sy, tx, ty, color = '#38bdf8', width = 3.2) {
    if (isLiteMode() || isTowerModalBlocking92()) return;
    if (lightningArcs.length >= 20) lightningArcs.shift();
    const segs = 6;
    const pts = [{ x: sx, y: sy }];
    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const jitter = (Math.random() - 0.5) * Math.min(24, dist * 0.22);
      pts.push({ x: sx + dx * t + nx * jitter, y: sy + dy * t + ny * jitter });
    }
    pts.push({ x: tx, y: ty });
    lightningArcs.push({ pts, color, width, alpha: 1 });
    ensureLoop();
  }

  // 6) Homing Damage Orb -> flies from board match to Boss portrait
  function getActiveBlessingProjectileTheme102() {
    if (!window.TowerVisualBlessings101 || typeof window.TowerVisualBlessings101.getLatest !== 'function') return null;
    const b = window.TowerVisualBlessings101.getLatest();
    if (!b || !b.id) return null;
    return { id: b.id, accent: b.accent || '#facc15' };
  }

  function spawnDamageOrb(sx, sy, tx, ty, color = '#facc15') {
    if (isLiteMode() || isTowerModalBlocking92()) return;
    if (orbs.length >= 8) orbs.shift();
    const theme = getActiveBlessingProjectileTheme102();
    const finalColor = theme ? theme.accent : color;
    const ctrlX = (sx + tx) * 0.5 + (Math.random() - 0.5) * 75;
    const ctrlY = Math.min(sy, ty) - 38;
    orbs.push({
      sx, sy, cx: ctrlX, cy: ctrlY, tx, ty, t: 0, speed: 0.078,
      color: finalColor,
      style: theme ? theme.id : '',
      trail: []
    });
    ensureLoop();
  }

  function drawRoundedClip(c, r, radius) {
    const x = r.left + 2, y = r.top + 2, w = Math.max(10, r.width - 4), h = Math.max(10, r.height - 4);
    const rad = Math.min(radius, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
    c.clip();
  }

  function renderShardList(list) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.rot += p.vrot;
      p.alpha -= p.decay;
      if (p.alpha <= 0.02) { list.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.62, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.62, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function renderShockwaveList(list) {
    for (let i = list.length - 1; i >= 0; i--) {
      const sw = list[i];
      sw.r += (sw.maxR - sw.r) * 0.22 + 2.2;
      sw.alpha -= 0.055;
      if (sw.alpha <= 0.02) { list.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineW * Math.max(0.4, sw.alpha);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function tickAllVfx() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const hasBoardFx = boardLasers.length || fireballs.length || lightningArcs.length || boardShockwaves.length || boardShards.length;
    if (hasBoardFx) {
      const m = getBoardMetrics95();
      ctx.save();
      if (m && m.clip) {
        drawRoundedClip(ctx, m.clip, 14);
      }

      // 1. Fireballs (bomb explosions)
      for (let i = fireballs.length - 1; i >= 0; i--) {
        const fb = fireballs[i];
        fb.r += (fb.maxR - fb.r) * 0.25 + 3.2;
        fb.alpha -= 0.052;
        if (fb.alpha <= 0.02) { fireballs.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = fb.alpha;
        const grad = ctx.createRadialGradient(fb.x, fb.y, fb.r * 0.08, fb.x, fb.y, fb.r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.28, '#fef08a');
        grad.addColorStop(0.62, fb.colorMid);
        grad.addColorStop(0.88, fb.colorOuter);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fb.x, fb.y, fb.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Clipped Plasma Laser Beams (exact row/col bounds inside board)
      for (let i = boardLasers.length - 1; i >= 0; i--) {
        const l = boardLasers[i];
        l.alpha -= 0.068;
        l.width *= 0.91;
        if (l.alpha <= 0.02) { boardLasers.splice(i, 1); continue; }
        const left = m ? m.clip.left : 0;
        const top = m ? m.clip.top : 0;
        const bw = m ? m.clip.width : window.innerWidth;
        const bh = m ? m.clip.height : window.innerHeight;
        ctx.save();
        ctx.globalAlpha = l.alpha;
        ctx.shadowBlur = 16;
        ctx.shadowColor = l.color;
        ctx.fillStyle = l.color;
        if (l.axis === 'h') {
          ctx.fillRect(left, l.y - l.width * 0.5, bw, l.width);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(left, l.y - l.width * 0.22, bw, l.width * 0.44);
        } else {
          ctx.fillRect(l.x - l.width * 0.5, top, l.width, bh);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(l.x - l.width * 0.22, top, l.width * 0.44, bh);
        }
        ctx.restore();
      }

      // 3. Jagged Electric Lightning Arcs
      for (let i = lightningArcs.length - 1; i >= 0; i--) {
        const arc = lightningArcs[i];
        arc.alpha -= 0.065;
        if (arc.alpha <= 0.02) { lightningArcs.splice(i, 1); continue; }
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = arc.alpha;
        ctx.shadowBlur = 14;
        ctx.shadowColor = arc.color;
        ctx.strokeStyle = arc.color;
        ctx.lineWidth = arc.width * 2.1;
        ctx.beginPath();
        arc.pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.2, arc.width * 0.72);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Board Shockwaves & Shards
      renderShockwaveList(boardShockwaves);
      renderShardList(boardShards);

      ctx.restore();
    }

    // PASS 2: Unclipped Homing Orbs -> Boss Portrait + Overlay Rings/Shards
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.t += o.speed;
      const u = Math.min(1, o.t);
      const inv = 1 - u;
      const x = inv * inv * o.sx + 2 * inv * u * o.cx + u * u * o.tx;
      const y = inv * inv * o.sy + 2 * inv * u * o.cy + u * u * o.ty;
      o.trail.push({ x, y });
      if (o.trail.length > 5) o.trail.shift();

      ctx.save();
      const rainbowCols = ['#fde047', '#4ade80', '#38bdf8', '#c084fc', '#fb7185', '#f97316'];
      if (o.style === 'bl_blue_storm' && o.trail.length >= 2) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        o.trail.forEach((tr, idx) => {
          const jx = tr.x + (idx < o.trail.length - 1 ? (Math.random() - 0.5) * 8 : 0);
          const jy = tr.y + (idx < o.trail.length - 1 ? (Math.random() - 0.5) * 8 : 0);
          if (idx === 0) ctx.moveTo(jx, jy); else ctx.lineTo(jx, jy);
        });
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (o.style === 'bl_samurai_slash' && o.trail.length >= 2) {
        const prev = o.trail[o.trail.length - 2];
        const ang = Math.atan2(y - prev.y, x - prev.x);
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 4.5;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.arc(-4, 0, 12, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        for (let j = 0; j < o.trail.length; j++) {
          const tr = o.trail[j];
          const ratio = (j + 1) / o.trail.length;
          ctx.globalAlpha = ratio * 0.78;
          ctx.fillStyle = o.style === 'bl_prism_rainbow'
            ? rainbowCols[j % rainbowCols.length]
            : (o.style === 'bl_neon_shadow' && j % 2 === 0 ? '#e879f9' : o.color);
          ctx.beginPath();
          ctx.arc(tr.x, tr.y, 2.6 + ratio * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (o.style === 'bl_royal_frost' || o.style === 'bl_emerald_gleam') {
          ctx.translate(x, y);
          ctx.rotate(u * 8);
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = o.color;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -6.5); ctx.lineTo(4.8, 0); ctx.lineTo(0, 6.5); ctx.lineTo(-4.8, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, o.style === 'bl_golden_throne' || o.style === 'bl_phoenix_flame' ? 5.2 : 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      if (u >= 1) {
        spawnShockwave(o.tx, o.ty, o.style ? 42 : 36, o.color, true);
        if (o.style === 'bl_phoenix_flame') {
          spawnShards(o.tx, o.ty, 7, ['#fef08a', '#f97316', '#ef4444'], 3.8, true);
        } else if (o.style === 'bl_royal_frost') {
          spawnShards(o.tx, o.ty, 7, ['#ffffff', '#e0f2fe', '#67e8f9'], 3.4, true);
        } else if (o.style === 'bl_golden_throne') {
          spawnShards(o.tx, o.ty, 8, ['#ffffff', '#fef9c3', '#facc15'], 3.6, true);
        } else if (o.style === 'bl_prism_rainbow') {
          spawnShards(o.tx, o.ty, 8, rainbowCols, 3.8, true);
        } else if (o.style === 'bl_neon_shadow') {
          spawnShockwave(o.tx, o.ty, 28, '#e879f9', true);
        } else if (o.style === 'bl_samurai_slash') {
          spawnShards(o.tx, o.ty, 7, ['#fb7185', '#fef08a', '#ffffff'], 4.2, true);
        } else if (o.style === 'bl_galaxy_rift') {
          spawnShockwave(o.tx, o.ty, 30, '#38bdf8', true);
        }
        flashBossCard();
        orbs.splice(i, 1);
      }
    }
    renderShockwaveList(overlayShockwaves);
    renderShardList(overlayShards);

    if (
      boardLasers.length || fireballs.length || lightningArcs.length ||
      boardShockwaves.length || boardShards.length ||
      orbs.length || overlayShockwaves.length || overlayShards.length
    ) {
      rafId = requestAnimationFrame(tickAllVfx);
    } else {
      rafId = null;
    }
  }

  function triggerShake(level) {
    if (isLiteMode()) return;
    const target = document.querySelector('.tm-board-box, #tmBoard, #towerBoard');
    if (!target) return;
    const cls = level === 'lg' ? 'vfx-shake-lg81' : 'vfx-shake-sm81';
    target.classList.remove('vfx-shake-sm81', 'vfx-shake-lg81');
    void target.offsetWidth;
    target.classList.add(cls);
    setTimeout(() => target.classList.remove(cls), 280);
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
    setTimeout(() => bossEl.classList.remove('vfx-boss-hit81'), 240);
  }

  function clearPendingStepTimers95() {
    pendingStepTimers.forEach((id) => clearTimeout(id));
    pendingStepTimers = [];
  }

  function isGpuBoardVfxActive100() {
    return Boolean(window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.isActive === 'function' && window.TowerPixiVfx100.isActive());
  }

  function clearAllVfx92() {
    clearPendingStepTimers95();
    if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.clearAll === 'function') {
      try { window.TowerPixiVfx100.clearAll(); } catch (_) {}
    }
    boardLasers = [];
    fireballs = [];
    lightningArcs = [];
    boardShockwaves = [];
    boardShards = [];
    orbs = [];
    overlayShockwaves = [];
    overlayShards = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function fireStepPrecisionVfx95(step, metrics) {
    if (!step || isLiteMode() || isTowerModalBlocking92()) return;
    const m = metrics || getBoardMetrics95();
    if (!m) return;

    const cleared = Array.isArray(step.cleared) ? step.cleared : [];
    const specials = Array.isArray(step.specialsTriggered) ? step.specialsTriggered : [];

    // v100 Phase 3: تفويض مؤثرات الرقعة بالكامل لمحرك PixiJS / WebGL + Shaders ومنع الرسم المزدوج!
    if (isGpuBoardVfxActive100()) {
      window.TowerPixiVfx100.fireStepVfx(step);
      if (specials.length > 0) {
        const isBig = specials.some((sp) => ['bomb_3x3', 'barrel_blast', 'mega_nuke_5x5', 'cross_laser', 'mega_cross_3x3', 'super_cross', 'prism_core', 'prism_mega', 'prism_double'].includes(sp.type));
        triggerShake(isBig ? 'lg' : 'sm');
      } else if (Number(step.comboLevel || 1) >= 3) {
        triggerShake('sm');
      }
      if (cleared.length > 0) {
        const c0 = cleared[Math.floor(cleared.length / 2)];
        const cp = getCellCenter95(c0.r, c0.c, m);
        const dst = getBossTargetPoint();
        const mainCol = specials.length > 0 ? '#f43f5e' : (TILE_COLORS_95[c0.type] || '#facc15');
        spawnDamageOrb(cp.x, cp.y, dst.x, dst.y, mainCol);
      }
      return;
    }

    // أ) مؤثرات القطع الخارقة الدقيقة في موقع (sp.r, sp.c) الفعلي!
    specials.forEach((sp) => {
      const pt = getCellCenter95(sp.r, sp.c, m);
      const cw = m.cellW || 46;
      const t = sp.type;

      if (t === 'row_blast' || t === 'skill_row_blast') {
        spawnLaser(pt.x, pt.y, 'h', '#38bdf8', Math.max(14, cw * 0.4));
        for (let c = 0; c < m.cols; c++) {
          const cp = getCellCenter95(sp.r, c, m);
          spawnShards(cp.x, cp.y, 4, ['#38bdf8', '#fde047', '#ffffff'], 4.0, false);
        }
        triggerShake('sm');
      } else if (t === 'col_blast') {
        spawnLaser(pt.x, pt.y, 'v', '#38bdf8', Math.max(14, cw * 0.4));
        for (let r = 0; r < m.rows; r++) {
          const rp = getCellCenter95(r, sp.c, m);
          spawnShards(rp.x, rp.y, 4, ['#38bdf8', '#fde047', '#ffffff'], 4.0, false);
        }
        triggerShake('sm');
      } else if (t === 'bomb_3x3' || t === 'barrel_blast') {
        spawnFireball95(pt.x, pt.y, cw * 1.75, '#ef4444', '#f97316');
        triggerShake('lg');
      } else if (t === 'mega_nuke_5x5') {
        spawnFireball95(pt.x, pt.y, cw * 2.85, '#dc2626', '#fb923c');
        spawnShockwave(pt.x, pt.y, cw * 3.1, '#facc15', false);
        triggerShake('lg');
      } else if (t === 'cross_laser') {
        spawnLaser(pt.x, pt.y, 'h', '#facc15', Math.max(16, cw * 0.44));
        spawnLaser(pt.x, pt.y, 'v', '#38bdf8', Math.max(16, cw * 0.44));
        spawnShockwave(pt.x, pt.y, cw * 1.6, '#fde047', false);
        triggerShake('lg');
      } else if (t === 'mega_cross_3x3' || t === 'super_cross') {
        for (let d = -1; d <= 1; d++) {
          const rIdx = sp.r + d;
          const cIdx = sp.c + d;
          if (rIdx >= 0 && rIdx < m.rows) {
            const rp = getCellCenter95(rIdx, sp.c, m);
            spawnLaser(rp.x, rp.y, 'h', d === 0 ? '#facc15' : '#38bdf8', d === 0 ? cw * 0.46 : cw * 0.34);
          }
          if (cIdx >= 0 && cIdx < m.cols) {
            const cp = getCellCenter95(sp.r, cIdx, m);
            spawnLaser(cp.x, cp.y, 'v', d === 0 ? '#f43f5e' : '#38bdf8', d === 0 ? cw * 0.46 : cw * 0.34);
          }
        }
        spawnFireball95(pt.x, pt.y, cw * 2.1, '#f43f5e', '#f59e0b');
        triggerShake('lg');
      } else if (t === 'prism_core' || t === 'prism_mega' || t === 'prism_double') {
        spawnShockwave(pt.x, pt.y, cw * 2.3, '#c084fc', false);
        spawnShards(pt.x, pt.y, 20, ['#fde047', '#c084fc', '#38bdf8', '#ffffff'], 5.2, false);
        const targets = cleared.slice(0, 14);
        targets.forEach((cl) => {
          const tp = getCellCenter95(cl.r, cl.c, m);
          const col = TILE_COLORS_95[cl.type] || '#c084fc';
          spawnLightningArc95(pt.x, pt.y, tp.x, tp.y, col, 3.0);
          spawnShards(tp.x, tp.y, 4, [col, '#ffffff'], 3.8, false);
        });
        triggerShake('lg');
      }
    });

    // ب) شظايا مطابقة لونية في مواقع الأحجار المكسورة الفعلية + كرة طاقة من مركز المجموعة نحو الزعيم
    if (cleared.length > 0) {
      let sumX = 0, sumY = 0;
      const sampleStep = cleared.length > 14 ? 2 : 1;
      for (let i = 0; i < cleared.length; i += sampleStep) {
        const cl = cleared[i];
        const cp = getCellCenter95(cl.r, cl.c, m);
        sumX += cp.x;
        sumY += cp.y;
        if (specials.length === 0 || i < 8) {
          const col = TILE_COLORS_95[cl.type] || '#facc15';
          spawnShards(cp.x, cp.y, specials.length ? 3 : 5, [col, '#ffffff', '#fde047'], 3.8, false);
        }
      }
      const cnt = Math.max(1, Math.ceil(cleared.length / sampleStep));
      const cx = sumX / cnt;
      const cy = sumY / cnt;
      const dst = getBossTargetPoint();
      const mainCol = specials.length > 0 ? '#f43f5e' : (TILE_COLORS_95[cleared[0].type] || '#facc15');
      spawnDamageOrb(cx, cy, dst.x, dst.y, mainCol);
      if (Number(step.comboLevel || 1) >= 3 && specials.length === 0) {
        spawnShockwave(cx, cy, m.cellW * 1.4, '#facc15', false);
        triggerShake('sm');
      }
    }
  }

  window.ArenaVfxPro81 = {
    clearAll: clearAllVfx92,
    shards: spawnShards,
    shockwave: spawnShockwave,
    laser: spawnLaser,
    fireball: spawnFireball95,
    lightning: spawnLightningArc95,
    orbToBoss() {
      const m = getBoardMetrics95();
      const src = m ? getCellCenter95(Math.floor(m.rows / 2), Math.floor(m.cols / 2), m) : { x: window.innerWidth * 0.5, y: window.innerHeight * 0.55 };
      const dst = getBossTargetPoint();
      spawnDamageOrb(src.x, src.y, dst.x, dst.y, '#facc15');
    },
    finisherStrike() {
      if (isLiteMode()) return;
      const dst = getBossTargetPoint();
      spawnShockwave(dst.x, dst.y, 75, '#facc15', true);
      spawnShards(dst.x, dst.y, 28, ['#ef4444', '#facc15', '#fb923c', '#ffffff'], 5.8, true);
      flashBossCard();
      triggerShake('lg');
    },
    shake: triggerShake,
    goldenCelebration() {
      if (isLiteMode() || isTowerModalBlocking92()) return;
      const cx = window.innerWidth * 0.5;
      const cy = window.innerHeight * 0.36;
      spawnShockwave(cx, cy, 130, '#facc15', true);
      spawnShards(cx, cy, 30, ['#fde047', '#facc15', '#fb923c', '#ffffff'], 5.6, true);
    }
  };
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
        if (this.board) {
          activeGridRows = this.board.rows || 8;
          activeGridCols = this.board.cols || 6;
        }

        if (ev === 'move' && payload) {
          clearPendingStepTimers95();
          const m = getBoardMetrics95();
          const steps = Array.isArray(payload.steps) ? payload.steps : [];
          const totals = payload.totals || {};
          const maxC = Number(totals.maxCombo || 1);

          steps.forEach((st, idx) => {
            if (idx === 0) {
              fireStepPrecisionVfx95(st, m);
            } else {
              const tid = setTimeout(() => fireStepPrecisionVfx95(st, getBoardMetrics95()), idx * 125);
              pendingStepTimers.push(tid);
            }
          });

          setBoardComboGlow(maxC);
          clearTimeout(comboResetTimer);
          comboResetTimer = setTimeout(() => setBoardComboGlow(0), 2100);
        } else if (ev === 'skillUsed' && payload) {
          const m = getBoardMetrics95();
          const pType = payload.persona && payload.persona.skillType;
          const dst = getBossTargetPoint();
          if (isGpuBoardVfxActive100()) {
            window.TowerPixiVfx100.fireSkillVfx(payload);
            if (m) {
              const mid = getCellCenter95(Math.floor(m.rows / 2), Math.floor(m.cols / 2), m);
              spawnDamageOrb(mid.x, mid.y, dst.x, dst.y, '#c084fc');
            }
            triggerShake('sm');
            return origEmit.apply(this, arguments);
          }
          if (m && pType === 'blast_row') {
            const br = typeof payload.blastRow === 'number' ? payload.blastRow : Math.floor(m.rows / 2);
            const pt = getCellCenter95(br, Math.floor(m.cols / 2), m);
            spawnLaser(pt.x, pt.y, 'h', '#c084fc', Math.max(18, m.cellW * 0.48));
            for (let c = 0; c < m.cols; c++) {
              const cp = getCellCenter95(br, c, m);
              spawnShards(cp.x, cp.y, 5, ['#c084fc', '#38bdf8', '#fde047'], 4.4, false);
            }
            spawnDamageOrb(pt.x, pt.y, dst.x, dst.y, '#c084fc');
          } else if (m && Array.isArray(payload.convertedCells) && payload.convertedCells.length) {
            payload.convertedCells.forEach((cc) => {
              const cp = getCellCenter95(cc.r, cc.c, m);
              spawnShockwave(cp.x, cp.y, m.cellW * 0.9, '#fde047', false);
              spawnShards(cp.x, cp.y, 7, ['#fde047', '#38bdf8', '#ffffff'], 4.0, false);
            });
            const c0 = getCellCenter95(payload.convertedCells[0].r, payload.convertedCells[0].c, m);
            spawnDamageOrb(c0.x, c0.y, dst.x, dst.y, '#facc15');
          } else if (m) {
            const mid = getCellCenter95(Math.floor(m.rows / 2), Math.floor(m.cols / 2), m);
            const col = pType === 'freeze_time' ? '#38bdf8' : '#c084fc';
            spawnShockwave(mid.x, mid.y, m.cellW * 2.5, col, false);
            spawnShards(mid.x, mid.y, 20, [col, '#fde047', '#ffffff'], 4.8, false);
            spawnDamageOrb(mid.x, mid.y, dst.x, dst.y, col);
          }
          triggerShake('sm');
        } else if (ev === 'bookSkillUsed' && payload) {
          const m = getBoardMetrics95();
          const kind = payload.vfxKind || 'cross';
          const cells = Array.isArray(payload.affectedCells) ? payload.affectedCells : [];
          const dst = getBossTargetPoint();
          if (isGpuBoardVfxActive100()) {
            window.TowerPixiVfx100.fireBookSkillVfx(payload);
            if (m) {
              const ctr = payload.center || { r: Math.floor(m.rows / 2), c: Math.floor(m.cols / 2) };
              const ctrPt = getCellCenter95(ctr.r, ctr.c, m);
              spawnDamageOrb(ctrPt.x, ctrPt.y, dst.x, dst.y, '#c084fc');
            }
            triggerShake('lg');
            return origEmit.apply(this, arguments);
          }
          if (m) {
            const topOriginX = m.inner.left + m.inner.width * 0.5;
            const topOriginY = m.clip.top + 4;
            const ctr = payload.center || { r: Math.floor(m.rows / 2), c: Math.floor(m.cols / 2) };
            const ctrPt = getCellCenter95(ctr.r, ctr.c, m);

            if (kind === 'spark') {
              // صواعق برق حقيقية تنقضّ على كل حجر من الأحجار الأربعة المستهدفة!
              cells.forEach((cl) => {
                const tp = getCellCenter95(cl.r, cl.c, m);
                spawnLightningArc95(topOriginX, topOriginY, tp.x, tp.y, '#facc15', 3.4);
                spawnLightningArc95(topOriginX, topOriginY, tp.x, tp.y, '#38bdf8', 2.0);
                spawnShockwave(tp.x, tp.y, m.cellW * 1.15, '#fde047', false);
                spawnShards(tp.x, tp.y, 10, ['#fde047', '#f59e0b', '#38bdf8', '#ffffff'], 4.8, false);
              });
            } else if (kind === 'fire') {
              spawnFireball95(ctrPt.x, ctrPt.y, m.cellW * 2.0, '#ef4444', '#f97316');
            } else if (kind === 'ice') {
              cells.slice(0, 12).forEach((cl) => {
                const tp = getCellCenter95(cl.r, cl.c, m);
                spawnShockwave(tp.x, tp.y, m.cellW * 1.1, '#38bdf8', false);
                spawnShards(tp.x, tp.y, 7, ['#e0f2fe', '#7dd3fc', '#38bdf8', '#ffffff'], 4.2, false);
              });
            } else if (kind === 'earth') {
              [m.rows - 2, m.rows - 1].forEach((rr) => {
                const rp = getCellCenter95(rr, ctr.c, m);
                spawnLaser(rp.x, rp.y, 'h', '#f59e0b', Math.max(16, m.cellW * 0.45));
              });
              cells.slice(0, 12).forEach((cl) => {
                const tp = getCellCenter95(cl.r, cl.c, m);
                spawnShards(tp.x, tp.y, 5, ['#f59e0b', '#94a3b8', '#fde047'], 4.5, false);
              });
            } else if (kind === 'wind') {
              spawnLaser(ctrPt.x, ctrPt.y, 'h', '#22c55e', Math.max(18, m.cellW * 0.48));
              cells.forEach((cl) => {
                const tp = getCellCenter95(cl.r, cl.c, m);
                spawnShards(tp.x, tp.y, 6, ['#4ade80', '#38bdf8', '#ffffff'], 4.4, false);
              });
            } else {
              spawnLaser(ctrPt.x, ctrPt.y, 'h', '#c084fc', Math.max(16, m.cellW * 0.44));
              spawnLaser(ctrPt.x, ctrPt.y, 'v', '#facc15', Math.max(16, m.cellW * 0.44));
              spawnShockwave(ctrPt.x, ctrPt.y, m.cellW * 1.8, '#fde047', false);
            }
            spawnDamageOrb(ctrPt.x, ctrPt.y, dst.x, dst.y, '#c084fc');
          }
          triggerShake('lg');
        } else if (ev === 'floorCleared' && payload) {
          if (payload.isBossFloor) clearAllVfx92();
          if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.setAmbientBloom === 'function') {
            window.TowerPixiVfx100.setAmbientBloom(Boolean(payload.state && (payload.state.isSupremeGuardian || payload.state.feverTier >= 2)));
          }
        } else if (ev === 'bossDecision' || ev === 'paused' || ev === 'gameOver') {
          clearAllVfx92();
        }
      } catch (_) {}
      return origEmit.apply(this, arguments);
    };
  }

  attachEngineHooks();
})();
