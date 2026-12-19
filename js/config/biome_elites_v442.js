/**
 * Infinite Evolution -- 4-Star & 5-Star Biome Elite Enemies for Every Environment (v4.4.2 #442)
 * Covers all 8 Biomes across Chapters 1..25 with unique visuals, attack patterns & rewards!
 */

export function resolveEliteBiomeKey(chapterNum = 1) {
  const ch = Math.max(1, Math.floor(Number(chapterNum) || 1));
  if (ch === 1 || ch === 10) return 'desert';
  if (ch === 2 || ch === 7 || ch === 9 || ch === 12) return 'ocean';
  if (ch === 3 || ch === 14 || ch === 24) return 'neon';
  if (ch === 4 || ch === 13 || ch === 15 || ch === 19) return 'volcanic';
  if (ch === 5) return 'arctic';
  if (ch === 6 || ch === 22) return 'tunnel';
  if (ch === 8 || ch === 11) return 'jungle';
  return 'space';
}

export const BIOME_ELITES_16 = Object.freeze({
  desert: {
    biomeAr: '\u0627\u0644\u0635\u062d\u0631\u0627\u0621 \u0627\u0644\u0645\u0634\u062a\u0639\u0644\u0629',
    biomeEn: 'Blazing Desert',
    star4: {
      id: 'elite4_desert_sniper', stars: 4, baseType: 'car', modelId: 'enemy_car_02',
      img: 'assets/codex/codex_sniper_jeep.webp',
      nameAr: '\u0642\u0646\u0627\u0635 \u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0631\u0645\u0627\u0644',
      nameEn: 'Sandstorm Rail-Sniper',
      descAr: '\u0645\u0631\u0643\u0628\u0629 \u0646\u062e\u0628\u0629 \u0635\u062d\u0631\u0627\u0648\u064a\u0629 \u062a\u0637\u0644\u0642 \u0631\u0634\u0642\u0627\u062a \u0644\u064a\u0632\u0631 \u062b\u0644\u0627\u062b\u064a\u0629 \u0633\u0631\u064a\u0639\u0629.',
      descEn: 'Desert elite sniper firing rapid 3-bolt laser bursts.',
      tipAr: '\u2694 \u0646\u062e\u0628\u0629 4 \u0646\u062c\u0648\u0645 \u2014 \u062a\u0641\u0627\u062f\u064e \u0627\u0644\u0645\u0631\u0648\u062d\u0629 \u0627\u0644\u062b\u0644\u0627\u062b\u064a\u0629 \u0648\u0627\u0643\u0633\u0628 \u063a\u0646\u0627\u0626\u0645 \u0645\u0636\u0627\u0639\u0641\u0629.',
      tipEn: '4-Star Elite -- weave the 3-shot fan for bonus coins.',
      hpMult: 2.35, dmgMult: 1.32, scale: 1.22, fireRate: 1.65, speedMult: 0.92,
      bodyHex: 0xb45309, accentHex: 0xfacc15, haloHex: 0xf59e0b,
      projKey: 'eproj_05_laser_needle', attackStyle: 'fan3', coins: 10
    },
    star5: {
      id: 'elite5_desert_dread', stars: 5, baseType: 'truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_double_tank.webp',
      nameAr: '\u0645\u062f\u0645\u0651\u0631\u0629 \u0627\u0644\u0643\u062b\u0628\u0627\u0646 \u0627\u0644\u0639\u0645\u0644\u0627\u0642\u0629',
      nameEn: 'Dune Dreadnought',
      descAr: '\u0642\u0644\u0639\u0629 \u0635\u062d\u0631\u0627\u0648\u064a\u0629 \u0645\u062f\u0631\u0651\u0639\u0629 \u062a\u0642\u0635\u0641 \u0628\u0627\u0644\u0647\u0627\u0648\u0646 \u0648\u0648\u0627\u0628\u0644 \u0630\u0647\u0628\u064a \u062e\u0645\u0627\u0633\u064a.',
      descEn: '5-Star desert juggernaut combining mortars & 5-shell fans.',
      tipAr: '\ud83d\udc51 \u0632\u0639\u064a\u0645 \u0645\u0635\u063a\u0651\u0631 5 \u0646\u062c\u0648\u0645 \u2014 \u064a\u0633\u0642\u0637 +2 \u0634\u0638\u0627\u064a\u0627 \u0645\u0642\u0627\u064a\u0636\u0629 \u0648\u0635\u0646\u062f\u0648\u0642 \u063a\u0646\u0627\u0626\u0645!',
      tipEn: '5-Star Apex -- drops +2 Exchange Shards & Supply Crate!',
      hpMult: 3.65, dmgMult: 1.52, scale: 1.40, fireRate: 1.85, speedMult: 0.78,
      bodyHex: 0x78350f, accentHex: 0xfef08a, haloHex: 0xfacc15,
      projKey: 'eproj_03_heavy_shell', attackStyle: 'apex_mortar_fan', coins: 18, shards: 2
    }
  },
  ocean: {
    biomeAr: '\u0627\u0644\u062c\u0633\u0631 \u0627\u0644\u0628\u062d\u0631\u064a \u0648\u0627\u0644\u0633\u062f',
    biomeEn: 'Sea Bridge & Dam',
    star4: {
      id: 'elite4_ocean_gunship', stars: 4, baseType: 'heli', modelId: 'enemy_heli_01',
      img: 'assets/codex/codex_gunship.webp',
      nameAr: '\u0645\u0631\u0648\u062d\u064a\u0629 \u0627\u0644\u0625\u0639\u0635\u0627\u0631 \u0627\u0644\u0628\u062d\u0631\u064a',
      nameEn: 'Sea-Tempest Gunship',
      descAr: '\u0645\u0631\u0648\u062d\u064a\u0629 \u0646\u062e\u0628\u0629 \u062a\u0637\u0644\u0642 \u0635\u0648\u0627\u0631\u064a\u062e \u0628\u062d\u0631\u064a\u0629 \u062b\u0644\u0627\u062b\u064a\u0629 \u0645\u0648\u062c\u0651\u0647\u0629.',
      descEn: 'Elite naval gunship unleashing 3-rocket spreads.',
      tipAr: '\u2694 \u0627\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u062f\u0631\u0648\u0646 \u0627\u0644\u0642\u0646\u0627\u0635 \u0623\u0648 \u0627\u0644\u0635\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u0645\u0648\u062c\u0651\u0647\u0629 \u0644\u0625\u0633\u0642\u0627\u0637\u0647\u0627.',
      tipEn: 'Sniper drones & homing missiles shred its rotors.',
      hpMult: 2.30, dmgMult: 1.32, scale: 1.24, fireRate: 1.55, speedMult: 0.94,
      bodyHex: 0x0369a1, accentHex: 0x38bdf8, haloHex: 0x0ea5e9,
      projKey: 'eproj_02_heli_rocket', attackStyle: 'fan3', coins: 10
    },
    star5: {
      id: 'elite5_ocean_cruiser', stars: 5, baseType: 'shield_carrier', modelId: 'enemy_shield_carrier_01',
      img: 'assets/codex/codex_shield_truck.webp',
      nameAr: '\u0637\u0631\u0651\u0627\u062f \u0627\u0644\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0645\u062f\u0631\u0651\u0639',
      nameEn: 'Storm Aegis Cruiser',
      descAr: '\u0637\u0631\u0651\u0627\u062f \u0628\u062f\u0631\u0639 \u0637\u0627\u0642\u0629 \u064a\u062d\u0645\u064a \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0648\u064a\u0637\u0644\u0642 \u0648\u0627\u0628\u0644 \u0635\u0648\u0627\u0631\u064a\u062e \u062e\u0645\u0627\u0633\u064a\u0627\u064b.',
      descEn: '5-Star shielded cruiser firing 5-way hydro-plasma waves.',
      tipAr: '\ud83d\udc51 \u062f\u0645\u0651\u0631\u0647 \u0623\u0648\u0644\u0627\u064b \u0644\u0643\u0633\u0631 \u062f\u0631\u0639\u0647 \u0648\u0643\u0633\u0628 +2 \u0634\u0638\u0627\u064a\u0627 \u0645\u0642\u0627\u064a\u0636\u0629!',
      tipEn: '5-Star Apex -- break its aura for +2 Exchange Shards!',
      hpMult: 3.70, dmgMult: 1.50, scale: 1.38, fireRate: 1.75, speedMult: 0.80,
      bodyHex: 0x0c4a6e, accentHex: 0x22d3ee, haloHex: 0x38bdf8,
      projKey: 'eproj_04_plasma_orb', attackStyle: 'apex_fan5', coins: 18, shards: 2
    }
  },
  neon: {
    biomeAr: '\u0644\u064a\u0627\u0644\u064a \u0627\u0644\u0646\u064a\u0648\u0646 \u0627\u0644\u0633\u0631\u064a\u0639\u0629',
    biomeEn: 'Neon Metropolis',
    star4: {
      id: 'elite4_neon_phantom', stars: 4, baseType: 'car', modelId: 'enemy_car_03',
      img: 'assets/codex/codex_interceptor.webp',
      nameAr: '\u0634\u0628\u062d \u0627\u0644\u0646\u064a\u0648\u0646 \u0627\u0644\u0645\u0639\u062a\u0631\u0636',
      nameEn: 'Neon Phantom Interceptor',
      descAr: '\u0645\u0637\u0627\u0631\u062f\u0629 \u0633\u0627\u064a\u0628\u0631 \u0633\u0631\u064a\u0639\u0629 \u062a\u0637\u0644\u0642 \u0625\u0628\u0631 \u0644\u064a\u0632\u0631 \u0623\u0631\u062c\u0648\u0627\u0646\u064a\u0629 \u0645\u062a\u062a\u0627\u0644\u064a\u0629.',
      descEn: 'High-speed cyber interceptor firing magenta laser bursts.',
      tipAr: '\u2694 \u064a\u063a\u064a\u0651\u0631 \u0645\u0633\u0627\u0631\u0647 \u0628\u0633\u0631\u0639\u0629 \u2014 \u0627\u0633\u062a\u063a\u0644 \u0627\u0644\u0634\u062d\u0646 \u0627\u0644\u062e\u0627\u0631\u0642 \u0644\u0625\u064a\u0642\u0627\u0641\u0647.',
      tipEn: 'Fast lane weaver -- Overcharge stops it cold.',
      hpMult: 2.30, dmgMult: 1.35, scale: 1.22, fireRate: 1.50, speedMult: 1.05,
      bodyHex: 0x581c87, accentHex: 0xe879f9, haloHex: 0xd946ef,
      projKey: 'eproj_05_laser_needle', attackStyle: 'fan3', coins: 11
    },
    star5: {
      id: 'elite5_neon_volt', stars: 5, baseType: 'mlrs_truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_mlrs.webp',
      nameAr: '\u0642\u0627\u0637\u0631\u0629 \u0627\u0644\u0646\u064a\u0648\u0646 \u0627\u0644\u0635\u0627\u0639\u0642\u0629',
      nameEn: 'Cyber-Volt Behemoth',
      descAr: '\u0642\u0627\u0637\u0631\u0629 \u0646\u064a\u0648\u0646 \u0639\u0645\u0644\u0627\u0642\u0629 \u062a\u0637\u0644\u0642 \u0635\u0648\u0627\u0639\u0642 \u0628\u0644\u0627\u0632\u0645\u0627 \u0648\u0648\u0627\u0628\u0644 \u0635\u0648\u0627\u0631\u064a\u062e \u0643\u0647\u0631\u0628\u0627\u0626\u064a.',
      descEn: '5-Star neon siege rig firing volt laser fans & plasma barrages.',
      tipAr: '\ud83d\udc51 \u062a\u062d\u0630\u064a\u0631 5 \u0646\u062c\u0648\u0645 \u2014 \u062a\u062f\u0645\u064a\u0631\u0647\u0627 \u064a\u0645\u0646\u062d +2 \u0634\u0638\u0627\u064a\u0627 \u0648\u0634\u062d\u0646 \u062a\u0648\u0631\u0628\u0648!',
      tipEn: '5-Star Apex -- grants +2 Shards & massive Turbo burst!',
      hpMult: 3.75, dmgMult: 1.55, scale: 1.42, fireRate: 1.75, speedMult: 0.78,
      bodyHex: 0x1e1b4b, accentHex: 0x22d3ee, haloHex: 0xe879f9,
      projKey: 'eproj_05_laser_needle', attackStyle: 'apex_fan5', coins: 19, shards: 2
    }
  },
  volcanic: {
    biomeAr: '\u0645\u0635\u0646\u0639 \u0627\u0644\u0635\u0647\u0627\u0631\u0629 \u0648\u0627\u0644\u0628\u0631\u0643\u0627\u0646',
    biomeEn: 'Volcanic Foundry',
    star4: {
      id: 'elite4_volcanic_mlrs', stars: 4, baseType: 'mlrs_truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_mlrs.webp',
      nameAr: '\u0631\u0627\u062c\u0645\u0629 \u0627\u0644\u062d\u0645\u0645 \u0627\u0644\u0628\u0631\u0643\u0627\u0646\u064a\u0629',
      nameEn: 'Magma Siege MLRS',
      descAr: '\u0631\u0627\u062c\u0645\u0629 \u0645\u0646\u0635\u0647\u0631\u0629 \u062a\u0637\u0644\u0642 \u0643\u0631\u0627\u062a \u062d\u0645\u0645 \u062d\u0627\u0631\u0642\u0629 \u0639\u0628\u0631 \u0627\u0644\u0645\u0633\u0627\u0631\u0627\u062a.',
      descEn: 'Molten rocket truck firing scorching magma orb salvos.',
      tipAr: '\u2694 \u0623\u0633\u0644\u062d\u0629 \u0627\u0644\u0635\u0642\u064a\u0639 \u062a\u0636\u0627\u0639\u0641 \u0641\u0627\u0639\u0644\u064a\u062a\u0643 \u0636\u062f\u0647\u0627.',
      tipEn: 'Cryo weapons slow its blazing magma salvos.',
      hpMult: 2.45, dmgMult: 1.36, scale: 1.24, fireRate: 1.75, speedMult: 0.88,
      bodyHex: 0x7c2d12, accentHex: 0xf97316, haloHex: 0xf97316,
      projKey: 'eproj_09_magma_orb', attackStyle: 'fan3', coins: 11
    },
    star5: {
      id: 'elite5_volcanic_titan', stars: 5, baseType: 'mortar_truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_mortar.webp',
      nameAr: '\u0639\u0645\u0644\u0627\u0642 \u0627\u0644\u0635\u0647\u0627\u0631\u0629 \u0627\u0644\u0645\u0646\u0635\u0647\u0631',
      nameEn: 'Inferno Titan Tank',
      descAr: '\u062f\u0628\u0627\u0628\u0629 \u0628\u0631\u0643\u0627\u0646\u064a\u0629 \u0639\u0645\u0644\u0627\u0642\u0629 \u062a\u0642\u0635\u0641 \u0628\u0647\u0627\u0648\u0646 \u0627\u0644\u062d\u0645\u0645 \u0648\u0645\u0631\u0648\u062d\u0629 \u0646\u0627\u0631\u064a\u0629 \u062e\u0645\u0627\u0633\u064a\u0629.',
      descEn: '5-Star lava colossus firing magma mortars & 5-orb inferno fans.',
      tipAr: '\ud83d\udc51 \u063a\u0627\u062f\u0631 \u062f\u0648\u0627\u0626\u0631 \u0627\u0644\u062d\u0645\u0645 \u0641\u0648\u0631\u0627\u064b \u2014 \u064a\u0633\u0642\u0637 +2 \u0634\u0638\u0627\u064a\u0627 \u0648\u0635\u0646\u062f\u0648\u0642 \u063a\u0646\u0627\u0626\u0645!',
      tipEn: '5-Star Apex -- dodge magma rings & claim +2 Shards!',
      hpMult: 3.85, dmgMult: 1.56, scale: 1.42, fireRate: 1.85, speedMult: 0.76,
      bodyHex: 0x450a0a, accentHex: 0xfef08a, haloHex: 0xef4444,
      projKey: 'eproj_09_magma_orb', attackStyle: 'apex_mortar_fan', coins: 20, shards: 2
    }
  },
  arctic: {
    biomeAr: '\u0627\u0644\u0637\u0631\u064a\u0642 \u0627\u0644\u062c\u0644\u064a\u062f\u064a \u0627\u0644\u0642\u0637\u0628\u064a',
    biomeEn: 'Arctic Ice Highway',
    star4: {
      id: 'elite4_arctic_tank', stars: 4, baseType: 'truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_double_tank.webp',
      nameAr: '\u0645\u062f\u0631\u0639\u0629 \u0627\u0644\u0635\u0642\u064a\u0639 \u0627\u0644\u0642\u0637\u0628\u064a',
      nameEn: 'Frostbite Cryo-Tank',
      descAr: '\u0645\u062f\u0631\u0639\u0629 \u062c\u0644\u064a\u062f\u064a\u0629 \u062a\u0637\u0644\u0642 \u0631\u0645\u0627\u062d \u0635\u0642\u064a\u0639 \u062b\u0644\u0627\u062b\u064a\u0629 \u062d\u0627\u062f\u0629.',
      descEn: 'Frost-armored tank launching triple cryo-crystal spikes.',
      tipAr: '\u2694 \u0627\u0644\u0623\u0633\u0644\u062d\u0629 \u0627\u0644\u0646\u0627\u0631\u064a\u0629 \u0648\u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 \u062a\u0630\u064a\u0628 \u062f\u0631\u0648\u0639\u0647\u0627 \u0633\u0631\u064a\u0639\u0627\u064b.',
      tipEn: 'Incendiary & Plasma weapons melt its frost plates.',
      hpMult: 2.40, dmgMult: 1.34, scale: 1.24, fireRate: 1.65, speedMult: 0.88,
      bodyHex: 0x0284c7, accentHex: 0x67e8f9, haloHex: 0x38bdf8,
      projKey: 'eproj_06_cryo_spike', attackStyle: 'fan3', coins: 11
    },
    star5: {
      id: 'elite5_arctic_zero', stars: 5, baseType: 'mortar_truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_double_tank.webp',
      nameAr: '\u0643\u0627\u0633\u062d\u0629 \u0627\u0644\u0635\u0641\u0631 \u0627\u0644\u0645\u0637\u0644\u0642',
      nameEn: 'Absolute Zero Juggernaut',
      descAr: '\u0639\u0645\u0644\u0627\u0642 \u0642\u0637\u0628\u064a 5 \u0646\u062c\u0648\u0645 \u064a\u0637\u0644\u0642 \u0639\u0627\u0635\u0641\u0629 \u062c\u0644\u064a\u062f \u062e\u0645\u0627\u0633\u064a\u0629 \u0648\u0642\u0630\u0627\u0626\u0641 \u0635\u0642\u064a\u0639.',
      descEn: '5-Star glacial juggernaut firing 5-spike frost novas & cryo mortars.',
      tipAr: '\ud83d\udc51 \u0632\u0639\u064a\u0645 \u0645\u0635\u063a\u0651\u0631 5 \u0646\u062c\u0648\u0645 \u2014 \u064a\u0633\u0642\u0637 +2 \u0634\u0638\u0627\u064a\u0627 \u0645\u0642\u0627\u064a\u0636\u0629!',
      tipEn: '5-Star Apex -- yields +2 Shards & Supply Crate!',
      hpMult: 3.80, dmgMult: 1.54, scale: 1.42, fireRate: 1.80, speedMult: 0.76,
      bodyHex: 0x0c4a6e, accentHex: 0xe0f7ff, haloHex: 0x67e8f9,
      projKey: 'eproj_06_cryo_spike', attackStyle: 'apex_mortar_fan', coins: 19, shards: 2
    }
  },
  tunnel: {
    biomeAr: '\u0627\u0644\u0646\u0641\u0642 \u0627\u0644\u062c\u0628\u0644\u064a \u0648\u0645\u0635\u0646\u0639 \u0627\u0644\u062d\u062f\u064a\u062f',
    biomeEn: 'Mountain Tunnel & Iron Foundry',
    star4: {
      id: 'elite4_tunnel_crusher', stars: 4, baseType: 'truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_double_tank.webp',
      nameAr: '\u062d\u0641\u0651\u0627\u0631\u0629 \u0627\u0644\u0623\u0646\u0641\u0627\u0642 \u0627\u0644\u0645\u062f\u0631\u0651\u0639\u0629',
      nameEn: 'Tunnel Siege Crusher',
      descAr: '\u0645\u062f\u0631\u0639\u0629 \u062d\u062f\u064a\u062f\u064a\u0629 \u062b\u0642\u064a\u0644\u0629 \u062a\u0637\u0644\u0642 \u0642\u0630\u0627\u0626\u0641 \u062e\u0627\u0631\u0642\u0629 \u062b\u0644\u0627\u062b\u064a\u0629 \u0628\u062e\u0637 \u0644\u064a\u0632\u0631.',
      descEn: 'Armored tunnel rig firing heavy 3-shell armor-piercing bursts.',
      tipAr: '\u2694 \u0631\u0627\u0642\u0628 \u062e\u0637 \u0627\u0644\u062a\u0635\u0648\u064a\u0628 \u0627\u0644\u0623\u062d\u0645\u0631 \u0648\u0627\u062e\u062a\u0631\u0642 \u062f\u0631\u0639\u0647\u0627 \u0628\u0627\u0644\u062d\u0645\u0636.',
      tipEn: 'Watch its red laser lock and shred it with Acid or Railgun.',
      hpMult: 2.50, dmgMult: 1.36, scale: 1.24, fireRate: 1.70, speedMult: 0.86,
      bodyHex: 0x334155, accentHex: 0xf59e0b, haloHex: 0xf59e0b,
      projKey: 'eproj_03_heavy_shell', attackStyle: 'fan3', coins: 12
    },
    star5: {
      id: 'elite5_tunnel_bastion', stars: 5, baseType: 'shield_carrier', modelId: 'enemy_shield_carrier_01',
      img: 'assets/codex/codex_shield_truck.webp',
      nameAr: '\u0642\u0644\u0639\u0629 \u0627\u0644\u062d\u062f\u064a\u062f \u0627\u0644\u0645\u062a\u062d\u0631\u0643\u0629',
      nameEn: 'Iron Bastion Fortress',
      descAr: '\u0642\u0644\u0639\u0629 \u0645\u062f\u0631\u0651\u0639\u0629 5 \u0646\u062c\u0648\u0645 \u0628\u062d\u0627\u062c\u0632 \u0637\u0627\u0642\u0629 \u0648\u0642\u0635\u0641 \u0647\u0627\u0648\u0646 \u0648\u0635\u0648\u0627\u0631\u064a\u062e.',
      descEn: '5-Star iron fortress with shield aura, mortars & 5-shell waves.',
      tipAr: '\ud83d\udc51 \u0627\u0633\u062a\u062e\u062f\u0645 \u0634\u062d\u0646 100% \u0644\u062a\u062d\u0637\u064a\u0645\u0647\u0627 \u0648\u0646\u064a\u0644 +2 \u0634\u0638\u0627\u064a\u0627!',
      tipEn: '5-Star Apex -- unleash a 100% Overcharge for +2 Shards!',
      hpMult: 3.90, dmgMult: 1.55, scale: 1.42, fireRate: 1.85, speedMult: 0.75,
      bodyHex: 0x1f2937, accentHex: 0xfacc15, haloHex: 0xfacc15,
      projKey: 'eproj_07_mlrs_salvo', attackStyle: 'apex_mortar_fan', coins: 20, shards: 2
    }
  },
  jungle: {
    biomeAr: '\u063a\u0627\u0628\u0629 \u0627\u0644\u0639\u0648\u0627\u0635\u0641 \u0648\u0627\u0644\u0645\u0641\u0627\u0639\u0644',
    biomeEn: 'Storm Jungle & Reactor',
    star4: {
      id: 'elite4_jungle_venom', stars: 4, baseType: 'mortar_truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_mortar.webp',
      nameAr: '\u0645\u062f\u0641\u0639\u064a\u0629 \u0627\u0644\u0633\u0645\u0648\u0645 \u0627\u0644\u062d\u0645\u0636\u064a\u0629',
      nameEn: 'Venom Acid Artillery',
      descAr: '\u0645\u062f\u0641\u0639\u064a\u0629 \u062d\u0645\u0636\u064a\u0629 \u062a\u0642\u0635\u0641 \u0628\u0643\u0631\u0627\u062a \u0627\u0644\u0633\u0645 \u0627\u0644\u0645\u0630\u064a\u0628 \u0644\u0644\u062f\u0631\u0648\u0639.',
      descEn: 'Bio-acid artillery firing corrosive 3-glob fans.',
      tipAr: '\u2694 \u062a\u062c\u0646\u0651\u0628 \u0643\u0631\u0627\u062a \u0627\u0644\u062d\u0645\u0636 \u0627\u0644\u062e\u0636\u0631\u0627\u0621 \u0648\u0627\u062d\u0631\u0642\u0647\u0627 \u0628\u0627\u0644\u0644\u0647\u0628.',
      tipEn: 'Dodge green acid globs -- Fire weapons shred it fast.',
      hpMult: 2.45, dmgMult: 1.36, scale: 1.24, fireRate: 1.70, speedMult: 0.88,
      bodyHex: 0x14532d, accentHex: 0x4ade80, haloHex: 0x22c55e,
      projKey: 'eproj_08_acid_glob', attackStyle: 'fan3', coins: 12
    },
    star5: {
      id: 'elite5_jungle_reactor', stars: 5, baseType: 'truck', modelId: 'enemy_truck_01',
      img: 'assets/codex/codex_double_tank.webp',
      nameAr: '\u0648\u062d\u0634 \u0627\u0644\u0645\u0641\u0627\u0639\u0644 \u0627\u0644\u0646\u0648\u0648\u064a',
      nameEn: 'Isotope Reactor Titan',
      descAr: '\u0639\u0645\u0644\u0627\u0642 \u0645\u0634\u0639 5 \u0646\u062c\u0648\u0645 \u064a\u0637\u0644\u0642 \u0637\u0648\u0641\u0627\u0646 \u062d\u0645\u0636 \u062e\u0645\u0627\u0633\u064a\u0627\u064b \u0648\u0642\u0630\u0627\u0626\u0641 \u0633\u0627\u0645\u0629.',
      descEn: '5-Star radioactive titan firing 5-glob acid waves & toxic mortars.',
      tipAr: '\ud83d\udc51 \u0632\u0639\u064a\u0645 \u0645\u0635\u063a\u0651\u0631 5 \u0646\u062c\u0648\u0645 \u2014 \u064a\u0633\u0642\u0637 +2 \u0634\u0638\u0627\u064a\u0627 \u0648\u0635\u0646\u062f\u0648\u0642 \u063a\u0646\u0627\u0626\u0645!',
      tipEn: '5-Star Apex -- drops +2 Shards & Supply Crate!',
      hpMult: 3.90, dmgMult: 1.56, scale: 1.42, fireRate: 1.80, speedMult: 0.76,
      bodyHex: 0x064e3b, accentHex: 0x86efac, haloHex: 0x4ade80,
      projKey: 'eproj_08_acid_glob', attackStyle: 'apex_mortar_fan', coins: 20, shards: 2
    }
  },
  space: {
    biomeAr: '\u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0643\u0648\u0646\u064a \u0648\u0627\u0644\u0641\u0636\u0627\u0621 \u0627\u0644\u0639\u0645\u064a\u0642',
    biomeEn: 'Deep Space Rift',
    star4: {
      id: 'elite4_space_harvester', stars: 4, baseType: 'heli', modelId: 'enemy_heli_01',
      img: 'assets/codex/codex_gunship.webp',
      nameAr: '\u062d\u0635\u0651\u0627\u062f \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0643\u0648\u0646\u064a',
      nameEn: 'Rift Void Harvester',
      descAr: '\u0633\u0641\u064a\u0646\u0629 \u0641\u0631\u0627\u063a \u062a\u062d\u0648\u0645 \u0641\u0648\u0642 \u0627\u0644\u0645\u062f\u0627\u0631 \u0648\u062a\u0637\u0644\u0642 \u0645\u0642\u0630\u0648\u0641\u0627\u062a \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u062b\u0644\u0627\u062b\u064a\u0629.',
      descEn: 'Orbiting void gunship firing 3-bolt rift energy bursts.',
      tipAr: '\u2694 \u0646\u062e\u0628\u0629 \u0641\u0636\u0627\u0626\u064a\u0629 4 \u0646\u062c\u0648\u0645 \u2014 \u0627\u0644\u0623\u0633\u0644\u062d\u0629 \u0627\u0644\u0645\u0648\u062c\u0651\u0647\u0629 \u062a\u0633\u0642\u0637\u0647\u0627 \u0628\u0633\u0631\u0639\u0629.',
      tipEn: '4-Star Space Elite -- homing & volt fire cut it down.',
      hpMult: 2.55, dmgMult: 1.40, scale: 1.26, fireRate: 1.50, speedMult: 0.96,
      bodyHex: 0x3b0764, accentHex: 0xc084fc, haloHex: 0xa855f7,
      projKey: 'eproj_10_rift_bolt', attackStyle: 'fan3', coins: 13
    },
    star5: {
      id: 'elite5_space_omega', stars: 5, baseType: 'shield_carrier', modelId: 'enemy_shield_carrier_01',
      img: 'assets/codex/codex_shield_truck.webp',
      nameAr: '\u0628\u0627\u0631\u062c\u0629 \u0639\u0631\u0634 \u0623\u0648\u0645\u064a\u063a\u0627',
      nameEn: 'Omega Throne Warship',
      descAr: '\u0628\u0627\u0631\u062c\u0629 \u0630\u0647\u0628\u064a\u0629 \u0643\u0648\u0646\u064a\u0629 5 \u0646\u062c\u0648\u0645 \u062a\u0637\u0644\u0642 \u0639\u0627\u0635\u0641\u0629 \u0635\u062f\u0639 \u062e\u0645\u0627\u0633\u064a\u0629 \u0648\u0642\u0635\u0641\u0627\u064b \u0645\u062f\u0627\u0631\u064a\u0627\u064b.',
      descEn: '5-Star Omega warship firing 5-way rift bolts & orbital mortars.',
      tipAr: '\ud83d\udc51 \u0623\u0642\u0648\u0649 \u0639\u062f\u0648 \u0646\u062e\u0628\u0629 \u2014 \u064a\u0633\u0642\u0637 +3 \u0634\u0638\u0627\u064a\u0627 \u0645\u0642\u0627\u064a\u0636\u0629 \u0648\u0635\u0646\u062f\u0648\u0642 \u063a\u0646\u0627\u0626\u0645!',
      tipEn: '5-Star Cosmic Apex -- drops +3 Shards & Supply Crate!',
      hpMult: 4.15, dmgMult: 1.62, scale: 1.44, fireRate: 1.70, speedMult: 0.78,
      bodyHex: 0x1e1b4b, accentHex: 0xfacc15, haloHex: 0xfacc15,
      projKey: 'eproj_10_rift_bolt', attackStyle: 'apex_mortar_fan', coins: 24, shards: 3
    }
  }
});

export function getBiomeEliteSpec(chapterNum = 1, starLevel = 4) {
  const bk = resolveEliteBiomeKey(chapterNum);
  const pack = BIOME_ELITES_16[bk] || BIOME_ELITES_16.desert;
  const def = starLevel >= 5 ? pack.star5 : pack.star4;
  return { ...def, biomeKey: bk, biomeAr: pack.biomeAr, biomeEn: pack.biomeEn };
}

export function getAllBiomeElitesList() {
  const out = [];
  for (const [bk, pack] of Object.entries(BIOME_ELITES_16)) {
    out.push({ ...pack.star4, biomeKey: bk, biomeAr: pack.biomeAr, biomeEn: pack.biomeEn });
    out.push({ ...pack.star5, biomeKey: bk, biomeAr: pack.biomeAr, biomeEn: pack.biomeEn });
  }
  return out;
}
