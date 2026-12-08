/**
 * Infinite Evolution — Modular 3D Vehicle, Weapon, Enemy & Boss Factory (Phase A v2.0.0)
 * Builds sculptural 3D rigs using metallic PBR materials, tier palettes, muzzle_anchors.json
 * mount ratios, spinning wheels, volumetric headlights, legendary 3D wings & PointLights!
 * Future-proof: any item can override its mesh with a .glb model seamlessly without touching gameplay.
 */
import { THREE, loadTexture3D, getSoftGlowTexture } from './three_bridge.js';
import { assets } from '../engine/asset_loader.js';

const STD_PALETTES = [
  0x2563eb, 0x475569, 0xd97706, 0x059669, 0xdc2626,
  0x0284c7, 0x7c3aed, 0x334155, 0xb45309, 0x1d4ed8,
  0x0f766e, 0xea580c, 0x4f46e5, 0x64748b, 0xca8a04
];
const VIP_PALETTES = [
  0x9333ea, 0xe11d48, 0x06b6d4, 0x7e22ce, 0xf97316,
  0xeab308, 0x0284c7, 0x6366f1, 0xdb2777, 0x10b981
];
const LEG_PALETTES = [
  0xf59e0b, 0x38bdf8, 0xfacc15, 0x22d3ee, 0xa855f7, 0xf8fafc
];

const ACCENT_BY_TIER = { std: 0x38bdf8, vip: 0xe879f9, leg: 0xfacc15 };

function pickBodyColor(item) {
  const idx = Math.max(0, (item?.index || 1) - 1);
  if (item?.tier === 'leg') return LEG_PALETTES[idx % LEG_PALETTES.length];
  if (item?.tier === 'vip') return VIP_PALETTES[idx % VIP_PALETTES.length];
  return STD_PALETTES[idx % STD_PALETTES.length];
}

/**
 * Builds the Modular 6-Layer 3D Player Vehicle Rig!
 * Returns { root, turretGroup, sideGroup, droneGroup, wheels, flames, auraGroup,
 *           shieldMesh, magnetRing, underglowMesh, muzzleLight, getPrimaryMuzzles(), getSideMuzzles() }
 */
