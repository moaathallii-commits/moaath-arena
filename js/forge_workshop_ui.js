// Moaath Arena — Forge Workshop UI v1.6.3 (Visual Recipes + Upgrade Aids + Filters)
(function (global) {
  "use strict";

  const RARITY_AR = {
    common: "عادي", uncommon: "غير شائع", rare: "نادر",
    epic: "ملحمي", legendary: "أسطوري", mythic: "خارق"
  };

  const ForgeWorkshopUI = {
    filterCat: "all",
    useProtectStone: false,

    async craft(weaponId) {
      const res = await global.MoaathForgeHub.apiPost("/api/forge/craft", { weapon_id: weaponId }, { idempotent: true });
      if (global.MoaathForgeVfxSfx) {
        global.MoaathForgeVfxSfx.playAnvilHit();
        setTimeout(() => {
          res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
        }, 160);
      }
      return res;
    },

    async upgrade(weaponInstanceId, useProtectStone = false) {
      return global.MoaathForgeHub.apiPost("/api/forge/upgrade", {
        weapon_instance_id: weaponInstanceId,
        use_protect_stone: useProtectStone
      }, { idempotent: true });
    },

    async repair(weaponInstanceId) {
      return global.MoaathForgeHub.apiPost("/api/forge/repair", {
        weapon_instance_id: weaponInstanceId
      }, { idempotent: true });
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;

      const live = hub.liveCatalog;
      const allWeapons = (live && live.weapons)
        ? Object.values(live.weapons)
        : Object.values((global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS) || {});
      const liveMats = (live && live.materials) || {};
      const upTable = (live && live.upgrade_table) || {};
      const myMats = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
      const ownedWeapons = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});

      const getMatQty = (id) => {
        const b = myMats[id] || {};
        return Number(b.standard || 0) + Number(b.low_grade || 0);
      };

      const filteredWeapons = allWeapons.filter((w) => {
        if (this.filterCat === "all") return true;
        if (this.filterCat === "mythic") return w.rarity === "mythic" || w.playerCraftable === false;
        if (this.filterCat === "elemental") return (w.element && w.element !== "none" && w.rarity !== "mythic");
        return !w.element || w.element === "none";
      });

      const protectQty = getMatQty("mat_protect_stone");

      const ownedHtml = ownedWeapons.length ? `
        <div class="ma-hub-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="margin:0;color:#4ade80;font-size:15px;">⚔️ أسلحتك المملوكة (${ownedWeapons.length})</h3>
            <label style="font-size:11px;color:#fde047;display:flex;align-items:center;gap:4px;cursor:pointer;">
              <input type="checkbox" id="ma-protect-chk" ${this.useProtectStone ? "checked" : ""} ${protectQty <= 0 ? "disabled" : ""} style="width:auto;" />
              <span>🛡️ حجر حماية (${protectQty})</span>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:8px;">
            ${ownedWeapons.map((ow) => {
              const tpl = (live && live.weapons && live.weapons[ow.template_id]) || (global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS[ow.template_id]) || {};
              const name = tpl.ar || tpl.nameAr || ow.template_id;
              const icon = hub.resolveAssetIcon(ow.template_id);
              const lvl = Number(ow.upgrade_level || 0);
              const dur = Number(ow.durability ?? 100);
              const durCol = dur >= 60 ? "#22c55e" : (dur >= 30 ? "#f59e0b" : "#ef4444");
              const nextRule = upTable[lvl + 1];
              const pity = Number(ow.pity_stacks || 0);
              const nextInfo = nextRule
                ? `نسبة النجاح: ${Math.min(100, nextRule.baseSuccess + pity * nextRule.pityGain)}% • ${nextRule.costGold} عملة`
                : "أقصى تطوير (+10) ✓";
              return `
                <div style="background:#0b1120;border:1px solid #22c55e;border-radius:11px;padding:9px;text-align:center;">
                  <img src="${icon}" alt="${name}" style="width:56px;height:56px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                  <div style="font-size:12px;font-weight:800;color:#fff;margin-top:4px;">${name} <span style="color:#fde047;">+${lvl}</span></div>
                  <div style="width:100%;height:5px;background:#1e293b;border-radius:999px;overflow:hidden;margin:5px 0 3px;">
                    <div style="width:${dur}%;height:100%;background:${durCol};"></div>
                  </div>
                  <div style="font-size:10px;color:#94a3b8;">المتانة: ${dur}% | ${nextInfo}</div>
                  <div style="display:flex;gap:5px;margin-top:7px;">
                    <button type="button" class="ma-up-btn" data-inst="${ow.instance_id}" style="flex:1;padding:6px;border:none;border-radius:7px;background:#2563eb;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">تطوير</button>
                    <button type="button" class="ma-rep-btn" data-inst="${ow.instance_id}" style="flex:1;padding:6px;border:none;border-radius:7px;background:#059669;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">إصلاح</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      host.innerHTML = `
        ${ownedHtml}
        <div class="ma-panel" dir="rtl">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="margin:0;color:#fbbf24;font-size:15px;">⚒️ مخططات ورشة الحدادة (${filteredWeapons.length})</h3>
          </div>
          <div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:10px;">
            ${[
              ["all", "الكل"],
              ["basic", "أساسية"],
              ["elemental", "عنصرية"],
              ["mythic", "أساطير (+SS)"]
            ].map(([k, lbl]) => `
              <button type="button" class="ma-wpn-flt" data-f="${k}" style="padding:5px 11px;border-radius:999px;border:1px solid ${this.filterCat === k ? "#facc15" : "#334155"};background:${this.filterCat === k ? "rgba(250,204,21,0.18)" : "#0b1120"};color:${this.filterCat === k ? "#fde047" : "#cbd5e1"};font-size:11px;font-weight:800;cursor:pointer;">${lbl}</button>
            `).join("")}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:10px;">
            ${filteredWeapons.map((w) => {
              const name = w.ar || w.nameAr || w.id;
              const icon = hub.resolveAssetIcon(w.id);
              const isExclusive = w.playerCraftable === false;
              const recipe = w.recipe || w.blacksmithRecipe || {};
              const recipeChips = Object.entries(recipe).slice(0, 3).map(([mId, need]) => {
                const have = getMatQty(mId);
                const mName = (liveMats[mId] && liveMats[mId].ar) || mId.replace("mat_", "");
                const ok = have >= need;
                return `<span style="display:inline-block;margin:2px;padding:1px 5px;border-radius:5px;font-size:9.5px;background:#020617;border:1px solid ${ok ? "#22c55e66" : "#ef444466"};color:${ok ? "#86efac" : "#fca5a5"};">${mName}: ${have}/${need}</span>`;
              }).join("");
              const goldStr = w.craftGold !== undefined ? `🪙 ${w.craftGold}` : "";
              return `
                <div style="background:#0f172a;border:1px solid ${isExclusive ? "#a855f7" : "#334155"};border-radius:12px;padding:9px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;">
                  <div>
                    <img src="${icon}" alt="${name}" loading="lazy" style="width:68px;height:68px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                    <div style="font-size:12px;font-weight:800;color:#f8fafc;margin-top:5px;">${name}</div>
                    <div style="font-size:10px;color:#94a3b8;margin-bottom:5px;">${RARITY_AR[w.rarity] || w.rarity || ""} ${goldStr ? "• " + goldStr : ""}</div>
                    <div style="margin-bottom:6px;line-height:1.4;">${recipeChips}</div>
                  </div>
                  <button type="button" data-craft="${w.id}" data-exclusive="${isExclusive ? "1" : "0"}" class="ma-craft-btn" style="width:100%;padding:7px;border:none;border-radius:7px;background:${isExclusive ? "#7c3aed" : "#d97706"};color:#fff;font-weight:800;font-size:12px;cursor:pointer;">
                    ${isExclusive ? "عند الحداد (+SS) ←" : "تصنيع الآن"}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      const pChk = host.querySelector("#ma-protect-chk");
      if (pChk) pChk.addEventListener("change", () => { this.useProtectStone = Boolean(pChk.checked); });

      host.querySelectorAll(".ma-wpn-flt").forEach((b) => {
        b.addEventListener("click", () => {
          this.filterCat = b.getAttribute("data-f");
          this.mount(containerId);
        });
      });

      host.querySelectorAll(".ma-craft-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (btn.getAttribute("data-exclusive") === "1") {
            hub.activeTab = "tools";
            hub.renderTab("tools");
            hub.showToast("أسلحة الأساطير الأربعة تُصقل حصرياً عند الحداد الأسطوري (+SS) بعد إحضار مخطط الطابق 500.");
            return;
          }
          const res = await this.craft(btn.getAttribute("data-craft"));
          global.dispatchEvent(new CustomEvent("moaath:forge:craft", { detail: res }));
        });
      });
      host.querySelectorAll(".ma-up-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const res = await this.upgrade(btn.getAttribute("data-inst"), this.useProtectStone);
          global.dispatchEvent(new CustomEvent("moaath:forge:craft", { detail: res }));
        });
      });
      host.querySelectorAll(".ma-rep-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const res = await this.repair(btn.getAttribute("data-inst"));
          global.dispatchEvent(new CustomEvent("moaath:forge:craft", { detail: res }));
        });
      });
    }
  };

  global.MoaathForgeWorkshopUI = ForgeWorkshopUI;
})(typeof window !== "undefined" ? window : globalThis);
