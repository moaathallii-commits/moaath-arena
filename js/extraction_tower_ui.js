// Moaath Arena — Extraction Tower UI v1.7.2 (Supreme Guardian Blocked in Extraction + Race-Free Safe Extract)
(function (global) {
  "use strict";

  const TOWER_THEME_MAP = {
    tower_flame_ash:    { label: "🔥 النار والأرض",      border: "#f97316", bg: "linear-gradient(135deg, rgba(154,52,18,0.45), rgba(15,23,42,0.96))", summit: "نصل البركان الخارق" },
    tower_frost_storm:  { label: "❄️ الجليد والبرق",     border: "#38bdf8", bg: "linear-gradient(135deg, rgba(3,105,161,0.45), rgba(15,23,42,0.96))", summit: "قلب الصقيع الأسطوري" },
    tower_plague_roots: { label: "🌿 الطبيعة والسم",     border: "#22c55e", bg: "linear-gradient(135deg, rgba(21,128,61,0.45), rgba(15,23,42,0.96))", summit: "جذر العالم الخارق" },
    tower_dawn_eclipse: { label: "☀️ الضوء والظلام",     border: "#eab308", bg: "linear-gradient(135deg, rgba(161,98,7,0.45), rgba(15,23,42,0.96))",  summit: "فجر السماء الأسطوري" },
    tower_four_legends: { label: "👑 الأساطير الأربعة",  border: "#ef4444", bg: "linear-gradient(135deg, rgba(153,27,27,0.55), rgba(15,23,42,0.96))", summit: "خزينة الأساطير التراكمية" }
  };

  const GATE_OPTIONS = [
    { id: "bronze", name: "البرونزية", range: "+0 إلى +3", fee: "مجانية / 25", color: "#cd7f32", drops: ["mat_scrap", "mat_steel", "mat_boss_shard"] },
    { id: "silver", name: "الفضية",    range: "+4 إلى +6", fee: "75 عملة",     color: "#cbd5e1", drops: ["mat_steel", "mat_boss_shard", "mat_energy_core", "mat_protect_stone"] },
    { id: "gold",   name: "الذهبية",   range: "+7 إلى +10", fee: "200 عملة",   color: "#facc15", drops: ["mat_boss_shard", "mat_energy_core", "mat_protect_stone", "mat_blueprint"] }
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
    selectedToolIds: [],
    useFreeTicket: true,
    _combatState: null,
    _recordSanitizerTimer: null,
    _retreatClickHandler: null,
    _guardianGuardInstalled: false,
    _savedWeeklyRivals: null,
    _savedArenaRecordObj: null,

    _installSupremeGuardianShieldOnce() {
      if (this._guardianGuardInstalled) return;
      this._guardianGuardInstalled = true;

      // 1) Guard ArenaGuardian38 (index.html v38 overlay)
      if (global.ArenaGuardian38 && typeof global.ArenaGuardian38.awakenIfReached === "function" && !global.ArenaGuardian38.__extractionGuarded) {
        global.ArenaGuardian38.__extractionGuarded = true;
        const origAwaken = global.ArenaGuardian38.awakenIfReached.bind(global.ArenaGuardian38);
        global.ArenaGuardian38.awakenIfReached = function (...args) {
          if (global.__MOAATH_EXTRACTION_ACTIVE__) return;
          return origAwaken(...args);
        };
      }

      // 2) Guard ALL Supreme / Ceiling Guardian methods & events on TowerEngine.prototype
      const GameEngineClass = global.MoaathTowerEngine && global.MoaathTowerEngine.TowerEngine;
      if (GameEngineClass && GameEngineClass.prototype) {
        const proto = GameEngineClass.prototype;

        // Neutralize any prototype method related to Supreme / Ceiling Guardian ONLY while extraction is active
        Object.getOwnPropertyNames(proto).forEach((propName) => {
          if (propName === "constructor" || propName === "_emit") return;
          if (!/supreme|ceiling|guardian/i.test(propName)) return;
          const fn = proto[propName];
          if (typeof fn !== "function" || fn.__extractionGuarded) return;
          const wrapped = function (...args) {
            if (global.__MOAATH_EXTRACTION_ACTIVE__) return false;
            return fn.apply(this, args);
          };
          wrapped.__extractionGuarded = true;
          proto[propName] = wrapped;
        });

        // Wrap _emit once to BOTH suppress supreme/ceiling events AND track extraction milestones
        if (!proto.__forgeExtractionHookedV172) {
          proto.__forgeExtractionHookedV172 = true;
          const origEmit = proto._emit;
          proto._emit = function (ev, payload) {
            if (global.__MOAATH_EXTRACTION_ACTIVE__) {
              // Block Supreme / Ceiling Guardian events from ever pausing or spawning in Extraction Towers
              if (/supreme|ceiling|guardian/i.test(String(ev || ""))) {
                return;
              }
              // Keep record thresholds unreachable on the live engine instance
              if (this.opponentTargetScore !== undefined) this.opponentTargetScore = 999999999;
              if (this.globalRecordScore !== undefined) this.globalRecordScore = 999999999;
              if (this.targetScore !== undefined) this.targetScore = 999999999;
              if (this.nemesisBoss) this.nemesisBoss = null;
              if (this.supremeConfig) this.supremeConfig = { enabled: false, active: false, triggerScore: 999999999, hp: 0 };
            }

            const out = origEmit.apply(this, arguments);

            const fc = global.MoaathForgeTowerClient;
            const ui = global.MoaathExtractionTowerUI;
            if (global.__MOAATH_EXTRACTION_ACTIVE__ && fc && fc.activeRun && ui && ui._combatState) {
              const fl = Number((payload && payload.floor) || this.floor || ui._combatState.currentFloor || 1);
              if (fl !== ui._combatState.currentFloor) {
                ui._combatState.currentFloor = fl;
                ui._renderCombatHud();
              }

              // Track defeated 5-floor bosses accurately (both on bossDecision and on advancing past 5, 10, 15...)
              let completedMilestone = 0;
              if (ev === "bossDecision" && fl >= 5) {
                completedMilestone = Math.floor(fl / 5) * 5;
              } else if (fl > 5) {
                completedMilestone = Math.floor((fl - 1) / 5) * 5;
              }

              if (completedMilestone > ui._combatState.highestDefeatedBossFloor) {
                ui._combatState.highestDefeatedBossFloor = completedMilestone;
              }

              if (completedMilestone >= 5 && completedMilestone > fc.lastReportedCheckpoint) {
                fc.reportCheckpoint(completedMilestone).then((cpRes) => {
                  if (cpRes && cpRes.ok && !cpRes.already_reported) {
                    if (cpRes.durability_lost && ui._combatState) {
                      ui._combatState.durability = Math.max(0, ui._combatState.durability - Number(cpRes.durability_lost));
                    }
                    if (ui._combatState) ui._renderCombatHud();
                    if (cpRes.new_drops && cpRes.new_drops.length && global.__MOAATH_EXTRACTION_ACTIVE__) {
                      const dropNames = cpRes.new_drops.map((d) => `${global.MoaathForgeHub.getItemNameAr(d.item_id)} ×${d.qty}`).join(" • ");
                      global.MoaathForgeHub.showToast(`🎁 طابق ${completedMilestone}: ${dropNames} — اضغط «الانسحاب الآمن» لحفظها!`);
                    }
                  }
                }).catch(() => {});
              }
            }
            return out;
          };
        }
      }
    },

    _removeCombatHud() {
      global.__MOAATH_EXTRACTION_ACTIVE__ = false;
      document.body.classList.remove("ma-in-extraction-mode");
      clearInterval(this._recordSanitizerTimer);
      this._recordSanitizerTimer = null;
      if (this._retreatClickHandler) {
        document.removeEventListener("click", this._retreatClickHandler, true);
        this._retreatClickHandler = null;
      }
      // Restore temporarily masked record/weekly globals cleanly
      if (this._savedWeeklyRivals !== null) {
        global.__WEEKLY_RIVALS_90__ = this._savedWeeklyRivals;
        this._savedWeeklyRivals = null;
      }
      if (this._savedArenaRecordObj !== null && global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.records) {
        global.ArenaApp.profile.records.tower_match = this._savedArenaRecordObj;
        this._savedArenaRecordObj = null;
      }
      const hud = document.getElementById("ma-extraction-hud");
      if (hud) hud.remove();
      this._combatState = null;
    },

    _sanitizeExtractionOverlayDom() {
      const overlay = document.getElementById("moaathTowerOverlay");
      if (!overlay) return;
      overlay.querySelectorAll("div, span, p").forEach((el) => {
        if (el.closest && el.closest("#ma-extraction-hud")) return;
        const txt = (el.textContent || "").trim();
        if (!txt || txt.length > 90) return;
        if (
          txt.includes("الرقم القياسي") ||
          txt.includes("999,999") ||
          txt.includes("999999") ||
          (txt.startsWith("⚔️") && txt.includes("متبق"))
        ) {
          if (el.children && el.children.length <= 3) {
            el.style.display = "none";
          }
        }
      });

      // Fallback DOM guard: if any external module ever renders a Supreme Guardian modal in Extraction Mode, remove it immediately
      document.querySelectorAll("#supremeGuardianOverlay38, #supremeGuardianHud38, [id*='supremeModal'], [id*='SupremeModal']").forEach((el) => {
        el.remove();
      });
    },

    _renderCombatHud() {
      const cs = this._combatState;
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      if (!cs || !hub || !client || !client.activeRun) return;

      let hud = document.getElementById("ma-extraction-hud");
      if (!hud) {
        hud = document.createElement("div");
        hud.id = "ma-extraction-hud";
        hud.style.cssText = [
          "position:fixed;left:6px;right:6px;bottom:4px;z-index:2150005;",
          "background:rgba(8,14,28,0.95);border:1.5px solid #f59e0b;border-radius:12px;",
          "padding:5px 9px;color:#f8fafc;direction:rtl;font-family:system-ui,sans-serif;",
          "box-shadow:0 6px 22px rgba(0,0,0,0.85);backdrop-filter:blur(6px);"
        ].join("");
        document.body.appendChild(hud);
      }

      const pending = (client.activeRun.pending_loot || []);
      const matsMap = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const pendingVal = pending.reduce((sum, d) => sum + Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 10) * Number(d.qty || 1), 0);
      const curFl = Number(cs.currentFloor || client.activeRun.start_floor || 1);
      const nextCheckpoint = Math.max(5, Math.ceil(curFl / 5) * 5);
      const floorsLeft = Math.max(0, nextCheckpoint - curFl);
      const hasLoot = pending.length > 0;
      const bossBeaten = Number(cs.highestDefeatedBossFloor || 0) >= 5;

      const statusLine = hasLoot
        ? `<div style="font-size:10px;color:#4ade80;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">✅ غنائم معلّقة: ${pending.length} عنصر (~${pendingVal} عملة) • اضغط «انسحاب» لحفظها!</div>`
        : bossBeaten
          ? `<div style="font-size:10px;color:#38bdf8;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">⏳ جاري تأمين غنائم الطابق ${cs.highestDefeatedBossFloor}... يمكنك الانسحاب بأمان أو الصعود!</div>`
          : `<div style="font-size:10px;color:#fde047;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎯 طابق ${curFl} • اهزم زعيم الطابق ${nextCheckpoint} (${floorsLeft > 0 ? `بقي ${floorsLeft}` : "الآن!"}) للحصول على الغنائم</div>`;

      const toolsHtml = cs.tools && cs.tools.length ? `
        <div style="display:flex;gap:4px;margin-top:4px;overflow-x:auto;">
          ${cs.tools.map((t) => {
            const left = Number(t.uses_remaining || 0);
            return `
              <button type="button" class="ma-live-tool-btn" data-inst="${t.instance_id}" ${left <= 0 ? "disabled" : ""} style="flex:1;min-width:86px;display:flex;align-items:center;justify-content:center;gap:4px;padding:4px 6px;border-radius:7px;border:1px solid ${left > 0 ? "#38bdf8" : "#334155"};background:${left > 0 ? "#0f172a" : "#020617"};color:${left > 0 ? "#e0f2fe" : "#64748b"};font-size:10px;font-weight:800;cursor:pointer;">
                <img src="${hub.resolveAssetIcon(t.template_id)}" style="width:16px;height:16px;object-fit:contain;" />
                <span>${hub.getItemNameAr(t.template_id).split(" ")[0]} (${left})</span>
              </button>
            `;
          }).join("")}
        </div>
      ` : "";

      hud.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px;">
          <div style="display:flex;align-items:center;gap:5px;min-width:0;">
            <img src="${hub.resolveAssetIcon(cs.weaponTemplateId)}" style="width:18px;height:18px;object-fit:contain;flex-shrink:0;" />
            <span style="font-size:11px;font-weight:900;color:#fbbf24;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${cs.towerName}</span>
          </div>
          <span style="font-size:10.5px;color:${cs.durability < 30 ? "#f87171" : "#86efac"};font-weight:800;white-space:nowrap;">⚔️ +${cs.weaponLvl} • متانة ${cs.durability}%</span>
        </div>
        ${statusLine}
        ${toolsHtml}
      `;

      hud.querySelectorAll(".ma-live-tool-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const tInst = btn.getAttribute("data-inst");
          btn.disabled = true;
          const res = await client.useTool(tInst);
          if (res && res.ok) {
            const usedObj = cs.tools.find((x) => x.instance_id === tInst);
            if (usedObj) usedObj.uses_remaining = Math.max(0, Number(usedObj.uses_remaining || 1) - 1);
            if (res.effect && res.effect.new_durability !== undefined) {
              cs.durability = Number(res.effect.new_durability);
              hub.showToast(`🔧 زيت الصيانة: ارتفعت متانة سلاحك إلى ${cs.durability}%!`);
            } else if (res.status === "extracted") {
              this._removeCombatHud();
              const ov = document.getElementById("moaathTowerOverlay");
              if (ov) ov.style.display = "none";
              await hub.syncLiveData();
              hub.open("towers");
              this.showExtractionSummaryModal({
                extracted: true,
                towerName: cs.towerName,
                highestFloor: curFl,
                loot: res.extracted_loot || [],
                viaInstantKey: true
              });
              return;
            } else {
              hub.showToast("✨ تم تفعيل الأداة التكتيكية بنجاح!");
            }
            this._renderCombatHud();
          } else {
            hub.showToast((res && res.messageAr) || "تعذّر تفعيل الأداة.", true);
            this._renderCombatHud();
          }
        });
      });
    },

    showExtractionSummaryModal({ extracted, towerName, highestFloor, loot = [], relicSaved = null, viaInstantKey = false, earlyExit = false, timedOut = false }) {
      const hub = global.MoaathForgeHub;
      const matsMap = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const totalVal = loot.reduce((s, d) => {
        if (d.quality === "low_grade") return s;
        return s + Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0) * Number(d.qty || 1);
      }, 0);

      const title = extracted
        ? (viaInstantKey ? "🗝️ استخراج فوري ناجح!" : "🏆 استخراج آمن ناجح!")
        : (earlyExit ? "⚠️ خروج مبكر قبل محطة الغنائم" : (timedOut ? "⏳ انتهى الوقت وسقطت في البرج" : "💀 سقطت داخل البرج"));
      const accent = extracted ? "#22c55e" : (earlyExit ? "#f59e0b" : "#ef4444");

      let bodyHtml = "";
      if (loot.length > 0) {
        bodyHtml = `
          <div style="margin:10px 0;">
            <div style="font-size:12px;font-weight:800;color:#fde047;margin-bottom:6px;">🎁 الغنائم المحفوظة في حقيبتك (${loot.length}):</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(115px,1fr));gap:6px;">
              ${loot.map((d) => {
                const isStd = d.quality !== "low_grade";
                const refP = Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0);
                return `
                  <div style="background:#0b1120;border:1px solid ${isStd ? "#f59e0b" : "#475569"};border-radius:9px;padding:7px;text-align:center;">
                    <img src="${hub.resolveAssetIcon(d.item_id)}" style="width:44px;height:44px;object-fit:contain;" />
                    <div style="font-size:11px;font-weight:800;color:#fff;">${hub.getItemNameAr(d.item_id)} ×${d.qty}</div>
                    <div style="font-size:9.5px;color:${isStd ? "#86efac" : "#94a3b8"};">${isStd ? `✦ أصلي (${refP * d.qty} عملة)` : "⚒️ تذكرة (للتصنيع)"}</div>
                  </div>
                `;
              }).join("")}
            </div>
            ${totalVal > 0 ? `<div style="margin-top:8px;padding:7px;border-radius:8px;background:rgba(34,197,94,0.16);border:1px solid #22c55e;color:#86efac;font-size:12px;font-weight:800;text-align:center;">💰 إجمالي قيمة الغنائم الأصلية عند الحداد: ${totalVal.toLocaleString()} عملة</div>` : ""}
          </div>
        `;
      } else if (extracted) {
        bodyHtml = `
          <div style="margin:10px 0;padding:10px;border-radius:10px;background:#0b1120;border:1px solid #22c55e66;font-size:12px;color:#cbd5e1;line-height:1.6;">
            خرجت بأمان من <b>${towerName}</b> عند الطابق <b>${highestFloor}</b>.
          </div>
        `;
      } else {
        bodyHtml = `
          <div style="margin:10px 0;padding:10px;border-radius:10px;background:#0b1120;border:1px solid #334155;font-size:12px;color:#cbd5e1;line-height:1.6;">
            ${earlyExit
              ? `انسحبت عند <b>الطابق ${highestFloor}</b> قبل هزيمة زعيم <b>الطابق 5</b>، لذلك أُغلقت الجولة بدون غنائم. اهزم زعيم الطابق 5 ثم اضغط «الانسحاب الآمن» لحفظ غنائمك!`
              : (timedOut
                ? `انتهى مؤقت المعركة عند <b>الطابق ${highestFloor}</b> قبل الانسحاب الآمن، فاحترقت الغنائم غير المستخرجة.`
                : `أُغلقت الجولة عند <b>الطابق ${highestFloor}</b> واحترقت الغنائم غير المستخرجة.`)}
            ${relicSaved ? `<div style="margin-top:6px;color:#fde047;font-weight:800;">🛡️ أنقذت «تميمة الناجي» لك: ${hub.getItemNameAr(relicSaved.item_id)} ×${relicSaved.qty}!</div>` : ""}
          </div>
        `;
      }

      const card = hub.showModal(`
        <div style="text-align:center;margin-bottom:8px;">
          <div style="font-size:16px;font-weight:900;color:${accent};">${title}</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${towerName} • أعلى طابق: ${highestFloor}</div>
        </div>
        ${bodyHtml}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">
          <button type="button" id="ma-rep-go-towers" style="padding:10px;border:none;border-radius:9px;background:#2563eb;color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;">🗼 العودة للأبراج</button>
          <button type="button" id="ma-rep-go-forge" style="padding:10px;border:none;border-radius:9px;background:#d97706;color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;">⚒️ ورشة الحدادة</button>
        </div>
      `);

      card.querySelector("#ma-rep-go-towers").addEventListener("click", () => hub.closeModal());
      card.querySelector("#ma-rep-go-forge").addEventListener("click", () => {
        hub.closeModal();
        hub.activeTab = "forge";
        hub.renderTab("forge");
      });
    },

    launchExtractionGameplay(run, towerMeta) {
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      if (!global.MoaathTowerUI || typeof global.MoaathTowerUI.launch !== "function") {
        hub.showToast("بدأت الجولة على الخادم، لكن محرك البرج غير محمّل في الصفحة.", true);
        return;
      }

      hub.close();
      hub.closeModal();

      // Activate Extraction Mode Shield BEFORE launching TowerUI so Supreme Guardian CANNOT trigger!
      global.__MOAATH_EXTRACTION_ACTIVE__ = true;
      this._installSupremeGuardianShieldOnce();

      if (global.ArenaGuardian38 && typeof global.ArenaGuardian38.resetForSession === "function") {
        global.ArenaGuardian38.resetForSession(null);
      }

      // Temporarily isolate Extraction run from Weekly Rivals ("Alaa") & Record-Breaker threshold ("50")
      this._savedWeeklyRivals = Array.isArray(global.__WEEKLY_RIVALS_90__) ? global.__WEEKLY_RIVALS_90__.slice() : [];
      global.__WEEKLY_RIVALS_90__ = [];
      if (global.ArenaApp) {
        global.ArenaApp._activeArenaMode85 = "extraction";
        if (global.ArenaApp.profile && global.ArenaApp.profile.records && global.ArenaApp.profile.records.tower_match) {
          this._savedArenaRecordObj = global.ArenaApp.profile.records.tower_match;
          global.ArenaApp.profile.records.tower_match = Object.assign({}, this._savedArenaRecordObj, {
            currentRecord: 999999999,
            holderPhone: ""
          });
        }
      }

      const ownedWeapons = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {};
      const wpnInst = ownedWeapons[run.weapon_instance_id] || {};
      const ownedTools = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.tools) || {};
      const equippedToolsObjs = (run.equipped_tools || [])
        .map((id) => ownedTools[id])
        .filter((t) => t && Number(t.uses_remaining || 0) > 0)
        .map((t) => Object.assign({}, t));

      this._combatState = {
        towerName: (towerMeta && towerMeta.ar) || run.tower_id,
        weaponTemplateId: run.weapon_template_id,
        weaponName: hub.getItemNameAr(run.weapon_template_id),
        weaponLvl: Number(wpnInst.upgrade_level || 0),
        durability: Number(wpnInst.durability ?? 100),
        currentFloor: Number(run.start_floor || 1),
        highestDefeatedBossFloor: Number(run.current_checkpoint || 0),
        userClickedRetreat: false,
        tools: equippedToolsObjs
      };

      this._retreatClickHandler = (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
        if (!btn) return;
        const txt = (btn.textContent || "").trim();
        if (txt.includes("انسحاب") || txt.includes("الانسحاب الآمن")) {
          if (this._combatState) this._combatState.userClickedRetreat = true;
        }
      };
      document.addEventListener("click", this._retreatClickHandler, true);

      document.body.classList.add("ma-in-extraction-mode");
      this._renderCombatHud();
      clearInterval(this._recordSanitizerTimer);
      this._recordSanitizerTimer = setInterval(() => this._sanitizeExtractionOverlayDom(), 250);

      const personaId = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.activeCharacterId) || "buddy";

      global.MoaathTowerUI.launch({
        mode: "record",
        arenaMode: "extraction",
        seed: run.seed,
        sessionId: run.run_id,
        personaId,
        nemesisBoss: null,
        opponentTargetScore: 999999999,
        globalRecordScore: 999999999,
        supremeConfig: { enabled: false, active: false, hp: 0, triggerScore: 999999999 },
        onComplete: async (summary) => {
          const clickedRetreat = Boolean(this._combatState && this._combatState.userClickedRetreat);
          const trackedFloor = Number((this._combatState && this._combatState.currentFloor) || 1);
          const defeatedBossFl = Number((this._combatState && this._combatState.highestDefeatedBossFloor) || 0);
          this._removeCombatHud();

          const ov = document.getElementById("moaathTowerOverlay");
          if (ov) ov.style.display = "none";
          const legacyRes = document.getElementById("resultOverlay");
          if (legacyRes) legacyRes.classList.add("hidden");

          if (!client.activeRun) {
            return { ok: true, won: true, message: "تم الاستخراج الفوري بنجاح!" };
          }

          hub.showToast("⏳ جاري تأمين واستخراج غنائمك من الخادم...");

          const highestFloor = Math.max(Number((summary && summary.highestFloor) || 1), trackedFloor);
          const floorsCleared = Number((summary && summary.floorsCleared) || 0);
          const bossesDefeated = Number((summary && summary.bossesDefeated) || 0);
          const reason = String((summary && summary.reason) || "").toLowerCase();
          const timedOut = Boolean(
            reason.includes("time") ||
            (summary && summary.timeLeftSec !== undefined && Number(summary.timeLeftSec) <= 0 && !clickedRetreat)
          );
          const defeated = Boolean(reason.includes("defeat") || reason.includes("fail") || reason.includes("loss") || timedOut);
          const retreatedSafely = Boolean(
            !defeated &&
            (clickedRetreat || (summary && (summary.retreated || summary.safeRetreat)) || reason.includes("retreat") || reason.includes("extract"))
          );

          // Wait for any in-flight checkpoint call from Floor 5/10/... FIRST!
          await client.waitPendingCheckpoints();

          // Determine highest 5-floor milestone cleared (including retreating directly on Floor 5 Boss modal!)
          const clearedMilestone = Math.max(
            Math.floor(Math.max(floorsCleared, highestFloor - 1) / 5) * 5,
            defeatedBossFl,
            bossesDefeated * 5
          );

          if (retreatedSafely && clearedMilestone >= 5 && client.lastReportedCheckpoint < clearedMilestone) {
            await client.reportCheckpoint(clearedMilestone).catch(() => {});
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

          const isExtracted = Boolean(finalRes && finalRes.status === "extracted");
          hub.open("towers");
          this.showExtractionSummaryModal({
            extracted: isExtracted,
            towerName: (towerMeta && towerMeta.ar) || "البرج",
            highestFloor,
            loot: (finalRes && finalRes.extracted_loot) || [],
            relicSaved: (finalRes && finalRes.relic_saved_item) || null,
            earlyExit: !isExtracted && retreatedSafely && clearedMilestone < 5,
            timedOut: !isExtracted && timedOut
          });

          return { ok: true, won: isExtracted, message: isExtracted ? "استخراج ناجح" : "انتهت الجولة" };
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
      const ownedTools = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.tools) || {})
        .filter((t) => {
          const meta = hub.liveCatalog && hub.liveCatalog.limited_tools && hub.liveCatalog.limited_tools[t.template_id];
          return Number(t.uses_remaining || 0) > 0 && (!meta || meta.usableIn === "tower_run");
        });
      const liveWeapons = (hub.liveCatalog && hub.liveCatalog.weapons) || {};
      const liveMats = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const releases = (hub.liveCatalog && hub.liveCatalog.catalog_releases && hub.liveCatalog.catalog_releases.towers) || {};
      const isSandbox = Boolean(hub.playerState && hub.playerState.is_sandbox);
      const tickets = (hub.playerState && hub.playerState.daily_tickets) || { used: 0, max: 2, remaining: 2 };
      const activeRun = client.activeRun;
      const pools = (client.poolsData && client.poolsData.pools) || {};
      const fourTreasury = (client.poolsData && client.poolsData.four_legends_treasury) || { pool_amount: 0 };

      if (!this.selectedWeaponId && ownedWeapons.length) {
        this.selectedWeaponId = ownedWeapons[0].instance_id;
      }
      if (tickets.remaining <= 0) this.useFreeTicket = false;
      this.selectedToolIds = this.selectedToolIds.filter((id) => ownedTools.some((t) => t.instance_id === id));

      const activeGateObj = GATE_OPTIONS.find((g) => g.id === this.selectedGateId) || GATE_OPTIONS[0];
      const lootPreviewChips = activeGateObj.drops.map((mId) => {
        const m = liveMats[mId] || {};
        return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:8px;background:rgba(2,6,23,0.75);border:1px solid #334155;font-size:10.5px;color:#e2e8f0;">
          <img src="${hub.resolveAssetIcon(mId)}" style="width:18px;height:18px;object-fit:contain;" />
          <span>${m.ar || mId}</span>
          <b style="color:#fde047;">🪙${m.refPrice || 0}</b>
        </span>`;
      }).join("");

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

      const toolsBeltHtml = ownedTools.length ? `
        <div style="margin-top:8px;">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:4px;">3. حزام الأدوات التكتيكية للقتال (اختر حتى 3 أدوات):</div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;">
            ${ownedTools.map((t) => {
              const sel = this.selectedToolIds.includes(t.instance_id);
              return `
                <button type="button" class="ma-tool-pick" data-inst="${t.instance_id}" style="flex:0 0 auto;display:flex;align-items:center;gap:5px;padding:5px 9px;border-radius:9px;border:1.5px solid ${sel ? "#38bdf8" : "#334155"};background:${sel ? "rgba(56,189,248,0.16)" : "#0b1120"};color:#fff;font-size:11px;cursor:pointer;">
                  <img src="${hub.resolveAssetIcon(t.template_id)}" style="width:20px;height:20px;object-fit:contain;" />
                  <span>${hub.getItemNameAr(t.template_id)} (${t.uses_remaining})</span>
                </button>
              `;
            }).join("")}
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
            <span>استخدام تذكرة يومية مجانية (خامات تدريب للتصنيع — الدخول المدفوع يمنح خامات أصلية قابلة للبيع)</span>
          </label>

          ${toolsBeltHtml}
        </div>

        <div class="ma-panel" dir="rtl">
          <h3 style="margin:0 0 10px;color:#38bdf8;font-size:15px;">🗼 الأبراج الخمسة — نظام الاستخراج (حتى الطابق 500)</h3>
          <div style="display:flex;flex-direction:column;gap:11px;">
            ${towers.map((t) => {
              const theme = TOWER_THEME_MAP[t.id] || { label: "⚡ برج عنصري", border: "#38bdf8", bg: "#0f172a", summit: "مخطط خارق" };
              const name = t.ar || t.nameAr || t.id;
              const liveStatus = (releases[t.id] && releases[t.id].status) || t.defaultStatus || "available";
              const isLocked = liveStatus !== "available" && !isSandbox;
              const isFour = t.type === "four_legends";
              const poolInfo = pools[t.id];
              const activePoolAmt = poolInfo ? Number(poolInfo.remaining_loot_pool || 0) : 100;
              const poolBadge = isFour
                ? `👑 خزينة الأساطير: ${Number(fourTreasury.pool_amount || 0).toLocaleString()} عملة`
                : poolInfo
                  ? `💎 وعاء الـ 6 ساعات الحالي: <b style="color:#fde047;">${activePoolAmt.toLocaleString()} عملة</b> • ⏳ ${formatCountdown(poolInfo.window_ends_at)}`
                  : `💎 وعاء الـ 6 ساعات الحالي: <b style="color:#fde047;">100 عملة</b>`;

              const cpMap = (hub.playerState && hub.playerState.checkpoints && hub.playerState.checkpoints[t.id]) || {};
              const unlockedCps = Object.keys(cpMap).map(Number).filter((n) => n > 0).sort((a, b) => a - b);

              return `
                <div style="background:${theme.bg};border:1.5px solid ${isLocked ? "#334155" : theme.border};border-radius:15px;padding:12px;opacity:${isLocked ? "0.75" : "1"};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <div style="font-weight:900;color:#f8fafc;font-size:14.5px;">${name}</div>
                    <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.88);border:1px solid ${theme.border};color:#f8fafc;">${theme.label}</span>
                  </div>
                  <div style="font-size:11.5px;color:#e2e8f0;margin:6px 0;">${poolBadge}</div>

                  <div style="margin:7px 0;">
                    <div style="font-size:10px;color:#94a3b8;margin-bottom:4px;">🎁 الغنائم المتوقعة (${activeGateObj.name}) وقيمتها عند الحداد:</div>
                    <div style="display:flex;flex-wrap:wrap;gap:4px;">${lootPreviewChips}</div>
                    <div style="font-size:10px;color:#c084fc;margin-top:5px;">👑 جائزة قمة الطابق 500: <b>${theme.summit}</b></div>
                  </div>

                  ${unlockedCps.length && !isLocked ? `
                    <div style="font-size:10.5px;color:#86efac;margin:5px 0;">🚩 محطات حفظ مفتوحة: طابق ${unlockedCps.join(" • ")}</div>
                  ` : ""}

                  ${isLocked
                    ? `<div style="padding:8px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px dashed #64748b;color:#94a3b8;font-size:12px;font-weight:700;text-align:center;">🔒 يُفتح في الموسم القادم</div>`
                    : `<button type="button" data-tower="${t.id}" class="ma-tower-start-btn" style="width:100%;margin-top:6px;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg, ${theme.border}, #1d4ed8);color:#fff;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.4);">⚔️ دخول ${name} واللعب الآن</button>`}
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
      host.querySelectorAll(".ma-tool-pick").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.getAttribute("data-inst");
          if (this.selectedToolIds.includes(id)) {
            this.selectedToolIds = this.selectedToolIds.filter((x) => x !== id);
          } else if (this.selectedToolIds.length < 3) {
            this.selectedToolIds.push(id);
          } else {
            hub.showToast("يمكنك تجهيز 3 أدوات كحد أقصى في الجولة الواحدة.", true);
          }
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
            useFreeTicket: this.useFreeTicket && this.selectedGateId === "bronze",
            equippedTools: this.selectedToolIds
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
