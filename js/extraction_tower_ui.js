// Moaath Arena — Extraction Tower UI v1.6.3 (Real Gameplay Launch + 6h Pools + Dark RPG Controls)
(function (global) {
  "use strict";

  const TOWER_THEME_MAP = {
    tower_flame_ash:    { label: "🔥 النار والأرض",      border: "#f97316", bg: "linear-gradient(135deg, rgba(154,52,18,0.45), rgba(15,23,42,0.96))" },
    tower_frost_storm:  { label: "❄️ الجليد والبرق",     border: "#38bdf8", bg: "linear-gradient(135deg, rgba(3,105,161,0.45), rgba(15,23,42,0.96))" },
    tower_plague_roots: { label: "🌿 الطبيعة والسم",     border: "#22c55e", bg: "linear-gradient(135deg, rgba(21,128,61,0.45), rgba(15,23,42,0.96))" },
    tower_dawn_eclipse: { label: "☀️ الضوء والظلام",     border: "#eab308", bg: "linear-gradient(135deg, rgba(161,98,7,0.45), rgba(15,23,42,0.96))" },
    tower_four_legends: { label: "👑 الأساطير الأربعة",  border: "#ef4444", bg: "linear-gradient(135deg, rgba(153,27,27,0.55), rgba(15,23,42,0.96))" }
  };

  const GATE_OPTIONS = [
    { id: "bronze", name: "البرونزية", range: "+0 إلى +3", fee: "مجانية / 25", color: "#cd7f32" },
    { id: "silver", name: "الفضية",    range: "+4 إلى +6", fee: "75 عملة",     color: "#cbd5e1" },
    { id: "gold",   name: "الذهبية",   range: "+7 إلى +10", fee: "200 عملة",   color: "#facc15" }
  ];

  function formatCountdown(endsAt) {
    const ms = Math.max(0, Number(endsAt || 0) - Date.now());
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}س ${m}د`;
  }

  const ExtractionTowerUI = {
    selectedWeaponId: "",
    selectedGateId: "bronze",
    useFreeTicket: true,

    launchExtractionGameplay(run, towerMeta) {
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      if (!global.MoaathTowerUI || typeof global.MoaathTowerUI.launch !== "function") {
        hub.showToast("بدأت الجولة على الخادم، لكن محرك البرج غير محمّل في الصفحة.", true);
        return;
      }

      // Close Forge overlay so the player enters the real Tower gameplay immediately!
      hub.close();

      // Hook the core game's TowerEngine._emit once to record 5-floor checkpoints live
      const GameEngineClass = global.MoaathTowerEngine && global.MoaathTowerEngine.TowerEngine;
      if (GameEngineClass && !GameEngineClass.prototype.__forgeExtractionHooked) {
        GameEngineClass.prototype.__forgeExtractionHooked = true;
        const origEmit = GameEngineClass.prototype._emit;
        GameEngineClass.prototype._emit = function (ev, payload) {
          const out = origEmit.apply(this, arguments);
          const fc = global.MoaathForgeTowerClient;
          if ((ev === "bossDecision" || ev === "floorCleared") && fc && fc.activeRun) {
            const fl = Number((payload && payload.floor) || this.floor || 0);
            if (fl >= 5 && fl % 5 === 0) {
              fc.reportCheckpoint(fl).then((cpRes) => {
                if (cpRes && cpRes.ok && cpRes.new_drops && cpRes.new_drops.length && global.ArenaApp && global.ArenaApp.toast) {
                  global.ArenaApp.toast(`🎁 طابق ${fl}: سقطت ${cpRes.new_drops.length} غنيمة معلّقة — انسحب بأمان لحفظها!`);
                }
              }).catch(() => {});
            }
          }
          return out;
        };
      }

      const personaId = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.activeCharacterId) || "buddy";

      global.MoaathTowerUI.launch({
        mode: "record",
        arenaMode: "extraction",
        seed: run.seed,
        sessionId: run.run_id,
        personaId,
        opponentTargetScore: 9999999,
        globalRecordScore: 9999999,
        onComplete: async (summary) => {
          const highestFloor = Number((summary && summary.highestFloor) || 1);
          const cleared = Number((summary && summary.floorsCleared) || 0);
          const reason = String((summary && summary.reason) || "").toLowerCase();
          const retreatedSafely = Boolean(
            (summary && (summary.retreated || summary.safeRetreat)) ||
            reason.includes("retreat") ||
            reason.includes("extract") ||
            (cleared >= 5 && !reason.includes("timeout") && !reason.includes("defeat") && !reason.includes("fail"))
          );

          if (retreatedSafely && highestFloor >= 5 && client.lastReportedCheckpoint < 5) {
            await client.reportCheckpoint(Math.floor(highestFloor / 5) * 5).catch(() => {});
          }

          let finalRes = null;
          if (retreatedSafely && client.lastReportedCheckpoint >= 5) {
            finalRes = await client.extractRun();
          } else {
            finalRes = await client.failRun();
          }

          await hub.syncLiveData();
          if (global.ArenaApp && typeof global.ArenaApp.syncProfile === "function") {
            global.ArenaApp.syncProfile().catch(() => {});
          }

          const extracted = (finalRes && finalRes.extracted_loot) || [];
          const msg = (finalRes && finalRes.status === "extracted")
            ? `✅ استخراج آمن من ${(towerMeta && towerMeta.ar) || "البرج"}! تم حفظ ${extracted.length} غنيمة في حقيبتك.`
            : (finalRes && finalRes.relic_saved_item)
              ? `🛡️ سقطت في البرج لكن «تميمة الناجي» أنقذت لك غنيمة نادرة!`
              : `انتهت جولة ${(towerMeta && towerMeta.ar) || "البرج"} عند الطابق ${highestFloor}.`;

          hub.open("towers");
          hub.showToast(msg, !(finalRes && finalRes.status === "extracted"));
          return { ok: true, won: Boolean(finalRes && finalRes.status === "extracted"), message: msg };
        }
      });
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      if (!host || !hub || !client) return;

      const towers = client.getTowers();
      const ownedWeapons = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});
      const liveWeapons = (hub.liveCatalog && hub.liveCatalog.weapons) || {};
      const releases = (hub.liveCatalog && hub.liveCatalog.catalog_releases && hub.liveCatalog.catalog_releases.towers) || {};
      const isSandbox = Boolean(hub.playerState && hub.playerState.is_sandbox);
      const tickets = (hub.playerState && hub.playerState.daily_tickets) || { used: 0, max: 2, remaining: 2 };
      const activeRun = client.activeRun;
      const pools = (client.poolsData && client.poolsData.pools) || {};
      const fourTreasury = (client.poolsData && client.poolsData.four_legends_treasury) || { pool_amount: 0 };

      if (!this.selectedWeaponId && ownedWeapons.length) {
        this.selectedWeaponId = ownedWeapons[0].instance_id;
      }
      if (tickets.remaining <= 0) {
        this.useFreeTicket = false;
      }

      const activeRunHtml = activeRun ? `
        <div class="ma-hub-card" style="border-color:#22c55e;background:rgba(20,83,45,0.28);">
          <div style="font-weight:800;color:#4ade80;margin-bottom:4px;">⚡ لديك جولة نشطة داخل البرج</div>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">البوابة: ${activeRun.gate_id} | آخر نقطة حفظ: طابق ${activeRun.current_checkpoint || activeRun.start_floor}</div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="ma-resume-btn" style="flex:1;padding:8px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">▶️ متابعة اللعب</button>
            <button type="button" id="ma-extract-btn" style="flex:1;padding:8px;border:none;border-radius:8px;background:#059669;color:#fff;font-weight:700;cursor:pointer;">🛡️ استخراج</button>
            <button type="button" id="ma-fail-btn" style="padding:8px 10px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">إنهاء</button>
          </div>
        </div>
      ` : "";

      host.innerHTML = `
        ${activeRunHtml}
        <div class="ma-hub-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="margin:0;color:#38bdf8;font-size:14px;">⚔️ تجهيز العتاد والبوابة</h3>
            <span style="font-size:11px;padding:3px 8px;border-radius:999px;background:#0b1120;border:1px solid #f59e0b;color:#fde047;">🎫 تذاكر مجانية: ${tickets.remaining}/${tickets.max}</span>
          </div>

          <div style="font-size:11px;color:#94a3b8;margin-bottom:5px;">1. اختر سلاحك المجهّز:</div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;">
            ${ownedWeapons.length ? ownedWeapons.map((ow) => {
              const tpl = liveWeapons[ow.template_id] || {};
              const nm = tpl.ar || ow.template_id;
              const sel = ow.instance_id === this.selectedWeaponId;
              return `
                <button type="button" class="ma-wpn-pick" data-inst="${ow.instance_id}" style="flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;border:1.5px solid ${sel ? "#facc15" : "#334155"};background:${sel ? "rgba(250,204,21,0.14)" : "#0b1120"};color:#fff;cursor:pointer;">
                  <img src="${hub.resolveAssetIcon(ow.template_id)}" style="width:28px;height:28px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                  <div style="text-align:right;">
                    <div style="font-size:11px;font-weight:800;">${nm} (+${ow.upgrade_level || 0})</div>
                    <div style="font-size:10px;color:${(ow.durability ?? 100) < 30 ? "#f87171" : "#4ade80"};">متانة ${ow.durability ?? 100}%</div>
                  </div>
                </button>
              `;
            }).join("") : `<div style="font-size:12px;color:#f87171;">لا يوجد سلاح مملوك بعد.</div>`}
          </div>

          <div style="font-size:11px;color:#94a3b8;margin-bottom:5px;">2. اختر البوابة:</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
            ${GATE_OPTIONS.map((g) => {
              const sel = g.id === this.selectedGateId;
              return `
                <button type="button" class="ma-gate-pick" data-gate="${g.id}" style="padding:7px 4px;border-radius:10px;border:1.5px solid ${sel ? g.color : "#334155"};background:${sel ? "rgba(56,189,248,0.14)" : "#0b1120"};color:#fff;cursor:pointer;text-align:center;">
                  <div style="font-size:12px;font-weight:800;color:${g.color};">${g.name}</div>
                  <div style="font-size:10px;color:#cbd5e1;">${g.range}</div>
                  <div style="font-size:10px;color:#94a3b8;">${g.fee}</div>
                </button>
              `;
            }).join("")}
          </div>

          <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:${tickets.remaining > 0 ? "#fde047" : "#64748b"};cursor:pointer;background:#0b1120;padding:7px 9px;border-radius:8px;border:1px solid #1e293b;">
            <input type="checkbox" id="ma-free-ticket-chk" ${this.useFreeTicket && tickets.remaining > 0 ? "checked" : ""} ${tickets.remaining <= 0 ? "disabled" : ""} style="width:auto;" />
            <span>استخدام تذكرة يومية مجانية (تمنح خامات تدريب للتصنيع فقط — الدخول المدفوع يمنح خامات أصلية قابلة للبيع)</span>
          </label>
        </div>

        <div class="ma-panel" dir="rtl">
          <h3 style="margin:0 0 10px;color:#38bdf8;font-size:15px;">🗼 الأبراج الخمسة — نظام الاستخراج (حتى الطابق 500)</h3>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${towers.map((t) => {
              const theme = TOWER_THEME_MAP[t.id] || { label: "⚡ برج عنصري", border: "#38bdf8", bg: "#0f172a" };
              const name = t.ar || t.nameAr || t.id;
              const liveStatus = (releases[t.id] && releases[t.id].status) || t.defaultStatus || "available";
              const isLocked = liveStatus !== "available" && !isSandbox;
              const isFour = t.type === "four_legends";
              const poolInfo = pools[t.id];
              const poolBadge = isFour
                ? `👑 خزينة الأساطير: ${Number(fourTreasury.pool_amount || 0).toLocaleString()} عملة`
                : poolInfo
                  ? `💎 وعاء 6 ساعات: ${Number(poolInfo.remaining_loot_pool || 0).toLocaleString()} عملة • ⏳ ${formatCountdown(poolInfo.window_ends_at)}`
                  : "💎 وعاء الغنائم يتجدّد كل 6 ساعات";
              return `
                <div style="background:${theme.bg};border:1.5px solid ${isLocked ? "#334155" : theme.border};border-radius:14px;padding:12px;opacity:${isLocked ? "0.72" : "1"};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <div style="font-weight:900;color:#f8fafc;font-size:14px;">${name}</div>
                    <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.85);border:1px solid ${theme.border};color:#f8fafc;">${theme.label}</span>
                  </div>
                  <div style="font-size:11px;color:#cbd5e1;margin:6px 0;">${poolBadge}</div>
                  ${isLocked
                    ? `<div style="padding:8px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px dashed #64748b;color:#94a3b8;font-size:12px;font-weight:700;text-align:center;">🔒 يُفتح في الموسم القادم</div>`
                    : `<button type="button" data-tower="${t.id}" class="ma-tower-start-btn" style="width:100%;margin-top:4px;padding:9px;border:none;border-radius:9px;background:linear-gradient(135deg, ${theme.border}, #1d4ed8);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">⚔️ دخول ${name} واللعب الآن</button>`}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      host.querySelectorAll(".ma-wpn-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.selectedWeaponId = b.getAttribute("data-inst");
          this.mount(containerId);
        });
      });
      host.querySelectorAll(".ma-gate-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.selectedGateId = b.getAttribute("data-gate");
          if (this.selectedGateId !== "bronze") this.useFreeTicket = false;
          this.mount(containerId);
        });
      });
      const freeChk = host.querySelector("#ma-free-ticket-chk");
      if (freeChk) {
        freeChk.addEventListener("change", () => {
          this.useFreeTicket = Boolean(freeChk.checked);
          if (this.useFreeTicket) this.selectedGateId = "bronze";
          this.mount(containerId);
        });
      }

      const resBtn = host.querySelector("#ma-resume-btn");
      if (resBtn && activeRun) {
        resBtn.addEventListener("click", () => {
          const tMeta = towers.find((x) => x.id === activeRun.tower_id);
          this.launchExtractionGameplay(activeRun, tMeta);
        });
      }
      const exBtn = host.querySelector("#ma-extract-btn");
      if (exBtn) {
        exBtn.addEventListener("click", async () => {
          const res = await client.extractRun();
          global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
        });
      }
      const flBtn = host.querySelector("#ma-fail-btn");
      if (flBtn) {
        flBtn.addEventListener("click", async () => {
          const res = await client.failRun();
          global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
        });
      }

      host.querySelectorAll(".ma-tower-start-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const towerId = btn.getAttribute("data-tower");
          const tMeta = towers.find((x) => x.id === towerId);
          btn.disabled = true;
          btn.textContent = "⏳ جاري فتح بوابة البرج...";
          const res = await client.startRun({
            towerId,
            gateId: this.selectedGateId,
            weaponInstanceId: this.selectedWeaponId,
            startFloor: 1,
            useFreeTicket: this.useFreeTicket && this.selectedGateId === "bronze"
          });
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          if (res && res.ok && res.run) {
            await hub.syncLiveData();
            this.launchExtractionGameplay(res.run, tMeta);
          } else {
            btn.disabled = false;
            btn.textContent = `⚔️ دخول ${(tMeta && tMeta.ar) || "البرج"} واللعب الآن`;
            global.dispatchEvent(new CustomEvent("moaath:tower:result", { detail: res }));
          }
        });
      });

      if (!client.poolsData) {
        client.fetchPools().then((pRes) => {
          if (pRes && pRes.ok && hub.activeTab === "towers") this.mount(containerId);
        });
      }
    }
  };

  global.MoaathExtractionTowerUI = ExtractionTowerUI;
})(typeof window !== "undefined" ? window : globalThis);
