/**
 * Anvil Towers (أبراج السندان) — Authoritative Economy & Catalog Spec
 * Version: 2.5.0 (Phase 1 — Constitution v3.2 + Addendum v3.2.1 Syria Pricing)
 * Single source of truth for Cloudflare Forge Worker & Admin LiveOps.
 */

const ForgeCatalog = (function () {
  "use strict";

  const CATALOG_VERSION = "4.2.0";

  const AVAILABILITY_STATES = Object.freeze({
    AVAILABLE: "available",
    COMING_SOON: "coming_soon",
    DISABLED: "disabled"
  });

  const ITEM_QUALITIES = Object.freeze({
    STANDARD: "standard",
    P2P_ONLY: "p2p_only",
    LOW_GRADE: "low_grade"
  });

  const RARITY_ORDER = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];

  const RARITY_META = Object.freeze({
    common:    { ar: "عادي",     color: "#94a3b8", bg: "rgba(148,163,184,0.16)", substatsCount: 0, rollCount: 0, dismantlePct: 0.30, dismantleRatio: 0.30 },
    uncommon:  { ar: "جيد",      color: "#4ade80", bg: "rgba(74,222,128,0.16)",  substatsCount: 1, rollCount: 1, dismantlePct: 0.35, dismantleRatio: 0.35 },
    rare:      { ar: "نادر",     color: "#38bdf8", bg: "rgba(56,189,248,0.18)",  substatsCount: 2, rollCount: 2, dismantlePct: 0.35, dismantleRatio: 0.35 },
    epic:      { ar: "ملحمي",    color: "#c084fc", bg: "rgba(192,132,252,0.18)", substatsCount: 3, rollCount: 3, dismantlePct: 0.40, dismantleRatio: 0.40 },
    legendary: { ar: "أسطوري",   color: "#facc15", bg: "rgba(250,204,21,0.20)",  substatsCount: 4, rollCount: 4, dismantlePct: 0.40, dismantleRatio: 0.40 },
    mythic:    { ar: "خارق",     color: "#fb7185", bg: "rgba(251,113,133,0.22)", substatsCount: 4, rollCount: 4, dismantlePct: 0.40, dismantleRatio: 0.40 }
  });

  const ELEMENTS = Object.freeze({
    none:      { ar: "محايد",  icon: "⚔️", color: "#cbd5e1" },
    fire:      { ar: "نار",    icon: "🔥", color: "#f97316" },
    ice:       { ar: "جليد",   icon: "❄️", color: "#38bdf8" },
    frost:     { ar: "جليد",   icon: "❄️", color: "#38bdf8" },
    lightning: { ar: "برق",    icon: "⚡", color: "#facc15" },
    poison:    { ar: "سم",     icon: "☠️", color: "#a3e635" },
    earth:     { ar: "أرض",    icon: "🪨", color: "#d97706" },
    wind:      { ar: "رياح",   icon: "🌪️", color: "#2dd4bf" },
    water:     { ar: "ماء",    icon: "🌊", color: "#3b82f6" },
    nature:    { ar: "طبيعة",  icon: "🌿", color: "#22c55e" },
    light:     { ar: "ضوء",    icon: "☀️", color: "#fde047" },
    shadow:    { ar: "ظل",     icon: "🌑", color: "#a855f7" },
    void:      { ar: "فراغ",   icon: "🌑", color: "#a855f7" },
    chrono:    { ar: "زمن",    icon: "⏳", color: "#22d3ee" }
  });

  const ELEMENT_ADVANTAGE = Object.freeze({
    fire:      ["ice", "frost", "nature", "poison"],
    ice:       ["wind", "earth", "fire"],
    frost:     ["wind", "earth", "fire"],
    lightning: ["water", "wind", "ice", "frost"],
    poison:    ["nature", "water", "earth"],
    earth:     ["lightning", "fire"],
    wind:      ["poison", "earth"],
    water:     ["fire", "earth"],
    nature:    ["water", "earth", "lightning"],
    light:     ["void", "shadow", "poison"],
    shadow:    ["light", "chrono"],
    void:      ["light", "fire", "ice", "nature"],
    chrono:    ["void", "shadow", "lightning"]
  });

  // Constitution v3.2 + Addendum v3.2.1 Economy Rules (100 Anvil Ingots = $1.00 USD)
  const ECONOMY_RULES = Object.freeze({
    ingotsPerUsd: 100,
    lootPoolWindowHours: 6,
    // v3.0.0 Unified Split: 75% Same Tower Pool | 8% Tower 5 Treasury | 7% Stabilization Reserve | 10% Platform
    lootPoolInjectionRate: 0.75,
    lootPoolMaxAdminRate: 0.75,
    fourLegendsPoolRate: 0.08,
    stabilizationReserveRate: 0.07,
    platformSecuredMargin: 0.10,
    lootPoolSteadyShareOfEntry: 0.5625,
    lootPoolJackpotShareOfEntry: 0.1875,
    // 80% of Legendary Blacksmith (Goron) net profit split equally across all 5 towers (16% each!)
    blacksmithTowersShareRate: 0.80,
    blacksmithPlatformRate: 0.12,
    blacksmithReserveRate: 0.08,
    maxSingleRunPoolDrawPct: 0.20, // Strictly < 20% of LIVE remaining tower pool per draw
    liveDynamicPool20Cap: true,    // v3.2.0: Re-evaluated atomically inside fbTransaction against live remaining pool
    maxActiveBlessings: 3,         // v3.2.0: Hard cap of 3 active blessings per run (replace-only after 3)

    // Net Profit Split (Zero-Drain Rule #2): 100% principal cash + 80% cash / 20% Embers on net profit
    netProfitCashShare: 0.80,
    netProfitEmbersShare: 0.20,
    voluntaryEmbersBonusRate: 0.20, // 1 Ingot -> 1.20 Forge Embers

    // Disconnect Recovery Policy (v3.2.1)
    disconnectRecoveryWindowSec: 90,
    maxDisconnectAlertsPerDay: 3,

    blacksmithBuyRate: 1.00,
    blacksmithRejectsLowGrade: true,
    blacksmithSellMarkup: 0.20,

    // P2P Market (v3.2 Section 2.3): Standard 5% (3% platform + 2% reserve), Anvil Pass 3% (1% platform + 2% reserve)
    marketListingFeeRate: 0,
    marketSaleTaxRate: 0.05,
    marketPassSaleTaxRate: 0.03,
    marketReserveTaxShare: 0.02,
    marketMaterialMinFactor: 1.10,
    marketWeaponMinFactor: 0.70,
    marketMaxFactor: 2.50,
    maxDismantleRatio: 0.40,

    minSellerLevel: 5,
    minAccountAgeDays: 2,
    escrowHoldHours: 48,
    minWithdrawBalance: 100, // $1.00 USD = 100 Anvil Ingots
    maxUpgradeLevel: 11,     // +1..+10 and 11 (+SS with Maker Seal)
    maxActiveToolSlots: 3,
    minSecondsPer5Floors: 20,

    // v3.0.0: Eternal durability + 75% repeat refund + 3x max new-floor cap + highest-10 resume + Tower Thrones (1% midnight)
    durabilityDisabled: true,
    warpScrollRemoved: true,
    resumeOffsetFloors: 10,            // Start from max(1, highest - 10)
    repeatFloorRefundRate: 0.75,       // 75% balanced pool-neutral recovery on repeated floors
    maxRunEntryMultipleCap: 3.0,       // Max 3x entryFee on new floors (stepped 1.20 / 1.75 / 2.35 / 3.00)
    overflowDropRetentionRate: 0.40,   // Single -60% reduction (exact 40% retention) + Hero XP
    throneDailyPayoutRate: 0.01,       // 1% of tower pool at 12:00 AM midnight to Throne King
    throneMinPoolIngots: 100,          // Minimum pool required for midnight 1% payout
    throneActiveDaysLimit: 7,          // King must be active within last 7 days
    heroRevenueSplit: { platform: 0.75, reserve: 0.15, legends: 0.10 },
    repairEmbersCost: 0,
    repairDurabilityGain: 100,
    lowDurabilityThreshold: 0,
    lowDurabilityPenaltyPct: 0,

    durabilityLossPer5Floors: {
      bronze:       { success: 0, failExtra: 0 },
      silver:       { success: 0, failExtra: 0 },
      gold:         { success: 0, failExtra: 0 },
      eclipse:      { success: 0, failExtra: 0 },
      four_legends: { success: 0, failExtra: 0 }
    }
  });

  const LEGENDARY_BLACKSMITH = Object.freeze({
    id: "npc_legendary_blacksmith",
    nameAr: "غورون — الحداد الأخير",
    titleAr: "مغامر سابق — تصنيف +SS",
    rank: "+SS",
    icon: "assets/forge/goron_blacksmith_stage.webp",
    buyRate: 1.00,
    sellMarkup: 0.20,
    lowGradeRejectionQuoteAr: "هذه خامات استكشاف هشة لا تتحمل نار سندان الأساطير! استخدمها في ورشتك أو بلغ الطابق 10 واستخرجها يدوياً بهاتف موثّق لتتحول إلى معدن أصلي قابل للتداول.",
    secretGuardQuoteAr: "أسرار المطرقة وقوانين الأبراج الخفية لا تُقال بالكلام يا بني، اصعد للقمة واكتشفها بمهارتك!",
    quickPromptsAr: [
      "ما قصة انكسار السندان الأول والأبراج الخمسة؟",
      "كيف أصنع أسلحتك النادرة الـ 10 بجمر السندان؟",
      "ما شرط الصهر لتطوير السلاح فوق +7 وحتى +SS؟",
      "كيف أستفيد من الاستكشاف المجاني في البرج الأول؟",
      "كيف أصل إلى الطابق 500 في البرج الخامس؟"
    ],
    aiSafetyRules: Object.freeze({
      allowGameLore: true,
      allowPublicMechanics: true,
      forbidDropFormulaLeak: true,
      forbidServerSecrets: true,
      requireAdminApprovalForNewMemory: true
    })
  });

  const MILESTONE_CHECKPOINTS = Object.freeze([25, 50, 75, 100, 150, 200, 250, 300, 350, 400, 450]);
  const CENTURY_WARP_FLOORS = Object.freeze([100, 200, 300, 400]);

  const TOWER_DIFFICULTY_BANDS = Object.freeze([
    { id: "foundation",       ar: "شريحة العمق 1 (ط1–100)",   minFloor: 1,   maxFloor: 100, hpGrowthPerFloor: 1.08, maxActiveBombs: 1, durabilityMultiplier: 1.0,  timerPenaltyPct: 0,  bossElementShift: false, bossRegenPct: 0, checkpointStep: 25 },
    { id: "elite",            ar: "شريحة العمق 2 (ط101–250)", minFloor: 101, maxFloor: 250, hpGrowthPerFloor: 1.12, maxActiveBombs: 2, durabilityMultiplier: 1.25, timerPenaltyPct: 0,  bossElementShift: false, bossRegenPct: 0, checkpointStep: 50 },
    { id: "brutal",           ar: "شريحة العمق 3 (ط251–400)", minFloor: 251, maxFloor: 400, hpGrowthPerFloor: 1.15, maxActiveBombs: 2, durabilityMultiplier: 1.5,  timerPenaltyPct: 10, bossElementShift: true,  bossRegenPct: 0, checkpointStep: 50 },
    { id: "legends_gauntlet", ar: "شريحة العمق 4 (ط401–499)", minFloor: 401, maxFloor: 499, hpGrowthPerFloor: 1.18, maxActiveBombs: 3, durabilityMultiplier: 1.75, timerPenaltyPct: 20, bossElementShift: true,  bossRegenPct: 5, checkpointStep: 0 },
    { id: "summit_500",       ar: "حارس القمة الأسطوري ط500", minFloor: 500, maxFloor: 500, hpGrowthPerFloor: 1.22, maxActiveBombs: 3, durabilityMultiplier: 2.0,  timerPenaltyPct: 25, bossElementShift: true,  bossRegenPct: 5, bossPhases: 2, checkpointStep: 0 }
  ]);

  // 5 Independent Towers (1..500 each) — Constitution v3.2 Section 2.2 + Addendum v3.2.1
  const TOWERS = Object.freeze({
    tower_flame_ash: {
      id: "tower_flame_ash",
      topRareMats: ["mat_boss_shard", "mat_volcanic_ash"],
      throneNameAr: "عرش الرماد والحديد",
      throneTitleAr: "👑 ملك الرماد",
      tier: 1,
      ar: "برج الرماد والحديد",
      type: "elemental",
      gateId: "bronze",
      maxFloor: 500,
      entryFee: 5,
      exploreMode: "free",
      exploreCostEmbers: 0,
      exploreDailyLimit: 3,
      exploreTradableFloor: 10,
      unlockReq: null,
      durabilityLoss: 6,
      gateMultMin: 1.15,
      gateMultMax: 2.00,
      bossElements: ["fire", "earth"],
      weakToElements: ["water", "ice"],
      summitBlueprintId: "bp_mythic_inferno",
      summitWeaponId: "wpn_mythic_inferno",
      defaultPoolInjectionRate: 0.75,
      stabilizationRate: 0.08,
      fourLegendsRate: 0.05,
      allowMythicWeapons: true,
      defaultStatus: "available",
      defaultSeasonTag: "مفتوح فوراً (ط1–500)"
    },
    tower_frost_storm: {
      id: "tower_frost_storm",
      topRareMats: ["mat_protect_stone", "mat_energy_core"],
      throneNameAr: "عرش الصقيع الساكن",
      throneTitleAr: "👑 ملك الصقيع",
      tier: 2,
      ar: "برج الصقيع الساكن",
      type: "elemental",
      gateId: "silver",
      maxFloor: 500,
      entryFee: 15,
      exploreMode: "embers",
      exploreCostEmbers: 20,
      exploreDailyLimit: 2,
      exploreTradableFloor: 15,
      unlockReq: { towerId: "tower_flame_ash", floor: 25 },
      durabilityLoss: 9,
      gateMultMin: 1.25,
      gateMultMax: 2.30,
      bossElements: ["ice", "water"],
      weakToElements: ["fire", "earth"],
      summitBlueprintId: "bp_mythic_tempest",
      summitWeaponId: "wpn_mythic_tempest",
      defaultPoolInjectionRate: 0.75,
      stabilizationRate: 0.08,
      fourLegendsRate: 0.05,
      allowMythicWeapons: true,
      defaultStatus: "available",
      defaultSeasonTag: "فتح: ط25 بالبرج 1"
    },
    tower_roots_venom: {
      id: "tower_roots_venom",
      topRareMats: ["mat_goron_blueprint", "mat_blueprint"],
      throneNameAr: "عرش العاصفة المسنّنة",
      throneTitleAr: "👑 ملك العاصفة",
      tier: 3,
      ar: "برج العاصفة المسنّنة",
      type: "elemental",
      gateId: "gold",
      maxFloor: 500,
      entryFee: 40,
      exploreMode: "cash_only",
      exploreCostEmbers: 0,
      exploreDailyLimit: 0,
      exploreTradableFloor: 0,
      unlockReq: { towerId: "tower_frost_storm", floor: 50 },
      durabilityLoss: 12,
      gateMultMin: 1.35,
      gateMultMax: 2.60,
      bossElements: ["lightning", "chrono"],
      weakToElements: ["earth", "nature"],
      summitBlueprintId: "bp_mythic_plague",
      summitWeaponId: "wpn_mythic_plague",
      defaultPoolInjectionRate: 0.75,
      stabilizationRate: 0.08,
      fourLegendsRate: 0.05,
      allowMythicWeapons: true,
      defaultStatus: "available",
      defaultSeasonTag: "فتح: ط50 بالبرج 2"
    },
    tower_dawn_eclipse: {
      id: "tower_dawn_eclipse",
      topRareMats: ["mat_goron_blueprint", "mat_blank_rune"],
      throneNameAr: "عرش السموم والكسوف",
      throneTitleAr: "👑 ملك الكسوف",
      tier: 4,
      ar: "برج السموم والكسوف",
      type: "elemental",
      gateId: "eclipse",
      maxFloor: 500,
      entryFee: 100,
      exploreMode: "cash_only",
      exploreCostEmbers: 0,
      exploreDailyLimit: 0,
      exploreTradableFloor: 0,
      unlockReq: { towerId: "tower_roots_venom", floor: 75 },
      durabilityLoss: 15,
      gateMultMin: 1.45,
      gateMultMax: 3.00,
      bossElements: ["poison", "void"],
      weakToElements: ["light", "fire"],
      summitBlueprintId: "bp_mythic_eclipse",
      summitWeaponId: "wpn_mythic_eclipse",
      defaultPoolInjectionRate: 0.75,
      stabilizationRate: 0.08,
      fourLegendsRate: 0.05,
      allowMythicWeapons: true,
      defaultStatus: "available",
      defaultSeasonTag: "فتح: ط75 بالبرج 3"
    },
    tower_four_legends: {
      id: "tower_four_legends",
      topRareMats: ["mat_guardian_heart", "mat_anvil_essence"],
      throneNameAr: "عرش السندان المطلق",
      throneTitleAr: "👑 إمبراطور السندان",
      tier: 5,
      ar: "برج السندان المطلق",
      type: "four_legends",
      gateId: "four_legends",
      maxFloor: 500,
      entryFee: 250,
      exploreMode: "cash_only",
      exploreCostEmbers: 0,
      exploreDailyLimit: 0,
      exploreTradableFloor: 0,
      unlockReq: { towerId: "tower_dawn_eclipse", floor: 100 },
      durabilityLoss: 18,
      gateMultMin: 1.60,
      gateMultMax: 3.60,
      bossElements: ["fire", "ice", "lightning", "void", "light"],
      weakToElements: ["light", "void"],
      fundedByOtherTowersRate: 0.05,
      allowMythicWeapons: true,
      requiresMythicWeaponOrPass: false,
      defaultStatus: "available",
      defaultSeasonTag: "فتح: ط100 بالبرج 4"
    }
  });

  // Constitution v3.2 Section 2.4 — Syria Reduced Upgrade & Smelt Table (+1..+10 and 11 = +SS)
  const UPGRADE_TABLE = Object.freeze({
    1:  { label: "+1",  baseSuccess: 100, pityGuarantee: 0, failDrop: 0, durabilityPenalty: 0,  pityGain: 10, costEmbers: 15,   costGold: 15,   smeltCount: 0, smeltMinUpgrade: 0, mats: { mat_steel: 2 } },
    2:  { label: "+2",  baseSuccess: 100, pityGuarantee: 0, failDrop: 0, durabilityPenalty: 0,  pityGain: 10, costEmbers: 25,   costGold: 25,   smeltCount: 0, smeltMinUpgrade: 0, mats: { mat_steel: 4 } },
    3:  { label: "+3",  baseSuccess: 100, pityGuarantee: 0, failDrop: 0, durabilityPenalty: 0,  pityGain: 10, costEmbers: 40,   costGold: 40,   smeltCount: 0, smeltMinUpgrade: 0, mats: { mat_steel: 6 } },
    4:  { label: "+4",  baseSuccess: 75,  pityGuarantee: 4, failDrop: 0, durabilityPenalty: 0,  pityGain: 8,  costEmbers: 60,   costGold: 60,   smeltCount: 0, smeltMinUpgrade: 0, mats: { mat_steel: 8,  mat_energy_core: 1 } },
    5:  { label: "+5",  baseSuccess: 65,  pityGuarantee: 4, failDrop: 0, durabilityPenalty: 0,  pityGain: 10, costEmbers: 100,  costGold: 100,  smeltCount: 0, smeltMinUpgrade: 0, mats: { mat_steel: 10, mat_energy_core: 2 } },
    6:  { label: "+6",  baseSuccess: 55,  pityGuarantee: 4, failDrop: 0, durabilityPenalty: 0,  pityGain: 12, costEmbers: 150,  costGold: 150,  smeltCount: 0, smeltMinUpgrade: 0, mats: { mat_steel: 14, mat_energy_core: 2 } },
    7:  { label: "+7",  baseSuccess: 40,  pityGuarantee: 5, failDrop: 1, durabilityPenalty: 0, pityGain: 12, costEmbers: 220,  costGold: 220,  smeltCount: 1, smeltMinUpgrade: 0, mats: { mat_boss_shard: 2, mat_steel: 10 } },
    8:  { label: "+8",  baseSuccess: 32,  pityGuarantee: 5, failDrop: 1, durabilityPenalty: 0, pityGain: 14, costEmbers: 340,  costGold: 340,  smeltCount: 1, smeltMinUpgrade: 0, mats: { mat_boss_shard: 3, mat_energy_core: 2 } },
    9:  { label: "+9",  baseSuccess: 25,  pityGuarantee: 5, failDrop: 1, durabilityPenalty: 0, pityGain: 15, costEmbers: 480,  costGold: 480,  smeltCount: 1, smeltMinUpgrade: 0, mats: { mat_boss_shard: 4, mat_energy_core: 3 } },
    10: { label: "+10", baseSuccess: 18,  pityGuarantee: 6, failDrop: 1, durabilityPenalty: 0, pityGain: 16, costEmbers: 750,  costGold: 750,  smeltCount: 2, smeltMinUpgrade: 0, mats: { mat_boss_shard: 3, mat_energy_core: 4 } },
    11: { label: "+SS", baseSuccess: 12,  pityGuarantee: 8, failDrop: 1, durabilityPenalty: 0, pityGain: 12, costEmbers: 1500, costGold: 1500, smeltCount: 1, smeltMinUpgrade: 7, mats: { mat_boss_shard: 5, mat_blueprint: 1 }, grantsMakerSeal: true }
  });

  const FORGE_SUBSTATS_POOL = Object.freeze([
    { id: "crit_chance_pct",     ar: "فرصة ضربة حرجة للسيوف",     min: 2,   max: 6,   unit: "%" },
    { id: "skill_charge_pct",    ar: "سرعة شحن المهارة الشخصية",  min: 3,   max: 8,   unit: "%" },
    { id: "durability_save_pct", ar: "تقليل تآكل المتانة",        min: 5,   max: 12,  unit: "%" },
    { id: "clock_bonus_sec",     ar: "وقت إضافي لكل مطابقة ساعة", min: 0.2, max: 0.6, unit: "ث" },
    { id: "boss_dmg_pct",        ar: "ضرر إضافي ضد الزعماء",      min: 4,   max: 10,  unit: "%" }
  ]);

  // Syria Reduced Extraction Gates matching Towers 1..5
  const EXTRACTION_GATES = Object.freeze({
    bronze:       { id: "bronze",       ar: "بوابة الرماد والحديد",  towerId: "tower_flame_ash",    minWeaponUpgrade: 0, maxWeaponUpgrade: 11, freeDailyTickets: 3, freeTicketLootQuality: ITEM_QUALITIES.LOW_GRADE, paidLootQuality: ITEM_QUALITIES.STANDARD, entryFee: 5,   minFloorForShard: 10, lootWeights: { mat_scrap: 45, mat_steel: 30, mat_crude_oil: 18, mat_volcanic_ash: 5, mat_boss_shard: 2 } },
    silver:       { id: "silver",       ar: "بوابة الصقيع الساكن",   towerId: "tower_frost_storm",  minWeaponUpgrade: 0, maxWeaponUpgrade: 11, freeDailyTickets: 0, paidLootQuality: ITEM_QUALITIES.STANDARD, entryFee: 15,  exploreEmbersCost: 20, exploreDailyLimit: 2, minFloorForShard: 5, minFloorForCore: 10, lootWeights: { mat_steel: 32, mat_frost_shard: 30, mat_energy_core: 20, mat_boss_shard: 14, mat_protect_stone: 4 } },
    gold:         { id: "gold",         ar: "بوابة العاصفة المسنّنة", towerId: "tower_roots_venom",  minWeaponUpgrade: 0, maxWeaponUpgrade: 11, freeDailyTickets: 0, paidLootQuality: ITEM_QUALITIES.STANDARD, entryFee: 40,  minFloorForBlueprint: 15, lootWeights: { mat_storm_crystal: 30, mat_chrono_gears: 22, mat_boss_shard: 24, mat_energy_core: 16, mat_blueprint: 5, mat_goron_blueprint: 3 } },
    eclipse:      { id: "eclipse",      ar: "بوابة السموم والكسوف",  towerId: "tower_dawn_eclipse", minWeaponUpgrade: 0, maxWeaponUpgrade: 11, freeDailyTickets: 0, paidLootQuality: ITEM_QUALITIES.STANDARD, entryFee: 100, minFloorForBlueprint: 10, lootWeights: { mat_crimson_venom: 26, mat_eclipse_dust: 24, mat_molten_obsidian: 20, mat_boss_shard: 18, mat_blank_rune: 7, mat_goron_blueprint: 5 } },
    four_legends: { id: "four_legends", ar: "بوابة السندان المطلق",  towerId: "tower_four_legends", minWeaponUpgrade: 0, maxWeaponUpgrade: 11, freeDailyTickets: 0, paidLootQuality: ITEM_QUALITIES.STANDARD, entryFee: 250, minFloorForBlueprint: 5,  lootWeights: { mat_anvil_essence: 24, mat_guardian_heart: 20, mat_molten_obsidian: 18, mat_chrono_gears: 15, mat_goron_blueprint: 13, mat_blank_rune: 10 } }
  });

  // Full 18 Materials Pyramid (v3.2.1) + legacy Floor-500 blueprint IDs (non-sellable to NPC)
  const MATERIALS = Object.freeze({
    mat_scrap:            { id: "mat_scrap",            kind: "material",         ar: "خردة السندان",               rarity: "common",    element: "none",   icon: "assets/forge/mat_scrap.webp",            defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 60,  refPrice: 2,   blacksmithBuys: true,  roleAr: "خامة أساسية للصيانة والتصنيع الأولي" },
    mat_steel:            { id: "mat_steel",            kind: "material",         ar: "فولاذ خام",                  rarity: "uncommon",  element: "none",   icon: "assets/forge/mat_steel.webp",            defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 30,  refPrice: 6,   blacksmithBuys: true,  roleAr: "تصنيع الأسلحة وترقية +1 إلى +6" },
    mat_crude_oil:        { id: "mat_crude_oil",        kind: "material",         ar: "زيت خام",                    rarity: "common",    element: "none",   icon: "assets/forge/mat_crude_oil.webp",        defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 28,  refPrice: 4,   blacksmithBuys: true,  roleAr: "وقود صيانة المتانة وعقود الإمداد" },
    mat_volcanic_ash:     { id: "mat_volcanic_ash",     kind: "material",         ar: "رماد بركاني",                rarity: "uncommon",  element: "fire",   icon: "assets/forge/mat_volcanic_ash.webp",     defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 18,  refPrice: 7,   blacksmithBuys: true,  roleAr: "خامة البرج الأول للعمق ط100+" },
    mat_frost_shard:      { id: "mat_frost_shard",      kind: "material",         ar: "شظايا جليد خام",             rarity: "uncommon",  element: "ice",    icon: "assets/forge/mat_frost_shard.webp",      defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 20,  refPrice: 9,   blacksmithBuys: true,  roleAr: "خامة برج الصقيع الساكن" },
    mat_energy_core:      { id: "mat_energy_core",      kind: "material",         ar: "قلب طاقة مستقر",             rarity: "rare",      element: "none",   icon: "assets/forge/mat_energy_core.webp",      defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 12,  refPrice: 22,  blacksmithBuys: true,  roleAr: "ترقية المستويات العليا (+4 إلى +10)" },
    mat_storm_crystal:    { id: "mat_storm_crystal",    kind: "material",         ar: "بلور البرق المركّز",         rarity: "rare",      element: "lightning", icon: "assets/forge/mat_storm_crystal.webp", defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 12,  refPrice: 28,  blacksmithBuys: true,  roleAr: "خامة برج العاصفة المسنّنة" },
    mat_crimson_venom:    { id: "mat_crimson_venom",    kind: "material",         ar: "سم قرمزي نقي",               rarity: "rare",      element: "poison", icon: "assets/forge/mat_crimson_venom.webp",    defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 10,  refPrice: 36,  blacksmithBuys: true,  roleAr: "خامة برج السموم والكسوف" },
    mat_eclipse_dust:     { id: "mat_eclipse_dust",     kind: "material",         ar: "غبار الكسوف",                rarity: "epic",      element: "void",   icon: "assets/forge/mat_eclipse_dust.webp",     defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 8,   refPrice: 48,  blacksmithBuys: true,  roleAr: "خامة الكسوف لعمق ط100+" },
    mat_molten_obsidian:  { id: "mat_molten_obsidian",  kind: "material",         ar: "معدن السبج المصهور",         rarity: "epic",      element: "fire",   icon: "assets/forge/mat_molten_obsidian.webp",  defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 8,   refPrice: 55,  blacksmithBuys: true,  roleAr: "خامة الأبراج العليا 4 و5" },
    mat_chrono_gears:     { id: "mat_chrono_gears",     kind: "material",         ar: "مسننات الزمن",               rarity: "epic",      element: "chrono", icon: "assets/forge/mat_chrono_gears.webp",     defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 7,   refPrice: 60,  blacksmithBuys: true,  roleAr: "خامة الزمن للأبراج 3 و5" },
    mat_boss_shard:       { id: "mat_boss_shard",       kind: "material",         ar: "شظية الزعيم",                rarity: "rare",      element: "none",   icon: "assets/forge/mat_boss_shard.webp",       defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 14,  refPrice: 18,  blacksmithBuys: true,  roleAr: "شرط لصياغة أسلحة غورون والتطوير فوق +7" },
    mat_anvil_essence:    { id: "mat_anvil_essence",    kind: "material",         ar: "جوهر السندان النقي",         rarity: "legendary", element: "light",  icon: "assets/forge/mat_anvil_essence.webp",    defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 4,   refPrice: 120, blacksmithBuys: true,  roleAr: "خامة عمق ط250+ للأسلحة الأسطورية" },
    mat_guardian_heart:   { id: "mat_guardian_heart",   kind: "material",         ar: "قلب الحارس المكسور",         rarity: "legendary", element: "void",   icon: "assets/forge/mat_guardian_heart.webp",   defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 3,   refPrice: 160, blacksmithBuys: true,  roleAr: "يسقط من زعماء المئويات 100–500" },
    mat_protect_stone:    { id: "mat_protect_stone",    kind: "consumable",       ar: "حجر الحماية النقي",          rarity: "epic",      element: "none",   icon: "assets/forge/tool_protect_stone.webp",   defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 3,   refPrice: 45,  blacksmithBuys: true,  roleAr: "يمنع هبوط مستوى السلاح عند فشل +7 فأعلى" },
    mat_blueprint:        { id: "mat_blueprint",        kind: "blueprint",        ar: "مخطوطة سلاح ملحمي",          rarity: "legendary", element: "none",   icon: "assets/forge/mat_blueprint.webp",        defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 2,   refPrice: 95,  maxUses: 3, blacksmithBuys: true,  roleAr: "لصياغة الأسلحة الملحمية وتطوير +SS" },
    mat_goron_blueprint:  { id: "mat_goron_blueprint",  kind: "blueprint",        ar: "مخطوطة غورون النادرة",       rarity: "legendary", element: "fire",   icon: "assets/forge/mat_goron_blueprint.webp",  defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 1.5, refPrice: 140, maxUses: 1, blacksmithBuys: true,  roleAr: "تخفض تكلفة صياغة أسلحة غورون النادرة الـ 10" },
    mat_mythic_blueprint: { id: "mat_mythic_blueprint", kind: "mythic_blueprint", ar: "مخطوطة السندان المطلق (ط500)", rarity: "mythic",  element: "light",  icon: "assets/forge/mat_mythic_blueprint.webp", defaultStatus: "available", defaultSeasonTag: "قمة الطابق 500", refPrice: 600, maxUses: 1, blacksmithBuys: false, roleAr: "مخطوطة قمة الطابق 500 (غير قابلة للبيع للحداد)" },
    mat_blank_rune:       { id: "mat_blank_rune",       kind: "material",         ar: "حجر رون فارغ",               rarity: "epic",      element: "none",   icon: "assets/forge/mat_blank_rune.webp",       defaultStatus: "available", defaultSeasonTag: "الموسم 1", baseDropWeight: 3,   refPrice: 65,  blacksmithBuys: true,  roleAr: "أساس نقش الأحجار الرونية الـ 5" },
    bp_mythic_inferno:    { id: "bp_mythic_inferno",    kind: "mythic_blueprint", ar: "مخطط نصل قلب البركان (ط500)", rarity: "mythic",   element: "fire",   sourceTower: "tower_flame_ash",    sourceFloor: 500, icon: "assets/forge/mat_mythic_blueprint.webp", defaultStatus: "available", defaultSeasonTag: "قمة برج 1 — ط500", refPrice: 500, maxUses: 1, blacksmithBuys: false, roleAr: "مخطط ط500 — غير قابل للبيع للحداد" },
    bp_mythic_tempest:    { id: "bp_mythic_tempest",    kind: "mythic_blueprint", ar: "مخطط رمح الصقيع الأبدي (ط500)", rarity: "mythic", element: "ice",    sourceTower: "tower_frost_storm",  sourceFloor: 500, icon: "assets/forge/mat_mythic_blueprint.webp", defaultStatus: "available", defaultSeasonTag: "قمة برج 2 — ط500", refPrice: 500, maxUses: 1, blacksmithBuys: false, roleAr: "مخطط ط500 — غير قابل للبيع للحداد" },
    bp_mythic_plague:     { id: "bp_mythic_plague",     kind: "mythic_blueprint", ar: "مخطط صولجان العالم (ط500)",   rarity: "mythic",   element: "nature", sourceTower: "tower_roots_venom",  sourceFloor: 500, icon: "assets/forge/mat_mythic_blueprint.webp", defaultStatus: "available", defaultSeasonTag: "قمة برج 3 — ط500", refPrice: 500, maxUses: 1, blacksmithBuys: false, roleAr: "مخطط ط500 — غير قابل للبيع للحداد" },
    bp_mythic_eclipse:    { id: "bp_mythic_eclipse",    kind: "mythic_blueprint", ar: "مخطط سيف السماء المطلق (ط500)", rarity: "mythic", element: "void",   sourceTower: "tower_dawn_eclipse", sourceFloor: 500, icon: "assets/forge/mat_mythic_blueprint.webp", defaultStatus: "available", defaultSeasonTag: "قمة برج 4 — ط500", refPrice: 550, maxUses: 1, blacksmithBuys: false, roleAr: "مخطط ط500 — غير قابل للبيع للحداد" }
  });

  // Full 14 Tactical Tools (v3.2.1) — Syria reduced pricing
  const LIMITED_TOOLS = Object.freeze({
    tool_instant_extract:  { id: "tool_instant_extract",  kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "مفتاح الاستخراج المجنّح",   rarity: "epic",      maxUses: 3, usableIn: "tower_run",     icon: "assets/forge/tool_instant_extract.webp",  defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 35, blacksmithRecipe: { mat_steel: 3, mat_boss_shard: 1 }, effectAr: "استخراج فوري آمن من داخل الطابق بحفظ 100% من الحقيبة" },
    tool_bomb_defuser:     { id: "tool_bomb_defuser",     kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "مبطل القنابل والتطهير",     rarity: "rare",      maxUses: 4, maxPerRun: 2, usableIn: "tower_run", icon: "assets/forge/tool_bomb_defuser.webp",     defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 18, embersPrice: 24, blacksmithRecipe: { mat_scrap: 5, mat_steel: 2 },      effectAr: "يفكّك القنابل الموقوتة في الرقعة فوراً" },
    tool_chrono_vial:      { id: "tool_chrono_vial",      kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "قارورة الزمن السديمية",     rarity: "epic",      maxUses: 4, maxPerRun: 2, usableIn: "tower_run", icon: "assets/forge/tool_chrono_vial.webp",      defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 22, embersPrice: 28, blacksmithRecipe: { mat_steel: 2, mat_energy_core: 1 }, effectAr: "تضيف +8 ثوانٍ وتجمّد مؤقت الطابق" },
    tool_purify_bomb:      { id: "tool_purify_bomb",      kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "قنبلة التطهير الضوئي",      rarity: "rare",      maxUses: 4, usableIn: "tower_run",     icon: "assets/forge/tool_purify_bomb.webp",      defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 20, blacksmithRecipe: { mat_steel: 2, mat_volcanic_ash: 2 }, effectAr: "تزيل الضباب والجليد والأقفال عن الرقعة" },
    tool_fury_draught:     { id: "tool_fury_draught",     kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "جرعة الغضب الفوري",         rarity: "epic",      maxUses: 3, usableIn: "tower_run",     icon: "assets/forge/tool_fury_draught.webp",     defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 25, blacksmithRecipe: { mat_boss_shard: 1, mat_energy_core: 1 }, effectAr: "تشحن الضربة الخاصة والتبديل التكتيكي 100%" },
    tool_runic_aegis:      { id: "tool_runic_aegis",      kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "درع الصدّ الروني",          rarity: "epic",      maxUses: 3, usableIn: "tower_run",     icon: "assets/forge/tool_runic_aegis.webp",      defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 24, blacksmithRecipe: { mat_steel: 3, mat_boss_shard: 1 }, effectAr: "يمتص هجمة زعيم ويعكس 20% من ضررها" },
    tool_safe_pouch:       { id: "tool_safe_pouch",       kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "حقيبة الجيب الآمن الإضافي", rarity: "rare",      maxUses: 1, usableIn: "pre_run",       icon: "assets/forge/tool_safe_pouch.webp",       defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 20, blacksmithRecipe: { mat_scrap: 6, mat_steel: 2 },      effectAr: "خانة حماية إضافية في الجيب الآمن طوال الجولة" },
    tool_hunter_charm:     { id: "tool_hunter_charm",     kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "تميمة حظ الصياد",           rarity: "epic",      maxUses: 1, usableIn: "pre_run",       icon: "assets/forge/tool_hunter_charm.webp",     defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 25, blacksmithRecipe: { mat_boss_shard: 1, mat_steel: 2 }, effectAr: "+25% فرصة سقوط مواد أندر خلال الجولة" },
    tool_warp_scroll:      { id: "tool_warp_scroll",      kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "مخطوطة القفز (ملغاة)",      rarity: "epic",      maxUses: 1, usableIn: "retired",       icon: "assets/forge/tool_warp_scroll.webp",      defaultStatus: "retired",   defaultSeasonTag: "ملغاة في v3.0", fixedSellPrice: 0,  blacksmithRecipe: { mat_energy_core: 1 }, effectAr: "أُلغيت — الاستئناف الآن مجاني تلقائياً من (أعلى طابق − 10)" },
    tool_overforge_elixir: { id: "tool_overforge_elixir", kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "إكسير الصهر الفائق",        rarity: "epic",      maxUses: 3, maxPerRun: 2, usableIn: "tower_run", icon: "assets/forge/tool_overforge_elixir.webp",        defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 18, embersPrice: 24, blacksmithRecipe: { mat_crude_oil: 2, mat_steel: 2 },   effectAr: "يرفع مستوى سلاحك +3 مستويات مؤقتاً (+36% ضرر) لمدة 10 ثوانٍ" },
    tool_golden_surge:     { id: "tool_golden_surge",     kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "جرعة الاندفاع الذهبي",      rarity: "epic",      maxUses: 3, maxPerRun: 2, usableIn: "tower_run", icon: "assets/forge/tool_golden_surge.webp",     defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 20, embersPrice: 26, blacksmithRecipe: { mat_steel: 2, mat_energy_core: 1 }, effectAr: "تضاعف شحن المهارة ومضاعف الكومبو ×1.5 لمدة 12 ثانية" },
    tool_guild_elixir:     { id: "tool_guild_elixir",     kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "جرعة الاندفاع الذهبي (قديم)", rarity: "rare",    maxUses: 3, maxPerRun: 2, usableIn: "tower_run", icon: "assets/forge/tool_guild_elixir.webp",     defaultStatus: "retired",   defaultSeasonTag: "محدّث لجرعة الاندفاع", fixedSellPrice: 20, blacksmithRecipe: { mat_crude_oil: 3, mat_steel: 1 }, effectAr: "تعمل كجرعة الاندفاع الذهبي (×1.5 كومبو وشحن لـ 12ث)" },
    tool_field_oil:        { id: "tool_field_oil",        kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "إكسير الصهر الفائق (قديم)", rarity: "rare",      maxUses: 3, maxPerRun: 2, usableIn: "tower_run", icon: "assets/forge/tool_field_oil.webp",        defaultStatus: "retired",   defaultSeasonTag: "محدّث لإكسير الصهر", fixedSellPrice: 18, blacksmithRecipe: { mat_crude_oil: 2, mat_scrap: 4 }, effectAr: "يعمل كإكسير الصهر الفائق (+3 مستوى سلاح لـ 10ث)" },
    tool_master_temper:    { id: "tool_master_temper",    kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "مطرقة التصليد بالبرق",      rarity: "legendary", maxUses: 1, usableIn: "forge_upgrade", upgradeSuccessBonusPct: 15, icon: "assets/forge/tool_master_temper.webp", defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 40, blacksmithRecipe: { mat_boss_shard: 2, mat_energy_core: 1 }, effectAr: "+15% نجاح تطوير بالورشة أو +20% ضرر لـ 3 جولات" },
    tool_protect_stone:    { id: "tool_protect_stone",    kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "حجر الحماية النقي",         rarity: "epic",      maxUses: 1, usableIn: "forge_upgrade", icon: "assets/forge/tool_protect_stone.webp",    defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 45, blacksmithRecipe: { mat_energy_core: 1, mat_boss_shard: 2 }, effectAr: "يمنع هبوط مستوى السلاح عند فشل +7 فأعلى" },
    tool_celestial_elixir: { id: "tool_celestial_elixir", kind: "limited_tool", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, ar: "إكسير التبارك السماوي",     rarity: "legendary", maxUses: 1, usableIn: "forge_upgrade", upgradeSuccessBonusPct: 10, icon: "assets/forge/tool_celestial_elixir.webp", defaultStatus: "available", defaultSeasonTag: "حصري — غورون", fixedSellPrice: 35, blacksmithRecipe: { mat_energy_core: 1, mat_boss_shard: 1 }, effectAr: "+10% فرصة نجاح إضافية في التطوير القادم" }
  });

  // 5 Runestones (v3.2.1 — Tier 1/2/3 rendered via CSS glow)
  const RUNES = Object.freeze({
    rune_crit:       { id: "rune_crit",       ar: "رون الكسوف الحرج",  icon: "assets/forge/rune_crit.webp",       tiers: [5, 10, 16],     unit: "%",  stat: "crit_chance_pct" },
    rune_luck:       { id: "rune_luck",       ar: "رون بخت الصياد",    icon: "assets/forge/rune_luck.webp",       tiers: [6, 12, 20],     unit: "%",  stat: "drop_rarity_pct" },
    rune_durability: { id: "rune_durability", ar: "رون صلابة السندان", icon: "assets/forge/rune_durability.webp", tiers: [-10, -18, -28], unit: "%",  stat: "durability_loss_pct" },
    rune_chrono:     { id: "rune_chrono",     ar: "رون رمل الزمن",     icon: "assets/forge/rune_chrono.webp",     tiers: [0.2, 0.4, 0.7], unit: "ث",  stat: "clock_bonus_sec" },
    rune_pierce:     { id: "rune_pierce",     ar: "رون كاسر الدروع",   icon: "assets/forge/rune_pierce.webp",     tiers: [8, 15, 24],     unit: "%",  stat: "boss_armor_pierce_pct" }
  });

  // 10 Exclusive Goron Rare Weapons (Constitution v3.2 Section 6.2 — 180 to 1,200 Forge Embers / Ingots)
  const GORON_RARE_WEAPONS = Object.freeze({
    wpn_bs_rare_magma_fang:       { id: "wpn_bs_rare_magma_fang",       kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "ناب الصهارة المتقد",    rarity: "rare",      element: "fire",      power: 115, vfx: "lava_wave",     craftCostEmbers: 180,  refPrice: 180,  icon: "assets/forge/wpn_bs_rare_magma_fang.webp",       defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 6,  mat_steel: 2 },                                        basePowerBonusPct: 18, powerPerUpgradePct: 2.8, effectAr: "كومبو ×2+ يضيف +18% ضرراً ضد دروع الزعماء ويذيب الجليد" },
    wpn_bs_rare_glacier_halberd:  { id: "wpn_bs_rare_glacier_halberd",  kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "رمح الصقيع القاطع",     rarity: "rare",      element: "ice",       power: 120, vfx: "frost_shatter", craftCostEmbers: 220,  refPrice: 220,  icon: "assets/forge/wpn_bs_rare_glacier_halberd.webp",  defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 6,  mat_steel: 2 },                                        basePowerBonusPct: 19, powerPerUpgradePct: 2.8, effectAr: "كل 4 حركات يجمّد المؤقت +1.5ث ويفك قفلاً" },
    wpn_bs_rare_storm_katana:     { id: "wpn_bs_rare_storm_katana",     kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "كاتانا البرق الخاطف",   rarity: "rare",      element: "lightning", power: 132, vfx: "lightning_arc", craftCostEmbers: 280,  refPrice: 280,  icon: "assets/forge/wpn_bs_rare_storm_katana.webp",     defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 7,  mat_steel: 2, mat_boss_shard: 1 },                     basePowerBonusPct: 21, powerPerUpgradePct: 3.0, effectAr: "مطابقة 4+ تشحن المهارة +16% وتضيف +15% ضرراً" },
    wpn_bs_rare_venom_twinblades: { id: "wpn_bs_rare_venom_twinblades", kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "خنجرا السم القرمزي",    rarity: "rare",      element: "poison",    power: 138, vfx: "venom_mist",    craftCostEmbers: 350,  refPrice: 350,  icon: "assets/forge/wpn_bs_rare_venom_twinblades.webp", defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 7,  mat_steel: 2, mat_boss_shard: 1 },                     basePowerBonusPct: 22, powerPerUpgradePct: 3.0, effectAr: "يقتطع 3% إضافية من صحة الزعيم مع كل حركة" },
    wpn_bs_rare_eclipse_chakram:  { id: "wpn_bs_rare_eclipse_chakram",  kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "قرص الكسوف الدوّار",    rarity: "epic",      element: "void",      power: 145, vfx: "eclipse_ring",  craftCostEmbers: 440,  refPrice: 440,  icon: "assets/forge/wpn_bs_rare_eclipse_chakram.webp",  defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 8,  mat_steel: 3, mat_boss_shard: 1 },                     basePowerBonusPct: 24, powerPerUpgradePct: 3.2, effectAr: "+25% فرصة ضربة حرجة بـ +35% ضرراً ضد الزعماء" },
    wpn_bs_rare_solar_greatsword: { id: "wpn_bs_rare_solar_greatsword", kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "سيف الفجر الملكي",      rarity: "epic",      element: "light",     power: 150, vfx: "solar_pillar",  craftCostEmbers: 540,  refPrice: 540,  icon: "assets/forge/wpn_bs_rare_solar_greatsword.webp", defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 8,  mat_steel: 3, mat_boss_shard: 1 },                     basePowerBonusPct: 26, powerPerUpgradePct: 3.4, effectAr: "كومبو ×3+ يضيف +20% نقاطاً و+20% ضرراً" },
    wpn_bs_rare_chrono_hammer:    { id: "wpn_bs_rare_chrono_hammer",    kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "مطرقة الزمن المسنّنة",  rarity: "epic",      element: "chrono",    power: 156, vfx: "chrono_gears",  craftCostEmbers: 660,  refPrice: 660,  icon: "assets/forge/wpn_bs_rare_chrono_hammer.webp",    defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 8,  mat_steel: 3, mat_boss_shard: 1 },                     basePowerBonusPct: 28, powerPerUpgradePct: 3.5, effectAr: "الساعات تضيف +0.6ث وتؤخّر هجمة الزعيم ثانيتين" },
    wpn_bs_rare_obsidian_scythe:  { id: "wpn_bs_rare_obsidian_scythe",  kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "منجل السبج المحطّم",    rarity: "epic",      element: "void",      power: 162, vfx: "crimson_slash", craftCostEmbers: 800,  refPrice: 800,  icon: "assets/forge/wpn_bs_rare_obsidian_scythe.webp",  defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 9,  mat_steel: 3, mat_boss_shard: 2 },                     basePowerBonusPct: 30, powerPerUpgradePct: 3.6, effectAr: "تحت 35% HP للزعيم يمنح +45% ضرراً إضافياً" },
    wpn_bs_rare_aegis_spear:      { id: "wpn_bs_rare_aegis_spear",      kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "رمح الدرع المنيع",      rarity: "legendary", element: "earth",     power: 168, vfx: "aegis_hex",     craftCostEmbers: 980,  refPrice: 980,  icon: "assets/forge/wpn_bs_rare_aegis_spear.webp",      defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 10, mat_steel: 4, mat_boss_shard: 2 },                     basePowerBonusPct: 32, powerPerUpgradePct: 4.0, effectAr: "-35% تآكل متانة خادمياً ونصف عقوبة القنابل الموقوتة" },
    wpn_bs_rare_ember_gauntlets:  { id: "wpn_bs_rare_ember_gauntlets",  kind: "weapon", category: "goron_rare", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "قفّازا الجمر الصاعق",   rarity: "legendary", element: "fire",      power: 180, vfx: "ember_burst",   craftCostEmbers: 1200, refPrice: 1200, icon: "assets/forge/wpn_bs_rare_ember_gauntlets.webp",  defaultStatus: "available", defaultSeasonTag: "نادرة غورون (10)", recipe: { mat_scrap: 10, mat_steel: 4, mat_boss_shard: 2 },                     basePowerBonusPct: 35, powerPerUpgradePct: 4.5, effectAr: "حماس ×1.5 بعد مطابقتين فقط و+20% ضرر سيوف" }
  });

  const WEAPONS = Object.freeze(Object.assign({
    // 10 Core / Starter & Smelt-Fuel Weapons (Syria reduced prices)
    wpn_iron_blade:       { id: "wpn_iron_blade",       kind: "weapon", category: "core", ar: "نصل الحديد الخام",        rarity: "common",    element: "none", gate: "bronze",        fourLegendsOnly: false, icon: "assets/forge/wpn_iron_blade.webp",       defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 20,  craftTimeSec: 0,    recipe: { mat_scrap: 6 },                                                         basePowerBonusPct: 5,  powerPerUpgradePct: 2.33, refPrice: 20,  effectAr: "يرفع ضرر مطابقات السيوف بنسبة +5%" },
    wpn_brass_hourglass:  { id: "wpn_brass_hourglass",  kind: "weapon", category: "core", ar: "صولجان البلور الخام",     rarity: "common",    element: "none", gate: "bronze",        fourLegendsOnly: false, icon: "assets/forge/wpn_brass_hourglass.webp",     defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 28,  craftTimeSec: 0,    recipe: { mat_scrap: 8 },                                                         basePowerBonusPct: 6,  powerPerUpgradePct: 2.0,  refPrice: 28,  effectAr: "كل مطابقة ساعات تمنح +0.3 ثانية إضافية" },
    wpn_combo_spark:      { id: "wpn_combo_spark",      kind: "weapon", category: "core", ar: "سيف الشرارة المتسلسلة",   rarity: "rare",      element: "none", gate: "bronze_silver", fourLegendsOnly: false, icon: "assets/forge/wpn_spark_sword.webp",      defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 70,  craftTimeSec: 300,  recipe: { mat_scrap: 10, mat_steel: 4 },                                          basePowerBonusPct: 14, powerPerUpgradePct: 2.5,  refPrice: 70,  effectAr: "كل سلسلة كومبو (3x+) ترفع ضرر الهجمة +15%" },
    wpn_bomb_hammer:      { id: "wpn_bomb_hammer",      kind: "weapon", category: "core", ar: "مطرقة الفولاذ المصقول",   rarity: "rare",      element: "none", gate: "bronze_silver", fourLegendsOnly: false, icon: "assets/forge/wpn_bomb_hammer.webp",      defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 80,  craftTimeSec: 300,  recipe: { mat_scrap: 10, mat_steel: 5 },                                          basePowerBonusPct: 15, powerPerUpgradePct: 2.5,  refPrice: 80,  effectAr: "مطابقة 4+ تلغي قنبلة موقوتة وتلحق +18% ضرراً بالزعيم" },
    wpn_silver_harvester: { id: "wpn_silver_harvester", kind: "weapon", category: "core", ar: "خنجر الكشاف السريع",      rarity: "rare",      element: "none", gate: "bronze_silver", fourLegendsOnly: false, icon: "assets/forge/wpn_hunter_dagger.webp",    defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 75,  craftTimeSec: 300,  recipe: { mat_scrap: 10, mat_steel: 4 },                                          basePowerBonusPct: 15, powerPerUpgradePct: 2.5,  refPrice: 75,  effectAr: "+12% سقوط خامات و-15% تآكل متانة" },
    wpn_crimson_staff:    { id: "wpn_crimson_staff",    kind: "weapon", category: "core", ar: "صولجان الكتاب القرمزي",   rarity: "epic",      element: "none", gate: "silver_gold",   fourLegendsOnly: false, icon: "assets/forge/wpn_tome_scepter.webp",     defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 220, craftTimeSec: 1800, recipe: { mat_steel: 10, mat_boss_shard: 3, mat_blueprint: 1 },                   basePowerBonusPct: 26, powerPerUpgradePct: 3.5,  refPrice: 220, effectAr: "يسرّع شحن المهارة +25% ويحوّل حجرين إلى سيوف" },
    wpn_abyssal_cleaver:  { id: "wpn_abyssal_cleaver",  kind: "weapon", category: "core", ar: "فأس الرماد الصدئ",        rarity: "epic",      element: "none", gate: "silver_gold",   fourLegendsOnly: false, icon: "assets/forge/wpn_guardian_axe.webp",     defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 240, craftTimeSec: 1800, recipe: { mat_steel: 10, mat_boss_shard: 3, mat_blueprint: 1 },                   basePowerBonusPct: 28, powerPerUpgradePct: 3.5,  refPrice: 240, effectAr: "+28% ضرر ضد الزعماء وتأخير هجمة الزعيم" },
    wpn_chrono_frost:     { id: "wpn_chrono_frost",     kind: "weapon", category: "core", ar: "سيف الصقيع الأزرق",       rarity: "epic",      element: "ice",  gate: "silver_gold",   fourLegendsOnly: false, icon: "assets/forge/wpn_chrono_blade.webp",     defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 260, craftTimeSec: 1800, recipe: { mat_steel: 10, mat_boss_shard: 3, mat_blueprint: 1 },                   basePowerBonusPct: 28, powerPerUpgradePct: 3.5,  refPrice: 260, effectAr: "مطابقة 4 ساعات تجمّد المؤقّت 4 ثوانٍ" },
    wpn_golden_sovereign: { id: "wpn_golden_sovereign", kind: "weapon", category: "core", ar: "سيف القافلة المتقن",      rarity: "legendary", element: "none", gate: "gold",          fourLegendsOnly: false, icon: "assets/forge/wpn_golden_sovereign.webp", defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 600, craftTimeSec: 3600, recipe: { mat_steel: 16, mat_boss_shard: 6, mat_energy_core: 2, mat_blueprint: 1 }, basePowerBonusPct: 45, powerPerUpgradePct: 4.5, refPrice: 600, effectAr: "+45% ضرر سيوف أساسي وموجة ذهبية عند مطابقة 5" },
    wpn_phantom_relic:    { id: "wpn_phantom_relic",    kind: "weapon", category: "core", ar: "درع السندان البرونزي",    rarity: "legendary", element: "none", gate: "gold",          fourLegendsOnly: false, icon: "assets/forge/wpn_survivor_amulet.webp",  defaultStatus: "available", defaultSeasonTag: "الموسم 1", craftGold: 650, craftTimeSec: 3600, recipe: { mat_steel: 16, mat_boss_shard: 6, mat_energy_core: 2, mat_blueprint: 1 }, basePowerBonusPct: 45, powerPerUpgradePct: 4.5, refPrice: 650, effectAr: "+25% سقوط شظايا وحفظ أغلى غنيمة عند الخسارة" },

    // Elemental & Mythic Weapons (kept for backward compatibility + Phase 3 expansion)
    wpn_elem_fire:      { id: "wpn_elem_fire",      kind: "weapon", category: "elemental", ar: "سيف لهب العنقاء",       rarity: "rare",      element: "fire",      gate: "silver",      fourLegendsOnly: false, icon: "assets/forge/wpn_elem_fire.webp",      defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 110, craftTimeSec: 600,  recipe: { mat_steel: 8, mat_boss_shard: 2 },                                       basePowerBonusPct: 16, powerPerUpgradePct: 2.5, refPrice: 110, effectAr: "يشعل حارس الطابق بحروق مستمرة" },
    wpn_elem_ice:       { id: "wpn_elem_ice",       kind: "weapon", category: "elemental", ar: "رمح الصقيع القطبي",     rarity: "rare",      element: "ice",       gate: "silver",      fourLegendsOnly: false, icon: "assets/forge/wpn_elem_ice.webp",       defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 110, craftTimeSec: 600,  recipe: { mat_steel: 8, mat_boss_shard: 2 },                                       basePowerBonusPct: 16, powerPerUpgradePct: 2.5, refPrice: 110, effectAr: "يبطّئ عدّاد هجمات الزعيم 25%" },
    wpn_elem_lightning: { id: "wpn_elem_lightning", kind: "weapon", category: "elemental", ar: "قوس العاصفة الرعدية",   rarity: "rare",      element: "lightning", gate: "silver",      fourLegendsOnly: false, icon: "assets/forge/wpn_elem_lightning.webp", defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 120, craftTimeSec: 600,  recipe: { mat_steel: 8, mat_boss_shard: 2 },                                       basePowerBonusPct: 16, powerPerUpgradePct: 2.5, refPrice: 120, effectAr: "كومبو 3x يطلق صاعقة تضرب حجرين" },
    wpn_elem_poison:    { id: "wpn_elem_poison",    kind: "weapon", category: "elemental", ar: "مخلب الأفعى السامّة",   rarity: "rare",      element: "poison",    gate: "silver",      fourLegendsOnly: false, icon: "assets/forge/wpn_elem_poison.webp",    defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 120, craftTimeSec: 600,  recipe: { mat_steel: 8, mat_boss_shard: 2 },                                       basePowerBonusPct: 16, powerPerUpgradePct: 2.5, refPrice: 120, effectAr: "يراكم سماً يضعف درع الزعيم" },
    wpn_elem_earth:     { id: "wpn_elem_earth",     kind: "weapon", category: "elemental", ar: "مطرقة الزلزال الحجري",  rarity: "epic",      element: "earth",     gate: "silver_gold", fourLegendsOnly: false, icon: "assets/forge/wpn_elem_earth.webp",     defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 280, craftTimeSec: 1800, recipe: { mat_steel: 12, mat_boss_shard: 3, mat_blueprint: 1 },                    basePowerBonusPct: 30, powerPerUpgradePct: 3.5, refPrice: 280, effectAr: "يحطّم العوائق ويخفض تآكل المتانة" },
    wpn_elem_wind:      { id: "wpn_elem_wind",      kind: "weapon", category: "elemental", ar: "منجل الإعصار القاطع",   rarity: "epic",      element: "wind",      gate: "silver_gold", fourLegendsOnly: false, icon: "assets/forge/wpn_elem_wind.webp",      defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 280, craftTimeSec: 1800, recipe: { mat_steel: 12, mat_boss_shard: 3, mat_blueprint: 1 },                    basePowerBonusPct: 30, powerPerUpgradePct: 3.5, refPrice: 280, effectAr: "15% فرصة لضربة ثانية فورية" },
    wpn_elem_water:     { id: "wpn_elem_water",     kind: "weapon", category: "elemental", ar: "رمح المدّ الثلاثي",     rarity: "epic",      element: "water",     gate: "silver_gold", fourLegendsOnly: false, icon: "assets/forge/wpn_elem_water.webp",     defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 280, craftTimeSec: 1800, recipe: { mat_steel: 12, mat_boss_shard: 3, mat_blueprint: 1 },                    basePowerBonusPct: 30, powerPerUpgradePct: 3.5, refPrice: 280, effectAr: "يمدّد الوقت +3ث ويطفئ قنبلة" },
    wpn_elem_nature:    { id: "wpn_elem_nature",    kind: "weapon", category: "elemental", ar: "عصا الجذور القديمة",    rarity: "epic",      element: "nature",    gate: "silver_gold", fourLegendsOnly: false, icon: "assets/forge/wpn_elem_nature.webp",    defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 280, craftTimeSec: 1800, recipe: { mat_steel: 12, mat_boss_shard: 3, mat_blueprint: 1 },                    basePowerBonusPct: 30, powerPerUpgradePct: 3.5, refPrice: 280, effectAr: "تستعيد +2% متانة بعد كل زعيم" },
    wpn_elem_light:     { id: "wpn_elem_light",     kind: "weapon", category: "elemental", ar: "سيف الفجر المقدّس",     rarity: "legendary", element: "light",     gate: "gold",        fourLegendsOnly: false, icon: "assets/forge/wpn_elem_light.webp",     defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 700, craftTimeSec: 3600, recipe: { mat_steel: 18, mat_boss_shard: 8, mat_energy_core: 3, mat_blueprint: 1 }, basePowerBonusPct: 50, powerPerUpgradePct: 5.0, refPrice: 700, effectAr: "درع ضوئي يبطل أول ضربة قاتلة" },
    wpn_elem_void:      { id: "wpn_elem_void",      kind: "weapon", category: "elemental", ar: "منجل الكسوف المظلم",    rarity: "legendary", element: "void",      gate: "gold",        fourLegendsOnly: false, icon: "assets/forge/wpn_elem_void.webp",      defaultStatus: "coming_soon", defaultSeasonTag: "المرحلة القادمة", craftGold: 700, craftTimeSec: 3600, recipe: { mat_steel: 18, mat_boss_shard: 8, mat_energy_core: 3, mat_blueprint: 1 }, basePowerBonusPct: 50, powerPerUpgradePct: 5.0, refPrice: 700, effectAr: "يمتص 10% من صحة الزعيم عند مطابقة 5" },

    wpn_mythic_inferno: { id: "wpn_mythic_inferno", kind: "weapon", category: "mythic_four_legends", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "نصل الجحيم المتأجج",   rarity: "mythic", element: "fire",   gate: "four_legends", icon: "assets/forge/wpn_mythic_inferno.webp",   defaultStatus: "available", defaultSeasonTag: "أسطوري — ط300–500", blacksmithRecipe: { bp_mythic_inferno: 1, mat_steel: 25, mat_boss_shard: 10, mat_energy_core: 5 }, basePowerBonusPct: 80, powerPerUpgradePct: 6.0, refPrice: 1800, effectAr: "كومبو ×2+ يضاعف ضرر النار +30% ويذيب الجليد كل 4 حركات" },
    wpn_mythic_tempest: { id: "wpn_mythic_tempest", kind: "weapon", category: "mythic_four_legends", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "رمح الصقيع الأبدي",    rarity: "mythic", element: "ice",    gate: "four_legends", icon: "assets/forge/wpn_mythic_glacier.webp",   defaultStatus: "available", defaultSeasonTag: "أسطوري — ط300–500", blacksmithRecipe: { bp_mythic_tempest: 1, mat_steel: 25, mat_boss_shard: 10, mat_energy_core: 5 }, basePowerBonusPct: 80, powerPerUpgradePct: 6.0, refPrice: 1800, effectAr: "يجمّد المؤقت +2ث كل 4 حركات ويبطّئ الزعيم 35%" },
    wpn_mythic_plague:  { id: "wpn_mythic_plague",  kind: "weapon", category: "mythic_four_legends", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "صولجان شجرة العالم",   rarity: "mythic", element: "nature", gate: "four_legends", icon: "assets/forge/wpn_mythic_worldtree.webp", defaultStatus: "available", defaultSeasonTag: "أسطوري — ط300–500", blacksmithRecipe: { bp_mythic_plague: 1,  mat_steel: 25, mat_boss_shard: 10, mat_energy_core: 5 }, basePowerBonusPct: 80, powerPerUpgradePct: 6.0, refPrice: 1800, effectAr: "يقتطع 4% صحة زعيم كل حركة ويستعيد +2 متانة عند البوابات" },
    wpn_mythic_eclipse: { id: "wpn_mythic_eclipse", kind: "weapon", category: "mythic_four_legends", craftedBy: "npc_legendary_blacksmith", playerCraftable: false, fourLegendsOnly: false, ar: "سيف السماء المطلق",    rarity: "mythic", element: "light",  gate: "four_legends", icon: "assets/forge/wpn_mythic_celestial.webp", defaultStatus: "available", defaultSeasonTag: "أسطوري — ط300–500", blacksmithRecipe: { bp_mythic_eclipse: 1, mat_steel: 25, mat_boss_shard: 10, mat_energy_core: 5 }, basePowerBonusPct: 85, powerPerUpgradePct: 6.5, refPrice: 2000, effectAr: "تطهير دائم للضباب و+25% نقاط وحرجة +30% ضد الزعماء" }
  }, GORON_RARE_WEAPONS));

  // Material Alias Map so client payloads using legacy names always resolve cleanly

  // ============================================================================
  // HERO ROOM v2.9.0 — Flexible Ingot Leveling (Lv.1..50), 4 Gear Slots & 4 Chests
  // ============================================================================
  const HERO_LEVEL_CONFIG = Object.freeze({
    maxLevel: 50,
    xpPerIngot: 10,
    dmgPctPerLevel: 1.25,
    critPctPer5Levels: 1.0,
    startTimeSecPer10Levels: 0.5
  });

  function getHeroNextLevelIngots(lvl) {
    const L = Math.max(1, Math.min(HERO_LEVEL_CONFIG.maxLevel, Math.floor(Number(lvl || 1))));
    if (L >= HERO_LEVEL_CONFIG.maxLevel) return 0;
    if (L < 10) return 10 + (L - 1) * 5;
    if (L < 25) return 55 + (L - 10) * 8;
    if (L < 40) return 175 + (L - 25) * 14;
    return 390 + (L - 40) * 25;
  }

  function getHeroNextLevelXp(lvl) {
    return getHeroNextLevelIngots(lvl) * HERO_LEVEL_CONFIG.xpPerIngot;
  }

  function getRemainingIngotsToMaxHero(curLevel, curXp) {
    const L = Math.max(1, Math.min(HERO_LEVEL_CONFIG.maxLevel, Math.floor(Number(curLevel || 1))));
    if (L >= HERO_LEVEL_CONFIG.maxLevel) return 0;
    let totalXpRem = Math.max(0, getHeroNextLevelXp(L) - Math.max(0, Math.floor(Number(curXp || 0))));
    for (let k = L + 1; k < HERO_LEVEL_CONFIG.maxLevel; k++) {
      totalXpRem += getHeroNextLevelXp(k);
    }
    return Math.ceil(totalXpRem / Math.max(1, HERO_LEVEL_CONFIG.xpPerIngot));
  }

  function applyHeroXpGain(curLevel, curXp, addedXp) {
    let level = Math.max(1, Math.min(HERO_LEVEL_CONFIG.maxLevel, Math.floor(Number(curLevel || 1))));
    let xp = Math.max(0, Math.floor(Number(curXp || 0))) + Math.max(0, Math.floor(Number(addedXp || 0)));
    let levelsGained = 0;
    while (level < HERO_LEVEL_CONFIG.maxLevel) {
      const need = getHeroNextLevelXp(level);
      if (need <= 0 || xp < need) break;
      xp -= need;
      level += 1;
      levelsGained += 1;
    }
    if (level >= HERO_LEVEL_CONFIG.maxLevel) xp = 0;
    return { level, xp, nextLevelXp: getHeroNextLevelXp(level), levelsGained };
  }

  const HERO_GEAR_SLOTS = Object.freeze({
    helmet: {
      id: "helmet", ar: "الخوذة", icon: "🪖", statLabelAr: "سرعة شحن المهارة",
      names: { common: "خوذة الحديد الخام", rare: "خوذة السندان المصقول", epic: "خوذة العاصفة الرونية", legendary: "تاج الأساطير الأربعة" },
      statsByRarity: {
        common:    { skillChargePct: 6 },
        rare:      { skillChargePct: 12 },
        epic:      { skillChargePct: 20 },
        legendary: { skillChargePct: 30 }
      }
    },
    armor: {
      id: "armor", ar: "الدرع", icon: "🛡️", statLabelAr: "مقاومة عوائق الزعماء",
      names: { common: "درع الفولاذ البسيط", rare: "درع الحرس البرونزي", epic: "درع الصقيع والكسوف", legendary: "درع السندان الخالد" },
      statsByRarity: {
        common:    { hazardResistPct: 8,  bossDelaySec: 0.5 },
        rare:      { hazardResistPct: 15, bossDelaySec: 1.0 },
        epic:      { hazardResistPct: 24, bossDelaySec: 1.8 },
        legendary: { hazardResistPct: 35, bossDelaySec: 2.5 }
      }
    },
    gloves: {
      id: "gloves", ar: "القفازات", icon: "🧤", statLabelAr: "ضرر السيوف والحرجة",
      names: { common: "قفازات الحدّاد", rare: "قفازات اللهب الحاد", epic: "قفازات صاعقة القمة", legendary: "قبضات الطاغية الأزلي" },
      statsByRarity: {
        common:    { dmgPct: 5,  critPct: 2 },
        rare:      { dmgPct: 10, critPct: 4 },
        epic:      { dmgPct: 20, critPct: 7 },
        legendary: { dmgPct: 32, critPct: 12 }
      }
    },
    boots: {
      id: "boots", ar: "الحذاء", icon: "🥾", statLabelAr: "ثواني البداية والطوابق",
      names: { common: "حذاء الكشّاف", rare: "حذاء عدّاء الزمن", epic: "حذاء وميض الرعد", legendary: "خطوات الأبدية" },
      statsByRarity: {
        common:    { startTimeSec: 1.0, floorTimeSec: 0.3 },
        rare:      { startTimeSec: 2.0, floorTimeSec: 0.6 },
        epic:      { startTimeSec: 3.5, floorTimeSec: 1.0 },
        legendary: { startTimeSec: 5.0, floorTimeSec: 1.5 }
      }
    }
  });

  const HERO_GEAR_CHESTS = Object.freeze({
    chest_common: {
      id: "chest_common", ar: "صندوق عتاد عادي", icon: "📦", img: "assets/hero_gear/chest_common.webp", color: "#94a3b8",
      priceIngots: 15, priceEmbers: 25, acceptsKey: false,
      odds: { common: 80, rare: 18, epic: 2, legendary: 0 },
      pityRarity: "rare", pityEvery: 5,
      pityNoteAr: "عتاد نادر مضمون كل 5 صناديق"
    },
    chest_rare: {
      id: "chest_rare", ar: "صندوق عتاد نادر", icon: "💠", img: "assets/hero_gear/chest_rare.webp", color: "#38bdf8",
      priceIngots: 45, priceEmbers: 0, acceptsKey: true,
      odds: { common: 30, rare: 55, epic: 14, legendary: 1 },
      pityRarity: "epic", pityEvery: 6,
      pityNoteAr: "عتاد ملحمي مضمون كل 6 صناديق (يقبل مفتاح المئويات)"
    },
    chest_epic: {
      id: "chest_epic", ar: "صندوق عتاد ملحمي", icon: "🔮", img: "assets/hero_gear/chest_epic.webp", color: "#a855f7",
      priceIngots: 120, priceEmbers: 0, acceptsKey: false,
      odds: { common: 0, rare: 40, epic: 50, legendary: 10 },
      pityRarity: "legendary", pityEvery: 10, secondaryPityRarity: "epic", secondaryPityEvery: 2,
      pityNoteAr: "ملحمي كل صندوقين • أسطوري مضمون عند 10"
    },
    chest_legendary: {
      id: "chest_legendary", ar: "صندوق عتاد أسطوري", icon: "👑", img: "assets/hero_gear/chest_legendary.webp", color: "#facc15",
      priceIngots: 300, priceEmbers: 0, acceptsKey: false,
      odds: { common: 0, rare: 0, epic: 65, legendary: 35 },
      pityRarity: "legendary", pityEvery: 3,
      pityNoteAr: "عتاد أسطوري مضمون كل 3 صناديق!"
    }
  });

  const HERO_GEAR_SALVAGE_XP = Object.freeze({
    common: 40,
    rare: 140,
    epic: 400,
    legendary: 1200
  });

  function computeHeroStats(heroLevel, equippedGearMap, weaponObj) {
    const lvl = Math.max(1, Math.min(HERO_LEVEL_CONFIG.maxLevel, Math.floor(Number(heroLevel || 1))));
    const stats = {
      level: lvl,
      dmgPct: Number(((lvl - 1) * HERO_LEVEL_CONFIG.dmgPctPerLevel).toFixed(2)),
      critPct: Math.floor(lvl / 5) * HERO_LEVEL_CONFIG.critPctPer5Levels,
      startTimeSec: Math.floor(lvl / 10) * HERO_LEVEL_CONFIG.startTimeSecPer10Levels,
      floorTimeSec: 0,
      skillChargePct: 0,
      hazardResistPct: 0,
      bossDelaySec: 0
    };
    const eq = equippedGearMap && typeof equippedGearMap === "object" ? equippedGearMap : {};
    Object.values(eq).forEach((g) => {
      if (!g || !g.slot || !g.rarity) return;
      const slotMeta = HERO_GEAR_SLOTS[g.slot];
      const st = slotMeta && slotMeta.statsByRarity && slotMeta.statsByRarity[g.rarity];
      if (!st) return;
      if (st.dmgPct) stats.dmgPct = Number((stats.dmgPct + st.dmgPct).toFixed(2));
      if (st.critPct) stats.critPct += st.critPct;
      if (st.startTimeSec) stats.startTimeSec = Number((stats.startTimeSec + st.startTimeSec).toFixed(2));
      if (st.floorTimeSec) stats.floorTimeSec = Number((stats.floorTimeSec + st.floorTimeSec).toFixed(2));
      if (st.skillChargePct) stats.skillChargePct += st.skillChargePct;
      if (st.hazardResistPct) stats.hazardResistPct += st.hazardResistPct;
      if (st.bossDelaySec) stats.bossDelaySec = Number((stats.bossDelaySec + st.bossDelaySec).toFixed(2));
    });
    const w = weaponObj || {};
    const wLvl = Math.max(0, Math.min(11, Math.floor(Number(w.upgrade_level || 0))));
    const wUpMult = wLvl >= 11 ? 2.55 : (1 + wLvl * 0.12);
    const wRarMult = ({ common: 1.0, uncommon: 1.05, rare: 1.10, epic: 1.18, legendary: 1.28, mythic: 1.40 })[String(w.rarity || "common").toLowerCase()] || 1.0;
    const totalMult = wUpMult * wRarMult * (1 + stats.dmgPct / 100);
    const utilityBonus = Math.round(stats.critPct * 4 + stats.skillChargePct * 3 + stats.hazardResistPct * 3 + stats.startTimeSec * 12 + stats.floorTimeSec * 25);
    stats.powerScore = Math.max(100, Math.round(totalMult * 100 + utilityBonus));
    return stats;
  }


  // v3.0.1 Foundation: Endless Survival Battle («معركة البقاء اللانهائي» — F501+, dedicated arena in upcoming update)
  const ENDLESS_SURVIVAL_CONFIG = Object.freeze({
    enabled: false,
    status: "coming_soon_foundation",
    titleAr: "معركة البقاء اللانهائي",
    moduleFile: "js/endless_survival_battle.js",
    unlockRequirementFloor: 500,
    startFloor: 501,
    resetFloorOnExitOrDefeat: 500,
    singlePushOnly: true,
    noteAr: "ساحة خاصة فوق الطابق 500 تبدأ من ط501 بتصاعد مستمر وزعماء جدد لتحقيق أعلى طابق دفعة واحدة؛ وعند الانسحاب أو الخسارة يعود اللاعب للطابق 500."
  });

  function getResumeStartFloor(highestFloor, wantEndless = false) {
    const hi = Math.max(0, Math.floor(Number(highestFloor || 0)));
    // Endless Survival always begins fresh at F501 (resets to F500 on retreat or defeat!)
    if (wantEndless && hi >= 500) return ENDLESS_SURVIVAL_CONFIG.startFloor;
    if (hi <= 10) return 1;
    // Standard Towers (1..500): start at highest - 10 aligned down to nearest multiple of 5 (max 490)
    const clampedHi = Math.min(500, hi);
    return Math.max(1, Math.min(490, Math.floor((clampedHi - 10) / 5) * 5));
  }

  const MATERIAL_ALIASES = Object.freeze({
    scrap_metal: "mat_scrap",
    refined_steel: "mat_steel",
    boss_shard: "mat_boss_shard",
    energy_core: "mat_energy_core",
    protect_stone: "mat_protect_stone",
    crude_oil: "mat_crude_oil",
    volcanic_ash: "mat_volcanic_ash",
    frost_shard: "mat_frost_shard",
    storm_crystal: "mat_storm_crystal",
    crimson_venom: "mat_crimson_venom",
    eclipse_dust: "mat_eclipse_dust",
    molten_obsidian: "mat_molten_obsidian",
    chrono_gears: "mat_chrono_gears",
    anvil_essence: "mat_anvil_essence",
    guardian_heart: "mat_guardian_heart",
    blank_rune: "mat_blank_rune"
  });

  function normalizeMaterialId(rawId) {
    const s = String(rawId || "").trim();
    return MATERIAL_ALIASES[s] || s;
  }

  function getItem(itemId) {
    const id = normalizeMaterialId(itemId);
    return MATERIALS[id] || LIMITED_TOOLS[id] || WEAPONS[id] || RUNES[id] || null;
  }

  function getAllItems() {
    return Object.assign({}, MATERIALS, LIMITED_TOOLS, WEAPONS);
  }

  function resolveItemAvailability(itemId, catalogOverrides) {
    const item = getItem(itemId);
    if (!item) return { status: AVAILABILITY_STATES.DISABLED, seasonTag: "غير متوفر" };
    const override = catalogOverrides && catalogOverrides.items && catalogOverrides.items[itemId];
    const status = (override && override.status) || item.defaultStatus || AVAILABILITY_STATES.AVAILABLE;
    const seasonTag = (override && override.seasonTag) || item.defaultSeasonTag || "الموسم 1";
    return { status, seasonTag };
  }

  function buildDefaultAdminCatalogConfig() {
    const all = getAllItems();
    const items = {};
    Object.keys(all).forEach((id) => {
      items[id] = { status: all[id].defaultStatus, seasonTag: all[id].defaultSeasonTag };
    });
    const towers = {};
    Object.keys(TOWERS).forEach((tid) => {
      towers[tid] = {
        status: TOWERS[tid].defaultStatus,
        seasonTag: TOWERS[tid].defaultSeasonTag,
        poolInjectionRate: TOWERS[tid].defaultPoolInjectionRate || 0.75,
        stabilizationRate: TOWERS[tid].stabilizationRate || 0.08,
        fourLegendsRate: TOWERS[tid].fourLegendsRate || 0.05
      };
    });
    return {
      version: CATALOG_VERSION,
      items,
      towers,
      blacksmith: {
        buy_enabled: true,
        sell_enabled: true,
        buy_rate: ECONOMY_RULES.blacksmithBuyRate,
        sell_markup: ECONOMY_RULES.blacksmithSellMarkup
      },
      updated_at: Date.now()
    };
  }

  function calculateBlacksmithSellPrice(itemId, customMarkup) {
    const item = getItem(itemId);
    if (!item) return null;
    if (Number.isFinite(item.fixedSellPrice) && item.fixedSellPrice > 0) {
      const baseCost = Math.round(item.fixedSellPrice / (1 + ECONOMY_RULES.blacksmithSellMarkup));
      return { itemId, baseCost, sellPrice: item.fixedSellPrice, markupPct: Math.round(ECONOMY_RULES.blacksmithSellMarkup * 100) };
    }
    if (Number.isFinite(item.craftCostEmbers) && item.craftCostEmbers > 0) {
      return { itemId, baseCost: item.craftCostEmbers, sellPrice: item.craftCostEmbers, markupPct: 0 };
    }
    if (!item.blacksmithRecipe) return null;
    const markup = Number.isFinite(customMarkup) ? customMarkup : ECONOMY_RULES.blacksmithSellMarkup;
    let baseCost = 0;
    Object.keys(item.blacksmithRecipe).forEach((matId) => {
      const mat = MATERIALS[matId];
      const qty = Number(item.blacksmithRecipe[matId] || 0);
      if (mat && qty > 0) baseCost += mat.refPrice * qty;
    });
    const sellPrice = Math.ceil(baseCost * (1 + markup));
    return { itemId, baseCost, sellPrice, markupPct: Math.round(markup * 100) };
  }

  function evaluateBlacksmithBuyback(itemId, qty, quality) {
    const id = normalizeMaterialId(itemId);
    const item = MATERIALS[id];
    const amount = Math.floor(Number(qty));
    if (!item || !Number.isFinite(amount) || amount <= 0) {
      return { accepted: false, reason: "INVALID_ITEM_OR_QTY" };
    }
    if (!item.blacksmithBuys) {
      return { accepted: false, reason: "ITEM_NOT_BUYABLE_BY_NPC", quoteAr: "مخطوطات القمة الأسطورية لا تُباع مقابل عملات — استثمرها في صياغة سلاح يليق بالقمة!" };
    }
    if (quality === ITEM_QUALITIES.LOW_GRADE) {
      return { accepted: false, reason: "LOW_GRADE_REJECTED", quoteAr: LEGENDARY_BLACKSMITH.lowGradeRejectionQuoteAr };
    }
    const unitPrice = Math.max(1, Math.round(item.refPrice * ECONOMY_RULES.blacksmithBuyRate));
    return { accepted: true, itemId: id, qty: amount, unitPrice, totalPayout: unitPrice * amount };
  }

  // Constitution v3.2 Section 2.3: 75% Pool | 8% Stabilization Reserve | 5% Four Legends | 12% Platform
  function calculateSixHourPoolAllocation(totalEntryFees, towerAdminOverride) {
    const gross = Math.max(0, Number(totalEntryFees) || 0);
    const requestedInjection = towerAdminOverride && Number.isFinite(towerAdminOverride.poolInjectionRate)
      ? towerAdminOverride.poolInjectionRate
      : ECONOMY_RULES.lootPoolInjectionRate;
    const safeInjectionRate = Math.min(Math.max(requestedInjection, 0.50), ECONOMY_RULES.lootPoolMaxAdminRate);
    const stabilizationRate = ECONOMY_RULES.stabilizationReserveRate;
    const fourLegendsRate = ECONOMY_RULES.fourLegendsPoolRate;
    const platformRate = Number(Math.max(0.05, 1 - safeInjectionRate - stabilizationRate - fourLegendsRate).toFixed(4));

    const injectedLootPool = Number((gross * safeInjectionRate).toFixed(2));
    const steadyPool = Number((injectedLootPool * 0.75).toFixed(2));
    const jackpotPool = Number((injectedLootPool * 0.25).toFixed(2));
    const stabilizationShare = Number((gross * stabilizationRate).toFixed(2));
    const fourLegendsShare = Number((gross * fourLegendsRate).toFixed(2));
    const platformMargin = Number((gross - injectedLootPool - stabilizationShare - fourLegendsShare).toFixed(2));

    return {
      grossEntryFees: gross,
      windowHours: ECONOMY_RULES.lootPoolWindowHours,
      injectionRate: safeInjectionRate,
      stabilizationRate,
      fourLegendsRate,
      platformRate,
      injectedLootPool,
      steadyPool,
      jackpotPool,
      stabilizationShare,
      fourLegendsShare,
      platformMargin
    };
  }

  // Addendum v3.2.1 Exact BossHP(T, F) Formula
  function calculateBossHp(towerTierOrId, floorNum) {
    let tier = Number(towerTierOrId || 1);
    if (!Number.isFinite(tier) || tier < 1) {
      const tObj = TOWERS[towerTierOrId];
      tier = (tObj && tObj.tier) || 1;
    }
    const f = Math.max(1, Math.min(500, Math.floor(Number(floorNum) || 1)));
    return Math.round(180 * Math.pow(1.85, tier - 1) * (1 + 0.045 * f + 0.00018 * f * f));
  }

  function getFloorDifficulty(floorNum, towerTierOrId = 1) {
    const f = Math.max(1, Math.min(500, Math.floor(Number(floorNum) || 1)));
    const band = TOWER_DIFFICULTY_BANDS.find((b) => f >= b.minFloor && f <= b.maxFloor) || TOWER_DIFFICULTY_BANDS[0];
    return Object.assign({}, band, {
      floor: f,
      bossHp: calculateBossHp(towerTierOrId, f),
      isBossGate: f % 5 === 0,
      isCenturyBoss: f % 100 === 0,
      isMilestoneCheckpoint: MILESTONE_CHECKPOINTS.includes(f),
      isSummit500: f === 500
    });
  }

  // v4.2.0: Unified Weapon Power Multiplier Formula (Mythic +1 === Epic +10 === 3.20x!)
  function computeWeaponPowerMult(rarity, upgradeLevel = 0) {
    const r = String(rarity || "common").toLowerCase();
    const lvl = Math.max(0, Math.min(14, Math.floor(Number(upgradeLevel || 0))));
    if (r === "mythic") {
      if (lvl <= 0) return 2.95;
      if (lvl === 1) return 3.20; // Exact seam: Mythic +1 === Epic +10!
      if (lvl >= 11) return Number((6.80 + (lvl - 10) * 0.80).toFixed(2)); // +SS = 7.60x
      return Number((3.20 + (lvl - 1) * 0.40).toFixed(2)); // +10 = 6.80x
    }
    const cfg = {
      common:    { base: 1.00, step: 0.10 },  // +10 = 2.00x
      uncommon:  { base: 1.08, step: 0.11 },  // +10 = 2.18x
      rare:      { base: 1.18, step: 0.14 },  // +10 = 2.58x
      epic:      { base: 1.35, step: 0.185 }, // +10 = 3.20x!
      legendary: { base: 1.50, step: 0.19 }   // +10 = 3.40x
    }[r] || { base: 1.00, step: 0.10 };
    return Number((cfg.base + lvl * cfg.step).toFixed(3));
  }

  function canEquipWeaponInTower(weaponId, towerId) {
    const wpn = WEAPONS[weaponId];
    const tower = TOWERS[towerId];
    if (!wpn || !tower) return { allowed: false, reason: "INVALID_WEAPON_OR_TOWER", messageAr: "بيانات السلاح أو البرج غير صالحة." };
    const isMythic = Boolean(wpn.fourLegendsOnly || wpn.rarity === "mythic" || String(wpn.id || "").startsWith("wpn_mythic_"));
    const isTowerFive = Boolean(tower.type === "four_legends" || towerId === "tower_four_legends");
    if (isMythic && !isTowerFive) {
      return {
        allowed: false,
        reason: "MYTHIC_FOUR_LEGENDS_ONLY",
        messageAr: "🚫 يُمنع استخدام الأسلحة الأسطورية خارج البرج الخامس — مخصّصة حصراً لبرج السندان المطلق!"
      };
    }
    if (isTowerFive && !isMythic) {
      return {
        allowed: false,
        reason: "TOWER_FIVE_REQUIRES_MYTHIC",
        messageAr: "👑 يستحيل دخول البرج الخامس (برج السندان المطلق) بدون سلاح أسطوري (Mythic) مجهّز! اصنع سلاحاً أسطورياً عند غورون أولاً."
      };
    }
    return { allowed: true };
  }

  function getNormalizedGateDropTable(gateId, floorNum, catalogOverrides) {
    const gate = EXTRACTION_GATES[gateId];
    if (!gate) return [];
    const activeEntries = [];
    let totalWeight = 0;

    Object.keys(gate.lootWeights).forEach((itemId) => {
      const avail = resolveItemAvailability(itemId, catalogOverrides);
      if (avail.status !== AVAILABILITY_STATES.AVAILABLE) return;
      if (itemId === "mat_volcanic_ash" && gateId === "bronze" && floorNum < 100) return;
      if (itemId === "mat_boss_shard" && gate.minFloorForShard && floorNum < gate.minFloorForShard) return;
      if (itemId === "mat_energy_core" && gate.minFloorForCore && floorNum < gate.minFloorForCore) return;
      if ((itemId === "mat_blueprint" || itemId === "mat_goron_blueprint") && gate.minFloorForBlueprint && floorNum < gate.minFloorForBlueprint) return;
      const w = Number(gate.lootWeights[itemId] || 0);
      if (w > 0) {
        activeEntries.push({ itemId, weight: w });
        totalWeight += w;
      }
    });

    if (totalWeight <= 0) return [];
    return activeEntries.map((e) => ({
      itemId: e.itemId,
      weight: e.weight,
      probability: e.weight / totalWeight
    }));
  }

  function validateMarketPrice(itemId, listingPrice, catalogOverrides, quality, hasAnvilPass = false) {
    const id = normalizeMaterialId(itemId);
    const item = getItem(id);
    if (!item) return { valid: false, reason: "UNKNOWN_ITEM" };
    const avail = resolveItemAvailability(id, catalogOverrides);
    if (avail.status !== AVAILABILITY_STATES.AVAILABLE) return { valid: false, reason: "ITEM_NOT_AVAILABLE" };
    if (item.kind === "limited_tool") return { valid: false, reason: "BLACKSMITH_EXCLUSIVE_NOT_LISTABLE" };
    if (quality === ITEM_QUALITIES.LOW_GRADE) return { valid: false, reason: "SOULBOUND_LOW_GRADE_NOT_LISTABLE" };

    const isMaterial = Boolean(MATERIALS[id]);
    const minFactor = isMaterial ? ECONOMY_RULES.marketMaterialMinFactor : ECONOMY_RULES.marketWeaponMinFactor;
    const refP = Math.max(1, Number(item.refPrice || item.craftCostEmbers || item.craftGold || 10));
    const minAllowed = Math.max(1, Math.ceil(refP * minFactor));
    const maxAllowed = Math.max(minAllowed, Math.floor(refP * ECONOMY_RULES.marketMaxFactor));
    const price = Number(listingPrice);

    if (!Number.isFinite(price) || price < minAllowed || price > maxAllowed) {
      return { valid: false, reason: "PRICE_OUT_OF_BOUNDS", minAllowed, maxAllowed, refPrice: refP };
    }
    const taxRate = hasAnvilPass ? ECONOMY_RULES.marketPassSaleTaxRate : ECONOMY_RULES.marketSaleTaxRate;
    const tax = Number((price * taxRate).toFixed(2));
    const reserveTax = Number((price * ECONOMY_RULES.marketReserveTaxShare).toFixed(2));
    const platformTax = Number(Math.max(0, tax - reserveTax).toFixed(2));
    const sellerNet = Number((price - tax).toFixed(2));
    return { valid: true, price, tax, taxRate, reserveTax, platformTax, sellerNet, minAllowed, maxAllowed, refPrice: refP };
  }

  function getElementMultiplier(attackerElement, defenderElement) {
    if (!attackerElement || attackerElement === "none" || !defenderElement || defenderElement === "none") return 1.0;
    const advantagedAgainst = ELEMENT_ADVANTAGE[attackerElement] || [];
    return advantagedAgainst.includes(defenderElement) ? 1.25 : 1.0;
  }

  return {
    CATALOG_VERSION,
    AVAILABILITY_STATES,
    ITEM_QUALITIES,
    RARITY_ORDER,
    RARITY_META,
    ELEMENTS,
    ELEMENT_ADVANTAGE,
    ECONOMY_RULES,
    LEGENDARY_BLACKSMITH,
    MILESTONE_CHECKPOINTS,
    CENTURY_WARP_FLOORS,
    TOWER_DIFFICULTY_BANDS,
    TOWERS,
    UPGRADE_TABLE,
    FORGE_SUBSTATS_POOL,
    EXTRACTION_GATES,
    MATERIALS,
    MATERIAL_ALIASES,
    LIMITED_TOOLS,
    RUNES,
    GORON_RARE_WEAPONS,
    WEAPONS,
    normalizeMaterialId,
    getItem,
    getAllItems,
    resolveItemAvailability,
    buildDefaultAdminCatalogConfig,
    calculateBlacksmithSellPrice,
    evaluateBlacksmithBuyback,
    calculateSixHourPoolAllocation,
    calculateBossHp,
    getFloorDifficulty,
    computeWeaponPowerMult,
    canEquipWeaponInTower,
    getNormalizedGateDropTable,
    validateMarketPrice,
    HERO_LEVEL_CONFIG,
    HERO_GEAR_SLOTS,
    HERO_GEAR_CHESTS,
    HERO_GEAR_SALVAGE_XP,
    getHeroNextLevelIngots,
    getHeroNextLevelXp,
    applyHeroXpGain,
    computeHeroStats,
    ENDLESS_SURVIVAL_CONFIG,
    getRemainingIngotsToMaxHero,
    getResumeStartFloor,
    getElementMultiplier
  };
})();

if (typeof window !== "undefined") {
  ForgeCatalog.appVersion = "4.2.0";
  ForgeCatalog.build = 158;
  ForgeCatalog.NPCS = {
    npc_legendary_blacksmith: {
      id: "npc_legendary_blacksmith",
      ar: ForgeCatalog.LEGENDARY_BLACKSMITH.nameAr,
      nameAr: ForgeCatalog.LEGENDARY_BLACKSMITH.nameAr,
      category: "npc",
      rarity: "ss_plus",
      icon: "assets/forge/goron_blacksmith_stage.webp",
      rank: "+SS"
    }
  };
  ForgeCatalog.getAllAssetPaths = function () {
    const set = new Set();
    const groups = [ForgeCatalog.MATERIALS, ForgeCatalog.WEAPONS, ForgeCatalog.LIMITED_TOOLS, ForgeCatalog.RUNES, ForgeCatalog.NPCS];
    groups.forEach((g) => {
      Object.values(g || {}).forEach((it) => { if (it && it.icon) set.add(it.icon); });
    });
    return Array.from(set);
  };
  window.FORGE_CATALOG = ForgeCatalog;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = ForgeCatalog;
}
