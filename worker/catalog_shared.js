/**
 * Infinite Evolution — Shared Full 155-Item Catalog, 7 Commanders & Unified Economy
 * Phase 2 (v1.1.0 #201) — GDD v3.2 FINAL Exact Pricing (1 Coin = 1 SYP • $1 = 150)
 * Extensible: supports remote extensions via ie_world/config/extensions without breaking saves.
 */

export const SCHEMA_VERSION = 3;
export const CATALOG_VERSION = '4.6.0-b460';

export const DEFAULT_LIVE_CONFIG = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  catalogVersion: CATALOG_VERSION,
  usd_to_syp: 150,
  coins_per_syp: 1,
  coins_per_usd: 150,
  instant_charge_price_coins: 60,
  instant_charge_pack10_usd: 1.5,
  instant_charge_pack10_syp: 225,
  revive_price_coins: 30,
  defeat_keep_coins_ratio: 0.25,
  energy_max_free: 6,
  energy_regen_ms: 3600000,
  energy_ad_daily_max: 3,
  salvage_free_ratio: 0.70,
  salvage_ad_ratio: 0.90,
  test_drive_cooldown_hours: 24,
  max_instant_charge_competitive: 1,
  referral_enabled: true,
  referral_rate: 0.02,
  referral_tz_offset_hours: 3,
  referral_bind_max_stage: 5,
  referral_bind_window_hours: 24,
  ult_cooldowns_sec: [30, 60, 90],
  sham_cash_wallet: {
    name: 'معاذ العلي',
    id: 'da3e13cd8a2ef2af282445e148df9599',
    whatsapp: '963965461504'
  },
  extensions: {
    items: {},
    commanders: {},
    bosses: {},
    roads: {}
  },
  prices_override: {}
});

export const COIN_PACKS = Object.freeze([
  { id: 'pack_starter', nameAr: 'باقة الانطلاق', nameEn: 'Starter Pack', usd: 1, syp: 140, coins: 1000, bonusPct: 0 },
  { id: 'pack_driver', nameAr: 'باقة السائق', nameEn: 'Driver Pack', usd: 2.5, syp: 350, coins: 2800, bonusPct: 12 },
  { id: 'pack_pro', nameAr: 'باقة المحترف', nameEn: 'Pro Pack', usd: 5, syp: 700, coins: 6200, bonusPct: 24 },
  { id: 'pack_elite', nameAr: 'باقة النخبة', nameEn: 'Elite Pack', usd: 10, syp: 1400, coins: 13800, bonusPct: 38 },
  { id: 'pack_legend', nameAr: 'باقة الأسطورة', nameEn: 'Legend Pack', usd: 20, syp: 2800, coins: 30000, bonusPct: 50 }
]);

export const TIER_BASE_UPGRADE_COST = Object.freeze({
  std: 18,
  vip: 45,
  leg: 90,
  mythic: 140
});

/**
 * Quadratic Upgrade Cost Formula (GDD v3.2 FINAL):
 * UpgradeCost(L -> L+1) = round(C_base * (1 + 0.24*(L-1) + 0.014*(L-1)^2))
 */
// ============================================================================
// v5.9.9: 5-BOOK / 5-CURRENCY ARBITRAGE-FREE ECONOMY ENGINE (1 / 2 / 5 / 10 / 20 SYP)
// Levels 1-30 = Book 1 (Gold Rift C1) | 31-60 = Book 2 (Plasma C2) | 61-90 = Book 3 (Nebula C3)
// 91-120 = Book 4 (Solar C4) | 121-150 = Book 5 (Eternal C5)
// ============================================================================
export const ACTIVE_PUBLISHED_BOOK = 1;
export const LEVELS_PER_BOOK = 30;
export const BOOK_CURRENCIES = Object.freeze([
  Object.freeze({ book: 1, id: 'c1_gold',    sypValue: 1,  maxLv: 30,  color: '#facc15', nameAr: 'عملة الصدع الذهبية',     nameEn: 'Gold Rift Coin',  icon: 'assets/ui/currencies/curr_b1_gold.webp' }),
  Object.freeze({ book: 2, id: 'c2_plasma',  sypValue: 2,  maxLv: 60,  color: '#38bdf8', nameAr: 'عملة البلازما الزرقاء',  nameEn: 'Plasma Coin',     icon: 'assets/ui/currencies/curr_b2_plasma.webp' }),
  Object.freeze({ book: 3, id: 'c3_nebula',  sypValue: 5,  maxLv: 90,  color: '#a855f7', nameAr: 'عملة السديم البنفسجية',  nameEn: 'Nebula Coin',     icon: 'assets/ui/currencies/curr_b3_nebula.webp' }),
  Object.freeze({ book: 4, id: 'c4_solar',   sypValue: 10, maxLv: 120, color: '#ef4444', nameAr: 'عملة الشمس القرمزية',    nameEn: 'Solar Coin',      icon: 'assets/ui/currencies/curr_b4_solar.webp' }),
  Object.freeze({ book: 5, id: 'c5_eternal', sypValue: 20, maxLv: 150, color: '#c084fc', nameAr: 'عملة الأبدية السوداء',   nameEn: 'Eternal Coin',    icon: 'assets/ui/currencies/curr_b5_eternal.webp' })
]);

export function getBookMaxLevel(bookNum = 1) {
  const b = Math.max(1, Math.min(5, Math.floor(Number(bookNum) || 1)));
  return b * LEVELS_PER_BOOK;
}

export function getRequiredBookForLevel(targetLevel = 1) {
  const lv = Math.max(1, Math.floor(Number(targetLevel) || 1));
  return Math.max(1, Math.min(5, Math.ceil(lv / LEVELS_PER_BOOK)));
}

export function getCurrencySpecForBook(bookNum = 1) {
  const b = Math.max(1, Math.min(5, Math.floor(Number(bookNum) || 1)));
  return BOOK_CURRENCIES[b - 1];
}

export function convertBookCurrency(amount, fromBook = 1, toBook = 2) {
  const a = Math.max(0, Number(amount) || 0);
  const f = getCurrencySpecForBook(fromBook).sypValue;
  const t = getCurrencySpecForBook(toBook).sypValue;
  return Math.floor((a * f) / t);
}

export const TIER_MAX_UPGRADE_COST = Object.freeze({ std: 400, vip: 750, leg: 1200, mythic: 1500 });

export function calcUpgradeCost(tier, currentLevel) {
  const cBase = TIER_BASE_UPGRADE_COST[tier] ?? 18;
  const cCap = TIER_MAX_UPGRADE_COST[tier] ?? 400;
  const lv = Math.max(1, Math.floor(Number(currentLevel) || 1));
  const d = Math.min(29, lv - 1);
  if (d >= 29) return cCap;
  return Math.round(cBase + (cCap - cBase) * Math.pow(d / 29, 1.55));
}

export function calcCommanderUpgradeCost(tier, currentStrikeLevel) {
  const base = tier === 'leg' ? 110 : tier === 'vip' ? 60 : 30;
  const cap = tier === 'leg' ? 1350 : tier === 'vip' ? 850 : 450;
  const lv = Math.max(1, Math.floor(Number(currentStrikeLevel) || 1));
  const d = Math.min(29, lv - 1);
  if (d >= 29) return cap;
  return Math.round(base + (cap - base) * Math.pow(d / 29, 1.55));
}

