// Anvil Towers — Authoritative Extraction Tower API Client & Heartbeat Engine v2.5.1
(function (global) {
  "use strict";

  const TowerClient = {
    activeRun: null,
    poolsData: null,
    hotTowerId: null,
    lastReportedCheckpoint: 0,
    _pendingCpPromises: [],
    _inFlightCheckpoints: {},
    _hbTimer: null,

    getTowers() {
      const hub = global.MoaathForgeHub;
      const live = hub && hub.liveCatalog && hub.liveCatalog.towers;
      const cat = (global.FORGE_CATALOG && global.FORGE_CATALOG.TOWERS) || {};
      const src = (live && Object.keys(live).length) ? live : cat;
      return Object.values(src).sort((a, b) => Number(a.tier || 0) - Number(b.tier || 0));
    },

    async fetchPools() {
      const hub = global.MoaathForgeHub;
      if (!hub) return null;
      try {
        const res = await hub.apiGet("/api/towers/pools");
        if (res && res.ok) { this.poolsData = res; this.hotTowerId = res.hot_tower_id || null; }
        return res;
      } catch (_) {
        return null;
      }
    },

    async fetchThrones() {
      const hub = global.MoaathForgeHub;
      if (!hub) return null;
      try {
        const res = await hub.apiGet("/api/towers/thrones");
        if (res && res.ok) this.thronesData = res.thrones || {};
        return res;
      } catch (_) { return null; }
    },

    async fetchLiveLedger() {
      const hub = global.MoaathForgeHub;
      if (!hub) return null;
      try { return await hub.apiGet("/api/economy/live-ledger"); } catch (_) { return null; }
    },

    async startRun({ towerId, gateId, weaponInstanceId, startFloor = 1, endlessMode = false, useFreeTicket = false, useEmbersExplore = false, equippedTools = [] } = {}) {
      const hub = global.MoaathForgeHub;
      if (!hub) return { ok: false, messageAr: "بوابة الحدادة غير جاهزة." };
      const payload = {
        tower_id: towerId,
        gate_id: gateId,
        weapon_instance_id: weaponInstanceId,
        start_floor: Math.max(1, Math.floor(Number(startFloor || 1))),
        endless_mode: Boolean(endlessMode || Number(startFloor || 1) >= 501),
        use_free_ticket: Boolean(useFreeTicket),
        use_embers_explore: Boolean(useEmbersExplore),
        equipped_tools: Array.isArray(equippedTools) ? equippedTools.slice(0, 3) : []
      };
      const res = await hub.apiPost("/api/tower/start", payload, { idempotent: true });
      if (res && res.ok && res.run) {
        this.activeRun = res.run;
        this.lastReportedCheckpoint = Number(res.run.current_checkpoint || 0);
      } else if (res && !res.ok) {
        hub.showToast(res.messageAr || res.message || "تعذّر بدء الجولة.", true);
      }
      return res;
    },

    isCheckpointPending(floor) {
      const runId = this.activeRun && this.activeRun.run_id;
      const fl = Math.floor(Number(floor || 0));
      if (!runId || fl <= 0) return false;
      return Boolean(this._inFlightCheckpoints[`${runId}::${fl}`]);
    },

    reportCheckpoint(floor, blessings = null) {
      const hub = global.MoaathForgeHub;
      const runId = this.activeRun && this.activeRun.run_id;
      const fl = Math.floor(Number(floor || 0));
      if (!hub || !runId || fl <= 0 || fl % 5 !== 0) {
        return Promise.resolve({ ok: false, reason: "INVALID_CP" });
      }
      // v2.8.5 (P0 #2): Synchronous deduplication + deterministic per-floor Idempotency-Key
      if (fl <= this.lastReportedCheckpoint) {
        return Promise.resolve({ ok: true, already_reported: true, floor: fl, pending_loot: (this.activeRun && this.activeRun.pending_loot) || [] });
      }
      const lockKey = `${runId}::${fl}`;
      if (this._inFlightCheckpoints[lockKey]) {
        return this._inFlightCheckpoints[lockKey].then((r) => Object.assign({}, r || {}, { already_reported: true }));
      }
      const activeB = Array.isArray(blessings)
        ? blessings
        : ((global.__ACTIVE_TOWER_ENGINE_INSTANCE__ && Array.isArray(global.__ACTIVE_TOWER_ENGINE_INSTANCE__.activeBlessings))
            ? global.__ACTIVE_TOWER_ENGINE_INSTANCE__.activeBlessings
            : []);
      const p = hub.apiPost(
        "/api/tower/checkpoint",
        { run_id: runId, floor: fl, blessings: activeB },
        { idempotent: true, idempotencyKey: `cp_${runId}_${fl}` }
      )
        .then((res) => {
          if (res && res.ok) {
            this.lastReportedCheckpoint = Math.max(this.lastReportedCheckpoint, fl);
            if (this.activeRun) {
              this.activeRun.current_checkpoint = this.lastReportedCheckpoint;
              if (Array.isArray(res.pending_loot)) this.activeRun.pending_loot = res.pending_loot;
            }
          }
          return res;
        })
        .catch(() => ({ ok: false }));
      this._inFlightCheckpoints[lockKey] = p;
      this._pendingCpPromises.push(p);
      p.finally(() => {
        delete this._inFlightCheckpoints[lockKey];
        const idx = this._pendingCpPromises.indexOf(p);
        if (idx >= 0) this._pendingCpPromises.splice(idx, 1);
      });
      return p;
    },

    async waitPendingCheckpoints() {
      if (!this._pendingCpPromises.length) return;
      await Promise.allSettled([...this._pendingCpPromises]);
    },

    async useTool(toolInstanceId) {
      const hub = global.MoaathForgeHub;
      const runId = this.activeRun && this.activeRun.run_id;
      if (!hub || !runId || !toolInstanceId) return { ok: false, messageAr: "تعذّر استخدام الأداة." };
      const res = await hub.apiPost("/api/tower/use-tool", {
        run_id: runId,
        tool_instance_id: toolInstanceId
      }, { idempotent: true });
      if (res && res.ok && res.extracted) {
        this.activeRun = null;
        this.lastReportedCheckpoint = 0;
        this.stopHeartbeatLoop();
      }
      return res;
    },

    async extractRun() {
      const hub = global.MoaathForgeHub;
      const runId = this.activeRun && this.activeRun.run_id;
      if (!hub || !runId) return { ok: false, messageAr: "لا توجد جولة نشطة للاستخراج." };
      this.stopHeartbeatLoop();
      const res = await hub.apiPost("/api/tower/extract", { run_id: runId }, { idempotent: true });
      if (res && res.ok) {
        this.activeRun = null;
        this.lastReportedCheckpoint = 0;
      }
      return res;
    },

    async failRun() {
      const hub = global.MoaathForgeHub;
      const runId = this.activeRun && this.activeRun.run_id;
      if (!hub || !runId) return { ok: false, messageAr: "لا توجد جولة نشطة." };
      this.stopHeartbeatLoop();
      const res = await hub.apiPost("/api/tower/fail", { run_id: runId }, { idempotent: true });
      if (res && res.ok) {
        this.activeRun = null;
        this.lastReportedCheckpoint = 0;
      }
      return res;
    },

    startHeartbeatLoop(snapshotGetter) {
      this.stopHeartbeatLoop();
      const sendBeat = async () => {
        const hub = global.MoaathForgeHub;
        const runId = this.activeRun && this.activeRun.run_id;
        if (!hub || !runId) return;
        const snap = (typeof snapshotGetter === "function" ? snapshotGetter() : {}) || {};
        await hub.apiPost("/api/tower/heartbeat", {
          run_id: runId,
          floor: snap.floor,
          bossHp: snap.bossHp,
          timerSec: snap.timerSec,
          blessings: snap.blessings
        }).catch(() => {});
      };
      this._hbTimer = setInterval(sendBeat, 25000);
    },

    stopHeartbeatLoop() {
      if (this._hbTimer) {
        clearInterval(this._hbTimer);
        this._hbTimer = null;
      }
    }
  };

  global.MoaathForgeTowerClient = TowerClient;
})(typeof window !== "undefined" ? window : globalThis);
