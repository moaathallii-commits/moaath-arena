/**
 * Infinite Evolution — AAA Sculpted Metallic 3D Vehicles, 4 Distinct Drone Classes & .GLB Support (v2.0.3)
 * Major Visual Overhaul:
 *  - Tapered multi-section sculptural cars (narrow aerodynamic nose + flared wheel-arch haunches +
 *    carbon-fiber hood insert + recessed panel-line bump map + A-pillar panoramic cockpit +
 *    exposed glowing V8/energy reactor core on VIP/Legendary + studio PMREM metallic reflections!)
 *  - 4 Distinct 3D Drone Classes:
 *      1) Tactical Quadcopter (std #1–#8): X-frame + 4 spinning rotors + sensor eye + belly gun
 *      2) Stealth Jet Wing (std #9–#15): Delta-wing mini-fighter + blue thruster + twin nose barrels
 *      3) VIP Hunter Gyro (vip #1–#10): Armored hex core + 2 counter-rotating gyro rings + twin cannons
 *      4) Legendary Reactor (leg #1–#6): Floating cosmic core orbited by 3 sculpted spinning wing-blades
 *  - Automatic .glb Hot-Swap via modelLoader for cars, drones & bosses!
 */
import { THREE, loadTexture3D, getSoftGlowTexture, getCarbonArmorTexture, getPanelBumpTexture } from './three_bridge.js';
import { modelLoader } from './model_loader.js';
import { assets } from '../engine/asset_loader.js';
import { getEvolutionTier } from '../config/catalog.js';
import { applyPbrPaintTier, attachCarModularEvo, attachDroneModularEvo, animateModularEvo3D } from './evo_25_modular.js';
import { findCosmeticDef } from '../config/meta_d2.js';

const STD_PALETTES = [
  { body: 0x2563eb, stripe: 0x93c5fd, accent: 0x38bdf8 },
  { body: 0x475569, stripe: 0xfacc15, accent: 0x38bdf8 },
  { body: 0xd97706, stripe: 0xfef08a, accent: 0xfb923c },
  { body: 0x059669, stripe: 0x6ee7b7, accent: 0x34d399 },
  { body: 0xdc2626, stripe: 0xfca5a5, accent: 0xf59e0b },
  { body: 0x0284c7, stripe: 0xe0f2fe, accent: 0x22d3ee },
  { body: 0x6d28d9, stripe: 0xd8b4fe, accent: 0xc084fc },
  { body: 0x334155, stripe: 0x38bdf8, accent: 0x38bdf8 },
  { body: 0xb45309, stripe: 0xfde68a, accent: 0xf59e0b },
  { body: 0x1d4ed8, stripe: 0xfacc15, accent: 0x60a5fa },
  { body: 0x0f766e, stripe: 0x5eead4, accent: 0x2dd4bf },
  { body: 0xea580c, stripe: 0xfef08a, accent: 0xf97316 },
  { body: 0x4338ca, stripe: 0xa5b4fc, accent: 0x818cf8 },
  { body: 0x64748b, stripe: 0xf8fafc, accent: 0x38bdf8 },
  { body: 0xca8a04, stripe: 0x1e293b, accent: 0xfacc15 }
];

const VIP_PALETTES = [
  { body: 0x7e22ce, stripe: 0xf0abfc, accent: 0xe879f9 },
  { body: 0xbe123c, stripe: 0xfda4af, accent: 0xf43f5e },
  { body: 0x0e7490, stripe: 0x67e8f9, accent: 0x22d3ee },
  { body: 0x4c1d95, stripe: 0xfacc15, accent: 0xc084fc },
  { body: 0xc2410c, stripe: 0xfde047, accent: 0xfb923c },
  { body: 0xa16207, stripe: 0xfef08a, accent: 0xfacc15 },
  { body: 0x0369a1, stripe: 0x7dd3fc, accent: 0x38bdf8 },
  { body: 0x4338ca, stripe: 0x22d3ee, accent: 0x818cf8 },
  { body: 0x9d174d, stripe: 0xf9a8d4, accent: 0xec4899 },
  { body: 0x047857, stripe: 0x6ee7b7, accent: 0x10b981 }
];

const LEG_PALETTES = [
  { body: 0xb45309, stripe: 0xfef08a, accent: 0xfacc15 },
  { body: 0x0369a1, stripe: 0xe0f2fe, accent: 0x38bdf8 },
  { body: 0x1e1b4b, stripe: 0xfacc15, accent: 0xf59e0b },
  { body: 0x0f172a, stripe: 0x22d3ee, accent: 0x22d3ee },
  { body: 0x3b0764, stripe: 0xf0abfc, accent: 0xc084fc },
  { body: 0xe2e8f0, stripe: 0xfacc15, accent: 0x38bdf8 }
];

function pickPalette(item) {
  const idx = Math.max(0, (item?.index || 1) - 1);
  if (item?.tier === 'leg') return LEG_PALETTES[idx % LEG_PALETTES.length];
  if (item?.tier === 'vip') return VIP_PALETTES[idx % VIP_PALETTES.length];
  return STD_PALETTES[idx % STD_PALETTES.length];
}

function pickSilhouetteStyle(item) {
  if (item?.tier === 'leg' || item?.tier === 'mythic') return 'apex_legend';
  const idx = (item?.index || 1) % 4;
  if (idx === 1) return 'interceptor';
  if (idx === 2) return 'muscle';
  if (idx === 3) return 'buggy';
  return 'cyber_gt';
}

/* ============================================================================
 * SHARED STATIC SCULPTED 3D GEOMETRIES (Zero Runtime GPU Geometry Leak!)
 * ========================================================================== */
const SHARED = {};

function makeSideProfileHull(points2D, width) {
  const shape = new THREE.Shape();
  shape.moveTo(points2D[0][0], points2D[0][1]);
  for (let i = 1; i < points2D.length; i++) shape.lineTo(points2D[i][0], points2D[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.09,
    bevelSegments: 2
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeWingBladeGeo() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.65, -0.58);
  shape.lineTo(1.96, -0.22);
  shape.lineTo(0.48, 0.62);
  shape.lineTo(0, 0.44);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeDeltaJetGeo() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.82);
  shape.lineTo(0.88, 0.45);
  shape.lineTo(0.32, 0.58);
  shape.lineTo(0, 0.38);
  shape.lineTo(-0.32, 0.58);
  shape.lineTo(-0.88, 0.45);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeHaunchGeo() {
  // Sculpted flared rear fender bulge
  const shape = new THREE.Shape();
  shape.moveTo(-0.68, 0.22);
  shape.lineTo(-0.46, 0.66);
  shape.lineTo(0.38, 0.72);
  shape.lineTo(0.68, 0.50);
  shape.lineTo(0.62, 0.22);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
  geo.translate(0, 0, -0.14);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function ensureSharedGeos() {
  if (SHARED.ready) return;
  SHARED.ready = true;

  // Sleeker narrower center core hulls + flared fenders = authentic tapered sports car silhouette!
  SHARED.hulls = {
    interceptor: makeSideProfileHull([
      [-1.68, 0.24], [-1.42, 0.48], [-0.72, 0.64], [-0.16, 0.94],
      [0.64, 0.92], [1.38, 0.68], [1.58, 0.44], [1.52, 0.22]
    ], 1.18),
    muscle: makeSideProfileHull([
      [-1.66, 0.24], [-1.52, 0.58], [-0.55, 0.68], [-0.08, 1.00],
      [0.74, 0.98], [1.48, 0.72], [1.60, 0.48], [1.54, 0.24]
    ], 1.28),
    buggy: makeSideProfileHull([
      [-1.52, 0.34], [-1.30, 0.62], [-0.62, 0.74], [-0.12, 1.12],
      [0.62, 1.08], [1.28, 0.78], [1.46, 0.48], [1.38, 0.32]
    ], 1.22),
    cyber_gt: makeSideProfileHull([
      [-1.74, 0.22], [-1.36, 0.48], [-0.42, 0.70], [0.12, 0.96],
      [0.86, 0.90], [1.54, 0.66], [1.64, 0.38], [1.54, 0.22]
    ], 1.26),
    apex_legend: makeSideProfileHull([
      [-1.88, 0.22], [-1.42, 0.52], [-0.60, 0.72], [-0.04, 1.04],
      [0.80, 1.00], [1.60, 0.78], [1.74, 0.42], [1.62, 0.22]
    ], 1.38)
  };

  SHARED.haunchGeo = makeHaunchGeo();
  SHARED.wingBladeGeo = makeWingBladeGeo();
  SHARED.deltaJetGeo = makeDeltaJetGeo();

  SHARED.wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.32, 14);
  SHARED.wheelGeo.rotateZ(Math.PI / 2);
  SHARED.rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.34, 8);
  SHARED.rimGeo.rotateZ(Math.PI / 2);
  SHARED.smallWheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.24, 10);
  SHARED.smallWheelGeo.rotateZ(Math.PI / 2);

  SHARED.noseWedgeGeo = new THREE.BoxGeometry(0.92, 0.26, 0.74);
  SHARED.carbonHoodGeo = new THREE.BoxGeometry(0.84, 0.06, 1.08);
  SHARED.windshieldGeo = new THREE.BoxGeometry(1.12, 0.24, 0.86);
  SHARED.rearGlassGeo = new THREE.BoxGeometry(1.06, 0.18, 0.64);
  SHARED.pillarGeo = new THREE.BoxGeometry(0.07, 0.30, 0.68);
  SHARED.stripeGeo = new THREE.BoxGeometry(0.15, 0.04, 2.75);
  SHARED.intakeGeo = new THREE.BoxGeometry(0.56, 0.22, 0.56);
  SHARED.mirrorGeo = new THREE.BoxGeometry(0.26, 0.11, 0.16);
  SHARED.exhaustPipeGeo = new THREE.CylinderGeometry(0.095, 0.115, 0.46, 8);
  SHARED.exhaustPipeGeo.rotateX(Math.PI / 2);
  SHARED.reactorCoreGeo = new THREE.CylinderGeometry(0.26, 0.32, 0.26, 10);

  // Drone shared geometries (4 Distinct Classes!)
  SHARED.quadArmGeo = new THREE.BoxGeometry(1.18, 0.08, 0.12);
  SHARED.quadMotorGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.16, 8);
  SHARED.quadRotorGeo = new THREE.BoxGeometry(0.52, 0.025, 0.08);
  SHARED.quadDiscGeo = new THREE.RingGeometry(0.12, 0.26, 14);
  SHARED.quadDiscGeo.rotateX(-Math.PI / 2);
  SHARED.droneHexGeo = new THREE.CylinderGeometry(0.36, 0.42, 0.26, 6);
  SHARED.droneGyro1Geo = new THREE.TorusGeometry(0.52, 0.045, 8, 20);
  SHARED.droneGyro2Geo = new THREE.TorusGeometry(0.68, 0.032, 8, 22);
  SHARED.droneLegCoreGeo = new THREE.OctahedronGeometry(0.34, 1);
  SHARED.droneLegBladeGeo = new THREE.BoxGeometry(0.12, 0.05, 0.68);
  SHARED.droneBarrelGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.58, 6);
  SHARED.droneBarrelGeo.rotateX(Math.PI / 2);

  SHARED.flameGeo = new THREE.ConeGeometry(0.18, 1.15, 8);
  SHARED.flameGeo.rotateX(Math.PI / 2);
  SHARED.barrelGeo = new THREE.CylinderGeometry(0.055, 0.075, 1.18, 8);
  SHARED.barrelGeo.rotateX(Math.PI / 2);
  SHARED.tipGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.14, 8);
  SHARED.tipGeo.rotateX(Math.PI / 2);

  SHARED.shadowPlane = new THREE.PlaneGeometry(2.6, 3.9);
  SHARED.shadowPlane.rotateX(-Math.PI / 2);
  SHARED.beamPlane = new THREE.PlaneGeometry(1.45, 5.4);
  SHARED.beamPlane.rotateX(-Math.PI / 2);
  SHARED.makeBeamMesh = (mat) => { const m = new THREE.Mesh(SHARED.beamPlane, mat); m.name = 'ie_headlight_beam'; return m; };
  SHARED.shieldSphere = new THREE.SphereGeometry(2.05, 20, 14);
  SHARED.shieldRing = new THREE.RingGeometry(1.75, 2.08, 28);
  SHARED.shieldRing.rotateX(-Math.PI / 2);
  SHARED.magnetRing = new THREE.RingGeometry(1.90, 2.20, 28);
  SHARED.magnetRing.rotateX(-Math.PI / 2);

  // Enemy shared geos
  SHARED.enemyCarHull = makeSideProfileHull([
    [-1.34, 0.22], [-1.18, 0.50], [-0.45, 0.64], [0.05, 0.94],
    [0.72, 0.90], [1.22, 0.56], [1.30, 0.24]
  ], 1.26);
  SHARED.enemyGlass = new THREE.BoxGeometry(1.04, 0.22, 0.72);
  SHARED.enemyBikeHull = new THREE.BoxGeometry(0.56, 0.48, 1.72);
  SHARED.enemyRider = new THREE.SphereGeometry(0.26, 8, 8);
  SHARED.enemyTruckCargo = new THREE.BoxGeometry(1.84, 1.05, 2.65);
  SHARED.enemyTruckCab = new THREE.BoxGeometry(1.66, 0.88, 1.12);
  SHARED.enemyTruckTurret = new THREE.BoxGeometry(0.72, 0.36, 0.95);
  SHARED.enemyHeliBody = new THREE.BoxGeometry(1.18, 0.78, 2.35);
  SHARED.enemyHeliTail = new THREE.BoxGeometry(0.32, 0.32, 1.75);
  SHARED.enemyHeliWing = new THREE.BoxGeometry(2.9, 0.14, 0.62);
  SHARED.rotorBlade1 = new THREE.BoxGeometry(3.8, 0.05, 0.20);
  SHARED.rotorBlade2 = new THREE.BoxGeometry(0.20, 0.05, 3.8);
  SHARED.mineGeo = new THREE.OctahedronGeometry(0.68, 0);
  SHARED.mineCore = new THREE.SphereGeometry(0.26, 8, 8);
  SHARED.barrelCyl = new THREE.CylinderGeometry(0.46, 0.46, 1.18, 10);
  SHARED.barrelBand = new THREE.CylinderGeometry(0.49, 0.49, 0.22, 10);
  SHARED.barrierBlk = new THREE.BoxGeometry(2.1, 0.85, 0.65);
  SHARED.barrierStripe = new THREE.BoxGeometry(2.12, 0.20, 0.68);
  SHARED.laserPlane = new THREE.PlaneGeometry(0.14, 28);
  SHARED.laserPlane.rotateX(-Math.PI / 2);
  SHARED.blinkSphere = new THREE.SphereGeometry(0.14, 6, 6);

  // Shared PBR Materials with Carbon Weave & Panel-Line Bump!
  const carbonTex = getCarbonArmorTexture();
  const panelBump = getPanelBumpTexture();

  SHARED.carbonMat = new THREE.MeshStandardMaterial({
    map: carbonTex, bumpMap: panelBump, bumpScale: 0.025,
    metalness: 0.68, roughness: 0.32, envMapIntensity: 1.25
  });
  SHARED.trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.80, roughness: 0.26, envMapIntensity: 1.2 });
  SHARED.chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.10, envMapIntensity: 1.5 });
  SHARED.glassMat = new THREE.MeshStandardMaterial({ color: 0x061d33, emissive: 0x0284c7, emissiveIntensity: 0.26, metalness: 0.98, roughness: 0.05, envMapIntensity: 1.6 });
  SHARED.tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.88 });
  SHARED.tailMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  SHARED.headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  SHARED.redGlow = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  SHARED.shadowMat = new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(), color: 0x000000, transparent: true, opacity: 0.84, depthWrite: false });
  SHARED.beamMat = new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(), color: 0xfef9c3, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false });
  SHARED.barrelMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.35, metalness: 0.62, roughness: 0.34 });
  SHARED.yellowBasic = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  SHARED.concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
  SHARED.orangeBasic = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  SHARED.enemyCarMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, bumpMap: panelBump, bumpScale: 0.02, metalness: 0.74, roughness: 0.26, envMapIntensity: 1.2 });
  SHARED.enemyBikeMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.78, roughness: 0.22, envMapIntensity: 1.2 });
  SHARED.enemyTruckMat = new THREE.MeshStandardMaterial({ color: 0x334155, bumpMap: panelBump, bumpScale: 0.03, metalness: 0.72, roughness: 0.28, envMapIntensity: 1.1 });
  SHARED.lootTruckMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.42, metalness: 0.90, roughness: 0.18, envMapIntensity: 1.4 });
  SHARED.heliMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, bumpMap: panelBump, bumpScale: 0.02, metalness: 0.78, roughness: 0.24, envMapIntensity: 1.25 });
  SHARED.civMats = [0xe2e8f0, 0x94a3b8, 0x38bdf8, 0xfde68a].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.55, roughness: 0.32, envMapIntensity: 1.15 })
  );
  SHARED.rotorDiscMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.34, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  // True Silhouette Hit-Flash material (swapped onto actual hull meshes for 50ms — ZERO white boxes, Zero-Alloc!)
  SHARED.silhouetteFlashMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed, fog: false });
  SHARED.shieldCageGeo = new THREE.SphereGeometry(2.14, 12, 8);
}