/**
 * Linear Power Growth Formula (GDD v3.2 FINAL):
 * Power(L) = P_base * (1 + 0.08 * (L - 1))
 */
export function calcScaledPower(basePower, level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Number((basePower * (1 + 0.08 * (lv - 1))).toFixed(2));
}

const VFX_FAMILY_ORDER = [
  'ballistic', 'incendiary', 'cryo', 'volt', 'laser',
  'plasma', 'bio_acid', 'sonic', 'void', 'cosmic_omega'
];

function lerpInt(min, max, idx, count, step = 10) {
  if (count <= 1) return Math.round(min);
  const t = idx / (count - 1);
  const curved = Math.pow(t, 1.18);
  const raw = min + (max - min) * curved;
  return Math.round(raw / step) * step;
}

function lerpUsd(min, max, idx, count) {
  if (count <= 1) return Number(min.toFixed(1));
  const t = idx / (count - 1);
  const raw = min + (max - min) * t;
  return Math.round(raw * 2) / 2; // clean $0.5 steps
}

const SLOT_SPECS = {
  car: {
    prefix: 'car', dir: 'cars',
    stdNamesAr: ['\u0645\u0637\u0627\u0631\u062f\u0629 \u0627\u0644\u0635\u062d\u0631\u0627\u0621', '\u0627\u0644\u0635\u0642\u0631 \u0627\u0644\u0645\u0639\u062f\u0646\u064a', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0631\u0645\u0627\u0644', '\u0645\u062f\u0631\u0639\u0629 \u0627\u0644\u062c\u0633\u0631', '\u0627\u0644\u0646\u0645\u0631 \u0627\u0644\u0633\u0631\u064a\u0639', '\u0627\u0644\u0633\u0647\u0645 \u0627\u0644\u0641\u0636\u064a', '\u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u0635\u062d\u0631\u0627\u0648\u064a', '\u0634\u0628\u062d \u0627\u0644\u0625\u0633\u0641\u0644\u062a', '\u0645\u062f\u0641\u0639\u064a\u0629 \u0627\u0644\u0637\u0631\u064a\u0642', '\u0627\u0644\u0630\u0626\u0628 \u0627\u0644\u0641\u0648\u0644\u0627\u0630\u064a', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u062c\u0628\u0627\u0644', '\u0627\u0644\u0642\u0627\u0637\u0631\u0629 \u0627\u0644\u0633\u0631\u064a\u0639\u0629', '\u0627\u0644\u0628\u0631\u0642 \u0627\u0644\u0645\u062f\u0631\u0639', '\u0627\u0644\u0646\u0633\u0631 \u0627\u0644\u062d\u062f\u064a\u062f\u064a', '\u0642\u0627\u0647\u0631 \u0627\u0644\u0643\u062b\u0628\u0627\u0646'],
    vipNamesAr: ['\u0641\u0627\u0646\u062a\u0648\u0645 VIP-1', '\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627 VIP-2', '\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631 \u0627\u0644\u0646\u064a\u0648\u0646', '\u0641\u0627\u0644\u0643\u064a\u0631\u064a \u0627\u0644\u0645\u062f\u0631\u0639\u0629', '\u062a\u0646\u064a\u0646 \u0627\u0644\u0623\u0633\u0641\u0644\u062a', '\u0627\u0644\u0645\u062e\u0644\u0628 \u0627\u0644\u0630\u0647\u0628\u064a', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0635\u0642\u064a\u0639 VIP', '\u0627\u0644\u0634\u0628\u062d \u0627\u0644\u0643\u0647\u0631\u0648\u0645\u063a\u0646\u0627\u0637\u064a\u0633\u064a', '\u0627\u0644\u0645\u0641\u062a\u0631\u0633 \u0627\u0644\u0645\u0644\u0643\u064a', '\u0639\u0631\u0634 \u0627\u0644\u0633\u0631\u0639\u0629 VIP'],
    legNamesAr: ['\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0641\u064a\u0646\u064a\u0642', '\u0645\u064f\u062f\u0645\u0631 \u0627\u0644\u0645\u062c\u0631\u0629', '\u0623\u0648\u0645\u064a\u063a\u0627 \u0625\u0643\u0633', '\u062a\u064a\u062a\u0627\u0646 \u0627\u0644\u0635\u0648\u0627\u0639\u0642', '\u0634\u0628\u062d \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f', '\u0633\u064a\u062f \u0627\u0644\u062a\u0637\u0648\u0631 \u0627\u0644\u062e\u0627\u0644\u062f'],
    stdPrices: [0, 150, 225, 320, 440, 580, 730, 890, 1060, 1240, 1430, 1620, 1810, 2000, 2200],
    vipCoinMin: 3200, vipCoinMax: 7800, vipUsdMin: 4.5, vipUsdMax: 13.0,
    legCoinMin: 14000, legCoinMax: 26000, legUsdMin: 22.0, legUsdMax: 45.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { speed: +(1.0 + i * 0.03).toFixed(2), handling: +(1.0 + i * 0.03).toFixed(2), nitroCap: 100 + i * 7, baseHp: 120 + i * 14 };
      if (tier === 'vip') return { speed: +(1.46 + i * 0.035).toFixed(2), handling: +(1.42 + i * 0.03).toFixed(2), nitroCap: 210 + i * 12, baseHp: 350 + i * 24 };
      return { speed: +(1.84 + i * 0.04).toFixed(2), handling: +(1.76 + i * 0.04).toFixed(2), nitroCap: 340 + i * 18, baseHp: 620 + i * 44 };
    }
  },
  primary: {
    prefix: 'wpn_pri', dir: 'weapons_primary',
    stdNamesAr: ['\u0631\u0634\u0627\u0634 \u0646\u062d\u0627\u0633\u064a 01', '\u0645\u062f\u0641\u0639 \u0645\u0632\u062f\u0648\u062c 02', '\u0642\u0627\u0630\u0641 \u062c\u0645\u0631 03', '\u0631\u0627\u062c\u0645\u0629 \u0627\u0644\u0646\u064a\u0648\u0646 04', '\u0645\u062f\u0641\u0639 \u0635\u0642\u064a\u0639 05', '\u0628\u0631\u0642 \u062a\u0643\u062a\u064a\u0643\u064a 06', '\u0634\u0639\u0627\u0639 \u0644\u064a\u0632\u0631 07', '\u0646\u0627\u0628\u0636 \u0628\u0644\u0627\u0632\u0645\u0627 08', '\u0631\u0634\u0627\u0634 \u062d\u0645\u0636\u064a 09', '\u0645\u062f\u0641\u0639 \u0635\u0648\u062a\u064a 10', '\u0642\u0646\u0627\u0635 \u0641\u0648\u0644\u0627\u0630\u064a 11', '\u0644\u0647\u0628 \u062d\u0631\u0627\u0631\u064a 12', '\u0642\u0627\u0630\u0641 \u0628\u0644\u0648\u0631\u0627\u062a 13', '\u0645\u062f\u0641\u0639 \u0631\u0639\u062f\u064a 14', '\u0641\u0648\u0644\u0643\u0627\u0646 \u0627\u0644\u0635\u062d\u0631\u0627\u0621 15'],
    vipNamesAr: ['\u0645\u064a\u0646\u064a\u062c\u0627\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 1', '\u0635\u0627\u0639\u0642 \u0627\u0644\u0641\u0648\u0644\u062a 2', '\u0634\u0639\u0627\u0639 \u0627\u0644\u0632\u0645\u0631\u062f 3', '\u0628\u0644\u0627\u0632\u0645\u0627 \u0627\u0644\u0645\u0644\u0643 4', '\u0644\u0647\u0628 \u0627\u0644\u062a\u0646\u064a\u0646 5', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u062c\u0644\u064a\u062f 6', '\u0645\u062f\u0641\u0639 \u0627\u0644\u0641\u0631\u0627\u063a 7', '\u0631\u0627\u064a\u0644\u063a\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 8', '\u0646\u0628\u0636\u0629 \u0627\u0644\u0632\u0644\u0632\u0627\u0644 9', '\u0637\u064a\u0641 \u0627\u0644\u0646\u062c\u0648\u0645 VIP'],
    legNamesAr: ['\u063a\u0636\u0628 \u0627\u0644\u0641\u064a\u0646\u064a\u0642', '\u0631\u0627\u064a\u0644\u063a\u0646 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0645\u062f\u0641\u0639 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u0634\u0639\u0627\u0639 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0643\u0648\u0646', '\u0627\u0644\u0633\u0644\u0627\u062d \u0627\u0644\u062e\u0627\u0644\u062f 100'],
    stdPrices: [0, 120, 180, 260, 360, 480, 610, 750, 900, 1060, 1220, 1390, 1560, 1730, 1900],
    vipCoinMin: 2800, vipCoinMax: 6800, vipUsdMin: 4.0, vipUsdMax: 11.5,
    legCoinMin: 12000, legCoinMax: 22000, legUsdMin: 18.0, legUsdMax: 38.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: 18 + i * 3, fireRate: +(5.4 + i * 0.12).toFixed(2), projSpeed: 880 + i * 16 };
      if (tier === 'vip') return { damage: 66 + i * 5, fireRate: +(6.8 + i * 0.14).toFixed(2), projSpeed: 1080 + i * 20 };
      return { damage: 125 + i * 10, fireRate: +(8.2 + i * 0.18).toFixed(2), projSpeed: 1260 + i * 30 };
    }
  },
  side: {
    prefix: 'wpn_side', dir: 'weapons_side',
    stdNamesAr: ['\u0635\u0648\u0627\u0631\u064a\u062e \u062c\u0627\u0646\u0628\u064a\u0629 01', '\u0635\u0648\u0627\u0631\u064a\u062e \u0645\u0648\u062c\u0647\u0629 02', '\u0642\u0630\u0627\u0626\u0641 \u0635\u0642\u064a\u0639 03', '\u0631\u0634\u0627\u0634 \u062c\u0646\u0627\u062d\u064a 04', '\u0642\u0627\u0630\u0641 \u0644\u0647\u0628 \u062c\u0627\u0646\u0628\u064a 05', '\u0634\u0631\u0627\u0631\u0627\u062a \u0641\u0648\u0644\u062a 06', '\u0623\u0634\u0639\u0629 \u062c\u0627\u0646\u0628\u064a\u0629 07', '\u0643\u0631\u0627\u062a \u0637\u0627\u0642\u0629 08', '\u0633\u0645\u0648\u0645 \u0645\u062a\u0646\u0627\u062b\u0631\u0629 09', '\u0646\u0628\u0636\u0627\u062a \u0635\u0648\u062a\u064a\u0629 10', '\u0642\u0630\u0627\u0626\u0641 \u062e\u0627\u0631\u0642\u0629 11', '\u0634\u0638\u0627\u064a\u0627 \u062c\u0644\u064a\u062f 12', '\u0635\u0648\u0627\u0631\u064a\u062e \u0645\u0632\u062f\u0648\u062c\u0629 13', '\u0642\u0648\u0633 \u0628\u0631\u0642 14', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0646\u0627\u0631 15'],
    vipNamesAr: ['\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0635\u0642\u0631 VIP', '\u0645\u062e\u0627\u0644\u0628 \u0627\u0644\u0628\u0631\u0642 2', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0646\u0627\u0628\u0627\u0644\u0645 3', '\u0635\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u0643\u0631\u064a\u0648 4', '\u0644\u064a\u0632\u0631 \u0627\u0644\u062c\u0646\u0627\u062d 5', '\u0628\u0644\u0627\u0632\u0645\u0627 \u0645\u0632\u062f\u0648\u062c\u0629 6', '\u0645\u0648\u062c\u0627\u062a \u0627\u0644\u0635\u062f\u0645\u0629 7', '\u0623\u0647\u0644\u0629 \u0627\u0644\u0638\u0644\u0627\u0645 8', '\u0642\u0627\u0630\u0641\u0627\u062a \u0627\u0644\u0625\u0639\u0635\u0627\u0631 9', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631'],
    legNamesAr: ['\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u0635\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u062a\u0646\u064a\u0646', '\u062d\u0627\u0635\u062f \u0627\u0644\u0645\u062c\u0631\u0629', '\u0623\u062c\u0646\u062d\u0629 \u0627\u0644\u062e\u0644\u0648\u062f'],
    stdPrices: [0, 100, 165, 240, 330, 440, 560, 690, 820, 960, 1100, 1250, 1400, 1550, 1700],
    vipCoinMin: 2400, vipCoinMax: 6000, vipUsdMin: 3.5, vipUsdMax: 10.0,
    legCoinMin: 10500, legCoinMax: 19000, legUsdMin: 16.0, legUsdMax: 32.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: +(14 + i * 2.2).toFixed(1), fireRate: +(2.2 + i * 0.08).toFixed(2), projSpeed: 760 + i * 14, homing: i >= 1 };
      if (tier === 'vip') return { damage: 50 + i * 4, fireRate: +(3.4 + i * 0.10).toFixed(2), projSpeed: 920 + i * 18, homing: true };
      return { damage: 96 + i * 8, fireRate: +(4.5 + i * 0.14).toFixed(2), projSpeed: 1080 + i * 25, homing: true };
    }
  },
  drone: {
    prefix: 'drn', dir: 'drones',
    stdNamesAr: ['\u062f\u0631\u0648\u0646 \u0643\u0634\u0627\u0641 01', '\u062f\u0631\u0648\u0646 \u0644\u064a\u0632\u0631 02', '\u062f\u0631\u0648\u0646 \u0635\u0642\u064a\u0639 03', '\u062f\u0631\u0648\u0646 \u0635\u0627\u0639\u0642 04', '\u062f\u0631\u0648\u0646 \u062d\u0627\u0631\u0642 05', '\u062f\u0631\u0648\u0646 \u062f\u0641\u0627\u0639\u064a 06', '\u062f\u0631\u0648\u0646 \u0628\u0644\u0627\u0632\u0645\u0627 07', '\u062f\u0631\u0648\u0646 \u062d\u0645\u0636\u064a 08', '\u062f\u0631\u0648\u0646 \u0635\u0648\u062a\u064a 09', '\u062f\u0631\u0648\u0646 \u0631\u0627\u062f\u0627\u0631 10', '\u062f\u0631\u0648\u0646 \u0642\u0646\u0627\u0635 11', '\u062f\u0631\u0648\u0646 \u0639\u0627\u0635\u0641\u0629 12', '\u062f\u0631\u0648\u0646 \u0645\u0635\u0641\u062d 13', '\u062f\u0631\u0648\u0646 \u0628\u0631\u0642 14', '\u062f\u0631\u0648\u0646 \u0627\u0644\u0637\u0644\u064a\u0639\u0629 15'],
    vipNamesAr: ['\u062d\u0627\u0631\u0633 \u0627\u0644\u0633\u0645\u0627\u0621 VIP', '\u0635\u0627\u0626\u062f \u0627\u0644\u0635\u0648\u0627\u0631\u064a\u062e 2', '\u062f\u0631\u0648\u0646 \u0627\u0644\u0646\u062c\u0645 3', '\u0645\u064f\u062f\u0645\u0631 \u0627\u0644\u062f\u0631\u0648\u0639 4', '\u0639\u064a\u0646 \u0627\u0644\u0635\u0642\u0631 5', '\u0646\u0628\u0636\u0629 \u0627\u0644\u0641\u0631\u0627\u063a 6', '\u062d\u0627\u0631\u0633 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 7', '\u0634\u0628\u062d \u0627\u0644\u0623\u0641\u0642 8', '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0644\u064a\u0632\u0631 9', '\u062f\u0631\u0648\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 10'],
    legNamesAr: ['\u062a\u0646\u064a\u0646 \u0627\u0644\u0633\u0645\u0627\u0621', '\u0646\u0648\u0627\u0629 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u062d\u0627\u0631\u0633 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0645\u0644\u0627\u0643 \u0627\u0644\u0635\u0648\u0627\u0639\u0642', '\u062b\u0642\u0628 \u0627\u0644\u0645\u062c\u0631\u0629', '\u0627\u0644\u062f\u0631\u0648\u0646 \u0627\u0644\u062e\u0627\u0644\u062f'],
    stdPrices: [100, 150, 210, 290, 380, 480, 590, 710, 840, 970, 1110, 1250, 1400, 1550, 1700],
    vipCoinMin: 2400, vipCoinMax: 6000, vipUsdMin: 3.5, vipUsdMax: 10.0,
    legCoinMin: 10500, legCoinMax: 19000, legUsdMin: 16.0, legUsdMax: 32.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { damage: 12 + i * 2, fireRate: +(2.6 + i * 0.08).toFixed(2), interceptChance: +(0.25 + i * 0.02).toFixed(2) };
      if (tier === 'vip') return { damage: +(45 + i * 3.5).toFixed(1), fireRate: +(3.8 + i * 0.10).toFixed(2), interceptChance: +(0.55 + i * 0.02).toFixed(2) };
      return { damage: 86 + i * 7, fireRate: +(4.9 + i * 0.14).toFixed(2), interceptChance: +(0.76 + i * 0.025).toFixed(2) };
    }
  },
  armor: {
    prefix: 'arm', dir: 'armor',
    stdNamesAr: ['\u062f\u0631\u0639 \u0641\u0648\u0644\u0627\u0630\u064a 01', '\u062f\u0631\u0639 \u062a\u064a\u062a\u0627\u0646\u064a\u0648\u0645 02', '\u062f\u0631\u0639 \u062a\u0641\u0627\u0639\u0644\u064a 03', '\u062f\u0631\u0639 \u0635\u062d\u0631\u0627\u0648\u064a 04', '\u062f\u0631\u0639 \u062d\u0631\u0627\u0631\u064a 05', '\u062f\u0631\u0639 \u0635\u0642\u064a\u0639 06', '\u062f\u0631\u0639 \u0643\u0631\u0628\u0648\u0646\u064a 07', '\u062f\u0631\u0639 \u0645\u063a\u0646\u0627\u0637\u064a\u0633\u064a 08', '\u062f\u0631\u0639 \u0645\u0631\u0643\u0628 09', '\u062f\u0631\u0639 \u0643\u064a\u0645\u064a\u0627\u0626\u064a 10', '\u062f\u0631\u0639 \u0645\u0648\u062c\u0627\u062a 11', '\u062f\u0631\u0639 \u0646\u064a\u0648\u0646 12', '\u062f\u0631\u0639 \u0646\u0627\u0646\u0648 13', '\u062f\u0631\u0639 \u0628\u0644\u0648\u0631\u064a 14', '\u062f\u0631\u0639 \u0627\u0644\u0642\u0644\u0639\u0629 15'],
    vipNamesAr: ['\u062d\u0635\u0646 \u0627\u0644\u0646\u062e\u0628\u0629 VIP', '\u062f\u0631\u0639 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 2', '\u0642\u0628\u0629 \u0627\u0644\u062a\u064a\u062a\u0627\u0646\u064a\u0648\u0645 3', '\u062f\u0631\u0639 \u0627\u0644\u0641\u0648\u0644\u062a 4', '\u062d\u0627\u062c\u0632 \u0627\u0644\u0644\u064a\u0632\u0631 5', '\u062f\u0631\u0639 \u0627\u0644\u0635\u0647\u0627\u0631\u0629 6', '\u062f\u0631\u0639 \u0627\u0644\u0641\u0631\u0627\u063a 7', '\u062f\u0631\u0639 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631 8', '\u062f\u0631\u0639 \u0627\u0644\u0633\u062f\u064a\u0645 9', '\u062f\u0631\u0639 \u0627\u0644\u0623\u0628\u062f\u064a\u0629 VIP'],
    legNamesAr: ['\u062f\u0631\u0639 \u0627\u0644\u0641\u064a\u0646\u064a\u0642', '\u062d\u0627\u062c\u0632 \u0627\u0644\u0633\u0648\u0628\u0631\u0646\u0648\u0641\u0627', '\u062f\u0631\u0639 \u0627\u0644\u0623\u0648\u0645\u064a\u063a\u0627', '\u0642\u0628\u0629 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f', '\u062f\u0631\u0639 \u0627\u0644\u0645\u062c\u0631\u0629', '\u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u062e\u0627\u0644\u062f'],
    stdPrices: [0, 90, 140, 210, 290, 380, 480, 590, 710, 830, 960, 1090, 1220, 1360, 1500],
    vipCoinMin: 2200, vipCoinMax: 5500, vipUsdMin: 3.0, vipUsdMax: 9.0,
    legCoinMin: 9500, legCoinMax: 17000, legUsdMin: 14.0, legUsdMax: 28.0,
    buildStats: (tier, i) => {
      if (tier === 'std') return { maxHp: 85 + i * 16, regenPerSec: 0, hazardResist: +(0.05 + i * 0.015).toFixed(3) };
      if (tier === 'vip') return { maxHp: 330 + i * 26, regenPerSec: 0, hazardResist: +(0.28 + i * 0.018).toFixed(3) };
      return { maxHp: 620 + i * 48, regenPerSec: 0, hazardResist: +(0.46 + i * 0.022).toFixed(3) };
    }
  }
};

