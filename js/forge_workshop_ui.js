// Moaath Arena — Forge Workshop UI (Craft, Upgrade & 6-Hour Pool)
(function (global) {
  "use strict";
  const ForgeWorkshopUI = {
    async craft(recipeId) {
      const res = await global.MoaathForgeHub.apiPost("/api/forge/craft", { itemId: recipeId });
      if (global.MoaathForgeVfxSfx) {
        global.MoaathForgeVfxSfx.playAnvilHit();
        setTimeout(() => {
          res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
        }, 160);
      }
      return res;
    },
    async upgrade(weaponId, useProtectStone = false) {
      return global.MoaathForgeHub.apiPost("/api/forge/upgrade", { weaponId, useProtectStone });
    },
    mount(containerId) {
      const host = document.getElementById(containerId);
      if (!host || !global.FORGE_CATALOG) return;
      const weapons = Object.values(global.FORGE_CATALOG.WEAPONS);
      host.innerHTML = `
        <div class="ma-panel" dir="rtl">
          <h3 style="margin:0 0 10px;color:#fbbf24;">ورشة الحدادة (${weapons.length} سلاحاً)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;">
            ${weapons.map((w) => `
              <div style="background:#0f172a;border:1px solid #334155;border-radius:10px;padding:8px;text-align:center;">
                <img src="${w.icon}" alt="${w.nameAr}" loading="lazy" style="width:72px;height:72px;border-radius:10px;" />
                <div style="font-size:13px;font-weight:700;color:#f8fafc;margin-top:6px;">${w.nameAr}</div>
                <div style="font-size:11px;color:#94a3b8;">${w.rarity} | قوة ${w.basePower}</div>
                <button data-craft="${w.id}" class="ma-craft-btn" style="width:100%;margin-top:6px;padding:6px;border:none;border-radius:6px;background:#d97706;color:#fff;font-weight:700;cursor:pointer;">تصنيع</button>
              </div>
            `).join("")}
          </div>
        </div>
      `;
      host.querySelectorAll(".ma-craft-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-craft");
          const res = await this.craft(id);
          global.dispatchEvent(new CustomEvent("moaath:forge:craft", { detail: res }));
        });
      });
    }
  };
  global.MoaathForgeWorkshopUI = ForgeWorkshopUI;
})(typeof window !== "undefined" ? window : globalThis);
