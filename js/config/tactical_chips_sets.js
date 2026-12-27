/**
 * Infinite Evolution -- Tactical Chips (3 Slots), Elemental Set Bonuses (2/4 & 4/4),
 * Crate Pity System (10 Rare / 30 Legendary) & Weekly Card Exchange Market (v4.3.0 #430)
 */
import { getWeaponProfile, getCarOverchargeProfile } from './catalog.js';
import { BONUS_CARDS_30, CARD_RARITY_META } from './meta_d2.js';
import { getSyriaWeekKey } from './endgame_e2.js';

const CHIPS_STORAGE_KEY  = 'ie_tactical_chips_v1';
const PITY_STORAGE_KEY   = 'ie_crate_pity_v1';
const MARKET_STORAGE_KEY = 'ie_weekly_market_v1';

// ============================================================================
// A) 9 TACTICAL CHIPS ACROSS 3 SLOTS (OFFENSE / TACTICS / TECH)
// ============================================================================
export const CHIP_SLOTS = Object.freeze([
  { id: 'offense', icon: '\u2694', nameAr: '\u0627\u0644\u0647\u062c\u0648\u0645', nameEn: 'Offense', color: '#f97316' },
  { id: 'tactics', icon: '\u26a1', nameAr: '\u0627\u0644\u062a\u0643\u062a\u064a\u0643', nameEn: 'Tactics', color: '#38bdf8' },
  { id: 'tech',    icon: '\ud83d\udee1', nameAr: '\u0627\u0644\u062a\u0642\u0646\u064a\u0629', nameEn: 'Tech',    color: '#c084fc' }
]);

