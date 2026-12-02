// Moaath Arena — 5 Towers & Extraction Client API v1.6.3
// Uses isolated global MoaathForgeTowerClient so window.MoaathTowerEngine.TowerEngine stays 100% untouched!
(function (global) {
  "use strict";

  const ForgeTowerClient = {
    activeRun: null,
    lastReportedCheckpoint: 0,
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
      }
      return res;
    },

    async reportCheckpoint(floor) {
      if (!this.activeRun) return null;
      const f = Math.floor(Number(floor || 0));
      if (f <= 0 || f % 5 !== 0 || f <= this.lastReportedCheckpoint) return null;
      this.lastReportedCheckpoint = f;
      const res = await global.MoaathForgeHub.apiPost("/api/tower/checkpoint", {
        run_id: this.activeRun.run_id,
        floor: f
      }, { idempotent: true });
      if (res && res.ok) {
        this.activeRun.current_checkpoint = f;
        this.activeRun.pending_loot = res.pending_loot || this.activeRun.pending_loot || [];
      }
      return res;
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
