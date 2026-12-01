// Moaath Arena — 5 Towers & Weapon/Tool Authority Client Engine
(function (global) {
  "use strict";
  const TowerWeaponEngine = {
    activeRun: null,
    getTowers() {
      return (global.FORGE_CATALOG && global.FORGE_CATALOG.TOWERS) || [];
    },
    async startRun(towerId, equippedWeaponId) {
      const res = await global.MoaathForgeHub.apiPost("/api/tower/start", { towerId, weaponId: equippedWeaponId });
      if (res && res.ok) this.activeRun = res.run || { towerId, weaponId: equippedWeaponId, floor: 1 };
      return res;
    },
    async useTool(toolId) {
      return global.MoaathForgeHub.apiPost("/api/tower/use-tool", {
        runId: this.activeRun && this.activeRun.runId,
        toolId
      });
    },
    async extractRun() {
      const res = await global.MoaathForgeHub.apiPost("/api/tower/extract", {
        runId: this.activeRun && this.activeRun.runId
      });
      if (res && res.ok) this.activeRun = null;
      return res;
    },
    async failRun(reason = "defeated") {
      const res = await global.MoaathForgeHub.apiPost("/api/tower/fail", {
        runId: this.activeRun && this.activeRun.runId,
        reason
      });
      this.activeRun = null;
      return res;
    }
  };
  global.MoaathTowerEngine = TowerWeaponEngine;
})(typeof window !== "undefined" ? window : globalThis);
