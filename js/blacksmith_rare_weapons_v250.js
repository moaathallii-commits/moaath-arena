/**
 * Anvil Towers v2.5.0 (Build #129)
 * 10 Exclusive Legendary Blacksmith Rare Weapons + Tactical Abilities + 60fps Arena VFX
 * Path: js/blacksmith_rare_weapons_v250.js
 */
(function () {
  "use strict";

  const makeSvg = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  const RARE_WEAPON_SVG = {
    wpn_bs_rare_magma_fang: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#991b1b"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#180b0b"/><path d="M72 16 C64 34 52 50 32 66 L26 60 C40 44 52 30 62 14 Z" fill="url(#g)" stroke="#fef08a" stroke-width="2"/><path d="M20 76 L34 62 M24 56 L40 72" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/></svg>'),
    wpn_bs_rare_glacier_halberd: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#091526"/><line x1="20" y1="78" x2="68" y2="24" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/><polygon points="72,12 80,32 58,42 52,22" fill="url(#g)" stroke="#fff" stroke-width="2"/></svg>'),
    wpn_bs_rare_storm_katana: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#0c1026"/><path d="M78 14 L32 60 L26 56 L72 10 Z" fill="url(#g)" stroke="#fff" stroke-width="1.8"/><path d="M22 62 L34 74 M16 78 L28 66" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/><polyline points="48,18 56,30 46,36 58,48" fill="none" stroke="#fef08a" stroke-width="2.5"/></svg>'),
    wpn_bs_rare_venom_twinblades: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bef264"/><stop offset="55%" stop-color="#22c55e"/><stop offset="100%" stop-color="#14532d"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#081a12"/><path d="M22 20 Q46 34 68 74 L60 76 Q38 44 18 28 Z" fill="url(#g)" stroke="#dcfce7" stroke-width="1.6"/><path d="M74 20 Q50 34 28 74 L36 76 Q58 44 78 28 Z" fill="url(#g)" stroke="#dcfce7" stroke-width="1.6"/></svg>'),
    wpn_bs_rare_eclipse_chakram: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0abfc"/><stop offset="55%" stop-color="#9333ea"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#130a24"/><circle cx="48" cy="48" r="28" fill="none" stroke="url(#g)" stroke-width="9"/><circle cx="48" cy="48" r="16" fill="#090612" stroke="#e879f9" stroke-width="2"/></svg>'),
    wpn_bs_rare_solar_greatsword: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#fde047"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#1e1608"/><polygon points="48,10 56,60 48,66 40,60" fill="url(#g)" stroke="#fff" stroke-width="1.8"/><rect x="30" y="60" width="36" height="7" rx="3" fill="#f59e0b"/><rect x="44" y="67" width="8" height="17" rx="3" fill="#92400e"/></svg>'),
    wpn_bs_rare_chrono_hammer: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#0b1526"/><rect x="44" y="38" width="8" height="44" rx="4" fill="#b45309"/><rect x="20" y="18" width="56" height="24" rx="7" fill="url(#g)" stroke="#fef08a" stroke-width="2"/><circle cx="48" cy="30" r="6" fill="#0f172a" stroke="#7dd3fc" stroke-width="2"/></svg>'),
    wpn_bs_rare_obsidian_scythe: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#e11d48"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#180a16"/><line x1="26" y1="80" x2="62" y2="20" stroke="#475569" stroke-width="5.5" stroke-linecap="round"/><path d="M58 18 C34 14 18 28 16 48 C30 34 46 30 66 30 Z" fill="url(#g)" stroke="#fecdd3" stroke-width="1.6"/></svg>'),
    wpn_bs_rare_aegis_spear: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#17130a"/><polygon points="48,14 74,26 68,60 48,80 28,60 22,26" fill="url(#g)" stroke="#fef9c3" stroke-width="2.2"/><polygon points="48,24 55,48 48,68 41,48" fill="#0f172a" stroke="#fde047" stroke-width="1.6"/></svg>'),
    wpn_bs_rare_ember_gauntlets: makeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#dc2626"/></linearGradient></defs><rect width="96" height="96" rx="18" fill="#1e0d09"/><rect x="24" y="34" width="48" height="40" rx="12" fill="url(#g)" stroke="#fef08a" stroke-width="2.2"/><rect x="28" y="22" width="10" height="16" rx="4" fill="#fb923c"/><rect x="42" y="18" width="12" height="20" rx="4" fill="#fde047"/><rect x="58" y="22" width="10" height="16" rx="4" fill="#fb923c"/></svg>')
  };

  const BLACKSMITH_RARE_WEAPONS_10 = [
    {
      id: "wpn_bs_rare_magma_fang",
      name: "ناب الصهارة المتقد",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "fire",
      elementLabel: "🔥 نار",
      price: 180,
      baseAtk: 138,
      maxDurability: 110,
      materials: { scrap_metal: 6, refined_steel: 2 },
      abilityName: "لهيب الاختراق",
      abilityDesc: "كل كومبو ×2+ يضيف +18% ضرراً ضد دروع الزعماء.",
      vfx: "lava_wave",
      vfxColor: "#f97316",
      vfxLabel: "🌋 موجة الصهارة",
      icon: "./assets/forge/wpn_bs_rare_magma_fang.webp"
    },
    {
      id: "wpn_bs_rare_glacier_halberd",
      name: "رمح الصقيع القاطع",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "frost",
      elementLabel: "❄️ جليد",
      price: 220,
      baseAtk: 142,
      maxDurability: 115,
      materials: { scrap_metal: 6, refined_steel: 2 },
      abilityName: "نبض التجميد التكتيكي",
      abilityDesc: "كل 4 حركات يجمّد المؤقت +1.5ث ويكسر قفلاً عشوائياً للزعيم.",
      vfx: "frost_shatter",
      vfxColor: "#38bdf8",
      vfxLabel: "❄️ شظايا الكريستال",
      icon: "./assets/forge/wpn_bs_rare_glacier_halberd.webp"
    },
    {
      id: "wpn_bs_rare_storm_katana",
      name: "كاتانا البرق الخاطف",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "lightning",
      elementLabel: "⚡ برق",
      price: 280,
      baseAtk: 148,
      maxDurability: 112,
      materials: { scrap_metal: 7, refined_steel: 2, boss_shard: 1 },
      abilityName: "سلسلة الصاعقة",
      abilityDesc: "مطابقة 4+ قطع تشحن المهارة +16% وتصعق الزعيم بـ +15% ضرر إضافي.",
      vfx: "lightning_arc",
      vfxColor: "#facc15",
      vfxLabel: "⚡ قوس البرق",
      icon: "./assets/forge/wpn_bs_rare_storm_katana.webp"
    },
    {
      id: "wpn_bs_rare_venom_twinblades",
      name: "خنجرا السم القرمزي",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "poison",
      elementLabel: "🌿 سم",
      price: 350,
      baseAtk: 152,
      maxDurability: 112,
      materials: { scrap_metal: 7, refined_steel: 2, boss_shard: 1 },
      abilityName: "تآكل الزعيم المستمر",
      abilityDesc: "كل حركة ناجحة تقتطع 3% إضافية من صحة الزعيم وتُضعف تجدّده.",
      vfx: "venom_mist",
      vfxColor: "#22c55e",
      vfxLabel: "🌿 سحابة السم",
      icon: "./assets/forge/wpn_bs_rare_venom_twinblades.webp"
    },
    {
      id: "wpn_bs_rare_eclipse_chakram",
      name: "قرص الكسوف الدوّار",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "shadow",
      elementLabel: "🌑 ظل",
      price: 440,
      baseAtk: 156,
      maxDurability: 118,
      materials: { scrap_metal: 8, refined_steel: 3, boss_shard: 1 },
      abilityName: "اختراق الظلال",
      abilityDesc: "يكشف المكعبات المخفية ويمنح +25% فرصة ضربة حرجة (+35% ضرر) للزعماء.",
      vfx: "eclipse_ring",
      vfxColor: "#a855f7",
      vfxLabel: "🌑 حلقة الكسوف",
      icon: "./assets/forge/wpn_bs_rare_eclipse_chakram.webp"
    },
    {
      id: "wpn_bs_rare_solar_greatsword",
      name: "سيف الفجر الملكي",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "light",
      elementLabel: "☀️ ضوء",
      price: 540,
      baseAtk: 160,
      maxDurability: 120,
      materials: { scrap_metal: 8, refined_steel: 3, boss_shard: 1 },
      abilityName: "انفجار الفجر",
      abilityDesc: "كل كومبو ×3+ يضيف +20% نقاطاً و+20% ضرراً إضافياً.",
      vfx: "solar_pillar",
      vfxColor: "#fde047",
      vfxLabel: "☀️ عمود الفجر",
      icon: "./assets/forge/wpn_bs_rare_solar_greatsword.webp"
    },
    {
      id: "wpn_bs_rare_chrono_hammer",
      name: "مطرقة الزمن المسنّنة",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "chrono",
      elementLabel: "⏳ زمن",
      price: 660,
      baseAtk: 162,
      maxDurability: 125,
      materials: { scrap_metal: 8, refined_steel: 3, boss_shard: 1 },
      abilityName: "ارتداد الساعة",
      abilityDesc: "مطابقة الساعات تضيف +0.6ث وتؤخّر هجمة الزعيم بمقدار 2ث.",
      vfx: "chrono_gears",
      vfxColor: "#0ea5e9",
      vfxLabel: "⏳ تروس الزمن",
      icon: "./assets/forge/wpn_bs_rare_chrono_hammer.webp"
    },
    {
      id: "wpn_bs_rare_obsidian_scythe",
      name: "منجل السبج المحطّم",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "shadow",
      elementLabel: "🗡️ ظل",
      price: 800,
      baseAtk: 168,
      maxDurability: 118,
      materials: { scrap_metal: 9, refined_steel: 3, boss_shard: 2 },
      abilityName: "حصاد النهاية",
      abilityDesc: "تحت 35% من صحة الزعيم يضاعف ضررك بنسبة +45% لإنهائه فوراً.",
      vfx: "crimson_slash",
      vfxColor: "#e11d48",
      vfxLabel: "🗡️ قوس الحصاد",
      icon: "./assets/forge/wpn_bs_rare_obsidian_scythe.webp"
    },
    {
      id: "wpn_bs_rare_aegis_spear",
      name: "رمح الدرع المنيع",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "earth",
      elementLabel: "🛡️ أرض",
      price: 980,
      baseAtk: 165,
      maxDurability: 145,
      materials: { scrap_metal: 10, refined_steel: 4, boss_shard: 2 },
      abilityName: "درع السندان",
      abilityDesc: "يقلّل تآكل متانة السلاح 35% (خادمياً) ويخفض عقوبة القنابل الموقوتة للنصف.",
      vfx: "aegis_hex",
      vfxColor: "#d97706",
      vfxLabel: "🛡️ درع السندان",
      icon: "./assets/forge/wpn_bs_rare_aegis_spear.webp"
    },
    {
      id: "wpn_bs_rare_ember_gauntlets",
      name: "قفّازا الجمر الصاعق",
      rarity: "rare",
      exclusiveTo: "legendary_blacksmith",
      element: "fire",
      elementLabel: "🥊 نار",
      price: 1200,
      baseAtk: 176,
      maxDurability: 122,
      materials: { scrap_metal: 10, refined_steel: 4, boss_shard: 2 },
      abilityName: "لكمات الحماس المتسارعة",
      abilityDesc: "يُشعل الحماس ×1.5 بعد مطابقتين فقط ويزيد ضرر السيوف +20%.",
      vfx: "ember_burst",
      vfxColor: "#fb923c",
      vfxLabel: "🥊 انفجار قبضة الجمر",
      icon: "./assets/forge/wpn_bs_rare_ember_gauntlets.webp"
    }
  ];

  const WEAPON_MAP = Object.fromEntries(BLACKSMITH_RARE_WEAPONS_10.map((w) => [w.id, w]));

  // --------------------------------------------------------------------------
  // 1. محرك المؤثرات البصرية الخاصة بالأسلحة النادرة الـ 10 (60fps + Lite-FX safe)
  // --------------------------------------------------------------------------
  const ArenaRareWeaponVfx250 = {
    _stylesDone: false,
    ensureStyles() {
      if (this._stylesDone || document.getElementById("rareWeaponVfxStyles250")) return;
      this._stylesDone = true;
      const st = document.createElement("style");
      st.id = "rareWeaponVfxStyles250";
      st.textContent = `
        .rw250-layer { position:absolute; inset:0; pointer-events:none; z-index:14; overflow:hidden; border-radius:16px; }
        .rw250-lava_wave { position:absolute; left:-10%; right:-10%; top:46%; height:26px; background:linear-gradient(90deg,transparent,#f97316,#fef08a,#ef4444,transparent); box-shadow:0 0 26px #f97316; animation:rw250SweepH 0.36s ease-out forwards; }
        .rw250-frost_shatter { position:absolute; left:50%; top:50%; width:40px; height:40px; margin:-20px 0 0 -20px; border-radius:50%; border:4px solid #bae6fd; box-shadow:0 0 24px #38bdf8, inset 0 0 18px #e0f2fe; animation:rw250Ring 0.42s ease-out forwards; }
        .rw250-lightning_arc { position:absolute; inset:0; background:linear-gradient(135deg,transparent 45%,#fef08a 49%,#ffffff 50%,#38bdf8 51%,transparent 55%); animation:rw250Flash 0.28s ease-out forwards; }
        .rw250-venom_mist { position:absolute; inset:0; background:radial-gradient(circle at 50% 80%,rgba(34,197,94,0.48),rgba(20,83,45,0.22) 60%,transparent 85%); animation:rw250Rise 0.48s ease-out forwards; }
        .rw250-eclipse_ring { position:absolute; left:50%; top:50%; width:56px; height:56px; margin:-28px 0 0 -28px; border-radius:50%; border:5px solid #a855f7; box-shadow:0 0 28px #c084fc; animation:rw250SpinRing 0.44s ease-out forwards; }
        .rw250-solar_pillar { position:absolute; top:-5%; bottom:-5%; left:50%; width:38px; margin-left:-19px; background:linear-gradient(180deg,transparent,#fef08a,#ffffff,#f59e0b,transparent); box-shadow:0 0 32px #fde047; animation:rw250SweepV 0.38s ease-out forwards; }
        .rw250-chrono_gears { position:absolute; left:50%; top:50%; width:48px; height:48px; margin:-24px 0 0 -24px; border-radius:50%; border:3px dashed #7dd3fc; box-shadow:0 0 22px #0ea5e9; animation:rw250SpinRing 0.46s ease-out forwards; }
        .rw250-crimson_slash { position:absolute; left:-5%; right:-5%; top:44%; height:14px; background:linear-gradient(90deg,transparent,#e11d48,#ffffff,#fb7185,transparent); transform:rotate(-24deg); box-shadow:0 0 24px #e11d48; animation:rw250Flash 0.32s ease-out forwards; }
        .rw250-aegis_hex { position:absolute; inset:4px; border-radius:14px; border:3px solid #f59e0b; box-shadow:inset 0 0 28px rgba(250,204,21,0.45), 0 0 18px rgba(245,158,11,0.55); animation:rw250Flash 0.42s ease-out forwards; }
        .rw250-ember_burst { position:absolute; left:50%; top:50%; width:32px; height:32px; margin:-16px 0 0 -16px; border-radius:50%; background:radial-gradient(circle,#ffffff,#fde047 35%,#f97316 70%,transparent); animation:rw250Ring 0.36s ease-out forwards; }
        .rw250-tag { position:absolute; left:50%; top:12%; transform:translateX(-50%); background:rgba(9,15,30,0.92); border:1px solid #fde047; color:#fef08a; padding:3px 10px; border-radius:999px; font-size:11px; font-weight:900; white-space:nowrap; box-shadow:0 4px 12px rgba(0,0,0,0.6); animation:rw250TagPop 0.72s ease-out forwards; }
        @keyframes rw250SweepH { 0%{transform:scaleX(0.2);opacity:1} 100%{transform:scaleX(1.2);opacity:0} }
        @keyframes rw250SweepV { 0%{transform:scaleY(0.2) scaleX(1.4);opacity:1} 100%{transform:scaleY(1.1) scaleX(0.4);opacity:0} }
        @keyframes rw250Ring { 0%{transform:scale(0.5);opacity:1} 100%{transform:scale(6.8);opacity:0} }
        @keyframes rw250SpinRing { 0%{transform:scale(0.5) rotate(0deg);opacity:1} 100%{transform:scale(5.6) rotate(140deg);opacity:0} }
        @keyframes rw250Flash { 0%{opacity:1} 100%{opacity:0} }
        @keyframes rw250Rise { 0%{transform:translateY(18px);opacity:0.95} 100%{transform:translateY(-22px);opacity:0} }
        @keyframes rw250TagPop { 0%{opacity:0;transform:translate(-50%,8px) scale(0.9)} 20%{opacity:1;transform:translate(-50%,0) scale(1)} 100%{opacity:0;transform:translate(-50%,-18px) scale(0.98)} }
      `;
      document.head.appendChild(st);
    },

    trigger(weaponId, labelOverride) {
      const def = WEAPON_MAP[weaponId];
      if (!def || document.body.classList.contains("lite-fx")) return;
      this.ensureStyles();
      const box = document.querySelector(".tm-board-box");
      if (!box) return;
      let layer = box.querySelector(".rw250-layer");
      if (!layer) {
        layer = document.createElement("div");
        layer.className = "rw250-layer";
        box.appendChild(layer);
      }
      const fx = document.createElement("div");
      fx.className = `rw250-${def.vfx}`;
      layer.appendChild(fx);

      const tag = document.createElement("div");
      tag.className = "rw250-tag";
      tag.style.borderColor = def.vfxColor;
      tag.textContent = labelOverride || `${def.vfxLabel} • ${def.abilityName}`;
      layer.appendChild(tag);

      setTimeout(() => { fx.remove(); tag.remove(); }, 740);
    }
  };

  // --------------------------------------------------------------------------
  // 2. ربط القدرات التكتيكية للأسلحة النادرة الـ 10 بمحرك القتال (TowerEngine)
  // --------------------------------------------------------------------------
  function getActiveEquippedWeaponId() {
    try {
      const cs = window.MoaathExtractionTowerUI && window.MoaathExtractionTowerUI._combatState;
      if (cs && cs.weaponTemplateId && WEAPON_MAP[cs.weaponTemplateId]) return cs.weaponTemplateId;

      const ar = window.MoaathForgeTowerClient && window.MoaathForgeTowerClient.activeRun;
      if (ar && ar.weapon_template_id && WEAPON_MAP[ar.weapon_template_id]) return ar.weapon_template_id;

      const hub = window.MoaathForgeHub;
      const ps = hub && (hub.playerState || hub.state);
      const invWpns = (ps && ps.inventory && ps.inventory.weapons) || (ps && ps.weapons) || {};
      const selInst = (window.MoaathExtractionTowerUI && window.MoaathExtractionTowerUI.selectedWeaponId)
        || (ps && ps.equippedWeaponId)
        || localStorage.getItem("moaath_equipped_weapon_id")
        || "";
      if (!selInst) return "";
      if (WEAPON_MAP[selInst]) return selInst;
      const wObj = invWpns[selInst];
      const tplId = wObj && (wObj.template_id || wObj.templateId);
      return (tplId && WEAPON_MAP[tplId]) ? tplId : "";
    } catch (_) {
      return "";
    }
  }

  function installCombatAbilityHook() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) return;
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto._rareWeapons250Hooked) return;
    proto._rareWeapons250Hooked = true;

    const origEmit = proto._emit;
    proto._emit = function (ev, payload) {
      const wid = getActiveEquippedWeaponId();
      const wDef = wid ? WEAPON_MAP[wid] : null;

      if (wDef && ev === "move" && payload && this.status === "playing") {
        this._rwMoveCount250 = (this._rwMoveCount250 || 0) + 1;
        const combo = Number((payload.totals && payload.totals.maxCombo) || 1);
        const cleared = (payload.totals && payload.totals.clearedByType) || {};
        const totalCleared = Number((payload.totals && payload.totals.totalCleared) || 0);
        let extraDmg = 0;
        let triggeredLabel = "";

        switch (wid) {
          case "wpn_bs_rare_magma_fang":
            if (combo >= 2 && this.isBossFloor) {
              extraDmg = Math.max(8, Math.round(Number(payload.damage || 0) * 0.18));
              triggeredLabel = `🌋 لهيب الاختراق +${extraDmg} ⚔️`;
            }
            break;
          case "wpn_bs_rare_glacier_halberd":
            if (this._rwMoveCount250 % 4 === 0) {
              this.freezeLeftSec = Math.max(Number(this.freezeLeftSec || 0), 1.5);
              if (this.board && Array.isArray(this.board.grid)) {
                outer: for (let r = 0; r < this.board.rows; r++) {
                  for (let c = 0; c < this.board.cols; c++) {
                    const cell = this.board.grid[r][c];
                    if (cell && cell.locked > 0) { cell.locked = 0; break outer; }
                  }
                }
              }
              triggeredLabel = "❄️ نبض التجميد +1.5ث وفك قفل!";
            }
            break;
          case "wpn_bs_rare_storm_katana":
            if (totalCleared >= 4) {
              this.skillCharge = Math.min(100, Number(this.skillCharge || 0) + 16);
              extraDmg = Math.max(6, Math.round(Number(payload.damage || 0) * 0.15));
              triggeredLabel = `⚡ سلسلة الصاعقة +16% شحن / +${extraDmg} ⚔️`;
            }
            break;
          case "wpn_bs_rare_venom_twinblades":
            if (this.guardianMaxHp > 0) {
              extraDmg = Math.max(4, Math.round(this.guardianMaxHp * 0.03));
              if (this._rwMoveCount250 % 2 === 0) triggeredLabel = `🌿 تآكل السم -${extraDmg} HP`;
            }
            break;
          case "wpn_bs_rare_eclipse_chakram":
            if (this.isBossFloor && Math.random() < 0.25) {
              extraDmg = Math.max(10, Math.round(Number(payload.damage || 0) * 0.35));
              triggeredLabel = `🌑 ضربة كسوف حرجة +${extraDmg} ⚔️`;
            }
            break;
          case "wpn_bs_rare_solar_greatsword":
            if (combo >= 3) {
              extraDmg = Math.max(10, Math.round(Number(payload.damage || 0) * 0.20));
              this.score = Number(this.score || 0) + Math.round(Number(payload.gainedScore || 0) * 0.20);
              triggeredLabel = `☀️ انفجار الفجر +20% ضرر ونقاط!`;
            }
            break;
          case "wpn_bs_rare_chrono_hammer":
            if (Number(cleared.clock || 0) > 0) {
              this.timeLeftSec = Math.min(Number(this.maxTimeSec || 60), Number(this.timeLeftSec || 0) + 0.6);
              if (this.isBossFloor) this.bossAttackCooldownSec = Number(this.bossAttackCooldownSec || 0) + 2;
              triggeredLabel = "⏳ ارتداد الساعة +0.6ث وتأخير الزعيم!";
            }
            break;
          case "wpn_bs_rare_obsidian_scythe":
            if (this.guardianMaxHp > 0 && (this.guardianHp / this.guardianMaxHp) <= 0.35) {
              extraDmg = Math.max(12, Math.round(Number(payload.damage || 0) * 0.45));
              triggeredLabel = `🗡️ حصاد النهاية +${extraDmg} ⚔️`;
            }
            break;
          case "wpn_bs_rare_ember_gauntlets":
            if (Number(cleared.sword || 0) > 0) {
              extraDmg = Math.max(6, Math.round(Number(payload.damage || 0) * 0.20));
              if (this._rwMoveCount250 === 2 && Number(this.feverTier || 0) < 1) {
                this.feverTier = 1;
                this.feverLeftSec = Math.max(Number(this.feverLeftSec || 0), 8);
              }
              triggeredLabel = `🥊 قبضة الجمر +${extraDmg} ⚔️`;
            }
            break;
        }

        if (extraDmg > 0 && this.guardianHp > 0) {
          this.guardianHp = Math.max(1, Number(this.guardianHp) - extraDmg);
          if (payload.state) payload.state.guardianHp = this.guardianHp;
        }
        if (triggeredLabel) ArenaRareWeaponVfx250.trigger(wid, triggeredLabel);
      }

      if (wid === "wpn_bs_rare_aegis_spear" && ev === "tickingBombExploded" && payload) {
        const saved = Math.max(1, Math.floor(Number(payload.lostSec || 4) * 0.5));
        this.timeLeftSec = Math.min(Number(this.maxTimeSec || 60), Number(this.timeLeftSec || 0) + saved);
        ArenaRareWeaponVfx250.trigger(wid, `🛡️ درع السندان خفض العقوبة +${saved}ث!`);
      }

      return origEmit.apply(this, arguments);
    };
  }

  // --------------------------------------------------------------------------
  // 3. حقن جناح «💎 نادرة غورون (10)» داخل نافذة الحداد الأسطوري تلقائياً
  // --------------------------------------------------------------------------
  function getWeaponIconSrc(w) {
    return w.icon || RARE_WEAPON_SVG[w.id];
  }

  const MAT_CANON = {
    scrap_metal: "mat_scrap",
    refined_steel: "mat_steel",
    boss_shard: "mat_boss_shard"
  };

  let _pureTradeableMode = false;

  function renderRareBlacksmithPanel(container) {
    if (!container) return;
    const hub = window.MoaathForgeHub;
    const invMats = (hub && hub.playerState && hub.playerState.inventory && hub.playerState.inventory.materials) || {};
    const embers = Number((window.ArenaApp && window.ArenaApp.profile && window.ArenaApp.profile.bonusPoints) || (hub && hub.playerState && hub.playerState.wallet && hub.playerState.wallet.bonus_balance) || 0);
    const coins = Number((window.ArenaApp && window.ArenaApp.profile && window.ArenaApp.profile.points) || (hub && hub.playerState && hub.playerState.wallet && hub.playerState.wallet.withdrawable_balance) || 0);

    container.innerHTML = `
      <div style="background:linear-gradient(135deg,rgba(180,83,9,0.22),rgba(15,23,42,0.95));border:1.5px solid #f59e0b;border-radius:14px;padding:10px;margin-bottom:10px;font-size:0.78rem;color:#fef3c7;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <strong>💎 أسلحة غورون النادرة الحصرية (10 أسلحة)</strong>
          <span style="color:#fb923c;font-weight:900;display:inline-flex;align-items:center;gap:6px;">
            <img src="./assets/ui/forge_embers.png" style="width:16px;height:16px;vertical-align:middle;" onerror="this.style.display='none'" /> ${Math.floor(embers).toLocaleString("en-US")}
            • <img src="./assets/ui/anvil_ingot.png" style="width:16px;height:16px;vertical-align:middle;" onerror="this.style.display='none'" /> ${Math.floor(coins).toLocaleString("en-US")}
          </span>
        </div>
        <div style="font-size:0.72rem;color:#cbd5e1;margin-top:4px;line-height:1.5;">
          يُصرف <b>جمر السندان</b> أولاً تلقائياً (سلاح مرتبط بالحساب Soulbound)، أو فعّل خيار الصياغة النقية أدناه بالسبائك والخامات الأصلية لبيعه في السوق الحر P2P.
        </div>
        <label style="display:inline-flex;align-items:center;gap:6px;margin-top:7px;font-size:0.72rem;color:#86efac;cursor:pointer;">
          <input type="checkbox" id="ma-rare-pure-chk" ${_pureTradeableMode ? "checked" : ""} style="width:auto;" />
          <span>✦ صياغة نقية قابلة للتداول في السوق الحر (سبائك وخامات أصلية فقط)</span>
        </label>
      </div>
      <div style="display:grid;grid-template-columns:1fr;gap:9px;">
        ${BLACKSMITH_RARE_WEAPONS_10.map((w) => {
          const matText = Object.entries(w.materials).map(([k, q]) => {
            const cId = MAT_CANON[k] || k;
            const bucket = invMats[cId] || invMats[k] || {};
            const have = _pureTradeableMode
              ? Number(bucket.standard || 0)
              : (Number(bucket.standard || 0) + Number(bucket.low_grade || 0));
            const ok = have >= q;
            const ar = cId === "mat_scrap" ? "خردة" : (cId === "mat_steel" ? "فولاذ" : "شظية زعيم");
            return `<span style="color:${ok ? "#4ade80" : "#fca5a5"};">${ar}: ${have}/${q}</span>`;
          }).join(" • ");
          return `
            <div style="background:rgba(15,23,42,0.92);border:1.5px solid ${w.vfxColor}88;border-radius:14px;padding:10px;display:flex;gap:10px;align-items:center;">
              <img src="${getWeaponIconSrc(w)}?v=129" alt="${w.name}" onerror="this.onerror=null;this.src='${RARE_WEAPON_SVG[w.id]}';" style="width:62px;height:62px;border-radius:12px;border:1.5px solid ${w.vfxColor};object-fit:cover;flex-shrink:0;background:#070c18;" />
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                  <strong style="color:#fde047;font-size:0.86rem;">${w.name}</strong>
                  <span style="font-size:0.68rem;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.08);color:#e2e8f0;">${w.elementLabel} • ⚔️ ${w.baseAtk}</span>
                </div>
                <div style="font-size:0.72rem;color:#bae6fd;margin:3px 0;">✨ <b>${w.abilityName}:</b> ${w.abilityDesc}</div>
                <div style="font-size:0.68rem;color:#fde68a;">مؤثر الساحة: ${w.vfxLabel} • ${matText}</div>
                <button type="button" onclick="window.BlacksmithRareWeapons250.craft('${w.id}')" style="margin-top:6px;width:100%;padding:7px;border:none;border-radius:10px;font-weight:900;font-size:0.76rem;cursor:pointer;background:linear-gradient(135deg,#fde047,#f59e0b);color:#111827;">
                  ⚒️ اطلب صناعته من غورون (${w.price.toLocaleString("en-US")} ${_pureTradeableMode ? "سبيكة نقية" : "🔥 جمر / سبيكة"})
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    const pureChk = container.querySelector("#ma-rare-pure-chk");
    if (pureChk) {
      pureChk.addEventListener("change", () => {
        _pureTradeableMode = Boolean(pureChk.checked);
        renderRareBlacksmithPanel(container);
      });
    }
  }

  async function craftRareWeapon(weaponId) {
    const def = WEAPON_MAP[weaponId];
    if (!def) return;
    if (window.MoaathBlacksmith3D && typeof window.MoaathBlacksmith3D.triggerHammerStrike === "function") {
      window.MoaathBlacksmith3D.triggerHammerStrike();
    }
    const hub = window.MoaathForgeHub;
    if (!hub || typeof hub.apiPost !== "function") {
      if (window.ArenaApp) window.ArenaApp.toast("⚠️ يرجى تحديث اتصال الورشة أولاً.");
      return;
    }
    const res = await hub.apiPost("/api/blacksmith/craft-rare", {
      weaponId,
      pure_tradeable_craft: _pureTradeableMode
    }, { idempotent: true });

    if (res && res.ok) {
      if (window.MoaathForgeVfxSfx) window.MoaathForgeVfxSfx.playSuccess();
      const sbNote = res.soulbound ? "🔒 مرتبط بالحساب" : "✦ قابل للتداول P2P";
      const msg = `🔥 صاغ غورون «${def.name}» بنجاح! (صُرف ${res.embersUsed || 0} 🔥 + ${res.coinsUsed || 0} سبيكة • ${sbNote})`;
      if (hub.showToast) hub.showToast(msg, false);
      if (window.ArenaApp && typeof window.ArenaApp.syncProfile === "function") {
        await window.ArenaApp.syncProfile();
      }
      if (typeof hub.syncLiveData === "function") await hub.syncLiveData();
      const host = document.getElementById("ma-bs-rare10-host");
      if (host) renderRareBlacksmithPanel(host);
    } else {
      if (window.MoaathForgeVfxSfx) window.MoaathForgeVfxSfx.playFail();
      const errMsg = (res && (res.messageAr || res.message)) || "تعذّر صياغة السلاح النادر.";
      if (hub.showToast) hub.showToast(errMsg, true);
      else if (window.ArenaApp) window.ArenaApp.toast(errMsg);
    }
  }

  window.BlacksmithRareWeapons250 = {
    version: "2.5.0",
    CATALOG: BLACKSMITH_RARE_WEAPONS_10,
    MAP: WEAPON_MAP,
    SVG: RARE_WEAPON_SVG,
    VFX: ArenaRareWeaponVfx250,
    renderPanel: renderRareBlacksmithPanel,
    craft: craftRareWeapon
  };

  // تثبيت الربط التلقائي فور تحميل المحرك
  installCombatAbilityHook();
  setTimeout(installCombatAbilityHook, 800);
})();