export function buildPlayerRig3D(loadout, enablePointLights = true) {
  const root = new THREE.Group();
  const car = loadout?.car;
  const primary = loadout?.primary;
  const side = loadout?.side;
  const drone = loadout?.drone;
  const tier = car?.tier || 'std';
  const bodyHex = pickBodyColor(car);
  const accentHex = ACCENT_BY_TIER[tier] || 0x38bdf8;

  const carAnchor = assets.getCarAnchor(car?.id);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    metalness: tier === 'leg' ? 0.84 : (tier === 'vip' ? 0.76 : 0.62),
    roughness: tier === 'leg' ? 0.18 : 0.28
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a, metalness: 0.7, roughness: 0.35
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x0c4a6e, emissive: accentHex, emissiveIntensity: 0.22,
    metalness: 0.92, roughness: 0.1
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  // 1. Sculpted 3D Chassis Body (Lower armored tub + aerodynamic sloped nose + rear haunches)
  const chassis = new THREE.Group();
  root.add(chassis);

  const mainTub = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.44, 2.95), bodyMat);
  mainTub.position.set(0, 0.48, 0);
  mainTub.castShadow = true;
  mainTub.receiveShadow = true;
  chassis.add(mainTub);

  // Sloped forward hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.26, 1.15), bodyMat);
  hood.position.set(0, 0.68, -0.78);
  hood.rotation.x = 0.16;
  hood.castShadow = true;
  chassis.add(hood);

  // Armored front bumper & glowing intake
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.24, 0.34), trimMat);
  bumper.position.set(0, 0.34, -1.48);
  chassis.add(bumper);
  const intake = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.10, 0.08), glowMat);
  intake.position.set(0, 0.36, -1.65);
  chassis.add(intake);

  // Tinted Futuristic Cockpit Canopy
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.38, 1.28), canopyMat);
  cabin.position.set(0, 0.82, 0.18);
  cabin.castShadow = true;
  chassis.add(cabin);

  // Side armored skirts with glowing trim strips
  for (const s of [-1, 1]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 2.25), trimMat);
    skirt.position.set(s * 0.78, 0.36, 0.05);
    chassis.add(skirt);
    const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.85), glowMat);
    neonStrip.position.set(s * 0.87, 0.38, 0.05);
    chassis.add(neonStrip);
  }

  // Rear Sport Spoiler (Bigger twin-tier wing on VIP & Legendary!)
  const wingW = tier === 'leg' ? 1.98 : (tier === 'vip' ? 1.76 : 1.54);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(wingW, 0.10, 0.38), tier === 'leg' ? glowMat : trimMat);
  spoiler.position.set(0, tier === 'leg' ? 0.98 : 0.84, 1.32);
  spoiler.rotation.x = -0.14;
  chassis.add(spoiler);
  for (const s of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.22), trimMat);
    strut.position.set(s * 0.56, 0.72, 1.30);
    chassis.add(strut);
    // Glowing Taillights
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), tailMat);
    tl.position.set(s * 0.44, 0.54, 1.49);
    chassis.add(tl);
  }

  // 2. Four Spinning 3D Wheels + Glowing Rims
  const wheels = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.85, roughness: 0.2 });
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.28, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.30, 8);
  rimGeo.rotateZ(Math.PI / 2);

  for (const [wx, wz] of [[-0.80, -0.92], [0.80, -0.92], [-0.82, 0.94], [0.82, 0.94]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.32, wz);
    wg.add(new THREE.Mesh(wheelGeo, tireMat));
    wg.add(new THREE.Mesh(rimGeo, rimMat));
    chassis.add(wg);
    wheels.push(wg);
  }

  // 3. Soft Ground Shadow Disc + Neon Underglow Plane
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 3.6),
    new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(), color: 0x000000, transparent: true, opacity: 0.62, depthWrite: false })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0.12, 0.03, 0.08);
  root.add(shadowMesh);

  const underglowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 3.8),
    new THREE.MeshBasicMaterial({
      map: getSoftGlowTexture(),
      color: accentHex,
      transparent: true,
      opacity: tier === 'leg' ? 0.55 : (tier === 'vip' ? 0.38 : 0.18),
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  underglowMesh.rotation.x = -Math.PI / 2;
  underglowMesh.position.set(0, 0.045, 0);
  root.add(underglowMesh);

  // 4. Dual Front Volumetric Headlight Cones on Asphalt
  const beamGeo = new THREE.PlaneGeometry(1.4, 5.2);
  beamGeo.rotateX(-Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({
    map: getSoftGlowTexture(), color: 0xfef9c3, transparent: true, opacity: 0.24,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  for (const s of [-1, 1]) {
    const bm = new THREE.Mesh(beamGeo, beamMat);
    bm.position.set(s * 0.55, 0.06, -3.7);
    root.add(bm);
  }

  // 5. Twin Rear 3D Nitro Exhaust Flame Cones
  const flames = [];
  const flameGeo = new THREE.ConeGeometry(0.18, 1.05, 8);
  flameGeo.rotateX(Math.PI / 2);
  for (const s of [-1, 1]) {
    const fMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
    const fm = new THREE.Mesh(flameGeo, fMat);
    fm.position.set(s * 0.34, 0.36, 1.92);
    chassis.add(fm);
    flames.push(fm);
  }

  // 6. Mounted 3D Primary Weapon Turret (positioned from muzzle_anchors.json!)
  const turretGroup = new THREE.Group();
  const tmY = 1.06;
  const tmZ = (carAnchor.turretMount?.y || -0.04) * 3.0;
  turretGroup.position.set(0, tmY, tmZ);
  chassis.add(turretGroup);

  const priTier = primary?.tier || 'std';
  const priMat = new THREE.MeshStandardMaterial({
    color: priTier === 'leg' ? 0xfacc15 : (priTier === 'vip' ? 0xc084fc : 0x64748b),
    metalness: 0.82, roughness: 0.24
  });
  const priGlow = new THREE.MeshBasicMaterial({ color: priTier === 'leg' ? 0x38bdf8 : (priTier === 'vip' ? 0xe879f9 : 0xfde047) });
  const turretBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.78), priMat);
  turretBase.castShadow = true;
  turretGroup.add(turretBase);

  const barrelCount = priTier === 'leg' ? 3 : (priTier === 'vip' ? 2 : ((primary?.index || 1) >= 2 ? 2 : 1));
  const barrelOffsets = barrelCount === 1 ? [0] : (barrelCount === 2 ? [-0.16, 0.16] : [-0.22, 0, 0.22]);
  const barrelGeo = new THREE.CylinderGeometry(0.065, 0.08, 1.15, 8);
  barrelGeo.rotateX(Math.PI / 2);
  const muzzleLocalPts = [];
  for (const bx of barrelOffsets) {
    const br = new THREE.Mesh(barrelGeo, trimMat);
    br.position.set(bx, 0.04, -0.68);
    turretGroup.add(br);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 8), priGlow);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(bx, 0.04, -1.24);
    turretGroup.add(tip);
    muzzleLocalPts.push(new THREE.Vector3(bx, 0.04, -1.32));
  }

  // Real 3D Muzzle Flash PointLight illuminating the hood!
  const muzzleLight = enablePointLights ? new THREE.PointLight(0xfde047, 0, 7) : null;
  if (muzzleLight) {
    muzzleLight.position.set(0, 0.35, -1.35);
    turretGroup.add(muzzleLight);
  }

  // 7. Symmetrical 3D Side Weapon Pods on Left & Right Fenders!
  const sideGroup = new THREE.Group();
  const sideLocalPts = [];
  if (side) {
    const sideTier = side.tier || 'std';
    const sideMat = new THREE.MeshStandardMaterial({
      color: sideTier === 'leg' ? 0xf59e0b : (sideTier === 'vip' ? 0xa855f7 : 0x475569),
      metalness: 0.75, roughness: 0.3
    });
    const sideGlow = new THREE.MeshBasicMaterial({ color: ACCENT_BY_TIER[sideTier] || 0xfb923c });
    for (const s of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 1.05), sideMat);
      pod.position.set(s * 0.98, 0.56, -0.15);
      sideGroup.add(pod);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.10), sideGlow);
      cap.position.set(s * 0.98, 0.56, -0.70);
      sideGroup.add(cap);
      sideLocalPts.push(new THREE.Vector3(s * 0.98, 0.56, -0.78));
    }
    chassis.add(sideGroup);
  }

  // 8. Legendary 3D Animated Wing Aura + Asphalt-Reflecting PointLight!
  const auraGroup = new THREE.Group();
  if (tier === 'leg') {
    const auraTex = car?.auraAsset ? loadTexture3D(car.auraAsset) : getSoftGlowTexture();
    const auraPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({
        map: auraTex, transparent: true, opacity: 0.88,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
      })
    );
    auraPlane.rotation.x = -Math.PI / 2;
    auraPlane.position.set(0, 0.48, 0.18);
    auraGroup.add(auraPlane);

    if (enablePointLights) {
      const auraLight = new THREE.PointLight(accentHex, 2.2, 11);
      auraLight.position.set(0, 1.2, 0);
      auraGroup.add(auraLight);
    }
    root.add(auraGroup);
  }

  // 9. Hovering 3D Orbiting Drone
  let droneGroup = null;
  if (drone) {
    droneGroup = new THREE.Group();
    const dColor = drone.tier === 'leg' ? 0xfacc15 : (drone.tier === 'vip' ? 0xc084fc : 0x38bdf8);
    const dBody = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.2 })
    );
    dBody.scale.set(1.25, 0.55, 1.4);
    droneGroup.add(dBody);
    const dRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.045, 6, 16),
      new THREE.MeshBasicMaterial({ color: dColor })
    );
    dRing.rotation.x = Math.PI / 2;
    droneGroup.add(dRing);
    droneGroup.position.set(1.75, 2.15, -0.3);
    root.add(droneGroup);
  }

  // 10. Armor Shield Bubble & Magnet Field Ring
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.95, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0,
      wireframe: true, blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  shieldMesh.position.set(0, 0.72, 0);
  root.add(shieldMesh);

  const magnetRing = new THREE.Mesh(
    new THREE.RingGeometry(1.85, 2.15, 24),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc, transparent: true, opacity: 0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  magnetRing.rotation.x = -Math.PI / 2;
  magnetRing.position.set(0, 0.12, 0);
  root.add(magnetRing);

  return {
    root, chassis, turretGroup, turretBaseZ: tmZ, sideGroup, droneGroup,
    wheels, flames, auraGroup, shieldMesh, magnetRing, underglowMesh, muzzleLight,
    muzzleLocalPts, sideLocalPts
  };
}

