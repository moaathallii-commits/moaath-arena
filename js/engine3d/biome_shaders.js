/**
 * Infinite Evolution -- Live Biome Shaders, 3D Atmospheric Weather & Volumetric
 * Light Shafts (v3.2.0 #320 - Visual Overhaul Phase 2)
 */
import { THREE, getGfxPreset } from './three_bridge.js';

const OCEAN_VERT = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OCEAN_FRAG = `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFoamColor;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vec2 p = vec2(vWorldPos.x * 0.14, (vWorldPos.z - uScroll) * 0.12);
    float w1 = sin(p.x * 2.4 + p.y * 1.9 + uTime * 2.1);
    float w2 = cos(p.x * 3.7 - p.y * 2.6 - uTime * 1.6);
    float w3 = sin((p.x + p.y) * 5.2 + uTime * 3.1) * 0.35;
    float wave = (w1 + w2) * 0.5 + w3;
    float crest = smoothstep(0.55, 1.15, wave);
    vec3 col = mix(uDeepColor, uShallowColor, clamp(wave * 0.35 + 0.5, 0.0, 1.0));
    col += vec3(0.45, 0.72, 0.92) * crest * 0.42;
    float edgeDist = abs(abs(vWorldPos.x) - 6.8);
    float foamBand = smoothstep(2.6, 0.0, edgeDist) * (0.45 + 0.55 * sin(p.y * 4.5 + uTime * 3.4));
    col = mix(col, uFoamColor, clamp(foamBand * 0.65, 0.0, 0.75));
    float distFade = smoothstep(145.0, 18.0, -vWorldPos.z);
    col *= mix(0.45, 0.92, distFade);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const MAGMA_FRAG = `
  uniform float uTime;
  uniform float uScroll;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vec2 p = vec2(vWorldPos.x * 0.16, (vWorldPos.z - uScroll) * 0.14);
    float n1 = sin(p.x * 2.6 + sin(p.y * 1.8 + uTime * 0.7));
    float n2 = cos(p.y * 2.9 - cos(p.x * 2.1 - uTime * 0.5));
    float vein = 1.0 - abs(n1 + n2) * 0.5;
    float crack = smoothstep(0.68, 0.96, vein);
    float pulse = 0.78 + 0.22 * sin(uTime * 2.8 + p.x + p.y);
    vec3 crust = vec3(0.09, 0.04, 0.04);
    vec3 lavaHot = vec3(1.45, 0.46, 0.08) * pulse;
    vec3 lavaCore = vec3(1.85, 0.92, 0.22) * pulse;
    vec3 col = mix(crust, lavaHot, crack);
    col = mix(col, lavaCore, smoothstep(0.88, 0.98, vein));
    float distFade = smoothstep(140.0, 14.0, -vWorldPos.z);
    col *= mix(0.42, 0.95, distFade);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const RIFT_FRAG = `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uPrimary;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vec2 p = vec2(vWorldPos.x * 0.18, (vWorldPos.z - uScroll) * 0.16);
    float gx = abs(fract(p.x * 0.85) - 0.5);
    float gz = abs(fract(p.y * 0.85) - 0.5);
    float grid = smoothstep(0.46, 0.495, max(gx, gz));
    float aura = 0.5 + 0.5 * sin(p.x * 1.5 + p.y * 1.2 - uTime * 1.8);
    vec3 bg = vec3(0.03, 0.02, 0.09) + uPrimary * (0.14 * aura);
    vec3 col = bg + uAccent * (grid * (0.55 + 0.45 * sin(uTime * 2.4 + p.y)));
    float distFade = smoothstep(145.0, 16.0, -vWorldPos.z);
    col *= mix(0.38, 0.88, distFade);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export class BiomeAtmosphere3D {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.time = 0;
    this.scroll = 0;
    this.activeShaderMat = null;
    this.weatherMode = 'none';
    this.shaftsActive = false;

    this._initShaders();
    this._initWeatherPool();
    this._initLightShafts();
  }

  _initShaders() {
    this.oceanMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uDeepColor: { value: new THREE.Color(0x052e4a) },
        uShallowColor: { value: new THREE.Color(0x0b567e) },
        uFoamColor: { value: new THREE.Color(0xdbeafe) }
      },
      vertexShader: OCEAN_VERT,
      fragmentShader: OCEAN_FRAG
    });

    this.magmaMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 }
      },
      vertexShader: OCEAN_VERT,
      fragmentShader: MAGMA_FRAG
    });

    this.riftMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPrimary: { value: new THREE.Color(0x3b0764) },
        uAccent: { value: new THREE.Color(0x38bdf8) }
      },
      vertexShader: OCEAN_VERT,
      fragmentShader: RIFT_FRAG
    });
  }

  _initWeatherPool() {
    // v6.0.1: Soft radial circular CanvasTexture -> ZERO hard white WebGL squares on startup or sky!
    // Reduced count (240 -> 72) & kept cleanly on the outer roadside flanks so combat lanes stay 100% crisp!
    const count = 72;
    this.weatherCount = count;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const side = (i % 2 === 0 ? -1 : 1);
      pos[i * 3] = side * (7.2 + Math.random() * 10.5);
      pos[i * 3 + 1] = 2.4 + Math.random() * 11.5;
      pos[i * 3 + 2] = 6 - Math.random() * 82;
    }
    this.weatherGeo = new THREE.BufferGeometry();
    this.weatherGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    let softDotTex = null;
    try {
      const cv = document.createElement('canvas');
      cv.width = 64; cv.height = 64;
      const gx = cv.getContext('2d');
      const gr = gx.createRadialGradient(32, 32, 2, 32, 32, 28);
      gr.addColorStop(0.0, 'rgba(255,255,255,0.95)');
      gr.addColorStop(0.42, 'rgba(255,255,255,0.48)');
      gr.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      gx.fillStyle = gr;
      gx.fillRect(0, 0, 64, 64);
      softDotTex = new THREE.CanvasTexture(cv);
    } catch (_) {}
    this.weatherMat = new THREE.PointsMaterial({
      map: softDotTex,
      color: 0xe0f2fe,
      size: 0.16,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.weatherPoints = new THREE.Points(this.weatherGeo, this.weatherMat);
    this.weatherPoints.visible = false;
    this.group.add(this.weatherPoints);
  }

  _initLightShafts() {
    this.shaftGroup = new THREE.Group();
    const shaftGeo = new THREE.PlaneGeometry(3.4, 24);
    this.shaftMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.shaftMeshes = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(shaftGeo, this.shaftMat);
      const side = i % 2 === 0 ? -1 : 1;
      m.position.set(side * 4.4, 8.2, -12 - i * 24);
      m.rotation.z = side * 0.36;
      m.rotation.y = side * 0.28;
      this.shaftGroup.add(m);
      this.shaftMeshes.push(m);
    }
    this.shaftGroup.visible = false;
    this.group.add(this.shaftGroup);
  }

  getFlankMaterialForBiome(sceneryType, chapterNum = 1) {
    const q = getGfxPreset();
    if (q?.id === 'medium') return null;
    if (sceneryType === 'bridge' || sceneryType === 'dam') {
      this.activeShaderMat = this.oceanMat;
      return this.oceanMat;
    }
    if (sceneryType === 'volcanic' || chapterNum === 19) {
      this.activeShaderMat = this.magmaMat;
      return this.magmaMat;
    }
    if (sceneryType === 'orbital' || chapterNum >= 16) {
      const isGold = chapterNum === 24 || chapterNum === 25 || chapterNum === 14;
      this.riftMat.uniforms.uPrimary.value.setHex(chapterNum === 22 ? 0x7f1d1d : 0x3b0764);
      this.riftMat.uniforms.uAccent.value.setHex(isGold ? 0xfacc15 : (chapterNum === 21 ? 0xe879f9 : 0x38bdf8));
      this.activeShaderMat = this.riftMat;
      return this.riftMat;
    }
    this.activeShaderMat = null;
    return null;
  }

  configureBiome(sceneryType, chapterNum = 1, railAccent = 0x38bdf8) {
    const q = getGfxPreset();
    const scale = q?.particleScale ?? 1.0;
    const activeCount = Math.max(18, Math.min(this.weatherCount, Math.round(this.weatherCount * (q?.id === 'medium' ? 0.35 : 0.72 * scale))));
    this.weatherGeo.setDrawRange(0, activeCount);

    let mode = 'dust';
    let color = 0xfde68a;
    let size = 0.14;
    let opacity = 0.20;

    if (sceneryType === 'jungle' || sceneryType === 'neon_city' || sceneryType === 'bridge' || sceneryType === 'dam' || chapterNum === 24) {
      mode = 'rain';
      color = sceneryType === 'neon_city' ? 0x7dd3fc : 0xcffafe;
      size = 0.15;
      opacity = 0.28;
    } else if (sceneryType === 'arctic') {
      mode = 'snow';
      color = 0xf0f9ff;
      size = 0.30;
      opacity = 0.72;
    } else if (sceneryType === 'volcanic' || sceneryType === 'ruins' || chapterNum === 15 || chapterNum === 19) {
      mode = 'embers';
      color = 0xfb923c;
      size = 0.32;
      opacity = 0.78;
    } else if (sceneryType === 'orbital' || sceneryType === 'reactor' || chapterNum >= 14) {
      mode = 'stars';
      color = railAccent || 0x38bdf8;
      size = 0.26;
      opacity = 0.62;
    }

    this.weatherMode = mode;
    this.weatherMat.color.setHex(color);
    this.weatherMat.size = size;
    this.weatherMat.opacity = opacity;
    this.weatherPoints.visible = true;

    const showShafts = q?.id !== 'medium' && (
      sceneryType === 'tunnel' || sceneryType === 'reactor' || sceneryType === 'sky_bridge' || chapterNum === 22
    );
    this.shaftsActive = showShafts;
    this.shaftGroup.visible = showShafts;
    if (showShafts) {
      this.shaftMat.color.setHex(sceneryType === 'reactor' ? 0x4ade80 : (chapterNum === 22 ? 0xf87171 : 0xfef08a));
      this.shaftMat.opacity = sceneryType === 'tunnel' ? 0.11 : 0.08;
    }
  }

  update(dt, worldSpeed) {
    this.time += dt;
    this.scroll += worldSpeed * dt;

    if (this.activeShaderMat) {
      this.activeShaderMat.uniforms.uTime.value = this.time;
      this.activeShaderMat.uniforms.uScroll.value = this.scroll;
    }

    if (this.weatherPoints.visible) {
      const posAttr = this.weatherGeo.attributes.position;
      const arr = posAttr.array;
      const n = this.weatherGeo.drawRange.count || this.weatherCount;
      const m = this.weatherMode;

      for (let i = 0; i < n; i++) {
        const idx = i * 3;
        let x = arr[idx];
        let y = arr[idx + 1];
        let z = arr[idx + 2];

        if (m === 'rain') {
          x -= 3.2 * dt;
          y -= 26.0 * dt;
          z += (worldSpeed * 0.72) * dt;
          if (y < 0.2 || z > 18) {
            x = (Math.random() - 0.5) * 22;
            y = 11.5 + Math.random() * 5.0;
            z = -78 + Math.random() * 90;
          }
        } else if (m === 'snow') {
          x += Math.sin(this.time * 1.8 + i) * 1.6 * dt;
          y -= 3.8 * dt;
          z += (worldSpeed * 0.55) * dt;
          if (y < 0.2 || z > 18) {
            x = (Math.random() - 0.5) * 24;
            y = 12.0 + Math.random() * 4.0;
            z = -76 + Math.random() * 88;
          }
        } else if (m === 'embers') {
          x += Math.sin(this.time * 2.4 + i * 0.7) * 1.9 * dt;
          y += 2.8 * dt;
          z += (worldSpeed * 0.52) * dt;
          if (y > 14.5 || z > 18) {
            x = (Math.random() - 0.5) * 22;
            y = 0.2 + Math.random() * 1.6;
            z = -76 + Math.random() * 88;
          }
        } else if (m === 'stars') {
          z += (worldSpeed * 1.15) * dt;
          if (z > 18) {
            x = (Math.random() - 0.5) * 30;
            y = 1.8 + Math.random() * 13.0;
            z = -84 - Math.random() * 18;
          }
        } else {
          x += 1.4 * dt;
          z += (worldSpeed * 0.45) * dt;
          if (z > 18 || x > 14) {
            x = (Math.random() - 0.5) * 22;
            y = 0.5 + Math.random() * 7.5;
            z = -76 + Math.random() * 88;
          }
        }

        arr[idx] = x;
        arr[idx + 1] = y;
        arr[idx + 2] = z;
      }
      posAttr.needsUpdate = true;
    }

    if (this.shaftsActive) {
      const dz = worldSpeed * dt;
      for (const sh of this.shaftMeshes) {
        sh.position.z += dz;
        if (sh.position.z > 22) sh.position.z -= 144;
      }
    }
  }
}
