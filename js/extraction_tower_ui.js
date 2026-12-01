// Moaath Arena — Extraction Tower UI (5 Towers)
(function (global) {
  "use strict";
  const ExtractionTowerUI = {
    mount(containerId) {
      const host = document.getElementById(containerId);
      if (!host) return;
      const towers = global.MoaathTowerEngine ? global.MoaathTowerEngine.getTowers() : [];
      host.innerHTML = `
        <div class="ma-panel" dir="rtl">
          <h3 style="margin:0 0 10px;color:#38bdf8;">الأبراج الخمسة — نظام الاستخراج</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;">
            ${towers.map((t) => `
              <div style="background:#0f172a;border:1px solid ${t.mythicExclusive ? "#ef4444" : "#334155"};border-radius:10px;padding:10px;">
                <div style="font-weight:700;color:#f8fafc;">${t.nameAr}</div>
                <div style="font-size:12px;color:#94a3b8;margin:4px 0;">الطوابق: ${t.floors} | القوة: ${t.recommendedPower}+</div>
                <button data-tower="${t.id}" class="ma-tower-start-btn" style="width:100%;margin-top:6px;padding:8px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">
                  دخول البرج
                </button>
              </div>
            `).join("")}
          </div>
        </div>
      `;
      host.querySelectorAll(".ma-tower-start-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const towerId = btn.getAttribute("data-tower");
          const res = await global.MoaathTowerEngine.startRun(towerId, "wpn_iron_blade");
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
        });
      });
    }
  };
  global.MoaathExtractionTowerUI = ExtractionTowerUI;
})(typeof window !== "undefined" ? window : globalThis);