function generateFull155Items() {
  const out = {};
  for (const [slot, spec] of Object.entries(SLOT_SPECS)) {
    // 15 Standard
    for (let i = 0; i < 15; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_std_${num}`;
      const coinPrice = spec.stdPrices[i];
      const directUsd = coinPrice === 0 ? 0 : Math.max(1, Math.round((coinPrice / 700) * 2) / 2);
      const familyIdx = Math.min(9, Math.floor(i / 2));
      out[id] = {
        id, slot, tier: 'std', index: i + 1,
        nameAr: spec.stdNamesAr[i],
        nameEn: `${slot.toUpperCase()} STD #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        coinPrice,
        directPriceUsd: coinPrice > 0 ? Math.min(3.0, directUsd) : 0,
        directPriceSyp: coinPrice > 0 ? Math.round(Math.min(3.0, directUsd) * 150) : 0,
        allowCoins: true,
        allowDirect: coinPrice > 0,
        vfxFamily: VFX_FAMILY_ORDER[familyIdx],
        basePatternId: familyIdx * 10 + 1 + (i % 2) * 2,
        stats: spec.buildStats('std', i)
      };
    }

    // 10 VIP
    for (let i = 0; i < 10; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_vip_${num}`;
      const coinPrice = lerpInt(spec.vipCoinMin, spec.vipCoinMax, i, 10, 50);
      const directUsd = lerpUsd(spec.vipUsdMin, spec.vipUsdMax, i, 10);
      const familyIdx = i % 10;
      out[id] = {
        id, slot, tier: 'vip', index: i + 1,
        nameAr: spec.vipNamesAr[i],
        nameEn: `${slot.toUpperCase()} VIP #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        exclusiveVfx: (slot === 'primary' || slot === 'side') ? `assets/vfx_exclusive/vfx_vip_${num}.webp` : null,
        coinPrice,
        directPriceUsd: directUsd,
        directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true,
        allowDirect: true,
        vfxFamily: VFX_FAMILY_ORDER[familyIdx],
        basePatternId: familyIdx * 10 + 5,
        stats: spec.buildStats('vip', i)
      };
    }

    // 6 Legendary
    for (let i = 0; i < 6; i++) {
      const num = String(i + 1).padStart(2, '0');
      const id = `${spec.prefix}_leg_${num}`;
      const coinPrice = lerpInt(spec.legCoinMin, spec.legCoinMax, i, 6, 100);
      const directUsd = lerpUsd(spec.legUsdMin, spec.legUsdMax, i, 6);
      const familyIdx = 4 + i; // Laser -> Cosmic Omega
      out[id] = {
        id, slot, tier: 'leg', index: i + 1,
        nameAr: spec.legNamesAr[i],
        nameEn: `${slot.toUpperCase()} LEGEND #${num}`,
        asset: `assets/${spec.dir}/${id}.webp`,
        auraAsset: slot === 'car' ? `assets/vfx_exclusive/aura_leg_${num}.webp` : null,
        exclusiveVfx: (slot === 'primary' || slot === 'side') ? `assets/vfx_exclusive/vfx_leg_${num}.webp` : null,
        coinPrice,
        directPriceUsd: directUsd,
        directPriceSyp: Math.round(directUsd * 150),
        allowCoins: true,
        allowDirect: true,
        vfxFamily: VFX_FAMILY_ORDER[familyIdx],
        basePatternId: familyIdx * 10 + 8,
        stats: spec.buildStats('leg', i)
      };
    }
  }
  for (const it of Object.values(out)) normalizeUnifiedDirectPrice(it);
  return out;
}

