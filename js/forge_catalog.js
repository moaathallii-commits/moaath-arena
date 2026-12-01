// Moaath Arena — Unified Forge Catalog v2.0.0 (Build #105)
(function (global) {
  "use strict";

  const FORGE_CATALOG = {
    version: "2.0.0",
    appVersion: "1.6.0",
    build: 105,
    workerUrl: "https://moaath-arena-forge-worker.moaathallii.workers.dev",
    TOWERS: [
  {
    "id": "tower_flame",
    "nameAr": "برج اللهب",
    "element": "fire",
    "floors": 25,
    "recommendedPower": 220
  },
  {
    "id": "tower_frost",
    "nameAr": "برج الصقيع",
    "element": "ice",
    "floors": 25,
    "recommendedPower": 260
  },
  {
    "id": "tower_roots",
    "nameAr": "برج الجذور",
    "element": "nature",
    "floors": 30,
    "recommendedPower": 320
  },
  {
    "id": "tower_dawn",
    "nameAr": "برج الفجر",
    "element": "light",
    "floors": 35,
    "recommendedPower": 400
  },
  {
    "id": "tower_four_legends",
    "nameAr": "برج الأساطير الأربعة",
    "element": "mythic",
    "floors": 50,
    "recommendedPower": 650,
    "mythicExclusive": true
  }
],
    MATERIALS: {
  "mat_scrap": {
    "id": "mat_scrap",
    "nameAr": "خردة معدنية",
    "category": "material",
    "rarity": "common",
    "icon": "assets/forge/mat_scrap.webp"
  },
  "mat_steel": {
    "id": "mat_steel",
    "nameAr": "فولاذ مصهور",
    "category": "material",
    "rarity": "uncommon",
    "icon": "assets/forge/mat_steel.webp"
  },
  "mat_boss_shard": {
    "id": "mat_boss_shard",
    "nameAr": "شظية الزعيم",
    "category": "material",
    "rarity": "epic",
    "icon": "assets/forge/mat_boss_shard.webp"
  },
  "mat_energy_core": {
    "id": "mat_energy_core",
    "nameAr": "نواة الطاقة",
    "category": "material",
    "rarity": "epic",
    "icon": "assets/forge/mat_energy_core.webp"
  },
  "mat_protect_stone": {
    "id": "mat_protect_stone",
    "nameAr": "حجر الحماية",
    "category": "material",
    "rarity": "legendary",
    "icon": "assets/forge/mat_protect_stone.webp"
  },
  "mat_blueprint": {
    "id": "mat_blueprint",
    "nameAr": "مخطط التصنيع",
    "category": "material",
    "rarity": "rare",
    "icon": "assets/forge/mat_blueprint.webp"
  }
},
    WEAPONS: {
  "wpn_iron_blade": {
    "id": "wpn_iron_blade",
    "nameAr": "نصل الحديد",
    "category": "basic",
    "rarity": "common",
    "icon": "assets/forge/wpn_iron_blade.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 150
  },
  "wpn_copper_watch": {
    "id": "wpn_copper_watch",
    "nameAr": "ساعة النحاس",
    "category": "basic",
    "rarity": "uncommon",
    "icon": "assets/forge/wpn_copper_watch.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 155
  },
  "wpn_spark_sword": {
    "id": "wpn_spark_sword",
    "nameAr": "سيف الشرارة",
    "category": "basic",
    "rarity": "rare",
    "icon": "assets/forge/wpn_spark_sword.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 160
  },
  "wpn_bomb_hammer": {
    "id": "wpn_bomb_hammer",
    "nameAr": "مطرقة القنابل",
    "category": "basic",
    "rarity": "rare",
    "icon": "assets/forge/wpn_bomb_hammer.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 165
  },
  "wpn_hunter_dagger": {
    "id": "wpn_hunter_dagger",
    "nameAr": "خنجر الصياد",
    "category": "basic",
    "rarity": "uncommon",
    "icon": "assets/forge/wpn_hunter_dagger.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 170
  },
  "wpn_tome_scepter": {
    "id": "wpn_tome_scepter",
    "nameAr": "صولجان الكتاب",
    "category": "basic",
    "rarity": "epic",
    "icon": "assets/forge/wpn_tome_scepter.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 175
  },
  "wpn_guardian_axe": {
    "id": "wpn_guardian_axe",
    "nameAr": "فأس الحارس",
    "category": "basic",
    "rarity": "rare",
    "icon": "assets/forge/wpn_guardian_axe.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 180
  },
  "wpn_chrono_blade": {
    "id": "wpn_chrono_blade",
    "nameAr": "سيف الزمن",
    "category": "basic",
    "rarity": "epic",
    "icon": "assets/forge/wpn_chrono_blade.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 185
  },
  "wpn_golden_sovereign": {
    "id": "wpn_golden_sovereign",
    "nameAr": "نصل العرش الذهبي",
    "category": "basic",
    "rarity": "legendary",
    "icon": "assets/forge/wpn_golden_sovereign.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 190
  },
  "wpn_survivor_amulet": {
    "id": "wpn_survivor_amulet",
    "nameAr": "تميمة الناجي",
    "category": "basic",
    "rarity": "epic",
    "icon": "assets/forge/wpn_survivor_amulet.webp",
    "tier": "basic",
    "maxLevel": 10,
    "basePower": 195
  },
  "wpn_elem_fire": {
    "id": "wpn_elem_fire",
    "nameAr": "سيف اللهب",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_fire.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_ice": {
    "id": "wpn_elem_ice",
    "nameAr": "نصل الجليد",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_ice.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_lightning": {
    "id": "wpn_elem_lightning",
    "nameAr": "رمح البرق",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_lightning.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_poison": {
    "id": "wpn_elem_poison",
    "nameAr": "خنجر السم",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_poison.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_earth": {
    "id": "wpn_elem_earth",
    "nameAr": "مطرقة الأرض",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_earth.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_wind": {
    "id": "wpn_elem_wind",
    "nameAr": "قوس الرياح",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_wind.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_water": {
    "id": "wpn_elem_water",
    "nameAr": "صولجان الماء",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_water.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_nature": {
    "id": "wpn_elem_nature",
    "nameAr": "عصا الطبيعة",
    "category": "elemental",
    "rarity": "epic",
    "icon": "assets/forge/wpn_elem_nature.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_light": {
    "id": "wpn_elem_light",
    "nameAr": "سيف الضوء",
    "category": "elemental",
    "rarity": "legendary",
    "icon": "assets/forge/wpn_elem_light.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_elem_void": {
    "id": "wpn_elem_void",
    "nameAr": "نصل الفراغ",
    "category": "elemental",
    "rarity": "legendary",
    "icon": "assets/forge/wpn_elem_void.webp",
    "tier": "elemental",
    "maxLevel": 12,
    "basePower": 240
  },
  "wpn_mythic_inferno": {
    "id": "wpn_mythic_inferno",
    "nameAr": "نصل البركان الخارق",
    "category": "mythic",
    "rarity": "mythic",
    "icon": "assets/forge/wpn_mythic_inferno.webp",
    "tier": "mythic",
    "maxLevel": 15,
    "basePower": 450
  },
  "wpn_mythic_glacier": {
    "id": "wpn_mythic_glacier",
    "nameAr": "قلب الصقيع الأسطوري",
    "category": "mythic",
    "rarity": "mythic",
    "icon": "assets/forge/wpn_mythic_glacier.webp",
    "tier": "mythic",
    "maxLevel": 15,
    "basePower": 450
  },
  "wpn_mythic_worldtree": {
    "id": "wpn_mythic_worldtree",
    "nameAr": "جذر العالم الخارق",
    "category": "mythic",
    "rarity": "mythic",
    "icon": "assets/forge/wpn_mythic_worldtree.webp",
    "tier": "mythic",
    "maxLevel": 15,
    "basePower": 450
  },
  "wpn_mythic_celestial": {
    "id": "wpn_mythic_celestial",
    "nameAr": "فجر السماء الأسطوري",
    "category": "mythic",
    "rarity": "mythic",
    "icon": "assets/forge/wpn_mythic_celestial.webp",
    "tier": "mythic",
    "maxLevel": 15,
    "basePower": 450
  }
},
    LIMITED_TOOLS: {
  "tool_instant_extract": {
    "id": "tool_instant_extract",
    "nameAr": "مفتاح الاستخراج الفوري",
    "category": "tool",
    "rarity": "ss_plus",
    "icon": "assets/forge/tool_instant_extract.webp",
    "exclusiveNPC": "npc_legendary_blacksmith",
    "maxStack": 5
  },
  "tool_bomb_detector": {
    "id": "tool_bomb_detector",
    "nameAr": "كاشف القنابل",
    "category": "tool",
    "rarity": "ss_plus",
    "icon": "assets/forge/tool_bomb_detector.webp",
    "exclusiveNPC": "npc_legendary_blacksmith",
    "maxStack": 5
  },
  "tool_chrono_vial": {
    "id": "tool_chrono_vial",
    "nameAr": "قارورة تجميد الزمن",
    "category": "tool",
    "rarity": "ss_plus",
    "icon": "assets/forge/tool_chrono_vial.webp",
    "exclusiveNPC": "npc_legendary_blacksmith",
    "maxStack": 5
  },
  "tool_field_oil": {
    "id": "tool_field_oil",
    "nameAr": "زيت الصيانة الميداني",
    "category": "tool",
    "rarity": "ss_plus",
    "icon": "assets/forge/tool_field_oil.webp",
    "exclusiveNPC": "npc_legendary_blacksmith",
    "maxStack": 5
  },
  "tool_arcane_charge": {
    "id": "tool_arcane_charge",
    "nameAr": "شحنة الكتاب السحري",
    "category": "tool",
    "rarity": "ss_plus",
    "icon": "assets/forge/tool_arcane_charge.webp",
    "exclusiveNPC": "npc_legendary_blacksmith",
    "maxStack": 5
  },
  "tool_master_temper": {
    "id": "tool_master_temper",
    "nameAr": "مطرقة الصقل الأسطورية",
    "category": "tool",
    "rarity": "ss_plus",
    "icon": "assets/forge/tool_master_temper.webp",
    "exclusiveNPC": "npc_legendary_blacksmith",
    "maxStack": 5
  }
},
    NPCS: {
  "npc_legendary_blacksmith": {
    "id": "npc_legendary_blacksmith",
    "nameAr": "الحداد الأسطوري",
    "category": "npc",
    "rarity": "ss_plus",
    "icon": "assets/forge/npc_legendary_blacksmith.webp",
    "rank": "SS+"
  }
},
    getAllAssetPaths() {
      const items = [
        ...Object.values(this.MATERIALS),
        ...Object.values(this.WEAPONS),
        ...Object.values(this.LIMITED_TOOLS),
        ...Object.values(this.NPCS),
      ];
      return items.map((x) => x.icon);
    },
    getItem(id) {
      return this.WEAPONS[id] || this.MATERIALS[id] || this.LIMITED_TOOLS[id] || this.NPCS[id] || null;
    }
  };

  global.FORGE_CATALOG = FORGE_CATALOG;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = FORGE_CATALOG;
  }
})(typeof window !== "undefined" ? window : globalThis);
