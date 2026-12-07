// Anvil Towers (أبراج السندان) — 24 Roguelike Combat Blessings & Split Extraction Gate v2.6.0 (P2-1)
(function (global) {
  "use strict";

  const MAX_ACTIVE_BLESSINGS = 3;
  const HARD_CAPS = Object.freeze({
    maxActiveBlessings: MAX_ACTIVE_BLESSINGS,
    maxCritChance: 0.65,
    maxFloorTimeBonusSec: 15,
    maxDurabilitySavePct: 0.60,
    maxRareWeightPct: 0.50,
    maxExtraRollChance: 0.35
  });

  const CATEGORY_META = Object.freeze({
    offense:  { ar: "الفتك",  icon: "⚔️", color: "#ef4444", bg: "rgba(239,68,68,0.14)" },
    tempo:    { ar: "الزمن",  icon: "⏳", color: "#38bdf8", bg: "rgba(56,189,248,0.14)" },
    survival: { ar: "النجاة", icon: "🛡️", color: "#22c55e", bg: "rgba(34,197,94,0.14)" },
    greed:    { ar: "الجشع",  icon: "💎", color: "#facc15", bg: "rgba(250,204,21,0.14)" }
  });

  const BLESSINGS_24 = Object.freeze([
    // 1. Offense (الفتك)
    { id: "bless_off_01", cat: "offense",  title: "نصل اللهب الحارق",   icon: "assets/blessings/bless_off_01.webp?v=152", desc: "+15% ضرر السيوف في جميع الطوابق",                  mod: { swordDmgPct: 0.15 } },
    { id: "bless_off_02", cat: "offense",  title: "عين الصقر الحاسمة",  icon: "assets/blessings/bless_off_02.webp?v=152", desc: "+15% فرصة ضربة حرجة CRIT (سقف 65%)",               mod: { critChance: 0.15 } },
    { id: "bless_off_03", cat: "offense",  title: "زخم الكومبو الفتّاك", icon: "assets/blessings/bless_off_03.webp?v=152", desc: "+18% ضرر إضافي عند تحقيق كومبو ×2 فأعلى",          mod: { comboDmgPct: 0.18 } },
    { id: "bless_off_04", cat: "offense",  title: "ساحق الدروع الملكية", icon: "assets/blessings/bless_off_04.webp?v=152", desc: "+25% ضرر مباشر ضد زعماء البوابات والمئويات",        mod: { bossDmgPct: 0.25 } },
    { id: "bless_off_05", cat: "offense",  title: "فيض الضرر الفائض",   icon: "assets/blessings/bless_off_05.webp?v=152", desc: "+20% نقل للضرر الفائض كضربة افتتاحية للطابق التالي", mod: { overkillPct: 0.20 } },
    { id: "bless_off_06", cat: "offense",  title: "مطرقة السندان الخارقة", icon: "assets/blessings/bless_off_06.webp?v=152", desc: "+22% ضرر القطع الخارقة والمهارات",                mod: { specialDmgPct: 0.22 } },

    // 2. Tempo (الزمن)
    { id: "bless_tmp_01", cat: "tempo",    title: "رمل السندان الذهبي",  icon: "assets/blessings/bless_tmp_01.webp?v=152", desc: "+1 حركة تكتيكية إضافية كل طابقين في رحلتك",        mod: { floorTimeBonusSec: 3 } },
    { id: "bless_tmp_02", cat: "tempo",    title: "ساعة الصقيع الساكن",  icon: "assets/blessings/bless_tmp_02.webp?v=152", desc: "+1 حركة عند كل زعيم بوابة + تأخير هجمته",       mod: { floorFreezeSec: 3 } },
    { id: "bless_tmp_03", cat: "tempo",    title: "تسارع الساعات",      icon: "assets/blessings/bless_tmp_03.webp?v=152", desc: "كل قطعتي ساعة تمنحان +1 حركة فورية (بدلاً من 3)",           mod: { clockTileBonusSec: 0.5 } },
    { id: "bless_tmp_04", cat: "tempo",    title: "شحنة البرق السريع",  icon: "assets/blessings/bless_tmp_04.webp?v=152", desc: "+25% سرعة شحن المهارة الخاصة للشخصية",             mod: { skillChargePct: 0.25 } },
    { id: "bless_tmp_05", cat: "tempo",    title: "إبطاء الحارس",       icon: "assets/blessings/bless_tmp_05.webp?v=152", desc: "+1 حركة تأخير إضافية لعدّاد هجمة الزعيم",            mod: { bossDelaySec: 2.5 } },
    { id: "bless_tmp_06", cat: "tempo",    title: "انطلاقة السندان",    icon: "assets/blessings/bless_tmp_06.webp?v=152", desc: "تبدأ كل طابق جديد بشحن +25% في المهارة الخاصة",    mod: { startSkillCharge: 25 } },

    // 3. Survival (النجاة)
    { id: "bless_srv_01", cat: "survival", title: "طلاء الفولاذ المصفّح", icon: "assets/blessings/bless_srv_01.webp?v=152", desc: "حماية الرقعة من العوائق + تأخير هجمات الزعماء",  mod: { bossDelaySec: 1.5, hazardResist: 1 } },
    { id: "bless_srv_02", cat: "survival", title: "درع الجمر الواقي",   icon: "assets/blessings/bless_srv_02.webp?v=152", desc: "امتصاص انفجار القنابل الموقوتة وحماية الحركات", mod: { bossDelaySec: 1.0, bombShield: 1 } },
    { id: "bless_srv_03", cat: "survival", title: "قلب الصمود",         icon: "assets/blessings/bless_srv_03.webp?v=152", desc: "+1 حركة إضافية عند كل كومبو ×3 (كل دورين)",              mod: { comboTimeBonusSec: 1.5 } },
    { id: "bless_srv_04", cat: "survival", title: "مُبدّد الصقيع",      icon: "assets/blessings/bless_srv_04.webp?v=152", desc: "صدّ عوائق الصقيع والأقفال وتثبيت الرقعة",   mod: { floorTimeBonusSec: 1.0, hazardResist: 1 } },
    { id: "bless_srv_05", cat: "survival", title: "ثبات السندان",       icon: "assets/blessings/bless_srv_05.webp?v=152", desc: "+1 خلط طوارئ مجاني فوراً + زيادة سرعة الكومبو",    mod: { extraShuffle: 1, comboDmgPct: 0.08 } },
    { id: "bless_srv_06", cat: "survival", title: "نفس الناجي الأخير",  icon: "assets/blessings/bless_srv_06.webp?v=152", desc: "إنقاذ تلقائي +3 حركات مرة واحدة عند الوصول لحركة 1", mod: { lastBreathSec: 6 } },

    // 4. Greed (الجشع)
    { id: "bless_grd_01", cat: "greed",    title: "عين المنقّب",        icon: "assets/blessings/bless_grd_01.webp?v=152", desc: "+25% وزن سقوط الخامات النادرة في البوابات القادمة", mod: { rareWeightPct: 0.25 } },
    { id: "bless_grd_02", cat: "greed",    title: "حقيبة الجشع",        icon: "assets/blessings/bless_grd_02.webp?v=152", desc: "+15% فرصة سحب خامة إضافية (ضمن سقف الوعاء 20%)",   mod: { extraRollChance: 0.15 } },
    { id: "bless_grd_03", cat: "greed",    title: "صائد الشظايا",       icon: "assets/blessings/bless_grd_03.webp?v=152", desc: "+30% وزن شظايا الزعماء والمخططات النادرة",         mod: { rareWeightPct: 0.30 } },
    { id: "bless_grd_04", cat: "greed",    title: "توهّج الكنز",        icon: "assets/blessings/bless_grd_04.webp?v=152", desc: "+10% وزن الخامات النادرة + 20% نقاط إضافية",       mod: { rareWeightPct: 0.10, scorePct: 0.20 } },
    { id: "bless_grd_05", cat: "greed",    title: "سبائك المخاطرة",     icon: "assets/blessings/bless_grd_05.webp?v=152", desc: "+20% فرصة سحب خامة إضافية (ضمن سقف الوعاء 20%)",   mod: { extraRollChance: 0.20 } },
    { id: "bless_grd_06", cat: "greed",    title: "بركة قافلة السندان", icon: "assets/blessings/bless_grd_06.webp?v=152", desc: "+20% وزن خامات نادرة + +8% ضرر ضد الزعماء",        mod: { rareWeightPct: 0.20, bossDmgPct: 0.08 } }
  ]);

  const BLESSING_MAP = {};
  BLESSINGS_24.forEach((b) => { BLESSING_MAP[b.id] = b; });

  function aggregateLoot(items) {
    const map = new Map();
    (items || []).forEach((d) => {
      if (!d || !d.item_id) return;
      const key = `${d.item_id}::${d.quality || "standard"}`;
      if (map.has(key)) {
        map.get(key).qty += Number(d.qty || 1);
      } else {
        map.set(key, { item_id: d.item_id, qty: Number(d.qty || 1), quality: d.quality || "standard" });
      }
    });
    return Array.from(map.values());
  }

  function computeCappedMods(activeIds) {
    const totals = {
      swordDmgPct: 0,
      critChance: 0,
      comboDmgPct: 0,
      bossDmgPct: 0,
      overkillPct: 0,
      specialDmgPct: 0,
      floorTimeBonusSec: 0,
      floorFreezeSec: 0,
      clockTileBonusSec: 0,
      skillChargePct: 0,
      bossDelaySec: 0,
      startSkillCharge: 0,
      durabilitySavePct: 0,
      bombShield: 0,
      comboTimeBonusSec: 0,
      hazardResist: 0,
      extraShuffle: 0,
      lastBreathSec: 0,
      rareWeightPct: 0,
      extraRollChance: 0,
      scorePct: 0
    };
    (activeIds || []).forEach((raw) => {
      const id = typeof raw === "string" ? raw : (raw && raw.id);
      const def = BLESSING_MAP[id];
      if (!def || !def.mod) return;
      Object.keys(def.mod).forEach((k) => {
        if (totals[k] !== undefined) totals[k] += Number(def.mod[k] || 0);
      });
    });

    // Enforce Constitution v3.2 Hard Caps
    totals.critChance = Math.min(HARD_CAPS.maxCritChance, Number(totals.critChance.toFixed(2)));
    totals.floorTimeBonusSec = Math.min(HARD_CAPS.maxFloorTimeBonusSec, Number(totals.floorTimeBonusSec.toFixed(1)));
    totals.durabilitySavePct = Math.min(HARD_CAPS.maxDurabilitySavePct, Number(totals.durabilitySavePct.toFixed(2)));
    totals.rareWeightPct = Math.min(HARD_CAPS.maxRareWeightPct, Number(totals.rareWeightPct.toFixed(2)));
    totals.extraRollChance = Math.min(HARD_CAPS.maxExtraRollChance, Number(totals.extraRollChance.toFixed(2)));
    totals.floorFreezeSec = Math.min(8, Number(totals.floorFreezeSec.toFixed(1)));
    totals.startSkillCharge = Math.min(75, Math.round(totals.startSkillCharge));
    return totals;
  }

  function drawBalancedThree(activeIds) {
    const ownedSet = new Set((activeIds || []).map((x) => (typeof x === "string" ? x : x && x.id)));
    const mods = computeCappedMods(activeIds);
    const cats = ["offense", "tempo", "survival", "greed"];
    // Shuffle categories to pick 3 distinct categories
    for (let i = cats.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = cats[i]; cats[i] = cats[j]; cats[j] = tmp;
    }
    const picked = [];
    for (const cat of cats) {
      if (picked.length >= 3) break;
      let pool = BLESSINGS_24.filter((b) => b.cat === cat && !ownedSet.has(b.id));
      // Filter out capped-out blessings if alternatives exist
      const uncapped = pool.filter((b) => {
        if (b.mod.critChance && mods.critChance >= HARD_CAPS.maxCritChance) return false;
        if (b.mod.floorTimeBonusSec && mods.floorTimeBonusSec >= HARD_CAPS.maxFloorTimeBonusSec) return false;
        if (b.mod.durabilitySavePct && !b.mod.rareWeightPct && mods.durabilitySavePct >= HARD_CAPS.maxDurabilitySavePct) return false;
        return true;
      });
      if (uncapped.length) pool = uncapped;
      if (!pool.length) pool = BLESSINGS_24.filter((b) => b.cat === cat);
      if (pool.length) {
        picked.push(pool[Math.floor(Math.random() * pool.length)]);
      }
    }
    return picked;
  }

  function renderSplitExtractionGateModal({ modalEl, bd, engine, onExtractSafe, onContinueWithBlessing }) {
    if (!modalEl) return false;
    const hub = global.MoaathForgeHub;
    const client = global.MoaathForgeTowerClient;
    const rawPending = (client && client.activeRun && client.activeRun.pending_loot) || [];
    const groupedLoot = aggregateLoot(rawPending);
    const matsMap = (hub && hub.liveCatalog && hub.liveCatalog.materials) || (global.FORGE_CATALOG && global.FORGE_CATALOG.MATERIALS) || {};
    const totalIngots = groupedLoot.reduce((sum, d) => {
      if (d.quality === "low_grade") return sum;
      const p = Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0);
      return sum + p * Number(d.qty || 1);
    }, 0);

    const activeIds = (engine && Array.isArray(engine.activeBlessings)) ? engine.activeBlessings : [];
    const curMods = computeCappedMods(activeIds);
    const choices = drawBalancedThree(activeIds);
    let selectedId = choices[0] ? choices[0].id : null;
    let replaceIdx = -1;

    const lootChipsHtml = groupedLoot.length
      ? groupedLoot.map((d) => {
          const icon = hub ? hub.resolveAssetIcon(d.item_id) : "assets/forge/mat_scrap.webp";
          const nm = hub ? hub.getItemNameAr(d.item_id) : d.item_id;
          const isStd = d.quality !== "low_grade";
          return `
            <div style="display:flex;align-items:center;gap:5px;padding:4px 7px;border-radius:8px;background:rgba(2,6,23,0.82);border:1px solid ${isStd ? "#f59e0b88" : "#475569"};font-size:10px;color:#f8fafc;">
              <img src="${icon}" alt="" style="width:20px;height:20px;object-fit:contain;" />
              <span style="font-weight:800;">${nm}</span>
              <b style="color:#fde047;">×${Number(d.qty).toLocaleString("en-US")}</b>
            </div>
          `;
        }).join("")
      : `<div style="font-size:10.5px;color:#94a3b8;padding:4px 0;">⏳ جاري تثبيت غنائم البوابة في حقيبتك المعلّقة...</div>`;

    const capsSummaryHtml = `
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:6px 0 8px;">
        <span style="font-size:9.5px;padding:2px 7px;border-radius:999px;background:#0b1120;border:1px solid #ef444466;color:#fca5a5;">⚔️ حرجة: ${Math.round(curMods.critChance * 100)}%/65%</span>
        <span style="font-size:9.5px;padding:2px 7px;border-radius:999px;background:#0b1120;border:1px solid #38bdf866;color:#7dd3fc;">⏳ وقت: +${curMods.floorTimeBonusSec}ث/+15ث</span>
        <span style="font-size:9.5px;padding:2px 7px;border-radius:999px;background:#0b1120;border:1px solid #22c55e66;color:#86efac;">🛡️ صمود: ${curMods.hazardResist || 0} عوائق • ${curMods.bombShield || 0} قنابل</span>
      </div>
    `;

    const buildCardsHtml = () => choices.map((b) => {
      const cm = CATEGORY_META[b.cat] || CATEGORY_META.offense;
      const isSel = b.id === selectedId;
      return `
        <button type="button" class="ma-rl-card-v3" data-bid="${b.id}" style="width:100%;display:flex;align-items:center;gap:9px;padding:8px 9px;border-radius:12px;border:2px solid ${isSel ? cm.color : "#334155"};background:${isSel ? cm.bg : "rgba(7,12,24,0.88)"};color:#f8fafc;text-align:right;cursor:pointer;transition:transform 0.12s ease;box-shadow:${isSel ? `0 0 14px ${cm.color}55` : "none"};">
          <img src="${b.icon}" alt="${b.title}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;border:1.5px solid ${cm.color};background:#020617;flex-shrink:0;" onerror="this.outerHTML='<div style=width:46px;height:46px;border-radius:10px;border:1.5px solid ${cm.color};background:${cm.bg};display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;>${cm.icon}</div>'" />
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
              <strong style="font-size:12px;color:#fff;">${b.title}</strong>
              <span style="font-size:9.5px;padding:1px 6px;border-radius:999px;background:#020617;border:1px solid ${cm.color};color:${cm.color};font-weight:900;">${cm.icon} ${cm.ar}</span>
            </div>
            <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;line-height:1.35;">${b.desc}</div>
          </div>
        </button>
      `;
    }).join("");

    const cardEl = modalEl.querySelector(".tm-modal-card");
    if (!cardEl) return false;
    cardEl.style.maxWidth = "440px";
    cardEl.style.width = "96%";
    cardEl.style.maxHeight = "92vh";
    cardEl.style.overflowY = "auto";
    cardEl.style.padding = "12px";

    const renderInner = () => {
      const selObj = choices.find((c) => c.id === selectedId) || choices[0];
      cardEl.innerHTML = `
        <div style="text-align:center;margin-bottom:6px;">
          <div style="font-size:15px;font-weight:900;color:#fde047;">👑 هزمت زعيم الطابق ${Number(bd.defeatedFloor || 5).toLocaleString("en-US")} — بوابة الاستخراج</div>
          <div style="font-size:10.5px;color:#94a3b8;">اختر بين <b>تأمين غنائمك الآن</b> أو <b>المخاطرة للصعود مع بركة قتالية</b>!</div>
          ${capsSummaryHtml}
        </div>

        <!-- Split High-Tension Gate: Golden Safety (Right/Top) vs Fiery Risk (Left/Bottom) -->
        <div style="display:grid;grid-template-columns:1fr;gap:10px;">
          <!-- GOLDEN SAFETY ZONE -->
          <div style="background:linear-gradient(155deg,rgba(245,158,11,0.16),rgba(15,23,42,0.95));border:1.5px solid #f59e0b;border-radius:14px;padding:10px;text-align:right;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="color:#fde047;font-size:12.5px;">🛡️ الأمان الذهبي (استخراج فوري)</strong>
              <span id="ma-split-loot-val" style="font-size:11px;font-weight:900;color:#4ade80;">${totalIngots > 0 ? `~${totalIngots.toLocaleString("en-US")} سبيكة` : (groupedLoot.length ? `⚒️ ${groupedLoot.reduce((s, d) => s + Number(d.qty || 1), 0)} غنيمة تدريب` : "⏳ جاري التثبيت...")}</span>
            </div>
            <div id="ma-split-loot-chips" style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;">${lootChipsHtml}</div>
            <button type="button" id="ma-split-extract-btn" style="width:100%;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;box-shadow:0 4px 14px rgba(21,128,61,0.45);">
              🛡️ استخراج آمن وتأمين الغنائم الآن
            </button>
          </div>

          <!-- FIERY RISK ZONE (Max 3 Active Blessings — Swap UI when full!) -->
          ${(() => {
            const curSlots = (activeIds || []).slice(0, MAX_ACTIVE_BLESSINGS);
            const isFull = curSlots.length >= MAX_ACTIVE_BLESSINGS;
            if (isFull && (replaceIdx < 0 || replaceIdx >= MAX_ACTIVE_BLESSINGS)) replaceIdx = 0;
            const slotsBarHtml = curSlots.length ? `
              <div style="margin-bottom:8px;padding:7px;border-radius:10px;background:rgba(2,6,23,0.75);border:1px solid ${isFull ? "#f59e0b" : "#334155"};">
                <div style="font-size:10px;font-weight:900;color:${isFull ? "#fde047" : "#94a3b8"};margin-bottom:5px;">
                  ${isFull ? "⚠️ لديك الحد الأقصى (3/3 بركات) — اختر الخانة التي تريد استبدالها:" : `✨ بركاتك النشطة حالياً (${curSlots.length}/3):`}
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">
                  ${curSlots.map((bid, sIdx) => {
                    const bm = BLESSING_MAP[bid];
                    const cm = bm ? (CATEGORY_META[bm.cat] || CATEGORY_META.offense) : CATEGORY_META.offense;
                    const pickedRep = isFull && replaceIdx === sIdx;
                    return `<button type="button" class="ma-rl-slot-rep" data-sidx="${sIdx}" style="padding:5px 4px;border-radius:8px;border:1.5px solid ${pickedRep ? "#facc15" : cm.color + "77"};background:${pickedRep ? "rgba(250,204,21,0.2)" : "#0b1120"};color:#fff;font-size:9.5px;font-weight:800;cursor:${isFull ? "pointer" : "default"};text-align:center;">
                      <div>${cm.icon} ${bm ? bm.title : "بركة"}</div>
                      ${isFull ? `<div style="font-size:8.5px;color:${pickedRep ? "#fde047" : "#94a3b8"};margin-top:2px;">${pickedRep ? "✓ ستُستبدل" : "اضغط للاستبدال"}</div>` : ""}
                    </button>`;
                  }).join("")}
                </div>
              </div>` : "";
            return `
              <div style="background:linear-gradient(155deg,rgba(220,38,38,0.18),rgba(15,23,42,0.96));border:1.5px solid #ef4444;border-radius:14px;padding:10px;text-align:right;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
                  <strong style="color:#fca5a5;font-size:12.5px;">🔥 المخاطرة النارية (${isFull ? "استبدال 1 من 3" : `بركة ${curSlots.length + 1} من 3`})</strong>
                  <span style="font-size:10.5px;padding:2px 7px;border-radius:999px;background:#020617;border:1px solid #f97316;color:#fdba74;font-weight:900;">مضاعف ×${bd.nextMultiplier || 1.25}</span>
                </div>
                ${slotsBarHtml}
                <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:9px;">
                  ${buildCardsHtml()}
                </div>
                <button type="button" id="ma-split-risk-btn" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,#f97316,#dc2626);color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;box-shadow:0 4px 16px rgba(220,38,38,0.5);">
                  ${isFull ? `🔄 استبدال الخانة #${replaceIdx + 1} بـ «${selObj ? selObj.title : "البركة"}» ومتابعة الصعود` : `🔥 أخذ «${selObj ? selObj.title : "البركة"}» ومتابعة الصعود`}
                </button>
                ${isFull ? `<button type="button" id="ma-split-keep-btn" style="width:100%;margin-top:6px;padding:8px;border:1px solid #475569;border-radius:9px;background:#0b1120;color:#cbd5e1;font-size:11.5px;font-weight:800;cursor:pointer;">⏭️ الاحتفاظ ببركاتي الـ 3 الحالية ومتابعة الصعود</button>` : ""}
              </div>
            `;
          })()}
        </div>
      `;

      cardEl.querySelectorAll(".ma-rl-card-v3").forEach((btn) => {
        btn.onclick = () => {
          selectedId = btn.getAttribute("data-bid");
          renderInner();
        };
      });

      const extBtn = cardEl.querySelector("#ma-split-extract-btn");
      if (extBtn) {
        extBtn.onclick = () => {
          extBtn.disabled = true;
          extBtn.textContent = "⏳ جاري تأمين الغنائم...";
          modalEl.style.display = "none";
          if (typeof onExtractSafe === "function") onExtractSafe();
        };
      }

      cardEl.querySelectorAll(".ma-rl-slot-rep").forEach((sb) => {
        sb.onclick = () => {
          if ((activeIds || []).length >= MAX_ACTIVE_BLESSINGS) {
            replaceIdx = Number(sb.getAttribute("data-sidx") || 0);
            renderInner();
          }
        };
      });

      const riskBtn = cardEl.querySelector("#ma-split-risk-btn");
      if (riskBtn) {
        riskBtn.onclick = () => {
          modalEl.style.display = "none";
          if (typeof onContinueWithBlessing === "function") {
            onContinueWithBlessing(selectedId, BLESSING_MAP[selectedId] || null, replaceIdx);
          }
        };
      }
      const keepBtn = cardEl.querySelector("#ma-split-keep-btn");
      if (keepBtn) {
        keepBtn.onclick = () => {
          modalEl.style.display = "none";
          if (typeof onContinueWithBlessing === "function") {
            onContinueWithBlessing(null, null, -1);
          }
        };
      }
    };

    renderInner();
    modalEl.style.display = "flex";
    // v3.1.2: Auto-refresh pending loot chips if checkpoint response finishes shortly after modal opens
    if (!groupedLoot.length) {
      let tries = 0;
      const pollId = setInterval(() => {
        tries++;
        if (modalEl.style.display !== "flex" || tries > 22) { clearInterval(pollId); return; }
        refreshPendingLootIfOpen();
        const curP = (client && client.activeRun && client.activeRun.pending_loot) || [];
        if (curP.length) clearInterval(pollId);
      }, 350);
    }
    return true;
  }

  function refreshPendingLootIfOpen() {
    const chipsEl = document.getElementById("ma-split-loot-chips");
    const valEl = document.getElementById("ma-split-loot-val");
    if (!chipsEl && !valEl) return;
    const hub = global.MoaathForgeHub;
    const client = global.MoaathForgeTowerClient;
    const rawPending = (client && client.activeRun && client.activeRun.pending_loot) || [];
    const groupedLoot = aggregateLoot(rawPending);
    const matsMap = (hub && hub.liveCatalog && hub.liveCatalog.materials) || (global.FORGE_CATALOG && global.FORGE_CATALOG.MATERIALS) || {};
    const totalIngots = groupedLoot.reduce((sum, d) => {
      if (d.quality === "low_grade") return sum;
      const p = Number((matsMap[d.item_id] && matsMap[d.item_id].refPrice) || 0);
      return sum + p * Number(d.qty || 1);
    }, 0);
    if (valEl) {
      valEl.textContent = totalIngots > 0
        ? `~${totalIngots.toLocaleString("en-US")} سبيكة`
        : (groupedLoot.length ? `⚒️ ${groupedLoot.reduce((s, d) => s + Number(d.qty || 1), 0)} غنيمة تدريب` : "⏳ جاري التثبيت...");
    }
    if (chipsEl && groupedLoot.length) {
      chipsEl.innerHTML = groupedLoot.map((d) => {
        const icon = hub ? hub.resolveAssetIcon(d.item_id) : "assets/forge/mat_scrap.webp";
        const nm = hub ? hub.getItemNameAr(d.item_id) : d.item_id;
        const isStd = d.quality !== "low_grade";
        return `
          <div style="display:flex;align-items:center;gap:5px;padding:4px 7px;border-radius:8px;background:rgba(2,6,23,0.82);border:1px solid ${isStd ? "#f59e0b88" : "#475569"};font-size:10px;color:#f8fafc;">
            <img src="${icon}" alt="" style="width:20px;height:20px;object-fit:contain;" />
            <span style="font-weight:800;">${nm}</span>
            <b style="color:#fde047;">×${Number(d.qty).toLocaleString("en-US")}</b>
          </div>
        `;
      }).join("");
    }
  }

  global.AnvilRoguelikeBlessingsV3 = {
    version: "4.2.0",
    refreshPendingLootIfOpen,
    HARD_CAPS,
    CATEGORY_META,
    BLESSINGS_24,
    BLESSING_MAP,
    aggregateLoot,
    computeCappedMods,
    drawBalancedThree,
    renderSplitExtractionGateModal
  };
})(typeof window !== "undefined" ? window : globalThis);