export const TACTICAL_CHIPS_9 = Object.freeze([
  // SLOT 1: OFFENSE
  {
    id: 'chip_ricochet', slot: 'offense', free: true, coinPrice: 0, shardPrice: 0,
    icon: '\u21a9', color: '#fb923c',
    nameAr: '\u0634\u0631\u064a\u062d\u0629 \u0627\u0644\u0627\u0631\u062a\u062f\u0627\u062f +1',
    nameEn: 'Ricochet +1 Chip',
    descAr: '\u0627\u0631\u062a\u062f\u0627\u062f \u0627\u0644\u0637\u0644\u0642\u0627\u062a \u0639\u0646 \u0627\u0644\u062d\u0648\u0627\u062c\u0632 + \u0627\u062e\u062a\u0631\u0627\u0642 +1',
    descEn: 'Shots ricochet off guardrails +1 Pierce',
    fx: { ricochet: true, extraPierce: 1 }
  },
  {
    id: 'chip_boss_breaker', slot: 'offense', free: false, coinPrice: 350, shardPrice: 35,
    icon: '\ud83c\udfaf', color: '#f59e0b',
    nameAr: '\u062a\u062d\u0637\u064a\u0645 \u0627\u0644\u0623\u0628\u0631\u0627\u062c +18%',
    nameEn: 'Turret Breaker +18%',
    descAr: '+18% \u0636\u0631\u0631 \u0636\u062f \u0623\u0628\u0631\u0627\u062c \u0627\u0644\u0632\u0639\u0645\u0627\u0621 \u0648\u0627\u0644\u0645\u062f\u0631\u0639\u0627\u062a',
    descEn: '+18% DMG vs Boss Turrets & Armored foes',
    fx: { bossArmorBonus: 0.18 }
  },
  {
    id: 'chip_crit_overload', slot: 'offense', free: false, coinPrice: 600, shardPrice: 60,
    icon: '\ud83d\udca5', color: '#f43f5e',
    nameAr: '\u0627\u0644\u062d\u0631\u062c \u0627\u0644\u0641\u0627\u0626\u0642 +14%',
    nameEn: 'Crit Overload +14%',
    descAr: '+14% \u0641\u0631\u0635\u0629 \u062d\u0631\u062c \u0648 +20% \u0645\u0636\u0627\u0639\u0641 \u0627\u0644\u0636\u0631\u0631 \u0627\u0644\u062d\u0631\u062c',
    descEn: '+14% Crit Chance & +20% Crit Damage',
    fx: { critChanceBonus: 0.14, critMultBonus: 0.20 }
  },

  // SLOT 2: TACTICS
  {
    id: 'chip_overcharge_fast', slot: 'tactics', free: true, coinPrice: 0, shardPrice: 0,
    icon: '\u26a1', color: '#38bdf8',
    nameAr: '\u0645\u0643\u062b\u0651\u0641 \u0633\u0631\u064a\u0639 (-18%)',
    nameEn: 'Fast Capacitor (-18%)',
    descAr: '\u062a\u0642\u0644\u064a\u0635 \u0632\u0645\u0646 \u0634\u062d\u0646 \u0627\u0644\u0636\u0631\u0628\u0629 \u0627\u0644\u062e\u0627\u0631\u0642\u0629 18% \u0648\u0627\u0644\u062a\u0628\u0631\u064a\u062f 15%',
    descEn: '-18% Overcharge charge time & -15% CD',
    fx: { ocChargeMult: 0.82, ocCdMult: 0.85 }
  },
  {
    id: 'chip_chain_blast', slot: 'tactics', free: false, coinPrice: 420, shardPrice: 45,
    icon: '\ud83d\udd25', color: '#f97316',
    nameAr: '\u0627\u0644\u0627\u0646\u0641\u062c\u0627\u0631 \u0627\u0644\u0645\u062a\u0633\u0644\u0633\u0644',
    nameEn: 'Chain Detonation',
    descAr: '\u0643\u0644 \u0639\u062f\u0648 \u064a\u064f\u062f\u0645\u0651\u0631 \u064a\u0637\u0644\u0642 \u0645\u0648\u062c\u0629 \u0627\u0646\u0641\u062c\u0627\u0631 3.8\u0645 \u062a\u0636\u0631 \u0645\u0646 \u062d\u0648\u0644\u0647',
    descEn: 'Enemy kills trigger a 3.8m AoE blast wave',
    fx: { chainBlastRadius: 3.8, chainBlastDmgRatio: 0.35 }
  },
  {
    id: 'chip_ult_surge', slot: 'tactics', free: false, coinPrice: 650, shardPrice: 65,
    icon: '\ud83c\udf1f', color: '#facc15',
    nameAr: '\u062a\u0633\u0631\u064a\u0639 \u0627\u0644\u062e\u0627\u0635 (+15%)',
    nameEn: 'Ult Accelerator (+15%)',
    descAr: '\u0634\u062d\u0646 \u0627\u0644\u0636\u0631\u0628\u0629 \u0627\u0644\u062e\u0627\u0635\u0629 \u0623\u0633\u0631\u0639 15% \u0648\u0645\u062f\u062a\u0647\u0627 +12%',
    descEn: 'Ult charges 15% faster & lasts +12% longer',
    fx: { ultChargeRateMult: 1.15, ultDurMult: 1.12 }
  },

  // SLOT 3: TECH
  {
    id: 'chip_graze_magnet', slot: 'tech', free: true, coinPrice: 0, shardPrice: 0,
    icon: '\ud83e\uddf2', color: '#c084fc',
    nameAr: '\u0627\u0644\u0645\u0646\u0627\u0648\u0631\u0629 \u0648\u0627\u0644\u0645\u063a\u0646\u0627\u0637\u064a\u0633',
    nameEn: 'Graze Magnet Chip',
    descAr: '+35% \u0645\u062f\u0649 \u0645\u063a\u0646\u0627\u0637\u064a\u0633 \u0627\u0644\u0639\u0645\u0644\u0627\u062a \u0648 +4 \u062a\u0648\u0631\u0628\u0648 \u0639\u0646\u062f \u0627\u0644\u0645\u0646\u0627\u0648\u0631\u0629',
    descEn: '+35% coin magnet range & +4 Turbo on Graze',
    fx: { magnetMult: 1.35, grazeTurboBonus: 4 }
  },
  {
    id: 'chip_drone_overclock', slot: 'tech', free: false, coinPrice: 480, shardPrice: 50,
    icon: '\ud83d\udef8', color: '#22d3ee',
    nameAr: '\u0643\u0633\u0631 \u0633\u0631\u0639\u0629 \u0627\u0644\u062f\u0631\u0648\u0646 +22%',
    nameEn: 'Drone Overclock +22%',
    descAr: '+22% \u0633\u0631\u0639\u0629 \u0625\u0637\u0644\u0627\u0642 \u0627\u0644\u062f\u0631\u0648\u0646 \u0648\u0635\u062f\u0651 \u0627\u0644\u0631\u0635\u0627\u0635 \u0623\u0633\u0631\u0639 20%',
    descEn: '+22% Drone fire rate & 20% faster intercept',
    fx: { droneRateMult: 1.22, droneInterceptMult: 0.80 }
  },
  {
    id: 'chip_shield_amp', slot: 'tech', free: false, coinPrice: 750, shardPrice: 75,
    icon: '\ud83d\udee1', color: '#4ade80',
    nameAr: '\u0645\u0636\u062e\u0651\u0645 \u0627\u0644\u062f\u0631\u0639 +14%',
    nameEn: 'Aegis Amp +14% Shield',
    descAr: '+14% \u062f\u0631\u0639 \u0623\u0642\u0635\u0649 \u0648\u062a\u0628\u0631\u064a\u062f \u0645\u0647\u0627\u0631\u0629 \u0627\u0644\u062f\u0631\u0639 \u0623\u0633\u0631\u0639 15%',
    descEn: '+14% Max Shield & -15% Shield skill CD',
    fx: { maxHpMult: 1.14, shieldCdMult: 0.85 }
  }
]);

