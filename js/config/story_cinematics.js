/**
 * Infinite Evolution -- 5 Voiced Illustrated Arc Cinematics & Commander-Boss Banter (v4.4.0 #440)
 */

const ARC_SEEN_KEY = 'ie_seen_arc_cinematics_v1';

export const ARC_CINEMATICS_5 = Object.freeze({
  1: {
    arcNum: 1, triggerChapter: 1, color: '#f59e0b',
    art: 'assets/story/story_act_01_portrait.webp',
    commanderId: 'cmd_01_tariq',
    titleAr: '\u0627\u0644\u0645\u062d\u0648\u0631 1: \u0634\u0631\u0627\u0631\u0629 \u0627\u0644\u062a\u062d\u0631\u064a\u0631',
    titleEn: 'Act I: Spark of Liberation',
    slides: [
      {
        voiceCue: 'start',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 1/3 \u2022 \u0633\u0642\u0648\u0637 \u0627\u0644\u0637\u0631\u0642',
        tagEn: 'SCENE 1/3 \u2022 HIGHWAYS FALLEN',
        textAr: '\u0627\u062c\u062a\u0627\u062d \u0641\u064a\u0644\u0642 \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u062d\u062f\u064a\u062f\u064a \u0634\u0631\u0627\u064a\u064a\u0646 \u0627\u0644\u0623\u0631\u0636 \u0645\u0646 \u0627\u0644\u0635\u062d\u0631\u0627\u0621 \u062d\u062a\u0649 \u0627\u0644\u0642\u0637\u0628 \u0627\u0644\u0645\u062a\u062c\u0645\u0651\u062f.',
        textEn: 'The Iron Rift Legion locked down Earth highways from the desert sands to the frozen north.'
      },
      {
        voiceCue: 'ready',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 2/3 \u2022 \u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u062a\u0637\u0648\u0631',
        tagEn: 'SCENE 2/3 \u2022 PROJECT EVOLUTION',
        textAr: '\u0648\u062d\u062f\u0647\u0627 \u0645\u0631\u0643\u0628\u062a\u0643 \u0627\u0644\u0645\u062a\u0637\u0648\u0631\u0629 \u0642\u0627\u062f\u0631\u0629 \u0639\u0644\u0649 \u0627\u062e\u062a\u0631\u0627\u0642 \u062f\u0631\u0648\u0639\u0647\u0645 \u0648\u062a\u062d\u0637\u064a\u0645 \u062d\u0635\u0627\u0631\u0647\u0645 \u0642\u0637\u0627\u0639\u0627\u064b \u0628\u0639\u062f \u0642\u0637\u0627\u0639.',
        textEn: 'Only your evolving combat rig can tear through their steel blockade sector by sector.'
      },
      {
        voiceCue: 'ult',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 3/3 \u2022 \u0623\u0645\u0631 \u0627\u0644\u0627\u0646\u0637\u0644\u0627\u0642',
        tagEn: 'SCENE 3/3 \u2022 LAUNCH ORDER',
        textAr: '\u0637\u0627\u0631\u0642: \u00ab\u0634\u063a\u0651\u0644 \u0627\u0644\u0645\u062d\u0631\u0643\u0627\u062a \u064a\u0627 \u0628\u0637\u0644! \u0644\u0646\u0633\u062a\u0639\u062f \u0627\u0644\u0637\u0631\u064a\u0642 \u0627\u0644\u0635\u062d\u0631\u0627\u0648\u064a \u0627\u0644\u064a\u0648\u0645!\u00bb',
        textEn: 'Tariq: "Ignite the engines! We reclaim the Desert Highway today!"'
      }
    ]
  },
  2: {
    arcNum: 2, triggerChapter: 6, color: '#38bdf8',
    art: 'assets/story/story_act_02_portrait.webp',
    commanderId: 'cmd_03_saqr',
    titleAr: '\u0627\u0644\u0645\u062d\u0648\u0631 2: \u0643\u0633\u0631 \u0627\u0644\u062d\u0635\u0627\u0631 \u0627\u0644\u0639\u0633\u0643\u0631\u064a',
    titleEn: 'Act II: Breaking the Military Siege',
    slides: [
      {
        voiceCue: 'start',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 1/3 \u2022 \u0623\u0646\u0641\u0627\u0642 \u0627\u0644\u062d\u062f\u064a\u062f',
        tagEn: 'SCENE 1/3 \u2022 IRON TUNNELS',
        textAr: '\u0628\u0639\u062f \u0633\u0642\u0648\u0637 \u0643\u0627\u0633\u062d\u0629 \u0627\u0644\u0635\u0642\u064a\u0639\u060c \u062d\u0634\u062f \u0627\u0644\u0635\u062f\u0639 \u0642\u0627\u0630\u0641\u0627\u062a\u0647 \u0627\u0644\u062b\u0642\u064a\u0644\u0629 \u0648\u062f\u0628\u0627\u0628\u0627\u062a \u0627\u0644\u0633\u062f \u0627\u0644\u0639\u0645\u0644\u0627\u0642.',
        textEn: 'After the Cryo Plow fell, the Rift mobilized heavy gunships and Mega-Dam siege tanks.'
      },
      {
        voiceCue: 'ready',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 2/3 \u2022 \u0627\u0633\u062a\u062e\u0628\u0627\u0631\u0627\u062a \u0635\u0642\u0631',
        tagEn: 'SCENE 2/3 \u2022 SAQR INTEL',
        textAr: '\u0627\u0644\u062a\u0642\u0637\u062a \u0623\u0642\u0645\u0627\u0631\u0646\u0627 \u0625\u0634\u0627\u0631\u0629 \u0637\u0627\u0642\u0629 \u0636\u062e\u0645\u0629 \u062a\u062a\u062f\u0641\u0642 \u0645\u0646 \u0627\u0644\u0633\u062f \u0646\u062d\u0648 \u0645\u0641\u0627\u0639\u0644 \u0646\u0648\u0648\u064a \u0633\u0631\u0651\u064a.',
        textEn: 'Recon satellites tracked massive energy lines flowing from the dam toward a secret reactor.'
      },
      {
        voiceCue: 'ult',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 3/3 \u2022 \u0642\u0646\u0635 \u062f\u0642\u064a\u0642',
        tagEn: 'SCENE 3/3 \u2022 PRECISION LOCK',
        textAr: '\u0635\u0642\u0631: \u00ab\u0623\u0628\u0631\u0627\u062c\u0647\u0645 \u0646\u0642\u0637\u0629 \u0636\u0639\u0641\u0647\u0645... \u0627\u0642\u0637\u0639 \u0625\u0645\u062f\u0627\u062f\u0647\u0645 \u0648\u0627\u0641\u062a\u062d \u0627\u0644\u0637\u0631\u064a\u0642!\u00bb',
        textEn: 'Saqr: "Their turrets are their weakness -- sever the grid and break the siege!"'
      }
    ]
  },
  3: {
    arcNum: 3, triggerChapter: 11, color: '#c084fc',
    art: 'assets/story/story_act_03_portrait.webp',
    commanderId: 'cmd_06_kronos',
    titleAr: '\u0627\u0644\u0645\u062d\u0648\u0631 3: \u0627\u062e\u062a\u0631\u0627\u0642 \u0627\u0644\u0645\u062f\u0627\u0631',
    titleEn: 'Act III: The Orbital Breach',
    slides: [
      {
        voiceCue: 'start',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 1/3 \u2022 \u0641\u0648\u0642 \u0627\u0644\u0633\u062d\u0627\u0628',
        tagEn: 'SCENE 1/3 \u2022 ABOVE THE CLOUDS',
        textAr: '\u0627\u0644\u0645\u0641\u0627\u0639\u0644 \u0627\u0644\u0646\u0648\u0648\u064a \u064a\u063a\u0630\u0651\u064a \u062c\u0633\u0631\u0627\u064b \u0630\u0647\u0628\u064a\u0627\u064b \u064a\u0635\u0639\u062f \u0645\u0628\u0627\u0634\u0631\u0629\u064b \u0646\u062d\u0648 \u0627\u0644\u0645\u062f\u0627\u0631 \u0627\u0644\u0643\u0648\u0646\u064a.',
        textEn: 'The reactor powers a sky elevator rising straight above the clouds into orbital space.'
      },
      {
        voiceCue: 'ready',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 2/3 \u2022 \u0627\u0644\u062d\u0642\u064a\u0642\u0629 \u0627\u0644\u0635\u0627\u062f\u0645\u0629',
        tagEn: 'SCENE 2/3 \u2022 THE GREAT TWIST',
        textAr: '\u0627\u0644\u0628\u0627\u0631\u062c\u0629 \u0627\u0644\u0643\u0648\u0646\u064a\u0629 \u0623\u0648\u0645\u064a\u063a\u0627 \u0644\u064a\u0633\u062a \u0627\u0644\u0646\u0647\u0627\u064a\u0629\u2014\u0628\u0644 \u062d\u0627\u0631\u0633\u0629 \u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0639\u0645\u064a\u0642!',
        textEn: 'The Omega Dreadnought is not the end -- it is merely the gatekeeper to the Deep Rift!'
      },
      {
        voiceCue: 'ult',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 3/3 \u2022 \u0646\u0627\u0641\u0630\u0629 \u0627\u0644\u0632\u0645\u0646',
        tagEn: 'SCENE 3/3 \u2022 CHRONO WINDOW',
        textAr: '\u0643\u0631\u0648\u0646\u0648\u0633: \u00ab\u0627\u0644\u0632\u0645\u0646 \u064a\u0646\u062d\u0646\u064a \u0644\u0645\u0646 \u064a\u062a\u0642\u0646 \u0627\u0644\u0645\u0646\u0627\u0648\u0631\u0629... \u0627\u0635\u0639\u062f \u0644\u0644\u0645\u062f\u0627\u0631!\u00bb',
        textEn: 'Kronos: "Time bends to the skilled driver... ascend to orbit!"'
      }
    ]
  },
  4: {
    arcNum: 4, triggerChapter: 15, color: '#f43f5e',
    art: 'assets/story/story_act_04_portrait.webp',
    commanderId: 'cmd_05_valkyrie',
    titleAr: '\u0627\u0644\u0645\u062d\u0648\u0631 4: \u0642\u0637\u0627\u0639\u0627\u062a \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0639\u0645\u064a\u0642',
    titleEn: 'Act IV: Beyond Orbit -- Deep Rift',
    slides: [
      {
        voiceCue: 'start',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 1/3 \u2022 \u062d\u0632\u0627\u0645 \u0627\u0644\u0643\u0648\u064a\u0643\u0628\u0627\u062a',
        tagEn: 'SCENE 1/3 \u2022 DEEP SPACE RIFT',
        textAr: '\u0639\u0628\u0631\u0646\u0627 \u0627\u0644\u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0645\u062f\u0627\u0631\u064a\u0629 \u0625\u0644\u0649 \u062d\u0632\u0627\u0645 \u0627\u0644\u0643\u0648\u064a\u0643\u0628\u0627\u062a \u0648\u0645\u0642\u0628\u0631\u0629 \u0627\u0644\u0633\u0641\u0646 \u0648\u0627\u0644\u0634\u0645\u0633 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a\u0629.',
        textEn: 'We crossed the orbital gate into the asteroid belt, ship graveyard, and artificial star.'
      },
      {
        voiceCue: 'ready',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 2/3 \u2022 \u0623\u0633\u0637\u0648\u0644 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631',
        tagEn: 'SCENE 2/3 \u2022 EMPEROR LEGIONS',
        textAr: '\u0647\u0646\u0627 \u062a\u062a\u0637\u0648\u0631 \u0627\u0644\u0622\u0644\u0627\u062a \u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f\u2014\u0627\u0633\u062a\u0639\u062f \u0628\u0623\u0642\u0648\u0649 \u0627\u0644\u0634\u0631\u0627\u0626\u062d \u0648\u0627\u0644\u0623\u0637\u0642\u0645!',
        textEn: 'War machines here draw singularity energy -- bring your finest chips and elemental sets!'
      },
      {
        voiceCue: 'ult',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 3/3 \u2022 \u0635\u0627\u0639\u0642\u0629 \u0641\u0648\u0644\u062a',
        tagEn: 'SCENE 3/3 \u2022 VOLT SURGE',
        textAr: '\u0641\u0648\u0644\u062a-05: \u00ab\u0627\u0644\u0637\u0627\u0642\u0629 \u0639\u0646\u062f 100% \u2014 \u0627\u062e\u062a\u0631\u0642 \u0623\u0641\u0642 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f!\u00bb',
        textEn: 'Volt-05: "Voltage at 100% -- tear straight through the Black Hole Horizon!"'
      }
    ]
  },
  5: {
    arcNum: 5, triggerChapter: 21, color: '#facc15',
    art: 'assets/story/story_act_05_portrait.webp',
    commanderId: 'cmd_07_omega',
    titleAr: '\u0627\u0644\u0645\u062d\u0648\u0631 5: \u0639\u0631\u0634 \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0623\u0628\u062f\u064a',
    titleEn: 'Act V: Throne of the Eternal Rift',
    slides: [
      {
        voiceCue: 'start',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 1/3 \u2022 \u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u0639\u0631\u0634',
        tagEn: 'SCENE 1/3 \u2022 THE THRONE GATE',
        textAr: '\u0648\u0635\u0644\u0646\u0627 \u0625\u0644\u0649 \u0642\u0644\u0628 \u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631\u064a\u0629 \u0627\u0644\u0635\u062f\u0639\u2014\u062e\u0645\u0633\u0629 \u062d\u0631\u0651\u0627\u0633 \u0641\u0642\u0637 \u064a\u0641\u0635\u0644\u0648\u0646\u0646\u0627 \u0639\u0646 \u0627\u0644\u0645\u0631\u062d\u0644\u0629 175.',
        textEn: 'We reached the heart of the Rift Empire -- only five guardians stand before Stage 175.'
      },
      {
        voiceCue: 'ready',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 2/3 \u2022 \u0646\u0648\u0627\u0629 \u0623\u0648\u0645\u064a\u063a\u0627',
        tagEn: 'SCENE 2/3 \u2022 THE OMEGA CORE',
        textAr: '\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631 \u0627\u0644\u0635\u062f\u0639 \u064a\u0646\u062a\u0638\u0631\u0643 \u0639\u0644\u0649 \u0639\u0631\u0634\u0647 \u0627\u0644\u0630\u0647\u0628\u064a... \u0643\u0644 \u062a\u0637\u0648\u064a\u0631 \u0623\u0646\u062c\u0632\u062a\u0647 \u0642\u0627\u062f\u0643 \u0644\u0647\u0630\u0647 \u0627\u0644\u0644\u062d\u0638\u0629!',
        textEn: 'The Rift Emperor awaits on his golden throne -- every upgrade led to this showdown!'
      },
      {
        voiceCue: 'ult',
        tagAr: '\u0627\u0644\u0645\u0634\u0647\u062f 3/3 \u2022 \u0627\u0644\u0645\u0639\u0631\u0643\u0629 \u0627\u0644\u062e\u0627\u0644\u062f\u0629',
        tagEn: 'SCENE 3/3 \u2022 THE ETERNAL DUEL',
        textAr: '\u0623\u0648\u0645\u064a\u063a\u0627: \u00ab\u0623\u0631\u0650\u0647\u0645 \u0645\u0639\u0646\u0649 \u0627\u0644\u062a\u0637\u0648\u0631 \u0627\u0644\u0644\u0627\u0646\u0647\u0627\u0626\u064a... \u0627\u0646\u0637\u0644\u0642 \u0646\u062d\u0648 \u0627\u0644\u0639\u0631\u0634!\u00bb',
        textEn: 'Omega: "Show them the meaning of Infinite Evolution... charge the Throne!"'
      }
    ]
  }
});