function normalizeUnifiedDirectPrice(entity) {
  if (!entity || !entity.coinPrice || entity.coinPrice <= 0) {
    if (entity) { entity.directPriceSyp = 0; entity.directPriceUsd = 0; }
    return entity;
  }
  const mult = entity.tier === 'leg' ? 0.8 : (entity.tier === 'vip' ? 0.85 : 1);
  const syp = entity.tier === 'std'
    ? Math.round(entity.coinPrice)
    : Math.max(5, Math.round((entity.coinPrice * mult) / 5) * 5);
  entity.directPriceSyp = syp;
  entity.directPriceUsd = Number((syp / 150).toFixed(2));
  return entity;
}

export const FULL_ITEMS = generateFull155Items();

/**
 * All 7 Commanders (GDD v3.2 FINAL — Aegis-02 & Volt-05 Robotic, Kronos Fixed, 30/60/90s Fixed Cooldown)
 */
export const FULL_COMMANDERS = {
  cmd_01_tariq: {
    id: 'cmd_01_tariq', tier: 'std', free: true,
    nameAr: 'طارق - قائد الطليعة', nameEn: 'Tariq - Vanguard Lead',
    voiceProfile: 'human_commander',
    portrait: 'assets/commanders/portraits/cmd_01_tariq.webp',
    avatar: 'assets/commanders/avatars/av_cmd_01.webp',
    strikeSprites: ['assets/commanders/strikes/stk_01_t1.webp', 'assets/commanders/strikes/stk_01_t2.webp', 'assets/commanders/strikes/stk_01_t3.webp'],
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    passive: { primaryDmgMult: 1.08 },
    ultimateType: 'orbital_missiles', ultimateBaseDamage: 240, ultimateDurationSec: 3.2
  },
  cmd_02_lina: {
    id: 'cmd_02_lina', tier: 'std', free: true,
    nameAr: 'آيجيس-02 (آلي الدروع)', nameEn: 'Aegis-02 (Shield Mech)',
    voiceProfile: 'robotic_decisive',
    portrait: 'assets/commanders/portraits/cmd_02_lina.webp',
    avatar: 'assets/commanders/avatars/av_cmd_02.webp',
    strikeSprites: ['assets/commanders/strikes/stk_02_t1.webp', 'assets/commanders/strikes/stk_02_t2.webp', 'assets/commanders/strikes/stk_02_t3.webp'],
    coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0, allowCoins: true, allowDirect: false,
    passive: { magnetMult: 1.15, dmgResistPct: 0.12 },
    ultimateType: 'emp_dome', ultimateBaseDamage: 185, ultimateDurationSec: 4.5
  },
  cmd_03_saqr: {
    id: 'cmd_03_saqr', tier: 'std', free: false,
    nameAr: 'صقر - قناص الليزر', nameEn: 'Saqr - Laser Sniper',
    voiceProfile: 'human_tactical',
    portrait: 'assets/commanders/portraits/cmd_03_saqr.webp',
    avatar: 'assets/commanders/avatars/av_cmd_03.webp',
    strikeSprites: ['assets/commanders/strikes/stk_03_t1.webp', 'assets/commanders/strikes/stk_03_t2.webp', 'assets/commanders/strikes/stk_03_t3.webp'],
    coinPrice: 1200, directPriceUsd: 2.0, directPriceSyp: 300, allowCoins: true, allowDirect: true,
    passive: { bossArmorDmgMult: 1.15 },
    ultimateType: 'railgun_beam', ultimateBaseDamage: 320, ultimateDurationSec: 2.8
  },
  cmd_04_rakan: {
    id: 'cmd_04_rakan', tier: 'std', free: false,
    nameAr: 'راكان - جمر الأسفلت', nameEn: 'Rakan - Asphalt Ember',
    voiceProfile: 'human_fierce',
    portrait: 'assets/commanders/portraits/cmd_04_rakan.webp',
    avatar: 'assets/commanders/avatars/av_cmd_04.webp',
    strikeSprites: ['assets/commanders/strikes/stk_04_t1.webp', 'assets/commanders/strikes/stk_04_t2.webp', 'assets/commanders/strikes/stk_04_t3.webp'],
    coinPrice: 1800, directPriceUsd: 3.0, directPriceSyp: 450, allowCoins: true, allowDirect: true,
    passive: { nitroDurationMult: 1.15 },
    ultimateType: 'napalm_wave', ultimateBaseDamage: 290, ultimateDurationSec: 3.8
  },
  cmd_05_valkyrie: {
    id: 'cmd_05_valkyrie', tier: 'vip', free: false,
    nameAr: 'فولت-05 (آلي الصواعق)', nameEn: 'Volt-05 (Thunder Mech)',
    voiceProfile: 'robotic_decisive',
    portrait: 'assets/commanders/portraits/cmd_05_valkyrie.webp',
    avatar: 'assets/commanders/avatars/av_cmd_05.webp',
    strikeSprites: ['assets/commanders/strikes/stk_05_t1.webp', 'assets/commanders/strikes/stk_05_t2.webp', 'assets/commanders/strikes/stk_05_t3.webp'],
    coinPrice: 6000, directPriceUsd: 8.0, directPriceSyp: 1200, allowCoins: true, allowDirect: true,
    passive: { fireRateMult: 1.12, shockChance: 0.18 },
    ultimateType: 'chain_lightning', ultimateBaseDamage: 380, ultimateDurationSec: 4.0
  },
  cmd_06_kronos: {
    id: 'cmd_06_kronos', tier: 'vip', free: false,
    nameAr: 'كرونوس - سيد الزمن', nameEn: 'Kronos - Time Lord',
    voiceProfile: 'human_deep',
    portrait: 'assets/commanders/portraits/cmd_06_kronos.webp',
    avatar: 'assets/commanders/avatars/av_cmd_06.webp',
    strikeSprites: ['assets/commanders/strikes/stk_06_t1.webp', 'assets/commanders/strikes/stk_06_t2.webp', 'assets/commanders/strikes/stk_06_t3.webp'],
    coinPrice: 7500, directPriceUsd: 10.0, directPriceSyp: 1500, allowCoins: true, allowDirect: true,
    // GDD v3.2 FINAL: NO cooldown trim! +20% strike duration + +15% strike damage & score multiplier
    passive: { ultDurationMult: 1.20, ultDmgMult: 1.15, scoreMult: 1.15 },
    ultimateType: 'time_dilation', ultimateBaseDamage: 350, ultimateDurationSec: 5.0
  },
  cmd_07_omega: {
    id: 'cmd_07_omega', tier: 'leg', free: false,
    nameAr: 'أوميغا - قائد المجرة', nameEn: 'Omega - Galaxy Commander',
    voiceProfile: 'cosmic_echo',
    portrait: 'assets/commanders/portraits/cmd_07_omega.webp',
    avatar: 'assets/commanders/avatars/av_cmd_07.webp',
    strikeSprites: ['assets/commanders/strikes/stk_07_t1.webp', 'assets/commanders/strikes/stk_07_t2.webp', 'assets/commanders/strikes/stk_07_t3.webp'],
    coinPrice: 18750, directPriceUsd: 25.0, directPriceSyp: 3750, allowCoins: true, allowDirect: true,
    passive: { coinsMult: 1.20, scoreMult: 1.20, openingShieldPct: 0.25 },
    ultimateType: 'supernova_hole', ultimateBaseDamage: 520, ultimateDurationSec: 5.2
  }
};