export const TACTICAL_CHIP_MAP = new Map(TACTICAL_CHIPS_9.map((c) => [c.id, c]));

export function loadChipsState() {
  const def = {
    owned: ['chip_ricochet', 'chip_overcharge_fast', 'chip_graze_magnet'],
    equipped: {
      offense: 'chip_ricochet',
      tactics: 'chip_overcharge_fast',
      tech: 'chip_graze_magnet'
    }
  };
  try {
    const raw = JSON.parse(localStorage.getItem(CHIPS_STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return def;
    const ownedSet = new Set([...def.owned, ...(Array.isArray(raw.owned) ? raw.owned : [])]);
    return {
      owned: [...ownedSet],
      equipped: { ...def.equipped, ...(raw.equipped || {}) }
    };
  } catch {
    return def;
  }
}

export function saveChipsState(state) {
  try { localStorage.setItem(CHIPS_STORAGE_KEY, JSON.stringify(state)); } catch {}
  return state;
}

export function equipTacticalChip(chipId) {
  const def = TACTICAL_CHIP_MAP.get(chipId);
  if (!def) throw new Error('CHIP_NOT_FOUND');
  const st = loadChipsState();
  if (!st.owned.includes(chipId)) throw new Error('CHIP_LOCKED');
  st.equipped[def.slot] = chipId;
  return saveChipsState(st);
}

export function unlockTacticalChip(chipId) {
  const def = TACTICAL_CHIP_MAP.get(chipId);
  if (!def) throw new Error('CHIP_NOT_FOUND');
  const st = loadChipsState();
  if (!st.owned.includes(chipId)) st.owned.push(chipId);
  st.equipped[def.slot] = chipId;
  return saveChipsState(st);
}

export function computeActiveChipBuffs() {
  const st = loadChipsState();
  const out = {
    equippedIds: [],
    ricochet: false,
    extraPierce: 0,
    bossArmorBonus: 0,
    critChanceBonus: 0,
    critMultBonus: 0,
    ocChargeMult: 1.0,
    ocCdMult: 1.0,
    chainBlastRadius: 0,
    chainBlastDmgRatio: 0,
    ultChargeRateMult: 1.0,
    ultDurMult: 1.0,
    magnetMult: 1.0,
    grazeTurboBonus: 0,
    droneRateMult: 1.0,
    droneInterceptMult: 1.0,
    maxHpMult: 1.0,
    shieldCdMult: 1.0
  };
  for (const slot of CHIP_SLOTS) {
    const cid = st.equipped?.[slot.id];
    const chip = cid ? TACTICAL_CHIP_MAP.get(cid) : null;
    if (!chip || !chip.fx) continue;
    out.equippedIds.push(chip.id);
    const fx = chip.fx;
    if (fx.ricochet) out.ricochet = true;
    if (fx.extraPierce) out.extraPierce += fx.extraPierce;
    if (fx.bossArmorBonus) out.bossArmorBonus += fx.bossArmorBonus;
    if (fx.critChanceBonus) out.critChanceBonus += fx.critChanceBonus;
    if (fx.critMultBonus) out.critMultBonus += fx.critMultBonus;
    if (fx.ocChargeMult) out.ocChargeMult *= fx.ocChargeMult;
    if (fx.ocCdMult) out.ocCdMult *= fx.ocCdMult;
    if (fx.chainBlastRadius) { out.chainBlastRadius = fx.chainBlastRadius; out.chainBlastDmgRatio = fx.chainBlastDmgRatio || 0.35; }
    if (fx.ultChargeRateMult) out.ultChargeRateMult *= fx.ultChargeRateMult;
    if (fx.ultDurMult) out.ultDurMult *= fx.ultDurMult;
    if (fx.magnetMult) out.magnetMult *= fx.magnetMult;
    if (fx.grazeTurboBonus) out.grazeTurboBonus += fx.grazeTurboBonus;
    if (fx.droneRateMult) out.droneRateMult *= fx.droneRateMult;
    if (fx.droneInterceptMult) out.droneInterceptMult *= fx.droneInterceptMult;
    if (fx.maxHpMult) out.maxHpMult *= fx.maxHpMult;
    if (fx.shieldCdMult) out.shieldCdMult *= fx.shieldCdMult;
  }
  return out;
}

// ============================================================================
// B) 5 ELEMENTAL SET BONUSES (2/4 & 4/4) ACROSS CAR + PRIMARY + SIDE + DRONE
// ============================================================================
export const ELEMENTAL_SETS_5 = Object.freeze([
  {
    id: 'fire', families: ['incendiary'],
    icon: '\ud83d\udd25', color: '#f97316',
    nameAr: '\u0637\u0642\u0645 \u0627\u0644\u0641\u064a\u0646\u064a\u0642 \u0627\u0644\u0646\u0627\u0631\u064a',
    nameEn: 'Phoenix Fire Set',
    b2Ar: '2/4: +12% \u0636\u0631\u0631 \u0627\u0644\u062d\u0631\u0642 \u0648\u0627\u0644\u0627\u0646\u0641\u062c\u0627\u0631',
    b2En: '2/4: +12% Burn & Blast DMG',
    b4Ar: '4/4: \u062d\u0644\u0642\u0629 \u062c\u062d\u064a\u0645 \u0643\u0644 7 \u0625\u0635\u0627\u0628\u0627\u062a',
    b4En: '4/4: Inferno Nova every 7 hits',
    procHits: 7
  },
  {
    id: 'cryo', families: ['cryo'],
    icon: '\u2744', color: '#38bdf8',
    nameAr: '\u0637\u0642\u0645 \u0627\u0644\u0635\u0641\u0631 \u0627\u0644\u0645\u0637\u0644\u0642',
    nameEn: 'Absolute Zero Set',
    b2Ar: '2/4: +12% \u0636\u0631\u0631 \u0635\u0642\u064a\u0639 \u0648\u062a\u062c\u0645\u064a\u062f \u0623\u0642\u0648\u0649',
    b2En: '2/4: +12% Cryo DMG & Deeper Freeze',
    b4Ar: '4/4: \u0627\u0646\u0641\u062c\u0627\u0631 \u0635\u0642\u064a\u0639 + 4 \u0634\u0638\u0627\u064a\u0627 \u0643\u0644 7 \u0625\u0635\u0627\u0628\u0627\u062a',
    b4En: '4/4: Frost Nova + 4 Shards every 7 hits',
    procHits: 7
  },
  {
    id: 'volt', families: ['volt'],
    icon: '\u26a1', color: '#22d3ee',
    nameAr: '\u0637\u0642\u0645 \u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0635\u0648\u0627\u0639\u0642',
    nameEn: 'Volt Tempest Set',
    b2Ar: '2/4: +1 \u0642\u0641\u0632\u0629 \u0628\u0631\u0642 \u0625\u0636\u0627\u0641\u064a\u0629 \u0648 +10% \u0636\u0631\u0631',
    b2En: '2/4: +1 Chain Jump & +10% Volt DMG',
    b4Ar: '4/4: \u0635\u0627\u0639\u0642\u0629 \u0633\u0645\u0627\u0648\u064a\u0629 \u0643\u0644 8 \u0625\u0635\u0627\u0628\u0627\u062a',
    b4En: '4/4: Sky Thunder Strike every 8 hits',
    procHits: 8
  },
  {
    id: 'void', families: ['void', 'plasma', 'bio_acid'],
    icon: '\ud83c\udf00', color: '#c084fc',
    nameAr: '\u0637\u0642\u0645 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0643\u0648\u0646\u064a',
    nameEn: 'Cosmic Singularity Set',
    b2Ar: '2/4: +12% \u0636\u0631\u0631 \u0641\u0631\u0627\u063a/\u0628\u0644\u0627\u0632\u0645\u0627',
    b2En: '2/4: +12% Void/Plasma DMG',
    b4Ar: '4/4: \u0646\u0628\u0636\u0629 \u062c\u0627\u0630\u0628\u064a\u0629 \u062a\u0645\u062d\u0648 \u0627\u0644\u0631\u0635\u0627\u0635 \u0643\u0644 8 \u0625\u0635\u0627\u0628\u0627\u062a',
    b4En: '4/4: Singularity Crush & Bullet Clear / 8 hits',
    procHits: 8
  },
  {
    id: 'vanguard', icon: '⚙️', color: '#94a3b8', nameAr: 'طقم طليعة الفولاذ', nameEn: 'Steel Vanguard Set', families: ['ballistic'], desc2Ar: 'سرعة إطلاق +6%', desc2En: 'Fire Rate +6%', desc4Ar: 'سرعة إطلاق +12% وحرج +4%', desc4En: 'Fire Rate +12% & Crit +4%'
  },
  {
    id: 'omega', families: ['cosmic_omega', 'laser', 'sonic'],
    icon: '\ud83d\udc51', color: '#facc15',
    nameAr: '\u0637\u0642\u0645 \u0637\u0644\u064a\u0639\u0629 \u0623\u0648\u0645\u064a\u063a\u0627',
    nameEn: 'Omega Vanguard Set',
    b2Ar: '2/4: +10% \u062a\u0631\u062f\u062f \u0625\u0637\u0644\u0627\u0642 \u0648 +8% \u062d\u0631\u062c',
    b2En: '2/4: +10% Fire Rate & +8% Crit',
    b4Ar: '4/4: \u0645\u0648\u062c\u0629 \u0623\u0648\u0645\u064a\u063a\u0627 +8 \u062a\u0648\u0631\u0628\u0648 \u0643\u0644 8 \u0625\u0635\u0627\u0628\u0627\u062a',
    b4En: '4/4: Omega Wave +8 Turbo every 8 hits',
    procHits: 8
  }
]);

function resolveItemSetId(item) {
  if (!item) return null;
  const fam = item.slot === 'car'
    ? (getCarOverchargeProfile(item)?.fam || item.vfxFamily || 'ballistic')
    : (getWeaponProfile(item)?.fam || item.vfxFamily || 'ballistic');
  for (const s of ELEMENTAL_SETS_5) {
    if (s.families.includes(fam)) return s.id;
  }
  return 'vanguard';
}

export function computeElementalSetBonuses(loadout = {}) {
  const pieces = [loadout?.car, loadout?.primary, loadout?.side, loadout?.drone].filter(Boolean);
  const allFive = [loadout?.car, loadout?.primary, loadout?.side, loadout?.drone, loadout?.armor].filter(Boolean);
  const counts = {};
  for (const it of pieces) {
    const sid = resolveItemSetId(it);
    if (sid) counts[sid] = (counts[sid] || 0) + 1;
  }
  const active = [];
  const stats = {
    dmgMult: 1.0,
    fireRateMult: 1.0,
    critBonus: 0,
    extraChain: 0,
    hpMult: 1.0,
    ocCdMult: 1.0,
    sovereignCount: 0,
    sovereignTier: 0,
    procSet: null
  };

  // 1) Elemental 2/4 & 4/4 Sets
  for (const def of ELEMENTAL_SETS_5) {
    const cnt = counts[def.id] || 0;
    if (cnt >= 2) {
      const tier = cnt >= 4 ? 4 : 2;
      active.push({ ...def, count: cnt, maxCount: 4, tier });
      if (def.id === 'fire' || def.id === 'cryo' || def.id === 'void') stats.dmgMult += 0.12;
      if (def.id === 'volt') { stats.dmgMult += 0.10; stats.extraChain += 1; }
      if (def.id === 'vanguard') { stats.fireRateMult += 0.06; stats.critBonus += 0.03; }
    if (def.id === 'omega') { stats.fireRateMult += 0.10; stats.critBonus += 0.08; }
      if (tier >= 4) stats.procSet = def;
    }
  }

  // 2) v5.4.0 Sovereign Royalty Set Synergy (2/5, 3/5, 5/5 — Zero Shield Regen!)
  const sovCount = allFive.filter((it) => it?.tier === 'mythic' || String(it?.id || '').includes('_myth_')).length;
  stats.sovereignCount = sovCount;
  if (sovCount >= 2) {
    const sTier = sovCount >= 5 ? 5 : (sovCount >= 3 ? 3 : 2);
    stats.sovereignTier = sTier;
    const sovDef = {
      id: 'sovereign',
      isSovereign: true,
      icon: '👑',
      color: sTier >= 5 ? '#facc15' : (sTier >= 3 ? '#e879f9' : '#c084fc'),
      nameAr: sTier >= 5 ? 'السيادة المطلقة' : (sTier >= 3 ? 'عهد السيادة' : 'طليعة السيادة'),
      nameEn: sTier >= 5 ? 'Absolute Sovereignty' : (sTier >= 3 ? 'Sovereign Pact' : 'Sovereign Vanguard'),
      b2Ar: '2/5: +10% سعة درع • +8% ضرر • +6% حرج',
      b2En: '2/5: +10% Max Shield • +8% DMG • +6% Crit',
      b3Ar: '3/5: +18% درع • +15% ضرر • +10% إطلاق • -10% تبريد الخارقة',
      b3En: '3/5: +18% Shield • +15% DMG • +10% Fire Rate • -10% OC CD',
      b4Ar: '5/5: +28% درع • +24% ضرر • +15% إطلاق • +14% حرج • -18% خارقة',
      b4En: '5/5: +28% Shield • +24% DMG • +15% Fire Rate • +14% Crit • -18% OC CD',
      procHits: 7,
      count: sovCount,
      maxCount: 5,
      tier: sTier
    };
    active.unshift(sovDef);
    if (sTier === 2) {
      stats.hpMult += 0.10;
      stats.dmgMult += 0.08;
      stats.critBonus += 0.06;
    } else if (sTier === 3) {
      stats.hpMult += 0.18;
      stats.dmgMult += 0.15;
      stats.fireRateMult += 0.10;
      stats.critBonus += 0.09;
      stats.ocCdMult *= 0.90;
    } else {
      stats.hpMult += 0.28;
      stats.dmgMult += 0.24;
      stats.fireRateMult += 0.15;
      stats.critBonus += 0.14;
      stats.ocCdMult *= 0.82;
      if (!stats.procSet) {
        stats.procSet = { ...ELEMENTAL_SETS_5.find((d) => d.id === 'omega') || sovDef, procHits: 7 };
      }
    }
  }

  return { counts, active, stats };
}

// ============================================================================
// C) CRATE PITY SYSTEM (10 RARE / 30 LEGENDARY) + DUPLICATE CARD SHARDS
// ============================================================================
const SHARD_BY_RARITY = Object.freeze({ common: 5, rare: 12, epic: 25, legendary: 55 });

export function loadPityState() {
  const def = { sinceRare: 0, sinceLeg: 0, totalOpened: 0, shards: 15 };
  try {
    const raw = JSON.parse(localStorage.getItem(PITY_STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return def;
    return {
      sinceRare: Math.max(0, Math.min(10, Math.floor(Number(raw.sinceRare || 0)))),
      sinceLeg: Math.max(0, Math.min(30, Math.floor(Number(raw.sinceLeg || 0)))),
      totalOpened: Math.max(0, Math.floor(Number(raw.totalOpened || 0))),
      shards: Math.max(0, Math.floor(Number(raw.shards ?? 15)))
    };
  } catch {
    return def;
  }
}

export function savePityState(st) {
  try { localStorage.setItem(PITY_STORAGE_KEY, JSON.stringify(st)); } catch {}
  return st;
}

export function addCardShards(delta) {
  const st = loadPityState();
  st.shards = Math.max(0, st.shards + Math.floor(Number(delta || 0)));
  return savePityState(st);
}

/**
 * Evaluates Pity guarantees (10 Rare / 30 Legendary) and awards Shards for duplicate cards.
 * If Pity triggers on a crate roll, upgrades the first lower-rarity card cleanly!
 */
export function applyCratePityAndShards(rollResult, playerBonusCards = {}) {
  const st = loadPityState();
  st.totalOpened += 1;
  st.sinceRare += 1;
  st.sinceLeg += 1;

  const cards = Array.isArray(rollResult?.cards) ? rollResult.cards : [];
  let hasRarePlus = cards.some((c) => c.rarity === 'rare' || c.rarity === 'epic' || c.rarity === 'legendary');
  let hasLeg = cards.some((c) => c.rarity === 'legendary');
  let pityTriggered = null;

  const pickCardOfRarity = (rar) => {
    const pool = BONUS_CARDS_30.filter((c) => c.rarity === rar);
    const unowned = pool.filter((c) => !(playerBonusCards?.[c.id]?.level > 0 || Number(playerBonusCards?.[c.id] || 0) > 0));
    const list = unowned.length ? unowned : pool;
    return list[Math.floor(Math.random() * list.length)];
  };

  if (st.sinceLeg >= 30 && !hasLeg && cards.length > 0) {
    const legCard = pickCardOfRarity('legendary');
    if (legCard) {
      const prevRaw = playerBonusCards?.[legCard.id];
      const prevLv = typeof prevRaw === 'number' ? prevRaw : Number(prevRaw?.level || 0);
      cards[0] = {
        id: legCard.id,
        isNew: prevLv <= 0,
        newLevel: Math.min(5, prevLv + 1),
        dupRefund: prevLv <= 0 ? 0 : (CARD_RARITY_META.legendary?.dupRefund || 280),
        rarity: 'legendary',
        pityUpgraded: true
      };
      hasLeg = true;
      hasRarePlus = true;
      pityTriggered = 'legendary';
    }
  } else if (st.sinceRare >= 10 && !hasRarePlus && cards.length > 0) {
    const rareCard = pickCardOfRarity('rare');
    if (rareCard) {
      const prevRaw = playerBonusCards?.[rareCard.id];
      const prevLv = typeof prevRaw === 'number' ? prevRaw : Number(prevRaw?.level || 0);
      cards[0] = {
        id: rareCard.id,
        isNew: prevLv <= 0,
        newLevel: Math.min(5, prevLv + 1),
        dupRefund: prevLv <= 0 ? 0 : (CARD_RARITY_META.rare?.dupRefund || 55),
        rarity: 'rare',
        pityUpgraded: true
      };
      hasRarePlus = true;
      pityTriggered = 'rare';
    }
  }

  if (hasRarePlus) st.sinceRare = 0;
  if (hasLeg) st.sinceLeg = 0;

  let shardsGained = 2; // Minimum +2 loyalty shards per crate opened!
  for (const rc of cards) {
    if (!rc.isNew) {
      shardsGained += (SHARD_BY_RARITY[rc.rarity] || 5);
    }
  }
  st.shards += shardsGained;
  savePityState(st);
  return { pityState: st, pityTriggered, shardsGained, cards };
}

// ============================================================================
// D) WEEKLY EXCHANGE MARKET (SYRIA WEEK ROTATION -- ZERO RNG FRUSTRATION!)
// ============================================================================
function hashWeek(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function loadWeeklyMarketState(nowMs = Date.now()) {
  const weekKey = getSyriaWeekKey(nowMs);
  const def = { weekKey, bought: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(MARKET_STORAGE_KEY) || 'null');
    if (!raw || raw.weekKey !== weekKey) return def;
    return { weekKey, bought: raw.bought || {} };
  } catch {
    return def;
  }
}

export function markWeeklyMarketBought(offerId, nowMs = Date.now()) {
  const st = loadWeeklyMarketState(nowMs);
  st.bought[offerId] = true;
  try { localStorage.setItem(MARKET_STORAGE_KEY, JSON.stringify(st)); } catch {}
  return st;
}

export function getWeeklyMarketOffers(nowMs = Date.now()) {
  const weekKey = getSyriaWeekKey(nowMs);
  const seed = hashWeek('ie_mkt_' + weekKey);
  const rares = BONUS_CARDS_30.filter((c) => c.rarity === 'rare');
  const epics = BONUS_CARDS_30.filter((c) => c.rarity === 'epic');
  const legs  = BONUS_CARDS_30.filter((c) => c.rarity === 'legendary');
  const paidChips = TACTICAL_CHIPS_9.filter((c) => !c.free);

  const cRare = rares[seed % rares.length];
  const cEpic = epics[(seed >> 3) % epics.length];
  const cLeg  = legs[(seed >> 6) % legs.length];
  const chip1 = paidChips[seed % paidChips.length];
  const chip2 = paidChips[(seed + 3) % paidChips.length];

  return {
    weekKey,
    offers: [
      { id: 'wk_card_rare_' + cRare.id, kind: 'card', targetId: cRare.id, card: cRare, shardCost: 22, labelAr: cRare.nameAr, labelEn: cRare.nameEn },
      { id: 'wk_card_epic_' + cEpic.id, kind: 'card', targetId: cEpic.id, card: cEpic, shardCost: 48, labelAr: cEpic.nameAr, labelEn: cEpic.nameEn },
      { id: 'wk_card_leg_' + cLeg.id,   kind: 'card', targetId: cLeg.id,  card: cLeg,  shardCost: 110, labelAr: cLeg.nameAr, labelEn: cLeg.nameEn },
      { id: 'wk_chip_1_' + chip1.id,    kind: 'chip', targetId: chip1.id, chip: chip1, shardCost: Math.max(25, chip1.shardPrice - 10), labelAr: chip1.nameAr, labelEn: chip1.nameEn },
      { id: 'wk_chip_2_' + chip2.id,    kind: 'chip', targetId: chip2.id, chip: chip2, shardCost: Math.max(25, chip2.shardPrice - 10), labelAr: chip2.nameAr, labelEn: chip2.nameEn },
      { id: 'wk_instant_2',             kind: 'instant', qty: 2, shardCost: 28, labelAr: '\u0634\u062d\u0646 \u0641\u0648\u0631\u064a x2', labelEn: 'Instant Charge x2' }
    ]
  };
}
