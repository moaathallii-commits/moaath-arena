/**
 * Infinite Evolution — All 7 Commanders (GDD v3.2 FINAL)
 * Fixed Ultimate Cooldown for ALL commanders: 30s -> 60s -> 90s (NO Skill Trim!).
 * Aegis-02 (cmd_02_lina) & Volt-05 (cmd_05_valkyrie) use decisive robotic profiles.
 */
import { IE_REGISTRY } from './registry.js';

export const FIXED_ULT_COOLDOWNS_SEC = Object.freeze([30, 60, 90]);

export function getUltCooldownForCast(castIndex) {
  const arr = IE_REGISTRY.liveConfig?.ult_cooldowns_sec || FIXED_ULT_COOLDOWNS_SEC;
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(castIndex || 0)));
  return Number(arr[idx] || 90);
}

export function calcCommanderUpgradeCost(tier, currentStrikeLevel) {
  const base = tier === 'leg' ? 110 : tier === 'vip' ? 60 : 30;
  const cap = tier === 'leg' ? 1350 : tier === 'vip' ? 850 : 450;
  const lv = Math.max(1, Math.floor(Number(currentStrikeLevel) || 1));
  const d = Math.min(29, lv - 1);
  if (d >= 29) return cap;
  return Math.round(base + (cap - base) * Math.pow(d / 29, 1.55));
}

export function getStrikeVisualTier(strikeLevel) {
  // 20 visual evolutions across Lv.1..100 (every 5 levels)
  return Math.max(1, Math.min(20, Math.floor((Math.max(1, strikeLevel) - 1) / 5) + 1));
}

export function getStrikeSpriteForLevel(commander, strikeLevel) {
  const evo = getStrikeVisualTier(strikeLevel);
  const idx = evo >= 14 ? 2 : evo >= 7 ? 1 : 0;
  return commander?.strikeSprites?.[idx] || commander?.strikeSprites?.[0] || null;
}

