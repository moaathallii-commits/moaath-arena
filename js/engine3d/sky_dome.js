/**
 * Infinite Evolution -- Procedural Gradient Sky Dome & Atmospheric Horizon
 * (v3.6.0 #360 - Visual Upgrade Step 1 vs Sky Force)
 * - Renders a 3-stop atmospheric sky dome (Zenith -> Mid Sky -> Glowing Horizon)
 *   with a celestial Sun / Moon / Rift Core disc + Mie scatter halo + drifting
 *   soft horizon cloud strata or deep-space starfield.
 * - Zero runtime GPU allocations; 1 draw call; fog-exempt BackSide Sphere.
 */
import { THREE } from './three_bridge.js';

const SKY_VERT = `
  varying vec3 vLocalDir;
  void main() {
    vLocalDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = `
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uTime;
  uniform float uStars;
  uniform float uCloudAmt;
  varying vec3 vLocalDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 dir = normalize(vLocalDir);
    float h = clamp(dir.y * 1.15 + 0.08, 0.0, 1.0);

    // 3-stop atmospheric sky gradient
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.34, h));
    col = mix(col, uZenith, smoothstep(0.28, 0.88, h));

    // Soft horizon glow band
    float horBand = exp(-abs(dir.y - 0.03) * 11.0);
    col += uHorizon * horBand * 0.24;

    // Celestial Sun / Moon / Rift Core disc + atmospheric Mie halo
    vec3 sDir = normalize(uSunDir);
    float sunDot = max(0.0, dot(dir, sDir));
    float sunHalo = pow(sunDot, 14.0) * 0.42 + pow(sunDot, 96.0) * 0.65;
    float sunDisc = smoothstep(0.9965, 0.9988, sunDot);
    col += uSunColor * (sunHalo + sunDisc * 1.35);

    // Subtle drifting horizon cloud ribbons
    if (uCloudAmt > 0.01 && dir.y > -0.05 && dir.y < 0.62) {
      vec2 cuv = vec2(atan(dir.x, -dir.z) * 2.6 + uTime * 0.018, dir.y * 8.5);
      float c1 = sin(cuv.x * 2.3 + sin(cuv.y * 1.7)) * 0.5 + 0.5;
      float c2 = cos(cuv.x * 4.1 - cuv.y * 2.4 + uTime * 0.025) * 0.5 + 0.5;
      float cloud = smoothstep(0.56, 0.88, c1 * 0.6 + c2 * 0.4);
      float elevMask = smoothstep(-0.02, 0.14, dir.y) * smoothstep(0.56, 0.20, dir.y);
      col = mix(col, mix(uHorizon, uSunColor, 0.35), cloud * elevMask * uCloudAmt);
    }

    // Crisp twinkling stars for night / space / orbital chapters
    if (uStars > 0.01 && dir.y > 0.04) {
      vec2 suv = floor(vec2(atan(dir.x, -dir.z) * 42.0, dir.y * 58.0));
      float rnd = hash21(suv);
      if (rnd > 0.986) {
        float tw = 0.55 + 0.45 * sin(uTime * 3.2 + rnd * 120.0);
        col += mix(vec3(0.85, 0.92, 1.0), uSunColor, 0.35) * tw * uStars * smoothstep(0.04, 0.25, dir.y);
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SKY_PALETTES = {
  desert:     { zenith: 0x26150c, mid: 0x6b3a1e, horizon: 0xe69f56, sun: 0xfff3c4, dir: [0.36, 0.26, -0.89], stars: 0.0,  clouds: 0.26 },
  bridge:     { zenith: 0x09223d, mid: 0x165382, horizon: 0x7dd3fc, sun: 0xf0f9ff, dir: [0.32, 0.30, -0.90], stars: 0.0,  clouds: 0.34 },
  dam:        { zenith: 0x0b1f33, mid: 0x1d4b6e, horizon: 0x67b8de, sun: 0xe0f2fe, dir: [0.28, 0.28, -0.92], stars: 0.0,  clouds: 0.32 },
  neon_city:  { zenith: 0x050617, mid: 0x17103d, horizon: 0x3b1d6e, sun: 0x38bdf8, dir: [-0.26, 0.22, -0.94], stars: 0.65, clouds: 0.16 },
  volcanic:   { zenith: 0x140504, mid: 0x3b110b, horizon: 0xc2410c, sun: 0xfdba74, dir: [0.22, 0.20, -0.95], stars: 0.0,  clouds: 0.30 },
  arctic:     { zenith: 0x0d253d, mid: 0x22557a, horizon: 0xbae6fd, sun: 0xffffff, dir: [0.34, 0.24, -0.91], stars: 0.20, clouds: 0.32 },
  tunnel:     { zenith: 0x0c0f16, mid: 0x171c26, horizon: 0x333c4d, sun: 0xf59e0b, dir: [0.0,  0.18, -0.98], stars: 0.0,  clouds: 0.06 },
  runway:     { zenith: 0x121d2b, mid: 0x2a415c, horizon: 0x94a3b8, sun: 0xfef3c7, dir: [0.38, 0.28, -0.88], stars: 0.0,  clouds: 0.28 },
  jungle:     { zenith: 0x061d16, mid: 0x114534, horizon: 0x34d399, sun: 0xd1fae5, dir: [0.26, 0.27, -0.93], stars: 0.0,  clouds: 0.34 },
  ruins:      { zenith: 0x161212, mid: 0x362a26, horizon: 0x85533e, sun: 0xfde68a, dir: [0.30, 0.20, -0.93], stars: 0.15, clouds: 0.28 },
  reactor:    { zenith: 0x041418, mid: 0x0c343d, horizon: 0x22c55e, sun: 0x86efac, dir: [-0.24, 0.24, -0.94], stars: 0.35, clouds: 0.22 },
  sky_bridge: { zenith: 0x13274a, mid: 0x2f5994, horizon: 0xfde68a, sun: 0xfffbeb, dir: [0.28, 0.32, -0.90], stars: 0.0,  clouds: 0.42 },
  orbital:    { zenith: 0x03020d, mid: 0x120833, horizon: 0x4c1d95, sun: 0xfacc15, dir: [0.18, 0.25, -0.95], stars: 1.0,  clouds: 0.12 }
};

export class SkyDome3D {
  constructor(scene) {
    this.scene = scene;
    this.time = 0;
    const geo = new THREE.SphereGeometry(188, 24, 16);
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        uZenith:   { value: new THREE.Color(0x26150c) },
        uMid:      { value: new THREE.Color(0x6b3a1e) },
        uHorizon:  { value: new THREE.Color(0xe69f56) },
        uSunColor: { value: new THREE.Color(0xfff3c4) },
        uSunDir:   { value: new THREE.Vector3(0.36, 0.26, -0.89).normalize() },
        uTime:     { value: 0 },
        uStars:    { value: 0.0 },
        uCloudAmt: { value: 0.26 }
      },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.position.set(0, -8, -40);
    this.mesh.renderOrder = -10;
    this.scene.add(this.mesh);
  }

  applyChapter(chapterNum = 1, theme = null) {
    const sc = theme?.scenery || 'desert';
    const pal = SKY_PALETTES[sc] || SKY_PALETTES.desert;
    this.mat.uniforms.uZenith.value.setHex(pal.zenith);
    this.mat.uniforms.uMid.value.setHex(pal.mid);
    this.mat.uniforms.uHorizon.value.setHex(pal.horizon);
    this.mat.uniforms.uSunColor.value.setHex(chapterNum >= 15 && theme?.railAccent ? theme.railAccent : pal.sun);
    this.mat.uniforms.uSunDir.value.set(pal.dir[0], pal.dir[1], pal.dir[2]).normalize();
    this.mat.uniforms.uStars.value = chapterNum >= 14 ? Math.max(0.75, pal.stars) : pal.stars;
    this.mat.uniforms.uCloudAmt.value = pal.clouds;
  }

  update(dt, worldSpeed = 28) {
    this.time += dt * (1.0 + Math.min(1.5, worldSpeed / 40));
    this.mat.uniforms.uTime.value = this.time;
  }
}
