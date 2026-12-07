/**
 * Moaath Arena World — Level 3 (v100.2 / v2.0): Fixed-Grid Deterministic PixiJS / WebGL Board Renderer
 * المسار في GitHub: js/tower_match/tower_pixi_board.js
 * التصميم الجذري (Single Source of Truth — استحالة الانفصال البصري رياضياً):
 * 1. مصفوفة عرض ثابتة من 48 خانة دائمة (slots[r][c]) داخل tileLayer — صفر حذف/إضافة عقد أثناء اللعب
 *    وصفر احتمال لتراكب حجر قديم فوق صخرة أو حجر جديد.
 * 2. فيزياء جاذبية ونابض حقيقية (Spring Gravity + Squash & Stretch + Swap Glide) تعمل على إزاحة (ox, oy)
 *    فوق الإحداثي الثابت للخانة (baseX, baseY) بسرعة 60fps ثابتة.
 * 3. فحص تطابق حي تلقائي كل 0.35 ثانية مع engine.board.grid[r][c] لتصحيح أي فرق فوري في أقل من إطار واحد.
 * 4. توافق كامل 100% مع محرك مؤثرات ومظلّلات المرحلة 3 (TowerPixiVfx100: Shockwave + Bloom + Lasers).
 */
(function initTowerPixiBoardV1002() {
  if (window.TowerPixiBoard99 && window.TowerPixiBoard99.version === '2.0') return;

  let app = null;
  let canvasEl = null;
  let boardBoxRef = null;
  let textures = null;
  let contextLost = false;
  let isActive = false;
  let isPaused = false;

  // طبقات العرض داخل WebGL (مع worldContainer لمظلّل Shockwave و vfxLayer للمرحلة 3)
  let worldContainer = null;
  let bgGridLayer = null;
  let tileLayer = null;
  let popLayer = null;
  let overlayLayer = null;
  let vfxLayer = null;

  const tickListeners = new Set();
  const stateListeners = new Set();

  // عناصر الهالات التفاعلية الثابتة
  let selRingSprite = null;
  let hintRingA = null;
  let hintRingB = null;
  let dragHaloSprite = null;

  // مصفوفة العرض الثابتة (slots[r][c]) وطبقة التفجير العابرة
  let slotMatrix = [];
  let slotRows = 0;
  let slotCols = 0;
  const bgSlotSprites = [];
  const popPool = [];
  const poppingSprites = [];
  const bombBadgeTextures = new Map();

  let currentMetrics = { cellW: 48, gap: 4, cols: 6, rows: 8 };
  let currentSelected = null;
  let currentHint = null;
  let dragState = null; // { uid, r, c, dx, dy, tr, tc }
  let lastSnapshot = null;
  let liveBoardGetter = null;
  let elapsedSec = 0;
  let verifyAccumSec = 0;

  function isLiteMode() {
    return document.body.classList.contains('lite-fx');
  }

  function hasPixiAndWebGL() {
    if (contextLost || isLiteMode() || typeof window.PIXI === 'undefined') return false;
    try {
      return window.PIXI.utils.isWebGLSupported();
    } catch (_) {
      return false;
    }
  }

  function getBombBadgeTexture(num) {
    const key = String(num);
    if (bombBadgeTextures.has(key)) return bombBadgeTextures.get(key);
    const c = document.createElement('canvas');
    c.width = 72;
    c.height = 36;
    const g = c.getContext('2d');
    g.fillStyle = num <= 1 ? '#dc2626' : '#0f172a';
    g.strokeStyle = num <= 1 ? '#fef08a' : '#f97316';
    g.lineWidth = 4;
    g.beginPath();
    if (g.roundRect) g.roundRect(3, 3, 66, 30, 14);
    else g.rect(3, 3, 66, 30);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = '900 20px Tahoma, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(`💣${num}`, 36, 19);
    const tex = window.PIXI.Texture.from(c);
    bombBadgeTextures.set(key, tex);
    return tex;
  }

  function pickTextureKey(cell) {
    if (!cell) return 'sword';
    if (cell.wildcard) return 'wildcard';
    if (cell.barrel) return 'barrel';
    if (cell.chest) return 'chest';
    if (cell.stone) return 'stone';
    if (cell.special && textures && textures[cell.special]) return cell.special;
    if (cell.type && textures && textures[cell.type]) return cell.type;
    return 'sword';
  }

  function cellSignature(cell) {
    if (!cell) return 'empty';
    return `${cell.uid ?? ''}|${cell.type || ''}|${cell.special || ''}|${cell.stone ? 1 : 0}|${cell.wildcard ? 1 : 0}|${cell.barrel ? 1 : 0}|${cell.chest ? 1 : 0}|${cell.golden ? 1 : 0}|${cell.ice || 0}|${cell.locked || 0}|${cell.bombTimer || 0}|${cell.burned || 0}|${cell.hiddenTile || 0}`;
  }

  function createSlotNode(r, c) {
    const PIXI = window.PIXI;
    const root = new PIXI.Container();
    root.visible = false;

    const glow = new PIXI.Sprite(textures.glow_soft);
    glow.anchor.set(0.5);
    glow.blendMode = PIXI.BLEND_MODES.ADD;
    glow.visible = false;

    const main = new PIXI.Sprite(textures.sword);
    main.anchor.set(0.5);

    const golden = new PIXI.Sprite(textures.golden_frame);
    golden.anchor.set(0.5);
    golden.blendMode = PIXI.BLEND_MODES.ADD;
    golden.visible = false;

    const sheen = new PIXI.Sprite(textures.sheen_bar);
    sheen.anchor.set(0.5);
    sheen.blendMode = PIXI.BLEND_MODES.ADD;
    sheen.visible = false;

    const ice = new PIXI.Sprite(textures.ice_1);
    ice.anchor.set(0.5);
    ice.visible = false;

    const lock = new PIXI.Sprite(textures.lock);
    lock.anchor.set(0.5);
    lock.visible = false;

    const burnedSp = new PIXI.Sprite(textures.burned_fx || textures.glow_soft);
    burnedSp.anchor.set(0.5);
    burnedSp.visible = false;

    const veilSp = new PIXI.Sprite(textures.shadow_veil || textures.slot_bg);
    veilSp.anchor.set(0.5);
    veilSp.visible = false;

    const bombBadge = new PIXI.Sprite();
    bombBadge.anchor.set(0.5);
    bombBadge.visible = false;

    root.addChild(glow, main, golden, sheen, ice, burnedSp, lock, veilSp, bombBadge);

    return {
      root, glow, main, golden, sheen, ice, burnedSp, lock, veilSp, bombBadge,
      r, c,
      uid: '',
      sig: '',
      texKey: 'sword',
      baseX: 0,
      baseY: 0,
      ox: 0,
      oy: 0,
      vy: 0,
      falling: false,
      sx: 1,
      sy: 1,
      vsx: 0,
      vsy: 0,
      isShiny: false,
      sheenPhase: Math.random() * Math.PI * 2,
      bombTimer: 0,
      bounceT: 0,
      bounceDx: 0,
      bounceDy: 0
    };
  }

  function ensureSlotMatrix(rows, cols) {
    if (!tileLayer || !textures) return;
    if (slotRows === rows && slotCols === cols && slotMatrix.length === rows) return;

    tileLayer.removeChildren();
    slotMatrix = [];
    slotRows = rows;
    slotCols = cols;
    for (let r = 0; r < rows; r++) {
      const rowArr = [];
      for (let c = 0; c < cols; c++) {
        const slot = createSlotNode(r, c);
        tileLayer.addChild(slot.root);
        rowArr.push(slot);
      }
      slotMatrix.push(rowArr);
    }
  }

  const SHARD_COLORS_320 = {
    sword: 0xef4444, clock: 0x38bdf8, emerald: 0x22c55e,
    star: 0xc084fc, coin: 0xfacc15, bolt: 0xfde047,
    wild: 0xffffff, bomb: 0xf97316, row_blast: 0xfb923c, col_blast: 0x60a5fa
  };
  const shatterShards320 = [];

  function spawnPopBurst(texKey, x, y, cellW) {
    if (!popLayer || !textures) return;
    const sp = popPool.length ? popPool.pop() : new window.PIXI.Sprite();
    sp.anchor.set(0.5);
    sp.texture = textures[texKey] || textures.sword;
    sp.width = cellW;
    sp.height = cellW;
    sp.x = x;
    sp.y = y;
    sp.alpha = 0.95;
    sp.visible = true;
    popLayer.addChild(sp);
    poppingSprites.push({ sp, baseW: cellW, life: 0, maxLife: 0.16 });

    // v3.2.0 AAA++ Elemental Shatter Shards + Mini Shockwave Ring (capped for solid 60fps!)
    if (vfxLayer && window.PIXI && shatterShards320.length < 72 && !document.body.classList.contains('lite-fx')) {
      const colHex = SHARD_COLORS_320[texKey] || 0xfacc15;
      const ringG = new window.PIXI.Graphics();
      ringG.lineStyle(2.5, colHex, 0.95);
      ringG.drawCircle(0, 0, cellW * 0.24);
      ringG.x = x;
      ringG.y = y;
      ringG.blendMode = window.PIXI.BLEND_MODES.ADD;
      vfxLayer.addChild(ringG);
      shatterShards320.push({ g: ringG, isRing: true, vx: 0, vy: 0, rot: 0, life: 0, maxLife: 0.22 });
      for (let s = 0; s < 4; s++) {
        const ang = (s / 4) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
        const spd = 95 + Math.random() * 115;
        const sh = new window.PIXI.Graphics();
        sh.beginFill(s === 0 ? 0xffffff : colHex, 0.96);
        sh.drawPolygon([-3.5, 0, 0, -5.5, 3.5, 0, 0, 4.5]);
        sh.endFill();
        sh.x = x;
        sh.y = y;
        sh.blendMode = window.PIXI.BLEND_MODES.ADD;
        vfxLayer.addChild(sh);
        shatterShards320.push({
          g: sh, isRing: false,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          rot: (Math.random() - 0.5) * 14,
          life: 0, maxLife: 0.26 + Math.random() * 0.10
        });
      }
    }
  }

  function clearPopSprites() {
    while (poppingSprites.length) {
      const item = poppingSprites.pop();
      if (item.sp.parent) item.sp.parent.removeChild(item.sp);
      item.sp.visible = false;
      if (popPool.length < 64) popPool.push(item.sp);
    }
  }

  function rebuildGridBackdrop() {
    if (!bgGridLayer || !textures) return;
    const { cellW, gap, cols, rows } = currentMetrics;
    const step = cellW + gap;
    const total = cols * rows;
    while (bgSlotSprites.length < total) {
      const sp = new window.PIXI.Sprite(textures.slot_bg);
      sp.anchor.set(0.5);
      bgGridLayer.addChild(sp);
      bgSlotSprites.push(sp);
    }
    for (let i = 0; i < bgSlotSprites.length; i++) {
      const sp = bgSlotSprites[i];
      if (i >= total) {
        sp.visible = false;
        continue;
      }
      const r = Math.floor(i / cols);
      const c = i % cols;
      sp.visible = true;
      sp.width = cellW;
      sp.height = cellW;
      sp.x = c * step + cellW * 0.5;
      sp.y = r * step + cellW * 0.5;
      sp.alpha = ((r + c) % 2 === 0) ? 0.56 : 0.34;
    }
  }

  function syncCanvasSize() {
    if (!app || !boardBoxRef || !canvasEl) return;
    const boardInner = document.getElementById('tmBoard');
    const rect = boardInner ? boardInner.getBoundingClientRect() : boardBoxRef.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(160, Math.round(rect.height));
    const targetW = Math.round(w * app.renderer.resolution);
    const targetH = Math.round(h * app.renderer.resolution);
    if (Math.abs(app.renderer.width - targetW) > 2 || Math.abs(app.renderer.height - targetH) > 2) {
      app.renderer.resize(w, h);
    }
  }

  function updateSlotVisuals(slot, cell, cellW) {
    if (!cell) {
      slot.root.visible = false;
      slot.uid = '';
      slot.sig = 'empty';
      return;
    }
    slot.root.visible = true;
    const texKey = pickTextureKey(cell);
    slot.texKey = texKey;
    slot.main.texture = textures[texKey] || textures.sword;
    slot.main.width = cellW;
    slot.main.height = cellW;
    // v3.4.0 Visual Clarity: Electric Cyan Bolt vs Warm Gold Coin (zero peripheral confusion!)
    slot.baseTint = (texKey === 'bolt' && !cell.special) ? 0x67e8f9 : 0xffffff;
    if (slot.bounceT <= 0) slot.main.tint = slot.baseTint;

    const isSpecial = Boolean(cell.special);
    const isShiny = Boolean(isSpecial || cell.golden || cell.wildcard);
    slot.isShiny = isShiny;

    slot.glow.visible = isSpecial || Boolean(cell.wildcard) || Boolean(cell.golden);
    if (slot.glow.visible) {
      slot.glow.width = cellW * 1.24;
      slot.glow.height = cellW * 1.24;
      slot.glow.tint = cell.special === 'bomb_3x3'
        ? 0xf97316
        : (cell.special === 'prism_core' || cell.wildcard ? 0xc084fc : (cell.golden ? 0xfacc15 : 0x38bdf8));
    }

    slot.golden.visible = Boolean(cell.golden);
    if (slot.golden.visible) {
      slot.golden.width = cellW * 1.03;
      slot.golden.height = cellW * 1.03;
    }

    slot.sheen.visible = isShiny;
    if (isShiny) {
      slot.sheen.width = cellW * 0.72;
      slot.sheen.height = cellW * 0.92;
    }

    if (cell.ice >= 2) {
      slot.ice.visible = true;
      slot.ice.texture = textures.ice_2;
      slot.ice.width = cellW;
      slot.ice.height = cellW;
    } else if (cell.ice === 1) {
      slot.ice.visible = true;
      slot.ice.texture = textures.ice_1;
      slot.ice.width = cellW;
      slot.ice.height = cellW;
    } else {
      slot.ice.visible = false;
    }

    slot.lock.visible = Boolean(cell.locked > 0);
    if (slot.lock.visible) {
      slot.lock.width = cellW;
      slot.lock.height = cellW;
    }

    if (slot.burnedSp) {
      slot.burnedSp.visible = Boolean(cell.burned > 0);
      if (slot.burnedSp.visible) {
        slot.burnedSp.width = cellW * 1.04;
        slot.burnedSp.height = cellW * 1.04;
        slot.burnedSp.tint = 0xff5722;
        slot.burnedSp.alpha = 0.85;
      }
    }
    if (slot.veilSp) {
      const isHidden = Boolean(cell.hiddenTile > 0);
      slot.veilSp.visible = isHidden;
      if (isHidden) {
        slot.veilSp.width = cellW * 1.02;
        slot.veilSp.height = cellW * 1.02;
        slot.veilSp.tint = 0x1e1b4b;
        slot.veilSp.alpha = 0.96;
        slot.main.alpha = 0.12;
      } else {
        slot.main.alpha = 1.0;
      }
    }

    const bt = Number(cell.bombTimer || 0);
    slot.bombTimer = bt;
    if (bt > 0) {
      slot.bombBadge.visible = true;
      slot.bombBadge.texture = getBombBadgeTexture(bt);
      slot.bombBadge.width = Math.max(28, cellW * 0.68);
      slot.bombBadge.height = Math.max(15, cellW * 0.34);
      slot.bombBadge.x = 0;
      slot.bombBadge.y = cellW * 0.28;
    } else {
      slot.bombBadge.visible = false;
    }
  }

  // حارس تطابق ذاتي يتحقق من تطابق الـ 48 خانة مع engine.board.grid الحي عند السكون
  function verifyAgainstLiveGrid() {
    if (typeof liveBoardGetter !== 'function' || !slotMatrix.length) return;
    let liveGrid = null;
    try { liveGrid = liveBoardGetter(); } catch (_) { return; }
    if (!liveGrid || liveGrid.length !== slotRows || !liveGrid[0] || liveGrid[0].length !== slotCols) return;

    const { cellW, gap } = currentMetrics;
    const step = cellW + gap;
    let mismatches = 0;

    for (let r = 0; r < slotRows; r++) {
      for (let c = 0; c < slotCols; c++) {
        const cell = liveGrid[r][c];
        const slot = slotMatrix[r][c];
        const sig = cellSignature(cell);
        if (slot.sig !== sig) {
          mismatches++;
          slot.uid = cell && cell.uid !== undefined && cell.uid !== null ? String(cell.uid) : `px_${r}_${c}`;
          slot.sig = sig;
          slot.baseX = c * step + cellW * 0.5;
          slot.baseY = r * step + cellW * 0.5;
          slot.ox = 0;
          slot.oy = 0;
          slot.vy = 0;
          slot.falling = false;
          updateSlotVisuals(slot, cell, cellW);
        }
      }
    }
    if (mismatches > 0) {
      lastSnapshot = liveGrid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
    }
  }

  // v3.1.0: Internal WebGL Micro-Shake (zero CSS shake!) & Glowing Attack Projectiles
  let boardShakeLeft = 0;
  let boardShakeAmp = 0;
  let highlightWeakType341 = '';
  const activeProjectiles310 = [];

  function setHighlightType(typeStr) {
    highlightWeakType341 = String(typeStr || '').trim().toLowerCase();
  }

  function triggerBoardShake(ampPx = 3.5, durSec = 0.14) {
    boardShakeAmp = Math.max(boardShakeAmp, Math.min(6, Number(ampPx || 3.5)));
    boardShakeLeft = Math.max(boardShakeLeft, Math.min(0.24, Number(durSec || 0.14)));
  }

  function launchAttackProjectiles(count = 3, colorHex = 0xf97316) {
    if (!isActive || !vfxLayer || !app || !window.PIXI) return;
    const w = app.renderer.width / app.renderer.resolution;
    const h = app.renderer.height / app.renderer.resolution;
    const n = Math.max(1, Math.min(6, Math.floor(Number(count || 3))));
    for (let i = 0; i < n; i++) {
      const g = new window.PIXI.Graphics();
      g.beginFill(colorHex, 0.95);
      g.drawCircle(0, 0, 6.5);
      g.beginFill(0xffffff, 0.95);
      g.drawCircle(0, 0, 3.0);
      g.endFill();
      g.blendMode = window.PIXI.BLEND_MODES.ADD;
      const sx = w * (0.2 + Math.random() * 0.6);
      const sy = h * (0.35 + Math.random() * 0.45);
      g.x = sx;
      g.y = sy;
      vfxLayer.addChild(g);
      activeProjectiles310.push({
        g, sx, sy,
        tx: w * 0.72 + (Math.random() - 0.5) * 32,
        ty: -28,
        ctrlX: sx + (Math.random() - 0.5) * 90,
        ctrlY: sy * 0.45,
        t: -i * 0.045,
        dur: 0.30 + Math.random() * 0.08
      });
    }
  }

  function tickPhysics(deltaFrames) {
    if (!isActive || isPaused || !app) return;
    const dt = Math.min(0.033, Math.max(0.004, (deltaFrames || 1) / 60));
    elapsedSec += dt;
    if (worldContainer) {
      if (boardShakeLeft > 0) {
        boardShakeLeft = Math.max(0, boardShakeLeft - dt);
        const k = boardShakeLeft > 0 ? (boardShakeLeft / 0.16) : 0;
        const mag = boardShakeAmp * Math.min(1, k);
        worldContainer.x = Math.round((Math.random() * 2 - 1) * mag);
        worldContainer.y = Math.round((Math.random() * 2 - 1) * mag * 0.7);
      } else if (worldContainer.x !== 0 || worldContainer.y !== 0) {
        worldContainer.x = 0;
        worldContainer.y = 0;
        boardShakeAmp = 0;
      }
    }
    const { cellW, gap } = currentMetrics;
    const step = cellW + gap;
    let anyFalling = false;

    // 1. تحديث فيزياء الجاذبية والانزلاق والارتداد المرن لمصفوفة الـ 48 خانة الثابتة
    for (let r = 0; r < slotRows; r++) {
      const row = slotMatrix[r];
      if (!row) continue;
      for (let c = 0; c < slotCols; c++) {
        const slot = row[c];
        if (!slot || !slot.root.visible) continue;

        const isDragged = Boolean(dragState && dragState.r === r && dragState.c === c);
        let extraX = isDragged ? dragState.dx : 0;
        let extraY = isDragged ? dragState.dy : 0;

        if (slot.bounceT > 0) {
          slot.bounceT = Math.max(0, slot.bounceT - dt * 5.2);
          const s = Math.sin(slot.bounceT * Math.PI);
          extraX += slot.bounceDx * s;
          extraY += slot.bounceDy * s;
          const baseT = slot.baseTint || 0xffffff;
          slot.main.tint = slot.bounceT > 0.2 ? 0xff9999 : baseT;
        } else {
          const baseT = slot.baseTint || 0xffffff;
          if (slot.main.tint !== baseT) slot.main.tint = baseT;
        }

        if (slot.falling && !isDragged) {
          anyFalling = true;
          slot.vy += 2650 * dt;
          slot.oy += slot.vy * dt;
          slot.ox *= Math.exp(-24 * dt);
          if (slot.oy >= 0) {
            slot.oy = 0;
            slot.ox = 0;
            slot.falling = false;
            const impact = Math.min(0.18, Math.max(0.08, slot.vy / 3400));
            slot.vy = 0;
            slot.sx = 1 + impact;
            slot.sy = 1 - impact;
            slot.vsx = 0;
            slot.vsy = 0;
          }
        } else if (!isDragged) {
          const damp = Math.exp(-24 * dt);
          if (Math.abs(slot.ox) > 0.25) slot.ox *= damp;
          else slot.ox = 0;
          if (Math.abs(slot.oy) > 0.25) slot.oy *= damp;
          else slot.oy = 0;
        }

        slot.root.x = slot.baseX + slot.ox + extraX;
        slot.root.y = slot.baseY + slot.oy + extraY;

        // v3.1.0: Unconditionally stable exponential scale recovery (zero frame-drop oscillation/jitter!)
        const targetScale = isDragged ? 1.09 : 1.0;
        const kSmooth = 1 - Math.exp(-18 * dt);
        slot.sx += (targetScale - slot.sx) * kSmooth;
        slot.sy += (targetScale - slot.sy) * kSmooth;
        if (Math.abs(targetScale - slot.sx) < 0.002) slot.sx = targetScale;
        if (Math.abs(targetScale - slot.sy) < 0.002) slot.sy = targetScale;

        let pulse = 1;
        const isWeakHl = Boolean(highlightWeakType341 && slot.texKey === highlightWeakType341 && !slot.isShiny);
        if (slot.bombTimer === 1) {
          pulse = 1 + Math.sin(elapsedSec * 14) * 0.055;
        } else if (isWeakHl) {
          pulse = 1.02 + Math.sin(elapsedSec * 9.5 + (r + c) * 0.4) * 0.038;
        }
        slot.root.scale.set(slot.sx * pulse, slot.sy * pulse);
        if (!slot.isShiny && slot.glow) {
          if (isWeakHl) {
            slot.glow.visible = true;
            slot.glow.width = cellW * 1.22;
            slot.glow.height = cellW * 1.22;
            slot.glow.tint = 0xfde047;
            slot.glow.alpha = 0.36 + 0.34 * Math.sin(elapsedSec * 9.5 + (r + c) * 0.4);
          } else if (slot.glow.visible) {
            slot.glow.visible = false;
          }
        }

        // لمعان زجاجي دوري وتوهّج ضوئي للقطع الخارقة والذهبية
        if (slot.isShiny) {
          const cyc = (elapsedSec * 0.9 + slot.sheenPhase) % 2.6;
          if (cyc < 0.55) {
            const p = cyc / 0.55;
            slot.sheen.visible = true;
            slot.sheen.x = (p - 0.5) * cellW * 0.85;
            slot.sheen.alpha = Math.sin(p * Math.PI) * 0.68;
          } else {
            slot.sheen.visible = false;
          }
          if (slot.glow.visible) {
            slot.glow.alpha = 0.34 + 0.24 * Math.sin(elapsedSec * 4.5 + slot.sheenPhase);
          }
        }
      }
    }

    // 2. تحديث وميض تفجير القطع العابرة في popLayer
    for (let i = poppingSprites.length - 1; i >= 0; i--) {
      const item = poppingSprites[i];
      item.life += dt;
      const t = Math.min(1, item.life / item.maxLife);
      const sz = item.baseW * (1 + t * 0.32);
      item.sp.width = sz;
      item.sp.height = sz;
      item.sp.alpha = Math.max(0, 1 - t);
      if (t >= 1) {
        if (item.sp.parent) item.sp.parent.removeChild(item.sp);
        item.sp.visible = false;
        if (popPool.length < 64) popPool.push(item.sp);
        poppingSprites.splice(i, 1);
      }
    }

    for (let i = shatterShards320.length - 1; i >= 0; i--) {
      const sh = shatterShards320[i];
      sh.life += dt;
      const u = sh.life / sh.maxLife;
      if (u >= 1) {
        if (sh.g.parent) sh.g.parent.removeChild(sh.g);
        sh.g.destroy();
        shatterShards320.splice(i, 1);
        continue;
      }
      if (sh.isRing) {
        const sc = 1 + u * 2.1;
        sh.g.scale.set(sc);
        sh.g.alpha = (1 - u) * 0.85;
      } else {
        sh.g.x += sh.vx * dt;
        sh.g.y += sh.vy * dt;
        sh.vy += 320 * dt;
        sh.g.rotation += sh.rot * dt;
        sh.g.scale.set(1 - u * 0.45);
        sh.g.alpha = 1 - u;
      }
    }

    for (let i = activeProjectiles310.length - 1; i >= 0; i--) {
      const pr = activeProjectiles310[i];
      pr.t += dt / pr.dur;
      if (pr.t < 0) continue;
      if (pr.t >= 1) {
        if (pr.g.parent) pr.g.parent.removeChild(pr.g);
        pr.g.destroy();
        activeProjectiles310.splice(i, 1);
        continue;
      }
      const u = pr.t;
      const inv = 1 - u;
      pr.g.x = inv * inv * pr.sx + 2 * inv * u * pr.ctrlX + u * u * pr.tx;
      pr.g.y = inv * inv * pr.sy + 2 * inv * u * pr.ctrlY + u * u * pr.ty;
      const sc = 1.25 - u * 0.45;
      pr.g.scale.set(sc, sc * 1.45);
      pr.g.alpha = u > 0.8 ? (1 - u) * 5 : 1;
    }

    // 3. تحديث هالات التحديد والتلميح والسحب
    if (selRingSprite) {
      if (currentSelected) {
        selRingSprite.visible = true;
        selRingSprite.width = cellW * (1.06 + Math.sin(elapsedSec * 8) * 0.03);
        selRingSprite.height = selRingSprite.width;
        selRingSprite.x = currentSelected.c * step + cellW * 0.5;
        selRingSprite.y = currentSelected.r * step + cellW * 0.5;
      } else {
        selRingSprite.visible = false;
      }
    }

    if (hintRingA && hintRingB) {
      if (currentHint) {
        const pulseSz = cellW * (1.04 + Math.sin(elapsedSec * 7.5) * 0.06);
        const alpha = 0.62 + Math.sin(elapsedSec * 7.5) * 0.34;
        hintRingA.visible = true;
        hintRingB.visible = true;
        hintRingA.width = hintRingA.height = pulseSz;
        hintRingB.width = hintRingB.height = pulseSz;
        hintRingA.alpha = hintRingB.alpha = alpha;
        hintRingA.x = currentHint.c1 * step + cellW * 0.5;
        hintRingA.y = currentHint.r1 * step + cellW * 0.5;
        hintRingB.x = currentHint.c2 * step + cellW * 0.5;
        hintRingB.y = currentHint.r2 * step + cellW * 0.5;
      } else {
        hintRingA.visible = false;
        hintRingB.visible = false;
      }
    }

    if (dragHaloSprite) {
      if (dragState && dragState.tr !== null && dragState.tc !== null) {
        dragHaloSprite.visible = true;
        dragHaloSprite.width = dragHaloSprite.height = cellW * 1.12;
        dragHaloSprite.x = dragState.tc * step + cellW * 0.5;
        dragHaloSprite.y = dragState.tr * step + cellW * 0.5;
        dragHaloSprite.alpha = 0.72 + Math.sin(elapsedSec * 12) * 0.2;
      } else {
        dragHaloSprite.visible = false;
      }
    }

    // 4. فحص التطابق الذاتي الحتمي مع المصفوفة الحية عند السكون كل 0.35ث
    verifyAccumSec += dt;
    if (verifyAccumSec >= 0.35 && !anyFalling && !dragState) {
      verifyAccumSec = 0;
      verifyAgainstLiveGrid();
    }

    // 5. تحديث مؤثرات المرحلة 3 (WebGL VFX & Shaders) على نفس حلقة 60fps
    if (tickListeners.size > 0) {
      tickListeners.forEach((fn) => { try { fn(dt, elapsedSec); } catch (_) {} });
    }
  }

  function notifyStateListeners(evtName) {
    stateListeners.forEach((fn) => { try { fn(evtName, isActive); } catch (_) {} });
  }

  function disableAndFallbackToDom() {
    isActive = false;
    document.body.classList.remove('pixi-board-active99');
    if (canvasEl) canvasEl.style.display = 'none';
    if (app && app.ticker) app.ticker.stop();
    notifyStateListeners('disabled');
  }

  function attach(boardBoxEl) {
    boardBoxRef = boardBoxEl || document.querySelector('.tm-board-box');
    if (!boardBoxRef || !hasPixiAndWebGL() || !window.TowerPixiAtlas99) {
      disableAndFallbackToDom();
      return false;
    }

    textures = window.TowerPixiAtlas99.getTextures();
    if (!textures) {
      disableAndFallbackToDom();
      return false;
    }

    if (!app) {
      const PIXI = window.PIXI;
      try {
        app = new PIXI.Application({
          width: 340,
          height: 450,
          backgroundAlpha: 0,
          antialias: true,
          autoDensity: true,
          roundPixels: true,
          resolution: Math.min(window.devicePixelRatio || 1, 2),
          powerPreference: 'high-performance'
        });
      } catch (_) {
        disableAndFallbackToDom();
        return false;
      }

      canvasEl = app.view;
      canvasEl.id = 'tmPixiBoardCanvas';
      canvasEl.style.cssText = 'position:absolute;inset:5px;width:calc(100% - 10px);height:calc(100% - 10px);pointer-events:none;z-index:6;display:block;';

      canvasEl.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        contextLost = true;
        disableAndFallbackToDom();
      }, false);

      worldContainer = new PIXI.Container();
      bgGridLayer = new PIXI.Container();
      tileLayer = new PIXI.Container();
      popLayer = new PIXI.Container();
      overlayLayer = new PIXI.Container();
      vfxLayer = new PIXI.Container();

      selRingSprite = new PIXI.Sprite(textures.sel_ring);
      selRingSprite.anchor.set(0.5);
      selRingSprite.blendMode = PIXI.BLEND_MODES.ADD;
      selRingSprite.visible = false;

      hintRingA = new PIXI.Sprite(textures.hint_ring);
      hintRingA.anchor.set(0.5);
      hintRingA.blendMode = PIXI.BLEND_MODES.ADD;
      hintRingA.visible = false;

      hintRingB = new PIXI.Sprite(textures.hint_ring);
      hintRingB.anchor.set(0.5);
      hintRingB.blendMode = PIXI.BLEND_MODES.ADD;
      hintRingB.visible = false;

      dragHaloSprite = new PIXI.Sprite(textures.drag_halo);
      dragHaloSprite.anchor.set(0.5);
      dragHaloSprite.blendMode = PIXI.BLEND_MODES.ADD;
      dragHaloSprite.visible = false;

      overlayLayer.addChild(dragHaloSprite, hintRingA, hintRingB, selRingSprite);
      worldContainer.addChild(bgGridLayer, tileLayer, popLayer, overlayLayer);
      app.stage.addChild(worldContainer, vfxLayer);
      app.ticker.add(tickPhysics);
    }

    if (canvasEl.parentNode !== boardBoxRef) {
      boardBoxRef.appendChild(canvasEl);
    }
    canvasEl.style.display = 'block';
    isActive = true;
    isPaused = false;
    // v3.1.2: Wait until syncSnapshot paints first WebGL frame before hiding DOM tiles (zero blank board!)
    syncCanvasSize();
    if (app && app.ticker) app.ticker.start();
    notifyStateListeners('attached');
    return true;
  }

  function syncSnapshot(snapshot, opts = {}) {
    lastSnapshot = snapshot;
    if (opts.metrics) {
      currentMetrics = {
        cellW: opts.metrics.cellW || 48,
        gap: opts.metrics.gap ?? 4,
        cols: opts.metrics.cols || (snapshot && snapshot[0] ? snapshot[0].length : 6),
        rows: opts.metrics.rows || (snapshot ? snapshot.length : 8)
      };
    }
    currentSelected = opts.selectedCell || null;
    currentHint = opts.hintPair || null;

    if (!isActive) {
      if (!hasPixiAndWebGL() || !attach(boardBoxRef)) return false;
    }
    if (!snapshot || !snapshot.length || !snapshot[0] || !textures) return false;

    const rows = snapshot.length;
    const cols = snapshot[0].length;
    currentMetrics.rows = rows;
    currentMetrics.cols = cols;

    syncCanvasSize();
    rebuildGridBackdrop();
    ensureSlotMatrix(rows, cols);

    const { cellW, gap } = currentMetrics;
    const step = cellW + gap;
    const animateNewFromTop = opts.animateNewFromTop !== false;

    // 1. تسجيل المواقع السابقة للـ uid قبل الكتابة لحساب حركة السقوط/التبديل والتفجير بدقة
    const prevByUid = new Map();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const s = slotMatrix[r][c];
        if (s && s.uid && s.root.visible) {
          prevByUid.set(s.uid, { r, c, texKey: s.texKey, x: s.baseX, y: s.baseY });
        }
      }
    }

    const nextUids = new Set();

    // 2. كتابة كل خانة (r, c) مباشرة وحتمياً من اللقطة الحية في مصفوفة الـ 48 خانة
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = snapshot[r][c];
        const slot = slotMatrix[r][c];
        const baseX = c * step + cellW * 0.5;
        const baseY = r * step + cellW * 0.5;
        slot.baseX = baseX;
        slot.baseY = baseY;

        if (!cell) {
          updateSlotVisuals(slot, null, cellW);
          continue;
        }

        const uidKey = String(cell.uid !== undefined && cell.uid !== null ? cell.uid : `px_${r}_${c}_${cell.type || 0}`);
        nextUids.add(uidKey);
        const prev = prevByUid.get(uidKey);
        slot.uid = uidKey;
        slot.sig = cellSignature(cell);

        if (animateNewFromTop) {
          if (prev) {
            if (prev.r < r) {
              // سقوط عمودي بجاذبية حقيقية نحو صف أدنى
              slot.ox = (prev.c - c) * step;
              slot.oy = (prev.r - r) * step;
              slot.vy = 160;
              slot.falling = true;
            } else if (prev.r !== r || prev.c !== c) {
              // انزلاق تبديل ناعم
              slot.ox = (prev.c - c) * step;
              slot.oy = (prev.r - r) * step;
              slot.vy = 0;
              slot.falling = false;
            }
          } else {
            // حجر جديد هابط من أعلى الرقعة
            slot.ox = 0;
            slot.oy = Math.min(-cellW * 1.15, -(r + 1) * step * 0.45);
            slot.vy = 180;
            slot.falling = true;
            slot.sx = 0.90;
            slot.sy = 1.12;
          }
        } else {
          // مزامنة مستقرة: تثبيت فوري 100% في الموضع الدقيق
          slot.ox = 0;
          slot.oy = 0;
          slot.vy = 0;
          slot.falling = false;
        }

        updateSlotVisuals(slot, cell, cellW);
        slot.root.x = baseX + slot.ox;
        slot.root.y = baseY + slot.oy;
      }
    }

    // 3. تشغيل وميض التفجير العابر لأي حجر اختفى من اللقطة (في popLayer منفصلة لا تمس tileLayer)
    if (animateNewFromTop) {
      prevByUid.forEach((info, uid) => {
        if (!nextUids.has(uid)) {
          spawnPopBurst(info.texKey, info.x, info.y, cellW);
        }
      });
    } else {
      clearPopSprites();
    }

    verifyAccumSec = 0;
    // v3.1.2: Force synchronous first WebGL frame render, then seamlessly hide DOM fallback tiles!
    try {
      if (app && app.renderer && app.stage) app.renderer.render(app.stage);
    } catch (_) {}
    if (isActive && !document.body.classList.contains('pixi-board-active99')) {
      document.body.classList.add('pixi-board-active99');
    }
    return true;
  }

  function setDragState(info) {
    dragState = info || null;
    if (dragState && tileLayer && slotMatrix[dragState.r] && slotMatrix[dragState.r][dragState.c]) {
      const s = slotMatrix[dragState.r][dragState.c];
      if (s && s.root && s.root.parent === tileLayer) {
        tileLayer.setChildIndex(s.root, tileLayer.children.length - 1);
      }
    }
    // v2.8.5 (P0 #1): Self-heal ticker & force immediate frame render so PixiJS board never blanks out during rapid cascades!
    if (app && app.ticker && !isPaused && isActive && !app.ticker.started) {
      app.ticker.start();
    }
    if (app && app.renderer && app.stage) {
      try { app.renderer.render(app.stage); } catch (_) {}
    }
  }

  function triggerInvalidBounce(inv) {
    if (!isActive || !inv) return;
    const dx = (inv.c2 - inv.c1) * 9;
    const dy = (inv.r2 - inv.r1) * 9;
    const s1 = slotMatrix[inv.r1] && slotMatrix[inv.r1][inv.c1];
    const s2 = slotMatrix[inv.r2] && slotMatrix[inv.r2][inv.c2];
    if (s1) { s1.bounceT = 1; s1.bounceDx = dx; s1.bounceDy = dy; }
    if (s2) { s2.bounceT = 1; s2.bounceDx = -dx; s2.bounceDy = -dy; }
  }

  function setPaused(paused) {
    isPaused = Boolean(paused);
    if (!app || !app.ticker) return;
    if (isPaused || !isActive) app.ticker.stop();
    else app.ticker.start();
  }

  function clearBoardNodes() {
    dragState = null;
    currentSelected = null;
    currentHint = null;
    clearPopSprites();
    for (let r = 0; r < slotRows; r++) {
      for (let c = 0; c < slotCols; c++) {
        const s = slotMatrix[r] && slotMatrix[r][c];
        if (s) {
          s.root.visible = false;
          s.uid = '';
          s.sig = '';
          s.ox = 0;
          s.oy = 0;
          s.falling = false;
        }
      }
    }
    notifyStateListeners('cleared');
  }

  function detach() {
    liveBoardGetter = null;
    clearBoardNodes();
    disableAndFallbackToDom();
  }

  function onGraphicsModeChange(mode) {
    if (mode === 'lite') {
      disableAndFallbackToDom();
    } else if (boardBoxRef) {
      const ov = document.getElementById('moaathTowerOverlay');
      if (ov && ov.style.display && ov.style.display !== 'none') {
        if (attach(boardBoxRef) && lastSnapshot) {
          syncSnapshot(lastSnapshot, { animateNewFromTop: false, metrics: currentMetrics, selectedCell: currentSelected, hintPair: currentHint });
        }
      }
    }
  }

  let _resizeDebounceTimer = null;
  window.addEventListener('resize', () => {
    if (!isActive) return;
    if (_resizeDebounceTimer) clearTimeout(_resizeDebounceTimer);
    _resizeDebounceTimer = setTimeout(() => { if (isActive) syncCanvasSize(); }, 120);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setPaused(true);
    else if (isActive) setPaused(false);
  });


  function playBossAbilityFx(kind, coords = []) {
    if (!isActive || !slotMatrix.length) return;
    const { cellW, gap } = currentMetrics;
    const step = cellW + gap;
    const texByKind = {
      freeze: "ice_2",
      burn: "burned_fx",
      hide: "shadow_veil",
      shuffle: "glow_soft",
      drain: "lock"
    };
    const texKey = texByKind[kind] || "glow_soft";
    const list = Array.isArray(coords) && coords.length ? coords : [];
    list.forEach(({ r, c }) => {
      const slot = slotMatrix[r] && slotMatrix[r][c];
      if (slot) {
        slot.sx = 1.22;
        slot.sy = 0.82;
        slot.vsx = 0;
        slot.vsy = 0;
      }
      const cx = c * step + cellW * 0.5;
      const cy = r * step + cellW * 0.5;
      spawnPopBurst(texKey, cx, cy, cellW * 1.15);
    });
  }

  window.TowerPixiBoard99 = {
    version: '3.4.1',
    playBossAbilityFx,
    triggerBoardShake,
    launchAttackProjectiles,
    setHighlightType,
    isEnabled: () => isActive,
    setLiveBoardGetter: (fn) => { liveBoardGetter = typeof fn === 'function' ? fn : null; },
    getRuntime: () => ({
      app,
      stage: app ? app.stage : null,
      worldContainer,
      vfxLayer,
      metrics: currentMetrics,
      isActive,
      isBalanced: () => document.body.classList.contains('gfx-balanced86')
    }),
    addTickListener: (fn) => { if (typeof fn === 'function') tickListeners.add(fn); },
    onStateChange: (fn) => { if (typeof fn === 'function') stateListeners.add(fn); },
    attach,
    syncSnapshot,
    setDragState,
    triggerInvalidBounce,
    setPaused,
    detach,
    onGraphicsModeChange
  };
})();
