// Moaath Arena — 5 Towers & Extraction Client API v1.7.1
// Uses isolated global MoaathForgeTowerClient (zero collision with window.MoaathTowerEngine.TowerEngine)
(function (global) {
  "use strict";

  const ForgeTowerClient = {
    activeRun: null,
    lastReportedCheckpoint: 0,
    _inFlightFloor: 0,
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

    async startRun({ towerId, gateId = "bronze", weaponInstanceId, startFloor = 1, useFreeTicket = false, equippedTools = [] }) {
      const hub = global.MoaathForgeHub;
      const res = await hub.apiPost("/api/tower/start", {
        tower_id: towerId,
        gate_id: gateId,
        weapon_instance_id: weaponInstanceId,
        start_floor: startFloor,
        use_free_ticket: useFreeTicket,
        equipped_tools: equippedTools
      }, { idempotent: true });
      if (res && res.ok && res.run) {
        this.activeRun = res.run;
        this.lastReportedCheckpoint = Number(res.run.current_checkpoint || 0);
        this._inFlightFloor = 0;
      }
      return res;
    },

    async reportCheckpoint(floor) {
      if (!this.activeRun) return null;
      const target = Math.floor(Number(floor || 0));
      if (target <= 0 || target % 5 !== 0) return null;
      if (target <= this.lastReportedCheckpoint || this._inFlightFloor === target) return null;

      this._inFlightFloor = target;
      let lastRes = null;
      try {
        // Sequential catch-up: report every missing 5-floor step in exact order expected by server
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
            // Only advance checkpoint AFTER server confirmation!
            this.lastReportedCheckpoint = nextStep;
            this.activeRun.current_checkpoint = nextStep;
            this.activeRun.pending_loot = res.pending_loot || this.activeRun.pending_loot || [];
            nextStep += 5;
          } else {
            break;
          }
        }
      } finally {
        this._inFlightFloor = 0;
      }
      return lastRes;
    },

    async useTool(toolInstanceId) {
      if (!this.activeRun) return null;
      return global.MoaathForgeHub.apiPost("/api/tower/use-tool", {
        run_id: this.activeRun.run_id,
        tool_instance_id: toolInstanceId
      }, { idempotent: true });
    },

    async extractRun() {
      if (!this.activeRun) return null;
      const runId = this.activeRun.run_id;
      const res = await global.MoaathForgeHub.apiPost("/api/tower/extract", {
        run_id: runId
      }, { idempotent: true });
      if (res && res.ok) {
        this.activeRun = null;
        this.lastReportedCheckpoint = 0;
      }
      return res;
    },

    async failRun() {
      if (!this.activeRun) return null;
      const runId = this.activeRun.run_id;
      const res = await global.MoaathForgeHub.apiPost("/api/tower/fail", {
        run_id: runId
      }, { idempotent: true });
      this.activeRun = null;
      this.lastReportedCheckpoint = 0;
      return res;
    }
  };

  global.MoaathForgeTowerClient = ForgeTowerClient;
})(typeof window !== "undefined" ? window : globalThis);
