import { getCards24Effects, rollStageCardDropChance } from '../config/cards_24_radar.js';
/**
 * Infinite Evolution — World-Class True 3D Tilted Combat Engine (Phase A v2.0.0 #210)
 * Powered by Three.js WebGL with:
 *  - 45° Tilted Action PerspectiveCamera + Nitro FOV Expansion + Boss Bullet-Time Finisher
 *  - Strict Steel Guardrails + Anti-Overlap Lane Reservation (Zero Overlapping Enemies!)
 *  - Destructible Fuel Barrels (AoE Chain Blasts!) & Concrete Barriers
 *  - Visual Vehicle Damage Smoke & Sparks (<60% / <30% HP)
 *  - 25-Second AAA Prologue Showcase driving Legendary Omega Car + Black Hole Ultimate
 *  - Capacitor Haptics Integration + Crisp Projected 2D Floating Text Overlay
 */
import { preloadSpecificGlbKeys, preloadEnemyAndCombatGlbs } from './proj_glb_bank.js';
import { THREE, getGfxPreset, applyStudioEnvMap, applyBiomeEnvMap, resolveBiomeEnvKey, setMaxAnisotropy, attachContextGuard, disposeDisposable } from './three_bridge.js';
import { PostFxPipeline } from './post_fx.js';
import { modelLoader } from './model_loader.js';
import { Road3D, LANE_CENTERS_3D, PLAYER_MIN_X, PLAYER_MAX_X } from './road_3d.js';
import { animateModularEvo3D } from './evo_25_modular.js';
import { buildPlayerRig3D, buildEnemyRig3D, buildBossRig3D, buildWreckMesh3D, animateDrone3D } from './vehicle_3d_factory.js';
import { Vfx3D, resolveProjectileSpriteKey, resolveOverchargeKey, resolveEnemyProjectileKey, isContinuousLaserWeapon, preloadOverchargeSprite } from './vfx_3d.js';
import { Weather3D } from './weather_3d.js';
import { getDifficultyConfig, pickChoreographedWave } from '../config/waves_choreographed.js';
import { computeActiveChipBuffs, computeElementalSetBonuses } from '../config/tactical_chips_sets.js';
import { getCommanderReplyToBoss } from '../config/story_cinematics.js';
import { getBiomeEliteSpec } from '../config/biome_elites_v442.js';
import { addCardShards } from '../config/tactical_chips_sets.js';
import { bus } from '../core/event_bus.js';
import { haptics } from '../core/haptics.js';
import { t, localizeName } from '../config/i18n.js';
import { IE_REGISTRY, STAGES_PER_CHAPTER } from '../config/registry.js';
import { resolveEnemyVariant, resolveEnemyProjectileByBiome , applyChapterEnemyVisualEvo, attachSniperRigFx, updateSniperChargeVisuals , CHAPTER_VISUAL_EVO_25 } from '../config/enemy_evolution.js';
import { ENDLESS_CONFIG, RAID_BOSS_MAP } from '../config/endgame_e2.js';
import { calcScaledPower, getOverchargeSpecs, getWeaponProfile, getWeaponCombatStats, getCarOverchargeProfile, getEvolutionTier, computeActiveSynergies, getArmorProfile, resolveDroneRole } from '../config/catalog.js';
import { resolveWeaponPattern } from '../config/vfx_patterns_100.js';
import { getUltCooldownForCast } from '../config/commanders.js';
import { computeBonusCardStats } from '../config/meta_d2.js';
import { assets } from '../engine/asset_loader.js';
import { audio } from '../engine/audio_synth.js';

const ENEMY_SPECS = {
  bike:       { hp: 34,  speed: 20, dmg: 13, coins: 2, rx: 0.75, rz: 1.15, fires: false },
  car:        { hp: 68,  speed: 15, dmg: 19, coins: 3, rx: 0.95, rz: 1.45, fires: true, fireRate: 2.25 },
  truck:      { hp: 160, speed: 11, dmg: 26, coins: 6, rx: 1.15, rz: 2.05, fires: true, fireRate: 2.3, armored: true },
  loot_truck: { hp: 185, speed: 10, dmg: 22, coins: 12, rx: 1.20, rz: 2.1, fires: false, armored: true, lootCarrier: true },
  heli:       { hp: 118, speed: 13, dmg: 21, coins: 5, rx: 1.35, rz: 1.45, fires: true, fireRate: 1.75, airborne: true },
  mine:       { hp: 28,  speed: 17, dmg: 22, coins: 2, rx: 0.72, rz: 0.72, fires: false },
  barrel:     { hp: 18,  speed: 17, dmg: 14, coins: 1, rx: 0.72, rz: 0.72, fires: false, explosive: true },
  barrier:    { hp: 55,  speed: 17, dmg: 18, coins: 1, rx: 1.15, rz: 0.65, fires: false, destructible: true },
  fuel_truck: { hp: 135, speed: 11, dmg: 28, coins: 7, rx: 1.18, rz: 2.15, fires: false, armored: true, explosive: true, fuelTanker: true },
  shield_carrier: { hp: 210, speed: 10.5, dmg: 22, coins: 8, rx: 1.15, rz: 1.85, fires: false, armored: true, shieldAura: true },
  suicide_drone:  { hp: 46,  speed: 14.5, dmg: 26, coins: 5, rx: 0.82, rz: 1.05, fires: false, airborne: false, suicide: true },
  mortar_truck: { hp: 185, speed: 10.0, dmg: 24, coins: 7, rx: 1.18, rz: 2.05, fires: true, fireRate: 2.85, armored: true, mortar: true },
  mlrs_truck:     { hp: 195, speed: 9.8,  dmg: 22, coins: 9,  rx: 1.18, rz: 2.10, fires: true,  fireRate: 2.95, armored: true, mlrs: true },
  sniper: { hp: 260,  speed: 13.0, dmg: 52, coins: 12, rx: 1.12, rz: 1.85, fires: true,  fireRate: 4.10, armored: true, sniper: true },
  ally_rescue:    { hp: 9999, speed: 7.2, dmg: 0,  coins: 15, rx: 0.95, rz: 1.45, fires: false, rescue: true },
  civilian:   { hp: 9999, speed: 13, dmg: 15, coins: 0, rx: 0.92, rz: 1.38, fires: false, civilian: true }
};

const BOSS_TAUNTS = {
  boss_01_juggernaut: {
    introAr: 'دروعي الفولاذية ستسحق مركبتك في ثوانٍ!',
    enrageAr: 'سأفتح كامل نيراني! لن تنجو من هنا!',
    introEn: 'My steel armor will crush your chassis in seconds!',
    enrageEn: 'FULL FIREPOWER! You will not survive this!'
  },
  boss_02_twin_heli: {
    introAr: 'السماء ملكي! أين ستهرب من صواريخي؟',
    enrageAr: 'تدمير أبراجي أغضبني! استعد للجحيم الجوي!',
    introEn: 'The sky is mine! Nowhere to hide from my rotors!',
    enrageEn: 'Breaking my turrets was a mistake! Brace for aerial fury!'
  },
  boss_03_laser_crawler: {
    introAr: 'أشعة الليزر جاهزة لتقطيع طريقك نصفين!',
    enrageAr: 'الطاقة القصوى! الليزر الكاسح سيدمّر كل شيء!',
    introEn: 'Laser arrays locked! Ready to slice your lane in half!',
    enrageEn: 'MAXIMUM POWER! Sweeping beam obliteration engaged!'
  },
  boss_04_cryo_plow: {
    introAr: 'سأجمّد محركك وأحطّم دروعك بالصقيع!',
    enrageAr: 'عاصفة الصفر المطلق! تجمّد مكانك!',
    introEn: 'I will freeze your engine solid in cryo-frost!',
    enrageEn: 'ABSOLUTE ZERO STORM! Freeze in your tracks!'
  },
  raid_boss_01_ignis: {
    introAr: 'مصنع الصهارة مقبرتك! سأذيب مركبتك في الحمم!',
    enrageAr: 'ثوران المصنع الكامل! احترق حتى الرماد!',
    introEn: 'The molten foundry is your grave! Your chassis will melt!',
    enrageEn: 'FULL FOUNDRY ERUPTION! Burn to ashes!'
  },
  boss_05_drill_rig: {
    introAr: 'مثقابي الفولاذي يسحق الجبال... ومركبتك التالية!',
    enrageAr: 'سرعة الحفر القصوى! سأمزّق هذا النفق فوقك!',
    introEn: 'My steel drill crushes mountains... and your car is next!',
    enrageEn: 'MAXIMUM DRILL OVERDRIVE! I will tear this tunnel apart!'
  },
  boss_06_heavy_gunship: {
    introAr: 'المدرج تحت حصار القاذفة الثقيلة! لا مفر من القصف!',
    enrageAr: 'إسقاط كامل الحمولة الحربية! دمار شامل!',
    introEn: 'Heavy gunship on approach! Nowhere to hide from my barrage!',
    enrageEn: 'DROPPING FULL PAYLOAD! Total airstrike annihilation!'
  },
  boss_07_swamp_mech: {
    introAr: 'غابة العواصف تبتلع الدخلاء... وحمضي سيذيب دروعك!',
    enrageAr: 'السموم القصوى! لن تخرج من هذا المستنقع حيّاً!',
    introEn: 'The storm jungle swallows intruders... my acid melts steel!',
    enrageEn: 'MAXIMUM VENOM OVERLOAD! You will never leave this swamp!'
  },
  boss_08_hydro_tank: {
    introAr: 'السد العملاق حصني المنيع! مدافعي ستجرفك في لحظة!',
    enrageAr: 'فتح بوابات الطوفان الناري! تحطّم أمام قوتي!',
    introEn: 'The Mega Dam is my fortress! My cannons will wash you away!',
    enrageEn: 'FLOODGATES OF FIRE OPEN! Shatter before my might!'
  },
  boss_09_scrap_rig: {
    introAr: 'سأجمع حطام مركبتك وأضيفه إلى قاطرتي!',
    enrageAr: 'تدمير فوضوي شامل! اسحق كل ما في الطريق!',
    introEn: 'I will weld your wreckage right onto my scrap rig!',
    enrageEn: 'TOTAL WASTELAND CHAOS! Crush everything on the road!'
  },
  boss_10_isotope_carrier: {
    introAr: 'إشعاع المفاعل النووي سيقضي على أنظمتك فوراً!',
    enrageAr: 'انصهار نووي حرج! طاقة المفاعل تبتلع الطريق!',
    introEn: 'Reactor radiation will fry your systems in seconds!',
    enrageEn: 'CRITICAL MELTDOWN! Reactor core power unleashed!'
  },
  boss_11_sky_mothership: {
    introAr: 'فوق السحاب... أنا سيدة السماء المطلقة!',
    enrageAr: 'مدافع السماء المدارية بكامل طاقتها! السقوط حتمي!',
    introEn: 'Above the clouds... I command the entire sky!',
    enrageEn: 'SKY CITADEL CANNONS AT FULL POWER! Prepare to fall!'
  },
  boss_12_molten_walker: {
    introAr: 'خرجتُ من قلب البركان لأحوّل هذا الصدع إلى جحيم!',
    enrageAr: 'نهر الحمم يتفجّر الآن! لا نجاة من الصهارة!',
    introEn: 'I rose from the volcano core to turn this rift into inferno!',
    enrageEn: 'LAVA ERUPTION UNLEASHED! No escape from the magma!'
  },
  boss_13_omega_dreadnought: {
    introAr: 'لقد وصلتَ إلى حدود المجرة... هنا تنتهي أسطورتك أمام أوميغا!',
    enrageAr: 'بروتوكول أوميغا المطلق! سأمحي وجودك من الفضاء!',
    introEn: 'You reached the edge of the galaxy... your legend ends before Omega!',
    enrageEn: 'ABSOLUTE OMEGA PROTOCOL! Erasing you from orbit!'
  },
  
  boss_14_meteor_crusher: {
    introAr: '\u062d\u0632\u0627\u0645 \u0627\u0644\u0643\u0648\u064a\u0643\u0628\u0627\u062a \u0645\u0642\u0628\u0631\u062a\u0643! \u0633\u0623\u0633\u062d\u0642\u0643 \u0628\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0646\u064a\u0627\u0632\u0643!',
    enrageAr: '\u0642\u0635\u0641 \u0646\u064a\u0632\u0643\u064a \u0634\u0627\u0645\u0644! \u0644\u0627 \u0645\u0643\u0627\u0646 \u0644\u0644\u0647\u0631\u0628!',
    introEn: 'This asteroid belt is your grave! My meteors will crush your hull!',
    enrageEn: 'FULL METEOR BARRAGE! Nowhere to run!'
  },
  boss_15_gravity_weaver: {
    introAr: '\u0634\u0628\u0627\u0643 \u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629 \u0623\u063a\u0644\u0642\u062a \u0627\u0644\u0642\u0645\u0631\u2014\u0644\u0646 \u062a\u0641\u0644\u062a \u0645\u0646 \u0642\u0628\u0636\u062a\u064a!',
    enrageAr: '\u0627\u0646\u0647\u064a\u0627\u0631 \u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629 \u0627\u0644\u0623\u0642\u0635\u0649! \u062a\u062d\u0637\u0651\u0645 \u062a\u062d\u062a \u0627\u0644\u0636\u063a\u0637!',
    introEn: 'My gravity webs lock down the dark moon - you cannot escape!',
    enrageEn: 'MAXIMUM GRAVITY COLLAPSE! Crush under the weight!'
  },
  boss_16_storm_leviathan: {
    introAr: '\u0623\u0646\u0627 \u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0633\u062f\u064a\u0645! \u0635\u0648\u0627\u0639\u0642 \u0627\u0644\u0628\u0644\u0627\u0632\u0645\u0627 \u0633\u062a\u0628\u062e\u0651\u0631 \u0645\u0631\u0643\u0628\u062a\u0643!',
    enrageAr: '\u0634\u062d\u0646\u0629 \u0627\u0644\u0633\u062f\u064a\u0645 \u0627\u0644\u0642\u0635\u0648\u0649! \u0627\u062d\u062a\u0631\u0642 \u0641\u064a \u0627\u0644\u0639\u0627\u0635\u0641\u0629!',
    introEn: 'I am the nebula tempest! Plasma lightning will vaporize your frame!',
    enrageEn: 'MAXIMUM NEBULA SURGE! Burn in the storm!'
  },
  boss_17_void_reaper: {
    introAr: '\u0645\u0642\u0628\u0631\u0629 \u0627\u0644\u0633\u0641\u0646 \u062a\u0646\u062a\u0638\u0631 \u062d\u0637\u0627\u0645\u0643 \u0644\u0623\u0636\u064a\u0641\u0647 \u0625\u0644\u0649 \u0627\u0644\u0641\u0631\u0627\u063a!',
    enrageAr: '\u062d\u0635\u0627\u062f \u0627\u0644\u0641\u0631\u0627\u063a \u0627\u0644\u0634\u0627\u0645\u0644! \u0644\u0646 \u064a\u0628\u0642\u0649 \u0645\u0646\u0643 \u0623\u062b\u0631!',
    introEn: 'The ship graveyard awaits your wreck - I will reap you into the void!',
    enrageEn: 'TOTAL VOID HARVEST! Leave nothing behind!'
  },
  boss_18_solar_colossus: {
    introAr: '\u0637\u0627\u0642\u0629 \u0627\u0644\u0634\u0645\u0633 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a\u0629 \u062a\u062c\u0631\u064a \u0641\u064a \u0645\u062f\u0627\u0641\u0639\u064a!',
    enrageAr: '\u0627\u0646\u0641\u062c\u0627\u0631 \u0634\u0645\u0633\u064a \u062d\u0627\u0631\u0642! \u0630\u064f\u0628 \u0641\u064a \u0627\u0644\u062a\u0648\u0647\u0651\u062c!',
    introEn: 'Artificial starfire flows through my cannons!',
    enrageEn: 'SOLAR FLARE OVERLOAD! Melt in the corona!'
  },
  boss_19_chrono_behemoth: {
    introAr: '\u0639\u0646\u062f \u0623\u0641\u0642 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f\u060c \u0632\u0645\u0646\u0643 \u064a\u0646\u062a\u0647\u064a \u0647\u0646\u0627!',
    enrageAr: '\u062a\u0634\u0648\u0651\u0647 \u0632\u0645\u0646\u064a \u0643\u0627\u0645\u0644! \u0633\u0623\u0645\u062d\u0648 \u0645\u0633\u0627\u0631\u0643!',
    introEn: 'At the black hole horizon, your timeline ends right here!',
    enrageEn: 'CHRONO SINGULARITY! Erasing your path!'
  },
  boss_20_quantum_prism: {
    introAr: '\u0643\u0644 \u0634\u0639\u0627\u0639 \u064a\u0646\u0643\u0633\u0631 \u0639\u0628\u0631\u064a \u0625\u0644\u0649 \u0639\u0634\u0631\u0627\u062a \u0627\u0644\u0623\u0646\u0635\u0627\u0644!',
    enrageAr: '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0645\u0646\u0634\u0648\u0631 \u0627\u0644\u0643\u0645\u0651\u064a! \u062a\u0641\u0627\u062f\u064e \u0625\u0646 \u0627\u0633\u062a\u0637\u0639\u062a!',
    introEn: 'Every beam splits through my prism into a storm of blades!',
    enrageEn: 'QUANTUM PRISM OVERDRIVE! Dodge if you can!'
  },
  boss_21_iron_matriarch: {
    introAr: '\u062c\u064a\u0648\u0634\u064a \u0644\u0627 \u062a\u0646\u062a\u0647\u064a\u2014\u0645\u0635\u0646\u0639 \u0627\u0644\u0627\u0633\u062a\u0646\u0633\u0627\u062e \u0633\u064a\u0633\u062d\u0642\u0643!',
    enrageAr: '\u0625\u0637\u0644\u0627\u0642 \u0643\u0627\u0645\u0644 \u0627\u0644\u0623\u0633\u0631\u0627\u0628! \u062f\u0645\u0651\u0631\u0648\u0627 \u0627\u0644\u062f\u062e\u064a\u0644!',
    introEn: 'My legions are endless - the cloning foundry will bury you!',
    enrageEn: 'DEPLOY ALL SQUADRONS! Obliterate the intruder!'
  },
  boss_22_rift_phantom: {
    introAr: '\u0641\u064a \u0627\u0644\u0628\u0639\u062f \u0627\u0644\u0645\u0642\u0644\u0648\u0628\u060c \u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u0625\u0635\u0627\u0628\u0629 \u0634\u0628\u062d \u0627\u0644\u0635\u062f\u0639!',
    enrageAr: '\u0627\u0646\u062a\u0642\u0627\u0644 \u0637\u064a\u0641\u064a \u0623\u0642\u0635\u0649! \u0623\u0646\u0627 \u0641\u064a \u0643\u0644 \u0645\u0633\u0627\u0631!',
    introEn: 'Inside the inverted dimension, you cannot hit a Rift Phantom!',
    enrageEn: 'MAXIMUM PHASE SHIFT! I am in every lane!'
  },
  boss_23_twin_wardens: {
    introAr: '\u0646\u062d\u0646 \u062d\u0627\u0631\u0633\u0627 \u0627\u0644\u0639\u0631\u0634 \u0627\u0644\u062a\u0648\u0623\u0645\u2014\u0644\u0646 \u062a\u0639\u0628\u0631 \u0625\u0644\u0649 \u0627\u0644\u0625\u0645\u0628\u0631\u0627\u0637\u0648\u0631!',
    enrageAr: '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u062a\u0648\u0623\u0645 \u0627\u0644\u0645\u0644\u0643\u064a\u0629! \u062a\u0631\u0627\u062c\u0639 \u0623\u0648 \u0627\u0646\u062a\u0647\u0650!',
    introEn: 'We are the Twin Wardens - none pass to the Emperor!',
    enrageEn: 'ROYAL TWIN TEMPEST! Fall before the gate!'
  },
  boss_24_rift_emperor: {
    introAr: '\u0648\u0635\u0644\u062a\u064e \u0625\u0644\u0649 \u0639\u0631\u0634 \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0623\u0628\u062f\u064a! \u0633\u0623\u0631\u064a\u0643 \u0642\u0648\u0629 \u0646\u0648\u0627\u0629 \u0623\u0648\u0645\u064a\u063a\u0627 \u0627\u0644\u062d\u0642\u064a\u0642\u064a\u0629!',
    enrageAr: '\u0627\u0646\u0641\u062c\u0627\u0631 \u0627\u0644\u0646\u0648\u0627\u0629 \u0627\u0644\u0623\u0642\u0635\u0649! \u0623\u0646\u0627 \u0644\u0627 \u0623\u0641\u0646\u0649\u2014\u0623\u0646\u0627 \u0623\u062a\u0637\u0648\u0651\u0631!',
    introEn: 'You reached the Eternal Rift Throne! Witness the true power of the Omega Core!',
    enrageEn: 'CORE OVERDRIVE! I do not perish - I EVOLVE!'
  },
  
  raid_boss_02_zero: {
    introAr: '\u0627\u0644\u0635\u0641\u0631 \u0627\u0644\u0645\u0637\u0644\u0642 \u064a\u0628\u062a\u0644\u0639 \u0627\u0644\u0637\u0631\u064a\u0642! \u0633\u0623\u062c\u0645\u0651\u062f \u0645\u062d\u0631\u0643\u0643 \u0641\u064a \u062b\u0648\u0627\u0646\u064d!',
    enrageAr: '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u062c\u0644\u064a\u062f \u0627\u0644\u0642\u0635\u0648\u0649! \u062a\u062c\u0645\u0651\u062f \u0625\u0644\u0649 \u0627\u0644\u0623\u0628\u062f!',
    introEn: 'Absolute zero claims this highway! Your engine freezes now!',
    enrageEn: 'MAXIMUM CRYOSTORM! Freeze in your tracks!'
  },
  raid_boss_03_zeus: {
    introAr: '\u0635\u0648\u0627\u0639\u0642 \u0627\u0644\u0639\u0627\u0635\u0641\u0629 \u0633\u062a\u062d\u0631\u0642 \u0623\u0646\u0638\u0645\u062a\u0643 \u0628\u0636\u0631\u0628\u0629 \u0648\u0627\u062d\u062f\u0629!',
    enrageAr: '\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0631\u0639\u062f \u0627\u0644\u0634\u0627\u0645\u0644\u0629! \u0644\u0627 \u0645\u0641\u0631\u0651 \u0645\u0646 \u0627\u0644\u0628\u0631\u0642!',
    introEn: 'Storm lightning will fry your chassis in a single strike!',
    enrageEn: 'FULL THUNDER OVERLOAD! Nowhere to hide!'
  },
  raid_boss_04_venom: {
    introAr: '\u0633\u0645\u0648\u0645 \u0627\u0644\u0647\u064a\u062f\u0631\u0627 \u0633\u062a\u0630\u064a\u0628 \u062f\u0631\u0648\u0639\u0643 \u0642\u0637\u0639\u0629 \u0642\u0637\u0639\u0629!',
    enrageAr: '\u0637\u0648\u0641\u0627\u0646 \u0627\u0644\u062d\u0645\u0636 \u0627\u0644\u0623\u0642\u0635\u0649! \u062a\u0622\u0643\u0644 \u0648\u0627\u0646\u062a\u0647\u0650!',
    introEn: 'Acid hydra venom will dissolve your armor plate by plate!',
    enrageEn: 'MAXIMUM ACID FLOOD! Dissolve before me!'
  },
  raid_boss_05_sonic: {
    introAr: '\u0645\u0648\u062c\u0627\u062a \u0627\u0644\u0635\u062f\u0649 \u0633\u062a\u062d\u0637\u0651\u0645 \u0647\u064a\u0643\u0644\u0643 \u0642\u0628\u0644 \u0623\u0646 \u062a\u0642\u062a\u0631\u0628!',
    enrageAr: '\u0632\u0644\u0632\u0627\u0644 \u0635\u0648\u062a\u064a \u0645\u062f\u0645\u0651\u0631! \u062a\u0641\u062a\u0651\u062a \u062a\u062d\u062a \u0627\u0644\u0636\u063a\u0637!',
    introEn: 'Shockwaves will shatter your frame before you get close!',
    enrageEn: 'SEISMIC SONIC OVERDRIVE! Shatter into pieces!'
  },
  raid_boss_06_singularity: {
    introAr: '\u0622\u0643\u0644 \u0627\u0644\u0646\u062c\u0648\u0645 \u064a\u0628\u062a\u0644\u0639 \u0643\u0644 \u0636\u0648\u0621 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u0637\u0631\u064a\u0642!',
    enrageAr: '\u0627\u0646\u0647\u064a\u0627\u0631 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f! \u0644\u0627 \u0646\u062c\u0627\u0629 \u0645\u0646 \u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629!',
    introEn: 'The Star Eater devours every light on this highway!',
    enrageEn: 'SINGULARITY COLLAPSE! Escape is impossible!'
  },
  raid_boss_10_omega: {
    introAr: '\u0623\u0646\u0627 \u0633\u064a\u0651\u062f \u0627\u0644\u063a\u0627\u0631\u0627\u062a \u0623\u0648\u0645\u064a\u063a\u0627! \u0623\u062b\u0628\u062a \u0623\u0646\u0643 \u062a\u0633\u062a\u062d\u0642 \u0645\u0648\u0627\u062c\u0647\u062a\u064a!',
    enrageAr: '\u0627\u0644\u0637\u0627\u0642\u0629 \u0627\u0644\u0642\u0635\u0648\u0649 \u0644\u0633\u064a\u0651\u062f \u0627\u0644\u063a\u0627\u0631\u0627\u062a! \u0627\u0635\u0645\u062f \u0625\u0646 \u0627\u0633\u062a\u0637\u0639\u062a!',
    introEn: 'I am Supreme Omega, Raid Sovereign! Prove your worth!',
    enrageEn: 'SOVEREIGN OVERDRIVE! Survive if you can!'
  },
  default: {
    introAr: 'توقف هنا! هذا الطريق سينتهي عندك!',
    enrageAr: 'وضع الغضب الأقصى! استعد للنهاية!',
    introEn: 'End of the road! Your run stops here!',
    enrageEn: 'ENRAGE PROTOCOL ACTIVE! Prepare for destruction!'
  }
};

export class Game3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.overlayCanvas = document.getElementById('game-fx-overlay');
    this.overlayCtx = this.overlayCanvas ? this.overlayCanvas.getContext('2d') : null;
    this.width = 390;
    this.height = 760;

    this.quality = getGfxPreset();
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: this.quality.antialias,
      powerPreference: 'high-performance'
    });
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    setMaxAnisotropy(this.renderer.capabilities?.getMaxAnisotropy?.() || 8);

    this.scene = new THREE.Scene();
    applyStudioEnvMap(this.renderer, this.scene);
    this.camera = new THREE.PerspectiveCamera(47, 390 / 760, 0.5, 220);
    this.camera.position.set(0, 18.2, 22.8);
    this.camera.lookAt(0, 0.4, -7.5);
    this.contextLost = false;
    attachContextGuard(
      this.canvas,
      () => { this.contextLost = true; },
      () => { this.contextLost = false; this.resize(); }
    );

    // Chapter Dynamic Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xfde68a, 0x1e293b, 0.95);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.65);
    this.sunLight.position.set(21, 18.5, 11);
    this.sunLight.castShadow = this.quality.shadows;
    this.sunLight.shadow.mapSize.set(this.quality.shadowMapSize, this.quality.shadowMapSize);
    this.sunLight.shadow.camera.left = -12;
    this.sunLight.shadow.camera.right = 12;
    this.sunLight.shadow.camera.top = 14;
    this.sunLight.shadow.camera.bottom = -48;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 96;
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.032;
    this.sunLight.shadow.radius = 2.0;
    this.scene.add(this.sunLight);

    // v3.1.0 (#310): Dedicated Back Rim Light separates metallic car & boss silhouettes from road
    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 1.55);
    this.rimLight.position.set(0, 14, -28);
    this.scene.add(this.rimLight);

    this.postFx = new PostFxPipeline(this.renderer, this.scene, this.camera, this.quality);
    bus.on('gfx:quality_changed', (preset) => {
      this.quality = preset || getGfxPreset();
      this.renderer.shadowMap.enabled = Boolean(this.quality.shadows);
      if (this.vfx) this.vfx.quality = this.quality;
      this.sunLight.castShadow = Boolean(this.quality.shadows);
      if (this.sunLight.shadow) {
        this.sunLight.shadow.mapSize.set(this.quality.shadowMapSize, this.quality.shadowMapSize);
        this.sunLight.shadow.map?.dispose?.();
        this.sunLight.shadow.map = null;
      }
      this.postFx?.setQuality(this.quality);
      this.weather?.setQuality(this.quality);
      this.resize();
    });
    this._lastRenderDt = 0.016;

    this.road = new Road3D(this.scene);
    this.vfx = new Vfx3D(this.scene, this.quality);
    this.weather = new Weather3D(this.scene, this.quality);

    this.entityGroup = new THREE.Group();
    this.scene.add(this.entityGroup);
    this.pickupGroup = new THREE.Group();
    this.scene.add(this.pickupGroup);
    this.wreckGroup = new THREE.Group();
    this.scene.add(this.wreckGroup);

    // Player state
    this.playerRig = null;
    this.loadout = null;
    this.px = 0; this.targetPx = 0; this.pz = 4.6; this.basePz = 4.6; this._bossCamBlend = 0;
    this.pvx = 0; this.bankAngle = 0; this.recoilZ = 0;
    this._turretKickZ = 0; this._sideKickZ = 0; this._fovKick = 0; this._baseCamFov = 0; this._juiceTime = 0;
    this.hp = 200; this.maxHp = 200; this.openingShield = 0;
    this.nitro = 50; this.maxNitro = 100; this.nitroActive = false;
    this.invulnTimer = 0; this.hitIframes = 0; if (this.hp > 0 && this.hp <= this.maxHp * 0.25) audio.playRadioCue?.('low_shield'); this.shieldFlashMs = 0;
    this.empDomeTimer = 0; this.timeDilationTimer = 0; this.magnetTimer = 0;
    this.hittingRailSide = 0;

    // Weapons & Ultimate state
    this.priCd = 0; this.sideCd = 0.35; this.droneCd = 0.5; this.barrelToggle = 0; this.laserTickCd = 0;
    this.ultCastCount = 0; this.ultRequiredSec = 30; this.ultChargeSec = 0; this.ultReady = false;

    // Run state
    this.running = false; this.paused = false; this.rafId = 0; this.lastTs = 0;
    this.isPrologue = false; this.prologueTimer = 0; this.prologueUltPrompted = false; this.prologueBossElapsed = 0;
      this.runMode = 'campaign'; this.difficulty = 'normal'; this.diffCfg = getDifficultyConfig('normal'); this._lastWaveId = ''; this.raidBossId = null; this.endlessBiomeIdx = 1; this.nextEndlessBiomeAt = 2500; this.nextEndlessBossAt = 5000; this.endlessBossKills = 0; this.boostTunnelTimer = 0; this.skillNormalized = false;
    this.stage = 1; this.chapterCfg = null;
    this.meters = 0; this.targetMeters = 3750;
    this.roadCoins = 0; this.nearMissCoins = 0; this.kills = 0;
    this.combo = 0; this.comboTimer = 0; this.comboCommsFired = false; this.ultCommsFired = false;
    this.introTimer = 0; this.finisherTimer = 0;
    this.victoryCelebTimer = 0;
    this._cardCratePicked = false;
    this._cardCrateSpawned = false;
    this._cardCrateMesh = null;
    this._cardCrateActive = false;
    this._cardCratePos = { x: 0, z: -85 };
    this._stageRollsCardCrate = (!this.isPrologue && !this.skillNormalized && this.runMode === 'campaign')
      ? (Math.random() < rollStageCardDropChance(this.difficulty || 'normal', this.stage || 1))
      : false;
    if (!this.skillNormalized && this._cards24Fx?.startUltPct > 0 && this.ultRequiredSec > 0) {
      this.ultChargeSec = Math.min(this.ultRequiredSec, (this.ultChargeSec || 0) + this.ultRequiredSec * this._cards24Fx.startUltPct);
    } this.victoryCelebFxCd = 0; this.defeatCinematicTimer = 0; this.defeatCinematicFxCd = 0; this._defeatTriggered = false; this._victoryAnnounced = false; this.hitStopMs = 0; this.hitStopCooldownMs = 0;
    this.shakeMs = 0; this.shakeDirX = 0; this.shakeDirZ = 0; this.shakeStrength = 1.0;
    this.yawAngle = 0; this.driftSparkCd = 0;
    this.grazeCount = 0; this.grazeFeverTier = 0; this.grazeFeverMult = 1.0; this.grazeTimer = 0;
    this.ultSlowMoTimer = 0;
    this.tireTimer = 0; this.damageSmokeTimer = 0;
    this.runId = ''; this.revivedOnce = false;
    this.availableInstantCharges = 0; this.usedInstantCharges = 0;

    // Entities
    this.enemies = [];
    this.wrecks = [];
    this.pickups = [];
    this.spawnTimer = 0.7;
    this.waveCount = 0;
    this._clearAaaBossLasers?.(); this.boss = null;
    this.bossId = null; this.bossWarningFired = false; this.bossSpawned = false; this.bossDefeated = false;

    // Floating 2D Screen-Projected Texts
    if (this._disposeQueue?.length) { while (this._disposeQueue.length) { try { disposeDisposable(this._disposeQueue.shift()); } catch {} } }
    this._biomeSwapQueue = []; this._envPrewarmedIdx = 0; this._warpFlashTimer = 0; this._bossBreakZoom = 0; this._nitroDropCd = 0; this._magnetDropCd = 0; this._bossDmgMuteTimer = 0;
    this.floatingTexts = [];
    this.damageNums = [];
    this.spinUpTime = 0;
    this.laserFocusTime = 0;
    this.immortalTimer = 0;
    this.immortalMode = 0;
    this.novaCounter = 0;
    this.droneInterceptCd = 0;
    this.droneHealTimer = 0;
    this.dronePulseCd = 3.2; this.droneTargetRef = null; this.droneRepairBeamTimer = 0;
    this.shieldSkillCd = 0; this.thermalAuraCd = 0; this.immortalAegisUsed = false; this._comboMaxAnnounced = 0;
    this.dmgBreakdown = { primary: 0, side: 0, drone: 0, special: 0 };
    this.endlessBossBonusCoins = 0;
    this.endlessTransitionRemain = 0;
    this.endlessPendingBiomeIdx = 1;
    this._elite4SpawnedThisPhase = false;
    this._elite5SpawnedThisPhase = false;
    this._lastRescueAt = 0;
    this.ocBeam = null;
    this._projVec = new THREE.Vector3();

    // Multi-Touch Independent Steering Pointer State
    this.steerPointerId = null;
    this.pointerActive = false;
    this.dragAnchorClientX = 0;
    this.dragAnchorCarX = 0;
    this.hasTouchedToSteer = false;

    // Upgradeable Overcharge Capacitor (Lv.1-Lv.10: 1..10 uses/run, 3.8s -> 2.0s charge, 7s CD)
    this.overchargeSpecs = getOverchargeSpecs(1);
    this.overchargeUsesLeft = 1;
    this.overchargeMaxUses = 1;
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this.liftChargeCooldown = 0;

    // 4-Second Cinematic Commander Transformation Mode (Decisions 13 & 14)
    this.cmdTransform = null;

    // Phase B Stage Telemetry (3-Wave 90s Rhythm + 4 Medals + Rescues + Chain Kills)
    this.wavePhase = 1;
    this.enemiesSpawned = 0;
    this.rescuesSpawned = 0;
    this.rescuesCompleted = 0;
    this.rescueSpawnTimer = 9;
    this.damageTaken = 0;
    this.chainKills = 0;
    this._camBaseX = 0;

    // Shared Pickup Geometries & Materials (Zero per-pickup GPU material leak!)
    this.coinGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.09, 14);
    this.coinGeo.rotateZ(Math.PI / 2); // Sleek gleaming upright 3D gold coin!
    this.coinMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xb45309, emissiveIntensity: 0.38, metalness: 0.96, roughness: 0.10 });
    // v4.8.2 P1: Procedural AAA Metallic Tech-Crate & Energy-Core Pickup Textures + Spinning Halo Rings!
    const makePickupTex = (bg, accent, kind) => {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const x = c.getContext('2d');
      x.fillStyle = bg; x.fillRect(0, 0, 128, 128);
      x.strokeStyle = accent; x.lineWidth = 10; x.strokeRect(8, 8, 112, 112);
      x.strokeStyle = 'rgba(255,255,255,0.45)'; x.lineWidth = 3; x.strokeRect(18, 18, 92, 92);
      if (kind === 'crate') {
        x.fillStyle = accent; x.fillRect(14, 54, 100, 20);
        x.fillStyle = '#fef08a'; x.fillRect(50, 44, 28, 40);
      } else {
        x.strokeStyle = '#ffffff'; x.lineWidth = 5;
        x.beginPath(); x.moveTo(64, 20); x.lineTo(106, 64); x.lineTo(64, 108); x.lineTo(22, 64); x.closePath(); x.stroke();
        x.fillStyle = accent; x.beginPath(); x.arc(64, 64, 18, 0, Math.PI * 2); x.fill();
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const crateTex = makePickupTex('#1e293b', '#facc15', 'crate');
    const nitroTex = makePickupTex('#082f49', '#38bdf8', 'orb');
    const magTex   = makePickupTex('#2e1065', '#c084fc', 'orb');
    this.crateGeo = new THREE.BoxGeometry(1.18, 0.78, 0.90);
    this.orbGeo = new THREE.OctahedronGeometry(0.60, 1);
    this._pickupHaloGeo = new THREE.RingGeometry(0.72, 0.92, 20);
    this._pickupHaloGeo.rotateX(-Math.PI / 2);
    this.powerupMats = {
      crate:  new THREE.MeshStandardMaterial({ map: crateTex, color: 0xffffff, emissive: 0xd97706, emissiveIntensity: 0.62, metalness: 0.78, roughness: 0.20 }),
      repair: new THREE.MeshStandardMaterial({ map: nitroTex, color: 0xffffff, emissive: 0x0284c7, emissiveIntensity: 0.68, metalness: 0.70, roughness: 0.20 }),
      nitro:  new THREE.MeshStandardMaterial({ map: nitroTex, color: 0xffffff, emissive: 0x0ea5e9, emissiveIntensity: 0.75, metalness: 0.72, roughness: 0.18 }),
      magnet: new THREE.MeshStandardMaterial({ map: magTex,   color: 0xffffff, emissive: 0xa855f7, emissiveIntensity: 0.75, metalness: 0.72, roughness: 0.18 })
    };

      // Zero-Allocation Object Pools (Coins, Powerups & Flaming Wrecks — 60 FPS lock!)
      this._disposeQueue = [];
      this._biomeSwapQueue = [];
      this._warpFlashTimer = 0;
      this._bossBreakZoom = 0;
      this._coinPool = [];
      for (let i = 0; i < 44; i++) {
        const m = new THREE.Mesh(this.coinGeo, this.coinMat);
        m.visible = false;
        this.pickupGroup.add(m);
        this._coinPool.push({ mesh: m, inUse: false });
      }
      // v4.8.3 P1: AAA Multi-Part 3D Pickups (Horseshoe Magnet, Twin-Nozzle Turbo Canister, Armored Crate) + Auto .glb Swap!
      this._nitroDropCd = 0;
      this._magnetDropCd = 0;
      this._bossDmgMuteTimer = 0;
      const buildSculptedPickup = (kind) => {
        const g = new THREE.Group();
        if (kind === 'magnet') {
          const armMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, emissive: 0x581c87, emissiveIntensity: 0.45, metalness: 0.88, roughness: 0.18 });
          const coilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.35, metalness: 0.92, roughness: 0.16 });
          const tipMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x22d3ee, emissiveIntensity: 1.15, metalness: 0.5, roughness: 0.12 });
          const arch = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.16, 10, 20, Math.PI), armMat);
          arch.rotation.z = Math.PI; arch.position.y = 0.05; g.add(arch);
          for (const sx of [-0.46, 0.46]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.46, 10), armMat);
            leg.position.set(sx, 0.28, 0); g.add(leg);
            const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.22, 10), coilMat);
            coil.position.set(sx, 0.20, 0); g.add(coil);
            const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 10), tipMat);
            tip.position.set(sx, 0.54, 0); g.add(tip);
          }
          const spark = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.92 }));
          spark.position.set(0, 0.54, 0); g.add(spark);
          g.rotation.z = 0.18;
        } else if (kind === 'nitro') {
          const tankMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x0284c7, emissiveIntensity: 0.35, metalness: 0.92, roughness: 0.14 });
          const coreMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.15, metalness: 0.3, roughness: 0.10 });
          const capMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.25 });
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.96, 14), tankMat); g.add(body);
          const core = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.44, 14), coreMat); g.add(core);
          const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.34, 14), capMat); nose.position.y = 0.65; g.add(nose);
          const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.24, 12), capMat); noz.position.y = -0.58; g.add(noz);
          const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.88 }));
          flame.rotation.x = Math.PI; flame.position.y = -0.90; g.add(flame);
          for (let f = 0; f < 3; f++) {
            const a = (f / 3) * Math.PI * 2;
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.26), capMat);
            fin.position.set(Math.cos(a) * 0.36, -0.22, Math.sin(a) * 0.36); fin.rotation.y = -a; g.add(fin);
          }
          g.rotation.z = -0.10;
          g.scale.setScalar(1.16);
        } else {
          const box = new THREE.Mesh(this.crateGeo, this.powerupMats.crate); g.add(box);
          const latch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.96), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9, metalness: 0.85, roughness: 0.15 }));
          g.add(latch);
        }
        return g;
      };
      this._buildSculptedPickup = buildSculptedPickup;
      this._powerupPool = [];
      for (let i = 0; i < 12; i++) {
        const root = new THREE.Group();
        const hMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
        const halo = new THREE.Mesh(this._pickupHaloGeo, hMat);
        halo.position.y = -0.52;
        root.add(halo);
        const visualSlot = new THREE.Group();
        root.add(visualSlot);
        root.userData = { haloMat: hMat, visualSlot, builtKind: null };
        root.visible = false;
        this.pickupGroup.add(root);
        this._powerupPool.push({ mesh: root, inUse: false });
      }
      this._wreckPool = [];
      for (let i = 0; i < 6; i++) {
        const wMesh = buildWreckMesh3D();
        wMesh.visible = false;
        this.wreckGroup.add(wMesh);
        this._wreckPool.push({ mesh: wMesh, inUse: false });
      }
      this._btGradCache = null;

    // Callbacks
    this.onHudTick = null;
    this.onRunEnd = null;
    this.onOfferRevive = null;
    this.onPrologueEnd = null;

    this._bindInputs();
    this._bindLifecycle();
  }

  _bindLifecycle() {
    const autoPause = () => {
      if (this.running && !this.paused) {
        this.steerPointerId = null;
        this.pointerActive = false;
        this.liftChargeActive = false;
        this.liftChargeTime = 0;
        this.setPaused(true);
        bus.emit('run:autopaused');
      }
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
    window.addEventListener('blur', autoPause);
    window.Capacitor?.Plugins?.App?.addListener?.('appStateChange', (s) => {
      if (s && s.isActive === false) autoPause();
    });
  }

  _bindInputs() {
    // v5.7.1 True Multi-Touch Engine:
    // - Enforces touch-action:none on canvas & stage so Android WebView NEVER cancels steering on 2nd finger!
    // - Tracks all active canvas pointers in a Map for seamless finger-handoff with zero snap & zero false Lift-Charge!
    this._canvasPointers = new Map();
    try {
      this.canvas.style.touchAction = 'none';
      const stg = document.getElementById('game-stage');
      if (stg) stg.style.touchAction = 'none';
    } catch {}

    const onDown = (e) => {
      if (!this.running || this.paused) return;
      if (e.cancelable) e.preventDefault();
      audio.unlock();
      this._canvasPointers.set(e.pointerId, { clientX: e.clientX });
      try { this.canvas.setPointerCapture?.(e.pointerId); } catch {}
      if (this.steerPointerId !== null) return; // Primary steering finger stays locked; 2nd finger tracked for handoff!
      this.steerPointerId = e.pointerId;
      this.pointerActive = true;
      this.hasTouchedToSteer = true;
      this.dragAnchorClientX = e.clientX;
      this.dragAnchorCarX = this.targetPx;

      // Re-touching while Bullet-Time Charging unleashes Overcharge Blast!
      if (this.liftChargeActive) {
        if (this.liftChargeTime >= 0.18) {
          this._fireOverchargeBlast();
        } else {
          this.liftChargeActive = false;
          this.liftChargeTime = 0;
        }
      }
    };

    const onMove = (e) => {
      if (this._canvasPointers.has(e.pointerId)) {
        this._canvasPointers.set(e.pointerId, { clientX: e.clientX });
      }
      if (!this.pointerActive || e.pointerId !== this.steerPointerId || !this.running || this.paused) return;
      if (e.cancelable) e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const normDelta = (e.clientX - this.dragAnchorClientX) / Math.max(1, rect.width);
      const rawX = this.dragAnchorCarX + normDelta * 12.8;
      if (rawX < PLAYER_MIN_X - 0.18) this.hittingRailSide = -1;
      else if (rawX > PLAYER_MAX_X + 0.18) this.hittingRailSide = 1;
      else this.hittingRailSide = 0;
      this.targetPx = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, rawX));
    };

    const onUp = (e) => {
      this._canvasPointers.delete(e.pointerId);
      if (e.pointerId !== this.steerPointerId) return;
      try { this.canvas.releasePointerCapture?.(e.pointerId); } catch {}

      // Seamless Multi-Touch Handoff: if a 2nd finger is already touching the canvas, promote it cleanly!
      if (this._canvasPointers.size > 0 && this.running && !this.paused) {
        const [nextId, nextPos] = this._canvasPointers.entries().next().value;
        this.steerPointerId = nextId;
        this.pointerActive = true;
        this.dragAnchorClientX = nextPos.clientX;
        this.dragAnchorCarX = this.targetPx;
        return;
      }

      this.steerPointerId = null;
      this.pointerActive = false;
      this.hittingRailSide = 0;

      // Lifting final steering finger enters Tactical Bullet-Time Overcharge
      if (
        this.running && !this.paused && this.introTimer <= 0 &&
        this.finisherTimer <= 0 && this.hasTouchedToSteer &&
        this.overchargeUsesLeft > 0 && !this.cmdTransform?.active &&
        this.liftChargeCooldown <= 0 && !this.liftChargeActive
      ) {
        this.liftChargeActive = true;
        this.liftChargeTime = 0;
        haptics.light();
      }
    };

    this.canvas.addEventListener('pointerdown', onDown, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(540, Math.round(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, this.quality.maxDpr || 1.25);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.postFx?.setSize(this.width, this.height, dpr);

    if (this.overlayCanvas) {
      this.overlayCanvas.width = Math.round(this.width * dpr);
      this.overlayCanvas.height = Math.round(this.height * dpr);
      this.overlayCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (this.overlayCtx) {
        const g = this.overlayCtx.createRadialGradient(
          this.width * 0.5, this.height * 0.52, this.width * 0.25,
          this.width * 0.5, this.height * 0.52, this.height * 0.65
        );
        g.addColorStop(0, 'rgba(56, 189, 248, 0)');
        g.addColorStop(1, 'rgba(14, 165, 233, 0.28)');
        this._btGradCache = g;
      }
      }
  }

  _clearEntities() {
    while (this.entityGroup.children.length > 0) {
      const ch = this.entityGroup.children[0];
      disposeDisposable(ch);
      this.entityGroup.remove(ch);
    }
    for (const c of this._coinPool) { c.inUse = false; c.mesh.visible = false; }
    for (const pk of this._powerupPool) { pk.inUse = false; pk.mesh.visible = false; }
    for (const w of this._wreckPool) { w.inUse = false; w.mesh.visible = false; }
    this.enemies = [];
    this.wrecks = [];
    this.pickups = [];
    this._clearAaaBossLasers?.(); this.boss = null;
    this._bossDying = null;
    this.playerRig = null;
    this.vfx.reset();
    this.weather?.reset();
    this.floatingTexts = [];
    this.damageNums = [];
    this.ocBeam = null;
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this.liftChargeCooldown = 0;
    this.hasTouchedToSteer = false;
    this.cmdTransform = null;
    this.wavePhase = 1;
    this.enemiesSpawned = 0;
    this.rescuesSpawned = 0;
    this.rescuesCompleted = 0;
    this.rescueSpawnTimer = 9;
    this.damageTaken = 0;
    this.chainKills = 0;
    this._camBaseX = 0;
    this.victoryCelebTimer = 0;
    this.defeatCinematicTimer = 0;
    this._defeatTriggered = false;
    if (this.playerRig?.root) this.playerRig.root.visible = true;
    document.getElementById("ie-low-hp-vignette")?.classList.remove("active");
    this.victoryCelebFxCd = 0;
    this._victoryAnnounced = false;
    this._roadCoinsStartSpawned = 0;
    this._roadCoinsMidSpawned = 0;
    this._roadCoinCd = 1.4;
    this._victoryRunwaySpawned = false;
    this._clearBiomeLaneStrikes?.();
    this._laneStrikeCd = 7.5;
    if (this._v608CoinPool) { for (const cs of this._v608CoinPool) { cs.inUse = false; cs.mesh.visible = false; } }
    this.dronePulseCd = 3.2;
    this.droneTargetRef = null;
    this.droneRepairBeamTimer = 0;
    this.shieldSkillCd = 0;
    this.thermalAuraCd = 0;
    this.immortalAegisUsed = false;
    this._comboMaxAnnounced = 0;
    this.dmgBreakdown = { primary: 0, side: 0, drone: 0, special: 0 };
    if (this.overlayCtx) this.overlayCtx.clearRect(0, 0, this.width, this.height);
  }

  clearFrame() {
    this.stop();
    this._clearEntities();
    this.resize();
    this.renderer.setClearColor(0x060a14, 1);
    this.renderer.clear();
  }

  _setupPlayerFromState(playerState) {
    const eq = { ...(playerState?.equipped || {}) };
    const owned = playerState?.owned || {};
    if (!this.isPrologue && playerState?.activeTestDrive?.itemId && playerState?.activeTestDrive?.slot) {
      eq[playerState.activeTestDrive.slot] = playerState.activeTestDrive.itemId;
    }

    const car = IE_REGISTRY.getItemSafe(eq.car, 'car');
    const primary = IE_REGISTRY.getItemSafe(eq.primary, 'primary');
    const side = IE_REGISTRY.getItemSafe(eq.side, 'side');
    const armor = IE_REGISTRY.getItemSafe(eq.armor, 'armor');
    const drone = eq.drone ? IE_REGISTRY.getItemSafe(eq.drone, 'drone') : null;
    const commander = IE_REGISTRY.getCommanderSafe(eq.commander);
    const cmdOwned = playerState?.commanders?.[commander?.id] || { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } };
    const lv = (id) => this.skillNormalized ? 10 : Math.max(1, Number(owned[id]?.level || 1));

    this.loadout = {
      car, carLv: lv(car?.id),
      primary, primaryLv: lv(primary?.id),
      side, sideLv: lv(side?.id),
      armor, armorLv: lv(armor?.id),
      drone, droneLv: drone ? lv(drone.id) : 1,
      commander,
      cmdStrikeLv: Math.max(1, Number(cmdOwned.strikeLevel || 1)),
      cmdTree: { offense: 0, duration_range: 0, tactics: 0, ...(cmdOwned.tree || {}) },
      cosmetics: playerState?.cosmetics || {},
      cardBuffs: computeBonusCardStats(playerState?.bonusCards)
      };
    this.activeSynergies = computeActiveSynergies(this.loadout);
    this.chipBuffs = this.skillNormalized ? { ricochet: false, extraPierce: 0, bossArmorBonus: 0, critChanceBonus: 0, critMultBonus: 0, ocChargeMult: 1, ocCdMult: 1, chainBlastRadius: 0, chainBlastDmgRatio: 0, ultChargeRateMult: 1, ultDurMult: 1, magnetMult: 1, grazeTurboBonus: 0, droneRateMult: 1, droneInterceptMult: 1, maxHpMult: 1, shieldCdMult: 1 } : computeActiveChipBuffs();
    this.elementalSets = this.skillNormalized ? { active: [], stats: { dmgMult: 1, fireRateMult: 1, critBonus: 0, extraChain: 0, hpMult: 1, ocCdMult: 1, sovereignCount: 0, sovereignTier: 0, procSet: null } } : computeElementalSetBonuses(this.loadout);
    this._setHitCounter = 0;
    this.juggernautPulseCd = 0;
    this.armorProfile = getArmorProfile(this.loadout?.armor);
    this.droneRole = resolveDroneRole(this.loadout?.drone);

    const carHp = calcScaledPower(car?.stats?.baseHp || 120, this.loadout.carLv);
    const armHp = calcScaledPower(armor?.stats?.maxHp || 80, this.loadout.armorLv);
    const tacticsMult = 1 + (this.loadout.cmdTree.tactics || 0) * 0.08;
    const _c24 = getCards24Effects(Boolean(this.skillNormalized));
    this._cards24Fx = _c24;
    const cb = this.loadout.cardBuffs || { hpMult: 1, nitroMult: 1, dmgMult: 1, ultMult: 1, coinsMult: 1 };
    if (!this.skillNormalized && _c24.count > 0) {
      cb.hpMult = (cb.hpMult || 1) * (1 + (_c24.hpBonus || 0));
      cb.dmgMult = (cb.dmgMult || 1) * (1 + (_c24.dmgBonus || 0));
      cb.ultMult = (cb.ultMult || 1) * (1 + (_c24.ultDmgBonus || 0));
      cb.nitroMult = (cb.nitroMult || 1) * (1 + (_c24.nitroBonus || 0));
      cb.coinsMult = (cb.coinsMult || 1) * (1 + (_c24.coinsBonus || 0));
    }
    this.maxHp = Math.round((carHp + armHp) * tacticsMult * cb.hpMult * (this.chipBuffs?.maxHpMult || 1.0) * (this.elementalSets?.stats?.hpMult || 1.0));
    if (this.skillNormalized) { this.maxHp = 1250; this.loadout.cardBuffs = { hpMult: 1, nitroMult: 1, dmgMult: 1, ultMult: 1, coinsMult: 1 }; }
    this.hp = this.maxHp;
    this.openingShield = Math.round(this.maxHp * (commander?.passive?.openingShieldPct || 0));
    if (!this.isPrologue && !this.skillNormalized) { this.maxHp = Math.max(80, Math.round(this.maxHp * 0.78)); }
    this.hp = Math.min(this.hp, this.maxHp);
    this.hp = this.maxHp;
    this._maxAllowedHp = this.maxHp; /* v581_hp_balance_clamp */
    this._maxAllowedOpeningShield = this.openingShield;
    this.maxNitro = Math.round((car?.stats?.nitroCap || 100) * cb.nitroMult);
    this.nitro = Math.round(this.maxNitro * 0.5);

    const capLv = this.isPrologue ? 10 : (this.skillNormalized ? 5 : Number(playerState?.overchargeCapacitorLevel || 1));
    const rawOcSp = getOverchargeSpecs(capLv);
    const ocChM = this.chipBuffs?.ocChargeMult || 1.0;
    const ocCdM = (this.chipBuffs?.ocCdMult || 1.0) * (this.elementalSets?.stats?.ocCdMult || 1.0);
    this.overchargeSpecs = {
      ...rawOcSp,
      chargeSec: Number((rawOcSp.chargeSec * ocChM).toFixed(2)),
      autoFireSec: Number(((rawOcSp.chargeSec * ocChM) + Math.max(0.45, (rawOcSp.autoFireSec - rawOcSp.chargeSec) || 1.0)).toFixed(2)),
      cooldownSec: Number((rawOcSp.cooldownSec * ocCdM).toFixed(2))
    };
    this.overchargeMaxUses = this.overchargeSpecs.maxUses;
    this.overchargeUsesLeft = this.overchargeMaxUses;
    // Lazy-preload ONLY the equipped car's unique 512x512 Overcharge texture before stage begins!
    preloadOverchargeSprite(getCarOverchargeProfile(car).ocKey);

    this.playerRig = buildPlayerRig3D(this.loadout, this.quality.pointLights);
    this.playerRig.root.scale.setScalar(0.84); // v4.7.1: 16% sleeker combat scale for wider road maneuvering!
    this.entityGroup.add(this.playerRig.root);
    this.px = 0; this.targetPx = 0; this.pz = 14.5; // Starts behind camera for Roll-In!
    this.pvx = 0; this.bankAngle = 0; this.recoilZ = 0;
    this.playerRig.root.position.set(0, 0, this.pz);
    // v5.4.0 Capture chapter base lighting/fog for Dynamic Boss Atmosphere & emit active Set Synergy toast!
    this._captureBaseAtmosphere?.();
    if (!this.isPrologue && !this.skillNormalized && this.elementalSets?.active?.length) {
      const topSet = this.elementalSets.active[0];
      const isEn = document.documentElement.lang === 'en';
      const lbl = `${topSet.icon} ${isEn ? topSet.nameEn : topSet.nameAr} (${topSet.count}/${topSet.maxCount || 4})`;
      setTimeout(() => {
        if (this.running) this._addFloat3D?.(0, 2.7, this.pz - 2.6, lbl, topSet.color || '#facc15', false);
      }, 900);
    }
  }

  /**
   * 25-Second AAA Prologue Hook (Decision 39):
   * Player drives Legendary Car #06 + Legendary Weapons + Drone + Commander Omega!
   */
  getCameraMode() {
    if (this._camMode == null) {
      try { this._camMode = Math.max(0, Math.min(2, Number(localStorage.getItem('ie_cam_mode_v1') || 0))); }
      catch { this._camMode = 0; }
    }
    return this._camMode;
  }

  setCameraMode(mode) {
    const m = ((Number(mode) || 0) % 3 + 3) % 3;
    this._camMode = m;
    try { localStorage.setItem('ie_cam_mode_v1', String(m)); } catch {}
    try { window.dispatchEvent(new CustomEvent('ie:cam-mode-changed', { detail: { mode: m } })); } catch {}
    return m;
      this.vfx?.setCameraMode?.(m, this.pz);
  }

  cycleCameraMode() {
    return this.setCameraMode((this.getCameraMode() + 1) % 3);
  }

  _applyCameraView(bCam, shakeX, shakeY, shakeZ) {
    const mode = this.getCameraMode();
    const px = Number.isFinite(this.px) ? this.px : 0;
    const pz = Number.isFinite(this.pz) ? this.pz : 8.5;
    let tx, ty, tz, lx, ly, lz, targetFov, targetFar;
    if (mode === 1) {
      // Low-Tilt Chase (مطاردة مائلة)
      tx = px * 0.72;
      ty = 9.4 + bCam * 1.4;
      tz = pz + 11.4 + bCam * 1.8;
      lx = px * 0.45;
      ly = 1.45;
      lz = pz - 22.0 - bCam * 1.6;
      targetFov = 56;
      targetFar = 290;
    } else if (mode === 2) {
      // Action Hood FPV (شخص أول قتالي فوق مقدمة المركبة)
      tx = px * 0.96;
      ty = 3.25;
      tz = pz + 2.3;
      lx = px * 0.84;
      ly = 1.65;
      lz = pz - 36.0;
      targetFov = 68;
      targetFar = 340;
    } else {
      // Classic Tactical (تكتيكي افتراضي)
      tx = this._camBaseX;
      ty = 18.2 + bCam * 2.6;
      tz = 22.8 + bCam * 3.6;
      lx = this._camBaseX * 0.72;
      ly = 0.4;
      lz = -7.5 - bCam * 1.8;
      targetFov = 47;
      targetFar = 220;
    }

    if (!this._camCur) {
      this._camCur = { x: tx, y: ty, z: tz, lx, ly, lz, fov: targetFov };
    }
    const alpha = 0.14;
    const c = this._camCur;
    c.x += (tx - c.x) * alpha;
    c.y += (ty - c.y) * alpha;
    c.z += (tz - c.z) * alpha;
    c.lx += (lx - c.lx) * alpha;
    c.ly += (ly - c.ly) * alpha;
    c.lz += (lz - c.lz) * alpha;
    c.fov += (targetFov - c.fov) * alpha;

    const shakeScale = mode === 2 ? 0.45 : (mode === 1 ? 0.72 : 1.0);
    this.camera.position.set(c.x + shakeX * shakeScale, c.y + shakeY * shakeScale, c.z + shakeZ * shakeScale);
    this.camera.lookAt(c.lx, c.ly, c.lz);
    if (Math.abs(this.camera.fov - c.fov) > 0.08 || Math.abs(this.camera.far - targetFar) > 5) {
      this.camera.fov = c.fov;
      this.camera.far = targetFar;
      this.camera.updateProjectionMatrix();
    }
  }

  preloadPrologueShowcase() {
    const urls = ["assets/models/bosses/boss_03_laser_crawler.glb", "assets/models/cars/car_leg_06.glb", "assets/models/drones/drn_leg_06.glb", "assets/models/weapons/wpn_pri_leg_06.glb", "assets/models/weapons/wpn_side_leg_06.glb"];
    for (const u of urls) {
      try { this.models?.load?.(u)?.catch?.(() => {}); } catch {}
      try { fetch(u).catch(() => {}); } catch {}
    }
  }

  async startPrologue() {
    // v5.5.1 P0 Fix: Mark prologue active BEFORE any await so Skip button works instantly!
    this.isPrologue = true;
    this._prologueAborted = false;
    this._prologueEnding = false;

    try {
      await Promise.race([
        Promise.all([
          assets.loadAnchors().catch(() => {}),
          modelLoader.preloadLoadout(
            { car: 'car_leg_06', primary: 'wpn_pri_leg_06', side: 'wpn_side_leg_06', drone: 'drn_leg_06' },
            'boss_03_laser_crawler'
          ).catch(() => {})
        ]),
        new Promise((resolve) => setTimeout(resolve, 1600))
      ]);
    } catch {}

    // If user tapped Skip during the brief preload window, abort cleanly without starting render loop
    if (this._prologueAborted || !this.isPrologue) return;

    try {
      this._clearEntities();
      this.resize();

      this.prologueTimer = 72.0;
      this.prologueUltPrompted = false;
      this.stage = 0;
      this.chapterCfg = { chapter: 0, hpScale: 3.0, targetMeters: 1650 };

      const demoState = {
        instantCharges: 0,
        equipped: {
          car: 'car_leg_06',
          primary: 'wpn_pri_leg_06',
          side: 'wpn_side_leg_06',
          armor: 'arm_leg_06',
          drone: 'drn_leg_06',
          commander: 'cmd_07_omega'
        },
        owned: {
          car_leg_06: { level: 12 }, wpn_pri_leg_06: { level: 12 },
          wpn_side_leg_06: { level: 12 }, arm_leg_06: { level: 12 }, drn_leg_06: { level: 12 }
        },
        commanders: { cmd_07_omega: { strikeLevel: 20, tree: { offense: 2, duration_range: 2, tactics: 0 } } }
      };

      try { this.road.applyChapterTheme(0, { sun: this.sunLight, hemi: this.hemiLight, rim: this.rimLight }, this.quality.propDensity); this.vfx?.setBiomeEnemyPalette?.(this.chapterCfg?.chapter || ((0) + 1), this.road?.activeSceneryType || this.chapterCfg?.sceneryType || '');
    this.road?.setFpvOverheadClear?.(this.cameraMode === 2); this.vfx?.setCameraMode?.(this.cameraMode, this.pz); } catch {}
      try { applyBiomeEnvMap(this.renderer, this.scene, 0); } catch {}
      try { this.postFx?.setBiomeTint(resolveBiomeEnvKey(0)); this.weather?.setBiome(resolveBiomeEnvKey(0)); } catch {}
      try { this._syncHeadlightBeamsForChapter(0); } catch {}
      this._setupPlayerFromState(demoState);
      this.maxHp = Math.max(this.maxHp, 3600);
    /* v575_skill_balance */
    /* moved to _setupPlayerFromState */ this.hp = this.maxHp; this._maxAllowedHp = this.maxHp;
      try { this._syncHeadlightBeamsForChapter(this.chapterCfg?.chapter || 1); } catch {}

      this.meters = 0; this.targetMeters = 2200;
      this.roadCoins = 0; this.nearMissCoins = 0; this.kills = 0;
      this.bossId = 'boss_03_laser_crawler';
      this.bossWarningFired = false; this.bossSpawned = false; this.bossDefeated = false;
      this.introTimer = 0.8; this.finisherTimer = 0;
      this.ultCastCount = 0; this.ultRequiredSec = 11.0; this.ultChargeSec = 0; this.ultReady = false; this.prologueBossElapsed = 0;
      this.spawnTimer = 0.4; this.waveCount = 0;

      if (this._prologueAborted || !this.isPrologue) return;
      this.running = true; this.paused = false;
      audio.startCombatMusic(false);
      this.lastTs = performance.now();
      this._emitHud();
      bus.emit('comms:show', { commander: this.loadout.commander, text: t('prologueIntroMsg') });
      this._tick(this.lastTs);
    } catch (err) {
      console.error('[Prologue] fatal init fallback:', err);
      this.skipPrologue();
    }
  }

  skipPrologue() {
    if (this._prologueEnding) return;
    this._prologueEnding = true;
    this._prologueAborted = true;
    this.isPrologue = false;
    try { this.stop(); } catch {}
    try { this.onPrologueEnd?.({ skipped: true }); } catch {}
    setTimeout(() => { this._prologueEnding = false; }, 450);
  }

  async startStage(stageNum, playerState, runId = '', difficulty = 'normal') {
    /* v575_prologue_freeze_fix */
    this.paused = false;
    this.finisherTimer = 0;
    if (this.cmdTransform) { this.cmdTransform.active = false; this.cmdTransform.timer = 0; }
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this._miniBossSpawned = false;
    if (this._rafId) { try { cancelAnimationFrame(this._rafId); } catch (_) {} this._rafId = 0; }

    this.isPrologue = false;
    this.skillNormalized = false;
    this.runMode = 'campaign';
    this.difficulty = (difficulty === 'heroic' || difficulty === 'nightmare') ? difficulty : 'normal';
    this.diffCfg = getDifficultyConfig(this.difficulty);
    this._lastWaveId = '';
    this.raidBossId = null;
    this.stage = Math.max(1, Math.min(IE_REGISTRY.getMaxCampaignStage(), Number(stageNum) || 1));
    const chapterNum = Math.ceil(this.stage / STAGES_PER_CHAPTER);
    this.chapterCfg = IE_REGISTRY.getChapterSafe(chapterNum);
    const subStage = ((this.stage - 1) % STAGES_PER_CHAPTER) + 1;
    const isFinalBossSub = subStage === STAGES_PER_CHAPTER;
    this.isConvoyStage = subStage === 4;
    const preBossId = isFinalBossSub ? this.chapterCfg.bossId : null;
    const eqPre = { ...(playerState?.equipped || {}) };
    if (playerState?.activeTestDrive?.itemId && playerState?.activeTestDrive?.slot) {
      eqPre[playerState.activeTestDrive.slot] = playerState.activeTestDrive.itemId;
    }
    try { await preloadEnemyAndCombatGlbs([eqPre.commander]); } catch (_) {}
    /* v552_safe_start */ try { await Promise.race([Promise.all([assets.loadAnchors(), Promise.all([modelLoader.preloadLoadout(eqPre, preBossId), modelLoader.preload('pickups', 'pk_magnet').catch(() => {}), modelLoader.preload('pickups', 'pk_nitro').catch(() => {}), modelLoader.preload('pickups', 'pk_crate').catch(() => {})]), this.road.preloadChapterAssets(chapterNum)]), new Promise((r) => setTimeout(r, 2600))]); } catch (preErr) { console.warn('[Game3D] preload fallback:', preErr); }
    this._clearEntities();
    this.resize();

    try { this.road.applyChapterTheme(chapterNum, { sun: this.sunLight, hemi: this.hemiLight, rim: this.rimLight }, this.quality.propDensity); this.vfx?.setBiomeEnemyPalette?.(this.chapterCfg?.chapter || ((chapterNum) + 1), this.road?.activeSceneryType || this.chapterCfg?.sceneryType || '');
    this.road?.setFpvOverheadClear?.(this.cameraMode === 2); this.vfx?.setCameraMode?.(this.cameraMode, this.pz); } catch {}
    try { applyBiomeEnvMap(this.renderer, this.scene, chapterNum); } catch {}
    try { this.postFx?.setBiomeTint(resolveBiomeEnvKey(chapterNum)); } catch {} this.weather?.setBiome(resolveBiomeEnvKey(chapterNum));
    this._syncHeadlightBeamsForChapter(chapterNum);
    this._setupPlayerFromState(playerState);
    try { preloadSpecificGlbKeys([this.loadout?.commander?.id, this.loadout?.car?.overchargeKey, this.loadout?.primary?.projSprite, this.loadout?.side?.projSprite, this.loadout?.drone?.projSprite]); } catch (_) {}
    this._syncHeadlightBeamsForChapter(this.chapterCfg?.chapter || 1);

    this.meters = 0;
    const isBossStage = subStage === STAGES_PER_CHAPTER;
    const baseMeters = this.chapterCfg.targetMeters || 3750;
    this.targetMeters = Math.round(isBossStage ? baseMeters * 0.66 : baseMeters * (0.58 + subStage * 0.022));

    this.roadCoins = 0; this.nearMissCoins = 0; this.kills = 0;
    this.bossWarningFired = false; this.bossSpawned = false; this.bossDefeated = false;
    this.magnetTimer = 0; this.shakeMs = 0; this.hitStopMs = 0;
    this.combo = 0; this.comboTimer = 0;
    this.comboCommsFired = false; this.ultCommsFired = false;
    this.introTimer = 0.98;
    try { this.evoRunFlashTimer = localStorage.getItem('ie_pending_evo_flash') === '1' ? 0.60 : 0; if (this.evoRunFlashTimer > 0) localStorage.removeItem('ie_pending_evo_flash'); } catch { this.evoRunFlashTimer = 0; } this.finisherTimer = 0;
    this.runId = runId; this.revivedOnce = false;
    this.availableInstantCharges = Math.max(0, Number(playerState?.instantCharges || 0));
    this.usedInstantCharges = 0;

    this.priCd = 0; this.sideCd = 0.35; this.droneCd = 0.5; this.barrelToggle = 0; this.laserTickCd = 0;
    this.ultCastCount = 0; this.ultRequiredSec = getUltCooldownForCast(0);
    this.ultChargeSec = 0; this.ultReady = false;
    this.spawnTimer = 0.6; this.waveCount = 0;

    this.bossId = subStage === STAGES_PER_CHAPTER ? this.chapterCfg.bossId : null;

    this.running = true; this.paused = false;
    audio.startCombatMusic(false);
    audio.startEngine(this.loadout?.car?.tier || 'std');
    if (this.loadout?.commander) audio.speakCommander(this.loadout.commander, 'start');
    this.lastTs = performance.now();
    this.hitIframes = 0;
    this._render();
    this._emitHud();
    bus.emit('run:start', { stage: this.stage, chapter: chapterNum, hasBoss: Boolean(this.bossId) });
    this._tick(this.lastTs);
  }

  async startEndless(playerState, runId = '', skillMode = false) {
    /* v581_freeze_fix */
    this.paused = false;
    this.finisherTimer = 0;
    if (this.cmdTransform) { this.cmdTransform.active = false; this.cmdTransform.timer = 0; }
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this._miniBossSpawned = false;
    this.bossSpawned = false;
    this.bossDefeated = false;
    if (this._rafId) { try { cancelAnimationFrame(this._rafId); } catch (_) {} this._rafId = 0; }

    this.isPrologue = false;
    this.skillNormalized = Boolean(skillMode);
    this.runMode = 'endless'; this.difficulty = 'normal'; this.diffCfg = getDifficultyConfig('normal'); this._lastWaveId = '';
    this.raidBossId = null;
    this.stage = 1;
    this.endlessBiomeIdx = 1;
    this.nextEndlessBiomeAt = ENDLESS_CONFIG.biomeStepMeters;
    this.nextEndlessBossAt = ENDLESS_CONFIG.bossStepMeters;
    this.endlessBossKills = 0;
    this.chapterCfg = { ...IE_REGISTRY.getChapterSafe(1), hpScale: 1.25 };
    this.isConvoyStage = false;

    const eqPre = { ...(playerState?.equipped || {}) };
    if (playerState?.activeTestDrive?.itemId && playerState?.activeTestDrive?.slot) {
      eqPre[playerState.activeTestDrive.slot] = playerState.activeTestDrive.itemId;
    }
    try { await preloadEnemyAndCombatGlbs([eqPre.commander]); } catch (_) {}
    /* v552_safe_start */ try { await Promise.race([Promise.all([assets.loadAnchors(), modelLoader.preloadLoadout(eqPre, null), this.road.preloadChapterAssets(1)]), new Promise((r) => setTimeout(r, 2200))]); } catch (preErr) { console.warn('[Game3D] preload fallback:', preErr); }
    this._clearEntities();
    this.resize();

    try { this.road.applyChapterTheme(1, { sun: this.sunLight, hemi: this.hemiLight, rim: this.rimLight }, this.quality.propDensity); this.vfx?.setBiomeEnemyPalette?.(this.chapterCfg?.chapter || ((1) + 1), this.road?.activeSceneryType || this.chapterCfg?.sceneryType || '');
    this.road?.setFpvOverheadClear?.(this.cameraMode === 2); this.vfx?.setCameraMode?.(this.cameraMode, this.pz); } catch {}
    if (this.rimLight) this.rimLight.intensity = Math.max(1.85, this.rimLight.intensity || 0);
    try { applyBiomeEnvMap(this.renderer, this.scene, 1); } catch {}
    try { this.postFx?.setBiomeTint(resolveBiomeEnvKey(1)); } catch {} this.weather?.setBiome(resolveBiomeEnvKey(1));
    this._syncHeadlightBeamsForChapter(1);
    this._setupPlayerFromState(playerState);
    try { preloadSpecificGlbKeys([this.loadout?.commander?.id, this.loadout?.car?.overchargeKey, this.loadout?.primary?.projSprite, this.loadout?.side?.projSprite, this.loadout?.drone?.projSprite]); } catch (_) {}
    this._syncHeadlightBeamsForChapter(this.chapterCfg?.chapter || 1);

    this.meters = 0;
    this.targetMeters = 9999999;
    this.roadCoins = 0; this.nearMissCoins = 0; this.kills = 0;
    this.bossWarningFired = false; this.bossSpawned = false; this.bossDefeated = false;
    this.bossId = null;
    this.magnetTimer = 0; this.shakeMs = 0; this.hitStopMs = 0;
    this.combo = 0; this.comboTimer = 0;
    this.comboCommsFired = false; this.ultCommsFired = false;
    this.introTimer = 0.98; this.finisherTimer = 0;
    this.runId = runId; this.revivedOnce = false;
    this.availableInstantCharges = Math.max(0, Number(playerState?.instantCharges || 0));
    this.usedInstantCharges = 0;
    this.priCd = 0; this.sideCd = 0.35; this.droneCd = 0.5; this.barrelToggle = 0; this.laserTickCd = 0;
    this.ultCastCount = 0; this.ultRequiredSec = getUltCooldownForCast(0);
    this.ultChargeSec = 0; this.ultReady = false;
    this.spawnTimer = 0.55; this.waveCount = 0;

    this.running = true; this.paused = false;
    audio.startCombatMusic(false);
    audio.startEngine(this.loadout?.car?.tier || 'std');
    if (this.loadout?.commander) audio.speakCommander(this.loadout.commander, 'start');
    this.lastTs = performance.now();
    this.hitIframes = 0;
    this._render();
    this._emitHud();
    bus.emit('run:start', { mode: 'endless', stage: 0, chapter: 1, hasBoss: true });
    this._tick(this.lastTs);
  }

  async startSkillLeague(playerState, runId = '') {
    /* v581_freeze_fix */
    this.paused = false;
    this.finisherTimer = 0;
    if (this.cmdTransform) { this.cmdTransform.active = false; this.cmdTransform.timer = 0; }
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this._miniBossSpawned = false;
    this.bossSpawned = false;
    this.bossDefeated = false;
    if (this._rafId) { try { cancelAnimationFrame(this._rafId); } catch (_) {} this._rafId = 0; }

    await this.startEndless(playerState, runId, true);
    this.runMode = 'skill_league';
    const isAr = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
    this._addFloat3D(0, 3.3, -8, isAr ? '\u2696 \u0628\u0637\u0648\u0644\u0629 \u0627\u0644\u0645\u0647\u0627\u0631\u0629 \u0627\u0644\u0639\u0627\u062f\u0644\u0629 (CP \u0645\u0648\u062d\u0651\u062f)' : '\u2696 FAIR-PLAY SKILL LEAGUE', '#facc15', true);
  }

  async startRaidBoss(raidBossId, playerState, runId = '') {
    /* v581_freeze_fix */
    this.paused = false;
    this.finisherTimer = 0;
    if (this.cmdTransform) { this.cmdTransform.active = false; this.cmdTransform.timer = 0; }
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this._miniBossSpawned = false;
    this.bossSpawned = false;
    this.bossDefeated = false;
    if (this._rafId) { try { cancelAnimationFrame(this._rafId); } catch (_) {} this._rafId = 0; }

    const rbCfg = RAID_BOSS_MAP.get(raidBossId) || RAID_BOSS_MAP.get('raid_boss_01_ignis');
    try { await preloadEnemyAndCombatGlbs([playerState?.equipped?.commander]); } catch (_) {}
    this.isPrologue = false;
    this.skillNormalized = false;
    this.runMode = 'raid'; this.difficulty = 'normal'; this.diffCfg = getDifficultyConfig('normal'); this._lastWaveId = '';
    this.raidBossId = rbCfg.id;
    this.stage = Math.max(1, rbCfg.tier * 7);
    const arenaCh = rbCfg.arenaChapter || 14;
    // v6.0.2: Proper Raid Boss durability so Raid #1 (Ignis) requires real upgrades instead of Lv.1 CP 605!
    this.chapterCfg = { ...IE_REGISTRY.getChapterSafe(arenaCh), chapter: arenaCh, hpScale: 1.75 + (rbCfg.tier - 1) * 0.95, bossId: rbCfg.id };
    this.isConvoyStage = false;

    const eqPre = { ...(playerState?.equipped || {}) };
    if (playerState?.activeTestDrive?.itemId && playerState?.activeTestDrive?.slot) {
      eqPre[playerState.activeTestDrive.slot] = playerState.activeTestDrive.itemId;
    }
    await Promise.race([Promise.all([assets.loadAnchors(), modelLoader.preloadLoadout(eqPre, rbCfg.id), this.road.preloadChapterAssets(arenaCh)]), new Promise((r) => setTimeout(r, 2800))]);
    this._clearEntities();
    this.resize();

    this.road.applyChapterTheme(arenaCh, { sun: this.sunLight, hemi: this.hemiLight, rim: this.rimLight }, this.quality.propDensity); this.vfx?.setBiomeEnemyPalette?.(this.chapterCfg?.chapter || ((arenaCh) + 1), this.road?.activeSceneryType || this.chapterCfg?.sceneryType || '');
    this.road?.setFpvOverheadClear?.(this.cameraMode === 2); this.vfx?.setCameraMode?.(this.cameraMode, this.pz);
    applyBiomeEnvMap(this.renderer, this.scene, arenaCh);
    this.postFx?.setBiomeTint(resolveBiomeEnvKey(arenaCh)); this.weather?.setBiome(resolveBiomeEnvKey(arenaCh));
    this._syncHeadlightBeamsForChapter(arenaCh);
    this._setupPlayerFromState(playerState);
    try { preloadSpecificGlbKeys([this.loadout?.commander?.id, this.loadout?.car?.overchargeKey, this.loadout?.primary?.projSprite, this.loadout?.side?.projSprite, this.loadout?.drone?.projSprite]); } catch (_) {}
    this._syncHeadlightBeamsForChapter(this.chapterCfg?.chapter || 1);

    this.meters = 0;
    this.targetMeters = 620; // Brief 4.5s dramatic approach before Raid Boss enters!
    this.roadCoins = 0; this.nearMissCoins = 0; this.kills = 0;
    this.bossId = rbCfg.id;
    this.bossWarningFired = false; this.bossSpawned = false; this.bossDefeated = false;
    this.magnetTimer = 0; this.shakeMs = 0; this.hitStopMs = 0;
    this.combo = 0; this.comboTimer = 0;
    this.comboCommsFired = false; this.ultCommsFired = false;
    this.introTimer = 0.98; this.finisherTimer = 0;
    this.runId = runId; this.revivedOnce = false;
    this.availableInstantCharges = Math.max(0, Number(playerState?.instantCharges || 0));
    this.usedInstantCharges = 0;
    this.priCd = 0; this.sideCd = 0.35; this.droneCd = 0.5; this.barrelToggle = 0; this.laserTickCd = 0;
    this.ultCastCount = 0; this.ultRequiredSec = getUltCooldownForCast(0);
    this.ultChargeSec = 0; this.ultReady = false;
    this.spawnTimer = 0.65; this.waveCount = 0;

    this.running = true; this.paused = false;
    audio.startCombatMusic(false);
    audio.startEngine(this.loadout?.car?.tier || 'std');
    if (this.loadout?.commander) audio.speakCommander(this.loadout.commander, 'start');
    this.lastTs = performance.now();
    this.hitIframes = 0;
    this._render();
    this._emitHud();
    bus.emit('run:start', { mode: 'raid', raidBossId: rbCfg.id, stage: rbCfg.tier, chapter: arenaCh, hasBoss: true });
    this._tick(this.lastTs);
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
    if (this.paused) { audio.stopCombatMusic(); audio.stopVoice(); }
    else if (this.running) { audio.startCombatMusic(Boolean(this.boss?.active)); audio.startEngine(this.loadout?.car?.tier || 'std'); this.lastTs = performance.now(); }
  }

  stop() {
    this.running = false; this.paused = false;
    this.steerPointerId = null; this.pointerActive = false;
    audio.stopCombatMusic();
    audio.stopVoice();
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  
  _triggerSoftHitStop(durationMs = 42) {
    if (this.hitStopCooldownMs > 0) return;
    this.hitStopMs = Math.max(this.hitStopMs, durationMs);
    this.hitStopCooldownMs = 350;
  }

  _triggerDirectionalShake(ms = 180, dirX = 0, dirZ = 0.6, strength = 1.0) {
    this.shakeMs = Math.max(this.shakeMs, ms);
    this.shakeDirX = dirX;
    this.shakeDirZ = dirZ;
    this.shakeStrength = Math.max(0.4, Math.min(2.0, strength));
    haptics.directionalImpact?.(dirX, strength);
  }

  _registerGraze(gx, gz, coinReward = 1) {
    if (this.introTimer > 0 || this.finisherTimer > 0) return;
    this.grazeCount += 1;
    this.grazeTimer = 5.2;
    const tiers = [1,1.2,1.5,2,2.5];
    const thres = [0,4,10,18,28];
    let nextTier = 0;
    for (let i = thres.length - 1; i >= 0; i--) {
      if (this.grazeCount >= thres[i]) { nextTier = i; break; }
    }
    const leveledUp = nextTier > this.grazeFeverTier;
    this.grazeFeverTier = nextTier;
    this.grazeFeverMult = tiers[nextTier] || 1.0;
    if (coinReward > 0 && Math.random() < 0.35) this._addBonusCoinsCapped(1);
    if (this.chipBuffs?.grazeTurboBonus > 0) this.nitro = Math.min(this.maxNitro, this.nitro + this.chipBuffs.grazeTurboBonus);
    const sideSign = gx >= this.px ? 1 : -1;
    this.vfx.spawnGrazeFlash?.(this.px, this.pz, sideSign, nextTier >= 3 ? 0xfacc15 : 0x38bdf8);
    audio.playGrazeTick?.(nextTier);
    haptics.light();
    if (leveledUp && nextTier > 0) {
      const isAr = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
      const lbl = isAr
        ? ('\u26a1 \u062d\u0645\u0651\u0649 \u0627\u0644\u0645\u0646\u0627\u0648\u0631\u0629 x' + this.grazeFeverMult.toFixed(1) + '!')
        : ('\u26a1 GRAZE FEVER x' + this.grazeFeverMult.toFixed(1) + '!');
      this._addFloat3D(this.px, 2.3, this.pz - 0.8, lbl, nextTier >= 3 ? '#facc15' : '#38bdf8', true);
    }
  }

  _decayGrazeOnHit() {
    if (this.grazeFeverTier <= 0 && this.grazeCount <= 0) return;
    const tiers = [1,1.2,1.5,2,2.5];
    const thres = [0,4,10,18,28];
    this.grazeFeverTier = Math.max(0, this.grazeFeverTier - 2);
    this.grazeFeverMult = tiers[this.grazeFeverTier] || 1.0;
    this.grazeCount = thres[this.grazeFeverTier] || 0;
  }

  
  _syncHeadlightBeamsForChapter(chNum = 1) {
    if (!this.playerRig?.root) return;
    const ch = Math.max(0, Math.floor(Number(chNum) || 1));
    const isDaylight = ch === 1 || ch === 2 || ch === 5 || ch === 7 || ch === 9 || ch === 12 || ch === 19 || ch === 24;
    this.playerRig.root.traverse((obj) => {
      if (obj.name === 'ie_headlight_beam') {
        obj.visible = !isDaylight;
        if (obj.material && 'opacity' in obj.material) {
          obj.material.opacity = isDaylight ? 0.0 : 0.16;
        }
      }
    });
  }

  triggerNitro() {
    if (this.running && !this.paused && this.introTimer <= 0 && this.nitro >= 25 && !this.nitroActive) {
      this.nitroActive = true;
      audio.playNitro();
      haptics.medium();
      return true;
    }
    return false;
  }

  triggerUltimate() {
    if (!this.running || this.paused || !this.ultReady || !this.loadout?.commander) return false;
    const cmd = this.loadout.commander;
    this.ultReady = false;
    this.ultCastCount += 1;
    this.ultRequiredSec = this.isPrologue ? 12 : getUltCooldownForCast(this.ultCastCount);
    this.ultChargeSec = 0;
    this.ultCommsFired = false;

    // Cancel any lift-charge cleanly when activating Ultimate Transformation
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    /* v581_ult_3d_call */
    try {
      const _uId = cmd?.ultimateType || cmd?.ult?.type || cmd?.ult?.id || cmd?.ultType || cmd?.ultimate?.type || cmd?.id || 'orbital_missiles';
      const _uColStr = cmd?.color || cmd?.ult?.color || '#facc15';
      const _uCol = typeof _uColStr === 'number' ? _uColStr : parseInt(String(_uColStr).replace('#', ''), 16) || 0xfacc15;
      const _px = (this.player?.position?.x ?? this.playerX ?? 0);
      const _pz = (this.player?.position?.z ?? this.playerZ ?? -4);
      this.vfx?.spawnUltimateEffect3D?.(_uId, _px, _pz, _uCol, 2.4);
    } catch (_) {}

    audio.playUltimate(cmd.ultimateType);
    audio.speakCommander(cmd);
    haptics.heavy();
    this._triggerDirectionalShake(360, 0, 1.0, 1.65);
    this.ultSlowMoTimer = 0.45;

    const accentHex = parseInt((cmd.accentColor || '#facc15').replace('#', ''), 16);
    const priDmg = calcScaledPower(this.loadout.primary?.stats?.damage || 16, this.loadout.primaryLv);
    const dmgScale = Math.max(1, priDmg / 16);
    const offenseMult = 1 + (this.loadout.cmdTree.offense || 0) * 0.10 + (this.loadout.cmdStrikeLv - 1) * 0.04;
    const totalDmg = Math.round((cmd.ultimateBaseDamage || 240) * dmgScale * offenseMult * (cmd.passive?.ultDmgMult || 1) * (this.loadout?.cardBuffs?.ultMult || 1));
    if (this.dmgBreakdown) this.dmgBreakdown.special = (this.dmgBreakdown.special || 0) + totalDmg;

    // Decisions 13 & 14: 4-Second Extended Cinematic Transformation Mode (Kronos passive extends +20%!)
    const durMult = (cmd.passive?.ultDurationMult || 1.0) * (1 + (this.loadout.cmdTree.duration_range || 0) * 0.08) * (this.chipBuffs?.ultDurMult || 1.0);
    const transformDur = Number((4.0 * durMult).toFixed(2));

    this.cmdTransform = {
      active: true,
      type: cmd.ultimateType,
      cmd,
      colorHex: accentHex,
      timer: transformDur,
      maxTimer: transformDur,
      tickCd: 0.05,
      totalDmg,
      perTickDmg: Math.round(totalDmg * 0.24)
    };

    // Immediate activation perks per Commander
    if (cmd.ultimateType === 'emp_dome') {
      this.empDomeTimer = transformDur;
      this.nitro = Math.min(this.maxNitro, this.nitro + 30);
      for (const p of this.vfx.projectiles) if (!p.friendly) { p.active = false; p.mesh.visible = false; }
    } else if (cmd.ultimateType === 'time_dilation') {
      this.timeDilationTimer = transformDur;
      for (const p of this.vfx.projectiles) if (!p.friendly) { p.active = false; p.mesh.visible = false; }
    } else if (cmd.ultimateType === 'supernova_hole') {
      for (const p of this.vfx.projectiles) if (!p.friendly) { p.active = false; p.mesh.visible = false; }
    }

    this.vfx.setTransformVisual(cmd.ultimateType, true, this.px, this.pz, accentHex);
    this._addFloat3D(this.px, 2.3, this.pz - 1.2, `⚡ ${localizeName(cmd).split('-')[0].trim()}!`, cmd.accentColor || '#facc15', false);
    return true;
  }

  _updateCmdTransform(dt) {
    const tr = this.cmdTransform;
    if (!tr || !tr.active) return;

    tr.timer -= dt;
    this.vfx.setTransformVisual(tr.type, true, this.px, this.pz, tr.colorHex);

    // Continuous per-frame physics effects
    if (tr.type === 'emp_dome') {
      // Reflect enemy bullets northward as friendly cyan bolts + ram-destroy enemies!
      for (const p of this.vfx.projectiles) {
        if (!p.active || p.friendly) continue;
        if (Math.hypot(p.x - this.px, p.z - this.pz) < 3.4) {
          p.active = false; p.mesh.visible = false;
          this.vfx.spawnFriendlyBolt({ evoMajor: getEvolutionTier(this.loadout?.droneLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.droneLv || 1).subTier,
            x: p.x, y: p.y, z: p.z, vx: (p.x - this.px) * 4, vz: -70,
            damage: Math.max(40, tr.perTickDmg * 0.8), colorHex: 0x38bdf8, kind: 'drone',
            spriteKey: 'p3d_05_volt_arc', scale: 1.05
          });
          audio.playDroneShot?.(this.loadout?.drone?.id, getWeaponProfile(this.loadout?.drone)?.fam || this.loadout?.drone?.vfxFamily || '');
          this.vfx.spawnSparks(p.x, 1.0, p.z, 0x38bdf8, 3);
        }
      }
      for (const e of this.enemies) {
        if (!e.active || e.civilian || e.rescue || e.airborne) continue;
        if (Math.hypot(e.x - this.px, e.z - this.pz) < 3.3) {
          e.hp = 0;
          this._killEnemy(e, true);
        }
      }
    } else if (tr.type === 'supernova_hole') {
      // Pull enemies & bullets into the Black Hole at (0, -14.5)!
      const hx = 0, hz = -14.5;
      for (const p of this.vfx.projectiles) {
        if (!p.active || p.friendly) continue;
        p.x += (hx - p.x) * Math.min(1, 7 * dt);
        p.z += (hz - p.z) * Math.min(1, 7 * dt);
        if (Math.hypot(p.x - hx, p.z - hz) < 2.2) { p.active = false; p.mesh.visible = false; }
      }
      for (const e of this.enemies) {
        if (!e.active || e.civilian || e.rescue) continue;
        e.x += (hx - e.x) * Math.min(1, 3.8 * dt);
        e.z += (hz - e.z) * Math.min(1, 3.8 * dt);
      }
    }

    // Periodic damage ticks during the 4-second transformation
    tr.tickCd -= dt;
    if (tr.tickCd <= 0) {
      if (tr.type === 'orbital_missiles') {
        tr.tickCd = 0.42;
        const cand = [];
        for (const e of this.enemies) {
          if (e.active && !e.civilian && !e.rescue) cand.push({ x: e.x, z: e.z, ref: e });
        }
        const t1 = cand.length ? cand[Math.floor(Math.random() * cand.length)] : null;
        const tx = this.boss?.active ? (this.boss.x + (Math.random() - 0.5) * 3.8) : (t1 ? t1.x : (this.px + (Math.random() - 0.5) * 3.6));
        const tz = this.boss?.active ? (this.boss.z + (Math.random() - 0.5) * 1.6) : (t1 ? t1.z : (-12 - Math.random() * 18));
        this.vfx.spawnSingleOrbitalMissile(tx, tz, (ix, iz) => {
          this.road.addScorchMark(ix, iz, 3.0);
          audio.playExplosion(false);
          haptics.medium();
          this.shakeMs = Math.max(this.shakeMs, 150);
          for (const e of this.enemies) {
            if (!e.active || e.civilian || e.rescue) continue;
            if (Math.hypot(e.x - ix, e.z - iz) < 4.5) {
              e.hp -= tr.perTickDmg * 1.4;
              if (e.hp <= 0) this._killEnemy(e, true);
            }
          }
          if (this.boss?.active && Math.hypot(this.boss.x - ix, this.boss.z - iz) < 5.5) {
            this._damageBossSplash(tr.perTickDmg * 1.25, tr.colorHex);
          }
        });
      } else if (tr.type === 'railgun_beam') {
        tr.tickCd = 0.14;
        this.vfx.spawnSparks(this.px + (Math.random() - 0.5) * 0.8, 0.7, this.pz - 8 - Math.random() * 18, 0xf43f5e, 2);
        for (const e of this.enemies) {
          if (!e.active || e.civilian || e.rescue || e.z > this.pz) continue;
          if (Math.abs(e.x - this.px) < e.rx + 1.45) {
            e.hp -= tr.perTickDmg * 0.9;
            this.vfx.spawnSparks(e.x, 1.2, e.z, 0xf43f5e, 3);
            if (e.hp <= 0) this._killEnemy(e, true);
          }
        }
        if (this.boss?.active && Math.abs(this.boss.x - this.px) < 3.4) {
          this._damageBossSplash(tr.perTickDmg * 0.72, 0xf43f5e);
        }
      } else if (tr.type === 'napalm_wave') {
        tr.tickCd = 0.16;
        this.shakeMs = Math.max(this.shakeMs, 110);
        // Full 4-lane sweeping Wall of Fire across the entire highway!
        for (const lx of LANE_CENTERS_3D) {
          this.vfx.spawnFlamePuff({
            x: lx + (Math.random() - 0.5) * 0.8, y: 0.75, z: this.pz - 2.2,
            vx: (Math.random() - 0.5) * 1.8, vz: -34,
            damage: tr.perTickDmg * 0.45, maxLife: 0.78, endScale: 3.6
          });
        }
        const exX = LANE_CENTERS_3D[Math.floor(Math.random() * 4)];
        const exZ = this.pz - 8 - Math.random() * 18;
        this.vfx.spawnExplosion(exX, 0.9, exZ, 0xf97316, true);
        this.road.addScorchMark(exX, exZ, 3.2);
        for (const e of this.enemies) {
          if (!e.active || e.civilian || e.rescue) continue;
          if (e.z < this.pz + 4 && e.z > this.pz - 34) {
            e.hp -= tr.perTickDmg * 1.15;
            e.burnTimer = 2.8;
            e.burnDps = Math.max(e.burnDps || 0, tr.perTickDmg * 0.75);
            if (e.hp <= 0) this._killEnemy(e, true);
          }
        }
        if (this.boss?.active) {
          this._damageBossSplash(tr.perTickDmg * 0.90, 0xf97316);
        }
      } else if (tr.type === 'chain_lightning') {
        tr.tickCd = 0.24;
        let prevX = this.px, prevZ = this.pz - 1.0;
        let zapped = 0;
        for (const e of this.enemies) {
          if (!e.active || e.civilian || e.rescue || zapped >= 5) continue;
          this.vfx.spawnLightningArc(prevX, prevZ, e.x, e.z, 0x22d3ee, 2.35, 0.30);
            this.vfx.spawnLightningArc(prevX, prevZ, e.x, e.z, 0xffffff, 1.05, 0.24);
            this.vfx.spawnImpactRing(e.x, 1.1, e.z, 0x67e8f9, 1.85);
            this.vfx.spawnSparks(e.x, 1.2, e.z, 0x67e8f9, 7);
          e.hp -= tr.perTickDmg * 1.05;
          prevX = e.x; prevZ = e.z;
          zapped++;
          if (e.hp <= 0) this._killEnemy(e, true);
        }
        if (this.boss?.active) {
          this.vfx.spawnLightningArc(prevX, prevZ, this.boss.x, this.boss.z, 0x22d3ee);
          this._damageBossSplash(tr.perTickDmg * 0.9, 0x22d3ee);
        }
      } else if (tr.type === 'supernova_hole') {
        tr.tickCd = 0.24;
        for (const e of this.enemies) {
          if (!e.active || e.civilian || e.rescue) continue;
          if (Math.hypot(e.x, e.z + 14.5) < 9.5) {
            e.hp -= tr.perTickDmg * 1.25;
            this.vfx.spawnSparks(e.x, 1.5, e.z, 0xfacc15, 3);
            if (e.hp <= 0) this._killEnemy(e, true);
          }
        }
        if (this.boss?.active) {
          this._damageBossSplash(this.isPrologue ? this.boss.maxHp * 0.045 : tr.perTickDmg * 1.15, 0xfacc15);
        }
      } else {
        // time_dilation / emp_dome periodic shock pulse
        tr.tickCd = 0.5;
        if (tr.type === 'emp_dome' && this.boss?.active && Math.abs(this.boss.z - this.pz) < 18) {
          this._damageBossSplash(tr.perTickDmg * 0.7, 0x38bdf8);
        }
      }
    }

    if (tr.timer <= 0) {
      tr.active = false;
      this.vfx.setTransformVisual(tr.type, false, this.px, this.pz);
      this.cmdTransform = null;
    }
  }

  _fireOverchargeBlast() {
    if (this.overchargeUsesLeft <= 0) {
      this.liftChargeActive = false;
      this.liftChargeTime = 0;
      return;
    }
    const specs = this.overchargeSpecs || getOverchargeSpecs(1);
    const ratio = Math.max(0.15, Math.min(1.0, this.liftChargeTime / Math.max(0.5, specs.chargeSec)));
    const isCritical = ratio >= 0.95;

    this.overchargeUsesLeft = Math.max(0, this.overchargeUsesLeft - 1);
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this.liftChargeCooldown = specs.cooldownSec;
    this.vfx.updateChargeGathering?.(false, 0, 0, 0, 0, 0x38bdf8, 0);

    const pri = this.loadout?.primary;
    const baseDmg = calcScaledPower(pri?.stats?.damage || 18, this.loadout?.primaryLv || 1);
    const chargePowerMult = 2.0 + 14.5 * Math.pow(ratio, 1.35);
    const blastDmg = Math.round(baseDmg * chargePowerMult * (isCritical ? specs.critMult : 1.0));
    const turretY = this.playerRig?.turretGroup ? this.playerRig.turretGroup.position.y + 0.25 : 1.35;
    const wz = this.pz + (this.playerRig?.turretBaseZ || 0) - 1.5;

    const ocProf = getCarOverchargeProfile(this.loadout?.car);
    const colHex = parseInt((isCritical ? '#facc15' : ocProf.col).replace('#', ''), 16);
    const pat = ocProf.pat;
    const ocKey = ocProf.ocKey;
    const subSpr = ocProf.subSpr;

    // Execute the selected car's exact signature Overcharge Strike (31 unique car behaviors!)
    const priProfOc = getWeaponProfile(pri);
    const inheritedOc = {};
    if (priProfOc.burn) inheritedOc.burn = true;
    if (priProfOc.acid) inheritedOc.acid = true;
    if (priProfOc.slow > 0) inheritedOc.slow = Math.max(0.32, priProfOc.slow);
    if (priProfOc.chain > 0) inheritedOc.chain = Math.max(2, priProfOc.chain);
    if (priProfOc.knockback) inheritedOc.knockback = true;
    if (priProfOc.pull) inheritedOc.pull = true;
    const spawnMain = (opts = {}) => this.vfx.spawnOverchargeBlast({ evoMajor: getEvolutionTier(this.loadout?.carLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.carLv || 1).subTier,
      x: this.px, y: turretY, z: wz, vz: -36,
      damage: blastDmg, colorHex: colHex, chargeRatio: ratio,
      overchargeKey: ocKey, subSpriteKey: subSpr, critical: isCritical,
      ...inheritedOc,
      ...opts
    });

    if (pat === 'myth_nebula_emperor' || this.loadout?.car?.id === 'car_myth_06') {
      spawnMain({ vz: -44, expandRate: 2.2, eatBullets: true, scaleMult: 1.52, overchargeKey: 'oc_myth_06_nebula_emperor' });
      this._damageBossSplash?.(blastDmg * 0.98, 0xfacc15);
    } else if (pat === 'myth_magma_dragon') {
      for (const ox of [-1.45, 0, 1.45]) spawnMain({ x: this.px + ox, vx: ox * 2.2, vz: -40, eatBullets: true, scaleMult: 1.18, overchargeKey: 'oc_myth_05_magma_dragon' });
    } else if (pat === 'myth_frost_storm') {
      spawnMain({ vz: -38, expandRate: 2.0, eatBullets: true, scaleMult: 1.38, overchargeKey: 'oc_myth_03_frost_storm' });
    } else if (pat === 'myth_plasma_phantom') {
      spawnMain({ x: this.px - 1.3, vx: 4.0, vz: -41, eatBullets: true, scaleMult: 1.24, overchargeKey: 'oc_myth_04_plasma_phantom' });
      spawnMain({ x: this.px + 1.3, vx: -4.0, vz: -41, eatBullets: true, scaleMult: 1.24, overchargeKey: 'oc_myth_04_plasma_phantom' });
    } else if (pat === 'myth_mech_emp') {
      spawnMain({ vz: -39, expandRate: 2.05, eatBullets: true, scaleMult: 1.38, overchargeKey: 'oc_mech_01_volt_emp' });
      this._damageBossSplash?.(blastDmg * 0.65, 0x38bdf8);
    } else if (pat === 'myth_mech_void_nova') {
      spawnMain({ vz: -41, expandRate: 2.1, eatBullets: true, scaleMult: 1.42, overchargeKey: 'oc_mech_03_void_nova' });
      this._damageBossSplash?.(blastDmg * 0.80, 0xa855f7);
    } else if (pat === 'myth_titan_core' || this.loadout?.car?.id === 'car_myth_02') {
      spawnMain({ vz: -42, expandRate: 2.1, eatBullets: true, scaleMult: 1.48, overchargeKey: 'oc_myth_02_titan_core' });
      this._damageBossSplash?.(blastDmg * 0.95, 0xfacc15);
    } else if (pat === 'myth_neon_twin' || this.loadout?.car?.id === 'car_myth_01') {
      spawnMain({ x: this.px - 1.35, vx: 4.2, vz: -38, eatBullets: true, scaleMult: 1.18, overchargeKey: 'oc_myth_01_neon_twin' });
      spawnMain({ x: this.px + 1.35, vx: -4.2, vz: -38, eatBullets: true, scaleMult: 1.18, overchargeKey: 'oc_myth_01_neon_twin' });
    } else if (pat === 'heavy_splash') {
      spawnMain({ splash: 4.6, knockback: true });
    } else if (pat === 'fan3') {
      for (const ang of [-0.24, 0, 0.24]) {
        spawnMain({ vx: Math.sin(ang) * 34, vz: -Math.cos(ang) * 34, damage: Math.round(blastDmg * 0.62), scaleMult: 0.78 });
      }
    } else if (pat === 'flame_trail') {
      spawnMain({ vz: -30, burn: true, flameTrail: true, splash: 3.2 });
    } else if (pat === 'wide_wave') {
      spawnMain({ vz: -32, expandRate: 2.3, knockback: true, scaleMult: 1.08 });
    } else if (pat === 'double_sniper') {
      spawnMain({ x: this.px - 0.55, vz: -54, damage: Math.round(blastDmg * 0.72), scaleMult: 0.85, critChance: 1.0 });
      spawnMain({ x: this.px + 0.55, z: wz - 1.4, vz: -54, damage: Math.round(blastDmg * 0.72), scaleMult: 0.85, critChance: 1.0 });
    } else if (pat === 'cryo_split') {
      spawnMain({ slow: 0.45, split: 4 });
    } else if (pat === 'emp_clear') {
      for (const p of this.vfx.projectiles) if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
      this.nitro = Math.min(this.maxNitro, this.nitro + 22);
      this.vfx.spawnImpactRing(this.px, 1.2, this.pz, 0x22d3ee, 2.0);
      spawnMain({ expandRate: 1.8 });
    } else if (pat === 'volt_chain') {
      spawnMain({ chain: 4 });
    } else if (pat === 'cluster4') {
      spawnMain({ split: 4, splash: 3.4 });
    } else if (pat === 'cross_claws') {
      spawnMain({ x: this.px - 1.6, vx: 7.5, vz: -38, damage: Math.round(blastDmg * 0.70), scaleMult: 0.84 });
      spawnMain({ x: this.px + 1.6, vx: -7.5, vz: -38, damage: Math.round(blastDmg * 0.70), scaleMult: 0.84 });
    } else if (pat === 'plasma_pull') {
      spawnMain({ vz: -30, pull: true, splash: 4.2 });
    } else if (pat === 'double_wave') {
      spawnMain({ vz: -32, expandRate: 2.2, knockback: true, damage: Math.round(blastDmg * 0.68), scaleMult: 0.96 });
      spawnMain({ z: wz - 2.6, vz: -34, expandRate: 2.2, knockback: true, damage: Math.round(blastDmg * 0.68), scaleMult: 0.96 });
    } else if (pat === 'thunder_storm3') {
      this._triggerChainLightning(this.px, this.pz - 1.0, null, blastDmg * 0.65, 4, colHex);
      spawnMain({ chain: 3, damage: Math.round(blastDmg * 0.82) });
    } else if (pat === 'acid_burst') {
      spawnMain({ acid: true, split: 4, splash: 3.5 });
    } else if (pat === 'mortar5') {
      for (let i = 0; i < 5; i++) {
        const ang = (i - 2) * 0.17;
        this.vfx.spawnFriendlyBolt({
          x: this.px + (i - 2) * 0.45, y: turretY, z: wz - i * 0.55,
          vx: Math.sin(ang) * 28, vz: -Math.cos(ang) * 32,
          damage: Math.round(blastDmg * 0.42), colorHex: colHex, kind: 'primary', weaponId: this.loadout?.primary?.id, evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier, scale: 1.18, spriteKey: subSpr, burn: true, splash: 2.8, pierce: 2
        });
      }
      spawnMain({ scaleMult: 0.82, burn: true });
    } else if (pat === 'twin_ricochet') {
      spawnMain({ x: this.px - 0.8, vx: -13, vz: -34, ricochet: true, damage: Math.round(blastDmg * 0.72), scaleMult: 0.86 });
      spawnMain({ x: this.px + 0.8, vx: 13, vz: -34, ricochet: true, damage: Math.round(blastDmg * 0.72), scaleMult: 0.86 });
    } else if (pat === 'supernova6') {
      spawnMain({ vz: -32, splash: 4.5, split: 4 });
      for (const ang of [-0.45, 0.45]) {
        this.vfx.spawnFriendlyBolt({
          x: this.px, y: turretY, z: wz, vx: Math.sin(ang) * 34, vz: -Math.cos(ang) * 34,
          damage: Math.round(blastDmg * 0.45), colorHex: colHex, kind: 'primary', weaponId: this.loadout?.primary?.id, evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier, scale: 1.05, spriteKey: subSpr, homing: true
        });
      }
    } else if (pat === 'mega_laser') {
      this.ocBeam = { timer: 1.25, colorHex: parseInt(ocProf.col.replace('#', ''), 16), width: 1.45, dps: blastDmg * 1.15 };
      spawnMain({ vz: -46, scaleMult: 0.88, damage: Math.round(blastDmg * 0.65) });
    } else if (pat === 'valkyrie_aegis') {
      for (const p of this.vfx.projectiles) if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
      this.nitro = Math.min(this.maxNitro, this.nitro + 30);
      spawnMain({ splash: 4.2 });
    } else if (pat === 'dragon_breath') {
      for (let i = 0; i < 12; i++) {
        const laneOff = (i % 2 === 0 ? -1.1 : 1.1) + (Math.random() - 0.5) * 0.7;
        this.vfx.spawnFlamePuff({
          x: this.px + laneOff, y: turretY, z: wz - Math.floor(i / 2) * 1.4,
          vx: laneOff * 2.2, vz: -26, damage: Math.round(blastDmg * 0.30),
          maxLife: 0.88, endScale: 3.4
        });
      }
      spawnMain({ burn: true, flameTrail: true, scaleMult: 0.92 });
    } else if (pat === 'homing3_crit') {
      for (const ox of [-1.2, 0, 1.2]) {
        spawnMain({ x: this.px + ox, vx: ox * 4.5, vz: -36, homing: true, damage: Math.round(blastDmg * 0.65), scaleMult: 0.76 });
      }
    } else if (pat === 'blizzard_freeze') {
      for (const e of this.enemies) {
        if (e.active && !e.civilian && !e.rescue) { e.slowTimer = 2.6; e.slowFactor = 0.35; }
      }
      for (const ang of [-0.26, 0, 0.26]) {
        spawnMain({ vx: Math.sin(ang) * 32, vz: -Math.cos(ang) * 32, slow: 0.55, damage: Math.round(blastDmg * 0.62), scaleMult: 0.82 });
      }
    } else if (pat === 'twin_rail_volt') {
      spawnMain({ x: this.px - 0.85, vz: -48, chain: 3, damage: Math.round(blastDmg * 0.72), scaleMult: 0.86 });
      spawnMain({ x: this.px + 0.85, vz: -48, chain: 3, damage: Math.round(blastDmg * 0.72), scaleMult: 0.86 });
    } else if (pat === 'swarm6') {
      for (let i = 0; i < 6; i++) {
        const sideSign = i % 2 === 0 ? -1 : 1;
        this.vfx.spawnFriendlyBolt({ evoMajor: getEvolutionTier(this.loadout?.sideLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.sideLv || 1).subTier,
          x: this.px + sideSign * (0.9 + Math.floor(i / 2) * 0.45), y: turretY, z: wz - Math.floor(i / 2) * 0.5,
          vx: sideSign * (6 + i * 1.4), vz: -22, targetVz: -40, launchBoost: true,
          damage: Math.round(blastDmg * 0.38), colorHex: colHex, kind: 'side',
          homing: true, scale: 1.05, spriteKey: subSpr, splash: 2.2
        });
      }
      spawnMain({ scaleMult: 0.84, damage: Math.round(blastDmg * 0.6) });
    } else if (pat === 'quake_nitro') {
      this.nitro = Math.min(this.maxNitro, this.nitro + this.maxNitro * 0.35);
      spawnMain({ vz: -32, expandRate: 2.5, knockback: true, splash: 4.8, scaleMult: 1.12 });
    } else if (pat === 'phoenix_trio') {
      for (const ang of [-0.28, 0, 0.28]) {
        spawnMain({ vx: Math.sin(ang) * 32, vz: -Math.cos(ang) * 34, homing: true, burn: true, splash: 4.0, flameTrail: ang === 0, damage: Math.round(blastDmg * 0.68), scaleMult: 0.86 });
      }
    } else if (pat === 'galaxy_barrage') {
      for (const ang of [-0.24, 0, 0.24]) {
        spawnMain({ vx: Math.sin(ang) * 30, vz: -Math.cos(ang) * 32, split: 3, splash: 3.8, damage: Math.round(blastDmg * 0.65), scaleMult: 0.85 });
      }
    } else if (pat === 'omega_beam_lance') {
      this.ocBeam = { timer: 1.35, colorHex: 0xfacc15, width: 1.65, dps: blastDmg * 1.25 };
      spawnMain({ vz: -42, splash: 4.2, scaleMult: 1.08 });
    } else if (pat === 'titan_lightning') {
      let struck = 0;
      for (const e of this.enemies) {
        if (!e.active || e.civilian || e.rescue || struck >= 8) continue;
        this.vfx.spawnLightningArc(this.px, wz, e.x, e.z, 0x22d3ee, 1.25);
        const zd = Math.round(blastDmg * 0.72);
        e.hp -= zd;
        this._addDamageNumber(e.x, 1.5, e.z, zd, 'volt');
        if (e.hp <= 0) this._killEnemy(e, true);
        struck++;
      }
      if (this.boss?.active) {
        this.vfx.spawnLightningArc(this.px, wz, this.boss.x, this.boss.z, 0x22d3ee, 1.5);
        this._damageBossSplash(blastDmg * 0.85, 0x22d3ee);
      }
      spawnMain({ chain: 4, scaleMult: 1.05 });
    } else if (pat === 'moving_blackhole') {
      spawnMain({ vz: -24, pull: true, eatBullets: true, splash: 5.2, scaleMult: 1.22 });
    } else if (pat === 'immortal_apex') {
      for (const p of this.vfx.projectiles) if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
      this.nitro = Math.min(this.maxNitro, this.nitro + 28);
      spawnMain({ vz: -36, splash: 4.8, scaleMult: 1.15 });
      for (const s of [-1, 1]) {
        this.vfx.spawnFriendlyBolt({ evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier,
          x: this.px + s * 1.4, y: turretY, z: wz, vx: s * 8, vz: -38,
          damage: Math.round(blastDmg * 0.52), colorHex: 0xfacc15, kind: 'primary',
          homing: true, scale: 1.15, spriteKey: 'p3d_10_omega_celestial', pierce: 3
        });
      }
      this.vfx.spawnFriendlyBolt({
        x: this.px, y: turretY, z: wz - 0.5, vx: 0, vz: -34,
        damage: Math.round(blastDmg * 0.45), colorHex: 0x38bdf8, kind: 'primary', weaponId: this.loadout?.primary?.id, evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier, scale: 1.25, spriteKey: 'p3d_08_sonic_wave', expandRate: 2.6, pierce: 5, knockback: true
      });
    } else {
      spawnMain({ splash: 4.0 });
    }

    const sizeK = 0.55 + ratio * 0.85;
    this.vfx.spawnMuzzleFlash(this.px, turretY, wz, colHex, (isCritical ? 3.4 : 2.3) * sizeK);
    this.vfx.spawnImpactRing(this.px, turretY, wz, colHex, 2.4 * sizeK);
    this.vfx.spawnAsphaltGlow(this.px, wz - 1.5, colHex, 3.4 * sizeK, 0.28, 0.35 + ratio * 0.32);
    this.vfx.spawnSparks(this.px, turretY, wz, 0xfef08a, Math.round(4 + ratio * 10));
    this.recoilZ = 0.22 + ratio * 0.38;
    this.hitStopMs = Math.max(this.hitStopMs, Math.round(10 + ratio * 24));
    this.shakeMs = Math.max(this.shakeMs, Math.round((isCritical ? 350 : 120) + ratio * 160));
    if (this.playerRig?.muzzleLight) {
      this.playerRig.muzzleLight.color.setHex(colHex);
      this.playerRig.muzzleLight.intensity = 2.4 + ratio * (isCritical ? 4.6 : 2.8);
    }
    this._fovKick = Math.max(this._fovKick || 0, 3.2 + ratio * 3.8);
    audio.playOvercharge();
    if (ratio >= 0.65) audio.playAnnouncer('overcharge');
    haptics.heavy();
    const ocLabel = document.documentElement.lang === 'en' ? ocProf.nameEn : ocProf.nameAr;
    const pctTxt = Math.round(ratio * 100) + '%';
    this._addFloat3D(
      this.px, 2.3, this.pz - 1.2,
      isCritical ? `\u26a1 ${ocLabel} 100% MAX!` : `\u26a1 ${ocLabel} (${pctTxt})`,
      isCritical ? '#facc15' : ocProf.col,
      false
    );
  }

  _getBossTaunt(bossId, mode = 'intro') {
    const entry = BOSS_TAUNTS[bossId] || BOSS_TAUNTS.default;
    const isEn = document.documentElement.lang === 'en';
    return mode === 'enrage' ? (isEn ? entry.enrageEn : entry.enrageAr) : (isEn ? entry.introEn : entry.introAr);
  }

  _recordDmg(sourceKey, amount) {
    if (!this.dmgBreakdown || !amount || amount <= 0) return;
    const k = (sourceKey === 'side' || sourceKey === 'drone' || sourceKey === 'special') ? sourceKey : 'primary';
    const effK = (k === 'drone' && !this.loadout?.drone) ? 'primary' : k; this.dmgBreakdown[effK] = (this.dmgBreakdown[effK] || 0) + Math.round(amount);
  }

  _capBossHit(partMaxHp, rawDmg) {
    if (this.isPrologue) return Math.min(rawDmg, Math.max(120, Math.round(partMaxHp * 0.065)));
    const maxSingle = Math.max(35, Math.round((partMaxHp || 1000) * 0.042));
    return Math.min(rawDmg, maxSingle);
  }

  _syncBossTotalHp(b) {
    if (!b) return;
    if (b.core.shieldActive && (b.leftTurret.alive || b.rightTurret.alive)) {
      b.core.hp = Math.max(Math.round(b.core.maxHp * 0.55), b.core.hp);
    }
    b.hp = Math.max(0, Math.round(b.leftTurret.hp) + Math.round(b.rightTurret.hp) + Math.round(b.core.hp));
  }

  _destroyBossTurret(b, sideKey) {
    const part = b[sideKey];
    const rigPart = sideKey === 'leftTurret' ? b.rig.leftTurret : b.rig.rightTurret;
    if (!part || !part.alive) return;
    part.alive = false;
    part.hp = 0;

    if (rigPart?.userData?.intact) rigPart.userData.intact.visible = false;
    if (rigPart?.userData?.reticle) rigPart.userData.reticle.visible = false;
    if (rigPart?.userData?.ruin && !b.rig.root.userData.isGlbBoss) rigPart.userData.ruin.visible = true;

    const wx = b.x + (rigPart ? rigPart.position.x : part.xOff);
    const wz = b.z + (rigPart ? rigPart.position.z : part.zOff);
    this.vfx.spawnExplosion(wx, 1.9, wz, 0xf97316, true);
    this.vfx.spawnDebrisBurst?.(wx, 2.0, wz, 0xf97316, 8);
    this.vfx.spawnImpactRing(wx, 2.0, wz, 0xfacc15, 2.4);
    this.vfx.spawnSparks(wx, 2.0, wz, 0x38bdf8, 10);
    /* v6.0.8 road-only coins: this._addRoadCoins(4); */
    audio.playTurretBreak?.();
    haptics.heavy();
    this.hitStopMs = 55;
    this.shakeMs = Math.max(this.shakeMs, 280);
    /* merged into tactical disable float below */
    // v2.5.8 (#243): Functional Boss Part Disable -- reward player with Repair/Nitro drop & weakened Phase 2 cadence
    const isArB = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
    const bothDownNow = !b.leftTurret.alive && !b.rightTurret.alive;
    this._bossDmgMuteTimer = Math.max(this._bossDmgMuteTimer || 0, 1.35);
    if (sideKey === 'leftTurret') {
      b.leftDisabled = true;
      if (Math.random() < 0.35 && (this._magnetDropCd || 0) <= 0 && !this.pickups.some((p) => p.active && p.kind === 'magnet')) {
        this._magnetDropCd = 24;
        this._spawnPowerup3D(wx, Math.min(wz + 1.5, this.pz - 6), 'magnet');
      }
      if (!bothDownNow) this._addFloat3D(wx, 3.1, wz, isArB ? '\u26a1 \u062a\u0639\u0637\u064a\u0644 \u0627\u0644\u0628\u0631\u062c \u0627\u0644\u0623\u064a\u0633\u0631!' : '\u26a1 LEFT TURRET DOWN!', '#4ade80', false);
    } else {
      b.rightDisabled = true;
      if (Math.random() < 0.40 && (this._nitroDropCd || 0) <= 0 && !this.pickups.some((p) => p.active && p.kind === 'nitro')) {
        this._nitroDropCd = 18;
        this._spawnPowerup3D(wx, Math.min(wz + 1.5, this.pz - 6), 'nitro');
      }
      if (!bothDownNow) this._addFloat3D(wx, 3.1, wz, isArB ? '\u26a1 \u062a\u0639\u0637\u064a\u0644 \u0627\u0644\u0628\u0631\u062c \u0627\u0644\u0623\u064a\u0645\u0646!' : '\u26a1 RIGHT TURRET DOWN!', '#38bdf8', false);
    }
    this._triggerSoftHitStop?.(48);
    this._triggerDirectionalShake?.(280, sideKey === 'leftTurret' ? -0.8 : 0.8, 0.9, 1.5);

    // Check transition to Phase 2 (Core Exposed + Sweeping Laser + Protective Bullet-Clear Shockwave!)
    if (!b.leftTurret.alive && !b.rightTurret.alive && b.phaseNum < 2) {
      b.phaseNum = 2;
      b.core.shieldActive = false; audio.setBossPhase?.(2);
      if (b.rig.coreShieldMesh) b.rig.coreShieldMesh.visible = false;
      if (b.rig.coreReticle?.userData?.mat) {
        b.rig.coreReticle.userData.mat.color.setHex(0xf43f5e);
        b.rig.coreReticle.userData.mat.opacity = 0.92;
      }
      // Clear nearby hostile orbs on phase break for fair arcade pacing (Sky Force rule!)
      for (const p of this.vfx.projectiles) {
        if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
      }
      // v4.8.2 P2: 75ms Cinematic Hit-Stop + Heavy Shake + Chromatic Flash + Metallic Debris Burst!
      this.hitStopMs = Math.max(this.hitStopMs || 0, 75);
      this.shakeMs = Math.max(this.shakeMs || 0, 380);
      this.shakeStrength = Math.max(this.shakeStrength || 1.0, 1.48);
      this._bossBreakZoom = 0.58;
      this.postFx?.triggerChromaticFlash?.(220, 0.014);
      haptics.heavy();
      this.vfx.spawnImpactRing(b.x, 2.2, b.z, 0x38bdf8, 2.4);
      this.vfx.spawnImpactRing(b.x, 2.5, b.z + 0.4, 0xfacc15, 3.5);
      this.vfx.spawnExplosion(b.x, 2.6, b.z + 0.6, 0x38bdf8, true);
      this.vfx.spawnDebrisBurst?.(b.x, 2.5, b.z + 0.6, 0xfacc15, 14);
      audio.playBossWarning();
      this.floatingTexts = this.floatingTexts.filter((ft) => ft.text !== t('floatBreakTurrets'));
      this._addFloat3D(b.x, 3.95, b.z, t('floatCoreExposed'), '#38bdf8', false);
        audio.playRadioCue?.('turret_down');
        setTimeout(() => { if (this.running && this.boss?.active) audio.speakBoss?.(b.cfg?.id, 'turret'); }, 900);
        b.laserState = 'idle';
        b.laserTimer = 2.6;
        // v6.0.1: Fair Phase 2 entry — spawn only 1 outer flanker so player reads Phase 2 cleanly!
        this._spawnEnemy('bike', this.px < 0 ? 3 : 0, b.z + 2);
    }
  }

  _triggerBossEnrage(b) {
    if (!b || b.enraged || !b.active || (b.core && b.core.hp <= 0)) return;
    b.enraged = true;
    b.phaseNum = 3; audio.setBossPhase?.(3);
    b.rig.glowMat.color.setHex(0xef4444);
    if (b.rig.beamOuterMat) b.rig.beamOuterMat.color.setHex(b.combatProf?.laserOuter || 0xef4444);
    audio.playBossWarning();
    haptics.heavy();
    this._bossDmgMuteTimer = Math.max(this._bossDmgMuteTimer || 0, 1.35);
    this.shakeMs = Math.max(this.shakeMs, 240);
    this._addFloat3D(b.x, 3.4, b.z, t('bossEnrage'), '#f43f5e', false);
    audio.speakBoss(b.cfg.id, 'enrage');
    bus.emit('boss:dialogue', {
      boss: b.cfg,
      phase: 'enrage',
      text: this._getBossTaunt(b.cfg.id, 'enrage')
    });
    if (this.loadout?.commander && !this.isPrologue) {
      const replyCmd = this.loadout.commander;
      const replyBossId = b.cfg?.id || '';
      setTimeout(() => {
        if (!this.running || this.paused || !this.boss?.active) return;
        const isArR = document.documentElement.lang !== 'en';
        const replyTxt = getCommanderReplyToBoss(replyCmd.id, replyBossId, 'enrage', isArR);
        audio.speakCommander?.(replyCmd, 'ready');
        bus.emit('comms:show', { commander: replyCmd, text: replyTxt });
      }, 2900);
    }
  }

  _damageBossSplash(totalDmg, colorHex = 0xfacc15) {
    const b = this.boss;
    if (!b || !b.active) return;
    if (this.isPrologue) {
      b.leftTurret.hp = 0; b.leftTurret.alive = false;
      b.rightTurret.hp = 0; b.rightTurret.alive = false;
      b.core.hp = 0;
      this._syncBossTotalHp(b);
      this._killBoss();
      return;
    }
    if (b.leftTurret.alive) {
      const ld = this._capBossHit(b.leftTurret.maxHp, totalDmg * 0.45);
      b.leftTurret.hp -= ld;
      this._recordDmg('special', ld);
      if (b.leftTurret.hp <= 0) this._destroyBossTurret(b, 'leftTurret');
    }
    if (b.rightTurret.alive) {
      const rd = this._capBossHit(b.rightTurret.maxHp, totalDmg * 0.45);
      b.rightTurret.hp -= rd;
      this._recordDmg('special', rd);
      if (b.rightTurret.hp <= 0) this._destroyBossTurret(b, 'rightTurret');
    }
    const coreMult = b.core.shieldActive ? 0.45 : 1.0;
    const dealt = this._capBossHit(b.core.maxHp, totalDmg * coreMult);
    b.core.hp -= dealt;
    this._recordDmg('special', dealt);
    this._addDamageNumber(b.x, 2.5, b.z, dealt, 'mega');
    this.vfx.spawnExplosion(b.x, 1.8, b.z, colorHex, true);
    this._syncBossTotalHp(b);
    if (!b.enraged && b.core.hp <= b.core.maxHp * 0.30) this._triggerBossEnrage(b);
    if (b.core.hp <= 0) this._killBoss();
  }

  useInstantCharge() {
    if (!this.running || this.paused || this.ultReady || this.availableInstantCharges <= 0) return false;
    this.availableInstantCharges -= 1;
    this.usedInstantCharges += 1;
    this.ultChargeSec = this.ultRequiredSec;
    this.ultReady = true;
    audio.playUpgrade();
    haptics.medium();
    this._addFloat3D(this.px, 2.2, this.pz, t('floatUltReady'), '#38bdf8', false);
    return true;
  }

  applyRevive(shieldRatio = 0.5) {
    this.revivedOnce = true;
    this._defeatTriggered = false;
    this.defeatCinematicTimer = 0;
    if (this.playerRig?.root) this.playerRig.root.visible = true;
    this.hp = Math.max(20, Math.round(this.maxHp * shieldRatio));
    this._maxAllowedHp = this.hp;
    this._maxAllowedOpeningShield = 0;
    this.invulnTimer = 2.6;
    this.shieldFlashMs = 220;
    for (const p of this.vfx.projectiles) if (!p.friendly) { p.active = false; p.mesh.visible = false; }
    this.vfx.spawnExplosion(this.px, 1.0, this.pz, 0x38bdf8, true);
    audio.playUpgrade();
    haptics.success();
    this._emitHud?.();
    this.setPaused(false);
  }

  declineRevive() { this._finishRun(false); }
  _getRoadCoinsCap() {
    if (this.runMode === 'endless') return ENDLESS_CONFIG.maxRoadCoinsCap || 120;
    if (this.runMode === 'raid') return 45;
    const ch = this.chapterCfg?.chapter || Math.ceil(Math.max(1, this.stage) / STAGES_PER_CHAPTER);
    const dMult = this.diffCfg?.coinMult || 1.0;
    return Math.round((18 + ch * 11) * dMult);
  }
  _getInFlightCoinValue() {
    let sum = 0;
    for (let i = 0; i < this.pickups.length; i++) {
      const pk = this.pickups[i];
      if (pk.active && (pk.kind === 'coin' || pk.kind === 'crate')) sum += (pk.value || 1);
    }
    return sum;
  }
  _getRemainingCoinBudget(includeInFlight = true) {
    const cap = this._getRoadCoinsCap();
    const cur = Math.round((this.roadCoins || 0) + (this.nearMissCoins || 0)) + (includeInFlight ? this._getInFlightCoinValue() : 0);
    return Math.max(0, cap - cur);
  }
  _getPacedCoinAllowance(isBossOrFinal = false) {
    const cap = Math.max(1, this._getRoadCoinsCap());
    const spent = Math.round((this.roadCoins || 0) + (this.nearMissCoins || 0)) + this._getInFlightCoinValue();
    const totalRem = Math.max(0, cap - spent);
    if (totalRem <= 0) return 0;
    if (isBossOrFinal) return totalRem;
    if (this.runMode === 'endless' || this.runMode === 'skill_league') {
      const progE = Math.min(1, (this.meters || 0) / 18000);
      return Math.max(0, Math.min(totalRem, Math.floor(cap * (0.08 + progE * 0.92)) - spent));
    }
    if (this.runMode === 'raid') {
      return Math.max(0, Math.min(totalRem, Math.floor(cap * 0.78) - spent));
    }
    const prog = Math.min(1, (this.meters || 0) / Math.max(1, this.targetMeters || 1));
    const maxShare = this.bossId ? (0.04 + prog * 0.76) : (0.04 + prog * 0.96);
    return Math.max(0, Math.min(totalRem, Math.floor(cap * maxShare) - spent));
  }
  _addRoadCoins(amount) {
    const raw = Math.max(0, Math.round(Number(amount) || 0));
    if (raw <= 0) return 0;
    const fullCap = Math.max(1, this._getRoadCoinsCap());
    // v6.0.8: Reserve 60% of campaign stage coins strictly for the Golden Victory Runway!
    const isPreVictoryCampaign = (this.runMode === 'campaign' && !this.isPrologue && !this._victoryRunwaySpawned && (this.victoryCelebTimer || 0) <= 0);
    const activeCap = isPreVictoryCampaign ? Math.max(1, Math.round(fullCap * 0.40)) : fullCap;
    const cur = Math.round((this.roadCoins || 0) + (this.nearMissCoins || 0));
    const add = Math.max(0, Math.min(raw, activeCap - cur));
    if (add > 0) this.roadCoins = (this.roadCoins || 0) + add;
    return add;
  }
  _addBonusCoinsCapped(amount) {
    const rem = this._getRemainingCoinBudget(false);
    if (rem <= 0) return 0;
    const add = Math.min(rem, Math.max(0, Math.round(amount || 0)));
    return 0; /* v6.0.9: road-only coins — nearMissCoins disabled so 60% Victory Runway is ALWAYS reserved! */
    return add;
  }

  _addFloat3D(x, y, z, text, color = '#facc15', forceLtr = false) {
    if (this.victoryCelebTimer > 0) return;
    if (this.floatingTexts.length > 14) this.floatingTexts.shift();
    let yOff = (Math.abs(z - this.pz) < 3.6) ? Math.max(y, 2.85) : y;
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const f = this.floatingTexts[i];
      if (f.text === text && f.life > 0.60) return;
    }
    for (let pass = 0; pass < 6; pass++) {
      let bumped = false;
      for (let i = 0; i < this.floatingTexts.length; i++) {
        const f = this.floatingTexts[i];
        if (Math.abs(f.x - x) < 6.5 && Math.abs(f.z - z) < 7.0 && Math.abs(f.y - yOff) < 1.38) {
          yOff = f.y + 1.42;
          bumped = true;
        }
      }
      if (!bumped) break;
    }
    this.floatingTexts.push({ x, y: yOff, z, text, color, forceLtr, life: 0.85 });
  }

  /**
   * Crisp Arcade Floating Damage Numbers (Normal / Crit / Elemental DoT / Shielded / Mega Overcharge!)
   * Zero DOM overhead — drawn on overlayCanvas with anti-overlap jitter & smart coalescing!
   */
  _addDamageNumber(x, y, z, amount, kind = 'normal') {
    if (this.introTimer > 0) return;
    if (Number(amount || 0) < 2.5 && kind !== 'crit' && kind !== 'mega') return;
    const val = Math.max(1, Math.round(amount));
    if (kind === 'normal' || kind === 'dot' || kind === 'shield') {
      // Coalesce rapid same-target ticks within 130ms so numbers stay clean & readable!
      const now = performance.now();
      for (let i = this.damageNums.length - 1; i >= Math.max(0, this.damageNums.length - 6); i--) {
        const d = this.damageNums[i];
        if (d.kind === kind && (now - d.ts) < 130 && Math.abs(d.x - x) < 1.3 && Math.abs(d.z - z) < 1.6) {
          d.val += val;
          d.life = Math.max(d.life, d.maxLife * 0.88);
          return;
        }
      }
    }
    if (this.damageNums.length > 36) this.damageNums.shift();
    const styles = {
      normal:  { color: '#f8fafc', size: 13, life: 0.48, prefix: '',   suffix: '' },
      crit:    { color: '#facc15', size: 17, life: 0.65, prefix: '⚡', suffix: '!' },
      mega:    { color: '#38bdf8', size: 23, life: 0.92, prefix: '💥', suffix: '!' },
      shield:  { color: '#7dd3fc', size: 13, life: 0.50, prefix: '🛡', suffix: '' },
      burn:    { color: '#fb923c', size: 12, life: 0.46, prefix: '🔥', suffix: '' },
      acid:    { color: '#4ade80', size: 12, life: 0.46, prefix: '☠',  suffix: '' },
      volt:    { color: '#22d3ee', size: 14, life: 0.52, prefix: '⚡', suffix: '' },
      cryo:    { color: '#67e8f9', size: 12, life: 0.46, prefix: '❄',  suffix: '' }
    };
    const st = styles[kind] || styles.normal;
    this.damageNums.push({
      x: x + (Math.random() - 0.5) * 0.72,
      y: y + 0.35 + Math.random() * 0.25,
      z,
      vx: (Math.random() - 0.5) * 1.1,
      vy: kind === 'mega' ? 3.2 : (kind === 'crit' ? 2.8 : 2.1),
      val, kind,
      color: st.color, size: st.size,
      prefix: st.prefix, suffix: st.suffix,
      life: st.life, maxLife: st.life,
      ts: performance.now()
    });
  }

  /**
   * Anti-Overlap Lane Guard (Fixes #204 Video 2 overlap bug!)
   */
  _isLaneClear(laneX, targetZ, minGap = 9.5) {
    for (const e of this.enemies) {
      if (!e.active) continue;
      if (Math.abs(e.x - laneX) < 1.85 && Math.abs(e.z - targetZ) < minGap) return false;
    }
    return true;
  }

  _spawnEnemy(typeKey, laneIdx, zOffset = -72) {
    const x = LANE_CENTERS_3D[Math.max(0, Math.min(3, laneIdx))];
    if (!this._isLaneClear(x, zOffset, 8.8)) return;
    const chNum = this.chapterCfg?.chapter || 1;
    let eliteDef = null;
    let actualType = typeKey;
    if (typeKey === 'biome_elite_4' || typeKey === 'biome_elite_5') {
      eliteDef = getBiomeEliteSpec(chNum, typeKey === 'biome_elite_5' ? 5 : 4);
      actualType = eliteDef.baseType || 'truck';
    }
    const spec = ENEMY_SPECS[actualType] || ENEMY_SPECS.truck;
    const baseVar = resolveEnemyVariant(actualType, chNum);
    const variantCfg = eliteDef
      ? {
          ...baseVar,
          tier: eliteDef.stars,
          eliteStars: eliteDef.stars,
          eliteSpec: eliteDef,
          modelId: eliteDef.modelId || baseVar?.modelId,
          bodyHex: eliteDef.bodyHex,
          accentHex: eliteDef.accentHex,
          haloHex: eliteDef.haloHex,
          scale: eliteDef.scale,
          projKey: eliteDef.projKey,
          fires: true,
          fireRate: eliteDef.fireRate,
          speedMult: eliteDef.speedMult
        }
      : baseVar;
    // v6.0.2: Pure PBR enemy models (full new 3D models every 5 chapters; visual projectile evolution every chapter!)
    const rig = buildEnemyRig3D(actualType, variantCfg);
    const chEvoSpec = applyChapterEnemyVisualEvo(rig, chNum, actualType, THREE);
    if (actualType === 'sniper') attachSniperRigFx(rig, variantCfg, THREE);
    rig.root.position.set(x, 0, zOffset);
    this.entityGroup.add(rig.root);

    const sub = ((Math.max(1, this.stage) - 1) % STAGES_PER_CHAPTER) + 1;
    const hpScale = this.isPrologue ? 2.8 : (this.chapterCfg?.hpScale || 1.0) * (1 + (sub - 1) * 0.09);
    const diffHpM = this.runMode === 'campaign' ? (this.diffCfg?.hpMult || 1.0) : 1.0;
    const eliteHpM = eliteDef ? (eliteDef.hpMult || 2.4) : 1.0;
    if (spec.civilian) return null; // v6.0.10: Civilian cars removed for zero visual ambiguity!
    let _baseHp = spec.hp;
    let _effEliteHpM = eliteHpM;
    if (actualType === 'sniper' && !eliteDef) {
      const _el5 = getBiomeEliteSpec(chNum, 5);
      const _el5Spec = ENEMY_SPECS[_el5?.baseType || 'mlrs_truck'] || ENEMY_SPECS.mlrs_truck;
      _baseHp = _el5Spec?.hp || 195;
      _effEliteHpM = _el5?.hpMult || 3.8;
    }
    const maxHp = spec.civilian ? 9999 : Math.round(_baseHp * hpScale * diffHpM * _effEliteHpM);

    const isRescue = Boolean(spec.rescue);
    const isHostile = !spec.civilian && !isRescue && !spec.destructible && !spec.explosive;
    if (isHostile) this.enemiesSpawned += 1;
    if (isRescue) this.rescuesSpawned += 1;
    if (isRescue) this._lastRescueAt = performance.now();

    const effFires = Boolean(spec.fires || variantCfg?.fires);
    // v6.0.2: Progressive fire cadence & lethal damage curve from Ch 2+ (Ch 1 remains smooth & fair!)
    const chCadenceBoost = this.runMode === 'campaign' ? (1 + Math.min(0.42, Math.max(0, chNum - 1) * 0.055)) : 1.0;
    const effFireRate = Math.max(0.95, (variantCfg?.fireRate || spec.fireRate || 2.2) / chCadenceBoost);
    const effSpeed = spec.speed * (variantCfg?.speedMult || 1.0);
    const chDmgBoost = 1 + Math.min(1.65, Math.max(0, chNum - 1) * 0.24);
    const dmgScale = this.isPrologue ? 0.5
      : (this.runMode === 'endless'
        ? (1.15 + (this.meters / 2500) * 0.48)
        : (this.runMode === 'raid'
          ? (1.35 + Math.max(0, (RAID_BOSS_MAP.get(this.raidBossId)?.tier || 1) - 1) * 0.50)
          : (1.65 + (chNum - 1) * 1.15 + Math.pow(Math.max(0, chNum - 1), 1.38) * 0.10 + (sub - 1) * 0.18) * chDmgBoost));
    const diffDmgM = this.runMode === 'campaign' ? (this.diffCfg?.dmgMult || 1.0) : 1.0;
    const scaledDmg = Math.round(spec.dmg * dmgScale * diffDmgM * (eliteDef ? (eliteDef.dmgMult || 1.35) : 1.0));

    if (typeof window !== 'undefined' && !this.isPrologue) window.dispatchEvent(new CustomEvent('ie:codex-seen', { detail: { typeKey } }));
    this.enemies.push({
      active: true, typeKey: actualType, eliteStars: eliteDef?.stars || 0, eliteSpec: eliteDef || null, variantCfg, rig, x, z: zOffset, laneIdx,
      hp: maxHp, maxHp, speed: effSpeed, dmg: scaledDmg,
      coins: eliteDef ? eliteDef.coins : spec.coins,
      rx: spec.rx * (eliteDef ? (eliteDef.scale || 1.2) : 1.0),
      rz: spec.rz * (eliteDef ? (eliteDef.scale || 1.2) : 1.0),
      fires: effFires, fireTimer: 0.85 + Math.random() * 1.05, fireRate: effFireRate,
      civilian: Boolean(spec.civilian), armored: Boolean(spec.armored),
      lootCarrier: Boolean(spec.lootCarrier), airborne: Boolean(spec.airborne),
      explosive: Boolean(spec.explosive || variantCfg?.effect === 'magma'),
      fuelTanker: Boolean(spec.fuelTanker),
      shieldAura: Boolean(spec.shieldAura), suicide: Boolean(spec.suicide),
      mortar: Boolean(spec.mortar), mlrs: Boolean(spec.mlrs),
      sniper: Boolean(spec.sniper),
      sniperCharge: 0,
      sniperChargeDur: variantCfg?.chargeSec || 4.05,
      sniperCool: 0.55,
      sniperAnchorZ: -52.0 - Math.random() * 4.0,
      sniperLockX: x,
      sniperLocked: false,
      sniperLockCuePlayed: false,
      sniperShotSpeed: variantCfg?.shotSpeed || 126,
      moveStyle: chEvoSpec?.moveStyle || 'straight',
      mineEffect: variantCfg?.effect || null,
      hover: Boolean(variantCfg?.hover),
      suicideState: spec.suicide ? 'approach' : '', suicideTimer: 0.65,
      destructible: Boolean(spec.destructible), rescue: isRescue,
      rescueProgress: 0, rescued: false,
      changedLane: false, blinkTimer: 0, laneDir: 0, targetX: x,
      hoverTimer: spec.airborne ? 2.4 : 0, swayPhase: Math.random() * 6.28, nearMissed: false,
      burnTimer: 0, burnDps: 0, burnTickCd: 0,
      acidTimer: 0, acidDps: 0, acidTickCd: 0,
      slowTimer: 0, slowFactor: 1.0, hitFlashTimer: 0
    });
    if (eliteDef && eliteDef.stars >= 5) {
      const isArE = document.documentElement.lang !== 'en';
      this._addFloat3D(x, 3.0, Math.max(-28, zOffset + 35), '\u2605\u2605\u2605\u2605\u2605 ' + (isArE ? eliteDef.nameAr : eliteDef.nameEn), '#facc15', false);
    }
  }

  _queueWave() {
    this.waveCount += 1;
    if (this.isPrologue) {
      const l = this.waveCount % 4;
      this._spawnEnemy('car', l, -66);
      this._spawnEnemy('barrel', (l + 1) % 4, -66);
      this._spawnEnemy('bike', (l + 2) % 4, -76);
      return;
    }

    if (this.isConvoyStage && this.waveCount === 2) {
      this._addFloat3D(0, 3.0, -12, t('floatConvoyAmbush'), '#facc15', false);
    }
    if (this.isConvoyStage && this.waveCount % 3 === 0) {
      const cLane = 1 + (this.waveCount % 2);
      this._spawnEnemy('loot_truck', cLane, -72);
      this._spawnEnemy('car', cLane === 1 ? 2 : 1, -78);
      this._spawnEnemy('bike', 0, -84);
      return;
    }

    // v4.2.0 (#420): 12 Choreographed Tactical Waves with guaranteed fair dodge corridors!
    if (this.endlessTransitionRemain > 0) return;
    const chNow = this.chapterCfg?.chapter || 1;
    const hasActiveRescue = this.enemies.some((en) => en.active && en.rescue);
    const rescueGapOk = (performance.now() - (this._lastRescueAt || 0)) > 18000;
    const allowRescue = this.runMode === 'campaign' && !hasActiveRescue && rescueGapOk && this.rescuesSpawned < (this.stage <= 3 ? 1 : 2) && (this.meters / Math.max(1, this.targetMeters)) < 0.56 && this.waveCount >= 3;
    const isEndl = this.runMode === 'endless' || this.runMode === 'skill_league';
    const cycleM = isEndl ? (this.meters % (ENDLESS_CONFIG.bossStepMeters + (ENDLESS_CONFIG.transitionMeters || 500))) : 0;
    if (!this._elite4SpawnedThisPhase && ((this.runMode === 'campaign' && this.wavePhase >= 2) || (isEndl && cycleM >= 1500))) {
      this._elite4SpawnedThisPhase = true;
      this._spawnEnemy('biome_elite_4', (this.waveCount % 2) === 0 ? 1 : 2, -70);
      this._spawnEnemy('bike', 0, -66);
      this._spawnEnemy('barrel', 3, -76);
      return;
    }
    if (!this._elite5SpawnedThisPhase && ((this.runMode === 'campaign' && this.wavePhase >= 3) || (isEndl && cycleM >= 3300))) {
      this._elite5SpawnedThisPhase = true;
      this._spawnEnemy('biome_elite_5', (this.waveCount % 2) === 0 ? 2 : 1, -72);
      this._spawnEnemy('car', 3, -68);
      this._spawnEnemy('mine', 0, -82);
      return;
    }
    const waveDef = pickChoreographedWave({
      chapter: chNow,
      wavePhase: this.wavePhase || 1,
      runMode: this.runMode,
      difficulty: this.difficulty || 'normal',
      lastId: this._lastWaveId || '',
      allowRescue
    });
    this._lastWaveId = waveDef.id;
    const flip = (this.waveCount % 2) === 0;
    const spawns = waveDef.build(flip);
    for (const sp of spawns) {
      this._spawnEnemy(sp.type, sp.lane, sp.z);
    }
    if (this.difficulty === 'nightmare' && this.runMode === 'campaign' && (this.waveCount % 2 === 1)) {
      const flankLane = flip ? 0 : 3;
      this._spawnEnemy(chNow >= 2 ? 'suicide_drone' : 'bike', flankLane, -90);
    }
    // v6.0.0: Tactical Long-Range Sniper spawn (max 1 active at once so player always has clean dodge skill play!)
    const activeSnipers = this.enemies.reduce((acc, en) => acc + (en.active && en.sniper ? 1 : 0), 0);
    const sniperDue = this.waveCount >= 2 && (this.waveCount % 3 === 2 || (chNow >= 6 && this.waveCount % 2 === 0));
    if (!this.boss?.active && activeSnipers === 0 && sniperDue) {
      const sLane = flip ? 3 : 0;
      const altLane = flip ? 1 : 2;
      if (this._isLaneClear(LANE_CENTERS_3D[sLane], -74, 7.0)) this._spawnEnemy('sniper', sLane, -74);
      else if (this._isLaneClear(LANE_CENTERS_3D[altLane], -74, 7.0)) this._spawnEnemy('sniper', altLane, -74);
    }
  }


    _resolveBossCombatProfile(bCfg) {
    const id = String(bCfg?.id || '');
    const arch = String(bCfg?.archetype || '');
    // v6.0.3: Unique signature combat profiles across ALL 25 Campaign + 10 Raid Bosses (NO consecutive repeats!)
    if (id === 'boss_01_juggernaut') {
      return {
        pattern: 'gatling_stream', elem: 'fire',
        projCol: 0xf97316, laserCore: 0xfef08a, laserOuter: 0xf97316,
        phase2Sprite: 'eproj_03_heavy_shell', laserSprite: 'eproj_05_laser_needle',
        specKind: 'armored_ram_charge',
        specAr: '\ud83d\udd25 \u0627\u0644\u0627\u0646\u062f\u0641\u0627\u0639 \u0627\u0644\u0645\u062f\u0631\u0651\u0639 \u0627\u0644\u0633\u0627\u062d\u0642!',
        specEn: 'ARMORED RAM CHARGE!'
      };
    }
    if (id === 'boss_02_twin_heli') {
      return {
        pattern: 'rocket_salvo', elem: 'solar',
        projCol: 0xfb923c, laserCore: 0xe0f2fe, laserOuter: 0x38bdf8,
        phase2Sprite: 'eproj_02_heli_rocket', laserSprite: 'eproj_05_laser_needle',
        specKind: 'carpet_missile_strike',
        specAr: '\ud83d\ude80 \u0642\u0635\u0641 \u0635\u0627\u0631\u0648\u062e\u064a \u062c\u0648\u064a \u0645\u062a\u062f\u0631\u0651\u062c!',
        specEn: 'SWEEPING CARPET SALVO!'
      };
    }
    if (id === 'boss_03_laser_crawler') {
      return {
        pattern: 'long_track_laser', elem: 'laser',
        projCol: 0xf43f5e, laserCore: 0xffffff, laserOuter: 0xf43f5e,
        phase2Sprite: 'eproj_05_laser_needle', laserSprite: 'eproj_05_laser_needle',
        specKind: 'twin_laser_scissors',
        specAr: '\u26a1 \u0645\u0642\u0635 \u0627\u0644\u0644\u064a\u0632\u0631 \u0627\u0644\u0643\u0627\u0633\u062d!',
        specEn: 'TWIN SWEEPING LASER SCISSORS!'
      };
    }
    if (id === 'boss_04_cryo_plow' || id === 'raid_boss_02_zero') {
      return {
        pattern: 'cryo_spiral', elem: 'cryo',
        projCol: 0x67e8f9, laserCore: 0xe0f7ff, laserOuter: 0x38bdf8,
        phase2Sprite: 'eproj_06_cryo_spike', laserSprite: 'eproj_06_cryo_spike',
        specKind: 'cryo_shatter_blizzard',
        specAr: '\u2744 \u062c\u062f\u0627\u0631 \u0627\u0644\u062c\u0644\u064a\u062f \u0648\u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0635\u0642\u064a\u0639!',
        specEn: 'CRYO BARRIER BLIZZARD!'
      };
    }
    if (id === 'boss_05_drill_rig') {
      return {
        pattern: 'gatling_stream', elem: 'fire',
        projCol: 0xf59e0b, laserCore: 0xfef08a, laserOuter: 0xf59e0b,
        phase2Sprite: 'eproj_03_heavy_shell', laserSprite: 'eproj_03_heavy_shell',
        specKind: 'drill_rockslide_rush',
        specAr: '\u26cf \u0627\u0646\u0647\u064a\u0627\u0631 \u0627\u0644\u0646\u0641\u0642 \u0648\u0627\u0646\u062f\u0641\u0627\u0639 \u0627\u0644\u062d\u0641\u0651\u0627\u0631!',
        specEn: 'ROCKSLIDE & DRILL RUSH!'
      };
    }
    if (id === 'boss_06_heavy_gunship' || id === 'boss_21_iron_matriarch' || id === 'raid_boss_07_swarm') {
      return {
        pattern: 'rocket_salvo', elem: 'solar',
        projCol: 0xf97316, laserCore: 0xfef08a, laserOuter: 0xf97316,
        phase2Sprite: 'eproj_07_mlrs_salvo', laserSprite: 'eproj_02_heli_rocket',
        specKind: 'drone_swarm_barrage',
        specAr: '\ud83d\udef8 \u0647\u062c\u0648\u0645 \u0633\u0631\u0628 \u0627\u0644\u062f\u0631\u0648\u0646\u0632 \u0627\u0644\u0627\u0646\u062a\u062d\u0627\u0631\u064a!',
        specEn: 'SUICIDE DRONE SWARM SIEGE!'
      };
    }
    if (id === 'boss_07_swamp_mech' || id === 'raid_boss_04_venom') {
      return {
        pattern: 'dense_fan', elem: 'acid',
        projCol: 0x4ade80, laserCore: 0xdcfce7, laserOuter: 0x22c55e,
        phase2Sprite: 'eproj_08_acid_glob', laserSprite: 'eproj_08_acid_glob',
        specKind: 'venom_acid_deluge',
        specAr: '\u2622 \u0637\u0648\u0641\u0627\u0646 \u0627\u0644\u062d\u0645\u0636 \u0648\u0627\u0644\u0623\u0644\u063a\u0627\u0645 \u0627\u0644\u0633\u0627\u0645\u0629!',
        specEn: 'TOXIC ACID & MINE DELUGE!'
      };
    }
    if (id === 'boss_08_hydro_tank' || id === 'raid_boss_05_sonic') {
      return {
        pattern: 'dense_fan', elem: 'sonic',
        projCol: 0x38bdf8, laserCore: 0xe0f2fe, laserOuter: 0x0ea5e9,
        phase2Sprite: 'eproj_04_plasma_orb', laserSprite: 'eproj_05_laser_needle',
        specKind: 'hydro_tidal_sweep',
        specAr: '\ud83c\udf0a \u0627\u0644\u0645\u0648\u062c\u0629 \u0627\u0644\u0635\u0648\u062a\u064a\u0629 \u0627\u0644\u0645\u062a\u0645\u0648\u0651\u062c\u0629!',
        specEn: 'SONIC TIDAL WAVE SWEEP!'
      };
    }
    if (id === 'boss_09_scrap_rig') {
      return {
        pattern: 'gatling_stream', elem: 'fire',
        projCol: 0xfb923c, laserCore: 0xfef08a, laserOuter: 0xea580c,
        phase2Sprite: 'eproj_03_heavy_shell', laserSprite: 'eproj_07_mlrs_salvo',
        specKind: 'scrap_barrel_storm',
        specAr: '\ud83d\udca3 \u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0628\u0631\u0627\u0645\u064a\u0644 \u0627\u0644\u0645\u062a\u0641\u062c\u0631\u0629!',
        specEn: 'EXPLOSIVE SCRAP BARREL STORM!'
      };
    }
    if (id === 'boss_10_isotope_carrier') {
      return {
        pattern: 'long_track_laser', elem: 'acid',
        projCol: 0x4ade80, laserCore: 0xffffff, laserOuter: 0x22c55e,
        phase2Sprite: 'eproj_08_acid_glob', laserSprite: 'eproj_05_laser_needle',
        specKind: 'isotope_radiation_grid',
        specAr: '\u2622 \u0634\u0628\u0643\u0629 \u0627\u0644\u0625\u0634\u0639\u0627\u0639 \u0627\u0644\u0646\u0648\u0648\u064a!',
        specEn: 'ISOTOPE RADIATION GRID!'
      };
    }
    if (id === 'boss_11_sky_mothership') {
      return {
        pattern: 'rocket_salvo', elem: 'solar',
        projCol: 0x38bdf8, laserCore: 0xe0f2fe, laserOuter: 0x0ea5e9,
        phase2Sprite: 'eproj_02_heli_rocket', laserSprite: 'eproj_05_laser_needle',
        specKind: 'mothership_orbital_strike',
        specAr: '\ud83d\udef0 \u0627\u0644\u0642\u0635\u0641 \u0627\u0644\u0645\u062f\u0627\u0631\u064a \u0644\u0644\u0633\u0641\u064a\u0646\u0629 \u0627\u0644\u0623\u0645!',
        specEn: 'MOTHERSHIP ORBITAL STRIKE!'
      };
    }
    if (id === 'boss_12_molten_walker' || id === 'boss_18_solar_colossus') {
      return {
        pattern: 'dense_fan', elem: 'fire',
        projCol: 0xf97316, laserCore: 0xfef08a, laserOuter: 0xf59e0b,
        phase2Sprite: 'eproj_09_magma_orb', laserSprite: 'eproj_09_magma_orb',
        specKind: 'solar_flare_nova',
        specAr: '\u2600 \u0627\u0646\u0641\u062c\u0627\u0631 \u0627\u0644\u062a\u0648\u0647\u0651\u062c \u0627\u0644\u0634\u0645\u0633\u064a!',
        specEn: 'SOLAR FLARE NOVA!'
      };
    }
    if (id === 'boss_14_meteor_crusher') {
      return {
        pattern: 'gatling_stream', elem: 'fire',
        projCol: 0xfb923c, laserCore: 0xfef08a, laserOuter: 0xf97316,
        phase2Sprite: 'eproj_09_magma_orb', laserSprite: 'eproj_03_heavy_shell',
        specKind: 'meteor_bombardment',
        specAr: '\u2604 \u0648\u0627\u0628\u0644 \u0627\u0644\u0646\u064a\u0627\u0632\u0643 \u0627\u0644\u0633\u0627\u062d\u0642!',
        specEn: 'METEOR SHOWER BOMBARDMENT!'
      };
    }
    if (id === 'boss_15_gravity_weaver' || id === 'raid_boss_06_singularity') {
      return {
        pattern: 'void_vortex', elem: 'void',
        projCol: 0xa855f7, laserCore: 0xf5d0fe, laserOuter: 0xa855f7,
        phase2Sprite: 'eproj_10_rift_bolt', laserSprite: 'eproj_10_rift_bolt',
        specKind: 'singularity_void_storm',
        specAr: '\ud83c\udf00 \u062f\u0648\u0627\u0645\u0629 \u0627\u0644\u062b\u0642\u0628 \u0627\u0644\u0623\u0633\u0648\u062f!',
        specEn: 'SINGULARITY GRAVITY VORTEX!'
      };
    }
    if (id === 'boss_16_storm_leviathan' || id === 'raid_boss_03_zeus') {
      return {
        pattern: 'lightning_zigzag', elem: 'volt',
        projCol: 0x22d3ee, laserCore: 0xe0f2fe, laserOuter: 0x22d3ee,
        phase2Sprite: 'eproj_05_laser_needle', laserSprite: 'eproj_05_laser_needle',
        specKind: 'thunder_cage',
        specAr: '\u26a1 \u0642\u0641\u0635 \u0627\u0644\u0635\u0648\u0627\u0639\u0642 \u0627\u0644\u0645\u062f\u0645\u0651\u0631!',
        specEn: 'THUNDERBOLT CAGE STRIKE!'
      };
    }
    if (id === 'boss_17_void_reaper' || id === 'boss_22_rift_phantom') {
      return {
        pattern: 'void_vortex', elem: 'void',
        projCol: 0xc084fc, laserCore: 0xffffff, laserOuter: 0xa855f7,
        phase2Sprite: 'eproj_10_rift_bolt', laserSprite: 'eproj_05_laser_needle',
        specKind: 'void_blink_ambush',
        specAr: '\ud83d\udc7b \u0643\u0645\u064a\u0646 \u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0627\u0644\u0634\u0628\u062d\u064a!',
        specEn: 'PHANTOM BLINK AMBUSH!'
      };
    }
    if (id === 'boss_19_chrono_behemoth' || id === 'raid_boss_09_chrono') {
      return {
        pattern: 'cryo_spiral', elem: 'void',
        projCol: 0x38bdf8, laserCore: 0xfef08a, laserOuter: 0x818cf8,
        phase2Sprite: 'eproj_10_rift_bolt', laserSprite: 'eproj_05_laser_needle',
        specKind: 'chrono_pulse_barrage',
        specAr: '\u23f3 \u0646\u0628\u0636 \u0627\u0644\u0632\u0645\u0646 \u0627\u0644\u0645\u062a\u0633\u0627\u0631\u0639!',
        specEn: 'CHRONO ACCELERATION PULSE!'
      };
    }
    if (id === 'boss_20_quantum_prism' || id === 'raid_boss_08_prism') {
      return {
        pattern: 'long_track_laser', elem: 'plasma',
        projCol: 0xe879f9, laserCore: 0xffffff, laserOuter: 0xe879f9,
        phase2Sprite: 'eproj_05_laser_needle', laserSprite: 'eproj_05_laser_needle',
        specKind: 'prism_refraction_matrix',
        specAr: '\ud83d\udc8e \u0645\u0635\u0641\u0648\u0641\u0629 \u0627\u0646\u0643\u0633\u0627\u0631 \u0627\u0644\u0645\u0648\u0634\u0648\u0631!',
        specEn: 'PRISM REFRACTION MATRIX!'
      };
    }
    if (id === 'boss_23_twin_wardens') {
      return {
        pattern: 'rocket_salvo', elem: 'omega',
        projCol: 0xfacc15, laserCore: 0xffffff, laserOuter: 0x38bdf8,
        phase2Sprite: 'eproj_10_rift_bolt', laserSprite: 'eproj_05_laser_needle',
        specKind: 'twin_pincer_overload',
        specAr: '\u2694 \u0643\u0645\u0651\u0627\u0634\u0629 \u0627\u0644\u062d\u0627\u0631\u0633\u064e\u064a\u0646 \u0627\u0644\u0645\u0632\u062f\u0648\u062c\u0629!',
        specEn: 'TWIN WARDEN PINCER!'
      };
    }
    if (id === 'boss_24_rift_emperor' || id === 'raid_boss_10_omega') {
      return {
        pattern: 'omega_omni', elem: 'omega',
        projCol: 0xfacc15, laserCore: 0xffffff, laserOuter: 0xc084fc,
        phase2Sprite: 'eproj_10_rift_bolt', laserSprite: 'eproj_05_laser_needle',
        specKind: 'emperor_cataclysm',
        specAr: '\ud83d\udc51 \u0643\u0627\u0631\u062b\u0629 \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0633\u064a\u0627\u062f\u064a!',
        specEn: 'SOVEREIGN RIFT CATACLYSM!'
      };
    }
    if (arch === 'molten' || id === 'raid_boss_01_ignis') {
      return {
        pattern: 'dense_fan', elem: 'fire',
        projCol: 0xf97316, laserCore: 0xfef08a, laserOuter: 0xf97316,
        phase2Sprite: 'eproj_09_magma_orb', laserSprite: 'eproj_09_magma_orb',
        specKind: 'magma_inferno_lanes',
        specAr: '\ud83c\udf0b \u0637\u0648\u0641\u0627\u0646 \u0627\u0644\u0635\u0647\u0627\u0631\u0629 \u0627\u0644\u062d\u0627\u0631\u0642!',
        specEn: 'MAGMA INFERNO LANES!'
      };
    }
    // boss_13_omega_dreadnought & fallback Sovereign
    return {
      pattern: 'omega_omni', elem: 'omega',
      projCol: 0xfacc15, laserCore: 0xffffff, laserOuter: 0xfacc15,
      phase2Sprite: 'eproj_10_rift_bolt', laserSprite: 'eproj_05_laser_needle',
      specKind: 'omega_supernova_protocol',
      specAr: '\u2604 \u0628\u0631\u0648\u062a\u0648\u0643\u0648\u0644 \u0623\u0648\u0645\u064a\u063a\u0627 \u0627\u0644\u062e\u0627\u0631\u0642!',
      specEn: 'OMEGA SUPERNOVA PROTOCOL!'
    };
  }

  _resolveBossEntranceStyle(bCfg) {
    const id = String(bCfg?.id || '');
    const arch = String(bCfg?.archetype || '');
    if (arch === 'aerial' || /heli|gunship|mothership|leviathan|swarm/.test(id)) {
      return { style: 'aerial_dive', ar: '\u2708 \u0647\u0628\u0648\u0637 \u062c\u0648\u064a \u0643\u0627\u0633\u062d!', en: 'AERIAL DIVE ASSAULT!', col: '#38bdf8' };
    }
    if (arch === 'molten' || /ignis|molten|solar/.test(id)) {
      return { style: 'magma_eruption', ar: '\ud83c\udf0b \u062b\u0648\u0631\u0627\u0646 \u0627\u0644\u0635\u0647\u0627\u0631\u0629!', en: 'MAGMA ERUPTION!', col: '#f97316' };
    }
    if (/cryo|zero/.test(id)) {
      return { style: 'cryo_blizzard', ar: '\u2744 \u0639\u0627\u0635\u0641\u0629 \u0627\u0644\u0635\u0641\u0631 \u0627\u0644\u0645\u0637\u0644\u0642!', en: 'ABSOLUTE ZERO DRIFT!', col: '#67e8f9' };
    }
    if (/isotope|prism|zeus/.test(id)) {
      return { style: 'lightning_blink', ar: '\u26a1 \u0648\u0645\u064a\u0636 \u0627\u0644\u0635\u0648\u0627\u0639\u0642!', en: 'THUNDER BLINK STRIKE!', col: '#22d3ee' };
    }
    if (/gravity|void|chrono|phantom|singularity/.test(id)) {
      return { style: 'void_portal', ar: '\ud83c\udf00 \u0627\u0646\u0628\u062b\u0627\u0642 \u0645\u0646 \u0627\u0644\u0635\u062f\u0639!', en: 'RIFT PORTAL EMERGENCE!', col: '#c084fc' };
    }
    if (arch === 'omega' || /omega|meteor|warden|emperor/.test(id)) {
      return { style: 'orbital_drop', ar: '\u2604 \u0633\u0642\u0648\u0637 \u0645\u062f\u0627\u0631\u064a \u062e\u0627\u0631\u0642!', en: 'ORBITAL METEOR DROP!', col: '#facc15' };
    }
    return { style: 'heavy_juggernaut', ar: '\ud83d\udee1 \u0632\u062d\u0641 \u0627\u0644\u0639\u0645\u0644\u0627\u0642 \u0627\u0644\u0645\u062f\u0631\u0651\u0639!', en: 'ARMORED JUGGERNAUT CHARGE!', col: '#f59e0b' };
  }

  _spawnBoss3D() {
    const cfg = IE_REGISTRY.getBossSafe(this.bossId);
    const ent = this._resolveBossEntranceStyle(cfg);
    const combatProf = this._resolveBossCombatProfile(cfg);
    const rig = buildBossRig3D(cfg);
    const startY = ent.style === 'aerial_dive' ? 22 : (ent.style === 'orbital_drop' ? 32 : (ent.style === 'magma_eruption' ? -10 : 0));
    const startZ = (ent.style === 'magma_eruption' || ent.style === 'void_portal' || ent.style === 'orbital_drop') ? -18.5 : -76;
    rig.root.position.set(0, startY, startZ);
    if (ent.style === 'void_portal') rig.root.scale.setScalar(0.06);
    this.entityGroup.add(rig.root);
    for (const p of this.vfx.projectiles) if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
    // v3.9.10: Clear all stray enemies & civilians so zero cars clip into the Boss arena!
    for (const en of this.enemies) {
      if (!en.active) continue;
      en.active = false;
      disposeDisposable(en.rig.root);
      this.entityGroup.remove(en.rig.root);
    }
    this.enemies = [];

    const isRaidMode = this.runMode === 'raid';
    const isEndlessMode = this.runMode === 'endless' || this.runMode === 'skill_league';
    // v4.8.2 P0: Adaptive Endless Boss HP (true 50-65s battles at ANY loadout!) + 60-75s Campaign Bosses
    const chN = Math.max(1, Number(this.chapterCfg?.chapter || 1));
    // v5.9.9: Calibrated 60-90s epic Campaign Boss battles at Lv.1-30 Book 1 progression!
    const campBossScale = chN <= 6
      ? (8.50 + (chN - 1) * 0.85)
      : Math.max(2.35, 12.75 * Math.pow(0.914, chN - 6));
    let maxHp = 8500;
    if (!this.isPrologue) {
      if (isEndlessMode) {
        const priDps = (typeof getWeaponCombatStats === 'function' && this.loadout?.primary)
          ? (getWeaponCombatStats(this.loadout.primary, this.loadout.primaryLv || 1)?.dps || 120)
          : calcScaledPower((this.loadout?.primary?.stats?.damage || 22) * (this.loadout?.primary?.stats?.fireRate || 5.4), this.loadout?.primaryLv || 1);
        const sideDps = (typeof getWeaponCombatStats === 'function' && this.loadout?.side)
          ? (getWeaponCombatStats(this.loadout.side, this.loadout.sideLv || 1)?.dps || 35)
          : calcScaledPower((this.loadout?.side?.stats?.damage || 14) * (this.loadout?.side?.stats?.fireRate || 2.2), this.loadout?.sideLv || 1);
        const drnDps = this.loadout?.drone
          ? ((typeof getWeaponCombatStats === 'function')
            ? (getWeaponCombatStats(this.loadout.drone, this.loadout.droneLv || 1)?.dps || 25)
            : calcScaledPower((this.loadout.drone.stats?.damage || 12) * (this.loadout.drone.stats?.fireRate || 2.6), this.loadout?.droneLv || 1))
          : 0;
        const estDps = Math.max(110, priDps + sideDps + drnDps);
        const targetSec = 88 + Math.min(54, this.endlessBossKills * 14);
        const adaptiveHp = Math.round(estDps * targetSec);
        const floorHp = Math.round((cfg.baseHp || 1850) * (9.5 + this.endlessBossKills * 3.8));
        maxHp = Math.max(floorHp, adaptiveHp);
      } else {
        const scale = isRaidMode ? 2.25 : campBossScale;
        const diffBossHp = this.runMode === 'campaign' ? (this.diffCfg?.hpMult || 1.0) : 1.0;
        maxHp = Math.round((cfg.baseHp || 1350) * scale * diffBossHp);
      }
    }
    // v4.8.4: 22% Left / 22% Right / 56% Core for longer Phase 2 & 3 Laser/Enrage showdown
    if (this.isPrologue) maxHp = Math.round(maxHp * 75);
    const tHp = Math.round(maxHp * 0.22);
    const cHp = Math.max(200, maxHp - tHp * 2);

    this.boss = {
      active: true, cfg, rig,
      x: 0, z: startZ, targetZ: -18.5,
      introStyle: ent.style, introTagAr: ent.ar, introTagEn: ent.en, introCol: ent.col,
      introTimer: 2.35, introDur: 2.35, introStep: 0, introFxCd: 0.08,
      combatProf, patternCycle: 0, burstShotsLeft: 0, burstCd: 0, spiralAngle: 0,
      special50Used: false, specialActive: false, specialTimer: 0, specialPhase: 'idle',
      specialTickCd: 0, specialSafeLane: 1, specialBannerTimer: 0,
      hp: maxHp, maxHp,
      phaseNum: 1,
      leftTurret: { hp: tHp, maxHp: tHp, alive: true, xOff: -2.25, zOff: 1.25, smokeCd: 0 },
      rightTurret: { hp: tHp, maxHp: tHp, alive: true, xOff: 2.25, zOff: 1.25, smokeCd: 0 },
      core: { hp: cHp, maxHp: cHp, shieldActive: true },
      // v5.9.9: 120s enrage timer so 60-90s Boss battles never auto-wipe mid-showdown!
      enrageTimer: Math.max(115, (cfg.enrageSec || 65) + 55), enraged: false,
      fireTimer: 1.4, phase: 0,
      laserState: 'idle', laserTimer: 3.0, laserTargetX: 0, laserSweepDir: 1, laserDmgCd: 0,
      escortTimer: 7.5, shieldHintCd: 0, hitFlashTimer: 0, hitFlashCd: 0, telegraphFired: false
    };
    audio.playBossWarning();
    audio.setBossMusic(true); audio.setBossPhase?.(1);
    haptics.heavy();
    bus.emit('boss:spawned', { boss: cfg });
    this.boss.pendingIntroTaunt = true;
    if (rig.sweepBeamMat) rig.sweepBeamMat.color.setHex(combatProf.laserCore);
    if (rig.beamOuterMat) rig.beamOuterMat.color.setHex(combatProf.laserOuter);
    if (rig.sweepWarnMat) rig.sweepWarnMat.color.setHex(combatProf.projCol);
  }

  _spawnCoinFountain3D(x, z, amount = 1, allowDirect = false) {
    // v6.0.7: Enemy coin drops disabled — coins are now placed on the road (Subway Surfers 10%/30%/60% system)!
    if (!allowDirect) return;
    const total = Math.max(1, Math.round(amount));
    this._spawnRoadCoinFormation(total, 'straight', z, x);
  }

  // v6.0.7: Subway Surfers Road Coin Formation Spawner (straight, diagonal, zigzag, victory_runway)
  _getV608CoinSlot() {
    if (!this._v608CoinPool) this._v608CoinPool = [];
    for (let i = 0; i < this._v608CoinPool.length; i++) {
      if (!this._v608CoinPool[i].inUse) return this._v608CoinPool[i];
    }
    if (this._v608CoinPool.length >= 48) return null;
    const mesh = new THREE.Mesh(this.coinGeo, this.coinMat);
    mesh.scale.setScalar(1.48);
    mesh.visible = false;
    this.pickupGroup.add(mesh);
    const slot = { inUse: false, kind: 'coin', mesh };
    this._v608CoinPool.push(slot);
    return slot;
  }

  _spawnRoadCoinFormation(totalValue, pattern = 'straight', startZ = -108, forcedLaneX = null) {
    const valInt = Math.max(1, Math.round(totalValue || 0));
    if (valInt <= 0) return 0;
    const lanes = [-5.4, -2.7, 0, 2.7, 5.4];
    const baseLaneIdx = (typeof forcedLaneX === 'number' && Number.isFinite(forcedLaneX))
      ? lanes.reduce((bi, lx, idx) => Math.abs(lx - forcedLaneX) < Math.abs(lanes[bi] - forcedLaneX) ? idx : bi, 2)
      : Math.floor(Math.random() * lanes.length);

    let pieces = Math.min(valInt, pattern === 'victory_runway' ? 20 : (pattern === 'straight' ? 5 : 6));
    if (pieces < 1) pieces = 1;
    const per = Math.floor(valInt / pieces);
    const rem = valInt - per * pieces;
    const spacingZ = pattern === 'victory_runway' ? 1.85 : 4.2;
    let spawnedVal = 0;

    for (let i = 0; i < pieces; i++) {
      const slot = this._getV608CoinSlot();
      const coinVal = per + (i === 0 ? rem : 0);
      if (coinVal <= 0) continue;
      if (!slot) {
        if (pattern === 'victory_runway') {
          this._addRoadCoins(coinVal);
          spawnedVal += coinVal;
        }
        continue;
      }
      let laneIdx = baseLaneIdx;
      if (pattern === 'diagonal') {
        const dir = baseLaneIdx <= 2 ? 1 : -1;
        laneIdx = Math.max(0, Math.min(lanes.length - 1, baseLaneIdx + Math.floor(i / 2) * dir));
      } else if (pattern === 'zigzag') {
        const step = (i % 2 === 0) ? 0 : (baseLaneIdx >= 3 ? -1 : 1);
        laneIdx = Math.max(0, Math.min(lanes.length - 1, baseLaneIdx + step));
      } else if (pattern === 'victory_runway') {
        const pat = [2, 1, 3, 2, 0, 4];
        laneIdx = pat[i % pat.length];
      }
      const cx = lanes[laneIdx];
      const cz = startZ - i * spacingZ;
      slot.inUse = true;
      const mesh = slot.mesh;
      mesh.position.set(cx, 0.92, cz);
      mesh.visible = true;
      this.pickups.push({
        active: true, kind: 'coin', mesh, poolSlot: slot,
        x: cx, y: 0.92, z: cz,
        vx: 0, vy: 0, vz: 0, popTimer: 0,
        value: coinVal
      });
      spawnedVal += coinVal;
    }
    return spawnedVal;
  }

  // v6.0.7: Subway Surfers Road Coin Director — 10% Start (0-35%) | 30% Mid (35-90%) | 60% Victory Runway!
  // ============================================================================
  // v6.0.13: 8 Horizon-Rushing Biome Lane Strikes + Cascading Warning Arrows (vvv)
  // Strikes launch from the horizon (z = -92) straight down the lane at the car!
  // ============================================================================
  _getBiomeStrikeStyle(forcedIdx = null) {
    const ch = this.chapterCfg?.chapter || Math.ceil(Math.max(1, this.stage || 1) / 7);
    const dyePalette = [0xef4444, 0xf97316, 0xd946ef, 0xfacc15, 0x22c55e, 0xec4899];
    const randDye = dyePalette[Math.floor(Math.random() * dyePalette.length)];
    const styles = [
      { id: 1, file: '01_missile',   warnHex: randDye, beamHex: randDye, labelAr: 'صاروخ باليستي!',   labelEn: 'MISSILE STRIKE!' },
      { id: 2, file: '02_cryo',      warnHex: randDye, beamHex: randDye, labelAr: 'نيزك جليدي!',     labelEn: 'CRYO METEOR!' },
      { id: 3, file: '03_magma',     warnHex: randDye, beamHex: randDye, labelAr: 'قذيفة صهارة!',    labelEn: 'MAGMA STRIKE!' },
      { id: 4, file: '04_orbital',   warnHex: randDye, beamHex: randDye, labelAr: 'شعاع مداري!',     labelEn: 'ORBITAL BEAM!' },
      { id: 5, file: '05_lightning', warnHex: randDye, beamHex: randDye, labelAr: 'صاعقة رعدية!',    labelEn: 'LIGHTNING STRIKE!' },
      { id: 6, file: '06_acid',      warnHex: randDye, beamHex: randDye, labelAr: 'قذيفة حمضية!',    labelEn: 'ACID STRIKE!' },
      { id: 7, file: '07_airstrike', warnHex: randDye, beamHex: randDye, labelAr: 'قصف جوي عنقودي!', labelEn: 'AIR STRIKE!' },
      { id: 8, file: '08_asteroid',  warnHex: randDye, beamHex: randDye, labelAr: 'نيزك صخري!',      labelEn: 'ASTEROID STRIKE!' }
    ];
    if (typeof forcedIdx === 'number' && forcedIdx >= 0 && forcedIdx < 8) return styles[forcedIdx];
    if (ch === 1 || ch === 7 || ch === 15) return styles[Math.random() < 0.75 ? 0 : 7];
    if (ch === 5 || ch === 16) return styles[1];
    if (ch === 4 || ch === 11 || ch === 13) return styles[2];
    if (ch === 3 || ch === 14 || ch === 18) return styles[3];
    if (ch === 8 || ch === 12) return styles[4];
    if (ch === 10 || ch === 17) return styles[5];
    if (ch === 2 || ch === 9 || ch === 19) return styles[6];
    return styles[Math.floor(Math.random() * styles.length)];
  }

  _getChevronArrowTex() {
    if (this._v613ChevronTex) return this._v613ChevronTex;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 256);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(4, 0, 6, 256);
    ctx.fillRect(118, 0, 6, 256);

    ctx.fillStyle = '#ffffff';
    for (let y = 12; y < 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(18, y);
      ctx.lineTo(64, y + 36);
      ctx.lineTo(110, y);
      ctx.lineTo(110, y + 18);
      ctx.lineTo(64, y + 54);
      ctx.lineTo(18, y + 18);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 14);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._v613ChevronTex = tex;
    return tex;
  }

  _getLaneStrikeWarnTex() {
    if (this._v613WarnTex) return this._v613WarnTex;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath();
    ctx.moveTo(64, 10); ctx.lineTo(118, 112); ctx.lineTo(10, 112); ctx.closePath();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.96)';
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#fef08a';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 64, 78);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._v613WarnTex = tex;
    return tex;
  }

  _getBiomeStrikeSpriteTex(fileKey) {
    if (!this._v613StrikeTexMap) this._v613StrikeTexMap = {};
    if (this._v613StrikeTexMap[fileKey]) return this._v613StrikeTexMap[fileKey];
    const loader = new THREE.TextureLoader();
    const tex = loader.load(`assets/biome_strikes/${fileKey}.png`);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._v613StrikeTexMap[fileKey] = tex;
    return tex;
  }

  _ensureLaneStrikePool() {
    if (this._laneStrikePool) return this._laneStrikePool;
    this._laneStrikePool = [];
    const stripGeo = new THREE.PlaneGeometry(2.38, 96);
    stripGeo.rotateX(-Math.PI / 2);

    // Horizon-Rushing 3D Cross-Quad oriented along Z-axis!
    // Nose (v=0) is at z=+9.0 pointing directly at the player; tail (v=1) is at z=-9.0 toward the horizon!
    const rushGeo = new THREE.BufferGeometry();
    const hw = 2.6, hl = 9.0, yMid = 1.85, hy = 2.4;
    const vertices = new Float32Array([
      // Horizontal plane (slightly pitched up toward tail for dramatic 3rd-person visibility!)
      -hw, yMid - 0.35, +hl,   hw, yMid - 0.35, +hl,   -hw, yMid + 0.95, -hl,   hw, yMid + 0.95, -hl,
      // Vertical fin plane (gives full 3D volume from side angles & FPV!)
        0, yMid - hy*0.55, +hl,  0, yMid + hy*0.85, +hl,  0, yMid - hy*0.35, -hl,  0, yMid + hy*1.15, -hl
    ]);
    const uvs = new Float32Array([
      0, 0,  1, 0,  0, 1,  1, 1,
      0, 0,  1, 0,  0, 1,  1, 1
    ]);
    rushGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    rushGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    rushGeo.setIndex([0, 1, 2, 2, 1, 3,  4, 5, 6, 6, 5, 7]);

    const baseArrowTex = this._getChevronArrowTex();
    const warnTex = this._getLaneStrikeWarnTex();

    for (let i = 0; i < 6; i++) {
      const grp = new THREE.Group();
      grp.visible = false;

      const slotArrowTex = baseArrowTex.clone();
      slotArrowTex.needsUpdate = true;

      const stripMat = new THREE.MeshBasicMaterial({
        map: slotArrowTex, color: 0xef4444, transparent: true, opacity: 0.78,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(0, 0.14, -34);
      strip.renderOrder = 18;

      const strikeMat = new THREE.MeshBasicMaterial({
        color: 0xf97316, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const strikeMesh = new THREE.Mesh(rushGeo, strikeMat);
      strikeMesh.position.set(0, 0, -92);
      strikeMesh.visible = false;
      strikeMesh.renderOrder = 26;

      const spMat = new THREE.SpriteMaterial({
        map: warnTex, transparent: true, opacity: 0.98, depthTest: false
      });
      const warnSprite = new THREE.Sprite(spMat);
      warnSprite.scale.set(2.4, 2.4, 1);
      warnSprite.position.set(0, 2.1, -6);
      warnSprite.renderOrder = 28;

      grp.add(strip, strikeMesh, warnSprite);
      this.pickupGroup.add(grp);
      this._laneStrikePool.push({
        inUse: false, grp, strip, stripMat, slotArrowTex, strikeMesh, strikeMat, warnSprite, spMat,
        laneX: 0, phase: 'idle', timer: 0, delay: 0, hitDone: false, style: null,
        uvOffset: 0, strikeZ: -92, nextTrailZ: -80
      });
    }
    return this._laneStrikePool;
  }

  _clearBiomeLaneStrikes() {
    if (!this._laneStrikePool) return;
    for (const s of this._laneStrikePool) {
      s.inUse = false;
      s.phase = 'idle';
      if (s.grp) s.grp.visible = false;
      if (s.strikeMesh) s.strikeMesh.visible = false;
      if (s.warnSprite) s.warnSprite.visible = false;
    }
  }

  _spawnBiomeLaneStrike(laneX, delaySec = 0, forcedStyle = null) {
    const pool = this._ensureLaneStrikePool();
    const slot = pool.find(s => !s.inUse);
    if (!slot) return;
    const style = forcedStyle || this._getBiomeStrikeStyle();
    slot.inUse = true;
    slot.laneX = laneX;
    slot.delay = Math.max(0, delaySec);
    slot.phase = delaySec > 0 ? 'queued' : 'telegraph';
    slot.timer = 1.35 + (this._cards24Fx?.strikeWarnBonus || 0);
    slot.hitDone = false;
    slot.style = style;
    slot.uvOffset = 0;
    slot.strikeZ = -92;
    slot.nextTrailZ = -80;

    slot.grp.position.set(laneX, 0, 0);
    slot.stripMat.color.setHex(style.warnHex);
    slot.strikeMat.color.setHex(style.beamHex);
    slot.strikeMat.map = this._getBiomeStrikeSpriteTex(style.file);
    slot.strikeMat.needsUpdate = true;

    slot.strip.visible = true;
    slot.strikeMesh.visible = false;
    slot.strikeMesh.position.set(0, 0, -92);
    slot.warnSprite.visible = true;
    slot.grp.visible = (delaySec <= 0);

    if (delaySec <= 0) {
      audio.playBossAlarm?.();
      haptics.light?.();
      const isAr = document.documentElement.lang !== 'en';
      this._addFloat3D(laneX, 2.75, (this.pz || 8.5) - 9, `! ${isAr ? style.labelAr : style.labelEn}`, '#ef4444', false);
    }
  }

  _tickBiomeLaneStrikes(dt) {
    if (this.victoryCelebTimer > 0 || this.finisherTimer > 0 || this.defeatCinematicTimer > 0 || this.introTimer > 0 || this.isPrologue) {
      this._clearBiomeLaneStrikes();
      return;
    }
    const pool = this._ensureLaneStrikePool();

    for (let i = 0; i < pool.length; i++) {
      const s = pool[i];
      if (!s.inUse) continue;

      if (s.phase === 'queued') {
        s.delay -= dt;
        if (s.delay <= 0) {
          s.phase = 'telegraph';
          s.grp.visible = true;
          audio.playBossAlarm?.();
          haptics.light?.();
        }
        continue;
      }

      if (s.phase === 'telegraph') {
        s.timer -= dt;
        s.uvOffset = (s.uvOffset || 0) + dt * 5.6;
        if (s.slotArrowTex) s.slotArrowTex.offset.y = s.uvOffset;

        const pulse = 0.5 + 0.5 * Math.sin((1.35 - s.timer) * 24.0);
        s.stripMat.opacity = 0.45 + pulse * 0.48;
        const sc = 2.15 + pulse * 0.55;
        s.warnSprite.scale.set(sc, sc, 1);
        s.warnSprite.position.z = (this.pz || 8.5) - 10.5;

        if (s.timer <= 0) {
          // LAUNCH FROM HORIZON! Rockets straight down the lane toward the player!
          s.phase = 'rush';
          s.strikeZ = -92;
          s.nextTrailZ = -80;
          s.warnSprite.visible = false;
          s.strikeMesh.visible = true;
          s.strikeMesh.position.set(0, 0, s.strikeZ);
          s.strikeMat.opacity = 1.0;
          s.stripMat.opacity = 0.85;
          haptics.medium?.();
        }
      } else if (s.phase === 'rush') {
        const speed = 152.0; // Fast, thrilling horizon-to-player rush (~0.75s across full highway!)
        s.strikeZ += speed * dt;
        s.strikeMesh.position.set(0, 0, s.strikeZ);
        s.uvOffset = (s.uvOffset || 0) + dt * 9.0;
        if (s.slotArrowTex) s.slotArrowTex.offset.y = s.uvOffset;

        // Spawn fiery/elemental trail explosions as it tears down the lane!
        const bCol = s.style?.beamHex || 0xf97316;
        while (s.strikeZ >= s.nextTrailZ && s.nextTrailZ <= (this.pz || 8.5) + 6) {
          this.vfx?.spawnSparks?.(s.laneX, 1.2, s.nextTrailZ, bCol, 10);
          s.nextTrailZ += 16.0;
        }

        // Camera shake as it roars past the player!
        const pz = this.pz || 8.5;
        if (Math.abs(s.strikeZ - pz) < 10.0) {
          this.shakeMs = Math.max(this.shakeMs || 0, 220);
          this.shakeStrength = Math.max(this.shakeStrength || 1, 1.4);
        }

        // INSTANT KILL right when the oncoming strike hits the player's car!
        if (!s.hitDone && Math.abs(s.strikeZ - pz) < 5.5 && Math.abs((this.px || 0) - s.laneX) < 1.18) {
          if ((this.invulnTimer || 0) <= 0 && !this.cmdTransform?.active) {
            s.hitDone = true;
            this.vfx?.spawnExplosion?.(s.laneX, 1.5, pz, true, bCol);
            haptics.heavy?.();
            this._takePlayerDamage(999999, false);
          }
        }

        // Fade out cleanly after passing behind the player
        if (s.strikeZ > pz + 16) {
          s.inUse = false;
          s.phase = 'idle';
          s.grp.visible = false;
          s.strikeMesh.visible = false;
        }
      }
    }

    // Director: schedule next single or tactical pattern (Sweep / Pincer / Alternating / Targeted)
    this._laneStrikeCd = (this._laneStrikeCd ?? 7.5) - dt;
    if (this._laneStrikeCd > 0) return;

    const lanes = [-5.4, -2.7, 0, 2.7, 5.4];
    const ch = this.chapterCfg?.chapter || Math.ceil(Math.max(1, this.stage || 1) / 7);
    const pIdx = lanes.reduce((bi, lx, idx) => Math.abs(lx - (this.px || 0)) < Math.abs(lanes[bi] - (this.px || 0)) ? idx : bi, 2);
    const chosenStyle = this._getBiomeStrikeStyle();
    const pat = Math.random();

    if (pat < 0.28 && ch >= 4) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      const start = dir === 1 ? 0 : 4;
      for (let k = 0; k < 3; k++) {
        const laneIdx = start + k * dir;
        if (laneIdx >= 0 && laneIdx <= 4) this._spawnBiomeLaneStrike(lanes[laneIdx], k * 0.48, chosenStyle);
      }
    } else if (pat < 0.55 && ch >= 5) {
      const pair = Math.random() < 0.5 ? [0, 4] : [1, 3];
      pair.forEach(lIdx => this._spawnBiomeLaneStrike(lanes[lIdx], 0, chosenStyle));
    } else if (pat < 0.80 && ch >= 7) {
      const set = Math.random() < 0.5 ? [0, 2, 4] : [1, 3];
      set.forEach((lIdx, i) => this._spawnBiomeLaneStrike(lanes[lIdx], i * 0.42, chosenStyle));
    } else {
      this._spawnBiomeLaneStrike(lanes[pIdx], 0, chosenStyle);
    }

    this._laneStrikeCd = Math.max(6.8, 11.5 - ch * 0.20) + Math.random() * 3.0;
  }

  _tickCardCrate24(dt) {
    if (!this._stageRollsCardCrate || this.isPrologue || this.skillNormalized) return;
    if (!this._cardCrateSpawned && (this.meters || 0) >= 650) {
      this._cardCrateSpawned = true;
      const lanes = [-5.4, -2.7, 0, 2.7, 5.4];
      const lx = lanes[Math.floor(Math.random() * lanes.length)];
      this._cardCratePos = { x: lx, z: -86 };
      this._cardCrateActive = true;
      if (!this._cardCrateMesh) {
        const grp = new THREE.Group();
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(1.35, 1.35, 1.35),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xa855f7, emissiveIntensity: 0.9, metalness: 0.65, roughness: 0.25 })
        );
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(1.05, 1.45, 24),
          new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = -0.6;
        grp.add(box, ring);
        this._cardCrateMesh = grp;
        this.pickupGroup.add(grp);
      }
      this._cardCrateMesh.visible = true;
      this._cardCrateMesh.position.set(lx, 1.15, -86);
      const isAr = document.documentElement.lang !== 'en';
      this._addFloat3D(lx, 3.2, -32, isAr ? '🃏 صندوق بطاقة نادرة!' : '🃏 RARE CARD CRATE!', '#facc15', false);
      audio.playUpgrade?.();
    }
    if (!this._cardCrateActive || !this._cardCrateMesh) return;
    this._cardCratePos.z += 15.5 * dt;
    this._cardCrateMesh.position.set(this._cardCratePos.x, 1.15 + Math.sin(performance.now() * 0.006) * 0.22, this._cardCratePos.z);
    this._cardCrateMesh.rotation.y += dt * 2.8;
    const pz = this.pz || 8.5;
    if (Math.hypot((this.px || 0) - this._cardCratePos.x, pz - this._cardCratePos.z) < 2.35) {
      this._cardCrateActive = false;
      this._cardCratePicked = true;
      this._cardCrateMesh.visible = false;
      this.vfx?.spawnImpactRing?.(this.px, 1.0, pz, 0xfacc15, 3.6);
      this.vfx?.spawnSparks?.(this.px, 1.3, pz, 0xfde047, 18);
      audio.playUpgrade?.();
      haptics.success?.();
      const isAr = document.documentElement.lang !== 'en';
      this._addFloat3D(this.px, 2.8, pz, isAr ? '🃏 التقطت بطاقة! انجُ للنهاية!' : '🃏 CARD CRATE! SURVIVE TO UNLOCK!', '#fde047', false);
    } else if (this._cardCratePos.z > pz + 14) {
      this._cardCrateActive = false;
      this._cardCrateMesh.visible = false;
    }
  }

  _tickSubwayRoadCoins(dt) {
    if (this.victoryCelebTimer > 0 || this.finisherTimer > 0 || this.introTimer > 0) return;
    if (this.isPrologue || this.bossSpawned) return;
    this._roadCoinCd = (this._roadCoinCd ?? 1.4) - dt;
    if (this._roadCoinCd > 0) return;

    const cap = Math.max(1, this._getRoadCoinsCap());
    if (this.runMode === 'endless' || this.runMode === 'skill_league') {
      const remE = this._getRemainingCoinBudget(true);
      if (remE <= 0) { this._roadCoinCd = 3.0; return; }
      const chunkE = Math.min(remE, Math.max(3, Math.round(cap * 0.06)));
      const pats = ['straight', 'diagonal', 'zigzag'];
      this._spawnRoadCoinFormation(chunkE, pats[Math.floor(Math.random() * pats.length)], -112);
      this._roadCoinCd = 4.2 + Math.random() * 1.8;
      return;
    }

    const prog = Math.max(0, Math.min(1, (this.meters || 0) / Math.max(1, this.targetMeters || 1)));
    const startTarget = Math.max(1, Math.round(cap * 0.10));
    const midTarget = Math.max(1, Math.round(cap * 0.30));

    if (prog < 0.35) {
      const remStart = startTarget - (this._roadCoinsStartSpawned || 0);
      if (remStart > 0) {
        const chunk = Math.min(remStart, Math.max(2, Math.ceil(startTarget * 0.5)));
        const got = this._spawnRoadCoinFormation(chunk, 'straight', -108);
        this._roadCoinsStartSpawned = (this._roadCoinsStartSpawned || 0) + got;
      }
      this._roadCoinCd = 3.6 + Math.random() * 1.2;
    } else if (prog < 0.90) {
      const remMid = midTarget - (this._roadCoinsMidSpawned || 0);
      if (remMid > 0) {
        const chunk = Math.min(remMid, Math.max(3, Math.ceil(midTarget * 0.34)));
        const pats = ['straight', 'diagonal', 'zigzag'];
        const pat = pats[Math.floor(Math.random() * pats.length)];
        const got = this._spawnRoadCoinFormation(chunk, pat, -112);
        this._roadCoinsMidSpawned = (this._roadCoinsMidSpawned || 0) + got;
      }
      this._roadCoinCd = 3.4 + Math.random() * 1.4;
    } else {
      // Final 10% before boss/finish: save the entire 60% budget for the Golden Victory Runway!
      this._roadCoinCd = 2.0;
    }
  }

  _spawnPowerup3D(x, z, kind) {
    // v3.9.7: Hard-ban all 'repair' / health drops across every mode!
    if (kind === 'repair') kind = Math.random() < 0.55 ? 'nitro' : 'magnet';
    const slot = this._powerupPool.find((p) => !p.inUse);
    if (!slot) return;
    slot.inUse = true;
    const mesh = slot.mesh;
    const kNorm = (kind === 'crate' || kind === 'magnet') ? kind : 'nitro';
    if (mesh.userData?.haloMat) {
      mesh.userData.haloMat.color.setHex(kNorm === 'crate' ? 0xfacc15 : (kNorm === 'magnet' ? 0xc084fc : 0x38bdf8));
    }
    const vSlot = mesh.userData?.visualSlot;
    if (vSlot && mesh.userData.builtKind !== kNorm) {
      while (vSlot.children.length) vSlot.remove(vSlot.children[0]);
      const fb = this._buildSculptedPickup(kNorm);
      vSlot.add(fb);
      mesh.userData.builtKind = kNorm;
      const pkTargetSz = kNorm === 'nitro' ? 1.72 : (kNorm === 'crate' ? 1.42 : 1.48);
      modelLoader.mountPickup3D?.('pk_' + kNorm, vSlot, fb, pkTargetSz);
    }
    mesh.position.set(x, 0.92, z);
    mesh.visible = true;
    this.pickups.push({ active: true, kind, mesh, poolSlot: slot, x, y: 0.75, z, vx: 0, vy: 0, vz: 0, popTimer: 0, value: kind === 'crate' ? 4 : 0 });
  }

  _killEnemy(e, launchWreck = false) {
    // v6.0.0: Sniper Overload Kill Bonus (destroy while charged >= 72% -> AoE shock blast + bonus coins!)
    if (e && e.sniper && !e._overloadDone && (e.sniperCharge || 0) >= 0.72) {
      e._overloadDone = true;
      const ovDmg = Math.max(40, Math.round((e.maxHp || 100) * 0.65));
      this.vfx.spawnExplosion(e.x, 1.5, e.z, true, 0xff007a);
      this.vfx.spawnSparks(e.x, 1.5, e.z, 0xfef08a, 10);
      this.coinsEarned = (this.coinsEarned || 0) + 12;
      const isArOv = typeof document !== 'undefined' && document.documentElement.lang !== 'en';
      this._addFloat3D(e.x, 3.3, Math.max(-34, e.z + 6), isArOv ? '⚡ تفجير الشحن +12' : '⚡ OVERLOAD +12', '#facc15', false);
      for (const o of this.enemies) {
        if (!o.active || o === e || o.civilian || o.rescue) continue;
        if (Math.hypot(o.x - e.x, o.z - e.z) < 6.8) {
          o.hp -= ovDmg;
          this._addDamageNumber(o.x, o.airborne ? 3.0 : 1.4, o.z, ovDmg, 'volt');
        }
      }
    }
    if (!e.active) return;
    e.active = false;
    disposeDisposable(e.rig.root);
    this.entityGroup.remove(e.rig.root);
    this.kills += 1;
    if (this.chipBuffs?.chainBlastRadius > 0 && !e._fromChainChip && !e.civilian && !e.rescue) {
      const cRad = this.chipBuffs.chainBlastRadius;
      const cDmg = Math.max(20, Math.round((e.maxHp || 60) * (this.chipBuffs.chainBlastDmgRatio || 0.35)));
      this.vfx.spawnImpactRing(e.x, 0.9, e.z, 0xf97316, 2.2);
      for (const oe of this.enemies) {
        if (!oe.active || oe === e || oe.civilian || oe.rescue) continue;
        if (Math.hypot(oe.x - e.x, oe.z - e.z) <= cRad) {
          oe._fromChainChip = true;
          oe.hp -= cDmg;
          this._addDamageNumber(oe.x, 1.2, oe.z, cDmg, 'burn');
          if (oe.hp <= 0) this._killEnemy(oe, false);
        }
      }
    }

    const isBig = e.armored || e.airborne || e.explosive;
    this.vfx.spawnExplosion(e.x, e.airborne ? 3.2 : 0.85, e.z, e.lootCarrier ? 0xfacc15 : 0xf97316, isBig);
    if (e.typeKey === 'barrier') {
      this.vfx.spawnDebrisBurst?.(e.x, 0.55, e.z, 0x94a3b8, 7);
      this.vfx.spawnSmoke(e.x, 0.55, e.z, false, 1.35);
    }
    if (!e.airborne) this.road.addScorchMark(e.x, e.z, isBig ? 3.2 : 2.1);
    audio.playExplosion(isBig);
    if (isBig) this.postFx?.triggerChromaticFlash(110, 0.0065);
    if (isBig) { this._triggerSoftHitStop(42); this._triggerDirectionalShake(210, (e.x - this.px) * 0.25, 0.8, 1.35); }
    else { this.shakeMs = Math.max(this.shakeMs, 95); haptics.light(); }

    // Explosive Fuel Tanker / Barrel AoE Chain Blast (Decision 15)!
    // v2.5.8 (#243): 5 Environmental Mine Tactical Interactions when shot by player!
    if (e.typeKey === 'mine') {
      const eff = e.mineEffect || 'blast';
      const isAr = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
      if (eff === 'cryo') {
        this.vfx.spawnImpactRing(e.x, 0.8, e.z, 0x38bdf8, 3.0);
        this.vfx.spawnSplitShards(e.x, 1.0, e.z, 3, 45, 0x38bdf8, 'p3d_04_cryo_crystal', 0.45, false);
        for (const other of this.enemies) {
          if (!other.active || other.civilian || other.rescue || other === e) continue;
          if (Math.hypot(other.x - e.x, other.z - e.z) < 6.8) {
            other.slowTimer = Math.max(other.slowTimer || 0, 3.2);
            other.slowFactor = 0.55;
            other.hp -= 55;
            if (other.hp <= 0) { this.chainKills += 1; this._killEnemy(other, false); }
          }
        }
        this._addFloat3D(e.x, 2.0, e.z, isAr ? '\u2744 \u062a\u062c\u0645\u064a\u062f \u0645\u0646\u0637\u0642\u0629!' : '\u2744 CRYO NOVA!', '#38bdf8', false);
      } else if (eff === 'acid') {
        this.vfx.spawnImpactRing(e.x, 0.8, e.z, 0x4ade80, 2.9);
        for (const other of this.enemies) {
          if (!other.active || other.civilian || other.rescue || other === e) continue;
          if (Math.hypot(other.x - e.x, other.z - e.z) < 6.4) {
            other.acidTimer = Math.max(other.acidTimer || 0, 4.0);
            other.acidDps = Math.max(other.acidDps || 0, 24);
            other.hp -= 75;
            if (other.hp <= 0) { this.chainKills += 1; this._killEnemy(other, false); }
          }
        }
        this._addFloat3D(e.x, 2.0, e.z, isAr ? '\u2622 \u0633\u062d\u0627\u0628\u0629 \u062d\u0645\u0636!' : '\u2622 ACID CLOUD!', '#4ade80', false);
      } else if (eff === 'emp') {
        this.vfx.spawnImpactRing(e.x, 0.9, e.z, 0xc084fc, 3.6);
        for (const p of this.vfx.projectiles) {
          if (p.active && !p.friendly && Math.hypot(p.x - e.x, p.z - e.z) < 8.2) {
            p.active = false; p.mesh.visible = false;
          }
        }
        for (const other of this.enemies) {
          if (!other.active || other.civilian || other.rescue || other === e) continue;
          if (Math.hypot(other.x - e.x, other.z - e.z) < 7.2) {
            other.x += (e.x - other.x) * 0.45;
            other.hp -= 65;
            if (other.hp <= 0) { this.chainKills += 1; this._killEnemy(other, false); }
          }
        }
        this.nitro = Math.min(this.maxNitro, this.nitro + 12);
        this._addFloat3D(e.x, 2.1, e.z, isAr ? '\u26a1 \u0646\u0628\u0636\u0629 EMP (+12 \u062a\u0648\u0631\u0628\u0648)' : '\u26a1 EMP CLEAR (+12 NITRO)', '#c084fc', false);
      } else if (eff === 'magma') {
        this.vfx.spawnImpactRing(e.x, 0.9, e.z, 0xf97316, 3.4);
        for (const other of this.enemies) {
          if (!other.active || other.civilian || other.rescue || other === e) continue;
          if (Math.hypot(other.x - e.x, other.z - e.z) < 7.4) {
            other.burnTimer = Math.max(other.burnTimer || 0, 3.2);
            other.burnDps = Math.max(other.burnDps || 0, 28);
            other.hp -= 120;
            if (other.hp <= 0) { this.chainKills += 1; this._killEnemy(other, false); }
          }
        }
        this._addFloat3D(e.x, 2.0, e.z, isAr ? '\ud83d\udd25 \u0627\u0646\u0641\u062c\u0627\u0631 \u062d\u0645\u0645!' : '\ud83d\udd25 MAGMA BLAST!', '#f97316', false);
      } else {
        this.vfx.spawnImpactRing(e.x, 0.8, e.z, 0xf43f5e, 2.5);
        for (const other of this.enemies) {
          if (!other.active || other.civilian || other.rescue || other === e) continue;
          if (Math.hypot(other.x - e.x, other.z - e.z) < 5.2) {
            other.hp -= 95;
            if (other.hp <= 0) { this.chainKills += 1; this._killEnemy(other, false); }
          }
        }
      }
    }

    if (e.explosive) {
      const blastR = e.fuelTanker ? 8.8 : 6.8;
      const blastD = e.fuelTanker ? 260 : 140;
      if (e.fuelTanker) {
        this.vfx.spawnExplosion(e.x - 1.4, 1.2, e.z, 0xfacc15, true);
        this.vfx.spawnExplosion(e.x + 1.4, 1.2, e.z - 1.2, 0xef4444, true);
      }
      for (const other of this.enemies) {
        if (!other.active || other.civilian || other.rescue || other === e) continue;
        if (Math.hypot(other.x - e.x, other.z - e.z) < blastR) {
          other.hp -= blastD;
          this.vfx.spawnSparks(other.x, 1.0, other.z, 0xf97316, 6);
          if (other.hp <= 0) {
            this.chainKills += 1;
            this._addBonusCoinsCapped(1);
            this._addFloat3D(other.x, 2.0, other.z, t('floatChainKill'), '#fb923c', false);
            this._killEnemy(other, false);
          }
        }
      }
    }

    // Launch Flying Flaming Wreck on armored / fuel tanker / explosive kills for Chain-Kill Collisions!
    if ((launchWreck || e.armored || e.fuelTanker) && !e.airborne && this.wrecks.length < 6) {
      const wSlot = this._wreckPool.find((w) => !w.inUse);
      if (wSlot) {
        wSlot.inUse = true;
        const wMesh = wSlot.mesh;
        wMesh.position.set(e.x, 0.9, e.z);
        wMesh.rotation.set(0, 0, 0);
        wMesh.visible = true;
        const sideSign = e.x >= 0 ? -1 : 1;
        this.wrecks.push({
          active: true, mesh: wMesh, poolSlot: wSlot,
          x: e.x, y: 0.9, z: e.z,
          vx: sideSign * (5.2 + Math.random() * 3.5),
          vy: 6.5 + Math.random() * 2.5,
          vz: -(9.0 + Math.random() * 6.0),
          rotSpd: 7.5 + Math.random() * 4.0,
          life: 1.25
        });
      }
    }

    // Incendiary Fire-Spread Explosion when a burning enemy dies (v3.8.0)
    if (e.burnTimer > 0) {
      this.vfx.spawnImpactRing(e.x, 1.0, e.z, 0xf97316, 2.3);
      for (const other of this.enemies) {
        if (!other.active || other.civilian || other.rescue || other === e) continue;
        if (Math.hypot(other.x - e.x, other.z - e.z) < 4.6) {
          other.burnTimer = Math.max(other.burnTimer || 0, 2.8);
          other.burnDps = Math.max(other.burnDps || 0, Math.max(12, e.burnDps || 14));
          other.hp -= Math.round(Math.max(12, (e.burnDps || 14) * 0.75));
          if (other.hp <= 0) this._killEnemy(other, false);
        }
      }
    }

    // Combo bump (Milestone-only floating text -- stops repeated Combo x10! spam!)
    const prevCombo = this.combo;
    this.combo = Math.min(10, this.combo + 1);
    this.comboTimer = 3.8;
    if (this.combo === 2) audio.playAnnouncer('double');
    else if (this.combo === 5) audio.playAnnouncer('streak');
    else if (this.combo === 8) audio.playAnnouncer('unstoppable');
    if (this.combo >= 3) {
      audio.playCombo(this.combo);
      if (this.combo === 5 && !this.comboCommsFired && !this.isPrologue) {
        this.comboCommsFired = true;
        bus.emit('comms:show', { commander: this.loadout.commander, text: t('commsComboHot') });
      }
      if (this.combo % 5 === 0) this._addBonusCoinsCapped(1);
      if (this.combo > (this._comboMaxAnnounced || 0) && (this.combo === 5 || this.combo === 10)) {
        this._comboMaxAnnounced = this.combo;
        this._addFloat3D(Math.max(-2.6, Math.min(2.6, e.x)), 2.65, Math.min(-6, e.z), `${t('comboLabel')} x${this.combo}!`, '#facc15', false);
      }
    }

    if (e.shieldAura) {
      this._addFloat3D(e.x, 2.2, e.z, t('floatShieldBroken'), '#38bdf8', false);
    }
    if (e.eliteStars >= 5) {
      const shGain = e.eliteSpec?.shards || 2;
      addCardShards(shGain);
      this._spawnPowerup3D(e.x, e.z, 'crate');
      const allow5 = this._getPacedCoinAllowance(false);
      if (allow5 > 0) this._spawnCoinFountain3D(e.x, e.z, Math.min(allow5, 4));
      const isArSh = document.documentElement.lang !== 'en';
      this._addFloat3D(e.x, 2.5, e.z, isArSh ? ('\ud83d\udc8e +' + shGain + ' \u0634\u0638\u0627\u064a\u0627 \u0646\u062e\u0628\u0629 5\u2605!') : ('\ud83d\udc8e +' + shGain + ' APEX SHARDS!'), '#facc15', false);
    } else if (e.eliteStars === 4) {
      const allow4 = this._getPacedCoinAllowance(false);
      if (allow4 > 0) this._spawnCoinFountain3D(e.x, e.z, Math.min(allow4, 3));
      const eKind = Math.random() < 0.55 ? 'nitro' : 'magnet';
      const eCd = eKind === 'nitro' ? (this._nitroDropCd || 0) : (this._magnetDropCd || 0);
      if (Math.random() < 0.42 && eCd <= 0 && !this.pickups.some((p) => p.active && p.kind === eKind)) {
        if (eKind === 'nitro') this._nitroDropCd = 18; else this._magnetDropCd = 24;
        this._spawnPowerup3D(e.x + 0.5, e.z, eKind);
      }
    } else if (e.lootCarrier) {
      this._spawnPowerup3D(e.x, e.z, 'crate');
    } else if (e.coins > 0) {
      // v4.8.1: Strict distance-paced coin drops across full stage (zero premature MAX excess!)
      const allowNow = this._getPacedCoinAllowance(false);
      if (allowNow > 0) {
        const prog = (this.runMode === 'endless' || this.runMode === 'skill_league')
          ? 0.5
          : Math.min(1, this.meters / Math.max(1, this.targetMeters));
        let dropChance = (e.armored || e.airborne) ? 0.24 : 0.12;
        if (prog > 0.78 && allowNow >= 6) dropChance = 0.62;
        else if (allowNow >= 4) dropChance = Math.max(dropChance, 0.34);
        if (Math.random() < dropChance) {
          const dropVal = Math.min(allowNow, (prog > 0.80 && allowNow >= 4) ? 3 : ((e.armored || e.airborne) ? 2 : 1));
          this._spawnCoinFountain3D(e.x, e.z, dropVal);
        }
      }
      // v4.8.3 P1: Rare Magnet (2.2%, 24s CD) & Nitro (2.8%, 18s CD) — max 1 of each on road!
      const r = Math.random();
      if (r < 0.028 && (this._nitroDropCd || 0) <= 0 && !this.pickups.some((p) => p.active && p.kind === 'nitro')) {
        this._nitroDropCd = 18;
        this._spawnPowerup3D(e.x + 0.5, e.z, 'nitro');
      } else if (r >= 0.028 && r < 0.050 && (this._magnetDropCd || 0) <= 0 && !this.pickups.some((p) => p.active && p.kind === 'magnet')) {
        this._magnetDropCd = 24;
        this._spawnPowerup3D(e.x + 0.5, e.z, 'magnet');
      }
    }
  }

  _killBoss() {
    if (!this.boss || !this.boss.active) return;
    audio.stopVoice();
    bus.emit('boss:defeated');
    this.postFx?.triggerChromaticFlash(160, 0.011);
    if (this.vfx._enemyMortars) {
      for (const em of this.vfx._enemyMortars) { em.active = false; em.shell.visible = false; em.reticle.visible = false; }
    }
    const bx = this.boss.x, bz = this.boss.z;
    const bossRigRef = this.boss.rig;
    this.boss.active = false;
    this._clearAaaBossLasers?.();
    const isEndlessBoss = (this.runMode === 'endless' || this.runMode === 'skill_league');
    if (isEndlessBoss) {
      this._deferDispose(bossRigRef.root);
      this.entityGroup.remove(bossRigRef.root);
    } else {
      // v5.9.3: Keep boss hull alive for 2.15s Slow-Mo Chain Explosion Finale (_bossDying)!
      this._bossDying = { rig: bossRigRef, x: bx, z: bz, burstCd: 0.04, cleaned: false };
    }
    this.bossDefeated = true;
      audio.speakBoss?.(this.boss?.cfg?.id || this.bossId || '', 'defeat');
    this.vfx.spawnExplosion(bx, 1.6, bz, 0xf59e0b, true);
    this.vfx.spawnImpactRing(bx, 1.5, bz, 0xfacc15, 4.2);
    this.vfx.spawnSparks(bx, 1.8, bz + 0.6, 0xf97316, 14);
    this.road.addScorchMark(bx, bz, 6.2);
    if (!this.isPrologue) {
      const bossRemCoins = this._getPacedCoinAllowance(true);
      if (bossRemCoins > 0) this._spawnCoinFountain3D(bx, bz, bossRemCoins);
    }
    audio.playExplosion(true);
    haptics.heavy();
    if (this.runMode === 'endless' || this.runMode === 'skill_league') {
      this.endlessBossKills += 1;
      const stepReward = (ENDLESS_CONFIG.bossKillBonusCoins || 50) + (this.endlessBossKills - 1) * (ENDLESS_CONFIG.bossRewardStepCoins || 15);
      this.endlessBossBonusCoins = (this.endlessBossBonusCoins || 0) + stepReward;
      this.bossSpawned = false;
      this.bossWarningFired = false;
      this.bossId = null;
      const transDist = ENDLESS_CONFIG.transitionMeters || 500;
      this.endlessTransitionRemain = transDist;
      this.endlessPendingBiomeIdx = (this.endlessBiomeIdx % 25) + 1;
      // v4.8.0: Preload next Endless biome road & env assets during the 500m warp corridor!
      this.road?.preloadChapterAssets?.(this.endlessPendingBiomeIdx).catch?.(() => {});
      this.nextEndlessBossAt = this.meters + transDist + ENDLESS_CONFIG.bossStepMeters;
      this.nextEndlessBiomeAt = this.nextEndlessBossAt;
      // Clear remaining enemies so the 500m warp corridor is crisp & unobstructed!
      for (const en of this.enemies) {
        if (!en.active) continue;
        en.active = false;
        this._deferDispose(en.rig.root);
        this.entityGroup.remove(en.rig.root);
      }
      this.enemies = [];
      for (const p of this.vfx.projectiles) if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
      this.boostTunnelTimer = 3.8;
      this.invulnTimer = Math.max(this.invulnTimer, 3.0);
      this.vfx.spawnImpactRing(this.px, 1.0, this.pz, 0x38bdf8, 3.8);
      audio.setBossMusic(false);
      audio.playNitro();
      const isArT = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
      this._addFloat3D(bx, 2.6, bz, isArT ? ('\u2620 \u0632\u0639\u064a\u0645 #' + this.endlessBossKills + ': +' + stepReward + ' \u0639\u0645\u0644\u0629!') : ('\u2620 BOSS #' + this.endlessBossKills + ': +' + stepReward + ' COINS!'), '#facc15', false);
      this.shakeMs = 360;
      return;
    }
    this.shakeMs = 680;
    this.finisherTimer = 2.15; // v5.9.3: Full 2.15s AAA Slow-Mo Chain Explosion Boss Finisher!
  }

  _handlePlayerDeath() {
    if (this.isPrologue) { this.hp = this.maxHp; return; } // Invincible showcase mode in Prologue!
    if (this._defeatTriggered || this.defeatCinematicTimer > 0) return; // Guard: NEVER re-trigger!
    this._defeatTriggered = true;
    this.hp = 0;
    this._emitHud?.();
    this.defeatCinematicTimer = 2.0;
    this.defeatCinematicFxCd = 0.08;
    this.hitStopMs = 120;
    this.shakeMs = 720;
    this.shakeStrength = 1.95;
    this.liftChargeActive = false;
    this.pointerActive = false;
    this.nitroActive = false;
    this._clearBiomeLaneStrikes?.();
    document.getElementById('ie-low-hp-vignette')?.classList.remove('active');
    this.vfx.spawnExplosion(this.px, 1.15, this.pz, 0xffffff, true);
    this.vfx.spawnExplosion(this.px, 0.95, this.pz, 0xef4444, true);
    this.vfx.spawnImpactRing?.(this.px, 1.0, this.pz, 0xf97316, 4.2);
    this.vfx.spawnSparks(this.px, 1.35, this.pz, 0xfacc15, 24);
    this.road.addScorchMark(this.px, this.pz, 3.8);
    audio.stopVoice();
    audio.playExplosion(true);
    haptics.heavy();
  }

  _tickDefeatCinematic(rawDt) {
    if (this.defeatCinematicTimer <= 0) return false;
    const dt = Math.min(0.05, rawDt || 0.016);
    this.defeatCinematicTimer = Math.max(0, this.defeatCinematicTimer - dt);
    this.defeatCinematicFxCd -= dt;
    // Hide destroyed player chassis shortly after core flash
    if (this.defeatCinematicTimer < 1.72 && this.playerRig?.root) {
      this.playerRig.root.visible = false;
    }
    // Chained secondary AAA explosions, shockwaves & burning debris sparks
    if (this.defeatCinematicFxCd <= 0 && this.defeatCinematicTimer > 0.25) {
      this.defeatCinematicFxCd = 0.20;
      const ox = (Math.random() - 0.5) * 2.2;
      const oz = (Math.random() - 0.5) * 2.4;
      const col = Math.random() < 0.5 ? 0xf97316 : 0xef4444;
      this.vfx.spawnExplosion(this.px + ox, 0.7 + Math.random() * 1.1, this.pz + oz, col, true);
      this.vfx.spawnImpactRing?.(this.px + ox, 0.8, this.pz + oz, col, 2.4);
      this.vfx.spawnSparks(this.px + ox, 1.1, this.pz + oz, 0xfef08a, 12);
      this.shakeMs = Math.max(this.shakeMs || 0, 180);
      audio.playExplosion?.(false);
      haptics.medium?.();
    }
    // Update VFX & road in dramatic 0.26x slow-motion (NO shooting, NO enemy ticks!)
    const slowDt = dt * 0.26;
    try { this.vfx?.update?.(slowDt); } catch (_) {}
    try { this.road?.update?.(slowDt, 8.0); } catch (_) {}
    if (this.defeatCinematicTimer <= 0) {
      this.defeatCinematicTimer = 0;
      if (!this.revivedOnce && this.onOfferRevive) {
        this.paused = true;
        this.setPaused?.(true);
        this.onOfferRevive(this.runId);
      } else {
        this._finishRun(false);
      }
    }
    return true;
  }

  _startVictoryCelebration() {
    if (this.victoryCelebTimer > 0) return;
    this.victoryCelebTimer = this.isPrologue ? 2.8 : 3.5;
    this.victoryCelebFxCd = 0.06;
    this._victoryAnnounced = true;
    this.invulnTimer = 0;
    this.damageNums = [];
    this.floatingTexts = [];
    this.magnetTimer = 4.0;
    // v6.0.7: Spawn the 60% Golden Victory Coin Runway directly ahead of the player!
    if (!this._victoryRunwaySpawned && !this.isPrologue) {
      this._victoryRunwaySpawned = true;
      const capV = Math.max(1, this._getRoadCoinsCap());
      const remV = this._getRemainingCoinBudget(true);
      const runwayVal = Math.min(remV, Math.max(1, Math.round(capV * 0.60)));
      if (runwayVal > 0) {
        this._spawnRoadCoinFormation(runwayVal, 'victory_runway', (this.pz || 8.5) - 9.5);
      }
    }
    this.liftChargeActive = false;
    this.liftChargeTime = 0;
    this.steerPointerId = null;
    this.pointerActive = false;
    this.nitroActive = true;
    for (const p of this.vfx.projectiles) {
      if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
    }
    for (const e of this.enemies) {
      if (!e.active || e.civilian || e.rescue) continue;
      this.vfx.spawnSparks(e.x, 1.2, e.z, 0xfacc15, 5);
      e.active = false;
      disposeDisposable(e.rig.root);
      this.entityGroup.remove(e.rig.root);
    }
    this.enemies = this.enemies.filter((e) => e.active);
    this.vfx.spawnImpactRing(this.px, 1.0, this.pz, 0xfacc15, 3.8);
    this.vfx.spawnSparks(this.px, 1.4, this.pz, 0x38bdf8, 14);
    audio.playAnnouncer('victory');
    audio.playNitro();
    haptics.success();
    if (this.loadout?.commander) setTimeout(() => audio.speakCommander(this.loadout.commander, 'win'), 650);
  }

  _updateVictoryCelebration(dt) {
    this.victoryCelebTimer = Math.max(0, this.victoryCelebTimer - dt);
    const celebTotal = this.isPrologue ? 2.8 : 3.0;
    const elapsed = Math.max(0, celebTotal - this.victoryCelebTimer);
    const roadSpd = 46;
    this.road.update(dt, roadSpd, true);
    audio.updateEngine(true, 1.0);
    const targetX = Math.sin(elapsed * 2.8) * 1.15 * Math.max(0, 1 - elapsed / 2.6);
    const prevX = this.px;
    this.px += (targetX - this.px) * Math.min(1, 5.5 * dt);
    this.pvx = dt > 0 ? (this.px - prevX) / dt : 0;
    this.bankAngle += (Math.max(-0.22, Math.min(0.22, -this.pvx * 0.02)) - this.bankAngle) * Math.min(1, 10 * dt);
    const targetZ = Math.max(0.4, (this.basePz || 3.8) - 1.35 - Math.min(1.5, elapsed * 0.50));
    this.pz += (targetZ - this.pz) * Math.min(1, 4.2 * dt);
    this.invulnTimer = 0;
    if (this.playerRig) {
      this.playerRig.root.position.set(this.px, 0, this.pz);
      this.playerRig.root.rotation.y = -this.pvx * 0.012;
      this.playerRig.chassis.rotation.z = this.bankAngle;
      this._animatePlayerRig(dt, roadSpd);
      this._applyV520PhysicsJuice(dt, roadSpd);
      this.playerRig.root.visible = (this.hitIframes <= 0) ? true : (Math.floor(this.hitIframes * 18) % 2 === 0);
    }
    this._updatePickups(dt);
    const celebFov = 54;
    if (Math.abs(this.camera.fov - celebFov) > 0.08) {
      this.camera.fov += (celebFov - this.camera.fov) * Math.min(1, 3.8 * dt);
      this.camera.updateProjectionMatrix();
    }
    const camOrbitX = Math.sin(elapsed * 1.65) * 1.6;
    this.camera.position.set(camOrbitX, 16.4, 21.2);
    this.camera.lookAt(this.px * 0.4, 0.8, -8.5);
    this.camera.rotation.z = 0;

    this.victoryCelebFxCd -= dt;
    if (this.victoryCelebFxCd <= 0) {
      this.victoryCelebFxCd = 0.34;
      const palette = [0xfacc15, 0x38bdf8, 0x4ade80, 0xe879f9, 0xf97316];
      const c1 = palette[Math.floor(Math.random() * palette.length)];
      const c2 = palette[Math.floor(Math.random() * palette.length)];
      const z1 = this.pz - 8 - Math.random() * 14;
      const z2 = this.pz - 10 - Math.random() * 14;
      this.vfx.spawnExplosion(-4.6 - Math.random() * 2.2, 2.8 + Math.random() * 2.4, z1, c1, false);
      this.vfx.spawnExplosion(4.6 + Math.random() * 2.2, 2.8 + Math.random() * 2.4, z2, c2, false);
      this.vfx.spawnImpactRing(this.px, 0.9, this.pz, c1, 2.5);
      audio.playCoin();
    }
    this.vfx.beginLaserFrame();
    this.vfx.endLaserFrame();
    this.vfx.update(dt, [], null, 1.0, roadSpd);
    this.weather?.update(dt, this.px, this.pz, roadSpd, true);
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      this.floatingTexts[i].y += 2.2 * dt;
      this.floatingTexts[i].life -= dt;
      if (this.floatingTexts[i].life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.damageNums.length - 1; i >= 0; i--) {
      this.damageNums[i].y += 2.4 * dt;
      this.damageNums[i].life -= dt;
      if (this.damageNums[i].life <= 0) this.damageNums.splice(i, 1);
    }
    this._emitHud();
  }

  _finishRun(victory) {
    this.stop();
    if (this.isPrologue) {
      this.isPrologue = false;
      this.onPrologueEnd?.({ completed: true });
      return;
    }
    const hpRatio = this.hp / Math.max(1, this.maxHp);
    const stars = !victory ? 0 : (hpRatio >= 0.65 && (this.kills >= 8 || this.bossDefeated) ? 3 : (hpRatio >= 0.40 ? 2 : 1));
    const killRatio = this.enemiesSpawned > 0 ? (this.kills / this.enemiesSpawned) : 1;
    const medals = {
      clear: Boolean(victory),
      kills85: Boolean(victory && killRatio >= 0.85),
      rescue: Boolean(victory && (this.rescuesSpawned === 0 || this.rescuesCompleted >= this.rescuesSpawned)),
      noDmg: Boolean(victory && this.damageTaken === 0)
    };
    const result = {
      runId: this.runId, mode: this.runMode, cardCrateExtracted: Boolean(victory && this._cardCratePicked), cardCrateLost: Boolean(!victory && this._cardCratePicked), raidBossId: this.raidBossId, difficulty: this.difficulty || 'normal',
      endlessBossKills: this.endlessBossKills, endlessBossBonusCoins: Math.round(this.endlessBossBonusCoins || 0), grazeCount: this.grazeCount || 0, chainKills: this.chainKills || 0, stage: this.stage,
      victory: this.runMode === 'endless' ? false : victory, stars,
      bossDefeated: this.bossDefeated, bossId: this.bossId,
      roadCoins: Math.round(this.roadCoins), nearMissCoins: Math.round(this.nearMissCoins),
      usedInstantCharges: this.usedInstantCharges, meters: Math.round(this.meters),
      kills: this.kills, enemiesSpawned: this.enemiesSpawned,
      rescuesCompleted: this.rescuesCompleted, rescuesSpawned: this.rescuesSpawned,
      medals, dmgBreakdown: { ...(this.dmgBreakdown || { primary: 0, side: 0, drone: 0, special: 0 }) }
    };
    if (victory && !this._victoryAnnounced) {
      audio.playAnnouncer('victory');
      if (this.loadout?.commander) setTimeout(() => audio.speakCommander(this.loadout.commander, 'win'), 2200);
    }
    bus.emit('run:end', result);
    this.onRunEnd?.(result);
  }

  _emitHud() {
    if (!this.onHudTick) return;
    this.onHudTick({
      hp: (() => { if (!this.isPrologue && this._maxAllowedHp != null && this.hp > this._maxAllowedHp) this.hp = this._maxAllowedHp; if (!this.isPrologue && this._maxAllowedOpeningShield != null && this.openingShield > this._maxAllowedOpeningShield) this.openingShield = this._maxAllowedOpeningShield; return Math.min(this.maxHp, this.hp); })(), maxHp: this.maxHp, openingShield: this.openingShield,
      lowHp: !this.isPrologue && this.hp > 0 && (this.hp / Math.max(1, this.maxHp)) < 0.28,
      nitro: this.nitro, maxNitro: this.maxNitro, nitroActive: this.nitroActive,
      ultProgress: this.ultRequiredSec > 0 ? Math.min(1, this.ultChargeSec / this.ultRequiredSec) : 0,
      ultReady: this.ultReady,
      instantCharges: this.isPrologue ? 0 : this.availableInstantCharges,
      roadCoins: Math.min(this._getRoadCoinsCap(), Math.round(this.roadCoins + this.nearMissCoins)) + Math.round(this.endlessBossBonusCoins || 0),
      roadCoinsCap: this._getRoadCoinsCap(),
      roadCoinsOnly: Math.min(this._getRoadCoinsCap(), Math.round(this.roadCoins + this.nearMissCoins)),
      grazeCount: this.grazeCount || 0,
      grazeFeverTier: this.grazeFeverTier || 0,
      grazeFeverMult: this.grazeFeverMult || 1.0,
      combo: this.combo, comboRatio: Math.max(0, this.comboTimer / 3.8),
      progress: this.isPrologue ? Math.min(1, (72 - this.prologueTimer) / 72) : (this.runMode === 'endless' ? Math.min(1, Math.max(0, 1 - ((this.nextEndlessBossAt - this.meters) / ENDLESS_CONFIG.bossStepMeters))) : Math.min(1, this.meters / Math.max(1, this.targetMeters))),
        hasBoss: Boolean(this.bossId),
        stage: this.stage,
        runMode: this.runMode,
        meters: Math.floor(this.meters),
        isPrologue: this.isPrologue, prologueElapsed: this.isPrologue ? Math.max(0, 72 - this.prologueTimer) : 0, prologueBossActive: Boolean(this.isPrologue && this.boss?.active),
      bossActive: Boolean(this.boss?.active), bossName: this.boss?.cfg || null,
      bossHp: this.boss?.hp || 0, bossMaxHp: this.boss?.maxHp || 1,
      bossPhase: this.boss?.phaseNum || 1,
      bossEnrageSec: Math.ceil(this.boss?.enrageTimer || 0), bossEnraged: Boolean(this.boss?.enraged),
      chargeActive: this.liftChargeActive,
      chargeRatio: Math.min(1, this.liftChargeTime / Math.max(0.5, this.overchargeSpecs?.chargeSec || 3.8)),
      chargeCooldown: Math.max(0, this.liftChargeCooldown),
      overchargeUsesLeft: this.overchargeUsesLeft,
      overchargeMaxUses: this.overchargeMaxUses,
      cmdTransformActive: Boolean(this.cmdTransform?.active),
      cmdTransformName: this.cmdTransform?.cmd ? localizeName(this.cmdTransform.cmd).split('-')[0].trim() : '',
      cmdTransformSec: this.cmdTransform?.active ? Number(Math.max(0, this.cmdTransform.timer).toFixed(1)) : 0,
      cmdTransformRatio: this.cmdTransform?.active ? Math.max(0, this.cmdTransform.timer / Math.max(0.1, this.cmdTransform.maxTimer)) : 0,
      victoryCelebActive: this.victoryCelebTimer > 0
    });
  }

  _tick(ts) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame((t) => this._tick(t));
    const rawDt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this._lastRenderDt = rawDt;
    this.lastTs = ts;
    this._fpsEma = (this._fpsEma || 0.016) * 0.94 + rawDt * 0.06;
    if (this._fpsEma > 0.029 && !this._fpsScaledDown) {
      this._fpsScaledDown = true;
      this.weather?.setDensityScale(0.35);
    }

    if (!this.paused) {
      if (this.hitStopCooldownMs > 0) this.hitStopCooldownMs = Math.max(0, this.hitStopCooldownMs - rawDt * 1000);
      let stepDt = rawDt;
      if (this.hitStopMs > 0) {
        this.hitStopMs = Math.max(0, this.hitStopMs - rawDt * 1000);
        stepDt *= 0.08;
      }
      if (this.ultSlowMoTimer > 0) {
        this.ultSlowMoTimer = Math.max(0, this.ultSlowMoTimer - rawDt);
        stepDt *= 0.22;
      }
      if (this.finisherTimer > 0) {
        this.finisherTimer -= rawDt;
        if (this._bossDying) {
          const bd = this._bossDying;
          bd.burstCd -= rawDt;
          if (bd.rig?.root && !bd.cleaned) {
            bd.rig.root.position.x = bd.x + (Math.random() - 0.5) * 0.45;
            bd.rig.root.rotation.z = (Math.random() - 0.5) * 0.12;
            bd.rig.setHitFlash?.(Math.floor(this.finisherTimer * 18) % 2 === 0);
          }
          if (bd.burstCd <= 0 && this.finisherTimer > 0.35) {
            bd.burstCd = 0.13;
            const ox = (Math.random() - 0.5) * 5.6;
            const oz = (Math.random() - 0.5) * 2.8;
            const colB = Math.random() < 0.5 ? 0xfacc15 : 0xf97316;
            this.vfx.spawnExplosion(bd.x + ox, 1.3 + Math.random() * 1.6, bd.z + oz, colB, true);
            this.vfx.spawnImpactRing(bd.x + ox, 1.2, bd.z + oz, colB, 2.2);
            this.vfx.spawnSparks(bd.x + ox, 1.6, bd.z + oz, 0xfef08a, 10);
            this.shakeMs = Math.max(this.shakeMs || 0, 160);
            audio.playExplosion(true);
            haptics.medium();
          }
          if (this.finisherTimer <= 0.38 && !bd.cleaned) {
            bd.cleaned = true;
            this.vfx.spawnExplosion(bd.x, 2.4, bd.z, 0xfef08a, true);
            this.vfx.spawnExplosion(bd.x - 2.6, 1.6, bd.z + 0.9, 0xf97316, true);
            this.vfx.spawnExplosion(bd.x + 2.6, 1.6, bd.z + 0.9, 0xef4444, true);
            this.vfx.spawnExplosion(bd.x - 1.5, 2.8, bd.z - 1.2, 0xfacc15, true);
            this.vfx.spawnExplosion(bd.x + 1.5, 2.8, bd.z - 1.2, 0xf97316, true);
            this.vfx.spawnImpactRing(bd.x, 1.4, bd.z, 0xfef08a, 4.8);
            this.vfx.spawnSparks(bd.x, 2.0, bd.z, 0xfacc15, 22);
            this.shakeMs = 420;
            haptics.heavy();
            disposeDisposable(bd.rig.root);
            this.entityGroup.remove(bd.rig.root);
            this._bossDying = null;
          }
        }
        this._update(rawDt * 0.24, true);
      if (this.finisherTimer <= 0) {
        this._startVictoryCelebration();
      }
      } else if (this.defeatCinematicTimer > 0) {
        this._tickDefeatCinematic(rawDt);
      } else if (this.victoryCelebTimer > 0) {
        this._updateVictoryCelebration(rawDt);
        if (this.victoryCelebTimer <= 0) { this._finishRun(true); return; }
      } else {
        this._update(stepDt, false);
      }
    }
    this._render();
  }

  _update(dt, inBulletTime = false) {
    // v6.0.17: Bulletproof guard — NEVER allow gameplay to continue at 0 HP!
    if (!this.isPrologue && (this._defeatTriggered || this.hp <= 0)) {
      if (!this._defeatTriggered) { this._handlePlayerDeath(); return; }
      if (this.defeatCinematicTimer > 0) return;
      if (!this.revivedOnce && this.onOfferRevive) {
        this.paused = true;
        this.setPaused?.(true);
        this.onOfferRevive(this.runId);
      } else {
        this._finishRun(false);
      }
      return;
    }
    // Update Tactical Lift-Finger Bullet-Time Charge (Decision 12)
    if (!inBulletTime && this.introTimer <= 0) {
      if (this.liftChargeCooldown > 0) this.liftChargeCooldown = Math.max(0, this.liftChargeCooldown - dt);
      if (this.liftChargeActive) {
        this.liftChargeTime += dt;
        const maxT = this.overchargeSpecs?.autoFireSec || 4.25;
        if (this.liftChargeTime >= maxT) {
          this._fireOverchargeBlast();
        }
      }
    }

    const speedMult = Math.min(2.1, this.loadout?.car?.stats?.speed || 1.0) * (this.nitroActive ? 1.55 : 1.0);
    const timeSlowFactor = Math.min(
      this.timeDilationTimer > 0 ? 0.30 : 1.0,
      this.liftChargeActive ? 0.35 : 1.0
    );
    const worldSpeed = 28 * speedMult * (this.liftChargeActive ? 0.48 : 1.0);

    this.road.update(dt, worldSpeed, this.nitroActive);
    audio.updateEngine(this.nitroActive, timeSlowFactor);
    audio.updateCombatIntensity?.({
      feverTier: this.grazeFeverTier || 0,
      combo: this.combo || 0,
      hpRatio: this.isPrologue ? 1.0 : (this.hp / Math.max(1, this.maxHp)),
      bossActive: Boolean(this.boss?.active),
      slowMo: timeSlowFactor < 0.8 || (this.ultSlowMoTimer || 0) > 0,
      boostTunnel: (this.boostTunnelTimer || 0) > 0,
      dt
    });

    // 1. Roll-In Stage Intro
    if (this.introTimer <= 0 && this.evoRunFlashTimer > 0) { this.evoRunFlashTimer -= dt; if (this.evoRunFlashTimer > 0.52) { this.vfx.spawnImpactRing(this.px, 0.95, this.pz, 0xfacc15, 2.2); this.vfx.spawnSparks(this.px, 1.15, this.pz, 0x38bdf8, 10); } }
    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt);
      const ease = 1 - Math.pow(this.introTimer / 0.82, 3);
      this.pz = 14.5 + (this.basePz - 14.5) * ease;
      this.playerRig.root.position.set(this.px, 0, this.pz);
      this._animatePlayerRig(dt, worldSpeed);
      this._emitHud();
      return;
    }

    // 2. Prologue Countdown & Dramatic Boss Ult Showcase
    if (this.isPrologue && !inBulletTime) {
      /* v571_prologue_hp_floor */ const pFloor = Math.round(this.maxHp * 0.60); if (this.hp < pFloor) this.hp = pFloor;
      /* v552_prologue_boss_hold */ if (this.boss?.active) { this.prologueBossElapsed = (this.prologueBossElapsed || 0) + dt; if (this.prologueBossElapsed < 8.5 && this.prologueTimer < 2.2) this.prologueTimer = 2.2; else this.prologueTimer -= dt; } else { this.prologueTimer -= dt; }
      if (this.boss?.active && this.ultReady) {
        this.prologueBossElapsed += dt;
        if (this.prologueBossElapsed > 22.0) this.triggerUltimate();
      }
      if (this.prologueTimer <= 0 && this.finisherTimer <= 0 && this.victoryCelebTimer <= 0) { this._finishRun(true); return; }
    }

    // 3. Player Steering, Banking & Nitro Surge
    const prevX = this.px;
    this.px += (this.targetPx - this.px) * Math.min(1, 14.5 * dt);
    this.px = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, this.px));
    this.pvx = dt > 0 ? (this.px - prevX) / dt : 0;
    const desiredBank = Math.max(-0.26, Math.min(0.26, -this.pvx * 0.018));
    this.bankAngle += (desiredBank - this.bankAngle) * Math.min(1, 12 * dt);
    const targetYaw = Math.max(-0.22, Math.min(0.22, -this.pvx * 0.014));
    this.yawAngle += (targetYaw - this.yawAngle) * Math.min(1, 14 * dt);
    if (this.playerRig?.root) this.playerRig.root.rotation.y = this.yawAngle;
    if (this.driftSparkCd > 0) this.driftSparkCd -= dt;
    if (Math.abs(this.pvx) > 9.2 && this.driftSparkCd <= 0 && this.introTimer <= 0) {
      this.driftSparkCd = 0.065;
      const rearSide = this.pvx > 0 ? -0.78 : 0.78;
      this.vfx.spawnSparks(this.px + rearSide, 0.14, this.pz + 1.35, 0xfbbf24, 2);
    }
    if (this.grazeTimer > 0) {
      this.grazeTimer -= dt;
      if (this.grazeTimer <= 0 && this.grazeFeverTier > 0) {
        this.grazeFeverTier = Math.max(0, this.grazeFeverTier - 1);
        const tiers = [1,1.2,1.5,2,2.5];
        const thres = [0,4,10,18,28];
        this.grazeFeverMult = tiers[this.grazeFeverTier] || 1.0;
        this.grazeCount = thres[this.grazeFeverTier] || 0;
        if (this.grazeFeverTier > 0) this.grazeTimer = 3.2;
      }
    }

    const desiredZ = this.nitroActive ? this.basePz - 1.65 : this.basePz;
    this.pz += (desiredZ - this.pz) * Math.min(1, 6 * dt);
    this.recoilZ = Math.max(0, this.recoilZ - 2.4 * dt);

    this.playerRig.root.position.set(this.px, 0, this.pz);
    this.playerRig.chassis.rotation.z = this.bankAngle;
    this.playerRig.turretGroup.position.z = this.playerRig.turretBaseZ + this.recoilZ;
    this._animatePlayerRig(dt, worldSpeed);
    // v4.8.3 P0: Guarantee playerRig & drone NEVER stay stuck invisible after invuln/warp corridor!
    if (this.playerRig?.root && this.hitIframes <= 0) this.playerRig.root.visible = (this.hitIframes <= 0) ? true : (Math.floor(this.hitIframes * 18) % 2 === 0);

    // Guardrail contact sparks
    if (this.hittingRailSide !== 0 && this.pointerActive) {
      this.vfx.spawnSparks(this.px + this.hittingRailSide * 0.9, 0.5, this.pz, 0xfde047, 2);
      audio.playGuardrailScrape();
    }

    // Tire trails & Visual Damage Smoke (<60% HP) (Decision 7)
    this.tireTimer -= dt;
    if (this.tireTimer <= 0 && (this.nitroActive || Math.abs(this.bankAngle) > 0.08)) {
      this.tireTimer = 0.04;
      this.road.addTireTrail(this.px - 0.65, this.pz + 1.25, this.nitroActive);
      this.road.addTireTrail(this.px + 0.65, this.pz + 1.25, this.nitroActive);
      if (Math.random() < 0.45) {
        const bk = resolveBiomeEnvKey(this.chapterCfg?.chapter || 1);
        const sprayCol = bk === 'desert' ? 0xd97706 : (bk === 'arctic' ? 0xe0f2fe : (bk === 'ocean' || bk === 'jungle' ? 0x38bdf8 : (bk === 'volcanic' ? 0xf97316 : (bk === 'reactor' ? 0x4ade80 : 0xa855f7))));
        this.vfx.spawnSparks(this.px + (Math.random() < 0.5 ? -0.68 : 0.68), 0.16, this.pz + 1.32, sprayCol, 2);
      }
    }
    const hpPct = this.hp / Math.max(1, this.maxHp);
    if (hpPct < 0.60) {
      this.damageSmokeTimer -= dt;
      if (this.damageSmokeTimer <= 0) {
        this.damageSmokeTimer = hpPct < 0.30 ? 0.09 : 0.18;
        this.vfx.spawnSmoke(this.px, 0.9, this.pz - 0.6, true, hpPct < 0.30 ? 1.15 : 0.78);
        if (hpPct < 0.30) this.vfx.spawnSparks(this.px, 0.9, this.pz - 0.5, 0xf97316, 2);
      }
    }

    // Timers & Nitro / Regen
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hitIframes > 0) this.hitIframes = Math.max(0, this.hitIframes - dt);
    if (this.juggernautPulseCd > 0) this.juggernautPulseCd = Math.max(0, this.juggernautPulseCd - dt);
    if (this.shieldSkillCd > 0) this.shieldSkillCd = Math.max(0, this.shieldSkillCd - dt);
    if (this.droneRepairBeamTimer > 0) this.droneRepairBeamTimer = Math.max(0, this.droneRepairBeamTimer - dt);
    if (this.armorProfile?.kind === 'thermal_aura' && !inBulletTime && this.hp > 0) {
      this.thermalAuraCd -= dt;
      if (this.thermalAuraCd <= 0) {
        this.thermalAuraCd = 0.45;
        const tRad = this.armorProfile.rad || 3.6;
        const tDmg = Math.round((this.armorProfile.dps || 20) * (1 + (this.loadout?.armorLv || 1) * 0.08) * 0.45);
        for (const e of this.enemies) {
          if (!e.active || e.civilian || e.rescue) continue;
          if (Math.hypot(e.x - this.px, e.z - this.pz) <= tRad + e.rx) {
            e.hp -= tDmg;
            e.burnTimer = Math.max(e.burnTimer || 0, 2.2);
            e.burnDps = Math.max(e.burnDps || 0, tDmg * 1.4);
            this._addDamageNumber(e.x, 1.2, e.z, tDmg, 'burn');
            this.vfx.spawnSparks(e.x, 1.0, e.z, 0xf97316, 2);
            if (e.hp <= 0) this._killEnemy(e);
          }
        }
        for (const ep of this.vfx.projectiles) {
          if (ep.active && !ep.friendly && Math.hypot(ep.x - this.px, ep.z - this.pz) <= tRad * 0.72) {
            ep.active = false; ep.mesh.visible = false;
            this.vfx.spawnSparks(ep.x, 0.9, ep.z, 0xf97316, 2);
          }
        }
      }
    }
    if (this.shieldFlashMs > 0) this.shieldFlashMs = Math.max(0, this.shieldFlashMs - dt * 1000);
    if (this.empDomeTimer > 0) this.empDomeTimer = Math.max(0, this.empDomeTimer - dt);
    if (this.timeDilationTimer > 0) this.timeDilationTimer = Math.max(0, this.timeDilationTimer - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this._nitroDropCd > 0) this._nitroDropCd = Math.max(0, this._nitroDropCd - dt);
    if (this._magnetDropCd > 0) this._magnetDropCd = Math.max(0, this._magnetDropCd - dt);
    if (this._bossDmgMuteTimer > 0) this._bossDmgMuteTimer = Math.max(0, this._bossDmgMuteTimer - dt);
    if (this.shakeMs > 0) this.shakeMs = Math.max(0, this.shakeMs - dt * 1000);
    if (this.comboTimer > 0) { this.comboTimer -= dt; if (this.comboTimer <= 0) { this.combo = 0; this._comboMaxAnnounced = 0; } }

    // v3.9.2: All in-stage shield/HP regeneration disabled for pure survival skill!

    const nitroDurMult = this.loadout?.commander?.passive?.nitroDurationMult || 1.0;
    if (this.nitroActive) {
      this.nitro = Math.max(0, this.nitro - (27 / nitroDurMult) * dt);
      if (this.nitro <= 0) this.nitroActive = false;
    } else {
      this.nitro = Math.min(this.maxNitro, this.nitro + 7.2 * dt);
    }

    // Ultimate Charge
    if (!this.ultReady) {
      this.ultChargeSec += dt * (this.chipBuffs?.ultChargeRateMult || 1.0);
      if (this.ultChargeSec >= this.ultRequiredSec) {
        this.ultChargeSec = this.ultRequiredSec;
        this.ultReady = true;
        if (this.isPrologue && !this.prologueUltPrompted) {
          this.prologueUltPrompted = true;
          bus.emit('comms:show', { commander: this.loadout.commander, text: t('prologueUltPrompt') });
        } else if (!this.ultCommsFired) {
          this.ultCommsFired = true;
          audio.playUpgrade();
          bus.emit('comms:show', { commander: this.loadout.commander, text: t('commsUltReady') });
        }
      }
    }

    // 4. Fire Weapons (Primary, Side, Drone)
    this._updatePlayerWeapons(dt);

    // 5. Distance Progression & Boss Spawn
    if (!this.boss?.active && !inBulletTime) {
      this.meters += 112 * speedMult * dt;
      if (this.runMode === 'endless' || this.runMode === 'skill_league') {
        if (this.boostTunnelTimer > 0) {
        if (this.endlessTransitionRemain > 0) {
          this.endlessTransitionRemain = Math.max(0, this.endlessTransitionRemain - (112 * speedMult + 145) * dt);
          const preIdx = this.endlessPendingBiomeIdx || ((this.endlessBiomeIdx % 25) + 1);
          if (this.endlessTransitionRemain <= 280 && this._envPrewarmedIdx !== preIdx) {
            this._envPrewarmedIdx = preIdx;
            applyBiomeEnvMap(this.renderer, this.scene, preIdx);
          }
          if (this.endlessTransitionRemain <= 0) {
            // v4.8.4: Zero-Hitch Biome Swap (PMREM already cached at 280m + spaced frames!)
            this.endlessBiomeIdx = preIdx;
            this._envPrewarmedIdx = 0;
            this._elite4SpawnedThisPhase = false;
            this._elite5SpawnedThisPhase = false;
            const nextScale = 1.35 + this.endlessBossKills * (this.runMode === 'skill_league' ? 0.65 : 0.85);
            this.chapterCfg = { ...IE_REGISTRY.getChapterSafe(this.endlessBiomeIdx), chapter: this.endlessBiomeIdx, hpScale: nextScale };
            this._warpFlashTimer = 0.52;
            this._biomeSwapTarget = this.endlessBiomeIdx;
            this._biomeSwapQueue = [1, 0, 2];
            audio.playUpgrade();
            const isArT = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
            this._addFloat3D(0, 3.2, -10, (isArT ? '\ud83c\udf0d \u0627\u0644\u0628\u064a\u0626\u0629 \u0627\u0644\u062c\u062f\u064a\u062f\u0629: ' : '\ud83c\udf0d NEW BIOME: ') + localizeName(this.chapterCfg), '#38bdf8', false);
          }
        }
          this.boostTunnelTimer = Math.max(0, this.boostTunnelTimer - dt);
          this.meters += 145 * dt;
          if (Math.random() < 0.65) {
            this.vfx.spawnSparks(this.px + (Math.random() - 0.5) * 6.5, 0.8 + Math.random() * 1.4, this.pz - 12, 0x38bdf8, 2);
          }
          const targetFov = this.boostTunnelTimer > 0.35 ? 59 : 47;
          if (this.camera && Math.abs(this.camera.fov - targetFov) > 0.1) {
            this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, 6.5 * dt);
            this.camera.updateProjectionMatrix();
          }
        } else if (this.camera && this._bossBreakZoom <= 0 && Math.abs(this.camera.fov - 47) > 0.08) {
          this.camera.fov += (47 - this.camera.fov) * Math.min(1, 7.5 * dt);
          this.camera.updateProjectionMatrix();
        }
        // v3.9.2: Biome stays locked until the 5,000m Boss is defeated!
        if (!this.bossWarningFired && this.meters >= this.nextEndlessBossAt - 650) {
          const chBoss = IE_REGISTRY.getChapterSafe(this.endlessBiomeIdx)?.bossId || 'boss_01_juggernaut';
          this.bossId = chBoss;
          this.bossWarningFired = true;
          modelLoader.preload('bosses', chBoss).catch(() => {});
          audio.playBossWarning();
          audio.playAnnouncer('boss');
          bus.emit('boss:warning', { boss: IE_REGISTRY.getBossSafe(chBoss) });
        }
        if (this.meters >= this.nextEndlessBossAt && this.bossId && !this.bossSpawned) {
          this.bossSpawned = true;
          this._spawnBoss3D();
        }
      } else {
        if (this.bossId && !this.bossWarningFired && this.meters >= this.targetMeters * 0.86) {
          this.bossWarningFired = true;
          modelLoader.preload('bosses', this.bossId).catch(() => {});
          audio.playBossWarning();
          audio.playAnnouncer('boss');
          if (!this.isPrologue) bus.emit('comms:show', { commander: this.loadout.commander, text: t('commsBossAlert') });
          bus.emit('boss:warning', { boss: IE_REGISTRY.getBossSafe(this.bossId) });
        }
        if (this.meters >= this.targetMeters) {
          if (this.bossId && !this.bossSpawned) {
            this.bossSpawned = true;
            this._spawnBoss3D();
          } else if (!this.bossId) {
            this._startVictoryCelebration();
            return;
          }
        }
      }
    }

    // 6. Epic 90s 3-Wave Progression, Ally Rescue Spawns & Enemy AI
    const eDt = dt * timeSlowFactor;
    if (!this.boss?.active && !inBulletTime) {
      if (!this.isPrologue) {
        const prog = this.meters / Math.max(1, this.targetMeters);
        const wantWave = prog >= 0.66 ? 3 : (prog >= 0.33 ? 2 : 1);
        if (wantWave > this.wavePhase) {
          this.wavePhase = wantWave;
          const lbl = wantWave === 2 ? t('wave2Lbl') : t('wave3Lbl');
          this._addFloat3D(0, 3.0, -10, lbl, '#facc15', false);
          audio.playUpgrade();
        }
        // Spawn 2 Ally Rescue Missions cleanly spaced across regular campaign stages!
        if (this.rescuesSpawned < (this.stage <= 3 ? 1 : 2) && prog > 0.14 && prog < 0.58 && !this.enemies.some((en) => en.active && en.rescue) && (performance.now() - (this._lastRescueAt || 0)) > 18000) {
          this.rescueSpawnTimer -= eDt;
          if (this.rescueSpawnTimer <= 0) {
            this.rescueSpawnTimer = 26;
            const sideLane = this.rescuesSpawned % 2 === 0 ? 0 : 3;
            this._spawnEnemy('ally_rescue', sideLane, -74);
          }
        }
      }
      this.spawnTimer -= eDt;
      if (this.spawnTimer <= 0) {
        this._queueWave();
        const waveTempo = this.wavePhase === 3 ? 0.82 : (this.wavePhase === 2 ? 0.91 : 1.0);
        const diffTempo = this.runMode === 'campaign' ? (this.diffCfg?.waveTempoMult || 1.0) : 1.0;
        this.spawnTimer = this.isPrologue ? 1.05 : Math.max(0.76, (1.82 - this.stage * 0.032) * waveTempo * diffTempo) + Math.random() * 0.34;
      }
    }
    this._updateCmdTransform(dt);
    this._updateEnemies(eDt, dt);
    this._updateWrecks(eDt, dt);
    this._updateBoss(eDt, dt);
    this._updatePickups(dt);
    this.vfx.update(dt, this.enemies, this.boss, timeSlowFactor, worldSpeed);
    this.weather?.update(dt, this.px, this.pz, worldSpeed, this.nitroActive || this.boostTunnelTimer > 0);

    if (!inBulletTime) this._handleCollisions();

    // 7. Dynamic 3D Camera Pan, Nitro FOV, Pro Bank Roll & Shake!
    // v3.6.2 (#362): Rock-solid Sky Force camera -- zero horizon roll/sway, smooth separated lateral pan
    const targetCamX = this.px * 0.22;
    this._camBaseX = (this._camBaseX || 0) + (targetCamX - (this._camBaseX || 0)) * Math.min(1, 5.5 * dt);
    const targetFov = inBulletTime ? 41 : (this.liftChargeActive ? 43.5 : (this.nitroActive ? 53 : 47));
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, 5.5 * dt);
      this.camera.updateProjectionMatrix();
    }
    let shakeX = 0, shakeY = 0, shakeZ = 0;
    if (this.shakeMs > 0) {
      const m = (this.shakeMs / 320) * 0.42 * (this.shakeStrength || 1.0);
      shakeX = (this.shakeDirX || 0) * m * 0.45 + (Math.random() - 0.5) * m * 0.65;
      shakeY = (Math.random() - 0.5) * m * 0.55;
      shakeZ = (this.shakeDirZ || 0) * m * 0.40;
    }
    // v4.7.1: Dynamic Boss Camera Zoom-Out for ~45% larger tactical dodge arena!
    const wantBossCam = (this.boss?.active && !this.isPrologue) ? 1 : 0;
    this._bossCamBlend = (this._bossCamBlend || 0) + (wantBossCam - (this._bossCamBlend || 0)) * Math.min(1, 2.2 * dt);
    const bCam = this._bossCamBlend;
    this._applyCameraView(bCam, shakeX, shakeY, shakeZ);
    this.camera.rotation.z = 0;

    // v3.6.0 (#360): Metallic guardrail scrape sparks when rubbing barriers
    if (this.hittingRailSide && !inBulletTime) {
      this._railSparkCd = (this._railSparkCd || 0) - dt;
      if (this._railSparkCd <= 0) {
        this._railSparkCd = 0.055;
        const railEdgeX = this.px + this.hittingRailSide * 0.92;
        this.vfx.spawnSparks(railEdgeX, 0.52, this.pz + 0.15, 0xfbbf24, 3);
        this.vfx.spawnAsphaltGlow?.(railEdgeX, this.pz, 0xf97316, 0.85, 0.08, 0.34);
      }
    }

    // Update Floating Texts & Floating Damage Numbers
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      this.floatingTexts[i].y += 2.2 * dt;
      this.floatingTexts[i].life -= dt;
      if (this.floatingTexts[i].life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.damageNums.length - 1; i >= 0; i--) {
      const d = this.damageNums[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy = Math.max(0.6, d.vy - 3.6 * dt);
      d.life -= dt;
      if (d.life <= 0) this.damageNums.splice(i, 1);
    }

    // v4.8.2 P0: Process at most 1 deferred GPU dispose & 1 biome-swap step per frame (zero frame-freeze!)
    if (this._disposeQueue?.length) {
      try { disposeDisposable(this._disposeQueue.shift()); } catch {}
    }
    if (this._biomeSwapQueue?.length) {
      const bStep = this._biomeSwapQueue.shift();
      const bIdx = this._biomeSwapTarget || this.endlessBiomeIdx || 1;
      if (bStep === 1) {
        this.road.applyChapterTheme(bIdx, { sun: this.sunLight, hemi: this.hemiLight, rim: this.rimLight }, this.quality.propDensity); this.vfx?.setBiomeEnemyPalette?.(this.chapterCfg?.chapter || ((bIdx) + 1), this.road?.activeSceneryType || this.chapterCfg?.sceneryType || '');
    this.road?.setFpvOverheadClear?.(this.cameraMode === 2); this.vfx?.setCameraMode?.(this.cameraMode, this.pz);
        this._syncHeadlightBeamsForChapter(bIdx); /* v540_recap_endless */ this._captureBaseAtmosphere?.();
      } else if (bStep === 2) {
        this.postFx?.setBiomeTint(resolveBiomeEnvKey(bIdx));
        this.weather?.setBiome(resolveBiomeEnvKey(bIdx));
      } else if (bStep === 3) {
        applyBiomeEnvMap(this.renderer, this.scene, bIdx);
      }
    }
    if (this._warpFlashTimer > 0) this._warpFlashTimer = Math.max(0, this._warpFlashTimer - dt);
    if (this._bossBreakZoom > 0 && this.camera) {
      this._bossBreakZoom = Math.max(0, this._bossBreakZoom - dt);
      const wantFov = this._bossBreakZoom > 0.25 ? 43.2 : 47;
      this.camera.fov += (wantFov - this.camera.fov) * Math.min(1, 9.5 * dt);
      this.camera.updateProjectionMatrix();
    }

    this._emitHud();
  }

  _deferDispose(obj) {
    if (!obj) return;
    obj.visible = false;
    this._disposeQueue = this._disposeQueue || [];
    this._disposeQueue.push(obj);
  }


  /**
   * v5.2.0 AAA Physics & Game Juice:
   * - Snappy car suspension, acceleration nose-lift & drift yaw
   * - Heavy Combat Mech hover bob & forward thruster lean
   * - True 3D spring recoil on Primary Turret & Side Weapon Pods
   * - Dynamic Camera FOV + CSS Turbo Speed-Lines + Live Engine Strafe Modulation
   */

  /**
   * v5.4.0 Dynamic Boss Arena Atmosphere:
   * Captures current Chapter lighting/fog palette and smoothly shifts the arena's
   * sky light, rim light, fog & screen vignette to match the active Boss archetype
   * (Cryo / Magma / Void / Steel) and escalates into Crimson Enrage Pulse in Phase 3!
   */
  _getCachedFxEl(cacheKey, id) {
    let el = this[cacheKey];
    if (el && el.isConnected) return el;
    el = typeof document !== 'undefined' ? document.getElementById(id) : null;
    if (el) this[cacheKey] = el;
    return el;
  }

  _captureBaseAtmosphere() {
    this._ftueSteeredSent = false;
    this._ftuePowerSent = false;
    this._bossAtmoBlend = 0;
    this._lastBossVigOp = '';
    this._lastBossVigBg = '';
    if (!this._tmpAtmoCol) this._tmpAtmoCol = new THREE.Color();
    this._baseAtmo = {
      hemiSky: this.hemiLight?.color ? this.hemiLight.color.clone() : new THREE.Color(0xfde68a),
      hemiGnd: this.hemiLight?.groundColor ? this.hemiLight.groundColor.clone() : new THREE.Color(0x1e293b),
      hemiInt: this.hemiLight?.intensity ?? 0.95,
      sunCol: this.sunLight?.color ? this.sunLight.color.clone() : new THREE.Color(0xffffff),
      sunInt: this.sunLight?.intensity ?? 1.65,
      rimCol: this.rimLight?.color ? this.rimLight.color.clone() : new THREE.Color(0x38bdf8),
      rimInt: this.rimLight?.intensity ?? 1.2,
      fogCol: this.scene?.fog?.color ? this.scene.fog.color.clone() : null
    };
    const vig = this._getCachedFxEl('_bossVigEl', 'v540-boss-vignette');
    if (vig) { vig.style.opacity = '0'; this._lastBossVigOp = '0'; }
  }

  _resolveBossAtmoPalette(boss) {
    const id = String(boss?.cfg?.id || '').toLowerCase();
    const enraged = Boolean(boss?.enraged || (boss?.phaseNum || 1) >= 3);
    if (enraged) {
      return {
        hemiSky: 0xfca5a5, hemiGnd: 0x3b0712, sunCol: 0xff6b6b, rimCol: 0xef4444, fogCol: 0x2a0810,
        rimBoost: 1.55, vigCss: 'radial-gradient(circle at 50% 50%, transparent 52%, rgba(220,38,38,0.42) 100%)', pulse: true
      };
    }
    if (id.includes('cryo') || id.includes('zero') || id.includes('hydro') || id.includes('arctic')) {
      return {
        hemiSky: 0xbae6fd, hemiGnd: 0x0c2d48, sunCol: 0x7dd3fc, rimCol: 0x22d3ee, fogCol: 0x082032,
        rimBoost: 1.30, vigCss: 'radial-gradient(circle at 50% 50%, transparent 58%, rgba(14,165,233,0.28) 100%)', pulse: false
      };
    }
    if (id.includes('ignis') || id.includes('molten') || id.includes('magma') || id.includes('volcan')) {
      return {
        hemiSky: 0xfdba74, hemiGnd: 0x3b1306, sunCol: 0xf97316, rimCol: 0xfb923c, fogCol: 0x280d06,
        rimBoost: 1.38, vigCss: 'radial-gradient(circle at 50% 50%, transparent 56%, rgba(234,88,12,0.32) 100%)', pulse: false
      };
    }
    if (id.includes('void') || id.includes('omega') || id.includes('quantum') || id.includes('rift') || id.includes('singularity') || id.includes('chrono') || id.includes('prism') || id.includes('gravity')) {
      return {
        hemiSky: 0xe9d5ff, hemiGnd: 0x220a3d, sunCol: 0xc084fc, rimCol: 0xa855f7, fogCol: 0x16072b,
        rimBoost: 1.42, vigCss: 'radial-gradient(circle at 50% 50%, transparent 56%, rgba(147,51,234,0.32) 100%)', pulse: false
      };
    }
    return {
      hemiSky: 0xfde68a, hemiGnd: 0x291a0a, sunCol: 0xfbbf24, rimCol: 0xf59e0b, fogCol: 0x1e1308,
      rimBoost: 1.28, vigCss: 'radial-gradient(circle at 50% 50%, transparent 60%, rgba(217,119,6,0.24) 100%)', pulse: false
    };
  }

  _updateBossAtmosphere(dt = 0.016) {
    if (!this._baseAtmo || !this._tmpAtmoCol) return;
    const activeBoss = this.boss && this.boss.active ? this.boss : null;
    const targetBlend = activeBoss ? (activeBoss.enraged ? 0.88 : ((activeBoss.phaseNum || 1) >= 2 ? 0.62 : 0.42)) : 0;
    this._bossAtmoBlend = (this._bossAtmoBlend || 0) + (targetBlend - (this._bossAtmoBlend || 0)) * Math.min(1, dt * 2.2);

    const b = this._baseAtmo;
    const k = Math.max(0, Math.min(1, this._bossAtmoBlend));
    if (k < 0.004 && !activeBoss) {
      if (this._bossVigEl && this._lastBossVigOp !== '0') {
        this._bossVigEl.style.opacity = '0';
        this._lastBossVigOp = '0';
      }
      return;
    }

    const pal = activeBoss ? this._resolveBossAtmoPalette(activeBoss) : (this._lastBossPal || null);
    if (activeBoss) this._lastBossPal = pal;
    if (!pal) return;

    const pulseWave = pal.pulse ? (0.85 + 0.15 * Math.sin((this._juiceTime || 0) * 6.5)) : 1.0;
    const effK = Math.min(0.92, k * pulseWave);
    const tmpCol = this._tmpAtmoCol;

    if (this.hemiLight) {
      tmpCol.setHex(pal.hemiSky);
      this.hemiLight.color.copy(b.hemiSky).lerp(tmpCol, effK);
      tmpCol.setHex(pal.hemiGnd);
      this.hemiLight.groundColor.copy(b.hemiGnd).lerp(tmpCol, effK);
    }
    if (this.sunLight) {
      tmpCol.setHex(pal.sunCol);
      this.sunLight.color.copy(b.sunCol).lerp(tmpCol, effK * 0.85);
    }
    if (this.rimLight) {
      tmpCol.setHex(pal.rimCol);
      this.rimLight.color.copy(b.rimCol).lerp(tmpCol, effK);
      this.rimLight.intensity = b.rimInt * (1 + (pal.rimBoost - 1) * effK);
    }
    if (this.scene?.fog?.color && b.fogCol) {
      tmpCol.setHex(pal.fogCol);
      this.scene.fog.color.copy(b.fogCol).lerp(tmpCol, effK * 0.78);
    }

    let vig = this._getCachedFxEl('_bossVigEl', 'v540-boss-vignette');
    if (!vig && typeof document !== 'undefined' && document.body) {
      vig = document.createElement('div');
      vig.id = 'v540-boss-vignette';
      document.body.appendChild(vig);
      this._bossVigEl = vig;
    }
    if (vig) {
      if (this._lastBossVigBg !== pal.vigCss) {
        vig.style.background = pal.vigCss;
        this._lastBossVigBg = pal.vigCss;
      }
      const nextOp = this.running && !this.paused ? (effK * 0.95).toFixed(2) : '0';
      if (this._lastBossVigOp !== nextOp) {
        vig.style.opacity = nextOp;
        this._lastBossVigOp = nextOp;
      }
    }
  }

  _applyV520PhysicsJuice(dt, roadSpd = 24) {
    const rig = this.playerRig;
    if (!rig || !rig.chassis) return;
    const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    this._juiceTime = (this._juiceTime || 0) + safeDt;
    const car = this.loadout?.car;
    const isMech = Boolean(car?.subType === 'mech' || car?.id === 'car_myth_02' || String(car?.id || '').startsWith('mech_myth_'));
    const isMythic = car?.tier === 'mythic';
    const strafeNorm = Math.max(-1, Math.min(1, (this.pvx || 0) / 14));
    const nitroOn = Boolean(this.nitroActive || this.boostTunnelTimer > 0);

    // 1) Dynamic Chassis Banking, Pitch & Suspension
    const targetBank = -strafeNorm * (isMech ? 0.16 : 0.26);
    rig.chassis.rotation.z += (targetBank - rig.chassis.rotation.z) * Math.min(1, safeDt * 13);
    rig.root.rotation.y = -strafeNorm * (isMech ? 0.13 : 0.18);

    const recoilPitch = Math.min(0.10, (this._turretKickZ || 0) * 0.18 + (this.recoilZ || 0) * 0.22);
    const targetPitch = isMech
      ? (nitroOn ? -0.13 : -0.04) - Math.abs(strafeNorm) * 0.04 + recoilPitch * 0.5
      : (nitroOn ? 0.075 : 0.008) + recoilPitch;
    rig.chassis.rotation.x += (targetPitch - rig.chassis.rotation.x) * Math.min(1, safeDt * 10);

    if (isMech) {
      const hoverY = Math.sin(this._juiceTime * 4.8) * 0.085 + (nitroOn ? 0.08 : 0);
      rig.chassis.position.y += (hoverY - rig.chassis.position.y) * Math.min(1, safeDt * 12);
    } else {
      const roadVib = Math.sin(this._juiceTime * (nitroOn ? 36 : 22)) * (nitroOn ? 0.024 : 0.011);
      const squatY = nitroOn ? -0.02 : 0;
      rig.chassis.position.y += ((roadVib + squatY) - rig.chassis.position.y) * Math.min(1, safeDt * 18);
    }

    // 2) Crisp 3D Spring Recoil on Primary Turret & Side Weapon Pods
    this._turretKickZ = (this._turretKickZ || 0) * Math.exp(-20 * safeDt);
    this._sideKickZ = (this._sideKickZ || 0) * Math.exp(-17 * safeDt);
    if (rig.turretGroup && typeof rig.turretBaseZ === 'number') {
      rig.turretGroup.position.z = rig.turretBaseZ + this._turretKickZ + (this.recoilZ || 0) * 0.35;
      rig.turretGroup.rotation.x = Math.min(0.16, this._turretKickZ * 0.36);
    }
    if (rig.sideGroup) {
      rig.sideGroup.position.z = this._sideKickZ;
    }

    // 3) Dynamic Camera FOV Surge (Nitro / Boost Tunnel / Overcharge Punch)
    if (this.camera && typeof this.camera.fov === 'number') {
      if (!this._baseCamFov) this._baseCamFov = this.camera.fov;
      this._fovKick = (this._fovKick || 0) * Math.exp(-6.5 * safeDt);
      const targetFov = this._baseCamFov + (nitroOn ? 6.2 : 0) + (this.boss?.enraged ? 1.8 : 0) + this._fovKick;
      if (Math.abs(targetFov - this.camera.fov) > 0.03) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, safeDt * 7.5);
        this.camera.updateProjectionMatrix();
      }
    }

    // 4) Zero-Draw-Call Arcade Speed Lines Overlay (Nitro / Boss Enrage)
    let slEl = this._getCachedFxEl('_speedLinesEl', 'v520-speed-lines');
    if (!slEl && document.body) {
      slEl = document.createElement('div');
      slEl.id = 'v520-speed-lines';
      document.body.appendChild(slEl);
    }
    if (slEl) {
      const wantOp = this.running && !this.paused ? (nitroOn ? 0.55 : (this.boss?.enraged ? 0.20 : 0)) : 0;
      slEl.style.opacity = String(wantOp);
    }

    // 5) Feed live speed, strafe & vehicle type into Dynamic Engine Audio
    audio.updateEngine?.(nitroOn, this.timeDilationTimer > 0 ? 0.55 : 1.0, Math.abs(strafeNorm), isMech, isMythic);
    /* v532_ocbeam_loop */ if (this.ocBeam && this.ocBeam.timer > 0) audio.pulseLaserBeam?.(0.66, 180, 0.90);
    this._updateBossAtmosphere?.(safeDt);
    if (Math.abs(strafeNorm) > 0.25 && !this._ftueSteeredSent) { this._ftueSteeredSent = true; bus.emit('ftue:steered'); }
    if (!this.isPrologue && (this.nitro >= this.maxNitro * 0.92 || this.ultReady) && !this._ftuePowerSent) { this._ftuePowerSent = true; bus.emit('ftue:power_ready'); }
  }

  _animatePlayerRig(dt, worldSpeed) {
    if (this.playerRig?.shieldLegFx && this.playerRig?.shieldLegParts?.length) {
      const shOp = this.playerRig.shieldDome?.material?.opacity || 0;
      const showLeg = shOp > 0.015;
      this.playerRig.shieldLegFx.visible = showLeg;
      if (showLeg) {
        const k = Math.min(1, shOp * 4.5);
        for (const lp of this.playerRig.shieldLegParts) {
          lp.mat.opacity = lp.baseOp * k;
          lp.mesh.rotation.x += lp.spinX * dt;
          lp.mesh.rotation.y += lp.spinY * dt;
          lp.mesh.rotation.z += lp.spinZ * dt;
        }
      }
    }
    if (!this.playerRig) return;
    // Spin 4 wheels
    for (const w of this.playerRig.wheels) w.rotation.x -= worldSpeed * 0.35 * dt;
    // Animate Twin Exhaust Flames
    const pulse = 0.85 + Math.sin(performance.now() * 0.04) * 0.25;
    for (const f of this.playerRig.flames) {
      f.scale.set(this.nitroActive ? 1.45 : 0.9, this.nitroActive ? 1.45 : 0.9, (this.nitroActive ? 2.4 : 1.0) * pulse);
      f.material.color.setHex(this.nitroActive ? 0x38bdf8 : (this.playerRig.evoFlameHex || 0xf97316));
    }
    // Orbit & Animate 4 Distinct 3D Drone Classes (Quadcopter Rotors / Jet / VIP Gyro / Leg Reactor!)
    if (this.playerRig.droneGroup) {
      const tNow = performance.now() * 0.0025;
      const role = this.droneRole || 'orbiter';
      let dx = Math.cos(tNow) * 1.95, dy = 2.25 + Math.sin(tNow * 2) * 0.22, dz = -0.2;
      if (role === 'sniper') {
        const wantDx = (this.droneTargetRef?.active)
          ? Math.max(-3.2, Math.min(3.2, this.droneTargetRef.x - this.px))
          : (Math.sin(tNow * 0.85) * 1.15);
        this._sniperDroneX = (this._sniperDroneX ?? 0) + (wantDx - (this._sniperDroneX ?? 0)) * Math.min(1, 7.5 * dt);
        dx = this._sniperDroneX;
        dy = 2.48 + Math.sin(tNow * 2.2) * 0.14;
        dz = -2.45;
      } else if (role === 'interceptor') {
        dx = Math.sin(tNow * 1.9) * 1.55;
        dy = 2.15 + Math.cos(tNow * 3.1) * 0.12;
        dz = -1.55;
      } else if (role === 'support') {
        dx = -1.55 + Math.sin(tNow * 1.2) * 0.28;
        dy = 2.20 + Math.sin(tNow * 2.6) * 0.16;
        dz = -0.35;
      } else if (role === 'controller') {
        dx = Math.sin(tNow * 1.1) * 2.05;
        dy = 2.32 + Math.cos(tNow * 2.0) * 0.18;
        dz = -1.85;
      } else {
        dx = Math.cos(tNow * 1.25) * 2.18;
        dy = 2.22 + Math.sin(tNow * 2.5) * 0.24;
        dz = Math.sin(tNow * 1.25) * 0.72 - 0.35;
      }
      // v5.9.5: In FPV (camMode === 2), perch drone cleanly on upper-right wing so center crosshair stays 100% clear!
      if (this.getCameraMode() === 2) {
        dx = 2.48 + Math.sin(tNow * 1.4) * 0.16;
        dy = 2.62 + Math.sin(tNow * 2.1) * 0.12;
        dz = -1.15;
      }
      this.playerRig.droneGroup.position.set(dx, dy, dz);
      if (this.playerRig.droneRig) animateDrone3D(this.playerRig.droneRig, dt, tNow);
    }
    // Legendary .webp Cyber Wings & Rotating Cosmic Ground Halo
    if (this.playerRig.auraGroup?.userData?.haloMesh) {
      this.playerRig.auraGroup.userData.haloMesh.rotation.z += 1.05 * dt;
    }
    if (this.playerRig.auraGroup?.userData?.wingsMesh) {
      const wp = 1 + Math.sin(performance.now() * 0.0055) * 0.06;
      this.playerRig.auraGroup.userData.wingsMesh.scale.set(wp, wp, 1);
    }
    if (this.playerRig.turretEvoHalo) {
      this.playerRig.turretEvoHalo.rotation.z += 2.6 * dt;
    }
    if (this.playerRig.carEvoRing) {
      this.playerRig.carEvoRing.rotation.z -= 1.4 * dt;
    }
    if (this.playerRig.customGlowRainbow && this.playerRig.underglowMesh?.material?.color) {
      this.playerRig.underglowMesh.material.color.setHSL(((performance.now() * 0.00028) % 1), 0.95, 0.56);
    }

    // Tactical Lift-Finger Bullet-Time Overcharge Orb & Ring Visual
    if (this.playerRig.overchargeOrb && this.playerRig.overchargeRing) {
      if (this.liftChargeActive) {
        const cr = Math.min(1, this.liftChargeTime / Math.max(0.5, this.overchargeSpecs?.chargeSec || 3.8));
        const pulse = 1 + Math.sin(performance.now() * 0.03) * 0.14;
        this.playerRig.overchargeOrb.visible = true;
        this.playerRig.overchargeOrb.scale.setScalar((0.35 + cr * 1.15) * pulse);
        this.playerRig.overchargeOrb.material.opacity = 0.45 + cr * 0.5;
        this.playerRig.overchargeOrb.material.color.setHex(cr >= 0.85 ? 0xfacc15 : 0x38bdf8);

        this.playerRig.overchargeRing.visible = true;
        this.playerRig.overchargeRing.scale.setScalar(0.55 + cr * 0.72);
        this.playerRig.overchargeRing.rotation.y += 4.5 * dt;
        this.playerRig.overchargeRing.material.opacity = 0.35 + cr * 0.55;
        this.playerRig.overchargeRing.material.color.setHex(cr >= 0.92 ? 0xfef08a : (cr >= 0.55 ? 0xfacc15 : 0x38bdf8));
        const ocProfCol = parseInt((getCarOverchargeProfile(this.loadout?.car)?.col || '#38bdf8').replace('#', ''), 16);
        const mY = (this.playerRig.turretGroup?.position?.y || 1.15) + 0.32;
        const mZ = this.pz + (this.playerRig.turretBaseZ || 0) - 1.12;
        this.vfx.updateChargeGathering?.(true, this.px, mY, mZ, cr, ocProfCol, dt);
        this._chargeHumCd = (this._chargeHumCd || 0) - dt;
        if (this._chargeHumCd <= 0) {
          this._chargeHumCd = Math.max(0.14, 0.28 - cr * 0.12);
          audio.playChargePulse?.(cr);
        }
      } else {
        this.playerRig.overchargeOrb.visible = false;
        this.playerRig.overchargeRing.visible = false;
        this.vfx.updateChargeGathering?.(false, 0, 0, 0, 0, 0x38bdf8, dt);
      }
    }
    // Muzzle light decay
    if (this.playerRig.muzzleLight && this.playerRig.muzzleLight.intensity > 0) {
      this.playerRig.muzzleLight.intensity = Math.max(0, this.playerRig.muzzleLight.intensity - 48 * dt);
    }
    // Sleek Translucent Energy Shield + Ground Ring (Zero ugly wireframe!)
    const domeOp = this.empDomeTimer > 0 ? 0.24 : (this.shieldFlashMs > 0 ? (this.shieldFlashMs / 220) * 0.34 : (this.openingShield > 0 ? 0.12 : 0));
    const ringOp = this.empDomeTimer > 0 ? 0.78 : (this.shieldFlashMs > 0 ? (this.shieldFlashMs / 220) * 0.85 : (this.openingShield > 0 ? 0.42 : 0));
    const shCol = (this.openingShield > 0 && this.shieldFlashMs <= 0 && this.empDomeTimer <= 0) ? 0xfacc15 : (this.playerRig.armorShieldHex || 0x38bdf8);
    this.playerRig.shieldDome.material.opacity = domeOp;
    this.playerRig.shieldDome.material.color.setHex(shCol);
    this.playerRig.shieldRing.material.opacity = ringOp;
    this.playerRig.shieldRing.material.color.setHex(shCol);
    this.playerRig.shieldRing.rotation.y += 2.0 * dt;

    if (this.magnetTimer > 0) {
      const mPulse = 0.84 + Math.sin(performance.now() * 0.006) * 0.14;
      this.playerRig.magnetRing.scale.setScalar(mPulse);
      this.playerRig.magnetRing.material.color.setHex(0x818cf8);
      this.playerRig.magnetRing.material.opacity = 0.28;
      this.playerRig.magnetRing.rotation.y += 1.6 * dt;
    } else {
      this.playerRig.magnetRing.material.opacity = 0;
    }
    // Blink during post-revive invulnerability
    this.playerRig.root.visible = (this.hitIframes <= 0) ? true : (Math.floor(this.hitIframes * 18) % 2 === 0);
  }

  /**
   * Ray-casts a continuous 3D laser beam forward from (wx, wz) to the closest hostile enemy or boss part.
   */
  _triggerChainLightning(originX, originZ, primaryTarget, baseDmg, jumps, colorHex = 0x22d3ee) {
    if (jumps <= 0) return;
    let curX = originX, curZ = originZ;
    const hitSet = new Set(primaryTarget ? [primaryTarget] : []);
    for (let j = 0; j < jumps; j++) {
      let best = null, bestD = 9.5;
      for (const e of this.enemies) {
        if (!e.active || e.civilian || e.rescue || hitSet.has(e)) continue;
        const d = Math.hypot(e.x - curX, e.z - curZ);
        if (d < bestD) { bestD = d; best = e; }
      }
      if (!best) break;
      hitSet.add(best);
      this.vfx.spawnLightningArc(curX, curZ, best.x, best.z, colorHex, 0.88);
      const jumpDmg = Math.round(baseDmg * (0.58 - j * 0.10));
      best.hp -= jumpDmg;
      this._addDamageNumber(best.x, best.airborne ? 3.2 : 1.1, best.z, jumpDmg, 'volt');
      this.vfx.spawnSparks(best.x, best.airborne ? 3.0 : 1.0, best.z, colorHex, 3);
      curX = best.x; curZ = best.z;
      if (best.hp <= 0) this._killEnemy(best);
    }
  }

  _castContinuousLaser(slotIdx, wx, wy, wz, colorHex, width, dps, dt, dealTick, prof = {}) {
    let hitZ = -74;
    let hitEnemy = null;
    let hitBossPart = null;
    const beamHalfW = Math.max(0.75, width * 1.15);

    for (const e of this.enemies) {
      if (!e.active || e.civilian || e.rescue || e.z > wz) continue; if (e.z < -74) continue;
      if (Math.abs(e.x - wx) < e.rx + beamHalfW && e.z > hitZ) {
        hitZ = e.z + e.rz * 0.6;
        hitEnemy = e;
      }
    }

    if (this.boss?.active && !(this.boss.introTimer > 0) && this.boss.z < wz) {
      const b = this.boss;
      const ltX = b.x + (b.rig.leftTurret ? b.rig.leftTurret.position.x : b.leftTurret.xOff);
      const ltZ = b.z + (b.rig.leftTurret ? b.rig.leftTurret.position.z : b.leftTurret.zOff);
      const rtX = b.x + (b.rig.rightTurret ? b.rig.rightTurret.position.x : b.rightTurret.xOff);
      const rtZ = b.z + (b.rig.rightTurret ? b.rig.rightTurret.position.z : b.rightTurret.zOff);

      if (b.leftTurret.alive && Math.abs(wx - ltX) < 1.68 + beamHalfW * 0.5 && ltZ > hitZ) {
        hitZ = ltZ + 0.9; hitBossPart = 'leftTurret'; hitEnemy = null;
      } else if (b.rightTurret.alive && Math.abs(wx - rtX) < 1.68 + beamHalfW * 0.5 && rtZ > hitZ) {
        hitZ = rtZ + 0.9; hitBossPart = 'rightTurret'; hitEnemy = null;
      } else if (Math.abs(wx - b.x) < 2.65 + beamHalfW * 0.4 && b.z + 1.5 > hitZ) {
        hitZ = b.z + 1.5; hitBossPart = 'core'; hitEnemy = null;
      }
    }

    const hitAny = Boolean(hitEnemy || hitBossPart);
    // VIP/LEG Laser Ramp-Up (+45% damage while continuously melting a target!)
    if (prof.laserRamp) {
      this.laserFocusTime = hitAny ? Math.min(2.5, this.laserFocusTime + dt) : Math.max(0, this.laserFocusTime - dt * 2.0);
    }
    const rampMult = prof.laserRamp ? (1 + (this.laserFocusTime / 2.5) * 0.45) : 1.0;

    // Void Laser pulls nearby enemies gently toward the beam!
    if (prof.pull && hitEnemy) {
      hitEnemy.x += (wx - hitEnemy.x) * Math.min(1, 3.2 * dt);
    }

      this.vfx.setContinuousLaser(slotIdx, {
        x: wx, y: wy, z: wz, endZ: hitZ, colorHex,
        width: width * (0.95 + (rampMult - 1) * 0.45),
        hitTarget: hitAny,
        evoRank: Number(prof?.evoRank || 0),
        element: prof?.laserEl || prof?.fam || 'plasma'
      });

    if (hitAny && dealTick) {
      const bossArmorMult = (this.loadout?.commander?.passive?.bossArmorDmgMult || 1.0) * (prof.armorBreak || 1.0);
      const tickDmg = dps * 0.11 * rampMult;
      const lsBonus = prof.lifesteal ? 1.08 : 1.0;
      if (hitEnemy) {
        const acidMult = hitEnemy.acidTimer > 0 ? (1 + Math.min(5, hitEnemy.acidStacks || 2) * 0.08) : 1.0;
        const synBurnMult = (this.activeSynergies?.hasMeltdownLaser && hitEnemy.burnTimer > 0) ? 1.25 : 1.0;
        const d = (hitEnemy.armored ? tickDmg * bossArmorMult : tickDmg) * acidMult * synBurnMult * lsBonus;
          hitEnemy.hp -= d;
          this._recordDmg(prof._srcKind || 'primary', d);
        hitEnemy.hitFlashTimer = 0.05;
        hitEnemy.rig.setHitFlash?.(true);
        const hy = hitEnemy.airborne ? 3.0 : wy;
        this._addDamageNumber(wx, hy, hitZ, d, rampMult > 1.28 ? 'crit' : 'normal');
        this.vfx.spawnSparks(wx, hy, hitZ, colorHex, 2);
        this.vfx.spawnImpactRing(wx, hy, hitZ, colorHex, 0.65);
        if (hitEnemy.hp <= 0) this._killEnemy(hitEnemy);
      } else if (hitBossPart && this.boss?.active) {
        const b = this.boss;
        const rawD = tickDmg * bossArmorMult * lsBonus;
          if (hitBossPart === 'leftTurret' || hitBossPart === 'rightTurret') {
            const cappedD = this._capBossHit(b[hitBossPart].maxHp, rawD);
            b[hitBossPart].hp -= cappedD;
            this._recordDmg(prof._srcKind || 'primary', cappedD);
          this._addDamageNumber(wx, 2.0, hitZ, rawD, rampMult > 1.28 ? 'crit' : 'normal');
          this.vfx.spawnSparks(wx, 1.85, hitZ, colorHex, 2);
          this.vfx.spawnImpactRing(wx, 1.85, hitZ, colorHex, 0.72);
          if (b[hitBossPart].hp <= 0) this._destroyBossTurret(b, hitBossPart);
        } else {
          const mult = b.core.shieldActive ? 0.35 : 1.0;
            const dealt = this._capBossHit(b.core.maxHp, rawD * mult);
            b.core.hp -= dealt;
            this._recordDmg(prof._srcKind || 'primary', dealt);
          this._addDamageNumber(wx, 2.3, hitZ, dealt, b.core.shieldActive ? 'shield' : (rampMult > 1.28 ? 'crit' : 'normal'));
          this.vfx.spawnSparks(wx, 2.1, hitZ, b.core.shieldActive ? 0x38bdf8 : colorHex, 2);
          this.vfx.spawnImpactRing(wx, 2.1, hitZ, b.core.shieldActive ? 0x38bdf8 : colorHex, 0.75);
        }
        if (prof._srcKind !== 'special') this._triggerElementalSet4Proc(wx, 2.1, hitZ, rawD);
          if (this.isPrologue && !this.ultReady) b.core.hp = Math.max(b.core.maxHp * 0.35, b.core.hp);
        this._syncBossTotalHp(b);
        if (!b.enraged && b.core.hp <= b.core.maxHp * 0.30) this._triggerBossEnrage(b);
        if (b.core.hp <= 0) this._killBoss();
      }
    }
  }

  _updatePlayerWeapons(dt) {
    if (this.introTimer > 0) { this.vfx?.endLaserFrame?.(); return; }
    this.vfx.beginLaserFrame();
    this.laserTickCd = (this.laserTickCd || 0) - dt;
    let dealLaserTick = false;
    if (this.laserTickCd <= 0) {
      this.laserTickCd = 0.11;
      dealLaserTick = true;
    }
    let nextLaserSlot = 0;

    const cmd = this.loadout?.commander;
    const isKronosBoost = this.cmdTransform?.active && this.cmdTransform.type === 'time_dilation';
    const rateMult = (cmd?.passive?.fireRateMult || 1.0) * (isKronosBoost ? 2.0 : (this.timeDilationTimer > 0 ? 1.8 : 1.0)) * (this.nitroActive ? 1.25 : 1.0) * (this.elementalSets?.stats?.fireRateMult || 1.0);

    // 1. Primary Weapon (Full 1-to-1 Unique Identity, Cadence & Perks!)
    const pri = this.loadout?.primary;
    if (pri) {
      const cStats = getWeaponCombatStats(pri, this.loadout.primaryLv);
      const prof = cStats.profile;
      const pat = resolveWeaponPattern(pri, this.loadout.primaryLv);
      const cmdDmgMult = (cmd?.passive?.primaryDmgMult || 1.0) * (isKronosBoost ? 1.15 : 1.0) * (this.loadout?.cardBuffs?.dmgMult || 1.0) * (this.grazeFeverMult || 1.0) * (this.elementalSets?.stats?.dmgMult || 1.0);
      const perShotDmg = cStats.perShotDmg * cmdDmgMult;
      const colHex = parseInt((prof.col || pat.color).replace('#', ''), 16);
      const turretY = this.playerRig.turretGroup ? this.playerRig.turretGroup.position.y : 1.20;

      // Legendary Immortal Weapon #100: Cycles every 4s between Celestial Barrage -> Golden Dual-Laser -> Supernova Split!
      let activeMode = prof.mode;
      let activeSpr = prof.spr;
      let activeSplit = prof.split;
      if (prof.immortalCycle) {
        this.immortalTimer += dt;
        if (this.immortalTimer >= 4.0) {
          this.immortalTimer = 0;
          this.immortalMode = (this.immortalMode + 1) % 3;
          const mKeys = ['immortalMode1', 'immortalMode2', 'immortalMode3'];
          this._addFloat3D(this.px, 2.3, this.pz - 1.2, t(mKeys[this.immortalMode]), '#facc15', false);
        }
        if (this.immortalMode === 1) activeMode = 'laser';
        else if (this.immortalMode === 2) { activeSpr = 'p3d_07_plasma_star'; activeSplit = 4; }
      }

      const pEvo = cStats.evo || getEvolutionTier(this.loadout.primaryLv);
      if (activeMode === 'laser') {
        const totalDps = cStats.dps * cmdDmgMult * rateMult;
        const priRankL = pEvo.evoRank || 0;
        const beamOffsets = priRankL >= 20 ? [-0.52, 0, 0.52] : (priRankL >= 10 ? [-0.32, 0.32] : [0]);
        const perDps = totalDps / beamOffsets.length;
        const baseW = pri.tier === 'leg' ? 0.78 : (pri.tier === 'vip' ? 0.64 : 0.54);
        const beamW = baseW * (1 + Math.min(0.36, priRankL * 0.012));
        const priLaserEl = pri.id === 'wpn_pri_leg_04' ? 'void' : 'plasma';
        for (const ox of beamOffsets) {
          this._castContinuousLaser(nextLaserSlot++, this.px + ox - Math.sin(this.bankAngle || 0) * Math.max(0.35, turretY - 0.35), turretY + 0.02, this.pz + (this.playerRig.turretBaseZ || 0) + (this._turretKickZ || 0) - 0.52, colHex, beamW, perDps, dt, dealLaserTick, { ...prof, evoRank: priRankL, laserEl: priLaserEl });
        }
        if (this.playerRig.muzzleLight) {
          this.playerRig.muzzleLight.color.setHex(colHex);
          this.playerRig.muzzleLight.intensity = 2.4;
        }
        audio.playShot(pat.id, prof.fam || 'laser', 'beam', 0, this.loadout?.primary?.id, '');
      } else if (activeMode === 'flame') {
        /* v542_flame_loop */ audio.playShot(12, 'incendiary', 'stream', 0, this.loadout?.primary?.id || '', 'flame');
        // Live Volumetric Flamethrower Stream (Standard Flame #12 & VIP Twin Dragon Flame #5!)
        this.priCd -= dt;
        if (this.priCd <= 0) {
          this.priCd = 1 / (10.0 * rateMult);
          const puffDmg = (cStats.dps * cmdDmgMult) / 9.5;
          const jetCnt = Math.max(prof.wideFlame ? 2 : 1, pEvo.flameJets);
          const jets = jetCnt >= 3 ? [-0.58, 0, 0.58] : (jetCnt === 2 ? [-0.42, 0.42] : [0]);
          const priRankF = pEvo.evoRank || 0;
          for (const ox of jets) {
            this.vfx.spawnFlamePuff({
              x: this.px + ox, y: turretY + 0.15, z: this.pz + this.playerRig.turretBaseZ - 1.2,
              vx: ox * 4.8, vz: -24,
              damage: puffDmg / Math.pow(jets.length, 0.85),
              maxLife: (prof.wideFlame ? 0.74 : 0.62) + Math.min(0.24, priRankF * 0.008),
              endScale: (prof.wideFlame ? 3.1 : 2.55) * Math.min(1.28, pEvo.scaleMult || 1),
              evoRank: priRankF, colorHex: colHex
            });
          }
          audio.playShot(12, 'incendiary', 'stream', 0, '', 'flame');
        }
      } else {
        // Spin-Up Bonus for Vulcan #15 & VIP Minigun #1
        if (prof.spinUp) this.spinUpTime = Math.min(3.0, this.spinUpTime + dt);
        const spinMult = prof.spinUp ? (1 + (this.spinUpTime / 3.0) * 0.42) : 1.0;

        this.priCd -= dt;
        if (pri?.isSiege && this.priCd > 0 && this.priCd <= 1.25 && this.playerRig?.muzzleLight) {
          const chR = 1 - (this.priCd / 1.25);
          this.playerRig.muzzleLight.color.setHex(chR >= 0.8 ? 0xfacc15 : 0x38bdf8);
          this.playerRig.muzzleLight.intensity = 1.6 + chR * 4.2;
          if (Math.random() < chR * 0.45) {
            this.vfx.spawnSparks(this.px, (this.playerRig.turretGroup?.position?.y || 1.2) + 0.15, this.pz - 1.2, chR >= 0.8 ? 0xfacc15 : 0x38bdf8, 1);
          }
        }
        if (this.priCd <= 0) {
          const isBallistic = prof.fam === 'ballistic' && prof.cad === 'rapid';
          const dualAlt = isBallistic && this.playerRig.muzzleLocalPts.length === 2;
          const effRate = cStats.fireRate * rateMult * spinMult;
          this.priCd = pri?.isSiege ? Math.max(2.6, (pri.siegeCooldown || 4.5) * (1 - Math.min(0.26, ((this.loadout?.primaryLv || 1) - 1) * 0.012))) : (1 / Math.max(0.8, effRate)) * (dualAlt ? 0.55 : 1.0);
          this.recoilZ = prof.cad === 'sniper' ? 0.34 : (dualAlt ? 0.14 : 0.22);
          if (this.playerRig.muzzleLight) {
            this.playerRig.muzzleLight.color.setHex(colHex);
            this.playerRig.muzzleLight.intensity = 3.0;
          }
          /* v530_uniq_shot */ audio.playShot(pat.id, prof.fam, prof.cad, pEvo.evoRank, this.loadout?.primary?.id, (this.loadout?.primary?.id === 'wpn_pri_myth_01' ? (this._mythCryoFlip ? 'cryo' : 'magma') : ''));

          // Cosmic Storm #5 fires a bonus giant Sonic Nova Wave every 5th shot!
          let shotSpr = activeSpr;
          let shotExpand = prof.expand ? 1.85 : 0;
          if (prof.novaPulse) {
            this.novaCounter = (this.novaCounter + 1) % 5;
            if (this.novaCounter === 0) { shotSpr = 'p3d_08_sonic_wave'; shotExpand = 2.4; }
          }

          // Infinite Visual Evolution Firing Streams (EVO I=1 -> II=2 -> III=3 -> IV=4 -> V+=5 streams!)
          const isSniper = prof.cad === 'sniper';
          const spreads = isSniper
            ? (pEvo.sniperParallel >= 3 ? [-0.04, 0, 0.04] : (pEvo.sniperParallel === 2 ? [-0.03, 0.03] : [0]))
            : pEvo.primarySpreads;
          const activePts = (dualAlt && pEvo.stage <= 2)
            ? [this.playerRig.muzzleLocalPts[(this.barrelToggle++) % 2]]
            : (spreads.length >= 3 ? [{ x: 0, y: 0.04, z: -1.32 }] : this.playerRig.muzzleLocalPts);
          const totalBullets = spreads.length * activePts.length;
          const perDmg = perShotDmg / Math.pow(Math.max(1, totalBullets), 0.78);
          const evoColHex = pEvo.projTintHex || colHex;

          for (const pt of activePts) {
            const wx = this.px + pt.x;
            const wy = turretY + pt.y;
            const wz = this.pz + this.playerRig.turretBaseZ + pt.z;
            this.vfx.spawnMuzzleFlash(wx, wy, wz, evoColHex, (prof.cad === 'heavy' || isSniper ? 1.1 : 0.88) * Math.min(1.3, pEvo.scaleMult));
            if (isBallistic) {
              const eDir = pt.x < 0 ? -1 : (pt.x > 0 ? 1 : ((this.barrelToggle % 2 === 0) ? 1 : -1));
              this.vfx.spawnShellCasing(wx + eDir * 0.22, wy + 0.05, wz + 0.55, eDir);
            }
            /* v520_turret_recoil_kick */ this._turretKickZ = Math.min(0.42, (this._turretKickZ || 0) + (this.loadout?.primary?.tier === 'mythic' ? 0.22 : 0.14));
      /* v511_cryo_magma_arena_flip: True Cryo (Blue Slow) <-> Magma (Orange Burn + Flame) alternation in Arena! */
      const _isCryoMagmaMyth = (this.loadout?.primary?.id === 'wpn_pri_myth_01');
      if (_isCryoMagmaMyth) this._mythCryoFlip = !this._mythCryoFlip;
      const _cmIsCryo = Boolean(this._mythCryoFlip);
      const _cmSpr = _isCryoMagmaMyth ? (_cmIsCryo ? 'proj_myth_cryo_lance' : 'proj_myth_magma_slug') : null;
      const _cmCol = _isCryoMagmaMyth ? (_cmIsCryo ? 0x67e8f9 : 0xf97316) : null;
      spreads.forEach((ang, sIdx) => {
              const laneXOff = isSniper && spreads.length > 1 ? (sIdx - (spreads.length - 1) * 0.5) * 0.42 : 0;
              this.vfx.spawnFriendlyBolt({
                x: wx + laneXOff, y: wy, z: wz,
                vx: Math.sin(ang) * (cStats.projSpeed * 0.48),
                vz: -Math.cos(ang) * cStats.projSpeed,
                damage: perDmg, colorHex: _cmCol ?? (evoColHex), kind: 'primary', flameTrail: _isCryoMagmaMyth && !_cmIsCryo,
                pierce: Math.max(pat.pierce || 1, prof.pierce || 1) + pEvo.pierceBonus + (this.chipBuffs?.extraPierce || 0),
                scale: cStats.projScale,
                spriteKey: _cmSpr || (shotSpr),
              evoTintHex: pEvo.projTintHex, evoRank: pEvo.evoRank, evoRank: pEvo.evoRank, evoMajor: pEvo.majorStage, evoSub: pEvo.subTier,
                homing: prof.homing,
                waveAmp: prof.helix ? 0.38 : 0,
                waveFreq: 13, waveSign: sIdx % 2 === 0 ? 1 : -1,
                expandRate: shotExpand,
                ricochet: Boolean(prof.ricochet || this.chipBuffs?.ricochet),
              critChance: Math.min(0.92, prof.critChance + pEvo.critBonus + (this.chipBuffs?.critChanceBonus || 0) + (this.elementalSets?.stats?.critBonus || 0)),
              burn: _isCryoMagmaMyth ? !_cmIsCryo : (prof.burn), acid: prof.acid, slow: _isCryoMagmaMyth ? (_cmIsCryo ? 0.42 : 0) : (prof.slow),
              chain: (prof.chain || 0) + (this.elementalSets?.stats?.extraChain || 0), splash: prof.splash, split: activeSplit,
                pull: prof.pull, knockback: prof.knockback, armorBreak: prof.armorBreak, isSiege: Boolean(pri.isSiege), siegeMultiHit: pri.siegeMultiHit || 1, clearBullets: Boolean(pri.siegeClearBullets)
              });
            });
          }
        }
      }
    }

    // 2. Side Weapon (1-to-1 Identity: Rockets, Wing Flame, Twin Side Lasers, Ricochet Crescents, 4-Missile Salvo!)
    const side = this.loadout?.side;
    if (side && this.playerRig.sideLocalPts.length) {
      const sStats = getWeaponCombatStats(side, this.loadout.sideLv);
      const sProf = sStats.profile;
      const colHex = parseInt(sProf.col.replace('#', ''), 16);

        if (sProf.mode === 'laser') {
          const sEvoL = sStats.evo || getEvolutionTier(this.loadout.sideLv);
          const sRankL = sEvoL.evoRank || 0;
          const sBeamW = 0.48 * (1 + Math.min(0.36, sRankL * 0.012));
          const perDps = (sStats.dps * rateMult) / this.playerRig.sideLocalPts.length;
          for (const pt of this.playerRig.sideLocalPts) {
            this._castContinuousLaser(nextLaserSlot++, this.px + pt.x - Math.sin(this.bankAngle || 0) * 0.24, pt.y + 0.06 + Math.sin(this.bankAngle || 0) * pt.x, this.pz + pt.z + 0.26 + (this._sideKickZ || 0), colHex, sBeamW, perDps, dt, dealLaserTick, { ...sProf, evoRank: sRankL, laserEl: sProf.fam || 'plasma' });
          }
        } else if (sProf.mode === 'flame') {
          this.sideCd -= dt;
          if (this.sideCd <= 0) {
            this.sideCd = 1 / (8.5 * rateMult);
            const sEvoF = sStats.evo || getEvolutionTier(this.loadout.sideLv);
            const sRankF = sEvoF.evoRank || 0;
            const pDmg = (sStats.dps) / 22;
            for (const pt of this.playerRig.sideLocalPts) {
              this.vfx.spawnFlamePuff({
                x: this.px + pt.x, y: pt.y + 0.12, z: this.pz + pt.z - 0.5,
                vz: -23, damage: pDmg, maxLife: 0.62, endScale: 2.55,
                evoRank: sRankF, colorHex: colHex
              });
            }
          }
        } else {
          this.sideCd -= dt;
          if (this.sideCd <= 0) {
          this.sideCd = side?.isSiege ? (sStats.siegeCooldown || side.siegeCooldown || 4.8) : (1 / Math.max(0.7, sStats.fireRate * rateMult));
          /* v520_side_recoil_kick */ (this._sideKickZ = Math.min(0.32, (this._sideKickZ || 0) + 0.16), audio.playSideShot(this.loadout?.side?.id, getWeaponProfile(this.loadout?.side)?.fam || this.loadout?.side?.vfxFamily || ''));
          this.playerRig.sideLocalPts.forEach((pt, idx) => {
            const wx = this.px + pt.x, wy = pt.y, wz = this.pz + pt.z;
            const sideSign = idx === 0 ? -1 : 1;
            this.vfx.spawnMuzzleFlash(wx, wy, wz, colHex, 1.13);
            // Side Weapon Evolution: EVO III+ launches 2 rockets/wing, Legendary/Prestige up to 3!
            const sEvo = sStats.evo || getEvolutionTier(this.loadout.sideLv);
            const countPerWing = Math.min(3, Math.max(sProf.salvo4 ? 2 : 1, sEvo.sidePerWing));
            for (let k = 0; k < countPerWing; k++) {
              const outVx = sProf.ricochet ? sideSign * 11.5 : sideSign * (2.6 + k * 3.8);
              this.vfx.spawnFriendlyBolt({ evoMajor: getEvolutionTier(this.loadout?.sideLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.sideLv || 1).subTier,
                x: wx, y: wy, z: wz - k * 0.35,
                vx: outVx,
                vz: sProf.cad === 'rapid' ? -42 : -18,
                targetVz: sProf.cad === 'rapid' ? -42 : -36,
                launchBoost: sProf.cad !== 'rapid',
                damage: sStats.perShotDmg / countPerWing,
                colorHex: sEvo.projTintHex || colHex, kind: 'side', homing: sProf.homing, pierce: sProf.pierce + sEvo.pierceBonus, scale: sStats.projScale * (sProf.salvo4 ? 0.92 : 1.0), spriteKey: sProf.spr, evoTintHex: sEvo.projTintHex, evoRank: sEvo.evoRank,
                waveAmp: sProf.helix ? 0.34 : 0,
                expandRate: sProf.expand ? 1.8 : 0,
                ricochet: sProf.ricochet,
                critChance: sProf.critChance,
                burn: sProf.burn, acid: sProf.acid, slow: sProf.slow,
                chain: sProf.chain, splash: sProf.splash, split: sProf.split,
                pull: sProf.pull, knockback: sProf.knockback, armorBreak: sProf.armorBreak, isSiege: Boolean(side.isSiege), siegeMultiHit: side.siegeMultiHit || 1, clearBullets: Boolean(side.siegeClearBullets)
              });
            }
          });
        }
      }
    }

    // 3. Drone (True Family Identity + REAL Enemy Bullet Interception + LEG Shield Micro-Repair!)
    const drone = this.loadout?.drone;
    if (drone && this.playerRig.droneGroup) {
      const dStats = getWeaponCombatStats(drone, this.loadout.droneLv);
      const dProf = dStats.profile;
      const colHex = parseInt(dProf.col.replace('#', ''), 16);
      const dp = this.playerRig.droneGroup.position;
      const wx = this.px + dp.x, wy = dp.y, wz = this.pz + dp.z - 0.5;

      // REAL Enemy Bullet/Rocket Interception (Interceptor role fires 45% faster with wider guard radius!)
      const dRole = dProf.droneRole || this.droneRole || 'orbiter';
      this.droneInterceptCd = Math.max(0, this.droneInterceptCd - dt);
      if (this.droneInterceptCd <= 0 && !this.isPrologue) {
        const ic = Math.min(0.98, Number(drone.stats?.interceptChance || 0.25) + (dRole === 'interceptor' ? 0.15 : 0));
        const guardZ = dRole === 'interceptor' ? 15.5 : 11.5;
        const guardX = dRole === 'interceptor' ? 5.2 : 4.2;
        for (const ep of this.vfx.projectiles) {
          if (!ep.active || ep.friendly) continue;
          if (ep.z > this.pz - guardZ && ep.z < this.pz + 0.5 && Math.abs(ep.x - this.px) < guardX) {
            const baseCd = drone.tier === 'leg' ? 0.85 : (drone.tier === 'vip' ? 1.35 : 2.2);
            this.droneInterceptCd = (dRole === 'interceptor' ? baseCd * 0.55 : baseCd) * (this.chipBuffs?.droneInterceptMult || 1.0);
            if (Math.random() <= ic) {
              ep.active = false; ep.mesh.visible = false;
              this.vfx.spawnInterceptZap(wx, wz, ep.x, ep.z, colHex);
              audio.playRicochet();
              this._addFloat3D(ep.x, 1.5, ep.z, t('floatIntercept'), '#38bdf8', false);
            }
            break;
          }
        }
      }

      // Legendary Drone Passive Periodic Shield Repair (+2.5% HP every 6s!)
      // v3.9.2: Support Drone Role -> Tactical Turbo Boost & Close Bullet-Clear Pulse (Zero HP Heal!)
      if ((dProf.droneHeal || dRole === 'support') && this.hp > 0 && !this.isPrologue) {
        this.droneHealTimer += dt;
        if (this.droneHealTimer >= 4.5) {
          this.droneHealTimer = 0;
          this.nitro = Math.min(this.maxNitro, this.nitro + 14);
          this.droneRepairBeamTimer = 0.75;
          for (const ep of this.vfx.projectiles) {
            if (ep.active && !ep.friendly && Math.hypot(ep.x - this.px, ep.z - this.pz) < 4.5) {
              ep.active = false; ep.mesh.visible = false;
              this.vfx.spawnSparks(ep.x, 1.0, ep.z, 0x4ade80, 3);
            }
          }
          this._addFloat3D(this.px, 2.0, this.pz, '+14 TURBO', '#38bdf8', true);
        }
      }

      // Controller Drone Role: Unleashes a Tactical CC Pulse every 5.0s!
      if (dRole === 'controller' && !this.isPrologue) {
        this.dronePulseCd = (this.dronePulseCd || 3.5) - dt;
        if (this.dronePulseCd <= 0) {
          this.dronePulseCd = 5.0;
          let hitPulse = false;
          for (const e of this.enemies) {
            if (!e.active || e.civilian || e.rescue || e.z < -58 || e.z > this.pz) continue;
            if (Math.hypot(e.x - wx, e.z - (wz - 14)) < 9.5) {
              hitPulse = true;
              if (dProf.pull) e.x += (wx - e.x) * 0.45;
              else if (dProf.slow > 0) { e.slowTimer = Math.max(e.slowTimer || 0, 2.8); e.slowFactor = Math.min(e.slowFactor || 1, 0.50); }
              else if (dProf.acid) { e.acidTimer = 3.5; e.acidStacks = Math.min(5, (e.acidStacks || 0) + 2); e.acidDps = Math.max(e.acidDps || 0, dStats.perShotDmg * 0.5); }
              else { e.z -= 1.8; e.slowTimer = Math.max(e.slowTimer || 0, 1.8); e.slowFactor = Math.min(e.slowFactor || 1, 0.68); }
            }
          }
          if (hitPulse) {
            this.vfx.spawnImpactRing(wx, 1.3, wz - 12, colHex, 2.8);
          }
        }
      }

      // Sniper Drone Role: Locks onto highest-HP visible armored enemy!
      this.droneTargetRef = null;
      if (dRole === 'sniper') {
        let bestScore = -1;
        for (const e of this.enemies) {
          if (!e.active || e.civilian || e.rescue || e.z < -68 || e.z > this.pz - 2) continue;
          const sc = (e.armored || e.airborne ? 2.2 : 1.0) * e.hp;
          if (sc > bestScore) { bestScore = sc; this.droneTargetRef = e; }
        }
      }

      if (dProf.mode === 'laser') {
        const dEvoL = dStats.evo || getEvolutionTier(this.loadout.droneLv);
        const dColL = dEvoL.projTintHex || colHex;
        const dBeamW = 0.38 * (1 + Math.min(5, dEvoL.evoRank || 0) * 0.09);
        this._castContinuousLaser(nextLaserSlot++, wx, wy - 0.05, wz + 0.36, dColL, dBeamW, dStats.dps, dt, dealLaserTick, { ...dProf, _srcKind: 'drone' });
      } else {
        this.droneCd -= dt;
        if (this.droneCd <= 0) {
          this.droneCd = drone?.isSiege ? ((dStats.siegeCooldown || drone.siegeCooldown || 5.0) / (this.chipBuffs?.droneRateMult || 1.0)) : (1 / Math.max(0.8, dStats.fireRate * (this.chipBuffs?.droneRateMult || 1.0)));
          this.vfx.spawnMuzzleFlash(wx, wy, wz, colHex, 1.0);
          const dEvo = dStats.evo || getEvolutionTier(this.loadout.droneLv);
          const dSpreads = dEvo.droneSpreads;
          const dPerDmg = dStats.perShotDmg / Math.pow(dSpreads.length, 0.78);
          const lockTgt = this.droneTargetRef;
          let baseAimVx = 0;
          if (lockTgt && lockTgt.active) {
            const dzT = Math.max(4, wz - lockTgt.z);
            baseAimVx = Math.max(-22, Math.min(22, ((lockTgt.x - wx) / dzT) * 44));
          }
          for (const dAng of dSpreads) {
            this.vfx.spawnFriendlyBolt({ evoMajor: getEvolutionTier(this.loadout?.droneLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.droneLv || 1).subTier,
              x: wx, y: wy, z: wz, vx: baseAimVx + Math.sin(dAng) * 18, vz: -Math.cos(dAng) * (dRole === 'sniper' ? 50 : 40),
              damage: dPerDmg, colorHex: dEvo.projTintHex || colHex, kind: 'drone', homing: true, pierce: dProf.pierce + dEvo.pierceBonus, scale: 0.94 * Math.min(1.28, dEvo.scaleMult), spriteKey: dProf.spr, evoTintHex: dEvo.projTintHex, evoRank: dEvo.evoRank,
              expandRate: dProf.expand ? 1.5 : 0,
              critChance: Math.min(0.85, dProf.critChance + dEvo.critBonus),
              burn: dProf.burn, acid: dProf.acid, slow: dProf.slow,
              chain: dProf.chain, splash: dProf.splash, split: dProf.split,
              pull: dProf.pull, armorBreak: dProf.armorBreak, isSiege: Boolean(drone.isSiege), siegeMultiHit: drone.siegeMultiHit || 1, clearBullets: Boolean(drone.siegeClearBullets)
            });
          }
        }
      }
    }

    // Active Car Overcharge Mega-Beam (Neon Emperor VIP-3 & Omega X LEG-3!)
    if (this.ocBeam && this.ocBeam.timer > 0) {
      this.ocBeam.timer -= dt;
      const ty = this.playerRig?.turretGroup ? this.playerRig.turretGroup.position.y + 0.25 : 1.35;
      this._castContinuousLaser(nextLaserSlot++, this.px, ty, this.pz - 1.2, this.ocBeam.colorHex, this.ocBeam.width, this.ocBeam.dps, dt, dealLaserTick, { armorBreak: 1.25, _srcKind: 'special' });
      if (this.ocBeam.timer <= 0) this.ocBeam = null;
    }

    this.vfx.endLaserFrame();
  }

  _updateEnemies(eDt, dt) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.active) { this.enemies.splice(i, 1); continue; }

      if (e.rig.rotor) e.rig.rotor.rotation.y += (e.shieldAura ? 5.5 : 26) * dt;
      if (e.shieldAura && e.rig.root.userData.shieldAuraRing) {
        e.rig.root.userData.shieldAuraRing.rotation.z += 1.8 * dt;
      }
      if (e.rig.root.userData.eliteRing1) e.rig.root.userData.eliteRing1.rotation.z += 2.2 * dt;
      if (e.rig.root.userData.eliteCrown) e.rig.root.userData.eliteCrown.rotation.y -= 3.2 * dt;

      if (e.sniper) {
        // v6.0.0: Long-Range Tactical Sniper — ALWAYS holds maximum safe sniping distance (z = -42..-46)!
        const desiredZ = Math.min(-50.0, e.sniperAnchorZ - (this.nitroActive ? 4.0 : 0));
        if (e.z < desiredZ - 0.6) {
          e.z += Math.max(18, e.speed * 1.65) * (e.slowFactor || 1.0) * eDt;
        } else {
          // Smoothly hold horizon anchor or retreat back if player closes distance
          e.z += (desiredZ - e.z) * Math.min(1, 3.6 * eDt);
        }
        if (e.hover && e.rig.bodyGroup) {
          e.swayPhase += eDt * 3.1;
          e.rig.bodyGroup.position.y = 0.34 + Math.sin(e.swayPhase) * 0.14;
        }
        // Only start charging once anchored inside visible horizon range
        if (e.z >= desiredZ - 4.0) {
          if (e.sniperCool > 0) {
            e.sniperCool -= eDt;
            e.sniperCharge = 0;
            e.sniperLocked = false;
            e.sniperLockCuePlayed = false;
          } else {
            e.sniperCharge = Math.min(1.0, e.sniperCharge + eDt / Math.max(2.2, e.sniperChargeDur || 4.0));
            if (e.sniperCharge < 0.78) {
              // Phase 1 (0% -> 78%): Track player lane slowly while gathering charge
              e.sniperLocked = false;
              const dxTrack = this.px - e.x;
              e.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, e.x + Math.sign(dxTrack) * Math.min(Math.abs(dxTrack), 2.35 * eDt)));
              e.sniperLockX = e.x;
              if (e.rig.bodyGroup) e.rig.bodyGroup.rotation.z = -Math.sign(dxTrack) * Math.min(0.10, Math.abs(dxTrack) * 0.04);
            } else {
              // Phase 2 (78% -> 100%): LOCK LANE! Stop moving laterally so player gets pure 0.90s skill dodge!
              if (!e.sniperLocked) {
                e.sniperLocked = true;
                e.sniperLockX = e.x;
                if (!e.sniperLockCuePlayed) {
                  e.sniperLockCuePlayed = true;
                  audio.playGuardrailScrape?.();
                }
              }
              if (e.rig.bodyGroup) e.rig.bodyGroup.rotation.z *= 0.85;
            }
            // Phase 3 (100%): FIRE HYPER-VELOCITY HIGH-DAMAGE SNIPER SHOT!
            if (e.sniperCharge >= 1.0) {
              const sCol = e.variantCfg?.accentHex || 0xff007a;
              const sKey = e.variantCfg?.projKey || 'eproj_05_laser_needle';
              const sSpd = e.sniperShotSpeed || 126;
              this.vfx.spawnEnemyOrb({
                x: e.sniperLockX, y: 1.38, z: e.z + 2.2,
                vx: 0, vz: sSpd,
                damage: e.dmg, colorHex: sCol, tintHex: sCol,
                spriteKey: sKey, scale: 1.18, isSniperShot: true
              });
              // Secondary visual shock-tracer right behind main hyper-bolt for unmistakable speed streak!
              this.vfx.spawnMuzzleFlash(e.sniperLockX, 1.42, e.z + 2.3, sCol, 1.45);
              this.vfx.spawnSparks(e.sniperLockX, 1.42, e.z + 2.3, 0xfef08a, 6);
              audio.playExplosion?.(false);
              e.z -= 2.6; // Heavy sniper recoil kickback!
              e.sniperCharge = 0;
              e.sniperLocked = false;
              e.sniperLockCuePlayed = false;
              e.sniperCool = 2.35;
            }
          }
        }
        updateSniperChargeVisuals(e.rig, e.sniperCharge, e.sniperLocked, e.sniperCool > 0, e.variantCfg?.accentHex || 0xf43f5e);
      } else if (e.suicide) {
        if (e.suicideState === 'approach') {
          e.z += e.speed * (e.slowFactor || 1.0) * eDt;
          e.x += (this.px - e.x) * Math.min(1, 2.8 * eDt);
          if (e.z >= -24) {
            e.suicideState = 'lock';
            e.suicideTimer = 0.65;
            audio.playGuardrailScrape();
          }
        } else if (e.suicideState === 'lock') {
          e.suicideTimer -= eDt;
          e.x += (this.px - e.x) * Math.min(1, 4.2 * eDt);
          if (e.rig.laserBeam) e.rig.laserBeam.material.opacity = 0.48 + Math.abs(Math.sin(performance.now() * 0.03)) * 0.45;
          if (e.suicideTimer <= 0) {
            e.suicideState = 'dash';
            if (e.rig.laserBeam) e.rig.laserBeam.material.opacity = 0;
            /* v520_side_recoil_kick */ (this._sideKickZ = Math.min(0.32, (this._sideKickZ || 0) + 0.16), audio.playSideShot(this.loadout?.side?.id, getWeaponProfile(this.loadout?.side)?.fam || this.loadout?.side?.vfxFamily || ''));
          }
        } else {
          e.z += 41 * (e.slowFactor || 1.0) * eDt;
        }
      } else if (e.airborne && e.z >= -20 && e.hoverTimer > 0) {
        e.hoverTimer -= eDt;
        e.swayPhase += eDt * 2.6;
        e.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, e.x + Math.sin(e.swayPhase) * 4.2 * eDt));
        e.rig.bodyGroup.rotation.z = -Math.sin(e.swayPhase) * 0.2;
      } else {
        if (e.slowTimer > 0) { e.slowTimer = Math.max(0, e.slowTimer - dt); if (e.slowTimer <= 0) e.slowFactor = 1.0; }
        let effSpd = e.speed; // v254_lane_spacing
        if (!e.airborne && !e.civilian) { for (let j = 0; j < this.enemies.length; j++) { const o = this.enemies[j]; if (o === e || !o.active || o.airborne) continue; if (Math.abs(o.x - e.x) < 1.55 && o.z > e.z && (o.z - e.z) < ((e.rz || 1.4) + (o.rz || 1.4) + 1.85)) effSpd = Math.min(effSpd, Math.max(4, o.speed * 0.92)); } }
        e.z += effSpd * (e.slowFactor || 1.0) * (this.nitroActive ? 1.3 : 1.0) * eDt;
      }

      if (e.typeKey === 'bike') {
        const swayRate = e.moveStyle === 'cyber_zigzag' ? 3.5 : (e.moveStyle === 'rift_sway' ? 3.1 : 2.8);
        const swayAmp  = e.moveStyle === 'cyber_zigzag' ? 2.8 : (e.moveStyle === 'rift_sway' ? 2.5 : 2.2);
        e.swayPhase += eDt * swayRate;
        const nx = e.x + Math.sin(e.swayPhase) * swayAmp * eDt;
        e.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, nx));
        e.rig.bodyGroup.rotation.z = -Math.sin(e.swayPhase) * 0.22;
      } else if (!e.sniper && !e.civilian && !e.rescue && !e.airborne && e.typeKey !== 'mine') {
        // v6.0.0: Distinct 5-Act Tactical Movement Flair (Acts 3..5) without altering HP or DMG!
        if (e.moveStyle === 'cyber_zigzag' && e.typeKey === 'car' && e.laneDir === 0) {
          e.swayPhase += eDt * 2.6;
          e.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, e.x + Math.sin(e.swayPhase) * 1.45 * eDt));
          e.rig.bodyGroup.rotation.z = -Math.sin(e.swayPhase) * 0.10;
        } else if (e.moveStyle === 'orbital_dash' && (e.typeKey === 'car' || e.typeKey === 'truck') && e.z > -36 && e.z < -20) {
          e.z += e.speed * 0.22 * (e.slowFactor || 1.0) * eDt;
        } else if (e.moveStyle === 'rift_sway' && e.hover && e.rig.bodyGroup) {
          e.swayPhase += eDt * 2.8;
          e.rig.bodyGroup.position.y = 0.26 + Math.sin(e.swayPhase) * 0.12;
          if (e.laneDir === 0) {
            e.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, e.x + Math.sin(e.swayPhase * 0.8) * 1.15 * eDt));
          }
        }
      }

      // Smart Car Lane-Change AI with Anti-Overlap Check & Blinking Amber Signal!
      if (e.typeKey === 'car' && !e.changedLane && e.z > -36 && e.z < -18 && Math.random() < 0.018) {
        const dir = e.laneIdx === 0 ? 1 : (e.laneIdx === 3 ? -1 : (Math.random() < 0.5 ? -1 : 1));
        const nextLane = e.laneIdx + dir;
        if (this._isLaneClear(LANE_CENTERS_3D[nextLane], e.z, 8.0)) {
          e.changedLane = true;
          e.laneIdx = nextLane;
          e.targetX = LANE_CENTERS_3D[nextLane];
          e.laneDir = dir;
          e.blinkTimer = 0.55;
        }
      }
      if (e.blinkTimer > 0) {
        e.blinkTimer -= eDt;
        const lit = Math.floor(e.blinkTimer * 14) % 2 === 0 ? 1 : 0;
        if (e.rig.leftBlink) e.rig.leftBlink.material.opacity = e.laneDir < 0 ? lit : 0;
        if (e.rig.rightBlink) e.rig.rightBlink.material.opacity = e.laneDir > 0 ? lit : 0;
      } else if (e.laneDir !== 0) {
        if (e.rig.leftBlink) e.rig.leftBlink.material.opacity = 0;
        if (e.rig.rightBlink) e.rig.rightBlink.material.opacity = 0;
        const dx = e.targetX - e.x;
        if (Math.abs(dx) < 0.12) { e.x = e.targetX; e.laneDir = 0; e.rig.bodyGroup.rotation.z = 0; }
        else { e.x += Math.sign(dx) * Math.min(Math.abs(dx), 6.5 * eDt); e.rig.bodyGroup.rotation.z = -Math.sign(dx) * 0.16; }
      }

      e.rig.root.position.set(e.x, 0, e.z);

      // Elemental Burn & Acid DoT Ticks (with Floating Colored Damage Numbers!)
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.burnTickCd -= dt;
        if (e.burnTickCd <= 0) {
          e.burnTickCd = 0.42;
          const bd = Math.max(4, Math.round(e.burnDps * 0.42));
          e.hp -= bd;
          this._addDamageNumber(e.x, e.airborne ? 3.2 : 1.2, e.z, bd, 'burn');
          this.vfx.spawnSparks(e.x, e.airborne ? 3.1 : 1.0, e.z, 0xf97316, 2);
          if (e.hp <= 0) { this._killEnemy(e); continue; }
        }
      }
      if (e.acidTimer > 0) {
        e.acidTimer -= dt;
        e.acidTickCd -= dt;
        if (e.acidTickCd <= 0) {
          e.acidTickCd = 0.48;
          const ad = Math.max(4, Math.round(e.acidDps * 0.48));
          e.hp -= ad;
          this._addDamageNumber(e.x, e.airborne ? 3.2 : 1.2, e.z, ad, 'acid');
          this.vfx.spawnSparks(e.x, e.airborne ? 3.1 : 1.0, e.z, 0x4ade80, 2);
          if (e.hp <= 0) { this._killEnemy(e); continue; }
        }
      }

      // 50ms Individual Enemy Hit-Flash decay
      if (e.hitFlashTimer > 0) {
        e.hitFlashTimer -= dt;
        if (e.hitFlashTimer <= 0) e.rig.setHitFlash?.(false);
      }

      // Progressive Visual Damage (<60% black smoke, <30% burning fire sparks!)
      if (!e.civilian && !e.explosive && !e.destructible && e.typeKey !== 'mine') {
        const eRatio = e.hp / Math.max(1, e.maxHp);
        if (eRatio < 0.60 && Math.random() < (eRatio < 0.30 ? 0.24 : 0.13)) {
          this.vfx.spawnSmoke(e.x, e.airborne ? 3.2 : 1.0, e.z, true, eRatio < 0.30 ? 1.1 : 0.85);
          if (eRatio < 0.30 && Math.random() < 0.55) {
            this.vfx.spawnSparks(e.x, e.airborne ? 3.0 : 0.95, e.z, 0xf97316, 2);
          }
        }
      }

      // Armored Truck Red Laser Sightline before firing
      if (e.rig.laserBeam) {
        const showLaser = e.fires && e.fireTimer > 0 && e.fireTimer < 0.48 && e.z > -48 && e.z < 2;
        e.rig.laserBeam.material.opacity = showLaser ? (0.35 + (0.48 - e.fireTimer) * 1.1) : 0;
      }

      // Enemy Firing (Dedicated High-Contrast .webp Sprites per Enemy Class — Sniper uses its charged hyper-shot!)
      if (e.fires && !e.sniper && e.z > -48 && e.z < 1) {
        e.fireTimer -= eDt;
        if (e.fireTimer <= 0) {
          e.fireTimer = e.fireRate;
          const dx = this.px - e.x, dz = Math.max(4, this.pz - e.z);
          const len = Math.hypot(dx, dz);
          const chNum = this.chapterCfg?.chapter || 1;
          const eKey = resolveEnemyProjectileByBiome(e.typeKey, chNum, e.variantCfg) || resolveEnemyProjectileKey(e.typeKey);
          if (e.eliteStars >= 4 && e.eliteSpec) {
            const eStyle = e.eliteSpec.attackStyle || 'fan3';
            const eCol = e.eliteSpec.accentHex || 0xfacc15;
            const angles = (eStyle === 'apex_fan5' || eStyle === 'apex_mortar_fan')
              ? [-0.36, -0.18, 0, 0.18, 0.36]
              : [-0.20, 0, 0.20];
            for (const ang of angles) {
              this.vfx.spawnEnemyOrb({
                x: e.x, y: e.airborne ? 2.2 : 1.35, z: e.z + 1.4,
                vx: Math.sin(ang) * 19.5, vz: Math.cos(ang) * 21.5,
                damage: e.dmg * 0.84, colorHex: eCol, tintHex: eCol,
                spriteKey: e.eliteSpec.projKey || eKey,
                scale: e.eliteStars >= 5 ? 1.12 : 1.04
              });
            }
            if (eStyle === 'apex_mortar_fan') {
              const tx = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, this.px));
              this.vfx.spawnEnemyMortar({
                sx: e.x, sz: e.z, tx, tz: this.pz, damage: e.dmg * 1.18, colorHex: eCol, flightSec: 0.95,
                onImpact: (ix, iz, mDmg) => {
                  this.road.addScorchMark(ix, iz, 2.7);
                  audio.playExplosion(false);
                  if (Math.hypot(this.px - ix, this.pz - iz) < 2.05) this._takePlayerDamage(mDmg);
                }
              });
            }
          } else if (e.mortar) {
            // Arcing Heavy Mortar Shell with 0.95s Pulsing Crimson Warning Reticle!
            const tx = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, this.px + (Math.random() - 0.5) * 1.4));
            const tz = this.pz;
            /* v520_side_recoil_kick */ (this._sideKickZ = Math.min(0.32, (this._sideKickZ || 0) + 0.16), audio.playSideShot(this.loadout?.side?.id, getWeaponProfile(this.loadout?.side)?.fam || this.loadout?.side?.vfxFamily || ''));
            this.vfx.spawnEnemyMortar({
              sx: e.x, sz: e.z, tx, tz, damage: e.dmg * 1.32, colorHex: 0xf97316, flightSec: 0.95,
              onImpact: (ix, iz, mDmg) => {
                this.road.addScorchMark(ix, iz, 2.6);
                audio.playExplosion(false);
                if (Math.hypot(this.px - ix, this.pz - iz) < 2.05) {
                  this._takePlayerDamage(mDmg);
                }
              }
            });
          } else if (e.typeKey === 'heli') {
            // Twin Tactical Micro-Rockets from Helicopter Pods!
            for (const ox of [-0.62, 0.62]) {
              this.vfx.spawnEnemyOrb({
                x: e.x + ox, y: 2.2, z: e.z + 1.1,
                vx: (dx / len) * 19.5, vz: (dz / len) * 19.5,
                damage: e.dmg * 0.78, colorHex: 0xf43f5e, spriteKey: eKey, scale: 1.08
              });
            }
          } else if (e.mlrs) {
            // Staggered MLRS Rocket Salvo (covers 2-3 lanes while ALWAYS keeping a fair dodge corridor!)
            const salvoCnt = e.variantCfg?.salvoCount || 3;
            const colHex = e.variantCfg?.projColor || 0xf97316;
            /* v520_side_recoil_kick */ (this._sideKickZ = Math.min(0.32, (this._sideKickZ || 0) + 0.16), audio.playSideShot(this.loadout?.side?.id, getWeaponProfile(this.loadout?.side)?.fam || this.loadout?.side?.vfxFamily || ''));
            for (let k = 0; k < salvoCnt; k++) {
              const spreadAng = (k - (salvoCnt - 1) * 0.5) * 0.22;
              this.vfx.spawnEnemyOrb({
                x: e.x + (k - (salvoCnt - 1) * 0.5) * 0.55,
                y: 1.55,
                z: e.z + 1.2 - k * 0.65,
                vx: Math.sin(spreadAng) * 18.5,
                vz: Math.cos(spreadAng) * (20.5 + k * 1.4),
                damage: e.dmg * 0.92,
                colorHex: colHex,
                spriteKey: eKey,
                scale: 1.18
              });
            }
          } else if (e.variantCfg?.twinShot) {
            // Twin-barrel commando / royal rift interceptors!
            for (const ox of [-0.46, 0.46]) {
              this.vfx.spawnEnemyOrb({
                x: e.x + ox, y: 0.98, z: e.z + 1.35,
                vx: (dx / len) * 21.5, vz: (dz / len) * 21.5,
                damage: e.dmg * 0.68, colorHex: e.variantCfg?.accentHex || 0xf43f5e, spriteKey: eKey,
                scale: 1.02
              });
            }
          } else {
            const spd = e.typeKey === 'truck' ? 23 : (e.typeKey === 'bike' ? 23.5 : 21.5);
            this.vfx.spawnEnemyOrb({
              x: e.x, y: 0.95, z: e.z + 1.35,
              vx: (dx / len) * spd, vz: (dz / len) * spd,
              damage: e.dmg * 0.96, colorHex: e.variantCfg?.accentHex || 0xf43f5e, spriteKey: eKey,
              scale: e.typeKey === 'truck' ? 1.22 : 1.05
            });
          }
        }
      }

      // Near Miss Detection on Civilians & Mines!
      if (!e.nearMissed && (e.civilian || e.typeKey === 'mine' || e.suicide) && e.z > this.pz + 0.8 && e.z < this.pz + 4.6) {
        const dx = Math.abs(e.x - this.px);
        if (dx > 1.18 && dx < 3.25) {
          e.nearMissed = true;
          this._registerGraze(e.x, e.z, 2);
        }
      }

      if (e.z > 22) {
        e.active = false;
        disposeDisposable(e.rig.root);
        this.entityGroup.remove(e.rig.root);
        this.enemies.splice(i, 1);
        continue;
      }

      // Quick Ally Rescue Hold Mechanic (Decision 16: Stay beside ally for 2.0 seconds!)
      if (e.rescue && !e.rescued) {
        if (e.rig.root.userData.rescueRing) {
          e.rig.root.userData.rescueRing.rotation.y += 3.2 * dt;
          const rp = 1.25 + Math.sin(performance.now() * 0.012) * 0.18;
          e.rig.root.userData.rescueRing.scale.setScalar(rp);
        }
        const nearAlly = Math.abs(e.x - this.px) < 3.85 && Math.abs(e.z - this.pz) < 5.2;
        if (nearAlly) {
          e.z = Math.min(e.z, this.pz + 0.6); // Keep pace steadily while player rescues!
          e.rig.root.position.z = e.z;
          e.rescueProgress += dt;
          if (e.rescueProgress >= 1.15) {
          e.rescued = true;
          e.active = false;
          this.rescuesCompleted += 1;
          /* v6.0.8 road-only coins: this._addRoadCoins(6); */
            this.nitro = Math.min(this.maxNitro, this.nitro + 25);
            this.vfx.spawnExplosion(e.x, 1.1, e.z, 0x4ade80, false);
            audio.playCrateOpen();
            haptics.success();
            this._addFloat3D(e.x, 2.2, e.z, t('floatRescued'), '#4ade80', false);
            disposeDisposable(e.rig.root);
            this.entityGroup.remove(e.rig.root);
            this.enemies.splice(i, 1);
            continue;
          }
        } else {
          e.rescueProgress = Math.max(0, e.rescueProgress - dt * 0.22);
        }
      }
    }
  }

  _updateWrecks(eDt, dt) {
    for (let i = this.wrecks.length - 1; i >= 0; i--) {
      const w = this.wrecks[i];
      if (!w.active) { this.wrecks.splice(i, 1); continue; }
      w.life -= eDt;
      w.vy -= 18 * eDt;
      w.x += w.vx * eDt;
      w.y = Math.max(0.45, w.y + w.vy * eDt);
      w.z += w.vz * eDt;
      w.mesh.position.set(w.x, w.y, w.z);
      w.mesh.rotation.x += w.rotSpd * dt;
      w.mesh.rotation.z += w.rotSpd * 0.8 * dt;
      if (Math.random() < 0.45) this.vfx.spawnSmoke(w.x, w.y + 0.3, w.z, true, 0.85);

      // Wreck Chain-Kill Collision with nearby enemies!
      for (const e of this.enemies) {
        if (!e.active || e.civilian || e.rescue || e.airborne) continue;
        if (Math.abs(w.x - e.x) < e.rx + 1.05 && Math.abs(w.z - e.z) < e.rz + 1.15) {
          e.hp -= 180;
          this.vfx.spawnExplosion(e.x, 1.0, e.z, 0xf97316, false);
          if (e.hp <= 0) {
            this.chainKills += 1;
            this._addBonusCoinsCapped(1);
            this._addFloat3D(e.x, 2.1, e.z, t('floatChainKill'), '#fb923c', false);
            this._killEnemy(e, false);
          }
          w.life = 0;
          break;
        }
      }

      if (w.life <= 0 || Math.abs(w.x) > 8.5 || w.z < -85) {
        w.active = false;
        if (w.poolSlot) { w.poolSlot.inUse = false; w.poolSlot.mesh.visible = false; }
        else { disposeDisposable(w.mesh); this.entityGroup.remove(w.mesh); }
        this.wrecks.splice(i, 1);
      }
    }
  }

  _updateBoss(eDt, dt) {
    const b = this.boss;
    if (!b || !b.active) return;
    if (!b._v471ZAdjusted) {
      b._v471ZAdjusted = true;
      const bid = b.cfg?.id || '';
      const isAirBoss = bid === 'boss_02_twin_heli' || bid === 'boss_06_heavy_gunship' || bid === 'boss_11_sky_mothership';
      b.targetZ = isAirBoss ? -17.2 : -21.2;
    }

    if (b.introTimer > 0) {
      b.introTimer = Math.max(0, b.introTimer - dt);
      const p = 1 - (b.introTimer / Math.max(0.1, b.introDur || 2.35));
      const easeOut = 1 - Math.pow(1 - p, 3);
      const easeInOut = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const colHex = parseInt(String(b.introCol || '#f59e0b').replace('#', ''), 16);
      b.introFxCd = (b.introFxCd || 0) - dt;

      if (b.introStyle === 'aerial_dive') {
        b.z = -80 + (b.targetZ + 80) * easeOut;
        const yPos = 22 * Math.pow(1 - p, 2.2);
        b.x = Math.sin(p * Math.PI * 1.5) * 4.2 * (1 - p);
        b.rig.root.position.set(b.x, yPos, b.z);
        b.rig.root.rotation.set(0.28 * (1 - p), 0, -Math.cos(p * Math.PI * 1.5) * 0.35 * (1 - p));
        if (b.introFxCd <= 0) {
          b.introFxCd = 0.22;
          this.vfx.spawnImpactRing(b.x, 0.25, b.z, colHex, 2.4);
          this.vfx.spawnSmoke(b.x, Math.max(0.4, yPos), b.z, false, 1.3);
        }
      } else if (b.introStyle === 'magma_eruption') {
        b.z = b.targetZ;
        b.x = (Math.random() - 0.5) * 0.45 * (1 - p);
        const yPos = -10 * Math.pow(1 - easeOut, 1.6);
        b.rig.root.position.set(b.x, yPos, b.z);
        if (b.introFxCd <= 0) {
          b.introFxCd = 0.18;
          this.vfx.spawnExplosion(b.x + (Math.random() - 0.5) * 4.4, 0.8 + p * 2.0, b.z + (Math.random() - 0.5) * 2.0, 0xf97316, true);
          this.road.addScorchMark(b.x, b.z, 4.8);
          this._triggerDirectionalShake(130, 0, 0.7, 0.9);
        }
      } else if (b.introStyle === 'cryo_blizzard') {
        b.z = -74 + (b.targetZ + 74) * easeOut;
        b.x = Math.sin(p * Math.PI) * 2.8 * (1 - p);
        b.rig.root.position.set(b.x, 0, b.z);
        b.rig.root.rotation.set(0, Math.sin(p * Math.PI) * 0.52 * (1 - p), 0);
        if (b.introFxCd <= 0) {
          b.introFxCd = 0.20;
          this.vfx.spawnImpactRing(b.x, 0.5, b.z + 2.2, 0x67e8f9, 2.8);
          this.vfx.spawnSparks(b.x, 1.4, b.z + 1.8, 0x38bdf8, 6);
        }
      } else if (b.introStyle === 'lightning_blink') {
        const stops = [-58, -36, b.targetZ];
        const stageIdx = p < 0.34 ? 0 : (p < 0.68 ? 1 : 2);
        b.z = stops[stageIdx];
        b.x = stageIdx === 0 ? -2.4 : (stageIdx === 1 ? 2.4 : 0);
        b.rig.root.position.set(b.x, 0, b.z);
        if (b.introStep <= stageIdx) {
          b.introStep = stageIdx + 1;
          this.vfx.spawnLightningArc(b.x, b.z - 14, b.x, b.z + 2, 0x22d3ee, 1.8);
          this.vfx.spawnImpactRing(b.x, 1.0, b.z, 0x22d3ee, 3.2);
          this.vfx.spawnSparks(b.x, 2.0, b.z, 0x38bdf8, 12);
          this._triggerDirectionalShake(160, stageIdx === 0 ? -0.6 : 0.6, 0.8, 1.15);
          audio.playExplosion(false);
        }
      } else if (b.introStyle === 'void_portal') {
        b.z = b.targetZ; b.x = 0;
        const sc = 0.06 + 0.94 * easeInOut;
        b.rig.root.scale.setScalar(sc);
        b.rig.root.position.set(0, (1 - easeOut) * 3.5, b.z);
        b.rig.root.rotation.set(0, (1 - easeOut) * Math.PI * 2.0, 0);
        if (b.introFxCd <= 0) {
          b.introFxCd = 0.22;
          this.vfx.spawnImpactRing(0, 1.6, b.z, 0xc084fc, 1.2 + p * 3.2);
          this.vfx.spawnSparks((Math.random() - 0.5) * 4.5, 1.8, b.z, 0xe879f9, 6);
        }
      } else if (b.introStyle === 'orbital_drop') {
        b.z = b.targetZ; b.x = 0;
        const dropP = Math.min(1, p / 0.72);
        const yPos = 32 * (1 - dropP * dropP);
        b.rig.root.position.set(0, yPos, b.z);
        if (dropP >= 1 && b.introStep === 0) {
          b.introStep = 1;
          this.vfx.spawnExplosion(0, 1.4, b.z, 0xfacc15, true);
          this.vfx.spawnImpactRing(0, 0.6, b.z, 0xfacc15, 4.8);
          this.vfx.spawnImpactRing(0, 0.9, b.z, 0x38bdf8, 3.8);
          this.road.addScorchMark(0, b.z, 6.2);
          this._triggerDirectionalShake(360, 0, 1.0, 1.85);
          audio.playExplosion(true);
          haptics.heavy();
        } else if (dropP < 1 && b.introFxCd <= 0) {
          b.introFxCd = 0.14;
          this.vfx.spawnImpactRing(0, 0.35, b.z, 0xfacc15, 3.5 * (1 - dropP) + 0.8);
        }
      } else {
        b.z = -72 + (b.targetZ + 72) * easeOut;
        b.x = 0;
        const thudY = Math.abs(Math.sin(p * Math.PI * 6)) * 0.28 * (1 - p);
        b.rig.root.position.set(0, thudY, b.z);
        if (b.introFxCd <= 0) {
          b.introFxCd = 0.28;
          this.vfx.spawnSmoke(-2.6, 1.2, b.z, true, 1.05);
          this.vfx.spawnSmoke(2.6, 1.2, b.z, true, 1.05);
          this._triggerDirectionalShake(110, 0, 0.6, 0.75);
        }
      }

      if (b.introTimer <= 0) {
        b.x = 0; b.z = b.targetZ;
        b.rig.root.position.set(0, 0, b.targetZ);
        b.rig.root.rotation.set(0, 0, 0);
        b.rig.root.scale.setScalar(1);
        this.vfx.spawnImpactRing(0, 1.2, b.targetZ, colHex, 3.4);
        this._triggerDirectionalShake(220, 0, 0.9, 1.25);
        haptics.heavy();
        if (b.pendingIntroTaunt) {
          b.pendingIntroTaunt = false;
          audio.speakBoss(b.cfg.id, 'intro');
          bus.emit('boss:dialogue', { boss: b.cfg, phase: 'intro', text: this._getBossTaunt(b.cfg.id, 'intro') }); /* v530_boss_intro_radio */ audio.speakBoss?.(b.cfg.id, 'intro');
        if (this.loadout?.commander && !this.isPrologue) {
          const replyCmd = this.loadout.commander;
          const replyBossId = b.cfg?.id || '';
          setTimeout(() => {
            if (!this.running || this.paused || !this.boss?.active) return;
            const isArR = document.documentElement.lang !== 'en';
            const replyTxt = getCommanderReplyToBoss(replyCmd.id, replyBossId, 'intro', isArR);
            audio.speakCommander?.(replyCmd, 'ready');
            bus.emit('comms:show', { commander: replyCmd, text: replyTxt });
          }, 3400);
        }
        }
      }
      return;
    }

    if (b.shieldHintCd > 0) b.shieldHintCd -= dt;
    if (b.hitFlashCd > 0) b.hitFlashCd = Math.max(0, b.hitFlashCd - dt);
    if (b.hitFlashTimer > 0) {
      b.hitFlashTimer -= dt;
      if (b.hitFlashTimer <= 0) b.rig.setHitFlash?.(false);
    }

    const moveMult = b.enraged ? 1.62 : (b.phaseNum >= 2 ? 1.25 : 0.92);
    b.phase += eDt * moveMult;
    b.x = Math.sin(b.phase) * (b.phaseNum >= 2 ? 2.65 : 2.25);
    b.rig.root.position.set(b.x, 0, b.z);
    b.rig.coreMesh.rotation.y += (b.enraged ? 5.8 : 3.2) * dt;

    if (b.rig.root.userData.isGlbBoss) {
      if (b.rig.coreShieldMesh) b.rig.coreShieldMesh.visible = false;
      if (b.rig.leftReticle?.visible) b.rig.leftReticle.rotation.y += 2.6 * dt;
      if (b.rig.rightReticle?.visible) b.rig.rightReticle.rotation.y -= 2.6 * dt;
      if (b.rig.coreReticle?.visible) {
        b.rig.coreReticle.rotation.y += (b.core.shieldActive ? 1.8 : 4.2) * dt;
        const cp = 1 + Math.sin(performance.now() * 0.01) * 0.10;
        b.rig.coreReticle.scale.setScalar(cp);
      }
    } else if (b.rig.coreShieldMesh && b.core.shieldActive) {
      b.rig.coreShieldMesh.visible = true;
      b.rig.coreShieldMesh.rotation.y -= 1.8 * dt;
      b.rig.coreShieldMesh.material.opacity = 0.26 + Math.sin(performance.now() * 0.008) * 0.09;
    }

    // Continuous black smoke & embers rising from destroyed turrets!
    for (const [key, rigT] of [['leftTurret', b.rig.leftTurret], ['rightTurret', b.rig.rightTurret]]) {
      const part = b[key];
      if (!part.alive) {
        part.smokeCd -= dt;
        if (part.smokeCd <= 0) {
          part.smokeCd = 0.16;
          const wx = b.x + (rigT ? rigT.position.x : part.xOff);
          const wz = b.z + (rigT ? rigT.position.z : part.zOff);
          this.vfx.spawnSmoke(wx, 2.0, wz, true, 1.15);
          if (Math.random() < 0.65) this.vfx.spawnSparks(wx, 1.95, wz, Math.random() < 0.45 ? 0x38bdf8 : 0xf97316, 3);
          if (Math.random() < 0.35) this.vfx.spawnFlamePuff({ x: wx, y: 1.9, z: wz, vx: (Math.random() - 0.5) * 1.4, vz: 2.5, damage: 0, maxLife: 0.32, endScale: 1.45 });
        }
      }
    }

    b.enrageTimer = Math.max(0, b.enrageTimer - eDt);
    if (b.enrageTimer <= 0 && !b.enraged) {
      this._triggerBossEnrage(b);
    }

    // ========================================================================
    // v3.9.0 (#390): 50% HP SIGNATURE BOSS SPECIAL ATTACK (ALL 34 BOSSES!)
    // ========================================================================
    const cp = b.combatProf || this._resolveBossCombatProfile(b.cfg);
    const diffBossDmg = this.runMode === 'campaign' ? (this.diffCfg?.dmgMult || 1.0) : 1.0;
    const bDmgScale = diffBossDmg * (this.isPrologue ? 0.5
      : (this.runMode === 'raid'
        ? (1.20 + Math.max(0, (RAID_BOSS_MAP.get(b.cfg?.id)?.tier || 1) - 1) * 0.42)
        : (this.runMode === 'endless'
          ? (1.15 + this.endlessBossKills * 0.45)
        // v5.9.9: Boss heavy hits kill in 2-3 hits, regular bolts in 3-4 hits!
        : ((2.10 + Math.max(0, (this.chapterCfg?.chapter || 1) - 1) * 1.55 + Math.pow(Math.max(0, (this.chapterCfg?.chapter || 1) - 1), 1.38) * 0.125) * (1 + Math.min(1.5, Math.max(0, (this.chapterCfg?.chapter || 1) - 1) * 0.20))))));

    if (b.specialBannerTimer > 0) b.specialBannerTimer = Math.max(0, b.specialBannerTimer - dt);

    if (!b.special50Used && !this.isPrologue && b.phaseNum >= 2 && b.hp <= b.maxHp * 0.52) {
      b.special50Used = true;
      b.specialActive = true;
      b.specialPhase = 'charge';
      b.specialTimer = 1.35;
      b.specialTickCd = 0.10;
      b._specWaveIdx = 0;
      b._ramState = 'idle';
      b.specialBannerTimer = 1.55; bus.emit('boss:special_banner');
      b.specialSafeLane = Math.floor(Math.random() * 4);
      // Clear stray bullets briefly so player can read the dramatic 50% HP Special!
      for (const p of this.vfx.projectiles) if (p.active && !p.friendly) { p.active = false; p.mesh.visible = false; }
      this.vfx.spawnImpactRing(b.x, 1.8, b.z, cp.projCol, 3.8);
      this.vfx.spawnSparks(b.x, 2.0, b.z, cp.projCol, 14);
      audio.playBossWarning();
      haptics.heavy();
      this._triggerDirectionalShake(260, 0, 0.9, 1.35);
    }

    if (b.specialActive) {
      b.specialTimer -= eDt;
      if (b.specialPhase === 'charge') {
        b.x += (0 - b.x) * Math.min(1, 5.5 * dt);
        b.rig.root.position.set(b.x, 0, b.z);
        b.specialTickCd -= dt;
        if (b.specialTickCd <= 0) {
          b.specialTickCd = 0.22;
          this.vfx.spawnImpactRing(b.x, 1.8, b.z + 1.0, cp.projCol, 2.6);
        }
        if (b.specialTimer <= 0) {
          b.specialPhase = 'exec';
          b.specialTimer = 3.2;
          b.specialTickCd = 0.04;
          b.spiralAngle = 0;
          b._ramState = 'idle';
          b._ramHitDone = false;
          if (cp.specKind === 'thunder_cage' || cp.specKind === 'omega_supernova_protocol' || cp.specKind === 'isotope_radiation_grid') {
            for (let ln = 0; ln < 4; ln++) {
              if (ln === b.specialSafeLane) continue;
              this.vfx.spawnTelegraphLine?.(LANE_CENTERS_3D[ln], b.z + 1.5, this.pz + 6, cp.projCol, 0.85, 0.56);
            }
          }
          audio.playShot(48, 'laser', 'beam', 0, '', 'laser');
          haptics.heavy();
        }
      } else {
        const sk = cp.specKind;
        const spDmg = Math.round(25 * bDmgScale);

        // v6.0.3: Smooth 60 FPS per-frame chassis motion for Ram Charge, Drill Rush & Gravity Pull!
        if (sk === 'armored_ram_charge' || sk === 'drill_rockslide_rush') {
          if (b._ramState === 'charge') {
            b.x += ((b._ramTargetX ?? 0) - b.x) * Math.min(1, 7.5 * eDt);
            b.z = Math.min(-6.2, b.z + (sk === 'drill_rockslide_rush' ? 32.0 : 36.0) * eDt);
            b.rig.root.position.set(b.x, 0, b.z);
            if (Math.random() < 0.65) {
              this.vfx.spawnSparks(b.x - 1.4, 0.45, b.z + 1.8, 0xf97316, 2);
              this.vfx.spawnSparks(b.x + 1.4, 0.45, b.z + 1.8, 0xf97316, 2);
            }
            if (!b._ramHitDone && Math.hypot(this.px - b.x, this.pz - b.z) < 2.75) {
              b._ramHitDone = true;
              this._takePlayerDamage(spDmg * 1.25);
              this._triggerDirectionalShake?.(240, 0, 1.0, 1.5);
            }
            if (b.z >= -6.6 || b.specialTimer < 1.35) b._ramState = 'retreat';
          } else if (b._ramState === 'retreat') {
            b.z = Math.max(b.targetZ, b.z - 22.0 * eDt);
            b.x += (0 - b.x) * Math.min(1, 3.0 * eDt);
            b.rig.root.position.set(b.x, 0, b.z);
          }
        } else if (sk === 'singularity_void_storm' || sk === 'emperor_cataclysm') {
          const pullStr = sk === 'emperor_cataclysm' ? 0.36 : 0.48;
          const pullDx = (b.x - this.px) * pullStr * dt;
          this.targetPx = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, this.targetPx + pullDx));
        }

        b.specialTickCd -= eDt;
        if (b.specialTickCd <= 0) {
          const nextFairSafe = () => {
            b._specWaveIdx = (b._specWaveIdx || 0) + 1;
            const prev = b.specialSafeLane ?? 1;
            const step = (b._specWaveIdx % 2 === 0) ? 1 : -1;
            const nextL = Math.max(0, Math.min(3, prev + (prev === 0 ? 1 : (prev === 3 ? -1 : step))));
            b.specialSafeLane = nextL;
            return nextL;
          };

          if (sk === 'armored_ram_charge' || sk === 'drill_rockslide_rush') {
            if (b._ramState === 'idle') {
              b._ramTargetX = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, this.px));
              this.vfx.spawnTelegraphLine?.(b._ramTargetX, b.z + 1.8, this.pz + 5, 0xff1e42, 0.75, 0.62);
              audio.playBossWarning?.();
              // Drill Rig also drops 2 shootable rock barriers on the outer lanes!
              if (sk === 'drill_rockslide_rush') {
                const l0 = this.px < 0 ? 2 : 0;
                this._spawnEnemy('barrier', l0, b.z + 5);
                this._spawnEnemy('barrier', l0 + 1, b.z + 5);
              }
              b._ramState = 'telegraph';
              b.specialTickCd = 0.58;
            } else if (b._ramState === 'telegraph') {
              b._ramState = 'charge';
              b.specialTickCd = 0.28;
            } else if (b._ramState === 'retreat') {
              b.specialTickCd = 0.24;
              b.spiralAngle += 0.45;
              const aimX = Math.sin(b.spiralAngle) * 3.5;
              const dxG = aimX - b.x, dzG = Math.max(8, this.pz - b.z);
              const lenG = Math.hypot(dxG, dzG);
              this.vfx.spawnEnemyOrb({
                x: b.x + (Math.random() < 0.5 ? -1.4 : 1.4), y: 1.45, z: b.z + 2.5,
                vx: (dxG / lenG) * 23.0, vz: (dzG / lenG) * 23.0,
                damage: spDmg * 0.78, colorHex: cp.projCol, tintHex: cp.projCol, spriteKey: 'eproj_03_heavy_shell', scale: 1.02
              });
            } else {
              b.specialTickCd = 0.20;
            }
          } else if (sk === 'carpet_missile_strike' || sk === 'mothership_orbital_strike') {
            b.specialTickCd = 0.90;
            const safeL = nextFairSafe();
            if (sk === 'mothership_orbital_strike' && b._specWaveIdx === 1) {
              this._spawnEnemy('bike', safeL === 0 ? 3 : 0, b.z + 3);
            }
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL) continue;
              const lx = LANE_CENTERS_3D[ln];
              this.vfx.spawnTelegraphLine?.(lx, b.z + 2.0, this.pz + 4, cp.projCol, 0.42, 0.46);
              this.vfx.spawnEnemyOrb({
                x: lx, y: 1.75, z: b.z + 2.4, vx: 0, vz: 21.5,
                damage: spDmg, colorHex: cp.projCol, spriteKey: 'eproj_02_heli_rocket', scale: 1.04
              });
            }
            audio.playExplosion?.(false);
          } else if (sk === 'magma_inferno_lanes' || sk === 'solar_flare_nova') {
            b.specialTickCd = 0.88;
            const safeL = nextFairSafe();
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL) continue;
              const lx = LANE_CENTERS_3D[ln];
              this.vfx.spawnEnemyOrb({
                x: lx, y: 1.5, z: b.z + 2.4, vx: 0, vz: 20.5,
                damage: spDmg, colorHex: cp.projCol, tintHex: cp.projCol, spriteKey: 'eproj_09_magma_orb', scale: 1.04
              });
            }
            if (b._specWaveIdx % 2 === 1) {
              const mx = LANE_CENTERS_3D[(safeL + 2) % 4];
              this.vfx.spawnEnemyMortar({
                sx: b.x, sz: b.z + 1.5, tx: mx, tz: this.pz, damage: spDmg * 1.10, colorHex: 0xf97316, flightSec: 0.98,
                onImpact: (ix, iz, mD) => { this.road.addScorchMark(ix, iz, 2.5); audio.playExplosion(false); if (Math.hypot(this.px - ix, this.pz - iz) < 2.0) this._takePlayerDamage(mD); }
              });
            }
          } else if (sk === 'twin_laser_scissors') {
            b.specialTickCd = 0.25;
            b.spiralAngle += 0.34;
            const a1 = -0.34 + Math.sin(b.spiralAngle) * 0.28;
            const a2 = 0.34 - Math.sin(b.spiralAngle) * 0.28;
            for (const ang of [a1, a2]) {
              this.vfx.spawnEnemyOrb({
                x: b.x + Math.sin(ang) * 2.2, y: 1.5, z: b.z + 2.5,
                vx: Math.sin(ang) * 19, vz: Math.cos(ang) * 25.0,
                damage: spDmg, colorHex: cp.projCol, tintHex: cp.projCol, spriteKey: 'eproj_05_laser_needle', scale: 1.06
              });
            }
          } else if (sk === 'cryo_shatter_blizzard') {
            // Interactive: Drops 2 shootable ice barriers + rhythmic cryo spiral!
            b.specialTickCd = 0.34;
            b._specWaveIdx = (b._specWaveIdx || 0) + 1;
            if (b._specWaveIdx === 1) {
              this._spawnEnemy('barrier', 1, b.z + 6);
              this._spawnEnemy('barrier', 2, b.z + 6);
            }
            b.spiralAngle += 0.50;
            for (const off of [-0.34, 0, 0.34]) {
              const ang = Math.sin(b.spiralAngle) * 0.24 + off;
              this.vfx.spawnEnemyOrb({
                x: b.x, y: 1.55, z: b.z + 2.4,
                vx: Math.sin(ang) * 18.0, vz: Math.cos(ang) * 20.5,
                damage: spDmg, colorHex: 0x67e8f9, tintHex: 0x67e8f9, spriteKey: 'eproj_06_cryo_spike', scale: 1.05
              });
            }
          } else if (sk === 'drone_swarm_barrage') {
            // Interactive: Launches flank suicide drones + alternating MLRS rockets!
            b.specialTickCd = 0.86;
            const safeL = nextFairSafe();
            if (b._specWaveIdx <= 2) {
              this._spawnEnemy('suicide_drone', b._specWaveIdx === 1 ? 0 : 3, b.z + 4);
            }
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL) continue;
              this.vfx.spawnEnemyOrb({
                x: LANE_CENTERS_3D[ln], y: 1.7, z: b.z + 2.4, vx: 0, vz: 20.5,
                damage: spDmg * 0.92, colorHex: cp.projCol, spriteKey: 'eproj_07_mlrs_salvo', scale: 1.04
              });
            }
          } else if (sk === 'scrap_barrel_storm') {
            // Interactive: Rolls chain-explosive barrels you can detonate + aimed scrap shells!
            b.specialTickCd = 0.72;
            const safeL = nextFairSafe();
            const bLane = (safeL + 2) % 4;
            this._spawnEnemy('barrel', bLane, b.z + 5);
            for (const ang of [-0.22, 0.22]) {
              this.vfx.spawnEnemyOrb({
                x: b.x, y: 1.5, z: b.z + 2.5,
                vx: Math.sin(ang) * 19.5, vz: Math.cos(ang) * 21.5,
                damage: spDmg, colorHex: cp.projCol, spriteKey: 'eproj_03_heavy_shell', scale: 1.05
              });
            }
          } else if (sk === 'venom_acid_deluge') {
            // Interactive: Drops bio-mine on non-safe lane + toxic crystal fan!
            b.specialTickCd = 0.52;
            const safeL = nextFairSafe();
            if (b._specWaveIdx % 2 === 1) this._spawnEnemy('mine', (safeL + 1) % 4, b.z + 5);
            for (const ang of [-0.36, -0.14, 0.14, 0.36]) {
              this.vfx.spawnEnemyOrb({
                x: b.x, y: 1.5, z: b.z + 2.4,
                vx: Math.sin(ang) * 17.5, vz: Math.cos(ang) * 19.5,
                damage: spDmg, colorHex: 0x4ade80, tintHex: 0x4ade80, spriteKey: 'eproj_08_acid_glob', scale: 1.04
              });
            }
          } else if (sk === 'hydro_tidal_sweep' || sk === 'chrono_pulse_barrage') {
            // Rhythmic moving safe-pocket wave!
            b.specialTickCd = sk === 'chrono_pulse_barrage' ? 0.68 : 0.76;
            const safeL = nextFairSafe();
            const spdW = sk === 'chrono_pulse_barrage' ? (b._specWaveIdx % 2 === 0 ? 27.5 : 16.5) : 21.5;
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL) continue;
              this.vfx.spawnEnemyOrb({
                x: LANE_CENTERS_3D[ln], y: 1.45, z: b.z + 2.4, vx: 0, vz: spdW,
                damage: spDmg, colorHex: cp.projCol, tintHex: cp.projCol,
                spriteKey: sk === 'chrono_pulse_barrage' ? 'eproj_10_rift_bolt' : 'eproj_04_plasma_orb', scale: 1.06
              });
            }
            this.vfx.spawnImpactRing(b.x, 1.2, b.z + 2.4, cp.projCol, 3.0);
          } else if (sk === 'thunder_cage' || sk === 'isotope_radiation_grid') {
            b.specialTickCd = 0.78;
            const safeL = nextFairSafe();
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL) continue;
              const lx = LANE_CENTERS_3D[ln];
              this.vfx.spawnLightningArc(lx, b.z + 1.5, lx, this.pz + 5, cp.projCol, 2.8, 0.44);
              this.vfx.spawnImpactRing(lx, 0.75, this.pz, cp.projCol, 2.2);
              this.vfx.spawnEnemyOrb({
                x: lx, y: 1.4, z: b.z + 2.4, vx: 0, vz: 24.5,
                damage: spDmg, colorHex: cp.projCol, tintHex: cp.projCol, spriteKey: 'eproj_05_laser_needle', scale: 1.10
              });
            }
            audio.playExplosion(false);
          } else if (sk === 'meteor_bombardment') {
            b.specialTickCd = 0.78;
            const safeL = nextFairSafe();
            if (b._specWaveIdx === 1) this._spawnEnemy('barrier', (safeL + 2) % 4, b.z + 5);
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL || (ln === (safeL + 1) % 4 && b._specWaveIdx % 2 === 0)) continue;
              const mx = LANE_CENTERS_3D[ln];
              this.vfx.spawnEnemyMortar({
                sx: b.x, sz: b.z + 1.5, tx: mx, tz: this.pz, damage: spDmg * 1.05, colorHex: 0xf97316, flightSec: 0.92,
                onImpact: (ix, iz, mD) => { this.road.addScorchMark(ix, iz, 2.6); audio.playExplosion(false); if (Math.hypot(this.px - ix, this.pz - iz) < 2.0) this._takePlayerDamage(mD); }
              });
            }
          } else if (sk === 'void_blink_ambush') {
            // Interactive: Teleports rapidly left <-> right with portal flash & fires aimed void crossfire!
            b.specialTickCd = 0.74;
            b._specWaveIdx = (b._specWaveIdx || 0) + 1;
            const blinkX = (b._specWaveIdx % 2 === 1) ? -3.1 : 3.1;
            this.vfx.spawnImpactRing(b.x, 1.8, b.z, 0xc084fc, 3.2);
            b.x = blinkX;
            b.rig.root.position.set(b.x, 0, b.z);
            this.vfx.spawnImpactRing(b.x, 1.8, b.z, 0x38bdf8, 3.2);
            const aimA = Math.atan2(this.px - b.x, Math.max(8, this.pz - b.z));
            for (const off of [-0.18, 0, 0.18]) {
              this.vfx.spawnEnemyOrb({
                x: b.x, y: 1.55, z: b.z + 2.4,
                vx: Math.sin(aimA + off) * 23.0, vz: Math.cos(aimA + off) * 23.0,
                damage: spDmg, colorHex: 0xc084fc, tintHex: 0xc084fc, spriteKey: 'eproj_10_rift_bolt', scale: 1.08
              });
            }
          } else if (sk === 'prism_refraction_matrix') {
            // Geometric X-refraction laser lances from outer corners with predictable diamond safe center/edges!
            b.specialTickCd = 0.42;
            b._specWaveIdx = (b._specWaveIdx || 0) + 1;
            const crossIn = (b._specWaveIdx % 2 === 1);
            for (const sgn of [-1, 1]) {
              const ang = crossIn ? (-sgn * 0.24) : (sgn * 0.16);
              this.vfx.spawnEnemyOrb({
                x: sgn * 3.4, y: 1.5, z: b.z + 2.5,
                vx: Math.sin(ang) * 22.0, vz: Math.cos(ang) * 24.0,
                damage: spDmg, colorHex: 0xe879f9, tintHex: 0xe879f9, spriteKey: 'eproj_05_laser_needle', scale: 1.08
              });
            }
          } else if (sk === 'twin_pincer_overload') {
            b.specialTickCd = 0.64;
            const safeL = nextFairSafe();
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL) continue;
              const lx = LANE_CENTERS_3D[ln];
              this.vfx.spawnEnemyOrb({
                x: lx, y: 1.6, z: b.z + 2.5, vx: 0, vz: 23.5,
                damage: spDmg, colorHex: 0xfacc15, tintHex: 0xfacc15, spriteKey: 'eproj_10_rift_bolt', scale: 1.06
              });
            }
          } else if (sk === 'singularity_void_storm') {
            b.specialTickCd = 0.30;
            b.spiralAngle += 0.42;
            for (const sgn of [-1, 1]) {
              const ang = sgn * (0.16 + Math.abs(Math.sin(b.spiralAngle)) * 0.28);
              this.vfx.spawnEnemyOrb({
                x: b.x + sgn * 1.8, y: 1.55, z: b.z + 2.4,
                vx: Math.sin(ang) * 18.5, vz: Math.cos(ang) * 22.0,
                damage: spDmg, colorHex: 0xa855f7, tintHex: 0xa855f7, spriteKey: 'eproj_10_rift_bolt', scale: 1.04
              });
            }
          } else {
            // emperor_cataclysm & omega_supernova_protocol (Multi-mechanic Sovereign climax!)
            b.specialTickCd = 0.68;
            const safeL = nextFairSafe();
            if (sk === 'emperor_cataclysm' && b._specWaveIdx % 2 === 0) {
              b.x = (b._specWaveIdx % 4 === 0) ? -2.6 : 2.6;
              b.rig.root.position.set(b.x, 0, b.z);
              this.vfx.spawnImpactRing(b.x, 1.8, b.z, 0xfacc15, 3.4);
            }
            for (let ln = 0; ln < 4; ln++) {
              if (ln === safeL) continue;
              const lx = LANE_CENTERS_3D[ln];
              this.vfx.spawnTelegraphLine?.(lx, b.z + 1.8, this.pz + 5, 0xfacc15, 0.35, 0.44);
              this.vfx.spawnEnemyOrb({
                x: lx, y: 1.6, z: b.z + 2.5, vx: 0, vz: 23.5,
                damage: spDmg, colorHex: 0xfacc15, tintHex: 0xc084fc, spriteKey: 'eproj_10_rift_bolt', scale: 1.08
              });
            }
          }
        }
        if (b.specialTimer <= 0) {
          if (b.z > b.targetZ) { b.z = b.targetZ; b.rig.root.position.set(b.x, 0, b.z); }
          b._ramState = 'idle';
          b._ramHitDone = false;
          b.specialActive = false;
          b.specialPhase = 'idle';
          b.fireTimer = 1.1;
          this.vfx.spawnImpactRing(b.x, 1.5, b.z, cp.projCol, 2.8);
        }
      }
      return;
    }

    // ========================================================================
    // v3.9.0 (#390): DISTINCT PER-BOSS FIRING PATTERNS & ELEMENTAL PLASMA/LASER
    // ========================================================================
    const isCryoBoss = cp.elem === 'cryo';
    const telegraphCol = cp.projCol || 0xf59e0b;

    // Handle multi-shot sequential bursts (Gatling / Rapid / Rocket Salvo)
    if (b.burstShotsLeft > 0) {
      b.burstCd -= eDt;
      if (b.burstCd <= 0) {
        b.burstShotsLeft -= 1;
        b.burstCd = cp.pattern === 'gatling_stream' ? 0.14 : 0.20;
        const dmgB = Math.round((b.enraged ? 27 : 20) * bDmgScale);
        const dxP = this.px - b.x, dzP = Math.max(8, this.pz - b.z);
        const lenP = Math.hypot(dxP, dzP);
            if (cp.pattern === 'rocket_salvo') {
              // v6.0.1 Anti-Camp: Aim directly from the firing turret toward player's current lane (zero center dead-zone!)
              const sx = (b.burstShotsLeft % 2 === 0 ? -2.25 : 2.25);
              const txR = b.x + sx;
              const dxR = this.px - txR;
              const lenR = Math.hypot(dxR, dzP);
              const leadOff = (b.burstShotsLeft % 2 === 0) ? 0 : (this.px < 0 ? 1.15 : -1.15);
              this.vfx.spawnEnemyOrb({
                x: txR, y: 1.6, z: b.z + 2.6,
                vx: ((dxR + leadOff) / lenR) * 23.0, vz: (dzP / lenR) * 23.0,
                damage: dmgB, colorHex: telegraphCol, spriteKey: 'eproj_02_heli_rocket', scale: 1.06
              });
            } else {
          const jitter = (Math.random() - 0.5) * 2.6;
          this.vfx.spawnEnemyOrb({
            x: b.x + (b.burstShotsLeft % 2 === 0 ? -1.2 : 1.2), y: 1.45, z: b.z + 2.6,
            vx: ((dxP + jitter) / lenP) * 24.5, vz: (dzP / lenP) * 24.5,
            damage: dmgB, colorHex: telegraphCol, tintHex: telegraphCol,
            spriteKey: b.phaseNum >= 2 ? cp.laserSprite : cp.phase2Sprite, scale: 0.96
          });
        }
      }
    }

    b.fireTimer -= eDt;
    if (!b.telegraphFired && b.fireTimer > 0 && b.fireTimer <= 0.42) {
      b.telegraphFired = true;
      if (b.phaseNum === 1) {
        if (b.leftTurret.alive) this.vfx.spawnImpactRing(b.x + (b.rig.leftTurret?.position.x || -2.25), 1.6, b.z + 2.6, telegraphCol, 1.35);
        if (b.rightTurret.alive) this.vfx.spawnImpactRing(b.x + (b.rig.rightTurret?.position.x || 2.25), 1.6, b.z + 2.6, telegraphCol, 1.35);
      } else {
        this.vfx.spawnImpactRing(b.x, 1.7, b.z + 2.5, telegraphCol, 1.65);
      }
    }
    if (b.fireTimer <= 0) {
      b.telegraphFired = false;
      b.patternCycle = (b.patternCycle || 0) + 1;
      const col = telegraphCol;
      const dmg = Math.round((b.enraged ? 32 : 22) * bDmgScale);
      const bKey = resolveEnemyProjectileKey(b.cfg?.id, false);
      const bScale = b.enraged ? 1.08 : 1.0;

      if (b.phaseNum === 1) {
        b.fireTimer = b.enraged ? 0.88 : 1.28;
        const activeTurrets = [];
        if (b.leftTurret.alive) activeTurrets.push(b.rig.leftTurret ? b.rig.leftTurret.position.x : -2.25);
        if (b.rightTurret.alive) activeTurrets.push(b.rig.rightTurret ? b.rig.rightTurret.position.x : 2.25);

        if (cp.pattern === 'gatling_stream') {
          b.burstShotsLeft = b.enraged ? 6 : 4;
          b.burstCd = 0.04;
          b.fireTimer = b.enraged ? 1.35 : 1.75;
        } else if (cp.pattern === 'rocket_salvo') {
          b.burstShotsLeft = b.enraged ? 4 : 2;
          b.burstCd = 0.06;
          b.fireTimer = b.enraged ? 1.25 : 1.65;
            } else if (cp.pattern === 'long_track_laser' || cp.pattern === 'lightning_zigzag') {
              // v6.0.1 Anti-Camp: Compute aim individually from EACH turret (b.x + sx) straight at player (zero safe-spot exploit!)
              const dzA = Math.max(8, this.pz - b.z);
              for (let ti = 0; ti < activeTurrets.length; ti++) {
                const sx = activeTurrets[ti];
                const dxT = (this.px + (ti === 1 ? (this.px < 0 ? 1.25 : -1.25) : 0)) - (b.x + sx);
                const aimAng = Math.atan2(dxT, dzA);
                for (const off of (b.enraged ? [-0.14, 0, 0.14] : [0])) {
                  this.vfx.spawnEnemyOrb({
                    x: b.x + sx, y: 1.5, z: b.z + 2.8,
                    vx: Math.sin(aimAng + off) * 24.5, vz: Math.cos(aimAng + off) * 24.5,
                    damage: dmg, colorHex: col, tintHex: col, spriteKey: cp.laserSprite, scale: bScale
                  });
                }
              }
              if (cp.pattern === 'lightning_zigzag') {
                this.vfx.spawnLightningArc(b.x, b.z + 1.8, b.x + (Math.random() - 0.5) * 4, b.z + 9, col, 0.9);
              }
            } else {
              // v6.0.1 Anti-Camp: Aim center shot of each turret fan directly at player's lane!
              const dzF = Math.max(8, this.pz - b.z);
              const spread = cp.pattern === 'dense_fan'
                ? (b.enraged ? [-0.28, -0.10, 0.10, 0.28] : [-0.18, 0, 0.18])
                : (b.enraged ? [-0.22, 0, 0.22] : [-0.12, 0.12]);
              for (const sx of activeTurrets) {
                const baseAim = Math.atan2(this.px - (b.x + sx), dzF);
                for (const ang of spread) {
                  const effA = baseAim * 0.85 + ang;
                  this.vfx.spawnEnemyOrb({
                    x: b.x + sx, y: 1.5, z: b.z + 2.8,
                    vx: Math.sin(effA) * 20.5, vz: Math.cos(effA) * 21.5,
                    damage: dmg, colorHex: col, tintHex: col, spriteKey: bKey, scale: bScale
                  });
                }
              }
            }
      } else {
        // Phase 2 & 3: Distinct Signature Pattern per Boss (NOT generic red circles!)
        b.fireTimer = (b.enraged ? 0.82 : 1.18) * (b.leftDisabled ? 1.24 : 1.0) * (this.diffCfg?.bossExtraVolley ? 0.80 : 1.0);
        const patNow = cp.pattern === 'omega_omni'
          ? (['gatling_stream', 'dense_fan', 'long_track_laser'][b.patternCycle % 3])
          : cp.pattern;

        if (patNow === 'gatling_stream') {
          b.burstShotsLeft = b.enraged ? 7 : 5;
          b.burstCd = 0.03;
          b.fireTimer = b.enraged ? 1.35 : 1.72;
        } else if (patNow === 'rocket_salvo') {
          const fanR = b.enraged ? [-0.34, -0.12, 0.12, 0.34] : [-0.22, 0, 0.22];
          for (const ang of fanR) {
            this.vfx.spawnEnemyOrb({
              x: b.x + Math.sin(ang) * 2.0, y: 1.6, z: b.z + 2.5,
              vx: Math.sin(ang) * 17.5, vz: Math.cos(ang) * 22.0,
              damage: dmg, colorHex: col, spriteKey: 'eproj_02_heli_rocket', scale: 1.04
            });
          }
        } else if (patNow === 'cryo_spiral') {
          b.spiralAngle = (b.spiralAngle || 0) + 0.52;
          const baseA = Math.sin(b.spiralAngle) * 0.28;
          for (const off of (b.enraged ? [-0.36, -0.12, 0.12, 0.36] : [-0.24, 0, 0.24])) {
            this.vfx.spawnEnemyOrb({
              x: b.x, y: 1.6, z: b.z + 2.5,
              vx: Math.sin(baseA + off) * 19.0, vz: Math.cos(baseA + off) * 21.0,
              damage: dmg, colorHex: col, tintHex: col, spriteKey: 'eproj_06_cryo_spike', scale: 1.04
            });
          }
        } else if (patNow === 'long_track_laser' || patNow === 'lightning_zigzag') {
          const fanL = b.enraged ? [-0.36, -0.18, 0, 0.18, 0.36] : [-0.20, 0, 0.20];
          for (const ang of fanL) {
            this.vfx.spawnEnemyOrb({
              x: b.x, y: 1.55, z: b.z + 2.5,
              vx: Math.sin(ang) * 21.0, vz: Math.cos(ang) * 24.5,
              damage: dmg, colorHex: col, tintHex: col, spriteKey: 'eproj_05_laser_needle', scale: 1.05
            });
          }
        } else if (patNow === 'void_vortex') {
          for (const sgn of [-1, 1]) {
            for (const ang of (b.enraged ? [0.10, 0.28] : [0.18])) {
              this.vfx.spawnEnemyOrb({
                x: b.x + sgn * 2.1, y: 1.6, z: b.z + 2.5,
                vx: -sgn * Math.sin(ang) * 19.0, vz: Math.cos(ang) * 21.5,
                damage: dmg, colorHex: col, tintHex: col, spriteKey: 'eproj_10_rift_bolt', scale: 1.04
              });
            }
          }
        } else {
          // dense_fan with elemental color-tinted plasma/magma/acid
          const fan = b.enraged ? [-0.44, -0.22, 0, 0.22, 0.44] : [-0.26, 0, 0.26];
            // v6.0.2: Keep boss signature magma/acid/heavy 3D warhead even when enraged!
            const sprUse = cp.phase2Sprite || 'eproj_09_magma_orb';
          for (const ang of fan) {
            this.vfx.spawnEnemyOrb({
              x: b.x, y: 1.6, z: b.z + 2.5,
              vx: Math.sin(ang) * 19.0, vz: Math.cos(ang) * 20.5,
              damage: dmg, colorHex: col, tintHex: col, spriteKey: sprUse, scale: bScale
            });
          }
        }
      }
    }

    // Phase 2 & 3: Sweeping Laser Beam with Red Telegraph Warning + Escort Bikes!
    if (b.phaseNum >= 2 && b.rig.sweepLaserGroup) {
        // v5.6.0 AAA 5-Pattern Fair & Dodgeable Multi-Beam Boss Lasers
        this._updateAaaBossLasers(b, cp, isCryoBoss, dt, eDt);

      // Escort & Mortar Artillery Support during Phase 2 & 3
      b.escortTimer -= eDt;
      if (b.escortTimer <= 0) {
        b.escortTimer = b.enraged ? 5.6 : 8.2;
        if (b.cfg?.mortar) {
          const colHex = parseInt((b.cfg.accentColor || '#f97316').replace('#', ''), 16);
          for (let mk = 0; mk < (b.enraged ? 2 : 1); mk++) {
            const tx = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, this.px + (mk === 0 ? 0 : (Math.random() < 0.5 ? -2.4 : 2.4))));
            this.vfx.spawnEnemyMortar({
              sx: b.x, sz: b.z + 1.5, tx, tz: this.pz, damage: Math.round((b.enraged ? 38 : 29) * (this.isPrologue ? 0.5 : (this.runMode === 'raid' ? (1.20 + Math.max(0, (RAID_BOSS_MAP.get(b.cfg?.id)?.tier || 1) - 1) * 0.42) : (this.runMode === 'endless' ? (1.15 + this.endlessBossKills * 0.45) : (1 + Math.min((this.chapterCfg?.chapter || 1) - 1, 13) * 0.34 + Math.max(0, (this.chapterCfg?.chapter || 1) - 14) * 0.16))))), colorHex: colHex, flightSec: 0.95,
              onImpact: (ix, iz, mDmg) => {
                this.road.addScorchMark(ix, iz, 2.9);
                audio.playExplosion(false);
                if (Math.hypot(this.px - ix, this.pz - iz) < 2.15) this._takePlayerDamage(mDmg);
              }
            });
          }
        }
        if (this.enemies.length < 4) {
          this._spawnEnemy(b.enraged ? 'suicide_drone' : 'bike', 0, b.z + 3);
          this._spawnEnemy('bike', 3, b.z + 3);
        }
      }
    }
  }

  _updatePickups(dt) {
    const armMagMult = this.armorProfile?.magBonus || 1.0;
    const pullR = (this.magnetTimer > 0 ? 11.5 : 4.2) * (this.loadout?.commander?.passive?.magnetMult || 1.0) * armMagMult * (this.chipBuffs?.magnetMult || 1.0);
    const _vigEl = document.getElementById('ie-low-hp-vignette');
    if (_vigEl) {
      const _lowHp = this.hp > 0 && (this.hp / Math.max(1, this.maxHp)) <= 0.25 && this.victoryCelebTimer <= 0 && !this.isPrologue;
      _vigEl.classList.toggle('active', _lowHp);
    }
    this._tickSubwayRoadCoins?.(dt);
    this._tickCardCrate24?.(dt);
    this._tickBiomeLaneStrikes?.(dt);
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (!pk.active) { if (pk.poolSlot) { pk.poolSlot.inUse = false; pk.poolSlot.mesh.visible = false; } else this.pickupGroup.remove(pk.mesh); this.pickups.splice(i, 1); continue; }

      pk.mesh.rotation.y += 4.2 * dt;
      if (pk.popTimer > 0) {
        pk.popTimer -= dt;
        pk.x += pk.vx * dt;
        pk.y = Math.max(0.55, pk.y + pk.vy * dt);
        pk.vy -= 18 * dt;
        pk.z += (pk.vz + 12) * dt;
        pk.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, pk.x));
      } else {
        const dx = this.px - pk.x, dz = this.pz - pk.z;
        const dist = Math.hypot(dx, dz);
        if (dist < pullR) {
          const pull = 28 * dt;
          pk.x += (dx / Math.max(0.1, dist)) * pull;
          pk.z += (dz / Math.max(0.1, dist)) * pull;
        } else {
          pk.z += 15 * dt;
        }
      }
      pk.mesh.position.set(pk.x, pk.y, pk.z);

      // Collect (Fair generous pickup magnet radius)
      if (Math.hypot(pk.x - this.px, pk.z - this.pz) < 2.08) {
        pk.active = false;
        if (pk.poolSlot) { pk.poolSlot.inUse = false; pk.poolSlot.mesh.visible = false; }
        else this.pickupGroup.remove(pk.mesh);
        this.pickups.splice(i, 1);
        if (pk.kind === 'coin') {
          const cVal = Math.max(1, Math.round(pk.value * (this.loadout?.cardBuffs?.coinsMult || 1)));
          this._addRoadCoins(cVal);
          audio.playCoin(); haptics.light();
          this._addFloat3D(this.px, 1.8, this.pz, `+${cVal}`, '#facc15', true);
        } else if (pk.kind === 'crate') {
          const remC = this._getRemainingCoinBudget(false);
          const isArCr = document.documentElement.lang !== 'en';
          audio.playCrateOpen(); haptics.medium();
          if (remC > 0) {
            const gain = Math.min(remC, pk.value || 4);
            this._addRoadCoins(gain);
            this.nitro = Math.min(this.maxNitro, this.nitro + 20);
            this._addFloat3D(this.px, 2.0, this.pz, isArCr ? `\u0635\u0646\u062f\u0648\u0642 \u063a\u0646\u0627\u0626\u0645 +${gain}` : `Loot Crate +${gain}`, '#facc15', false);
          } else {
            this.nitro = Math.min(this.maxNitro, this.nitro + 45);
            if (!this.ultReady) this.ultChargeSec = Math.min(this.ultRequiredSec, this.ultChargeSec + 2.5);
            this._addFloat3D(this.px, 2.0, this.pz, isArCr ? '\u26a1 \u0635\u0646\u062f\u0648\u0642 \u0625\u0645\u062f\u0627\u062f: +\u062a\u0648\u0631\u0628\u0648 \u0648\u0634\u062d\u0646 \u062e\u0627\u0635!' : '\u26a1 Supply Crate: +Turbo & Ult!', '#38bdf8', false);
          }
        } else if (pk.kind === 'repair') {
          this.nitro = Math.min(this.maxNitro, this.nitro + 40);
          audio.playUpgrade(); haptics.medium();
          this._addFloat3D(this.px, 2.0, this.pz, t('floatNitro'), '#38bdf8', false);
        } else if (pk.kind === 'nitro') {
          this.nitro = Math.min(this.maxNitro, this.nitro + 45);
          audio.playUpgrade(); haptics.medium();
          this._addFloat3D(this.px, 2.0, this.pz, t('floatNitro'), '#38bdf8', false);
        } else if (pk.kind === 'magnet') {
          this.magnetTimer = 7.5;
          audio.playUpgrade(); haptics.medium();
          this._addFloat3D(this.px, 2.0, this.pz, t('floatMagnet'), '#c084fc', false);
        }
        continue;
      }

      if (pk.z > 20) {
        pk.active = false;
        if (pk.poolSlot) { pk.poolSlot.inUse = false; pk.poolSlot.mesh.visible = false; }
        else this.pickupGroup.remove(pk.mesh);
        this.pickups.splice(i, 1);
      }
    }
  }

  _clearAaaBossLasers() {
    if (!this._aaaBossBeams) return;
    for (const bm of this._aaaBossBeams) {
      if (bm.group) bm.group.visible = false;
    }
  }

  _ensureAaaBossBeams(count = 3) {
    if (!this._aaaBossBeams) this._aaaBossBeams = [];
    if (!this._bossWarnBadgeTex) {
      try {
        const cv = document.createElement('canvas');
        cv.width = 128; cv.height = 128;
        const g = cv.getContext('2d');
        g.clearRect(0, 0, 128, 128);
        g.beginPath();
        g.moveTo(64, 12); g.lineTo(116, 108); g.lineTo(12, 108); g.closePath();
        g.fillStyle = 'rgba(225, 29, 72, 0.94)'; g.fill();
        g.lineWidth = 7; g.strokeStyle = '#fef08a'; g.stroke();
        g.fillStyle = '#ffffff';
        g.font = '900 66px system-ui, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('!', 64, 74);
        this._bossWarnBadgeTex = new THREE.CanvasTexture(cv);
      } catch (_) {}
    }
    while (this._aaaBossBeams.length < count) {
      const grp = new THREE.Group();
      grp.visible = false;
      const len = 36;
      // v6.0.1: AAA Dashed Holographic Laser Sightline (0.36m crisp dashes, ZERO solid pink ribbon!)
      const dashTex = this.vfx?._getDashedLaserTex?.() || null;
      const warnMat = new THREE.MeshBasicMaterial({
        map: dashTex, color: 0xff1e42, transparent: true, opacity: 0,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const warnPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.36, len), warnMat);
      warnPlane.rotation.x = -Math.PI / 2;
      warnPlane.position.set(0, 0.24, len * 0.5);
      warnPlane.renderOrder = 22;
      grp.add(warnPlane);

      // Pulsing Red "!" Danger Triangle right ahead of player's lane!
      let warnSprite = null, warnSpriteMat = null;
      if (this._bossWarnBadgeTex) {
        warnSpriteMat = new THREE.SpriteMaterial({
          map: this._bossWarnBadgeTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false
        });
        warnSprite = new THREE.Sprite(warnSpriteMat);
        warnSprite.position.set(0, 1.85, 19.5);
        warnSprite.scale.set(2.1, 2.1, 1);
        warnSprite.renderOrder = 45;
        grp.add(warnSprite);
      }

      if (!this._bossLaserTex) {
        this._bossLaserTex = new THREE.TextureLoader().load('assets/vfx/vfx_plasma_flow.webp');
        this._bossLaserTex.colorSpace = THREE.SRGBColorSpace;
        this._bossLaserTex.wrapS = THREE.RepeatWrapping;
        this._bossLaserTex.wrapT = THREE.RepeatWrapping;
        this._bossLaserTex.repeat.set(1, 5.0);
      }
      const outerMat = new THREE.MeshBasicMaterial({
        map: this._bossLaserTex, color: 0xf97316, transparent: true, opacity: 0,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
      const outerGeo = new THREE.CylinderGeometry(0.24, 0.30, len, 12, 1, true);
      outerGeo.rotateX(Math.PI / 2);
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      outerMesh.position.set(0, 1.05, len * 0.5);
      outerMesh.renderOrder = 24;
      grp.add(outerMesh);

      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const coreGeo = new THREE.CylinderGeometry(0.08, 0.11, len, 8, 1, true);
      coreGeo.rotateX(Math.PI / 2);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.set(0, 1.05, len * 0.5);
      coreMesh.renderOrder = 25;
      grp.add(coreMesh);

      const flareMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const flareMesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 10), flareMat);
      flareMesh.position.set(0, 1.08, 0.25);
      flareMesh.renderOrder = 26;
      grp.add(flareMesh);

      this.scene.add(grp);
      this._aaaBossBeams.push({
        group: grp, warnMat, warnSprite, warnSpriteMat, outerMat, coreMat, flareMat, outerMesh, coreMesh, flareMesh
      });
    }
    return this._aaaBossBeams;
  }

  _pickBossLaserPattern(b) {
    const patterns = ['corridor_snipe', 'twin_pincer', 'gated_sweep', 'alternating_lanes', 'tri_fan'];
    const idStr = String(b.cfg?.id || 'boss');
    let h = 0;
    for (let i = 0; i < idStr.length; i++) h = ((h << 5) - h + idStr.charCodeAt(i)) | 0;
    const cycle = (b._laserCycle = (b._laserCycle || 0) + 1);
    if (b.enraged) {
      const enrList = ['twin_pincer', 'alternating_lanes', 'tri_fan', 'gated_sweep'];
      return enrList[(Math.abs(h) + cycle) % enrList.length];
    }
    return patterns[(Math.abs(h) + cycle) % patterns.length];
  }

  _updateAaaBossLasers(b, cp, isCryoBoss, dt, eDt) {
    if (b.rig.sweepLaserGroup) b.rig.sweepLaserGroup.visible = false;
    const beams = this._ensureAaaBossBeams(3);
    const outerHex = cp.laserOuter || (isCryoBoss ? 0x38bdf8 : (String(b.cfg?.id || '').includes('void') ? 0xa855f7 : 0xf97316));
    const warnHex = isCryoBoss ? 0x67e8f9 : 0xf43f5e;
    const bossZ = b.z + 1.4;

    b.laserTimer -= eDt;
    if (b.laserDmgCd > 0) b.laserDmgCd -= dt;

    if (b.laserState === 'idle') {
      this._clearAaaBossLasers();
      if (b.laserTimer <= 0) {
        const pat = this._pickBossLaserPattern(b);
        b.laserPattern = pat;
        b.laserState = 'warn';
        b.laserSubPhase = 0;
        b.laserTimer = (b.enraged ? 0.85 : 1.05) * (b.rightDisabled ? 1.22 : 1.0);
        if (pat === 'corridor_snipe') {
          const lx = Math.max(-3.3, Math.min(3.3, this.px));
          b.laserLanes = [{ x: lx, vx: 0, minX: lx, maxX: lx, halfW: 0.92 }];
        } else if (pat === 'twin_pincer') {
          b.laserLanes = [
            { x: -3.85, vx: 1.55, minX: -3.85, maxX: -1.55, halfW: 0.78 },
            { x:  3.85, vx: -1.55, minX: 1.55, maxX:  3.85, halfW: 0.78 }
          ];
        } else if (pat === 'gated_sweep') {
          const fromLeft = this.px < 0;
          const startX = fromLeft ? -3.65 : 3.65;
          const endX   = fromLeft ?  0.85 : -0.85;
          const spd = (b.enraged ? 3.2 : 2.5) * (fromLeft ? 1 : -1);
          b.laserLanes = [{ x: startX, vx: spd, minX: Math.min(startX, endX), maxX: Math.max(startX, endX), halfW: 0.86 }];
        } else if (pat === 'alternating_lanes') {
          b.laserLanes = [
            { x: -2.95, vx: 0, minX: -2.95, maxX: -2.95, halfW: 0.78 },
            { x:  1.05, vx: 0, minX:  1.05, maxX:  1.05, halfW: 0.78 }
          ];
        } else {
          b.laserLanes = [
            { x: -3.45, vx: 0, minX: -3.45, maxX: -3.45, halfW: 0.72 },
            { x:  0.00, vx: 0, minX:  0.00, maxX:  0.00, halfW: 0.72 },
            { x:  3.45, vx: 0, minX:  3.45, maxX:  3.45, halfW: 0.72 }
          ];
        }
        for (const ln of b.laserLanes) {
          this.vfx.spawnTelegraphLine?.(ln.x, bossZ, this.pz + 6, warnHex, b.laserTimer, 0.72);
        }
        audio.playTelegraphCharge?.(isCryoBoss ? 'cryo' : 'laser');
      }
      return;
    }

    const lanes = b.laserLanes || [];
    const tMs = performance.now();

      if (b.laserState === 'warn') {
        const pulse = 0.48 + Math.abs(Math.sin(tMs * 0.032)) * 0.50;
        if (this.vfx?._dashedLaserTex) this.vfx._dashedLaserTex.offset.y -= 0.12;
        for (let i = 0; i < beams.length; i++) {
          const bm = beams[i];
          if (i < lanes.length) {
            bm.group.visible = true;
            bm.group.position.set(lanes[i].x, 0, bossZ);
            bm.warnMat.color.setHex(warnHex);
            bm.warnMat.opacity = pulse;
            if (bm.warnSpriteMat && bm.warnSprite) {
              bm.warnSpriteMat.opacity = pulse;
              bm.warnSprite.scale.setScalar(1.85 + pulse * 0.52);
            }
            bm.outerMat.opacity = 0;
            bm.coreMat.opacity = 0;
            bm.flareMat.color.setHex(outerHex);
            bm.flareMat.opacity = pulse * 0.65;
            bm.flareMesh.scale.setScalar(0.45 + pulse * 0.45);
          } else {
            bm.group.visible = false;
          }
        }
      if (b.laserTimer <= 0) {
        b.laserState = 'fire';
        b.laserTimer = b.laserPattern === 'alternating_lanes' ? 0.92 : (b.enraged ? 1.45 : 1.25);
        audio.playShot(48, 'laser', 'beam', 0, '', 'laser');
        haptics.medium();
      }
      return;
    }

      if (b.laserState === 'fire') {
        const shimmer = 0.90 + Math.sin(tMs * 0.06) * 0.16;
        let playerHit = false;
        for (let i = 0; i < beams.length; i++) {
          if (beams[i].warnSpriteMat) beams[i].warnSpriteMat.opacity = 0;
        const bm = beams[i];
        if (i < lanes.length) {
          const ln = lanes[i];
          if (ln.vx) ln.x = Math.max(ln.minX, Math.min(ln.maxX, ln.x + ln.vx * eDt));
          bm.group.visible = true;
          bm.group.position.set(ln.x, 0, bossZ);
          bm.warnMat.opacity = 0;
          if (i === 0 && this._bossLaserTex) this._bossLaserTex.offset.y = (this._bossLaserTex.offset.y - eDt * 4.2) % 1;
          bm.outerMat.color.setHex(outerHex);
          bm.outerMat.opacity = 0.52 + Math.sin(tMs * 0.045 + i) * 0.12;
          bm.coreMat.opacity = 0.88;
          bm.outerMesh.scale.set(shimmer, 1, 1);
          bm.coreMesh.scale.set(0.85 + Math.sin(tMs * 0.08 + i) * 0.12, 1, 1);
          bm.flareMat.color.setHex(outerHex);
          bm.flareMat.opacity = 0.78;
          bm.flareMesh.scale.setScalar(1.05 + Math.sin(tMs * 0.07) * 0.22);
          if (Math.random() < 0.45) {
            this.vfx.spawnSparks(ln.x, 0.42, this.pz - Math.random() * 14, outerHex, 1);
          }
          if (Math.abs(this.px - ln.x) < (ln.halfW || 0.85) && this.pz > b.z) playerHit = true;
        } else {
          bm.group.visible = false;
        }
      }
      audio.pulseLaserBeam?.(0.55, 160, isCryoBoss ? 1.12 : 0.92);

      if (playerHit && b.laserDmgCd <= 0) {
        b.laserDmgCd = 0.36;
        const lScale = this.runMode === 'raid'
          ? (1.20 + Math.max(0, (RAID_BOSS_MAP.get(b.cfg?.id)?.tier || 1) - 1) * 0.42)
          : (1 + Math.min((this.chapterCfg?.chapter || 1) - 1, 13) * 0.34 + Math.max(0, (this.chapterCfg?.chapter || 1) - 14) * 0.22);
        this._takePlayerDamage(Math.round((b.enraged ? 32 : 24) * lScale));
      }

      if (b.laserTimer <= 0) {
        if (b.laserPattern === 'alternating_lanes' && b.laserSubPhase === 0) {
          b.laserSubPhase = 1;
          b.laserState = 'warn';
          b.laserTimer = 0.78;
          b.laserLanes = [
            { x: -1.05, vx: 0, minX: -1.05, maxX: -1.05, halfW: 0.78 },
            { x:  2.95, vx: 0, minX:  2.95, maxX:  2.95, halfW: 0.78 }
          ];
          for (const ln of b.laserLanes) {
            this.vfx.spawnTelegraphLine?.(ln.x, bossZ, this.pz + 6, warnHex, b.laserTimer, 0.72);
          }
          audio.playTelegraphCharge?.(isCryoBoss ? 'cryo' : 'laser');
        } else {
          b.laserState = 'idle';
          b.laserTimer = b.enraged ? 2.2 : 3.2;
          this._clearAaaBossLasers();
        }
      }
    }
  }

  _takePlayerDamage(raw, bypassHalfResist = false) {
    if (this.invulnTimer <= 0 && this.hitIframes <= 0 && this.activeSynergies?.hasJuggernautPulse && this.juggernautPulseCd <= 0 && this.hp > 0) {
      this.juggernautPulseCd = 6;
      const rad = 4.6;
      for (const p of this.vfx.projectiles) {
        if (p.active && !p.friendly && Math.hypot(p.x - this.px, p.z - this.pz) <= rad) {
          p.active = false;
          p.mesh.visible = false;
        }
      }
      for (const e of this.enemies) {
        if (e.active && e.typeKey === 'mine' && Math.hypot(e.x - this.px, e.z - this.pz) <= rad) {
          e.hp = 0;
          this._killEnemy(e, false);
        }
      }
      this.vfx.spawnImpactRing(this.px, 0.8, this.pz, 0xa855f7, 3.2);
      const isAr = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
      this._addFloat3D(this.px, 2.35, this.pz, isAr ? '\ud83d\udee1 \u0646\u0628\u0636\u0629 \u0627\u0644\u0645\u062f\u0631\u0651\u0639\u0629!' : '\ud83d\udee1 JUGGERNAUT PULSE!', '#c084fc', false);
    }
    if (this.invulnTimer > 0 || this.hitIframes > 0) return;
    this.hitIframes = 0.24;
    if (this.empDomeTimer > 0) raw *= 0.25;
    const baseResist = this.loadout?.armor?.stats?.hazardResist || 0;
    const resist = bypassHalfResist ? (baseResist * 0.5) : baseResist;
    let dmg = Math.max(1, raw * (1 - resist));
    if (this.openingShield > 0) {
      const abs = Math.min(this.openingShield, dmg);
      this.openingShield -= abs;
      dmg -= abs;
    }
    if (dmg > 0) { this.hp = Math.max(0, this.hp - dmg); this.damageTaken += dmg; }
    this._maxAllowedHp = Math.min(this._maxAllowedHp ?? this.maxHp, this.hp);
    this._maxAllowedOpeningShield = Math.min(this._maxAllowedOpeningShield ?? this.openingShield, this.openingShield);
    // v3.8.0: 6 Active Reactive Shield Systems!
    const ap = this.armorProfile;
    const isArSh = document.documentElement.lang !== 'en';
    if (ap && this.hp > 0) {
      if (ap.kind === 'reactive_pulse' && this.shieldSkillCd <= 0) {
        this.shieldSkillCd = (ap.cd || 6.0) * (this.chipBuffs?.shieldCdMult || 1.0);
        const rad = ap.rad || 4.0;
        for (const ep of this.vfx.projectiles) {
          if (ep.active && !ep.friendly && Math.hypot(ep.x - this.px, ep.z - this.pz) <= rad) {
            ep.active = false; ep.mesh.visible = false;
          }
        }
        for (const en of this.enemies) {
          if (en.active && !en.civilian && !en.rescue && Math.hypot(en.x - this.px, en.z - this.pz) <= rad) {
            if (en.typeKey === 'mine') { en.hp = 0; this._killEnemy(en, false); }
            else if (!en.armored) en.z -= 2.4;
          }
        }
        this.vfx.spawnImpactRing(this.px, 0.9, this.pz, parseInt((ap.col || '#38bdf8').replace('#', ''), 16), rad * 0.72);
        this._addFloat3D(this.px, 2.35, this.pz, isArSh ? '\ud83d\udee1 \u0645\u0648\u062c\u0629 \u0635\u062f\u0651!' : '\ud83d\udee1 REACTIVE PULSE!', ap.col || '#38bdf8', false);
      } else if (ap.kind === 'cryo_counter' && this.shieldSkillCd <= 0) {
        this.shieldSkillCd = ap.cd || 4.5;
        const rad = ap.rad || 5.8;
        this.vfx.spawnImpactRing(this.px, 0.9, this.pz, 0x67e8f9, 3.0);
        this.vfx.spawnSplitShards(this.px, 1.1, this.pz - 0.6, 3, Math.max(25, this.maxHp * 0.14), 0x38bdf8, 'p3d_04_cryo_crystal', 0.50, false);
        for (const en of this.enemies) {
          if (en.active && !en.civilian && !en.rescue && Math.hypot(en.x - this.px, en.z - this.pz) <= rad) {
            en.slowTimer = Math.max(en.slowTimer || 0, 3.0);
            en.slowFactor = 0.45;
          }
        }
        this._addFloat3D(this.px, 2.35, this.pz, isArSh ? '\u2744 \u062a\u062c\u0645\u064a\u062f \u0645\u0636\u0627\u062f!' : '\u2744 CRYO COUNTER!', '#67e8f9', false);
      } else if (ap.kind === 'void_absorb') {
        if (!this.ultReady) this.ultChargeSec = Math.min(this.ultRequiredSec, this.ultChargeSec + (ap.ultGain || 1.8));
        this.nitro = Math.min(this.maxNitro, this.nitro + (ap.nitroGain || 14));
        this.vfx.spawnImpactRing(this.px, 1.0, this.pz, 0xc084fc, 1.6);
        this._addFloat3D(this.px, 2.25, this.pz, isArSh ? '\ud83c\udf00 \u0627\u0645\u062a\u0635\u0627\u0635 \u0637\u0627\u0642\u0629!' : '\ud83c\udf00 VOID ABSORB!', '#c084fc', false);
      }
    }
    if (this.hp <= 0 && ap?.kind === 'immortal_aegis' && !this.immortalAegisUsed) {
      this.immortalAegisUsed = true;
      this.hp = 1;
      this.invulnTimer = 2.8;
      for (const ep of this.vfx.projectiles) if (ep.active && !ep.friendly) { ep.active = false; ep.mesh.visible = false; }
      this.vfx.spawnExplosion(this.px, 1.2, this.pz, 0xfacc15, true);
      this.vfx.spawnImpactRing(this.px, 1.0, this.pz, 0xfef08a, 4.2);
      audio.playUpgrade();
      haptics.success();
      this._addFloat3D(this.px, 2.55, this.pz, isArSh ? '\u2728 \u0646\u062c\u0627\u0629 \u0627\u0644\u062f\u0631\u0639 \u0627\u0644\u062e\u0627\u0644\u062f!' : '\u2728 IMMORTAL AEGIS SAVE!', '#fef08a', false);
      return;
    }
    this.shieldFlashMs = 220;
    audio.playShieldImpact();
    haptics.medium();
    this._decayGrazeOnHit();
    this.recoilZ = Math.min(0.65, (this.recoilZ || 0) + 0.32);
    this._triggerDirectionalShake(185, (Math.random() - 0.5) * 1.4, 0.85, 1.15);
    if (this.hp <= 0) this._handlePlayerDeath();
  }

  _triggerElementalSet4Proc(hx, hy, hz, baseDmg = 60) {
    const pSet = this.elementalSets?.stats?.procSet;
    if (!pSet || this.introTimer > 0) return;
    this._setHitCounter = (this._setHitCounter || 0) + 1;
    if (this._setHitCounter < (pSet.procHits || 8)) return;
    this._setHitCounter = 0;

    const isAr = document.documentElement.lang !== 'en';
    const _nowSet = performance.now();
    const _showSetFloat = (_nowSet - (this._lastSetFloatAt || 0)) >= 10000;
    const _emitSetFloat = (fx, fy, fz, ftxt, fcol) => { if (_showSetFloat) { this._lastSetFloatAt = _nowSet; this._addFloat3D(fx, fy, fz, ftxt, fcol, false); } };
    const procDmg = Math.max(45, Math.round(baseDmg * 1.85));
    const colHex = parseInt(String(pSet.color || '#facc15').replace('#', ''), 16);

    if (pSet.id === 'volt') {
      this.vfx.spawnLightningArc(hx, hz - 18, hx, hz + 2, 0x22d3ee, 2.6, 0.36);
      this.vfx.spawnLightningArc(hx, hz - 18, hx, hz + 2, 0xffffff, 1.1, 0.30);
      this.vfx.spawnImpactRing(hx, hy, hz, 0x22d3ee, 2.8);
      this._triggerChainLightning(hx, hz, null, procDmg, 3, 0x22d3ee);
      if (this.boss?.active) this._damageBossSplash(procDmg * 0.75, 0x22d3ee);
      _emitSetFloat(hx, 2.5, hz, isAr ? '\u26a1 \u0635\u0627\u0639\u0642\u0629 \u0627\u0644\u0637\u0642\u0645 4/4!' : '\u26a1 VOLT 4/4 THUNDER!', '#22d3ee');
    } else if (pSet.id === 'fire') {
      this.vfx.spawnExplosion(hx, hy, hz, 0xf97316, true);
      this.vfx.spawnImpactRing(hx, hy, hz, 0xf97316, 3.4);
      for (const oe of this.enemies) {
        if (!oe.active || oe.civilian || oe.rescue) continue;
        if (Math.hypot(oe.x - hx, oe.z - hz) <= 5.5) {
          oe.hp -= procDmg;
          oe.burnTimer = 3.2; oe.burnDps = Math.max(oe.burnDps || 0, procDmg * 0.45);
          if (oe.hp <= 0) this._killEnemy(oe, false);
        }
      }
      if (this.boss?.active) this._damageBossSplash(procDmg * 0.72, 0xf97316);
      _emitSetFloat(hx, 2.5, hz, isAr ? '\ud83d\udd25 \u062c\u062d\u064a\u0645 \u0627\u0644\u0637\u0642\u0645 4/4!' : '\ud83d\udd25 FIRE 4/4 NOVA!', '#f97316');
    } else if (pSet.id === 'cryo') {
      this.vfx.spawnImpactRing(hx, hy, hz, 0x38bdf8, 3.4);
      this.vfx.spawnSplitShards(hx, hy, hz, 4, Math.round(procDmg * 0.45), 0x38bdf8, 'proj_02_cryo_comet', 0.45, false);
      for (const oe of this.enemies) {
        if (!oe.active || oe.civilian || oe.rescue) continue;
        if (Math.hypot(oe.x - hx, oe.z - hz) <= 6.0) {
          oe.slowTimer = 3.2; oe.slowFactor = 0.45; oe.hp -= Math.round(procDmg * 0.65);
          if (oe.hp <= 0) this._killEnemy(oe, false);
        }
      }
      _emitSetFloat(hx, 2.5, hz, isAr ? '\u2744 \u0635\u0642\u064a\u0639 \u0627\u0644\u0637\u0642\u0645 4/4!' : '\u2744 CRYO 4/4 NOVA!', '#38bdf8');
    } else if (pSet.id === 'void') {
      this.vfx.spawnImpactRing(hx, hy, hz, 0xc084fc, 3.6);
      for (const ep of this.vfx.projectiles) {
        if (ep.active && !ep.friendly && Math.hypot(ep.x - hx, ep.z - hz) <= 6.2) { ep.active = false; ep.mesh.visible = false; }
      }
      for (const oe of this.enemies) {
        if (!oe.active || oe.civilian || oe.rescue) continue;
        if (Math.hypot(oe.x - hx, oe.z - hz) <= 6.2) {
          oe.x += (hx - oe.x) * 0.55; oe.hp -= procDmg;
          if (oe.hp <= 0) this._killEnemy(oe, false);
        }
      }
      _emitSetFloat(hx, 2.5, hz, isAr ? '\ud83c\udf00 \u062c\u0627\u0630\u0628\u064a\u0629 \u0627\u0644\u0637\u0642\u0645 4/4!' : '\ud83c\udf00 VOID 4/4 CRUSH!', '#c084fc');
    } else {
      // Omega 4/4 Surge
      this.nitro = Math.min(this.maxNitro, this.nitro + 8);
      this.vfx.spawnImpactRing(this.px, 1.0, this.pz, colHex, 3.2);
      if (this.boss?.active) this._damageBossSplash(procDmg * 0.72, colHex);
      else {
        for (const oe of this.enemies) {
          if (!oe.active || oe.civilian || oe.rescue) continue;
          if (Math.hypot(oe.x - hx, oe.z - hz) <= 5.5) {
            oe.hp -= procDmg;
            if (oe.hp <= 0) this._killEnemy(oe, false);
          }
        }
      }
      const setLblAr = pSet?.nameAr ? `\ud83d\udc51 ${pSet.nameAr} 4/4 (+8 \u062a\u0648\u0631\u0628\u0648)` : '\ud83d\udc51 \u062a\u0639\u0632\u064a\u0632 \u0627\u0644\u0637\u0642\u0645 4/4 (+8 \u062a\u0648\u0631\u0628\u0648)';
      const setLblEn = pSet?.nameEn ? `\ud83d\udc51 ${pSet.nameEn} 4/4 (+8 NITRO)` : '\ud83d\udc51 SET 4/4 SURGE (+8 NITRO)';
      _emitSetFloat(this.px, 2.45, this.pz, isAr ? setLblAr : setLblEn, '#facc15');
    }
    audio.playCombo(7);
  }

  _handleCollisions() {
    const bossArmorMult = (this.loadout?.commander?.passive?.bossArmorDmgMult || 1.0) + (this.chipBuffs?.bossArmorBonus || 0);

    // A. Live Volumetric Flamethrower Puff Collisions!
    for (const fl of this.vfx._flamesPool) {
      if (!fl.active) continue;
      const r = fl.mesh.scale.x * 0.58;
      for (const e of this.enemies) {
        if (!e.active || e.civilian || e.rescue || fl.hitIds.has(e)) continue;
        if (Math.abs(fl.x - e.x) < e.rx + r && Math.abs(fl.z - e.z) < e.rz + r) {
          fl.hitIds.add(e);
          const dmg = e.armored ? fl.damage * bossArmorMult : fl.damage;
          e.hp -= dmg;
          e.burnTimer = 2.6;
          e.burnDps = Math.max(e.burnDps || 0, fl.damage * 1.4);
          this._addDamageNumber(e.x, e.airborne ? 3.1 : 1.1, e.z, dmg, 'burn');
          if (e.hp <= 0) this._killEnemy(e);
        }
      }
      if (this.boss?.active && !fl.hitIds.has('boss')) {
        const b = this.boss;
        if (Math.abs(fl.x - b.x) < 2.8 + r && Math.abs(fl.z - b.z) < 2.5 + r) {
          fl.hitIds.add('boss');
          const hitPart = b.leftTurret.alive && fl.x < b.x - 0.5 ? 'leftTurret' : (b.rightTurret.alive && fl.x > b.x + 0.5 ? 'rightTurret' : 'core');
          const rawD = fl.damage * bossArmorMult;
          if (hitPart === 'core') {
            const dealt = rawD * (b.core.shieldActive ? 0.35 : 1.0);
            b.core.hp -= dealt;
            this._addDamageNumber(fl.x, 2.2, fl.z, dealt, b.core.shieldActive ? 'shield' : 'burn');
          } else {
            b[hitPart].hp -= rawD;
            this._addDamageNumber(fl.x, 2.0, fl.z, rawD, 'burn');
            if (b[hitPart].hp <= 0) this._destroyBossTurret(b, hitPart);
          }
          this._syncBossTotalHp(b);
          if (!b.enraged && b.core.hp <= b.core.maxHp * 0.30) this._triggerBossEnrage(b);
          if (b.core.hp <= 0) { this._killBoss(); return; }
        }
      }
    }

    // B. Friendly & Enemy Projectile Collisions
    for (const p of this.vfx.projectiles) {
      if (!p.active) continue;
      if (p.friendly) {
        const isOvercharge = p.kind === 'overcharge';
        const isCrit = !isOvercharge && Math.random() < (p.critChance || 0.08);
        const critMult = isCrit ? (1.75 + (this.chipBuffs?.critMultBonus || 0)) : 1.0;

        // Multi-Part Boss Hit
        if (this.boss?.active && !(this.boss.introTimer > 0)) {
          const b = this.boss;
          const padX = isOvercharge ? (0.48 + (p.chargeRatio || 0.5) * 1.15) : (p.extraRx || 0);
          const ltX = b.x + (b.rig.leftTurret ? b.rig.leftTurret.position.x : b.leftTurret.xOff);
          const ltZ = b.z + (b.rig.leftTurret ? b.rig.leftTurret.position.z : b.leftTurret.zOff);
          const rtX = b.x + (b.rig.rightTurret ? b.rig.rightTurret.position.x : b.rightTurret.xOff);
          const rtZ = b.z + (b.rig.rightTurret ? b.rig.rightTurret.position.z : b.rightTurret.zOff);

          let hitPart = null;
          if (b.leftTurret.alive && Math.abs(p.x - ltX) < 1.68 + padX && Math.abs(p.z - ltZ) < 1.95) hitPart = 'leftTurret';
        else if (b.rightTurret.alive && Math.abs(p.x - rtX) < 1.68 + padX && Math.abs(p.z - rtZ) < 1.95) hitPart = 'rightTurret';
          else if (Math.abs(p.x - b.x) < 2.65 + padX && Math.abs(p.z - b.z) < 2.35) hitPart = 'core';

          if (hitPart) {
            const hitKey = `boss_${hitPart}`;
            if ((isOvercharge || p.pierce > 1) && p.hitIds?.has(hitKey)) continue;
            if (isOvercharge || p.pierce > 1) p.hitIds?.add(hitKey);
            if (!isOvercharge) {
              if (p.pierce <= 1) { p.active = false; p.mesh.visible = false; }
              else p.pierce -= 1;
            }

            const rawDmg = p.damage * bossArmorMult * (p.armorBreak || 1.0) * critMult;
            if ((b.hitFlashCd || 0) <= 0) {
              b.hitFlashTimer = 0.045;
              b.hitFlashCd = 0.24;
              b.rig.setHitFlash?.(true);
            }
            const srcK = isOvercharge ? 'special' : (p.kind === 'side' ? 'side' : (p.kind === 'drone' ? 'drone' : 'primary'));
            if (hitPart === 'leftTurret' || hitPart === 'rightTurret') {
              const isSiegeShot = Boolean(p.isSiege); const siegeHits = isSiegeShot ? Math.max(2, p.siegeMultiHit || 3) : 1; const cappedT = isSiegeShot ? (this._capBossHit(b[hitPart].maxHp, rawDmg / siegeHits) * siegeHits) : this._capBossHit(b[hitPart].maxHp, rawDmg);
              b[hitPart].hp -= cappedT;
              this._recordDmg(srcK, cappedT);
              this._addDamageNumber(p.x, 2.0, p.z, cappedT, isOvercharge ? 'mega' : (isCrit ? 'crit' : 'normal'));
              this.vfx.spawnSparks(p.x, 1.85, p.z, isOvercharge ? 0x38bdf8 : p.colorHex, isOvercharge ? 7 : 3);
              this.vfx.spawnImpactRing(p.x, 1.85, p.z, isOvercharge ? 0xfacc15 : p.colorHex, isOvercharge ? 1.8 : 0.92);
              if (b[hitPart].hp <= 0) this._destroyBossTurret(b, hitPart);
              else /* v530_elem_hit */ audio.playHit(false, (typeof p !== 'undefined' && p ? (p.spriteKey || p.weaponId || (p.kind === 'side' ? this.loadout?.side?.vfxFamily : (p.kind === 'drone' ? this.loadout?.drone?.vfxFamily : (getWeaponProfile(this.loadout?.primary)?.fam || this.loadout?.primary?.vfxFamily || 'ballistic')))) : (getWeaponProfile(this.loadout?.primary)?.fam || this.loadout?.primary?.vfxFamily || 'ballistic')), { weaponId: (typeof p !== 'undefined' && p?.weaponId) || this.loadout?.primary?.id, boss: Boolean(false), slot: (typeof p !== 'undefined' && p?.kind) || 'primary' });
            } else {
              const coreMult = b.core.shieldActive ? 0.35 : 1.0;
              const isSiegeCore = Boolean(p.isSiege); const sCoreHits = isSiegeCore ? Math.max(2, p.siegeMultiHit || 3) : 1; const dealt = isSiegeCore ? (this._capBossHit(b.core.maxHp, (rawDmg * coreMult) / sCoreHits) * sCoreHits) : this._capBossHit(b.core.maxHp, rawDmg * coreMult);
              b.core.hp -= dealt;
              this._recordDmg(srcK, dealt);
              if (b.core.shieldActive) {
                this._addDamageNumber(p.x, 2.3, p.z, dealt, 'shield');
                this.vfx.spawnSparks(p.x, 2.2, p.z, 0x38bdf8, 4);
                audio.playRicochet();
                if (b.shieldHintCd <= 0 && !(b.introTimer > 0) && !(b.specialBannerTimer > 0)) {
                b.shieldHintCd = 9.0;
                this._addFloat3D(b.x, 3.2, b.z, t('floatBreakTurrets'), '#38bdf8', false);
              }
              } else {
                this._addDamageNumber(p.x, 2.3, p.z, dealt, isOvercharge ? 'mega' : (isCrit ? 'crit' : 'normal'));
                this.vfx.spawnSparks(p.x, 2.1, p.z, isOvercharge ? 0xfacc15 : p.colorHex, isOvercharge ? 8 : 4);
                this.vfx.spawnImpactRing(p.x, 2.1, p.z, isOvercharge ? 0xfacc15 : p.colorHex, isOvercharge ? 1.9 : 0.96);
                /* v530_elem_hit */ audio.playHit(false, (typeof p !== 'undefined' && p ? (p.spriteKey || p.weaponId || (p.kind === 'side' ? this.loadout?.side?.vfxFamily : (p.kind === 'drone' ? this.loadout?.drone?.vfxFamily : (getWeaponProfile(this.loadout?.primary)?.fam || this.loadout?.primary?.vfxFamily || 'ballistic')))) : (getWeaponProfile(this.loadout?.primary)?.fam || this.loadout?.primary?.vfxFamily || 'ballistic')), { weaponId: (typeof p !== 'undefined' && p?.weaponId) || this.loadout?.primary?.id, boss: Boolean(false), slot: (typeof p !== 'undefined' && p?.kind) || 'primary' });
              }
            }

            if (p.split > 0 && !p.isShard) {
              this.vfx.spawnSplitShards(p.x, 1.6, p.z, p.split, p.damage * 0.42, p.colorHex, p.spriteKey, p.slow, p.acid);
            }
            if (this.isPrologue && !this.ultReady) b.core.hp = Math.max(b.core.maxHp * 0.35, b.core.hp);
            this._syncBossTotalHp(b);
            if (!b.enraged && b.core.hp <= b.core.maxHp * 0.30) this._triggerBossEnrage(b);
            if (b.core.hp <= 0) { this._killBoss(); return; }
            if (!isOvercharge) continue;
          }
        }

        // Enemies Hit (with Full Elemental Perks, Splash, Split, Chain Lightning, Pull & Knockback!)
        for (const e of this.enemies) {
          if (!e.active) continue; if (e.z < -74) continue;
          const ocCr = p.chargeRatio || 0.5;
        const hitRx = e.rx + (isOvercharge ? (0.48 + ocCr * 1.15) : 0.35 + (p.extraRx || 0));
        const hitRz = e.rz + (isOvercharge ? (0.55 + ocCr * 1.10) : 0.55);
          const prevZ = p.prevZ ?? p.z;
          const prevX = p.prevX ?? p.x;
          const zMin = Math.min(p.z, prevZ) - hitRz;
          const zMax = Math.max(p.z, prevZ) + hitRz;
          if (e.z < zMin || e.z > zMax) continue;
          const dzStep = p.z - prevZ;
          const segT = Math.abs(dzStep) > 0.001 ? Math.max(0, Math.min(1, (e.z - prevZ) / dzStep)) : 1;
          const xAtE = prevX + (p.x - prevX) * segT;
          if (Math.abs(xAtE - e.x) < hitRx) {
            if (e.rescue) continue;
            if (e.civilian) {
              if (!isOvercharge) {
                p.active = false; p.mesh.visible = false;
                this.vfx.spawnSparks(p.x, 0.9, p.z, 0x94a3b8, 3);
                audio.playRicochet();
                break;
              }
              continue;
            }
            if (isOvercharge || p.pierce > 1) {
              if (p.hitIds?.has(e)) continue;
              p.hitIds?.add(e);
            }
            if (!isOvercharge) {
              if (p.pierce <= 1) { p.active = false; p.mesh.visible = false; }
              else p.pierce -= 1;
            }

            let carrierShieldMult = 1.0;
            if (!e.shieldAura && !e.civilian && !e.rescue) {
              for (const sc of this.enemies) {
                if (sc.active && sc.shieldAura && Math.hypot(sc.x - e.x, sc.z - e.z) < 7.8) {
                  carrierShieldMult = 0.50;
                  break;
                }
              }
            }
            const acidMult = e.acidTimer > 0 ? (1 + Math.min(5, e.acidStacks || 2) * 0.08) : 1.0;
            const dmg = (e.armored ? p.damage * bossArmorMult * (p.armorBreak || 1.0) : p.damage) * critMult * acidMult * carrierShieldMult;
            e.hp -= dmg;
          const eSrcK = isOvercharge ? 'special' : (p.kind === 'side' ? 'side' : (p.kind === 'drone' ? 'drone' : 'primary'));
          this._recordDmg(eSrcK, dmg);
            e.hitFlashTimer = 0.05;
            e.rig.setHitFlash?.(true);

            const hitY = e.airborne ? 3.1 : 0.95;
            const numKind = carrierShieldMult < 1 ? 'shield' : (isOvercharge ? 'mega' : (isCrit ? 'crit' : (p.slow > 0 ? 'cryo' : (p.acid ? 'acid' : 'normal'))));
            this._addDamageNumber(e.x, hitY + 0.3, e.z, dmg, numKind);
          if (!p.isShard && !isOvercharge) this._triggerElementalSet4Proc(e.x, hitY, e.z, dmg);
            this.vfx.spawnSparks(p.x, hitY, p.z, isOvercharge ? 0x38bdf8 : p.colorHex, isOvercharge ? 6 : 3);
            this.vfx.spawnImpactRing(p.x, hitY, p.z, isOvercharge ? 0xfacc15 : p.colorHex, isOvercharge ? 1.75 : 0.88);

            // Apply Unique Weapon Perks!
            if (p.burn) { e.burnTimer = 2.8; e.burnDps = Math.max(e.burnDps || 0, p.damage * 0.85); }
            if (p.acid) {
            e.acidTimer = 4.0;
            e.acidStacks = Math.min(5, (e.acidStacks || 0) + 1);
            e.acidDps = Math.max(e.acidDps || 0, p.damage * 0.55);
            this.vfx.spawnAsphaltGlow(e.x, e.z, 0x4ade80, 1.65, 0.75, 0.36);
          }
          if (p.slow > 0) {
            e.slowTimer = 2.8;
            e.slowFactor = Math.min(e.slowFactor || 1.0, 1 - p.slow);
            e.cryoHits = (e.cryoHits || 0) + 1;
            if (e.cryoHits >= 4 && !p.isShard) {
              e.cryoHits = 0;
              const shDmg = Math.round(dmg * 0.65);
              e.hp -= shDmg;
              this._addDamageNumber(e.x, hitY + 0.55, e.z, shDmg, 'cryo');
              this.vfx.spawnImpactRing(e.x, hitY, e.z, 0x67e8f9, 2.2);
              this.vfx.spawnSplitShards(e.x, hitY, e.z, 4, Math.max(10, p.damage * 0.42), 0x38bdf8, 'p3d_04_cryo_crystal', 0.35, false);
              const isArCr = document.documentElement.lang !== 'en';
              this._addFloat3D(e.x, 2.05, e.z, isArCr ? '\u2744 \u062a\u062d\u0637\u064a\u0645 \u0628\u0644\u0648\u0631\u064a!' : '\u2744 SHATTER!', '#67e8f9', false);
            }
          }
            if (p.knockback && !e.armored) { e.z -= 1.45; }
            if (p.pull) {
              for (const other of this.enemies) {
                if (!other.active || other.civilian || other.rescue || other === e) continue;
                if (Math.hypot(other.x - e.x, other.z - e.z) < 5.2) {
                  other.x += (e.x - other.x) * 0.38;
                }
              }
            }
            if (this.activeSynergies?.hasThermalShock && (p.chain > 0 || (p.spriteKey === 'proj_06_chain_lightning' || p.spriteKey === 'p3d_05_volt_arc')) && (e.slowTimer > 0)) {
          const tsBonus = Math.round(dmg * (1.25 - 1));
          if (tsBonus > 0) {
            e.hp -= tsBonus;
            this.vfx.spawnSparks(e.x, hitY, e.z, 0x38bdf8, 4);
          }
        }
        if (p.chain > 0 && !p.isShard) {
              this._triggerChainLightning(e.x, e.z, e, dmg, p.chain, p.colorHex);
            }
            if (p.splash > 0 && !p.isShard) {
              this.vfx.spawnExplosion(e.x, hitY, e.z, p.colorHex, false);
              for (const other of this.enemies) {
                if (!other.active || other.civilian || other.rescue || other === e) continue;
                const effSplash = isOvercharge ? (p.splash * (0.50 + (p.chargeRatio || 0.5) * 0.75)) : p.splash;
            if (Math.hypot(other.x - e.x, other.z - e.z) < effSplash) {
                  const sDmg = dmg * 0.52;
                  other.hp -= sDmg;
                  this._addDamageNumber(other.x, 1.2, other.z, sDmg, p.burn ? 'burn' : 'normal');
                  if (other.hp <= 0) this._killEnemy(other);
                }
              }
            }
            if (p.split > 0 && !p.isShard) {
              this.vfx.spawnSplitShards(e.x, hitY, e.z, p.split, p.damage * 0.42, p.colorHex, p.subSpriteKey || p.spriteKey, p.slow, p.acid);
              if (isOvercharge) p.split = 0;
            }

            if (e.hp <= 0) this._killEnemy(e);
            else /* v530_elem_hit */ audio.playHit(false, (typeof p !== 'undefined' && p ? (p.spriteKey || p.weaponId || (p.kind === 'side' ? this.loadout?.side?.vfxFamily : (p.kind === 'drone' ? this.loadout?.drone?.vfxFamily : (getWeaponProfile(this.loadout?.primary)?.fam || this.loadout?.primary?.vfxFamily || 'ballistic')))) : (getWeaponProfile(this.loadout?.primary)?.fam || this.loadout?.primary?.vfxFamily || 'ballistic')), { weaponId: (typeof p !== 'undefined' && p?.weaponId) || this.loadout?.primary?.id, boss: Boolean(false), slot: (typeof p !== 'undefined' && p?.kind) || 'primary' });
            if (!isOvercharge && p.pierce <= 1) break;
          }
        }
      } else {
        if (!p.grazed && this.introTimer <= 0 && Math.abs(p.z - this.pz) < 2.02) {
          const gDx = Math.abs(p.x - this.px);
          if (gDx >= 0.84 && gDx <= 1.56) {
            p.grazed = true;
            this._registerGraze(p.x, p.z, 1);
          }
        }
        // Fair Hitbox (-19% tighter player hurtbox for AAA Sky Force near-miss feel)
        if (Math.abs(p.x - this.px) < 0.58 && Math.abs(p.z - this.pz) < 0.88) {
          p.active = false; p.mesh.visible = false;
          if (this.armorProfile?.kind === 'magnetic_reflect' && Math.random() < (this.armorProfile.refChance || 0.25)) {
            this.vfx.spawnFriendlyBolt({ evoMajor: getEvolutionTier(this.loadout?.droneLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.droneLv || 1).subTier,
              x: p.x, y: 1.0, z: p.z - 0.6, vx: -p.vx * 0.6, vz: -58,
              damage: Math.max(45, p.damage * 2.4), colorHex: 0x38bdf8, kind: 'drone',
              spriteKey: 'p3d_05_volt_arc', scale: 1.05, homing: true
            });
            this.vfx.spawnImpactRing(p.x, 1.0, p.z, 0x38bdf8, 1.45);
            audio.playRicochet();
            const isArRf = document.documentElement.lang !== 'en';
            this._addFloat3D(this.px, 2.2, this.pz, isArRf ? '\ud83e\uddf2 \u0639\u0643\u0633 \u0637\u0627\u0642\u0629!' : '\ud83e\uddf2 REFLECTED!', '#38bdf8', false);
            continue;
          }
          this.vfx.spawnSparks(p.x, 0.9, p.z, 0x38bdf8, 5);
          this._takePlayerDamage(p.damage);
          if (!this.running || this.paused) return;
        }
      }
    }

    // Body collisions
    for (const e of this.enemies) {
      if (!e.active || e.airborne || e.rescue) continue; if (e.z < -46) continue;
      // Fair Body Hitbox (-18% tighter player hurtbox)
      if (Math.abs(e.x - this.px) < e.rx + 0.54 && Math.abs(e.z - this.pz) < e.rz + 0.94) {
        let dmg = e.dmg;
        let isCivHit = false;
        if (e.civilian) {
          isCivHit = true;
          dmg = Math.max(45, Math.round(this.maxHp * 0.35));
          this.combo = 0;
          this.comboTimer = 0;
          this._comboMaxAnnounced = 0;
          e.active = false;
          disposeDisposable(e.rig.root);
          this.entityGroup.remove(e.rig.root);
          this.vfx.spawnExplosion(e.x, 0.9, e.z, 0xef4444, true);
          this.vfx.spawnImpactRing(e.x, 0.9, e.z, 0xef4444, 2.8);
          this._triggerDirectionalShake(320, (e.x - this.px) * 0.4, 1.0, 1.75);
          haptics.heavy();
          const isArCiv = document.documentElement.lang !== 'en';
          this._addFloat3D(this.px, 2.45, this.pz - 0.5, isArCiv ? '\u26a0 \u0627\u0635\u0637\u062f\u0627\u0645 \u0645\u062f\u0646\u064a! -35% \u062f\u0631\u0639' : '\u26a0 CIVILIAN CRASH! -35% SHIELD', '#f43f5e', false);
        } else {
          if (e.typeKey === 'mine' && e.mineEffect) {
            if (e.mineEffect === 'emp') {
              this.nitro = Math.max(0, this.nitro - 24);
              this._addFloat3D(this.px, 2.2, this.pz, t('floatMineEmp'), '#c084fc', false);
            } else if (e.mineEffect === 'cryo') {
              this.nitroActive = false;
              this._addFloat3D(this.px, 2.2, this.pz, t('floatMineCryo'), '#38bdf8', false);
            } else if (e.mineEffect === 'acid') {
              this._addFloat3D(this.px, 2.2, this.pz, t('floatMineAcid'), '#4ade80', false);
            }
          }
          this._killEnemy(e);
        }
        this._takePlayerDamage(dmg + (e.mineEffect === 'acid' ? 12 : 0), isCivHit);
        if (!this.running || this.paused) return;
      }
    }
  }

  _render() {
    if (this.contextLost) return;
    if (this.postFx?.isActive()) this.postFx.render(this._lastRenderDt || 0.016);
    else this.renderer.render(this.scene, this.camera);

    // Draw crisp 2D Screen-Projected Combat Overlays (Boss Part Bars + Bullet-Time Gauge + Float Texts)
    if (this.overlayCtx) {
      const ctx = this.overlayCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      // A. Tactical Lift-Finger Bullet-Time Radial Charge Ring & Edge Focus Tint
      if (this.liftChargeActive && this.running && !this.paused) {
        const cr = Math.min(1, this.liftChargeTime / Math.max(0.5, this.overchargeSpecs?.chargeSec || 3.8));
        if (this._btGradCache) {
          ctx.save();
          ctx.globalAlpha = 0.65 + cr * 0.45;
          ctx.fillStyle = this._btGradCache;
          ctx.fillRect(0, 0, this.width, this.height);
          ctx.restore();
        }

        this._projVec.set(this.px, 1.3, this.pz).project(this.camera);
        const cx = (this._projVec.x * 0.5 + 0.5) * this.width;
        const cy = (-this._projVec.y * 0.5 + 0.5) * this.height;
        const r = 36;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.lineWidth = 6;
        ctx.stroke();

        // Converging 2D energy intake rays pulling into the charge ring!
        const tNowC = performance.now() * 0.004;
        const rayCol = cr >= 0.92 ? '#fef08a' : (cr >= 0.55 ? '#facc15' : '#38bdf8');
        ctx.strokeStyle = rayCol;
        ctx.lineWidth = 2.0;
        const rayCnt = 6 + Math.round(cr * 6);
        for (let ri = 0; ri < rayCnt; ri++) {
          const ang = (ri / rayCnt) * Math.PI * 2 + tNowC * (0.8 + cr);
          const ph = (tNowC * (0.9 + cr * 0.8) + ri * 0.17) % 1;
          const rOuter = r + 14 + (1 - ph) * (34 + cr * 26);
          const rInner = Math.max(r + 2, rOuter - (12 + cr * 12));
          ctx.globalAlpha = Math.sin(ph * Math.PI) * (0.45 + cr * 0.45);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
          ctx.lineTo(cx + Math.cos(ang) * rInner, cy + Math.sin(ang) * rInner);
          ctx.stroke();
        }
        ctx.globalAlpha = 1.0;

        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cr);
        ctx.strokeStyle = cr >= 0.85 ? '#facc15' : '#38bdf8';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.font = '900 11px Cairo, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = cr >= 0.85 ? '#facc15' : '#e0f2fe';
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 3;
        const lbl = cr >= 0.85 ? t('chargeMaxLbl') : `${Math.round(cr * 100)}%`;
        ctx.strokeText(lbl, cx, cy - r - 8);
        ctx.fillText(lbl, cx, cy - r - 8);
        ctx.restore();
      }

      // B. Multi-Part 3D Boss Independent Part HP Bars (Left Turret / Right Turret / Core)
      if (this.boss?.active && this.boss.z >= this.boss.targetZ - 4) {
        const b = this.boss;
        const drawPartBar = (wx, wy, wz, ratio, fillCol, widthPx = 44, tag = '') => {
          this._projVec.set(wx, wy, wz).project(this.camera);
          if (this._projVec.z > 1) return;
          const sx = (this._projVec.x * 0.5 + 0.5) * this.width;
          const sy = (-this._projVec.y * 0.5 + 0.5) * this.height;
          const pct = Math.max(0, Math.min(1, ratio));
          ctx.save();
          ctx.fillStyle = 'rgba(6, 10, 20, 0.84)';
          ctx.fillRect(sx - widthPx * 0.5 - 1, sy - 4, widthPx + 2, 8);
          ctx.fillStyle = fillCol;
          ctx.fillRect(sx - widthPx * 0.5, sy - 3, widthPx * pct, 6);
          if (tag) {
            ctx.font = '800 9.5px Cairo, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#f8fafc';
            ctx.strokeStyle = 'rgba(0,0,0,0.9)';
            ctx.lineWidth = 2.5;
            ctx.strokeText(tag, sx, sy - 7);
            ctx.fillText(tag, sx, sy - 7);
          }
          ctx.restore();
        };
        if (b.leftTurret.alive) {
          const lp = b.rig.leftTurret.position;
          drawPartBar(b.x + lp.x, lp.y + 1.25, b.z + lp.z, b.leftTurret.hp / b.leftTurret.maxHp, '#f59e0b', 42, 'L');
        }
        if (b.rightTurret.alive) {
          const rp = b.rig.rightTurret.position;
          drawPartBar(b.x + rp.x, rp.y + 1.25, b.z + rp.z, b.rightTurret.hp / b.rightTurret.maxHp, '#f59e0b', 42, 'R');
        }
        const cp = b.rig.coreMesh.position;
        const coreCol = b.core.shieldActive ? '#38bdf8' : (b.enraged ? '#ef4444' : '#f43f5e');
        const coreTag = b.core.shieldActive ? '🛡' : (b.enraged ? '🔥' : (document.documentElement.lang === 'en' ? 'CORE' : '\u0627\u0644\u0646\u0648\u0627\u0629'));
        drawPartBar(b.x + cp.x, cp.y + 1.45, b.z + cp.z, b.core.hp / b.core.maxHp, coreCol, 56, coreTag);
      }

      // B2. 4-Star & 5-Star Biome Elite Floating Star Badges & HP Bars
      for (const e of this.enemies) {
        if (!e.active || !(e.eliteStars >= 4) || e.z < -56 || e.z > this.pz + 4) continue;
        this._projVec.set(e.x, e.airborne ? 4.4 : 2.9, e.z).project(this.camera);
        if (this._projVec.z > 1) continue;
        const sx = (this._projVec.x * 0.5 + 0.5) * this.width;
        const sy = (-this._projVec.y * 0.5 + 0.5) * this.height;
        const is5 = e.eliteStars >= 5;
        const bw = is5 ? 64 : 48;
        const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
        ctx.save();
        ctx.fillStyle = 'rgba(6, 10, 20, 0.84)';
        ctx.fillRect(sx - bw * 0.5 - 1, sy - 4, bw + 2, 7);
        ctx.fillStyle = is5 ? '#facc15' : '#38bdf8';
        ctx.fillRect(sx - bw * 0.5, sy - 3, bw * pct, 5);
        ctx.font = is5 ? '900 10.5px Cairo, system-ui, sans-serif' : '900 9.5px Cairo, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.lineWidth = 2.5;
        const starsStr = is5 ? '\u2605\u2605\u2605\u2605\u2605' : '\u2605\u2605\u2605\u2605';
        ctx.fillStyle = is5 ? '#facc15' : '#7dd3fc';
        ctx.strokeText(starsStr, sx, sy - 7);
        ctx.fillText(starsStr, sx, sy - 7);
        ctx.restore();
      }

      // C. Ally Rescue 2-Second Circular Progress Ring on Overlay Canvas (Decision 16)
      for (const e of this.enemies) {
        if (!e.active || !e.rescue || e.rescued) continue;
        this._projVec.set(e.x, 1.4, e.z).project(this.camera);
        if (this._projVec.z > 1) continue;
        const sx = (this._projVec.x * 0.5 + 0.5) * this.width;
        const sy = (-this._projVec.y * 0.5 + 0.5) * this.height;
        const rPct = Math.max(0, Math.min(1, e.rescueProgress / 1.15));
        ctx.save();
        // Draw Emerald Rescue Tether Beam between player car and ally!
        if (rPct > 0.02) {
          this._projVec.set(this.px, 1.1, this.pz).project(this.camera);
          const px2d = (this._projVec.x * 0.5 + 0.5) * this.width;
          const py2d = (-this._projVec.y * 0.5 + 0.5) * this.height;
          ctx.beginPath();
          ctx.moveTo(px2d, py2d);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      // v6.0.2: Lift rescue ring cleanly ABOVE the ambulance (sy - 28) so the 3D ambulance is never hidden behind a circle!
      const ry = sy - 28;
      ctx.beginPath();
      ctx.arc(sx, ry, 16, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(6, 10, 20, 0.82)';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, ry, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.08, rPct));
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 4.0;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.font = '900 10px Cairo, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#86efac';
      ctx.strokeStyle = 'rgba(0,0,0,0.92)';
      ctx.lineWidth = 2.5;
      const rLbl = rPct > 0.05 ? `${Math.round(rPct * 100)}%` : t('allyRescueLbl');
      ctx.strokeText(rLbl, sx, ry - 20);
      ctx.fillText(rLbl, sx, ry - 20);
        ctx.restore();
      }

      // C2. Sniper Drone Lock Reticle & Support Drone Repair Tether Beam (v3.8.0)
      if (this.droneTargetRef?.active && this.droneRole === 'sniper') {
        const lt = this.droneTargetRef;
        this._projVec.set(lt.x, lt.airborne ? 3.0 : 1.2, lt.z).project(this.camera);
        if (this._projVec.z <= 1) {
          const sx = (this._projVec.x * 0.5 + 0.5) * this.width;
          const sy = (-this._projVec.y * 0.5 + 0.5) * this.height;
          const r = 17 + Math.sin(performance.now() * 0.015) * 2.5;
          ctx.save();
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.88)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx - r - 5, sy); ctx.lineTo(sx - r + 4, sy);
          ctx.moveTo(sx + r - 4, sy); ctx.lineTo(sx + r + 5, sy);
          ctx.moveTo(sx, sy - r - 5); ctx.lineTo(sx, sy - r + 4);
          ctx.moveTo(sx, sy + r - 4); ctx.lineTo(sx, sy + r + 5);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (this.droneRepairBeamTimer > 0 && this.playerRig?.droneGroup) {
        const dp = this.playerRig.droneGroup.position;
        this._projVec.set(this.px + dp.x, dp.y, this.pz + dp.z).project(this.camera);
        const dx2 = (this._projVec.x * 0.5 + 0.5) * this.width;
        const dy2 = (-this._projVec.y * 0.5 + 0.5) * this.height;
        this._projVec.set(this.px, 1.0, this.pz).project(this.camera);
        const px2 = (this._projVec.x * 0.5 + 0.5) * this.width;
        const py2 = (-this._projVec.y * 0.5 + 0.5) * this.height;
        ctx.save();
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.88)';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(dx2, dy2);
        ctx.lineTo(px2, py2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // D. Crisp Floating Damage Numbers (Normal / Crit / Elemental DoT / Shielded / Mega!)
      if (this.damageNums.length > 0) {
        ctx.textAlign = 'center';
        if (!(this.boss?.active && this.boss.introTimer > 0) && (this._bossDmgMuteTimer || 0) <= 0) for (const d of this.damageNums) {
          this._projVec.set(d.x, d.y, d.z).project(this.camera);
          if (this._projVec.z > 1) continue;
          let sx = (this._projVec.x * 0.5 + 0.5) * this.width;
          let sy = Math.max(96, (-this._projVec.y * 0.5 + 0.5) * this.height);
          sy = Math.max(this.boss?.active ? 214 : 152, Math.min(this.height - 135, sy));
          if (this.boss?.active && Math.abs(sx - this.width * 0.5) < 56) sx += (sx >= this.width * 0.5 ? 58 : -58);
          if (this._lastFloatScreenPts?.length && this._lastFloatScreenPts.some((pt) => Math.abs(pt.x - sx) < 130 && Math.abs(pt.y - sy) < 36)) sy += 38;
          const lifeRatio = Math.max(0, d.life / d.maxLife);
          const popScale = lifeRatio > 0.78 ? (1 + (lifeRatio - 0.78) * 1.4) : 1.0;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(popScale, popScale);
          ctx.globalAlpha = Math.min(1, lifeRatio * 2.1);
          ctx.font = `900 ${d.size}px Cairo, system-ui, sans-serif`;
          ctx.direction = 'ltr';
          const txt = `${d.prefix}${d.val.toLocaleString('en-US')}${d.suffix}`;
          ctx.strokeStyle = 'rgba(4, 7, 16, 0.92)';
          ctx.lineWidth = d.size >= 17 ? 4 : 3;
          ctx.strokeText(txt, 0, 0);
          ctx.fillStyle = d.color;
          ctx.fillText(txt, 0, 0);
          ctx.restore();
        }
      }

      if (this.floatingTexts.length > 0) {
        ctx.font = '900 15.5px Cairo, system-ui, sans-serif';
        ctx.textAlign = 'center';
        const usedScreenPts = [];
      this._lastFloatScreenPts = usedScreenPts;
        for (const ft of this.floatingTexts) {
          this._projVec.set(ft.x, ft.y, ft.z).project(this.camera);
          // v4.8.1: True 2D anti-overlap (pushes DOWN when near top dialog safe zone, never stacks on ceiling!)
          const topSafe = this.boss?.active ? 208 : 168;
          const botSafe = Math.max(topSafe + 80, this.height - 140);
          const sx = Math.max(66, Math.min(this.width - 66, (this._projVec.x * 0.5 + 0.5) * this.width));
          let sy = Math.max(topSafe, Math.min(botSafe, (-this._projVec.y * 0.5 + 0.5) * this.height));
          let pushDir = sy <= topSafe + 42 ? 1 : -1;
          for (let tries = 0; tries < 8; tries++) {
            const clash = usedScreenPts.some((pt) => Math.abs(pt.x - sx) < 260 && Math.abs(pt.y - sy) < 38);
            if (!clash) break;
            sy += pushDir * 38;
            if (sy < topSafe) { sy = topSafe; pushDir = 1; }
            else if (sy > botSafe) { sy = botSafe; pushDir = -1; }
          }
          usedScreenPts.push({ x: sx, y: sy });
          ctx.save();
          ctx.direction = ft.forceLtr ? 'ltr' : document.documentElement.dir || 'rtl';
          ctx.globalAlpha = Math.min(1, ft.life * 2.2);
          ctx.strokeStyle = 'rgba(0,0,0,0.88)';
          ctx.lineWidth = 3.5;
          const maxW = Math.max(120, this.width - 26);
          const halfTxt = Math.min(maxW * 0.5, (ctx.measureText(ft.text).width || 80) * 0.5);
          const safeSx = Math.max(halfTxt + 12, Math.min(this.width - halfTxt - 12, sx));
          ctx.strokeText(ft.text, safeSx, sy, maxW);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, safeSx, sy, maxW);
          ctx.restore();
        }
      }

      // E. Unique Boss Entrance Cinematic Banner (Clear mid-road zone, ABOVE floating texts!)
      if (this.boss?.active && this.boss.introTimer > 0) {
        const b = this.boss;
        const isAr = document.documentElement.lang !== 'en';
        const fade = Math.min(1, b.introTimer * 2.6, ((b.introDur || 2.35) - b.introTimer) * 4.5 + 0.15);
        const cx = this.width * 0.5;
        const cy = 124;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(0.92, fade));
        const bw = Math.min(this.width - 40, 278);
        const bh = 42;
        ctx.fillStyle = 'rgba(6, 11, 24, 0.78)';
        ctx.strokeStyle = b.introCol || '#facc15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 11) : ctx.rect(cx - bw * 0.5, cy - bh * 0.5, bw, bh);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.direction = isAr ? 'rtl' : 'ltr';
        ctx.font = '900 10.5px Cairo, system-ui, sans-serif';
        ctx.fillStyle = b.introCol || '#facc15';
        ctx.fillText(isAr ? (b.introTagAr || '') : (b.introTagEn || ''), cx, cy - 4);
        ctx.font = '900 13.5px Cairo, system-ui, sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(localizeName(b.cfg), cx, cy + 13);
        ctx.restore();
      }

      // E2. Boss 50% HP Signature Special Attack Banner (Clear mid-road zone, zero overlap!)
      if (this.boss?.active && this.boss.specialBannerTimer > 0) {
        const b = this.boss;
        const cpB = b.combatProf || {};
        const isAr = document.documentElement.lang !== 'en';
        const fade = Math.min(1, b.specialBannerTimer * 2.2);
        const cx = this.width * 0.5;
        const cy = 124;
        const colCss = '#' + (cpB.projCol || 0xfacc15).toString(16).padStart(6, '0');
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(0.92, fade));
        const bw = Math.min(this.width - 40, 282);
        const bh = 42;
        ctx.fillStyle = 'rgba(12, 6, 20, 0.80)';
        ctx.strokeStyle = colCss;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 11) : ctx.rect(cx - bw * 0.5, cy - bh * 0.5, bw, bh);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.direction = isAr ? 'rtl' : 'ltr';
        ctx.font = '900 10px Cairo, system-ui, sans-serif';
        ctx.fillStyle = '#fef08a';
        ctx.fillText(isAr ? '\u26a0 \u0636\u0631\u0628\u0629 \u0627\u0644\u0632\u0639\u064a\u0645 \u0627\u0644\u062e\u0627\u0635\u0629 (50%)' : '\u26a0 BOSS SPECIAL (50% HP)', cx, cy - 4);
        ctx.font = '900 13px Cairo, system-ui, sans-serif';
        ctx.fillStyle = colCss;
        ctx.fillText(isAr ? (cpB.specAr || '') : (cpB.specEn || ''), cx, cy + 13);
        ctx.restore();
      }

      // E2.4. v4.8.3 P2 Rare Magnet Active Countdown Arc beside Player Car!
      if (this.magnetTimer > 0 && this.playerRig?.root) {
        this._projVec.set(this.px - 1.65, 1.55, this.pz).project(this.camera);
        if (this._projVec.z <= 1) {
          const mx = Math.max(30, Math.min(this.width - 30, (this._projVec.x * 0.5 + 0.5) * this.width));
          const my = Math.max(120, Math.min(this.height - 120, (-this._projVec.y * 0.5 + 0.5) * this.height));
          const mp = Math.max(0, Math.min(1, this.magnetTimer / 7.5));
          ctx.save();
          ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(24, 12, 46, 0.78)'; ctx.fill();
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)'; ctx.lineWidth = 3.5; ctx.stroke();
          ctx.beginPath(); ctx.arc(mx, my, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * mp);
          ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
          ctx.font = '900 10px Cairo, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = '#f3e8ff'; ctx.fillText(this.magnetTimer.toFixed(1) + 's', mx, my + 0.5);
          ctx.restore();
        }
      }

      // E2.5. v4.8.2 P2 Cosmic Warp Flash (masks 3-frame biome swap smoothly!)
      if (this._warpFlashTimer > 0) {
        const wf = Math.sin(Math.min(1, this._warpFlashTimer / 0.52) * Math.PI);
        ctx.save();
        const wg = ctx.createRadialGradient(this.width * 0.5, this.height * 0.44, 18, this.width * 0.5, this.height * 0.44, Math.max(this.width, this.height) * 0.72);
        wg.addColorStop(0, `rgba(224, 242, 254, ${(wf * 0.55).toFixed(3)})`);
        wg.addColorStop(0.55, `rgba(56, 189, 248, ${(wf * 0.34).toFixed(3)})`);
        wg.addColorStop(1, 'rgba(6, 14, 34, 0)');
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, this.width, this.height);
        ctx.restore();
      }

      // E3. 500m Endless Biome Transition Corridor Countdown Ribbon
      if ((this.runMode === 'endless' || this.runMode === 'skill_league') && this.endlessTransitionRemain > 0) {
        const isAr = document.documentElement.lang !== 'en';
        const remM = Math.ceil(this.endlessTransitionRemain);
        const cx = this.width * 0.5;
        const cy = 122;
        const bw = Math.min(this.width - 36, 286);
        const bh = 38;
        ctx.save();
        ctx.fillStyle = 'rgba(6, 14, 34, 0.82)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 11) : ctx.rect(cx - bw * 0.5, cy - bh * 0.5, bw, bh);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.direction = isAr ? 'rtl' : 'ltr';
        ctx.font = '900 12.5px Cairo, system-ui, sans-serif';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(isAr ? ('\u26a1 \u0645\u0645\u0631 \u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0644\u0644\u0628\u064a\u0626\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629: ' + remM + 'm') : ('\u26a1 BIOME WARP CORRIDOR: ' + remM + 'm'), cx, cy + 5);
        ctx.restore();
      }

      // F. 3-Second Victory Celebration Banner
      if (this.victoryCelebTimer > 0) {
        const isAr = document.documentElement.lang !== 'en';
        const prog = 1 - (this.victoryCelebTimer / 3);
        const pop = prog < 0.16 ? (0.75 + (prog / 0.16) * 0.30) : 1.0;
        const cx = this.width * 0.5;
        const cy = this.height * 0.30;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pop, pop);
        ctx.textAlign = 'center';
        ctx.direction = isAr ? 'rtl' : 'ltr';
        ctx.font = '900 32px Cairo, system-ui, sans-serif';
        ctx.strokeStyle = 'rgba(6, 10, 20, 0.92)';
        ctx.lineWidth = 6;
        const vTitle = isAr ? '\ud83c\udfc6 \u0627\u0646\u062a\u0635\u0627\u0631 \u0633\u0627\u062d\u0642!' : '\ud83c\udfc6 STAGE CLEAR!';
        ctx.strokeText(vTitle, 0, 0);
        ctx.fillStyle = '#facc15';
        ctx.fillText(vTitle, 0, 0);
        ctx.font = '800 14px Cairo, system-ui, sans-serif';
        const vSub = isAr ? '\u062c\u0627\u0631\u064a \u0627\u062d\u062a\u0633\u0627\u0628 \u0627\u0644\u0646\u062c\u0648\u0645 \u0648\u0627\u0644\u063a\u0646\u0627\u0626\u0645...' : 'Calculating Stars & Rewards...';
        ctx.lineWidth = 3.5;
        ctx.strokeText(vSub, 0, 26);
        ctx.fillStyle = '#bae6fd';
        ctx.fillText(vSub, 0, 26);
        const barW = 160;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.fillRect(-barW * 0.5, 38, barW, 6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-barW * 0.5, 38, barW * Math.max(0, Math.min(1, prog)), 6);
        ctx.restore();
      }
    }
  }
}
