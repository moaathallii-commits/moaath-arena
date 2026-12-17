/**
 * Infinite Evolution -- AAA Post-Processing Pipeline (v3.1.0 #310 - Visual Overhaul Phase 1)
 * - HDR WebGLRenderTarget (HalfFloatType) + Selective UnrealBloomPass (threshold > 1.05)
 *   so ONLY lasers, turbo jets, magma & glowing cores bloom while chassis & HUD stay razor sharp.
 * - Custom Cinematic Vignette + 120ms Chromatic Aberration Burst on big explosions / boss kills.
 * - ACESFilmic OutputPass for studio color range.
 * - Automatically bypassed on Medium quality (zero overhead on budget phones) or WebGL1 fallback.
 */
import { THREE } from './three_bridge.js';

const VignetteChromaticShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.32 },
    uChromatic: { value: 0.0 },
    uTint: { value: new THREE.Color(1, 1, 1) }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uChromatic;
    uniform vec3 uTint;
    varying vec2 vUv;
    void main() {
      vec2 dir = vUv - vec2(0.5);
      float dist = length(dir);
      vec2 shift = dir * uChromatic;
      float r = texture2D(tDiffuse, clamp(vUv + shift, 0.0, 1.0)).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, clamp(vUv - shift, 0.0, 1.0)).b;
      float a = texture2D(tDiffuse, vUv).a;
      vec3 col = vec3(r, g, b) * uTint;
      float vig = smoothstep(0.95, 0.28, dist);
      col *= mix(1.0 - uVignette, 1.0, vig);
      gl_FragColor = vec4(col, a);
    }
  `
};

const BIOME_TINTS = {
  desert:   0xfff8ee,
  ocean:    0xf2faff,
  neon:     0xf6f2ff,
  volcanic: 0xfff3eb,
  arctic:   0xf0f8ff,
  jungle:   0xf2fff8,
  reactor:  0xf2fff5,
  space:    0xf7f3ff
};

export class PostFxPipeline {
  constructor(renderer, scene, camera, qualityPreset) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.quality = qualityPreset || { id: 'high', bloom: true };
    this.enabled = Boolean(this.quality.bloom);
    this.ready = false;
    this.failed = false;
    this.composer = null;
    this.bloomPass = null;
    this.gradePass = null;
    this.chromaTimer = 0;
    this.chromaMaxSec = 0.12;
    this.chromaPeak = 0.0;
    this.width = 390;
    this.height = 760;
    this.dpr = 1;

    if (this.enabled) {
      this._initAsync();
    }
  }

  async _initAsync() {
    if (this.ready || this.failed) return;
    try {
      const isWebGL2 = Boolean(this.renderer?.capabilities?.isWebGL2);
      if (!isWebGL2) { this.failed = true; return; }
      const [
        { EffectComposer },
        { RenderPass },
        { UnrealBloomPass },
        { ShaderPass },
        { OutputPass }
      ] = await Promise.all([
        import('../../vendor/three/postprocessing/EffectComposer.js'),
        import('../../vendor/three/postprocessing/RenderPass.js'),
        import('../../vendor/three/postprocessing/UnrealBloomPass.js'),
        import('../../vendor/three/postprocessing/ShaderPass.js'),
        import('../../vendor/three/postprocessing/OutputPass.js')
      ]);

      const rt = new THREE.WebGLRenderTarget(
        Math.max(2, Math.round(this.width * this.dpr)),
        Math.max(2, Math.round(this.height * this.dpr)),
        {
          type: THREE.HalfFloatType,
          samples: this.quality.id === 'ultra' ? 2 : 0
        }
      );

      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.setPixelRatio(this.dpr);
      this.composer.setSize(this.width, this.height);

      const renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(renderPass);

      const isUltra = this.quality.id === 'ultra';
      const bloomW = Math.max(64, Math.round(this.width * (isUltra ? 0.65 : 0.50)));
      const bloomH = Math.max(64, Math.round(this.height * (isUltra ? 0.65 : 0.50)));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(bloomW, bloomH),
        isUltra ? 0.44 : 0.34,
        isUltra ? 0.52 : 0.42,
        1.06
      );
      this.composer.addPass(this.bloomPass);

      this.gradePass = new ShaderPass(VignetteChromaticShader);
      this.gradePass.uniforms.uVignette.value = isUltra ? 0.34 : 0.28;
      this.composer.addPass(this.gradePass);

      const outputPass = new OutputPass();
      this.composer.addPass(outputPass);

      this.ready = true;
    } catch (err) {
      this.failed = true;
      console.warn('[PostFx] Falling back cleanly to direct WebGL render:', err?.message || err);
    }
  }

  setQuality(qualityPreset) {
    this.quality = qualityPreset || this.quality;
    this.enabled = Boolean(this.quality?.bloom);
    if (this.enabled && !this.ready && !this.failed) {
      this._initAsync();
    }
    if (this.bloomPass) {
      const isUltra = this.quality.id === 'ultra';
      this.bloomPass.strength = isUltra ? 0.44 : 0.34;
      this.bloomPass.radius = isUltra ? 0.52 : 0.42;
    }
  }

  setBiomeTint(biomeKey = 'desert') {
    if (!this.gradePass) return;
    const hex = BIOME_TINTS[biomeKey] || 0xffffff;
    this.gradePass.uniforms.uTint.value.setHex(hex);
  }

  setSize(w, h, dpr = 1) {
    this.width = Math.max(64, Math.round(w || 390));
    this.height = Math.max(64, Math.round(h || 760));
    this.dpr = Math.max(1, Number(dpr || 1));
    if (this.composer && this.ready) {
      this.composer.setPixelRatio(this.dpr);
      this.composer.setSize(this.width, this.height);
    }
    if (this.bloomPass && this.ready) {
      const scale = this.quality?.id === 'ultra' ? 0.65 : 0.50;
      this.bloomPass.resolution.set(
        Math.max(64, Math.round(this.width * scale)),
        Math.max(64, Math.round(this.height * scale))
      );
    }
  }

  triggerChromaticFlash(durationMs = 120, peak = 0.009) {
    this.chromaMaxSec = Math.max(0.06, durationMs / 1000);
    this.chromaTimer = Math.max(this.chromaTimer, this.chromaMaxSec);
    this.chromaPeak = Math.max(this.chromaPeak, peak);
  }

  isActive() {
    return Boolean(this.enabled && this.ready && !this.failed && this.composer);
  }

  render(dt = 0.016) {
    if (!this.isActive()) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    if (this.gradePass) {
      if (this.chromaTimer > 0) {
        this.chromaTimer = Math.max(0, this.chromaTimer - dt);
        const k = this.chromaTimer / Math.max(0.01, this.chromaMaxSec);
        this.gradePass.uniforms.uChromatic.value = this.chromaPeak * k;
        if (this.chromaTimer <= 0) this.chromaPeak = 0;
      } else {
        this.gradePass.uniforms.uChromatic.value = 0;
      }
    }
    this.composer.render(dt);
  }

  dispose() {
    try { this.composer?.dispose?.(); } catch {}
    this.composer = null;
    this.ready = false;
  }
}
