// Infinite Evolution -- Enemies, Civilians & AAA Projectiles Codex (v3.9.6)
export const CODEX_UNITS = Object.freeze([
  // 12 Enemies & Hazards
  {
    id: 'codex_patrol', cat: 'enemy', icon: '\ud83d\ude93', danger: 1, col: '#f59e0b',
    img: 'assets/sprites/codex/codex_patrol.webp',
    nameAr: '\u0633\u064a\u0627\u0631\u0629 \u0627\u0644\u062f\u0648\u0631\u064a\u0629 \u0627\u0644\u062e\u0641\u064a\u0641\u0629',
    nameEn: 'Light Patrol Car',
    roleAr: '\u0647\u062c\u0648\u0645 \u0633\u0631\u064a\u0639 \u0648\u0631\u0634\u0627\u0634 \u062e\u0641\u064a\u0641',
    roleEn: 'Fast light machine-gun fire',
    tipAr: '\u0627\u0644\u062a\u0635\u0648\u064a\u0628 \u0627\u0644\u0645\u0628\u0643\u0631 \u064a\u062f\u0645\u0651\u0631\u0647\u0627 \u0642\u0628\u0644 \u0627\u0644\u0627\u0642\u062a\u0631\u0627\u0628.',
    tipEn: 'Focus early before it closes distance.'
  },
  {
    id: 'codex_shield_truck', cat: 'enemy', icon: '\ud83d\udee1', danger: 3, col: '#38bdf8',
    img: 'assets/sprites/codex/codex_shield_truck.webp',
    nameAr: '\u0634\u0627\u062d\u0646\u0629 \u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u0623\u0645\u0627\u0645\u064a',
    nameEn: 'Shield Barrier Truck',
    roleAr: '\u062f\u0631\u0639 \u0637\u0627\u0642\u0629 \u0623\u0645\u0627\u0645\u064a \u064a\u0645\u062a\u0635 \u0627\u0644\u0637\u0644\u0642\u0627\u062a',
    roleEn: 'Projects front energy barrier',
    tipAr: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u0631\u0627\u064a\u0644\u063a\u0646 \u0623\u0648 \u0627\u0644\u062d\u0645\u0636 \u0644\u0643\u0633\u0631 \u0627\u0644\u062f\u0631\u0639.',
    tipEn: 'Use Railgun or Acid to melt armor.'
  },
  {
    id: 'codex_mlrs', cat: 'enemy', icon: '\ud83d\ude80', danger: 4, col: '#f97316',
    img: 'assets/sprites/codex/codex_mlrs.webp',
    nameAr: '\u0634\u0627\u062d\u0646\u0629 \u0627\u0644\u0631\u0627\u062c\u0645\u0629 \u0627\u0644\u062b\u0642\u064a\u0644\u0629 (MLRS)',
    nameEn: 'Heavy MLRS Rocket Truck',
    roleAr: '\u062a\u0637\u0644\u0642 \u0648\u0627\u0628\u0644 3 \u0635\u0648\u0627\u0631\u064a\u062e \u0645\u062a\u062a\u0627\u0644\u064a\u0629',
    roleEn: 'Fires 3-rocket salvos',
    tipAr: '\u0631\u0627\u0648\u063a \u0628\u064a\u0646 \u0627\u0644\u0645\u0633\u0627\u0631\u0627\u062a \u0623\u0648 \u0641\u0639\u0651\u0644 \u062f\u0631\u0648\u0646 \u0627\u0639\u062a\u0631\u0627\u0636\u064a.',
    tipEn: 'Strafe lanes or deploy Interceptor drone.'
  },
  {
    id: 'codex_kamikaze', cat: 'enemy', icon: '\ud83d\udd25', danger: 3, col: '#ef4444',
    img: 'assets/sprites/codex/codex_kamikaze.webp',
    nameAr: '\u0627\u0644\u062f\u0631\u0648\u0646 \u0627\u0644\u0627\u0646\u062a\u062d\u0627\u0631\u064a',
    nameEn: 'Kamikaze Drone',
    roleAr: '\u064a\u0646\u062f\u0641\u0639 \u0646\u062d\u0648 \u0645\u0631\u0643\u0628\u062a\u0643 \u0648\u064a\u0646\u0641\u062c\u0631',
    roleEn: 'Dives directly at player vehicle',
    tipAr: '\u0623\u0633\u0642\u0637\u0647 \u0645\u0646 \u0628\u0639\u064a\u062f \u0642\u0628\u0644 \u0627\u0644\u0648\u0635\u0648\u0644 \u0644\u0645\u0633\u0627\u0631\u0643.',
    tipEn: 'Destroy at long range before dive.'
  },
  {
    id: 'codex_double_tank', cat: 'enemy', icon: '\ud83d\udee1', danger: 4, col: '#fb923c',
    img: 'assets/sprites/codex/codex_double_tank.webp',
    nameAr: '\u0627\u0644\u062f\u0628\u0627\u0628\u0629 \u0627\u0644\u0645\u062f\u0631\u0651\u0639\u0629 \u0627\u0644\u0645\u0632\u062f\u0648\u062c\u0629',
    nameEn: 'Twin-Cannon Heavy Tank',
    roleAr: '\u062f\u0631\u0639 \u062b\u0642\u064a\u0644 \u0648\u0642\u0630\u0627\u0626\u0641 \u0645\u0632\u062f\u0648\u062c\u0629 \u0639\u0627\u0644\u064a\u0629 \u0627\u0644\u0636\u0631\u0631',
    roleEn: 'Heavy armor with twin shells',
    tipAr: '\u0627\u0633\u062a\u0647\u062f\u0641\u0647\u0627 \u0628\u062f\u0631\u0648\u0646 \u0642\u0646\u0627\u0635 \u0623\u0648 \u0636\u0631\u0628\u0629 \u0645\u0634\u062d\u0648\u0646\u0629.',
    tipEn: 'Snipe with Laser/Railgun or Overcharge.'
  },
  {
    id: 'codex_gunship', cat: 'enemy', icon: '\ud83d\ude81', danger: 5, col: '#f43f5e',
    img: 'assets/sprites/codex/codex_gunship.webp',
    nameAr: '\u0627\u0644\u0645\u0631\u0648\u062d\u064a\u0629 \u0627\u0644\u0647\u062c\u0648\u0645\u064a\u0629 \u0627\u0644\u0645\u0632\u062f\u0648\u062c\u0629',
    nameEn: 'Attack Gunship',
    roleAr: '\u062a\u062d\u0644\u0651\u0642 \u0641\u0648\u0642 \u0627\u0644\u0637\u0631\u064a\u0642 \u0648\u062a\u0637\u0644\u0642 \u0635\u0648\u0627\u0631\u064a\u062e \u062c\u0648\u064a\u0629',
    roleEn: 'Airborne rocket-pod gunship',
    tipAr: '\u062a\u0641\u0627\u062f\u064e \u0627\u0644\u0635\u0648\u0627\u0631\u064a\u062e \u0648\u0623\u0633\u0642\u0637\u0647\u0627 \u0628\u0627\u0644\u0635\u0648\u0627\u0639\u0642 \u0623\u0648 \u0627\u0644\u0644\u064a\u0632\u0631.',
    tipEn: 'Weak to sustained Volt & Laser beams.'
  },
  {
    id: 'codex_mortar', cat: 'enemy', icon: '\ud83d\udca5', danger: 4, col: '#f59e0b',
    img: 'assets/sprites/codex/codex_mortar.webp',
    nameAr: '\u0634\u0627\u062d\u0646\u0629 \u0627\u0644\u0647\u0627\u0648\u0646 \u0627\u0644\u0645\u062f\u0641\u0639\u064a\u0629',
    nameEn: 'Siege Mortar Truck',
    roleAr: '\u0642\u0630\u0627\u0626\u0641 \u0642\u0648\u0633\u064a\u0629 \u062a\u0633\u0628\u0642\u0647\u0627 \u062f\u0627\u0626\u0631\u0629 \u0625\u0646\u0630\u0627\u0631',
    roleEn: 'Arcing shells with ground warning',
    tipAr: '\u063a\u0627\u062f\u0631 \u0627\u0644\u062f\u0627\u0626\u0631\u0629 \u0627\u0644\u062d\u0645\u0631\u0627\u0621 \u0641\u0648\u0631 \u0638\u0647\u0648\u0631\u0647\u0627.',
    tipEn: 'Exit the red landing ring immediately.'
  },
  {
    id: 'codex_mine_barrel', cat: 'enemy', icon: '\u2622', danger: 3, col: '#c084fc',
    img: 'assets/sprites/codex/codex_mine_barrel.webp',
    nameAr: '\u0644\u063a\u0645 \u0627\u0644\u0637\u0627\u0642\u0629 \u0648\u0627\u0644\u0628\u0631\u0645\u064a\u0644 \u0627\u0644\u0645\u062a\u0641\u062c\u0631',
    nameEn: 'EMP Mine & Fuel Barrel',
    roleAr: '\u0641\u062e\u0627\u062e \u0637\u0631\u064a\u0642 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0627\u0646\u0641\u062c\u0627\u0631 \u0627\u0644\u0645\u062a\u0633\u0644\u0633\u0644',
    roleEn: 'Chain-reaction road hazards',
    tipAr: '\u0641\u062c\u0651\u0631 \u0627\u0644\u0628\u0631\u0645\u064a\u0644 \u0639\u0646\u062f \u0645\u0631\u0648\u0631 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0628\u062c\u0627\u0646\u0628\u0647!',
    tipEn: 'Shoot barrels to wipe nearby enemies!'
  },
  {
    id: 'codex_scout_bike', cat: 'enemy', icon: '\ud83c\udfcd', danger: 2, col: '#94a3b8',
    img: 'assets/sprites/codex/codex_scout_bike.webp',
    nameAr: '\u062f\u0631\u0627\u062c\u0629 \u0627\u0644\u0627\u0633\u062a\u0637\u0644\u0627\u0639 \u0627\u0644\u0639\u0633\u0643\u0631\u064a\u0629',
    nameEn: 'Scout Bike',
    roleAr: '\u0633\u0631\u064a\u0639\u0629 \u0627\u0644\u0645\u0646\u0627\u0648\u0631\u0629 \u0648\u062a\u062a\u062d\u0631\u0643 \u0641\u064a \u0623\u0633\u0631\u0627\u0628',
    roleEn: 'Agile flanker moving in packs',
    tipAr: '\u0627\u0644\u0623\u0633\u0644\u062d\u0629 \u0627\u0644\u062c\u0627\u0646\u0628\u064a\u0629 \u0648\u0627\u0644\u0645\u0631\u0648\u062d\u064a\u0629 \u062a\u0635\u0641\u0651\u064a\u0647\u0627 \u0641\u0648\u0631\u0627\u064b.',
    tipEn: 'Wide side volleys clear packs fast.'
  },
  {
    id: 'codex_interceptor', cat: 'enemy', icon: '\ud83d\ude98', danger: 3, col: '#22d3ee',
    img: 'assets/sprites/codex/codex_interceptor.webp',
    nameAr: '\u0627\u0644\u0633\u064a\u0627\u0631\u0629 \u0627\u0644\u0645\u0639\u062a\u0631\u0636\u0629 \u0627\u0644\u0633\u0631\u064a\u0639\u0629',
    nameEn: 'Fast Interceptor',
    roleAr: '\u062a\u063a\u064a\u0651\u0631 \u0627\u0644\u0645\u0633\u0627\u0631 \u0648\u062a\u0637\u0644\u0642 \u0631\u0634\u0642\u0627\u062a \u0645\u0632\u062f\u0648\u062c\u0629',
    roleEn: 'Lane-switching twin-shot chaser',
    tipAr: '\u0631\u0627\u0642\u0628 \u0627\u0644\u0627\u0646\u0639\u0637\u0627\u0641 \u0627\u0644\u0645\u0641\u0627\u062c\u0626 \u0644\u062a\u0641\u0627\u062f\u064a \u0627\u0644\u0635\u062f\u0645.',
    tipEn: 'Watch sudden lane switches.'
  },
  {
    id: 'codex_sniper_jeep', cat: 'enemy', icon: '\ud83c\udfaf', danger: 4, col: '#e879f9',
    img: 'assets/sprites/codex/codex_sniper_jeep.webp',
    nameAr: '\u062c\u064a\u0628 \u0627\u0644\u0642\u0646\u0635 \u0627\u0644\u0644\u064a\u0632\u0631\u064a',
    nameEn: 'Laser Sniper Jeep',
    roleAr: '\u062e\u0637 \u0644\u064a\u0632\u0631 \u062a\u0648\u062c\u064a\u0647 \u062b\u0645 \u0637\u0644\u0642\u0629 \u062e\u0627\u0631\u0642\u0629',
    roleEn: 'Telegraphs then fires high-speed laser',
    tipAr: '\u0627\u0646\u062a\u0642\u0644 \u0644\u0645\u0633\u0627\u0631 \u0645\u062c\u0627\u0648\u0631 \u0639\u0646\u062f \u0638\u0647\u0648\u0631 \u0627\u0644\u062e\u0637 \u0627\u0644\u0645\u062a\u0648\u0647\u062c.',
    tipEn: 'Sidestep once the laser line locks.'
  },
  {
    id: 'codex_loot_carrier', cat: 'enemy', icon: '\ud83d\udcb0', danger: 2, col: '#facc15',
    img: 'assets/sprites/codex/codex_loot_carrier.webp',
    nameAr: '\u0646\u0627\u0642\u0644\u0629 \u0627\u0644\u063a\u0646\u0627\u0626\u0645 \u0627\u0644\u0630\u0647\u0628\u064a\u0629',
    nameEn: 'Golden Loot Carrier',
    roleAr: '\u062a\u0633\u0642\u0637 \u0635\u0646\u062f\u0648\u0642 \u063a\u0646\u0627\u0626\u0645 \u0623\u0648 \u0625\u0645\u062f\u0627\u062f \u062a\u0648\u0631\u0628\u0648',
    roleEn: 'Drops loot crates & turbo supply',
    tipAr: '\u0623\u0648\u0644\u0648\u064a\u0629 \u0642\u0635\u0648\u0649 \u0642\u0628\u0644 \u0623\u0646 \u062a\u0647\u0631\u0628 \u0645\u0646 \u0627\u0644\u0637\u0631\u064a\u0642!',
    tipEn: 'Burst down quickly before it escapes!'
  },
  // 3 Civilians & Rescue
  {
    id: 'codex_rescue_amb', cat: 'civilian', icon: '\ud83d\ude91', danger: 0, col: '#4ade80',
    img: 'assets/sprites/codex/codex_rescue_amb.webp',
    nameAr: '\u0645\u0631\u0643\u0628\u0629 \u0627\u0644\u0625\u0646\u0642\u0627\u0630 \u0648\u0627\u0644\u0625\u0633\u0639\u0627\u0641',
    nameEn: 'Rescue Ambulance (SOS)',
    roleAr: '\u0627\u0628\u0642\u064e \u062f\u0627\u062e\u0644 \u062f\u0627\u0626\u0631\u062a\u0647\u0627 1.5\u062b \u0644\u0644\u0625\u0646\u0642\u0627\u0630 (+6 \u0639\u0645\u0644\u0627\u062a +25 \u062a\u0648\u0631\u0628\u0648)',
    roleEn: 'Hold ring 1.5s to rescue (+6 Coins +25 Turbo)',
    tipAr: '\u0644\u0627 \u062a\u0637\u0644\u0642 \u0639\u0644\u064a\u0647\u0627 \u2014 \u0627\u0642\u062a\u0631\u0628 \u0645\u0646\u0647\u0627 \u0641\u0642\u0637!',
    tipEn: 'Stay inside the green ring safely.'
  },
  {
    id: 'codex_civ_taxi', cat: 'civilian', icon: '\ud83d\ude95', danger: 5, col: '#facc15',
    img: 'assets/sprites/codex/codex_civ_taxi.webp',
    nameAr: '\u0633\u064a\u0627\u0631\u0629 \u0627\u0644\u0623\u062c\u0631\u0629 \u0627\u0644\u0645\u062f\u0646\u064a\u0629',
    nameEn: 'Civilian Taxi',
    roleAr: '\u0639\u0642\u0648\u0628\u0629 \u0627\u0644\u0627\u0635\u0637\u062f\u0627\u0645: -35% \u062f\u0631\u0639 + \u0643\u0633\u0631 \u0627\u0644\u0643\u0648\u0645\u0628\u0648',
    roleEn: 'Crash penalty: -35% Shield + Combo break',
    tipAr: '\u062a\u0641\u0627\u062f\u064e\u0647\u0627 \u062f\u0627\u0626\u0645\u0627\u064b \u2014 \u0644\u0627 \u062a\u062a\u0623\u062b\u0631 \u0628\u0627\u0644\u0631\u0635\u0627\u0635.',
    tipEn: 'Always dodge -- severe shield penalty.'
  },
  {
    id: 'codex_civ_truck', cat: 'civilian', icon: '\ud83d\ude9a', danger: 5, col: '#94a3b8',
    img: 'assets/sprites/codex/codex_civ_truck.webp',
    nameAr: '\u0627\u0644\u0634\u0627\u062d\u0646\u0629 \u0627\u0644\u0645\u062f\u0646\u064a\u0629 \u0627\u0644\u062d\u0636\u0631\u064a\u0629',
    nameEn: 'Civilian Cargo Truck',
    roleAr: '\u0639\u0642\u0648\u0628\u0629 \u0627\u0644\u0627\u0635\u0637\u062f\u0627\u0645: -35% \u062f\u0631\u0639 + \u0643\u0633\u0631 \u0627\u0644\u0643\u0648\u0645\u0628\u0648',
    roleEn: 'Crash penalty: -35% Shield + Combo break',
    tipAr: '\u062a\u0634\u063a\u0644 \u0645\u0633\u0627\u0631\u0627\u064b \u0643\u0627\u0645\u0644\u0627\u064b \u2014 \u062e\u0637\u0637 \u0644\u0644\u0627\u0646\u0639\u0637\u0627\u0641 \u0645\u0628\u0643\u0631\u0627\u064b.',
    tipEn: 'Plan lane changes well ahead.'
  }
]);

