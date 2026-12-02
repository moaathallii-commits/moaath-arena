/**
 * ============================================================================
 * محرك لوحة الألغاز v3.0 Ultra — «برج التحدي اللانهائي» (Tower Match-3)
 * المسار: js/tower_match/tower_board.js
 * إضافات v3.0:
 * - لقطات متتابعة لكل خطوة كومبو (step.boardAfter) لدعم أنيميشن التساقط 60fps
 * - قطعة الجوكر/الحرباء (wildcard) تتطابق مع أي لون وتتولد عند كومبو ×4
 * - البرميل المتفجر (barrel) في طوابق الزعماء ينفجر 3×3 عند المطابقة بجانبه
 * - صندوق الغنيمة الخاطف (chest) يظهر مؤقتاً ويمنح +250 نقطة و+3 ثوانٍ عند كسره
 * - أشكال لوحات متغيرة (stone blockers) في الطوابق العليا
 * ============================================================================
 */
(function () {
  const DEFAULT_TILE_KEYS = ["sword", "clock", "coin", "star", "emerald", "bolt"];

  function hashSeedToUint32(seedInput) {
    const str = String(seedInput ?? "moaath_default_seed");
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function createSeededRNG(seedInput) {
    let a = hashSeedToUint32(seedInput);
    return function nextRand() {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class TowerBoard {
    constructor(options = {}) {
      this.rows = Math.max(5, Math.min(10, parseInt(options.rows, 10) || 8));
      this.cols = Math.max(5, Math.min(8, parseInt(options.cols, 10) || 6));
      this.tileKeys = Array.isArray(options.tileKeys) && options.tileKeys.length >= 4
        ? options.tileKeys.slice()
        : (window.MoaathTowerAssets?.TILE_KEYS || DEFAULT_TILE_KEYS).slice();

      this.seed = options.seed || `tower_${Date.now()}`;
      this.rng = createSeededRNG(this.seed);
      this._uidCounter = 1;
      this.grid = [];
      this.moveCount = 0;

      this.initBoard();
    }

    _nextId() { return this._uidCounter++; }

    _randomType() {
      const idx = Math.floor(this.rng() * this.tileKeys.length);
      return this.tileKeys[idx] || this.tileKeys[0];
    }

    _makeTile(type, opts = {}) {
      return {
        uid: this._nextId(),
        type: type || this._randomType(),
        special: opts.special || null, // null | 'row_blast' | 'col_blast' | 'bomb_3x3' | 'prism_core'
        locked: Math.max(0, parseInt(opts.locked, 10) || 0),
        ice: Math.max(0, parseInt(opts.ice, 10) || 0),
        golden: !!opts.golden,
        wildcard: !!opts.wildcard,
        barrel: !!opts.barrel,
        chest: !!opts.chest,
        stone: !!opts.stone,
        bombTimer: Math.max(0, parseInt(opts.bombTimer, 10) || 0),
        burned: Math.max(0, parseInt(opts.burned, 10) || 0),
        hiddenTile: Math.max(0, parseInt(opts.hiddenTile, 10) || 0)
      };
    }

    inBounds(r, c) { return r >= 0 && r < this.rows && c >= 0 && c < this.cols; }
    isAdjacent(r1, c1, r2, c2) { return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1; }

    _isMovable(cell) {
      return !!(cell && cell.locked === 0 && (cell.ice || 0) === 0 && !cell.stone && !cell.barrel && !cell.chest);
    }

    initBoard() {
      this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          let type = this._randomType();
          let guard = 0;
          while (guard < 25 && this._wouldCreateInitialMatch(r, c, type)) {
            type = this._randomType();
            guard++;
          }
          this.grid[r][c] = this._makeTile(type);
        }
      }
      if (!this.hasValidMoves()) this.shuffleBoard();
      return this.getSnapshot();
    }

    _wouldCreateInitialMatch(r, c, type) {
      if (c >= 2 && this.grid[r][c - 1]?.type === type && this.grid[r][c - 2]?.type === type) return true;
      if (r >= 2 && this.grid[r - 1][c]?.type === type && this.grid[r - 2][c]?.type === type) return true;
      return false;
    }

    // v100 fix: اختيار لون آمن لا يشكّل 3 متطابقات جامدة في أي اتجاه (أفقي أو عمودي)
    _randomSafeType(r, c) {
      const safe = [];
      for (const t of this.tileKeys) {
        const hL = (c >= 2 && this.grid[r][c - 1]?.type === t && this.grid[r][c - 2]?.type === t);
        const hR = (c + 2 < this.cols && this.grid[r][c + 1]?.type === t && this.grid[r][c + 2]?.type === t);
        const hM = (c >= 1 && c + 1 < this.cols && this.grid[r][c - 1]?.type === t && this.grid[r][c + 1]?.type === t);
        const vU = (r >= 2 && this.grid[r - 1][c]?.type === t && this.grid[r - 2][c]?.type === t);
        const vD = (r + 2 < this.rows && this.grid[r + 1][c]?.type === t && this.grid[r + 2][c]?.type === t);
        const vM = (r >= 1 && r + 1 < this.rows && this.grid[r - 1][c]?.type === t && this.grid[r + 1][c]?.type === t);
        if (!hL && !hR && !hM && !vU && !vD && !vM) safe.push(t);
      }
      if (safe.length > 0) return safe[Math.floor(this.rng() * safe.length)];
      return this._randomType();
    }

    getSnapshot() {
      return this.grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
    }

    // أشكال لوحات متغيرة في الطوابق العليا (إزالة الحجارة السابقة ثم تطبيق قناع جديد اختياري)
    applyFloorMask(maskType = "none") {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c]?.stone) {
            this.grid[r][c] = this._makeTile(this._randomSafeType(r, c));
          }
        }
      }
      const coords = [];
      if (maskType === "corners") {
        coords.push([0, 0], [0, this.cols - 1], [this.rows - 1, 0], [this.rows - 1, this.cols - 1]);
      } else if (maskType === "center") {
        const mr = Math.floor(this.rows / 2) - 1;
        const mc = Math.floor(this.cols / 2) - 1;
        coords.push([mr, mc], [mr + 1, mc + 1]);
      }
      coords.forEach(([r, c]) => {
        if (this.inBounds(r, c)) {
          this.grid[r][c] = this._makeTile("stone", { stone: true });
        }
      });
      if (this.findMatchGroups().length > 0) this.resolvePendingMatches();
      else if (!this.hasValidMoves()) this.shuffleBoard();
      return this.getSnapshot();
    }

    spawnStartingSpecial(specialType = "bomb_3x3") {
      const r = Math.floor(this.rows / 2), c = Math.floor(this.cols / 2);
      if (this.grid[r]?.[c] && !this.grid[r][c].stone) this.grid[r][c].special = specialType;
      return this.getSnapshot();
    }

    _pickNormalCell() {
      const pool = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (t && this._isMovable(t) && !t.special && !t.golden && !t.wildcard) pool.push({ r, c });
        }
      }
      if (!pool.length) return null;
      return pool[Math.floor(this.rng() * pool.length)];
    }

    spawnGoldenProductTile() {
      const pick = this._pickNormalCell();
      if (!pick) return null;
      this.grid[pick.r][pick.c].golden = true;
      return pick;
    }

    spawnWildcardTile() {
      const pick = this._pickNormalCell();
      if (!pick) return null;
      this.grid[pick.r][pick.c].wildcard = true;
      return pick;
    }

    spawnChainBarrel() {
      const pick = this._pickNormalCell();
      if (!pick) return null;
      this.grid[pick.r][pick.c] = this._makeTile("barrel", { barrel: true });
      return pick;
    }

    spawnFlashChest() {
      this.clearFlashChest();
      const pick = this._pickNormalCell();
      if (!pick) return null;
      this.grid[pick.r][pick.c] = this._makeTile("chest", { chest: true });
      return pick;
    }

    clearFlashChest() {
      let removed = false;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c]?.chest) {
            this.grid[r][c] = this._makeTile(this._randomSafeType(r, c));
            removed = true;
          }
        }
      }
      return removed;
    }

    // v87: القنابل الموقوتة للزعماء المتقدمين (تحتفظ بلونها لإمكانية تفكيكها بالمطابقة أو التفجير)
    spawnTickingBomb(turns = 4) {
      const pool = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (t && this._isMovable(t) && !t.special && !t.golden && !t.wildcard && !(t.bombTimer > 0)) {
            pool.push({ r, c });
          }
        }
      }
      if (!pool.length) return null;
      const pick = pool[Math.floor(this.rng() * pool.length)];
      this.grid[pick.r][pick.c].bombTimer = Math.max(2, parseInt(turns, 10) || 4);
      return pick;
    }

    tickDownBombs() {
      let explodedCount = 0;
      const explodedCoords = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const cell = this.grid[r][c];
          if (cell && cell.bombTimer > 0) {
            cell.bombTimer--;
            if (cell.bombTimer <= 0) {
              explodedCount++;
              explodedCoords.push({ r, c });
              this.grid[r][c] = this._makeTile(this._randomSafeType(r, c));
            }
          }
        }
      }
      return { explodedCount, explodedCoords };
    }

    clearAllTickingBombs() {
      let cleared = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c] && this.grid[r][c].bombTimer > 0) {
            this.grid[r][c].bombTimer = 0;
            cleared++;
          }
        }
      }
      return cleared;
    }

    applyBossLocks(count = 2) {
      const lockedCoords = [];
      for (let i = 0; i < count; i++) {
        const pick = this._pickNormalCell();
        if (!pick) break;
        this.grid[pick.r][pick.c].locked = 1;
        lockedCoords.push(pick);
      }
      return lockedCoords;
    }

    applyIceObstacles(count = 2, layers = 2) {
      const iced = [];
      for (let i = 0; i < count; i++) {
        const pick = this._pickNormalCell();
        if (!pick) break;
        if (this.grid[pick.r][pick.c].ice === 0) {
          this.grid[pick.r][pick.c].ice = layers;
          iced.push(pick);
        }
      }
      return iced;
    }

    // v103: قدرات غضب الحارس المطلق كل 2 ثانية (إحراق / تجميد / إخفاء / صعق / صدع كوني)
    applySupremeRageHazard(elem = "shadow") {
      const affected = [];
      let drainSkill = 0;
      const pickPool = (filterFn) => {
        const out = [];
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const t = this.grid[r][c];
            if (t && !t.stone && !t.barrel && !t.chest && filterFn(t)) out.push({ r, c });
          }
        }
        return out;
      };
      const pickRandom = (pool, count) => {
        const res = [];
        const copy = pool.slice();
        for (let i = 0; i < count && copy.length > 0; i++) {
          const idx = Math.floor(this.rng() * copy.length);
          res.push(copy.splice(idx, 1)[0]);
        }
        return res;
      };

      if (elem === "fire") {
        const pool = pickPool((t) => !(t.burned > 0) && t.locked === 0);
        pickRandom(pool, 2).forEach(({ r, c }) => {
          this.grid[r][c].burned = 2;
          this.grid[r][c].locked = 1;
          affected.push({ r, c });
        });
      } else if (elem === "frost") {
        const pool = pickPool((t) => t.ice < 2);
        pickRandom(pool, 2).forEach(({ r, c }) => {
          this.grid[r][c].ice = 2;
          affected.push({ r, c });
        });
      } else if (elem === "shadow") {
        const pool = pickPool((t) => !(t.hiddenTile > 0));
        pickRandom(pool, 3).forEach(({ r, c }) => {
          this.grid[r][c].hiddenTile = 3;
          affected.push({ r, c });
        });
      } else if (elem === "lightning") {
        const pool = pickPool((t) => t.locked === 0);
        pickRandom(pool, 2).forEach(({ r, c }) => {
          this.grid[r][c].locked = 1;
          affected.push({ r, c });
        });
        drainSkill = 14;
      } else {
        const sw = this.bossSwapRandomPair();
        if (sw) affected.push(sw.p1, sw.p2);
        const hPool = pickPool((t) => !(t.hiddenTile > 0));
        pickRandom(hPool, 1).forEach(({ r, c }) => { this.grid[r][c].hiddenTile = 2; affected.push({ r, c }); });
        const iPool = pickPool((t) => t.ice === 0);
        pickRandom(iPool, 1).forEach(({ r, c }) => { this.grid[r][c].ice = 1; affected.push({ r, c }); });
        if (this.findMatchGroups().length > 0) this.resolvePendingMatches();
      }
      if (!this.hasValidMoves()) this.shuffleBoard();
      return { elem, affected, drainSkill, boardAfter: this.getSnapshot() };
    }

    clearSupremeHazards() {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const cell = this.grid[r][c];
          if (cell) {
            cell.burned = 0;
            cell.hiddenTile = 0;
          }
        }
      }
    }

    bossSwapRandomPair() {
      const p1 = this._pickNormalCell();
      const p2 = this._pickNormalCell();
      if (!p1 || !p2 || (p1.r === p2.r && p1.c === p2.c)) return null;
      const tmp = this.grid[p1.r][p1.c];
      this.grid[p1.r][p1.c] = this.grid[p2.r][p2.c];
      this.grid[p2.r][p2.c] = tmp;
      return { p1, p2 };
    }

    _canMatchColor(cell, colorType) {
      if (!cell || cell.stone || cell.barrel || cell.chest || cell.special === "prism_core") return false;
      return cell.wildcard || cell.type === colorType;
    }

    findMatchGroups() {
      const horizRuns = [];
      const vertRuns = [];

      // فحص أفقي مع دعم قطعة الجوكر (wildcard)
      for (let r = 0; r < this.rows; r++) {
        let c = 0;
        while (c < this.cols) {
          const cell = this.grid[r][c];
          if (!cell || cell.stone || cell.barrel || cell.chest || cell.special === "prism_core") { c++; continue; }
          let baseType = cell.wildcard ? null : cell.type;
          let end = c + 1;
          while (end < this.cols) {
            const nxt = this.grid[r][end];
            if (!nxt || nxt.stone || nxt.barrel || nxt.chest || nxt.special === "prism_core") break;
            if (!baseType && !nxt.wildcard) baseType = nxt.type;
            if (baseType && !this._canMatchColor(nxt, baseType)) break;
            end++;
          }
          if (end - c >= 3) {
            const cells = [];
            for (let k = c; k < end; k++) cells.push({ r, c: k });
            horizRuns.push({ type: baseType || this.tileKeys[0], dir: "h", cells });
            c = end;
          } else {
            c++;
          }
        }
      }

      // فحص عمودي مع دعم قطعة الجوكر (wildcard)
      for (let c = 0; c < this.cols; c++) {
        let r = 0;
        while (r < this.rows) {
          const cell = this.grid[r][c];
          if (!cell || cell.stone || cell.barrel || cell.chest || cell.special === "prism_core") { r++; continue; }
          let baseType = cell.wildcard ? null : cell.type;
          let end = r + 1;
          while (end < this.rows) {
            const nxt = this.grid[end][c];
            if (!nxt || nxt.stone || nxt.barrel || nxt.chest || nxt.special === "prism_core") break;
            if (!baseType && !nxt.wildcard) baseType = nxt.type;
            if (baseType && !this._canMatchColor(nxt, baseType)) break;
            end++;
          }
          if (end - r >= 3) {
            const cells = [];
            for (let k = r; k < end; k++) cells.push({ r: k, c });
            vertRuns.push({ type: baseType || this.tileKeys[0], dir: "v", cells });
            r = end;
          } else {
            r++;
          }
        }
      }

      const allRuns = [...horizRuns, ...vertRuns];
      const used = new Array(allRuns.length).fill(false);
      const groups = [];

      for (let i = 0; i < allRuns.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        const base = allRuns[i];
        const cellMap = new Map();
        base.cells.forEach((p) => cellMap.set(`${p.r},${p.c}`, p));
        let hasH = base.dir === "h";
        let hasV = base.dir === "v";

        let merged = true;
        while (merged) {
          merged = false;
          for (let j = 0; j < allRuns.length; j++) {
            if (used[j] || allRuns[j].type !== base.type) continue;
            if (allRuns[j].cells.some((p) => cellMap.has(`${p.r},${p.c}`))) {
              used[j] = true;
              if (allRuns[j].dir === "h") hasH = true;
              if (allRuns[j].dir === "v") hasV = true;
              allRuns[j].cells.forEach((p) => cellMap.set(`${p.r},${p.c}`, p));
              merged = true;
            }
          }
        }

        const mergedCells = Array.from(cellMap.values());
        let spawnSpecial = null;
        if (mergedCells.length >= 5 && !(hasH && hasV)) spawnSpecial = "prism_core";
        else if (hasH && hasV && mergedCells.length >= 5) spawnSpecial = "bomb_3x3";
        else if (mergedCells.length === 4) spawnSpecial = hasV && !hasH ? "col_blast" : "row_blast";

        groups.push({ type: base.type, cells: mergedCells, spawnSpecial });
      }
      return groups;
    }

    trySwap(r1, c1, r2, c2) {
      if (!this.inBounds(r1, c1) || !this.inBounds(r2, c2)) return { valid: false, reason: "out_of_bounds" };
      if (!this.isAdjacent(r1, c1, r2, c2)) return { valid: false, reason: "not_adjacent" };
      const t1 = this.grid[r1][c1], t2 = this.grid[r2][c2];
      if (!this._isMovable(t1) || !this._isMovable(t2)) return { valid: false, reason: "tile_locked" };

      this.grid[r1][c1] = t2;
      this.grid[r2][c2] = t1;

      const isPrismCombo = t1.special === "prism_core" || t2.special === "prism_core";
      const isDoubleSpecial = !!(t1.special && t2.special);
      const isSingleSpecial = !!(t1.special || t2.special) && !isDoubleSpecial && !isPrismCombo;

      if (!isPrismCombo && !isDoubleSpecial && !isSingleSpecial) {
        if (this.findMatchGroups().length === 0) {
          this.grid[r1][c1] = t1;
          this.grid[r2][c2] = t2;
          return { valid: false, reason: "no_match" };
        }
      }

      this.moveCount++;
      const steps = [];
      let comboLevel = 0;

      if (isPrismCombo || isDoubleSpecial || isSingleSpecial) {
        comboLevel = 1;
        const specialStep = this._resolveSpecialSwap(r1, c1, r2, c2, t2, t1);
        this._applyGravityAndRefill(specialStep);
        specialStep.boardAfter = this.getSnapshot();
        steps.push(specialStep);
      }

      let guard = 0;
      while (guard < 20) {
        const groups = this.findMatchGroups();
        if (!groups.length) break;
        comboLevel++;
        const pivot = comboLevel === 1 ? { r: r2, c: c2 } : null;
        const step = this._clearGroups(groups, comboLevel, pivot);
        this._applyGravityAndRefill(step);
        step.boardAfter = this.getSnapshot();
        steps.push(step);
        guard++;
      }

      // مكافأة الجوكر التلقائية عند الوصول لكومبو ×4 فأكثر (مع ضمان عدم ترك 3 قطع متطابقة جامدة)
      let wildcardSpawned = null;
      if (comboLevel >= 4) {
        wildcardSpawned = this.spawnWildcardTile();
      }
      if (this.findMatchGroups().length > 0) {
        const extra = this.resolvePendingMatches();
        if (extra.steps.length) {
          extra.steps.forEach((es) => steps.push(es));
          comboLevel += extra.steps.length;
        }
      }

      let reshuffled = false;
      if (!this.hasValidMoves()) { this.shuffleBoard(); reshuffled = true; }

      return {
        valid: true,
        swap: { r1, c1, r2, c2 },
        steps,
        totals: this._aggregateSteps(steps, comboLevel),
        wildcardSpawned,
        reshuffled,
        boardAfter: this.getSnapshot()
      };
    }

    detonateSpecial(r, c) {
      if (!this.inBounds(r, c)) return { valid: false, reason: "out_of_bounds" };
      const cell = this.grid[r][c];
      if (!cell || !cell.special || !this._isMovable(cell)) return { valid: false, reason: "not_special" };

      this.moveCount++;
      const toClear = new Map();
      const specialsTriggered = [{ type: cell.special, r, c }];
      const addCell = (nr, nc) => {
        if (this.inBounds(nr, nc) && this.grid[nr][nc] && !this.grid[nr][nc].stone) toClear.set(`${nr},${nc}`, { r: nr, c: nc });
      };
      addCell(r, c);
      this._expandSpecialArea(cell.special, r, c, addCell);

      const steps = [];
      let comboLevel = 1;
      const firstStep = this._executeClearMap(toClear, [], specialsTriggered, comboLevel);
      this._applyGravityAndRefill(firstStep);
      firstStep.boardAfter = this.getSnapshot();
      steps.push(firstStep);

      let guard = 0;
      while (guard < 20) {
        const groups = this.findMatchGroups();
        if (!groups.length) break;
        comboLevel++;
        const step = this._clearGroups(groups, comboLevel, null);
        this._applyGravityAndRefill(step);
        step.boardAfter = this.getSnapshot();
        steps.push(step);
        guard++;
      }

      if (this.findMatchGroups().length > 0) {
        const extra = this.resolvePendingMatches();
        if (extra.steps.length) {
          extra.steps.forEach((es) => steps.push(es));
          comboLevel += extra.steps.length;
        }
      }
      let reshuffled = false;
      if (!this.hasValidMoves()) { this.shuffleBoard(); reshuffled = true; }

      return {
        valid: true,
        swap: { r1: r, c1: c, r2: r, c2: c },
        steps,
        totals: this._aggregateSteps(steps, comboLevel),
        reshuffled,
        boardAfter: this.getSnapshot()
      };
    }

    _expandSpecialArea(spType, r, c, addCell) {
      if (spType === "row_blast") {
        for (let cc = 0; cc < this.cols; cc++) addCell(r, cc);
      } else if (spType === "col_blast") {
        for (let rr = 0; rr < this.rows; rr++) addCell(rr, c);
      } else if (spType === "bomb_3x3") {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) addCell(r + dr, c + dc);
      } else if (spType === "prism_core") {
        const target = this._randomType();
        for (let rr = 0; rr < this.rows; rr++) {
          for (let cc = 0; cc < this.cols; cc++) {
            if (this.grid[rr][cc]?.type === target && !this.grid[rr][cc].stone) addCell(rr, cc);
          }
        }
      }
    }

    _resolveSpecialSwap(r1, c1, r2, c2, cellAt1, cellAt2) {
      const toClear = new Map();
      const specialsTriggered = [];
      let specialComboType = null;
      const addCell = (r, c) => {
        if (this.inBounds(r, c) && this.grid[r][c] && !this.grid[r][c].stone) toClear.set(`${r},${c}`, { r, c });
      };
      addCell(r1, c1);
      addCell(r2, c2);

      const s1 = cellAt1.special;
      const s2 = cellAt2.special;
      const isLine = (s) => s === "row_blast" || s === "col_blast";

      if (s1 === "prism_core" && s2 === "prism_core") {
        // طيف + طيف: مسح شامل للرقعة مع كسر جميع الأقفال والجليد
        specialComboType = "prism_double";
        specialsTriggered.push({ type: "prism_double", r: r2, c: c2 });
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const cell = this.grid[r][c];
            if (cell && !cell.stone) {
              if (cell.locked > 0) cell.locked = 0;
              if (cell.ice > 1) cell.ice = 1;
              addCell(r, c);
            }
          }
        }
      } else if (s1 === "prism_core" || s2 === "prism_core") {
        const other = s1 === "prism_core" ? cellAt2 : cellAt1;
        const targetType = other.type;
        if (other.special) {
          // طيف + مدفع/قنبلة: تفجير كل قطع نفس اللون بقدرة القطعة الخارقة!
          specialComboType = "prism_mega";
          specialsTriggered.push({ type: "prism_mega", r: r2, c: c2, targetType, otherSpecial: other.special });
          const matches = [];
          for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
              if (this.grid[r][c]?.type === targetType && !this.grid[r][c].stone) matches.push({ r, c });
            }
          }
          matches.forEach(({ r, c }, idx) => {
            addCell(r, c);
            const effSp = other.special === "bomb_3x3"
              ? "bomb_3x3"
              : (idx % 2 === 0 ? "row_blast" : "col_blast");
            this._expandSpecialArea(effSp, r, c, addCell);
          });
        } else {
          specialComboType = "prism_color";
          specialsTriggered.push({ type: "prism_core", r: r2, c: c2, targetType });
          for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
              if (this.grid[r][c]?.type === targetType) addCell(r, c);
            }
          }
        }
      } else if (s1 && s2) {
        if ((s1 === "bomb_3x3" && isLine(s2)) || (s2 === "bomb_3x3" && isLine(s1))) {
          // مدفع + قنبلة: مسح 3 صفوف و3 أعمدة كاملة!
          specialComboType = "mega_cross_3x3";
          specialsTriggered.push({ type: "mega_cross_3x3", r: r2, c: c2 });
          for (let dr = -1; dr <= 1; dr++) for (let c = 0; c < this.cols; c++) addCell(r2 + dr, c);
          for (let dc = -1; dc <= 1; dc++) for (let r = 0; r < this.rows; r++) addCell(r, c2 + dc);
        } else if (s1 === "bomb_3x3" && s2 === "bomb_3x3") {
          // قنبلة + قنبلة: انفجار نووي 5×5 شامل!
          specialComboType = "mega_nuke_5x5";
          specialsTriggered.push({ type: "mega_nuke_5x5", r: r2, c: c2 });
          for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) addCell(r2 + dr, c2 + dc);
        } else {
          // مدفع + مدفع: تقاطع ليزر عمودي وأفقي كامل!
          specialComboType = "cross_laser";
          specialsTriggered.push({ type: "cross_laser", r: r2, c: c2 });
          for (let c = 0; c < this.cols; c++) addCell(r2, c);
          for (let r = 0; r < this.rows; r++) addCell(r, c2);
        }
      } else {
        const spR = s1 ? r1 : r2, spC = s1 ? c1 : c2;
        const spType = s1 || s2;
        specialsTriggered.push({ type: spType, r: spR, c: spC });
        this._expandSpecialArea(spType, spR, spC, addCell);
      }

      const step = this._executeClearMap(toClear, [], specialsTriggered, 1);
      step.specialComboType = specialComboType;
      return step;
    }

    _clearGroups(groups, comboLevel, pivot) {
      const toClear = new Map();
      const spawns = [];
      const specialsTriggered = [];

      groups.forEach((g) => {
        if (g.spawnSpecial) {
          const spawnPos = (pivot && g.cells.some((p) => p.r === pivot.r && p.c === pivot.c))
            ? { r: pivot.r, c: pivot.c }
            : g.cells[Math.floor(g.cells.length / 2)];
          spawns.push({ r: spawnPos.r, c: spawnPos.c, type: g.type, special: g.spawnSpecial });
        }
        g.cells.forEach((p) => toClear.set(`${p.r},${p.c}`, p));
      });

      const queue = Array.from(toClear.values());
      const visitedSpecial = new Set();
      while (queue.length > 0) {
        const { r, c } = queue.shift();
        const key = `${r},${c}`;
        const cell = this.grid[r]?.[c];
        if (!cell || !cell.special || visitedSpecial.has(key)) continue;
        visitedSpecial.add(key);
        specialsTriggered.push({ type: cell.special, r, c });
        this._expandSpecialArea(cell.special, r, c, (nr, nc) => {
          const nk = `${nr},${nc}`;
          if (this.inBounds(nr, nc) && this.grid[nr][nc] && !this.grid[nr][nc].stone && !toClear.has(nk)) {
            toClear.set(nk, { r: nr, c: nc });
            queue.push({ r: nr, c: nc });
          }
        });
      }
      return this._executeClearMap(toClear, spawns, specialsTriggered, comboLevel);
    }

    _executeClearMap(toClear, spawns, specialsTriggered, comboLevel) {
      const cleared = [];
      const clearedByType = { sword: 0, clock: 0, coin: 0, star: 0, emerald: 0, bolt: 0 };
      let locksBroken = 0, iceBroken = 0, goldenCollected = 0, chestsOpened = 0, barrelsExploded = 0, bombsDefused = 0;

      // فحص المجاورات: أقفال + براميل متفجرة + صندوق الغنيمة الخاطف
      const adjChecked = new Set();
      const extraFromBarrels = [];
      toClear.forEach(({ r, c }) => {
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc, nk = `${nr},${nc}`;
          if (this.inBounds(nr, nc) && !adjChecked.has(nk)) {
            adjChecked.add(nk);
            const adj = this.grid[nr][nc];
            if (!adj || adj.stone) return;
            if (adj.locked > 0) { adj.locked--; locksBroken++; }
            if (adj.ice > 0) { adj.ice--; iceBroken++; }
            if (adj.burned > 0) adj.burned = 0;
            if (adj.hiddenTile > 0) adj.hiddenTile = 0;
            if (adj.chest) {
              chestsOpened++;
              extraFromBarrels.push({ r: nr, c: nc });
            }
            if (adj.barrel) {
              barrelsExploded++;
              specialsTriggered.push({ type: "barrel_blast", r: nr, c: nc });
              for (let br = -1; br <= 1; br++) {
                for (let bc = -1; bc <= 1; bc++) {
                  if (this.inBounds(nr + br, nc + bc) && !this.grid[nr + br][nc + bc]?.stone) {
                    extraFromBarrels.push({ r: nr + br, c: nc + bc });
                  }
                }
              }
            }
          }
        });
      });

      extraFromBarrels.forEach((p) => toClear.set(`${p.r},${p.c}`, p));

      const spawnSet = new Map();
      spawns.forEach((sp) => spawnSet.set(`${sp.r},${sp.c}`, sp));

      toClear.forEach(({ r, c }, key) => {
        const cell = this.grid[r][c];
        if (!cell || cell.stone) return;
        if (cell.locked > 0) { cell.locked--; locksBroken++; } if (cell.burned > 0) cell.burned = 0; if (cell.hiddenTile > 0) cell.hiddenTile = 0;
        if (cell.ice > 1) { cell.ice--; iceBroken++; return; }
        if (cell.ice === 1) { cell.ice = 0; iceBroken++; }
        if (cell.golden) goldenCollected++;
        if (cell.bombTimer > 0) { bombsDefused++; cell.bombTimer = 0; }

        cleared.push({ r, c, uid: cell.uid, type: cell.type, special: cell.special, golden: cell.golden });
        if (clearedByType[cell.type] !== undefined) clearedByType[cell.type]++;

        if (spawnSet.has(key)) {
          const sp = spawnSet.get(key);
          this.grid[r][c] = this._makeTile(sp.type, { special: sp.special });
        } else {
          this.grid[r][c] = null;
        }
      });

      return {
        comboLevel, cleared, clearedByType, spawns, specialsTriggered,
        locksBroken, iceBroken, goldenCollected, chestsOpened, barrelsExploded, bombsDefused,
        drops: [], refills: []
      };
    }

    _applyGravityAndRefill(step) {
      for (let c = 0; c < this.cols; c++) {
        // الحجارة تبقى ثابتة في مكانها، والقطع تسقط حولها
        for (let r = this.rows - 1; r >= 0; r--) {
          if (this.grid[r][c] === null) {
            let srcR = r - 1;
            while (srcR >= 0 && (this.grid[srcR][c] === null || this.grid[srcR][c].stone)) srcR--;
            if (srcR >= 0) {
              this.grid[r][c] = this.grid[srcR][c];
              this.grid[srcR][c] = null;
              step.drops.push({ fromR: srcR, toR: r, c, uid: this.grid[r][c].uid });
            } else {
              const newTile = this._makeTile(this._randomType());
              this.grid[r][c] = newTile;
              step.refills.push({ r, c, tile: { ...newTile } });
            }
          }
        }
      }
    }

    _aggregateSteps(steps, maxCombo) {
      const totals = {
        clearedCount: 0,
        clearedByType: { sword: 0, clock: 0, coin: 0, star: 0, emerald: 0, bolt: 0 },
        maxCombo, specialsTriggered: 0, locksBroken: 0, iceBroken: 0,
        goldenCollected: 0, chestsOpened: 0, barrelsExploded: 0,
        bombsDefused: 0, specialComboType: null
      };
      steps.forEach((st) => {
        totals.clearedCount += st.cleared.length;
        totals.specialsTriggered += st.specialsTriggered.length;
        totals.locksBroken += st.locksBroken;
        totals.iceBroken += st.iceBroken || 0;
        totals.goldenCollected += st.goldenCollected || 0;
        totals.chestsOpened += st.chestsOpened || 0;
        totals.barrelsExploded += st.barrelsExploded || 0;
        totals.bombsDefused += st.bombsDefused || 0;
        if (st.specialComboType && !totals.specialComboType) totals.specialComboType = st.specialComboType;
        Object.keys(st.clearedByType).forEach((k) => {
          totals.clearedByType[k] = (totals.clearedByType[k] || 0) + st.clearedByType[k];
        });
      });
      return totals;
    }

    findBestHint() {
      let best = null, bestScore = -1;
      const testSwap = (r1, c1, r2, c2) => {
        const a = this.grid[r1][c1], b = this.grid[r2][c2];
        if (!this._isMovable(a) || !this._isMovable(b)) return;
        if (a.special || b.special) {
          const sc = (a.special && b.special) ? 120 : 90;
          if (sc > bestScore) { bestScore = sc; best = { r1, c1, r2, c2, score: sc }; }
          return;
        }
        this.grid[r1][c1] = b; this.grid[r2][c2] = a;
        const groups = this.findMatchGroups();
        this.grid[r1][c1] = a; this.grid[r2][c2] = b;
        if (groups.length > 0) {
          let sc = 0;
          groups.forEach((g) => { sc += g.cells.length * 10 + (g.spawnSpecial ? 25 : 0); });
          if (sc > bestScore) { bestScore = sc; best = { r1, c1, r2, c2, score: sc }; }
        }
      };
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (c + 1 < this.cols) testSwap(r, c, r, c + 1);
          if (r + 1 < this.rows) testSwap(r, c, r + 1, c);
        }
      }
      return best;
    }

    hasValidMoves() { return this.findBestHint() !== null; }

    shuffleBoard() {
      const unlocked = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this._isMovable(this.grid[r][c])) unlocked.push(this.grid[r][c]);
        }
      }
      for (let attempt = 0; attempt < 15; attempt++) {
        for (let i = unlocked.length - 1; i > 0; i--) {
          const j = Math.floor(this.rng() * (i + 1));
          const tmp = unlocked[i]; unlocked[i] = unlocked[j]; unlocked[j] = tmp;
        }
        let idx = 0;
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            if (this._isMovable(this.grid[r][c])) this.grid[r][c] = unlocked[idx++];
          }
        }
        if (this.findMatchGroups().length === 0 && this.hasValidMoves()) return this.getSnapshot();
      }
      // v100 fix: ضمان عدم ترك أي 3 أحجار متطابقة جامدة إذا لم ينجح الخلط في إزالتها
      if (this.findMatchGroups().length > 0) {
        let guard = 0;
        while (guard < 8 && this.findMatchGroups().length > 0) {
          const step = this._clearGroups(this.findMatchGroups(), 1, null);
          this._applyGravityAndRefill(step);
          guard++;
        }
      }
      return this.getSnapshot();
    }

    // v90 (v89.1 fix): تصفية أي مطابقات تلقائية (3+) نتجت بعد مهارة أو تبديل زعيم أو تعديل طابق
    resolvePendingMatches() {
      const steps = [];
      let comboLevel = 0;
      let guard = 0;
      while (guard < 15) {
        const groups = this.findMatchGroups();
        if (!groups.length) break;
        comboLevel++;
        const step = this._clearGroups(groups, comboLevel, null);
        this._applyGravityAndRefill(step);
        step.boardAfter = this.getSnapshot();
        steps.push(step);
        guard++;
      }
      if (!this.hasValidMoves()) this.shuffleBoard();
      return {
        steps,
        totals: this._aggregateSteps(steps, comboLevel),
        boardAfter: this.getSnapshot()
      };
    }

    skillBlastRow(targetRow = null) {
      const r = targetRow !== null && targetRow >= 0 && targetRow < this.rows ? targetRow : Math.floor(this.rows / 2);
      const toClear = new Map();
      for (let c = 0; c < this.cols; c++) if (this.grid[r][c] && !this.grid[r][c].stone) toClear.set(`${r},${c}`, { r, c });
      const step = this._executeClearMap(toClear, [], [{ type: "skill_row_blast", r, c: 0 }], 1);
      this._applyGravityAndRefill(step);
      step.boardAfter = this.getSnapshot();
      const extra = this.resolvePendingMatches();
      return { row: r, step, extraSteps: extra.steps, extraTotals: extra.totals, boardAfter: extra.boardAfter };
    }

    skillConvertRandomTiles(targetType = "sword", count = 4) {
      const converted = [];
      for (let i = 0; i < count; i++) {
        const pick = this._pickNormalCell();
        if (!pick) break;
        this.grid[pick.r][pick.c].type = targetType;
        converted.push(pick);
      }
      const extra = this.resolvePendingMatches();
      return { converted, extraSteps: extra.steps, extraTotals: extra.totals, boardAfter: extra.boardAfter };
    }

    // v94: مطابقة كاملة بين وصف مهارات «كتاب المهارات السحري» وتأثيرها التكتيكي الفعلي على الرقعة
    bookSkillTacticalEffect(skillId = "") {
      const id = String(skillId || "").toLowerCase();
      const toClear = new Map();
      const addCell = (r, c) => {
        if (this.inBounds(r, c) && this.grid[r][c] && !this.grid[r][c].stone) {
          toClear.set(`${r},${c}`, { r, c });
        }
      };
      const midR = Math.floor(this.rows / 2);
      const midC = Math.floor(this.cols / 2);
      let label = "📖 تفعيل مهارة الكتاب السحري!";
      let vfxKind = "cross";
      const extraVisualCells = [];

      if (id === "sk_spark_bolt" || (id.includes("spark") && !id.includes("storm"))) {
        vfxKind = "spark";
        // شرارة البرق: تدمير 4 أحجار متفرقة لفتح مسار سقوط (أولوية للأقفال/الجليد ثم المتفرقة)
        const priority = [];
        const normal = [];
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const cell = this.grid[r][c];
            if (!cell || cell.stone || cell.special) continue;
            if (cell.locked > 0 || cell.ice > 0 || cell.bombTimer > 0) priority.push({ r, c });
            else normal.push({ r, c });
          }
        }
        const pickScattered = (arr, need) => {
          const out = [];
          const copy = arr.slice();
          while (out.length < need && copy.length) {
            const idx = Math.floor(this.rng() * copy.length);
            out.push(copy.splice(idx, 1)[0]);
          }
          return out;
        };
        const chosen = [
          ...pickScattered(priority, 4),
          ...pickScattered(normal, Math.max(0, 4 - Math.min(4, priority.length)))
        ].slice(0, 4);
        chosen.forEach(({ r, c }) => {
          if (this.grid[r][c]) { this.grid[r][c].locked = 0; this.grid[r][c].ice = 0; }
          addCell(r, c);
        });
        label = "⚡ شرارة البرق: دمّرت 4 أحجار متفرقة لفتح مسار سقوط!";
      } else if (id.includes("ice") || id.includes("frost")) {
        vfxKind = "ice";
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const cell = this.grid[r][c];
            if (cell && (cell.ice > 0 || cell.locked > 0)) {
              cell.ice = 0;
              cell.locked = 0;
              extraVisualCells.push({ r, c });
            }
          }
        }
        label = "❄️ رمح الجليد: كسر جميع الأقفال والجليد وتجميد الوقت 4ث!";
      } else if (id.includes("fire") || id.includes("flame") || id.includes("lava") || id.includes("meteor")) {
        vfxKind = "fire";
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) addCell(midR + dr, midC + dc);
        label = "🔥 انفجار اللهب: تفجير تكتيكي 3×3 وسط الرقعة!";
      } else if (id.includes("earth") || id.includes("quake")) {
        vfxKind = "earth";
        for (let c = 0; c < this.cols; c++) { addCell(this.rows - 1, c); addCell(this.rows - 2, c); }
        label = "🪨 زلزال الأرض: سحق الصفين السفليين بالكامل!";
      } else if (id.includes("wind") || id.includes("slash")) {
        vfxKind = "wind";
        for (let c = 0; c < this.cols; c++) addCell(midR, c);
        label = "🌪️ قاطع الرياح: مسح الصف الأوسط بالكامل!";
      } else {
        // مهارات النخبة/العواصف/الأسطورية: تقاطع صف + عمود + كسر أقفال
        for (let c = 0; c < this.cols; c++) addCell(midR, c);
        for (let r = 0; r < this.rows; r++) addCell(r, midC);
        label = "🌟 مهارة الكتاب المتقدمة: صاعقة تقاطع صف وعمود!";
      }

      const affectedCells = toClear.size > 0
        ? Array.from(toClear.values())
        : (extraVisualCells.length ? extraVisualCells : [{ r: midR, c: midC }]);
      let clearedCount = 0;
      if (toClear.size > 0) {
        const step = this._executeClearMap(toClear, [], [{ type: "book_skill_blast", r: midR, c: midC }], 1);
        this._applyGravityAndRefill(step);
        clearedCount = step.cleared.length;
      }
      const extra = this.resolvePendingMatches();
      clearedCount += Number((extra.totals && extra.totals.clearedCount) || 0);
      return { clearedCount, label, vfxKind, affectedCells, center: { r: midR, c: midC }, boardAfter: extra.boardAfter };
    }
  }


    // ========================================================================
    // v4.2: قدرات الزعماء المطلقين الخمسة الفعلية داخل الرقعة
    // (حرق الصفوف • التجميد الكريستالي • تغيير أماكن المكعبات • إخفاء الألوان)
    // ========================================================================

    bossAbilityBurnRow(targetRow = null) {
      const candidateRows = [];
      for (let r = 0; r < this.rows; r++) {
        let usable = 0;
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (t && !t.stone && !t.barrel && !t.chest) usable++;
        }
        if (usable >= 3) candidateRows.push(r);
      }
      if (!candidateRows.length) return { row: -1, affected: [], boardAfter: this.getSnapshot() };
      const r = (targetRow !== null && candidateRows.includes(targetRow))
        ? targetRow
        : candidateRows[Math.floor(this.rng() * candidateRows.length)];

      const affected = [];
      for (let c = 0; c < this.cols; c++) {
        const cell = this.grid[r][c];
        if (cell && !cell.stone && !cell.barrel && !cell.chest) {
          cell.burned = 3;
          affected.push({ r, c });
        }
      }
      // Plant 1 ember bomb on a random non-burned cell if possible
      this.spawnTickingBomb(3);
      return { row: r, affected, boardAfter: this.getSnapshot() };
    }

    bossAbilityFreezeTiles(count = 4, layers = 1) {
      const pool = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (t && !t.stone && !t.barrel && !t.chest && (t.ice || 0) < 2) {
            pool.push({ r, c });
          }
        }
      }
      const affected = [];
      for (let i = 0; i < count && pool.length > 0; i++) {
        const idx = Math.floor(this.rng() * pool.length);
        const pick = pool.splice(idx, 1)[0];
        const cell = this.grid[pick.r][pick.c];
        if (cell) {
          cell.ice = Math.min(2, Math.max(1, Number(layers || 1)));
          affected.push(pick);
        }
      }
      if (!this.hasValidMoves()) {
        // Thaw 1 frozen cell if needed so player always has a valid move
        if (affected.length > 0) {
          const first = affected[0];
          if (this.grid[first.r]?.[first.c]) this.grid[first.r][first.c].ice = 0;
        }
        if (!this.hasValidMoves()) this.shuffleBoard();
      }
      return { affected, boardAfter: this.getSnapshot() };
    }

    bossAbilitySwapColumnsOrCells(mode = "columns") {
      const affected = [];
      if (mode === "full_shuffle") {
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            if (this._isMovable(this.grid[r][c])) affected.push({ r, c });
          }
        }
        this.shuffleBoard();
        return { mode, affected, boardAfter: this.getSnapshot() };
      }

      if (mode === "diagonal") {
        const pairs = Math.min(4, Math.floor(Math.min(this.rows, this.cols) / 2) + 2);
        for (let i = 0; i < pairs; i++) {
          const r1 = Math.floor(this.rng() * this.rows);
          const c1 = Math.floor(this.rng() * this.cols);
          const r2 = (this.rows - 1) - r1;
          const c2 = (this.cols - 1) - c1;
          if ((r1 !== r2 || c1 !== c2) && this._isMovable(this.grid[r1][c1]) && this._isMovable(this.grid[r2][c2])) {
            const tmp = this.grid[r1][c1];
            this.grid[r1][c1] = this.grid[r2][c2];
            this.grid[r2][c2] = tmp;
            affected.push({ r: r1, c: c1 }, { r: r2, c: c2 });
          }
        }
      } else {
        // Swap two distinct columns of movable tiles
        const c1 = Math.floor(this.rng() * this.cols);
        let c2 = (c1 + 1 + Math.floor(this.rng() * Math.max(1, this.cols - 1))) % this.cols;
        if (c2 === c1) c2 = (c1 + 1) % this.cols;
        for (let r = 0; r < this.rows; r++) {
          if (this._isMovable(this.grid[r][c1]) && this._isMovable(this.grid[r][c2])) {
            const tmp = this.grid[r][c1];
            this.grid[r][c1] = this.grid[r][c2];
            this.grid[r][c2] = tmp;
            affected.push({ r, c: c1 }, { r, c: c2 });
          }
        }
      }

      if (this.findMatchGroups().length > 0) this.resolvePendingMatches();
      if (!this.hasValidMoves()) this.shuffleBoard();
      return { mode, affected, boardAfter: this.getSnapshot() };
    }

    bossAbilityHideColors(count = 6, turns = 3) {
      const pool = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (t && !t.stone && !t.barrel && !t.chest && !(t.hiddenTile > 0)) {
            pool.push({ r, c });
          }
        }
      }
      const affected = [];
      for (let i = 0; i < count && pool.length > 0; i++) {
        const idx = Math.floor(this.rng() * pool.length);
        const pick = pool.splice(idx, 1)[0];
        if (this.grid[pick.r]?.[pick.c]) {
          this.grid[pick.r][pick.c].hiddenTile = Math.max(2, Number(turns || 3));
          affected.push(pick);
        }
      }
      return { affected, boardAfter: this.getSnapshot() };
    }

    revealAllHiddenTiles() {
      let revealed = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c] && this.grid[r][c].hiddenTile > 0) {
            this.grid[r][c].hiddenTile = 0;
            revealed++;
          }
        }
      }
      return revealed;
    }

    tickDownHazards() {
      let changed = false;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const cell = this.grid[r][c];
          if (!cell) continue;
          if (cell.hiddenTile > 0) { cell.hiddenTile--; changed = true; }
          if (cell.burned > 0) { cell.burned--; changed = true; }
        }
      }
      return changed;
    }

  window.MoaathTowerBoard = { version: "4.2", createSeededRNG, TowerBoard };
})();
