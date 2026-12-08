/**
 * Infinite Evolution — Commanders Configuration (Phase 1: Tariq & Aegis-02)
 * Fixed Ultimate Cooldown Rule: 30s -> 60s -> 90s (capped at 90s for ALL commanders).
 */
import { IE_REGISTRY } from './registry.js';

export const FIXED_ULT_COOLDOWNS_SEC = Object.freeze([30, 60, 90]);

export function getUltCooldownForCast(castIndex) {
  const arr = IE_REGISTRY.liveConfig?.ult_cooldowns_sec || FIXED_ULT_COOLDOWNS_SEC;
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(castIndex || 0)));
  return Number(arr[idx] || 90);
}

export function registerPhase1Commanders() {
  IE_REGISTRY.registerCommander({
    id: 'cmd_01_tariq',
    tier: 'std',
    free: true,
    nameAr: 'طارق - قائد الطليعة',
    nameEn: 'Tariq - Vanguard Lead',
    voiceProfile: 'human_commander',
    voiceLineAr: 'وابل الصواريخ المداري جاهز! تدمير كامل!',
    voiceLineEn: 'Orbital missile barrage locked! Fire at will!',
    portrait: 'assets/commanders/portraits/cmd_01_tariq.webp',
    avatar: 'assets/commanders/avatars/av_cmd_01.webp',
    strikeSprites: [
      'assets/commanders/strikes/stk_01_t1.webp',
      'assets/commanders/strikes/stk_01_t2.webp',
      'assets/commanders/strikes/stk_01_t3.webp'
    ],
    passive: { primaryDmgMult: 1.08, magnetMult: 1.0, selfRepairPerSec: 0 },
    passiveDescAr: '+8% ضرر السلاح الأساسي',
    passiveDescEn: '+8% Primary Weapon Damage',
    ultimateType: 'orbital_missiles',
    ultimateNameAr: 'وابل الصواريخ المداري',
    ultimateNameEn: 'Orbital Missile Barrage',
    ultimateBaseDamage: 240,
    ultimateDurationSec: 3.2,
    accentColor: '#f59e0b'
  });

  // Note: uses cmd_02_lina.webp (updated robotic sprite in assets_FIXED_v2_FINAL.zip)
  IE_REGISTRY.registerCommander({
    id: 'cmd_02_lina',
    tier: 'std',
    free: true,
    nameAr: 'آيجيس-02 (آلي الدروع)',
    nameEn: 'Aegis-02 (Shield Mech)',
    voiceProfile: 'robotic_decisive',
    voiceLineAr: 'تفعيل قبة النبض الكهرومغناطيسي. الحماية القصوى مفعلة.',
    voiceLineEn: 'Activating EMP protective dome. Maximum defense engaged.',
    portrait: 'assets/commanders/portraits/cmd_02_lina.webp',
    avatar: 'assets/commanders/avatars/av_cmd_02.webp',
    strikeSprites: [
      'assets/commanders/strikes/stk_02_t1.webp',
      'assets/commanders/strikes/stk_02_t2.webp',
      'assets/commanders/strikes/stk_02_t3.webp'
    ],
    passive: { primaryDmgMult: 1.0, magnetMult: 1.15, selfRepairPerSec: 1.8 },
    passiveDescAr: '+15% مدى المغناطيس وإصلاح ذاتي بطيء',
    passiveDescEn: '+15% Magnet Range & Slow Self-Repair',
    ultimateType: 'emp_dome',
    ultimateNameAr: 'قبة الـ EMP الواقية',
    ultimateNameEn: 'Protective EMP Dome',
    ultimateBaseDamage: 185,
    ultimateDurationSec: 4.5,
    accentColor: '#38bdf8'
  });
}
