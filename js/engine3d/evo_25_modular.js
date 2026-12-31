/**
 * Infinite Evolution -- 25-Tier Modular 3D Vehicle & Drone Evolution Module (v2.5.4 #239)
 * 1 .glb per vehicle/drone + shared modular 3D socket parts (5 Major Stages)
 * + 5 Procedural PBR Paint Tiers (subTier 0..4) + Hangar Scanline Breakthrough Ring.
 */
import { THREE } from './three_bridge.js';

const EVO_SHARED = {};

function ensureEvoGeos() {
  if (EVO_SHARED.ready) return;
  EVO_SHARED.ready = true;
  // Stage 1 (Lv.26-50): Armored Ram Bumper + Rear Spoiler
  EVO_SHARED.bumperGeo = new THREE.BoxGeometry(1.48, 0.24, 0.32);
  EVO_SHARED.bumperToothGeo = new THREE.ConeGeometry(0.09, 0.34, 4);
  EVO_SHARED.bumperToothGeo.rotateX(-Math.PI / 2);
  EVO_SHARED.spoilerWingGeo = new THREE.BoxGeometry(1.52, 0.08, 0.36);
  EVO_SHARED.spoilerStrutGeo = new THREE.BoxGeometry(0.08, 0.34, 0.22);
  // Stage 2 (Lv.51-75): Side Skirts + Emissive Neon Trim + Dual Exhausts
  EVO_SHARED.skirtGeo = new THREE.BoxGeometry(0.14, 0.22, 1.92);
  EVO_SHARED.neonStripGeo = new THREE.BoxGeometry(0.05, 0.06, 1.84);
  EVO_SHARED.dualPipeGeo = new THREE.CylinderGeometry(0.085, 0.105, 0.42, 8);
  EVO_SHARED.dualPipeGeo.rotateX(Math.PI / 2);
  // Stage 3 (Lv.76-100): Aero Fins + Rotating Rear Generator + Extra Thrusters
  EVO_SHARED.finGeo = new THREE.BoxGeometry(0.06, 0.36, 0.78);
  EVO_SHARED.genRingGeo = new THREE.TorusGeometry(0.32, 0.055, 8, 18);
  EVO_SHARED.genCoreGeo = new THREE.OctahedronGeometry(0.19, 0);
  EVO_SHARED.thrusterGeo = new THREE.CylinderGeometry(0.10, 0.14, 0.34, 8);
  EVO_SHARED.thrusterGeo.rotateX(Math.PI / 2);
  // Stage 4 (Lv.101-125): Front Hex Hologram Shield + Rotating Omega Rings
  EVO_SHARED.hexShieldGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.06, 6, 1, false);
  EVO_SHARED.hexShieldGeo.rotateX(Math.PI / 2);
  EVO_SHARED.omegaRingGeo = new THREE.TorusGeometry(1.62, 0.045, 8, 32);
  EVO_SHARED.omegaRingGeo.rotateX(Math.PI / 2);
  // Drone Modular Parts
  EVO_SHARED.dronePlateGeo = new THREE.BoxGeometry(0.12, 0.22, 0.56);
  EVO_SHARED.droneWingGeo = new THREE.BoxGeometry(0.56, 0.05, 0.28);
  EVO_SHARED.droneRingGeo = new THREE.TorusGeometry(0.76, 0.036, 8, 24);
  EVO_SHARED.droneRingGeo.rotateX(Math.PI / 2);
  EVO_SHARED.droneHexGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.05, 6);
  EVO_SHARED.droneHexGeo.rotateX(Math.PI / 2);
  // Hangar Breakthrough Scanline Ring
  EVO_SHARED.scanRingGeo = new THREE.TorusGeometry(1.92, 0.065, 10, 42);
  EVO_SHARED.scanRingGeo.rotateX(Math.PI / 2);
}