export function getArcCinematic(arcNum) {
  return ARC_CINEMATICS_5[arcNum] || ARC_CINEMATICS_5[1];
}

export function hasSeenArcCinematic(arcNum) {
  try {
    const raw = JSON.parse(localStorage.getItem(ARC_SEEN_KEY) || '{}');
    return Boolean(raw['a' + arcNum]);
  } catch { return false; }
}

export function markArcCinematicSeen(arcNum) {
  try {
    const raw = JSON.parse(localStorage.getItem(ARC_SEEN_KEY) || '{}');
    raw['a' + arcNum] = true;
    localStorage.setItem(ARC_SEEN_KEY, JSON.stringify(raw));
  } catch {}
}

// ============================================================================
// B) LIVE COMMANDER-VS-BOSS INTERACTIVE COMBAT REPLIES (INTRO & ENRAGE)
// ============================================================================
const SPECIFIC_REPLIES = Object.freeze({
  'cmd_01_tariq:boss_01_juggernaut': {
    ar: '\u062f\u0631\u0648\u0639\u0643 \u0627\u0644\u0641\u0648\u0644\u0627\u0630\u064a\u0629 \u0644\u0646 \u062a\u0635\u0645\u062f \u0623\u0645\u0627\u0645 \u0635\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u0637\u0644\u064a\u0639\u0629!',
    en: 'Your steel armor will crumble under Vanguard missiles!'
  },
  'cmd_02_lina:boss_02_twin_heli': {
    ar: '\u0631\u0627\u062f\u0627\u0631 \u0622\u064a\u062c\u064a\u0633 \u0642\u0641\u0644 \u0639\u0644\u0649 \u0645\u0631\u0627\u0648\u062d\u0643 \u2014 \u0633\u062a\u0647\u0628\u0637\u064a\u0646 \u0627\u0644\u0622\u0646!',
    en: 'Aegis radar locked onto your rotors -- coming down now!'
  },
  'cmd_05_valkyrie:boss_03_laser_crawler': {
    ar: '\u0644\u064a\u0632\u0631\u0643 \u0628\u0637\u064a\u0621 \u0645\u0642\u0627\u0631\u0646\u0629\u064b \u0628\u0635\u0648\u0627\u0639\u0642 \u0641\u0648\u0644\u062a-05!',
    en: 'Your lasers are slow next to Volt-05 chain lightning!'
  },
  'cmd_04_rakan:raid_boss_01_ignis': {
    ar: '\u062a\u0647\u062f\u0651\u062f\u0646\u064a \u0628\u0627\u0644\u062d\u0645\u0645\u061f \u0623\u0646\u0627 \u062c\u0645\u0631 \u0627\u0644\u0623\u0633\u0641\u0644\u062a \u064a\u0627 \u0625\u063a\u0646\u064a\u0633!',
    en: 'Threatening me with magma? I am Asphalt Ember, Ignis!'
  },
  'cmd_07_omega:boss_24_rift_emperor': {
    ar: '\u0639\u0631\u0634 \u0627\u0644\u0635\u062f\u0639 \u064a\u0646\u062a\u0647\u064a \u0627\u0644\u0644\u064a\u0644\u0629 \u2014 \u0646\u0648\u0627\u0629 \u0623\u0648\u0645\u064a\u063a\u0627 \u0645\u0639\u0646\u0627!',
    en: 'The Rift Throne ends tonight -- true Omega power is ours!'
  }
});