/**
 * Builds Distinct 3D Sculpted Enemy, Civilian & Destructible Prop Meshes!
 */
export function buildEnemyRig3D(typeKey) {
  const root = new THREE.Group();
  let rotor = null;
  let leftBlink = null;
  let rightBlink = null;
  let laserBeam = null;

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
  const redGlow = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });

  // Ground shadow disc
  const shSize = typeKey === 'truck' || typeKey === 'loot_truck' ? 2.8 : (typeKey === 'heli' ? 2.4 : 1.9);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(shSize, shSize * 1.3),
    new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(), color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(typeKey === 'heli' ? 0.65 : 0.1, 0.025, 0.1);
  root.add(shadow);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  if (typeKey === 'bike') {
    const mat = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.72, roughness: 0.28 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 1.75), mat);
    frame.position.y = 0.48; frame.castShadow = true;
    bodyGroup.add(frame);
    const rider = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), darkMat);
    rider.position.set(0, 0.92, -0.1);
    bodyGroup.add(rider);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.1), redGlow);
    eye.position.set(0, 0.52, 0.90);
    bodyGroup.add(eye);
  } else if (typeKey === 'car') {
    const mat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.65, roughness: 0.32 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.48, 2.55), mat);
    hull.position.y = 0.46; hull.castShadow = true;
    bodyGroup.add(hull);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.38, 1.15), darkMat);
    cab.position.set(0, 0.84, -0.12);
    bodyGroup.add(cab);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.08), redGlow);
    hl.position.set(0, 0.48, 1.29);
    bodyGroup.add(hl);
    // Blinking 3D amber turn signals!
    leftBlink = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), amberMat.clone());
    leftBlink.position.set(-0.72, 0.54, 1.15);
    rightBlink = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), amberMat.clone());
    rightBlink.position.set(0.72, 0.54, 1.15);
    bodyGroup.add(leftBlink, rightBlink);
  } else if (typeKey === 'truck' || typeKey === 'loot_truck') {
    const isLoot = typeKey === 'loot_truck';
    const cabMat = new THREE.MeshStandardMaterial({
      color: isLoot ? 0xf59e0b : 0x334155,
      metalness: isLoot ? 0.85 : 0.68, roughness: 0.28
    });
    const cargoMat = new THREE.MeshStandardMaterial({
      color: isLoot ? 0xfacc15 : 0x475569,
      emissive: isLoot ? 0xd97706 : 0x000000, emissiveIntensity: isLoot ? 0.4 : 0,
      metalness: 0.72, roughness: 0.35
    });
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.05, 2.65), cargoMat);
    cargo.position.set(0, 0.92, -0.58); cargo.castShadow = true;
    bodyGroup.add(cargo);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.88, 1.12), cabMat);
    cab.position.set(0, 0.78, 1.25); cab.castShadow = true;
    bodyGroup.add(cab);
    const turret = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.9), darkMat);
    turret.position.set(0, 1.56, -0.2);
    bodyGroup.add(turret);

    if (!isLoot) {
      // 3D Red Laser Sightline before firing!
      const lGeo = new THREE.PlaneGeometry(0.14, 28);
      lGeo.rotateX(-Math.PI / 2);
      laserBeam = new THREE.Mesh(lGeo, new THREE.MeshBasicMaterial({
        color: 0xf43f5e, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      laserBeam.position.set(0, 0.45, 15.5);
      root.add(laserBeam);
    }
  } else if (typeKey === 'heli') {
    bodyGroup.position.y = 3.2; // Flies high above the highway!
    const hMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.75, roughness: 0.28 });
    const fuse = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.82, 2.35), hMat);
    fuse.castShadow = true;
    bodyGroup.add(fuse);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 1.8), darkMat);
    tail.position.set(0, 0.12, -1.85);
    bodyGroup.add(tail);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 0.62), darkMat);
    wings.position.set(0, -0.05, 0.1);
    bodyGroup.add(wings);
    // Spinning 3D Main Rotor Blades
    rotor = new THREE.Group();
    rotor.position.set(0, 0.56, 0.1);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.05, 0.22), darkMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 3.7), darkMat);
    rotor.add(blade1, blade2);
    bodyGroup.add(rotor);
  } else if (typeKey === 'mine') {
    const mine = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), darkMat);
    mine.position.y = 0.55;
    bodyGroup.add(mine);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), redGlow);
    core.position.y = 0.92;
    bodyGroup.add(core);
  } else if (typeKey === 'barrel') {
    // Destructible Explosive Red Fuel Barrel (Decision 8!)
    const bMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.35 });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.18, 10), bMat);
    cyl.position.y = 0.6; cyl.castShadow = true;
    bodyGroup.add(cyl);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    band.position.y = 0.62;
    bodyGroup.add(band);
  } else if (typeKey === 'barrier') {
    // Destructible Concrete Road Barrier (Decision 8!)
    const cMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const blk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.65), cMat);
    blk.position.y = 0.42; blk.castShadow = true;
    bodyGroup.add(blk);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.20, 0.68), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    stripe.position.y = 0.62;
    bodyGroup.add(stripe);
  } else {
    // Calm Civilian Vehicle (White/Silver/Teal so player clearly dodges for Near Miss!)
    const civColors = [0xe2e8f0, 0x94a3b8, 0x38bdf8, 0xfde68a];
    const cMat = new THREE.MeshStandardMaterial({
      color: civColors[Math.floor(Math.random() * civColors.length)],
      metalness: 0.35, roughness: 0.45
    });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.46, 2.42), cMat);
    hull.position.y = 0.44; hull.castShadow = true;
    bodyGroup.add(hull);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 1.1), darkMat);
    cab.position.set(0, 0.80, 0.05);
    bodyGroup.add(cab);
  }

  return { root, bodyGroup, rotor, leftBlink, rightBlink, laserBeam };
}