export function scoreItemPower(item, level = 1) {
  if (!item || !item.stats) return 0;
  const s = item.stats;
  if (item.slot === 'car') return calcScaledPower(s.baseHp, level) + (s.speed * 80) + (s.nitroCap * 0.4);
  if (item.slot === 'primary') return calcScaledPower(s.damage, level) * (s.fireRate || 5);
  if (item.slot === 'side') return calcScaledPower(s.damage, level) * (s.fireRate || 2) * (s.homing ? 1.18 : 1);
  if (item.slot === 'drone') return calcScaledPower(s.damage, level) * (s.fireRate || 2.5) * (1 + (s.interceptChance || 0));
  if (item.slot === 'armor') return calcScaledPower(s.maxHp, level) + (s.regenPerSec * 25) + (s.hazardResist * 200);
  return 0;
}

export function resolveCatalog(liveConfig = {}) {
  const extItems = liveConfig?.extensions?.items || {};
  const extCommanders = liveConfig?.extensions?.commanders || {};
  const overrides = liveConfig?.prices_override || {};

  const items = {};
  for (const [id, item] of Object.entries({ ...FULL_ITEMS, ...extItems })) {
    const ov = overrides[id] || {};
    items[id] = { ...item, ...ov, id };
  }

  const commanders = {};
  for (const [id, cmd] of Object.entries({ ...FULL_COMMANDERS, ...extCommanders })) {
    const ov = overrides[id] || {};
    commanders[id] = { ...cmd, ...ov, id };
  }

  for (const it of Object.values(items)) { if (!overrides[it.id]?.directPriceSyp) normalizeUnifiedDirectPrice(it); }
  for (const cm of Object.values(commanders)) { if (!overrides[cm.id]?.directPriceSyp) normalizeUnifiedDirectPrice(cm); }
  return { items, commanders, coinPacks: COIN_PACKS };
}