/**
 * Builds 1 of 4 Distinct Sculpted 3D Drone Classes + Auto .glb Swap!
 */
export function buildDroneRig3D(drone, droneLv = 1) {
  const dEvo = getEvolutionTier(droneLv);
  ensureSharedGeos();
  const group = new THREE.Group();
  const fallback = new THREE.Group();
  group.add(fallback);

  const tier = drone?.tier || 'std';
  const idx = drone?.index || 1;
  const pal = pickPalette(drone);
  const accentMat = new THREE.MeshBasicMaterial({ color: pal.accent });
  accentMat.userData.disposable = true;
  const bodyMat = new THREE.MeshStandardMaterial({
    color: pal.body,
    bumpMap: getPanelBumpTexture(), bumpScale: 0.02,
    metalness: tier === 'leg' ? 0.9 : 0.76, roughness: 0.20, envMapIntensity: 1.35
  });
  bodyMat.userData.disposable = true;

  const anim = { kind: 'quad', rotors: [], rings: [], blades: null, core: null };

  if (tier === 'leg') {
    // CLASS 4: LEGENDARY FLOATING ENERGY REACTOR + 3 SPINNING SCULPTED WING-BLADES!
    anim.kind = 'leg_reactor';
    const core = new THREE.Mesh(SHARED.droneLegCoreGeo, accentMat);
    fallback.add(core);
    anim.core = core;

    const ring = new THREE.Mesh(SHARED.droneGyro1Geo, accentMat);
    ring.rotation.x = Math.PI / 2;
    fallback.add(ring);
    anim.rings.push(ring);

    const legHull = new THREE.Mesh(SHARED.deltaJetGeo, bodyMat);
    legHull.scale.set(1.12, 1.45, 1.18);
    legHull.position.set(0, 0.02, 0.05);
    fallback.add(legHull);
    const r2 = new THREE.Mesh(SHARED.droneGyro2Geo, accentMat);
    r2.rotation.x = Math.PI / 2; r2.rotation.y = 0.52;
    fallback.add(r2);
    anim.rings.push(r2);
    const bladeHub = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const b = new THREE.Mesh(SHARED.droneLegBladeGeo, bodyMat);
      b.position.set(Math.cos(ang) * 0.62, 0.05, Math.sin(ang) * 0.62);
      b.rotation.y = -ang;
      bladeHub.add(b);
      const tip = new THREE.Mesh(SHARED.droneBarrelGeo, accentMat);
      tip.position.set(Math.cos(ang) * 0.62, -0.05, Math.sin(ang) * 0.62 - 0.18);
      bladeHub.add(tip);
    }
    fallback.add(bladeHub);
    anim.blades = bladeHub;
  } else if (tier === 'vip') {
    // CLASS 3: VIP HUNTER GYRO DRONE (Armored Hex Core + 2 Counter-Rotating Energy Rings + Twin Cannons!)
    anim.kind = 'vip_gyro';
    fallback.add(new THREE.Mesh(SHARED.droneHexGeo, bodyMat));
    const eye = new THREE.Mesh(SHARED.mineCore, accentMat);
    eye.scale.setScalar(0.55); eye.position.set(0, 0.04, -0.34);
    fallback.add(eye);

    const r1 = new THREE.Mesh(SHARED.droneGyro1Geo, accentMat);
    r1.rotation.x = Math.PI / 2.2;
    const r2 = new THREE.Mesh(SHARED.droneGyro2Geo, accentMat);
    r2.rotation.x = Math.PI / 2; r2.rotation.y = 0.45;
    fallback.add(r1, r2);
    anim.rings.push(r1, r2);

    for (const s of [-1, 1]) {
      const gun = new THREE.Mesh(SHARED.droneBarrelGeo, SHARED.chromeMat);
      gun.position.set(s * 0.44, -0.10, -0.25);
      fallback.add(gun);
    }
  } else if (idx >= 9) {
    // CLASS 2: STEALTH JET-WING DRONE (std #9–#15)
    anim.kind = 'jet_wing';
    const jet = new THREE.Mesh(SHARED.deltaJetGeo, bodyMat);
    fallback.add(jet);
    const canopy = new THREE.Mesh(SHARED.mineCore, SHARED.glassMat);
    canopy.scale.set(0.6, 0.42, 1.35); canopy.position.set(0, 0.14, -0.15);
    fallback.add(canopy);
    const thrust = new THREE.Mesh(SHARED.mineCore, accentMat);
    thrust.scale.set(0.55, 0.42, 0.95); thrust.position.set(0, 0.06, 0.46);
    fallback.add(thrust);
    for (const s of [-1, 1]) {
      const b = new THREE.Mesh(SHARED.droneBarrelGeo, SHARED.chromeMat);
      b.position.set(s * 0.34, -0.02, -0.45);
      fallback.add(b);
    }
  } else {
    // CLASS 1: TACTICAL QUADCOPTER DRONE (std #1–#8 — 4 Spinning Rotors + Sensor Lens + Belly Gun!)
    anim.kind = 'quadcopter';
    fallback.add(new THREE.Mesh(SHARED.droneHexGeo, bodyMat));
    const lens = new THREE.Mesh(SHARED.mineCore, accentMat);
    lens.scale.setScalar(0.5); lens.position.set(0, 0.02, -0.36);
    fallback.add(lens);
    const gun = new THREE.Mesh(SHARED.droneBarrelGeo, SHARED.chromeMat);
    gun.position.set(0, -0.18, -0.24);
    fallback.add(gun);

    for (const rotY of [Math.PI / 4, -Math.PI / 4]) {
      const arm = new THREE.Mesh(SHARED.quadArmGeo, SHARED.carbonMat);
      arm.rotation.y = rotY;
      fallback.add(arm);
    }
    for (const [rx, rz] of [[-0.44, -0.44], [0.44, -0.44], [-0.44, 0.44], [0.44, 0.44]]) {
      const mot = new THREE.Mesh(SHARED.quadMotorGeo, SHARED.trimMat);
      mot.position.set(rx, 0.06, rz);
      fallback.add(mot);
      const blade = new THREE.Mesh(SHARED.quadRotorGeo, SHARED.chromeMat);
      blade.position.set(rx, 0.16, rz);
      fallback.add(blade);
      anim.rotors.push(blade);
      const disc = new THREE.Mesh(SHARED.quadDiscGeo, SHARED.rotorDiscMat);
      disc.position.set(rx, 0.15, rz);
      fallback.add(disc);
    }
  }

  // v5.9.3: Calibrated Drone Sizes + Disposable Sovereign Orbit Ring (Omega) + Thunder Angel Volt Halo!
  const dNameAr = String(drone?.nameAr || '');
  let drnTargetSz = tier === 'mythic' ? 1.44 : (tier === 'leg' ? 1.38 : (tier === 'vip' ? 1.30 : 1.24));
  if (drone?.id === 'drn_leg_04' || dNameAr.includes('ملاك الصواعق')) drnTargetSz = 1.12;
  else if (dNameAr.includes('الحمم الثقيلة')) drnTargetSz = 1.18;
  else if (dNameAr.includes('تنين السماء')) drnTargetSz = 1.28;
  modelLoader.attachIfAvailable('drones', drone?.id, group, fallback, { targetSize: drnTargetSz, baseY: 0, rotY: Math.PI });
  if (drone?.id === 'drn_myth_05' || dNameAr.includes('أوميغا السيادي')) {
    const omGeo = new THREE.TorusGeometry(0.92, 0.045, 8, 28);
    omGeo.userData.disposable = true;
    const omMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
    omMat.userData.disposable = true;
    const omRing = new THREE.Mesh(omGeo, omMat);
    omRing.rotation.x = Math.PI / 2.3;
    omRing.onBeforeRender = () => { omRing.rotation.z = performance.now() * 0.0032; };
    group.add(omRing);
  } else if (drone?.id === 'drn_leg_04' || dNameAr.includes('ملاك الصواعق')) {
    const vGeo = new THREE.TorusGeometry(0.76, 0.036, 8, 24);
    vGeo.userData.disposable = true;
    const vMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending, depthWrite: false });
    vMat.userData.disposable = true;
    const voltHalo = new THREE.Mesh(vGeo, vMat);
    voltHalo.rotation.x = Math.PI / 2;
    voltHalo.onBeforeRender = () => { voltHalo.rotation.z = -performance.now() * 0.0045; };
    group.add(voltHalo);
  }
  // Physical Drone 3D Evolution (EVO II+ Glowing Halo Ring, EVO III+ Twin Micro-Wings!)
  if (dEvo.stage >= 2) {
    const evoRingMat = new THREE.MeshBasicMaterial({
      color: dEvo.auraHexInt, transparent: true, opacity: 0.78,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    evoRingMat.userData.disposable = true;
    const evoRingGeo = new THREE.TorusGeometry(0.62, 0.032, 6, 20);
    evoRingGeo.rotateX(Math.PI / 2);
    evoRingGeo.userData.disposable = true;
    const evoRing = new THREE.Mesh(evoRingGeo, evoRingMat);
    group.add(evoRing);
    anim.evoRing = evoRing;
  }
  if (dEvo.stage >= 3) {
    const wingGeo = new THREE.BoxGeometry(0.42, 0.05, 0.24);
    wingGeo.userData.disposable = true;
    const wingMat = new THREE.MeshStandardMaterial({
      color: dEvo.auraHexInt, emissive: dEvo.auraHexInt, emissiveIntensity: 0.55,
      metalness: 0.85, roughness: 0.18
    });
    wingMat.userData.disposable = true;
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(wingGeo, wingMat);
      w.position.set(s * 0.56, 0.04, 0.06);
      w.rotation.z = s * -0.25;
      group.add(w);
    }
  }
  const evoDrn = attachDroneModularEvo(group, dEvo, pal.accent); anim.evoModular = evoDrn.anim; applyPbrPaintTier(group, dEvo.subTier, dEvo.auraHexInt, false); setTimeout(() => applyPbrPaintTier(group, dEvo.subTier, dEvo.auraHexInt, true), 260);
  return { group, anim };
}

/**
 * Helper to animate any of the 4 Drone Classes smoothly at 60fps
 */
export function animateDrone3D(droneRig, dt, phase) {
  if (!droneRig) return;
  const { anim } = droneRig; if (anim.evoModular) animateModularEvo3D(anim.evoModular, dt, phase);
  if (anim.evoRing) {
    anim.evoRing.rotation.y += 3.2 * dt;
    anim.evoRing.rotation.x = Math.sin(phase * 2.5) * 0.24;
  }
  if (anim.rotors?.length) {
    for (const r of anim.rotors) r.rotation.y += 32 * dt;
  }
  if (anim.rings?.length) {
    anim.rings[0].rotation.z += 4.2 * dt;
    if (anim.rings[1]) anim.rings[1].rotation.y -= 5.2 * dt;
  }
  if (anim.blades) anim.blades.rotation.y += 5.5 * dt;
  if (anim.core) {
    const s = 0.92 + Math.sin(phase * 6) * 0.14;
    anim.core.scale.setScalar(s);
    anim.core.rotation.y += 3.0 * dt;
  }
}

/**
 * AAA Sculpted Metallic 3D Player Car Rig + Auto .glb Swap!
 */