/**
 * Builds a Monumental 3D Boss War Machine with Independent Left Turret, Right Turret & Core!
 * Pre-structured for Phase B Multi-Part Destruction!
 */
export function buildBossRig3D(bossCfg) {
  const root = new THREE.Group();
  const accentHex = parseInt((bossCfg?.accentColor || '#f59e0b').replace('#', ''), 16);

  const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.26 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.76, roughness: 0.32 });
  const glowMat = new THREE.MeshBasicMaterial({ color: accentHex });

  // Massive Armored Hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.65, 4.4), armorMat);
  hull.position.y = 1.25; hull.castShadow = true;
  root.add(hull);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 2.9), plateMat);
  deck.position.set(0, 2.35, -0.2); deck.castShadow = true;
  root.add(deck);

  // Glowing Central Core Reactor (muzzle_anchors.core)
  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 1), glowMat);
  coreMesh.position.set(0, 2.55, 0.85);
  root.add(coreMesh);

  // Independent Left & Right Turret Groups (muzzle_anchors.leftTurret / rightTurret)
  const makeTurret = (sx) => {
    const tg = new THREE.Group();
    tg.position.set(sx * 2.25, 1.95, 1.25);
    tg.add(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 1.35), plateMat));
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 1.65, 8), armorMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, 1.15);
    tg.add(barrel);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), glowMat);
    tip.position.set(0, 0, 1.95);
    tg.add(tip);
    root.add(tg);
    return tg;
  };

  const leftTurret = makeTurret(-1);
  const rightTurret = makeTurret(1);

  // Boss Ground Shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 6.2),
    new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(), color: 0x000000, transparent: true, opacity: 0.65, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  root.add(shadow);

  return { root, coreMesh, leftTurret, rightTurret, glowMat };
}
