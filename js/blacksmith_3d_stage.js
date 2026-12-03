// Anvil Towers (أبراج السندان) — Interactive Real-Time 3D Animated Legendary Blacksmith Stage v2.3.1
// Powered by Three.js WebGL:
// - Dual-Mode: Auto-loads custom rigged `assets/forge/blacksmith_3d.glb` if present,
//   OR renders our Built-In Articulated 3D Armored Blacksmith («غورون») + 3D Steel Anvil +
//   Glowing Rune War-Hammer + Volcanic Furnace + 70 Floating Embers + Explosive 3D Physics Sparks!
// - Interactive Touch/Mouse 3D Orbit + Tap-to-Strike-Anvil + Real-Time Audio-Reactive Lip/Head Sync!
(function (global) {
  "use strict";

  const THREE_LOCAL = "./js/lib/three.min.js";
  const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";
  const GLTF_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/js/loaders/GLTFLoader.js";

  let threeLoadPromise = null;
  function ensureThreeLoaded() {
    if (global.THREE) return Promise.resolve(global.THREE);
    if (threeLoadPromise) return threeLoadPromise;
    threeLoadPromise = new Promise((resolve) => {
      const loadUrl = (url, onFail) => {
        const s = document.createElement("script");
        s.src = url;
        s.async = true;
        s.onload = () => resolve(global.THREE || null);
        s.onerror = () => (onFail ? onFail() : resolve(null));
        document.head.appendChild(s);
      };
      loadUrl(THREE_LOCAL, () => loadUrl(THREE_CDN, () => resolve(null)));
    });
    return threeLoadPromise;
  }

  function hasWebGL() {
    if (document.body.classList.contains("lite-fx")) return false;
    try {
      const c = document.createElement("canvas");
      return Boolean(global.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (_) {
      return false;
    }
  }

  const Blacksmith3DStage = {
    version: "2.3.1",
    hostEl: null,
    renderer: null,
    scene: null,
    camera: null,
    rafId: null,
    active: false,
    mood: "idle", // idle | talking | hammer | celebrate | stern
    moodTimer: 0,
    hammerAnimT: 0,
    yaw: 0,
    targetYaw: 0,
    dragStartX: 0,
    isDragging: false,
    dragMoved: false,
    parts: {},
    embers: null,
    sparks: [],
    sparkPool: [],
    lights: {},
    clockLast: 0,
    elapsed: 0,
    onTapCallback: null,
    glbMixer: null,

    async mount(containerId, { onTap = null } = {}) {
      this.destroy();
      const host = typeof containerId === "string" ? document.getElementById(containerId) : containerId;
      if (!host) return false;
      this.hostEl = host;
      this.onTapCallback = typeof onTap === "function" ? onTap : null;

      if (!hasWebGL()) {
        this._renderFallback25D(host);
        return false;
      }

      const THREE = await ensureThreeLoaded();
      if (!THREE || !host.isConnected) {
        this._renderFallback25D(host);
        return false;
      }

      const w = Math.max(260, host.clientWidth || 340);
      const h = Math.max(200, host.clientHeight || 230);

      try {
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
        this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 1.75));
        this.renderer.setSize(w, h);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.25;
      } catch (_) {
        this._renderFallback25D(host);
        return false;
      }

      host.innerHTML = "";
      const canvas = this.renderer.domElement;
      canvas.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab;";
      host.appendChild(canvas);

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x0b0710, 0.095);

      this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
      this.camera.position.set(0, 1.75, 4.75);
      this.camera.lookAt(0, 1.28, 0);

      this._buildLighting(THREE);
      this._buildForgeEnvironment(THREE);
      this._buildProceduralBlacksmith(THREE);
      this._buildEmbersAndSparks(THREE);
      this._bindInteractions(canvas);
      this._tryLoadOptionalGlb(THREE);

      this.active = true;
      this.clockLast = performance.now();
      this._loop();
      return true;
    },

    _renderFallback25D(host) {
      if (!host) return;
      host.innerHTML = `
        <div id="ma-bs-25d-fallback" style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 60%, rgba(249,115,22,0.42), #070b17 75%);cursor:pointer;overflow:hidden;">
          <img src="assets/forge/npc_legendary_blacksmith.webp" alt="الحداد الأسطوري" style="height:88%;object-fit:contain;filter:drop-shadow(0 0 22px rgba(245,158,11,0.65));transition:transform 0.25s ease;" />
        </div>
      `;
      const fb = host.querySelector("#ma-bs-25d-fallback");
      if (fb) {
        fb.addEventListener("click", () => {
          const im = fb.querySelector("img");
          if (im) {
            im.style.transform = "scale(1.08)";
            setTimeout(() => { im.style.transform = "scale(1)"; }, 220);
          }
          if (this.onTapCallback) this.onTapCallback();
        });
      }
    },

    _buildLighting(THREE) {
      const amb = new THREE.AmbientLight(0x382848, 0.95);
      const hemi = new THREE.HemisphereLight(0xfde68a, 0x1e1b4b, 0.55);

      // Dynamic volcanic hearth fire light from below-right
      const fireLight = new THREE.PointLight(0xff6b1a, 4.2, 12, 1.6);
      fireLight.position.set(1.3, 1.1, 1.6);

      // Cool arcane rim light from top-left for dramatic 3D metallic edge contrast
      const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.45);
      rimLight.position.set(-2.8, 3.6, -2.0);

      // Warm golden key light on Blacksmith face & chest
      const keyLight = new THREE.PointLight(0xfbbf24, 2.1, 10, 1.4);
      keyLight.position.set(-0.9, 2.4, 2.8);

      // Anvil impact flash light (spikes on hammer strike!)
      const sparkLight = new THREE.PointLight(0xfffbeb, 0, 8, 1.5);
      sparkLight.position.set(0.05, 0.92, 0.72);

      this.scene.add(amb, hemi, fireLight, rimLight, keyLight, sparkLight);
      this.lights = { fireLight, keyLight, sparkLight };
    },

    _buildForgeEnvironment(THREE) {
      const envGroup = new THREE.Group();

      // Basalt volcanic floor disc
      const floorGeo = new THREE.CylinderGeometry(3.4, 3.6, 0.2, 32);
      const floorMat = new THREE.MeshStandardMaterial({ color: 0x11131d, roughness: 0.85, metalness: 0.25 });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.y = -0.1;
      envGroup.add(floor);

      // Glowing arcane rune ring beneath the anvil
      const ringGeo = new THREE.RingGeometry(1.18, 1.32, 48);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.55 });
      const runeRing = new THREE.Mesh(ringGeo, ringMat);
      runeRing.rotation.x = -Math.PI / 2;
      runeRing.position.y = 0.015;
      envGroup.add(runeRing);

      // Volcanic Stone Furnace Arch behind the Blacksmith
      const archGeo = new THREE.TorusGeometry(1.75, 0.28, 12, 28, Math.PI);
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1e2230, roughness: 0.9, metalness: 0.2 });
      const arch = new THREE.Mesh(archGeo, stoneMat);
      arch.position.set(0, 0.45, -1.35);
      envGroup.add(arch);

      // Molten furnace glow core
      const coreGeo = new THREE.CircleGeometry(1.45, 24, 0, Math.PI);
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0.52 });
      const furnaceCore = new THREE.Mesh(coreGeo, coreMat);
      furnaceCore.position.set(0, 0.45, -1.42);
      envGroup.add(furnaceCore);

      // 3D Iconic Steel Anvil in front of the Blacksmith
      const anvilGroup = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.88 });
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.9, emissive: 0x78350f, emissiveIntensity: 0.35 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.56), steelMat);
      base.position.y = 0.11;
      const waist = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.38), steelMat);
      waist.position.y = 0.38;
      const topBlock = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.52), steelMat);
      topBlock.position.y = 0.66;
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.58, 12), steelMat);
      horn.rotation.z = Math.PI / 2;
      horn.position.set(-0.78, 0.67, 0);
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.46), goldTrimMat);
      heel.position.set(0.62, 0.67, 0);

      // Glowing molten billet/blade resting on top of the anvil
      const bladeMat = new THREE.MeshStandardMaterial({
        color: 0xffedd5,
        emissive: 0xff5500,
        emissiveIntensity: 1.6,
        roughness: 0.2,
        metalness: 0.7
      });
      const moltenBlade = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.045, 0.14), bladeMat);
      moltenBlade.position.set(0.02, 0.805, 0);
      moltenBlade.rotation.y = 0.12;

      anvilGroup.add(base, waist, topBlock, horn, heel, moltenBlade);
      anvilGroup.position.set(0, 0, 0.74);
      envGroup.add(anvilGroup);

      this.scene.add(envGroup);
      this.parts.envGroup = envGroup;
      this.parts.runeRing = runeRing;
      this.parts.furnaceCore = furnaceCore;
      this.parts.moltenBlade = moltenBlade;
      this.parts.anvilGroup = anvilGroup;
    },

    _buildProceduralBlacksmith(THREE) {
      const hero = new THREE.Group();
      hero.position.set(0, 0, -0.22);

      const darkArmor = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.85 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.92, emissive: 0x92400e, emissiveIntensity: 0.28 });
      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78, metalness: 0.15 });
      const beardMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82, metalness: 0.1 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6a17a, roughness: 0.65, metalness: 0.05 });
      const emberEyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const coreGlowMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xff5500, emissiveIntensity: 1.8, roughness: 0.2, metalness: 0.5 });

      // Lower Leather Forge Apron & Boots
      const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.92, 14), leatherMat);
      apron.position.y = 0.46;
      hero.add(apron);

      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.14, 16), goldMat);
      belt.position.y = 0.92;
      hero.add(belt);

      // Articulated Upper Body (breathes & leans with speech/strikes)
      const torsoGroup = new THREE.Group();
      torsoGroup.position.set(0, 0.95, 0);

      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.44, 0.82, 12), darkArmor);
      chest.position.y = 0.41;
      torsoGroup.add(chest);

      // Glowing Magma Emblem on chestplate
      const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), coreGlowMat);
      chestCore.position.set(0, 0.48, 0.48);
      chestCore.scale.set(1, 1.25, 0.5);
      torsoGroup.add(chestCore);

      // Heavy Layered Pauldrons (Shoulders)
      [-1, 1].forEach((side) => {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), darkArmor);
        pauldron.position.set(side * 0.66, 0.72, 0);
        pauldron.rotation.z = -side * 0.35;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.045, 8, 18), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(side * 0.66, 0.64, 0);
        torsoGroup.add(pauldron, rim);
      });

      // Articulated Head + Horned Forge Helm + Glowing Eyes + Audio-Reactive Beard/Jaw!
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.96, 0.04);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 16), skinMat);
      head.position.y = 0.16;
      headGroup.add(head);

      // Forged Crown/Helm
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.315, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), darkArmor);
      helm.position.y = 0.20;
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.04, 8, 20), goldMat);
      brow.rotation.x = Math.PI / 2;
      brow.position.y = 0.22;
      headGroup.add(helm, brow);

      // Twin Curved Gold Helm Horns
      [-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.34, 10), goldMat);
        horn.position.set(side * 0.31, 0.42, -0.02);
        horn.rotation.z = -side * 0.52;
        headGroup.add(horn);
      });

      // Glowing Veteran Eyes
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.036, 0.04), emberEyeMat);
      eyeL.position.set(-0.10, 0.17, 0.27);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.10;
      headGroup.add(eyeL, eyeR);

      // Articulated Jaw / Braided Silver Beard (moves in sync with Gemini Voice Amplitude!)
      const jawGroup = new THREE.Group();
      jawGroup.position.set(0, 0.04, 0.20);
      const beardMain = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 8), beardMat);
      beardMain.rotation.x = Math.PI;
      beardMain.position.set(0, -0.16, 0.05);
      const beardRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 14), goldMat);
      beardRing.rotation.x = Math.PI / 2;
      beardRing.position.set(0, -0.24, 0.06);
      jawGroup.add(beardMain, beardRing);
      headGroup.add(jawGroup);

      torsoGroup.add(headGroup);

      // Articulated Right Arm + 3D Rune-Etched Legendary Molten Hammer!
      const rightArmPivot = new THREE.Group();
      rightArmPivot.position.set(0.68, 0.66, 0.08);

      const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.58, 10), skinMat);
      rUpper.position.set(0, -0.25, 0.10);
      rUpper.rotation.x = -0.35;
      const rGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.36, 10), darkArmor);
      rGauntlet.position.set(-0.06, -0.52, 0.34);
      rGauntlet.rotation.x = -1.15;
      rightArmPivot.add(rUpper, rGauntlet);

      // Legendary War-Hammer
      const hammerGroup = new THREE.Group();
      hammerGroup.position.set(-0.10, -0.58, 0.54);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 1.08, 10), leatherMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.25;
      const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.58), darkArmor);
      hammerHead.position.set(0, 0.04, 0.72);
      const hammerGlowL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.14), coreGlowMat);
      hammerGlowL.position.set(0, 0.04, 0.72);
      const hammerCap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.08), goldMat);
      hammerCap.position.set(0, 0.04, 1.0);
      hammerGroup.add(handle, hammerHead, hammerGlowL, hammerCap);
      rightArmPivot.add(hammerGroup);

      torsoGroup.add(rightArmPivot);

      // Articulated Left Arm (holds forge tongs / steadies the glowing blade)
      const leftArmPivot = new THREE.Group();
      leftArmPivot.position.set(-0.68, 0.66, 0.08);
      const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.56, 10), skinMat);
      lUpper.position.set(0, -0.24, 0.12);
      lUpper.rotation.x = -0.45;
      const lGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.36, 10), darkArmor);
      lGauntlet.position.set(0.12, -0.46, 0.38);
      lGauntlet.rotation.x = -1.1;
      lGauntlet.rotation.z = 0.3;
      leftArmPivot.add(lUpper, lGauntlet);
      torsoGroup.add(leftArmPivot);

      hero.add(torsoGroup);
      this.scene.add(hero);

      this.parts.hero = hero;
      this.parts.torsoGroup = torsoGroup;
      this.parts.headGroup = headGroup;
      this.parts.jawGroup = jawGroup;
      this.parts.rightArmPivot = rightArmPivot;
      this.parts.leftArmPivot = leftArmPivot;
      this.parts.chestCore = chestCore;
      this.parts.eyeL = eyeL;
      this.parts.eyeR = eyeR;
    },

    _buildEmbersAndSparks(THREE) {
      // 70 Rising Volcanic Embers
      const count = 70;
      const pos = new Float32Array(count * 3);
      const speeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 4.4;
        pos[i * 3 + 1] = Math.random() * 3.4;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
        speeds[i] = 0.35 + Math.random() * 0.85;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color: 0xfb923c, size: 0.065, transparent: true, opacity: 0.88 });
      const embers = new THREE.Points(geo, mat);
      embers.userData = { speeds };
      this.scene.add(embers);
      this.embers = embers;

      // 3D Physics Sparks Pool (triggered on anvil hammer strikes!)
      this.sparks = [];
      this.sparkPool = [];
      const spGeo = new THREE.OctahedronGeometry(0.036, 0);
      for (let i = 0; i < 42; i++) {
        const spMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfef08a : 0xf97316, transparent: true, opacity: 1 });
        const m = new THREE.Mesh(spGeo, spMat);
        m.visible = false;
        this.scene.add(m);
        this.sparkPool.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.65 });
      }
    },

    _tryLoadOptionalGlb(THREE) {
      // Auto-detect custom rigged 3D GLB character model if user uploads assets/forge/blacksmith_3d.glb!
      fetch("assets/forge/blacksmith_3d.glb", { method: "HEAD" }).then((r) => {
        if (!r.ok) return;
        const loadGlb = () => {
          if (!THREE.GLTFLoader) return;
          const loader = new THREE.GLTFLoader();
          loader.load("assets/forge/blacksmith_3d.glb", (gltf) => {
            if (!this.scene || !gltf || !gltf.scene) return;
            if (this.parts.hero) this.parts.hero.visible = false;
            const model = gltf.scene;
            model.position.set(0, 0, -0.2);
            model.scale.setScalar(1.15);
            this.scene.add(model);
            this.parts.customGlb = model;
            if (gltf.animations && gltf.animations.length) {
              this.glbMixer = new THREE.AnimationMixer(model);
              this.glbMixer.clipAction(gltf.animations[0]).play();
            }
          });
        };
        if (THREE.GLTFLoader) {
          loadGlb();
        } else {
          const s = document.createElement("script");
          s.src = GLTF_CDN;
          s.async = true;
          s.onload = loadGlb;
          document.head.appendChild(s);
        }
      }).catch(() => {});
    },

    _bindInteractions(canvas) {
      const onDown = (clientX) => {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragStartX = clientX;
        canvas.style.cursor = "grabbing";
      };
      const onMove = (clientX) => {
        if (!this.isDragging) return;
        const dx = clientX - this.dragStartX;
        if (Math.abs(dx) > 5) this.dragMoved = true;
        this.dragStartX = clientX;
        this.targetYaw = Math.max(-0.95, Math.min(0.95, this.targetYaw + dx * 0.0085));
      };
      const onUp = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        canvas.style.cursor = "grab";
        if (!this.dragMoved) {
          this.triggerHammerStrike();
          if (this.onTapCallback) this.onTapCallback();
        }
      };

      this._onPointerDown = (e) => onDown(e.clientX);
      this._onPointerMove = (e) => onMove(e.clientX);
      this._onPointerUp = onUp;
      this._boundCanvas = canvas;
      canvas.addEventListener("pointerdown", this._onPointerDown);
      window.addEventListener("pointermove", this._onPointerMove);
      window.addEventListener("pointerup", this._onPointerUp);
    },

    setMood(nextMood = "idle") {
      this.mood = nextMood;
      this.moodTimer = 3.0;
      if (nextMood === "hammer") {
        this.triggerHammerStrike();
      }
    },

    triggerHammerStrike() {
      this.hammerAnimT = 1.0;
      if (global.MoaathForgeVfxSfx && typeof global.MoaathForgeVfxSfx.playAnvilHit === "function") {
        global.MoaathForgeVfxSfx.playAnvilHit();
      }
      setTimeout(() => {
        if (!this.active) return;
        this._spawnSparks(28);
        if (this.lights.sparkLight) this.lights.sparkLight.intensity = 9.0;
      }, 170);
    },

    _spawnSparks(count = 24) {
      let spawned = 0;
      for (const sp of this.sparkPool) {
        if (sp.life > 0) continue;
        sp.life = 0.45 + Math.random() * 0.45;
        sp.maxLife = sp.life;
        sp.mesh.position.set(0.02 + (Math.random() - 0.5) * 0.25, 0.84, 0.72 + (Math.random() - 0.5) * 0.18);
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 2.4;
        sp.vx = Math.cos(angle) * speed;
        sp.vy = 1.9 + Math.random() * 2.5;
        sp.vz = Math.sin(angle) * speed;
        sp.mesh.visible = true;
        sp.mesh.material.opacity = 1;
        spawned++;
        if (spawned >= count) break;
      }
    },

    _loop() {
      if (!this.active || !this.renderer || !this.scene || !this.camera) return;
      this.rafId = requestAnimationFrame(() => this._loop());

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.008, (now - this.clockLast) / 1000));
      this.clockLast = now;
      this.elapsed += dt;

      // Auto-pause if host removed from DOM or hidden
      if (!this.hostEl || !this.hostEl.isConnected || this.hostEl.offsetParent === null) {
        return;
      }

      const amp = (global.MoaathBlacksmithVoice && typeof global.MoaathBlacksmithVoice.getAmplitude === "function")
        ? global.MoaathBlacksmithVoice.getAmplitude()
        : 0;
      const isTalking = amp > 0.04 || this.mood === "talking";

      // Smooth 3D orbit rotation
      this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 8);
      if (!this.isDragging) {
        this.targetYaw *= Math.exp(-0.55 * dt);
      }

      if (this.parts.hero) {
        this.parts.hero.rotation.y = this.yaw;
      }
      if (this.parts.customGlb) {
        this.parts.customGlb.rotation.y = this.yaw;
      }
      if (this.glbMixer) {
        this.glbMixer.update(dt);
      }

      // Animate Articulated Procedural 3D Blacksmith
      const t = this.elapsed;
      if (this.parts.torsoGroup) {
        const breath = Math.sin(t * 2.4) * 0.022;
        const talkBounce = isTalking ? amp * 0.045 : 0;
        this.parts.torsoGroup.position.y = 0.95 + breath + talkBounce;
        this.parts.torsoGroup.rotation.x = this.mood === "stern" ? 0.08 : (Math.sin(t * 1.2) * 0.03);
      }

      if (this.parts.headGroup) {
        const talkNod = isTalking ? Math.sin(t * 16) * (0.04 + amp * 0.12) : Math.sin(t * 1.5) * 0.03;
        const lookTurn = Math.sin(t * 0.7) * 0.14 - this.yaw * 0.35;
        this.parts.headGroup.rotation.x = talkNod;
        this.parts.headGroup.rotation.y = lookTurn;
      }

      // Real-time Audio-Reactive Jaw & Beard Lip-Sync!
      if (this.parts.jawGroup) {
        const jawOpen = isTalking ? (0.06 + amp * 0.28) : 0;
        this.parts.jawGroup.rotation.x = jawOpen;
        this.parts.jawGroup.position.y = 0.04 - jawOpen * 0.18;
      }

      // Right Arm & Hammer Strike / Celebrate / Idle Animation
      if (this.parts.rightArmPivot) {
        if (this.hammerAnimT > 0) {
          this.hammerAnimT = Math.max(0, this.hammerAnimT - dt * 1.9);
          const p = 1 - this.hammerAnimT;
          let angle = 0;
          if (p < 0.35) angle = -(p / 0.35) * 1.45; // wind-up back
          else if (p < 0.55) angle = -1.45 + ((p - 0.35) / 0.20) * 1.95; // smash down onto anvil!
          else angle = 0.50 * (1 - (p - 0.55) / 0.45); // return smoothly
          this.parts.rightArmPivot.rotation.x = angle;
        } else if (this.mood === "celebrate") {
          this.parts.rightArmPivot.rotation.x = -1.25 + Math.sin(t * 8) * 0.16;
        } else {
          this.parts.rightArmPivot.rotation.x = -0.18 + Math.sin(t * 2.1) * 0.08 + (isTalking ? -amp * 0.25 : 0);
        }
      }

      if (this.parts.leftArmPivot) {
        this.parts.leftArmPivot.rotation.x = -0.1 + Math.sin(t * 2.1 + 1.2) * 0.05 + (isTalking ? -amp * 0.18 : 0);
      }

      // Dynamic Forge Lighting & Rune Ring Rotation
      if (this.parts.runeRing) {
        this.parts.runeRing.rotation.z = t * 0.42;
        this.parts.runeRing.material.opacity = 0.45 + Math.sin(t * 3.5) * 0.15 + amp * 0.35;
      }
      if (this.parts.chestCore) {
        this.parts.chestCore.material.emissiveIntensity = 1.4 + Math.sin(t * 4) * 0.35 + amp * 1.5;
      }
      if (this.lights.fireLight) {
        this.lights.fireLight.intensity = 3.8 + Math.sin(t * 11) * 0.65 + Math.cos(t * 17) * 0.35;
        this.lights.fireLight.color.setHex(this.mood === "stern" ? 0xef4444 : 0xff6b1a);
      }
      if (this.lights.sparkLight && this.lights.sparkLight.intensity > 0.05) {
        this.lights.sparkLight.intensity *= Math.exp(-8 * dt);
      }

      // Floating Volcanic Embers
      if (this.embers) {
        const pos = this.embers.geometry.attributes.position.array;
        const speeds = this.embers.userData.speeds;
        for (let i = 0; i < speeds.length; i++) {
          pos[i * 3 + 1] += speeds[i] * dt;
          pos[i * 3] += Math.sin(t * 2 + i) * 0.004;
          if (pos[i * 3 + 1] > 3.4) {
            pos[i * 3 + 1] = 0.05;
            pos[i * 3] = (Math.random() - 0.5) * 4.2;
          }
        }
        this.embers.geometry.attributes.position.needsUpdate = true;
      }

      // Explosive 3D Anvil Sparks Physics
      for (const sp of this.sparkPool) {
        if (sp.life <= 0) continue;
        sp.life -= dt;
        if (sp.life <= 0) {
          sp.mesh.visible = false;
          continue;
        }
        sp.vy -= 7.8 * dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y = Math.max(0.04, sp.mesh.position.y + sp.vy * dt);
        sp.mesh.position.z += sp.vz * dt;
        sp.mesh.material.opacity = Math.max(0, sp.life / sp.maxLife);
      }

      this.renderer.render(this.scene, this.camera);
    },

    destroy() {
      this.active = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this._boundCanvas && this._onPointerDown) {
        try { this._boundCanvas.removeEventListener("pointerdown", this._onPointerDown); } catch (_) {}
      }
      if (this._onPointerMove) {
        try { window.removeEventListener("pointermove", this._onPointerMove); } catch (_) {}
      }
      if (this._onPointerUp) {
        try { window.removeEventListener("pointerup", this._onPointerUp); } catch (_) {}
      }
      this._boundCanvas = null;
      this._onPointerDown = null;
      this._onPointerMove = null;
      this._onPointerUp = null;

      if (this.renderer) {
        try {
          const dom = this.renderer.domElement;
          this.renderer.renderLists && this.renderer.renderLists.dispose && this.renderer.renderLists.dispose();
          this.renderer.dispose();
          if (typeof this.renderer.forceContextLoss === "function") {
            this.renderer.forceContextLoss();
          }
          if (dom && dom.parentNode) dom.parentNode.removeChild(dom);
        } catch (_) {}
        this.renderer = null;
      }
      this.scene = null;
      this.camera = null;
      this.parts = {};
      this.glbMixer = null;
      this.hostEl = null;
    }
  };

  global.MoaathBlacksmith3D = Blacksmith3DStage;
})(typeof window !== "undefined" ? window : globalThis);