export const PBR_PAINT_TIERS = Object.freeze([
  // v5.9.8: Luxury AAA clearcoat progression WITHOUT washing out painted GLB car colors into blinding white chrome!
  { id: 'matte_steel',     metalness: 0.32, roughness: 0.54, emissiveInt: 0.00, envMult: 0.96, tintHex: null },
  { id: 'polished_ti',     metalness: 0.42, roughness: 0.42, emissiveInt: 0.02, envMult: 1.06, tintHex: null },
  { id: 'tactical_chrome', metalness: 0.50, roughness: 0.34, emissiveInt: 0.03, envMult: 1.12, tintHex: null },
  { id: 'radiant_cobalt',  metalness: 0.56, roughness: 0.28, emissiveInt: 0.05, envMult: 1.18, tintHex: 0xfacc15 },
  { id: 'glowing_omega',   metalness: 0.62, roughness: 0.24, emissiveInt: 0.06, envMult: 1.24, tintHex: null }
]);

export function applyPbrPaintTier(targetRoot, subTier = 0, accentHex = 0x38bdf8, isGlb = false) {
  if (!targetRoot) return;
  const idx = Math.max(0, Math.min(4, Math.floor(Number(subTier) || 0)));
  const p = PBR_PAINT_TIERS[idx];
  const emHex = p.tintHex || accentHex || 0x38bdf8;
  targetRoot.traverse((ch) => {
    if (!ch.isMesh || !ch.material || ch.userData?.skipEvoPbr) return;
    const isArr = Array.isArray(ch.material);
    const mats = isArr ? ch.material.slice() : [ch.material];
    let replaced = false;
    for (let i = 0; i < mats.length; i++) {
      let m = mats[i];
      if (!m || !('roughness' in m) || !('metalness' in m) || m.userData?.skipEvoPbr) continue;
      if (!m.userData.__evoCloned) {
        m = m.clone();
        m.userData = { ...(m.userData || {}), disposable: true, __evoCloned: true };
        mats[i] = m;
        replaced = true;
      }
      if (!m.userData.__origPbr) {
        m.userData.__origPbr = {
          metalness: Number(m.metalness ?? 0.45),
          roughness: Number(m.roughness ?? 0.48),
          envMapIntensity: Number(m.envMapIntensity ?? 1.0)
        };
      }
      const blend = isGlb ? 0.34 : 0.78;
      m.metalness = Math.min(0.72, m.userData.__origPbr.metalness * (1 - blend) + p.metalness * blend);
      m.roughness = Math.max(0.22, m.userData.__origPbr.roughness * (1 - blend) + p.roughness * blend);
      if ('envMapIntensity' in m) m.envMapIntensity = Math.min(1.45, m.userData.__origPbr.envMapIntensity * p.envMult);
      if (m.emissive) {
        if (p.emissiveInt > 0) {
          m.emissive.setHex(emHex);
          m.emissiveIntensity = isGlb ? p.emissiveInt * 0.35 : p.emissiveInt * 0.65;
        } else {
          m.emissiveIntensity = 0;
        }
      }
      m.needsUpdate = true;
    }
    if (replaced) ch.material = isArr ? mats : mats[0];
  });
}

