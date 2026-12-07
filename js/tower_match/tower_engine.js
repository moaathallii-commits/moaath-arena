/**
 * ============================================================================
 * محرك البرج والوقت السريع v3.0 Ultra — «برج التحدي اللانهائي»
 * المسار: js/tower_match/tower_engine.js
 * إضافات v3.0:
 * - إيقاف مؤقت تلقائي عند الخروج لتطبيق آخر (واتساب) لحماية وقت اللاعب ومنع الحظر
 * - عداد تحذير هجمة الزعيم (12ث) + مقاطعة الهجمة وإذهال الزعيم (STUN ×1.5)
 * - مستويات الحماس المتصاعدة (×1.5 حماس ذهبي → ×2.0 انفجار أقصى Overdrive)
 * - الضربات الحرجة (CRIT!) + صندوق الغنيمة الخاطف (5 ثوانٍ)
 * - معدّلات الطوابق العشوائية + مهمة سريعة داخل الطابق + بركات Roguelike بعد كل زعيم
 * - طور النخبة الصعب (Hardcore Endless) يبدأ من الطابق 10 بمضاعف ×1.5
 * ============================================================================
 */
(function () {
  const QUESTS_KEY = "moaath_tower_daily_quests_v1";

  const PERSONA_SKILLS = {
    hero_kael:     { id: "hero_kael",     name: "كايل — نصل السندان",      tier: "standard", guild: "anvil", archetype: "attack", vfxTheme: "fire_cleave",   vfxColor: "#f97316", quote: "نصل السندان لا ينكسر!",       skillName: "ضربة اللهب",    skillType: "hint_and_time",  passive: { swordDmgMult: 1.08, skillChargeMult: 1.00 }, skillPower: { addSec: 3.0, directDmg: 68, showHint: true } },
    hero_lyra:     { id: "hero_lyra",     name: "ليرا — عدّاءة الزمن",      tier: "standard", guild: "tempo", archetype: "time",   vfxTheme: "chrono_beam",   vfxColor: "#38bdf8", quote: "الزمن طوع أمري!",              skillName: "ومضة الساعة",   skillType: "blast_row",      passive: { startTimeBonus: 2, skillChargeMult: 1.15 }, skillPower: { directDmg: 78 } },
    hero_sera:     { id: "hero_sera",     name: "سيرا — حارسة الفجر",       tier: "standard", guild: "dawn",  archetype: "time",   vfxTheme: "dawn_shield",   vfxColor: "#fbbf24", quote: "إشراقة الفجر تحمينا!",         skillName: "درع الإشراق",   skillType: "freeze_and_dmg", passive: { startTimeBonus: 2, safeRetainBonus: 0.08, skillChargeMult: 1.00 }, skillPower: { freezeSec: 4.0, directDmg: 62, cleanse: 1 } },
    hero_vulkan:   { id: "hero_vulkan",   name: "فولكان — صاهر الحديد",     tier: "standard", guild: "anvil", archetype: "attack", vfxTheme: "lava_wave",     vfxColor: "#ef4444", quote: "فليشتعل أتون الصهر!",          skillName: "حمم الأتون",    skillType: "blast_row",      passive: { swordDmgMult: 1.08, skillChargeMult: 1.00 }, skillPower: { directDmg: 82 } },
    hero_elara:    { id: "hero_elara",    name: "إيلارا — خيميائية الرمل",  tier: "standard", guild: "tempo", archetype: "logic",  vfxTheme: "sand_alchemy",  vfxColor: "#f59e0b", quote: "رمل التوازن يحوّل المصير!",    skillName: "رمل التوازن",   skillType: "convert_swords", passive: { startTimeBonus: 2, skillChargeMult: 1.15 }, skillPower: { directDmg: 64, count: 4, convertTo: "sword" } },
    hero_zane:     { id: "hero_zane",     name: "زين — صاعقة الوادي",       tier: "standard", guild: "storm", archetype: "attack", vfxTheme: "storm_bolt",    vfxColor: "#22c55e", quote: "سرعة البرق لا تُردّ!",          skillName: "اندفاع الرعد",  skillType: "blast_row",      passive: { comboMultBonus: 0.08, skillChargeMult: 1.15 }, skillPower: { directDmg: 80 } },
    hero_thorin:   { id: "hero_thorin",   name: "ثورين — عميد المطرقة",     tier: "standard", guild: "anvil", archetype: "attack", vfxTheme: "anvil_quake",   vfxColor: "#d97706", quote: "ضربة المطرقة تهزّ القمة!",     skillName: "زلزال السندان", skillType: "convert_swords", passive: { swordDmgMult: 1.08, skillChargeMult: 1.00 }, skillPower: { directDmg: 68, count: 4, convertTo: "sword" } },
    hero_darius:   { id: "hero_darius",   name: "داريوس — حارس الخزائن",    tier: "standard", guild: "dawn",  archetype: "logic",  vfxTheme: "gold_orbit",    vfxColor: "#eab308", quote: "بصيرة السبائك تكشف الطريق!",   skillName: "بصيرة السبائك", skillType: "hint_and_time",  passive: { startTimeBonus: 2, safeRetainBonus: 0.08, skillChargeMult: 1.00 }, skillPower: { addSec: 3.2, directDmg: 65, showHint: true } },
    hero_freya:    { id: "hero_freya",    name: "فريا — درع الوادي",        tier: "standard", guild: "dawn",  archetype: "logic",  vfxTheme: "purify_frost",  vfxColor: "#a78bfa", quote: "لا عائق يصمد أمام النور!",     skillName: "تطهير الساحة",  skillType: "freeze_and_dmg", passive: { startTimeBonus: 2, safeRetainBonus: 0.08, skillChargeMult: 1.00 }, skillPower: { freezeSec: 4.0, directDmg: 62, cleanse: 2 } },
    hero_magnus:   { id: "hero_magnus",   name: "ماغنوس — عملاق الصهارة",   tier: "vip",      guild: "anvil", archetype: "attack", vfxTheme: "lava_wave",     vfxColor: "#ea580c", quote: "بركان السندان يثور الآن!",     skillName: "مطرقة البركان", skillType: "blast_row",      passive: { swordDmgMult: 1.08, skillChargeMult: 1.00 }, skillPower: { directDmg: 86 } },
    hero_valerian: { id: "hero_valerian", name: "فاليريان — سيد الفولاذ",   tier: "vip",      guild: "anvil", archetype: "attack", vfxTheme: "anvil_quake",   vfxColor: "#dc2626", quote: "الفولاذ المصهور لا يرحم!",     skillName: "وهج الصهر",     skillType: "convert_swords", passive: { swordDmgMult: 1.08, skillChargeMult: 1.00 }, skillPower: { directDmg: 70, count: 4, convertTo: "sword" } },
    hero_auria:    { id: "hero_auria",    name: "أوريا — أميرة الفجر",      tier: "vip",      guild: "dawn",  archetype: "time",   vfxTheme: "dawn_shield",   vfxColor: "#facc15", quote: "أشرقي يا شمس السندان!",        skillName: "هالة الشروق",   skillType: "freeze_and_dmg", passive: { startTimeBonus: 2, safeRetainBonus: 0.08, skillChargeMult: 1.00 }, skillPower: { freezeSec: 4.2, directDmg: 66, cleanse: 1 } },
    hero_nyx:      { id: "hero_nyx",      name: "نيكس — شبح العاصفة",       tier: "vip",      guild: "storm", archetype: "logic",  vfxTheme: "shadow_slice",  vfxColor: "#8b5cf6", quote: "من قلب الظل تضرب النصال!",     skillName: "قطع الظلال",    skillType: "convert_swords", passive: { comboMultBonus: 0.08, skillChargeMult: 1.15 }, skillPower: { directDmg: 68, count: 4, convertTo: "sword" } },
    hero_orion:    { id: "hero_orion",    name: "أوريون — راصد النجوم",     tier: "vip",      guild: "tempo", archetype: "time",   vfxTheme: "cosmos_orbit",  vfxColor: "#06b6d4", quote: "مدار الكواكب يرشد ضربتي!",     skillName: "مدار الكواكب",  skillType: "hint_and_time",  passive: { startTimeBonus: 2, skillChargeMult: 1.15 }, skillPower: { addSec: 3.2, directDmg: 68, showHint: true } },
    hero_raiden:   { id: "hero_raiden",   name: "رايدن — إمبراطور البرق",   tier: "vip",      guild: "storm", archetype: "attack", vfxTheme: "storm_bolt",    vfxColor: "#3b82f6", quote: "ليشهد البرج غضب الصواعق!",     skillName: "عاصفة الصواعق", skillType: "blast_row",      passive: { comboMultBonus: 0.08, skillChargeMult: 1.15 }, skillPower: { directDmg: 86 } },
    hero_musashi:  { id: "hero_musashi",  name: "موساشي — ساموراي الظل",    tier: "vip",      guild: "storm", archetype: "logic",  vfxTheme: "shadow_slice",  vfxColor: "#9333ea", quote: "سكون قبل القطع القاضي!",       skillName: "سيف السكون",    skillType: "convert_swords", passive: { comboMultBonus: 0.08, skillChargeMult: 1.15 }, skillPower: { directDmg: 72, count: 4, convertTo: "sword" } },
    hero_kronos:   { id: "hero_kronos",   name: "كرونوس — حارس الساعات",    tier: "vip",      guild: "tempo", archetype: "time",   vfxTheme: "chrono_freeze", vfxColor: "#22d3ee", quote: "توقّف أيها الدهر الآن!",        skillName: "تجميد الدهر",   skillType: "freeze_and_dmg", passive: { startTimeBonus: 2, skillChargeMult: 1.15 }, skillPower: { freezeSec: 4.5, directDmg: 66, cleanse: 1 } },
    hero_solaris:  { id: "hero_solaris",  name: "سولاريس — أسطورة الضياء",  tier: "vip",      guild: "dawn",  archetype: "time",   vfxTheme: "galaxy_beam",   vfxColor: "#c084fc", quote: "شعاع المجرة يمحو الظلام!",     skillName: "شعاع المجرة",   skillType: "blast_row",      passive: { startTimeBonus: 2, safeRetainBonus: 0.08, skillChargeMult: 1.00 }, skillPower: { directDmg: 88 } }
  };

  const LEGACY_HERO_ALIASES_V3 = {
  buddy: 'hero_kael',
  lolo: 'hero_lyra',
  noor: 'hero_sera',
  chef: 'hero_vulkan',
  pastry: 'hero_elara',
  athlete: 'hero_zane',
  sheikh: 'hero_thorin',
  saver: 'hero_darius',
  homemaker: 'hero_freya',
  coach_sakhr: 'hero_magnus',
  grand_chef: 'hero_valerian',
  princess_layla: 'hero_auria',
  butler_farid: 'hero_nyx',
  friend_fadi: 'hero_orion',
  anime_zain: 'hero_raiden',
  anime_ryu: 'hero_musashi',
  anime_ritaj: 'hero_kronos',
  friend_saad: 'hero_solaris'
};
  Object.entries(LEGACY_HERO_ALIASES_V3).forEach(([oldId, newId]) => { if (!PERSONA_SKILLS[oldId] && PERSONA_SKILLS[newId]) PERSONA_SKILLS[oldId] = PERSONA_SKILLS[newId]; });


  const FLOOR_MODIFIERS = [
    { id: "sword_storm", label: "⚔️ سيوف ×1.5", swordMult: 1.5 },
    { id: "time_surge", label: "⏱️ ساعات ×2", clockMult: 2.0 },
    { id: "coin_rain", label: "🪙 عملات ×1.5", coinMult: 1.5 }
  ];

  const ROGUELIKE_PERKS = [
    { id: "perk_sword", img: "./assets/tower_match/perks/perk_sword.png", title: "حد السيف (+20% ضرر)", desc: "يرفع ضرر جميع السيوف حتى نهاية الجولة." },
    { id: "perk_clock", img: "./assets/tower_match/perks/perk_clock.png", title: "نبض الزمن (+1.2ث/ساعة)", desc: "كل مطابقة ساعة تمنح وقتاً إضافياً." },
    { id: "perk_skill", img: "./assets/tower_match/perks/perk_skill.png", title: "شحن فائق (+25% مهارة)", desc: "تشحن مهارة شخصيتك بشكل أسرع." }
  ];

  const BOSS_WEAKNESSES_87 = [
    { type: "sword",   icon: "⚔️", label: "ضعف: السيوف +35%" },
    { type: "bolt",    icon: "⚡", label: "ضعف: البرق +35%" },
    { type: "emerald", icon: "💎", label: "ضعف: الزمرد +35%" },
    { type: "star",    icon: "⭐", label: "ضعف: النجوم +35%" }
  ];

  const SPECIAL_COMBO_META_87 = {
    prism_double:   { dmgMult: 2.2, scoreBonus: 130, label: "🌈 انفجار الطيف المزدوج! (مسح شامل)" },
    prism_mega:     { dmgMult: 1.9, scoreBonus: 100, label: "✨ عاصفة الطيف الخارقة!" },
    mega_cross_3x3: { dmgMult: 1.7, scoreBonus: 85,  label: "💥 مدفع + قنبلة (3×3 صفوف وأعمدة)!" },
    mega_nuke_5x5:  { dmgMult: 1.6, scoreBonus: 75,  label: "💣 انفجار القنبلتين 5×5!" },
    cross_laser:    { dmgMult: 1.4, scoreBonus: 55,  label: "⚡ تقاطع الليزر المزدوج!" }
  };

  const SYNERGY_DEFS_88 = {
    perk_sword: {
      id: "synergy_sword",
      title: "⚔️ تآزر السيوف الذهبي",
      desc: "+25% ضرر سيوف إضافي + ضربات حرجة CRIT عند 3 سيوف!"
    },
    perk_clock: {
      id: "synergy_clock",
      title: "⏳ تآزر الزمن الذهبي",
      desc: "+0.8ث لكل ساعة + تجميد وقت تلقائي 3ث في بداية كل طابق!"
    },
    perk_skill: {
      id: "synergy_skill",
      title: "🌟 تآزر المهارة الذهبي",
      desc: "بداية كل طابق بشحن 35% + زيادة ضرر المهارة ×1.35!"
    }
  };

  function getTodayKey() { return new Date().toISOString().slice(0, 10); }

  function loadDailyQuests() {
    const today = getTodayKey();
    try {
      const saved = JSON.parse(localStorage.getItem(QUESTS_KEY) || "null");
      if (saved && saved.day === today && Array.isArray(saved.quests)) return saved;
    } catch (_) {}
    const fresh = {
      day: today,
      quests: [
        { id: "q_boss", title: "اهزم زعيماً واحداً في البرج", target: 1, progress: 0, rewardXp: 25, done: false },
        { id: "q_spec", title: "فجّر 3 قطع خارقة (قنبلة/مدفع)", target: 3, progress: 0, rewardXp: 20, done: false },
        { id: "q_combo", title: "حقق كومبو ×3 أو أعلى", target: 1, progress: 0, rewardXp: 15, done: false }
      ]
    };
    try { localStorage.setItem(QUESTS_KEY, JSON.stringify(fresh)); } catch (_) {}
    return fresh;
  }

  function updateDailyQuests(delta) {
    const data = loadDailyQuests();
    const newlyCompleted = [];
    data.quests.forEach((q) => {
      if (q.done) return;
      if (q.id === "q_boss" && delta.bosses) q.progress += delta.bosses;
      if (q.id === "q_spec" && delta.specials) q.progress += delta.specials;
      if (q.id === "q_combo" && delta.maxCombo >= 3) q.progress = Math.max(q.progress, 1);
      if (q.progress >= q.target) { q.progress = q.target; q.done = true; newlyCompleted.push(q); }
    });
    try { localStorage.setItem(QUESTS_KEY, JSON.stringify(data)); } catch (_) {}
    return { data, newlyCompleted };
  }

  class TowerEngine {
    constructor(config = {}) {
      if (!window.MoaathTowerBoard) throw new Error("MoaathTowerBoard is required.");
      this.mode = config.mode || "record";
      this.nemesisBoss = config.nemesisBoss || null; // 'record' | 'pvp' | 'practice' | 'daily_boss' | 'hardcore'
      this.seed = config.seed || (this.mode === "daily_boss" ? `daily_${getTodayKey()}` : `tower_${Date.now()}`);
      this.sessionId = config.sessionId || null;
      const normPId = (LEGACY_HERO_ALIASES_V3[config.personaId] || config.personaId || "hero_kael");
      this.personaId = PERSONA_SKILLS[normPId] ? normPId : "hero_kael";
      this.towerId = String(config.towerId || (typeof window !== "undefined" && window.__ACTIVE_EXTRACTION_TOWER_ID__) || "tower_flame_ash");
      this.persona = PERSONA_SKILLS[this.personaId];
      this.activeItem = config.activeItem || null;
      this.equippedSkillId = String(config.equippedSkillId || "").trim();
      this.equippedSkillName = String(config.equippedSkillName || "").trim();
      this.opponentTargetScore = Number(config.opponentTargetScore || 0);
      this.globalRecordScore = Math.max(0, Number(config.globalRecordScore || config.opponentTargetScore || 0));
      this.arenaMode = String(config.arenaMode || config.mode || "record");
      this.isBalancedPvp = this.mode === "pvp";
      this.dynamicBoostPct = this.isBalancedPvp ? 0 : Math.max(0, Number(config.dynamicBoostPct || 0));
      this.dynamicBoostMult = 1 + (this.dynamicBoostPct / 100);
      this.globalScoreBoostPct = Math.max(0, Math.min(300, Number(config.scoreBoostPct || 0)));
      this.globalScoreBoostMult = 1 + (this.globalScoreBoostPct / 100);
      const scfg = (config.supremeConfig && typeof config.supremeConfig === "object") ? config.supremeConfig : {};
      // v2.8.3: Balanced Supreme Guardian HP (420 default) & 35% phase-1 damage rate for exciting, winnable boss duels
      this.supremeConfig = {
        baseHp: Math.max(600, Math.min(50000, Math.round(Number(scfg.baseHp || 1800)))),
        phase1RatePct: Math.max(1, Math.min(100, Number(scfg.phase1RatePct ?? 22))),
        rageTriggerPct: Math.max(5, Math.min(60, Number(scfg.rageTriggerPct ?? 15))),
        phase2RatePct: Math.max(1, Math.min(50, Number(scfg.phase2RatePct ?? 6))),
        rageHazardSec: Math.max(1.0, Math.min(10.0, Number(scfg.rageHazardSec ?? 2.5)))
      };
      this.supremeRageThresholdHp = Math.max(1, Math.round(this.supremeConfig.baseHp * (this.supremeConfig.rageTriggerPct / 100)));
      this.supremeVictory = false;
      this.ceilingGuardianSpawned = false;
      this.ceilingGuardianActive = false;
      this.supremePhase = 0; // 0 = عادي | 1 = الحارس المطلق (20%) | 2 = ضربة الغضب (1% + قدرة كل 2ث)
      this.supremeAwaitingStart = false;
      this.supremeGuardianInfo = null;
      this._supremeScoreFrac = 0;
      this._supremeElapsedSec = 0;
      this._supremeRageHazardTimer = 2.0;
      this._cinematicTimer = null;

      this.towerBossProfile = config.towerBossProfile || window.__ACTIVE_TOWER_BOSS_PROFILE__ || null;
      this.customStartFloor = Math.max(1, parseInt(config.startFloor || window.__ACTIVE_EXTRACTION_START_FLOOR__ || 1, 10) || 1);
      const rawExtCombat = config.extractionCombat || (typeof window !== "undefined" && window.__ACTIVE_EXTRACTION_COMBAT__) || null;
      this.extractionCombat = rawExtCombat ? Object.assign({}, rawExtCombat) : null;
      this._t5VoidRegenMoves = 0;
      this._sovRegenMoves = 0;
      this._towerBossAbilityIdx = 0;
      this._towerBossMoveCounter = 0;
      this._finisherExecutedThisFloor = false;

      this.board = new window.MoaathTowerBoard.TowerBoard({
        rows: config.rows || 8, cols: config.cols || 6, seed: this.seed
      });

      this.listeners = {};
      this._timerId = null;
      this._lastTickMs = 0;
      this.resetState();
    }

    on(eventName, cb) {
      if (!this.listeners[eventName]) this.listeners[eventName] = [];
      this.listeners[eventName].push(cb);
      return () => { this.listeners[eventName] = (this.listeners[eventName] || []).filter((fn) => fn !== cb); };
    }

    _emit(eventName, payload) {
      (this.listeners[eventName] || []).forEach((fn) => { try { fn(payload); } catch (_) {} });
    }

    _isExtractionMode() {
      return Boolean(this.arenaMode === "extraction" || (typeof window !== "undefined" && window.__MOAATH_EXTRACTION_ACTIVE__));
    }

    getCappedBlessingModifiers() {
      if (typeof window !== "undefined" && window.AnvilRoguelikeBlessingsV3 && typeof window.AnvilRoguelikeBlessingsV3.computeCappedMods === "function") {
        return window.AnvilRoguelikeBlessingsV3.computeCappedMods(this.activeBlessings || []);
      }
      return {
        swordDmgPct: 0, critChance: 0, comboDmgPct: 0, bossDmgPct: 0, overkillPct: 0, specialDmgPct: 0,
        floorTimeBonusSec: 0, floorFreezeSec: 0, clockTileBonusSec: 0, skillChargePct: 0, bossDelaySec: 0,
        startSkillCharge: 0, durabilitySavePct: 0, bombShield: 0, comboTimeBonusSec: 0, hazardResist: 0,
        extraShuffle: 0, lastBreathSec: 0, rareWeightPct: 0, extraRollChance: 0, scorePct: 0
      };
    }

    getExtractionCombatStats() {
      if (!this._isExtractionMode()) {
        return {
          towerTier: 1, isTowerFive: false, isMythicWeapon: false, voidAegisActive: false,
          durability: 100, durMult: 1, upgradeMult: 1, rarityMult: 1, elemMult: 1, towerFiveMult: 1, totalDmgMult: 1
        };
      }
      const ec = this.extractionCombat || (typeof window !== "undefined" && window.__ACTIVE_EXTRACTION_COMBAT__) || {};
      const tId = String(this.towerId || ec.towerId || "tower_flame_ash");
      const tierMap = { tower_flame_ash: 1, tower_frost_storm: 2, tower_roots_venom: 3, tower_plague_roots: 3, tower_dawn_eclipse: 4, tower_four_legends: 5 };
      const towerTier = Math.max(1, Math.min(5, Number(ec.towerTier || tierMap[tId] || 1)));
      const isTowerFive = towerTier === 5 || tId === "tower_four_legends";
      // v2.9.0: Eternal durability (no penalty!) + Hero Level & 4 Gear Slots + Timed Overforge Boost (+3 levels!)
      const overforgeBonusLvls = (this.overforgeLeftSec > 0) ? 3 : 0;
      const baseUpLvl = Math.max(0, Math.min(11, Math.floor(Number(ec.weaponUpgradeLevel || 0))));
      const effUpLvl = Math.min(14, baseUpLvl + overforgeBonusLvls);
      const upgradeMult = effUpLvl >= 11 ? Number((2.55 + (effUpLvl - 11) * 0.12).toFixed(2)) : Number((1 + effUpLvl * 0.12).toFixed(2));
      const rarityMultMap = { common: 1.00, uncommon: 1.05, rare: 1.10, epic: 1.18, legendary: 1.28, mythic: 1.40 };
      const rarity = String(ec.weaponRarity || "common").toLowerCase();
      const rarityMult = rarityMultMap[rarity] || 1.00;
      const isMythicWeapon = Boolean(ec.isMythicWeapon || rarity === "mythic" || String(ec.weaponTemplateId || "").startsWith("wpn_mythic_"));
      const elemMult = ec.elementCounter ? 1.15 : 1.00;

      const hs = (ec.heroStats && typeof ec.heroStats === "object") ? ec.heroStats : {};
      const heroDmgMult = Number((1 + Math.max(0, Number(hs.dmgPct || 0)) / 100).toFixed(3));
      const heroCritBonus = Math.min(0.30, Math.max(0, Number(hs.critPct || 0)) / 100);
      const heroSkillChargeBonus = Math.min(0.45, Math.max(0, Number(hs.skillChargePct || 0)) / 100);
      const heroStartTimeBonus = Math.min(8, Math.max(0, Number(hs.startTimeSec || 0)));
      const heroFloorTimeBonus = Math.min(2.5, Math.max(0, Number(hs.floorTimeSec || 0)));
      const heroBossDelaySec = Math.min(3.5, Math.max(0, Number(hs.bossDelaySec || 0)));
      const heroHazardResistPct = Math.min(0.45, Math.max(0, Number(hs.hazardResistPct || 0)) / 100);

      const durability = 100;
      const durMult = 1.00;

      // Tower 5 "درع العدم الأزلي": -82% dmg for non-Mythic weapons; +25% Mythic Resonance for Mythic weapons!
      const voidAegisActive = Boolean(isTowerFive && !isMythicWeapon);
      const towerFiveMult = isTowerFive ? (isMythicWeapon ? 1.25 : 0.18) : 1.00;
      const totalDmgMult = Number((upgradeMult * rarityMult * heroDmgMult * elemMult * towerFiveMult).toFixed(3));
      // v3.2.1 Supreme Sovereign Armor («درع السيادة المطلق» — strictly requires +7 weapon on F400/F500/OMEGA_FINAL!)
      const flNow = Math.max(1, Number(this.floor || 1));
      const isOmegaTest = Boolean(this.towerBossProfile && this.towerBossProfile.threatTier === "OMEGA_FINAL");
      const isCentBoss = Boolean(this.isBossFloor && (flNow % 100 === 0 || flNow >= 500 || isOmegaTest));
      let reqWeaponLvl = 0;
      if (isCentBoss) {
        if (flNow >= 400 || isOmegaTest) reqWeaponLvl = 7;
        else if (flNow >= 300) reqWeaponLvl = 6;
        else if (flNow >= 200) reqWeaponLvl = 5;
        else if (flNow >= 100) reqWeaponLvl = 4;
      }
      const sovereignArmorActive = Boolean(reqWeaponLvl > 0 && effUpLvl < reqWeaponLvl);
      let sovereignArmorMult = 1.00;
      if (sovereignArmorActive) {
        const lvlGap = reqWeaponLvl - effUpLvl;
        sovereignArmorMult = lvlGap === 1 ? 0.52 : (lvlGap === 2 ? 0.36 : 0.22);
      }
      return {
        towerTier, isTowerFive, isMythicWeapon, voidAegisActive,
        baseUpLvl, effUpLvl, reqWeaponLvl, sovereignArmorActive, sovereignArmorMult,
        durability, durMult, upgradeMult, rarityMult, heroDmgMult, elemMult, towerFiveMult, totalDmgMult,
        heroCritBonus, heroSkillChargeBonus, heroStartTimeBonus, heroFloorTimeBonus, heroBossDelaySec, heroHazardResistPct,
        overforgeActive: this.overforgeLeftSec > 0, goldenSurgeActive: this.goldenSurgeLeftSec > 0
      };
    }

    pauseForBossIntro() {
      if (this.status !== "playing") return false;
      this.stopTimer();
      this.status = "paused";
      this._bossIntroPaused = true;
      return true;
    }

    resumeFromBossIntro() {
      if (!this._bossIntroPaused && this.status !== "paused") return false;
      this._bossIntroPaused = false;
      if (this.status === "paused") {
        this.status = "playing";
        this._startTimer();
      }
      return true;
    }

    _effPassive(key, fallback = 1) {
      const raw = this.persona?.passive?.[key];
      if (raw === undefined) return fallback;
      if (!this.isBalancedPvp) return raw;
      return fallback === 1 ? 1 + (raw - 1) * 0.5 : raw * 0.5;
    }

    resetState() {
      this.stopTimer();
      this.status = "idle"; // idle | playing | paused | boss_decision | ended
      this.floor = this.mode === "hardcore" ? 10 : (this.customStartFloor || 1);
      this.isBossFloor = (this.floor % 5 === 0) || Boolean(this.towerBossProfile && this.towerBossProfile.threatTier === "OMEGA_FINAL");
      this._towerBossAbilityIdx = 0;
      this._towerBossMoveCounter = 0;
      this._finisherExecutedThisFloor = false;
      this.bossTheme = this._resolveActiveFloorTheme(this.floor);

      const isExtStart = this._isExtractionMode();
      const extStatsStart = isExtStart ? this.getExtractionCombatStats() : null;
      // v4.0.0: Tactical Moves/Turns Mode for Extraction Towers; Time-Attack preserved for Weekly & PvP!
      this.isTurnBased = isExtStart;
      this.maxMoves = 22;
      const heroExtraMoves = Math.min(3, Math.floor(((extStatsStart && extStatsStart.heroStartTimeBonus) || 0) / 2.5));
      const itemExtraMoves = (this.activeItem === "tower_time10") ? 3 : 0;
      this.movesLeft = isExtStart ? Math.min(this.maxMoves, 16 + heroExtraMoves + itemExtraMoves) : 0;
      this.clockMoveProgress = 0;
      this.bossAttackMaxMoves = 3;
      this.bossAttackMovesLeft = 3;
      this.emeraldMarkTurns = 0;
      this.weakCols = this._rollWeaknessCols(this.floor, this.isBossFloor);
      this.squadHeroes = this._buildSquadHeroes400();

      this.maxTimeSec = isExtStart ? 32 : 50;
      const startBonus = this._effPassive("startTimeBonus", 0);
      const itemTimeBonus = (this.activeItem === "fuel_boost" || this.activeItem === "tower_time10") ? 10 : 0;
      const heroStartAdd = (extStatsStart && extStatsStart.heroStartTimeBonus) || 0;
      const baseStartSec = isExtStart ? 24 : 35;
      this.timeLeftSec = Math.min(this.maxTimeSec, baseStartSec + startBonus + itemTimeBonus + heroStartAdd);
      this._t5VoidRegenMoves = 0;
      this._sovRegenMoves = 0;
      this.overforgeLeftSec = 0;
      this.goldenSurgeLeftSec = 0;
      this.freezeLeftSec = 0;
      this.emeraldMarkLeftSec = 0;
      this.clockSlowLeftSec = 0;
      this.clutchSlowLeftSec = 0;
      this._clutchUsedThisFloor = false;
      this.activeBlessings = [];
      this._lastBreathUsed = false;

      // الحماس المتصاعد (0=عادي، 1=حماس ذهبي ×1.5، 2=انفجار أقصى ×2.0)
      this.feverTier = 0;
      this.feverLeftSec = 0;
      this._recentMatchTimes = [];

      // عداد تحذير هجمة الزعيم (9ث في البرج الخامس الأسطوري، 12ث في البقية)
      const heroDelayInit = (extStatsStart && extStatsStart.heroBossDelaySec) || 0;
      this.bossAttackMaxSec = Number((((extStatsStart && extStatsStart.isTowerFive) ? 9 : 12) + heroDelayInit).toFixed(1));
      this.bossAttackCooldownSec = this.bossAttackMaxSec;
      this._finalFiftyNotified = this.floor >= 451;

      // صندوق الغنيمة الخاطف (يظهر لمدة 5 ثوانٍ)
      this.flashChestLeftSec = 0;
      this._chestSpawnCooldown = 14;

      // معدّل الطابق والمهمة السريعة داخل الطابق وبركات Roguelike
      this.floorModifier = null;
      this.miniObjective = this._makeMiniObjective(this.floor);
      this.perks = { swordBonus: 0, clockBonus: 0, skillBonus: 0 };
      this.perkCounts = { perk_sword: 0, perk_clock: 0, perk_skill: 0 };
      this.activeSynergies = { sword: false, clock: false, skill: false };
      this.bookSkillUsed = false;
      this.matchStats = {
        tilesByType: { sword: 0, clock: 0, coin: 0, star: 0, emerald: 0, bolt: 0 },
        dmgFromSwords: 0,
        dmgFromSkills: 0,
        dmgFromSpecials: 0,
        dmgTotal: 0,
        timeFromClocks: 0,
        timeFromCombos: 0,
        timeFromFloors: 0,
        timeFromFinishers: 0,
        goldenCollected: 0,
        chestsOpened: 0,
        finishersUsed: 0,
        bombsDefused: 0
      };

      this.emergencyShufflesLeft = 1;
      this.pendingOverkillDmg = 0;
      this._finisherExecutedThisFloor = false;
      this._towerBossMoveCounter = 0;
      this.finisherReady = false;
      this._clutchUsedThisFloor = false;
      this.emeraldMarkLeftSec = 0;
      this.clutchSlowLeftSec = 0;
      this.bossTheme = this._resolveActiveFloorTheme(this.floor);
      this.isBossFloor = (this.floor % 5 === 0) || Boolean(this.towerBossProfile && this.towerBossProfile.threatTier === "OMEGA_FINAL");
      this.bossWeakness = this._pickBossWeakness(this.floor, this.bossTheme);
      this.graceActive = false;
      this._graceElapsedSec = 0;
      this._graceMaxSec = 2.6;
      this.isCascadePlaying = false;
      this.guardianMaxHp = this._calcFloorHp(this.floor);
      this.guardianHp = this.guardianMaxHp;

      this.score = 0;
      this.bankedSafeScore = 0;
      this.riskMultiplier = this.mode === "hardcore" ? 1.5 : 1.0;

      this.skillUsesThisRun = 0;
      this.skillCubesRequired = this._calcSkillCubesRequired(0);
      this.skillCubesProgress = (this.activeItem === "tower_skill50") ? Math.round(this.skillCubesRequired * 0.5) : 0;
      this.skillCharge = (this.activeItem === "tower_skill50") ? 50 : 0;
      this.maxCombo = 0;
      this.totalMoves = 0;
      this.floorsCleared = 0;
      this.bossesDefeated = 0;
      this.ceilingGuardianSpawned = false;
      this.ceilingGuardianActive = false;
      this.supremePhase = 0;
      this.supremeAwaitingStart = false;
      this.supremeGuardianInfo = null;
      this._supremeScoreFrac = 0;
      this._supremeElapsedSec = 0;
      this._supremeRageHazardTimer = 2.0;
      if (this._cinematicTimer) { clearTimeout(this._cinematicTimer); this._cinematicTimer = null; }
      this.specialsDetonated = 0;
      this.supremeDefeatedCount = 0;
      this.supremeVictory = false;
      this.elapsedMs = 0;
      this.endReason = null;

      if (this.activeItem === "tower_bomb" || this.activeItem === "shield_1") {
        this.board.spawnStartingSpecial("bomb_3x3");
      } else if (this.activeItem === "tower_row") {
        this.board.spawnStartingSpecial("row_blast");
      } else if (this.activeItem === "tower_wildcard") {
        this.board.spawnStartingSpecial("prism_core");
      }
      if (this.mode === "hardcore") {
        this.board.applyIceObstacles(3, 2);
      }
    }

    _makeMiniObjective(floorNum) {
      const types = [
        { type: "sword", label: "طابق 4 سيوف ⚔️", target: 4 },
        { type: "emerald", label: "طابق 4 زمردات 💎", target: 4 },
        { type: "coin", label: "طابق 4 عملات 🪙", target: 4 }
      ];
      const pick = types[(floorNum - 1) % types.length];
      return { ...pick, progress: 0, done: false };
    }

    _pickBossWeakness(floorNum, theme) {
      const idx = Math.max(0, (Number((theme && theme.tier) || Math.ceil(floorNum / 5)) - 1)) % BOSS_WEAKNESSES_87.length;
      return { ...BOSS_WEAKNESSES_87[idx] };
    }

    setCascadePlaying(flag) {
      this.isCascadePlaying = Boolean(flag);
      if (!this.isCascadePlaying && this.graceActive && this.status === "playing") {
        this.graceActive = false;
        this._graceElapsedSec = 0;
        if (this.timeLeftSec > 0) {
          this._emit("graceSurvived", { timeLeftSec: this.timeLeftSec, state: this.getPublicState() });
        } else {
          this._finishGame("timeout");
        }
      }
    }

    // v4.0.0: 100% Unified Dark-Fantasy Monster & Boss Roster (Zero Sci-Fi / Cyber Giants!)
    _resolveActiveFloorTheme(floorNum) {
      const f = Math.max(1, Number(floorNum || 1));
      const isBossFl = (f % 5 === 0) || Boolean(this.towerBossProfile && this.towerBossProfile.threatTier === "OMEGA_FINAL");
      if (this._isExtractionMode()) {
        const tId = String(this.towerId || (this.extractionCombat && this.extractionCombat.towerId) || "tower_flame_ash");
        const ROSTERS_400 = {
          tower_flame_ash: {
            accent: "#f97316", bgImg: "./assets/maps/tower_map_flame.webp",
            mobs:  ["جندي الرماد المحترق", "حارس الفحم المتوهّج", "ذئب الصهارة", "مدرّع الأتون"],
            bosses: [
              { name: "سادن بوابة الجمر", src: "./assets/tower_match/boss_1_bronze.png", tag: "زعيم الجمر", ability: "🔥 يقفل حجرين ويضرم جمر الصف" },
              { name: "عملاق الحديد المصهور", src: "./assets/tower_match/boss_2_iron.png", tag: "زعيم الحديد", ability: "⚒️ يحصّن صفاً ويستدعي قنبلة صهارة" },
              { name: "ثور البركان الهائج", src: "./assets/tower_match/boss_3_magma.png", tag: "زعيم البركان", ability: "🌋 هجمة حارقة كل 3 حركات" },
              { name: "عنقاء اللهب الأبدي", src: "./assets/tower_match/boss_8_phoenix.png", tag: "زعيم اللهب", ability: "🔥 تتجدد عند الغضب وتزرع قنابل" }
            ]
          },
          tower_frost_storm: {
            accent: "#38bdf8", bgImg: "./assets/maps/tower_map_frost.webp",
            mobs:  ["شبح الثلج الصامت", "ذئب الصقيع الأزرق", "فارس البلور المتجمّد", "حارس النهر الجليدي"],
            bosses: [
              { name: "أمير الصقيع الساكن", src: "./assets/tower_match/boss_5_frost.png", tag: "زعيم الصقيع", ability: "❄️ يجمّد 3 أحجار كل 3 حركات" },
              { name: "عملاق الكريستال الجليدي", src: "./assets/tower_match/boss_4_crystal.png", tag: "زعيم البلور", ability: "💎 درع بلوري وأقفال جليدية" },
              { name: "حارس العاصفة الثلجية", src: "./assets/tower_match/boss_5_frost.png", tag: "سيد الثلج", ability: "❄️ تجميد مزدوج وسحب طاقة" }
            ]
          },
          tower_roots_venom: {
            accent: "#22c55e", bgImg: "./assets/maps/tower_map_storm.webp",
            mobs:  ["متسلّق الجذور المسنّنة", "أفعى العاصفة الخضراء", "حارس الأشواك السامة", "روح الرعد البري"],
            bosses: [
              { name: "عملاق الجذور المسنّنة", src: "./assets/tower_match/boss_4_crystal.png", tag: "زعيم الجذور", ability: "🌿 يربط الأحجار بأقفال مزدوجة" },
              { name: "أفعى العاصفة الرعدية", src: "./assets/tower_match/boss_6_shadow.png", tag: "زعيم السموم", ability: "⚡ صاعقة تشتيت وقنبلة سامة" },
              { name: "راعد القمم الخضراء", src: "./assets/tower_match/boss_8_phoenix.png", tag: "سيد العاصفة", ability: "🌪️ يخلط الرقعة ويضرب كل 3 حركات" }
            ]
          },
          tower_dawn_eclipse: {
            accent: "#a855f7", bgImg: "./assets/maps/tower_map_eclipse.webp",
            mobs:  ["كاهن الظل الغامض", "فارس الخسوف الأرجواني", "شبح الفجر المكسور", "سادن الصدع الكوني"],
            bosses: [
              { name: "سيد ستار الظلال", src: "./assets/tower_match/boss_6_shadow.png", tag: "زعيم الظلال", ability: "🌑 يُخفي الأحجار خلف حجاب الظل" },
              { name: "حارس ساعات الخسوف", src: "./assets/tower_match/boss_9_chrono.png", tag: "زعيم الكسوف", ability: "⏳ يسرّع هجمته ويغلق الأعمدة" },
              { name: "فارس الفجر المظلم", src: "./assets/tower_match/boss_6_shadow.png", tag: "أمير الخسوف", ability: "🌌 ضربات ظلامية وقنابل كونية" }
            ]
          },
          tower_four_legends: {
            accent: "#facc15", bgImg: "./assets/maps/tower_map_omega.webp",
            mobs:  ["فارس الأساطير الخالد", "حارس السندان الذهبي", "عميد المحاربين القدماء", "سادن القمة المطلقة"],
            bosses: [
              { name: "حارس السندان الذهبي", src: "./assets/tower_match/boss_8_phoenix.png", tag: "أسطورة السندان", ability: "👑 درع أسطوري وهجمات متتالية" },
              { name: "إمبراطور الدهر والأبراج", src: "./assets/tower_match/boss_9_chrono.png", tag: "سيد الأساطير", ability: "👑 قوى العناصر الأربعة مجتمعة" }
            ]
          }
        };
        const rCfg = ROSTERS_400[tId] || ROSTERS_400.tower_flame_ash;
        const bp = this.towerBossProfile;
        if (bp && isBossFl && (f % 100 === 0 || f >= 500 || bp.threatTier === "OMEGA_FINAL")) {
          const isOmega = bp.threatTier === "OMEGA_FINAL";
          const abSummary = Array.isArray(bp.abilities) ? bp.abilities.map((a) => `${a.icon} ${a.tagAr}`).join(" • ") : "";
          return {
            tier: isOmega ? 99 : Math.max(5, Math.ceil(f / 5)),
            name: bp.nameAr || "حارس المئوية الأسطوري",
            tag: isOmega ? "الزعيم المطلق" : `مئوية ط${f}`,
            accent: bp.accentColor || rCfg.accent,
            bgImg: rCfg.bgImg,
            bgTop: isOmega ? "#2a0612" : "#1c1226",
            bgBot: "#070b17",
            src: bp.portrait || rCfg.bosses[0].src,
            isTowerSupremeBoss: true,
            isOmegaBoss: isOmega,
            ability: abSummary || "👑 قدرات قتالية متصاعدة كل حركتين!"
          };
        }
        const bIdx = Math.floor(Math.max(0, (f - 1)) / 5) % rCfg.bosses.length;
        const bMeta = rCfg.bosses[bIdx];
        const mName = rCfg.mobs[(f - 1) % rCfg.mobs.length];
        return {
          tier: Math.max(1, Math.ceil(f / 5)),
          name: isBossFl ? bMeta.name : mName,
          tag: isBossFl ? bMeta.tag : `حارس ط${f}`,
          accent: rCfg.accent,
          bgImg: rCfg.bgImg,
          bgTop: "#151d33",
          bgBot: "#070b17",
          src: bMeta.src,
          ability: isBossFl ? bMeta.ability : "طابق تكتيكي — استهدف عمود الضعف +35%!"
        };
      }

      const baseTheme = window.MoaathTowerAssets
        ? window.MoaathTowerAssets.getBossForFloor(floorNum, floorNum >= 10 && this.mode === "record" ? this.nemesisBoss : null)
        : { tier: 1, name: "حارس البوابة البرونزية", accent: "#f59e0b", bgTop: "#1c1917", bgBot: "#451a03" };
      if (baseTheme && (String(baseTheme.name || "").includes("سيبراني") || String(baseTheme.src || "").includes("cyber"))) {
        return { ...baseTheme, name: "عملاق الفولاذ المصهور", src: "./assets/tower_match/boss_2_iron.png", accent: "#f97316" };
      }
      return baseTheme;
    }

    _triggerTowerSupremeBossAbility(customAbilityId = null) {
      const bp = this.towerBossProfile;
      if (!bp || !Array.isArray(bp.abilities) || !bp.abilities.length) return false;

      const idx = this._towerBossAbilityIdx % bp.abilities.length;
      this._towerBossAbilityIdx++;
      const ab = customAbilityId
        ? (bp.abilities.find((x) => x.id === customAbilityId) || bp.abilities[idx])
        : bp.abilities[idx];

      let fxKind = "shuffle";
      let affected = [];
      let label = `${ab.icon || "⚡"} ${bp.nameAr.split("—")[0].trim()}: ${ab.nameAr}!`;

      if (ab.id === "row_scorch") {
        fxKind = "burn";
        const res = this.board.bossAbilityBurnRow();
        affected = res.affected;
        label = `🔥 ${ab.nameAr}: إحراق صف كامل + جمر موقوت!`;
      } else if (ab.id === "ember_bombs") {
        fxKind = "burn";
        const p1 = this.board.spawnTickingBomb(3);
        const p2 = this.board.spawnTickingBomb(4);
        if (p1) affected.push(p1);
        if (p2) affected.push(p2);
        label = `💣 ${ab.nameAr}: زرع قنابل جمرية موقوتة على الرقعة!`;
      } else if (ab.id === "molten_armor") {
        fxKind = "burn";
        affected = this.board.applyBossLocks(2);
        label = `🛡️ ${ab.nameAr}: تحصين الرماد وقفل قطعتين!`;
      } else if (ab.id === "crystal_freeze") {
        fxKind = "freeze";
        const res = this.board.bossAbilityFreezeTiles(4, 1);
        affected = res.affected;
        label = `❄️ ${ab.nameAr}: تجميد ${affected.length} مكعبات بالجليد!`;
      } else if (ab.id === "tempest_shuffle") {
        fxKind = "shuffle";
        const res = this.board.bossAbilitySwapColumnsOrCells("columns");
        affected = res.affected;
        label = `🔀 ${ab.nameAr}: العاصفة بدّلت أماكن عمودين في الرقعة!`;
      } else if (ab.id === "storm_drain") {
        fxKind = "drain";
        this.skillCharge = Math.max(0, this.skillCharge - 18);
        affected = this.board.applyBossLocks(1);
        label = `⚡ ${ab.nameAr}: سحب 18% من شحن مهارتك!`;
      } else if (ab.id === "toxic_decay") {
        fxKind = "burn";
        const res = this.board.bossAbilityBurnRow();
        affected = res.affected;
        label = `🧪 ${ab.nameAr}: تآكل سام يحرق صفاً من الرقعة!`;
      } else if (ab.id === "root_entangle") {
        fxKind = "freeze";
        const res = this.board.bossAbilityFreezeTiles(3, 2);
        affected = res.affected;
        label = `🌿 ${ab.nameAr}: الجذور الشائكة قيّدت وجمّدت مكعبات الرقعة!`;
      } else if (ab.id === "bio_regen") {
        fxKind = "drain";
        const heal = Math.max(12, Math.round(this.guardianMaxHp * 0.08));
        this.guardianHp = Math.min(this.guardianMaxHp, this.guardianHp + heal);
        label = `🩸 ${ab.nameAr}: استعاد الزعيم +${heal} نقطة صحة!`;
      } else if (ab.id === "eclipse_veil") {
        fxKind = "hide";
        const res = this.board.bossAbilityHideColors(6, 3);
        affected = res.affected;
        label = `🌑 ${ab.nameAr}: حجاب الكسوف أخفى ألوان ${affected.length} مكعبات!`;
      } else if (ab.id === "orbital_swap") {
        fxKind = "shuffle";
        const res = this.board.bossAbilitySwapColumnsOrCells("diagonal");
        affected = res.affected;
        label = `🔀 ${ab.nameAr}: انقلاب قطري غيّر أماكن المكعبات!`;
      } else if (ab.id === "solar_flare") {
        fxKind = "hide";
        const hRes = this.board.bossAbilityHideColors(3, 2);
        const sRes = this.board.bossAbilitySwapColumnsOrCells("columns");
        affected = [...hRes.affected, ...sRes.affected];
        label = `☀️ ${ab.nameAr}: توهج أعمى الرؤية وبدّل الأعمدة!`;
      } else if (ab.id === "reality_shuffle") {
        fxKind = "shuffle";
        const res = this.board.bossAbilitySwapColumnsOrCells("full_shuffle");
        affected = res.affected;
        label = `🌀 ${ab.nameAr}: تشويه كوني أعاد خلط الرقعة بالكامل!`;
      } else if (ab.id === "frostburn_lock") {
        fxKind = "freeze";
        const fRes = this.board.bossAbilityFreezeTiles(4, 1);
        const bRes = this.board.bossAbilityBurnRow();
        affected = [...fRes.affected, ...bRes.affected];
        label = `❄️🔥 ${ab.nameAr}: تجميد 4 مكعبات وإحراق صف كامل معاً!`;
      } else if (ab.id === "eclipse_time_eater") {
        fxKind = "hide";
        const hRes = this.board.bossAbilityHideColors(6, 3);
        affected = hRes.affected;
        this.timeLeftSec = Math.max(1, this.timeLeftSec - 2.0);
        label = `🌑⏳ ${ab.nameAr}: إخفاء ألوان 6 مكعبات والتهام ثانيتين من الوقت!`;
      } else if (ab.id === "abyssal_corrosion") {
        fxKind = "drain";
        const heal = Math.max(15, Math.round(this.guardianMaxHp * 0.08));
        this.guardianHp = Math.min(this.guardianMaxHp, this.guardianHp + heal);
        const fRes = this.board.bossAbilityFreezeTiles(2, 2);
        affected = fRes.affected;
        label = `☠️ ${ab.nameAr}: تجدّد +${heal} صحة وتجميد مزدوج!`;
      }

      const snap = this.board.getSnapshot();
      if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.playBossAbilityFx === "function") {
        window.TowerPixiBoard99.playBossAbilityFx(fxKind, affected);
      }
      this._emit("towerBossAbility", {
        boss: bp,
        ability: ab,
        fxKind,
        label,
        affectedCells: affected,
        boardAfter: snap,
        state: this.getPublicState()
      });
      this._emit("bossAttack", {
        tier: this.bossTheme?.tier || 5,
        label,
        boardAfter: snap,
        state: this.getPublicState()
      });
      return true;
    }

    activateExtractionTool(toolId) {
      if (this.status !== "playing") return { ok: false };
      const id = String(toolId || "");
      let label = "✨ تم تفعيل الأداة التكتيكية!";
      if (id === "tool_bomb_detector") {
        const bombsCleared = typeof this.board.clearAllTickingBombs === "function" ? this.board.clearAllTickingBombs() : 0;
        const hiddenRevealed = typeof this.board.revealAllHiddenTiles === "function" ? this.board.revealAllHiddenTiles() : 0;
        label = `📡 كاشف القنابل: تم تفكيك ${bombsCleared} قنبلة وكشف ${hiddenRevealed} مكعب مخفي!`;
      } else if (id === "tool_chrono_vial") {
        this.freezeLeftSec = Math.max(this.freezeLeftSec, 6.0);
        this.bossAttackCooldownSec = Math.min(this.bossAttackMaxSec, this.bossAttackCooldownSec + 4.0);
        label = "⏳ قارورة الزمن: تجميد الوقت وهجمات الزعيم لمدة 6 ثوانٍ!";
      } else if (id === "tool_arcane_charge") {
        this.skillCubesProgress = this.skillCubesRequired || 30; this.skillCharge = 100;
        this.bookSkillUsed = false;
        this._emit("skillReady", { persona: this.persona });
        label = "🔮 الشحنة السحرية: امتلأت طاقة مهارتك بالكامل (100%)!";
      } else if (id === "tool_overforge_elixir" || id === "tool_field_oil") {
        this.overforgeLeftSec = 10.0;
        label = "🔥 إكسير الصهر الفائق: +3 مستويات سلاح (+36% ضرر) لمدة 10 ثوانٍ!";
      } else if (id === "tool_golden_surge" || id === "tool_guild_elixir") {
        this.goldenSurgeLeftSec = 12.0;
        this.skillCubesProgress = Math.min(this.skillCubesRequired || 30, Math.round(Number(this.skillCubesProgress || 0) + (this.skillCubesRequired || 30) * 0.35)); this.skillCharge = Math.min(100, Math.round((this.skillCubesProgress / Math.max(1, this.skillCubesRequired || 30)) * 100));
        label = "⚡ جرعة الاندفاع الذهبي: ×1.5 كومبو وشحن لمدة 12 ثانية!";
      } else if (id === "tool_bomb_defuser" || id === "tool_purify_bomb") {
        const bc = typeof this.board.clearAllTickingBombs === "function" ? this.board.clearAllTickingBombs() : 0;
        const hr = typeof this.board.revealAllHiddenTiles === "function" ? this.board.revealAllHiddenTiles() : 0;
        label = `💣 تطهير الرقعة: تفكيك ${bc} قنبلة وكشف ${hr} حجر!`;
      } else if (id === "tool_fury_draught") {
        this.skillCubesProgress = this.skillCubesRequired || 30; this.skillCharge = 100;
        this.bookSkillUsed = false;
        this._emit("skillReady", { persona: this.persona });
        label = "⚡ جرعة الغضب: شحن كامل 100% للمهارة والكتاب!";
      }
      const snap = this.board.getSnapshot();
      this._emit("extractionToolActivated", { toolId: id, label, boardAfter: snap, state: this.getPublicState() });
      return { ok: true, label, boardAfter: snap };
    }

    _checkFinisherState() {
      if (this.guardianHp <= 0 || this._finisherExecutedThisFloor) {
        this.finisherReady = false;
        return;
      }
      // v104: تعطيل الضربة القاضية الفورية ضد الحارس المطلق لمنع تجاوز بوابة الغضب (10%) أو تخطي طور 1%
      const canFinish = Boolean(
        this.status === "playing" &&
        this.isBossFloor &&
        this.supremePhase === 0 &&
        !this._finisherExecutedThisFloor &&
        this.guardianHp > 0 &&
        this.guardianHp <= Math.ceil(this.guardianMaxHp * (
          (this._isExtractionMode() && (this.floor % 100 === 0 || this.floor >= 500 || (this.towerBossProfile && this.towerBossProfile.threatTier === "OMEGA_FINAL")))
            ? 0.10
            : (this._isExtractionMode() ? 0.18 : 0.25)
        ))
      );
      if (canFinish && !this.finisherReady) {
        this.finisherReady = true;
        this._emit("finisherReady", {
          bossName: this.bossTheme?.name || "الزعيم",
          hpLeft: this.guardianHp,
          state: this.getPublicState()
        });
      } else if (!canFinish && this.finisherReady) {
        this.finisherReady = false;
      }
    }

    executeFinisher() {
      if (this.status !== "playing" || !this.finisherReady || this.guardianHp <= 0 || this._finisherExecutedThisFloor) {
        return { ok: false };
      }
      this._finisherExecutedThisFloor = true;
      this.finisherReady = false;
      const prevHp = this.guardianHp;
      const rawFinDmg = prevHp + Math.max(40, Math.round(this.guardianMaxHp * 0.12));
      const finExtMult = this._isExtractionMode() ? this.getExtractionCombatStats().totalDmgMult : 1.0;
      const finisherDmg = this.supremePhase > 0 ? Math.max(1, Math.round(rawFinDmg * this.getSupremeRate())) : Math.max(5, Math.round(rawFinDmg * finExtMult));
      const excess = Math.max(0, finisherDmg - prevHp);
      if (excess > 0) this.pendingOverkillDmg += Math.round(excess * 0.30);

      this.guardianHp = this.supremePhase > 0 ? Math.max(0, prevHp - finisherDmg) : 0;
      const addedSec = this.ceilingGuardianActive ? 0 : 3.0;
      if (addedSec > 0) this.timeLeftSec = Math.min(this.maxTimeSec, this.timeLeftSec + addedSec);
      const bonusScore = this._scaleSupremeScore(Math.max(10, Math.round((150 * this.riskMultiplier * this.dynamicBoostMult * this.globalScoreBoostMult) / 12)));
      this.score += bonusScore;

      this.board.clearAllTickingBombs();
      if (typeof this.board.clearSupremeHazards === "function") this.board.clearSupremeHazards();
      if (this.matchStats) {
        this.matchStats.finishersUsed++;
        this.matchStats.dmgTotal += finisherDmg;
        this.matchStats.dmgFromSkills += finisherDmg;
        this.matchStats.timeFromFinishers += addedSec;
      }
      const payload = {
        damage: finisherDmg,
        addedSec,
        bonusScore,
        bossName: this.bossTheme?.name || "زعيم البرج",
        state: this.getPublicState()
      };
      this._emit("finisherExecuted", { ...payload, personaId: this.personaId, persona: this.persona });

      // تجميد العداد 1.55 ثانية للاستمتاع بالضربة القاضية ثم إتمام هزيمة الزعيم بشكل حتمي 100%
      this.stopTimer();
      this.status = "cinematic_pause";
      if (this._cinematicTimer) clearTimeout(this._cinematicTimer);
      this._cinematicTimer = setTimeout(() => {
        this._cinematicTimer = null;
        if (this.status === "ended" || this.status === "boss_decision") return;
        this.status = "playing";
        if (this.guardianHp <= 0 && !this.supremeAwaitingStart) {
          this._onFloorDefeated();
        }
        if (this.status === "playing") {
          this._startTimer();
        }
      }, 1550);
      return { ok: true, ...payload };
    }

    // v104: مضاعفات الحارس المطلق القابلة للتعديل من الإدارة (افتراضياً: 20% مرحلة 1 | 1% مرحلة الغضب)
    getSupremeRate() {
      if (this.supremePhase === 2) return Math.max(0.01, (this.supremeConfig?.phase2RatePct ?? 1) / 100);
      if (this.supremePhase === 1) return Math.max(0.01, (this.supremeConfig?.phase1RatePct ?? 20) / 100);
      return 1.0;
    }

    // v104: درع بوابة المرحلة الصارم (Phase-Gate HP Clamp) — يمنع أي ضربة عند 101 HP من إنهاء الحارس وتخطي طور الغضب!
    _applyDamageToGuardian(dmg) {
      const d = Math.max(0, Math.round(Number(dmg || 0)));
      const prevHp = this.guardianHp;
      if (d <= 0) return { prevHp, phaseGateClamped: false, supremeKilled: false, excess: 0 };

      if (this.supremePhase === 1) {
        const gateHp = Math.max(1, this.supremeRageThresholdHp || Math.round(this.guardianMaxHp * 0.10));
        if (this.guardianHp - d <= gateHp) {
          this.guardianHp = gateHp;
          this.finisherReady = false;
          this._emit("supremePhaseGateBlocked", {
            clampedHp: gateHp,
            rageTriggerPct: this.supremeConfig?.rageTriggerPct ?? 10,
            blockedDmg: Math.max(0, d - Math.max(0, prevHp - gateHp)),
            state: this.getPublicState()
          });
          this._triggerSupremeRage();
          return { prevHp, phaseGateClamped: true, supremeKilled: false, excess: 0 };
        }
        this.guardianHp = Math.max(gateHp, this.guardianHp - d);
        return { prevHp, phaseGateClamped: false, supremeKilled: false, excess: 0 };
      }

      this.guardianHp = Math.max(0, this.guardianHp - d);
      if (this.supremePhase === 2 && this.guardianHp <= 0) {
        this._completeSupremeVictory();
        return { prevHp, phaseGateClamped: false, supremeKilled: true, excess: 0 };
      }
      return { prevHp, phaseGateClamped: false, supremeKilled: false, excess: Math.max(0, d - prevHp) };
    }

    _completeSupremeVictory() {
      if (this.supremeVictory) return;
      this.supremeVictory = true;
      this.supremeDefeatedCount = Number(this.supremeDefeatedCount || 0) + 1;
      this.bankedSafeScore = Math.max(this.bankedSafeScore, this.score);
      this.finisherReady = false;
      this.board.clearAllTickingBombs();
      if (typeof this.board.clearSupremeHazards === "function") this.board.clearSupremeHazards();
      this.stopTimer();
      this.status = "cinematic_pause";
      this._emit("supremeDefeated", {
        score: this.score,
        info: this.supremeGuardianInfo,
        rewards: {
          title: "👑 قاهر الحارس المطلق",
          frameId: "frame_supreme_slayer",
          frameName: "إطار قاهر الحارس المطلق",
          badgeId: "badge_supreme_slayer",
          badgeName: "شعار قاهر الحارس المطلق"
        },
        state: this.getPublicState()
      });
      if (this._cinematicTimer) clearTimeout(this._cinematicTimer);
      this._cinematicTimer = setTimeout(() => {
        this._cinematicTimer = null;
        if (this.status === "cinematic_pause") {
          this._finishGame("supreme_victory");
        }
      }, 2400);
    }

    _scaleSupremeScore(rawPoints) {
      const rate = this.getSupremeRate();
      if (rate >= 1) return Math.max(1, Math.round(rawPoints));
      const exact = rawPoints * rate + this._supremeScoreFrac;
      const whole = Math.floor(exact);
      this._supremeScoreFrac = exact - whole;
      return whole;
    }

    _resolveSupremeInfo() {
      const gData = (window.ArenaGuardian38 && window.ArenaGuardian38.data) || null;
      const charId = String((gData && gData.characterId) || "butler_farid");
      const holderName = String((gData && gData.name) || "حامل الرقم القياسي");
      const elemByChar = {
        coach_sakhr:    { elem: "fire",      color: "#f97316", skillName: "حرق اللهب البركاني",   badge: "🔥 إحراق مكعبات" },
        grand_chef:     { elem: "fire",      color: "#ef4444", skillName: "جحيم الأفران الملكي",  badge: "🔥 إحراق مكعبات" },
        chef:           { elem: "fire",      color: "#fb923c", skillName: "لهب الفرن القرمزي",    badge: "🔥 إحراق مكعبات" },
        princess_layla: { elem: "frost",     color: "#22d3ee", skillName: "تجميد الكريستال",      badge: "❄️ تجميد مكعبات" },
        anime_ritaj:    { elem: "frost",     color: "#38bdf8", skillName: "عاصفة الكريستال",      badge: "❄️ تجميد مكعبات" },
        noor:           { elem: "frost",     color: "#7dd3fc", skillName: "تجميد النور الصافي",   badge: "❄️ تجميد مكعبات" },
        butler_farid:   { elem: "shadow",    color: "#9333ea", skillName: "عباءة الظلام",         badge: "🌑 إخفاء مكعبات" },
        anime_ryu:      { elem: "shadow",    color: "#a855f7", skillName: "ضباب الساموراي",       badge: "🌑 إخفاء مكعبات" },
        homemaker:      { elem: "shadow",    color: "#c084fc", skillName: "ستار الظلال",          badge: "🌑 إخفاء مكعبات" },
        anime_zain:     { elem: "lightning", color: "#facc15", skillName: "صاعقة استنزاف الطاقة", badge: "⚡ صعق واستنزاف" },
        friend_fadi:    { elem: "lightning", color: "#3b82f6", skillName: "عاصفة البرق المزدوج",  badge: "⚡ صعق واستنزاف" },
        lolo:           { elem: "lightning", color: "#38bdf8", skillName: "إعصار الصواعق",        badge: "⚡ صعق واستنزاف" },
        athlete:        { elem: "lightning", color: "#22c55e", skillName: "شرارة الاندفاع",       badge: "⚡ صعق واستنزاف" },
        friend_saad:    { elem: "cosmic",    color: "#c084fc", skillName: "عاصفة العرش الكونية",  badge: "🌌 صدع كوني" },
        buddy:          { elem: "cosmic",    color: "#f59e0b", skillName: "صدع الفجر الكوني",     badge: "🌌 صدع كوني" },
        sheikh:         { elem: "cosmic",    color: "#d4af37", skillName: "ختم الحكمة الكوني",    badge: "🌌 صدع كوني" },
        pastry:         { elem: "cosmic",    color: "#ec4899", skillName: "تحويل الخيمياء",       badge: "🌌 صدع كوني" },
        saver:          { elem: "cosmic",    color: "#14b8a6", skillName: "قفل الخزائن الكوني",   badge: "🌌 صدع كوني" }
      };
      const meta = elemByChar[charId] || elemByChar.butler_farid;
      const target = Math.max(0, Number((gData && gData.targetScore) || this.opponentTargetScore || 0));
      return {
        charId,
        holderName,
        elem: meta.elem,
        color: meta.color,
        badge: meta.badge,
        skillName: meta.skillName,
        isVip: Boolean(gData && gData.isVip),
        target
      };
    }

    _awakenSupremeGuardian(targetScore) {
      if (this.supremePhase > 0) return;
      const info = this._resolveSupremeInfo();
      info.target = targetScore;
      this.supremeGuardianInfo = info;
      this.supremePhase = 1;
      this.supremeAwaitingStart = true;
      this.ceilingGuardianSpawned = true;
      this.ceilingGuardianActive = true;
      this.isBossFloor = true;
      this._supremeScoreFrac = 0;
      this._supremeElapsedSec = 0;
      this._supremeRageHazardTimer = 2.0;

      // v104: حفظ كامل النقاط المكسورة دون أي خصم لاحق وتفعيل صحة وبوابة الغضب من إعدادات الإدارة
      this.bankedSafeScore = Math.max(this.bankedSafeScore, this.score);
      const scfg = this.supremeConfig || { baseHp: 420, phase1RatePct: 35, rageTriggerPct: 12, phase2RatePct: 12, rageHazardSec: 2.5 };
      this.guardianMaxHp = Math.max(400, Math.round(Number(scfg.baseHp || 1400)));
      this.guardianHp = this.guardianMaxHp;
      this.supremeRageThresholdHp = Math.max(1, Math.round(this.guardianMaxHp * (Number(scfg.rageTriggerPct || 10) / 100)));
      this._supremeRageHazardTimer = Number(scfg.rageHazardSec || 2.0);
      this.bossAttackMaxSec = 7.0;
      this.bossAttackCooldownSec = 6.0;
      this.finisherReady = false;
      this._clutchUsedThisFloor = false;
      this.clutchSlowLeftSec = 0;
      info.supremeConfig = { ...scfg, thresholdHp: this.supremeRageThresholdHp };
      this.bossTheme = {
        tier: 99,
        name: "👑 الحارس المطلق",
        accent: info.color,
        bgTop: "#24041c",
        bgBot: "#080312",
        src: `./assets/guardians/${LEGACY_HERO_ALIASES_V3[info.charId] || info.charId}_evil.webp?v=133`,
        isNemesis: true,
        isSupreme: true,
        ability: `قوة الضربات والنقاط ${scfg.phase1RatePct}% • غضب عند ${scfg.rageTriggerPct}% HP`
      };

      // v103: إيقاف المباراة والعدّاد تماماً حتى يضغط اللاعب زر بدء المواجهة!
      this.stopTimer();
      this.status = "paused";
      this._emit("supremeAwaken", { info, hp: this.guardianMaxHp, state: this.getPublicState() });
      this._emit("ceilingGuardian", { name: this.bossTheme.name, hp: this.guardianMaxHp, info, awaitingClick: true });
    }

    beginSupremeBattle() {
      if (!this.supremeAwaitingStart) return false;
      this.supremeAwaitingStart = false;
      if (this.status === "paused") {
        this.status = "playing";
        this._startTimer();
      }
      this._emit("supremeBattleStarted", { info: this.supremeGuardianInfo, state: this.getPublicState() });
      return true;
    }

    _triggerSupremeRage() {
      if (this.supremePhase !== 1) return;
      this.supremePhase = 2;
      this._supremeScoreFrac = 0;
      const scfg = this.supremeConfig || { phase2RatePct: 1, rageHazardSec: 2.0 };
      this._supremeRageHazardTimer = Number(scfg.rageHazardSec || 2.0);
      const info = this.supremeGuardianInfo || this._resolveSupremeInfo();
      info.supremeConfig = { ...scfg, thresholdHp: this.supremeRageThresholdHp };
      this.bossTheme = {
        ...(this.bossTheme || {}),
        name: "🔥 غضب الحارس المطلق",
        ability: `الضرر والنقاط ${scfg.phase2RatePct}% • ${info.skillName} كل ${scfg.rageHazardSec}ث`
      };
      this.stopTimer();
      this.status = "cinematic_pause";
      this._emit("supremeRageTriggered", { info, state: this.getPublicState() });

      if (this._cinematicTimer) clearTimeout(this._cinematicTimer);
      this._cinematicTimer = setTimeout(() => {
        this._cinematicTimer = null;
        if (this.status === "cinematic_pause") {
          this.status = "playing";
          this._startTimer();
          this._emit("state", this.getPublicState());
        }
      }, 2100);
    }

    // v3.2.0: Escalating Cube-Based Special Skill Charge (30 -> 45 -> 60 -> 75 -> 90... within a single run!)
    // v4.0.0: Pick 1-2 Active Weakness Columns (0..5) aligned with the 6 board columns (+35% Column Strike dmg!)
    _rollWeaknessCols(floorNum, isBossFl) {
      const cols = (this.board && this.board.cols) || 6;
      const c1 = Math.floor(Math.random() * cols);
      if (isBossFl) {
        const c2 = (c1 + 2 + Math.floor(Math.random() * 2)) % cols;
        return [c1, c2].sort((a, b) => a - b);
      }
      return [c1];
    }

    // v4.0.0: 3-Hero Color Mana Squad (Attacker: Sword/Bolt | Guardian: Emerald/Clock | Mystic: Star/Coin)
    _buildSquadHeroes400() {
      const p0 = this.persona || PERSONA_SKILLS.hero_kael;
      const gId = (p0.id === "hero_sera") ? "hero_freya" : "hero_sera";
      const mId = (p0.id === "hero_lyra") ? "hero_orion" : "hero_lyra";
      const p1 = PERSONA_SKILLS[gId] || PERSONA_SKILLS.hero_sera;
      const p2 = PERSONA_SKILLS[mId] || PERSONA_SKILLS.hero_lyra;
      return [
        { slot: 0, id: p0.id, name: p0.name.split("—")[0].trim(), skillName: p0.skillName, role: "attack",   manaColor: "#f97316", manaLabel: "⚔️/⚡", types: ["sword", "bolt"],    uses: 0, prog: 0, req: 18, pct: 0 },
        { slot: 1, id: p1.id, name: p1.name.split("—")[0].trim(), skillName: p1.skillName, role: "guardian", manaColor: "#22c55e", manaLabel: "💚/⏳", types: ["emerald", "clock"], uses: 0, prog: 0, req: 18, pct: 0 },
        { slot: 2, id: p2.id, name: p2.name.split("—")[0].trim(), skillName: p2.skillName, role: "mystic",   manaColor: "#c084fc", manaLabel: "⭐/🪙", types: ["star", "coin"],     uses: 0, prog: 0, req: 18, pct: 0 }
      ];
    }

    activateSquadHero(slotIdx = 0) {
      if (this.status !== "playing" || !this.isTurnBased || !Array.isArray(this.squadHeroes)) return { ok: false };
      const idx = Math.max(0, Math.min(2, Number(slotIdx || 0)));
      const h = this.squadHeroes[idx];
      if (!h || h.pct < 100) return { ok: false };

      h.uses = Number(h.uses || 0) + 1;
      h.prog = 0;
      h.req = Math.round(18 * (1 + 0.5 * h.uses));
      h.pct = 0;

      const personaObj = PERSONA_SKILLS[h.id] || this.persona;
      const extSt = this.getExtractionCombatStats();
      const sovMult = (extSt && extSt.sovereignArmorActive) ? Number(extSt.sovereignArmorMult || 0.25) : 1.0;
      const pwrMult = Math.max(1.0, Number((extSt && extSt.totalDmgMult) || 1.0));
      const markMult = (this.emeraldMarkTurns > 0 || this.emeraldMarkLeftSec > 0) ? 1.25 : 1.0;

      let directDmg = 0;
      let addedMoves = 0;
      let blastRow = null;
      let boardUpdate = null;
      let fxSummary = "";

      if (idx === 0) {
        const minFl = Math.round((this.guardianMaxHp || 200) * (this.isBossFloor ? 0.10 : 0.22));
        directDmg = Math.max(16, Math.round(Math.max(95 * pwrMult, minFl) * markMult * sovMult));
        if (this.board && typeof this.board.spawnStartingSpecial === "function") {
          this.board.spawnStartingSpecial("bomb_3x3");
          boardUpdate = this.board.getSnapshot();
        }
        fxSummary = `-${directDmg} ضرر + 💣 قنبلة لهب`;
      } else if (idx === 1) {
        addedMoves = 2;
        this.movesLeft = Math.min(this.maxMoves, Number(this.movesLeft || 0) + addedMoves);
        this.emeraldMarkTurns = Math.max(2, Number(this.emeraldMarkTurns || 0));
        this.emeraldMarkLeftSec = 6.0;
        let cleaned = 0;
        if (this.board && Array.isArray(this.board.grid)) {
          for (let r = 0; r < this.board.rows && cleaned < 2; r++) {
            for (let c = 0; c < this.board.cols && cleaned < 2; c++) {
              const cell = this.board.grid[r] && this.board.grid[r][c];
              if (cell && (cell.locked || (cell.ice || 0) > 0 || cell.hidden)) {
                cell.locked = false; cell.ice = 0; cell.hidden = false; cleaned++;
              }
            }
          }
          if (cleaned > 0) boardUpdate = this.board.getSnapshot();
        }
        const minFl = Math.round((this.guardianMaxHp || 200) * (this.isBossFloor ? 0.06 : 0.12));
        directDmg = Math.max(10, Math.round(Math.max(55 * pwrMult, minFl) * sovMult));
        fxSummary = `+2 حركات • 💚+25%${cleaned ? ` • تطهير ${cleaned}` : ""}`;
      } else {
        if (this.board && typeof this.board.skillBlastRow === "function") {
          const res = this.board.skillBlastRow();
          boardUpdate = res.boardAfter;
          blastRow = typeof res.row === "number" ? res.row : 3;
        }
        const minFl = Math.round((this.guardianMaxHp || 200) * (this.isBossFloor ? 0.09 : 0.20));
        directDmg = Math.max(14, Math.round(Math.max(88 * pwrMult, minFl) * markMult * sovMult));
        fxSummary = `تفجير صف كامل • -${directDmg} ضرر`;
      }

      let bossStunned = false;
      if (this.isBossFloor && this.bossAttackMovesLeft <= 1) {
        bossStunned = true;
        this.bossAttackMovesLeft = this.bossAttackMaxMoves;
      }

      if (directDmg > 0) {
        const skRes = this._applyDamageToGuardian(directDmg);
        if (!skRes.supremeKilled && !skRes.phaseGateClamped) {
          if (this.guardianHp <= 0) {
            if (skRes.excess > 0) this.pendingOverkillDmg += Math.round(skRes.excess * 0.30);
            this.board.clearAllTickingBombs();
          } else {
            this._checkFinisherState();
          }
        }
      }

      if (idx === 0) {
        this.skillCharge = 0;
        this.skillCubesProgress = 0;
        this.skillCubesRequired = h.req;
      }

      const payload = {
        slot: idx,
        persona: personaObj,
        directDmg,
        addedMoves,
        blastRow,
        bossStunned,
        fxSummary,
        boardAfter: boardUpdate || this.board.getSnapshot(),
        state: this.getPublicState()
      };
      this._emit("skillUsed", payload);
      if (this.guardianHp <= 0 && !this.supremeAwaitingStart && this.status === "playing") {
        this._onFloorDefeated();
      }
      return { ok: true, ...payload };
    }

    _calcSkillCubesRequired(useIndex = this.skillUsesThisRun) {
      const n = Math.max(0, Math.floor(Number(useIndex || 0)));
      const baseNeed = 30 * (1 + 0.5 * n); // 30, 45, 60, 75, 90...
      const isFastHero = this._effPassive("skillChargeMult", 1.0) > 1.05;
      const heroFactor = isFastHero ? 0.90 : 1.00;
      const helmetPct = this._isExtractionMode() ? Math.min(0.15, (this.getExtractionCombatStats().heroSkillChargeBonus || 0) * 0.5) : 0;
      return Math.max(24, Math.round(baseNeed * heroFactor * (1 - helmetPct)));
    }

    _calcFloorHp(floorNum) {
      const f = Math.max(1, Math.min(5000, Math.floor(Number(floorNum || 1))));
      const isBoss = f % 5 === 0;
      if (this._isExtractionMode()) {
        // v3.0.0: Unified 5-Zone Difficulty Curve (F1..F450 balanced + EXTREME Final 50 F451..F500 + Endless Throne F501+)
        const isSummit = f === 500;
        const isCentury = f % 100 === 0 && f <= 400;
        let base;
        if (f <= 5) {
          base = 175 + (f - 1) * 65;          // F1=175, F5 boss ~674 HP
        } else if (f <= 15) {
          base = 500 + (f - 5) * 105;         // +35%: F10 boss ~1,589 HP, F15 boss ~2,402 HP
        } else if (f <= 25) {
          base = 1550 + (f - 15) * 55;        // F25 boss ~3,255 HP (real upgrade wall!)
        } else if (f <= 50) {
          base = 2100 + (f - 25) * 24;        // F50 boss ~4,185 HP
        } else if (f <= 100) {
          base = 2700 + (f - 50) * 15;        // F100 base 3,450 -> Century 2.2x = 7,590 HP
        } else if (f <= 300) {
          base = 3450 + (f - 100) * 7.5;      // F300 base 4,950 -> Century 2.2x = 10,890 HP
        } else if (f <= 450) {
          base = 4950 + (f - 300) * 11.0;     // F400 base 6,050 -> Century 2.2x = 13,310 HP!
        } else if (f <= 500) {
          const d = f - 450;
          base = 6600 + d * 48 + Math.pow(d, 1.48) * 3.0; // F500 base ~9,980 -> Summit 3.0x = ~29,940 HP!
        } else {
          const ex = f - 500;
          base = 10200 + ex * 85 + Math.pow(ex, 1.38) * 12;
        }
        const st = this.getExtractionCombatStats();
        const tierMult = ({ 1: 1.00, 2: 1.35, 3: 1.75, 4: 2.20, 5: 2.85 })[st.towerTier] || 1.00;
        let hp = base * tierMult;
        if (isSummit) hp *= 3.45;
        else if (isCentury) {
          const centMult = f >= 400 ? 3.20 : (f >= 300 ? 2.80 : (f >= 200 ? 2.60 : 2.40));
          hp *= centMult;
        }
        else if (isBoss) hp *= 1.60;
        else hp *= 0.70; // v3.4.0 Wave Rhythm: Snappy 8-14s regular floors before high-stakes Boss duels!
        return Math.max(90, Math.round(hp));
      }
      const base = 90 + (f - 1) * 28 + Math.floor(Math.pow(f, 1.35) * 6);
      const nemesisMult = (isBoss && this.bossTheme && this.bossTheme.isNemesis) ? 1.45 : 1;
      return isBoss ? Math.round(base * 1.65 * nemesisMult) : base;
    }

    start() {
      this.resetState();
      this.status = "playing";
      this._startTimer();
      this._emit("state", this.getPublicState());
      if (this.towerBossProfile && this.isBossFloor) {
        setTimeout(() => {
          if (this.status === "playing" && this.guardianHp > 0) {
            this._triggerTowerSupremeBossAbility();
          }
        }, 550);
      }
      return this.getPublicState();
    }

    pause() {
      if (this.status !== "playing") return false;
      this.status = "paused";
      this.stopTimer();
      this._emit("paused", this.getPublicState());
      return true;
    }

    resume() {
      if (this.status !== "paused") return false;
      this.status = "playing";
      this._startTimer();
      this._emit("resumed", this.getPublicState());
      return true;
    }

    _startTimer() {
      this.stopTimer();
      this._lastTickMs = Date.now();
      this._timerId = setInterval(() => this._tick(), 100);
    }

    stopTimer() {
      if (this._timerId !== null) { clearInterval(this._timerId); this._timerId = null; }
    }

    _tick() {
      if (this.status !== "playing") return;
      // v2.5.2 (P0 Watchdog): Guarantee 0-HP floor can NEVER freeze until timeout
      if (this.guardianHp <= 0 && !this.supremeAwaitingStart && !this._advancingFloor && this.supremePhase !== 2) {
        this._onFloorDefeated();
        return;
      }
      const now = Date.now();
      const dtSec = Math.min(0.5, Math.max(0.02, (now - this._lastTickMs) / 1000));
      this._lastTickMs = now;
      this.elapsedMs += Math.round(dtSec * 1000);

      if (this.feverLeftSec > 0) {
        this.feverLeftSec = Math.max(0, this.feverLeftSec - dtSec);
        if (this.feverLeftSec === 0) this.feverTier = 0;
      }
      if (this.overforgeLeftSec > 0) this.overforgeLeftSec = Math.max(0, this.overforgeLeftSec - dtSec);
      if (this.goldenSurgeLeftSec > 0) this.goldenSurgeLeftSec = Math.max(0, this.goldenSurgeLeftSec - dtSec);
      if (this.emeraldMarkLeftSec > 0) this.emeraldMarkLeftSec = Math.max(0, this.emeraldMarkLeftSec - dtSec);
      if (this.clockSlowLeftSec > 0) this.clockSlowLeftSec = Math.max(0, this.clockSlowLeftSec - dtSec);
      if (this.clutchSlowLeftSec > 0) this.clutchSlowLeftSec = Math.max(0, this.clutchSlowLeftSec - dtSec);

      // صندوق الغنيمة الخاطف
      if (this.flashChestLeftSec > 0) {
        this.flashChestLeftSec = Math.max(0, this.flashChestLeftSec - dtSec);
        if (this.flashChestLeftSec === 0) {
          if (this.board.clearFlashChest()) {
            this._emit("chestExpired", { boardAfter: this.board.getSnapshot() });
          }
        }
      } else {
        this._chestSpawnCooldown -= dtSec;
        if (this._chestSpawnCooldown <= 0) {
          this._chestSpawnCooldown = 18;
          if (this.board.spawnFlashChest()) {
            this.flashChestLeftSec = 5.0;
            this._emit("chestSpawned", { boardAfter: this.board.getSnapshot(), durationSec: 5 });
          }
        }
      }

      if (this.isTurnBased) {
        // v4.0.0 Turn-Based Tactical Towers: Zero timer drain — moves & boss attacks advance strictly per player turn!
      } else if (this.freezeLeftSec > 0) {
        this.freezeLeftSec = Math.max(0, this.freezeLeftSec - dtSec);
      } else {
        let drainRate = 1 + Math.min(0.45, (this.floor - 1) * 0.02);
        if (this._isExtractionMode()) {
          const stDrain = this.getExtractionCombatStats();
          const fl = Math.max(1, Number(this.floor || 1));
          let flAdd;
          if (fl <= 25) flAdd = Math.min(0.40, Math.max(0, fl - 3) * 0.018);
          else if (fl <= 450) flAdd = 0.40 + ((fl - 25) / 425) * 0.65;
          else if (fl <= 500) flAdd = 1.05 + ((fl - 450) / 50) * 0.45;
          else flAdd = Math.min(1.85, 1.50 + ((fl - 500) / 100) * 0.30);
          const tAdd = ({ 1: 0, 2: 0.05, 3: 0.10, 4: 0.15, 5: 0.25 })[stDrain.towerTier] || 0;
          drainRate = (1 + flAdd + tAdd) * (this._summitRageTriggered ? 1.25 : 1.0);
        }
        // v3.4.1 Universal Clutch Moment («الرمق الأخير»): works in ALL modes (Towers, Weekly, PvP, Supreme) at <=12% HP & <=3.5s!
        if (!this._clutchUsedThisFloor && this.guardianHp > 0 && this.guardianMaxHp > 0 && this.guardianHp <= Math.ceil(this.guardianMaxHp * 0.12) && this.timeLeftSec > 0 && this.timeLeftSec <= 3.5) {
          this._clutchUsedThisFloor = true;
          this.clutchSlowLeftSec = 2.2;
          this._emit("clutchSlowMo", { durationSec: 2.2, state: this.getPublicState() });
        }
        const slowFactor340 = (this.clutchSlowLeftSec > 0 ? 0.50 : 1.0) * (this.clockSlowLeftSec > 0 ? 0.70 : 1.0);
        this.timeLeftSec = Math.max(0, this.timeLeftSec - dtSec * drainRate * slowFactor340);
        if (this.timeLeftSec > 0 && this.timeLeftSec <= 5.0 && !this._lastBreathUsed) {
          const bModTick = this.getCappedBlessingModifiers();
          if (bModTick.lastBreathSec > 0) {
            this._lastBreathUsed = true;
            this.timeLeftSec = Math.min(this.maxTimeSec, this.timeLeftSec + bModTick.lastBreathSec);
            this._emit("blessingTriggered", { id: "bless_srv_06", label: `🛡️ نفس الناجي: +${bModTick.lastBreathSec}ث إنقاذ!`, state: this.getPublicState() });
          }
        }
      }

      // v104: طور الغضب ينطلق بدقة عند بوابة الـ HP (10%) وتعمل قدرة العنصر كل rageHazardSec ثانية
      if (this.supremePhase === 2 && this.status === "playing") {
        this._supremeRageHazardTimer -= dtSec;
        if (this._supremeRageHazardTimer <= 0) {
          this._supremeRageHazardTimer = Number((this.supremeConfig && this.supremeConfig.rageHazardSec) || 2.0);
          const elem = (this.supremeGuardianInfo && this.supremeGuardianInfo.elem) || "shadow";
          if (typeof this.board.applySupremeRageHazard === "function") {
            const hz = this.board.applySupremeRageHazard(elem);
            if (hz.drainSkill > 0) this.skillCharge = Math.max(0, this.skillCharge - hz.drainSkill);
            this._emit("supremeRageHazard", {
              elem,
              info: this.supremeGuardianInfo,
              affected: hz.affected,
              boardAfter: hz.boardAfter,
              state: this.getPublicState()
            });
          }
        }
      }

      // عداد تحذير وهجمة الزعيم
      if (!this.isTurnBased && this.isBossFloor && this.supremePhase < 2 && this.freezeLeftSec <= 0) {
        this.bossAttackCooldownSec = Math.max(0, this.bossAttackCooldownSec - dtSec);
        if (this.bossAttackCooldownSec <= 0) {
          this.bossAttackCooldownSec = this.bossAttackMaxSec;
          this._triggerBossMechanic();
        }
      }

      // Phase 23: Synchronized heartbeat warning strictly when time is truly critical (<= 8s) and not frozen
      if (!this.isTurnBased && this.freezeLeftSec <= 0 && this.timeLeftSec <= 8.0 && this.timeLeftSec > 0) {
        this._emit("timeWarning", { timeLeftSec: this.timeLeftSec });
      }

      // v87: نظام «الفرصة الأخيرة» — انتظار اكتمال سلسلة الكومبو الجارية قبل إنهاء الوقت
      if (this.timeLeftSec > 0 && this.graceActive) {
        this.graceActive = false;
        this._graceElapsedSec = 0;
        this._emit("graceSurvived", { timeLeftSec: this.timeLeftSec, state: this.getPublicState() });
      }

      if (!this.isTurnBased && this.timeLeftSec <= 0) {
        const uiAnim = Boolean(this.isCascadePlaying || (window.MoaathTowerUI && typeof window.MoaathTowerUI.isAnimatingNow === "function" && window.MoaathTowerUI.isAnimatingNow()));
        if (uiAnim && this._graceElapsedSec < this._graceMaxSec) {
          if (!this.graceActive) {
            this.graceActive = true;
            this._emit("lastSecondGraceStart", { maxGraceSec: this._graceMaxSec });
          }
          this._graceElapsedSec += dtSec;
          this._emit("tick", {
            timeLeftSec: 0,
            maxTimeSec: this.maxTimeSec,
            freezeLeftSec: this.freezeLeftSec,
            feverLeftSec: this.feverLeftSec,
            feverTier: this.feverTier,
            bossAttackCooldownSec: this.bossAttackCooldownSec,
            bossAttackMaxSec: this.bossAttackMaxSec,
            isBossFloor: this.isBossFloor,
            graceActive: true
          });
          return;
        }
        this.graceActive = false;
        this._finishGame("timeout");
        return;
      }

      this._emit("tick", {
        timeLeftSec: this.timeLeftSec,
        maxTimeSec: this.maxTimeSec,
        freezeLeftSec: this.freezeLeftSec,
        feverLeftSec: this.feverLeftSec,
        feverTier: this.feverTier,
        bossAttackCooldownSec: this.bossAttackCooldownSec,
        bossAttackMaxSec: this.bossAttackMaxSec,
        isBossFloor: this.isBossFloor,
        graceActive: false
      });
    }

    _triggerBossMechanic() {
      if (this.towerBossProfile && this.isBossFloor) {
        this._triggerTowerSupremeBossAbility();
        return;
      }
      const tier = this.bossTheme?.tier || 1;
      let label = "";
      if (tier === 1) { this.board.applyBossLocks(2); label = "🔒 حارس البوابة أقفل قطعتين!"; }
      else if (tier === 2 || tier === 7) { this.board.bossSwapRandomPair(); if (typeof this.board.resolvePendingMatches === "function") this.board.resolvePendingMatches(); label = "🔀 تبديل رقمي فاجأ اللوحة!"; }
      else if (tier === 5) { this.board.applyBossLocks(2); label = "❄️ صقيع الزعيم الجليدي جمّد قطعتين!"; }
      else if (tier === 6) { this.board.applyBossLocks(2); label = "🌑 زعيم الظل ألقى ظلامه على قطعتين!"; }
      else if (tier === 8) { this.board.applyBossLocks(2); label = "🔥 لهب العنقاء النارية اشتعل في اللوحة!"; }
      else if (tier === 9) { this.bossAttackCooldownSec = Math.max(4, this.bossAttackCooldownSec - 3); label = "⏳ حارس الزمن سرّع عدّاد الهجمة!"; }
      else if (tier === 99) {
        const nemCharId = (this.nemesisBoss && this.nemesisBoss.holderCharacterId) || "buddy";
        const nemArch = (PERSONA_SKILLS[nemCharId] && PERSONA_SKILLS[nemCharId].archetype) || "attack";
        if (nemArch === "time") {
          this.timeLeftSec = Math.max(1, this.timeLeftSec - 2.5);
          label = "⏳ ظل البطل الشرير استنزف 2.5 ثانية من وقتك!";
        } else if (nemArch === "logic") {
          this.board.applyIceObstacles(2, 2);
          this.board.bossSwapRandomPair();
          label = "❄️ ظل البطل الشرير جمّد قطعتين وشوّش اللوحة!";
        } else {
          this.board.applyBossLocks(3);
          label = "⚡ صاعقة ظل البطل الشرير أقفلت 3 قطع!";
        }
      }
      else if (tier === 3) { this.timeLeftSec = Math.max(1, this.timeLeftSec - 2.0); label = "🐉 تنين الزمرد استنزف ثانيتين!"; }
      else { this.board.applyIceObstacles(2, 2); label = "❄️ سيد البرج جمّد قطعتين!"; }
      // v87: زرع قنبلة موقوتة (4 حركات) من الزعماء المتقدمين
      if (this.floor >= 5) {
        const planted = this.board.spawnTickingBomb(4);
        if (planted) label += " + 💣 قنبلة موقوتة (4 حركات)!";
      }
      this._emit("bossAttack", { tier, label, boardAfter: this.board.getSnapshot(), state: this.getPublicState() });
    }

    _checkFeverActivation() {
      const now = Date.now();
      this._recentMatchTimes.push(now);
      this._recentMatchTimes = this._recentMatchTimes.filter((t) => now - t <= 4200);
      if (this._recentMatchTimes.length >= 3) {
        this._recentMatchTimes = [];
        if (this.feverTier === 0) {
          this.feverTier = 1;
          this.feverLeftSec = 6.0;
          this._emit("feverStart", { tier: 1, mult: 1.5 });
        } else if (this.feverTier === 1) {
          this.feverTier = 2;
          this.feverLeftSec = 6.0;
          this._emit("feverStart", { tier: 2, mult: 2.0 });
        } else {
          this.feverLeftSec = Math.min(7.0, this.feverLeftSec + 2.0);
        }
      }
    }

    _applyMoveResult(res) {
      this.totalMoves++;
      const t = res.totals;
      if (t.maxCombo > this.maxCombo) this.maxCombo = t.maxCombo;
      this.specialsDetonated += t.specialsTriggered || 0;
      this._checkFeverActivation();

      const feverMult = this.feverTier === 2 ? 2.0 : (this.feverTier === 1 ? 1.5 : 1.0);
      const comboMult = 1 + (Math.max(1, t.maxCombo) - 1) * 0.35;
      const passiveComboMult = t.maxCombo >= 2 ? this._effPassive("comboDmgMult", 1) : 1;
      const swordMult = (this._effPassive("swordDmgMult", 1) + this.perks.swordBonus) * (this.floorModifier?.swordMult || 1);
      const bossMult = this.isBossFloor ? this._effPassive("bossDmgMult", 1) : 1;
      const scoreMult = this._effPassive("scoreMult", 1);
      const coinMult = this._effPassive("coinScoreMult", 1) * (this.floorModifier?.coinMult || 1);
      const chargeMult = this._effPassive("skillChargeMult", 1) + this.perks.skillBonus;
      const clockExtra = this._effPassive("clockBonusSec", 0) + this.perks.clockBonus;
      const clockModMult = this.floorModifier?.clockMult || 1;

      const byType = t.clearedByType;
      const bMod = this.getCappedBlessingModifiers();

      // v4.0.0: Extract exact board columns (0..5) cleared in this move for Column-Aligned Strikes!
      const clearedColSet = new Set();
      if (Array.isArray(res.steps)) {
        res.steps.forEach((stItem) => {
          const clArr = (stItem && (stItem.cleared || stItem.cells)) || [];
          clArr.forEach((pt) => {
            if (pt && typeof pt.c === "number") clearedColSet.add(pt.c);
          });
        });
      }
      const clearedCols = Array.from(clearedColSet).sort((a, b) => a - b);
      const weakColsArr = Array.isArray(this.weakCols) ? this.weakCols : [];
      const colWeaknessHit = Boolean(this.isTurnBased && clearedCols.some((c) => weakColsArr.includes(c)));
      const colWeakMult = colWeaknessHit ? 1.35 : 1.0;
      const critNeed = this.activeSynergies.sword ? 3 : 4;
      const isCrit = byType.sword >= critNeed || (bMod.critChance > 0 && byType.sword > 0 && Math.random() < bMod.critChance);

      // v87 + v3.4.0: نقاط ضعف الزعماء (+35%) + مقاطعة تكتيكية أوسع لهجمة الزعيم
      const spComboMeta = t.specialComboType ? SPECIAL_COMBO_META_87[t.specialComboType] : null;
      const spComboMult = spComboMeta ? spComboMeta.dmgMult : 1.0;

      if (this.isBossFloor && !this.bossWeakness) {
        this.bossWeakness = this._pickBossWeakness(this.floor, this.bossTheme);
      }
      const weakType = (this.isBossFloor && this.bossWeakness) ? this.bossWeakness.type : null;
      const weaknessHit = Boolean(weakType && (byType[weakType] || 0) > 0);
      const weaknessMult = weaknessHit ? 1.35 : 1.0;

      // v3.4.0 Tactical Boss Counter: interrupt windup (<=4.5s) via 4+ match, weakness combo x2, combo x3, or special!
      let bossStunned = false;
      const matchedFourPlus = Number(t.clearedCount || 0) >= 4;
      const bossInWindup = this.isTurnBased ? (this.bossAttackMovesLeft <= 1) : (this.bossAttackCooldownSec <= 4.5);
      if (this.isBossFloor && bossInWindup && (t.maxCombo >= 3 || t.specialsTriggered > 0 || matchedFourPlus || (weaknessHit && t.maxCombo >= 2) || (colWeaknessHit && t.maxCombo >= 2))) {
        bossStunned = true;
        this.bossAttackCooldownSec = this.bossAttackMaxSec;
        this.bossAttackMovesLeft = this.bossAttackMaxMoves;
      }

      // v3.4.0 6 Distinct Tile Roles:
      // 1) Emerald applies +25% Weakness Mark for 3.5s (already active mark boosts THIS move!)
      const emeraldMarkMult = (this.emeraldMarkLeftSec > 0 || this.emeraldMarkTurns > 0) ? 1.25 : 1.0;
      if (this.isTurnBased && this.emeraldMarkTurns > 0) this.emeraldMarkTurns = Math.max(0, this.emeraldMarkTurns - 1);
      let emeraldMarkApplied = false;
      if ((byType.emerald || 0) >= 3) {
        this.emeraldMarkLeftSec = 3.5;
        this.emeraldMarkTurns = 2;
        emeraldMarkApplied = true;
      }
      // 2) Bolt (>=3) auto-cracks 1 Lock or 1 Ice obstacle on the board!
      let boltCrackedHazard = false;
      let boltCrackedCoord = null;
      if ((byType.bolt || 0) >= 3 && this.board && Array.isArray(this.board.grid)) {
        outerBolt:
        for (let br = 0; br < this.board.rows; br++) {
          for (let bc = 0; bc < this.board.cols; bc++) {
            const cObj = this.board.grid[br] && this.board.grid[br][bc];
            if (cObj && (cObj.locked || (cObj.ice || 0) > 0)) {
              if (cObj.locked) cObj.locked = false;
              else cObj.ice = Math.max(0, (cObj.ice || 1) - 1);
              boltCrackedHazard = true;
              boltCrackedCoord = { r: br, c: bc };
              break outerBolt;
            }
          }
        }
      }
      // 3) Clock (>=3) slows timer drain by 30% for 1.2s!
      if ((byType.clock || 0) >= 3) {
        this.clockSlowLeftSec = Math.max(this.clockSlowLeftSec || 0, 1.2);
      }
      // 4) Coin (>=3) accelerates Golden Fever activation or extends active Fever by +0.9s!
      if ((byType.coin || 0) >= 3) {
        if (this.feverTier > 0) {
          this.feverLeftSec = Math.min(7.5, Number(this.feverLeftSec || 0) + 0.9);
        } else {
          this._recentMatchTimes.push(Date.now());
          this._checkFeverActivation();
        }
      }

      const bombsDefused = Number(t.bombsDefused || 0);
      // v3.2.0 Fix: Cap bomb defuse bonus strictly so bombs NEVER one-shot Century/Summit bosses!
      const bombReflectDmg = bombsDefused > 0 ? bombsDefused * Math.min(180, Math.max(45, Math.round((this.guardianMaxHp || 500) * 0.04))) : 0;

      const blessSwordMult = 1 + (bMod.swordDmgPct || 0);
      const blessSpecMult = 1 + (bMod.specialDmgPct || 0);
      const blessComboMult = t.maxCombo >= 2 ? (1 + (bMod.comboDmgPct || 0)) : 1;
      const blessBossMult = this.isBossFloor ? (1 + (bMod.bossDmgPct || 0)) : 1;
      const rawDmg =
        byType.sword * 14 * swordMult * blessSwordMult * (isCrit ? 1.4 : 1) +
        byType.bolt * 12 +
        byType.emerald * (this.isBossFloor ? 16 : 10) +
        byType.coin * 7 + byType.star * 9 + byType.clock * 6 +
        t.specialsTriggered * 30 * blessSpecMult + t.locksBroken * 15 + (t.iceBroken || 0) * 14 +
        bombReflectDmg;

      const isExtMove = this._isExtractionMode();
      const extStats = isExtMove ? this.getExtractionCombatStats() : null;
      const surgeComboBoost = (this.goldenSurgeLeftSec > 0) ? 1.5 : 1.0;
      const extPowerMult = (extStats ? extStats.totalDmgMult : 1.0) * surgeComboBoost;
      // v3.2.0 Century/Summit Boss Armor: Simple 1-combo 3-matches deal 60% damage; Combos x2+ & Specials pierce 100%!
      const isEpicBossShield = Boolean(isExtMove && this.isBossFloor && (this.floor >= 100 && (this.floor % 100 === 0 || this.floor >= 500)));
      const simpleMatchShieldMult = (isEpicBossShield && t.maxCombo < 2 && t.specialsTriggered === 0) ? 0.60 : 1.0;
      const sovArmorMult = (isExtMove && extStats && extStats.sovereignArmorActive) ? Number(extStats.sovereignArmorMult || 0.25) : 1.0;
      const baseFinalDmg = Math.max(4, Math.round(rawDmg * extPowerMult * sovArmorMult * emeraldMarkMult * colWeakMult * comboMult * passiveComboMult * blessComboMult * bossMult * blessBossMult * feverMult * spComboMult * weaknessMult * simpleMatchShieldMult * (bossStunned ? 1.5 : 1)));
      const effSupRate = (this.supremePhase === 1 && (t.specialsTriggered > 0 || t.maxCombo >= 3)) ? Math.max(0.45, this.getSupremeRate()) : this.getSupremeRate();
      const finalDmg = this.supremePhase > 0 ? Math.max(1, Math.round(baseFinalDmg * effSupRate)) : baseFinalDmg;

      let addedSec = 0;
      if (byType.clock > 0) {
        const perClock = isExtMove ? 0.35 : 0.9;
        const clockGain = byType.clock * (perClock + clockExtra + (bMod.clockTileBonusSec || 0)) * clockModMult;
        addedSec += isExtMove ? Math.min(2.0, clockGain) : clockGain;
      }
      if (t.maxCombo >= 3) addedSec += (isExtMove ? 0.8 : 1.2) + (bMod.comboTimeBonusSec || 0);
      if (t.chestsOpened > 0) {
        this.flashChestLeftSec = 0;
        addedSec += (isExtMove ? 2.0 : 3.0) * t.chestsOpened;
      }

      // المهمة السريعة داخل الطابق
      let miniObjCompleted = false;
      if (this.miniObjective && !this.miniObjective.done) {
        const gain = byType[this.miniObjective.type] || 0;
        if (gain > 0) {
          this.miniObjective.progress = Math.min(this.miniObjective.target, this.miniObjective.progress + gain);
          if (this.miniObjective.progress >= this.miniObjective.target) {
            this.miniObjective.done = true;
            miniObjCompleted = true;
            addedSec += isExtMove ? 1.5 : 4.0;
            // v3.2.0: Mini-objective grants time only — Special Skill charges strictly via destroyed cubes!
          }
        }
      }

      if (addedSec > 0 && !this.ceilingGuardianActive) {
        this.timeLeftSec = Math.min(this.maxTimeSec, this.timeLeftSec + addedSec);
      }

      if (bombsDefused > 0 && !this.ceilingGuardianActive) {
        const bombSec = 1.5 * bombsDefused;
        addedSec += bombSec;
        this.timeLeftSec = Math.min(this.maxTimeSec, this.timeLeftSec + bombSec);
      }

      const goldenBonus = (t.goldenCollected || 0) * 180 + (t.chestsOpened || 0) * 250 + (spComboMeta ? spComboMeta.scoreBonus : 0) + bombsDefused * 120;
      const rawScore =
        t.clearedCount * 10 + byType.coin * 24 * coinMult +
        t.specialsTriggered * 60 + t.locksBroken * 35 + (t.iceBroken || 0) * 25 + goldenBonus;

      // احتساب النقاط المتوازن مع تطبيق نسبة الحارس المطلق (20% ثم 1% بعد ضربة الغضب)
      const baseGainedScore = Math.max(1, Math.round((rawScore * comboMult * scoreMult * this.riskMultiplier * feverMult * this.dynamicBoostMult * this.globalScoreBoostMult) / 12));
      const gainedScore = this._scaleSupremeScore(baseGainedScore);
      this.score += gainedScore;

      if (this.matchStats) {
        Object.keys(byType).forEach((k) => {
          if (this.matchStats.tilesByType[k] !== undefined) this.matchStats.tilesByType[k] += Number(byType[k] || 0);
        });
        const swordShare = byType.sword * 14 * swordMult * (isCrit ? 1.4 : 1);
        const specShare = t.specialsTriggered * 30 + bombReflectDmg;
        const rawTotalSafe = Math.max(1, rawDmg);
        if (true) {
          this.matchStats.dmgTotal += finalDmg;
          this.matchStats.dmgFromSwords += Math.round(finalDmg * (swordShare / rawTotalSafe));
          this.matchStats.dmgFromSpecials += Math.round(finalDmg * (specShare / rawTotalSafe));
        }
        if (byType.clock > 0) this.matchStats.timeFromClocks += Number((byType.clock * (0.9 + clockExtra) * clockModMult).toFixed(2));
        if (t.maxCombo >= 3) this.matchStats.timeFromCombos += 1.2;
        this.matchStats.goldenCollected += Number(t.goldenCollected || 0);
        this.matchStats.chestsOpened += Number(t.chestsOpened || 0);
        this.matchStats.bombsDefused += bombsDefused;
      }

      // v104: استيقاظ الحارس المطلق فور كسر الرقم القياسي + عدم خصم ضرر حركة الاستيقاظ من صحته
      const supTarget = Number((window.ArenaGuardian38 && window.ArenaGuardian38.data && window.ArenaGuardian38.data.targetScore) || (this.mode === "record" ? this.opponentTargetScore : 0) || 0);
      let justAwakenedSupreme = false;
      if (!this._isExtractionMode() && this.mode !== "pvp" && this.mode !== "practice" && supTarget > 0 && this.supremePhase === 0 && this.score > supTarget) {
        this._awakenSupremeGuardian(supTarget);
        justAwakenedSupreme = true;
      }

      // v3.2.0: Escalating Cube-Based Special Skill Charge (30 -> 45 -> 60 -> 75... within single run!)
      const prevReady = this.skillCharge >= 100;
      this.skillCubesRequired = this._calcSkillCubesRequired(this.skillUsesThisRun || 0);
      const surgeChgMult = (this.goldenSurgeLeftSec > 0) ? 1.5 : 1.0;
      const cubesGained = Math.max(1, Math.round((Number(t.clearedCount || 0) + Number(byType.star || 0)) * surgeChgMult));
      this.skillCubesProgress = Math.min(this.skillCubesRequired, Number(this.skillCubesProgress || 0) + cubesGained);
      this.skillCharge = Math.min(100, Math.round((this.skillCubesProgress / Math.max(1, this.skillCubesRequired)) * 100));
      if (!prevReady && this.skillCharge >= 100) this._emit("skillReady", { persona: this.persona });

      const wasFinisherReady = this.finisherReady;
      let finisherKill = false;
      let overkillCarry = 0;
      if (!justAwakenedSupreme) {
        const dmgRes = this._applyDamageToGuardian(finalDmg);
        if (dmgRes.supremeKilled) {
          // هُزم الحارس المطلق في المرحلة الثانية — انتهت الجولة بنصر أسطوري!
        } else if (!dmgRes.phaseGateClamped && this.guardianHp <= 0) {
          if (dmgRes.excess > 0) {
            overkillCarry = Math.max(1, Math.round(dmgRes.excess * (0.30 + (bMod.overkillPct || 0))));
            this.pendingOverkillDmg += overkillCarry;
          }
          if (wasFinisherReady) {
            finisherKill = true;
            this.finisherReady = false;
            if (this.matchStats) this.matchStats.finishersUsed++;
            if (!this.ceilingGuardianActive) {
              addedSec += 3.0;
              this.timeLeftSec = Math.min(this.maxTimeSec, this.timeLeftSec + 3.0);
              if (this.matchStats) this.matchStats.timeFromFinishers += 3.0;
            }
          }
          this.board.clearAllTickingBombs();
        } else if (!dmgRes.phaseGateClamped) {
          this._checkFinisherState();
        }
      }

      // v87: تقليص عدّاد القنابل الموقوتة الباقية على الرقعة بعد الحركة (إن لم يُهزم الطابق)
      let bombsExploded = 0;
      let boardSnapshotFinal = res.boardAfter;
      if (this.guardianHp > 0 && typeof this.board.tickDownBombs === "function") {
        const bTick = this.board.tickDownBombs();
        if (bTick.explodedCount > 0) {
          bombsExploded = bTick.explodedCount;
          const lostSec = 3.0 * bombsExploded;
          this.timeLeftSec = Math.max(0, this.timeLeftSec - lostSec);
          boardSnapshotFinal = this.board.getSnapshot();
          this._emit("tickingBombExploded", {
            count: bombsExploded,
            lostSec,
            coords: bTick.explodedCoords,
            boardAfter: boardSnapshotFinal,
            state: this.getPublicState()
          });
        } else {
          boardSnapshotFinal = this.board.getSnapshot();
        }
      }

      if (this.mode !== "practice") {
        const qRes = updateDailyQuests({ specials: t.specialsTriggered || 0, maxCombo: t.maxCombo });
        if (qRes.newlyCompleted.length) this._emit("questDone", qRes.newlyCompleted);
      }

      const payload = {
        swap: res.swap, steps: res.steps, totals: t, damage: finalDmg,
        addedSec: Number(addedSec.toFixed(1)), gainedScore, isCrit, bossStunned,
        weaknessHit, weaknessLabel: weaknessHit && this.bossWeakness ? this.bossWeakness.label : "",
        emeraldMarkApplied, boltCrackedHazard, boltCrackedCoord, clearedCols, colWeaknessHit,
        specialComboType: t.specialComboType || null,
        specialComboLabel: spComboMeta ? spComboMeta.label : "",
        bombsDefused, bombReflectDmg, bombsExploded,
        finisherKill, overkillCarry,
        miniObjCompleted, wildcardSpawned: !!res.wildcardSpawned,
        goldenCollected: t.goldenCollected || 0, chestsOpened: t.chestsOpened || 0,
        feverTier: this.feverTier, reshuffled: res.reshuffled,
        boardAfter: boardSnapshotFinal, state: this.getPublicState()
      };
      this._emit("move", payload);

      if (typeof this.board.tickDownHazards === "function") {
        if (this.board.tickDownHazards()) {
          boardSnapshotFinal = this.board.getSnapshot();
          payload.boardAfter = boardSnapshotFinal;
        }
      }

      // Periodic real board ability trigger on every 3rd move during Tower Supreme Boss battles
      const isSupremeSovBoss = Boolean(isExtMove && this.isBossFloor && (this.floor >= 400 && (this.floor % 100 === 0 || this.floor >= 500) || (this.towerBossProfile && this.towerBossProfile.threatTier === "OMEGA_FINAL")));
      if (isSupremeSovBoss && !this._summitRageTriggered && this.guardianHp > 0 && this.guardianHp <= Math.round(this.guardianMaxHp * 0.40)) {
        this._summitRageTriggered = true;
        this.bossAttackMaxSec = 5.5;
        this.bossAttackCooldownSec = Math.min(this.bossAttackCooldownSec, 4.0);
        this.board.applyBossLocks(3);
        this.board.spawnTickingBomb(4);
        this.board.spawnTickingBomb(4);
        this._emit("summitPhase2Rage", { floor: this.floor, state: this.getPublicState() });
      }
      if (isExtMove && extStats && extStats.sovereignArmorActive && this.guardianHp > 0) {
        this._sovRegenMoves = (this._sovRegenMoves || 0) + 1;
        if (this._sovRegenMoves >= 3) {
          this._sovRegenMoves = 0;
          const sovHeal = Math.max(40, Math.round(this.guardianMaxHp * 0.04));
          this.guardianHp = Math.min(this.guardianMaxHp, this.guardianHp + sovHeal);
          this._emit("sovereignArmorRegen", {
            healAmt: sovHeal,
            reqWeaponLvl: extStats.reqWeaponLvl,
            effUpLvl: extStats.effUpLvl,
            penPct: Math.round((1 - extStats.sovereignArmorMult) * 100),
            state: this.getPublicState()
          });
        }
      }
      if (isExtMove && extStats && extStats.voidAegisActive && this.guardianHp > 0) {
        this._t5VoidRegenMoves = (this._t5VoidRegenMoves || 0) + 1;
        if (this._t5VoidRegenMoves >= 3) {
          this._t5VoidRegenMoves = 0;
          const healAmt = Math.max(15, Math.round(this.guardianMaxHp * 0.05));
          this.guardianHp = Math.min(this.guardianMaxHp, this.guardianHp + healAmt);
          this._emit("voidAegisRegen", { healAmt, state: this.getPublicState() });
        }
      }
      if (this.guardianHp > 0 && this.towerBossProfile && this.isBossFloor) {
        this._towerBossMoveCounter = (this._towerBossMoveCounter || 0) + 1;
        const cadence = this.towerBossProfile.threatTier === "OMEGA_FINAL" ? 2 : 3;
        if (this._towerBossMoveCounter % cadence === 0) {
          this._triggerTowerSupremeBossAbility();
        }
      }

      let addedMovesThisTurn = 0;
      if (this.isTurnBased && Array.isArray(this.squadHeroes)) {
        const surgeM = (this.goldenSurgeLeftSec > 0) ? 1.4 : 1.0;
        this.squadHeroes.forEach((sh) => {
          const gained = Math.round(sh.types.reduce((sum, tp) => sum + Number(byType[tp] || 0), 0) * surgeM);
          if (gained > 0) {
            const wasReady = sh.pct >= 100;
            sh.prog = Math.min(sh.req, Number(sh.prog || 0) + gained);
            sh.pct = Math.min(100, Math.round((sh.prog / Math.max(1, sh.req)) * 100));
            if (!wasReady && sh.pct >= 100) this._emit("skillReady", { persona: PERSONA_SKILLS[sh.id] || this.persona, slot: sh.slot });
          }
        });
        if (this.squadHeroes[0]) {
          this.skillCubesProgress = this.squadHeroes[0].prog;
          this.skillCubesRequired = this.squadHeroes[0].req;
          this.skillCharge = this.squadHeroes[0].pct;
        }

        this.movesLeft = Math.max(0, Number(this.movesLeft || 0) - 1);
        const clkCleared = Number(byType.clock || 0);
        if (clkCleared > 0) {
          this.clockMoveProgress = Number(this.clockMoveProgress || 0) + clkCleared;
          const bonusM = Math.floor(this.clockMoveProgress / 3);
          if (bonusM > 0) {
            this.clockMoveProgress = this.clockMoveProgress % 3;
            addedMovesThisTurn += bonusM;
            this.movesLeft = Math.min(this.maxMoves, this.movesLeft + bonusM);
          }
        }
        if (miniObjCompleted) {
          addedMovesThisTurn += 1;
          this.movesLeft = Math.min(this.maxMoves, this.movesLeft + 1);
        }

        if (this.isBossFloor && this.guardianHp > 0 && !bossStunned) {
          this.bossAttackMovesLeft = Math.max(0, Number(this.bossAttackMovesLeft || 1) - 1);
          if (this.bossAttackMovesLeft <= 0) {
            this.bossAttackMovesLeft = this.bossAttackMaxMoves;
            this.weakCols = this._rollWeaknessCols(this.floor, true);
            this._triggerBossMechanic();
          }
        }

        if (this.guardianHp > 0 && this.movesLeft === 0 && !this._clutchUsedThisFloor && this.guardianHp <= Math.ceil(this.guardianMaxHp * 0.15)) {
          this._clutchUsedThisFloor = true;
          this.movesLeft = 1;
          this.clutchSlowLeftSec = 2.5;
          this._emit("clutchSlowMo", { durationSec: 2.5, bonusMove: 1, state: this.getPublicState() });
        }
      }

      if (this.guardianHp <= 0 && !this.supremeAwaitingStart && this.status !== "boss_decision" && this.status !== "ended") {
        this.status = "playing";
        this._onFloorDefeated();
      } else if (this.isTurnBased && this.guardianHp > 0 && this.movesLeft <= 0 && this.status === "playing") {
        this._finishGame("out_of_moves");
      }
      return { ...res, effects: { damage: finalDmg, addedSec, addedMoves: addedMovesThisTurn, gainedScore, clearedCols, colWeaknessHit } };
    }

    performSwap(r1, c1, r2, c2) {
      if (this.status !== "playing") return { valid: false, reason: "not_playing" };
      const g = this.board && this.board.grid;
      const cellA = g && g[r1] && g[r1][c1];
      const cellB = g && g[r2] && g[r2][c2];
      const isSpA = Boolean(cellA && (cellA.special || cellA.wildcard));
      const isSpB = Boolean(cellB && (cellB.special || cellB.wildcard));
      let res = this.board.trySwap(r1, c1, r2, c2);
      // v3.4.1 Special Gem Combo Safeguard: swapping any 2 specials/wildcards ALWAYS triggers an explosive Super Combo!
      if (!res.valid && isSpA && isSpB && typeof this.board.detonateSpecial === "function") {
        const spType = (cellA.wildcard || cellB.wildcard || cellA.special === "prism_core" || cellB.special === "prism_core")
          ? "prism_mega"
          : ((cellA.special === "bomb_3x3" && cellB.special === "bomb_3x3") ? "mega_nuke_5x5" : "mega_cross_3x3");
        const d1 = this.board.detonateSpecial(r1, c1);
        const d2 = this.board.detonateSpecial(r2, c2);
        if (d1 && d1.valid) {
          res = d1;
          if (d2 && d2.valid && d2.totals) {
            res.totals.clearedCount = (res.totals.clearedCount || 0) + (d2.totals.clearedCount || 0);
            res.totals.specialsTriggered = (res.totals.specialsTriggered || 1) + (d2.totals.specialsTriggered || 1);
            res.totals.maxCombo = Math.max(res.totals.maxCombo || 1, d2.totals.maxCombo || 1) + 1;
            Object.keys(d2.totals.clearedByType || {}).forEach((k) => {
              res.totals.clearedByType[k] = (res.totals.clearedByType[k] || 0) + (d2.totals.clearedByType[k] || 0);
            });
            res.boardAfter = d2.boardAfter || res.boardAfter;
          }
          res.totals.specialComboType = spType;
        }
      }
      if (!res.valid) { this._emit("invalidSwap", { r1, c1, r2, c2, reason: res.reason }); return res; }
      return this._applyMoveResult(res);
    }

    triggerSpecialTile(r, c) {
      if (this.status !== "playing") return { valid: false, reason: "not_playing" };
      const res = this.board.detonateSpecial(r, c);
      if (!res.valid) return res;
      return this._applyMoveResult(res);
    }

    useEmergencyShuffle() {
      if (this.status !== "playing" || this.emergencyShufflesLeft <= 0) return { ok: false };
      this.emergencyShufflesLeft--;
      const snap = this.board.shuffleBoard();
      this._emit("shuffled", { boardAfter: snap, state: this.getPublicState() });
      return { ok: true, boardAfter: snap };
    }

    activateSkill() {
      if (this.status !== "playing" || this.skillCharge < 100) return { ok: false };
      this.skillUsesThisRun = Number(this.skillUsesThisRun || 0) + 1;
      this.skillCubesProgress = 0;
      this.skillCubesRequired = this._calcSkillCubesRequired(this.skillUsesThisRun);
      this.skillCharge = 0;
      const p = this.persona, sp = p.skillPower || {};
      let boardUpdate = null, hint = null, blastRow = null, convertedCells = [];
      let directDmg = sp.directDmg || 0, addedSec = sp.addSec || 0, bonusScore = sp.bonusScore || 0;

      if (p.skillType === "blast_row") {
        const res = this.board.skillBlastRow();
        boardUpdate = res.boardAfter;
        blastRow = typeof res.row === "number" ? res.row : Math.floor(this.board.rows / 2);
        directDmg += (res.step.cleared.length || 6) * 8;
        if (res.extraTotals && res.extraTotals.clearedCount > 0) {
          directDmg += res.extraTotals.clearedCount * 10;
          bonusScore += res.extraTotals.clearedCount * 18;
        }
      } else if (p.skillType === "convert_swords" || p.skillType === "convert_and_dmg") {
        // v3.1.2 Fix: Now triggers for ALL 5 sword-converter heroes (Elara, Thorin, Valerian, Nyx, Musashi)!
        const res = this.board.skillConvertRandomTiles(sp.convertTo || "sword", sp.count || 4);
        boardUpdate = res.boardAfter;
        convertedCells = Array.isArray(res.converted) ? res.converted : [];
        if (res.extraTotals && res.extraTotals.clearedCount > 0) {
          directDmg += res.extraTotals.clearedCount * 12;
          bonusScore += res.extraTotals.clearedCount * 22;
        }
      } else if (p.skillType === "freeze_and_dmg" || p.skillType === "freeze_time") {
        // v3.1.2 Fix: Now triggers for ALL 4 freeze/shield heroes (Sera, Freya, Auria, Kronos) + cleanses ice/locks!
        this.freezeLeftSec = Math.max(this.freezeLeftSec, sp.freezeSec || 4.0);
        const cleanseCnt = Math.max(0, Number(sp.cleanse || 1));
        if (cleanseCnt > 0 && this.board && Array.isArray(this.board.grid)) {
          let cleaned = 0;
          for (let rr = 0; rr < this.board.rows && cleaned < cleanseCnt; rr++) {
            for (let cc = 0; cc < this.board.cols && cleaned < cleanseCnt; cc++) {
              const cObj = this.board.grid[rr] && this.board.grid[rr][cc];
              if (cObj && (cObj.locked || (cObj.ice || 0) > 0 || cObj.hidden)) {
                cObj.locked = false;
                cObj.ice = 0;
                cObj.hidden = false;
                cleaned++;
              }
            }
          }
          if (cleaned > 0) boardUpdate = this.board.getSnapshot();
        }
      } else if (p.skillType === "hint_and_time") {
        // v3.4.0: Spawn a ready Flame Bomb on the board so Kael/Darius/Orion skills create explosive tactical follow-ups!
        if (this.board && typeof this.board.spawnStartingSpecial === "function") {
          this.board.spawnStartingSpecial("bomb_3x3");
          boardUpdate = this.board.getSnapshot();
        }
        hint = this.board.findBestHint();
      }

      if (addedSec > 0 && !this.ceilingGuardianActive) this.timeLeftSec = Math.min(this.maxTimeSec, this.timeLeftSec + addedSec);
      if (bonusScore > 0) this.score += this._scaleSupremeScore(Math.max(1, Math.round((bonusScore * this.riskMultiplier * this.dynamicBoostMult * this.globalScoreBoostMult) / 12)));
      // v3.1.2: Scale skill directDmg by weapon + hero power in Extraction Mode so special attacks feel truly impactful!
      if (directDmg > 0 && this._isExtractionMode()) {
        const extSkSt = this.getExtractionCombatStats();
        const sovSkMult = (extSkSt && extSkSt.sovereignArmorActive) ? Number(extSkSt.sovereignArmorMult || 0.25) : 1.0;
        const scaledRawSk = Math.round(directDmg * 1.45 * Math.max(1.0, Number((extSkSt && extSkSt.totalDmgMult) || 1.0)));
        const minImpactFloor = Math.round((this.guardianMaxHp || 200) * (this.isBossFloor ? 0.09 : 0.20));
        const markSkMult = (this.emeraldMarkLeftSec > 0) ? 1.25 : 1.0;
        directDmg = Math.max(12, Math.round(Math.max(scaledRawSk, minImpactFloor) * markSkMult * sovSkMult));
      }
      if (directDmg > 0 && this.activeSynergies.skill) {
        directDmg = Math.round(directDmg * 1.35);
      }
      if (directDmg > 0 && this.isBossFloor && this.bossWeakness && this.bossWeakness.type === "star") {
        directDmg = Math.round(directDmg * 1.35);
      }
      if (directDmg > 0 && this.supremePhase > 0) {
        directDmg = Math.max(1, Math.round(directDmg * this.getSupremeRate()));
      }
      const supTargetSk = Number((window.ArenaGuardian38 && window.ArenaGuardian38.data && window.ArenaGuardian38.data.targetScore) || (this.mode === "record" ? this.opponentTargetScore : 0) || 0);
      let justAwakenedSk = false;
      if (!this._isExtractionMode() && this.mode !== "pvp" && this.mode !== "practice" && supTargetSk > 0 && this.supremePhase === 0 && this.score > supTargetSk) {
        this._awakenSupremeGuardian(supTargetSk);
        justAwakenedSk = true;
      }
      if (directDmg > 0 && this.matchStats) {
        this.matchStats.dmgTotal += directDmg;
        this.matchStats.dmgFromSkills += directDmg;
      }
      if (directDmg > 0 && !justAwakenedSk) {
        const skRes = this._applyDamageToGuardian(directDmg);
        if (!skRes.supremeKilled && !skRes.phaseGateClamped) {
          if (this.guardianHp <= 0) {
            if (skRes.excess > 0) this.pendingOverkillDmg += Math.round(skRes.excess * 0.30);
            this.board.clearAllTickingBombs();
          } else {
            this._checkFinisherState();
          }
        }
      }

      const payload = {
        persona: p, directDmg, addedSec, bonusScore, freezeSec: sp.freezeSec || 0, hint,
        blastRow, convertedCells,
        boardAfter: boardUpdate || this.board.getSnapshot(), state: this.getPublicState()
      };
      this._emit("skillUsed", payload);
      if (this.guardianHp <= 0 && !this.supremeAwaitingStart && this.status === "playing") this._onFloorDefeated();
      return { ok: true, ...payload };
    }

    // v92: تفعيل مهارة «كتاب المهارات السحري» المجهّزة (مرة واحدة تكتيكية في الجولة — صفر تضخيم نقاط)
    activateBookSkill() {
      if (this.status !== "playing" || !this.equippedSkillId || this.bookSkillUsed) return { ok: false };
      this.bookSkillUsed = true;
      const skId = this.equippedSkillId.toLowerCase();
      const fx = typeof this.board.bookSkillTacticalEffect === "function"
        ? this.board.bookSkillTacticalEffect(skId)
        : { clearedCount: 6, label: "📖 تفعيل مهارة الكتاب السحري!", boardAfter: this.board.getSnapshot() };

      let directDmg = 65 + Math.min(110, Number(fx.clearedCount || 0) * 10);
      if (this.supremePhase > 0) directDmg = Math.max(1, Math.round(directDmg * this.getSupremeRate()));
      else if (this._isExtractionMode()) directDmg = Math.max(4, Math.round(directDmg * this.getExtractionCombatStats().totalDmgMult));
      if (this.isBossFloor && this.bossWeakness && this.bossWeakness.type === "star") {
        directDmg = Math.round(directDmg * 1.35);
      }
      if (skId.includes("ice") || skId.includes("frost")) {
        this.freezeLeftSec = Math.max(this.freezeLeftSec, 4.0);
      }
      if (this.matchStats) {
        this.matchStats.dmgTotal += directDmg;
        this.matchStats.dmgFromSkills += directDmg;
      }
      const bkRes = this._applyDamageToGuardian(directDmg);
      if (!bkRes.supremeKilled && !bkRes.phaseGateClamped) {
        if (this.guardianHp <= 0) {
          if (bkRes.excess > 0) this.pendingOverkillDmg += Math.max(1, Math.round(bkRes.excess * 0.30));
          this.board.clearAllTickingBombs();
        } else {
          this._checkFinisherState();
        }
      }

      const payload = {
        skillId: this.equippedSkillId,
        skillName: this.equippedSkillName || fx.label,
        label: fx.label,
        vfxKind: fx.vfxKind || "cross",
        affectedCells: Array.isArray(fx.affectedCells) ? fx.affectedCells : [],
        center: fx.center || { r: Math.floor(this.board.rows / 2), c: Math.floor(this.board.cols / 2) },
        directDmg,
        boardAfter: fx.boardAfter,
        state: this.getPublicState()
      };
      this._emit("bookSkillUsed", payload);
      if (this.guardianHp <= 0 && !this.supremeAwaitingStart && this.status === "playing") this._onFloorDefeated();
      return { ok: true, ...payload };
    }

    _onFloorDefeated() {
      if (this._advancingFloor) return;
      this._advancingFloor = true;
      setTimeout(() => { this._advancingFloor = false; }, 800);
      try {
      const wasBoss = this.isBossFloor;
      this.floorsCleared++;
      this.score += this._scaleSupremeScore(Math.max(5, Math.round(((wasBoss ? 250 : 80) * this.floor * this.riskMultiplier * this.dynamicBoostMult * this.globalScoreBoostMult) / 12)));

      const supTargetFl = Number((window.ArenaGuardian38 && window.ArenaGuardian38.data && window.ArenaGuardian38.data.targetScore) || (this.mode === "record" ? this.opponentTargetScore : 0) || 0);
      if (!this._isExtractionMode() && this.mode !== "pvp" && this.mode !== "practice" && supTargetFl > 0 && this.supremePhase === 0 && this.score > supTargetFl) {
        this._awakenSupremeGuardian(supTargetFl);
        return;
      }

      if (wasBoss) {
        this.bossesDefeated++;
        if (this.mode !== "practice") {
          const qRes = updateDailyQuests({ bosses: 1 });
          if (qRes.newlyCompleted.length) this._emit("questDone", qRes.newlyCompleted);
        }
        this.bankedSafeScore = this.score;
        this.status = "boss_decision";
        this.stopTimer();
        this._emit("bossDecision", {
          defeatedFloor: this.floor,
          bossName: this.bossTheme?.name || "زعيم البرج",
          safeScore: this.bankedSafeScore,
          nextMultiplier: Number((this.riskMultiplier + 0.25).toFixed(2)),
          perks: ROGUELIKE_PERKS.map((pk) => {
            const cnt = Number((this.perkCounts && this.perkCounts[pk.id]) || 0);
            const syn = SYNERGY_DEFS_88[pk.id];
            return {
              ...pk,
              stackCount: cnt,
              willTriggerSynergy: cnt === 1,
              synergyTitle: syn ? syn.title : "",
              synergyDesc: syn ? syn.desc : ""
            };
          }),
          state: this.getPublicState()
        });
        return;
      }
      this._advanceToNextFloor(false);
      } finally {
        this._advancingFloor = false;
      }
    }

    continueClimbing(selectedPerkId = null, replaceSlotIndex = -1) {
      if (this.status !== "boss_decision") return false;
      if (selectedPerkId && /^bless_(off|tmp|srv|grd)_0[1-6]$/.test(String(selectedPerkId))) {
        if (!Array.isArray(this.activeBlessings)) this.activeBlessings = [];
        const MAX_BLESSINGS = 3;
        if (this.activeBlessings.length < MAX_BLESSINGS) {
          this.activeBlessings.push(String(selectedPerkId));
        } else if (Number.isInteger(replaceSlotIndex) && replaceSlotIndex >= 0 && replaceSlotIndex < MAX_BLESSINGS) {
          this.activeBlessings[replaceSlotIndex] = String(selectedPerkId);
        }
        if (selectedPerkId === "bless_srv_05") {
          this.emergencyShufflesLeft = Math.min(5, Number(this.emergencyShufflesLeft || 0) + 1);
        }
      }
      if (selectedPerkId && this.perkCounts[selectedPerkId] !== undefined) {
        this.perkCounts[selectedPerkId]++;
      }
      if (selectedPerkId === "perk_sword") this.perks.swordBonus += 0.20;
      if (selectedPerkId === "perk_clock") this.perks.clockBonus += 1.2;
      if (selectedPerkId === "perk_skill") this.perks.skillBonus += 0.25;

      // v88: تفعيل «تآزر البركات الذهبي» تلقائياً عند اختيار بركتين من نفس النوع!
      let unlockedSynergy = null;
      if (selectedPerkId === "perk_sword" && this.perkCounts.perk_sword === 2 && !this.activeSynergies.sword) {
        this.activeSynergies.sword = true;
        this.perks.swordBonus += 0.25;
        unlockedSynergy = SYNERGY_DEFS_88.perk_sword;
      } else if (selectedPerkId === "perk_clock" && this.perkCounts.perk_clock === 2 && !this.activeSynergies.clock) {
        this.activeSynergies.clock = true;
        this.perks.clockBonus += 0.8;
        unlockedSynergy = SYNERGY_DEFS_88.perk_clock;
      } else if (selectedPerkId === "perk_skill" && this.perkCounts.perk_skill === 2 && !this.activeSynergies.skill) {
        this.activeSynergies.skill = true;
        this.perks.skillBonus += 0.20;
        unlockedSynergy = SYNERGY_DEFS_88.perk_skill;
      }
      if (unlockedSynergy) {
        this._emit("synergyUnlocked", { synergy: unlockedSynergy, state: this.getPublicState() });
      }

      this.riskMultiplier = Number((this.riskMultiplier + 0.25).toFixed(2));
      this.status = "playing";
      this._startTimer();

      this._advanceToNextFloor(true);
      return true;
    }

    retreatSafely() {
      if (this.status !== "boss_decision" && this.status !== "playing" && this.status !== "paused" && this.status !== "cinematic_pause") return false;
      this._finishGame("safe_retreat");
      return true;
    }

    _advanceToNextFloor(afterBoss) {
      this.floor++;
      this.isBossFloor = this.floor % 5 === 0;
      this.bossAttackCooldownSec = this.bossAttackMaxSec;
      this.bossTheme = this._resolveActiveFloorTheme(this.floor);

      // معدّل الطابق كل طابقين
      this.floorModifier = this.floor % 2 === 0
        ? FLOOR_MODIFIERS[(Math.floor(this.floor / 2) - 1) % FLOOR_MODIFIERS.length]
        : null;
      this.miniObjective = this._makeMiniObjective(this.floor);

      // Phase 21: Progressive pacing so early floors stay clean and welcoming
      if (this.floor >= 7 && this.floor % 4 === 3) this.board.applyFloorMask("corners");
      else if (this.floor >= 9 && this.floor % 4 === 1 && !this.isBossFloor) this.board.applyFloorMask("center");
      else this.board.applyFloorMask("none");

      this.finisherReady = false;
      this.bossWeakness = this._pickBossWeakness(this.floor, this.bossTheme);
      this.guardianMaxHp = this._calcFloorHp(this.floor);
      this.guardianHp = this.guardianMaxHp;

      // v87.1: تطبيق 30% من الضرر الفائض كضربة افتتاحية ضد حارس الطابق التالي (بحد أقصى 45% من صحته)
      let overkillDmg = 0;
      if (this.pendingOverkillDmg > 0) {
        const cap = Math.floor(this.guardianMaxHp * 0.45);
        overkillDmg = Math.min(cap, this.pendingOverkillDmg);
        this.pendingOverkillDmg = 0;
        if (overkillDmg > 0) {
          this.guardianHp = Math.max(1, this.guardianHp - overkillDmg);
        }
      }

      const bModAdv = this.getCappedBlessingModifiers();
      const isExtAdv = this._isExtractionMode();
      const baseRefill = isExtAdv
        ? (afterBoss ? (this.floor >= 451 ? 3.8 : 4.5) : (this.floor <= 5 ? 3.5 : (this.floor <= 10 ? 2.4 : (this.floor >= 451 ? 1.2 : 1.6))))
        : (afterBoss ? 18 : (this.floor <= 3 ? 11 : 9));
      if (isExtAdv) {
        const extAdvSt = this.getExtractionCombatStats();
        const isCentOrSum = (this.floor >= 100 && this.floor % 100 === 0) || this.floor >= 451;
        const baseBossMax = isCentOrSum
          ? (extAdvSt.isTowerFive ? 6.5 : 7.5)
          : (this.floor >= 50 ? (extAdvSt.isTowerFive ? 8.0 : 9.5) : (extAdvSt.isTowerFive ? 8.5 : 11.0));
        this.bossAttackMaxSec = Number((baseBossMax + (extAdvSt.heroBossDelaySec || 0)).toFixed(1));
        this.bossAttackCooldownSec = this.bossAttackMaxSec;
        this._summitRageTriggered = false;
        if (this.floor >= 451 && !this._finalFiftyNotified) {
          this._finalFiftyNotified = true;
          this._emit("finalFiftyEntered", { floor: this.floor, state: this.getPublicState() });
        }
      }
      const heroFlTime = isExtAdv ? (this.getExtractionCombatStats().heroFloorTimeBonus || 0) : 0;
      const timeRefill = Number((baseRefill + heroFlTime + Math.min(15, Number(bModAdv.floorTimeBonusSec || 0))).toFixed(1));
      this.timeLeftSec = Math.min(this.maxTimeSec, this.timeLeftSec + timeRefill);
      if (this.isTurnBased) {
        const moveRefill = afterBoss ? (this.floor >= 451 ? 4 : 5) : (this.floor >= 451 ? 2 : 3);
        const blessExtraM = Math.min(2, Math.floor(Number(bModAdv.floorTimeBonusSec || 0) / 4));
        this.movesLeft = Math.min(this.maxMoves, Number(this.movesLeft || 0) + moveRefill + blessExtraM);
        const isCentOrSum400 = (this.floor >= 100 && this.floor % 100 === 0) || this.floor >= 451;
        this.bossAttackMaxMoves = isCentOrSum400 ? 2 : 3;
        this.bossAttackMovesLeft = this.bossAttackMaxMoves;
        this.emeraldMarkTurns = 0;
        this.weakCols = this._rollWeaknessCols(this.floor, this.isBossFloor);
      }
      if (this.matchStats) this.matchStats.timeFromFloors += timeRefill;
      if (bModAdv.bossDelaySec > 0) {
        this.bossAttackCooldownSec = this.bossAttackMaxSec + bModAdv.bossDelaySec;
      }
      if (this.activeSynergies.clock || bModAdv.floorFreezeSec > 0) {
        this.freezeLeftSec = Math.max(this.freezeLeftSec, this.activeSynergies.clock ? 3.0 : 0, Number(bModAdv.floorFreezeSec || 0));
      }
      if (this.activeSynergies.skill || bModAdv.startSkillCharge > 0) {
        this.skillCharge = Math.min(100, Math.max(this.skillCharge, this.activeSynergies.skill ? 35 : 0, Number(bModAdv.startSkillCharge || 0)));
      }

      if (this.floor >= 4 && this.floor % 3 === 0) this.board.spawnGoldenProductTile();
      const heroHazRes = isExtAdv ? (this.getExtractionCombatStats().heroHazardResistPct || 0) : 0;
      const armorResistedIce = heroHazRes > 0 && Math.random() < heroHazRes;
      if (armorResistedIce && this.floor >= 6 && !this.isBossFloor) {
        this._emit("blessingTriggered", { label: "🛡️ درع البطل صدّ تجميد الطابق!", state: this.getPublicState() });
      } else if (isExtAdv && this.floor >= 6 && this.floor < 11 && !this.isBossFloor) {
        this.board.applyIceObstacles(1, 1);
      } else if (this.floor >= 11 && !this.isBossFloor) {
        this.board.applyIceObstacles(Math.min(4, 1 + Math.floor((this.floor - 11) / 3)), 2);
      }

      let bossLocks = [];
      let tickingBombsPlanted = 0;
      this.board.clearAllTickingBombs();
      if (this.isBossFloor) {
        let lockCount = this.floor <= 5 ? 1 : Math.min(4, 2 + Math.floor(this.floor / 6));
        if (heroHazRes > 0 && lockCount > 0 && Math.random() < heroHazRes) {
          lockCount = Math.max(0, lockCount - 1);
          this._emit("blessingTriggered", { label: "🛡️ درع البطل قلّص أقفال الزعيم!", state: this.getPublicState() });
        }
        bossLocks = lockCount > 0 ? this.board.applyBossLocks(lockCount) : [];
        if (this.floor >= 10) this.board.spawnChainBarrel();
        // v2.8.4: قنبلتان في زعيم ط10+ في وضع الاستخراج (وقنبلة واحدة في ط5)
        const bCnt = (isExtAdv ? this.floor >= 10 : this.floor >= 15) ? 2 : 1;
        for (let bi = 0; bi < bCnt; bi++) {
          if (this.board.spawnTickingBomb(4)) tickingBombsPlanted++;
        }
      }

      // v100 fix: فحص تصفية نهائي بعد توزيع الجليد والأقفال والصخور لمنع بقاء 3+ أحجار متطابقة جامدة في الطابق 12+
      if (this.board.findMatchGroups().length > 0) {
        this.board.resolvePendingMatches();
      }
      if (!this.board.hasValidMoves()) {
        this.board.shuffleBoard();
      }

      this._emit("floorCleared", {
        newFloor: this.floor, isBossFloor: this.isBossFloor, bossTheme: this.bossTheme,
        bossWeakness: this.bossWeakness, overkillDmg, tickingBombsPlanted,
        timeRefill, bossLocks, floorModifier: this.floorModifier,
        boardAfter: this.board.getSnapshot(), state: this.getPublicState()
      });
      if (this.towerBossProfile && this.isBossFloor) {
        setTimeout(() => {
          if (this.status === "playing" && this.guardianHp > 0) {
            this._triggerTowerSupremeBossAbility();
          }
        }, 450);
      }
    }

    _finishGame(reason) {
      this.stopTimer();
      this.status = "ended";
      this.endReason = reason;
      let finalScore = this.score;
      // v104: بمجرد إيقاظ الحارس المطلق أو هزيمته تُحفظ 100% من نقاط اللاعب بلا أي خصم 25%!
      if (reason === "timeout" && this.supremePhase === 0 && !this.supremeVictory && this.bankedSafeScore > 0 && this.score > this.bankedSafeScore) {
        const retainRatio = Math.min(0.95, 0.75 + this._effPassive("safeRetainBonus", 0));
        finalScore = Math.round(this.bankedSafeScore + (this.score - this.bankedSafeScore) * retainRatio);
      }
      this.score = finalScore;
      const summary = this.getSubmissionPayload();
      this._emit("gameOver", summary);
      return summary;
    }

    getPublicState() {
      return {
        status: this.status, mode: this.mode, floor: this.floor, isBossFloor: this.isBossFloor,
        bossTheme: this.bossTheme, guardianHp: this.guardianHp, guardianMaxHp: this.guardianMaxHp,
        timeLeftSec: Number(this.timeLeftSec.toFixed(1)), maxTimeSec: this.maxTimeSec,
        freezeLeftSec: Number(this.freezeLeftSec.toFixed(1)),
        isTurnBased: Boolean(this.isTurnBased),
        movesLeft: Number(this.movesLeft || 0),
        maxMoves: Number(this.maxMoves || 22),
        bossAttackMovesLeft: Number(this.bossAttackMovesLeft || 3),
        bossAttackMaxMoves: Number(this.bossAttackMaxMoves || 3),
        emeraldMarkTurns: Number(this.emeraldMarkTurns || 0),
        weakCols: Array.isArray(this.weakCols) ? [...this.weakCols] : [],
        squadHeroes: Array.isArray(this.squadHeroes) ? this.squadHeroes.map((h) => ({ ...h })) : [],
        overforgeLeftSec: Number((this.overforgeLeftSec || 0).toFixed(1)),
        emeraldMarkLeftSec: Number((this.emeraldMarkLeftSec || 0).toFixed(1)),
        clockSlowLeftSec: Number((this.clockSlowLeftSec || 0).toFixed(1)),
        clutchSlowLeftSec: Number((this.clutchSlowLeftSec || 0).toFixed(1)),
        goldenSurgeLeftSec: Number((this.goldenSurgeLeftSec || 0).toFixed(1)), feverLeftSec: Number(this.feverLeftSec.toFixed(1)),
        feverTier: this.feverTier, bossAttackCooldownSec: Number(this.bossAttackCooldownSec.toFixed(1)),
        bossAttackMaxSec: this.bossAttackMaxSec, floorModifier: this.floorModifier,
        miniObjective: this.miniObjective, score: this.score, bankedSafeScore: this.bankedSafeScore,
        sovereignArmor: this._isExtractionMode() ? (() => { const s = this.getExtractionCombatStats(); return s.sovereignArmorActive ? { req: s.reqWeaponLvl, cur: s.effUpLvl, penPct: Math.round((1 - s.sovereignArmorMult) * 100) } : null; })() : null,
        riskMultiplier: this.riskMultiplier, skillCharge: this.skillCharge, skillCubesProgress: this.skillCubesProgress || 0, skillCubesRequired: this.skillCubesRequired || 30, skillUsesThisRun: this.skillUsesThisRun || 0, persona: this.persona,
        maxCombo: this.maxCombo, totalMoves: this.totalMoves, floorsCleared: this.floorsCleared,
        bossesDefeated: this.bossesDefeated, emergencyShufflesLeft: this.emergencyShufflesLeft,
        activeItem: this.activeItem, opponentTargetScore: this.opponentTargetScore,
        bossWeakness: this.bossWeakness, finisherReady: this.finisherReady,
        graceActive: this.graceActive, pendingOverkillDmg: this.pendingOverkillDmg,
        activeSynergies: { ...this.activeSynergies }, perkCounts: { ...this.perkCounts }, activeBlessings: [...(this.activeBlessings || [])],
        equippedSkillId: this.equippedSkillId,
        equippedSkillName: this.equippedSkillName,
        bookSkillUsed: this.bookSkillUsed,
        globalRecordScore: this.globalRecordScore,
        supremePhase: this.supremePhase,
        supremeAwaitingStart: this.supremeAwaitingStart,
        supremeRatePct: Math.round(this.getSupremeRate() * 100),
        supremeGuardianInfo: this.supremeGuardianInfo,
        supremeConfig: this.supremeConfig,
        supremeRageThresholdHp: this.supremeRageThresholdHp,
        supremeVictory: this.supremeVictory,
        globalScoreBoostPct: this.globalScoreBoostPct
      };
    }

    getSubmissionPayload() {
      const syms = [];
      if (this.activeSynergies.sword) syms.push(SYNERGY_DEFS_88.perk_sword.title);
      if (this.activeSynergies.clock) syms.push(SYNERGY_DEFS_88.perk_clock.title);
      if (this.activeSynergies.skill) syms.push(SYNERGY_DEFS_88.perk_skill.title);
      return {
        gameId: "tower_match", sessionId: this.sessionId, mode: this.mode, seed: this.seed,
        personaId: this.personaId, score: this.score, floorsCleared: this.floorsCleared,
        highestFloor: this.floor, bossesDefeated: this.bossesDefeated, totalMoves: this.totalMoves,
        maxCombo: this.maxCombo, specialsDetonated: this.specialsDetonated || 0, supremeDefeatedCount: this.supremeDefeatedCount || 0, supremeVictory: Boolean(this.supremeVictory), bombsDefused: Number(this.matchStats?.bombsDefused || 0), durationMs: this.elapsedMs, endReason: this.endReason,
        breakdown: {
          tilesByType: { ...(this.matchStats?.tilesByType || {}) },
          dmgFromSwords: Number(this.matchStats?.dmgFromSwords || 0),
          dmgFromSkills: Number(this.matchStats?.dmgFromSkills || 0),
          dmgFromSpecials: Number(this.matchStats?.dmgFromSpecials || 0),
          dmgTotal: Number(this.matchStats?.dmgTotal || 0),
          timeFromClocks: Number((this.matchStats?.timeFromClocks || 0).toFixed(1)),
          timeFromCombos: Number((this.matchStats?.timeFromCombos || 0).toFixed(1)),
          timeFromFloors: Number((this.matchStats?.timeFromFloors || 0).toFixed(1)),
          timeFromFinishers: Number((this.matchStats?.timeFromFinishers || 0).toFixed(1)),
          goldenCollected: Number(this.matchStats?.goldenCollected || 0),
          chestsOpened: Number(this.matchStats?.chestsOpened || 0),
          finishersUsed: Number(this.matchStats?.finishersUsed || 0),
          bombsDefused: Number(this.matchStats?.bombsDefused || 0),
          activeSynergies: syms
        }
      };
    }

    destroy() { this.stopTimer(); this.listeners = {}; }
  }

  window.MoaathTowerEngine = { version: "4.3", PERSONA_SKILLS, loadDailyQuests, TowerEngine };
})();