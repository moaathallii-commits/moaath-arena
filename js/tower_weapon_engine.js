// Moaath Arena — 5 Towers & Extraction Client API v1.7.2
// Serialized checkpoint queue (_inFlightPromise) guarantees zero race conditions on Safe Retreat!
(function (global) {
  "use strict";

  const ForgeTowerClient = {
    activeRun: null,
    lastReportedCheckpoint: 0,
    _inFlightPromise: null,
    poolsData: null,

    getTowers() {
      const live = global.MoaathForgeHub && global.MoaathForgeHub.liveCatalog;
      if (live && live.towers) return Object.values(live.towers);
      return (global.FORGE_CATALOG && global.FORGE_CATALOG.TOWERS) || [];
    },

    async fetchPools() {
      try {
        const res = await global.MoaathForgeHub.apiGet("/api/towers/pools");
        if (res && res.ok) this.poolsData = res;
        return res;
      } catch (_) {
        return null;
      }
    },

    _heartbeatTimer: null,

    startHeartbeatLoop(getSnapshotFn) {
      this.stopHeartbeatLoop();
      this._heartbeatTimer = setInterval(() => {
        if (!this.activeRun || this.activeRun.is_boss_test_sandbox) return;
        const snap = typeof getSnapshotFn === "function" ? (getSnapshotFn() || {}) : {};
        this.sendHeartbeat(snap).catch(() => {});
      }, 25000);
    },

    stopHeartbeatLoop() {
      if (this._heartbeatTimer) {
        clearInterval(this._heartbeatTimer);
        this._heartbeatTimer = null;
      }
    },

    async sendHeartbeat(snap = {}) {
      if (!this.activeRun || !this.activeRun.run_id) return null;
      return global.MoaathForgeHub.apiPost("/api/tower/heartbeat", {
        run_id: this.activeRun.run_id,
        floor: snap.floor,
        bossHp: snap.bossHp,
        timerSec: snap.timerSec,
        blessings: snap.blessings
      }, { idempotent: false });
    },

    async startRun({ towerId, gateId = "bronze", weaponInstanceId, startFloor = 1, useFreeTicket = false, useEmbersExplore = false, warpToolId = null, equippedTools = [] }) {
      const hub = global.MoaathForgeHub;
      const payload = {
        tower_id: towerId,
        gate_id: gateId,
        weapon_instance_id: weaponInstanceId,
        start_floor: startFloor,
        use_free_ticket: useFreeTicket,
        use_embers_explore: useEmbersExplore,
        equipped_tools: equippedTools
      };
      if (warpToolId) payload.warp_tool_id = warpToolId;
      const res = await hub.apiPost("/api/tower/start", payload, { idempotent: true });
      if (res && res.ok && res.run) {
        this.activeRun = res.run;
        this.lastReportedCheckpoint = Number(res.run.current_checkpoint || 0);
        this._inFlightPromise = null;
      }
      return res;
    },

    async waitPendingCheckpoints() {
      if (this._inFlightPromise) {
        try { await this._inFlightPromise; } catch (_) {}
      }
    },

    async reportCheckpoint(floor) {
      if (!this.activeRun) return null;
      const target = Math.floor(Number(floor || 0));
      if (target <= 0 || target % 5 !== 0) return null;

      // Wait for any already-running checkpoint request to finish first (never drop or race!)
      if (this._inFlightPromise) {
        try { await this._inFlightPromise; } catch (_) {}
      }

      if (!this.activeRun || target <= this.lastReportedCheckpoint) {
        return {
          ok: true,
          already_reported: true,
          floor: this.lastReportedCheckpoint,
          pending_loot: (this.activeRun && this.activeRun.pending_loot) || []
        };
      }

      const runPromise = (async () => {
        let lastRes = null;
        let nextStep = this.lastReportedCheckpoint === 0
          ? (this.activeRun.start_floor === 1 ? 5 : this.activeRun.start_floor + 5)
          : this.lastReportedCheckpoint + 5;

        while (nextStep <= target && this.activeRun) {
          const res = await global.MoaathForgeHub.apiPost("/api/tower/checkpoint", {
            run_id: this.activeRun.run_id,
            floor: nextStep
          }, { idempotent: true });
          lastRes = res;
          if (res && res.ok) {
            this.lastReportedCheckpoint = nextStep;
            this.activeRun.current_checkpoint = nextStep;
            this.activeRun.pending_loot = res.pending_loot || this.activeRun.pending_loot || [];
            nextStep += 5;
          } else {
            break;
          }
        }
        return lastRes;
      })();

      this._inFlightPromise = runPromise;
      try {
        return await runPromise;
      } finally {
        if (this._inFlightPromise === runPromise) {
          this._inFlightPromise = null;
        }
      }
    },

    async useTool(toolInstanceId) {
      if (!this.activeRun) return null;
      await this.waitPendingCheckpoints();
      return global.MoaathForgeHub.apiPost("/api/tower/use-tool", {
        run_id: this.activeRun.run_id,
        tool_instance_id: toolInstanceId
      }, { idempotent: true });
    },

    async extractRun() {
      await this.waitPendingCheckpoints();
      if (!this.activeRun) return null;
      const runId = this.activeRun.run_id;
      const res = await global.MoaathForgeHub.apiPost("/api/tower/extract", {
        run_id: runId
      }, { idempotent: true });
      if (res && res.ok) {
        this.stopHeartbeatLoop();
        this.activeRun = null;
        this.lastReportedCheckpoint = 0;
      }
      return res;
    },

    async failRun() {
      await this.waitPendingCheckpoints();
      if (!this.activeRun) return null;
      const runId = this.activeRun.run_id;
      const res = await global.MoaathForgeHub.apiPost("/api/tower/fail", {
        run_id: runId
      }, { idempotent: true });
      this.stopHeartbeatLoop();
      this.activeRun = null;
      this.lastReportedCheckpoint = 0;
      return res;
    }
  };

  global.MoaathForgeTowerClient = ForgeTowerClient;
})(typeof window !== "undefined" ? window : globalThis);
