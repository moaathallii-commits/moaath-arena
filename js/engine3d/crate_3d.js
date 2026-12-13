/**
 * Infinite Evolution — Interactive 3D Loot Crate Opening Ritual (Phase D2 v2.3.1 #230)
 * Renders a metallic 3D chest on a glowing pedestal inside #crate-3d-canvas:
 *  - Stage 0: Drop-in & hover on glowing pedestal
 *  - Stage 1: Tap-to-charge shake + intensifying energy glow (3 taps -> instant burst!)
 *  - Stage 2: Lid blasts open upward + 3D golden spark explosion + light pillar!
 * Cleanly calls dispose() + forceContextLoss() on close (Zero WebGL leaks on Android WebView!).
 */
import { THREE, getGfxPreset, applyStudioEnvMap, disposeDisposable } from './three_bridge.js';

export class Crate3DRitual {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.w = opts.width || 280;
    this.h = opts.height || 200;
    const q = getGfxPreset();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: q.antialias, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.maxDpr || 1.25));
    this.renderer.setSize(this.w, this.h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    this.scene = new THREE.Scene();
    applyStudioEnvMap(this.renderer, this.scene);

    this.camera = new THREE.PerspectiveCamera(42, this.w / this.h, 0.2, 40);
    this.camera.position.set(0, 2.35, 5.4);
    this.camera.lookAt(0, 0.72, 0);

    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.3));
    const dir = new THREE.DirectionalLight(0xffffff, 1.8);
    dir.position.set(4, 7, 6);
    this.scene.add(dir);

    this.coreLight = new THREE.PointLight(0xfacc15, 2.5, 14);
    this.coreLight.position.set(0, 1.4, 1.5);
    this.scene.add(this.coreLight);

    this.baseColor = parseInt((opts.colorHex || '#f59e0b').replace('#', ''), 16) || 0xf59e0b;
    this.accentColor = parseInt((opts.accentHex || '#fef08a').replace('#', ''), 16) || 0xfef08a;

    this.active = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.t = 0;
    this.state = 'idle'; // idle | charging | open
    this.chargeLevel = 0; // 0..3
    this.shakeTimer = 0;
    this.openProgress = 0;
    this.sparks = [];

    this._buildPedestalAndCrate();
  }

  _buildPedestalAndCrate() {
    // Glowing Holographic Pedestal
    const pedGeo = new THREE.CylinderGeometry(1.55, 1.75, 0.22, 24);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.24 });
    pedGeo.userData.disposable = true; pedMat.userData.disposable = true;
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.y = -0.12;
    this.scene.add(ped);

    const ringGeo = new THREE.RingGeometry(1.58, 1.74, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: this.accentColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
    ringGeo.userData.disposable = true; ringMat.userData.disposable = true;
    this.haloRing = new THREE.Mesh(ringGeo, ringMat);
    this.haloRing.position.y = 0.02;
    this.scene.add(this.haloRing);

    // Crate Root
    this.crateRoot = new THREE.Group();
    this.crateRoot.position.y = 0.25;
    this.scene.add(this.crateRoot);

    const bodyMat = new THREE.MeshStandardMaterial({ color: this.baseColor, metalness: 0.86, roughness: 0.20, envMapIntensity: 1.5 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.80, roughness: 0.28 });
    this.glowMat = new THREE.MeshBasicMaterial({ color: this.accentColor });
    bodyMat.userData.disposable = true; trimMat.userData.disposable = true; this.glowMat.userData.disposable = true;

    const baseGeo = new THREE.BoxGeometry(1.85, 0.96, 1.38);
    baseGeo.userData.disposable = true;
    const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
    baseMesh.position.y = 0.48;
    this.crateRoot.add(baseMesh);

    // Armored Bands & Glowing Front Lock
    for (const sx of [-0.66, 0.66]) {
      const bandGeo = new THREE.BoxGeometry(0.18, 1.02, 1.44);
      bandGeo.userData.disposable = true;
      const band = new THREE.Mesh(bandGeo, trimMat);
      band.position.set(sx, 0.48, 0);
      this.crateRoot.add(band);
    }
    const lockGeo = new THREE.OctahedronGeometry(0.24, 0);
    lockGeo.userData.disposable = true;
    this.lockMesh = new THREE.Mesh(lockGeo, this.glowMat);
    this.lockMesh.position.set(0, 0.84, 0.74);
    this.crateRoot.add(this.lockMesh);

    // Seam glow inside chest
    const beamGeo = new THREE.CylinderGeometry(0.45, 0.95, 3.8, 14, 1, true);
    beamGeo.userData.disposable = true;
    this.beamMat = new THREE.MeshBasicMaterial({
      color: this.accentColor, transparent: true, opacity: 0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    this.beamMat.userData.disposable = true;
    this.lightBeam = new THREE.Mesh(beamGeo, this.beamMat);
    this.lightBeam.position.y = 2.4;
    this.crateRoot.add(this.lightBeam);

    // Hinged Lid Pivot at back edge (-Z)
    this.lidPivot = new THREE.Group();
    this.lidPivot.position.set(0, 0.96, -0.69);
    const lidGeo = new THREE.BoxGeometry(1.94, 0.36, 1.46);
    lidGeo.userData.disposable = true;
    const lidMesh = new THREE.Mesh(lidGeo, bodyMat);
    lidMesh.position.set(0, 0.18, 0.69);
    this.lidPivot.add(lidMesh);

    const lidTrimGeo = new THREE.BoxGeometry(1.98, 0.10, 1.50);
    lidTrimGeo.userData.disposable = true;
    const lidTrim = new THREE.Mesh(lidTrimGeo, this.glowMat);
    lidTrim.position.set(0, 0.05, 0.69);
    this.lidPivot.add(lidTrim);
    this.crateRoot.add(this.lidPivot);

    // Pre-allocated Burst Sparks Pool (28 slots)
    const spGeo = new THREE.OctahedronGeometry(0.11, 0);
    spGeo.userData.disposable = true;
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(spGeo, this.glowMat);
      m.visible = false;
      this.scene.add(m);
      this.sparks.push({ mesh: m, active: false, vx: 0, vy: 0, vz: 0, life: 0 });
    }
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.lastTs = performance.now();
    this._loop(this.lastTs);
  }

  tapCharge(step) {
    this.chargeLevel = Math.min(3, step);
    this.state = 'charging';
    this.shakeTimer = 0.28;
    this.coreLight.intensity = 2.6 + this.chargeLevel * 1.4;
    this._burstSparks(8);
  }

  triggerOpen() {
    this.state = 'open';
    this.openProgress = 0;
    this.shakeTimer = 0.22;
    this.coreLight.intensity = 7.5;
    this._burstSparks(28);
  }

  _burstSparks(count) {
    let n = 0;
    for (const sp of this.sparks) {
      if (sp.active) continue;
      sp.active = true;
      sp.life = 0.75 + Math.random() * 0.45;
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 4.2;
      sp.vx = Math.cos(ang) * spd;
      sp.vy = 2.8 + Math.random() * 4.5;
      sp.vz = Math.sin(ang) * spd;
      sp.mesh.position.set(0, 1.15, 0);
      sp.mesh.scale.setScalar(0.8 + Math.random() * 0.7);
      sp.mesh.visible = true;
      if (++n >= count) break;
    }
  }

  _loop(ts) {
    if (!this.active) return;
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.t += dt;

    this.haloRing.rotation.z += (this.state === 'open' ? 3.2 : 1.1) * dt;
    this.lockMesh.rotation.y += 3.0 * dt;

    if (this.state === 'open') {
      this.openProgress = Math.min(1, this.openProgress + dt * 3.4);
      const ease = 1 - Math.pow(1 - this.openProgress, 3);
      this.lidPivot.rotation.x = -ease * 1.65;
      this.beamMat.opacity = Math.min(0.72, ease * 0.78);
      this.lightBeam.rotation.y += 2.2 * dt;
      this.crateRoot.rotation.y += 0.55 * dt;
      this.crateRoot.position.y = 0.25 + Math.sin(this.t * 3.2) * 0.05;
    } else {
      this.crateRoot.rotation.y = Math.sin(this.t * 1.4) * 0.32;
      this.crateRoot.position.y = 0.25 + Math.sin(this.t * 3.6) * 0.08;
      const sc = 1 + this.chargeLevel * 0.045 + Math.sin(this.t * 10) * (this.chargeLevel * 0.015);
      this.crateRoot.scale.setScalar(sc);
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const amp = this.shakeTimer * 0.65;
      this.crateRoot.position.x = (Math.random() - 0.5) * amp;
      this.crateRoot.rotation.z = (Math.random() - 0.5) * amp * 0.5;
    } else {
      this.crateRoot.position.x = 0;
      this.crateRoot.rotation.z = 0;
    }

    for (const sp of this.sparks) {
      if (!sp.active) continue;
      sp.life -= dt;
      sp.vy -= 9.5 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.mesh.rotation.x += 8 * dt;
      sp.mesh.rotation.y += 6 * dt;
      sp.mesh.scale.setScalar(Math.max(0.05, sp.life));
      if (sp.life <= 0) { sp.active = false; sp.mesh.visible = false; }
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.active = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = 0; }
    try {
      disposeDisposable(this.scene);
      this.renderer?.dispose();
      this.renderer?.forceContextLoss();
    } catch { /* ignore */ }
  }
}