export function attachCarModularEvo(parentGroup, evoInfo, accentHex = 0x38bdf8) {
  ensureEvoGeos();
  const stage = Math.max(0, Math.min(4, Number(evoInfo?.majorStage || 0)));
  const sub = Math.max(0, Math.min(4, Number(evoInfo?.subTier || 0)));
  const col = evoInfo?.auraHexInt || accentHex || 0x38bdf8;
  const grp = new THREE.Group();
  grp.userData.isEvoModular = true;
  const evoRank = Math.max(0, Number(evoInfo?.evoRank || 0));
  const anim = { stage, sub, generator: null, omegaRings: [], holoShield: null };
  if (evoRank <= 0 && stage <= 0) return { group: grp, anim };

  const metalMat = new THREE.MeshStandardMaterial({
    color: sub >= 3 ? 0xfef08a : (sub >= 2 ? 0xe2e8f0 : 0x334155),
    metalness: 0.88, roughness: Math.max(0.10, 0.36 - sub * 0.06),
    emissive: col, emissiveIntensity: 0.10 + sub * 0.04
  });
  metalMat.userData.disposable = true;
  metalMat.userData.skipEvoPbr = true;

  const glowMat = new THREE.MeshBasicMaterial({
    color: col, transparent: true, opacity: 0.78,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  glowMat.userData.disposable = true;
  glowMat.userData.skipEvoPbr = true;

  if (evoRank >= 1) {
    for (const sx of [-0.88, 0.88]) {
      const trim = new THREE.Mesh(EVO_SHARED.neonStripGeo, glowMat);
      trim.scale.set(1.0, 0.85, 0.58 + sub * 0.09);
      trim.position.set(sx, 0.22, 0.12);
      grp.add(trim);
    }
    if (evoRank >= 2 && stage === 0) {
      const miniWing = new THREE.Mesh(EVO_SHARED.spoilerWingGeo, metalMat);
      miniWing.scale.set(0.84, 0.85, 0.72);
      miniWing.position.set(0, 0.94, 1.44);
      miniWing.rotation.x = 0.12;
      grp.add(miniWing);
    }
  }
  if (stage >= 1) {
    const bumper = new THREE.Mesh(EVO_SHARED.bumperGeo, metalMat);
    bumper.position.set(0, 0.34, -1.78);
    grp.add(bumper);
    for (const sx of [-0.52, 0, 0.52]) {
      const tooth = new THREE.Mesh(EVO_SHARED.bumperToothGeo, metalMat);
      tooth.position.set(sx, 0.34, -2.02);
      grp.add(tooth);
    }
    const wing = new THREE.Mesh(EVO_SHARED.spoilerWingGeo, metalMat);
    wing.position.set(0, 1.06, 1.46); wing.rotation.x = 0.14;
    grp.add(wing);
    for (const sx of [-0.54, 0.54]) {
      const st = new THREE.Mesh(EVO_SHARED.spoilerStrutGeo, metalMat);
      st.position.set(sx, 0.88, 1.42);
      grp.add(st);
    }
  }
  if (stage >= 2) {
    for (const sx of [-0.94, 0.94]) {
      const sk = new THREE.Mesh(EVO_SHARED.skirtGeo, metalMat);
      sk.position.set(sx, 0.28, 0.02);
      grp.add(sk);
      const ns = new THREE.Mesh(EVO_SHARED.neonStripGeo, glowMat);
      ns.position.set(sx + Math.sign(sx) * 0.06, 0.28, 0.02);
      grp.add(ns);
    }
    for (const sx of [-0.56, -0.34, 0.34, 0.56]) {
      const pipe = new THREE.Mesh(EVO_SHARED.dualPipeGeo, metalMat);
      pipe.position.set(sx, 0.34, 1.72);
      grp.add(pipe);
    }
  }
  if (stage >= 3) {
    for (const sx of [-0.88, 0.88]) {
      const fin = new THREE.Mesh(EVO_SHARED.finGeo, metalMat);
      fin.position.set(sx, 0.72, 1.15); fin.rotation.z = sx < 0 ? 0.26 : -0.26;
      grp.add(fin);
      const thr = new THREE.Mesh(EVO_SHARED.thrusterGeo, metalMat);
      thr.position.set(sx * 0.72, 0.52, 1.74);
      grp.add(thr);
    }
    const genGrp = new THREE.Group();
    genGrp.position.set(0, 0.96, 1.06);
    genGrp.add(new THREE.Mesh(EVO_SHARED.genRingGeo, glowMat), new THREE.Mesh(EVO_SHARED.genCoreGeo, glowMat));
    grp.add(genGrp);
    anim.generator = genGrp;
  }
  if (stage >= 4) {
    const holoMat = new THREE.MeshBasicMaterial({
      color: col, transparent: true, opacity: 0.26, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    holoMat.userData.disposable = true;
    const holoEdgeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.55, wireframe: true,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    holoEdgeMat.userData.disposable = true;
    const shieldGrp = new THREE.Group();
    shieldGrp.position.set(0, 0.76, -2.08);
    shieldGrp.add(new THREE.Mesh(EVO_SHARED.hexShieldGeo, holoMat), new THREE.Mesh(EVO_SHARED.hexShieldGeo, holoEdgeMat));
    grp.add(shieldGrp);
    anim.holoShield = shieldGrp;

    const r1 = new THREE.Mesh(EVO_SHARED.omegaRingGeo, glowMat);
    r1.position.set(0, 0.16, 0);
    const r2 = new THREE.Mesh(EVO_SHARED.omegaRingGeo, glowMat);
    r2.position.set(0, 0.24, 0); r2.scale.setScalar(1.12);
    grp.add(r1, r2);
    anim.omegaRings.push(r1, r2);
  }
  parentGroup.add(grp);
  return { group: grp, anim };
}

export function attachDroneModularEvo(droneGroup, evoInfo, accentHex = 0x38bdf8) {
  ensureEvoGeos();
  const stage = Math.max(0, Math.min(4, Number(evoInfo?.majorStage || 0)));
  const sub = Math.max(0, Math.min(4, Number(evoInfo?.subTier || 0)));
  const col = evoInfo?.auraHexInt || accentHex || 0x38bdf8;
  const grp = new THREE.Group();
  const evoRank = Math.max(0, Number(evoInfo?.evoRank || 0));
  const anim = { stage, rings: [], holo: null };
  if (evoRank <= 0 && stage <= 0) return { group: grp, anim };

  const plateMat = new THREE.MeshStandardMaterial({
    color: sub >= 3 ? 0xfef08a : 0x475569, metalness: 0.86, roughness: 0.20,
    emissive: col, emissiveIntensity: 0.14 + sub * 0.04
  });
  plateMat.userData.disposable = true;
  const glowMat = new THREE.MeshBasicMaterial({
    color: col, transparent: true, opacity: 0.74, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide, depthWrite: false
  });
  glowMat.userData.disposable = true;

  if (evoRank >= 1 && stage === 0) {
    const rEarly = new THREE.Mesh(EVO_SHARED.droneRingGeo, glowMat);
    rEarly.scale.setScalar(0.76 + sub * 0.05);
    grp.add(rEarly);
    anim.rings.push(rEarly);
  }
  if (stage >= 1) {
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(EVO_SHARED.dronePlateGeo, plateMat);
      p.position.set(s * 0.56, 0.02, 0); p.rotation.z = s * -0.28;
      grp.add(p);
    }
  }
  if (stage >= 2) {
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(EVO_SHARED.droneWingGeo, glowMat);
      w.position.set(s * 0.74, 0.08, 0.06); w.rotation.z = s * -0.18;
      grp.add(w);
    }
  }
  if (stage >= 3) {
    const r = new THREE.Mesh(EVO_SHARED.droneRingGeo, glowMat);
    grp.add(r); anim.rings.push(r);
  }
  if (stage >= 4) {
    const hMat = glowMat.clone(); hMat.opacity = 0.34; hMat.userData.disposable = true;
    const h = new THREE.Mesh(EVO_SHARED.droneHexGeo, hMat);
    h.position.set(0, 0.06, -0.72);
    grp.add(h); anim.holo = h;
    const r2 = new THREE.Mesh(EVO_SHARED.droneRingGeo, glowMat);
    r2.scale.setScalar(1.22);
    grp.add(r2); anim.rings.push(r2);
  }
  droneGroup.add(grp);
  return { group: grp, anim };
}

export function animateModularEvo3D(evoAnim, dt, phase = 0) {
  if (!evoAnim) return;
  if (evoAnim.generator) { evoAnim.generator.rotation.z += 4.2 * dt; evoAnim.generator.rotation.y += 2.1 * dt; }
  if (evoAnim.holoShield) {
    evoAnim.holoShield.rotation.z += 1.4 * dt;
    evoAnim.holoShield.scale.setScalar(0.96 + Math.sin(phase * 5.0) * 0.05);
  }
  if (evoAnim.omegaRings?.length) {
    evoAnim.omegaRings[0].rotation.z += 1.8 * dt;
    if (evoAnim.omegaRings[1]) evoAnim.omegaRings[1].rotation.z -= 2.4 * dt;
  }
  if (evoAnim.rings?.length) {
    evoAnim.rings[0].rotation.y += 3.0 * dt;
    if (evoAnim.rings[1]) {
      evoAnim.rings[1].rotation.y -= 2.6 * dt;
      evoAnim.rings[1].rotation.x = Math.sin(phase * 2.8) * 0.32;
    }
  }
  if (evoAnim.holo) evoAnim.holo.rotation.z -= 2.0 * dt;
}

export function createHangarScanlineRing(scene) {
  ensureEvoGeos();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfacc15, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
  });
  const mesh = new THREE.Mesh(EVO_SHARED.scanRingGeo, mat);
  mesh.visible = false;
  scene.add(mesh);
  return { mesh, mat };
}
