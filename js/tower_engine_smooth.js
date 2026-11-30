/**
 * Moaath Arena World — Phase 1: 60fps Smooth Engine, RAM Pre-Decode & Empty-Cell Repair (v85)
 * المسار في GitHub: js/tower_engine_smooth.js
 * الأهداف الأساسية في المرحلة 1:
 * 1. إصلاح اختفاء الأحجار (مثل الثانية 00:22) عبر حارس ذرّي (ensureNoEmptyCells) يفحص الرقعة بعد كل حركة/تعبئة
 * 2. التحميل وفك الضغط المسبق في ذاكرة الهاتف (RAM Pre-Decode via img.decode + createImageBitmap + Cache API)
 * 3. رفع انسيابية اللعب إلى 60fps (عزل GPU، تعطيل فلاتر blur الثقيلة أثناء اللعب، وضبط الدقة DPR)
 * 4. تحسين استجابة السحب السريع (Input Buffering) وحارس تلقائي للسلاسة عند هبوط الإطارات
 */
(function initTowerSmoothEngineV85() {
  if (window.__TOWER_SMOOTH_ENGINE_V85__) return;
  window.__TOWER_SMOOTH_ENGINE_V85__ = true;

  // 1) GPU Acceleration & 60fps CSS Optimizations
  if (!document.getElementById('towerSmoothV85Styles')) {
    const st = document.createElement('style');
    st.id = 'towerSmoothV85Styles';
    st.textContent = `
      #tmBoardCanvas, #towerBoard, .tower-board {
        transform: translateZ(0);
        -webkit-transform: translateZ(0);
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        will-change: transform;
        contain: layout style paint;
        touch-action: none;
      }
      .tm-tile, .tower-tile, .gem-cell {
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: transform, opacity;
      }
      /* أثناء جولة اللعب النشطة: إيقاف الفلاتر الثقيلة في الخلفية لثبات 60fps على الجوال */
      body.tm-playing-smooth78 .overlay:not(:not(.hidden)),
      body.tm-playing-smooth78 #ux75NetDot {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      body.tm-playing-smooth78 .bottom-dock {
        contain: strict;
      }
    `;
    document.head.appendChild(st);
  }

  // 2) RAM Pre-Decode & Device Cache Preloader
  const bitmapCache = (window.__ARENA_BITMAP_CACHE__ = window.__ARENA_BITMAP_CACHE__ || new Map());
  const imageCache = (window.__ARENA_IMAGE_CACHE__ = window.__ARENA_IMAGE_CACHE__ || new Map());
  let preloadedDone = false;

  const PRELOAD_URLS = [
    './game_tower.png',
    './assets/tower_match/boss_5_frost.png',
    './assets/tower_match/boss_6_shadow.png',
    './assets/tower_match/perks/perk_sword.png',
    './assets/tower_match/perks/perk_clock.png',
    './assets/tower_match/perks/perk_skill.png',
    './assets/chars/buddy.jpg'
  ];

  async function preDecodeImage(url) {
    if (!url || imageCache.has(url)) return;
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      if (typeof img.decode === 'function') {
        await img.decode();
      } else {
        await new Promise((res) => { img.onload = res; img.onerror = res; });
      }
      imageCache.set(url, img);
      if (typeof window.createImageBitmap === 'function' && img.naturalWidth > 0) {
        try {
          const bmp = await window.createImageBitmap(img);
          bitmapCache.set(url, bmp);
        } catch (_) {}
      }
    } catch (_) {}
  }

  async function preloadTowerAssetsToRAM() {
    if (preloadedDone) return;
    preloadedDone = true;
    const urls = [...PRELOAD_URLS];

    // Add active player character portrait if available
    try {
      const cid = window.ArenaApp && window.ArenaApp.profile && window.ArenaApp.profile.activeCharacterId;
      if (cid) urls.push(`./assets/chars/${String(cid).replace(/[^a-zA-Z0-9_-]/g, '')}.jpg`);
    } catch (_) {}

    // Warm Cache Storage quietly in background
    if ('caches' in window) {
      try {
        const cache = await caches.open('moaath-arena-smart-cache-v1002');
        await Promise.allSettled(urls.map((u) => cache.match(u).then((m) => m || cache.add(u).catch(() => {}))));
      } catch (_) {}
    }

    // Decode into RAM in small batches so main thread never stutters
    for (let i = 0; i < urls.length; i += 3) {
      await Promise.allSettled(urls.slice(i, i + 3).map(preDecodeImage));
      await new Promise((r) => setTimeout(r, 16));
    }
  }

  const scheduleIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
  scheduleIdle(() => { preloadTowerAssetsToRAM(); });

  // 3) Atomic Empty-Cell & Disappearing-Tile Guard (Fixes 00:22 missing tiles bug)
  function collectValidTypes(grid) {
    const types = new Set();
    let sampleObj = null;
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      if (!Array.isArray(row)) continue;
      for (let c = 0; c < row.length; c++) {
        const cell = row[c];
        if (cell && typeof cell === 'object' && cell.type !== undefined && cell.type !== null && !cell.matched) {
          types.add(cell.type);
          if (!sampleObj) sampleObj = cell;
        } else if ((typeof cell === 'number' || typeof cell === 'string') && cell !== '' && cell !== -1) {
          types.add(cell);
        }
      }
    }
    return {
      types: types.size ? Array.from(types) : [0, 1, 2, 3, 4],
      sampleObj
    };
  }

  function pickSafeType(grid, r, c, types) {
    // Avoid creating accidental instant 3-in-a-row on repair when possible
    const getT = (rr, cc) => {
      const cell = grid[rr] && grid[rr][cc];
      return (cell && typeof cell === 'object') ? cell.type : cell;
    };
    const forbidden = new Set();
    if (c >= 2 && getT(r, c - 1) === getT(r, c - 2)) forbidden.add(getT(r, c - 1));
    if (r >= 2 && getT(r - 1, c) === getT(r - 2, c)) forbidden.add(getT(r - 1, c));
    const candidates = types.filter((t) => !forbidden.has(t));
    const pool = candidates.length ? candidates : types;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function repairDomGhostTiles(expectedCount = 0) {
    // v100.1: عند عمل PixiJS/WebGL أو أثناء أنيميشن الكومبو لا نتدخل في DOM لمنع أي انفصال بصري
    if (document.body.classList.contains('pixi-board-active99')) return;
    if (window.MoaathTowerUI && typeof window.MoaathTowerUI.isAnimatingNow === 'function' && window.MoaathTowerUI.isAnimatingNow()) return;

    const boardEl = document.querySelector('#tmBoard, #towerBoard, .tower-board');
    if (!boardEl) return;
    const liveTiles = boardEl.querySelectorAll('.tm-tile:not(.is-popping), .tower-tile:not(.is-popping)');
    let needsSync = expectedCount > 0 && liveTiles.length !== expectedCount;
    const occupiedPos = new Set();
    liveTiles.forEach((el) => {
      const cs = window.getComputedStyle(el);
      if (cs.opacity === '0' || cs.visibility === 'hidden') {
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        needsSync = true;
      }
      if (el.style.transform) {
        if (occupiedPos.has(el.style.transform)) needsSync = true;
        occupiedPos.add(el.style.transform);
      }
    });
    if (needsSync && window.MoaathTowerUI && typeof window.MoaathTowerUI.syncBoard === 'function') {
      try { window.MoaathTowerUI.syncBoard(); } catch (_) {}
    }
  }

  function ensureNoEmptyCells(engine) {
    if (!engine) return false;
    const board = engine.board;
    if (!board || !Array.isArray(board.grid) || !board.grid.length) {
      repairDomGhostTiles();
      return false;
    }

    // v100.1: منع أي تدخل أو syncBoard أثناء تشغيل خطوات الكومبو أو عند التوقف المؤقت
    if (
      engine.status !== 'playing' ||
      engine.isAnimating || engine.busy || engine.locked || board.isAnimating ||
      (window.MoaathTowerUI && typeof window.MoaathTowerUI.isAnimatingNow === 'function' && window.MoaathTowerUI.isAnimatingNow())
    ) {
      return false;
    }

    const grid = board.grid;
    const rows = grid.length;
    const cols = Array.isArray(grid[0]) ? grid[0].length : 0;
    if (!cols) return false;

    let missing = [];
    for (let r = 0; r < rows; r++) {
      if (!Array.isArray(grid[r])) grid[r] = new Array(cols).fill(null);
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        const isNull = cell === null || cell === undefined || cell === '' || cell === -1;
        const isBrokenObj = cell && typeof cell === 'object' && (
          cell.type === undefined || cell.type === null ||
          cell.matched === true || cell.removing === true ||
          cell.alpha === 0 || cell.opacity === 0 || cell.scale === 0
        );
        if (isNull || isBrokenObj) {
          missing.push([r, c]);
        }
      }
    }

    if (!missing.length) {
      // v94.2: فحص تكرار الـ uid وسلامة جميع الـ 48 خانة في DOM حتى عند عدم وجود null
      let dupFixed = 0;
      const seenFast = new Set();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r] && grid[r][c];
          if (cell && typeof cell === 'object') {
            if (cell.uid === undefined || cell.uid === null || seenFast.has(cell.uid)) {
              cell.uid = `dedup942_${Date.now()}_${r}_${c}_${Math.random().toString(36).slice(2, 5)}`;
              dupFixed++;
            }
            seenFast.add(cell.uid);
          }
        }
      }
      if (dupFixed > 0 && window.MoaathTowerUI && typeof window.MoaathTowerUI.syncBoard === 'function') {
        try { window.MoaathTowerUI.syncBoard(); } catch (_) {}
      }
      repairDomGhostTiles(rows * cols);
      return dupFixed > 0;
    }

    // First try native board refill methods if available
    try {
      if (typeof board.applyGravity === 'function') board.applyGravity();
      if (typeof board.refill === 'function') board.refill();
      else if (typeof board.fillEmpty === 'function') board.fillEmpty();
    } catch (_) {}

    // Verify again and atomically patch any still-missing/invisible cells
    const { types, sampleObj } = collectValidTypes(grid);
    let repairedCount = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        const isNull = cell === null || cell === undefined || cell === '' || cell === -1;
        const isBrokenObj = cell && typeof cell === 'object' && (
          cell.type === undefined || cell.type === null ||
          cell.matched === true || cell.removing === true ||
          cell.alpha === 0 || cell.opacity === 0 || cell.scale === 0
        );

        if (isNull) {
          const newType = pickSafeType(grid, r, c, types);
          const uniqueUid85 = `rep85_${Date.now()}_${r}_${c}_${Math.random().toString(36).slice(2, 6)}`;
          if (sampleObj) {
            grid[r][c] = {
              ...sampleObj,
              id: uniqueUid85,
              uid: uniqueUid85,
              type: newType,
              row: r,
              col: c,
              r,
              c,
              locked: 0,
              frozen: false,
              matched: false,
              removing: false,
              special: null,
              alpha: 1,
              opacity: 1,
              scale: 1,
              offsetX: 0,
              offsetY: 0
            };
          } else {
            grid[r][c] = newType;
          }
          repairedCount++;
        } else if (isBrokenObj) {
          if (cell.type === undefined || cell.type === null) {
            cell.type = pickSafeType(grid, r, c, types);
          }
          cell.matched = false;
          cell.removing = false;
          if ('alpha' in cell) cell.alpha = 1;
          if ('opacity' in cell) cell.opacity = 1;
          if ('scale' in cell) cell.scale = 1;
          if ('offsetX' in cell) cell.offsetX = 0;
          if ('offsetY' in cell) cell.offsetY = 0;
          repairedCount++;
        }
      }
    }

    // فحص ومنع تكرار uid بين أي خليتين على الرقعة (السبب الخفي لاختفاء قطعة)
    const seenUids85 = new Set();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r] && grid[r][c];
        if (cell && typeof cell === 'object') {
          if (cell.uid === undefined || cell.uid === null || seenUids85.has(cell.uid)) {
            cell.uid = `dedup85_${Date.now()}_${r}_${c}_${Math.random().toString(36).slice(2, 5)}`;
            repairedCount++;
          }
          seenUids85.add(cell.uid);
        }
      }
    }

    if (repairedCount > 0) {
      try { if (window.MoaathTowerUI && typeof window.MoaathTowerUI.syncBoard === 'function') window.MoaathTowerUI.syncBoard(); } catch (_) {}
      try { if (typeof engine.render === 'function') engine.render(); } catch (_) {}
      try { if (typeof board.render === 'function') board.render(); } catch (_) {}
      repairDomGhostTiles();
      return true;
    }
    return false;
  }

  // 4) Adaptive FPS Monitor (auto-protects 60fps smoothness on low/mid devices)
  let fpsActive = false;
  let fpsFrames = 0;
  let fpsLastTs = 0;
  let lowFpsStrikes = 0;

  function tickFpsMonitor(ts) {
    if (!fpsActive) return;
    if (!fpsLastTs) fpsLastTs = ts;
    fpsFrames++;
    const elapsed = ts - fpsLastTs;
    if (elapsed >= 2000) {
      const fps = (fpsFrames * 1000) / elapsed;
      // v91 (v90.1 fix): عدم فرض lite-fx تلقائياً إذا اختار المستخدم جودة «كاملة» أو أثناء تسجيل الشاشة
      const userPrefGfx = localStorage.getItem('arena_gfx_mode_v86') || 'full';
      if (fps < 24 && userPrefGfx !== 'full') {
        lowFpsStrikes++;
        if (lowFpsStrikes >= 4 && !document.body.classList.contains('lite-fx')) {
          document.body.classList.add('lite-fx');
        }
      } else {
        lowFpsStrikes = 0;
      }
      fpsFrames = 0;
      fpsLastTs = ts;
    }
    requestAnimationFrame(tickFpsMonitor);
  }

  // 5) Hook cleanly into TowerEngine lifecycle
  let activeEngine = null;
  let repairIntervalId = null;

  function attachSmoothHooks() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(attachSmoothHooks, 250);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__smoothV85Hooked) return;
    proto.__smoothV85Hooked = true;

    const origStart = proto.start;
    const origEmit = proto._emit;
    const origFinish = proto._finishGame;

    proto.start = function(...args) {
      activeEngine = this;
      document.body.classList.add('tm-playing-smooth78');
      preloadTowerAssetsToRAM();

      // Start lightweight FPS guard
      fpsActive = true;
      fpsFrames = 0;
      fpsLastTs = 0;
      lowFpsStrikes = 0;
      requestAnimationFrame(tickFpsMonitor);

      // Periodic atomic empty-cell check every 450ms while match is active
      clearInterval(repairIntervalId);
      repairIntervalId = setInterval(() => {
        if (activeEngine) ensureNoEmptyCells(activeEngine);
      }, 450);

      const res = origStart.apply(this, args);
      setTimeout(() => ensureNoEmptyCells(this), 220);
      return res;
    };

    proto._emit = function(ev, payload) {
      const res = origEmit.apply(this, arguments);
      if (ev === 'move' || ev === 'matchCleared' || ev === 'skillUsed' || ev === 'floorCleared' || ev === 'floorChanged') {
        const eng = this;
        // v100.1: تشغيل الحارس بعد هدوء أنيميشن الكومبو فقط
        setTimeout(() => ensureNoEmptyCells(eng), 260);
      }
      return res;
    };

    proto._finishGame = function(...args) {
      activeEngine = null;
      fpsActive = false;
      clearInterval(repairIntervalId);
      repairIntervalId = null;
      document.body.classList.remove('tm-playing-smooth78');
      return origFinish.apply(this, args);
    };
  }

  window.ArenaSmooth85 = window.ArenaSmooth78 = {
    preloadAll: preloadTowerAssetsToRAM,
    ensureNoEmptyCells: () => ensureNoEmptyCells(activeEngine),
    getBitmap: (url) => bitmapCache.get(url) || null,
    getImage: (url) => imageCache.get(url) || null
  };

  attachSmoothHooks();
})();
