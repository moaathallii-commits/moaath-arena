/**
 * Infinite Evolution — Studio-Lit 3D Hangar & 3D Garage Firing Range (v2.0.1 Polished)
 * Fixes from Build #210 Videos:
 *  - Bright 3-Point Studio Lighting (Key + Cyan Rim + Warm Fill) & illuminated metallic floor
 *  - Exact Garage Live-Fire Camera showing the ENTIRE car + exhausts + 3 holographic targets
 *  - Clean GPU material disposal on every car switch + WebGL context-loss guard
 */
import { preloadSpecificGlbKeys, preloadProjectileGlbs, isProjGlbReady } from './proj_glb_bank.js';
import { THREE, getGfxPreset, applyStudioEnvMap, attachContextGuard, disposeDisposable } from './three_bridge.js';
import { modelLoader } from './model_loader.js';
import { buildPlayerRig3D, animateDrone3D } from './vehicle_3d_factory.js';
import { animateModularEvo3D, createHangarScanlineRing } from './evo_25_modular.js';
import { Vfx3D, resolveOverchargeKey, preloadOverchargeSprite } from './vfx_3d.js';
import { getWeaponCombatStats, getCarOverchargeProfile, getEvolutionTier } from '../config/catalog.js';
import { IE_REGISTRY } from '../config/registry.js';
import { resolveWeaponPattern } from '../config/vfx_patterns_100.js';
import { assets } from '../engine/asset_loader.js';

export class Hangar3D {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.fireEnabled = options.fireEnabled !== false;
    this.w = options.width || 320;
    this.h = options.height || 176;

