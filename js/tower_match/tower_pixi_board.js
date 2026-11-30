/**
 * Moaath Arena World — Level 3 (Phase 2): 60fps Spring-Physics PixiJS / WebGL Board Renderer (v99)
 * المسار في GitHub: js/tower_match/tower_pixi_board.js
 * المزايا الأساسية:
 * 1. رسم كامل رقعة 6×8 مباشرة على كرت الشاشة (WebGL) عبر أطلس واحد (TowerPixiAtlas99).
 * 2. تجمّع كائنات (Object Pool) للأحجار لمنع توقّفات الذاكرة (Zero GC Stutter) أثناء الكومبو الطويل.
 * 3. فيزياء جاذبية ونابض حقيقية (Spring Gravity + Squash & Stretch) مستقلة عن تردد الشاشة (60/90/120Hz).
 * 4. مزج ضوئي (Additive Blending) لهالات السحب، التحديد، التلميح، وتوهّج القطع الخارقة والذهبية.
 * 5. صمّام أمان تلقائي: يتوقف عند الخلفية أو الوضع الخفيف (lite-fx) أو فقدان WebGL ويعيد DOM فوراً.
 */
(function initTowerPixiBoardV99() {
  if (window.TowerPixiBoard99) return;

  let app = null;
  let canvasEl = null;
  let boardBoxRef = null;
  let textures = null;
  let contextLost = false;
  let isActive = false;
  let isPaused = false;

  // طبقات العرض داخل WebGL (مع حاوية worldContainer لمظلّل الانكسار + طبقة vfxLayer للمرحلة 3)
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

  // تجمّع الكائنات والعقد النشطة
  const activeNodes = new Map();
  const nodePool = [];
  const poppingNodes = [];
  const bgSlotSprites = [];
  const bombBadgeTextures = new Map();

  let currentMetrics = { cellW: 48, gap: 4, cols: 6, rows: 8 };
  let currentSelected = null;
  let currentHint = null;
  let dragState = null; // { uid, r, c, dx, dy, tr, tc }
  let lastSnapshot = null;
  let elapsedSec = 0;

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
    g.roundRect ? g.roundRect(3, 3, 66, 30, 14) : g.rect(3, 3, 66, 30);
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

  function createTileNode() {
    const PIXI = window.PIXI;
    const root = new PIXI.Container();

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

    const bombBadge = new PIXI.Sprite();
    bombBadge.anchor.set(0.5);
    bombBadge.visible = false;

    root.addChild(glow, main, golden, sheen, ice, lock, bombBadge);

    return {
      root, glow, main, golden, sheen, ice, lock, bombBadge,
      uid: '',
      r: 0, c: 0,
      tx: 0, ty: 0,
      vy: 0,
      falling: false,
      sx: 1, sy: 1,
      vsx: 0, vsy: 0,
      isShiny: false,
      sheenPhase: Math.random() * Math.PI * 2,
      bombTimer: 0,
      bounceT: 0,
      bounceDx: 0,
      bounceDy: 0,
      popLife: 0
    };
  }

  function acquireNode() {
    const node = nodePool.length ? nodePool.pop() : createTileNode();
    node.root.visible = true;
    node.root.alpha = 1;
    node.root.rotation = 0;
    node.main.tint = 0xffffff;
    node.sx = 1; node.sy = 1;
    node.vsx = 0; node.vsy = 0;
    node.vy = 0;
    node.falling = false;
    node.bounceT = 0;
    node.popLife = 0;
    return node;
  }

  function recycleNode(node) {
    if (!node) return;
    if (node.root.parent) node.root.parent.removeChild(node.root);
    node.root.visible = false;
    node.uid = '';
    if (nodePool.length < 96) nodePool.push(node);
  }

  function pickTextureKey(cell) {
    if (cell.wildcard) return 'wildcard';
    if (cell.barrel) return 'barrel';
    if (cell.chest) return 'chest';
    if (cell.stone) return 'stone';
    if (cell.special && textures[cell.special]) return cell.special;
    if (cell.type && textures[cell.type]) return cell.type;
    return 'sword';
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
    }
  }

  function syncCanvasSize() {
    if (!app || !boardBoxRef || !canvasEl) return;
    const boardInner = document.getElementById('tmBoard');
    const rect = boardInner ? boardInner.getBoundingClientRect() : boardBoxRef.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(160, Math.round(rect.height));
    if (app.renderer.width !== w * app.renderer.resolution || app.renderer.height !== h * app.renderer.resolution) {
      app.renderer.resize(w, h);
    }
  }

  function updateNodeVisuals(node, cell, cellW) {
    const texKey = pickTextureKey(cell);
    node.main.texture = textures[texKey] || textures.sword;
    node.main.width = cellW;
    node.main.height = cellW;

    const isSpecial = Boolean(cell.special);
    const isShiny = Boolean(isSpecial || cell.golden || cell.wildcard);
    node.isShiny = isShiny;

    node.glow.visible = isSpecial || Boolean(cell.wildcard) || Boolean(cell.golden);
    if (node.glow.visible) {
      node.glow.width = cellW * 1.24;
      node.glow.height = cellW * 1.24;
      node.glow.tint = cell.special === 'bomb_3x3'
        ? 0xf97316
        : (cell.special === 'prism_core' || cell.wildcard ? 0xc084fc : (cell.golden ? 0xfacc15 : 0x38bdf8));
    }

    node.golden.visible = Boolean(cell.golden);
    if (node.golden.visible) {
      node.golden.width = cellW * 1.03;
      node.golden.height = cellW * 1.03;
    }

    node.sheen.visible = isShiny;
    if (isShiny) {
      node.sheen.width = cellW * 0.72;
      node.sheen.height = cellW * 0.92;
    }

    if (cell.ice >= 2) {
      node.ice.visible = true;
      node.ice.texture = textures.ice_2;
      node.ice.width = cellW;
      node.ice.height = cellW;
    } else if (cell.ice === 1) {
      node.ice.visible = true;
      node.ice.texture = textures.ice_1;
      node.ice.width = cellW;
      node.ice.height = cellW;
    } else {
      node.ice.visible = false;
    }

    node.lock.visible = Boolean(cell.locked > 0);
    if (node.lock.visible) {
      node.lock.width = cellW;
      node.lock.height = cellW;
    }

    const bt = Number(cell.bombTimer || 0);
    node.bombTimer = bt;
    if (bt > 0) {
      node.bombBadge.visible = true;
      node.bombBadge.texture = getBombBadgeTexture(bt);
      node.bombBadge.width = Math.max(28, cellW * 0.68);
      node.bombBadge.height = Math.max(15, cellW * 0.34);
      node.bombBadge.x = 0;
      node.bombBadge.y = cellW * 0.28;
    } else {
      node.bombBadge.visible = false;
    }
  }

  function tickPhysics(deltaFrames) {
    if (!isActive || isPaused || !app) return;
    const dt = Math.min(0.05, (deltaFrames || 1) / 60);
    elapsedSec += dt;
    const { cellW, gap } = currentMetrics;
    const step = cellW + gap;

    // 1) تحديث فيزياء الجاذبية والانزلاق والارتداد المرن لجميع الأحجار الـ 48
    for (const node of activeNodes.values()) {
      const isDragged = dragState && (dragState.uid === node.uid || (dragState.r === node.r && dragState.c === node.c));
      let goalX = node.tx;
      let goalY = node.ty;

      if (isDragged) {
        goalX += dragState.dx;
        goalY += dragState.dy;
      }

      if (node.bounceT > 0) {
        node.bounceT = Math.max(0, node.bounceT - dt * 5.2);
        const s = Math.sin(node.bounceT * Math.PI);
        goalX += node.bounceDx * s;
        goalY += node.bounceDy * s;
        node.main.tint = node.bounceT > 0.2 ? 0xff9999 : 0xffffff;
      } else if (node.main.tint !== 0xffffff) {
        node.main.tint = 0xffffff;
      }

      if (node.falling && !isDragged) {
        // سقوط حر بتسارع جاذبي حقيقي حتى لحظة الارتطام
        node.vy += 2650 * dt;
        node.root.y += node.vy * dt;
        node.root.x += (goalX - node.root.x) * (1 - Math.exp(-24 * dt));
        if (node.root.y >= goalY) {
          node.root.y = goalY;
          node.falling = false;
          const impact = Math.min(0.18, Math.max(0.08, node.vy / 3400));
          node.vy = 0;
          // ارتداد مرن (Squash & Stretch) عند لحظة الهبوط!
          node.sx = 1 + impact;
          node.sy = 1 - impact;
          node.vsx = 0;
          node.vsy = 0;
        }
      } else {
        const k = isDragged ? 38 : 22;
        const factor = 1 - Math.exp(-k * dt);
        node.root.x += (goalX - node.root.x) * factor;
        node.root.y += (goalY - node.root.y) * factor;
      }

      // نابض مرن لاستعادة النسبة الطبيعية (1, 1)
      const targetScale = isDragged ? 1.09 : 1.0;
      const stiffness = 260;
      const damping = 18;
      node.vsx += ((targetScale - node.sx) * stiffness - node.vsx * damping) * dt;
      node.vsy += ((targetScale - node.sy) * stiffness - node.vsy * damping) * dt;
      node.sx += node.vsx * dt;
      node.sy += node.vsy * dt;

      // نبض طفيف للقنابل الموقوتة العاجلة (💣1)
      let pulse = 1;
      if (node.bombTimer === 1) {
        pulse = 1 + Math.sin(elapsedSec * 14) * 0.055;
      }
      node.root.scale.set(node.sx * pulse, node.sy * pulse);

      // لمعان زجاجي دوري وتوهّج ضوئي للقطع الخارقة والذهبية
      if (node.isShiny) {
        const cyc = (elapsedSec * 0.9 + node.sheenPhase) % 2.6;
        if (cyc < 0.55) {
          const p = cyc / 0.55;
          node.sheen.visible = true;
          node.sheen.x = (p - 0.5) * cellW * 0.85;
          node.sheen.alpha = Math.sin(p * Math.PI) * 0.68;
        } else {
          node.sheen.visible = false;
        }
        if (node.glow.visible) {
          node.glow.alpha = 0.34 + 0.24 * Math.sin(elapsedSec * 4.5 + node.sheenPhase);
        }
      }
    }

    // 2) تحديث القطع المتفجرة وإعادتها لتجمّع الكائنات
    for (let i = poppingNodes.length - 1; i >= 0; i--) {
      const pn = poppingNodes[i];
      pn.popLife += dt;
      const t = Math.min(1, pn.popLife / 0.16);
      const sc = 1 + t * 0.32;
      pn.root.scale.set(sc, sc);
      pn.root.alpha = Math.max(0, 1 - t);
      if (t >= 1) {
        poppingNodes.splice(i, 1);
        recycleNode(pn);
      }
    }

    // 3) تحديث هالات التحديد والتلميح والسحب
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

    // 4. تحديث مؤثرات المرحلة 3 (WebGL VFX & Shaders) على نفس حلقة 60fps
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
    document.body.classList.add('pixi-board-active99');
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
    if (!snapshot || !snapshot.length || !textures) return false;

    syncCanvasSize();
    rebuildGridBackdrop();

    const { cellW, gap } = currentMetrics;
    const step = cellW + gap;
    const animateNewFromTop = opts.animateNewFromTop !== false;
    const activeUids = new Set();
    const expectedRoots = new Set();

    for (let r = 0; r < snapshot.length; r++) {
      for (let c = 0; c < snapshot[r].length; c++) {
        const cell = snapshot[r][c];
        if (!cell) continue;
        const uidKey = String(cell.uid !== undefined && cell.uid !== null ? cell.uid : `px_${r}_${c}_${cell.type || 0}`);
        activeUids.add(uidKey);

        const targetX = c * step + cellW * 0.5;
        const targetY = r * step + cellW * 0.5;

        let node = activeNodes.get(uidKey);
        if (!node) {
          node = acquireNode();
          node.uid = uidKey;
          node.r = r;
          node.c = c;
          node.tx = targetX;
          node.ty = targetY;
          if (animateNewFromTop) {
            node.root.x = targetX;
            node.root.y = Math.min(-cellW * 0.45, targetY - cellW * 1.55);
            node.vy = 180;
            node.falling = true;
            node.sx = 0.90;
            node.sy = 1.12;
          } else {
            node.root.x = targetX;
            node.root.y = targetY;
            node.falling = false;
          }
          tileLayer.addChild(node.root);
          activeNodes.set(uidKey, node);
        } else {
          const prevY = node.ty;
          node.r = r;
          node.c = c;
          node.tx = targetX;
          node.ty = targetY;
          if (node.root.parent !== tileLayer) {
            tileLayer.addChild(node.root);
          }
          if (!animateNewFromTop) {
            node.falling = false;
            node.vy = 0;
            node.root.x = targetX;
            node.root.y = targetY;
          } else if (targetY > prevY + cellW * 0.4 && !node.falling) {
            // قطعة تسقط لصف أدنى بجاذبية حقيقية
            node.falling = true;
            node.vy = Math.max(node.vy, 140);
          }
        }
        updateNodeVisuals(node, cell, cellW);
        expectedRoots.add(node.root);
      }
    }

    // نقل القطع المكسورة إلى طبقة التفجير (popLayer) لتتمدد وتختفي بنعومة ثم تعود لـ Object Pool
    for (const [uid, node] of activeNodes.entries()) {
      if (!activeUids.has(uid)) {
        activeNodes.delete(uid);
        node.falling = false;
        node.popLife = 0;
        if (node.root.parent) node.root.parent.removeChild(node.root);
        if (animateNewFromTop) {
          popLayer.addChild(node.root);
          poppingNodes.push(node);
        } else {
          recycleNode(node);
        }
      }
    }

    // v100.1: تطهير صارم لأي Sprite يتيم أو متراكب داخل tileLayer لمنع أي انفصال بصري نهائياً
    for (let i = tileLayer.children.length - 1; i >= 0; i--) {
      const child = tileLayer.children[i];
      if (!expectedRoots.has(child)) {
        tileLayer.removeChildAt(i);
      }
    }
    return true;
  }

  function setDragState(info) {
    dragState = info || null;
    if (dragState && tileLayer) {
      for (const node of activeNodes.values()) {
        if (node.r === dragState.r && node.c === dragState.c) {
          // رفع القطعة المسحوبة فوق بقية الأحجار
          tileLayer.setChildIndex(node.root, tileLayer.children.length - 1);
          break;
        }
      }
    }
  }

  function triggerInvalidBounce(inv) {
    if (!isActive || !inv) return;
    const dx = (inv.c2 - inv.c1) * 9;
    const dy = (inv.r2 - inv.r1) * 9;
    for (const node of activeNodes.values()) {
      if (node.r === inv.r1 && node.c === inv.c1) {
        node.bounceT = 1;
        node.bounceDx = dx;
        node.bounceDy = dy;
      } else if (node.r === inv.r2 && node.c === inv.c2) {
        node.bounceT = 1;
        node.bounceDx = -dx;
        node.bounceDy = -dy;
      }
    }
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
    for (const node of activeNodes.values()) recycleNode(node);
    activeNodes.clear();
    while (poppingNodes.length) recycleNode(poppingNodes.pop());
    notifyStateListeners('cleared');
  }

  function detach() {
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

  window.addEventListener('resize', () => {
    if (isActive) syncCanvasSize();
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setPaused(true);
    else if (isActive) setPaused(false);
  });

  window.TowerPixiBoard99 = {
    version: '1.2',
    isEnabled: () => isActive,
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