export function registerAll7Commanders() {
  const list = [
    {
      id: 'cmd_01_tariq', tier: 'std', free: true,
      nameAr: 'طارق - قائد الطليعة', nameEn: 'Tariq - Vanguard Lead',
      voiceProfile: 'human_commander',
      voiceLineAr: 'وابل الصواريخ المداري جاهز! تدمير كامل!',
      voiceLineEn: 'Orbital missile barrage locked! Fire at will!',
      portrait: 'assets/commanders/portraits/cmd_01_tariq.webp',
      avatar: 'assets/commanders/avatars/av_cmd_01.webp',
      strikeSprites: ['assets/commanders/strikes/stk_01_t1.webp', 'assets/commanders/strikes/stk_01_t2.webp', 'assets/commanders/strikes/stk_01_t3.webp'],
      coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0,
      passive: { primaryDmgMult: 1.08 },
      passiveChipsAr: ['+8% ضرر الأساسي'],
      passiveChipsEn: ['+8% Primary DMG'],
      ultimateType: 'orbital_missiles',
      ultimateNameAr: 'وابل الصواريخ المداري', ultimateNameEn: 'Orbital Missile Barrage',
      ultimateBaseDamage: 240, ultimateDurationSec: 3.2, accentColor: '#f59e0b'
    },
    {
      id: 'cmd_02_lina', tier: 'std', free: true,
      nameAr: 'آيجيس-02 (آلي الدروع)', nameEn: 'Aegis-02 (Shield Mech)',
      voiceProfile: 'robotic_decisive',
      voiceLineAr: 'تفعيل قبة النبض الكهرومغناطيسي. الحماية القصوى قيد التشغيل.',
      voiceLineEn: 'EMP protective dome engaged. Maximum shield defense online.',
      portrait: 'assets/commanders/portraits/cmd_02_lina.webp',
      avatar: 'assets/commanders/avatars/av_cmd_02.webp',
      strikeSprites: ['assets/commanders/strikes/stk_02_t1.webp', 'assets/commanders/strikes/stk_02_t2.webp', 'assets/commanders/strikes/stk_02_t3.webp'],
      coinPrice: 0, directPriceUsd: 0, directPriceSyp: 0,
      passive: { magnetMult: 1.15, dmgResistPct: 0.12 },
      passiveChipsAr: ['+15% مغناطيس', '+12% مقاومة ضرر'],
      passiveChipsEn: ['+15% Magnet', '+12% DMG Resist'],
      ultimateType: 'emp_dome',
      ultimateNameAr: 'قبة الـ EMP الواقية', ultimateNameEn: 'Protective EMP Dome',
      ultimateBaseDamage: 185, ultimateDurationSec: 4.5, accentColor: '#38bdf8'
    },
    {
      id: 'cmd_03_saqr', tier: 'std', free: false,
      nameAr: 'صقر - قناص الليزر', nameEn: 'Saqr - Laser Sniper',
      voiceProfile: 'human_tactical',
      voiceLineAr: 'تحديد الهدف المدرّع! إطلاق شعاع الرايلغن الخارق!',
      voiceLineEn: 'Armored target locked! Firing super railgun beam!',
      portrait: 'assets/commanders/portraits/cmd_03_saqr.webp',
      avatar: 'assets/commanders/avatars/av_cmd_03.webp',
      strikeSprites: ['assets/commanders/strikes/stk_03_t1.webp', 'assets/commanders/strikes/stk_03_t2.webp', 'assets/commanders/strikes/stk_03_t3.webp'],
      coinPrice: 1200, directPriceUsd: 2.0, directPriceSyp: 300,
      passive: { bossArmorDmgMult: 1.15 },
      passiveChipsAr: ['+15% ضرر ضد الزعماء والشاحنات'],
      passiveChipsEn: ['+15% Boss & Truck DMG'],
      ultimateType: 'railgun_beam',
      ultimateNameAr: 'شعاع الرايلغن الخارق', ultimateNameEn: 'Super Railgun Beam',
      ultimateBaseDamage: 320, ultimateDurationSec: 2.8, accentColor: '#f43f5e'
    },
    {
      id: 'cmd_04_rakan', tier: 'std', free: false,
      nameAr: 'راكان - جمر الأسفلت', nameEn: 'Rakan - Asphalt Ember',
      voiceProfile: 'human_fierce',
      voiceLineAr: 'أشعل الطريق! موجة النابالم النفاثة!',
      voiceLineEn: 'Burn the asphalt! Jet napalm wave incoming!',
      portrait: 'assets/commanders/portraits/cmd_04_rakan.webp',
      avatar: 'assets/commanders/avatars/av_cmd_04.webp',
      strikeSprites: ['assets/commanders/strikes/stk_04_t1.webp', 'assets/commanders/strikes/stk_04_t2.webp', 'assets/commanders/strikes/stk_04_t3.webp'],
      coinPrice: 1800, directPriceUsd: 3.0, directPriceSyp: 450,
      passive: { nitroDurationMult: 1.15 },
      passiveChipsAr: ['+15% مدة التوربو Nitro'],
      passiveChipsEn: ['+15% Nitro Duration'],
      ultimateType: 'napalm_wave',
      ultimateNameAr: 'موجة النابالم النفاثة', ultimateNameEn: 'Jet Napalm Wave',
      ultimateBaseDamage: 290, ultimateDurationSec: 3.8, accentColor: '#fb923c'
    },
    {
      id: 'cmd_05_valkyrie', tier: 'vip', free: false,
      nameAr: 'فولت-05 (آلي الصواعق)', nameEn: 'Volt-05 (Thunder Mech)',
      voiceProfile: 'robotic_decisive',
      voiceLineAr: 'شحن الفولتية القصوى. تنفيذ عاصفة البرق المتسلسلة.',
      voiceLineEn: 'Maximum voltage reached. Executing chain lightning storm.',
      portrait: 'assets/commanders/portraits/cmd_05_valkyrie.webp',
      avatar: 'assets/commanders/avatars/av_cmd_05.webp',
      strikeSprites: ['assets/commanders/strikes/stk_05_t1.webp', 'assets/commanders/strikes/stk_05_t2.webp', 'assets/commanders/strikes/stk_05_t3.webp'],
      coinPrice: 6000, directPriceUsd: 8.0, directPriceSyp: 1200,
      passive: { fireRateMult: 1.12, shockChance: 0.18 },
      passiveChipsAr: ['+12% سرعة إطلاق', 'صعق كهربائي'],
      passiveChipsEn: ['+12% Fire Rate', 'Chain Shock'],
      ultimateType: 'chain_lightning',
      ultimateNameAr: 'عاصفة البرق المتسلسلة', ultimateNameEn: 'Chain Lightning Storm',
      ultimateBaseDamage: 380, ultimateDurationSec: 4.0, accentColor: '#22d3ee'
    },
    {
      id: 'cmd_06_kronos', tier: 'vip', free: false,
      nameAr: 'كرونوس - سيد الزمن', nameEn: 'Kronos - Time Lord',
      voiceProfile: 'human_deep',
      voiceLineAr: 'الزمن ينحني لأمري! تفعيل انكماش الزمن!',
      voiceLineEn: 'Time bends to my will! Time dilation active!',
      portrait: 'assets/commanders/portraits/cmd_06_kronos.webp',
      avatar: 'assets/commanders/avatars/av_cmd_06.webp',
      strikeSprites: ['assets/commanders/strikes/stk_06_t1.webp', 'assets/commanders/strikes/stk_06_t2.webp', 'assets/commanders/strikes/stk_06_t3.webp'],
      coinPrice: 7500, directPriceUsd: 10.0, directPriceSyp: 1500,
      passive: { ultDurationMult: 1.20, ultDmgMult: 1.15, scoreMult: 1.15 },
      passiveChipsAr: ['+20% مدة الضربة', '+15% ضررها ونقاط'],
      passiveChipsEn: ['+20% Strike Dur', '+15% DMG & Score'],
      ultimateType: 'time_dilation',
      ultimateNameAr: 'انكماش الزمن (إبطاء الأعداء)', ultimateNameEn: 'Time Dilation',
      ultimateBaseDamage: 350, ultimateDurationSec: 5.0, accentColor: '#a855f7'
    },
    {
      id: 'cmd_07_omega', tier: 'leg', free: false,
      nameAr: 'أوميغا - قائد المجرة', nameEn: 'Omega - Galaxy Commander',
      voiceProfile: 'cosmic_echo',
      voiceLineAr: 'اشهد نهاية الطريق! ثقب السوبرنوفا الأسود!',
      voiceLineEn: 'Witness the singularity! Supernova black hole!',
      portrait: 'assets/commanders/portraits/cmd_07_omega.webp',
      avatar: 'assets/commanders/avatars/av_cmd_07.webp',
      strikeSprites: ['assets/commanders/strikes/stk_07_t1.webp', 'assets/commanders/strikes/stk_07_t2.webp', 'assets/commanders/strikes/stk_07_t3.webp'],
      coinPrice: 18750, directPriceUsd: 25.0, directPriceSyp: 3750,
      passive: { coinsMult: 1.20, scoreMult: 1.20, openingShieldPct: 0.25 },
      passiveChipsAr: ['+20% عملات ونقاط', 'درع افتتاحي'],
      passiveChipsEn: ['+20% Coins & Score', 'Opening Shield'],
      ultimateType: 'supernova_hole',
      ultimateNameAr: 'ثقب السوبرنوفا الأسود', ultimateNameEn: 'Supernova Black Hole',
      ultimateBaseDamage: 520, ultimateDurationSec: 5.2, accentColor: '#facc15'
    }
  ];
  for (const c of list) IE_REGISTRY.registerCommander(c);
}