export function normalizePlayerState(uid, raw = {}, generateCodeFn = null) {
  const now = Date.now();
  const baseOwned = {
    car_std_01: { level: 1, spentCoins: 0 },
    wpn_pri_std_01: { level: 1, spentCoins: 0 },
    wpn_side_std_01: { level: 1, spentCoins: 0 },
    arm_std_01: { level: 1, spentCoins: 0 }
  };
  const baseCommanders = {
    cmd_01_tariq: { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } },
    cmd_02_lina: { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } }
  };

  return {
    ...raw, // Preserve future unknown fields!
    uid,
    schemaVersion: Math.max(SCHEMA_VERSION, Number(raw.schemaVersion) || SCHEMA_VERSION),
    displayName: raw.displayName || 'بطل الطريق',
    isGuest: raw.isGuest !== undefined ? Boolean(raw.isGuest) : true,
    lang: raw.lang === 'en' ? 'en' : 'ar',
    createdAt: Number(raw.createdAt) || now,
    coins: Math.max(0, Math.floor(Number(raw.coins ?? 0))),
    instantCharges: Math.max(0, Math.floor(Number(raw.instantCharges ?? 1))),
    directTickets: Math.max(0, Math.floor(Number(raw.directTickets ?? 0))),
    campaignStage: Math.max(1, Math.floor(Number(raw.campaignStage ?? 1))),
    bestEndlessMeters: Math.max(0, Math.floor(Number(raw.bestEndlessMeters ?? 0))),
    firstBossKills: raw.firstBossKills && typeof raw.firstBossKills === 'object' ? raw.firstBossKills : {},
    customOrdersCompleted: Math.max(0, Math.floor(Number(raw.customOrdersCompleted ?? 0))),
    testDriveLastAt: Number(raw.testDriveLastAt ?? 0),
    activeTestDrive: raw.activeTestDrive || null,
    equipped: {
      car: raw.equipped?.car || 'car_std_01',
      primary: raw.equipped?.primary || 'wpn_pri_std_01',
      side: raw.equipped?.side || 'wpn_side_std_01',
      armor: raw.equipped?.armor || 'arm_std_01',
      drone: raw.equipped?.drone || null,
      commander: raw.equipped?.commander || 'cmd_01_tariq',
      ...(raw.equipped || {})
    },
    owned: { ...baseOwned, ...(raw.owned || {}) },
    commanders: { ...baseCommanders, ...(raw.commanders || {}) },
    custom_vault: raw.custom_vault && typeof raw.custom_vault === 'object' ? raw.custom_vault : {},
    referralCode: raw.referralCode || (generateCodeFn ? generateCodeFn(uid) : `IE-${uid.slice(-6).toUpperCase()}`),
    referredBy: raw.referredBy || null,
    referralBoundAt: Number(raw.referralBoundAt ?? 0),
    referralCarryOver: Number(raw.referralCarryOver ?? 0),
    referralTotalEarned: Math.max(0, Math.floor(Number(raw.referralTotalEarned ?? 0))),
    lastReferralSettledDay: raw.lastReferralSettledDay || null,
    pendingReferralPopup: raw.pendingReferralPopup || null,
    // Schema v3 (GDD v4.0 AAA 3D MASTER — additive only, 100% compatible with #204 saves!)
    prologueDone: Boolean(raw.prologueDone ?? false),
    clanId: raw.clanId ?? null,
    cosmetics: {
      underglow: 'none',
      paint: 'default',
      plate: 'SY-001',
      owned: [],
      ...(raw.cosmetics && typeof raw.cosmetics === 'object' ? raw.cosmetics : {})
    },
    overchargeCapacitorLevel: Math.max(1, Math.min(10, Math.floor(Number(raw.overchargeCapacitorLevel ?? 1)))),
    energy: Math.max(0, Math.floor(Number(raw.energy ?? 6))),
    energyUpdatedAt: Number(raw.energyUpdatedAt || now),
    energyPurchasesToday: Math.max(0, Math.floor(Number(raw.energyPurchasesToday ?? 0))),
    energyPurchaseDay: raw.energyPurchaseDay || null,
    energyAdsToday: Math.max(0, Math.floor(Number(raw.energyAdsToday ?? 0))),
    energyAdDay: raw.energyAdDay || null,
    stageMedals: raw.stageMedals && typeof raw.stageMedals === 'object' ? raw.stageMedals : {},
    bonusCards: raw.bonusCards && typeof raw.bonusCards === 'object' ? raw.bonusCards : {},
    achievements: raw.achievements && typeof raw.achievements === 'object' ? raw.achievements : { claimed: {}, activeTitle: '' },
    loginStreak: raw.loginStreak && typeof raw.loginStreak === 'object' ? raw.loginStreak : { day: 1, lastClaimDay: null },
    seasonPass: raw.seasonPass && typeof raw.seasonPass === 'object' ? raw.seasonPass : { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {} },
    league: raw.league && typeof raw.league === 'object' ? raw.league : { tier: 'bronze', weeklyScore: 0 },
    referralMilestonesClaimed: {
      m5: false, m10: false, m20: false,
      ...(raw.referralMilestonesClaimed && typeof raw.referralMilestonesClaimed === 'object' ? raw.referralMilestonesClaimed : {})
    },
    extensions: raw.extensions && typeof raw.extensions === 'object' ? raw.extensions : {}
  };
}

