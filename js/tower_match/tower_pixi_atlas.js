/**
 * Moaath Arena World — Level 3 (Phase 1): Unified GPU Texture Atlas for PixiJS / WebGL (v99)
 * المسار في GitHub: js/tower_match/tower_pixi_atlas.js
 * يجمع جميع الأحجار والقطع الخارقة والعوائق وطبقات الجليد والأقفال والهالات في أطلس رسومي واحد
 * (2048×1024 — خلية HD 256×256 مع Mipmap حاد) مربوط بـ PIXI.BaseTexture واحد فقط
 * ليتم رسم رقعة 6×8 بالكامل في أمر رسم واحد على كرت الشاشة (Single GPU Batch Draw Call).
 */
(function initTowerPixiAtlasV99() {
  if (window.TowerPixiAtlas99) return;

  const DESIGN_SLOT = 128;
  const HD_SCALE = 2;
  const SLOT = DESIGN_SLOT;
  const PIXEL_SLOT = DESIGN_SLOT * HD_SCALE; // 256px HD حقيقي
  const COLS = 8;
  const ROWS = 4;

  // خريطة المواقع الثابتة داخل الأطلس الواحد (32 خانة)
  const SLOT_MAP = {
    sword:        [0, 0],
    clock:        [1, 0],
    coin:         [2, 0],
    star:         [3, 0],
    emerald:      [4, 0],
    bolt:         [5, 0],
    row_blast:    [6, 0],
    col_blast:    [7, 0],

    bomb_3x3:     [0, 1],
    prism_core:   [1, 1],
    wildcard:     [2, 1],
    barrel:       [3, 1],
    chest:        [4, 1],
    stone:        [5, 1],
    ice_1:        [6, 1],
    ice_2:        [7, 1],

    lock:         [0, 2],
    golden_frame: [1, 2],
    sel_ring:     [2, 2],
    hint_ring:    [3, 2],
    drag_halo:    [4, 2],
    glow_soft:    [5, 2],
    sheen_bar:    [6, 2],
    slot_bg:      [7, 2],

    burned_fx:    [0, 3],
    shadow_veil:  [1, 3]
  };

  const TILE_PALETTE = {
    sword:   { bg1: '#450a0a', bg2: '#1e1b2e', border: '#ef4444', glow: 'rgba(239,68,68,0.42)' },
    clock:   { bg1: '#082f49', bg2: '#0f172a', border: '#38bdf8', glow: 'rgba(56,189,248,0.45)' },
    coin:    { bg1: '#422006', bg2: '#1c1917', border: '#facc15', glow: 'rgba(250,204,21,0.42)' },
    star:    { bg1: '#3b0764', bg2: '#171530', border: '#c084fc', glow: 'rgba(192,132,252,0.46)' },
    emerald: { bg1: '#052e16', bg2: '#0f1f1a', border: '#22c55e', glow: 'rgba(34,197,94,0.44)' },
    bolt:    { bg1: '#431407', bg2: '#1c1008', border: '#fbbf24', glow: 'rgba(245,158,11,0.52)' },
    bomb_3x3:   { bg1: '#450a0a', bg2: '#1a0b12', border: '#f97316', glow: 'rgba(239,68,68,0.62)' },
    prism_core: { bg1: '#2e1065', bg2: '#0c1936', border: '#f472b6', glow: 'rgba(192,132,252,0.66)' },
    row_blast:  { bg1: '#0e2a4d', bg2: '#091224', border: '#fde047', glow: 'rgba(250,204,21,0.68)' },
    col_blast:  { bg1: '#0e2a4d', bg2: '#091224', border: '#fde047', glow: 'rgba(250,204,21,0.68)' }
  };

  let atlasCanvas = null;
  let atlasCtx = null;
  let baseTexture = null;
  let textures = null;
  let assetsHooked = false;

  function rrect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawJewelBase(ctx, ox, oy, pal) {
    const pad = 6;
    const x = ox + pad, y = oy + pad, w = SLOT - pad * 2, h = SLOT - pad * 2;
    ctx.save();
    rrect(ctx, x, y, w, h, 24);
    const grad = ctx.createRadialGradient(ox + SLOT * 0.5, oy + SLOT * 0.36, 8, ox + SLOT * 0.5, oy + SLOT * 0.55, SLOT * 0.56);
    grad.addColorStop(0, pal.glow);
    grad.addColorStop(0.55, pal.bg1);
    grad.addColorStop(1, pal.bg2);
    ctx.fillStyle = grad;
    ctx.fill();

    // حافة علوية لامعة لإحساس الزجاج ثلاثي الأبعاد
    ctx.clip();
    const gloss = ctx.createLinearGradient(x, y, x, y + h * 0.45);
    gloss.addColorStop(0, 'rgba(255,255,255,0.28)');
    gloss.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(x, y, w, h * 0.45);
    ctx.restore();

    ctx.save();
    rrect(ctx, x, y, w, h, 24);
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  function drawVectorIcon(ctx, key, ox, oy) {
    const cx = ox + SLOT * 0.5;
    const cy = oy + SLOT * 0.5;
    ctx.save();

    if (key === 'sword') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.sword);
      ctx.translate(cx, cy);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#fecaca';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(10, -24);
      ctx.lineTo(7, 16);
      ctx.lineTo(-7, 16);
      ctx.lineTo(-10, -24);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-19, 13, 38, 8);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-5, 21, 10, 17);
      ctx.beginPath(); ctx.arc(0, 39, 6.5, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
    } else if (key === 'clock') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.clock);
      ctx.beginPath(); ctx.arc(cx, cy + 3, 35, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(cx - 8, cy - 8, 6, cx, cy, 38);
      g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#0284c7');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#e0f2fe'; ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy - 17); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx + 16, cy + 11); ctx.stroke();
    } else if (key === 'coin') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.coin);
      ctx.beginPath(); ctx.arc(cx, cy, 37, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(cx - 10, cy - 12, 6, cx, cy, 40);
      g.addColorStop(0, '#fef08a'); g.addColorStop(0.55, '#facc15'); g.addColorStop(1, '#b45309');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#fef9c3'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#92400e'; ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.font = '900 32px Tahoma, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('★', cx, cy + 2);
    } else if (key === 'star') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.star);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 40 : 18;
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const g = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy, 42);
      g.addColorStop(0, '#fae8ff'); g.addColorStop(0.55, '#c084fc'); g.addColorStop(1, '#7e22ce');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    } else if (key === 'emerald') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.emerald);
      ctx.beginPath();
      ctx.moveTo(cx, cy - 40); ctx.lineTo(cx + 34, cy - 12); ctx.lineTo(cx + 22, cy + 38);
      ctx.lineTo(cx - 22, cy + 38); ctx.lineTo(cx - 34, cy - 12); ctx.closePath();
      const g = ctx.createLinearGradient(cx - 30, cy - 35, cx + 30, cy + 35);
      g.addColorStop(0, '#86efac'); g.addColorStop(0.5, '#22c55e'); g.addColorStop(1, '#15803d');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#dcfce7'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 18, cy - 6); ctx.lineTo(cx, cy + 24); ctx.lineTo(cx - 18, cy - 6); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fill();
    } else if (key === 'bolt') {
      // حجر البرق الذهبي-البرتقالي الناري المميز تماماً عن الساعة الزرقاء
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.bolt);
      ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.2)'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 10, cy - 44);
      ctx.lineTo(cx - 28, cy + 4);
      ctx.lineTo(cx - 3, cy + 4);
      ctx.lineTo(cx - 14, cy + 44);
      ctx.lineTo(cx + 30, cy - 8);
      ctx.lineTo(cx + 4, cy - 8);
      ctx.closePath();
      const g = ctx.createLinearGradient(cx - 20, cy - 40, cx + 24, cy + 40);
      g.addColorStop(0, '#fef08a'); g.addColorStop(0.52, '#f59e0b'); g.addColorStop(1, '#ea580c');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.lineJoin = 'round'; ctx.stroke();
    } else if (key === 'row_blast' || key === 'col_blast') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE[key]);
      ctx.translate(cx, cy);
      if (key === 'col_blast') ctx.rotate(Math.PI / 2);
      rrect(ctx, -46, -20, 92, 40, 20);
      ctx.fillStyle = '#091224'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#7dd3fc'; ctx.stroke();
      const beam = ctx.createLinearGradient(-40, 0, 40, 0);
      beam.addColorStop(0, '#fde047'); beam.addColorStop(0.5, '#38bdf8'); beam.addColorStop(1, '#fde047');
      rrect(ctx, -20, -8, 40, 16, 8);
      ctx.fillStyle = beam; ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(-20, -21); ctx.lineTo(-20, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, 0); ctx.lineTo(20, -21); ctx.lineTo(20, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (key === 'bomb_3x3') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.bomb_3x3);
      ctx.beginPath(); ctx.arc(cx, cy + 6, 33, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(cx - 10, cy - 4, 4, cx, cy + 6, 34);
      g.addColorStop(0, '#475569'); g.addColorStop(0.55, '#0f172a'); g.addColorStop(1, '#020617');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#f97316'; ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + 4, cy - 26); ctx.quadraticCurveTo(cx + 16, cy - 42, cx + 26, cy - 36); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 27, cy - 36, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 27, cy - 36, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    } else if (key === 'prism_core') {
      drawJewelBase(ctx, ox, oy, TILE_PALETTE.prism_core);
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.32, '#fde047'); g.addColorStop(0.65, '#c084fc'); g.addColorStop(1, '#38bdf8');
      ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 28); ctx.lineTo(cx + 12, cy - 12); ctx.lineTo(cx + 28, cy);
      ctx.lineTo(cx + 12, cy + 12); ctx.lineTo(cx, cy + 28); ctx.lineTo(cx - 12, cy + 12);
      ctx.lineTo(cx - 28, cy); ctx.lineTo(cx - 12, cy - 12); ctx.closePath();
      ctx.fill();
    } else if (key === 'wildcard') {
      const pad = 6;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 24);
      const bg = ctx.createLinearGradient(ox, oy, ox + SLOT, oy + SLOT);
      bg.addColorStop(0, '#a855f7'); bg.addColorStop(0.5, '#0ea5e9'); bg.addColorStop(1, '#22c55e');
      ctx.fillStyle = bg; ctx.fill();
      ctx.lineWidth = 4.5; ctx.strokeStyle = '#fef08a'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 42); ctx.lineTo(cx + 38, cy - 10); ctx.lineTo(cx + 22, cy + 40);
      ctx.lineTo(cx - 22, cy + 40); ctx.lineTo(cx - 38, cy - 10); ctx.closePath();
      const dg = ctx.createLinearGradient(cx - 36, cy - 40, cx + 36, cy + 40);
      dg.addColorStop(0, '#fef08a'); dg.addColorStop(0.35, '#38bdf8'); dg.addColorStop(0.7, '#c084fc'); dg.addColorStop(1, '#4ade80');
      ctx.fillStyle = dg; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 19, cy - 6); ctx.lineTo(cx, cy + 26); ctx.lineTo(cx - 19, cy - 6); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.58)'; ctx.fill();
    } else if (key === 'stone') {
      const pad = 6;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 22);
      const sg = ctx.createRadialGradient(cx - 14, cy - 16, 8, cx, cy, 62);
      sg.addColorStop(0, '#475569'); sg.addColorStop(0.6, '#1e293b'); sg.addColorStop(1, '#090e1a');
      ctx.fillStyle = sg; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#64748b'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 38); ctx.lineTo(cx + 26, cy - 34); ctx.lineTo(cx + 42, cy - 4);
      ctx.lineTo(cx + 28, cy + 38); ctx.lineTo(cx - 28, cy + 40); ctx.lineTo(cx - 44, cy + 4); ctx.closePath();
      ctx.fillStyle = '#334155'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#94a3b8'; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 24, cy - 38); ctx.lineTo(cx + 4, cy - 8); ctx.lineTo(cx - 44, cy + 4); ctx.closePath();
      ctx.fillStyle = 'rgba(148,163,184,0.42)'; ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 16, cy - 12); ctx.lineTo(cx + 8, cy + 4); ctx.lineTo(cx - 2, cy + 24); ctx.stroke();
    } else if (key === 'barrel') {
      drawJewelBase(ctx, ox, oy, { bg1: '#450a0a', bg2: '#1f0608', border: '#ef4444', glow: 'rgba(239,68,68,0.55)' });
      rrect(ctx, cx - 28, cy - 36, 56, 72, 12);
      ctx.fillStyle = '#b91c1c'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#fca5a5'; ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx - 28, cy - 16, 56, 8);
      ctx.fillRect(cx - 28, cy + 10, 56, 8);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 28px Tahoma, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💥', cx, cy + 2);
    } else if (key === 'chest') {
      drawJewelBase(ctx, ox, oy, { bg1: '#78350f', bg2: '#2e1305', border: '#fde047', glow: 'rgba(250,204,21,0.55)' });
      rrect(ctx, cx - 34, cy - 22, 68, 50, 10);
      ctx.fillStyle = '#b45309'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#fde047'; ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.fillRect(cx - 34, cy - 4, 68, 8);
      rrect(ctx, cx - 9, cy - 10, 18, 22, 5); ctx.fillStyle = '#fef08a'; ctx.fill();
    } else if (key === 'ice_1' || key === 'ice_2') {
      const pad = 6;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 24);
      ctx.fillStyle = key === 'ice_2' ? 'rgba(56, 189, 248, 0.36)' : 'rgba(125, 211, 252, 0.22)';
      ctx.fill();
      ctx.lineWidth = key === 'ice_2' ? 5 : 4;
      ctx.strokeStyle = key === 'ice_2' ? '#e0f2fe' : '#7dd3fc';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox + 22, oy + 20); ctx.lineTo(cx, cy - 4); ctx.lineTo(ox + SLOT - 20, oy + 32);
      if (key === 'ice_2') {
        ctx.moveTo(cx, cy - 4); ctx.lineTo(ox + 34, oy + SLOT - 22);
        ctx.moveTo(cx, cy - 4); ctx.lineTo(ox + SLOT - 26, oy + SLOT - 26);
      }
      ctx.stroke();
    } else if (key === 'lock') {
      const pad = 6;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 24);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      // قفل واضح في الزاوية العلوية اليمنى
      const lx = ox + SLOT - 28, ly = oy + 28;
      ctx.beginPath(); ctx.arc(lx, ly, 19, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#facc15'; ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(lx, ly - 5, 6.5, Math.PI, 0); ctx.stroke();
      rrect(ctx, lx - 9, ly - 3, 18, 14, 3);
      ctx.fillStyle = '#facc15'; ctx.fill();
    } else if (key === 'golden_frame') {
      const pad = 4;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 25);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#fde047';
      ctx.stroke();
    } else if (key === 'sel_ring') {
      const pad = 4;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 25);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#fde047';
      ctx.stroke();
    } else if (key === 'hint_ring') {
      const pad = 4;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 25);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#38bdf8';
      ctx.stroke();
    } else if (key === 'drag_halo') {
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 60);
      g.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      g.addColorStop(0.7, 'rgba(250, 204, 21, 0.28)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(ox, oy, SLOT, SLOT);
      rrect(ctx, ox + 5, oy + 5, SLOT - 10, SLOT - 10, 24);
      ctx.lineWidth = 5; ctx.strokeStyle = '#7dd3fc'; ctx.stroke();
    } else if (key === 'glow_soft') {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 58);
      g.addColorStop(0, 'rgba(255,255,255,0.92)');
      g.addColorStop(0.42, 'rgba(250,204,21,0.42)');
      g.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = g;
      ctx.fillRect(ox, oy, SLOT, SLOT);
    } else if (key === 'sheen_bar') {
      const g = ctx.createLinearGradient(ox + 26, oy, ox + SLOT - 26, oy + SLOT);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.72)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ox + 44, oy + 6);
      ctx.lineTo(ox + 84, oy + 6);
      ctx.lineTo(ox + 48, oy + SLOT - 6);
      ctx.lineTo(ox + 8, oy + SLOT - 6);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'slot_bg') {
      rrect(ctx, ox + 4, oy + 4, SLOT - 8, SLOT - 8, 22);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.stroke();
    } else if (key === 'burned_fx') {
      const pad = 5;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 24);
      const fg = ctx.createRadialGradient(cx, cy + 8, 6, cx, cy, 56);
      fg.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
      fg.addColorStop(0.55, 'rgba(249, 115, 22, 0.48)');
      fg.addColorStop(1, 'rgba(185, 28, 28, 0.88)');
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#fb923c';
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(ox + 22, oy + SLOT - 12);
      ctx.quadraticCurveTo(ox + 34, oy + 62, ox + 46, oy + SLOT - 14);
      ctx.quadraticCurveTo(cx, oy + 46, ox + 82, oy + SLOT - 14);
      ctx.quadraticCurveTo(ox + 96, oy + 64, ox + 106, oy + SLOT - 12);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'shadow_veil') {
      const pad = 5;
      rrect(ctx, ox + pad, oy + pad, SLOT - pad * 2, SLOT - pad * 2, 24);
      const sg = ctx.createRadialGradient(cx, cy - 8, 8, cx, cy, 60);
      sg.addColorStop(0, '#3b0764');
      sg.addColorStop(0.65, '#11061f');
      sg.addColorStop(1, '#020617');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#a855f7';
      ctx.stroke();
      ctx.fillStyle = '#e9d5ff';
      ctx.font = '900 62px Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', cx, cy + 4);
    }

    ctx.restore();
  }

  function compositeExternalImageIntoSlot(key, srcUrl) {
    if (!srcUrl || !SLOT_MAP[key] || !atlasCtx || !baseTexture) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!img.naturalWidth || !atlasCtx) return;
      const [col, row] = SLOT_MAP[key];
      const pxOx = col * PIXEL_SLOT;
      const pxOy = row * PIXEL_SLOT;
      atlasCtx.save();
      atlasCtx.setTransform(1, 0, 0, 1, 0, 0);
      atlasCtx.clearRect(pxOx, pxOy, PIXEL_SLOT, PIXEL_SLOT);
      if (TILE_PALETTE[key]) {
        atlasCtx.save();
        atlasCtx.scale(HD_SCALE, HD_SCALE);
        drawJewelBase(atlasCtx, col * SLOT, row * SLOT, TILE_PALETTE[key]);
        atlasCtx.restore();
      }
      // رسم صورة PNG الأصلية بكامل حدة 224×224 بكسل مع تنعيم عالي الجودة (HD Sharp)
      const pxPad = 16;
      atlasCtx.imageSmoothingEnabled = true;
      atlasCtx.imageSmoothingQuality = 'high';
      atlasCtx.drawImage(img, pxOx + pxPad, pxOy + pxPad, PIXEL_SLOT - pxPad * 2, PIXEL_SLOT - pxPad * 2);
      atlasCtx.restore();
      try { baseTexture.update(); } catch (_) {}
    };
    img.src = srcUrl;
  }

  function syncRealProjectAssets() {
    if (assetsHooked) return;
    const assets = window.MoaathTowerAssets;
    if (!assets) return;
    assetsHooked = true;

    // دمج صور PNG الحقيقية من المشروع فوق القواعد اللامعة داخل نفس الأطلس
    // مع إبقاء bolt الذهبي-البرتقالي و row_blast/col_blast الاتجاهيين (↔/↕) بالرسم الدقيق الواضح!
    const tileKeys = ['sword', 'clock', 'coin', 'star', 'emerald'];
    if (assets.TILE_DEFS) {
      tileKeys.forEach((k) => {
        const def = assets.TILE_DEFS[k];
        if (def && def.src) compositeExternalImageIntoSlot(k, def.src);
      });
    }
    const spKeys = ['bomb_3x3', 'prism_core'];
    if (assets.SPECIAL_DEFS) {
      spKeys.forEach((k) => {
        const def = assets.SPECIAL_DEFS[k];
        if (def && def.src) compositeExternalImageIntoSlot(k, def.src);
      });
    }
  }

  function buildAtlas() {
    if (textures && baseTexture && !baseTexture.destroyed) {
      syncRealProjectAssets();
      return textures;
    }
    if (typeof window.PIXI === 'undefined') return null;

    atlasCanvas = document.createElement('canvas');
    atlasCanvas.width = COLS * PIXEL_SLOT;
    atlasCanvas.height = ROWS * PIXEL_SLOT;
    atlasCtx = atlasCanvas.getContext('2d');
    atlasCtx.imageSmoothingEnabled = true;
    atlasCtx.imageSmoothingQuality = 'high';

    atlasCtx.save();
    atlasCtx.scale(HD_SCALE, HD_SCALE);
    Object.keys(SLOT_MAP).forEach((key) => {
      const [col, row] = SLOT_MAP[key];
      drawVectorIcon(atlasCtx, key, col * SLOT, row * SLOT);
    });
    atlasCtx.restore();

    baseTexture = window.PIXI.BaseTexture.from(atlasCanvas, {
      scaleMode: window.PIXI.SCALE_MODES.LINEAR,
      mipmap: window.PIXI.MIPMAP_MODES.ON
    });

    textures = {};
    Object.keys(SLOT_MAP).forEach((key) => {
      const [col, row] = SLOT_MAP[key];
      const frame = new window.PIXI.Rectangle(col * PIXEL_SLOT, row * PIXEL_SLOT, PIXEL_SLOT, PIXEL_SLOT);
      textures[key] = new window.PIXI.Texture(baseTexture, frame);
    });

    syncRealProjectAssets();
    return textures;
  }

  function destroyAtlas() {
    if (textures) {
      Object.values(textures).forEach((t) => { try { t.destroy(false); } catch (_) {} });
      textures = null;
    }
    if (baseTexture) {
      try { baseTexture.destroy(); } catch (_) {}
      baseTexture = null;
    }
    assetsHooked = false;
  }

  window.TowerPixiAtlas99 = {
    version: '2.0',
    SLOT_SIZE: PIXEL_SLOT,
    getTextures: buildAtlas,
    destroy: destroyAtlas
  };
})();