const CMD_DEFAULT_REPLIES = Object.freeze({
  cmd_01_tariq: {
    introAr: '\u062d\u0637\u0651\u0645 \u0627\u0644\u0628\u0631\u062c\u064a\u0646 \u0623\u0648\u0644\u0627\u064b \u0648\u0627\u0643\u0634\u0641 \u0646\u0648\u0627\u062a\u0647! \u0644\u0627 \u062a\u062a\u0631\u0627\u062c\u0639!',
    introEn: 'Break both turrets first and expose the core! Hold the line!',
    enrageAr: '\u0627\u0644\u0632\u0639\u064a\u0645 \u0641\u064a \u0648\u0636\u0639 \u0627\u0644\u063a\u0636\u0628 \u2014 \u0623\u0646\u0647\u0650 \u0627\u0644\u0645\u0639\u0631\u0643\u0629 \u0627\u0644\u0622\u0646!',
    enrageEn: 'Boss is enraged -- finish this fight right now!'
  },
  cmd_02_lina: {
    introAr: '\u062a\u0645 \u062a\u062d\u0644\u064a\u0644 \u062f\u0631\u0648\u0639 \u0627\u0644\u0647\u062f\u0641: \u0631\u0643\u0651\u0632 \u0627\u0644\u0646\u0627\u0631 \u0639\u0644\u0649 \u0627\u0644\u0623\u0628\u0631\u0627\u062c \u0627\u0644\u062c\u0627\u0646\u0628\u064a\u0629.',
    introEn: 'Target armor analyzed: focus fire on the side turrets.',
    enrageAr: '\u062a\u062d\u0630\u064a\u0631! \u0643\u062b\u0627\u0641\u0629 \u0646\u064a\u0631\u0627\u0646 \u0642\u0635\u0648\u0649 \u2014 \u0641\u0639\u0651\u0644 \u0642\u0628\u0629 EMP!',
    enrageEn: 'Alert! Maximum fire density -- activate EMP Dome!'
  },
  cmd_03_saqr: {
    introAr: '\u062a\u0647\u062f\u064a\u062f \u0643\u0628\u064a\u0631 \u0648\u0647\u062f\u0641 \u0623\u0643\u0628\u0631... \u0645\u062f\u0641\u0639 \u0627\u0644\u0631\u0627\u064a\u0644\u063a\u0646 \u062c\u0627\u0647\u0632!',
    introEn: 'Big talk, bigger target... railgun locked on!',
    enrageAr: '\u064a\u062a\u0631\u0646\u0651\u062d \u0627\u0644\u0622\u0646! \u0637\u0644\u0642\u0629 \u062d\u0627\u0633\u0645\u0629 \u0641\u064a \u0642\u0644\u0628 \u0627\u0644\u0646\u0648\u0627\u0629!',
    enrageEn: 'It is staggering! Put the finishing shot through the core!'
  },
  cmd_04_rakan: {
    introAr: '\u0623\u062d\u0628 \u0627\u0644\u0632\u0639\u0645\u0627\u0621 \u0627\u0644\u0645\u063a\u0631\u0648\u0631\u064a\u0646 \u2014 \u0627\u062d\u062a\u0631\u0627\u0642\u0647\u0645 \u0623\u062c\u0645\u0644!',
    introEn: 'Love arrogant bosses -- they burn brighter!',
    enrageAr: '\u063a\u0636\u0628\u0643 \u0644\u0627 \u064a\u062e\u064a\u0641\u0646\u064a! \u0627\u0636\u063a\u0637 \u0627\u0644\u062a\u0648\u0631\u0628\u0648 \u0648\u0627\u062d\u0631\u0642\u0647!',
    enrageEn: 'Your rage means nothing! Hit turbo and scorch it!'
  },
  cmd_05_valkyrie: {
    introAr: '\u062c\u0627\u0631\u064a \u0634\u062d\u0646 \u0627\u0644\u0635\u0648\u0627\u0639\u0642 \u2014 \u0633\u0646\u062d\u0631\u0642 \u062f\u0648\u0627\u0626\u0631\u0647 \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629!',
    introEn: 'Charging thunder arcs -- frying its circuits now!',
    enrageAr: '\u062a\u0641\u0631\u064a\u063a \u0643\u0647\u0631\u0628\u0627\u0626\u064a \u0623\u0642\u0635\u0649! \u0644\u0627 \u062a\u062a\u0648\u0642\u0641 \u0639\u0646 \u0627\u0644\u062d\u0631\u0643\u0629!',
    enrageEn: 'Maximum voltage discharge! Never stop weaving!'
  },
  cmd_06_kronos: {
    introAr: '\u0642\u0631\u0623\u062a\u064f \u0645\u0633\u062a\u0642\u0628\u0644\u0643 \u0628\u0627\u0644\u0641\u0639\u0644... \u0648\u0647\u0648 \u064a\u0646\u062a\u0647\u064a \u0628\u0627\u0644\u062d\u0637\u0627\u0645.',
    introEn: 'I already saw your timeline... it ends in wreckage.',
    enrageAr: '\u0623\u0628\u0637\u0626 \u0627\u0644\u0632\u0645\u0646 \u0648\u0627\u0633\u062a\u063a\u0644 \u0643\u0644 \u062b\u0627\u0646\u064a\u0629 \u0644\u0625\u0633\u0642\u0627\u0637\u0647!',
    enrageEn: 'Slow down time and seize every opening to finish it!'
  },
  cmd_07_omega: {
    introAr: '\u0642\u0648\u062a\u0643 \u0636\u0626\u064a\u0644\u0629 \u0623\u0645\u0627\u0645 \u0627\u0644\u062a\u0637\u0648\u0631 \u0627\u0644\u0644\u0627\u0646\u0647\u0627\u0626\u064a!',
    introEn: 'Your might is nothing before Infinite Evolution!',
    enrageAr: '\u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f \u0633\u064a\u0628\u062a\u0644\u0639 \u063a\u0636\u0628\u0643 \u0628\u0627\u0644\u0643\u0627\u0645\u0644!',
    enrageEn: 'The Singularity will devour your rage completely!'
  }
});

export function getCommanderReplyToBoss(cmdId = 'cmd_01_tariq', bossId = '', phase = 'intro', isAr = true) {
  if (phase === 'intro') {
    const spec = SPECIFIC_REPLIES[cmdId + ':' + bossId];
    if (spec) return isAr ? spec.ar : spec.en;
  }
  const fb = CMD_DEFAULT_REPLIES[cmdId] || CMD_DEFAULT_REPLIES.cmd_01_tariq;
  if (phase === 'enrage') return isAr ? fb.enrageAr : fb.enrageEn;
  return isAr ? fb.introAr : fb.introEn;
}
