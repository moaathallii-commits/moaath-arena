// Anvil Towers (أبراج السندان) — Forge Workshop UI v2.4.1
// Dedicated Anvil Modal + Pity Meter + Soulbound Economy Guard + Operational Daily Contract Vouchers
(function (global) {
  "use strict";

  const RARITY_AR = {
    common: "عادي", uncommon: "غير شائع", rare: "نادر",
    epic: "ملحمي", legendary: "أسطوري", mythic: "خارق"
  };


  function injectWeaponVfxStylesV303() {
    if (document.getElementById("ma-wpn-vfx-v303")) return;
    const st = document.createElement("style");
    st.id = "ma-wpn-vfx-v303";
    st.textContent = `
      @keyframes maShineSweep303 {
        0% { transform: translateX(160%) skewX(-24deg); opacity: 0; }
        18% { opacity: 0.65; }
        42% { transform: translateX(-160%) skewX(-24deg); opacity: 0; }
        100% { transform: translateX(-160%) skewX(-24deg); opacity: 0; }
      }
      @keyframes maAuraPulse303 {
        0%, 100% { transform: scale(0.95); opacity: 0.55; }
        50% { transform: scale(1.08); opacity: 0.95; }
      }
      @keyframes maEmberFloat303 {
        0% { transform: translateY(6px) scale(0.8); opacity: 0; }
        40% { opacity: 0.95; }
        100% { transform: translateY(-22px) scale(1.15); opacity: 0; }
      }
      .ma-wpn-card303 { position: relative; overflow: hidden; transition: transform 0.16s ease, box-shadow 0.2s ease; }
      .ma-wpn-card303:active { transform: scale(0.97); }
      .ma-wpn-card303.rar-common    { border: 1.5px solid #475569 !important; background: linear-gradient(160deg,#0f172a,#090f1d) !important; }
      .ma-wpn-card303.rar-uncommon  { border: 1.5px solid #22c55e88 !important; background: linear-gradient(160deg,rgba(20,83,45,0.34),#090f1d) !important; }
      .ma-wpn-card303.rar-rare      { border: 1.5px solid #38bdf8 !important; background: linear-gradient(160deg,rgba(12,74,110,0.44),#090f1d) !important; box-shadow: 0 0 14px rgba(56,189,248,0.22); }
      .ma-wpn-card303.rar-epic      { border: 1.5px solid #c084fc !important; background: linear-gradient(160deg,rgba(88,28,135,0.46),#090f1d) !important; box-shadow: 0 0 18px rgba(168,85,247,0.32); }
      .ma-wpn-card303.rar-legendary { border: 1.8px solid #facc15 !important; background: linear-gradient(160deg,rgba(120,53,15,0.52),#0b1120) !important; box-shadow: 0 0 22px rgba(250,204,21,0.36); }
      .ma-wpn-card303.rar-mythic    { border: 2px solid #f43f5e !important; background: linear-gradient(160deg,rgba(136,19,55,0.58),rgba(30,10,45,0.92)) !important; box-shadow: 0 0 26px rgba(244,63,94,0.45), inset 0 0 16px rgba(250,204,21,0.16); }
      .ma-wpn-card303.has-shine::after {
        content: ""; position: absolute; inset: 0; width: 48%; pointer-events: none;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent);
        animation: maShineSweep303 4.2s ease-in-out infinite;
      }
      .ma-wpn-art-wrap303 { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 72px; height: 72px; margin: 2px auto 4px; overflow: hidden; border-radius: 10px; flex-shrink: 0; }
      .ma-wpn-art-wrap303 img { position: relative; z-index: 2; border-radius: 10px; max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
      .ma-wpn-aura303 { position: absolute; inset: -4px; border-radius: 50%; z-index: 1; pointer-events: none; animation: maAuraPulse303 2.4s ease-in-out infinite; }
      .ma-wpn-aura303.upg-t2 { background: radial-gradient(circle, rgba(56,189,248,0.45), transparent 68%); }
      .ma-wpn-aura303.upg-t3 { background: radial-gradient(circle, rgba(192,132,252,0.58), transparent 70%); }
      .ma-wpn-aura303.upg-t4 { background: radial-gradient(circle, rgba(250,204,21,0.72), rgba(244,63,94,0.38) 50%, transparent 74%); }
      .ma-wpn-spark303 { position: absolute; width: 5px; height: 5px; border-radius: 50%; background: #fde047; box-shadow: 0 0 8px #f97316; z-index: 3; pointer-events: none; animation: maEmberFloat303 2.2s ease-out infinite; }
    `;
    document.head.appendChild(st);
  }

  function calcWpnDmgMult303(rarity, upgradeLvl) {
    const rMap = { common: 1.0, uncommon: 1.05, rare: 1.10, epic: 1.18, legendary: 1.28, mythic: 1.40 };
    const rM = rMap[String(rarity || "common").toLowerCase()] || 1.0;
    const l = Math.max(0, Math.min(11, Math.floor(Number(upgradeLvl || 0))));
    const uM = l >= 11 ? 2.55 : (1 + l * 0.12);
    return Number((rM * uM).toFixed(2));
  }

  const ForgeWorkshopUI = {
    filterCat: "all",
    craftStandardOnly: false,
    _anvilState: { instId: null, useProtect: false, useTemper: false, useLuckVoucher: false, lastResultHtml: "", confirmDismantle: false },

    async craft(weaponId, useStandardOnly = false) {
      const res = await global.MoaathForgeHub.apiPost("/api/forge/craft", {
        weapon_id: weaponId,
        use_standard_only: Boolean(useStandardOnly)
      }, { idempotent: true });
      if (global.MoaathForgeVfxSfx) {
        global.MoaathForgeVfxSfx.playAnvilHit();
        setTimeout(() => {
          res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
        }, 160);
      }
      return res;
    },

    async claimJob(jobId) {
      return global.MoaathForgeHub.apiPost("/api/forge/claim", { job_id: jobId }, { idempotent: true });
    },

    async upgrade(weaponInstanceId, useProtectStone = false, masterTemperToolId = null, useLuckVoucher = false, sacrificeWeaponIds = [], celestialElixirToolId = null) {
      const payload = {
        weapon_instance_id: weaponInstanceId,
        use_protect_stone: Boolean(useProtectStone),
        use_luck_voucher: Boolean(useLuckVoucher)
      };
      if (masterTemperToolId) payload.master_temper_tool_id = masterTemperToolId;
      if (celestialElixirToolId) payload.celestial_elixir_tool_id = celestialElixirToolId;
      if (Array.isArray(sacrificeWeaponIds) && sacrificeWeaponIds.length) {
        payload.sacrifice_weapon_ids = sacrificeWeaponIds;
      }
      return global.MoaathForgeHub.apiPost("/api/forge/upgrade", payload, { idempotent: true });
    },

    async repair(weaponInstanceId, useRepairVoucher = false) {
      return global.MoaathForgeHub.apiPost("/api/forge/repair", {
        weapon_instance_id: weaponInstanceId,
        use_repair_voucher: Boolean(useRepairVoucher)
      }, { idempotent: true });
    },

    async dismantle(weaponInstanceId) {
      return global.MoaathForgeHub.apiPost("/api/forge/dismantle", {
        weapon_instance_id: weaponInstanceId
      }, { idempotent: true });
    },

    _getMatQty(id, standardOnly = false) {
      const hub = global.MoaathForgeHub;
      const myMats = (hub && hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
      const b = myMats[id] || {};
      if (standardOnly) return Number(b.standard || 0);
      return Number(b.standard || 0) + Number(b.low_grade || 0);
    },

    openAnvilModal(instId) {
      injectWeaponVfxStylesV303();
      const hub = global.MoaathForgeHub;
      const owned = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {};
      const ow = owned[instId];
      if (!ow) {
        hub.closeModal();
        return;
      }

      if (this._anvilState.instId !== instId) {
        this._anvilState = { instId, useProtect: false, useTemper: false, useCelestial: false, useLuckVoucher: false, sacrificeIds: [], lastResultHtml: "", confirmDismantle: false };
      }

      const live = hub.liveCatalog || {};
      const tpl = (live.weapons && live.weapons[ow.template_id]) || (global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS[ow.template_id]) || {};
      const liveMats = live.materials || {};
      const upTable = live.upgrade_table || {};
      const rarityMeta = live.rarity_meta || {};
      const name = tpl.ar || tpl.nameAr || ow.template_id;
      const icon = hub.resolveAssetIcon(ow.template_id);
      const lvl = Number(ow.upgrade_level || 0);
      const dur = Number(ow.durability ?? 100);
      const durCol = dur >= 60 ? "#22c55e" : (dur >= 30 ? "#f59e0b" : "#ef4444");
      const pity = Number(ow.pity_stacks || 0);
      const nextRule = upTable[lvl + 1];
      const isSoulbound = Boolean(ow.soulbound || ow.starter_grant || ow.is_test_item);

      const protectQty = this._getMatQty("mat_protect_stone");
      const vouchers = (hub.playerState && hub.playerState.vouchers) || { free_repair: 0, luck_boost_10: 0 };
      const freeRepairVouchers = Math.max(0, Number(vouchers.free_repair || 0));
      const luckVouchers = Math.max(0, Number(vouchers.luck_boost_10 || 0));
      const myTools = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.tools) || {});
      const temperTool = myTools.find((t) => t && t.template_id === "tool_master_temper" && Number(t.uses_remaining || 0) > 0) || null;
      const celestialTool = myTools.find((t) => t && t.template_id === "tool_celestial_elixir" && Number(t.uses_remaining || 0) > 0) || null;
      if (protectQty <= 0) this._anvilState.useProtect = false;
      if (!temperTool) this._anvilState.useTemper = false;
      if (!celestialTool) this._anvilState.useCelestial = false;
      if (luckVouchers <= 0) this._anvilState.useLuckVoucher = false;

      let upgradeHtml = `<div style="padding:10px;border-radius:10px;background:#0b1120;border:1px solid #22c55e;color:#4ade80;text-align:center;font-weight:800;">👑 وصل هذا السلاح إلى أقصى تطوير (+SS بختم الصانع)!</div>`;
      if (nextRule) {
        const targetLabel = nextRule.label || (lvl + 1 === 11 ? "+SS" : `+${lvl + 1}`);
        const reqSmeltCount = Number(nextRule.smeltCount || 0);
        const reqSmeltMinUp = Number(nextRule.smeltMinUpgrade || 0);
        const eligibleSacrifices = Object.values(owned).filter((cand) => {
          if (!cand || cand.instance_id === instId || cand.locked_in_market) return false;
          if (reqSmeltMinUp > 0) return Number(cand.upgrade_level || 0) >= reqSmeltMinUp;
          return cand.rarity === ow.rarity;
        });
        this._anvilState.sacrificeIds = (this._anvilState.sacrificeIds || []).filter((sid) => eligibleSacrifices.some((c) => c.instance_id === sid)).slice(0, reqSmeltCount);

        const pityGuarantee = Number(nextRule.pityGuarantee || 0);
        const pityTriggered = pityGuarantee > 0 && (pity + 1) >= pityGuarantee;
        const pityBonus = pity * Number(nextRule.pityGain || 0);
        const temperBonus = this._anvilState.useTemper ? 15 : 0;
        const celestialBonus = this._anvilState.useCelestial ? 10 : 0;
        const voucherBonus = this._anvilState.useLuckVoucher ? 10 : 0;
        const effectiveChance = pityTriggered ? 100 : Math.min(100, Number(nextRule.baseSuccess || 0) + pityBonus + temperBonus + celestialBonus + voucherBonus);
        const reqMats = Object.assign({}, nextRule.mats || {});
        if (this._anvilState.useProtect) reqMats.mat_protect_stone = 1;
        const costAmt = Number(nextRule.costEmbers || nextRule.costGold || 15);
        const smeltHtml = reqSmeltCount > 0 ? `
          <div style="background:rgba(124,45,18,0.28);border:1px solid #f9731688;border-radius:9px;padding:7px 8px;margin-bottom:8px;">
            <div style="font-size:11px;font-weight:900;color:#fdba74;margin-bottom:5px;">
              🔥 شرط مغسلة الصهر (${this._anvilState.sacrificeIds.length}/${reqSmeltCount}): ${reqSmeltMinUp > 0 ? `اختر سلاحاً مطوّراً (+${reqSmeltMinUp} فأعلى) لصهره` : `اختر ${reqSmeltCount} سلاح من نفس الندرة (${ow.rarity}) لصهره`}
            </div>
            ${eligibleSacrifices.length ? `<div style="display:flex;flex-wrap:wrap;gap:5px;">
              ${eligibleSacrifices.map((sc) => {
                const picked = this._anvilState.sacrificeIds.includes(sc.instance_id);
                const scName = hub.getItemNameAr(sc.template_id);
                return `<button type="button" class="ma-smelt-pick" data-sac="${sc.instance_id}" style="padding:4px 8px;border-radius:7px;border:1.5px solid ${picked ? "#f97316" : "#334155"};background:${picked ? "rgba(249,115,22,0.28)" : "#020617"};color:${picked ? "#fde047" : "#cbd5e1"};font-size:10.5px;font-weight:800;cursor:pointer;">${picked ? "🔥 " : ""}${scName} (+${sc.upgrade_level || 0})</button>`;
              }).join("")}
            </div>` : `<div style="font-size:10.5px;color:#fca5a5;">لا تملك سلاحاً إضافياً مطابقاً للصهر حالياً.</div>`}
          </div>
        ` : "";

        const matChips = Object.entries(reqMats).map(([mId, need]) => {
          const have = this._getMatQty(mId);
          const mName = (liveMats[mId] && liveMats[mId].ar) || mId;
          const ok = have >= need;
          return `<span style="display:inline-flex;align-items:center;gap:4px;margin:2px;padding:3px 7px;border-radius:7px;font-size:11px;background:#020617;border:1px solid ${ok ? "#22c55e88" : "#ef444488"};color:${ok ? "#86efac" : "#fca5a5"};">
            <img src="${hub.resolveAssetIcon(mId)}" style="width:16px;height:16px;object-fit:contain;" />${mName}: ${have}/${need}
          </span>`;
        }).join("");

        upgradeHtml = `
          <div style="background:#0b1120;border:1px solid #334155;border-radius:12px;padding:11px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="color:#fde047;font-size:13px;">⚒️ سندان التطوير (+${lvl} ← ${targetLabel})</strong>
              <span style="font-size:12px;font-weight:900;color:${effectiveChance >= 70 ? "#4ade80" : (effectiveChance >= 40 ? "#facc15" : "#fb923c")};">${pityTriggered ? "🌟 رحمة مضمونة 100%" : `النجاح: ${effectiveChance}%`}</span>
            </div>

            <div style="margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#94a3b8;margin-bottom:3px;">
                <span>✨ عداد الرحمة: ${pity}${pityGuarantee ? "/" + pityGuarantee : ""} (+${pityBonus}%)</span>
                <span>رسوم الطرق: 🔥 ${costAmt.toLocaleString("en-US")} جمر/سبيكة</span>
              </div>
              <div style="width:100%;height:6px;background:#1e293b;border-radius:999px;overflow:hidden;">
                <div style="width:${Math.min(100, effectiveChance)}%;height:100%;background:linear-gradient(90deg,#f59e0b,#22c55e);"></div>
              </div>
            </div>

            <div style="margin-bottom:8px;line-height:1.5;">${matChips}</div>
            ${smeltHtml}

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px;">
              <label style="display:flex;align-items:center;gap:5px;padding:6px 8px;border-radius:8px;background:#131c31;border:1px solid ${this._anvilState.useProtect ? "#facc15" : "#334155"};font-size:11px;color:${protectQty > 0 ? "#fde047" : "#64748b"};cursor:pointer;">
                <input type="checkbox" id="ma-anvil-protect" ${this._anvilState.useProtect ? "checked" : ""} ${protectQty <= 0 ? "disabled" : ""} style="width:auto;" />
                <span>🛡️ حجر حماية (${protectQty})</span>
              </label>
              <label style="display:flex;align-items:center;gap:5px;padding:6px 8px;border-radius:8px;background:#131c31;border:1px solid ${this._anvilState.useTemper ? "#38bdf8" : "#334155"};font-size:11px;color:${temperTool ? "#7dd3fc" : "#64748b"};cursor:pointer;">
                <input type="checkbox" id="ma-anvil-temper" ${this._anvilState.useTemper ? "checked" : ""} ${!temperTool ? "disabled" : ""} style="width:auto;" />
                <span>🔨 صقل +15% (${temperTool ? temperTool.uses_remaining : 0})</span>
              </label>
            </div>

            <label style="display:flex;align-items:center;justify-content:space-between;padding:6px 9px;border-radius:8px;background:#131c31;border:1px solid ${this._anvilState.useLuckVoucher ? "#22c55e" : "#334155"};font-size:11px;color:${luckVouchers > 0 ? "#86efac" : "#64748b"};margin-bottom:9px;cursor:pointer;">
              <span style="display:flex;align-items:center;gap:6px;">
                <input type="checkbox" id="ma-anvil-luck-voucher" ${this._anvilState.useLuckVoucher ? "checked" : ""} ${luckVouchers <= 0 ? "disabled" : ""} style="width:auto;" />
                🎟️ قسيمة حظ التطوير (+10% من العقد اليومي)
              </span>
              <b>متاح: ${luckVouchers}</b>
            </label>

            ${nextRule.failDrop > 0 && !this._anvilState.useProtect ? `<div style="font-size:10.5px;color:#fca5a5;margin-bottom:7px;">⚠️ تحذير: الفشل بدون حجر الحماية يُنقص التطوير بمقدار -${nextRule.failDrop}.</div>` : ""}

            <label style="display:flex;align-items:center;justify-content:space-between;padding:6px 9px;border-radius:8px;background:#131c31;border:1px solid ${this._anvilState.useCelestial ? "#a855f7" : "#334155"};font-size:11px;color:${celestialTool ? "#e9d5ff" : "#64748b"};margin-bottom:8px;cursor:pointer;">
              <span style="display:flex;align-items:center;gap:6px;">
                <input type="checkbox" id="ma-anvil-celestial" ${this._anvilState.useCelestial ? "checked" : ""} ${!celestialTool ? "disabled" : ""} style="width:auto;" />
                ✨ إكسير التبارك السماوي (+10% نجاح)
              </span>
              <b>متاح: ${celestialTool ? celestialTool.uses_remaining : 0}</b>
            </label>
            <button type="button" id="ma-anvil-upgrade-btn" style="width:100%;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;font-weight:900;font-size:13.5px;cursor:pointer;">⚒️ اطرق السندان الآن (${costAmt.toLocaleString("en-US")} 🔥/سبيكة)</button>
          </div>
        `;
      }

      const missingDur = Math.max(0, 100 - dur);
      const scrapNeeded = missingDur > 0 ? Math.max(2, Math.ceil(missingDur / 10)) : 0;
      const goldFee = missingDur > 0 ? Math.max(20, Math.ceil(missingDur * 1.5)) : 0;
      const repairHtml = `
        <div style="background:rgba(34,197,94,0.12);border:1px solid #22c55e66;border-radius:10px;padding:8px 10px;margin-bottom:10px;text-align:center;font-size:11px;color:#86efac;font-weight:800;">
          ♾️ سلاح دائم — لا يتلف ولا يحتاج صيانة! استخدمه بحرية في جميع الأبراج.
        </div>
      `;

      const canDismantle = tpl.rarity !== "mythic" && tpl.recipe && Object.keys(tpl.recipe).length > 0;
      const rm = rarityMeta[tpl.rarity] || {};
      const ratio = Math.min(Number((rm.dismantlePct ?? rm.dismantleRatio) || 0.30), 0.40);
      const dismantleReturns = [];
      if (canDismantle) {
        Object.entries(tpl.recipe).forEach(([mId, qty]) => {
          if (mId === "mat_blueprint") return;
          const back = Math.floor(Number(qty || 0) * ratio);
          if (back > 0) dismantleReturns.push({ mId, qty: back, name: (liveMats[mId] && liveMats[mId].ar) || mId });
        });
      }

      const dismantleHtml = canDismantle ? `
        <div style="background:rgba(127,29,29,0.22);border:1px solid #ef444466;border-radius:12px;padding:10px;margin-bottom:10px;">
          <div style="font-size:12px;font-weight:800;color:#fca5a5;margin-bottom:5px;">♻️ تفكيك السلاح لاستعادة جزء من الخامات</div>
          <div style="font-size:11px;color:#cbd5e1;margin-bottom:7px;">
            المرتجع (خامات تدريب): ${dismantleReturns.length ? dismantleReturns.map((r) => `<b>${r.name} ×${r.qty}</b>`).join(" • ") : "لا يوجد مرتجع"}
          </div>
          ${this._anvilState.confirmDismantle
            ? `<div style="display:flex;gap:6px;">
                 <button type="button" id="ma-anvil-dismantle-yes" style="flex:1;padding:8px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">تأكيد التفكيك وحذف السلاح نهائياً</button>
                 <button type="button" id="ma-anvil-dismantle-no" style="padding:8px 12px;border:1px solid #64748b;border-radius:8px;background:transparent;color:#cbd5e1;font-weight:700;font-size:12px;cursor:pointer;">تراجع</button>
               </div>`
            : `<button type="button" id="ma-anvil-dismantle-ask" style="width:100%;padding:7px;border:1px solid #ef4444;border-radius:8px;background:transparent;color:#fca5a5;font-weight:800;font-size:12px;cursor:pointer;">♻️ تفكيك هذا السلاح</button>`}
        </div>
      ` : "";

      const substatsHtml = Array.isArray(ow.substats) && ow.substats.length
        ? `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:6px;">${ow.substats.map((s) => `<span style="font-size:10px;padding:2px 6px;border-radius:999px;background:#1e293b;border:1px solid #38bdf866;color:#bae6fd;">${s.ar}: +${s.value}${s.unit || ""}</span>`).join("")}</div>`
        : "";

      const card = hub.showModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#fde047;font-size:15px;">🔥 سندان الحدادة — ${name}</strong>
          <button type="button" id="ma-anvil-close" style="padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
        </div>

        <div class="ma-wpn-card303 rar-${String(tpl.rarity || "common").toLowerCase()} ${lvl >= 7 || tpl.rarity === "legendary" || tpl.rarity === "mythic" ? "has-shine" : ""}" style="text-align:center;padding:12px;border-radius:14px;margin-bottom:10px;">
          <div class="ma-wpn-art-wrap303" style="width:94px;height:94px;">
            ${lvl >= 4 || tpl.rarity === "legendary" || tpl.rarity === "mythic" ? `<div class="ma-wpn-aura303 ${lvl >= 10 || tpl.rarity === "mythic" ? "upg-t4" : (lvl >= 7 || tpl.rarity === "legendary" ? "upg-t3" : "upg-t2")}"></div>` : ""}
            ${lvl >= 7 || tpl.rarity === "mythic" ? `<span class="ma-wpn-spark303" style="left:10px;bottom:14px;"></span><span class="ma-wpn-spark303" style="right:12px;bottom:22px;animation-delay:0.9s;"></span>` : ""}
            <img id="ma-anvil-wpn-img" src="${icon}" alt="${name}" style="width:86px;height:86px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
          </div>
          <div style="font-size:11px;font-weight:900;color:#4ade80;margin-bottom:3px;">⚔️ قوة الضرر: ${calcWpnDmgMult303(tpl.rarity, lvl)}× (${lvl >= 11 ? "👑 +SS" : "+" + lvl})</div>
          <div style="font-size:14px;font-weight:900;color:#fff;margin-top:4px;">${name} <span style="color:#fde047;">+${lvl}</span></div>
          <div style="font-size:11px;color:#94a3b8;">الندرة: ${RARITY_AR[ow.rarity] || ow.rarity || "عادي"} • ${isSoulbound ? `<span style="color:#fca5a5;">🔒 مرتبط بالحساب</span>` : `<span style="color:#4ade80;">✦ قابل للتداول بالسوق</span>`}</div>
          ${substatsHtml}
        </div>

        ${this._anvilState.lastResultHtml ? `<div style="margin-bottom:10px;">${this._anvilState.lastResultHtml}</div>` : ""}
        ${upgradeHtml}
        ${repairHtml}
        ${dismantleHtml}
      `);

      card.querySelector("#ma-anvil-close").addEventListener("click", () => hub.closeModal());

      const pChk = card.querySelector("#ma-anvil-protect");
      if (pChk) pChk.addEventListener("change", () => { this._anvilState.useProtect = Boolean(pChk.checked); this.openAnvilModal(instId); });
      const tChk = card.querySelector("#ma-anvil-temper");
      if (tChk) tChk.addEventListener("change", () => { this._anvilState.useTemper = Boolean(tChk.checked); this.openAnvilModal(instId); });
      const lChk = card.querySelector("#ma-anvil-luck-voucher");
      if (lChk) lChk.addEventListener("change", () => { this._anvilState.useLuckVoucher = Boolean(lChk.checked); this.openAnvilModal(instId); });
      const cChk = card.querySelector("#ma-anvil-celestial");
      if (cChk) cChk.addEventListener("change", () => { this._anvilState.useCelestial = Boolean(cChk.checked); this.openAnvilModal(instId); });
      card.querySelectorAll(".ma-smelt-pick").forEach((sb) => {
        sb.addEventListener("click", () => {
          const sid = sb.getAttribute("data-sac");
          const cur = this._anvilState.sacrificeIds || [];
          const maxNeed = Number((nextRule && nextRule.smeltCount) || 1);
          if (cur.includes(sid)) {
            this._anvilState.sacrificeIds = cur.filter((x) => x !== sid);
          } else if (cur.length < maxNeed) {
            this._anvilState.sacrificeIds = cur.concat([sid]);
          } else {
            this._anvilState.sacrificeIds = cur.slice(1).concat([sid]);
          }
          this.openAnvilModal(instId);
        });
      });

      const upBtn = card.querySelector("#ma-anvil-upgrade-btn");
      if (upBtn) {
        upBtn.addEventListener("click", async () => {
          // v3.1.0 Proactive Balance Pre-Check (instant feedback — never hangs on "جاري الطرق"!)
          const wObj = (hub.playerState && hub.playerState.wallet) || {};
          const availTotal = Number(wObj.withdrawable_balance || 0) + Number(wObj.bonus_balance || 0);
          if (availTotal < costAmt) {
            if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.playFail();
            hub.showToast(`⚠️ رصيدك غير كافٍ للتطوير — المطلوب ${costAmt.toLocaleString("en-US")} 🔥 جمر أو سبيكة (المتاح ${Math.floor(availTotal).toLocaleString("en-US")}).`, true);
            return;
          }
          upBtn.disabled = true;
          upBtn.textContent = "⚒️ جاري الطرق على السندان...";
          const wpnImg = card.querySelector("#ma-anvil-wpn-img");
          if (wpnImg) { wpnImg.classList.remove("ma-anvil-hit"); void wpnImg.offsetWidth; wpnImg.classList.add("ma-anvil-hit"); }
          if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.playAnvilHit();
          if (global.AnvilAudioStudio) global.AnvilAudioStudio.playAnvilClang(true);

          let res = null;
          try {
            res = await this.upgrade(
              instId,
              this._anvilState.useProtect,
              this._anvilState.useTemper && temperTool ? temperTool.instance_id : null,
              this._anvilState.useLuckVoucher,
              this._anvilState.sacrificeIds || [],
              this._anvilState.useCelestial && celestialTool ? celestialTool.instance_id : null
            );
          } catch (_) {
            res = { ok: false, messageAr: "تعذّر الاتصال بخادم السندان." };
          } finally {
            if (upBtn.isConnected) {
              upBtn.disabled = false;
              upBtn.textContent = `⚒️ اطرق السندان الآن (${costAmt.toLocaleString("en-US")} 🔥/سبيكة)`;
            }
          }

          if (res && res.ok) {
            if (res.succeeded) {
              if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.playSuccess();
              this._anvilState.lastResultHtml = `<div style="padding:8px;border-radius:9px;background:rgba(22,163,74,0.22);border:1px solid #22c55e;color:#86efac;font-size:12px;font-weight:800;text-align:center;">🎉 نجاح باهر! ارتقى سلاحك إلى ${res.weapon.upgrade_label || ('+' + res.weapon.upgrade_level)}</div>`;
            } else {
              if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.playFail();
              const protNote = res.protected ? "🛡️ حجر الحماية أنقذ مستوى سلاحك من التراجع!" : "تم شحن عداد الرحمة لرفع فرصتك القادمة.";
              this._anvilState.lastResultHtml = `<div style="padding:8px;border-radius:9px;background:rgba(217,119,6,0.22);border:1px solid #f59e0b;color:#fde047;font-size:12px;font-weight:800;text-align:center;">لم تنجح الطرقة هذه المرة — ${protNote}</div>`;
            }
            await hub.syncLiveData();
            hub.renderTab("forge");
            this.openAnvilModal(instId);
          } else {
            this._anvilState.lastResultHtml = `<div style="padding:8px;border-radius:9px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;color:#fca5a5;font-size:12px;font-weight:800;text-align:center;">${(res && res.messageAr) || "تعذّر التطوير."}</div>`;
            this.openAnvilModal(instId);
          }
        });
      }

      const repVBtn = card.querySelector("#ma-anvil-repair-voucher-btn");
      if (repVBtn) {
        repVBtn.addEventListener("click", async () => {
          repVBtn.disabled = true;
          const res = await this.repair(instId, true);
          if (res && res.ok) {
            if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.playSuccess();
            this._anvilState.lastResultHtml = `<div style="padding:8px;border-radius:9px;background:rgba(2,132,199,0.22);border:1px solid #38bdf8;color:#bae6fd;font-size:12px;font-weight:800;text-align:center;">🎟️ تم إصلاح السلاح مجاناً إلى 100% بقسيمة الصيانة!</div>`;
            await hub.syncLiveData();
            hub.renderTab("forge");
            this.openAnvilModal(instId);
          } else {
            this._anvilState.lastResultHtml = `<div style="padding:8px;border-radius:9px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;color:#fca5a5;font-size:12px;font-weight:800;text-align:center;">${(res && res.messageAr) || "تعذّر استخدام القسيمة."}</div>`;
            this.openAnvilModal(instId);
          }
        });
      }

      const repBtn = card.querySelector("#ma-anvil-repair-btn");
      if (repBtn) {
        repBtn.addEventListener("click", async () => {
          repBtn.disabled = true;
          const res = await this.repair(instId, false);
          if (res && res.ok) {
            if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.playSuccess();
            this._anvilState.lastResultHtml = `<div style="padding:8px;border-radius:9px;background:rgba(22,163,74,0.22);border:1px solid #22c55e;color:#86efac;font-size:12px;font-weight:800;text-align:center;">🔧 تم إصلاح السلاح بالكامل إلى 100%!</div>`;
            await hub.syncLiveData();
            hub.renderTab("forge");
            this.openAnvilModal(instId);
          } else {
            this._anvilState.lastResultHtml = `<div style="padding:8px;border-radius:9px;background:rgba(220,38,38,0.22);border:1px solid #ef4444;color:#fca5a5;font-size:12px;font-weight:800;text-align:center;">${(res && res.messageAr) || "تعذّر الإصلاح."}</div>`;
            this.openAnvilModal(instId);
          }
        });
      }

      const dAsk = card.querySelector("#ma-anvil-dismantle-ask");
      if (dAsk) dAsk.addEventListener("click", () => { this._anvilState.confirmDismantle = true; this.openAnvilModal(instId); });
      const dNo = card.querySelector("#ma-anvil-dismantle-no");
      if (dNo) dNo.addEventListener("click", () => { this._anvilState.confirmDismantle = false; this.openAnvilModal(instId); });
      const dYes = card.querySelector("#ma-anvil-dismantle-yes");
      if (dYes) {
        dYes.addEventListener("click", async () => {
          dYes.disabled = true;
          const res = await this.dismantle(instId);
          if (res && res.ok) {
            hub.closeModal();
            hub.showToast("♻️ تم تفكيك السلاح وإضافة الخامات المستعادة لحقيبتك!");
            await hub.syncLiveData();
            hub.renderTab("forge");
          } else {
            hub.showToast((res && res.messageAr) || "تعذّر تفكيك السلاح.", true);
            this._anvilState.confirmDismantle = false;
            this.openAnvilModal(instId);
          }
        });
      }
    },

    mount(containerId) {
      injectWeaponVfxStylesV303();
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;
      try {
        this._mountSafe(host, hub, containerId);
      } catch (err) {
        host.innerHTML = `<div class="ma-hub-card" style="text-align:center;border-color:#f59e0b;">
          <div style="font-size:1.8rem;margin-bottom:6px;">⚒️</div>
          <div style="color:#fde047;font-weight:900;margin-bottom:6px;">جاري تهيئة ورشة الحدادة...</div>
          <button type="button" onclick="window.MoaathForgeHub && window.MoaathForgeHub.open('forge')" style="padding:8px 16px;border:none;border-radius:9px;background:#f59e0b;color:#0b1120;font-weight:900;cursor:pointer;">🔄 إعادة التحميل</button>
        </div>`;
      }
    },

    _mountSafe(host, hub, containerId) {
      const live = (hub && hub.liveCatalog) || null;
      const rawWeapons = (live && live.weapons && Object.keys(live.weapons).length)
        ? Object.values(live.weapons)
        : Object.values((global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS) || {});
      const allWeapons = rawWeapons.filter((w) => w && typeof w === "object");
      const liveMats = (live && live.materials) || (global.FORGE_CATALOG && global.FORGE_CATALOG.MATERIALS) || {};
      const invObj = (hub.playerState && hub.playerState.inventory) || {};
      const ownedWeapons = Object.values(invObj.weapons || {}).filter((w) => w && typeof w === "object");
      const rawQueue = hub.playerState && hub.playerState.forge_queue;
      const forgeQueue = Array.isArray(rawQueue) ? rawQueue : Object.values(rawQueue || {}).filter((j) => j && !j.claimed);

      if (!allWeapons.length && !ownedWeapons.length) {
        host.innerHTML = `<div class="ma-hub-card" style="text-align:center;border-color:#f59e0b;padding:22px 14px;">
          <div style="font-size:2rem;margin-bottom:6px;">🔥</div>
          <div style="color:#fde047;font-weight:900;font-size:14px;">جاري جلب مخططات وأسلحة الورشة...</div>
          <div style="color:#94a3b8;font-size:11.5px;margin-top:4px;">ثوانٍ وتفتح أبواب السندان</div>
        </div>`;
        if (!this._retryScheduled) {
          this._retryScheduled = true;
          setTimeout(async () => {
            this._retryScheduled = false;
            try { await hub.syncLiveData(); } catch (_) {}
            if (hub.activeTab === "forge") this.mount(containerId);
          }, 800);
        }
        return;
      }

      const canCraftNow = (w) => {
        if (w.playerCraftable === false || !w.recipe) return false;
        return Object.entries(w.recipe).every(([mId, need]) => this._getMatQty(mId, this.craftStandardOnly) >= Number(need || 0));
      };

      const filteredWeapons = allWeapons.filter((w) => {
        if (this.filterCat === "all") return true;
        if (this.filterCat === "ready") return canCraftNow(w);
        if (this.filterCat === "mythic") return w.rarity === "mythic" || w.playerCraftable === false;
        if (this.filterCat === "elemental") return (w.element && w.element !== "none" && w.rarity !== "mythic");
        return !w.element || w.element === "none";
      });

      const queueHtml = forgeQueue.length ? `
        <div class="ma-hub-card" style="border-color:#f59e0b;">
          <h3 style="margin:0 0 8px;color:#fbbf24;font-size:14px;">🔥 أسلحة قيد الصهر في الفرن (${forgeQueue.length})</h3>
          ${forgeQueue.map((j) => {
            const remSec = Math.max(0, Math.ceil((Number(j.finish_at || 0) - Date.now()) / 1000));
            const ready = remSec <= 0;
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#0b1120;border:1px solid #334155;border-radius:9px;margin-bottom:6px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <img src="${hub.resolveAssetIcon(j.weapon_id)}" style="width:32px;height:32px;object-fit:contain;" />
                  <div>
                    <div style="font-size:12px;font-weight:800;color:#fff;">${hub.getItemNameAr(j.weapon_id)}</div>
                    <div style="font-size:10px;color:${ready ? "#4ade80" : "#fbbf24"};">${ready ? "جاهز للاستلام الآن ✓" : `متبقي: ${remSec} ثانية`}</div>
                  </div>
                </div>
                ${ready
                  ? `<button type="button" class="ma-claim-job-btn" data-job="${j.job_id}" style="padding:6px 12px;border:none;border-radius:7px;background:#22c55e;color:#052e16;font-weight:900;font-size:11px;cursor:pointer;">استلام ✓</button>`
                  : `<span style="font-size:11px;color:#94a3b8;">⏳ يصهر...</span>`}
              </div>
            `;
          }).join("")}
        </div>
      ` : "";

      const ownedHtml = ownedWeapons.length ? `
        <div class="ma-hub-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="margin:0;color:#4ade80;font-size:15px;">⚔️ أسلحتك المملوكة (${ownedWeapons.length})</h3>
            <span style="font-size:10.5px;color:#94a3b8;">اضغط على السلاح لفتح السندان</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px;">
            ${ownedWeapons.map((ow) => {
              const tpl = (live && live.weapons && live.weapons[ow.template_id]) || (global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS[ow.template_id]) || {};
              const name = tpl.ar || tpl.nameAr || ow.template_id;
              const icon = hub.resolveAssetIcon(ow.template_id);
              const lvl = Number(ow.upgrade_level || 0);
              const dur = Number(ow.durability ?? 100);
              const durCol = dur >= 60 ? "#22c55e" : (dur >= 30 ? "#f59e0b" : "#ef4444");
              const isSb = Boolean(ow.soulbound || ow.starter_grant || ow.is_test_item);
              const rarKey = String(ow.rarity || tpl.rarity || "common").toLowerCase();
              const dmgM = calcWpnDmgMult303(rarKey, lvl);
              const auraCls = (lvl >= 10 || rarKey === "mythic") ? "upg-t4" : ((lvl >= 7 || rarKey === "legendary") ? "upg-t3" : ((lvl >= 4 || rarKey === "epic") ? "upg-t2" : ""));
              const hasShine = lvl >= 7 || rarKey === "legendary" || rarKey === "mythic";
              return `
                <div class="ma-open-anvil ma-wpn-card303 rar-${rarKey} ${hasShine ? "has-shine" : ""}" data-inst="${ow.instance_id}" style="border-radius:12px;padding:9px;text-align:center;cursor:pointer;">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:9.5px;margin-bottom:2px;">
                    <span style="padding:1px 6px;border-radius:999px;background:#020617;color:#4ade80;font-weight:900;">⚔️ ${dmgM}×</span>
                    <span style="padding:1px 6px;border-radius:999px;background:${lvl >= 7 ? "rgba(250,204,21,0.22)" : "#020617"};color:#fde047;font-weight:900;">${lvl >= 11 ? "👑 +SS" : "+" + lvl}</span>
                  </div>
                  <div class="ma-wpn-art-wrap303" style="width:64px;height:64px;">
                    ${auraCls ? `<div class="ma-wpn-aura303 ${auraCls}"></div>` : ""}
                    ${lvl >= 7 || rarKey === "mythic" ? `<span class="ma-wpn-spark303" style="left:6px;bottom:8px;"></span><span class="ma-wpn-spark303" style="right:6px;bottom:14px;animation-delay:0.8s;"></span>` : ""}
                    <img src="${icon}" alt="${name}" style="width:58px;height:58px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                  </div>
                  <div style="font-size:12px;font-weight:900;color:#fff;margin-top:2px;">${name}</div>
                  <div style="font-size:9.5px;color:${isSb ? "#fca5a5" : "#86efac"};margin:2px 0 6px;">${isSb ? "🔒 مرتبط بالحساب" : "✦ قابل للتداول"} • ♾️ دائم</div>
                  <button type="button" style="width:100%;padding:6px;border:none;border-radius:7px;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;font-size:11px;font-weight:800;cursor:pointer;">⚒️ فتح السندان</button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      host.innerHTML = `
        ${queueHtml}
        ${ownedHtml}
        <div class="ma-panel" dir="rtl">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
            <h3 style="margin:0;color:#fbbf24;font-size:15px;">⚒️ مخططات ورشة الحدادة (${filteredWeapons.length})</h3>
            <label style="display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:8px;background:#0b1120;border:1px solid ${this.craftStandardOnly ? "#22c55e" : "#475569"};font-size:10.5px;color:${this.craftStandardOnly ? "#86efac" : "#cbd5e1"};cursor:pointer;">
              <input type="checkbox" id="ma-craft-std-only" ${this.craftStandardOnly ? "checked" : ""} style="width:auto;" />
              <span>${this.craftStandardOnly ? "✦ خامات أصلية فقط (قابل للبيع بالسوق)" : "🔒 السماح بخامات التذاكر (مرتبط بالحساب)"}</span>
            </label>
          </div>
          <div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:10px;">
            ${[
              ["all", "الكل"],
              ["basic", "أساسية"],
              ["elemental", "عنصرية"],
              ["mythic", "أساطير (+SS)"],
              ["ready", "جاهز للصنع ✓"]
            ].map(([k, lbl]) => `
              <button type="button" class="ma-wpn-flt" data-f="${k}" style="flex:0 0 auto;padding:5px 11px;border-radius:999px;border:1px solid ${this.filterCat === k ? "#facc15" : "#334155"};background:${this.filterCat === k ? "rgba(250,204,21,0.18)" : "#0b1120"};color:${this.filterCat === k ? "#fde047" : "#cbd5e1"};font-size:11px;font-weight:800;cursor:pointer;">${lbl}</button>
            `).join("")}
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;">
            ${filteredWeapons.length ? filteredWeapons.map((w) => {
              const name = w.ar || w.nameAr || w.id;
              const icon = hub.resolveAssetIcon(w.id);
              const isExclusive = w.playerCraftable === false;
              const recipe = w.recipe || w.blacksmithRecipe || {};
              const recipeChips = Object.entries(recipe).slice(0, 3).map(([mId, need]) => {
                const have = this._getMatQty(mId, this.craftStandardOnly);
                const mName = (liveMats[mId] && liveMats[mId].ar) || mId.replace("mat_", "");
                const ok = have >= need;
                return `<span style="display:inline-block;margin:2px;padding:1px 5px;border-radius:5px;font-size:9.5px;background:#020617;border:1px solid ${ok ? "#22c55e66" : "#ef444466"};color:${ok ? "#86efac" : "#fca5a5"};">${mName}: ${have}/${need}</span>`;
              }).join("");
              const goldStr = w.craftGold !== undefined ? `🪙 ${w.craftGold}` : "";
              const bpRar = String(w.rarity || "common").toLowerCase();
              const bpDmgM = calcWpnDmgMult303(bpRar, 0);
              const bpEntries = Object.entries(recipe);
              const bpHaveOk = bpEntries.filter(([mId, need]) => this._getMatQty(mId, this.craftStandardOnly) >= need).length;
              const bpReady = !isExclusive && bpEntries.length > 0 && bpHaveOk === bpEntries.length;
              const bpAura = bpRar === "mythic" ? "upg-t4" : (bpRar === "legendary" ? "upg-t3" : (bpRar === "epic" ? "upg-t2" : ""));
              return `
                <div class="ma-wpn-card303 ma-bp-inspect-tile rar-${bpRar} ${bpRar === "legendary" || bpRar === "mythic" ? "has-shine" : ""}" data-wid="${w.id}" style="border-radius:11px;padding:6px 5px;text-align:center;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:8.5px;gap:2px;">
                    <span style="padding:1px 4px;border-radius:999px;background:#020617;color:#4ade80;font-weight:900;">${bpDmgM}×</span>
                    ${bpReady ? `<span style="padding:1px 4px;border-radius:999px;background:rgba(34,197,94,0.28);color:#86efac;font-weight:900;">✓</span>` : `<span style="color:#94a3b8;font-weight:800;">${isExclusive ? "غورون" : (goldStr || "")}</span>`}
                  </div>
                  <div class="ma-wpn-art-wrap303" style="width:52px;height:52px;margin:3px auto;">
                    ${bpAura ? `<div class="ma-wpn-aura303 ${bpAura}"></div>` : ""}
                    <img src="${icon}" alt="${name}" loading="lazy" style="width:48px;height:48px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
                  </div>
                  <div style="font-size:10px;font-weight:900;color:#f8fafc;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${name}</div>
                </div>
              `;
            }).join("") : `<div style="grid-column:1/-1;text-align:center;padding:18px;color:#94a3b8;font-size:12.5px;">لا توجد أسلحة مطابقة لهذا الفلتر حالياً — اجمع خامات من الأبراج أولاً!</div>`}
          </div>
        </div>

        <div class="ma-panel" dir="rtl" style="margin-top:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="margin:0;color:#7dd3fc;font-size:14px;">🪨 خاماتك المدمجة بالورشة</h3>
            <button type="button" id="ma-wk-go-goron-sell" style="padding:4px 9px;border:1px solid #22c55e88;border-radius:8px;background:#0b1120;color:#86efac;font-size:10.5px;font-weight:800;cursor:pointer;">💰 بيع لغورون (100%)</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:7px;">
            ${(() => {
              const myMats = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
              const rows = Object.keys(liveMats).map((id) => {
                const b = myMats[id] || {};
                const std = Number(b.standard || 0);
                const p2p = Number(b.p2p_only || 0);
                const low = Number(b.low_grade || 0);
                return { id, m: liveMats[id], std, p2p, low, tot: std + p2p + low };
              }).filter((x) => x.tot > 0);
              if (!rows.length) return `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:11.5px;padding:10px;">لا توجد خامات بعد — اصعد البرج الأول لجمعها!</div>`;
              return rows.map((x) => `
                <div style="background:#0b1120;border:1px solid #334155;border-radius:9px;padding:7px;text-align:center;">
                  <img src="${hub.resolveAssetIcon(x.id)}" style="width:28px;height:28px;object-fit:contain;" onerror="this.style.display='none'" />
                  <div style="font-size:10.5px;font-weight:800;color:#fff;margin-top:2px;">${x.m.ar || x.id}</div>
                  <div style="font-size:9.5px;color:#4ade80;">✦ أصلي: ${x.std}${x.p2p > 0 ? ` • 🏪 ${x.p2p}` : ""}</div>
                  <div style="font-size:9.5px;color:#94a3b8;">⚒️ تصنيع: ${x.low}</div>
                </div>
              `).join("");
            })()}
          </div>
        </div>
      `;

      const goGoronSell = host.querySelector("#ma-wk-go-goron-sell");
      if (goGoronSell) goGoronSell.onclick = () => hub.open("blacksmith", "buyback");

      const stdChk = host.querySelector("#ma-craft-std-only");
      if (stdChk) stdChk.addEventListener("change", () => { this.craftStandardOnly = Boolean(stdChk.checked); this.mount(containerId); });

      host.querySelectorAll(".ma-claim-job-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const res = await this.claimJob(btn.getAttribute("data-job"));
          global.dispatchEvent(new CustomEvent("moaath:forge:craft", { detail: res }));
        });
      });

      host.querySelectorAll(".ma-open-anvil").forEach((card) => {
        card.addEventListener("click", () => this.openAnvilModal(card.getAttribute("data-inst")));
      });

      host.querySelectorAll(".ma-wpn-flt").forEach((b) => {
        b.addEventListener("click", () => {
          this.filterCat = b.getAttribute("data-f");
          this.mount(containerId);
        });
      });

      host.querySelectorAll(".ma-bp-inspect-tile").forEach((tile) => {
        tile.addEventListener("click", () => {
          const wid = tile.getAttribute("data-wid");
          const w = filteredWeapons.find((x) => x && x.id === wid);
          if (!w) return;
          const nm = w.ar || w.nameAr || w.id;
          const ic = hub.resolveAssetIcon(w.id);
          const bpRar = String(w.rarity || "common").toLowerCase();
          const dmgM = calcWpnDmgMult303(bpRar, 0);
          const isExcl = w.playerCraftable === false;
          const rec = w.recipe || w.blacksmithRecipe || {};
          const chips = Object.entries(rec).map(([mId, need]) => {
            const have = this._getMatQty(mId, this.craftStandardOnly);
            const mNm = (liveMats[mId] && liveMats[mId].ar) || mId.replace("mat_", "");
            const ok = have >= need;
            return `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:8px;background:#0b1120;border:1px solid ${ok ? "#22c55e66" : "#ef444466"};font-size:11.5px;margin-bottom:4px;"><span>${mNm}</span><b dir="ltr" style="color:${ok ? "#86efac" : "#fca5a5"};unicode-bidi:isolate;">${have} / ${need} ${ok ? "✓" : ""}</b></div>`;
          }).join("");
          const c = hub.showModal(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="color:#fde047;font-size:14.5px;">⚒️ ${nm}</strong>
              <button type="button" id="ma-bp-close" style="padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
            </div>
            <div class="ma-wpn-card303 rar-${bpRar} ${bpRar === "legendary" || bpRar === "mythic" ? "has-shine" : ""}" style="text-align:center;padding:12px;border-radius:14px;margin-bottom:10px;">
              <img src="${ic}" alt="${nm}" style="width:82px;height:82px;object-fit:contain;" onerror="this.src='assets/forge/wpn_iron_blade.webp'" />
              <div style="margin-top:6px;font-size:12px;font-weight:900;color:#4ade80;">⚔️ قوة الضرر الأساسية: ${dmgM}× • ${RARITY_AR[w.rarity] || w.rarity || ""}</div>
              ${w.craftGold !== undefined ? `<div style="font-size:11px;color:#fde047;margin-top:2px;">التكلفة: 🪙 ${w.craftGold} سبيكة/جمر • ♾️ سلاح دائم</div>` : `<div style="font-size:11px;color:#c084fc;margin-top:2px;">حصري من صياغة الحداد الأسطوري غورون</div>`}
            </div>
            <div style="margin-bottom:10px;">${chips || '<div style="font-size:11.5px;color:#94a3b8;text-align:center;">يُصاغ مباشرة عند غورون</div>'}</div>
            <button type="button" id="ma-bp-do-craft" style="width:100%;padding:11px;border:none;border-radius:10px;background:${isExcl ? (bpRar === "mythic" ? "linear-gradient(135deg,#7c3aed,#db2777)" : "linear-gradient(135deg,#0284c7,#2563eb)") : "linear-gradient(135deg,#f59e0b,#d97706)"};color:#fff;font-weight:900;font-size:13px;cursor:pointer;">
              ${isExcl ? (bpRar === "mythic" ? "🔥 انتقل لغورون — الأسلحة الخارقة ←" : "⚒️ انتقل لغورون — النادرة ←") : "⚒️ تصنيع هذا السلاح الآن"}
            </button>
          `);
          const cl = c.querySelector("#ma-bp-close"); if (cl) cl.onclick = () => hub.closeModal();
          const doBtn = c.querySelector("#ma-bp-do-craft");
          if (doBtn) {
            doBtn.onclick = async () => {
              hub.closeModal();
              if (isExcl) {
                const targetWing = bpRar === "mythic" ? "mythic" : "rare10";
                if (global.MoaathBlacksmithKB && typeof global.MoaathBlacksmithKB.setWing === "function") global.MoaathBlacksmithKB.setWing(targetWing);
                hub.open("blacksmith", targetWing);
                return;
              }
              const res = await this.craft(w.id, this.craftStandardOnly);
              global.dispatchEvent(new CustomEvent("moaath:forge:craft", { detail: res }));
            };
          }
        });
      });

      host.querySelectorAll(".ma-craft-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (btn.getAttribute("data-exclusive") === "1") {
            const targetWing = btn.getAttribute("data-wing") || "rare10";
            if (global.MoaathBlacksmithKB && typeof global.MoaathBlacksmithKB.setWing === "function") {
              global.MoaathBlacksmithKB.setWing(targetWing);
            }
            hub.activeTab = "blacksmith";
            hub.renderTab("blacksmith");
            return;
          }
          const res = await this.craft(btn.getAttribute("data-craft"), this.craftStandardOnly);
          global.dispatchEvent(new CustomEvent("moaath:forge:craft", { detail: res }));
        });
      });
    }
  };

  global.MoaathForgeWorkshopUI = ForgeWorkshopUI;
})(typeof window !== "undefined" ? window : globalThis);
