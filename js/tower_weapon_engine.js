// Moaath Arena — 5 Towers & Extraction Client Engine v1.6.1
(function (global) {
  "use strict";

  const TowerWeaponEngine = {
    activeRun: null,

    getTowers() {
      const live = global.MoaathForgeHub && global.MoaathForgeHub.liveCatalog;
      if (live && live.towers) return Object.values(live.towers);
      return (global.FORGE_CATALOG && global.FORGE_CATALOG.TOWERS) || [];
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
      if (res && res.ok && res.run) this.activeRun = res.run;
      return res;
    },

    async useTool(toolInstanceId) {
      return global.MoaathForgeHub.apiPost("/api/tower/use-tool", {
        run_id: this.activeRun && this.activeRun.run_id,
        tool_instance_id: toolInstanceId
      }, { idempotent: true });
    },

    async extractRun() {
      const res = await global.MoaathForgeHub.apiPost("/api/tower/extract", {
        run_id: this.activeRun && this.activeRun.run_id
      }, { idempotent: true });
      if (res && res.ok) this.activeRun = null;
      return res;
    },

    async failRun() {
      const res = await global.MoaathForgeHub.apiPost("/api/tower/fail", {
        run_id: this.activeRun && this.activeRun.run_id
      }, { idempotent: true });
      this.activeRun = null;
      return res;
    }
  };

  global.MoaathTowerEngine = TowerWeaponEngine;
})(typeof window !== "undefined" ? window : globalThis);