    const q = getGfxPreset();
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: q.antialias, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.maxDpr || 1.25));
    this.renderer.setSize(this.w, this.h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;

    this.contextLost = false;
    attachContextGuard(this.canvas, () => { this.contextLost = true; }, () => { this.contextLost = false; });

    this.scene = new THREE.Scene();
    applyStudioEnvMap(this.renderer, this.scene);
    this.scene.background = new THREE.Color(0x0c152a);
    this.scene.fog = new THREE.Fog(0x0c152a, 15, 38);

    this.camera = new THREE.PerspectiveCamera(this.fireEnabled ? 46 : 40, this.w / this.h, 0.2, 65);
    if (this.fireEnabled) {
      // Verified math: Car center at y=30.7%, exhausts at 15.2%, targets at 67.5% — FULL car visible!
      this.camera.position.set(0, 6.2, 9.8);
      this.camera.lookAt(0, 0.5, -2.5);
    } else {
      this.camera.position.set(3.2, 2.35, 4.3);
      this.camera.lookAt(0, 0.62, 0);
    }

    // v4.7.1: Enhanced 4-Point Studio Lighting (reveals dark metallic drones & side weapons crisply!)
    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.58));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
    keyLight.position.set(5, 10, 7);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.95);
    fillLight.position.set(0, 4.5, 8.5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.55);
    rimLight.position.set(-6, 5, -6);
    this.scene.add(rimLight);

    this.spotLight = new THREE.PointLight(0xfacc15, 2.6, 18);
    this.spotLight.position.set(-4, 4.8, 2);
    this.scene.add(this.spotLight);

    this.vfx = new Vfx3D(this.scene, q); this.scanRing = createHangarScanlineRing(this.scene); this.evoCelebrate = null; this._demoVolleyLeft = 0; this._demoVolleyCd = 0; this.canvas.addEventListener('pointerdown', () => { if (this.evoCelebrate) this.evoCelebrate.t = this.evoCelebrate.dur; }, { passive: true });
    this._buildStudioFloor();

    this.carHolder = new THREE.Group();
    this.scene.add(this.carHolder);
    this.rig = null;
    this.loadout = null;

    this.holoTargets = [];
    if (this.fireEnabled) this._buildHoloTargets();

    this.orbitAngle = 0.62;
    this.dragging = false;
    this.dragStartX = 0;
    this.dragStartAngle = 0;
    this._bindOrbit();

    this.active = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.phase = 0;
    this.priCd = 0;
    this.sideCd = 0.4;
    this.droneCd = 0.55;
    this.overchargeDemoCd = 1.6;
    this.focusSlot = 'primary';
    this.barrelToggle = 0;
    this.laserTickCd = 0;
    this.weldTimer = 0.8;
    this.immortalTimer = 0;
    this.immortalMode = 0;
    this.ocBeamTimer = 0;
    this.ocBeamCol = 0xfacc15;
    this.overlayCanvas = options.overlayCanvas || null;
    this.overlayCtx = this.overlayCanvas ? this.overlayCanvas.getContext('2d') : null;
    this.damageNums = [];
    this._projVec = new THREE.Vector3();
    if (this.overlayCanvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, q.maxDpr || 1.25);
      this.overlayCanvas.width = Math.round(this.w * dpr);
      this.overlayCanvas.height = Math.round(this.h * dpr);
      this.overlayCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  _buildStudioFloor() {
    // Illuminated Metallic Cyber Studio Floor + Grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 42),
      new THREE.MeshStandardMaterial({ color: 0x15223d, metalness: 0.62, roughness: 0.34 })
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(28, 18, 0x1e3a5f, 0x0f1d38);
    grid.position.y = 0.01;
    if (grid.material) { grid.material.transparent = true; grid.material.opacity = 0.36; }
    this.scene.add(grid);

    // Glowing Turntable Rings
    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.34, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    ring1.rotation.x = -Math.PI / 2; ring1.position.set(0, 0.025, this.fireEnabled ? 1.4 : 0);
    this.scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(2.68, 2.78, 36),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    ring2.rotation.x = -Math.PI / 2; ring2.position.set(0, 0.025, this.fireEnabled ? 1.4 : 0);
    this.scene.add(ring2);

    const pMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.34 });
    const neonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (const sx of [-5.8, 5.8]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.5, 0.85), pMat);
      pil.position.set(sx, 3.2, -6.2);
      this.scene.add(pil);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.90), neonMat);
      strip.position.set(sx - Math.sign(sx) * 0.36, 3.2, -6.2);
      this.scene.add(strip);
    }
  }

  _buildHoloTargets() {
    const geo = new THREE.OctahedronGeometry(0.62, 0);
    for (const [tx, tz] of [[-2.4, -7.0], [0, -7.8], [2.4, -7.0]]) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(tx, 1.25, tz);
      this.scene.add(mesh);
      this.holoTargets.push({ mesh, x: tx, z: tz, hp: 90, maxHp: 90, respawn: 0, hitFlash: 0 });
    }
  }

  _bindOrbit() {
    if (this.fireEnabled) return;
    const getX = (e) => (e.touches && e.touches.length ? e.touches[0].clientX : e.clientX);
    this._onDown = (e) => { this.dragging = true; this.dragStartX = getX(e); this.dragStartAngle = this.orbitAngle; };
    this._onMove = (e) => { if (this.dragging) this.orbitAngle = this.dragStartAngle - (getX(e) - this.dragStartX) * 0.012; };
    this._onUp = () => { this.dragging = false; };
    this.canvas.addEventListener('pointerdown', this._onDown);
    window.addEventListener('pointermove', this._onMove, { passive: true });
    window.addEventListener('pointerup', this._onUp);
    this.canvas.addEventListener('touchstart', this._onDown, { passive: true });
    window.addEventListener('touchmove', this._onMove, { passive: true });
    window.addEventListener('touchend', this._onUp);
  }

  _rebuildCar(playerState, previewOverrides = null, focusSlot = null) {
    if (focusSlot) this.focusSlot = focusSlot;
    this.overchargeDemoCd = 0.28;
    this._ocWaitTimer = 0;
    this.priCd = 0.08;
    this.sideCd = 0.10;
    this.droneCd = 0.10;
    this.damageNums = [];
    try { this.vfx?.reset(); this.vfx?.beginLaserFrame(); this.vfx?.endLaserFrame(); } catch (_) {}
    const lvOv = previewOverrides?.__levelOverrides || {};
    const cleanOv = { ...(previewOverrides || {}) };
    delete cleanOv.__levelOverrides;
    const eq = { ...(playerState?.equipped || {}), ...cleanOv };
    const owned = playerState?.owned || {};
    const car = IE_REGISTRY.getItemSafe(eq.car, 'car');
    const primary = IE_REGISTRY.getItemSafe(eq.primary, 'primary');
    const side = IE_REGISTRY.getItemSafe(eq.side, 'side');
    const armor = IE_REGISTRY.getItemSafe(eq.armor, 'armor');
    const drone = eq.drone ? IE_REGISTRY.getItemSafe(eq.drone, 'drone') : null;
    const lv = (id) => Math.max(1, Number((id && lvOv[id]) || owned[id]?.level || 1));

    const nextLoadout = { car, carLv: lv(car?.id), primary, primaryLv: lv(primary?.id), side, sideLv: lv(side?.id), armor, drone, droneLv: drone ? lv(drone.id) : 1, cosmetics: playerState?.cosmetics || {} };
    const nextRig = buildPlayerRig3D(nextLoadout, true);

    // Atomic swap: dispose old children ONLY AFTER nextRig is ready -> ZERO empty-hangar flash!
    const oldChildren = [...this.carHolder.children];
    this.carHolder.add(nextRig.root);
    for (const ch of oldChildren) {
      this.carHolder.remove(ch);
      disposeDisposable(ch);
    }
    this.loadout = nextLoadout;
    this.rig = nextRig;
    /* v552_hangar_showcase_fix */
    if (this.rig) {
      const carObj = this.loadout?.car;
      const isMechCar = Boolean(carObj?.subType === 'mech' || carObj?.id === 'car_myth_02' || String(carObj?.id || '').startsWith('mech_myth_'));
      if (isMechCar && this.focusSlot === 'car') {
        if (this.rig.turretGroup) this.rig.turretGroup.visible = false;
        if (this.rig.sideGroup) this.rig.sideGroup.visible = false;
      }
      if (this.rig.droneGroup) {
        if (this.focusSlot === 'drone') {
          this.rig.droneGroup.visible = true;
          this.rig.droneGroup.position.set(1.28, 1.32, 0.25);
          this.rig.droneGroup.scale.setScalar(1.08);
        } else {
          this.rig.droneGroup.position.set(1.55, 1.68, -0.15);
          this.rig.droneGroup.scale.setScalar(1.0);
        }
      }
    }

    this.carHolder.position.set(0, 0, this.fireEnabled ? 1.4 : 0);
    // v6.0.14: Hide procedural blocky fallback until real .glb model swaps in (zero cube flash!)
    if (!this._v614FirstGlbReady && this.rig?.chassis && !this.rig.glbLoaded) {
      this.rig.chassis.visible = false;
      clearTimeout(this._v614FallbackReveal);
      this._v614FallbackReveal = setTimeout(() => {
        this._v614FirstGlbReady = true;
        if (this.rig?.chassis) this.rig.chassis.visible = true;
      }, 1500);
    }
    this.carHolder.visible = true;
    // v5.9.7: EnvMap is already bound once in constructor; re-running PMREM on every swap blanks PBR car meshes on Adreno GPUs!
    if (!this.scene.environment) applyStudioEnvMap(this.renderer, this.scene);
    if (this.spotLight) this.spotLight.intensity = 3.0;
    if (car) {
      const _ocR = getCarOverchargeProfile(car);
      preloadOverchargeSprite(_ocR.ocKey);
      preloadSpecificGlbKeys([_ocR.ocKey, _ocR.subSpr]);
    }
    try {
      const _wKeys = [];
      if (primary) { const _pp = resolveWeaponPattern(primary); if (_pp?.spr) _wKeys.push(_pp.spr); }
      if (side) { const _sp = resolveWeaponPattern(side); if (_sp?.spr) _wKeys.push(_sp.spr); }
      if (drone) { const _dp = resolveWeaponPattern(drone); if (_dp?.spr) _wKeys.push(_dp.spr); }
      if (_wKeys.length) preloadSpecificGlbKeys(_wKeys);
    } catch (_) {}
  }

  async start(playerState, previewOverrides = null, focusSlot = null) {
    const eq = { ...(playerState?.equipped || {}), ...(previewOverrides || {}) };
    await Promise.all([assets.loadAnchors(), modelLoader.preloadLoadout(eq)]);
    this._rebuildCar(playerState, previewOverrides, focusSlot);
    this.vfx.reset();
    if (!this.active) {
      this.active = true;
      this.lastTs = performance.now();
      this._loop(this.lastTs);
    }
  }

  _setSwapLoadingPill(show) {
    try {
      const host = this.canvas?.parentElement;
      if (!host) return;
      let pill = host.querySelector('#v552-glb-loading');
      if (show) {
        if (!pill) {
          pill = document.createElement('div');
          pill.id = 'v552-glb-loading';
          pill.style.cssText = 'position:absolute;bottom:42px;left:50%;transform:translateX(-50%);z-index:25;padding:4px 12px;border-radius:999px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.65);color:#e0f2fe;font-size:11px;font-weight:800;white-space:nowrap;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,0.45);';
          host.style.position = host.style.position || 'relative';
          host.appendChild(pill);
        }
        pill.textContent = document.documentElement.lang === 'en' ? '⏳ Loading 3D Model...' : '⏳ جاري تحميل المجسم 3D...';
        pill.style.display = 'block';
      } else if (pill) {
        pill.style.display = 'none';
      }
    } catch {}
  }

  updateLoadout(playerState, previewOverrides = null, focusSlot = null) {
    const cleanOv = { ...(previewOverrides || {}) };
    delete cleanOv.__levelOverrides;
    const eqNext = { ...(playerState?.equipped || {}), ...cleanOv };
    try {
      preloadProjectileGlbs();
      const _nextCar = IE_REGISTRY.getItemSafe(eqNext.car, 'car') || this.loadout?.car;
      const _oc = _nextCar ? getCarOverchargeProfile(_nextCar) : null;
      const _preKeys = [];
      if (_oc) {
        if (_oc.ocKey) _preKeys.push(_oc.ocKey);
        if (_oc.subSpr) _preKeys.push(_oc.subSpr);
      }
      for (const _sk of ['primary', 'side', 'drone']) {
        const _it = eqNext[_sk] ? IE_REGISTRY.getItemSafe(eqNext[_sk], _sk) : null;
        if (_it) { const _pt = resolveWeaponPattern(_it); if (_pt?.spr) _preKeys.push(_pt.spr); }
      }
      if (_preKeys.length) preloadSpecificGlbKeys(_preKeys);
    } catch (_) {}
    const reqToken = (this._loadoutSwapToken = (this._loadoutSwapToken || 0) + 1);
    const applyNow = () => {
      if (this._loadoutSwapToken !== reqToken || !this.active) return;
      this._rebuildCar(playerState, previewOverrides, focusSlot);
      this.vfx.reset();
      this.damageNums = [];
      this.immortalTimer = 0;
      this.immortalMode = 0;
      this.ocBeamTimer = 0;
      this.ocBeamCol = 0xfacc15;
      if (!this.contextLost) this.renderer.render(this.scene, this.camera);
    };
    const _preGlbList = [];
    try {
      const _cItem = IE_REGISTRY.getItemSafe(eqNext.car, 'car') || this.loadout?.car;
      if (_cItem) { const _ocX = getCarOverchargeProfile(_cItem); if (_ocX?.ocKey) _preGlbList.push(_ocX.ocKey); }
      for (const _sk of ['primary', 'side', 'drone']) {
        const _it = eqNext[_sk] ? IE_REGISTRY.getItemSafe(eqNext[_sk], _sk) : null;
        if (_it) {
          const _pt = resolveWeaponPattern(_it);
          if (_pt?.spr) _preGlbList.push(_pt.spr);
          const _wp = getWeaponCombatStats(_it, 1)?.profile;
          if (_wp?.spr && !_preGlbList.includes(_wp.spr)) _preGlbList.push(_wp.spr);
        }
      }
      if (_preGlbList.length) preloadSpecificGlbKeys(_preGlbList);
    } catch (_) {}

    const needModelPreload = [
      ['cars', eqNext.car], ['weapons', eqNext.primary], ['weapons', eqNext.side], ['drones', eqNext.drone]
    ].some(([cat, id]) => {
      if (!id) return false;
      const u = modelLoader.getModelUrl(cat, id);
      return Boolean(u && !modelLoader.rawCache.has(u));
    });
    const needProjPreload = _preGlbList.some((k) => !isProjGlbReady(k));

    if (!needModelPreload) {
      // v5.9.6: Car & weapon 3D models are ALREADY cached — swap INSTANTLY without freezing or hiding!
      this._preloadingSwap = false;
      this._setSwapLoadingPill(false);
      applyNow();
    } else {
      // Keep current car 100% visible & alive while fetching new 3D model in background (non-blinking swap!)
      this._preloadingSwap = true;
      this._setSwapLoadingPill(true);
      this.damageNums = [];
      try { this.vfx.reset(); this.vfx.beginLaserFrame(); this.vfx.endLaserFrame(); } catch (_) {}
      const waitProjReady = new Promise((resolve) => {
        if (!needProjPreload) { resolve(); return; }
        let tries = 0;
        const iv = setInterval(() => {
          tries += 1;
          if (_preGlbList.every((k) => isProjGlbReady(k)) || tries >= 18) {
            clearInterval(iv);
            resolve();
          }
        }, 55);
      });
      Promise.race([
        Promise.all([modelLoader.preloadLoadout(eqNext), waitProjReady]),
        new Promise((r) => setTimeout(r, 5800))
      ]).finally(() => {
        if (this._loadoutSwapToken !== reqToken) return;
        this._preloadingSwap = false;
        this._setSwapLoadingPill(false);
        applyNow();
      });
    }
  }

  _addGarageDmg(x, y, z, amount, kind = 'normal') {
    if (!this.overlayCtx) return;
    const val = Math.max(1, Math.round(amount));
    const now = performance.now();
    for (let i = this.damageNums.length - 1; i >= Math.max(0, this.damageNums.length - 5); i--) {
      const prev = this.damageNums[i];
        if (!prev.textOverride && (now - (prev.ts || 0)) < 290 && Math.abs(prev.x - x) < 1.75) {
        prev.val += val;
        prev.life = Math.max(prev.life, prev.maxLife * 0.85);
        return;
      }
    }
    if (this.damageNums.length > 18) this.damageNums.shift();
    const col = kind === 'mega' ? '#38bdf8' : (kind === 'crit' ? '#facc15' : (kind === 'burn' ? '#fb923c' : (kind === 'acid' ? '#4ade80' : (kind === 'volt' ? '#22d3ee' : '#f8fafc'))));
    const sz = kind === 'mega' ? 17 : (kind === 'crit' ? 14 : 11.5);
    const pre = kind === 'mega' ? '💥' : (kind === 'crit' ? '⚡' : '');
      const staggerIdx = this.damageNums.length % 3;
      this.damageNums.push({
        x: x + (staggerIdx - 1) * 0.68 + (Math.random() - 0.5) * 0.35,
        y: y + 0.48 + staggerIdx * 0.36, z,
        vy: 2.15, val, color: col, size: sz, pre,
        kind, ts: now,
        life: 0.58, maxLife: 0.58
      });
  }

  /**
   * Celebratory 3D Evolution Shockwave Burst when upgrading into a new EVO Tier!
   */
  triggerEvolutionBurst(evoLabel = 'EVO II', colorHexStr = '#facc15') {
    const colHex = parseInt(String(colorHexStr || '#facc15').replace('#', ''), 16) || 0xfacc15;
    const cx = this.carHolder?.position?.x || 0, cz = this.fireEnabled ? 1.4 : 0, slot = arguments[2] || this.focusSlot || 'primary';
    this.evoCelebrate = { t: 0, dur: 1.10, colHex, cx, cz, sparked: false };
    if (this.scanRing) { this.scanRing.mat.color.setHex(colHex); this.scanRing.mat.opacity = 0.92; this.scanRing.mesh.position.set(cx, 0.08, cz); this.scanRing.mesh.visible = true; }
    this.vfx.spawnImpactRing(cx, 1.05, cz, colHex, 2.3); this.vfx.spawnSparks(cx, 1.4, cz, colHex, 16);
    if (slot === 'primary' && this.fireEnabled) { this._demoVolleyLeft = 3; this._demoVolleyCd = 0.05; this.priCd = 0; }
    if (this.overlayCtx) this.damageNums.push({ x: cx, y: 2.25, z: cz, vy: 1.15, val: 0, textOverride: evoLabel, color: colorHexStr || '#facc15', size: 17, pre: '', life: 1.45, maxLife: 1.45 });
  }

  stop() {
    this.active = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = 0; }
  }

  /**
   * Completely releases WebGL context & window listeners (Prevents Android WebView White Screen!)
   */
  destroy() {
    this.stop();
    if (this._onDown) {
      this.canvas?.removeEventListener('pointerdown', this._onDown);
      this.canvas?.removeEventListener('touchstart', this._onDown);
    }
    if (this._onMove) {
      window.removeEventListener('pointermove', this._onMove);
      window.removeEventListener('touchmove', this._onMove);
    }
    if (this._onUp) {
      window.removeEventListener('pointerup', this._onUp);
      window.removeEventListener('touchend', this._onUp);
    }
    try {
      disposeDisposable(this.scene);
      this.renderer?.dispose();
      this.renderer?.forceContextLoss();
    } catch { /* safe cleanup */ }
  }

  _loop(ts) {
    if (!this.active) return;
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    if (this.contextLost) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.phase += dt;

    this.spotLight.position.x = Math.sin(this.phase * 1.1) * 5.0;
    this.spotLight.position.z = Math.cos(this.phase * 0.9) * 3.5;

    if (!this.fireEnabled) {
      if (!this.dragging) this.orbitAngle += 0.36 * dt;
      const radius = 5.3;
      this.camera.position.set(Math.sin(this.orbitAngle) * radius, 2.35, Math.cos(this.orbitAngle) * radius);
      this.camera.lookAt(0, 0.62, 0);

      this.weldTimer -= dt;
      if (this.weldTimer <= 0) {
        this.weldTimer = 1.5 + Math.random() * 1.8;
        const side = Math.random() < 0.5 ? -5.2 : 5.2;
        this.vfx.spawnSparks(side, 3.6, -5.8, 0xfde047, 5);
      }
    } else if (this.rig) {
      const focusNow = this.focusSlot || 'primary';
      const swayAmp = (focusNow === 'drone' || focusNow === 'armor') ? 0.65 : (focusNow === 'side' ? 1.25 : 1.75);
      const swayX = Math.sin(this.phase * 1.35) * swayAmp;
      const prevX = this.carHolder.position.x;
      this.carHolder.visible = true;
      this.carHolder.position.set(Number.isFinite(swayX) ? swayX : 0, 0, this.fireEnabled ? 1.4 : 0);
      this.carHolder.scale.set(1, 1, 1);
      if (this.rig.root) {
        this.rig.root.visible = true;
        this.rig.root.position.set(0, 0, 0);
        this.rig.root.scale.set(1, 1, 1);
      }
      if (this.rig.chassis) {
        this.rig.chassis.visible = Boolean(this._v614FirstGlbReady || this.rig.glbLoaded);
        this.rig.chassis.position.set(0, 0, 0);
        const rotZ = -(swayX - prevX) * 2.2;
        this.rig.chassis.rotation.z = Number.isFinite(rotZ) ? Math.max(-0.35, Math.min(0.35, rotZ)) : 0;
      }

      const focus = this.focusSlot || 'primary';
      const allowPri = focus === 'primary';
      const allowSide = focus === 'side';
      const allowDrone = focus === 'drone';

      // Live 31-Car Unique Overcharge Signature Showcase when browsing Cars tab!
      if (focus === 'car' && this.loadout?.car && !this._preloadingSwap) {
        this.overchargeDemoCd -= dt;
        const _ocChk = this.overchargeDemoCd <= 0 ? getCarOverchargeProfile(this.loadout.car) : null;
        if (_ocChk && _ocChk.ocKey && !isProjGlbReady(_ocChk.ocKey) && (this._ocWaitTimer = (this._ocWaitTimer || 0) + Math.max(dt, 0.04)) < 2.4) {
          preloadSpecificGlbKeys([_ocChk.ocKey, _ocChk.subSpr]);
          this.overchargeDemoCd = 0.06;
        }
        if (this.overchargeDemoCd <= 0) {
          this._ocWaitTimer = 0;
          this.overchargeDemoCd = 2.65;
          const ocP = getCarOverchargeProfile(this.loadout.car);
        preloadSpecificGlbKeys([ocP.ocKey, ocP.subSpr]);
          const colH = parseInt(ocP.col.replace('#', ''), 16);
          const ty = this.rig.turretGroup ? this.rig.turretGroup.position.y + 0.24 : 1.35;
          const wz = 1.4 + this.rig.turretBaseZ - 1.25;
          const pat = ocP.pat;
          this.vfx.spawnMuzzleFlash(swayX, ty, wz, colH, 1.9);

          const fireDemo = (opts = {}) => this.vfx.spawnOverchargeBlast({ evoRank: getEvolutionTier(this.loadout?.carLv || 1).evoRank, evoMajor: getEvolutionTier(this.loadout?.carLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.carLv || 1).subTier,
            x: swayX, y: ty, z: wz, vz: -12.5, damage: 120, colorHex: colH,
            chargeRatio: 1.0, overchargeKey: ocP.ocKey, subSpriteKey: ocP.subSpr,
            critical: false, isHangar: true, maxXBound: 3.6, ...opts
          });

          if (pat === 'fan3' || pat === 'blizzard_freeze' || pat === 'phoenix_trio' || pat === 'galaxy_barrage') {
            for (const ang of [-0.25, 0, 0.25]) {
              fireDemo({ vx: Math.sin(ang) * 12, vz: -Math.cos(ang) * 12.5, scaleMult: 0.78, flameTrail: pat === 'phoenix_trio' && ang === 0, split: pat === 'galaxy_barrage' ? 3 : 0 });
            }
          } else if (pat === 'double_sniper' || pat === 'twin_rail_volt') {
            fireDemo({ x: swayX - 0.55, vz: -18, scaleMult: 0.80, chain: pat === 'twin_rail_volt' ? 3 : 0 });
            fireDemo({ x: swayX + 0.55, z: wz - 0.8, vz: -18, scaleMult: 0.80 });
          } else if (pat === 'cross_claws') {
            fireDemo({ x: swayX - 1.3, vx: 3.6, vz: -13.5, scaleMult: 0.82 });
            fireDemo({ x: swayX + 1.3, vx: -3.6, vz: -13.5, scaleMult: 0.82 });
          } else if (pat === 'twin_ricochet') {
            fireDemo({ x: swayX - 0.6, vx: -6.8, vz: -11.5, ricochet: true, scaleMult: 0.84 });
            fireDemo({ x: swayX + 0.6, vx: 6.8, vz: -11.5, ricochet: true, scaleMult: 0.84 });
          } else if (pat === 'mega_laser' || pat === 'omega_beam_lance') {
            this.ocBeamTimer = 1.25;
            this.ocBeamCol = colH;
            fireDemo({ vz: -15.5, scaleMult: 0.90 });
          } else if (pat === 'dragon_breath') {
            for (let i = 0; i < 9; i++) {
              const ox = (i % 2 === 0 ? -0.9 : 0.9) + (Math.random() - 0.5) * 0.4;
              this.vfx.spawnFlamePuff({ x: swayX + ox, y: ty, z: wz - Math.floor(i / 2) * 0.8, vx: ox * 1.4, vz: -12, damage: 45, maxLife: 0.82, endScale: 2.7 });
            }
            fireDemo({ scaleMult: 0.86, flameTrail: true });
          } else if (pat === 'swarm6' || pat === 'mortar5') {
            const cnt = pat === 'swarm6' ? 6 : 5;
            for (let i = 0; i < cnt; i++) {
              const ang = (i - (cnt - 1) * 0.5) * 0.18;
              this.vfx.spawnFriendlyBolt({ evoRank: getEvolutionTier(this.loadout?.sideLv || 1).evoRank, evoMajor: getEvolutionTier(this.loadout?.sideLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.sideLv || 1).subTier, x: swayX + ang * 1.6, y: ty, z: wz - i * 0.3, vx: Math.sin(ang) * 11, vz: -13, damage: 55, colorHex: colH, kind: 'side', scale: 1.05, spriteKey: ocP.subSpr });
            }
            fireDemo({ scaleMult: 0.82 });
          } else if (pat === 'titan_lightning' || pat === 'thunder_storm3') {
            for (const tg of this.holoTargets) {
              if (tg.respawn <= 0) this.vfx.spawnLightningArc(swayX, wz, tg.x, tg.z, colH, 1.15);
            }
            fireDemo({ chain: 3 });
          } else if (pat === 'myth_nebula_emperor') {
            fireDemo({ vz: -15.5, expandRate: 1.95, scaleMult: 1.46 });
            for (const s of [-1, 1]) {
              this.vfx.spawnFriendlyBolt({ evoRank: getEvolutionTier(this.loadout?.primaryLv || 1).evoRank, evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier, x: swayX + s * 1.15, y: ty + 0.15, z: wz, vx: s * 2.4, vz: -14.8, damage: 110, colorHex: 0xfacc15, kind: 'primary', scale: 1.24, spriteKey: 'proj_myth_quantum_orb' });
            }
          } else if (pat === 'myth_magma_dragon') {
            for (const ox of [-1.05, 0, 1.05]) fireDemo({ x: swayX + ox, vx: ox * 1.9, vz: -14.5, scaleMult: 1.08, flameTrail: true });
          } else if (pat === 'myth_frost_storm' || pat === 'myth_mech_emp' || pat === 'myth_mech_void_nova') {
            fireDemo({ vz: -14.5, expandRate: 1.80, scaleMult: 1.32, chain: 3 });
          } else if (pat === 'myth_plasma_phantom') {
            fireDemo({ x: swayX - 0.9, vx: 2.6, vz: -15.0, scaleMult: 1.18 });
            fireDemo({ x: swayX + 0.9, vx: -2.6, vz: -15.0, scaleMult: 1.18 });
          } else if (pat === 'myth_titan_core') {
            fireDemo({ vz: -15.5, expandRate: 1.85, scaleMult: 1.42 });
            for (const s of [-1, 1]) {
              this.vfx.spawnFriendlyBolt({ evoRank: getEvolutionTier(this.loadout?.primaryLv || 1).evoRank, evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier, x: swayX + s * 0.85, y: ty + 0.25, z: wz, vx: s * 1.4, vz: -14.5, damage: 95, colorHex: 0xfacc15, kind: 'primary', scale: 1.22, spriteKey: 'proj_myth_quantum_orb' });
            }
          } else if (pat === 'myth_neon_twin') {
            fireDemo({ x: swayX - 0.95, vx: 2.8, vz: -14.5, scaleMult: 1.15 });
            fireDemo({ x: swayX + 0.95, vx: -2.8, vz: -14.5, scaleMult: 1.15 });
            for (const tg of this.holoTargets) {
              if (tg.respawn <= 0) this.vfx.spawnLightningArc(swayX, wz, tg.x, tg.z, 0xe879f9, 1.25);
            }
          } else if (pat === 'immortal_apex') {
            fireDemo({ scaleMult: 1.05 });
            for (const s of [-1, 1]) {
              this.vfx.spawnFriendlyBolt({ evoRank: getEvolutionTier(this.loadout?.primaryLv || 1).evoRank, evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier, x: swayX + s * 1.1, y: ty, z: wz, vx: s * 3.2, vz: -14, damage: 75, colorHex: 0xfacc15, kind: 'primary', scale: 1.05, spriteKey: 'p3d_10_omega_celestial' });
            }
            this.vfx.spawnFriendlyBolt({ evoRank: getEvolutionTier(this.loadout?.primaryLv || 1).evoRank, evoMajor: getEvolutionTier(this.loadout?.primaryLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.primaryLv || 1).subTier, x: swayX, y: ty, z: wz - 0.3, vx: 0, vz: -12, damage: 65, colorHex: 0x38bdf8, kind: 'primary', scale: 1.15, spriteKey: 'p3d_08_sonic_wave', expandRate: 1.9 });
          } else if (pat === 'double_wave' || pat === 'wide_wave' || pat === 'quake_nitro') {
            fireDemo({ expandRate: 1.75, scaleMult: 0.96 });
            if (pat === 'double_wave') fireDemo({ z: wz - 1.6, expandRate: 1.75, scaleMult: 0.96 });
          } else if (pat === 'homing3_crit') {
            for (const ox of [-1.0, 0, 1.0]) fireDemo({ x: swayX + ox, vx: ox * 1.8, vz: -13.5, scaleMult: 0.76 });
          } else {
            fireDemo({ flameTrail: pat === 'flame_trail', split: (pat === 'cryo_split' || pat === 'cluster4' || pat === 'acid_burst' || pat === 'supernova6') ? 4 : 0, chain: pat === 'volt_chain' ? 3 : 0 });
          }
        }
      }

      // v4.8.2 P2: Dramatic 3D Shield Dome + 6 Legendary Signatures + Live Target Deflection Demo!
      if (this.rig.shieldDome && this.rig.shieldRing) {
        this._shieldHitPulse = Math.max(0, (this._shieldHitPulse || 0) - dt * 3.6);
        const hitBoost = this._shieldHitPulse;
        if (focus === 'armor') {
          const armTier = this.loadout?.armor?.tier || 'std';
          const baseOp = armTier === 'mythic' ? 0.20 : (armTier === 'leg' ? 0.16 : (armTier === 'vip' ? 0.13 : 0.10));
          const sp = baseOp + Math.sin(this.phase * 4.8) * 0.04 + hitBoost * 0.24;
          this.rig.shieldDome.material.opacity = sp;
          const domeSc = 1.0 + hitBoost * 0.06;
          this.rig.shieldDome.scale.set(1.0 * domeSc, 0.65 * domeSc, 1.25 * domeSc);
          this.rig.shieldRing.material.opacity = Math.min(1, 0.88 + hitBoost * 0.12);
          this.rig.shieldRing.rotation.y += (2.6 + hitBoost * 3.5) * dt;
          if (this.rig.shieldCage) {
            this.rig.shieldCage.material.opacity = Math.min(0.85, (armTier === 'leg' ? 0.32 : (armTier === 'vip' ? 0.25 : 0.20)) + hitBoost * 0.35);
            this.rig.shieldCage.rotation.y -= 1.4 * dt;
          }
          if (this.rig.shieldLegFx && this.rig.shieldLegParts?.length) {
            this.rig.shieldLegFx.visible = true;
            for (const lp of this.rig.shieldLegParts) {
              lp.mat.opacity = Math.min(0.95, lp.baseOp + hitBoost * 0.28);
              lp.mesh.rotation.x += lp.spinX * dt;
              lp.mesh.rotation.y += lp.spinY * dt;
              lp.mesh.rotation.z += lp.spinZ * dt;
            }
          }
          // Hologram targets fire live test shots that deflect & shatter on the 3D shield dome!
          this._armorDemoShots = this._armorDemoShots || [];
          this._armorDemoCd = (this._armorDemoCd || 0.45) - dt;
          if (this._armorDemoCd <= 0 && !this._preloadingSwap && this.holoTargets?.length) {
            this._armorDemoCd = 0.62;
            const aliveTgs = this.holoTargets.filter((t) => t.respawn <= 0);
            const srcTg = aliveTgs.length ? aliveTgs[Math.floor(Math.random() * aliveTgs.length)] : null;
            if (srcTg) {
              if (!this._armorShotGeo) {
                this._armorShotGeo = new THREE.SphereGeometry(0.18, 8, 8);
                this._armorShotMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.95 });
              }
              const sm = new THREE.Mesh(this._armorShotGeo, this._armorShotMat);
              sm.position.set(srcTg.x, srcTg.mesh.position.y, srcTg.z + 0.5);
              sm.scale.set(0.9, 0.9, 2.4);
              this.scene.add(sm);
              this.vfx.spawnMuzzleFlash(srcTg.x, srcTg.mesh.position.y, srcTg.z + 0.6, 0xf43f5e, 0.85);
              this._armorDemoShots.push({ mesh: sm, x: srcTg.x, y: srcTg.mesh.position.y, z: srcTg.z + 0.5, tx: swayX + (Math.random() - 0.5) * 0.8 });
            }
          }
          for (let i = this._armorDemoShots.length - 1; i >= 0; i--) {
            const sh = this._armorDemoShots[i];
            sh.z += 15.0 * dt;
            sh.x += (sh.tx - sh.x) * Math.min(1, 3.6 * dt);
            sh.y += (0.95 - sh.y) * Math.min(1, 3.6 * dt);
            sh.mesh.position.set(sh.x, sh.y, sh.z);
            if (sh.z >= -0.35) {
              const sCol = this.rig.armorShieldHex || 0x38bdf8;
              this._shieldHitPulse = 1.0;
              this.vfx.spawnImpactRing(sh.x, sh.y, sh.z, sCol, 1.35);
              this.vfx.spawnSparks(sh.x, sh.y, sh.z, sCol, 6);
              this.scene.remove(sh.mesh);
              this._armorDemoShots.splice(i, 1);
            }
          }
        } else {
          this.rig.shieldDome.material.opacity = 0;
          this.rig.shieldRing.material.opacity = 0;
          if (this.rig.shieldCage) this.rig.shieldCage.material.opacity = 0;
          if (this.rig.shieldLegFx) this.rig.shieldLegFx.visible = false;
          if (this._armorDemoShots?.length) {
            for (const sh of this._armorDemoShots) this.scene.remove(sh.mesh);
            this._armorDemoShots.length = 0;
          }
        }
      }

      this.vfx.beginLaserFrame();
      this.laserTickCd = (this.laserTickCd || 0) - dt;
      let dealLaserTick = false;
      if (this.laserTickCd <= 0) { this.laserTickCd = 0.14; dealLaserTick = true; }
      let nextLaserSlot = 0;

      const castHangarLaser = (wx, wy, wz, colorHex, width, tickDmg, evoRank = 0, element = 'laser') => {
        let hitZ = -10.5;
        let hitTg = null;
        for (const tg of this.holoTargets) {
          if (tg.respawn > 0) continue;
          if (Math.abs(wx - tg.x) < 1.15 && tg.z > hitZ) {
            hitZ = tg.z + 0.45;
            hitTg = tg;
          }
        }
        this.vfx.setContinuousLaser(nextLaserSlot++, {
          x: wx, y: wy, z: wz, endZ: hitZ, colorHex, width, hitTarget: Boolean(hitTg), evoRank, element
        });
        if (hitTg && dealLaserTick) {
          hitTg.hp -= 16;
          hitTg.hitFlash = 0.055;
          hitTg.mesh.material.color.setHex(0xffffff);
          hitTg.mesh.scale.setScalar(1.14);
          this._addGarageDmg(hitTg.x, hitTg.mesh.position.y, hitTg.z, tickDmg, 'normal');
          this.vfx.spawnSparks(wx, hitTg.mesh.position.y, hitZ, colorHex, 2);
          this.vfx.spawnImpactRing(wx, hitTg.mesh.position.y, hitZ, colorHex, 0.72);
          if (hitTg.hp <= 0) {
            hitTg.mesh.visible = false; hitTg.respawn = 1.45;
            this.vfx.spawnExplosion(hitTg.x, hitTg.mesh.position.y, hitTg.z, colorHex, false);
          }
        }
      };

      // v5.9.7: Wrap Hangar firing block in try/catch so NO projectile error can ever skip renderer.render()!
      if (!this._preloadingSwap) {
        try {
    const pri = this.loadout?.primary;
      if (pri && allowPri) {
        const pStats = getWeaponCombatStats(pri, this.loadout.primaryLv);
        const prof = pStats.profile;
        const pat = resolveWeaponPattern(pri, this.loadout.primaryLv);
        const colHex = parseInt(prof.col.replace('#', ''), 16);
        const turretY = this.rig.turretGroup ? this.rig.turretGroup.position.y : 1.16;

        let activeMode = prof.mode;
        let activeSpr = prof.spr;
        let activeSplit = prof.split;
        if (prof.immortalCycle) {
          this.immortalTimer += dt;
          if (this.immortalTimer >= 3.2) { this.immortalTimer = 0; this.immortalMode = (this.immortalMode + 1) % 3; }
          if (this.immortalMode === 1) activeMode = 'laser';
          else if (this.immortalMode === 2) { activeSpr = 'p3d_07_plasma_star'; activeSplit = 4; }
        }

        const pEvo = pStats.evo || getEvolutionTier(this.loadout.primaryLv);
        if (activeMode === 'laser') {
          const priRank = pEvo.evoRank || 0;
          const beamOffs = priRank >= 20 ? [-0.46, 0, 0.46] : (priRank >= 10 ? [-0.28, 0.28] : [0]);
          const isVoidLaser = pri.id === 'wpn_pri_leg_04';
          const bw = (isVoidLaser ? 0.92 : (pri.tier === 'leg' ? 0.76 : (pri.tier === 'vip' ? 0.70 : 0.68))) * (1 + Math.min(0.35, priRank * 0.012));
          const tickD = Math.max(4, Math.round((pStats.dps * 0.14) / beamOffs.length));
          const tz = Number.isFinite(this.rig.turretBaseZ) ? this.rig.turretBaseZ : 0;
          const laserEl = isVoidLaser ? 'void' : 'plasma';
          for (const ox of beamOffs) {
            castHangarLaser(swayX + ox, turretY + 0.04, 1.4 + tz - 0.52, colHex, bw, tickD, priRank, laserEl);
          }
        } else if (activeMode === 'flame') {
          this.priCd -= dt;
          if (this.priCd <= 0) {
            this.priCd = 1 / 20.0;
            const priRank = pEvo.evoRank || 0;
            const jets = (prof.wideFlame || priRank >= 15) ? [-0.46, 0, 0.46] : [-0.20, 0, 0.20];
            const puffD = Math.max(4, Math.round(pStats.dps / 20.0 / Math.pow(jets.length, 0.85)));
            const tz = Number.isFinite(this.rig.turretBaseZ) ? this.rig.turretBaseZ : 0;
            for (const ox of jets) {
              this.vfx.spawnFlamePuff({
                x: swayX + ox, y: turretY + 0.18, z: 1.4 + tz - 1.05,
                vx: ox * 1.9, vz: -15.2, damage: puffD,
                maxLife: prof.wideFlame ? 1.02 : 0.96, endScale: prof.wideFlame ? 3.4 : 3.0,
                evoRank: priRank, colorHex: colHex
              });
            }
          }
        } else {
          this.priCd -= dt;
          if (this.priCd <= 0) {
            const isBallistic = prof.fam === 'ballistic' && prof.cad === 'rapid';
            const dualAlt = isBallistic && this.rig.muzzleLocalPts.length === 2;
            const rateCap = focus === 'car' ? 2.4 : (prof.cad === 'sniper' ? 3.8 : (prof.cad === 'heavy' ? 5.2 : 7.5));
            this.priCd = pri.isSiege ? 1.55 : (1 / Math.min(rateCap, pStats.fireRate)) * (dualAlt ? 0.62 : 1.0);
            const spd = prof.cad === 'sniper' ? 18.5 : (prof.cad === 'heavy' ? 12.5 : 15.0);
            const isSnip = prof.cad === 'sniper';
            const spreads = isSnip
              ? (pEvo.sniperParallel >= 3 ? [-0.04, 0, 0.04] : (pEvo.sniperParallel === 2 ? [-0.03, 0.03] : [0]))
              : pEvo.primarySpreads;
            const activePts = (dualAlt && pEvo.stage <= 2)
              ? [this.rig.muzzleLocalPts[(this.barrelToggle++) % 2]]
              : (spreads.length >= 3 ? [{ x: 0, y: 0.04, z: -1.32 }] : this.rig.muzzleLocalPts);
            const displayDmg = Math.max(5, Math.round(pStats.perShotDmg / Math.pow(Math.max(1, spreads.length * activePts.length), 0.78)));

            for (const pt of activePts) {
              const wx = swayX + pt.x, wy = turretY + pt.y, wz = 1.4 + this.rig.turretBaseZ + pt.z;
              const pColUse = pEvo.projTintHex || colHex;
              this.vfx.spawnMuzzleFlash(wx, wy, wz, pColUse, 0.85 * Math.min(1.28, pEvo.scaleMult));
              if (isBallistic) {
                const eDir = pt.x < 0 ? -1 : (pt.x > 0 ? 1 : ((this.barrelToggle % 2 === 0) ? 1 : -1));
                this.vfx.spawnShellCasing(wx + eDir * 0.20, wy + 0.04, wz + 0.45, eDir);
              }
              if (pri?.id === 'wpn_pri_siege_vip_01') {
              this.vfx.spawnImpactRing(wx, wy, wz - 0.5, 0x22d3ee, 2.15);
              for (const tg of this.holoTargets) {
                if (tg.respawn <= 0) { this.vfx.spawnLightningArc(wx, wz, tg.x, tg.z, 0x22d3ee, 0.95); break; }
              }
            }
            const isPhoenixPri = pri?.id === 'wpn_pri_leg_01';
            if (pri?.id === 'wpn_pri_myth_01') {
              this._mythCryoFlip = !this._mythCryoFlip;
            }
            const mythSprOverride = pri?.id === 'wpn_pri_myth_01'
              ? (this._mythCryoFlip ? 'proj_myth_cryo_lance' : 'proj_myth_magma_slug')
              : (pri?.tier === 'mythic' ? prof.spr : null);
            const finalPriSpr = mythSprOverride || activeSpr;
            const mythRank = pEvo.evoRank || 0;
            const finalPriCol = pri?.id === 'wpn_pri_myth_01'
              ? (this._mythCryoFlip ? 0x67e8f9 : 0xf97316)
              : (pri?.tier === 'mythic' && mythRank >= 1 ? (pEvo.projTintHex || pColUse) : pColUse);
            const mythSpreads = (pri?.tier === 'mythic' && mythRank >= 1)
              ? (mythRank >= 4 ? [-0.20, 0, 0.20] : (mythRank >= 2 ? [-0.11, 0.11] : [-0.07, 0.07]))
              : spreads;
        const mythScaleUse = pri?.tier === 'mythic'
          ? Math.min(1.24, 1.02 * (1 + Math.min(30, mythRank) * 0.0065))
          : (isPhoenixPri ? 1.30 : (pri?.isSiege ? Math.min(1.44, pStats.projScale * 1.04) : Math.min(1.26, pStats.projScale * 0.96)));
            mythSpreads.forEach((ang, sIdx) => {
                this.vfx.spawnFriendlyBolt({
                  x: wx + (pri?.tier === 'mythic' && mythRank >= 1 ? ang * 1.8 : 0), y: wy, z: wz, vx: Math.sin(ang) * 7.5, vz: -spd,
                  damage: displayDmg, colorHex: finalPriCol, kind: 'primary', scale: mythScaleUse, spriteKey: finalPriSpr, weaponId: pri?.id, evoTintHex: pEvo.projTintHex, evoRank: pEvo.evoRank, evoMajor: pEvo.majorStage, evoSub: pEvo.subTier,
                  waveAmp: prof.helix ? 0.30 : 0,
                  waveFreq: 11, waveSign: sIdx % 2 === 0 ? 1 : -1,
                  expandRate: prof.expand ? 1.55 : 0,
                  ricochet: prof.ricochet, maxXBound: 3.6,
                  critChance: prof.critChance, homing: Boolean(prof.homing), flameTrail: isPhoenixPri || (pri?.id === 'wpn_pri_myth_01' && !this._mythCryoFlip), burn: prof.burn, acid: prof.acid,
                  slow: prof.slow, chain: prof.chain, split: activeSplit
                });
              });
            }
          }
        }
      }

      const side = this.loadout?.side;
      if (side && allowSide && this.rig.sideLocalPts.length) {
        const sStats = getWeaponCombatStats(side, this.loadout.sideLv);
        const sProf = sStats.profile;
        const colHex = parseInt(sProf.col.replace('#', ''), 16);
        if (sProf.mode === 'laser') {
          const sEvoL = sStats.evo || getEvolutionTier(this.loadout.sideLv);
          const sRank = sEvoL.evoRank || 0;
          const sBw = 0.62 * (1 + Math.min(0.36, sRank * 0.012));
          const tickD = Math.max(4, Math.round((sStats.dps * 0.14) / 2));
          for (const pt of this.rig.sideLocalPts) {
            castHangarLaser(swayX + pt.x, pt.y + 0.08, 1.4 + pt.z + 0.24, colHex, sBw, tickD, sRank, sProf.fam || 'plasma');
          }
        } else if (sProf.mode === 'flame') {
          this.sideCd -= dt;
          if (this.sideCd <= 0) {
            this.sideCd = 1 / 20.0;
            const sEvoF = sStats.evo || getEvolutionTier(this.loadout.sideLv);
            const sRankF = sEvoF.evoRank || 0;
            const puffD = Math.max(4, Math.round(sStats.dps / 36));
            for (const pt of this.rig.sideLocalPts) {
              this.vfx.spawnFlamePuff({
                x: swayX + pt.x, y: pt.y + 0.14, z: 1.4 + pt.z - 0.35,
                vx: (pt.x > 0 ? 0.55 : -0.55), vz: -14.8,
                damage: puffD, maxLife: 1.02, endScale: 3.15,
                evoRank: sRankF, colorHex: colHex
              });
            }
          }
        } else {
          this.sideCd -= dt;
          if (this.sideCd <= 0) {
            this.sideCd = side.isSiege ? 1.75 : (1 / Math.min(5.2, sStats.fireRate));
            this.rig.sideLocalPts.forEach((pt, idx) => {
              const wx = swayX + pt.x, wy = pt.y, wz = 1.4 + pt.z;
              const sideSign = idx === 0 ? -1 : 1;
              this.vfx.spawnMuzzleFlash(wx, wy, wz, colHex, 0.85);
              const sEvo = sStats.evo || getEvolutionTier(this.loadout.sideLv);
              const cnt = Math.min(3, Math.max(sProf.salvo4 ? 2 : 1, sEvo.sidePerWing));
              for (let k = 0; k < cnt; k++) {
                this.vfx.spawnFriendlyBolt({ evoRank: getEvolutionTier(this.loadout?.sideLv || 1).evoRank, evoMajor: getEvolutionTier(this.loadout?.sideLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.sideLv || 1).subTier,
                  x: wx, y: wy, z: wz - k * 0.3,
                  vx: sProf.ricochet ? sideSign * 6.2 : sideSign * (0.28 + k * 0.45),
                homing: Boolean(sProf.homing),
                  vz: -7.5, targetVz: -14.5, launchBoost: true,
                  damage: Math.max(5, Math.round(sStats.perShotDmg / cnt)),
                  colorHex: sEvo.projTintHex || colHex, kind: 'side', scale: Math.min(1.30, 1.02 * sEvo.scaleMult), spriteKey: sProf.spr, evoTintHex: sEvo.projTintHex, evoRank: sEvo.evoRank,
                  expandRate: sProf.expand ? 1.4 : 0,
                  ricochet: sProf.ricochet, maxXBound: 3.6,
                  critChance: sProf.critChance, burn: sProf.burn, acid: sProf.acid,
                  chain: sProf.chain, split: sProf.split
                });
              }
            });
          }
        }
      }

      const drone = this.loadout?.drone;
      if (drone && allowDrone && this.rig.droneGroup) {
        const dStats = getWeaponCombatStats(drone, this.loadout.droneLv);
        const dProf = dStats.profile;
        const colHex = parseInt(dProf.col.replace('#', ''), 16);
        const dp = this.rig.droneGroup.position;
        const wx = swayX + dp.x, wy = dp.y, wz = 1.4 + dp.z - 0.14;
        if (dProf.mode === 'laser') {
          const dEvoL = dStats.evo || getEvolutionTier(this.loadout.droneLv);
          const dRank = dEvoL.evoRank || 0;
          const dBw = 0.56 * (1 + Math.min(0.36, dRank * 0.012));
          castHangarLaser(wx, wy, wz, colHex, dBw, Math.max(4, Math.round(dStats.dps * 0.14)), dRank, dProf.fam || 'plasma');
        } else {
          this.droneCd -= dt;
          if (this.droneCd <= 0) {
            this.droneCd = drone.isSiege ? 1.70 : (1 / Math.min(5.6, dStats.fireRate));
            this.vfx.spawnMuzzleFlash(wx, wy, wz, colHex, 0.78);
            // v5.9.8: Signature EMP Shockwave Ring & Chain Lightning Arcs in Hangar for EMP Hammer & Thunder Angel!
            if (drone.id === 'drn_siege_vip_01' || drone.id === 'drn_leg_04' || dProf.chain > 0) {
              this.vfx.spawnImpactRing(wx, wy, wz - 0.5, colHex, drone.id === 'drn_siege_vip_01' ? 2.45 : 1.35);
              let prevX = wx, prevZ = wz;
              for (const tg of this.holoTargets) {
                if (tg.respawn > 0) continue;
                this.vfx.spawnLightningArc(prevX, prevZ, tg.x, tg.z, colHex, 0.95);
                prevX = tg.x; prevZ = tg.z;
                if (drone.id !== 'drn_leg_04' && drone.id !== 'drn_siege_vip_01') break;
              }
            }
            const dEvo = dStats.evo || getEvolutionTier(this.loadout.droneLv);
            for (const dAng of dEvo.droneSpreads) {
              this.vfx.spawnFriendlyBolt({ evoMajor: getEvolutionTier(this.loadout?.droneLv || 1).majorStage, evoSub: getEvolutionTier(this.loadout?.droneLv || 1).subTier,
                x: wx, y: wy, z: wz, vx: Math.sin(dAng) * 7.5, vz: -Math.cos(dAng) * 14.5,
                damage: Math.max(5, Math.round(dStats.perShotDmg / Math.pow(dEvo.droneSpreads.length, 0.78))),
                colorHex: dEvo.projTintHex || colHex, kind: 'drone', scale: (drone.tier === 'leg' ? 1.24 : (drone.tier === 'vip' ? 1.08 : 0.96)) * Math.min(1.30, dEvo.scaleMult), homing: drone.tier === 'leg' || drone.isSiege, spriteKey: dProf.spr, evoTintHex: dEvo.projTintHex, evoRank: dEvo.evoRank,
                expandRate: dProf.expand ? 1.3 : 0,
                critChance: Math.min(0.85, dProf.critChance + dEvo.critBonus), burn: dProf.burn, acid: dProf.acid,
                chain: dProf.chain, split: dProf.split
              });
            }
          }
        }
      }

      if (this.ocBeamTimer > 0) {
        this.ocBeamTimer -= dt;
        const ty = this.rig.turretGroup ? this.rig.turretGroup.position.y + 0.24 : 1.35;
        const carRank = getEvolutionTier(this.loadout?.carLv || 1).evoRank;
        castHangarLaser(swayX, ty, 1.4 + (this.rig.turretBaseZ || 0) - 1.0, this.ocBeamCol, 1.25, 145, carRank, 'plasma');
      }
        } catch (fireErr) {
          console.warn('[Hangar3D] Fire preview error:', fireErr?.message || fireErr);
        }
      } // End !this._preloadingSwap guard

      this.vfx.endLaserFrame();

      // Holo-Target Hits (Projectiles + Flames + Real Damage Numbers + Chain Lightning + Split!)
      for (const tg of this.holoTargets) {
        if (tg.respawn > 0) {
          tg.respawn -= dt;
          if (tg.respawn <= 0) { tg.hp = tg.maxHp; tg.mesh.visible = true; }
          continue;
        }
        tg.mesh.rotation.y += 2.6 * dt;
        tg.mesh.position.y = 1.25 + Math.sin(this.phase * 3.5 + tg.x) * 0.22;
        if (tg.hitFlash > 0) {
          tg.hitFlash -= dt;
          if (tg.hitFlash <= 0) {
            tg.mesh.material.color.setHex(0x38bdf8);
            tg.mesh.scale.setScalar(1.0);
          }
        }

        // Flame hits on holo target
        for (const fl of this.vfx._flamesPool) {
          if (!fl.active || fl.hitIds.has(tg)) continue;
          if (Math.abs(fl.x - tg.x) < 1.35 && Math.abs(fl.z - tg.z) < 1.35) {
            fl.hitIds.add(tg);
            tg.hp -= 14;
            this._addGarageDmg(tg.x, tg.mesh.position.y, tg.z, fl.damage, 'burn');
            if (tg.hp <= 0) {
              tg.mesh.visible = false; tg.respawn = 1.45;
              this.vfx.spawnExplosion(tg.x, tg.mesh.position.y, tg.z, 0xf97316, false);
              break;
            }
          }
        }
        if (tg.respawn > 0) continue;

        for (const p of this.vfx.projectiles) {
          if (!p.active || !p.friendly) continue;
          const hitPad = p.kind === 'overcharge' ? 1.65 : (0.95 + (p.extraRx || 0));
          if (Math.abs(p.x - tg.x) < hitPad && Math.abs(p.z - tg.z) < 1.3) {
            if (p.kind !== 'overcharge') { p.active = false; p.mesh.visible = false; }
            const isCrit = p.kind !== 'overcharge' && Math.random() < (p.critChance || 0.08);
            const shownDmg = p.kind === 'overcharge' ? Math.round((this.loadout?.primary?.stats?.damage || 20) * 18) : Math.round(p.damage * (isCrit ? 1.75 : 1.0));
            const dKind = p.kind === 'overcharge' ? 'mega' : (isCrit ? 'crit' : (p.burn ? 'burn' : (p.acid ? 'acid' : (p.chain > 0 ? 'volt' : 'normal'))));
            this._addGarageDmg(tg.x, tg.mesh.position.y, tg.z, shownDmg, dKind);

            // Showcase Chain Lightning jumping between holo targets!
            if (p.chain > 0 && !p.isShard) {
              for (const ot of this.holoTargets) {
                if (ot !== tg && ot.respawn <= 0) {
                  this.vfx.spawnLightningArc(tg.x, tg.z, ot.x, ot.z, p.colorHex, 0.85);
                  this._addGarageDmg(ot.x, ot.mesh.position.y, ot.z, Math.round(shownDmg * 0.55), 'volt');
                }
              }
            }
            // Showcase Split Shards!
            if (p.split > 0 && !p.isShard) {
              this.vfx.spawnSplitShards(tg.x, tg.mesh.position.y, tg.z, p.split, Math.round(p.damage * 0.45), p.colorHex, p.spriteKey, 0, false, 14);
            }

            tg.hp -= (p.kind === 'overcharge' ? 95 : 26);
            tg.hitFlash = 0.055;
            tg.mesh.material.color.setHex(0xffffff);
            tg.mesh.scale.setScalar(1.18);
            this.vfx.spawnSparks(tg.x, tg.mesh.position.y, tg.z, p.colorHex, 4);
            this.vfx.spawnImpactRing(tg.x, tg.mesh.position.y, tg.z, p.colorHex, p.kind === 'overcharge' ? 1.6 : 0.82);
            if (tg.hp <= 0) {
              tg.mesh.visible = false; tg.respawn = 1.45;
              this.vfx.spawnExplosion(tg.x, tg.mesh.position.y, tg.z, p.colorHex, false);
              break;
            }
          }
        }
      }
    }

    if (this.rig) {
      if (this.rig.droneGroup) {
        const isDroneTab = this.fireEnabled && (this.focusSlot === 'drone');
        const dRad = isDroneTab ? 1.15 : (this.fireEnabled ? 1.45 : 1.72);
        const dBaseY = isDroneTab ? 2.64 : 2.36;
        const dX = isDroneTab ? Math.sin(this.phase * 1.6) * dRad : Math.cos(this.phase * 2.1) * dRad;
        this.rig.droneGroup.position.set(dX, dBaseY + Math.sin(this.phase * 3.8) * 0.12, this.fireEnabled ? -0.45 : -0.1);
        if (this.rig.droneRig) animateDrone3D(this.rig.droneRig, dt, this.phase);
      }
      for (const w of this.rig.wheels) w.rotation.x -= (this.fireEnabled ? 9 : 1.8) * dt;
      if (this.rig.auraGroup?.userData?.haloMesh) {
        this.rig.auraGroup.userData.haloMesh.rotation.z += 0.95 * dt;
      }
      if (this.rig.auraGroup?.userData?.wingsMesh) {
        const wp = 1 + Math.sin(this.phase * 4.2) * 0.055;
        this.rig.auraGroup.userData.wingsMesh.scale.set(wp, wp, 1);
      }
      if (this.rig.turretEvoHalo) this.rig.turretEvoHalo.rotation.z += 2.4 * dt;
      if (this.rig.carEvoRing) this.rig.carEvoRing.rotation.z -= 1.2 * dt;
      if (this.rig.evoAnim) animateModularEvo3D(this.rig.evoAnim, dt, this.phase);
      if (this.rig.customGlowRainbow && this.rig.underglowMesh?.material?.color) {
        this.rig.underglowMesh.material.color.setHSL((this.phase * 0.25) % 1, 0.95, 0.56);
      }
      if (this.rig.flames?.length && this.rig.evoFlameHex) {
        for (const fl of this.rig.flames) fl.material.color.setHex(this.rig.evoFlameHex);
      }
    }

    if (this.evoCelebrate) {
      const ec = this.evoCelebrate; ec.t += dt; const p = Math.min(1, ec.t / ec.dur); const cxNow = this.carHolder?.position?.x || 0;
      if (this.scanRing) { this.scanRing.mesh.position.set(cxNow, 0.1 + p * 2.55, ec.cz); this.scanRing.mesh.scale.setScalar(0.92 + Math.sin(p * Math.PI) * 0.22); this.scanRing.mat.opacity = Math.sin(p * Math.PI) * 0.92; }
      if (!ec.sparked && p >= 0.45) { ec.sparked = true; this.vfx.spawnSparks(cxNow, 1.3, ec.cz, ec.colHex, 14); }
      if (this.fireEnabled) { const z = Math.sin(p * Math.PI); this.camera.position.set(Math.sin(p * Math.PI * 2) * 1.15 * z, 6.2 - z * 1.25, 9.8 - z * 1.65); this.camera.lookAt(cxNow * 0.35, 0.65, -2.2); }
      if (p >= 1) { if (this.scanRing) this.scanRing.mesh.visible = false; if (this.fireEnabled) { this.camera.position.set(0, 6.2, 9.8); this.camera.lookAt(0, 0.5, -2.5); } this.evoCelebrate = null; }
    }
    if (this._demoVolleyLeft > 0) { this._demoVolleyCd -= dt; if (this._demoVolleyCd <= 0) { this._demoVolleyLeft -= 1; this._demoVolleyCd = 0.22; this.priCd = 0; } }
    if (this.fireEnabled && !this.evoCelebrate) {
      const fSlot = this.focusSlot || 'primary';
      const tgtY  = fSlot === 'car' ? 5.4 : (fSlot === 'primary' ? 4.5 : (fSlot === 'drone' ? 4.8 : (fSlot === 'side' ? 4.9 : 5.3)));
      const tgtZ  = fSlot === 'car' ? 8.9 : (fSlot === 'primary' ? 7.6 : (fSlot === 'drone' ? 7.8 : (fSlot === 'side' ? 8.1 : 8.5)));
      const lookY = fSlot === 'car' ? 0.65 : (fSlot === 'primary' ? 0.92 : (fSlot === 'drone' ? 1.65 : (fSlot === 'side' ? 0.68 : 0.74)));
      const lookZ = fSlot === 'car' ? -2.20 : (fSlot === 'primary' ? -1.55 : (fSlot === 'drone' ? -1.15 : (fSlot === 'side' ? -1.75 : 0.10)));
      const k = Math.min(1, 6.5 * dt);
      this.camera.position.y += (tgtY - this.camera.position.y) * k;
      this.camera.position.z += (tgtZ - this.camera.position.z) * k;
      this._camLookY = (this._camLookY ?? lookY) + (lookY - (this._camLookY ?? lookY)) * k;
      this._camLookZ = (this._camLookZ ?? lookZ) + (lookZ - (this._camLookZ ?? lookZ)) * k;
      this.camera.lookAt(0, this._camLookY, this._camLookZ);
    }
    const virtualTargets = this.holoTargets.filter((tg) => tg.respawn <= 0).map((tg) => ({ active: true, x: tg.x, z: tg.z }));
    this.vfx.update(dt, virtualTargets, null, 1.0, 0);
    this.renderer.render(this.scene, this.camera);

    if (this.overlayCtx) {
      const ctx = this.overlayCtx;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.textAlign = 'center';
      for (let i = this.damageNums.length - 1; i >= 0; i--) {
        const d = this.damageNums[i];
        d.y += d.vy * dt;
        d.life -= dt;
        if (d.life <= 0) { this.damageNums.splice(i, 1); continue; }
        this._projVec.set(d.x, d.y, d.z).project(this.camera);
        if (this._projVec.z > 1) continue;
        const sx = (this._projVec.x * 0.5 + 0.5) * this.w;
        const sy = Math.max(42, Math.max(58, ((-this._projVec.y * 0.5 + 0.5) * this.h)));
        ctx.save();
        ctx.globalAlpha = Math.min(1, (d.life / d.maxLife) * 2.0);
        ctx.font = `900 ${d.size}px Cairo, system-ui, sans-serif`;
        ctx.direction = 'ltr';
          const fmtVal = d.val >= 1e6 ? (d.val / 1e6).toFixed(2) + 'M' : (d.val >= 1e4 ? (d.val / 1e3).toFixed(1) + 'K' : d.val.toLocaleString('en-US'));
          const txt = d.textOverride || `${d.pre}${fmtVal}`;
        ctx.strokeStyle = 'rgba(4, 7, 16, 0.92)';
        ctx.lineWidth = 3;
        ctx.strokeText(txt, sx, sy);
        ctx.fillStyle = d.color;
        ctx.fillText(txt, sx, sy);
        ctx.restore();
      }
    }
  }
}
