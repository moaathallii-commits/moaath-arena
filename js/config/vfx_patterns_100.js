/**
 * Infinite Evolution — 100 Visual Evolution Patterns Matrix (10 Families × 10 Stages)
 * GDD v3.2 FINAL Evolution Rhythm:
 *  Lv.1..11  -> Evolves EVERY 1 level (instant gratification in first 5 minutes!)
 *  Lv.11..50 -> Evolves every 3 levels
 *  Lv.50..100 -> Evolves every 5 levels
 *  Lv.100+   -> Evolves every 10 levels
 */
import { IE_REGISTRY } from './registry.js';

export const VFX_FAMILIES = [
  { id: 'ballistic',    range: [1, 10],   nameAr: 'الباليستي الفولاذي', nameEn: 'Steel Ballistic',  color: '#fde047', secondary: '#f59e0b', core: '#ffffff', shape: 'bolt' },
  { id: 'incendiary',   range: [11, 20],  nameAr: 'الناري الحارق',      nameEn: 'Incendiary Flame', color: '#fb923c', secondary: '#ef4444', core: '#fef08a', shape: 'flame' },
  { id: 'cryo',         range: [21, 30],  nameAr: 'الصقيع والبلور',     nameEn: 'Cryo Crystal',     color: '#38bdf8', secondary: '#0284c7', core: '#f0f9ff', shape: 'shard' },
  { id: 'volt',         range: [31, 40],  nameAr: 'الكهرباء والرعد',    nameEn: 'Volt Rail',        color: '#22d3ee', secondary: '#6366f1', core: '#ffffff', shape: 'lightning' },
  { id: 'laser',        range: [41, 50],  nameAr: 'الليزر الدقيق',      nameEn: 'Precision Laser',  color: '#f43f5e', secondary: '#fb7185', core: '#ffffff', shape: 'beam' },
  { id: 'plasma',       range: [51, 60],  nameAr: 'البلازما والطاقة',   nameEn: 'Plasma Energy',    color: '#c084fc', secondary: '#facc15', core: '#ffffff', shape: 'orb' },
  { id: 'bio_acid',     range: [61, 70],  nameAr: 'الحمضي والسام',      nameEn: 'Bio-Acid Venom',   color: '#4ade80', secondary: '#16a34a', core: '#ecfccb', shape: 'acid' },
  { id: 'sonic',        range: [71, 80],  nameAr: 'الموجات الصوتية',    nameEn: 'Sonic Pulse',      color: '#60a5fa', secondary: '#a5f3fc', core: '#ffffff', shape: 'arc' },
  { id: 'void',         range: [81, 90],  nameAr: 'الجاذبية والظلام',   nameEn: 'Void Gravity',     color: '#a855f7', secondary: '#ec4899', core: '#f5d0fe', shape: 'crescent' },
  { id: 'cosmic_omega', range: [91, 100], nameAr: 'الطيف الأوميغا',     nameEn: 'Cosmic Omega',     color: '#facc15', secondary: '#38bdf8', core: '#ffffff', shape: 'nova' }
];

// Build exact 100-pattern descriptor table (1..100)
export const PATTERNS_100 = (() => {
  const arr = [];
  for (let famIdx = 0; famIdx < 10; famIdx++) {
    const fam = VFX_FAMILIES[famIdx];
    for (let step = 0; step < 10; step++) {
      const id = famIdx * 10 + step + 1; // 1..100
      const projectiles = step === 0 ? 1 : step <= 2 ? 2 : step <= 5 ? 3 : step <= 8 ? 4 : 5;
      const spreadAngles =
        projectiles === 1 ? [0] :
        projectiles === 2 ? [-0.042, 0.042] :
        projectiles === 3 ? [-0.085, 0, 0.085] :
        projectiles === 4 ? [-0.11, -0.036, 0.036, 0.11] :
        [-0.14, -0.07, 0, 0.07, 0.14];

      arr.push({
        id,
        familyId: fam.id,
        familyNameAr: fam.nameAr,
        familyNameEn: fam.nameEn,
        tierInFamily: step + 1,
        color: fam.color,
        secondary: fam.secondary,
        core: fam.core,
        shape: fam.shape,
        spreadAngles,
        radius: 3.4 + step * 0.45 + (famIdx >= 8 ? 1.2 : 0),
        length: 16 + step * 2.4 + (fam.shape === 'beam' ? 14 : 0),
        flashRadius: 12 + step * 1.6,
        waveAmp: (fam.shape === 'orb' || fam.shape === 'lightning' || fam.shape === 'nova') ? (step >= 3 ? 28 + step * 5 : 0) : 0,
        pierce: (fam.shape === 'beam' || fam.shape === 'nova') && step >= 6 ? 2 : 1
      });
    }
  }
  return arr;
})();

export function getEvolutionStepFromLevel(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv <= 11) return lv - 1;                                    // 0..10 (every 1 level)
  if (lv <= 50) return 10 + Math.floor((lv - 11) / 3);            // 10..23 (every 3 levels)
  if (lv <= 100) return 23 + Math.floor((lv - 50) / 5);           // 23..33 (every 5 levels)
  return 33 + Math.floor((lv - 100) / 10);                        // 33+ (every 10 levels)
}

/**
 * Resolve exact Pattern (1..100) for any weapon at any level!
 * Respects weapon's basePatternId & climbs smoothly through the 100-pattern matrix.
 */
export function resolveWeaponPattern(weapon, level = 1) {
  const baseId = Math.max(1, Math.min(100, Number(weapon?.basePatternId || 1)));
  const evoSteps = getEvolutionStepFromLevel(level);
  const patternId = Math.max(1, Math.min(100, baseId + evoSteps));
  return PATTERNS_100[patternId - 1];
}

export function registerVfxFamilies() {
  for (const f of VFX_FAMILIES) IE_REGISTRY.registerVfxFamily(f);
}