// v4.5.1 Heavy Siege Arsenal Server Items (GDD-Aligned & Merged into FULL_ITEMS!)
export const SIEGE_ITEMS_SERVER_MAP = Object.freeze({
  wpn_pri_siege_01:      { id: 'wpn_pri_siege_01',      slot: 'primary', tier: 'std', index: 16, coinPrice: 2150,  allowCoins: true, allowDirect: true, stats: { damage: 1850,  fireRate: 0.25 } },
  wpn_pri_siege_02:      { id: 'wpn_pri_siege_02',      slot: 'primary', tier: 'std', index: 17, coinPrice: 2450,  allowCoins: true, allowDirect: true, stats: { damage: 2150,  fireRate: 0.24 } },
  wpn_pri_siege_vip_01:  { id: 'wpn_pri_siege_vip_01',  slot: 'primary', tier: 'vip', index: 11, coinPrice: 7400,  allowCoins: true, allowDirect: true, stats: { damage: 4600,  fireRate: 0.22 } },
  wpn_pri_siege_vip_02:  { id: 'wpn_pri_siege_vip_02',  slot: 'primary', tier: 'vip', index: 12, coinPrice: 8200,  allowCoins: true, allowDirect: true, stats: { damage: 5200,  fireRate: 0.22 } },
  wpn_pri_siege_leg_01:  { id: 'wpn_pri_siege_leg_01',  slot: 'primary', tier: 'leg', index: 7,  coinPrice: 24500, allowCoins: true, allowDirect: true, stats: { damage: 8900, fireRate: 0.20 } },
  wpn_side_siege_01:     { id: 'wpn_side_siege_01',     slot: 'side',    tier: 'std', index: 16, coinPrice: 1950,  allowCoins: true, allowDirect: true, stats: { damage: 850,  fireRate: 0.20, homing: true } },
  wpn_side_siege_02:     { id: 'wpn_side_siege_02',     slot: 'side',    tier: 'std', index: 17, coinPrice: 2200,  allowCoins: true, allowDirect: true, stats: { damage: 950,  fireRate: 0.20, homing: true } },
  wpn_side_siege_vip_01: { id: 'wpn_side_siege_vip_01', slot: 'side',    tier: 'vip', index: 11, coinPrice: 6600,  allowCoins: true, allowDirect: true, stats: { damage: 2050,  fireRate: 0.21, homing: true } },
  wpn_side_siege_vip_02: { id: 'wpn_side_siege_vip_02', slot: 'side',    tier: 'vip', index: 12, coinPrice: 7300,  allowCoins: true, allowDirect: true, stats: { damage: 2150,  fireRate: 0.22, homing: true } },
  wpn_side_siege_leg_01: { id: 'wpn_side_siege_leg_01', slot: 'side',    tier: 'leg', index: 7,  coinPrice: 21500, allowCoins: true, allowDirect: true, stats: { damage: 4100,  fireRate: 0.20, homing: true } },
  drn_siege_01:          { id: 'drn_siege_01',          slot: 'drone',   tier: 'std', index: 16, coinPrice: 1950,  allowCoins: true, allowDirect: true, stats: { damage: 840,  fireRate: 0.20, interceptChance: 0.45 } },
  drn_siege_02:          { id: 'drn_siege_02',          slot: 'drone',   tier: 'std', index: 17, coinPrice: 2200,  allowCoins: true, allowDirect: true, stats: { damage: 890,  fireRate: 0.21, interceptChance: 0.48 } },
  drn_siege_vip_01:      { id: 'drn_siege_vip_01',      slot: 'drone',   tier: 'vip', index: 11, coinPrice: 6600,  allowCoins: true, allowDirect: true, stats: { damage: 2050,  fireRate: 0.20, interceptChance: 0.72 } },
  drn_siege_vip_02:      { id: 'drn_siege_vip_02',      slot: 'drone',   tier: 'vip', index: 12, coinPrice: 7300,  allowCoins: true, allowDirect: true, stats: { damage: 2250,  fireRate: 0.20, interceptChance: 0.76 } },
  drn_siege_leg_01:      { id: 'drn_siege_leg_01',      slot: 'drone',   tier: 'leg', index: 7,  coinPrice: 21500, allowCoins: true, allowDirect: true, stats: { damage: 3900,  fireRate: 0.20, interceptChance: 0.90 } }
});
for (const _sk of Object.keys(SIEGE_ITEMS_SERVER_MAP)) {
  FULL_ITEMS[_sk] = normalizeUnifiedDirectPrice({ ...SIEGE_ITEMS_SERVER_MAP[_sk] });
}

