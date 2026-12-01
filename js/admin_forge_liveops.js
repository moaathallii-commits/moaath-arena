// Moaath Arena — Admin LiveOps & Sandbox Controller v1.6.1
(function (global) {
  "use strict";

  const AdminForgeLiveOps = {
    workerUrl: "https://moaath-arena-forge-worker.moaathallii.workers.dev",

    getBaseUrl(customUrl) {
      return String(customUrl || this.workerUrl).trim().replace(/\/+$/, "");
    },

    async checkHealth(customUrl) {
      const res = await fetch(`${this.getBaseUrl(customUrl)}/api/health`);
      return res.json();
    },

    async callAdmin(path, adminSecret, payload = null, customUrl = null) {
      const method = payload ? "POST" : "GET";
      const headers = { "X-Admin-Secret": String(adminSecret || "").trim() };
      if (payload) headers["Content-Type"] = "application/json";
      const res = await fetch(`${this.getBaseUrl(customUrl)}${path}`, {
        method,
        headers,
        body: payload ? JSON.stringify(payload) : undefined
      });
      return res.json();
    },

    async runSandboxAction(adminSecret, actionPayload, customUrl) {
      return this.callAdmin("/api/admin/test-sandbox", adminSecret, actionPayload, customUrl);
    }
  };

  global.MoaathAdminLiveOps = AdminForgeLiveOps;
})(typeof window !== "undefined" ? window : globalThis);