export function buildPlayerRig3D(loadout, enablePointLights = true) {
  ensureSharedGeos();
  const root = new THREE.Group();
  const car = loadout?.car;
  const primary = loadout?.primary;
  const side = loadout?.side;
  const drone = loadout?.drone;
  const tier = car?.tier || 'std';
  const style = pickSilhouetteStyle(car);
  const basePal = pickPalette(car);
  const cosPaintDef = findCosmeticDef('paint', loadout?.cosmetics?.paint || 'default');
  const cosGlowDef = findCosmeticDef('underglow', loadout?.cosmetics?.underglow || 'none');
  const customPaintInt = cosPaintDef?.hex ? parseInt(cosPaintDef.hex.replace('#', ''), 16) : null;
  const customGlowRainbow = cosGlowDef?.hex === 'rainbow';
  const customGlowInt = (cosGlowDef?.hex && !customGlowRainbow) ? parseInt(cosGlowDef.hex.replace('#', ''), 16) : null;
  const pal = {
    body: customPaintInt ?? basePal.body,
    stripe: basePal.stripe,
    accent: customGlowInt ?? basePal.accent
  };
  const carAnchor = assets.getCarAnchor(car?.id);

  const panelBump = getPanelBumpTexture();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: pal.body,
    bumpMap: panelBump, bumpScale: 0.028,
    metalness: tier === 'leg' ? 0.90 : (tier === 'vip' ? 0.82 : 0.72),
    roughness: tier === 'leg' ? 0.14 : (tier === 'vip' ? 0.20 : 0.25),
    envMapIntensity: tier === 'leg' ? 1.55 : 1.3
  });
  bodyMat.userData.disposable = true;

  const stripeMat = new THREE.MeshStandardMaterial({
    color: pal.stripe,
    emissive: pal.accent,
    emissiveIntensity: (tier === 'mythic' || tier === 'leg') ? 0.78 : (tier === 'vip' ? 0.44 : 0.24),
    metalness: 0.82, roughness: 0.20, envMapIntensity: 1.3
  });
  stripeMat.userData.disposable = true;

  const glowMat = new THREE.MeshBasicMaterial({ color: pal.accent });
  glowMat.userData.disposable = true;

  const chassis = new THREE.Group();
  root.add(chassis);

  // Separate procedural body group so a custom .glb car model can cleanly swap ONLY the body while keeping turrets/flames/shields!
  const proceduralBody = new THREE.Group();
  chassis.add(proceduralBody);

  // 1. Narrower Tapered Center Hull + Flared Rear & Front Wheel-Arch Haunches!
  const hullMesh = new THREE.Mesh(SHARED.hulls[style] || SHARED.hulls.interceptor, bodyMat);
  hullMesh.castShadow = true; hullMesh.receiveShadow = true;
  proceduralBody.add(hullMesh);

  // Tapered aggressive front nose wedge
  const noseWedge = new THREE.Mesh(SHARED.noseWedgeGeo, bodyMat);
  noseWedge.position.set(0, 0.36, tier === 'leg' ? -1.62 : -1.46);
  noseWedge.rotation.x = 0.20;
  proceduralBody.add(noseWedge);

  // Carbon-Fiber Hood Armor Insert!
  const carbonHood = new THREE.Mesh(SHARED.carbonHoodGeo, SHARED.carbonMat);
  carbonHood.position.set(0, 0.65, -0.92);
  carbonHood.rotation.x = 0.16;
  proceduralBody.add(carbonHood);

  // 2. Glossy Panoramic Windshield + Metallic A-Pillars + Rear Window
  const ws = new THREE.Mesh(SHARED.windshieldGeo, SHARED.glassMat);
  ws.position.set(0, style === 'buggy' ? 1.02 : 0.90, -0.34);
  ws.rotation.x = 0.36;
  proceduralBody.add(ws);

  const rg = new THREE.Mesh(SHARED.rearGlassGeo, SHARED.glassMat);
  rg.position.set(0, style === 'buggy' ? 1.00 : 0.88, 0.82);
  rg.rotation.x = -0.28;
  proceduralBody.add(rg);

  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(SHARED.pillarGeo, SHARED.carbonMat);
    pillar.position.set(s * 0.56, style === 'buggy' ? 0.98 : 0.86, -0.32);
    pillar.rotation.x = 0.36;
    proceduralBody.add(pillar);
  }

  // 3. Racing Stripes + Exposed Glowing Reactor / V8 Supercharger for VIP & Legendary!
  for (const sx of [-0.24, 0.24]) {
    const st = new THREE.Mesh(SHARED.stripeGeo, stripeMat);
    st.position.set(sx, style === 'buggy' ? 1.13 : (style === 'apex_legend' ? 1.05 : 0.95), 0.05);
    proceduralBody.add(st);
  }

  if (tier === 'leg' || tier === 'vip') {
    const reactor = new THREE.Mesh(SHARED.reactorCoreGeo, glowMat);
    reactor.position.set(0, 0.84, 0.86);
    proceduralBody.add(reactor);
    const rRing = new THREE.Mesh(SHARED.droneGyro1Geo, SHARED.chromeMat);
    rRing.scale.setScalar(0.75);
    rRing.rotation.x = Math.PI / 2;
    rRing.position.set(0, 0.92, 0.86);
    proceduralBody.add(rRing);
  } else {
    const intake = new THREE.Mesh(SHARED.intakeGeo, style === 'muscle' ? SHARED.chromeMat : SHARED.carbonMat);
    intake.position.set(0, 0.74, -0.96);
    proceduralBody.add(intake);
  }

  // 4. Sculpted Flared Haunches, Aero Side Skirts, Mirrors, LED Headlights, Taillights & Chrome Exhausts
  const fenderX = tier === 'leg' ? 0.88 : 0.78;
  const frontZ = tier === 'leg' ? -1.86 : -1.68;
  const rearZ = tier === 'leg' ? 1.72 : 1.56;

  for (const s of [-1, 1]) {
    // Sculpted flared rear & front wheel-arch haunches (curves outward over tires!)
    const rearHaunch = new THREE.Mesh(SHARED.haunchGeo, bodyMat);
    rearHaunch.position.set(s * (fenderX - 0.06), 0.02, 0.96);
    proceduralBody.add(rearHaunch);

    const frontHaunch = new THREE.Mesh(SHARED.haunchGeo, bodyMat);
    frontHaunch.scale.set(0.85, 0.88, 0.88);
    frontHaunch.position.set(s * (fenderX - 0.08), 0.02, -0.92);
    proceduralBody.add(frontHaunch);

    const mir = new THREE.Mesh(SHARED.mirrorGeo, bodyMat);
    mir.position.set(s * (fenderX + 0.04), 0.82, -0.38);
    proceduralBody.add(mir);

    const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 2.05), glowMat);
    neonStrip.geometry.userData.disposable = true;
    neonStrip.position.set(s * (fenderX + 0.09), 0.30, 0.02);
    proceduralBody.add(neonStrip);

    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.08), SHARED.headlightMat);
    hl.geometry.userData.disposable = true;
    hl.position.set(s * 0.48, 0.42, frontZ + 0.06);
    proceduralBody.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.13, 0.10), SHARED.tailMat);
    tl.geometry.userData.disposable = true;
    tl.position.set(s * 0.46, 0.54, rearZ);
    proceduralBody.add(tl);

    const pipe = new THREE.Mesh(SHARED.exhaustPipeGeo, SHARED.chromeMat);
    pipe.position.set(s * 0.36, 0.34, rearZ + 0.08);
    proceduralBody.add(pipe);
  }

  // Carbon Front Splitter & Glowing Grille
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(fenderX * 2.15, 0.10, 0.46), SHARED.carbonMat);
  splitter.geometry.userData.disposable = true;
  splitter.position.set(0, 0.20, frontZ + 0.14);
  proceduralBody.add(splitter);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.10, 0.08), glowMat);
  grille.geometry.userData.disposable = true;
  grille.position.set(0, 0.32, frontZ + 0.04);
  proceduralBody.add(grille);

  // Carbon Rear Spoiler
  const wingW = tier === 'leg' ? 2.34 : (tier === 'vip' ? 1.96 : 1.66);
  const wingY = tier === 'leg' ? 1.15 : (style === 'buggy' ? 1.18 : 0.98);
  const wingZ = tier === 'leg' ? 1.50 : 1.36;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, 0.08, 0.40), tier === 'leg' ? glowMat : SHARED.carbonMat);
  wing.geometry.userData.disposable = true;
  wing.position.set(0, wingY, wingZ);
  wing.rotation.x = -0.15;
  proceduralBody.add(wing);

  for (const s of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.24), SHARED.carbonMat);
    strut.geometry.userData.disposable = true;
    strut.position.set(s * 0.56, wingY - 0.16, wingZ);
    proceduralBody.add(strut);
    if (tier === 'leg' || style === 'cyber_gt') {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.64), glowMat);
      fin.geometry.userData.disposable = true;
      fin.position.set(s * (wingW * 0.49), wingY - 0.05, wingZ);
      proceduralBody.add(fin);
    }
  }

  // Four Spinning 3D Wheels + Metallic Alloy Rims
  const wheels = [];
  const rimMat = new THREE.MeshStandardMaterial({ color: pal.accent, metalness: 0.92, roughness: 0.14, envMapIntensity: 1.4 });
  rimMat.userData.disposable = true;
  const wheelX = tier === 'leg' ? 0.96 : 0.84;
  for (const [wx, wz] of [[-wheelX, -0.94], [wheelX, -0.94], [-wheelX, 0.98], [wheelX, 0.98]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.35, wz);
    wg.add(new THREE.Mesh(SHARED.wheelGeo, SHARED.tireMat));
    wg.add(new THREE.Mesh(SHARED.rimGeo, rimMat));
    proceduralBody.add(wg);
    wheels.push(wg);
  }


  // Ground Shadow + Underglow + Volumetric Headlights
  const shadowMesh = new THREE.Mesh(SHARED.shadowPlane, SHARED.shadowMat);
  shadowMesh.position.set(0.12, 0.03, 0.08);
  root.add(shadowMesh);

  const ugMat = new THREE.MeshBasicMaterial({
    map: getSoftGlowTexture(), color: pal.accent, transparent: true,
    opacity: (customGlowInt || customGlowRainbow) ? 0.74 : (tier === 'leg' ? 0.62 : (tier === 'vip' ? 0.42 : 0.22)),
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  ugMat.userData.disposable = true;
  const underglowMesh = new THREE.Mesh(SHARED.shadowPlane, ugMat);
  underglowMesh.position.set(0, 0.045, 0);
  root.add(underglowMesh);

  for (const s of [-1, 1]) {
    const bm = SHARED.makeBeamMesh( SHARED.beamMat);
    bm.scale.set(1.22, 1, 1.32);
    bm.position.set(s * 0.62, 0.06, -4.6);
    root.add(bm);
  }

  // Twin Rear 3D Nitro Exhaust Flames
  const flames = [];
  for (const s of [-1, 1]) {
    const fMat = new THREE.MeshBasicMaterial({
      color: 0xf97316, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    fMat.userData.disposable = true;
    const fm = new THREE.Mesh(SHARED.flameGeo, fMat);
    fm.position.set(s * 0.36, 0.36, rearZ + 0.45);
    chassis.add(fm);
    flames.push(fm);
  }

  // Primary 3D Weapon Turret
  const turretGroup = new THREE.Group();
  const isHoverMech = (car?.subType === 'mech' || car?.id === 'car_myth_02' || String(car?.id || '').startsWith('mech_myth_'));
  const tmY = isHoverMech ? 1.76 : (style === 'buggy' ? 1.24 : 1.12);
  const tmZ = isHoverMech ? 0.16 : 0.14;
  turretGroup.position.set(isHoverMech ? 0.88 : 0, tmY, tmZ);
  if (isHoverMech) turretGroup.scale.setScalar(0.56);
  chassis.add(turretGroup);

  const priTier = primary?.tier || 'std';
  const priMat = new THREE.MeshStandardMaterial({
    color: priTier === 'leg' ? 0xfacc15 : (priTier === 'vip' ? 0xc084fc : 0x94a3b8),
    metalness: 0.88, roughness: 0.18, envMapIntensity: 1.4
  });
  priMat.userData.disposable = true;
  const priGlow = new THREE.MeshBasicMaterial({ color: priTier === 'leg' ? 0x38bdf8 : (priTier === 'vip' ? 0xe879f9 : 0xfde047) });
  priGlow.userData.disposable = true;

  const turretFallback = new THREE.Group();
  turretGroup.add(turretFallback);
  turretFallback.scale.setScalar(1.18);

  const tBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.72), priMat);
  tBase.geometry.userData.disposable = true;
  turretFallback.add(tBase);
  /* wpn_pri_std_08_clean_glb */

  const barrelCount = priTier === 'leg' ? 2 : (priTier === 'vip' ? 2 : ((primary?.index || 1) >= 2 ? 2 : 1));
  const barrelOffsets = barrelCount === 1 ? [0] : [-0.15, 0.15];
  const muzzleLocalPts = [];
  for (const bx of barrelOffsets) {
    const br = new THREE.Mesh(SHARED.barrelGeo, SHARED.chromeMat);
    br.position.set(bx, 0.04, -0.68);
    turretFallback.add(br);
    const tip = new THREE.Mesh(SHARED.tipGeo, priGlow);
    tip.position.set(bx, 0.04, -1.24);
    turretFallback.add(tip);
    muzzleLocalPts.push(new THREE.Vector3(bx, 0.04, -1.32));
  }

  // Physical Primary Turret 3D Evolution (EVO II Collar -> EVO III Side Micro-Barrels -> EVO IV Crown Halo -> EVO V+ Plasma Fins!)
  const priEvo = getEvolutionTier(loadout?.primaryLv || 1);
  const carEvo = getEvolutionTier(loadout?.carLv || 1);
  const sideEvo = getEvolutionTier(loadout?.sideLv || 1);
  let turretEvoHalo = null;

  if (priEvo.stage >= 2) {
    const collarMat = new THREE.MeshBasicMaterial({ color: priEvo.auraHexInt, transparent: true, opacity: 0.85 });
    collarMat.userData.disposable = true;
    const collarGeo = new THREE.TorusGeometry(0.42, 0.036, 6, 18);
    collarGeo.rotateX(Math.PI / 2);
    collarGeo.userData.disposable = true;
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.set(0, -0.05, -0.04);
    turretFallback.add(collar);
  }
  if (priEvo.stage >= 3) {
    const auxGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.92, 6);
    auxGeo.rotateX(Math.PI / 2);
    auxGeo.userData.disposable = true;
    const auxTipMat = new THREE.MeshBasicMaterial({ color: priEvo.auraHexInt });
    auxTipMat.userData.disposable = true;
    const auxTipGeo = new THREE.SphereGeometry(0.062, 6, 6);
    auxTipGeo.userData.disposable = true;
    for (const s of [-1, 1]) {
      const aux = new THREE.Mesh(auxGeo, SHARED.chromeMat);
      aux.position.set(s * 0.34, 0.01, -0.48);
      turretFallback.add(aux);
      const atip = new THREE.Mesh(auxTipGeo, auxTipMat);
      atip.position.set(s * 0.34, 0.01, -0.96);
      turretFallback.add(atip);
    }
  }
  if (priEvo.stage >= 4) {
    const haloMat = new THREE.MeshBasicMaterial({
      color: priEvo.auraHexInt, transparent: true, opacity: 0.78,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    haloMat.userData.disposable = true;
    const haloGeo = new THREE.RingGeometry(0.48, 0.58, 20);
    haloGeo.rotateX(-Math.PI / 2);
    haloGeo.userData.disposable = true;
    turretEvoHalo = new THREE.Mesh(haloGeo, haloMat);
    turretEvoHalo.position.set(0, 0.24, -0.06);
    turretGroup.add(turretEvoHalo);
  }
  if (priEvo.stage >= 5) {
    const finGeo = new THREE.BoxGeometry(0.08, 0.30, 0.62);
    finGeo.userData.disposable = true;
    const finMat = new THREE.MeshStandardMaterial({
      color: priEvo.auraHexInt, emissive: priEvo.auraHexInt, emissiveIntensity: 0.72,
      metalness: 0.9, roughness: 0.15
    });
    finMat.userData.disposable = true;
    for (const s of [-1, 1]) {
      const fin = new THREE.Mesh(finGeo, finMat);
      fin.position.set(s * 0.42, 0.14, 0.08);
      fin.rotation.z = s * -0.32;
      turretGroup.add(fin);
    }
  }

  /* v497_mythic_3d_evo_rig: Visible 3D Sovereign Evolution from Lv.5 (E1) -> Lv.125 (E25)! */
  if (priTier === 'mythic' && (priEvo.evoRank || 0) >= 1) {
    const rk = priEvo.evoRank || 1;
    const eCol = priEvo.auraHexInt || 0xfacc15;
    const mythEvoGrp = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: eCol, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    ringMat.userData.disposable = true;
    // E1 (Lv.5+): Spinning Sovereign Barrel Halo Ring
    const r1Geo = new THREE.TorusGeometry(0.56, 0.038, 8, 24);
    r1Geo.userData.disposable = true;
    const r1 = new THREE.Mesh(r1Geo, ringMat);
    r1.position.set(0, 0.24, -0.42);
    r1.onBeforeRender = () => { r1.rotation.z = performance.now() * 0.0032; };
    mythEvoGrp.add(r1);
    // E2 (Lv.10+): Orbiting Sovereign Energy Prisms
    if (rk >= 2) {
      const orbGrp = new THREE.Group();
      orbGrp.position.set(0, 0.34, 0.0);
      const pGeo = new THREE.OctahedronGeometry(0.14, 0);
      pGeo.userData.disposable = true;
      const pMat = new THREE.MeshBasicMaterial({ color: rk >= 5 ? 0xfacc15 : 0x38bdf8, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
      pMat.userData.disposable = true;
      const pCnt = rk >= 6 ? 4 : 2;
      for (let k = 0; k < pCnt; k++) {
        const a = (k / pCnt) * Math.PI * 2;
        const pm = new THREE.Mesh(pGeo, pMat);
        pm.position.set(Math.cos(a) * 0.72, 0.08, Math.sin(a) * 0.72);
        orbGrp.add(pm);
      }
      orbGrp.children[0].onBeforeRender = () => { orbGrp.rotation.y = performance.now() * 0.0028; };
      mythEvoGrp.add(orbGrp);
    }
    // E3 (Lv.15+): Swept Sovereign Plasma Fins
    if (rk >= 3) {
      const fGeo = new THREE.BoxGeometry(0.07, 0.34, 0.86);
      fGeo.userData.disposable = true;
      const fMat = new THREE.MeshBasicMaterial({ color: eCol, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false });
      fMat.userData.disposable = true;
      for (const s of [-1, 1]) {
        const fm = new THREE.Mesh(fGeo, fMat);
        fm.position.set(s * 0.62, 0.24, 0.05);
        fm.rotation.z = s * -0.45;
        mythEvoGrp.add(fm);
      }
    }
    // E4 (Lv.20+): Elevated Counter-Rotating Sovereign Crown Ring
    if (rk >= 4) {
      const crGeo = new THREE.TorusGeometry(0.78, 0.042, 6, 6);
      crGeo.userData.disposable = true;
      const crMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false });
      crMat.userData.disposable = true;
      const cr = new THREE.Mesh(crGeo, crMat);
      cr.rotation.x = Math.PI / 2;
      cr.position.set(0, 0.66, 0);
      cr.onBeforeRender = () => { cr.rotation.z = -performance.now() * 0.0024; };
      mythEvoGrp.add(cr);
    }
    turretGroup.add(mythEvoGrp);
  }

  /* v502_sovereign_clean_aura: Sleek Imperial Floor Sigil + Orbiting T4/T5 Crown (NO flat wing planks!) */
  if (car?.tier === 'mythic') {
    const sovGrp = new THREE.Group();
    const famMap = {
      cryo: 0x67e8f9, plasma: 0xe879f9, incendiary: 0xfb923c,
      void: 0xa855f7, volt: 0x38bdf8, cosmic_omega: 0xfacc15
    };
    const sovCol = famMap[car?.vfxFamily] || 0xfacc15;
    const gNum = Number(String(car?.grade || 'T1').replace(/[^0-9]/g, '')) || 1;
    const isMechSov = (car?.subType === 'mech' || car?.id === 'car_myth_02' || String(car?.id || '').startsWith('mech_myth_'));

    // 1) Sleek Dual Counter-Rotating Ground Sigil (subtle, royal, zero clipping)
    const sigOutGeo = new THREE.RingGeometry(1.75, 1.88, 6);
    sigOutGeo.userData.disposable = true;
    const sigOutMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.45 + gNum * 0.05, blending: THREE.AdditiveBlending, depthWrite: false });
    sigOutMat.userData.disposable = true;
    const sigOut = new THREE.Mesh(sigOutGeo, sigOutMat);
    sigOut.rotation.x = -Math.PI / 2;
    sigOut.position.y = 0.05;
    sigOut.onBeforeRender = () => { sigOut.rotation.z = performance.now() * 0.0010; };
    sovGrp.add(sigOut);

    const sigInGeo = new THREE.TorusGeometry(1.42, 0.026, 8, 32);
    sigInGeo.userData.disposable = true;
    const sigInMat = new THREE.MeshBasicMaterial({ color: sovCol, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false });
    sigInMat.userData.disposable = true;
    const sigIn = new THREE.Mesh(sigInGeo, sigInMat);
    sigIn.rotation.x = Math.PI / 2;
    sigIn.position.y = 0.08;
    sigIn.onBeforeRender = () => { sigIn.rotation.z = -performance.now() * 0.0016; };
    sovGrp.add(sigIn);

    // 2) Refined Orbiting Crown Gems ONLY for Apex T4 & T5 (positioned wide & clean above chassis)
    if (gNum >= 4) {
      const crGrp = new THREE.Group();
      crGrp.position.set(0, isMechSov ? 2.35 : 1.38, 0.05);
      const cGeo = new THREE.OctahedronGeometry(0.11, 0);
      cGeo.userData.disposable = true;
      const cMat = new THREE.MeshBasicMaterial({ color: gNum >= 5 ? 0xfef08a : sovCol, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false });
      cMat.userData.disposable = true;
      const cnt = gNum >= 5 ? 4 : 3;
      for (let k = 0; k < cnt; k++) {
        const a = (k / cnt) * Math.PI * 2;
        const cm = new THREE.Mesh(cGeo, cMat);
        cm.position.set(Math.cos(a) * 1.95, 0, Math.sin(a) * 1.95);
        crGrp.add(cm);
      }
      crGrp.children[0].onBeforeRender = () => { crGrp.rotation.y = performance.now() * 0.0017; };
      sovGrp.add(crGrp);
    }
    chassis.add(sovGrp);
  }

  const muzzleLight = enablePointLights ? new THREE.PointLight(0xfde047, 0, 7) : null;
  if (muzzleLight) { muzzleLight.position.set(0, 0.35, -1.35); turretGroup.add(muzzleLight); }

  // Symmetrical Side Weapon Pods (auto-hugs real GLB car doors + supports side weapon .glb!)
  const sideGroup = new THREE.Group();
  const sideLocalPts = [];
  const sideMounts = [];
  if (side) {
    const sideTier = side.tier || 'std';
    const sideMat = new THREE.MeshStandardMaterial({
      color: sideTier === 'leg' ? 0xf59e0b : (sideTier === 'vip' ? 0xa855f7 : 0x475569),
      metalness: 0.80, roughness: 0.24, envMapIntensity: 1.3
    });
    sideMat.userData.disposable = true;
    const sPodX = fenderX + 0.24; // v5.9.3: Clean outward fender clearance (zero wheel clipping!)
    for (const s of [-1, 1]) {
      const podMount = new THREE.Group();
      podMount.position.set(s * (isHoverMech ? 1.18 : sPodX), isHoverMech ? 1.48 : 0.34, isHoverMech ? 0.14 : (side.id === 'wpn_side_siege_01' ? -0.32 : -0.14)); if (isHoverMech) podMount.scale.setScalar(0.64);
      const podFallback = new THREE.Group();
      podFallback.scale.setScalar(1.38);
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.88), sideMat);
      pod.geometry.userData.disposable = true;
      podFallback.add(pod);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.09), glowMat);
      cap.geometry.userData.disposable = true;
      cap.position.set(0, 0, -0.47);
      podFallback.add(cap);
      if (sideEvo.stage >= 2) {
        const sTrimMat = new THREE.MeshBasicMaterial({ color: sideEvo.auraHexInt });
        sTrimMat.userData.disposable = true;
        const sTrimGeo = new THREE.BoxGeometry(0.28, 0.05, 0.72);
        sTrimGeo.userData.disposable = true;
        const sTrim = new THREE.Mesh(sTrimGeo, sTrimMat);
        sTrim.position.set(0, 0.12, -0.02);
        podFallback.add(sTrim);
      }
      if (sideEvo.stage >= 3) {
        const upperPodGeo = new THREE.BoxGeometry(0.20, 0.18, 0.74);
        upperPodGeo.userData.disposable = true;
        const upperPod = new THREE.Mesh(upperPodGeo, sideMat);
        upperPod.position.set(0, 0.22, 0.04);
        podFallback.add(upperPod);
        const upperCapGeo = new THREE.BoxGeometry(0.16, 0.12, 0.08);
        upperCapGeo.userData.disposable = true;
        const upperCapMat = new THREE.MeshBasicMaterial({ color: sideEvo.auraHexInt });
        upperCapMat.userData.disposable = true;
        const upperCap = new THREE.Mesh(upperCapGeo, upperCapMat);
        upperCap.position.set(0, 0.22, -0.35);
        podFallback.add(upperCap);
      }
      podMount.add(podFallback);
      sideGroup.add(podMount);
      const isSiegeSide = Boolean(side.isSiege);
      const isMythSidePod = sideTier === 'mythic';
      const slimSideIds = new Set(['wpn_side_leg_04', 'wpn_side_leg_05', 'wpn_side_vip_10', 'wpn_side_myth_05']);
      let sideTargetSz = isSiegeSide
        ? (sideTier === 'leg' ? 1.32 : (sideTier === 'vip' ? 1.26 : 1.20))
        : (isMythSidePod ? 1.28 : (sideTier === 'leg' ? 1.36 : (sideTier === 'vip' ? 1.30 : 1.24)));
      if (slimSideIds.has(side.id)) sideTargetSz = 1.16;
      const isUnifiedMythWings = side?.id === 'wpn_side_myth_01' || side?.id === 'wpn_side_myth_02';
      if (isUnifiedMythWings) {
        if (podFallback) podFallback.visible = false;
      } else {
        modelLoader.attachIfAvailable('weapons', side.id, podMount, podFallback, {
          targetSize: sideTargetSz,
          baseY: -0.26,
          rotY: Math.PI,
          mirrorX: s > 0
        });
      }
      const localPt = new THREE.Vector3(s * sPodX, 0.42, -0.68);
      sideLocalPts.push(localPt);
      sideMounts.push({ mount: podMount, sign: s, localPt });
    }
    chassis.add(sideGroup);
    if (side?.id === 'wpn_side_myth_01' || side?.id === 'wpn_side_myth_02') {
      const wingCenterMount = new THREE.Group();
      const isMechCar = (car?.subType === 'mech' || car?.id === 'car_myth_02' || String(car?.id || '').startsWith('mech_myth_'));
      const isPhoenixWing = side.id === 'wpn_side_myth_02';
      wingCenterMount.position.set(0, isMechCar ? 0.88 : (isPhoenixWing ? 0.68 : 0.46), isMechCar ? 0.45 : (isPhoenixWing ? 0.34 : 0.22));
      if (isPhoenixWing) wingCenterMount.rotation.x = -0.32;
      sideGroup.add(wingCenterMount);
      modelLoader.attachIfAvailable('weapons', side.id, wingCenterMount, null, {
        targetSize: isPhoenixWing ? 2.15 : 2.28,
        baseY: -0.10,
        rotY: Math.PI
      });
    }
  }

  // Automatic .glb Car Model Hot-Swap + Custom Cosmetic Paint Tint (preserves UV texture detail!)
  modelLoader.attachIfAvailable('cars', car?.id, chassis, proceduralBody, {
    targetSize: (car?.subType === 'mech' || car?.id === 'car_myth_02' || String(car?.id || '').startsWith('mech_myth_')) ? 2.95 : 3.65,
    baseY: (car?.subType === 'mech' || car?.id === 'car_myth_02' || String(car?.id || '').startsWith('mech_myth_')) ? 0.22 : 0,
    rotY: Math.PI,
    turretGroup: (car?.subType === 'mech' || car?.id === 'car_myth_02' || String(car?.id || '').startsWith('mech_myth_')) ? null : turretGroup,
    sideMounts,
    onAttached: ({ clone }) => {
      if (!customPaintInt) return;
      const tintCol = new THREE.Color(customPaintInt);
      const white = new THREE.Color(0xffffff);
      const blended = white.clone().lerp(tintCol, 0.48);
      clone.traverse((ch) => {
        if (!ch.isMesh || !ch.material) return;
        const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
        const clonedMats = mats.map((m) => {
          const cm = m.clone();
          cm.userData.disposable = true;
          if (cm.color) cm.color.multiply(blended);
          if ('emissive' in cm && cm.emissive) {
            cm.emissive.setHex(customPaintInt);
            cm.emissiveIntensity = 0.14;
          }
          return cm;
        });
        ch.material = Array.isArray(ch.material) ? clonedMats : clonedMats[0];
      });
    }
  });

  // 3D Rear License Plate Mesh showing player's custom callsign (e.g. SY-001)
  const plateText = String(loadout?.cosmetics?.plate || 'SY-001').slice(0, 8);
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 160; pCanvas.height = 48;
  const pCtx = pCanvas.getContext('2d');
  pCtx.fillStyle = '#070e1d'; pCtx.fillRect(0, 0, 160, 48);
  pCtx.strokeStyle = customGlowInt ? cosGlowDef.hex : '#facc15'; pCtx.lineWidth = 4; pCtx.strokeRect(3, 3, 154, 42);
  pCtx.fillStyle = '#fef08a'; pCtx.font = '900 26px system-ui, sans-serif'; pCtx.textAlign = 'center'; pCtx.textBaseline = 'middle';
  pCtx.fillText(plateText, 80, 26);
  const pTex = new THREE.CanvasTexture(pCanvas);
  pTex.colorSpace = THREE.SRGBColorSpace;
  const plateMat = new THREE.MeshBasicMaterial({ map: pTex });
  plateMat.userData.disposable = true;
  const plateGeo = new THREE.PlaneGeometry(0.68, 0.21);
  plateGeo.userData.disposable = true;
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.set(0, 0.42, rearZ + 0.16);
  chassis.add(plateMesh);

  // v5.9.3: Calibrated Primary Turret Proportions (clean roof fit for Mortar, Thermal Storm & Starlight VIP!)
  const pNameAr = String(primary?.nameAr || '');
  let priTargetSz = priTier === 'mythic' ? 1.72 : (primary?.id === 'wpn_pri_leg_06' ? 1.68 : (priTier === 'leg' ? 1.58 : (priTier === 'vip' ? 1.46 : 1.38)));
  if (primary?.isSiege || pNameAr.includes('الهاون') || pNameAr.includes('العاصفة الحرارية')) priTargetSz = 1.28;
  else if (pNameAr.includes('طيف النجوم')) priTargetSz = 1.30;
  else if (primary?.id === 'wpn_pri_std_08' || pNameAr.includes('نابض بلازما')) priTargetSz = 1.14;
  modelLoader.attachIfAvailable('weapons', primary?.id, turretGroup, turretFallback, {
    targetSize: priTargetSz,
    baseY: -0.02,
    rotY: Math.PI,
    onAttached: ({ size, scale }) => {
      const yBarrel = Math.max(0.28, size.y * scale * 0.56);
      const zTip = Math.min(-0.88, -(size.z * scale * 0.52));
      for (const pt of muzzleLocalPts) {
        pt.y = yBarrel;
        pt.z = zTip;
      }
      if (muzzleLight) muzzleLight.position.set(0, yBarrel + 0.12, zTip - 0.12);
    }
  });

  // HD .webp Legendary Cyber-Energy Wings + Rotating Cosmic Ground Halo + Real PointLight!
  const auraGroup = new THREE.Group();
  if (tier === 'leg' || tier === 'mythic') {
    const wingsTex = loadTexture3D('assets/sprites/vfx/vfx_leg_cyber_wings.webp');
    const cosmicTex = loadTexture3D('assets/sprites/vfx/vfx_leg_cosmic_aura.webp');

    const wingsMat = new THREE.MeshBasicMaterial({
      map: wingsTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    wingsMat.userData.disposable = true;
    const wingsPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.3), wingsMat);
    wingsPlane.geometry.userData.disposable = true;
    wingsPlane.rotation.x = -Math.PI * 0.38;
    wingsPlane.position.set(0, 1.05, 0.42);
    auraGroup.add(wingsPlane);

    const haloMat = new THREE.MeshBasicMaterial({
      map: cosmicTex,
      color: pal.accent,
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    haloMat.userData.disposable = true;
    const haloPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), haloMat);
    haloPlane.geometry.userData.disposable = true;
    haloPlane.rotation.x = -Math.PI / 2;
    haloPlane.position.set(0, 0.08, 0.05);
    auraGroup.add(haloPlane);

    auraGroup.userData.wingsMesh = wingsPlane;
    auraGroup.userData.haloMesh = haloPlane;

    if (enablePointLights) {
      const auraLight = new THREE.PointLight(pal.accent, 2.4, 13);
      auraLight.position.set(0, 1.35, 0);
      auraGroup.add(auraLight);
    }
    chassis.add(auraGroup);
  }

  // Orbiting Distinct 3D Drone (4 Classes!)
  let droneRig = null;
  let droneGroup = null;
  if (drone) {
    droneRig = buildDroneRig3D(drone, loadout?.droneLv || 1);
    droneGroup = droneRig.group;
    droneGroup.position.set(1.85, 2.20, -0.3);
    root.add(droneGroup);
  }

  // Sleek Translucent Energy Shield Dome + Ground Ring + Magnet Ring
  const shDomeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide
  });
  shDomeMat.userData.disposable = true;
  const shieldDome = new THREE.Mesh(SHARED.shieldSphere, shDomeMat);
  shieldDome.scale.set(1.0, 0.65, 1.25);
  shieldDome.position.set(0, 0.72, 0);
  root.add(shieldDome);

  const armId = loadout?.armor?.id || '';
  const armTier = loadout?.armor?.tier || 'std';
  const LEG_ARMOR_PAL = {
    arm_leg_01: { dome: 0xf97316, cage: 0xfacc15, ring: 0xfb923c }, // Phoenix
    arm_leg_02: { dome: 0xfef08a, cage: 0xffffff, ring: 0xfacc15 }, // Supernova
    arm_leg_03: { dome: 0x38bdf8, cage: 0xfacc15, ring: 0x22d3ee }, // Omega
    arm_leg_04: { dome: 0x9333ea, cage: 0xfacc15, ring: 0xc084fc }, // Black Hole
    arm_leg_05: { dome: 0x6366f1, cage: 0xfacc15, ring: 0x38bdf8 }, // Galaxy
    arm_leg_06: { dome: 0xfef9c3, cage: 0xfacc15, ring: 0xffffff }, // Immortal
    arm_myth_01: { dome: 0xa855f7, cage: 0x38bdf8, ring: 0xfacc15 }, // Sovereign Rift Aegis
    arm_myth_02: { dome: 0x67e8f9, cage: 0xe0f2fe, ring: 0x38bdf8 }, // Reflective Frost Aegis
    arm_myth_03: { dome: 0x3b82f6, cage: 0xc084fc, ring: 0x38bdf8 }, // Magnetic Volt Aegis
    arm_myth_04: { dome: 0xf97316, cage: 0xfacc15, ring: 0xfef08a }, // Blazing Phoenix Aegis
    arm_myth_05: { dome: 0xfef08a, cage: 0xc084fc, ring: 0xffffff }  // Imperial Crown Aegis
  };
  const legPal = LEG_ARMOR_PAL[armId] || null;
  const armorShieldHex = legPal ? legPal.dome : (armTier === 'leg' ? 0xfacc15 : (armTier === 'vip' ? 0xc084fc : 0x38bdf8));
  shDomeMat.color.setHex(armorShieldHex);

  const shCageMat = new THREE.MeshBasicMaterial({
    color: legPal ? legPal.cage : armorShieldHex, wireframe: true, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  shCageMat.userData.disposable = true;
  const shieldCage = new THREE.Mesh(SHARED.shieldCageGeo, shCageMat);
  shieldCage.scale.set(1.02, 0.68, 1.28);
  shieldCage.position.set(0, 0.72, 0);
  root.add(shieldCage);

  const shRingMat = new THREE.MeshBasicMaterial({
    color: legPal ? legPal.ring : armorShieldHex, transparent: true, opacity: 0,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  shRingMat.userData.disposable = true;
  const shieldRing = new THREE.Mesh(SHARED.shieldRing, shRingMat);
  shieldRing.position.set(0, 0.14, 0);
  root.add(shieldRing);

  // v4.8.2 P2: 6 Bespoke 3D Legendary Armor Shield Signatures (Garage + Combat)
  const shieldLegFx = new THREE.Group();
  shieldLegFx.position.set(0, 0.72, 0);
  shieldLegFx.visible = false;
  const shieldLegParts = [];
  const addLegPart = (geo, col, baseOp, rx = 0, ry = 0, rz = 0, spin = [0, 0, 0], pos = [0, 0, 0], scl = [1, 1, 1], wire = false) => {
    const mat = new THREE.MeshBasicMaterial({
      color: col, transparent: true, opacity: 0, wireframe: wire,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    mat.userData.disposable = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(rx, ry, rz);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(scl[0], scl[1], scl[2]);
    shieldLegFx.add(mesh);
    shieldLegParts.push({ mesh, mat, baseOp, spinX: spin[0], spinY: spin[1], spinZ: spin[2] });
    return mesh;
  };
  if (armId === 'arm_leg_01') {
    // Phoenix: Swept blazing golden wings flanking the shield dome + solar ring
    const wingGeo = new THREE.ConeGeometry(0.42, 2.05, 4);
    wingGeo.userData.disposable = true;
    addLegPart(wingGeo, 0xf97316, 0.42, 0.25, 0.2, 1.05, [0, 0, 0], [-1.72, 0.35, 0.2], [1, 1, 0.28]);
    addLegPart(wingGeo, 0xf97316, 0.42, 0.25, -0.2, -1.05, [0, 0, 0], [1.72, 0.35, 0.2], [1, 1, 0.28]);
    addLegPart(wingGeo, 0xfacc15, 0.36, 0.35, 0.15, 1.28, [0, 0, 0], [-1.55, 0.05, 0.55], [0.85, 0.85, 0.22]);
    addLegPart(wingGeo, 0xfacc15, 0.36, 0.35, -0.15, -1.28, [0, 0, 0], [1.55, 0.05, 0.55], [0.85, 0.85, 0.22]);
    const phRing = new THREE.TorusGeometry(1.75, 0.045, 8, 28);
    phRing.userData.disposable = true;
    addLegPart(phRing, 0xfacc15, 0.58, Math.PI / 2, 0, 0, [0, 0, 1.8], [0, -0.15, 0], [1, 1.2, 1]);
  } else if (armId === 'arm_leg_02') {
    // Supernova: 3 angled white-gold plasma starburst rings
    const snRing = new THREE.TorusGeometry(1.78, 0.04, 8, 32);
    snRing.userData.disposable = true;
    addLegPart(snRing, 0xfef08a, 0.55, 0.72, 0.2, 0, [0.8, 1.4, 0.4]);
    addLegPart(snRing, 0xffffff, 0.48, -0.72, 0.6, 0, [-0.7, -1.5, 0.5], [0, 0, 0], [0.92, 0.92, 0.92]);
    addLegPart(snRing, 0xfacc15, 0.50, Math.PI / 2, 0, 0, [0, 0, 2.2], [0, 0.22, 0], [1.05, 1.18, 1]);
  } else if (armId === 'arm_leg_03') {
    // Omega Aegis: 6 orbiting hexagonal armor plates
    const hexOrbit = new THREE.Group();
    const plateGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.06, 6);
    plateGeo.userData.disposable = true;
    const plateMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15, transparent: true, opacity: 0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    plateMat.userData.disposable = true;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const pm = new THREE.Mesh(plateGeo, plateMat);
      pm.position.set(Math.cos(a) * 1.68, 0.12, Math.sin(a) * 1.92);
      pm.rotation.set(Math.PI / 2, 0, -a + Math.PI / 2);
      hexOrbit.add(pm);
    }
    shieldLegFx.add(hexOrbit);
    shieldLegParts.push({ mesh: hexOrbit, mat: plateMat, baseOp: 0.48, spinX: 0, spinY: 1.35, spinZ: 0 });
    const omRing = new THREE.TorusGeometry(1.72, 0.04, 6, 6);
    omRing.userData.disposable = true;
    addLegPart(omRing, 0x38bdf8, 0.58, Math.PI / 2, 0, 0, [0, 0, -1.6], [0, 0.48, 0]);
  } else if (armId === 'arm_leg_04') {
    // Black Hole Dome: Tilted blazing golden accretion disk + dark-violet event-horizon core
    const accGeo = new THREE.RingGeometry(1.48, 2.28, 36);
    accGeo.userData.disposable = true;
    addLegPart(accGeo, 0xfacc15, 0.58, Math.PI / 2 - 0.42, 0.22, 0, [0, 0, 2.4], [0, 0.15, 0]);
    const ehGeo = new THREE.TorusGeometry(1.62, 0.06, 10, 32);
    ehGeo.userData.disposable = true;
    addLegPart(ehGeo, 0xc084fc, 0.62, Math.PI / 2 + 0.35, -0.18, 0, [0, 0, -2.0], [0, 0.12, 0]);
    const coreGeo = new THREE.SphereGeometry(0.55, 12, 10);
    coreGeo.userData.disposable = true;
    addLegPart(coreGeo, 0x3b0764, 0.55, 0, 0, 0, [0, 1.5, 0], [0, 0.95, 0], [1, 0.35, 1]);
  } else if (armId === 'arm_leg_05') {
    // Galaxy Shield: Twin counter-rotating cosmic spiral rings + starlight nodes
    const galR1 = new THREE.TorusGeometry(1.92, 0.035, 8, 36);
    galR1.userData.disposable = true;
    addLegPart(galR1, 0x38bdf8, 0.52, Math.PI / 2 - 0.28, 0.15, 0, [0, 0, 1.5], [0, 0.18, 0]);
    addLegPart(galR1, 0xfacc15, 0.50, Math.PI / 2 + 0.28, -0.15, 0, [0, 0, -1.8], [0, 0.18, 0], [0.88, 0.88, 0.88]);
    const starOrbit = new THREE.Group();
    const starGeo = new THREE.OctahedronGeometry(0.14, 0);
    starGeo.userData.disposable = true;
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    starMat.userData.disposable = true;
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2;
      const sm = new THREE.Mesh(starGeo, starMat);
      sm.position.set(Math.cos(a) * 1.85, Math.sin(a * 2) * 0.32 + 0.25, Math.sin(a) * 1.85);
      starOrbit.add(sm);
    }
    shieldLegFx.add(starOrbit);
    shieldLegParts.push({ mesh: starOrbit, mat: starMat, baseOp: 0.78, spinX: 0, spinY: 2.1, spinZ: 0 });
  } else if (armId === 'arm_leg_06') {
    // Immortal Sovereign: Elevated golden Sovereign Crown Halo + celestial prism wings
    const crownGeo = new THREE.TorusGeometry(1.12, 0.055, 8, 24);
    crownGeo.userData.disposable = true;
    addLegPart(crownGeo, 0xfacc15, 0.72, Math.PI / 2, 0, 0, [0, 0, 1.6], [0, 1.05, 0]);
    const spikeOrbit = new THREE.Group();
    const spGeo = new THREE.ConeGeometry(0.11, 0.34, 4);
    spGeo.userData.disposable = true;
    const spMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    spMat.userData.disposable = true;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, spMat);
      sp.position.set(Math.cos(a) * 1.12, 1.24, Math.sin(a) * 1.12);
      spikeOrbit.add(sp);
    }
    shieldLegFx.add(spikeOrbit);
    shieldLegParts.push({ mesh: spikeOrbit, mat: spMat, baseOp: 0.75, spinX: 0, spinY: -1.4, spinZ: 0 });
    const diaWing = new THREE.OctahedronGeometry(0.55, 0);
    diaWing.userData.disposable = true;
    addLegPart(diaWing, 0xfef08a, 0.42, 0, 0, 0.4, [0, 1.2, 0], [-1.85, 0.45, 0.1], [0.55, 1.35, 0.25]);
    addLegPart(diaWing, 0xfef08a, 0.42, 0, 0, -0.4, [0, -1.2, 0], [1.85, 0.45, 0.1], [0.55, 1.35, 0.25]);
  } else if (armId === 'arm_myth_01') {
    const hexRing = new THREE.TorusGeometry(1.52, 0.06, 6, 6);
    hexRing.userData.disposable = true;
    addLegPart(hexRing, 0xc084fc, 0.78, Math.PI / 2, 0, 0, [0, 0, 1.8], [0, 0.45, 0]);
    const innerRing = new THREE.TorusGeometry(1.18, 0.045, 6, 6);
    innerRing.userData.disposable = true;
    addLegPart(innerRing, 0x38bdf8, 0.72, Math.PI / 2, 0, 0, [0, 0, -2.4], [0, 0.92, 0]);
  } else if (armId === 'arm_myth_02') {
    const frostHex = new THREE.TorusGeometry(1.58, 0.065, 6, 6);
    frostHex.userData.disposable = true;
    addLegPart(frostHex, 0x67e8f9, 0.82, Math.PI / 2, 0, 0, [0, 0, 2.2], [0, 0.55, 0]);
    const frostCrown = new THREE.TorusGeometry(1.05, 0.045, 6, 6);
    frostCrown.userData.disposable = true;
    addLegPart(frostCrown, 0xe0f2fe, 0.76, Math.PI / 2, 0, 0, [0, 0, -2.8], [0, 1.15, 0]);
  } else if (armId === 'arm_myth_03') {
    const magRing1 = new THREE.TorusGeometry(1.50, 0.055, 8, 24);
    magRing1.userData.disposable = true;
    addLegPart(magRing1, 0x38bdf8, 0.80, Math.PI / 3, 0, 0.35, [0, 2.4, 0], [0, 0.72, 0]);
    const magRing2 = new THREE.TorusGeometry(1.50, 0.055, 8, 24);
    magRing2.userData.disposable = true;
    addLegPart(magRing2, 0xc084fc, 0.80, -Math.PI / 3, 0, -0.35, [0, -2.4, 0], [0, 0.72, 0]);
  } else if (armId === 'arm_myth_04') {
    const fireHalo = new THREE.TorusGeometry(1.62, 0.07, 8, 20);
    fireHalo.userData.disposable = true;
    addLegPart(fireHalo, 0xf97316, 0.84, Math.PI / 2, 0, 0, [0, 0, 2.6], [0, 0.50, 0]);
    const goldWing = new THREE.TorusGeometry(1.24, 0.05, 6, 12);
    goldWing.userData.disposable = true;
    addLegPart(goldWing, 0xfacc15, 0.80, Math.PI / 2, 0, 0, [0, 0, -3.1], [0, 1.05, 0]);
  } else if (armId === 'arm_myth_05') {
    const imp1 = new THREE.TorusGeometry(1.68, 0.075, 6, 6);
    imp1.userData.disposable = true;
    addLegPart(imp1, 0xfacc15, 0.88, Math.PI / 2, 0, 0, [0, 0, 2.0], [0, 0.42, 0]);
    const imp2 = new THREE.TorusGeometry(1.38, 0.055, 8, 24);
    imp2.userData.disposable = true;
    addLegPart(imp2, 0xc084fc, 0.84, Math.PI / 2, 0, 0, [0, 0, -2.6], [0, 0.88, 0]);
    const imp3 = new THREE.TorusGeometry(0.95, 0.05, 6, 6);
    imp3.userData.disposable = true;
    addLegPart(imp3, 0xffffff, 0.86, Math.PI / 2, 0, 0, [0, 0, 3.4], [0, 1.32, 0]);
  }
  root.add(shieldLegFx);

  const magMat = new THREE.MeshBasicMaterial({
    color: 0xc084fc, transparent: true, opacity: 0,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  magMat.userData.disposable = true;
  const magnetRing = new THREE.Mesh(SHARED.magnetRing, magMat);
  magnetRing.position.set(0, 0.12, 0);
  root.add(magnetRing);

  // Tactical Lift-Finger Bullet-Time Overcharge Orb & Ground Ring (hidden until charging!)
  const ocOrbMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  ocOrbMat.userData.disposable = true;
  const overchargeOrb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), ocOrbMat);
  overchargeOrb.geometry.userData.disposable = true;
  overchargeOrb.position.set(0, 0.35, -1.15);
  overchargeOrb.visible = false;
  turretGroup.add(overchargeOrb);

  const ocRingMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15, transparent: true, opacity: 0,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  ocRingMat.userData.disposable = true;
  const overchargeRing = new THREE.Mesh(SHARED.shieldRing, ocRingMat);
  overchargeRing.position.set(0, 0.16, 0);
  overchargeRing.visible = false;
  root.add(overchargeRing);

  // Car Chassis 3D Evolution (EVO II+ Side Skirt Neon + EVO IV+ Rotating Ground Evolution Ring!)
  let carEvoRing = null;
  if (carEvo.stage >= 2) {
    const skirtMat = new THREE.MeshBasicMaterial({ color: carEvo.auraHexInt });
    skirtMat.userData.disposable = true;
    const skirtGeo = new THREE.BoxGeometry(0.08, 0.08, 2.35);
    skirtGeo.userData.disposable = true;
    for (const s of [-1, 1]) {
      const sk = new THREE.Mesh(skirtGeo, skirtMat);
      sk.position.set(s * (fenderX + 0.04), 0.20, 0);
      chassis.add(sk);
    }
  }
  if (carEvo.stage >= 4) {
    const cRingMat = new THREE.MeshBasicMaterial({
      color: carEvo.auraHexInt, transparent: true, opacity: 0.42,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    cRingMat.userData.disposable = true;
    const cRingGeo = new THREE.RingGeometry(1.75, 1.92, 28);
    cRingGeo.rotateX(-Math.PI / 2);
    cRingGeo.userData.disposable = true;
    carEvoRing = new THREE.Mesh(cRingGeo, cRingMat);
    carEvoRing.position.set(0, 0.09, 0.05);
    chassis.add(carEvoRing);
  }

  
  const carEvo25 = getEvolutionTier(loadout?.carLv || 1);
  const _evoHost = (typeof chassis !== 'undefined' && chassis) ? chassis : root;
  const evoCarMod = attachCarModularEvo(_evoHost, carEvo25, pal.accent);
  applyPbrPaintTier(_evoHost, carEvo25.subTier, carEvo25.auraHexInt, false);
  setTimeout(() => applyPbrPaintTier(_evoHost, carEvo25.subTier, carEvo25.auraHexInt, true), 260);
  return { evoAnim: evoCarMod.anim, carEvo25,
    root, chassis, turretGroup, turretBaseZ: tmZ, sideGroup, droneGroup, droneRig,
    wheels, flames, auraGroup, turretEvoHalo, carEvoRing,
    evoFlameHex: carEvo.flameHexInt, priEvo, carEvo, sideEvo,
    shieldDome, shieldCage, shieldRing, shieldLegFx, shieldLegParts, armorId: armId, armorShieldHex, magnetRing, underglowMesh, customGlowRainbow, muzzleLight,
    overchargeOrb, overchargeRing,
    muzzleLocalPts, sideLocalPts
  };
}

/**
 * Pure Solid Sculpted 3D Enemies, Civilians & Destructible Props
 */
export function buildEnemyRig3D(typeKey, variantCfg = null) {
  ensureSharedGeos();
  const root = new THREE.Group();
  let rotor = null;
  let leftBlink = null;
  let rightBlink = null;
  let laserBeam = null;

  const shadow = new THREE.Mesh(SHARED.shadowPlane, SHARED.shadowMat);
  const shScale = typeKey === 'truck' || typeKey === 'loot_truck' ? 1.15 : (typeKey === 'heli' ? 0.95 : 0.76);
  shadow.scale.setScalar(shScale);
  shadow.position.set(typeKey === 'heli' ? 0.65 : 0.1, 0.025, 0.1);
  root.add(shadow);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const fallback = new THREE.Group();
  bodyGroup.add(fallback);

  if (typeKey === 'bike') {
    // Evolving 4-Tier Enemy Bikes (Desert Raider -> Armored Trike -> Cyber Neon Jet -> Wheelless Hover-Bike!)
    const bTier = variantCfg?.tier || 1;
    const bMat = bTier === 1
      ? SHARED.enemyBikeMat
      : new THREE.MeshStandardMaterial({
          color: variantCfg?.bodyHex ?? 0x4d5d46,
          metalness: bTier >= 3 ? 0.86 : 0.72,
          roughness: bTier >= 3 ? 0.18 : 0.30,
          emissive: bTier >= 3 ? (variantCfg?.accentHex ?? 0x22d3ee) : 0x000000,
          emissiveIntensity: bTier >= 3 ? 0.22 : 0
        });
    if (bMat !== SHARED.enemyBikeMat) bMat.userData.disposable = true;
    const accMat = new THREE.MeshBasicMaterial({ color: variantCfg?.accentHex ?? 0xf43f5e });
    accMat.userData.disposable = true;

    if (variantCfg?.hover) {
      bodyGroup.position.y = 0.48;
      const hHull = new THREE.Mesh(SHARED.deltaJetGeo, bMat);
      hHull.scale.set(0.95, 1.35, 1.45); hHull.rotation.y = Math.PI;
      hHull.position.y = 0.34; fallback.add(hHull);
      const rider = new THREE.Mesh(SHARED.enemyRider, SHARED.glassMat);
      rider.position.set(0, 0.68, -0.05); fallback.add(rider);
      const hRing = new THREE.Mesh(SHARED.quadDiscGeo, accMat);
      hRing.scale.setScalar(2.6); hRing.position.y = 0.08; fallback.add(hRing);
    } else {
      const frame = new THREE.Mesh(SHARED.enemyBikeHull, bMat);
      frame.scale.set(bTier === 2 ? 1.45 : 1.0, 1.0, bTier >= 3 ? 1.18 : 1.0);
      frame.position.y = 0.46; frame.castShadow = true; fallback.add(frame);
      const rider = new THREE.Mesh(SHARED.enemyRider, SHARED.trimMat);
      rider.position.set(0, 0.90, -0.1); fallback.add(rider);
      if (bTier === 2) {
        const shield = new THREE.Mesh(SHARED.barrierStripe, SHARED.carbonMat);
        shield.scale.set(0.45, 1.8, 0.32); shield.position.set(0, 0.62, 0.82); fallback.add(shield);
        const gun = new THREE.Mesh(SHARED.droneBarrelGeo, SHARED.chromeMat);
        gun.position.set(0, 0.62, 1.05); fallback.add(gun);
      }
      for (const wz of [-0.68, 0.68]) {
        const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
        w.position.set(0, 0.28, wz); fallback.add(w);
        if (bTier >= 3) {
          const rim = new THREE.Mesh(SHARED.rimGeo, accMat);
          rim.scale.setScalar(0.88); rim.position.set(0, 0.28, wz); fallback.add(rim);
        }
      }
    }
    const hl = new THREE.Mesh(SHARED.blinkSphere, accMat);
    hl.position.set(0, 0.56, 0.92); fallback.add(hl);
  } else if (typeKey === 'car') {
    // AAA Sculpted Interceptor Enemy (carbon hood, alloy rims, headlights, tailbar, spoiler & roof turret!)
    const hull = new THREE.Mesh(SHARED.enemyCarHull, SHARED.enemyCarMat);
    hull.castShadow = true; fallback.add(hull);
    const hood = new THREE.Mesh(SHARED.carbonHoodGeo, SHARED.carbonMat);
    hood.scale.set(0.86, 1, 0.80); hood.position.set(0, 0.62, 0.72); hood.rotation.x = -0.15; fallback.add(hood);
    const glass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    glass.position.set(0, 0.86, 0.18); glass.rotation.x = -0.25; fallback.add(glass);
    const rGlass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    rGlass.scale.set(0.92, 0.8, 0.75); rGlass.position.set(0, 0.82, -0.58); rGlass.rotation.x = 0.25; fallback.add(rGlass);
    const spoiler = new THREE.Mesh(SHARED.barrierStripe, SHARED.carbonMat);
    spoiler.scale.set(0.72, 0.42, 0.46); spoiler.position.set(0, 0.92, -1.12); fallback.add(spoiler);
    const roofGun = new THREE.Mesh(SHARED.droneBarrelGeo, SHARED.chromeMat);
    roofGun.position.set(0, 1.04, 0.42); fallback.add(roofGun);
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(SHARED.blinkSphere, SHARED.headlightMat);
      hl.scale.set(1.2, 0.6, 0.6); hl.position.set(s * 0.48, 0.44, 1.28); fallback.add(hl);
      const tl = new THREE.Mesh(SHARED.blinkSphere, SHARED.tailMat);
      tl.scale.set(1.3, 0.55, 0.5); tl.position.set(s * 0.46, 0.52, -1.26); fallback.add(tl);
    }
    for (const [wx, wz] of [[-0.68, -0.78], [0.68, -0.78], [-0.68, 0.78], [0.68, 0.78]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.28, wz); fallback.add(w);
      const r = new THREE.Mesh(SHARED.rimGeo, SHARED.chromeMat);
      r.scale.setScalar(0.76); r.position.set(wx, 0.28, wz); fallback.add(r);
    }
    const bMatL = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });
    const bMatR = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });
    bMatL.userData.disposable = true; bMatR.userData.disposable = true;
    leftBlink = new THREE.Mesh(SHARED.blinkSphere, bMatL);
    leftBlink.position.set(-0.72, 0.56, 1.18);
    rightBlink = new THREE.Mesh(SHARED.blinkSphere, bMatR);
    rightBlink.position.set(0.72, 0.56, 1.18);
    fallback.add(leftBlink, rightBlink);
  } else if (typeKey === 'truck' || typeKey === 'loot_truck') {
    const isLoot = typeKey === 'loot_truck';
    const cargo = new THREE.Mesh(SHARED.enemyTruckCargo, isLoot ? SHARED.lootTruckMat : SHARED.enemyTruckMat);
    cargo.position.set(0, 0.92, -0.58); cargo.castShadow = true; fallback.add(cargo);
    for (const s of [-1, 1]) {
      const rail = new THREE.Mesh(SHARED.quadArmGeo, isLoot ? SHARED.yellowBasic : SHARED.chromeMat);
      rail.scale.set(2.15, 1.1, 1.0); rail.rotation.y = Math.PI / 2;
      rail.position.set(s * 0.95, 1.12, -0.58); fallback.add(rail);
      const hl = new THREE.Mesh(SHARED.blinkSphere, SHARED.headlightMat);
      hl.scale.set(1.2, 0.7, 0.7); hl.position.set(s * 0.62, 0.58, 1.82); fallback.add(hl);
      const stack = new THREE.Mesh(SHARED.droneBarrelGeo, SHARED.chromeMat);
      stack.rotation.x = Math.PI / 2; stack.scale.set(1.8, 1.8, 1.6);
      stack.position.set(s * 0.88, 1.38, 0.75); fallback.add(stack);
    }
    const bullbar = new THREE.Mesh(SHARED.barrierStripe, SHARED.chromeMat);
    bullbar.scale.set(0.84, 1.35, 0.38); bullbar.position.set(0, 0.48, 1.85); fallback.add(bullbar);
    const cab = new THREE.Mesh(SHARED.enemyTruckCab, SHARED.carbonMat);
    cab.position.set(0, 0.80, 1.24); cab.castShadow = true; fallback.add(cab);
    const cabGlass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    cabGlass.position.set(0, 0.98, 1.72); fallback.add(cabGlass);
    const turret = new THREE.Mesh(SHARED.enemyTruckTurret, isLoot ? SHARED.yellowBasic : SHARED.trimMat);
    turret.position.set(0, 1.56, -0.3); fallback.add(turret);
    const tBarrel = new THREE.Mesh(SHARED.barrelGeo, SHARED.chromeMat);
    tBarrel.scale.set(1.1, 1.1, 0.88); tBarrel.position.set(0, 1.58, 0.55); fallback.add(tBarrel);
    for (const [wx, wz] of [[-0.92, -1.25], [0.92, -1.25], [-0.92, 0.1], [0.92, 0.1], [-0.92, 1.35], [0.92, 1.35]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.30, wz); fallback.add(w);
      const r = new THREE.Mesh(SHARED.rimGeo, isLoot ? SHARED.yellowBasic : SHARED.chromeMat);
      r.scale.setScalar(0.75); r.position.set(wx, 0.30, wz); fallback.add(r);
    }
    if (!isLoot) {
      const lMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      lMat.userData.disposable = true;
      laserBeam = new THREE.Mesh(SHARED.laserPlane, lMat);
      laserBeam.position.set(0, 0.45, 15.5);
      root.add(laserBeam);
    }
  } else if (typeKey === 'heli') {
    // AAA Attack Gunship Silhouette (Angled nose, twin missile pods, tail stabilizer & translucent rotor blur disc!)
    bodyGroup.position.y = 3.2;
    const fuse = new THREE.Mesh(SHARED.enemyHeliBody, SHARED.heliMat);
    fuse.castShadow = true; fallback.add(fuse);
    const nose = new THREE.Mesh(SHARED.noseWedgeGeo, SHARED.heliMat);
    nose.scale.set(0.95, 1.4, 1.15); nose.position.set(0, -0.05, 1.35); nose.rotation.x = 0.28; fallback.add(nose);
    const glass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    glass.scale.set(0.85, 1.25, 1.05); glass.position.set(0, 0.14, 1.05); glass.rotation.x = -0.35; fallback.add(glass);
    const tail = new THREE.Mesh(SHARED.enemyHeliTail, SHARED.carbonMat);
    tail.position.set(0, 0.12, -1.85); fallback.add(tail);
    const tailFin = new THREE.Mesh(SHARED.barrierStripe, SHARED.heliMat);
    tailFin.scale.set(0.08, 4.2, 0.9); tailFin.position.set(0, 0.42, -2.55); fallback.add(tailFin);
    fallback.add(new THREE.Mesh(SHARED.enemyHeliWing, SHARED.carbonMat));
    for (const s of [-1, 1]) {
      const pod = new THREE.Mesh(SHARED.droneBarrelGeo, SHARED.trimMat);
      pod.scale.set(4.4, 4.4, 1.6); pod.position.set(s * 1.15, -0.16, 0.15); fallback.add(pod);
      const tip = new THREE.Mesh(SHARED.blinkSphere, SHARED.redGlow);
      tip.position.set(s * 1.15, -0.16, 0.65); fallback.add(tip);
    }

    rotor = new THREE.Group();
    rotor.position.set(0, 0.56, 0.1);
    rotor.add(new THREE.Mesh(SHARED.rotorBlade1, SHARED.chromeMat));
    rotor.add(new THREE.Mesh(SHARED.rotorBlade2, SHARED.chromeMat));
    const blurDisc = new THREE.Mesh(SHARED.quadDiscGeo, SHARED.rotorDiscMat);
    blurDisc.scale.setScalar(7.4);
    rotor.add(blurDisc);
    fallback.add(rotor);
  } else if (typeKey === 'fuel_truck') {
    const tankGeo = new THREE.CylinderGeometry(0.72, 0.72, 3.05, 12);
    tankGeo.rotateX(Math.PI / 2);
    tankGeo.userData.disposable = true;
    const tankMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.55, roughness: 0.30, emissive: 0x7f1d1d, emissiveIntensity: 0.28 });
    tankMat.userData.disposable = true;
    const tank = new THREE.Mesh(tankGeo, tankMat);
    tank.position.set(0, 1.02, -0.45); tank.castShadow = true; fallback.add(tank);
    for (const bz of [-1.2, -0.45, 0.3]) {
      const band = new THREE.Mesh(SHARED.barrelBand, SHARED.yellowBasic);
      band.scale.set(1.45, 0.85, 1.45);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 1.02, bz);
      fallback.add(band);
    }
    const cab = new THREE.Mesh(SHARED.enemyTruckCab, SHARED.carbonMat);
    cab.position.set(0, 0.80, 1.38); cab.castShadow = true; fallback.add(cab);
    const cabGlass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    cabGlass.position.set(0, 0.98, 1.86); fallback.add(cabGlass);
    for (const [wx, wz] of [[-0.92, -1.25], [0.92, -1.25], [-0.92, 0.1], [0.92, 0.1], [-0.92, 1.45], [0.92, 1.45]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.30, wz); fallback.add(w);
    }
  } else if (typeKey === 'ally_rescue') {
    // v3.9.10: Crisp White & Emerald Armored Rescue Ambulance (lightbar + medical cross!)
    // v6.0.3: Matte cool-silver ambulance chassis (ZERO blinding white sun-glare rectangle!)
    const ambBodyMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.22, roughness: 0.80, envMapIntensity: 0.24, emissive: 0x064e3b, emissiveIntensity: 0.06 });
    const ambStripeMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.55, roughness: 0.25, emissive: 0x10b981, emissiveIntensity: 0.42 });
    const ambCrossMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    ambBodyMat.userData.disposable = true;
    ambStripeMat.userData.disposable = true;
    ambCrossMat.userData.disposable = true;

    const vanBox = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.96, 2.75), ambBodyMat);
    vanBox.geometry.userData.disposable = true;
    vanBox.position.set(0, 0.78, -0.10); vanBox.castShadow = true; fallback.add(vanBox);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.52, 0.82), ambBodyMat);
    hood.geometry.userData.disposable = true;
    hood.position.set(0, 0.56, 1.48); fallback.add(hood);

    const glass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    glass.scale.set(1.32, 1.25, 0.65);
    glass.position.set(0, 0.96, 1.28); glass.rotation.x = -0.22; fallback.add(glass);

    // Emerald side rescue stripes
    for (const sx of [-0.81, 0.81]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 2.68), ambStripeMat);
      st.geometry.userData.disposable = true;
      st.position.set(sx, 0.64, -0.06); fallback.add(st);
    }
    // Glowing green roof lightbar & roof medical cross
    const lightbar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.24), ambCrossMat);
    lightbar.geometry.userData.disposable = true;
    lightbar.position.set(0, 1.32, 0.78); fallback.add(lightbar);

    const crossA = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.20), ambCrossMat);
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.04, 0.68), ambCrossMat);
    crossA.geometry.userData.disposable = true; crossB.geometry.userData.disposable = true;
    crossA.position.set(0, 1.28, -0.35); crossB.position.set(0, 1.28, -0.35);
    fallback.add(crossA, crossB);

    for (const [wx, wz] of [[-0.80, -0.88], [0.80, -0.88], [-0.80, 1.12], [0.80, 1.12]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.28, wz); fallback.add(w);
      const r = new THREE.Mesh(SHARED.rimGeo, SHARED.chromeMat);
      r.scale.setScalar(0.76); r.position.set(wx, 0.28, wz); fallback.add(r);
    }
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false });
    beaconMat.userData.disposable = true;
    const beaconRing = new THREE.Mesh(SHARED.shieldRing, beaconMat);
    beaconRing.scale.setScalar(1.22);
    beaconRing.position.set(0, 0.14, 0);
    root.add(beaconRing);
    root.userData.rescueRing = beaconRing;
  } else if (typeKey === 'mine') {
    // 5 Biome-Adaptive Mines (Steel / Cryo Crystal / Magma Cluster / Acid Canister / Cosmic EMP Ring!)
    const mk = variantCfg?.mineKind || 'mine_steel';
    const mBodyMat = new THREE.MeshStandardMaterial({
      color: variantCfg?.bodyHex ?? 0x334155,
      metalness: 0.78, roughness: 0.28,
      emissive: mk === 'mine_magma' ? 0x7c2d12 : (mk === 'mine_cryo' ? 0x0369a1 : 0x000000),
      emissiveIntensity: mk === 'mine_magma' ? 0.55 : (mk === 'mine_cryo' ? 0.35 : 0)
    });
    mBodyMat.userData.disposable = true;
    const mCoreMat = new THREE.MeshBasicMaterial({ color: variantCfg?.coreHex ?? 0xf43f5e });
    mCoreMat.userData.disposable = true;
    const mine = new THREE.Mesh(SHARED.mineGeo, mBodyMat);
    mine.position.y = 0.55; fallback.add(mine);
    const core = new THREE.Mesh(SHARED.mineCore, mCoreMat);
    core.scale.setScalar(mk === 'mine_magma' ? 1.35 : 1.1);
    core.position.y = 0.94; fallback.add(core);
    if (mk === 'mine_emp_void' || mk === 'mine_cryo' || mk === 'mine_acid') {
      const ringMat = new THREE.MeshBasicMaterial({
        color: variantCfg?.coreHex ?? 0xc084fc, transparent: true, opacity: 0.72,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
      ringMat.userData.disposable = true;
      const mRing = new THREE.Mesh(SHARED.shieldRing, ringMat);
      mRing.scale.setScalar(mk === 'mine_emp_void' ? 0.85 : 0.65);
      mRing.position.y = 0.16;
      root.add(mRing);
      rotor = mRing;
    }
  } else if (typeKey === 'mlrs_truck') {
    // NEW ENEMY CLASS: 3-Tier MLRS Multiple-Launch Rocket Truck (Military / Hazard / Imperial Omega!)
    const mTier = variantCfg?.tier || 1;
    const bedMat = new THREE.MeshStandardMaterial({
      color: variantCfg?.bodyHex ?? 0x3f4f3c,
      metalness: mTier >= 3 ? 0.86 : 0.68,
      roughness: mTier >= 3 ? 0.22 : 0.34
    });
    bedMat.userData.disposable = true;
    const tipMat = new THREE.MeshBasicMaterial({ color: variantCfg?.accentHex ?? 0xef4444 });
    tipMat.userData.disposable = true;

    const bed = new THREE.Mesh(SHARED.enemyTruckCargo, bedMat);
    bed.scale.set(1.0, 0.72, 1.0);
    bed.position.set(0, 0.74, -0.52); bed.castShadow = true; fallback.add(bed);
    const cab = new THREE.Mesh(SHARED.enemyTruckCab, SHARED.carbonMat);
    cab.position.set(0, 0.80, 1.30); cab.castShadow = true; fallback.add(cab);
    const cabGlass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    cabGlass.position.set(0, 0.98, 1.78); fallback.add(cabGlass);

    const rack = new THREE.Group();
    rack.position.set(0, 1.56, -0.55);
    rack.rotation.x = 0.42;
    const podBox = new THREE.Mesh(SHARED.enemyTruckTurret, bedMat);
    podBox.scale.set(2.0, 1.85, 1.65);
    rack.add(podBox);
    for (const rx of [-0.42, 0, 0.42]) {
      for (const ry of [-0.14, 0.14]) {
        const tip = new THREE.Mesh(SHARED.blinkSphere, tipMat);
        tip.scale.setScalar(0.82);
        tip.position.set(rx, ry, 0.84);
        rack.add(tip);
      }
    }
    fallback.add(rack);
    for (const [wx, wz] of [[-0.92, -1.25], [0.92, -1.25], [-0.92, 0.1], [0.92, 0.1], [-0.92, 1.35], [0.92, 1.35]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.30, wz); fallback.add(w);
    }
    const lMat = new THREE.MeshBasicMaterial({ color: variantCfg?.accentHex ?? 0xf97316, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    lMat.userData.disposable = true;
    laserBeam = new THREE.Mesh(SHARED.laserPlane, lMat);
    laserBeam.position.set(0, 0.46, 15.5);
    root.add(laserBeam);
  } else if (typeKey === 'barrel') {
    const cyl = new THREE.Mesh(SHARED.barrelCyl, SHARED.barrelMat);
    cyl.position.y = 0.6; cyl.castShadow = true; fallback.add(cyl);
    const band = new THREE.Mesh(SHARED.barrelBand, SHARED.yellowBasic);
    band.position.y = 0.62; fallback.add(band);
  } else if (typeKey === 'shield_carrier') {
    // TACTICAL CLASS 1: SHIELD CARRIER (Projects 50% protective dome to nearby enemies!)
    const scMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, metalness: 0.82, roughness: 0.24, emissive: 0x0369a1, emissiveIntensity: 0.32 });
    scMat.userData.disposable = true;
    const hull = new THREE.Mesh(SHARED.enemyTruckCargo, scMat);
    hull.scale.set(0.95, 0.78, 0.92); hull.position.set(0, 0.74, 0); hull.castShadow = true; fallback.add(hull);
    const genCore = new THREE.Mesh(SHARED.droneLegCoreGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    genCore.material.userData.disposable = true;
    genCore.scale.setScalar(1.45); genCore.position.set(0, 1.62, 0); fallback.add(genCore);
    rotor = genCore;
    for (const [wx, wz] of [[-0.86, -0.95], [0.86, -0.95], [-0.86, 0.95], [0.86, 0.95]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.28, wz); fallback.add(w);
    }
    const auraMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    auraMat.userData.disposable = true;
    const auraRing = new THREE.Mesh(SHARED.shieldRing, auraMat);
    auraRing.scale.setScalar(3.3); auraRing.position.set(0, 0.16, 0);
    root.add(auraRing);
    root.userData.shieldAuraRing = auraRing;
  } else if (typeKey === 'suicide_drone') {
    // TACTICAL CLASS 2: SUICIDE LOCK-ON DRONE (Flashes red laser sight then dashes at player!)
    bodyGroup.position.y = 1.55;
    const sdMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.84, roughness: 0.22, emissive: 0xef4444, emissiveIntensity: 0.45 });
    sdMat.userData.disposable = true;
    const delta = new THREE.Mesh(SHARED.deltaJetGeo, sdMat);
    delta.scale.set(1.25, 1.25, 1.35); delta.rotation.y = Math.PI;
    fallback.add(delta);
    const warhead = new THREE.Mesh(SHARED.mineCore, SHARED.redGlow);
    warhead.scale.setScalar(1.2); warhead.position.set(0, 0.12, 0.55); fallback.add(warhead);
    const lMat = new THREE.MeshBasicMaterial({ color: 0xff1e42, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    lMat.userData.disposable = true;
    laserBeam = new THREE.Mesh(SHARED.laserPlane, lMat);
    laserBeam.position.set(0, 0.48, 15.5);
    root.add(laserBeam);
  } else if (typeKey === 'mortar_truck') {
    // TACTICAL CLASS 3: HEAVY MORTAR ARTILLERY TRUCK (Launches arcing shells with ground reticles!)
    const mtMat = new THREE.MeshStandardMaterial({ color: 0x3f4f3c, metalness: 0.68, roughness: 0.36 });
    mtMat.userData.disposable = true;
    const bed = new THREE.Mesh(SHARED.enemyTruckCargo, mtMat);
    bed.position.set(0, 0.88, -0.52); bed.castShadow = true; fallback.add(bed);
    const cab = new THREE.Mesh(SHARED.enemyTruckCab, SHARED.carbonMat);
    cab.position.set(0, 0.78, 1.28); cab.castShadow = true; fallback.add(cab);
    const tubeGeo = new THREE.CylinderGeometry(0.24, 0.30, 1.85, 10);
    tubeGeo.userData.disposable = true;
    const tube = new THREE.Mesh(tubeGeo, SHARED.chromeMat);
    tube.position.set(0, 1.82, -0.58); tube.rotation.x = 0.58;
    fallback.add(tube);
    const collar = new THREE.Mesh(SHARED.barrelBand, SHARED.orangeBasic);
    collar.scale.set(0.68, 0.8, 0.68); collar.position.set(0, 2.25, -0.25); collar.rotation.x = 0.58;
    fallback.add(collar);
    for (const [wx, wz] of [[-0.92, -1.25], [0.92, -1.25], [-0.92, 0.1], [0.92, 0.1], [-0.92, 1.35], [0.92, 1.35]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.30, wz); fallback.add(w);
    }
  } else if (typeKey === 'barrier') {
    // v6.0.4: Sculpted AAA Armored Tactical Energy Barricade (angled bunker base + twin stanchions + crimson energy rails!)
    const bDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b, metalness: 0.78, roughness: 0.34, envMapIntensity: 0.9
    });
    const bTrimMat = new THREE.MeshStandardMaterial({
      color: 0x475569, metalness: 0.82, roughness: 0.28
    });
    const bLaserMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.82,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const bWarnMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    bDarkMat.userData.disposable = true;
    bTrimMat.userData.disposable = true;
    bLaserMat.userData.disposable = true;
    bWarnMat.userData.disposable = true;

    // Angled heavy armor base
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.36, 0.82), bDarkMat);
    baseMesh.geometry.userData.disposable = true;
    baseMesh.position.set(0, 0.18, 0);
    baseMesh.castShadow = true;
    fallback.add(baseMesh);

    const slopeMesh = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 0.56), bTrimMat);
    slopeMesh.geometry.userData.disposable = true;
    slopeMesh.position.set(0, 0.44, 0);
    fallback.add(slopeMesh);

    // Twin armored emitter stanchions on left & right ends
    for (const sx of [-0.94, 0.94]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.44), bDarkMat);
      post.geometry.userData.disposable = true;
      post.position.set(sx, 0.54, 0);
      post.castShadow = true;
      fallback.add(post);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.48), bWarnMat);
      cap.geometry.userData.disposable = true;
      cap.position.set(sx, 1.08, 0);
      fallback.add(cap);
    }

    // Twin glowing crimson plasma barrier rails + translucent energy shield pane
    for (const ly of [0.68, 0.94]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.08, 0.08), bLaserMat);
      rail.geometry.userData.disposable = true;
      rail.position.set(0, ly, 0);
      fallback.add(rail);
    }
    const fieldMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.22,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    fieldMat.userData.disposable = true;
    const fieldPane = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.52), fieldMat);
    fieldPane.geometry.userData.disposable = true;
    fieldPane.position.set(0, 0.80, 0);
    fallback.add(fieldPane);
  } else {
    // AAA Sculpted Civilian Traffic Sedan (distinct front/rear windows, warm headlights, crimson brake lights & silver rims!)
    const mat = SHARED.civMats[Math.floor(Math.random() * SHARED.civMats.length)];
    const hull = new THREE.Mesh(SHARED.enemyCarHull, mat);
    hull.castShadow = true; fallback.add(hull);
    const fGlass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    fGlass.position.set(0, 0.86, 0.22); fGlass.rotation.x = -0.22; fallback.add(fGlass);
    const rGlass = new THREE.Mesh(SHARED.enemyGlass, SHARED.glassMat);
    rGlass.scale.set(0.92, 0.85, 0.72); rGlass.position.set(0, 0.84, -0.54); rGlass.rotation.x = 0.22; fallback.add(rGlass);
    const trim = new THREE.Mesh(SHARED.barrierStripe, SHARED.trimMat);
    trim.scale.set(0.62, 0.55, 0.22); trim.position.set(0, 0.34, 1.28); fallback.add(trim);
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(SHARED.blinkSphere, SHARED.headlightMat);
      hl.scale.set(1.0, 0.55, 0.5); hl.position.set(s * 0.45, 0.46, 1.26); fallback.add(hl);
      const tl = new THREE.Mesh(SHARED.blinkSphere, SHARED.tailMat);
      tl.scale.set(1.25, 0.55, 0.5); tl.position.set(s * 0.45, 0.50, -1.26); fallback.add(tl);
    }
    for (const [wx, wz] of [[-0.68, -0.78], [0.68, -0.78], [-0.68, 0.78], [0.68, 0.78]]) {
      const w = new THREE.Mesh(SHARED.smallWheelGeo, SHARED.tireMat);
      w.position.set(wx, 0.28, wz); fallback.add(w);
      const r = new THREE.Mesh(SHARED.rimGeo, SHARED.chromeMat);
      r.scale.setScalar(0.72); r.position.set(wx, 0.28, wz); fallback.add(r);
    }
  }

  // Distinct 5-Act Enemy Car Armor Colors & Accent Trim (Acts 2..5)!
  if (typeKey === 'car' && variantCfg && variantCfg.tier > 1) {
    const tierCarMat = new THREE.MeshStandardMaterial({
      color: variantCfg.bodyHex ?? 0x475569,
      metalness: variantCfg.tier >= 3 ? 0.86 : 0.72,
      roughness: variantCfg.tier >= 3 ? 0.20 : 0.28,
      emissive: variantCfg.tier >= 3 ? (variantCfg.accentHex ?? 0x22d3ee) : 0x000000,
      emissiveIntensity: variantCfg.tier >= 3 ? 0.18 : 0
    });
    tierCarMat.userData.disposable = true;
    fallback.traverse((ch) => {
      if (ch.isMesh && ch.material === SHARED.enemyCarMat) ch.material = tierCarMat;
    });
    const accStripMat = new THREE.MeshBasicMaterial({ color: variantCfg.accentHex ?? 0xfacc15 });
    accStripMat.userData.disposable = true;
    const trim = new THREE.Mesh(SHARED.barrierStripe, accStripMat);
    trim.scale.set(0.62, 0.22, 0.22); trim.position.set(0, 0.98, -0.05);
    fallback.add(trim);
  }

  // Automatic Plug & Play .glb Enemy Swap (exact variantId first -> prefix fallback)!
  const enemyGlbId = typeKey === 'mine' ? null : modelLoader.getEnemyModelId(typeKey, variantCfg?.modelId || null);
  if (enemyGlbId) {
    const isBigVeh = typeKey === 'truck' || typeKey === 'loot_truck' || typeKey === 'mlrs_truck' || typeKey === 'mortar_truck' || typeKey === 'fuel_truck' || typeKey === 'shield_carrier';
    const enemyTargetSize = isBigVeh ? 4.4 : (typeKey === 'heli' ? 3.5 : (typeKey === 'bike' || typeKey === 'suicide_drone' ? 2.2 : (typeKey === 'mine' ? 1.55 : 3.25)));
      modelLoader.attachIfAvailable('enemies', enemyGlbId, bodyGroup, fallback, {
        targetSize: typeKey === 'sniper' ? 3.9 : enemyTargetSize,
        baseY: 0,
        rotY: 0,
        onAttached: ({ clone }) => {
          // v6.0.3: Preserve 100% pure PBR on enemies, while taming harsh sun glare on white rescue ambulance GLB!
          clone.traverse((ch) => {
            if (ch.isMesh && ch.material) {
              ch.userData._ieEnemyGlbMesh = true;
              if (typeKey === 'ally_rescue') {
                const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
                const calmed = mats.map((m) => {
                  const cm = m.clone();
                  cm.userData.disposable = true;
                  if ('roughness' in cm) cm.roughness = Math.max(cm.roughness ?? 0.5, 0.78);
                  if ('metalness' in cm) cm.metalness = Math.min(cm.metalness ?? 0.3, 0.18);
                  if ('envMapIntensity' in cm) cm.envMapIntensity = 0.24;
                  if (cm.color) cm.color.multiplyScalar(0.76);
                  return cm;
                });
                ch.material = Array.isArray(ch.material) ? calmed : calmed[0];
              }
            }
          });
        }
      });
  }

  // True Silhouette 50ms Hit-Flash (Zero per-enemy material allocation, zero floating boxes!)
  const flashTargets = [];
  const collectFlashMeshes = (node) => {
    node.traverse((ch) => {
      if (ch.isMesh && ch.material && ch.material !== SHARED.tireMat && ch.material !== SHARED.glassMat) {
        flashTargets.push({ mesh: ch, origMat: ch.material });
      }
    });
  };
  collectFlashMeshes(fallback);
  let _flashing = false;
  const setHitFlash = (on) => {
    const want = Boolean(on);
    if (want === _flashing) return;
    _flashing = want;
    for (let i = 0; i < flashTargets.length; i++) {
      const t = flashTargets[i];
      t.mesh.material = want ? SHARED.silhouetteFlashMat : t.origMat;
    }
  };

  if (variantCfg?.eliteStars >= 4) {
    const isApex5 = variantCfg.eliteStars >= 5;
    const eScale = variantCfg.scale || (isApex5 ? 1.40 : 1.22);
    bodyGroup.scale.setScalar(eScale);
    const hCol = variantCfg.haloHex || (isApex5 ? 0xfacc15 : 0x38bdf8);
    const eRingMat = new THREE.MeshBasicMaterial({
      color: hCol, transparent: true, opacity: isApex5 ? 0.85 : 0.65,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    eRingMat.userData.disposable = true;
    const eRing = new THREE.Mesh(SHARED.shieldRing, eRingMat);
    eRing.scale.setScalar(isApex5 ? 1.42 : 1.15);
    eRing.position.set(0, 0.14, 0);
    root.add(eRing);
    root.userData.eliteRing1 = eRing;
    if (isApex5) {
      const cGeo = new THREE.TorusGeometry(1.55, 0.08, 8, 28);
      cGeo.rotateX(Math.PI / 2);
      cGeo.userData.disposable = true;
      const cMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15, transparent: true, opacity: 0.88,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      cMat.userData.disposable = true;
      const crown = new THREE.Mesh(cGeo, cMat);
      crown.position.set(0, 2.35, 0);
      root.add(crown);
      root.userData.eliteCrown = crown;
    }
  }

  return { root, bodyGroup, rotor, leftBlink, rightBlink, laserBeam, setHitFlash, _collectFlashMeshes: collectFlashMeshes };
}

/**
 * Pure Solid Sculpted 3D Boss War Machine + Auto .glb Swap!
 */
/**
 * Flaming Tumbling 3D Vehicle Wreck for Chain-Kill Destructive Physics (Decision 15)
 */
export function buildWreckMesh3D() {
  ensureSharedGeos();
  const grp = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.55, roughness: 0.78, emissive: 0x7c2d12, emissiveIntensity: 0.55 });
  hullMat.userData.disposable = true;
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 2.15), hullMat);
  hull.geometry.userData.disposable = true;
  grp.add(hull);
  const fireMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  fireMat.userData.disposable = true;
  const fire = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), fireMat);
  fire.geometry.userData.disposable = true;
  fire.position.y = 0.45;
  grp.add(fire);
  return grp;
}

