// Moaath Arena — Forge Workshop UI v1.6.1 (Exact Worker Payload Alignment)
(function (global) {
  "use strict";

  const ForgeWorkshopUI = {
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
      const catalogWeapons = (live && live.weapons)
        ? Object.values(live.weapons)
        : Object.values((global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS) || {});
      const ownedWeapons = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});

      const ownedHtml = ownedWeapons.length ? `
        <div class="ma-hub-card">
          <h3 style="margin:0 0 10px;color:#4ade80;font-size:15px;">أسلحتك المملوكة (${ownedWeapons.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;">
            ${ownedWeapons.map((ow) => {
              const tpl = (live && live.weapons && live.weapons[ow.template_id]) || (global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS[ow.template_id]) || {};
              const name = tpl.ar || tpl.nameAr || ow.template_id;
              const icon = tpl.icon || hub.resolveAssetIcon(ow.template_id);
              return `
                <div style="background:#0b1120;border:1px solid #22c55e;border-radius:10px;padding:8px;text-align:center;">
                  <img src="${icon}" alt="${name}" style="width:56px;height:56px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                  <div style="font-size:12px;font-weight:700;color:#fff;margin-top:4px;">${name} (+${ow.upgrade_level || 0})</div>
                  <div style="font-size:11px;color:#94a3b8;">المتانة: ${ow.durability ?? 100}%</div>
                  <div style="display:flex;gap:4px;margin-top:6px;">
                    <button type="button" class="ma-up-btn" data-inst="${ow.instance_id}" style="flex:1;padding:5px;border:none;border-radius:6px;background:#2563eb;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">تطوير</button>
                    <button type="button" class="ma-rep-btn" data-inst="${ow.instance_id}" style="flex:1;padding:5px;border:none;border-radius:6px;background:#059669;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">إصلاح</button>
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
          <h3 style="margin:0 0 10px;color:#fbbf24;font-size:15px;">مخططات ورشة الحدادة (${catalogWeapons.length} سلاحاً)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;">
            ${catalogWeapons.map((w) => {
              const name = w.ar || w.nameAr || w.id;
              const icon = w.icon || hub.resolveAssetIcon(w.id);
              const cost = w.craftGold !== undefined ? `${w.craftGold} عملة` : (w.basePower ? `قوة ${w.basePower}` : "");
              const isExclusive = w.playerCraftable === false;
              return `
                <div style="background:#0f172a;border:1px solid #334155;border-radius:10px;padding:8px;text-align:center;">
                  <img src="${icon}" alt="${name}" loading="lazy" style="width:70px;height:70px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                  <div style="font-size:12px;font-weight:700;color:#f8fafc;margin-top:6px;">${name}</div>
                  <div style="font-size:11px;color:#94a3b8;">${w.rarity || ""} ${cost ? "| " + cost : ""}</div>
                  <button type="button" data-craft="${w.id}" class="ma-craft-btn" style="width:100%;margin-top:6px;padding:6px;border:none;border-radius:6px;background:${isExclusive ? "#7c3aed" : "#d97706"};color:#fff;font-weight:700;font-size:12px;cursor:pointer;">
                    ${isExclusive ? "عند الحداد (+SS)" : "تصنيع"}
                  </button>
                </div>
              `;
            }).join("")}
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
      host.querySelectorAll(".ma-up-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const res = await this.upgrade(btn.getAttribute("data-inst"), false);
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