export const CODEX_PROJECTILES = Object.freeze([
  { id: 'proj_plasma',    icon: '\ud83d\udca5', col: '#38bdf8', nameAr: '\u0645\u0642\u0630\u0648\u0641 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 \u0627\u0644\u0645\u062a\u0641\u062c\u0631\u0629', nameEn: 'Explosive Plasma Bolt',      elemAr: '\u0628\u0644\u0627\u0632\u0645\u0627 \u062d\u0631\u0627\u0631\u064a\u0629' },
  { id: 'proj_laser',     icon: '\u26a1',        col: '#22d3ee', nameAr: '\u0642\u0630\u064a\u0641\u0629 \u0627\u0644\u0644\u064a\u0632\u0631 \u0627\u0644\u0646\u0628\u0636\u064a', nameEn: 'Twin Pulse Laser',           elemAr: '\u0644\u064a\u0632\u0631 \u0645\u0643\u062b\u0651\u0641' },
  { id: 'proj_magma',     icon: '\ud83d\udd25', col: '#f97316', nameAr: '\u0645\u0642\u0630\u0648\u0641 \u0627\u0644\u0635\u0647\u0627\u0631\u0629 \u0627\u0644\u062d\u0627\u0631\u0642\u0629', nameEn: 'Molten Magma Sphere',        elemAr: '\u0646\u0627\u0631\u064a / \u062d\u0645\u0645' },
  { id: 'proj_emp',       icon: '\ud83d\udfe3', col: '#c084fc', nameAr: '\u0642\u0630\u064a\u0641\u0629 \u0627\u0644\u0646\u0628\u0636\u0629 EMP', nameEn: 'EMP Arc Orb',                elemAr: '\u0635\u0639\u0642 \u0643\u0647\u0631\u0648\u0645\u063a\u0646\u0627\u0637\u064a\u0633\u064a' },
  { id: 'proj_void',      icon: '\ud83c\udf00', col: '#a855f7', nameAr: '\u0645\u0642\u0630\u0648\u0641 \u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629 \u0627\u0644\u0641\u0631\u0627\u063a\u064a\u0629', nameEn: 'Void Gravity Vortex',        elemAr: '\u062c\u0627\u0630\u0628\u064a\u0629 \u0641\u0631\u0627\u063a' },
  { id: 'proj_lightning', icon: '\u26a1',        col: '#67e8f9', nameAr: '\u0635\u0627\u0639\u0642\u0629 \u0627\u0644\u0628\u0631\u0642 \u0627\u0644\u0645\u062a\u0634\u0639\u0628\u0629', nameEn: 'Chain Lightning Trident',    elemAr: '\u0643\u0647\u0631\u0628\u0627\u0626\u064a \u0645\u062a\u0633\u0644\u0633\u0644' },
  { id: 'proj_sonic',     icon: '\ud83d\udd0a', col: '#38bdf8', nameAr: '\u0645\u0648\u062c\u0629 \u0627\u0644\u0635\u062f\u0645\u0629 \u0627\u0644\u0635\u0648\u062a\u064a\u0629', nameEn: 'Ultrasonic Shockwave',       elemAr: '\u0635\u0648\u062a\u064a \u0627\u0631\u062a\u062c\u0627\u062c\u064a' },
  { id: 'proj_acid',      icon: '\u2622',        col: '#4ade80', nameAr: '\u0642\u0630\u064a\u0641\u0629 \u0627\u0644\u062d\u0645\u0636 \u0627\u0644\u0645\u062a\u0648\u0647\u062c\u0629', nameEn: 'Bio-Acid Corrosion Bolt',    elemAr: '\u062a\u0622\u0643\u0644 \u062f\u0631\u0648\u0639 (+40%)' },
  { id: 'proj_cruise',    icon: '\ud83d\ude80', col: '#f43f5e', nameAr: '\u0635\u0627\u0631\u0648\u062e \u0643\u0631\u0648\u0632 \u0645\u0648\u062c\u0651\u0647', nameEn: 'Homing Cruise Missile',      elemAr: '\u0635\u0627\u0631\u0648\u062e \u0646\u0641\u0627\u062b' },
  { id: 'proj_railgun',   icon: '\ud83c\udfaf', col: '#e0f2fe', nameAr: '\u0642\u0630\u064a\u0641\u0629 \u0627\u0644\u0631\u0627\u064a\u0644\u063a\u0646 \u0627\u0644\u062e\u0627\u0631\u0642\u0629', nameEn: 'Hypersonic Railgun Slug',    elemAr: '\u0627\u062e\u062a\u0631\u0627\u0642 \u062d\u0631\u0643\u064a' },
  { id: 'proj_crescent',  icon: '\ud83c\udf19', col: '#a855f7', nameAr: '\u0645\u0642\u0630\u0648\u0641 \u0627\u0644\u0647\u0644\u0627\u0644 \u0627\u0644\u0645\u0638\u0644\u0645', nameEn: 'Dark Void Crescent',         elemAr: '\u0646\u0635\u0644 \u0641\u0631\u0627\u063a \u0645\u0631\u062a\u062f' },
  { id: 'proj_immortal',  icon: '\u2694',        col: '#facc15', nameAr: '\u0645\u0642\u0630\u0648\u0641 \u0627\u0644\u0646\u0635\u0644 \u0627\u0644\u062e\u0627\u0644\u062f', nameEn: 'Immortal Radiant Blade',     elemAr: '\u0637\u0627\u0642\u0629 \u0623\u0633\u0637\u0648\u0631\u064a\u0629' },
  { id: 'proj_cryo',      icon: '\u2744',        col: '#67e8f9', nameAr: '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0635\u0642\u064a\u0639 \u0627\u0644\u0645\u062a\u062c\u0645\u062f', nameEn: 'Cryo-Frost Shard',           elemAr: '\u062a\u062c\u0645\u064a\u062f \u0648\u062a\u062d\u0637\u064a\u0645' },
  { id: 'proj_cluster',   icon: '\ud83d\udca3', col: '#fb923c', nameAr: '\u0627\u0644\u0642\u0646\u0628\u0644\u0629 \u0627\u0644\u0639\u0646\u0642\u0648\u062f\u064a\u0629 \u0627\u0644\u062d\u0627\u0631\u0642\u0629', nameEn: 'Incendiary Cluster Bomb',    elemAr: '\u0634\u0638\u0627\u064a\u0627 \u0646\u0627\u0631\u064a\u0629' },
  { id: 'proj_quantum',   icon: '\u2728',        col: '#e879f9', nameAr: '\u0627\u0644\u0646\u0628\u0636\u0629 \u0627\u0644\u0643\u0648\u0646\u064a\u0629 (\u0627\u0644\u0643\u0645\u0651\u064a\u0629)', nameEn: 'Quantum Space Pulse',        elemAr: '\u062a\u0634\u0648\u0651\u0647 \u0643\u0645\u0651\u064a' }
]);
