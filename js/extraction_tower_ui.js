// Moaath Arena — Extraction Tower UI v1.6.1 (5 Towers + Live Weapon & Gate Selection)
(function (global) {
  "use strict";

  const ExtractionTowerUI = {
    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;

      const towers = global.MoaathTowerEngine ? global.MoaathTowerEngine.getTowers() : [];
      const ownedWeapons = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});
      const liveWeapons = (hub.liveCatalog && hub.liveCatalog.weapons) || {};
      const activeRun = global.MoaathTowerEngine && global.MoaathTowerEngine.activeRun;

      const runHtml = activeRun ? `
        <div class="ma-hub-card" style="border-color:#22c55e;">
          <div style="font-weight:800;color:#4ade80;margin-bottom:6px;">⚡ جولة نشطة داخل البرج (${activeRun.tower_id})</div>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">رقم الجولة: ${activeRun.run_id} | البوابة: ${activeRun.gate_id} | الطابق: ${activeRun.current_checkpoint || activeRun.start_floor}</div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="ma-extract-btn" style="flex:1;padding:8px;border:none;border-radius:8px;background:#059669;color:#fff;font-weight:700;cursor:pointer;">استخراج آمن ✓</button>
            <button type="button" id="ma-fail-btn" style="flex:1;padding:8px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">إنهاء الجولة</button>
          </div>
        </div>
      ` : "";

      host.innerHTML = `
        ${runHtml}
        <div class="ma-hub-card">
          <h3 style="margin:0 0 8px;color:#38bdf8;font-size:14px;">إعدادات دخول البرج</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
            <select id="ma-tower-weapon-sel" style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:12px;">
              ${ownedWeapons.length
                ? ownedWeapons.map((ow) => {
                    const tpl = liveWeapons[ow.template_id] || {};
                    const nm = tpl.ar || ow.template_id;
                    return `<option value="${ow.instance_id}">${nm} (+${ow.upgrade_level || 0}) • متانة ${ow.durability ?? 100}%</option>`;
                  }).join("")
                : `<option value="">لا يوجد سلاح جاهز بعد</option>`}
            </select>
            <select id="ma-tower-gate-sel" style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:12px;">
              <option value="bronze">البوابة البرونزية (+0 إلى +3)</option>
              <option value="silver">البوابة الفضية (+4 إلى +6)</option>
              <option value="gold">البوابة الذهبية (+7 إلى +10)</option>
            </select>
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:#fbbf24;cursor:pointer;">
            <input type="checkbox" id="ma-free-ticket-chk" checked style="width:auto;" />
            <span>استخدام تذكرة يومية مجانية (متاحة يومياً للبوابة البرونزية — طابق 1)</span>
          </label>
        </div>

        <div class="ma-panel" dir="rtl">
          <h3 style="margin:0 0 10px;color:#38bdf8;font-size:15px;">الأبراج الخمسة — نظام الاستخراج</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;">
            ${towers.map((t) => {
              const name = t.ar || t.nameAr || t.id;
              const isMythic = t.type === "four_legends" || t.mythicExclusive;
              return `
                <div style="background:#0f172a;border:1px solid ${isMythic ? "#ef4444" : "#334155"};border-radius:10px;padding:10px;">
                  <div style="font-weight:700;color:#f8fafc;font-size:13px;">${name}</div>
                  <div style="font-size:11px;color:#94a3b8;margin:4px 0;">العنصر: ${t.element || "mythic"} | حتى الطابق 500</div>
                  <button type="button" data-tower="${t.id}" class="ma-tower-start-btn" style="width:100%;margin-top:6px;padding:8px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">
                    دخول البرج
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      const exBtn = host.querySelector("#ma-extract-btn");
      if (exBtn) {
        exBtn.addEventListener("click", async () => {
          const res = await global.MoaathTowerEngine.extractRun();
          global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
        });
      }
      const flBtn = host.querySelector("#ma-fail-btn");
      if (flBtn) {
        flBtn.addEventListener("click", async () => {
          const res = await global.MoaathTowerEngine.failRun();
          global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
        });
      }

      host.querySelectorAll(".ma-tower-start-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const towerId = btn.getAttribute("data-tower");
          const weaponInstanceId = (host.querySelector("#ma-tower-weapon-sel") || {}).value || "";
          const gateId = (host.querySelector("#ma-tower-gate-sel") || {}).value || "bronze";
          const useFreeTicket = Boolean((host.querySelector("#ma-free-ticket-chk") || {}).checked);
          const res = await global.MoaathTowerEngine.startRun({
            towerId,
            gateId,
            weaponInstanceId,
            startFloor: 1,
            useFreeTicket
          });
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
