/**
 * Infinite Evolution -- Heavy Siege & Wide AoE Arsenal (15 Units, v4.5.1 #451)
 * Balanced GDD Pricing + True 4.0s-5.0s Heavy Cadence + Wide AoE Multi-Hit Pulses!
 */

export const SIEGE_ITEMS_15 = Object.freeze([
  // --- 5 PRIMARY HEAVY SIEGE WEAPONS ---
  {
    id: 'wpn_pri_siege_01', slot: 'primary', tier: 'std', index: 16,
    nameAr: '\u0645\u062f\u0641\u0639 \u0627\u0644\u0647\u0627\u0648\u0646 \u0627\u0644\u0627\u0631\u062a\u062c\u0627\u062c\u064a', nameEn: 'Concussive Siege Mortar',
    asset: 'assets/items/wpn_pri_siege_01.webp', coinPrice: 2150, allowCoins: true, allowDirect: true,
    vfxFamily: 'sonic', basePatternId: 71, isSiege: true,
    siegeCooldown: 4.0, siegeMultiHit: 2, siegeAoeRadius: 5.4, siegeProjKey: 'proj_07_sonic_wave',
    perkAr: '\u0642\u0630\u064a\u0641\u0629 \u062b\u0642\u064a\u0644\u0629 \u0643\u0644 4\u062b \u2022 \u0627\u0646\u0641\u062c\u0627\u0631 5.4\u0645 \u0648\u062f\u0641\u0639 \u0644\u0644\u062e\u0644\u0641', perkEn: 'Heavy shell every 4.0s -- 5.4m AoE + knockback',
    stats: { damage: 1850, fireRate: 0.25, projSpeed: 980 }
  },
  {
    id: 'wpn_pri_siege_02', slot: 'primary', tier: 'std', index: 17,
    nameAr: '\u0642\u0627\u0630\u0641 \u0627\u0644\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u062d\u0631\u0627\u0631\u064a\u0629', nameEn: 'Magma Storm Cannon',
    asset: 'assets/items/wpn_pri_siege_02.webp', coinPrice: 2450, allowCoins: true, allowDirect: true,
    vfxFamily: 'incendiary', basePatternId: 14, isSiege: true,
    siegeCooldown: 4.2, siegeMultiHit: 2, siegeAoeRadius: 6.0, siegeProjKey: 'proj_14_cluster_fire',
    perkAr: '\u0642\u0630\u064a\u0641\u0629 \u0635\u0647\u0627\u0631\u0629 \u0643\u0644 4.2\u062b \u2022 \u062d\u0631\u0642 \u0645\u0633\u062a\u0645\u0631 6\u0645', perkEn: 'Magma shell every 4.2s -- 6.0m burn blast',
    stats: { damage: 2150, fireRate: 0.24, projSpeed: 960 }
  },
  {
    id: 'wpn_pri_siege_vip_01', slot: 'primary', tier: 'vip', index: 11,
    nameAr: '\u0645\u062f\u0641\u0639 \u0627\u0644\u0635\u062f\u0645\u0629 EMP', nameEn: 'EMP Shockwave Siege',
    asset: 'assets/items/wpn_pri_siege_vip_01.webp', coinPrice: 7400, allowCoins: true, allowDirect: true,
    vfxFamily: 'volt', basePatternId: 35, isSiege: true,
    siegeCooldown: 4.5, siegeMultiHit: 3, siegeAoeRadius: 7.2, siegeProjKey: 'proj_15_quantum_pulse', siegeClearBullets: true,
    perkAr: '\u0645\u0648\u062c\u0629 EMP \u0643\u0644 4.5\u062b \u2022 \u062a\u0645\u0633\u062d \u0627\u0644\u0631\u0635\u0627\u0635 \u0648\u062a\u0635\u0639\u0642 7.2\u0645', perkEn: 'EMP wave every 4.5s -- clears bullets + 7.2m stun',
    stats: { damage: 4600, fireRate: 0.22, projSpeed: 1040 }
  },
  {
    id: 'wpn_pri_siege_vip_02', slot: 'primary', tier: 'vip', index: 12,
    nameAr: '\u0645\u062f\u0641\u0639 \u0627\u0644\u062a\u062c\u0645\u064a\u062f \u0627\u0644\u0633\u0627\u062d\u0642', nameEn: 'Cryo Meteor Siege',
    asset: 'assets/items/wpn_pri_siege_vip_02.webp', coinPrice: 8200, allowCoins: true, allowDirect: true,
    vfxFamily: 'cryo', basePatternId: 25, isSiege: true,
    siegeCooldown: 4.6, siegeMultiHit: 3, siegeAoeRadius: 7.0, siegeProjKey: 'proj_13_cryo_storm', siegeSplitShards: 4,
    perkAr: '\u0646\u064a\u0632\u0643 \u062c\u0644\u064a\u062f\u064a \u0643\u0644 4.6\u062b \u2022 \u0634\u0638\u0627\u064a\u0627 \u0628\u0644\u0648\u0631\u064a\u0629 \u0648\u062a\u062c\u0645\u064a\u062f', perkEn: 'Cryo meteor every 4.6s -- freeze + shatter shards',
    stats: { damage: 5200, fireRate: 0.22, projSpeed: 1060 }
  },
  {
    id: 'wpn_pri_siege_leg_01', slot: 'primary', tier: 'leg', index: 7,
    nameAr: '\u0645\u062f\u0641\u0639 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627 \u0627\u0644\u0643\u0648\u0646\u064a\u0629', nameEn: 'Cosmic Supernova Siege',
    asset: 'assets/items/wpn_pri_siege_leg_01.webp', coinPrice: 24500, allowCoins: true, allowDirect: true,
    vfxFamily: 'cosmic_omega', basePatternId: 99, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 5, siegeAoeRadius: 9.2, siegeProjKey: 'proj_05_void_vortex', siegePull: true, siegeClearBullets: true,
    perkAr: '\u0646\u0648\u0627\u0629 \u0643\u0648\u0646\u064a\u0629 \u0643\u0644 5\u062b \u2022 5 \u0645\u0648\u062c\u0627\u062a \u0648\u062c\u0630\u0628 \u0634\u0627\u0645\u0644', perkEn: '5-pulse Supernova every 5.0s -- pulls & wipes bullets',
    stats: { damage: 10200, fireRate: 0.20, projSpeed: 1120 }
  },

  // --- 5 SIDE HEAVY SIEGE WEAPONS ---
  {
    id: 'wpn_side_siege_01', slot: 'side', tier: 'std', index: 16,
    nameAr: '\u0642\u0627\u0630\u0641\u062a\u0627 \u0627\u0644\u0635\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u0639\u0646\u0642\u0648\u062f\u064a\u0629', nameEn: 'Cluster Siege Pods',
    asset: 'assets/items/wpn_side_siege_01.webp', coinPrice: 1950, allowCoins: true, allowDirect: true,
    vfxFamily: 'incendiary', basePatternId: 14, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 2, siegeAoeRadius: 4.8, siegeProjKey: 'proj_09_cruise_missile', siegeSplitShards: 4,
    perkAr: '\u0635\u0627\u0631\u0648\u062e\u0627\u0646 \u0643\u0644 5\u062b \u2022 \u064a\u062a\u0641\u0631\u0639\u0627\u0646 \u0644\u0640 4 \u0642\u0646\u064a\u0628\u0644\u0627\u062a', perkEn: 'Cluster rockets every 5.0s -- splits into 4 bomblets',
    stats: { damage: 1100, fireRate: 0.20, projSpeed: 880, homing: true }
  },
  {
    id: 'wpn_side_siege_02', slot: 'side', tier: 'std', index: 17,
    nameAr: '\u0645\u062f\u0641\u0639\u0627 \u0627\u0644\u0642\u0646\u0627\u0628\u0644 \u0627\u0644\u062d\u0645\u0636\u064a\u0629', nameEn: 'Bio-Acid Mortar Pods',
    asset: 'assets/items/wpn_side_siege_02.webp', coinPrice: 2200, allowCoins: true, allowDirect: true,
    vfxFamily: 'bio_acid', basePatternId: 62, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 2, siegeAoeRadius: 5.0, siegeProjKey: 'proj_08_bio_acid',
    perkAr: '\u0642\u0630\u064a\u0641\u062a\u0627 \u062d\u0645\u0636 \u0643\u0644 5\u062b \u2022 +40% \u062a\u0622\u0643\u0644 \u062f\u0631\u0648\u0639', perkEn: 'Acid bombs every 5.0s -- +40% armor corrosion',
    stats: { damage: 1260, fireRate: 0.20, projSpeed: 880, homing: true }
  },
  {
    id: 'wpn_side_siege_vip_01', slot: 'side', tier: 'vip', index: 11,
    nameAr: '\u0645\u0646\u0635\u0651\u062a\u0627 \u0627\u0644\u0635\u0627\u0639\u0642\u0629 \u0627\u0644\u0645\u062f\u0627\u0631\u064a\u0629', nameEn: 'Orbital Volt Pods',
    asset: 'assets/items/wpn_side_siege_vip_01.webp', coinPrice: 6600, allowCoins: true, allowDirect: true,
    vfxFamily: 'volt', basePatternId: 36, isSiege: true,
    siegeCooldown: 4.8, siegeMultiHit: 3, siegeAoeRadius: 5.8, siegeProjKey: 'proj_06_chain_lightning',
    perkAr: '\u0635\u0627\u0639\u0642\u062a\u0627\u0646 \u0643\u0644 4.8\u062b \u2022 \u0636\u0631\u0631 \u0643\u0647\u0631\u0628\u0627\u0626\u064a \u0645\u062a\u0633\u0644\u0633\u0644', perkEn: 'Chain bolts every 4.8s -- 4-target arc blast',
    stats: { damage: 2600, fireRate: 0.21, projSpeed: 1020, homing: true }
  },
  {
    id: 'wpn_side_siege_vip_02', slot: 'side', tier: 'vip', index: 12,
    nameAr: '\u0642\u0627\u0630\u0641\u062a\u0627 \u0627\u0644\u0645\u0648\u062c\u0629 \u0627\u0644\u0635\u0648\u062a\u064a\u0629', nameEn: 'Dual Sonic Wave Pods',
    asset: 'assets/items/wpn_side_siege_vip_02.webp', coinPrice: 7300, allowCoins: true, allowDirect: true,
    vfxFamily: 'sonic', basePatternId: 75, isSiege: true,
    siegeCooldown: 4.6, siegeMultiHit: 3, siegeAoeRadius: 6.5, siegeProjKey: 'proj_07_sonic_wave',
    perkAr: '\u0645\u0648\u062c\u062a\u0627\u0646 \u0635\u0648\u062a\u064a\u062a\u0627\u0646 \u0643\u0644 4.6\u062b \u2022 \u062a\u062f\u0641\u0639\u0627\u0646 \u0627\u0644\u0631\u0635\u0627\u0635', perkEn: 'Twin sonic arcs every 4.6s -- repels projectiles',
    stats: { damage: 2900, fireRate: 0.22, projSpeed: 960, homing: true }
  },
  {
    id: 'wpn_side_siege_leg_01', slot: 'side', tier: 'leg', index: 7,
    nameAr: '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0646\u064a\u0632\u0643 \u0627\u0644\u062e\u0627\u0644\u062f', nameEn: 'Immortal Meteor Wings',
    asset: 'assets/items/wpn_side_siege_leg_01.webp', coinPrice: 21500, allowCoins: true, allowDirect: true,
    vfxFamily: 'cosmic_omega', basePatternId: 98, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 4, siegeAoeRadius: 8.2, siegeProjKey: 'proj_12_immortal_blade', siegeClearBullets: true,
    perkAr: '\u0648\u0627\u0628\u0644 \u0646\u064a\u0627\u0632\u0643 \u0643\u0644 5\u062b \u2022 \u064a\u0645\u062d\u0648 \u0627\u0644\u0631\u0635\u0627\u0635 +5 \u062a\u0648\u0631\u0628\u0648', perkEn: 'Meteor wing volley every 5.0s -- clears bullets +5 Turbo',
    stats: { damage: 5800, fireRate: 0.20, projSpeed: 1080, homing: true }
  },

  // --- 5 HEAVY BOMBER DRONES (Always auto-target highest-HP enemy / Boss!) ---
  {
    id: 'drn_siege_01', slot: 'drone', tier: 'std', index: 16,
    nameAr: '\u062f\u0631\u0648\u0646 \u0627\u0644\u0642\u0635\u0641 \u0627\u0644\u0645\u062f\u0641\u0639\u064a', nameEn: 'Artillery Bomber Drone',
    asset: 'assets/drones/drn_siege_01.webp', coinPrice: 1950, allowCoins: true, allowDirect: true,
    vfxFamily: 'ballistic', basePatternId: 10, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 2, siegeAoeRadius: 4.8, siegeProjKey: 'proj_10_railgun_slug',
    perkAr: '\u0642\u0630\u064a\u0641\u0629 \u0645\u062f\u0641\u0639\u064a\u0629 \u0643\u0644 5\u062b \u0639\u0644\u0649 \u0623\u062b\u0642\u0644 \u0647\u062f\u0641', perkEn: 'Heavy shell every 5.0s targeting highest-HP foe',
    stats: { damage: 1150, fireRate: 0.20, interceptChance: 0.45 }
  },
  {
    id: 'drn_siege_02', slot: 'drone', tier: 'std', index: 17,
    nameAr: '\u062f\u0631\u0648\u0646 \u0627\u0644\u062d\u0645\u0645 \u0627\u0644\u062b\u0642\u064a\u0644\u0629', nameEn: 'Magma Bomber Drone',
    asset: 'assets/drones/drn_siege_02.webp', coinPrice: 2200, allowCoins: true, allowDirect: true,
    vfxFamily: 'incendiary', basePatternId: 14, isSiege: true,
    siegeCooldown: 4.8, siegeMultiHit: 2, siegeAoeRadius: 5.2, siegeProjKey: 'proj_04_phoenix_lance',
    perkAr: '\u0628\u0631\u0645\u064a\u0644 \u0635\u0647\u0627\u0631\u0629 \u0643\u0644 4.8\u062b \u2022 \u0627\u0646\u0641\u062c\u0627\u0631 \u0645\u062a\u0633\u0644\u0633\u0644', perkEn: 'Lava barrel every 4.8s -- burning chain blast',
    stats: { damage: 1320, fireRate: 0.21, interceptChance: 0.48 }
  },
  {
    id: 'drn_siege_vip_01', slot: 'drone', tier: 'vip', index: 11,
    nameAr: '\u062f\u0631\u0648\u0646 \u0627\u0644\u0645\u0637\u0631\u0642\u0629 EMP', nameEn: 'EMP Hammer Drone',
    asset: 'assets/drones/drn_siege_vip_01.webp', coinPrice: 6600, allowCoins: true, allowDirect: true,
    vfxFamily: 'volt', basePatternId: 38, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 3, siegeAoeRadius: 6.5, siegeProjKey: 'proj_15_quantum_pulse', siegeClearBullets: true,
    perkAr: '\u0646\u0628\u0636\u0629 EMP \u0643\u0644 5\u062b \u2022 \u062a\u0645\u0633\u062d \u0627\u0644\u0631\u0635\u0627\u0635 \u062d\u0648\u0644\u0643', perkEn: 'EMP hammer every 5.0s -- wipes nearby bullets',
    stats: { damage: 2700, fireRate: 0.20, interceptChance: 0.72 }
  },
  {
    id: 'drn_siege_vip_02', slot: 'drone', tier: 'vip', index: 12,
    nameAr: '\u062f\u0631\u0648\u0646 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0645\u0635\u063a\u0651\u0631', nameEn: 'Gravity Well Drone',
    asset: 'assets/drones/drn_siege_vip_02.webp', coinPrice: 7300, allowCoins: true, allowDirect: true,
    vfxFamily: 'void', basePatternId: 85, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 3, siegeAoeRadius: 7.0, siegeProjKey: 'proj_05_void_vortex', siegePull: true,
    perkAr: '\u0628\u0624\u0631\u0629 \u062c\u0627\u0630\u0628\u064a\u0629 \u0643\u0644 5\u062b \u2022 \u062a\u062c\u0645\u0639 \u0627\u0644\u0623\u0639\u062f\u0627\u0621', perkEn: 'Gravity vortex every 5.0s -- pulls foes inward',
    stats: { damage: 3050, fireRate: 0.20, interceptChance: 0.76 }
  },
  {
    id: 'drn_siege_leg_01', slot: 'drone', tier: 'leg', index: 7,
    nameAr: '\u062f\u0631\u0648\u0646 \u0623\u0648\u0645\u064a\u063a\u0627 \u0627\u0644\u0645\u062f\u0627\u0631\u064a', nameEn: 'Omega Orbital Drone',
    asset: 'assets/drones/drn_siege_leg_01.webp', coinPrice: 21500, allowCoins: true, allowDirect: true,
    vfxFamily: 'cosmic_omega', basePatternId: 100, isSiege: true,
    siegeCooldown: 5.0, siegeMultiHit: 4, siegeAoeRadius: 8.8, siegeProjKey: 'proj_01_chrono_lance', siegeClearBullets: true,
    perkAr: '\u0636\u0631\u0628\u0629 \u0645\u062f\u0627\u0631\u064a\u0629 \u0643\u0644 5\u062b \u2022 4 \u0635\u062f\u0645\u0627\u062a \u0644\u0644\u0632\u0639\u064a\u0645', perkEn: '4-hit orbital strike every 5.0s on Boss / Apex',
    stats: { damage: 6200, fireRate: 0.20, interceptChance: 0.90 }
  }
]);
