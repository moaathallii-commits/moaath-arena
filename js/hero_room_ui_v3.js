// Anvil Towers (أبراج السندان) — Standalone Hero & Gear Room v2.9.0 (Phase 1)
(function (global) {
  "use strict";

  const RARITY_META = {
    common:    { ar: "عادي",    color: "#94a3b8", bg: "rgba(148,163,184,0.14)", bd: "#475569" },
    rare:      { ar: "نادر",    color: "#38bdf8", bg: "rgba(56,189,248,0.16)",  bd: "#0284c7" },
    epic:      { ar: "ملحمي",   color: "#c084fc", bg: "rgba(168,85,247,0.18)",  bd: "#9333ea" },
    legendary: { ar: "أسطوري",  color: "#facc15", bg: "rgba(250,204,21,0.18)",  bd: "#eab308" }
  };

  function gearImgPath(slot, rarity) {
    const s = ["helmet", "armor", "gloves", "boots"].includes(slot) ? slot : "armor";
    const r = ["common", "rare", "epic", "legendary"].includes(rarity) ? rarity : "common";
    return `assets/hero_gear/gear_${s}_${r}.webp?v=149`;
  }
  function chestImgPath(chestId) {
    const clean = String(chestId || "chest_common").replace(/[^a-z0-9_]/g, "");
    return `assets/hero_gear/${clean}.webp?v=149`;
  }

  function fmt(n) {
    return Math.floor(Number(n || 0)).toLocaleString("en-US");
  }

  function formatGearStats(st) {
    if (!st || typeof st !== "object") return "";
    const parts = [];
    if (st.dmgPct) parts.push(`⚔️ +${st.dmgPct}% ضرر`);
    if (st.critPct) parts.push(`💥 +${st.critPct}% حرجة`);
    if (st.skillChargePct) parts.push(`⚡ +${st.skillChargePct}% شحن`);
    if (st.hazardResistPct) parts.push(`🛡️ ${st.hazardResistPct}% صد عوائق`);
    if (st.bossDelaySec) parts.push(`⏳ +${st.bossDelaySec}ث تأخير زعيم`);
    if (st.startTimeSec) parts.push(`⏱️ +${st.startTimeSec}ث بداية`);
    if (st.floorTimeSec) parts.push(`⏱️ +${st.floorTimeSec}ث/طابق`);
    return parts.join(" • ");
  }

  const HeroRoomUI = {
    version: "3.1.2",
    _ingotInputVal: 25,
    _busy: false,

    _getProfile(hub) {
      const p = hub && hub.playerState && hub.playerState.hero_profile;
      if (p) return p;
      const FC = global.FORGE_CATALOG;
      const stats = (FC && FC.computeHeroStats) ? FC.computeHeroStats(1, {}, null) : { level: 1, dmgPct: 0, critPct: 0, startTimeSec: 0, floorTimeSec: 0, skillChargePct: 0, hazardResistPct: 0, bossDelaySec: 0, powerScore: 100 };
      return {
        level: 1, max_level: 50, xp: 0, next_level_xp: 100, next_level_ingots: 10,
        stats, power_score: stats.powerScore || 100,
        equipped_gear_ids: {}, equipped_gear: {}, gear_inventory: {},
        chest_pity: { chest_common: 0, chest_rare: 0, chest_epic: 0, chest_epic_leg: 0, chest_legendary: 0 },
        rare_chest_keys: 0
      };
    },

    _previewUpgrade(hp, ingots) {
      const FC = global.FORGE_CATALOG;
      const amt = Math.max(0, Math.floor(Number(ingots || 0)));
      if (!amt || !FC || typeof FC.applyHeroXpGain !== "function") return null;
      const xpAdd = amt * (FC.HERO_LEVEL_CONFIG ? FC.HERO_LEVEL_CONFIG.xpPerIngot : 10);
      const res = FC.applyHeroXpGain(hp.level, hp.xp, xpAdd);
      const curDmg = Number(((hp.level - 1) * 1.25).toFixed(2));
      const newDmg = Number(((res.level - 1) * 1.25).toFixed(2));
      return {
        amt, xpAdd, newLevel: res.level, levelsGained: res.levelsGained,
        dmgDelta: Number((newDmg - curDmg).toFixed(2))
      };
    },

    _showChestRewardModal(hub, res) {
      const g = res && res.dropped_gear;
      if (!g || !hub || typeof hub.showModal !== "function") return;
      const rm = RARITY_META[g.rarity] || RARITY_META.common;
      const statTxt = formatGearStats(g.stats);
      const card = hub.showModal(`
        <div style="text-align:center;padding:6px 2px;">
          <div style="font-size:12px;font-weight:900;color:${rm.color};margin-bottom:4px;">${res.triggered_pity ? "✨ ضمان عدّاد الرحمة!" : "🎁 غنيمة صندوق العتاد"}</div>
          <div style="width:88px;height:88px;margin:8px auto;border-radius:16px;border:2px solid ${rm.bd};background:#050914;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 0 24px ${rm.color}55;">
            <img src="${gearImgPath(g.slot, g.rarity)}" alt="${g.nameAr}" style="width:100%;height:100%;object-fit:cover;" onerror="this.outerHTML='<span style=font-size:38px>${g.icon || "🛡️"}</span>'" />
          </div>
          <div style="font-size:16px;font-weight:900;color:#fff;">${g.nameAr}</div>
          <span style="display:inline-block;margin:5px 0 8px;padding:2px 10px;border-radius:999px;background:${rm.bg};border:1px solid ${rm.bd};color:${rm.color};font-size:11px;font-weight:900;">ندرة: ${rm.ar}</span>
          <div style="font-size:12px;color:#e2e8f0;background:#0b1120;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:12px;">${statTxt}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" id="ma-hr-eq-now" style="padding:10px;border:none;border-radius:9px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font-weight:900;font-size:12px;cursor:pointer;">✅ تجهيز الآن</button>
            <button type="button" id="ma-hr-ok" style="padding:10px;border:1px solid #475569;border-radius:9px;background:#1e293b;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">حسناً</button>
          </div>
        </div>
      `);
      const okBtn = card.querySelector("#ma-hr-ok");
      if (okBtn) okBtn.onclick = () => hub.closeModal();
      const eqBtn = card.querySelector("#ma-hr-eq-now");
      if (eqBtn) {
        eqBtn.onclick = async () => {
          eqBtn.disabled = true;
          const r = await hub.apiPost("/api/hero/gear/equip", { gear_id: g.id });
          hub.closeModal();
          hub.showToast((r && r.messageAr) || "تم تجهيز العتاد!", !(r && r.ok));
          if (r && r.ok && r.hero_profile && hub.playerState) {
            hub.playerState.hero_profile = r.hero_profile;
          }
          hub.renderTab("hero");
        };
      }
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;

      const FC = global.FORGE_CATALOG || {};
      const hp = this._getProfile(hub);
      const st = hp.stats || {};
      const slotsMeta = (hub.liveCatalog && hub.liveCatalog.hero_gear_slots) || FC.HERO_GEAR_SLOTS || {};
      const chestsMeta = (hub.liveCatalog && hub.liveCatalog.hero_gear_chests) || FC.HERO_GEAR_CHESTS || {};
      const salvageXpMap = (hub.liveCatalog && hub.liveCatalog.hero_gear_salvage_xp) || FC.HERO_GEAR_SALVAGE_XP || { common: 40, rare: 140, epic: 400, legendary: 1200 };

      const p = (global.ArenaApp && global.ArenaApp.profile) || {};
      const cid = (global.normalizeAnvilHeroId ? global.normalizeAnvilHeroId(p.activeCharacterId) : (p.activeCharacterId || "hero_kael"));
      const heroObj = (global.ArenaVoice && global.ArenaVoice.getChar) ? global.ArenaVoice.getChar(cid) : { name: "كايل — نصل السندان", guildAr: "نقابة السندان" };
      const heroImg = (global.ArenaVoice && global.ArenaVoice.getCharImgUrl) ? global.ArenaVoice.getCharImgUrl(cid) : `./assets/chars/${cid}.webp`;

      const pct = hp.next_level_xp > 0 ? Math.min(100, Math.round((hp.xp / hp.next_level_xp) * 100)) : 100;
      const isMax = hp.level >= (hp.max_level || 50);

      // 4 Gear Slots cards
      const slotsHtml = ["helmet", "armor", "gloves", "boots"].map((sKey) => {
        const sm = slotsMeta[sKey] || { ar: sKey, icon: "🛡️", statLabelAr: "" };
        const eq = hp.equipped_gear && hp.equipped_gear[sKey];
        const rm = eq ? (RARITY_META[eq.rarity] || RARITY_META.common) : null;
        return `
          <div style="background:${eq ? rm.bg : "rgba(7,12,24,0.85)"};border:1.5px solid ${eq ? rm.bd : "#334155"};border-radius:11px;padding:8px;text-align:right;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
              ${eq
                ? `<img src="${gearImgPath(sKey, eq.rarity)}" alt="${eq.nameAr}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;border:1px solid ${rm.bd};" onerror="this.outerHTML='<span style=font-size:18px>${sm.icon}</span>'" />`
                : `<img src="${gearImgPath(sKey, "common")}" alt="${sm.ar}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;opacity:0.62;filter:grayscale(0.35);border:1px dashed #64748b;" onerror="this.outerHTML='<span style=font-size:18px>${sm.icon}</span>'" />`}
              <span style="font-size:9.5px;padding:1px 6px;border-radius:999px;background:#020617;border:1px solid ${eq ? rm.bd : "#475569"};color:${eq ? rm.color : "#94a3b8"};font-weight:900;">${eq ? rm.ar : "افتح صندوقاً"}</span>
            </div>
            <div style="font-size:11px;font-weight:900;color:${eq ? "#fff" : "#94a3b8"};margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${eq ? eq.nameAr : sm.ar}</div>
            <div style="font-size:9.5px;color:${eq ? "#fde047" : "#64748b"};margin-top:2px;">${eq ? formatGearStats(eq.stats) : sm.statLabelAr}</div>
          </div>
        `;
      }).join("");

      // 4 Gear Chests
      const pityMap = hp.chest_pity || {};
      const freeKeys = Number(hp.rare_chest_keys || 0);
      const chestsOrder = ["chest_common", "chest_rare", "chest_epic", "chest_legendary"];
      const chestsHtml = chestsOrder.map((cId) => {
        const c = chestsMeta[cId];
        if (!c) return "";
        let pityProgress = 0;
        if (cId === "chest_common") pityProgress = Number(pityMap.chest_common || 0);
        else if (cId === "chest_rare") pityProgress = Number(pityMap.chest_rare || 0);
        else if (cId === "chest_epic") pityProgress = Number(pityMap.chest_epic_leg || 0);
        else if (cId === "chest_legendary") pityProgress = Number(pityMap.chest_legendary || 0);
        const oddsTxt = Object.entries(c.odds || {})
          .filter(([, v]) => v > 0)
          .map(([rk, v]) => `${(RARITY_META[rk] && RARITY_META[rk].ar) || rk} ${v}%`)
          .join(" • ");

        return `
          <div style="background:#0b1120;border:1.5px solid ${c.color}88;border-radius:12px;padding:9px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:5px;">
                <strong style="font-size:11.5px;color:${c.color};">${c.ar}</strong>
                <span style="font-size:9px;padding:1px 6px;border-radius:999px;background:#020617;border:1px solid ${c.color}66;color:#cbd5e1;">رحمة ${pityProgress}/${c.pityEvery}</span>
              </div>
              <div style="text-align:center;margin:2px 0 5px;">
                <img src="${chestImgPath(cId)}" alt="${c.ar}" style="width:66px;height:66px;border-radius:12px;object-fit:cover;border:1.5px solid ${c.color}88;box-shadow:0 4px 14px ${c.color}33;" onerror="this.outerHTML='<span style=font-size:34px>${c.icon}</span>'" />
              </div>
              <div style="font-size:9.5px;color:#94a3b8;margin-top:3px;">${oddsTxt}</div>
              <div style="font-size:9.5px;color:#fde047;margin-top:2px;">${c.pityNoteAr || ""}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${c.acceptsKey && freeKeys > 0 ? `<button type="button" class="ma-hr-open-chest" data-cid="${cId}" data-mode="key" style="width:100%;padding:7px;border:none;border-radius:8px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">🗝️ فتح بمفتاح مجاني (${freeKeys})</button>` : ""}
              <button type="button" class="ma-hr-open-chest" data-cid="${cId}" data-mode="ingots" style="width:100%;padding:7px;border:none;border-radius:8px;background:linear-gradient(135deg,${c.color},#1d4ed8);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">🪙 فتح بـ ${fmt(c.priceIngots)} سبيكة</button>
              ${c.priceEmbers > 0 ? `<button type="button" class="ma-hr-open-chest" data-cid="${cId}" data-mode="embers" style="width:100%;padding:6px;border:1px solid #f97316;border-radius:8px;background:rgba(249,115,22,0.16);color:#fdba74;font-size:10.5px;font-weight:900;cursor:pointer;">🔥 أو بـ ${fmt(c.priceEmbers)} جمر سندان</button>` : ""}
            </div>
          </div>
        `;
      }).join("");

      // Gear Inventory Bag
      const eqSet = new Set(Object.values(hp.equipped_gear_ids || {}));
      const allGear = Object.values(hp.gear_inventory || {}).sort((a, b) => {
        const order = { legendary: 4, epic: 3, rare: 2, common: 1 };
        return (order[b.rarity] || 0) - (order[a.rarity] || 0);
      });
      const unequippedGear = allGear.filter((g) => !eqSet.has(g.id));
      const bulkSalvageXp = unequippedGear.reduce((s, g) => s + Number(salvageXpMap[g.rarity] || 40), 0);

      const bagHtml = allGear.length ? allGear.map((g) => {
        const rm = RARITY_META[g.rarity] || RARITY_META.common;
        const isEq = eqSet.has(g.id);
        const sXp = Number(salvageXpMap[g.rarity] || 40);
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:10px;background:#0b1120;border:1px solid ${isEq ? "#22c55e" : rm.bd};margin-bottom:5px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <img src="${gearImgPath(g.slot, g.rarity)}" alt="${g.nameAr}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;border:1px solid ${rm.bd};flex-shrink:0;" onerror="this.outerHTML='<span style=font-size:20px>${g.icon || "🛡️"}</span>'" />
              <div style="min-width:0;">
                <div style="font-size:11.5px;font-weight:900;color:${rm.color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${g.nameAr} ${isEq ? `<span style="color:#4ade80;font-size:10px;">(مجهّز ✓)</span>` : ""}</div>
                <div style="font-size:10px;color:#cbd5e1;">${formatGearStats(g.stats)}</div>
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              ${!isEq ? `<button type="button" class="ma-hr-equip" data-gid="${g.id}" style="padding:5px 8px;border:none;border-radius:7px;background:#2563eb;color:#fff;font-size:10px;font-weight:900;cursor:pointer;">تجهيز</button>` : ""}
              ${!isEq ? `<button type="button" class="ma-hr-salvage" data-gid="${g.id}" style="padding:5px 8px;border:1px solid #f59e0b;border-radius:7px;background:rgba(245,158,11,0.16);color:#fde047;font-size:10px;font-weight:900;cursor:pointer;">🔥 +${sXp} XP</button>` : ""}
            </div>
          </div>
        `;
      }).join("") : `<div style="text-align:center;padding:14px;color:#94a3b8;font-size:11.5px;">حقيبة العتاد فارغة بعد — افتح صندوقاً عادياً بـ 25 🔥 جمر أو 15 سبيكة للبدء!</div>`;

      const prevInfo = this._previewUpgrade(hp, this._ingotInputVal);
      const prevTxt = isMax
        ? "👑 وصل بطلك للمستوى الأقصى (Lv.50)!"
        : (prevInfo
          ? `بدفع 🪙 ${fmt(prevInfo.amt)} سبيكة (+${fmt(prevInfo.xpAdd)} XP) ← يصل بطلك إلى <b>Lv.${prevInfo.newLevel}</b>${prevInfo.dmgDelta > 0 ? ` (+${prevInfo.dmgDelta}% ضرر إضافي)` : ""}`
          : "أدخل عدد السبائك لمعاينة الترقية الفورية");

      host.innerHTML = `
        <!-- 1. Hero Showcase & Power Score -->
        <div class="ma-hub-card" style="border-color:#facc1588;background:linear-gradient(155deg,rgba(30,27,75,0.68),rgba(11,17,32,0.96));">
          <div style="display:flex;align-items:center;gap:11px;margin-bottom:10px;">
            <img src="${heroImg}" alt="${heroObj.name}" style="width:62px;height:62px;border-radius:50%;object-fit:cover;border:2.5px solid #facc15;box-shadow:0 0 18px rgba(250,204,21,0.35);flex-shrink:0;" onerror="this.src='./assets/chars/hero_kael.webp'" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;">
                <strong style="font-size:13.5px;color:#fff;">${heroObj.name}</strong>
                <span style="padding:3px 9px;border-radius:999px;background:rgba(250,204,21,0.18);border:1px solid #facc15;color:#fde047;font-size:11.5px;font-weight:900;">⚡ القوة: ${fmt(hp.power_score)}</span>
              </div>
              <button type="button" id="ma-hr-switch-hero-btn" style="margin-top:5px;padding:4px 10px;border-radius:8px;border:1px solid #38bdf888;background:rgba(56,189,248,0.14);color:#bae6fd;font-size:10.5px;font-weight:900;cursor:pointer;">🎭 تبديل البطل (18 بطلاً)</button>
              <div style="font-size:10.5px;color:#7dd3fc;margin-top:3px;">
                المستوى <b style="color:#fde047;">Lv.${hp.level}/${hp.max_level || 50}</b> • ⚔️ +${st.dmgPct || 0}% ضرر • 💥 +${st.critPct || 0}% حرجة • ⏱️ +${st.startTimeSec || 0}ث
              </div>
              <div style="font-size:9.5px;color:#94a3b8;margin-top:2px;">تسري قوة البطل والعتاد في الأبراج الخمسة (PvE) • البطولة الأسبوعية وPvP متكافئة مهارياً.</div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">${slotsHtml}</div>

          <button type="button" id="ma-hr-switch-hero" style="width:100%;padding:7px;border:1px solid #475569;border-radius:9px;background:#0b1120;color:#cbd5e1;font-size:11px;font-weight:800;cursor:pointer;">🎭 تبديل البطل (من الأبطال الـ 18) ←</button>
        </div>

        <!-- 2. Flexible Ingot Hero Leveling -->
        <div class="ma-hub-card" style="border-color:#38bdf866;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
            <strong style="color:#7dd3fc;font-size:12.5px;">⬆️ تطوير مستوى البطل المرن (1 سبيكة = 10 XP)</strong>
            <span dir="ltr" style="font-size:10.5px;color:#fde047;font-weight:900;unicode-bidi:isolate;">${isMax ? "MAX ✓" : `${fmt(hp.xp)} / ${fmt(hp.next_level_xp)} XP`}</span>
          </div>
          <div style="width:100%;height:8px;background:#020617;border-radius:999px;overflow:hidden;border:1px solid #334155;margin-bottom:8px;">
            <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#38bdf8,#facc15);transition:width 0.25s;"></div>
          </div>
          ${!isMax ? `
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:7px;">
              <button type="button" class="ma-hr-preset" data-amt="5" style="padding:6px;border:1px solid #334155;border-radius:8px;background:#0b1120;color:#fde047;font-size:11px;font-weight:900;cursor:pointer;">+5 🪙</button>
              <button type="button" class="ma-hr-preset" data-amt="25" style="padding:6px;border:1px solid #334155;border-radius:8px;background:#0b1120;color:#fde047;font-size:11px;font-weight:900;cursor:pointer;">+25 🪙</button>
              <button type="button" class="ma-hr-preset" data-amt="100" style="padding:6px;border:1px solid #334155;border-radius:8px;background:#0b1120;color:#fde047;font-size:11px;font-weight:900;cursor:pointer;">+100 🪙</button>
              <button type="button" class="ma-hr-preset" data-amt="${Math.max(1, Math.ceil((hp.next_level_xp - hp.xp) / 10))}" style="padding:6px;border:1px solid #22c55e88;border-radius:8px;background:rgba(34,197,94,0.16);color:#86efac;font-size:10.5px;font-weight:900;cursor:pointer;">+1 مستوى</button>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="tel" id="ma-hr-ingots-inp" lang="en" dir="ltr" inputmode="numeric" value="${this._ingotInputVal}" style="width:110px;padding:9px;border-radius:9px;border:1px solid #38bdf8;background:#020617;color:#fde047;font-size:14px;font-weight:900;text-align:center;" placeholder="السبائك" />
              <button type="button" id="ma-hr-upgrade-btn" style="flex:1;padding:10px;border:none;border-radius:9px;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;">⬆️ ضخ السبائك وتطوير البطل</button>
            </div>
            <div id="ma-hr-preview-line" style="font-size:10.5px;color:#cbd5e1;margin-top:6px;text-align:center;">${prevTxt}</div>
          ` : `<div style="text-align:center;font-size:12px;color:#4ade80;font-weight:900;">👑 بلغتَ قمة قوة البطل (Lv.50)!</div>`}
        </div>

        <!-- 3. 4 Gear Chests -->
        <div class="ma-hub-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:#fde047;font-size:13px;">🎁 صناديق عتاد البطل الـ 4</strong>
            ${freeKeys > 0 ? `<span style="display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#4ade80;font-weight:900;"><img src="assets/hero_gear/key_rare_chest.webp?v=149" style="width:20px;height:20px;border-radius:5px;object-fit:cover;" onerror="this.style.display='none'" />مفاتيح نادرة: ${freeKeys}</span>` : ""}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">${chestsHtml}</div>
        </div>

        <!-- 4. Gear Bag & 1-Tap Duplicate Salvage -->
        <div class="ma-hub-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
            <strong style="color:#e2e8f0;font-size:12.5px;">🎒 حقيبة العتاد (${allGear.length})</strong>
            ${unequippedGear.length > 0 ? `<button type="button" id="ma-hr-salvage-all" style="padding:5px 10px;border:1px solid #f59e0b;border-radius:8px;background:rgba(245,158,11,0.18);color:#fde047;font-size:10.5px;font-weight:900;cursor:pointer;">🔥 صهر المكرر (${unequippedGear.length}) ← +${fmt(bulkSalvageXp)} XP</button>` : ""}
          </div>
          <div>${bagHtml}</div>
        </div>
      `;

      // Bindings
      const swBtn = host.querySelector("#ma-hr-switch-hero");
      if (swBtn) {
        swBtn.onclick = () => {
          hub.close();
          if (global.ArenaApp && typeof global.ArenaApp.switchTab === "function") {
            global.ArenaApp.switchTab("profile");
          }
        };
      }

      const inp = host.querySelector("#ma-hr-ingots-inp");
      const prevLine = host.querySelector("#ma-hr-preview-line");
      const refreshPreview = () => {
        if (!inp) return;
        inp.value = inp.value.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^0-9]/g, "");
        this._ingotInputVal = Math.max(1, Number(inp.value || 1));
        const pi = this._previewUpgrade(hp, this._ingotInputVal);
        if (prevLine && pi) {
          prevLine.innerHTML = `بدفع 🪙 ${fmt(pi.amt)} سبيكة (+${fmt(pi.xpAdd)} XP) ← يصل بطلك إلى <b>Lv.${pi.newLevel}</b>${pi.dmgDelta > 0 ? ` (+${pi.dmgDelta}% ضرر إضافي)` : ""}`;
        }
      };
      if (inp) inp.oninput = refreshPreview;

      host.querySelectorAll(".ma-hr-preset").forEach((b) => {
        b.onclick = () => {
          const v = Math.max(1, Number(b.getAttribute("data-amt") || 5));
          this._ingotInputVal = v;
          if (inp) inp.value = String(v);
          refreshPreview();
        };
      });

      const swHeroBtn = host.querySelector("#ma-hr-switch-hero-btn");
      if (swHeroBtn) {
        swHeroBtn.onclick = () => {
          if (global.ArenaApp && typeof global.ArenaApp.openHeroSwitcherFromRoom311 === "function") {
            global.ArenaApp.openHeroSwitcherFromRoom311();
          } else {
            hub.close();
            if (global.ArenaApp && typeof global.ArenaApp.switchTab === "function") global.ArenaApp.switchTab("profile");
          }
        };
      }
      const upBtn = host.querySelector("#ma-hr-upgrade-btn");
      if (upBtn) {
        upBtn.onclick = async () => {
          if (this._busy) return;
          const amt = Math.max(1, Math.floor(Number((inp && inp.value) || this._ingotInputVal || 0)));
          this._busy = true;
          upBtn.disabled = true;
          upBtn.textContent = "⏳ جاري تطوير البطل...";
          try {
            const res = await hub.apiPost("/api/hero/upgrade", { ingots: amt }, { idempotent: true });
            if (global.MoaathForgeVfxSfx) res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
            hub.showToast((res && (res.messageAr || res.message)) || "تعذّر تطوير البطل.", !(res && res.ok));
            if (res && res.ok) {
              if (res.hero_profile && hub.playerState) hub.playerState.hero_profile = res.hero_profile;
              await hub.syncLiveData();
              this.mount(containerId);
            }
          } finally {
            this._busy = false;
            if (upBtn.isConnected) { upBtn.disabled = false; upBtn.textContent = "⬆️ ضخ السبائك وتطوير البطل"; }
          }
        };
      }

      host.querySelectorAll(".ma-hr-open-chest").forEach((btn) => {
        btn.onclick = async () => {
          if (this._busy) return;
          const chestId = btn.getAttribute("data-cid");
          const mode = btn.getAttribute("data-mode");
          this._busy = true;
          btn.disabled = true;
          const prevTxt = btn.textContent;
          btn.textContent = "⏳ جاري الفتح...";
          try {
            const res = await hub.apiPost("/api/hero/chest/open", {
              chest_id: chestId,
              use_embers: mode === "embers",
              use_key: mode === "key"
            }, { idempotent: true });
            if (global.MoaathForgeVfxSfx) res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
            if (res && res.ok) {
              if (res.hero_profile && hub.playerState) hub.playerState.hero_profile = res.hero_profile;
              await hub.syncLiveData();
              this.mount(containerId);
              this._showChestRewardModal(hub, res);
            } else {
              hub.showToast((res && (res.messageAr || res.message)) || "تعذّر فتح الصندوق.", true);
            }
          } finally {
            this._busy = false;
            if (btn.isConnected) { btn.disabled = false; btn.textContent = prevTxt; }
          }
        };
      });

      host.querySelectorAll(".ma-hr-equip").forEach((btn) => {
        btn.onclick = async () => {
          btn.disabled = true;
          const res = await hub.apiPost("/api/hero/gear/equip", { gear_id: btn.getAttribute("data-gid") });
          hub.showToast((res && res.messageAr) || "تم تجهيز العتاد!", !(res && res.ok));
          if (res && res.ok && res.hero_profile && hub.playerState) hub.playerState.hero_profile = res.hero_profile;
          this.mount(containerId);
        };
      });

      host.querySelectorAll(".ma-hr-salvage").forEach((btn) => {
        btn.onclick = async () => {
          btn.disabled = true;
          const res = await hub.apiPost("/api/hero/gear/salvage", { gear_id: btn.getAttribute("data-gid") }, { idempotent: true });
          if (global.MoaathForgeVfxSfx && res && res.ok) global.MoaathForgeVfxSfx.playAnvilHit();
          hub.showToast((res && res.messageAr) || "تم صهر العتاد!", !(res && res.ok));
          if (res && res.ok && res.hero_profile && hub.playerState) hub.playerState.hero_profile = res.hero_profile;
          this.mount(containerId);
        };
      });

      const salvAllBtn = host.querySelector("#ma-hr-salvage-all");
      if (salvAllBtn) {
        salvAllBtn.onclick = async () => {
          salvAllBtn.disabled = true;
          const res = await hub.apiPost("/api/hero/gear/salvage", { salvage_all_duplicates: true }, { idempotent: true });
          if (global.MoaathForgeVfxSfx && res && res.ok) global.MoaathForgeVfxSfx.playSuccess();
          hub.showToast((res && res.messageAr) || "تم صهر المكرر!", !(res && res.ok));
          if (res && res.ok && res.hero_profile && hub.playerState) hub.playerState.hero_profile = res.hero_profile;
          this.mount(containerId);
        };
      }
    }
  };

  global.MoaathHeroRoomUI = HeroRoomUI;
})(typeof window !== "undefined" ? window : globalThis);
