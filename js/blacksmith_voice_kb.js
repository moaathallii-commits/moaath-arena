// Moaath Arena — Legendary Blacksmith (+SS) Sanctuary v2.4.2
// Full 4-Wing RPG Sanctuary: Exclusive Tools | Floor-500 Mythic Forge | 100% Instant Buyback | Safe AI Chat & Lore Codex
(function (global) {
  "use strict";

  const QUICK_PROMPTS = [
    "مرحباً أيها الحداد الأسطوري",
    "كيف أصل للطابق 500؟",
    "ما فائدة الأدوات الست؟",
    "ما الفرق بين الخامة الأصلية والتذكرة؟",
    "كيف أستخدم حجر الحماية ومطرقة الصقل؟",
    "كيف أبيع في السوق؟"
  ];

  const TOOL_META_AR = {
    tool_fury_draught: {
      scope: "⚡ داخل البرج",
      desc: "يشحن طاقة أبطالك الـ 3 ومهارة الكتاب فوراً إلى 100% لإطلاق عاصفة السندان."
    },
    tool_runic_aegis: {
      scope: "🛡️ داخل البرج",
      desc: "يصدّ هجمة الزعيم القادمة ويؤخّر عدّاد هجمته دورين مع حماية الرقعة."
    },
    tool_safe_pouch: {
      scope: "🎒 داخل البرج",
      desc: "يؤمّن أثمن خامة في حقيبتك المعلّقة تلقائياً حتى لو نفدت حركاتك."
    },
    tool_hunter_charm: {
      scope: "🍀 داخل البرج",
      desc: "يرفع وزن سقوط الخامات النادرة وشظايا الزعماء في البوابات القادمة."
    },
    tool_protect_stone: {
      scope: "⚒️ في السندان",
      desc: "يحمي سلاحك عند التطوير في السندان ويمنع أي خسارة في مستواه عند الفشل."
    },
    tool_celestial_elixir: {
      scope: "✨ داخل البرج",
      desc: "يجمع بين الصهر الفائق (+3 مستويات) والاندفاع الذهبي ×1.5 لمدة 5 حركات."
    },
    tool_guild_elixir: {
      scope: "⚡ داخل البرج",
      desc: "يضاعف الكومبو وشحن الفريق ×1.5 لمدة 5 حركات كاملة."
    },
    tool_field_oil: {
      scope: "🔥 داخل البرج",
      desc: "يزيد قوة سلاحك +3 مستويات لمدة 4 حركات داخل البرج."
    },
    tool_instant_extract: {
      scope: "🗼 داخل البرج",
      desc: "خروج فوري آمن من أي طابق مع حفظ 100% من غنائمك المعلّقة عند الخطر."
    },
    tool_bomb_defuser: {
      scope: "🗼 داخل البرج",
      desc: "يكشف القنابل الموقوتة للزعماء ويُبطلها فوراً، ويزيل حجاب الظلام عن المكعبات المخفية."
    },
    tool_bomb_detector: {
      scope: "🗼 داخل البرج",
      desc: "يكشف القنابل الموقوتة للزعماء ويُبطلها فوراً، ويزيل حجاب الظلام عن المكعبات المخفية."
    },
    tool_chrono_vial: {
      scope: "🗼 داخل البرج",
      desc: "يمنحك +3 حركات تكتيكية فورية ويؤخّر هجمة الزعيم دورين كاملين."
    },
    tool_overforge_elixir: {
      scope: "🔥 رفع مؤقت (حد 2/جولة)",
      desc: "يرفع مستوى سلاحك +3 مستويات مؤقتاً لمدة 4 حركات كاملة لحسم الزعماء."
    },
    tool_golden_surge: {
      scope: "⚡ اندفاع مؤقت (حد 2/جولة)",
      desc: "يضاعف الكومبو وشحن أبطالك ×1.5 لمدة 5 حركات كاملة مع شحن فوري +35%."
    },
    tool_arcane_charge: {
      scope: "🗼 داخل البرج",
      desc: "يشحن طاقة كتاب المهارات السحري فوراً لإطلاق ضربة عنصرية قاضية."
    },
    tool_master_temper: {
      scope: "⚒️ في السندان",
      desc: "يرفع نسبة نجاح تطوير سلاحك في السندان بنسبة +15% إضافية مضمونة."
    }
  };

  const MYTHIC_LORE_MAP = {
    wpn_mythic_inferno: {
      towerAr: "قمة الطابق 500 — برج اللهب والرماد",
      elemLabel: "🔥 نار بركانية",
      color: "#f97316",
      perkAr: "ضرر حارق هائل يذيب دروع زعماء برج الأساطير الأربعة."
    },
    wpn_mythic_tempest: {
      towerAr: "قمة الطابق 500 — برج الصقيع والعاصفة",
      elemLabel: "❄️ صقيع وعاصفة",
      color: "#38bdf8",
      perkAr: "تجميد ممتد وصواعق متسلسلة تضاعف سرعة تصفية الطوابق."
    },
    wpn_mythic_plague: {
      towerAr: "قمة الطابق 500 — برج الجذور والسموم",
      elemLabel: "🌿 طبيعة وسموم",
      color: "#22c55e",
      perkAr: "سموم تراكمية تستنزف صحة الزعماء مع استعادة ذاتية للمتانة."
    },
    wpn_mythic_eclipse: {
      towerAr: "قمة الطابق 500 — برج الفجر والكسوف",
      elemLabel: "☀️ ضوء وظلام",
      color: "#eab308",
      perkAr: "توازن سماوي نادر يضاعف ضربات الكومبو ويحطم هالات الظلام."
    }
  };

  const LORE_CODEX_CHAPTERS = [
    {
      id: "ch_towers",
      title: "📜 الفصل 1: ميثاق الأبراج الأربعة العنصرية",
      unlockFloor: 0,
      text: "بُنيت الأبراج الأربعة فوق شقوق طاقة قديمة؛ كل 5 طوابق يقف حارس عنصري، وكل 25 إلى 50 طابقاً تُفتح محطة حفظ دائمة حتى الطابق 450، بينما تتربّع المخططات الخارقة فوق قمة الطابق 500."
    },
    {
      id: "ch_four_legends",
      title: "👑 الفصل 2: سر برج الأساطير الأربعة",
      unlockFloor: 0,
      text: "تُغذّى خزينة برج الأساطير الأربعة تلقائياً بنسبة 5% من رسوم كل الأبراج العنصرية! ولا يجرؤ على عبور بوابته إلا من صقل لديه الحداد الأسطوري أحد الأسلحة الخارقة الأربعة."
    },
    {
      id: "ch_materials",
      title: "💎 الفصل 3: قانون المعدن الأصيل وخامات التذاكر",
      unlockFloor: 0,
      text: "المعدن المستخرج من الدخول المدفوع يحمل نقاءً أصيلاً (Standard)، لذلك أشتريه منك فوراً بـ 100% من قيمته. أما خامات التذاكر المجانية فهي للتدريب والتصنيع في الورشة فقط، وتُستهلك تلقائياً قبل خاماتك الأصلية."
    },
    {
      id: "ch_tools",
      title: "🧰 الفصل 4: حِرفة الأدوات الست (+SS)",
      unlockFloor: 0,
      text: "ابتكرتُ هذه الأدوات الست عندما كنت مغامراً بتصنيف +SS؛ مفتاح الاستخراج الفوري أنقذني في الطابق 480، ومطرقة الصقل صنعت أعظم نصل +10 عرفته الساحة."
    },
    {
      id: "ch_anvil",
      title: "⚒️ الفصل 5: وصايا السندان وعدّاد الرحمة",
      unlockFloor: 0,
      text: "لا تخشَ طرق الحديد فوق +5! كل محاولة فاشلة تشحن عدّاد الرحمة (Pity) لترتفع فرصتك القادمة، ومع «حجر الحماية» يبقى مستوى سلاحك مصوناً لا يتراجع أبداً."
    }
  ];

  const RARE_MAT_IDS = new Set(["mat_protect_stone", "mat_blueprint", "mat_energy_core"]);

  const BlacksmithSanctuary = {
    activeWing: "commission", // "commission" | "tools" | "mythic" | "buyback" | "chat"
    commissionFilter: "all",
    commissionTower: "tower_flame_ash",
    commissionStdOnly: false,
    openCodexId: "",
    sellQtys: {},
    pendingRareConfirmId: "",
    confirmBulkSell: false,
    messages: [
      {
        role: "npc",
        text: "أهلاً بك عند سنداني المشتعل يا مغامر! أنا الحداد الأسطوري (+SS)؛ اسألني عن الأبراج الخمسة، أدواتي الست، صقل الأسلحة الخارقة، أو بيع خاماتك الأصلية."
      }
    ],

    setWing(wing) {
      if (["commission", "tools", "mythic", "buyback", "chat"].includes(wing)) {
        this.activeWing = wing;
      }
    },

    async ask(question) {
      const q = String(question || "").trim();
      if (!q) return { ok: false, messageAr: "اكتب سؤالك للحداد الأسطوري أولاً." };
      const history = this.messages.slice(-7, -1).map((m) => ({ role: m.role, text: m.text }));
      if (global.MoaathBlacksmithVoice) global.MoaathBlacksmithVoice.bumpInteraction(1);
      return global.MoaathForgeHub.apiPost("/api/blacksmith/ask", {
        question: q,
        history,
        prefer_ai: true
      });
    },

    _computeDynamicGreeting(hub) {
      const st = hub.playerState || {};
      const inv = st.inventory || {};
      const mats = inv.materials || {};
      const weapons = Object.values(inv.weapons || {});
      const liveMats = (hub.liveCatalog && hub.liveCatalog.materials) || {};

      // Priority 1: Player holds a Floor-500 Mythic Blueprint!
      const heldMythicBp = Object.keys(mats).find(
        (id) => id.startsWith("bp_mythic_") && Number((mats[id] && mats[id].standard) || 0) > 0
      );
      if (heldMythicBp) {
        return `🔥 أشمّ عبق قمة الطابق 500! أحضرتَ «${hub.getItemNameAr(heldMythicBp)}» يا بطل — افتح جناح «الأسلحة الخارقة» لأصقله لك الآن!`;
      }

      // v3.0.2: Eternal weapons — durability warnings removed!

      // Priority 3: Player holds sellable standard materials
      let sellVal = 0;
      Object.entries(mats).forEach(([mId, b]) => {
        const std = Number((b && b.standard) || 0);
        if (std > 0) sellVal += std * Number((liveMats[mId] && liveMats[mId].refPrice) || 0);
      });
      if (sellVal > 0) {
        return `🪙 في حقيبتك خامات أصلية بقيمة ${sellVal.toLocaleString("en-US")} سبيكة! أشتريها منك فوراً بنسبة 100% في جناح «بيع للحداد».`;
      }

      // Default majestic greeting
      return "⚒️ الجمر متّقد وسنداني جاهز! اختر أدواتي التكتيكية الست، تفقّد الأسلحة الخارقة، أو اسألني عمّا يخطر ببالك.";
    },

    _renderCommissionWing(hub) {
      const live = (hub && hub.liveCatalog) || {};
      const allWeapons = Object.values(
        (live.weapons && Object.keys(live.weapons).length ? live.weapons : (global.FORGE_CATALOG && global.FORGE_CATALOG.WEAPONS)) || {}
      ).filter((w) => w && typeof w === "object" && w.playerCraftable !== false);
      const liveMats = live.materials || (global.FORGE_CATALOG && global.FORGE_CATALOG.MATERIALS) || {};
      const myMats = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
      const rawQ = hub.playerState && hub.playerState.forge_queue;
      const forgeQueue = Array.isArray(rawQ) ? rawQ : Object.values(rawQ || {}).filter((j) => j && !j.claimed);

      const getQty = (mId) => {
        const b = myMats[mId] || {};
        return this.commissionStdOnly ? Number(b.standard || 0) : (Number(b.standard || 0) + Number(b.low_grade || 0));
      };
      const canCraft = (w) => {
        if (!w || !w.recipe) return false;
        return Object.entries(w.recipe).every(([mId, need]) => getQty(mId) >= Number(need || 0));
      };

      const towerAdvice = {
        tower_flame_ash:    { label: "🔥 اللهب",    tip: "لبرج اللهب والرماد: أنصحك بسلاح جليدي أو فولاذي متين لكسر درع الرماد!" },
        tower_frost_storm:  { label: "❄️ الصقيع",   tip: "لبرج الصقيع والعاصفة: السلاح الناري يذيب التجميد ويضاعف ضررك!" },
        tower_roots_venom:  { label: "🌿 السموم",   tip: "لبرج الجذور والسموم: سلاح بمتانة عالية وضرر سريع لإيقاف تجدد الزعيم!" },
        tower_dawn_eclipse: { label: "🌑 الكسوف",   tip: "لبرج الكسوف والفجر: اصنع سلاحاً ملحمياً أو أسطورياً (+7 فأعلى)!" },
        tower_four_legends: { label: "👑 الأساطير", tip: "لبرج الأساطير الأربعة: اصقل سلاحاً خارقاً (+SS) من جناح «الخارقة (4)»!" }
      };
      const curAdv = towerAdvice[this.commissionTower] || towerAdvice.tower_flame_ash;

      const filtered = allWeapons.filter((w) => {
        if (this.commissionFilter === "ready") return canCraft(w);
        if (this.commissionFilter === "basic") return !w.element || w.element === "none";
        if (this.commissionFilter === "elemental") return w.element && w.element !== "none";
        return true;
      });

      const queueHtml = forgeQueue.length ? `
        <div style="background:rgba(245,158,11,0.14);border:1px solid #f59e0b;border-radius:10px;padding:8px;margin-bottom:9px;">
          <div style="font-size:11.5px;font-weight:900;color:#fde047;margin-bottom:5px;">🔥 قيد الصهر على سندان غورون (${forgeQueue.length})</div>
          ${forgeQueue.map((j) => {
            const rem = Math.max(0, Math.ceil((Number(j.finish_at || 0) - Date.now()) / 1000));
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;background:#0b1120;border:1px solid #334155;border-radius:8px;padding:6px 8px;margin-bottom:4px;">
                <span style="font-size:11px;font-weight:800;color:#fff;">${hub.getItemNameAr(j.weapon_id)}</span>
                ${rem <= 0
                  ? `<button type="button" class="ma-bs-claim-wpn" data-job="${j.job_id}" style="padding:4px 10px;border:none;border-radius:7px;background:#22c55e;color:#052e16;font-size:10.5px;font-weight:900;cursor:pointer;">استلام ✓</button>`
                  : `<span style="font-size:10px;color:#fbbf24;">⏳ ${rem}ث</span>`}
              </div>
            `;
          }).join("")}
        </div>
      ` : "";

      return `
        <div style="background:linear-gradient(135deg,rgba(245,158,11,0.14),rgba(15,23,42,0.94));border:1px solid #f59e0b88;border-radius:11px;padding:9px;margin-bottom:9px;">
          <div style="font-size:12px;font-weight:900;color:#fde047;margin-bottom:5px;">⚒️ اطلب من غورون صناعة سلاح لك</div>
          <div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:4px;margin-bottom:5px;">
            ${Object.entries(towerAdvice).map(([tid, meta]) => `
              <button type="button" class="ma-bs-comm-tower" data-ct="${tid}" style="flex:0 0 auto;padding:4px 8px;border-radius:999px;border:1px solid ${this.commissionTower === tid ? "#fde047" : "#334155"};background:${this.commissionTower === tid ? "rgba(250,204,21,0.2)" : "#0b1120"};color:${this.commissionTower === tid ? "#fde047" : "#cbd5e1"};font-size:10px;font-weight:800;cursor:pointer;">${meta.label}</button>
            `).join("")}
          </div>
          <div style="font-size:10.5px;color:#e2e8f0;line-height:1.45;">🧙‍♂️ «${curAdv.tip}»</div>
        </div>

        ${queueHtml}

        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;">
          <div style="display:flex;gap:5px;overflow-x:auto;">
            ${[["all","الكل"],["ready","جاهز ✓"],["basic","أساسية"],["elemental","عنصرية"]].map(([k, lbl]) => `
              <button type="button" class="ma-bs-comm-flt" data-cf="${k}" style="padding:4px 9px;border-radius:999px;border:1px solid ${this.commissionFilter === k ? "#38bdf8" : "#334155"};background:${this.commissionFilter === k ? "rgba(56,189,248,0.18)" : "#0b1120"};color:${this.commissionFilter === k ? "#7dd3fc" : "#cbd5e1"};font-size:10.5px;font-weight:800;cursor:pointer;">${lbl}</button>
            `).join("")}
          </div>
          <label style="display:inline-flex;align-items:center;gap:4px;font-size:10px;color:${this.commissionStdOnly ? "#86efac" : "#94a3b8"};cursor:pointer;">
            <input type="checkbox" id="ma-bs-comm-std" ${this.commissionStdOnly ? "checked" : ""} style="width:auto;" />
            <span>✦ خامات أصلية فقط</span>
          </label>
        </div>

        <div class="ma-hub-grid">
          ${filtered.length ? filtered.map((w) => {
            const name = w.ar || w.nameAr || w.id;
            const icon = hub.resolveAssetIcon(w.id);
            const fb = hub.resolveAssetFallback(w.id);
            const ready = canCraft(w);
            const goldCost = Number(w.craftGold || 0);
            const recHtml = Object.entries(w.recipe || {}).slice(0, 3).map(([mId, need]) => {
              const have = getQty(mId);
              const mn = (liveMats[mId] && liveMats[mId].ar) || mId.replace("mat_", "");
              const ok = have >= need;
              return `<span style="display:inline-block;margin:1px;padding:1px 5px;border-radius:5px;font-size:9px;background:#020617;border:1px solid ${ok ? "#22c55e66" : "#ef444466"};color:${ok ? "#86efac" : "#fca5a5"};">${mn}: ${have}/${need}</span>`;
            }).join("");
            return `
              <div class="ma-hub-item" style="border-color:${ready ? "#22c55e" : "#334155"};">
                <div>
                  <img src="${icon}?v=153" width="60" height="60" decoding="async" style="width:60px;height:60px;object-fit:contain;display:block;margin:0 auto 6px;border-radius:8px;" alt="${name}" onerror="this.onerror=null;this.src='${fb}';" />
                  <div style="font-size:11.5px;font-weight:900;color:#fff;">${name}</div>
                  <div style="font-size:10px;color:#fde047;margin:2px 0;">🪙 ${goldCost.toLocaleString("en-US")} سبيكة</div>
                  <div style="margin:4px 0;line-height:1.35;">${recHtml}</div>
                </div>
                <button type="button" class="ma-bs-comm-craft" data-wid="${w.id}" style="width:100%;margin-top:6px;padding:7px 4px;border:none;border-radius:8px;background:${ready ? "linear-gradient(135deg,#22c55e,#15803d)" : "linear-gradient(135deg,#d97706,#92400e)"};color:#fff;font-size:11px;font-weight:900;cursor:pointer;">
                  ${ready ? "🔥 اصنع لي هذا السلاح" : "⚒️ طلب الصياغة"}
                </button>
              </div>
            `;
          }).join("") : `<div style="grid-column:1/-1;text-align:center;padding:16px;color:#94a3b8;font-size:11.5px;">لا توجد أسلحة مطابقة لهذا الفلتر — اصعد برج اللهب لجمع الخامات أولاً!</div>`}
        </div>
      `;
    },

    _renderToolsWing(hub) {
      const live = hub.liveCatalog || {};
      const rawTools = live.limited_tools
        ? Object.values(live.limited_tools)
        : Object.values((global.FORGE_CATALOG && global.FORGE_CATALOG.LIMITED_TOOLS) || {});
      // v3.0.1 (P1): Strictly hide retired tools (tool_warp_scroll, old oil/guild elixir)!
      const tools = rawTools.filter((t) => t && t.defaultStatus !== "retired" && t.usableIn !== "retired");
      const myTools = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.tools) || {});

      const chargesByTemplate = {};
      myTools.forEach((t) => {
        const rem = Number(t.uses_remaining || 0);
        if (rem > 0) chargesByTemplate[t.template_id] = (chargesByTemplate[t.template_id] || 0) + rem;
      });

      return `
        <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:9px;line-height:1.5;">
          أدوات حصرية من صُنع الحداد الأسطوري (+SS) — محدودة الشحنات وتُحدث فرقاً حاسماً في الأبراج والسندان.
        </div>
        <div class="ma-hub-grid">
          ${tools.map((t) => {
            const id = t.id;
            const name = t.ar || t.nameAr || id;
            const meta = TOOL_META_AR[id] || { scope: "🗼 داخل البرج", desc: t.descAr || "أداة تكتيكية مساعدة لتعزيز قوتك ونجاتك في الأبراج." };
            const icon = hub.resolveAssetIcon(id);
            const uses = t.maxUses || t.maxStack || 3;
            const price = hub.getBlacksmithPrice(t);
            const ownedCharges = chargesByTemplate[id] || 0;
            return `
              <div class="ma-hub-item" style="border-color:${ownedCharges > 0 ? "#22c55e88" : "#f59e0b55"};">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <span style="font-size:9.5px;padding:2px 6px;border-radius:999px;background:#1e293b;color:#7dd3fc;">${meta.scope}</span>
                    ${ownedCharges > 0 ? `<span style="font-size:9.5px;padding:2px 6px;border-radius:999px;background:rgba(34,197,94,0.18);color:#86efac;font-weight:800;">لديك: ${ownedCharges}</span>` : ""}
                  </div>
                  <img src="${icon}" alt="${name}" style="width:60px;height:60px;object-fit:contain;border-radius:10px;background:#070c18;padding:3px;" onerror="this.onerror=null;this.src=window.MoaathForgeHub.resolveAssetFallback('${id}');" />
                  <div style="font-size:12px;font-weight:900;color:#fff;">${name}</div>
                  <div style="font-size:10px;color:#94a3b8;margin:4px 0;line-height:1.45;">${meta.desc}</div>
                  <div style="font-size:11px;color:#fde047;font-weight:800;">شحنات: ${uses} • 🪙 ${price.toLocaleString("en-US")} سبيكة${t.embersPrice ? ` أو 🔥 ${t.embersPrice}` : ""}</div>
                </div>
                <button type="button" class="ma-bs-buy-btn" data-item="${id}" data-embers="0" style="width:100%;margin-top:7px;padding:7px;border:none;border-radius:8px;background:linear-gradient(135deg,#f59e0b,#b45309);color:#fff;font-size:11.5px;font-weight:900;cursor:pointer;">🪙 شراء (${price.toLocaleString("en-US")} سبيكة)</button>
                ${t.embersPrice ? `<button type="button" class="ma-bs-buy-btn" data-item="${id}" data-embers="1" style="width:100%;margin-top:4px;padding:6px;border:1px solid #f97316;border-radius:8px;background:rgba(249,115,22,0.16);color:#fdba74;font-size:10.5px;font-weight:900;cursor:pointer;">🔥 أو بـ ${Number(t.embersPrice).toLocaleString("en-US")} جمر سندان</button>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      `;
    },

    _renderMythicWing(hub) {
      const live = hub.liveCatalog || {};
      const allWeapons = Object.values((live && live.weapons) || {});
      const mythics = allWeapons.filter((w) => w && (w.category === "mythic_four_legends" || w.rarity === "mythic"));
      const myMats = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
      const releases = (live.catalog_releases && live.catalog_releases.items) || {};
      const isSandbox = Boolean(hub.playerState && hub.playerState.is_sandbox);

      if (!mythics.length) {
        return `<div style="padding:14px;text-align:center;color:#94a3b8;font-size:12.5px;">جاري تحميل مخططات الأسلحة الخارقة الأربعة من الخادم...</div>`;
      }

      return `
        <div style="padding:9px 11px;border-radius:10px;background:rgba(126,34,206,0.18);border:1px solid #a855f788;font-size:11.5px;color:#e9d5ff;margin-bottom:10px;line-height:1.55;">
          👑 <b>أسلحة الأساطير الأربعة الخارقة (Mythic):</b> تُصقل حصرياً هنا بعد إحضار مخطط قمة الطابق 500، وهي المفتاح الوحيد لدخول <b>«برج الأساطير الأربعة»</b> وخزينته التراكمية!
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${mythics.map((w) => {
            const lore = MYTHIC_LORE_MAP[w.id] || { towerAr: "قمة الطابق 500", elemLabel: "👑 خارق", color: "#a855f7", perkAr: "سلاح أسطوري حصري لبرج الأساطير الأربعة." };
            const recipe = w.blacksmithRecipe || {};
            const bpId = Object.keys(recipe).find((k) => k.startsWith("bp_mythic_")) || "";
            const bpHave = bpId ? Number((myMats[bpId] && (isSandbox ? (Number(myMats[bpId].standard || 0) + Number(myMats[bpId].low_grade || 0)) : myMats[bpId].standard)) || 0) : 0;
            const hasBp = !bpId || bpHave >= 1;
            const price = hub.getBlacksmithPrice(w);
            const itemRel = releases[w.id];
            const isSeasonLocked = itemRel && itemRel.status && itemRel.status !== "available" && !isSandbox;

            return `
              <div style="background:linear-gradient(145deg, rgba(30,27,75,0.85), rgba(11,17,32,0.96));border:1.5px solid ${hasBp ? "#fde047" : lore.color};border-radius:14px;padding:11px;">
                <div style="display:flex;gap:11px;align-items:center;">
                  <div style="width:74px;height:74px;flex-shrink:0;border-radius:12px;background:radial-gradient(circle, ${lore.color}33, #060a16 72%);border:1px solid ${lore.color}88;display:flex;align-items:center;justify-content:center;">
                    <img src="${hub.resolveAssetIcon(w.id)}" alt="${w.ar}" style="width:62px;height:62px;object-fit:contain;" onerror="this.src='assets/forge/wpn_mythic_inferno.webp'" />
                  </div>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                      <strong style="color:#fde047;font-size:13.5px;">${w.ar || w.id}</strong>
                      <span style="font-size:10px;padding:2px 7px;border-radius:999px;background:#0b1120;border:1px solid ${lore.color};color:#fff;">${lore.elemLabel}</span>
                    </div>
                    <div style="font-size:10.5px;color:#cbd5e1;margin:4px 0;line-height:1.45;">${lore.perkAr}</div>
                    <div style="font-size:10.5px;color:#94a3b8;">المصدر: <b style="color:#e2e8f0;">${lore.towerAr}</b></div>
                  </div>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:9px;padding:7px 9px;border-radius:9px;background:#0b1120;border:1px solid #1e293b;font-size:11px;">
                  <span style="color:${hasBp ? "#4ade80" : "#fca5a5"};font-weight:800;">
                    ${bpId ? `📜 ${hub.getItemNameAr(bpId)}: ${bpHave}/1 ${hasBp ? "✓" : "🔒"}` : "📜 جاهز للصياغة"}
                  </span>
                  <span style="color:#fde047;font-weight:900;">🪙 ${price.toLocaleString("en-US")} سبيكة</span>
                </div>

                ${isSeasonLocked
                  ? `<div style="margin-top:8px;padding:8px;border-radius:8px;background:#0b1120;border:1px dashed #64748b;color:#94a3b8;text-align:center;font-size:11.5px;font-weight:700;">🔒 يُفتح مع موسمه القادم</div>`
                  : `<button type="button" class="ma-bs-buy-btn" data-item="${w.id}" style="width:100%;margin-top:8px;padding:9px;border:none;border-radius:9px;background:${hasBp ? "linear-gradient(135deg,#f59e0b,#d97706)" : "#334155"};color:${hasBp ? "#0f172a" : "#cbd5e1"};font-weight:900;font-size:12.5px;cursor:pointer;">
                      ${hasBp ? `⚒️ اصقل ${w.ar} الآن (${price.toLocaleString("en-US")} سبيكة)` : `🔒 أحضر مخطط الطابق 500 أولاً (${price.toLocaleString("en-US")} سبيكة)`}
                    </button>`}
              </div>
            `;
          }).join("")}
        </div>
      `;
    },

    _renderBuybackWing(hub) {
      const liveMats = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const allMats = Object.values(liveMats);
      const myMats = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
      const isSandbox = Boolean(hub.playerState && hub.playerState.is_sandbox);

      const standardItems = [];
      const lowGradeItems = [];
      let totalSellableVal = 0;
      let safeBulkVal = 0;
      const safeBulkList = [];

      allMats.forEach((m) => {
        const b = myMats[m.id] || {};
        const stdQty = Math.max(0, Number(b.standard || 0));
        const lowQty = Math.max(0, Number(b.low_grade || 0));
        const refP = Number(m.refPrice || 0);
        if (stdQty > 0 && refP > 0 && !m.id.startsWith("bp_mythic_")) {
          totalSellableVal += stdQty * refP;
          standardItems.push({ meta: m, qty: stdQty, refP, isRare: RARE_MAT_IDS.has(m.id) });
          if (!RARE_MAT_IDS.has(m.id)) {
            safeBulkVal += stdQty * refP;
            safeBulkList.push({ item_id: m.id, qty: stdQty });
          }
        }
        if (lowQty > 0) {
          lowGradeItems.push({ meta: m, qty: lowQty });
        }
      });

      const sandboxWarn = isSandbox
        ? `<div style="padding:8px;border-radius:9px;background:rgba(217,119,6,0.2);border:1px solid #f59e0b;color:#fde047;font-size:11.5px;margin-bottom:10px;">🧪 ملاحظة: حساب التجربة المعزول (Sandbox) لا يمكنه البيع النقدي للحداد لحماية اقتصاد اللعبة.</div>`
        : "";

      const bulkBarHtml = safeBulkList.length > 0 ? `
        <div style="background:rgba(22,163,74,0.14);border:1px solid #22c55e88;border-radius:11px;padding:10px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <span style="font-size:12px;font-weight:800;color:#86efac;">💰 إجمالي قيمة خاماتك الأصلية: ${totalSellableVal.toLocaleString("en-US")} سبيكة</span>
          </div>
          ${this.confirmBulkSell
            ? `<div style="display:flex;gap:6px;">
                 <button type="button" id="ma-bs-bulk-yes" style="flex:1;padding:8px;border:none;border-radius:8px;background:#16a34a;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">✓ تأكيد بيع الكل الآمن (+${safeBulkVal.toLocaleString("en-US")} سبيكة)</button>
                 <button type="button" id="ma-bs-bulk-no" style="padding:8px 12px;border:1px solid #64748b;border-radius:8px;background:transparent;color:#cbd5e1;font-size:12px;cursor:pointer;">إلغاء</button>
               </div>`
            : `<button type="button" id="ma-bs-bulk-ask" style="width:100%;padding:8px;border:none;border-radius:8px;background:linear-gradient(135deg,#059669,#16a34a);color:#fff;font-weight:900;font-size:12px;cursor:pointer;">⚡ بيع كل الخامات الشائعة فوراً (+${safeBulkVal.toLocaleString("en-US")} سبيكة — يستثني الأحجار والمخططات)</button>`}
        </div>
      ` : "";

      const stdHtml = standardItems.length ? `
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
          ${standardItems.map(({ meta, qty, refP, isRare }) => {
            const chosen = Math.max(1, Math.min(qty, Number(this.sellQtys[meta.id] || 1)));
            const payout = chosen * refP;
            const awaitingConfirm = this.pendingRareConfirmId === meta.id;
            return `
              <div style="background:#0b1120;border:1px solid ${isRare ? "#a855f7" : "#f59e0b66"};border-radius:11px;padding:9px;">
                <div style="display:flex;align-items:center;gap:9px;margin-bottom:7px;">
                  <img src="${hub.resolveAssetIcon(meta.id)}" style="width:44px;height:44px;object-fit:contain;flex-shrink:0;" onerror="this.src='assets/forge/mat_scrap.webp'" />
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong style="font-size:12.5px;color:#fff;">${meta.ar || meta.id}</strong>
                      <span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(34,197,94,0.16);color:#86efac;">✦ أصلي: ${qty}</span>
                    </div>
                    <div style="font-size:11px;color:#fbbf24;margin-top:2px;">سعر الشراء 100%: <b>${refP} سبيكة</b> للقطعة ${isRare ? "• <span style='color:#d8b4fe;'>عنصر نادر</span>" : ""}</div>
                  </div>
                </div>

                <div style="display:flex;align-items:center;gap:5px;">
                  <button type="button" class="ma-bs-qty-btn" data-id="${meta.id}" data-q="1" style="padding:5px 8px;border-radius:6px;border:1px solid ${chosen === 1 ? "#facc15" : "#334155"};background:#131c31;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">1</button>
                  ${qty >= 5 ? `<button type="button" class="ma-bs-qty-btn" data-id="${meta.id}" data-q="5" style="padding:5px 8px;border-radius:6px;border:1px solid ${chosen === 5 ? "#facc15" : "#334155"};background:#131c31;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">5</button>` : ""}
                  ${qty > 1 ? `<button type="button" class="ma-bs-qty-btn" data-id="${meta.id}" data-q="${qty}" style="padding:5px 8px;border-radius:6px;border:1px solid ${chosen === qty ? "#facc15" : "#334155"};background:#131c31;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">الكل (${qty})</button>` : ""}
                  <button type="button" class="ma-bs-sell-one" data-id="${meta.id}" data-qty="${chosen}" data-rare="${isRare ? "1" : "0"}" style="flex:1;padding:6px 10px;border:none;border-radius:7px;background:${awaitingConfirm ? "#dc2626" : "#059669"};color:#fff;font-size:11.5px;font-weight:900;cursor:pointer;">
                    ${awaitingConfirm ? `⚠️ اضغط مجدداً لتأكيد بيع ${chosen} (+${payout})` : `بيع ${chosen} (+${payout.toLocaleString("en-US")} سبيكة)`}
                  </button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `
        <div style="padding:14px;border-radius:11px;background:#0b1120;border:1px dashed #475569;text-align:center;color:#94a3b8;font-size:12px;line-height:1.65;margin-bottom:12px;">
          لا تملك خامات أصلية قابلة للبيع حالياً.<br/>
          ادخل الأبراج بالدخول المدفوع واستخرج غنائمك عند الطابق 5 فأعلى لتبيعها هنا فوراً بـ <b style="color:#fde047;">100% من قيمتها</b>!
        </div>
      `;

      const lowHtml = lowGradeItems.length ? `
        <div style="background:rgba(15,23,42,0.75);border:1px solid #334155;border-radius:11px;padding:10px;">
          <div style="font-size:12px;font-weight:800;color:#94a3b8;margin-bottom:4px;">⚒️ خامات التذاكر المجانية والتفكيك (للتصنيع فقط — لا يشتريها الحداد)</div>
          <div style="font-size:10.5px;color:#64748b;margin-bottom:7px;">«معدن التذاكر المجانية ضعيف لا يليق بسنداني للشراء النقدي، لكنه يُستهلك أولاً تلقائياً عند تصنيع وتطوير أسلحتك في الورشة!»</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            ${lowGradeItems.map(({ meta, qty }) => `
              <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:8px;background:#020617;border:1px solid #1e293b;font-size:10.5px;color:#94a3b8;">
                <img src="${hub.resolveAssetIcon(meta.id)}" style="width:16px;height:16px;object-fit:contain;opacity:0.75;" />
                ${meta.ar || meta.id} ×${qty}
              </span>
            `).join("")}
          </div>
        </div>
      ` : "";

      return `${sandboxWarn}${bulkBarHtml}${stdHtml}${lowHtml}`;
    },

    _renderChatAndCodexWing() {
      return `
        <div id="maBlacksmithChat" style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:9px;padding:9px;background:rgba(2,6,23,0.72);border-radius:11px;border:1px solid #1e293b;">
          ${this.messages.map((m) => `
            <div style="align-self:${m.role === "user" ? "flex-start" : "flex-end"};max-width:88%;padding:8px 11px;border-radius:11px;font-size:12px;line-height:1.6;background:${m.role === "user" ? "#1d4ed8" : "#1e293b"};border:1px solid ${m.role === "user" ? "#60a5fa" : "#f59e0b66"};color:#f8fafc;">
              ${m.text}
            </div>
          `).join("")}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:9px;">
          ${QUICK_PROMPTS.map((q) => `
            <button type="button" class="ma-bs-chip" data-q="${q}" style="padding:4px 9px;border-radius:999px;border:1px solid #f59e0b88;background:#0b1120;color:#fde047;font-size:10.5px;font-weight:700;cursor:pointer;">${q}</button>
          `).join("")}
        </div>

        <div style="display:flex;gap:7px;margin-bottom:14px;">
          <input id="maBlacksmithInput" type="text" placeholder="اسأل الحداد الأسطوري..." style="flex:1;padding:9px 10px;border-radius:9px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:12.5px;" />
          <button type="button" id="maBlacksmithSend" style="padding:9px 16px;border:none;border-radius:9px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;font-weight:900;cursor:pointer;">اسأل</button>
        </div>

        <div style="border-top:1px solid #334155;padding-top:10px;">
          <div style="font-size:13px;font-weight:900;color:#fbbf24;margin-bottom:7px;">📚 مخطوطات ومذكّرات الحداد الأسطوري</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${LORE_CODEX_CHAPTERS.map((ch) => {
              const isOpen = this.openCodexId === ch.id;
              return `
                <div style="background:#0b1120;border:1px solid ${isOpen ? "#f59e0b" : "#1e293b"};border-radius:10px;overflow:hidden;">
                  <button type="button" class="ma-codex-toggle" data-cid="${ch.id}" style="width:100%;display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:none;background:transparent;color:#fde047;font-size:12px;font-weight:800;cursor:pointer;text-align:right;">
                    <span>${ch.title}</span>
                    <span>${isOpen ? "▾" : "◂"}</span>
                  </button>
                  ${isOpen ? `<div style="padding:0 10px 9px;font-size:11.5px;color:#cbd5e1;line-height:1.65;">${ch.text}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;

      const greeting = this._computeDynamicGreeting(hub);
      let wingBodyHtml = "";
      if (this.activeWing === "rare10") wingBodyHtml = `<div id="ma-bs-rare10-host"></div>`;
      else if (this.activeWing === "commission") wingBodyHtml = this._renderCommissionWing(hub);
      else if (this.activeWing === "tools") wingBodyHtml = this._renderToolsWing(hub);
      else if (this.activeWing === "mythic") wingBodyHtml = this._renderMythicWing(hub);
      else if (this.activeWing === "buyback") wingBodyHtml = this._renderBuybackWing(hub);
      else wingBodyHtml = this._renderChatAndCodexWing();

      host.innerHTML = `
        <div class="ma-panel" dir="rtl">
          <!-- Interactive Real-Time 3D Animated Legendary Blacksmith Stage & Gemini Voice Studio -->
          ${(() => {
            const ve = global.MoaathBlacksmithVoice;
            const aff = ve ? ve.getAffinityInfo(hub.playerState) : { titleAr: "🛡️ مغامر", pct: 25 };
            const curVoice = (ve && ve.prefs && ve.prefs.voice) || "Charon";
            const isMuted = Boolean(ve && ve.prefs && ve.prefs.muted);
            const totalClips = ve ? ve.getTotalLibraryCount() : 65;
            const activeSub = (ve && ve.lastSpokenText) || greeting;
            return `
              <div style="background:linear-gradient(180deg,#120a1c,#070b17);border:1.5px solid #f59e0b;border-radius:16px;overflow:hidden;margin-bottom:10px;box-shadow:0 10px 28px rgba(0,0,0,0.6);">
                <!-- Top Header Bar -->
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:rgba(15,23,42,0.88);border-bottom:1px solid #f59e0b44;gap:6px;flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    <strong style="color:#fde047;font-size:14px;">🔥 غورون — الحداد الأسطوري</strong>
                    <span style="font-size:9.5px;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#dc2626);color:#fff;font-weight:900;">2.5D • +SS</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;">
                    <select id="ma-bs-voice-select" style="background:#0b1120;color:#fde047;border:1px solid #f59e0b66;border-radius:7px;padding:2px 6px;font-size:10px;font-weight:800;">
                      <option value="Charon" ${curVoice === "Charon" ? "selected" : ""}>🎙️ Charon (خشن مهيب)</option>
                      <option value="Orus" ${curVoice === "Orus" ? "selected" : ""}>🎙️ Orus (وقور حكيم)</option>
                      <option value="Fenrir" ${curVoice === "Fenrir" ? "selected" : ""}>🎙️ Fenrir (محارب شرس)</option>
                    </select>
                    <button type="button" id="ma-bs-mute-btn" style="padding:3px 7px;border-radius:7px;border:1px solid ${isMuted ? "#ef4444" : "#22c55e"};background:${isMuted ? "rgba(239,68,68,0.18)" : "rgba(34,197,94,0.18)"};color:#fff;font-size:11px;cursor:pointer;">${isMuted ? "🔇" : "🔊"}</button>
                  </div>
                </div>

                <!-- 3D WebGL Canvas Stage (Touch Orbit + Tap to Strike Anvil!) -->
                <div style="position:relative;width:100%;height:225px;background:radial-gradient(circle at 50% 65%, rgba(234,88,12,0.28), #070912 75%);">
                  <div id="ma-bs-3d-canvas-host" style="width:100%;height:100%;"></div>
                  <div style="position:absolute;top:7px;left:8px;pointer-events:none;font-size:9.5px;padding:2px 7px;border-radius:999px;background:rgba(2,6,23,0.72);border:1px solid #f59e0b55;color:#cbd5e1;">
                    🔥 مسرح غورون الحيّ • اضغط للطرق
                  </div>
                  <div id="ma-bs-voice-status" style="position:absolute;top:7px;right:8px;pointer-events:none;font-size:9.5px;padding:2px 7px;border-radius:999px;background:rgba(2,6,23,0.78);border:1px solid #38bdf866;color:#7dd3fc;">
                    🎙️ مكتبة جيميني (${totalClips} صوت)
                  </div>
                  <!-- Interactive 3D Action Pill Buttons -->
                  <div style="position:absolute;bottom:8px;left:8px;right:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;pointer-events:auto;">
                    <button type="button" id="ma-bs-3d-strike" style="padding:5px 10px;border:1px solid #f59e0b;border-radius:999px;background:rgba(15,23,42,0.86);color:#fde047;font-size:10.5px;font-weight:900;cursor:pointer;">🔨 اطرق السندان</button>
                    <button type="button" id="ma-bs-3d-wisdom" style="padding:5px 10px;border:1px solid #38bdf8;border-radius:999px;background:rgba(15,23,42,0.86);color:#bae6fd;font-size:10.5px;font-weight:900;cursor:pointer;">🎙️ اسمع حكمة</button>
                    <button type="button" id="ma-bs-3d-boss-tip" style="padding:5px 10px;border:1px solid #ef4444;border-radius:999px;background:rgba(15,23,42,0.86);color:#fca5a5;font-size:10.5px;font-weight:900;cursor:pointer;">☠️ سر الزعماء</button>
                  </div>
                </div>

                <!-- Live Subtitle & Affinity Progress -->
                <div style="padding:8px 10px;background:rgba(8,12,24,0.96);border-top:1px solid #f59e0b33;">
                  <div id="ma-bs-live-subtitle" style="font-size:11.5px;color:#fef3c7;line-height:1.55;margin-bottom:6px;">
                    «${activeSub}»
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#94a3b8;margin-bottom:3px;">
                    <span>${aff.titleAr}</span>
                    <span style="color:#fde047;">الألفة والاحترام: ${aff.pct}%</span>
                  </div>
                  <div style="width:100%;height:5px;background:#1e293b;border-radius:999px;overflow:hidden;">
                    <div style="width:${aff.pct}%;height:100%;background:linear-gradient(90deg,#f59e0b,#ef4444);"></div>
                  </div>
                </div>
              </div>
            `;
          })()}

          <!-- Blacksmith Daily Contract (Zero-Inflation Operational Vouchers) -->
          ${(() => {
            const dc = (hub.playerState && hub.playerState.daily_contract) || { progress: 0, target: 1, claimed: false };
            const v = (hub.playerState && hub.playerState.vouchers) || { free_repair: 0, luck_boost_10: 0 };
            const done = Number(dc.progress || 0) >= Number(dc.target || 1);
            return `
              <div style="background:#0b1120;border:1.5px solid ${dc.claimed ? "#334155" : (done ? "#22c55e" : "#38bdf866")};border-radius:12px;padding:9px 10px;margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="font-size:12px;color:#7dd3fc;">📜 العقد اليومي للحداد (قسائم تشغيلية)</strong>
                  <span style="font-size:10px;color:#fde047;">🗝️ مفاتيح نادرة: ${(v.rare_chest_key || 0) + (v.free_repair || 0)} • 🍀 حظ +10%: ${v.luck_boost_10 || 0}</span>
                </div>
                <div style="font-size:11px;color:#cbd5e1;margin:4px 0 6px;">
                  المهمة: اهزم زعيم طابق 5+ مرة واحدة اليوم (${Math.min(dc.progress || 0, dc.target || 1)}/${dc.target || 1}) ← المكافأة: <b>🗝️ مفتاح صندوق عتاد نادر مجاني + قسيمة حظ تطوير +10%</b> (مرتبطة بالحساب).
                </div>
                ${dc.claimed
                  ? `<div style="font-size:11px;color:#4ade80;font-weight:800;">✅ تم استلام قسائم العقد اليومي — عُد غداً لعقد جديد!</div>`
                  : done
                    ? `<button type="button" id="ma-bs-claim-contract-btn" style="width:100%;padding:8px;border:none;border-radius:8px;background:linear-gradient(135deg,#059669,#16a34a);color:#fff;font-weight:900;font-size:12px;cursor:pointer;">🎁 استلم قسائم العقد اليومي الآن!</button>`
                    : `<div style="font-size:10.5px;color:#94a3b8;">⏳ ادخل أي برج واهزم زعيم الطابق 5 لتفعيل زر الاستلام.</div>`}
              </div>
            `;
          })()}

          <!-- 5 Sanctuary Wings Navigation -->
          <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;margin-bottom:10px;">
            ${[
              ["rare10", "💎 نادرة غورون (10)"],
              ["commission", "⚒️ اصنع لي سلاحاً"],
              ["tools", "🧰 الأدوات (14)"],
              ["mythic", "👑 الخارقة (4)"],
              ["buyback", "💰 بيع 100%"],
              ["chat", "💬 الحوار"]
            ].map(([k, lbl]) => `
              <button type="button" class="ma-bs-wing-btn" data-wing="${k}" style="flex:0 0 auto;padding:8px 10px;border-radius:10px;border:1.5px solid ${this.activeWing === k ? "#fde047" : "#334155"};background:${this.activeWing === k ? "linear-gradient(135deg,#d97706,#92400e)" : "#0b1120"};color:${this.activeWing === k ? "#fff" : "#cbd5e1"};font-size:11px;font-weight:900;cursor:pointer;white-space:nowrap;">${lbl}</button>
            `).join("")}
          </div>

          <!-- Active Wing Body -->
          <div class="ma-hub-card" style="margin-bottom:0;">
            ${wingBodyHtml}
          </div>
        </div>
      `;

      // Mount Interactive 3D Blacksmith Stage & Wire Live Gemini Voice Controls
      const stageHost = host.querySelector("#ma-bs-3d-canvas-host");
      const subEl = host.querySelector("#ma-bs-live-subtitle");
      const statusEl = host.querySelector("#ma-bs-voice-status");
      const ve = global.MoaathBlacksmithVoice;
      const st3d = global.MoaathBlacksmith3D;

      if (this._unsubVoice) { try { this._unsubVoice(); } catch (_) {} this._unsubVoice = null; }
      if (ve) {
        this._unsubVoice = ve.onStateChange((vs) => {
          if (subEl && vs.text) subEl.textContent = `«${vs.text}»`;
          if (statusEl) {
            if (vs.isLoading) {
              statusEl.textContent = "⏳ جيميني يولّد الصوت...";
              statusEl.style.color = "#fde047";
            } else if (vs.isSpeaking) {
              statusEl.textContent = `🔊 يتحدث (${vs.voice})...`;
              statusEl.style.color = "#4ade80";
            } else {
              statusEl.textContent = `🎙️ مكتبة جيميني (${ve.getTotalLibraryCount()} صوت)`;
              statusEl.style.color = "#7dd3fc";
            }
          }
        });
      }

      if (stageHost && st3d) {
        st3d.mount(stageHost, {
          onTap: () => {
            if (ve) {
              ve.bumpInteraction(1);
              ve.playCategory("tap_3d", { mood: "hammer" });
            }
          }
        });
        // v2.4.2: Live welcoming greeting on first tab entry (cooldown 60s so it never spams)
        const nowGreet = Date.now();
        if (ve && !ve.prefs.muted && !ve.isSpeaking && (nowGreet - (this._lastAutoGreetAt || 0)) > 60000) {
          this._lastAutoGreetAt = nowGreet;
          setTimeout(() => {
            if (st3d && st3d.active && ve && !ve.prefs.muted && !ve.isSpeaking) {
              const affG = ve.getAffinityInfo(hub.playerState);
              ve.playCategory(affG.greetCat || "tap_3d", { mood: "talking" });
            }
          }, 320);
        }
      }

      const vSel = host.querySelector("#ma-bs-voice-select");
      if (vSel && ve) {
        vSel.addEventListener("change", () => {
          ve.setVoice(vSel.value);
          ve.playCategory("tap_3d", { forceSpeak: true });
        });
      }
      const mBtn = host.querySelector("#ma-bs-mute-btn");
      if (mBtn && ve) {
        mBtn.addEventListener("click", () => {
          ve.setMuted(!ve.prefs.muted);
          this.mount(containerId);
        });
      }
      const strikeBtn = host.querySelector("#ma-bs-3d-strike");
      if (strikeBtn) {
        strikeBtn.addEventListener("click", () => {
          if (st3d) st3d.triggerHammerStrike();
          if (ve) { ve.bumpInteraction(1); ve.playCategory("craft_forge", { mood: "hammer" }); }
        });
      }
      const wisBtn = host.querySelector("#ma-bs-3d-wisdom");
      if (wisBtn) {
        wisBtn.addEventListener("click", () => {
          if (ve) {
            ve.bumpInteraction(1);
            const aff = ve.getAffinityInfo(hub.playerState);
            ve.playCategory(aff.greetCat || "tap_3d");
          }
        });
      }
      const bossTipBtn = host.querySelector("#ma-bs-3d-boss-tip");
      if (bossTipBtn) {
        bossTipBtn.addEventListener("click", () => {
          if (ve) { ve.bumpInteraction(1); ve.playCategory("boss_warnings", { mood: "stern" }); }
        });
      }

      // Claim Daily Contract Operational Vouchers
      const claimCBtn = host.querySelector("#ma-bs-claim-contract-btn");
      if (claimCBtn) {
        claimCBtn.addEventListener("click", async () => {
          claimCBtn.disabled = true;
          claimCBtn.textContent = "⏳ جاري تسليم القسائم...";
          const res = await hub.apiPost("/api/blacksmith/claim-contract", {}, { idempotent: true });
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          hub.showToast((res && (res.quoteAr || res.messageAr)) || (res && res.ok ? "🎟️ تم استلام قسائم العقد اليومي!" : "تعذّر الاستلام."), !(res && res.ok));
          if (res && res.ok && global.MoaathBlacksmithVoice) {
            global.MoaathBlacksmithVoice.bumpInteraction(3);
            global.MoaathBlacksmithVoice.playCategory("daily_contract", { mood: "celebrate" });
          }
          await hub.syncLiveData();
          this.mount(containerId);
        });
      }

      if (this.activeWing === "rare10") {
        const rHost = host.querySelector("#ma-bs-rare10-host");
        if (rHost && global.BlacksmithRareWeapons250 && typeof global.BlacksmithRareWeapons250.renderPanel === "function") {
          global.BlacksmithRareWeapons250.renderPanel(rHost);
        }
      }


      // v2.5.1 (BUG-03): Wire all Commission Wing buttons & filters cleanly
      host.querySelectorAll(".ma-bs-comm-tower").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.commissionTower = btn.getAttribute("data-ct") || "tower_flame_ash";
          this.mount(containerId);
        });
      });

      host.querySelectorAll(".ma-bs-comm-flt").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.commissionFilter = btn.getAttribute("data-cf") || "all";
          this.mount(containerId);
        });
      });

      const commStdChk = host.querySelector("#ma-bs-comm-std");
      if (commStdChk) {
        commStdChk.addEventListener("change", () => {
          this.commissionStdOnly = Boolean(commStdChk.checked);
          this.mount(containerId);
        });
      }

      host.querySelectorAll(".ma-bs-claim-wpn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const jobId = btn.getAttribute("data-job");
          if (!jobId) return;
          btn.disabled = true;
          btn.textContent = "⏳...";
          let r = null;
          if (global.MoaathForgeWorkshopUI && typeof global.MoaathForgeWorkshopUI.claimJob === "function") {
            r = await global.MoaathForgeWorkshopUI.claimJob(jobId);
          } else {
            r = await hub.apiPost("/api/forge/claim", { job_id: jobId }, { idempotent: true });
          }
          if (global.MoaathForgeVfxSfx) {
            r && r.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          hub.showToast((r && (r.messageAr || r.message || (r.ok ? "✅ تم استلام السلاح وإضافته لترسانتك!" : "تعذّر استلام السلاح."))), !(r && r.ok));
          if (r && r.ok) await hub.syncLiveData();
          this.mount(containerId);
        });
      });

      host.querySelectorAll(".ma-bs-comm-craft").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const wid = btn.getAttribute("data-wid");
          if (!wid) return;
          btn.disabled = true;
          const prevTxt = btn.textContent;
          btn.textContent = "🔥 جاري الصياغة...";
          let r = null;
          if (global.MoaathForgeWorkshopUI && typeof global.MoaathForgeWorkshopUI.craft === "function") {
            r = await global.MoaathForgeWorkshopUI.craft(wid, Boolean(this.commissionStdOnly));
          } else {
            r = await hub.apiPost("/api/forge/craft", { weapon_id: wid, use_standard_only: Boolean(this.commissionStdOnly) }, { idempotent: true });
          }
          hub.showToast((r && (r.messageAr || r.message || (r.ok ? "🔥 بدأ الصهر على سندان غورون! راجع شريط الفرن بالأعلى." : "تحتاج خامات أو رصيداً إضافياً."))), !(r && r.ok));
          if (r && r.ok) {
            await hub.syncLiveData();
            if (global.MoaathBlacksmithVoice) {
              global.MoaathBlacksmithVoice.bumpInteraction(2);
              global.MoaathBlacksmithVoice.playCategory("craft_forge", { mood: "hammer" });
            }
          }
          if (btn.isConnected) { btn.disabled = false; btn.textContent = prevTxt; }
          this.mount(containerId);
        });
      });

      // Wing switching
      host.querySelectorAll(".ma-bs-wing-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeWing = btn.getAttribute("data-wing");
          this.pendingRareConfirmId = "";
          this.confirmBulkSell = false;
          this.mount(containerId);
        });
      });

      // Buying Exclusive Tools OR Mythic Weapons
      host.querySelectorAll(".ma-bs-buy-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const itemId = btn.getAttribute("data-item");
          btn.disabled = true;
          if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.playAnvilHit();
          const payWithEmbers = btn.getAttribute("data-embers") === "1";
          const res = await hub.apiPost("/api/blacksmith/buy-item", { item_id: itemId, pay_with_embers: payWithEmbers }, { idempotent: true });
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          hub.showToast((res && (res.quoteAr || res.messageAr)) || (res && res.ok ? "تمت الصياغة والشراء بنجاح!" : "تعذّر إتمام الشراء."), !(res && res.ok));
          if (res && res.ok) {
            await hub.syncLiveData();
            if (global.MoaathBlacksmithVoice) {
              global.MoaathBlacksmithVoice.bumpInteraction(3);
              global.MoaathBlacksmithVoice.playCategory("mythic_500", { mood: "celebrate" });
            }
          }
          this.mount(containerId);
        });
      });

      // Buyback quantity selection & single sell
      host.querySelectorAll(".ma-bs-qty-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-id");
          this.sellQtys[id] = Number(btn.getAttribute("data-q") || 1);
          this.pendingRareConfirmId = "";
          this.mount(containerId);
        });
      });

      host.querySelectorAll(".ma-bs-sell-one").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const qty = Number(btn.getAttribute("data-qty") || 1);
          const isRare = btn.getAttribute("data-rare") === "1";
          if (isRare && this.pendingRareConfirmId !== id) {
            this.pendingRareConfirmId = id;
            this.mount(containerId);
            return;
          }
          this.pendingRareConfirmId = "";
          btn.disabled = true;
          const res = await hub.apiPost("/api/blacksmith/sell-materials", { item_id: id, qty, quality: "standard" }, { idempotent: true });
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          hub.showToast((res && (res.quoteAr || res.messageAr)) || (res && res.ok ? "تم البيع للحداد الأسطوري!" : "تعذّر البيع."), !(res && res.ok));
          if (res && res.ok) {
            delete this.sellQtys[id];
            await hub.syncLiveData();
            if (global.MoaathBlacksmithVoice) {
              global.MoaathBlacksmithVoice.bumpInteraction(2);
              global.MoaathBlacksmithVoice.playCategory("buyback_gold", { mood: "celebrate" });
            }
          }
          this.mount(containerId);
        });
      });

      // Bulk Safe Sell All
      const bAsk = host.querySelector("#ma-bs-bulk-ask");
      if (bAsk) bAsk.addEventListener("click", () => { this.confirmBulkSell = true; this.mount(containerId); });
      const bNo = host.querySelector("#ma-bs-bulk-no");
      if (bNo) bNo.addEventListener("click", () => { this.confirmBulkSell = false; this.mount(containerId); });
      const bYes = host.querySelector("#ma-bs-bulk-yes");
      if (bYes) {
        bYes.addEventListener("click", async () => {
          bYes.disabled = true;
          this.confirmBulkSell = false;
          const liveMats = (hub.liveCatalog && hub.liveCatalog.materials) || {};
          const myMats = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
          const items = [];
          Object.values(liveMats).forEach((m) => {
            const stdQty = Math.max(0, Number((myMats[m.id] && myMats[m.id].standard) || 0));
            if (stdQty > 0 && !RARE_MAT_IDS.has(m.id) && !m.id.startsWith("bp_mythic_")) {
              items.push({ item_id: m.id, qty: stdQty });
            }
          });
          const res = await hub.apiPost("/api/blacksmith/sell-batch", { items }, { idempotent: true });
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          hub.showToast((res && (res.quoteAr || res.messageAr)) || (res && res.ok ? "تم البيع السريع بنجاح!" : "تعذّر البيع السريع."), !(res && res.ok));
          if (res && res.ok) await hub.syncLiveData();
          this.mount(containerId);
        });
      }

      // Chat & Codex bindings
      const chatBox = host.querySelector("#maBlacksmithChat");
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      const sendQuestion = async (rawText) => {
        const q = String(rawText || "").trim();
        if (!q) return;
        this.messages.push({ role: "user", text: q });
        this.messages.push({ role: "npc", text: "🔥 يتفحّص المخطوطات القديمة..." });
        this.mount(containerId);
        const res = await this.ask(q);
        this.messages.pop();
        const reply = (res && (res.answerAr || res.answer || res.messageAr)) || "لم يصل رد من الخادم حالياً.";
        const replyMood = (res && res.mood) || "talking";
        this.messages.push({ role: "npc", text: reply });
        this.mount(containerId);
        if (global.MoaathBlacksmithVoice) {
          global.MoaathBlacksmithVoice.speak(reply, { clipId: (res && res.voiceKey) || "", mood: replyMood });
        }
      };

      const sendBtn = host.querySelector("#maBlacksmithSend");
      const inp = host.querySelector("#maBlacksmithInput");
      if (sendBtn && inp) {
        sendBtn.addEventListener("click", () => sendQuestion(inp.value));
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") sendQuestion(inp.value); });
      }
      host.querySelectorAll(".ma-bs-chip").forEach((chip) => {
        chip.addEventListener("click", () => sendQuestion(chip.getAttribute("data-q")));
      });
      host.querySelectorAll(".ma-codex-toggle").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.getAttribute("data-cid");
          this.openCodexId = this.openCodexId === cid ? "" : cid;
          this.mount(containerId);
        });
      });
    }
  };

  global.MoaathBlacksmithKB = BlacksmithSanctuary;
})(typeof window !== "undefined" ? window : globalThis);