export function buildBossRig3D(bossCfg) {
  ensureSharedGeos();
  const root = new THREE.Group();
  const fallback = new THREE.Group();
  root.add(fallback);

  const accentHex = parseInt((bossCfg?.accentColor || '#f59e0b').replace('#', ''), 16);
  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b, bumpMap: getPanelBumpTexture(), bumpScale: 0.03,
    metalness: 0.86, roughness: 0.22, envMapIntensity: 1.35
  });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.80, roughness: 0.28, envMapIntensity: 1.3 });
  const ruinMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.45, roughness: 0.82 });
  const glowMat = new THREE.MeshBasicMaterial({ color: accentHex });
  armorMat.userData.disposable = true;
  plateMat.userData.disposable = true;
  ruinMat.userData.disposable = true;
  glowMat.userData.disposable = true;

  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.55, 4.4), armorMat);
  hull.geometry.userData.disposable = true;
  hull.position.y = 1.15; hull.castShadow = true;
  fallback.add(hull);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.82, 2.8), plateMat);
  deck.geometry.userData.disposable = true;
  deck.position.set(0, 2.25, -0.2); deck.castShadow = true;
  fallback.add(deck);

  const trimFront = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.22, 0.25), glowMat);
  trimFront.geometry.userData.disposable = true;
  trimFront.position.set(0, 1.35, 2.25);
  fallback.add(trimFront);

  const bArch = bossCfg?.archetype || 'heavy';
  if (bArch === 'aerial') {
    const wingGeo = new THREE.BoxGeometry(8.2, 0.24, 1.45);
    wingGeo.userData.disposable = true;
    const wing = new THREE.Mesh(wingGeo, plateMat);
    wing.position.set(0, 1.85, -0.1);
    fallback.add(wing);
    for (const sx of [-3.1, 3.1]) {
      const disc = new THREE.Mesh(SHARED.quadDiscGeo, SHARED.rotorDiscMat);
      disc.scale.setScalar(6.5); disc.position.set(sx, 2.65, -0.1);
      fallback.add(disc);
    }
  } else if (bArch === 'drill') {
    const drillGeo = new THREE.ConeGeometry(1.15, 2.4, 8);
    drillGeo.rotateX(Math.PI / 2);
    drillGeo.userData.disposable = true;
    const drill = new THREE.Mesh(drillGeo, SHARED.chromeMat);
    drill.position.set(0, 1.15, 3.35);
    fallback.add(drill);
  } else if (bArch === 'omega' || bArch === 'molten') {
    const haloGeo = new THREE.TorusGeometry(3.6, 0.16, 8, 28);
    haloGeo.rotateX(Math.PI / 2);
    haloGeo.userData.disposable = true;
    const halo = new THREE.Mesh(haloGeo, glowMat);
    halo.position.set(0, 2.45, 0);
    fallback.add(halo);
  }

  for (const sx of [-2.95, 2.95]) {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.05, 4.7), SHARED.tireMat);
    tread.geometry.userData.disposable = true;
    tread.position.set(sx, 0.58, 0);
    fallback.add(tread);
  }

  // Exposed / Shielded Central Core
  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 1), glowMat);
  coreMesh.geometry.userData.disposable = true;
  coreMesh.position.set(0, 2.78, 0.65);
  root.add(coreMesh);

  // Phase 1 Core Protective Energy Shield (shatters once both turrets are destroyed!)
  const coreShieldMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.34,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  coreShieldMat.userData.disposable = true;
  const coreShieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.42, 16, 12), coreShieldMat);
  coreShieldMesh.geometry.userData.disposable = true;
  coreShieldMesh.position.copy(coreMesh.position);
  root.add(coreShieldMesh);

  // Destructible Multi-Part Left & Right Turrets (Intact + Smoldering Ruin State!)
  const makeTurret = (sx) => {
    const tg = new THREE.Group();
    tg.position.set(sx * 2.25, 1.98, 1.25);

    const intact = new THREE.Group();
    // Sleek sculpted chamfered octagonal pod fallback (ZERO crude rectangular boxes while .glb streams!)
    const procTurret = new THREE.Group();
    const podBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.52, 8), plateMat);
    podBase.geometry.userData.disposable = true;
    const podMantlet = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.96, 8), armorMat);
    podMantlet.geometry.userData.disposable = true;
    podMantlet.rotation.x = Math.PI / 2;
    podMantlet.position.set(0, 0.08, 0.35);
    procTurret.add(podBase, podMantlet);
    for (const bx of [-0.20, 0.20]) {
      const barrel = new THREE.Mesh(SHARED.barrelGeo, SHARED.chromeMat);
      barrel.scale.set(1.35, 1.35, 1.30);
      barrel.position.set(bx, 0.08, 1.15);
      procTurret.add(barrel);
      const tip = new THREE.Mesh(SHARED.mineCore, glowMat);
      tip.scale.setScalar(0.56);
      tip.position.set(bx, 0.08, 1.88);
      procTurret.add(tip);
    }
    intact.add(procTurret);

    // v6.0.5: Hot-swap authentic bundled PBR weapon .glb matched to each Boss archetype (0 KB added!)
    const bIdStr = String(bossCfg?.id || '');
    let turretWpnId = 'wpn_pri_std_04';
    if (bArch === 'aerial' || /heli|gunship|mothership/.test(bIdStr)) turretWpnId = 'wpn_pri_siege_01';
    else if (bArch === 'molten' || /ignis|molten|meteor|solar/.test(bIdStr)) turretWpnId = 'wpn_pri_siege_leg_01';
    else if (/laser|prism|isotope/.test(bIdStr)) turretWpnId = 'wpn_pri_leg_04';
    else if (/cryo|zero/.test(bIdStr)) turretWpnId = 'wpn_pri_std_08';
    else if (/void|gravity|chrono|phantom|omega|emperor|warden/.test(bIdStr)) turretWpnId = 'wpn_pri_myth_02';
    else if (/storm|zeus|swamp|venom/.test(bIdStr)) turretWpnId = 'wpn_pri_leg_02';

    modelLoader.attachIfAvailable('weapons', turretWpnId, intact, procTurret, {
      targetSize: 2.15,
      baseY: -0.32,
      rotY: 0,
      mirrorX: sx > 0
    });
    tg.add(intact);

    const ruin = new THREE.Group();
    const crater = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.72, 0.34, 8), ruinMat);
    crater.geometry.userData.disposable = true;
    crater.position.y = -0.18;
    ruin.add(crater);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
    emberMat.userData.disposable = true;
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), emberMat);
    ember.geometry.userData.disposable = true;
    ember.position.y = -0.02;
    ruin.add(ember);
    ruin.visible = false;
    tg.add(ruin);

    tg.userData.intact = intact;
    tg.userData.ruin = ruin;
    root.add(tg);
    return tg;
  };

  const leftTurret = makeTurret(-1);
  const rightTurret = makeTurret(1);

  // Phase 2 & 3 Sweeping Laser Beam + Red Telegraph Warning Line!
  const sweepLaserGroup = new THREE.Group();
  sweepLaserGroup.position.set(0, 1.05, 1.2);

  const sweepWarnMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
  });
  sweepWarnMat.userData.disposable = true;
  const warnGeo = new THREE.PlaneGeometry(0.45, 38);
  warnGeo.rotateX(-Math.PI / 2);
  const sweepWarnMesh = new THREE.Mesh(warnGeo, sweepWarnMat);
  sweepWarnMesh.geometry.userData.disposable = true;
  sweepWarnMesh.position.set(0, 0.08, 19);
  sweepLaserGroup.add(sweepWarnMesh);

  const sweepBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
  });
  sweepBeamMat.userData.disposable = true;
  const beamOuterMat = new THREE.MeshBasicMaterial({
    color: accentHex, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
  });
  beamOuterMat.userData.disposable = true;
  const beamCoreGeo = new THREE.PlaneGeometry(0.76, 40);
  beamCoreGeo.rotateX(-Math.PI / 2);
  const beamCoreMesh = new THREE.Mesh(beamCoreGeo, sweepBeamMat);
  beamCoreMesh.geometry.userData.disposable = true;
  beamCoreMesh.position.set(0, 0.25, 19);
  sweepLaserGroup.add(beamCoreMesh);

  const beamOuterGeo = new THREE.PlaneGeometry(1.56, 40);
  beamOuterGeo.rotateX(-Math.PI / 2);
  const beamOuterMesh = new THREE.Mesh(beamOuterGeo, beamOuterMat);
  beamOuterMesh.geometry.userData.disposable = true;
  beamOuterMesh.position.set(0, 0.22, 19);
  sweepLaserGroup.add(beamOuterMesh);

  sweepLaserGroup.visible = false;
  root.add(sweepLaserGroup);

  const shadow = new THREE.Mesh(SHARED.shadowPlane, SHARED.shadowMat);
  shadow.scale.set(2.9, 1, 1.8);
  shadow.position.y = 0.04;
  root.add(shadow);

  // Sleek Holographic Laser Target Reticles (activated when a real textured .glb Boss loads!)
  const makeTargetReticle = (innerR, outerR, hexCol) => {
    const g = new THREE.Group();
    const rGeo = new THREE.RingGeometry(innerR, outerR, 28);
    rGeo.rotateX(-Math.PI / 2);
    rGeo.userData.disposable = true;
    const rMat = new THREE.MeshBasicMaterial({
      color: hexCol, transparent: true, opacity: 0.78,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    rMat.userData.disposable = true;
    const ring = new THREE.Mesh(rGeo, rMat);
    g.add(ring);
    g.userData.mat = rMat;
    g.visible = false;
    return g;
  };

  const leftReticle = makeTargetReticle(0.68, 0.86, 0xf59e0b);
  const rightReticle = makeTargetReticle(0.68, 0.86, 0xf59e0b);
  const coreReticle = makeTargetReticle(1.05, 1.28, 0x38bdf8);
  leftTurret.add(leftReticle);
  rightTurret.add(rightReticle);
  root.add(coreReticle);
  leftTurret.userData.reticle = leftReticle;
  rightTurret.userData.reticle = rightReticle;
  root.userData.coreReticle = coreReticle;
  root.userData.isGlbBoss = false;

  // Automatic Plug & Play .glb Boss Swap — Imposing 8.2 Size + Unobstructed .glb Hull with Laser Reticles!
  modelLoader.attachIfAvailable('bosses', bossCfg?.id, root, fallback, {
    targetSize: 8.2,
    baseY: 0,
    rotY: 0,
      onAttached: ({ clone, fittedWidth, fittedHeight, fittedDepth }) => {
        root.userData.isGlbBoss = true;
        const tx = Math.max(2.28, Math.min(3.35, fittedWidth * 0.43));
        const ty = Math.max(1.85, Math.min(2.95, fittedHeight * 0.66));
        const tz = Math.max(1.05, fittedDepth * 0.30);
        leftTurret.position.set(-tx, ty, tz);
        rightTurret.position.set(tx, ty, tz);
        leftTurret.scale.setScalar(1.06);
        rightTurret.scale.setScalar(1.06);
        coreMesh.position.set(0, Math.max(2.25, fittedHeight * 0.84), tz * 0.42);
        coreShieldMesh.position.copy(coreMesh.position);
        coreReticle.position.set(0, Math.max(2.15, fittedHeight * 0.80), tz * 0.42);

        // v6.0.1: KEEP real 3D twin-cannon Boss Turrets VISIBLE on both shoulders so players see them fire & explode!
        if (leftTurret.userData.intact) leftTurret.userData.intact.visible = true;
        if (rightTurret.userData.intact) rightTurret.userData.intact.visible = true;
        coreMesh.visible = false;
        coreShieldMesh.visible = true;
        coreShieldMesh.material.opacity = 0.18;
        leftReticle.visible = true;
        rightReticle.visible = true;
        coreReticle.visible = true;
      shadow.scale.set(3.5, 1, 2.2);

      // Enable clean emissive hit-flash directly on the real .glb boss materials
      const glbMats = [];
      clone.traverse((ch) => {
        if (!ch.isMesh || !ch.material) return;
        const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
        const cloned = mats.map((m) => {
          const cm = m.clone();
          cm.userData.disposable = true;
          glbMats.push(cm);
          return cm;
        });
        ch.material = Array.isArray(ch.material) ? cloned : cloned[0];
      });
      root.userData.glbMats = glbMats;
    }
  });

  // True Emissive 50ms Boss Hit-Flash (illuminates real armor plates without any white box!)
  let _bossFlashing = false;
  const setHitFlash = (on) => {
    const want = Boolean(on);
    if (want === _bossFlashing) return;
    _bossFlashing = want;
    const col = want ? 0xf59e0b : 0x000000; const inten = want ? 0.14 : 0.0;
    armorMat.emissive.setHex(col);
    armorMat.emissiveIntensity = inten;
    plateMat.emissive.setHex(col);
    plateMat.emissiveIntensity = inten;
    const glbMats = root.userData.glbMats;
    if (glbMats && glbMats.length) {
      for (let i = 0; i < glbMats.length; i++) {
        if ('emissive' in glbMats[i] && glbMats[i].emissive) {
          glbMats[i].emissive.setHex(col);
          glbMats[i].emissiveIntensity = want ? 0.14 : 0.0;
        }
      }
    }
  };

  return {
    root, coreMesh, coreShieldMesh, leftTurret, rightTurret, leftReticle, rightReticle, coreReticle,
    sweepLaserGroup, sweepWarnMat, sweepBeamMat, beamOuterMat, glowMat,
    armorMat, plateMat, setHitFlash
  };
}


// v3.9.5: Bold Visual Evolution Tiers every 5 levels (Lv 5/10/15/20/25+) directly on top of .GLB
export function applyVisualEvoTier5(targetGroup, level = 1, accentHex = 0x38bdf8) {
  if (!targetGroup) return 0;
  const tier = Math.min(5, Math.floor(Math.max(1, Number(level || 1)) / 5));
  const old = targetGroup.getObjectByName('ie_evo5_overlay');
  if (old) {
    old.parent?.remove(old);
  }
  const scaleBonus = 1 + tier * 0.06;
  targetGroup.scale.setScalar(scaleBonus);
  if (tier <= 0) return 0;

  const ov = new THREE.Group();
  ov.name = 'ie_evo5_overlay';
  const matGlow = new THREE.MeshBasicMaterial({
    color: tier >= 5 ? 0xfacc15 : accentHex,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  // Tier 1 (Lv 5+): Glowing Barrel Cooling Collar
  if (tier >= 1) {
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.038, 8, 24), matGlow);
    ring1.rotation.x = Math.PI * 0.5;
    ring1.position.y = 0.12;
    ov.add(ring1);
  }
  // Tier 2 (Lv 10+): Swept Energy Side Fins
  if (tier >= 2) {
    const finGeo = new THREE.BoxGeometry(0.10, 0.34, 0.52);
    const fL = new THREE.Mesh(finGeo, matGlow);
    fL.position.set(-0.52, 0.18, 0.05);
    fL.rotation.z = 0.32;
    const fR = fL.clone();
    fR.position.x = 0.52;
    fR.rotation.z = -0.32;
    ov.add(fL, fR);
  }
  // Tier 3 (Lv 15+): Elevated Halo Ring
  if (tier >= 3) {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 32), matGlow);
    halo.rotation.x = Math.PI * 0.5;
    halo.position.y = 0.42;
    ov.add(halo);
  }
  // Tier 4 (Lv 20+): Dual Floating Power Cores
  if (tier >= 4) {
    const orbGeo = new THREE.OctahedronGeometry(0.16, 0);
    const oL = new THREE.Mesh(orbGeo, matGlow);
    oL.position.set(-0.76, 0.52, 0);
    const oR = oL.clone();
    oR.position.x = 0.76;
    ov.add(oL, oR);
  }
  // Tier 5 (Lv 25+): Radiant Golden Omega Crown
  if (tier >= 5) {
    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.058, 10, 36),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.90,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    crown.rotation.x = Math.PI * 0.5;
    crown.position.y = 0.64;
    ov.add(crown);
  }
  targetGroup.add(ov);
  return tier;
}