// v4.9.0 Sovereign (Mythic) Server Items merged into FULL_ITEMS
export const MYTHIC_ITEMS_SERVER_MAP = Object.freeze({
  car_myth_01:      { id: 'car_myth_01',      slot: 'car',     tier: 'mythic', index: 1,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 960, speed: 2.06, nitroCap: 165 } },
  car_myth_03:      { id: 'car_myth_03',      slot: 'car',     tier: 'mythic', index: 2,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1070, speed: 2.1, nitroCap: 172 } },
  car_myth_04:      { id: 'car_myth_04',      slot: 'car',     tier: 'mythic', index: 3,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1185, speed: 2.14, nitroCap: 178 } },
  car_myth_05:      { id: 'car_myth_05',      slot: 'car',     tier: 'mythic', index: 4,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1300, speed: 2.18, nitroCap: 185 } },
  car_myth_06:      { id: 'car_myth_06',      slot: 'car',     tier: 'mythic', index: 5,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1420, speed: 2.22, nitroCap: 195 } },
  mech_myth_01:     { id: 'mech_myth_01',     slot: 'car',     tier: 'mythic', index: 11, coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1090, speed: 1.72, nitroCap: 165 } },
  mech_myth_02:     { id: 'mech_myth_02',     slot: 'car',     tier: 'mythic', index: 12, coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1220, speed: 1.76, nitroCap: 172 } },
  mech_myth_03:     { id: 'mech_myth_03',     slot: 'car',     tier: 'mythic', index: 13, coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1350, speed: 1.8, nitroCap: 180 } },
  mech_myth_04:     { id: 'mech_myth_04',     slot: 'car',     tier: 'mythic', index: 14, coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1485, speed: 1.84, nitroCap: 188 } },
  car_myth_02:      { id: 'car_myth_02',      slot: 'car',     tier: 'mythic', index: 15, coinPrice: 0, allowCoins: false, allowDirect: false, stats: { baseHp: 1620, speed: 1.88, nitroCap: 198 } },
  wpn_pri_myth_01:  { id: 'wpn_pri_myth_01',  slot: 'primary', tier: 'mythic', index: 1,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 380, fireRate: 5.4 } },
  wpn_pri_myth_03:  { id: 'wpn_pri_myth_03',  slot: 'primary', tier: 'mythic', index: 2,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 435, fireRate: 5.2 } },
  wpn_pri_myth_04:  { id: 'wpn_pri_myth_04',  slot: 'primary', tier: 'mythic', index: 3,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 451, fireRate: 5.5 } },
  wpn_pri_myth_05:  { id: 'wpn_pri_myth_05',  slot: 'primary', tier: 'mythic', index: 4,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 531, fireRate: 5.1 } },
  wpn_pri_myth_02:  { id: 'wpn_pri_myth_02',  slot: 'primary', tier: 'mythic', index: 5,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 590, fireRate: 5.0 } },
  drn_myth_01:      { id: 'drn_myth_01',      slot: 'drone',   tier: 'mythic', index: 1,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 265,  fireRate: 3.4, interceptChance: 0.78 } },
  drn_myth_02:      { id: 'drn_myth_02',      slot: 'drone',   tier: 'mythic', index: 2,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 283, fireRate: 3.5, interceptChance: 0.82 } },
  drn_myth_03:      { id: 'drn_myth_03',      slot: 'drone',   tier: 'mythic', index: 3,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 301, fireRate: 3.6, interceptChance: 0.86 } },
  drn_myth_04:      { id: 'drn_myth_04',      slot: 'drone',   tier: 'mythic', index: 4,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 319, fireRate: 3.7, interceptChance: 0.90 } },
  drn_myth_05:      { id: 'drn_myth_05',      slot: 'drone',   tier: 'mythic', index: 5,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 328, fireRate: 3.9, interceptChance: 0.95 } },
  arm_myth_01:      { id: 'arm_myth_01',      slot: 'armor',   tier: 'mythic', index: 1,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { maxHp: 980, regenPerSec: 0, hazardResist: 0.58 } },
  arm_myth_02:      { id: 'arm_myth_02',      slot: 'armor',   tier: 'mythic', index: 2,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { maxHp: 1095, regenPerSec: 0, hazardResist: 0.61 } },
  arm_myth_03:      { id: 'arm_myth_03',      slot: 'armor',   tier: 'mythic', index: 3,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { maxHp: 1210, regenPerSec: 0, hazardResist: 0.64 } },
  arm_myth_04:      { id: 'arm_myth_04',      slot: 'armor',   tier: 'mythic', index: 4,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { maxHp: 1330, regenPerSec: 0, hazardResist: 0.67 } },
  arm_myth_05:      { id: 'arm_myth_05',      slot: 'armor',   tier: 'mythic', index: 5,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { maxHp: 1450, regenPerSec: 0, hazardResist: 0.7 } },
  wpn_side_myth_03: { id: 'wpn_side_myth_03', slot: 'side',    tier: 'mythic', index: 1,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 285, fireRate: 3.3, homing: false } },
  wpn_side_myth_04: { id: 'wpn_side_myth_04', slot: 'side',    tier: 'mythic', index: 2,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 335, fireRate: 3.1, homing: true } },
  wpn_side_myth_01: { id: 'wpn_side_myth_01', slot: 'side',    tier: 'mythic', index: 3,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 380, fireRate: 3.0, homing: true } },
  wpn_side_myth_05: { id: 'wpn_side_myth_05', slot: 'side',    tier: 'mythic', index: 4,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 402, fireRate: 3.1, homing: true } },
  wpn_side_myth_02: { id: 'wpn_side_myth_02', slot: 'side',    tier: 'mythic', index: 5,  coinPrice: 0, allowCoins: false, allowDirect: false, stats: { damage: 422, fireRate: 3.2, homing: true } }
});
for (const _mk of Object.keys(MYTHIC_ITEMS_SERVER_MAP)) {
  FULL_ITEMS[_mk] = { ...MYTHIC_ITEMS_SERVER_MAP[_mk] };
}
