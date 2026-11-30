/**
 * Moaath Arena World — Level 3 (Phase 3): PixiJS / WebGL GPU VFX & Shaders Engine (v100)
 * المسار في GitHub: js/tower_match/tower_pixi_vfx.js
 * الترقية الكاملة لمؤثرات كرت الشاشة (GPU):
 * 1. جزيئات وشظايا كريستالية ونجوم وميض بتجمّع كائنات (Object Pool حتى 160 جزيء) ومزج ضوئي (BLEND_MODES.ADD).
 * 2. أشعة ليزر بلازمية مزدوجة الطبقات (غلاف ملون متوهّج + قلب أبيض ساطع) محصورة طبيعياً داخل رقعة WebGL.
 * 3. كرات لهب حجمية للقنابل (3×3 و 5×5 والبراميل) مع موجات صدمية متوهّجة.
 * 4. صواعق برق كهربائية حيّة (PIXI.Graphics ADD) للطيف ومهارة «⚡ شرارة البرق» بتعرّج ديناميكي.
 * 5. مظلّل الانكسار الهوائي الحقيقي (GLSL ShockwaveFilter) الذي يموّج الأحجار فعلياً حول انفجار القنابل!
 * 6. مظلّل التوهّج الضوئي الحقيقي (GLSL BloomFilter) أثناء الكومبو ×3+ والدمج الخارق والحارس المطلق،
 *    مع فصل المظلّلات تلقائياً عند السكون لتوفير 100% من طاقة GPU والبطارية.
 */
(function initTowerPixiVfxV100() {
  if (window.TowerPixiVfx100) return;

  const TILE_HEX = {
    sword:   0xef4444,
    clock:   0x38bdf8,
    coin:    0xfacc15,
    star:    0xc084fc,
    emerald: 0x22c55e,
    bolt:    0xf59e0b
  };
  const PALETTE_HEX = [0x38bdf8, 0xfacc15, 0xfb923c, 0xc084fc, 0x4ade80, 0xf43f5e];

  // ==========================================================================
  // مظلّلات كرت الشاشة (WebGL 1 & 2 Compatible GLSL Shaders)
  // ==========================================================================
  const SHOCKWAVE_FRAG = `
    precision mediump float;
    varying vec2 vTextureCoord;
    uniform sampler2D uSampler;
    uniform vec4 filterArea;
    uniform vec2 uCenter;
    uniform float uTime;
    uniform float uAmplitude;
    uniform float uWavelength;
    uniform float uRadius;
    uniform float uBrightness;

    void main(void) {
      vec2 px = vTextureCoord * filterArea.xy;
      vec2 diff = px - uCenter;
      float dist = length(diff);
      float curR = uTime * uRadius;
      float band = abs(dist - curR);
      if (band < uWavelength && dist > 1.0 && curR > 1.0) {
        float t = 1.0 - (band / uWavelength);
        float fade = (1.0 - uTime);
        float wave = sin(t * 3.14159265) * uAmplitude * fade;
        vec2 dir = diff / dist;
        vec2 displaced = clamp(vTextureCoord + (dir * wave) / filterArea.xy, 0.0, 1.0);
        vec4 col = texture2D(uSampler, displaced);
        float glint = t * t * uBrightness * fade;
        col.rgb += vec3(glint * 0.42, glint * 0.30, glint * 0.14) * col.a;
        gl_FragColor = col;
      } else {
        gl_FragColor = texture2D(uSampler, vTextureCoord);
      }
    }
  `;

  const BLOOM_FRAG = `
    precision mediump float;
    varying vec2 vTextureCoord;
    uniform sampler2D uSampler;
    uniform vec4 filterArea;
    uniform float uIntensity;
    uniform float uSpread;

    void main(void) {
      vec4 base = texture2D(uSampler, vTextureCoord);
      if (uIntensity <= 0.005) {
        gl_FragColor = base;
        return;
      }
      vec2 pxStep = vec2(uSpread) / max(filterArea.xy, vec2(1.0));
      vec4 s1 = texture2D(uSampler, clamp(vTextureCoord + vec2( pxStep.x,  pxStep.y), 0.0, 1.0));
      vec4 s2 = texture2D(uSampler, clamp(vTextureCoord + vec2(-pxStep.x,  pxStep.y), 0.0, 1.0));
      vec4 s3 = texture2D(uSampler, clamp(vTextureCoord + vec2( pxStep.x, -pxStep.y), 0.0, 1.0));
      vec4 s4 = texture2D(uSampler, clamp(vTextureCoord + vec2(-pxStep.x, -pxStep.y), 0.0, 1.0));
      vec4 s5 = texture2D(uSampler, clamp(vTextureCoord + vec2( pxStep.x * 1.6, 0.0), 0.0, 1.0));
      vec4 s6 = texture2D(uSampler, clamp(vTextureCoord + vec2(-pxStep.x * 1.6, 0.0), 0.0, 1.0));
      vec4 avg = (s1 + s2 + s3 + s4 + s5 + s6) * 0.1666667;
      float luma = dot(avg.rgb, vec3(0.299, 0.587, 0.114));
      float glowMask = smoothstep(0.32, 0.92, luma);
      vec3 bloomRgb = avg.rgb * glowMask * uIntensity;
      gl_FragColor = vec4(base.rgb + bloomRgb, max(base.a, glowMask * avg.a * uIntensity * 0.65));
    }
  `;

  let vfxBaseTex = null;
  let vfxTex = null;
  let initialized = false;
  let boundBoard = false;

  // حاويات وطبقات GPU داخل vfxLayer
  let beamLayer = null;
  let ringLayer = null;
  let particleLayer = null;
  let lightningGfx = null;

  // تجمّعات الكائنات (Zero GC Stutter)
  const particlePool = [];
  const activeParticles = [];
  const activeBeams = [];
  const activeRings = [];
  const activeFireballs = [];
  const activeLightning = [];

  // مظلّلات GPU النشطة
  let shockwaveFilter = null;
  let bloomFilter = null;
  let shockwaveState = { active: false, time: 0, duration: 0.42, cx: 160, cy: 200, radius: 160, amp: 14 };
  let bloomLevel = 0;
  let bloomFloorMin = 0; // حد أدنى ناعم أثناء الحارس المطلق أو الحماس الذهبي
  const activeBlessings = new Set();
  let activeBlessingsList = [];
  let ambientBlessingIdx = 0;
  const activeSlashes = [];
  let ambientSpawnAccum = 0;

  function parseHexColor(col) {
    if (typeof col === 'number') return col;
    if (typeof col === 'string') {
      const s = col.trim();
      if (s.startsWith('#')) {
        const n = parseInt(s.slice(1), 16);
        if (!Number.isNaN(n)) return n;
      }
    }
    return 0xfacc15;
  }

  function buildVfxTextures() {
    if (vfxTex && vfxBaseTex && !vfxBaseTex.destroyed) return vfxTex;
    if (typeof window.PIXI === 'undefined') return null;

    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');

    // 1) [0,0] spark (64x64) — شظية كريستالية ماسية حادة
    g.save();
    g.translate(32, 32);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(0, -28);
    g.lineTo(14, 0);
    g.lineTo(0, 28);
    g.lineTo(-14, 0);
    g.closePath();
    g.fill();
    g.restore();

    // 2) [64,0] glow_orb (64x64) — نواة ضوئية ناعمة للهب والتوهج
    g.save();
    const og = g.createRadialGradient(96, 32, 2, 96, 32, 30);
    og.addColorStop(0, 'rgba(255,255,255,1)');
    og.addColorStop(0.32, 'rgba(255,255,255,0.78)');
    og.addColorStop(0.68, 'rgba(255,255,255,0.22)');
    og.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = og;
    g.fillRect(64, 0, 64, 64);
    g.restore();

    // 3) [128,0] star_flare (64x64) — نجمة وميض رباعية
    g.save();
    g.translate(160, 32);
    const sg = g.createRadialGradient(0, 0, 1, 0, 0, 28);
    sg.addColorStop(0, 'rgba(255,255,255,1)');
    sg.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 30 : 6;
      const a = (i * Math.PI) / 4;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.restore();

    // 4) [192,0] laser_core (128x64) — شريط ليزر بلازمي ناعم الحواف
    g.save();
    const lg = g.createLinearGradient(192, 0, 192, 64);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.24, 'rgba(255,255,255,0.45)');
    lg.addColorStop(0.5, 'rgba(255,255,255,1)');
    lg.addColorStop(0.76, 'rgba(255,255,255,0.45)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg;
    g.fillRect(192, 0, 128, 64);
    g.restore();

    // 5) [0,128] ring (128x128) — حلقة موجة صدمية ساطعة
    g.save();
    const rg = g.createRadialGradient(64, 192, 42, 64, 192, 62);
    rg.addColorStop(0, 'rgba(255,255,255,0)');
    rg.addColorStop(0.45, 'rgba(255,255,255,0.92)');
    rg.addColorStop(0.72, 'rgba(255,255,255,0.42)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(64, 192, 62, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 6. [256,128] snowflake (64x64) — بلورة ثلج ملكية سداسية لبركة الصقيع
    g.save();
    g.translate(288, 160);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3.2;
    g.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      g.save();
      g.rotate((k * Math.PI) / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -25);
      g.moveTo(-6, -18);
      g.lineTo(0, -13);
      g.lineTo(6, -18);
      g.stroke();
      g.restore();
    }
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(0, 0, 5, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 7. [320,128] ember_petal (64x64) — جمرة لهب متوهجة لبركة العنقاء والعرش
    g.save();
    g.translate(352, 160);
    const eg = g.createRadialGradient(0, 4, 2, 0, 0, 26);
    eg.addColorStop(0, 'rgba(255,255,255,1)');
    eg.addColorStop(0.55, 'rgba(255,255,255,0.75)');
    eg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = eg;
    g.beginPath();
    g.moveTo(0, -27);
    g.quadraticCurveTo(16, -2, 0, 26);
    g.quadraticCurveTo(-16, -2, 0, -27);
    g.closePath();
    g.fill();
    g.restore();

    // 8. [384,128] hex_rune (64x64) — سداسي سيبراني نيوني لبركة الظل النيوني
    g.save();
    g.translate(416, 160);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 4;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 6;
      const hx = Math.cos(a) * 24;
      const hy = Math.sin(a) * 24;
      if (k === 0) g.moveTo(hx, hy); else g.lineTo(hx, hy);
    }
    g.closePath();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(0, 0, 5.5, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 9. [448,128] diamond_glint (64x64) — نجمة ماسية ثمانية لبركة الزمرد والمجرة
    g.save();
    g.translate(480, 160);
    g.fillStyle = '#ffffff';
    g.beginPath();
    for (let k = 0; k < 16; k++) {
      const r = k % 4 === 0 ? 29 : (k % 2 === 0 ? 15 : 5);
      const a = (k * Math.PI) / 8;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.restore();

    const PIXI = window.PIXI;
    vfxBaseTex = PIXI.BaseTexture.from(c, {
      scaleMode: PIXI.SCALE_MODES.LINEAR,
      mipmap: PIXI.MIPMAP_MODES.OFF
    });
    vfxTex = {
      spark:         new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(0, 0, 64, 64)),
      glow_orb:      new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(64, 0, 64, 64)),
      star_flare:    new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(128, 0, 64, 64)),
      laser_core:    new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(192, 0, 128, 64)),
      ring:          new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(0, 128, 128, 128)),
      snowflake:     new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(256, 128, 64, 64)),
      ember_petal:   new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(320, 128, 64, 64)),
      hex_rune:      new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(384, 128, 64, 64)),
      diamond_glint: new PIXI.Texture(vfxBaseTex, new PIXI.Rectangle(448, 128, 64, 64))
    };
    return vfxTex;
  }

  function ensureInitialized() {
    if (!window.TowerPixiBoard99 || !window.TowerPixiBoard99.isEnabled()) return false;
    const rt = window.TowerPixiBoard99.getRuntime();
    if (!rt || !rt.app || !rt.vfxLayer) return false;

    if (!vfxTex) buildVfxTextures();
    if (!vfxTex) return false;

    const PIXI = window.PIXI;
    if (!initialized || !beamLayer || beamLayer.parent !== rt.vfxLayer) {
      beamLayer = new PIXI.Container();
      ringLayer = new PIXI.Container();
      particleLayer = new PIXI.Container();
      lightningGfx = new PIXI.Graphics();
      lightningGfx.blendMode = PIXI.BLEND_MODES.ADD;

      rt.vfxLayer.removeChildren();
      rt.vfxLayer.addChild(ringLayer, beamLayer, particleLayer, lightningGfx);

      // إنشاء المظلّلات مرة واحدة (آمنة داخل try/catch لصمّام الأمان)
      try {
        const targetRes = (rt.app && rt.app.renderer && rt.app.renderer.resolution) || Math.min(window.devicePixelRatio || 1, 3);
        if (!shockwaveFilter) {
          shockwaveFilter = new PIXI.Filter(null, SHOCKWAVE_FRAG, {
            uCenter: new Float32Array([160, 200]),
            uTime: 0,
            uAmplitude: 14,
            uWavelength: 42,
            uRadius: 160,
            uBrightness: 0.75
          });
          shockwaveFilter.resolution = targetRes;
        }
        if (!bloomFilter) {
          bloomFilter = new PIXI.Filter(null, BLOOM_FRAG, {
            uIntensity: 0,
            uSpread: 3.2
          });
          bloomFilter.resolution = targetRes;
        }
      } catch (_) {
        shockwaveFilter = null;
        bloomFilter = null;
      }
      initialized = true;
    }

    if (!boundBoard) {
      boundBoard = true;
      window.TowerPixiBoard99.addTickListener(tickVfx100);
      window.TowerPixiBoard99.onStateChange((evt) => {
        if (evt === 'disabled' || evt === 'cleared') clearAllVfx100();
      });
    }
    return true;
  }

  function cellToLocal(r, c) {
    const rt = window.TowerPixiBoard99 && window.TowerPixiBoard99.getRuntime();
    const m = (rt && rt.metrics) || { cellW: 48, gap: 4, cols: 6, rows: 8 };
    const step = (m.cellW || 48) + (m.gap ?? 4);
    const rr = Math.max(0, Math.min((m.rows || 8) - 1, Number(r || 0)));
    const cc = Math.max(0, Math.min((m.cols || 6) - 1, Number(c || 0)));
    return {
      x: cc * step + (m.cellW || 48) * 0.5,
      y: rr * step + (m.cellW || 48) * 0.5,
      cellW: m.cellW || 48,
      cols: m.cols || 6,
      rows: m.rows || 8,
      boardW: (m.cols || 6) * step,
      boardH: (m.rows || 8) * step
    };
  }

  // 1) جزيئات وشظايا بتجمّع كائنات (Object Pool)
  function spawnParticles(x, y, count, colors, speed = 220, isFlare = false) {
    if (!ensureInitialized()) return;
    const PIXI = window.PIXI;
    const cols = Array.isArray(colors) && colors.length ? colors : PALETTE_HEX;
    const maxCap = 160;
    const n = Math.min(count, Math.max(0, maxCap - activeParticles.length));
    for (let i = 0; i < n; i++) {
      let sp = particlePool.length ? particlePool.pop() : new PIXI.Sprite(vfxTex.spark);
      sp.texture = isFlare ? vfxTex.star_flare : (i % 5 === 0 ? vfxTex.glow_orb : vfxTex.spark);
      sp.anchor.set(0.5);
      sp.blendMode = PIXI.BLEND_MODES.ADD;
      sp.tint = parseHexColor(cols[i % cols.length]);
      sp.x = x;
      sp.y = y;
      const ang = (Math.PI * 2 * i) / Math.max(1, n) + (Math.random() - 0.5) * 0.65;
      const spd = speed * (0.42 + Math.random() * 0.85);
      const baseScale = isFlare ? (0.35 + Math.random() * 0.45) : (0.18 + Math.random() * 0.24);
      sp.scale.set(baseScale);
      sp.rotation = Math.random() * Math.PI * 2;
      sp.alpha = 1;
      sp.visible = true;
      particleLayer.addChild(sp);
      activeParticles.push({
        sp,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        g: isFlare ? 120 : 540,
        vrot: (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.24,
        baseScale
      });
    }
  }

  // v102: جزيئات مخصّصة بنسيج وحركة فيزيائية فريدة لكل بركة (جمر صاعد، بلورات ثلج، سداسيات، نجوم ماسية)
  function spawnTypedParticles(x, y, count, texKey, colors, opts = {}) {
    if (!ensureInitialized()) return;
    const PIXI = window.PIXI;
    const tex = (vfxTex && vfxTex[texKey]) || vfxTex.star_flare;
    const cols = Array.isArray(colors) && colors.length ? colors : PALETTE_HEX;
    const maxCap = 175;
    const n = Math.min(count, Math.max(0, maxCap - activeParticles.length));
    const speed = opts.speed ?? 160;
    const grav = opts.g ?? 180;
    const vyBias = opts.vyBias ?? -45;
    const minSc = opts.minScale ?? 0.22;
    const maxSc = opts.maxScale ?? 0.44;
    const lifeBase = opts.life ?? 0.42;
    const spin = opts.spin ?? 8;
    const spreadX = opts.spreadX ?? 0;
    const spreadY = opts.spreadY ?? 0;

    for (let i = 0; i < n; i++) {
      let sp = particlePool.length ? particlePool.pop() : new PIXI.Sprite(tex);
      sp.texture = tex;
      sp.anchor.set(0.5);
      sp.blendMode = PIXI.BLEND_MODES.ADD;
      sp.tint = parseHexColor(cols[i % cols.length]);
      sp.x = x + (spreadX ? (Math.random() - 0.5) * spreadX : 0);
      sp.y = y + (spreadY ? (Math.random() - 0.5) * spreadY : 0);
      const ang = (Math.PI * 2 * i) / Math.max(1, n) + (Math.random() - 0.5) * 0.7;
      const spd = speed * (0.4 + Math.random() * 0.8);
      const baseScale = minSc + Math.random() * Math.max(0.02, maxSc - minSc);
      sp.scale.set(baseScale);
      sp.rotation = Math.random() * Math.PI * 2;
      sp.alpha = 1;
      sp.visible = true;
      particleLayer.addChild(sp);
      activeParticles.push({
        sp,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + vyBias,
        g: grav,
        vrot: (Math.random() - 0.5) * spin,
        life: 0,
        maxLife: lifeBase + Math.random() * 0.26,
        baseScale
      });
    }
  }

  // 2) موجة صدمية ضوئية (Ring) + مظلّل الانكسار الحقيقي (GLSL ShockwaveFilter)
  function spawnRing(x, y, maxRadius, color, triggerShader = false) {
    if (!ensureInitialized()) return;
    const PIXI = window.PIXI;
    const sp = new PIXI.Sprite(vfxTex.ring);
    sp.anchor.set(0.5);
    sp.blendMode = PIXI.BLEND_MODES.ADD;
    sp.tint = parseHexColor(color);
    sp.x = x;
    sp.y = y;
    sp.width = 16;
    sp.height = 16;
    sp.alpha = 0.96;
    ringLayer.addChild(sp);
    activeRings.push({ sp, r: 10, maxR: maxRadius, life: 0, maxLife: 0.34 });

    // تفعيل مظلّل الانكسار الهوائي الحقيقي على أحجار الرقعة في الوضع الكامل فقط
    const rt = window.TowerPixiBoard99.getRuntime();
    if (triggerShader && shockwaveFilter && rt && !rt.isBalanced()) {
      shockwaveState.active = true;
      shockwaveState.time = 0.01;
      shockwaveState.duration = maxRadius > 140 ? 0.46 : 0.36;
      shockwaveState.cx = x;
      shockwaveState.cy = y;
      shockwaveState.radius = Math.max(115, maxRadius * 1.45);
      shockwaveState.amp = maxRadius > 140 ? 18 : 13;
    }
  }

  // 3) نبضة توهّج Bloom (GLSL BloomFilter)
  function pulseBloom(strength = 0.72) {
    const rt = window.TowerPixiBoard99 && window.TowerPixiBoard99.getRuntime();
    if (!bloomFilter || !rt || rt.isBalanced()) return;
    bloomLevel = Math.min(1.15, Math.max(bloomLevel, strength));
  }

  // 4) شعاع ليزر بلازمي مزدوج الطبقات (غلاف + قلب أبيض ساطع)
  function spawnLaser(x, y, axis, color, thickness = 28) {
    if (!ensureInitialized()) return;
    const PIXI = window.PIXI;
    const rt = window.TowerPixiBoard99.getRuntime();
    const w = rt.app.screen.width || 340;
    const h = rt.app.screen.height || 450;
    const colHex = parseHexColor(color);

    const outer = new PIXI.Sprite(vfxTex.laser_core);
    outer.anchor.set(0.5);
    outer.blendMode = PIXI.BLEND_MODES.ADD;
    outer.tint = colHex;
    outer.x = axis === 'h' ? w * 0.5 : x;
    outer.y = axis === 'h' ? y : h * 0.5;
    if (axis === 'v') outer.rotation = Math.PI / 2;
    outer.width = axis === 'h' ? w * 1.04 : h * 1.04;
    outer.height = thickness * 1.65;

    const core = new PIXI.Sprite(vfxTex.laser_core);
    core.anchor.set(0.5);
    core.blendMode = PIXI.BLEND_MODES.ADD;
    core.tint = 0xffffff;
    core.x = outer.x;
    core.y = outer.y;
    core.rotation = outer.rotation;
    core.width = outer.width;
    core.height = thickness * 0.58;

    beamLayer.addChild(outer, core);
    activeBeams.push({ outer, core, life: 0, maxLife: 0.28, initH: thickness * 1.65 });
    pulseBloom(0.65);
  }

  // 5) كرة لهب حجمية متمددة للقنابل (3×3 و 5×5) مع انكسار هوائي حقيقي!
  function spawnFireball(x, y, maxRadius, outerHex = 0xef4444, midHex = 0xf97316) {
    if (!ensureInitialized()) return;
    const PIXI = window.PIXI;
    const outer = new PIXI.Sprite(vfxTex.glow_orb);
    outer.anchor.set(0.5);
    outer.blendMode = PIXI.BLEND_MODES.ADD;
    outer.tint = parseHexColor(outerHex);
    outer.x = x; outer.y = y;

    const mid = new PIXI.Sprite(vfxTex.glow_orb);
    mid.anchor.set(0.5);
    mid.blendMode = PIXI.BLEND_MODES.ADD;
    mid.tint = parseHexColor(midHex);
    mid.x = x; mid.y = y;

    const hot = new PIXI.Sprite(vfxTex.star_flare);
    hot.anchor.set(0.5);
    hot.blendMode = PIXI.BLEND_MODES.ADD;
    hot.tint = 0xfef08a;
    hot.x = x; hot.y = y;

    beamLayer.addChild(outer, mid, hot);
    activeFireballs.push({ outer, mid, hot, maxR: maxRadius, life: 0, maxLife: 0.38 });

    spawnRing(x, y, maxRadius * 1.2, 0xfde047, true);
    spawnParticles(x, y, 28, [0xfef08a, 0xfacc15, midHex, outerHex, 0xffffff], 290, false);
    spawnParticles(x, y, 8, [0xffffff, 0xfde047], 160, true);
    pulseBloom(0.95);
  }

  // 6) صاعقة برق كهربائية حيّة تتعرّج ديناميكياً كل إطار
  function spawnLightning(sx, sy, tx, ty, color = 0x38bdf8, width = 3.2) {
    if (!ensureInitialized()) return;
    activeLightning.push({
      sx, sy, tx, ty,
      color: parseHexColor(color),
      width,
      life: 0,
      maxLife: 0.30
    });
    pulseBloom(0.72);
  }

  function clearAllVfx100() {
    while (activeParticles.length) {
      const p = activeParticles.pop();
      if (p.sp.parent) p.sp.parent.removeChild(p.sp);
      p.sp.visible = false;
      if (particlePool.length < 180) particlePool.push(p.sp);
    }
    while (activeBeams.length) {
      const b = activeBeams.pop();
      if (b.outer.parent) b.outer.parent.removeChild(b.outer);
      if (b.core.parent) b.core.parent.removeChild(b.core);
      b.outer.destroy();
      b.core.destroy();
    }
    while (activeRings.length) {
      const r = activeRings.pop();
      if (r.sp.parent) r.sp.parent.removeChild(r.sp);
      r.sp.destroy();
    }
    while (activeFireballs.length) {
      const f = activeFireballs.pop();
      if (f.outer.parent) f.outer.parent.removeChild(f.outer);
      if (f.mid.parent) f.mid.parent.removeChild(f.mid);
      if (f.hot.parent) f.hot.parent.removeChild(f.hot);
      f.outer.destroy(); f.mid.destroy(); f.hot.destroy();
    }
    activeLightning.length = 0;
    activeSlashes.length = 0;
    if (lightningGfx) lightningGfx.clear();

    shockwaveState.active = false;
    bloomLevel = 0;
    bloomFloorMin = 0;
    const rt = window.TowerPixiBoard99 && window.TowerPixiBoard99.getRuntime();
    if (rt && rt.worldContainer) rt.worldContainer.filters = null;
    if (rt && rt.stage) rt.stage.filters = null;
  }

  // حلقة التحديث الرئيسية على كرت الشاشة (60fps متزامنة مع Pixi ticker)
  function tickVfx100(dt) {
    const rt = window.TowerPixiBoard99 && window.TowerPixiBoard99.getRuntime();
    if (!rt || !rt.isActive || !rt.app) return;

    // أ) تحديث الجزيئات
    for (let i = activeParticles.length - 1; i >= 0; i--) {
      const p = activeParticles[i];
      p.life += dt;
      const t = p.life / p.maxLife;
      if (t >= 1) {
        if (p.sp.parent) p.sp.parent.removeChild(p.sp);
        p.sp.visible = false;
        if (particlePool.length < 180) particlePool.push(p.sp);
        activeParticles.splice(i, 1);
        continue;
      }
      p.vy += p.g * dt;
      p.sp.x += p.vx * dt;
      p.sp.y += p.vy * dt;
      p.sp.rotation += p.vrot * dt;
      p.sp.alpha = Math.max(0, 1 - t * t);
      const sc = p.baseScale * (1 - t * 0.45);
      p.sp.scale.set(sc);
    }

    // ب) تحديث أشعة الليزر
    for (let i = activeBeams.length - 1; i >= 0; i--) {
      const b = activeBeams[i];
      b.life += dt;
      const t = b.life / b.maxLife;
      if (t >= 1) {
        if (b.outer.parent) b.outer.parent.removeChild(b.outer);
        if (b.core.parent) b.core.parent.removeChild(b.core);
        b.outer.destroy();
        b.core.destroy();
        activeBeams.splice(i, 1);
        continue;
      }
      const ease = 1 - t;
      b.outer.alpha = ease;
      b.core.alpha = Math.min(1, ease * 1.25);
      b.outer.height = b.initH * (0.28 + ease * 0.82);
      b.core.height = b.initH * 0.36 * ease;
    }

    // ج) تحديث الحلقات المتوسعة
    for (let i = activeRings.length - 1; i >= 0; i--) {
      const r = activeRings[i];
      r.life += dt;
      const t = r.life / r.maxLife;
      if (t >= 1) {
        if (r.sp.parent) r.sp.parent.removeChild(r.sp);
        r.sp.destroy();
        activeRings.splice(i, 1);
        continue;
      }
      const easeOut = 1 - Math.pow(1 - t, 3);
      const sz = (12 + r.maxR * 2 * easeOut);
      r.sp.width = sz;
      r.sp.height = sz;
      r.sp.alpha = Math.max(0, 1 - t);
    }

    // د) تحديث كرات اللهب الحجمية
    for (let i = activeFireballs.length - 1; i >= 0; i--) {
      const f = activeFireballs[i];
      f.life += dt;
      const t = f.life / f.maxLife;
      if (t >= 1) {
        if (f.outer.parent) f.outer.parent.removeChild(f.outer);
        if (f.mid.parent) f.mid.parent.removeChild(f.mid);
        if (f.hot.parent) f.hot.parent.removeChild(f.hot);
        f.outer.destroy(); f.mid.destroy(); f.hot.destroy();
        activeFireballs.splice(i, 1);
        continue;
      }
      const easeOut = 1 - Math.pow(1 - t, 3);
      const dia = f.maxR * 2.2 * (0.25 + easeOut * 0.9);
      f.outer.width = f.outer.height = dia;
      f.mid.width = f.mid.height = dia * 0.72;
      f.hot.width = f.hot.height = dia * 0.56;
      f.hot.rotation += dt * 7;
      f.outer.alpha = Math.max(0, 1 - t * 1.05);
      f.mid.alpha = Math.max(0, 1 - t * 1.15);
      f.hot.alpha = Math.max(0, 1 - t * 1.45);
    }

    // هـ) رسم صواعق البرق الحية المتعرّجة
    if (lightningGfx) {
      lightningGfx.clear();
      for (let i = activeLightning.length - 1; i >= 0; i--) {
        const arc = activeLightning[i];
        arc.life += dt;
        const t = arc.life / arc.maxLife;
        if (t >= 1) {
          activeLightning.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, 1 - t * t);
        const segs = 6;
        const dx = arc.tx - arc.sx;
        const dy = arc.ty - arc.sy;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;
        const pts = [{ x: arc.sx, y: arc.sy }];
        for (let s = 1; s < segs; s++) {
          const frac = s / segs;
          const jitter = (Math.random() - 0.5) * Math.min(22, dist * 0.22);
          pts.push({ x: arc.sx + dx * frac + nx * jitter, y: arc.sy + dy * frac + ny * jitter });
        }
        pts.push({ x: arc.tx, y: arc.ty });

        // هالة ملونة خارجية
        lightningGfx.lineStyle(arc.width * 2.4, arc.color, alpha * 0.72);
        lightningGfx.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) lightningGfx.lineTo(pts[s].x, pts[s].y);
        // قلب أبيض كهربائي حاد
        lightningGfx.lineStyle(Math.max(1.4, arc.width * 0.8), 0xffffff, alpha);
        lightningGfx.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) lightningGfx.lineTo(pts[s].x, pts[s].y);
      }

      // v102: رسم قوس نصل الساموراي المنحني (Crescent Katana Arc) بمزج ضوئي ثلاثي الطبقات
      for (let i = activeSlashes.length - 1; i >= 0; i--) {
        const sl = activeSlashes[i];
        sl.life += dt;
        const t = sl.life / sl.maxLife;
        if (t >= 1) {
          activeSlashes.splice(i, 1);
          continue;
        }
        const a = Math.max(0, 1 - t * t);
        const mx = (sl.x1 + sl.x2) * 0.5 + (sl.curveX || 0);
        const my = (sl.y1 + sl.y2) * 0.5 + (sl.curveY || 0);
        const outerCol = sl.color || 0xfb7185;
        lightningGfx.lineStyle(11 * (1 - t * 0.55), outerCol, a * 0.52);
        lightningGfx.moveTo(sl.x1, sl.y1);
        lightningGfx.quadraticCurveTo(mx, my, sl.x2, sl.y2);
        lightningGfx.lineStyle(5 * (1 - t * 0.5), 0xfde047, a * 0.75);
        lightningGfx.moveTo(sl.x1, sl.y1);
        lightningGfx.quadraticCurveTo(mx, my, sl.x2, sl.y2);
        lightningGfx.lineStyle(2.4 * (1 - t * 0.4), 0xffffff, a);
        lightningGfx.moveTo(sl.x1, sl.y1);
        lightningGfx.quadraticCurveTo(mx, my, sl.x2, sl.y2);
      }
    }

    // v102: تناوب ذكي (Round-Robin) بين جميع البركات البصرية النشطة لتتكامل معاً بسلاسة 60fps
    if (activeBlessingsList.length > 0 && !rt.isBalanced() && activeParticles.length < 120) {
      ambientSpawnAccum += dt;
      if (ambientSpawnAccum >= 0.19) {
        ambientSpawnAccum = 0;
        const bw = rt.app.screen.width || 320;
        const bh = rt.app.screen.height || 420;
        const bId = activeBlessingsList[ambientBlessingIdx % activeBlessingsList.length];
        ambientBlessingIdx = (ambientBlessingIdx + 1) % activeBlessingsList.length;

        if (bId === 'bl_phoenix_flame') {
          spawnTypedParticles(Math.random() * bw, bh - 6, 1, 'ember_petal', [0xf97316, 0xfde047, 0xef4444], { speed: 28, g: -115, vyBias: -65, minScale: 0.24, maxScale: 0.42, life: 0.85, spin: 5 });
        } else if (bId === 'bl_royal_frost') {
          spawnTypedParticles(Math.random() * bw, 8, 1, 'snowflake', [0xe0f2fe, 0x67e8f9, 0x38bdf8], { speed: 22, g: 68, vyBias: 24, minScale: 0.24, maxScale: 0.44, life: 1.05, spin: 4.5 });
        } else if (bId === 'bl_golden_throne') {
          spawnTypedParticles(Math.random() * bw, Math.random() * bh, 1, 'star_flare', [0xfef9c3, 0xfacc15, 0xf59e0b], { speed: 18, g: -25, vyBias: -14, minScale: 0.28, maxScale: 0.52, life: 0.72, spin: 6 });
        } else if (bId === 'bl_galaxy_rift') {
          spawnTypedParticles(Math.random() * bw, Math.random() * bh, 1, 'diamond_glint', [0xc084fc, 0x38bdf8, 0xf5d0fe], { speed: 24, g: 0, vyBias: -6, minScale: 0.24, maxScale: 0.46, life: 0.78, spin: 7 });
        } else if (bId === 'bl_emerald_gleam') {
          spawnTypedParticles(Math.random() * bw, Math.random() * bh, 1, 'diamond_glint', [0xdcfce7, 0x4ade80, 0x22c55e], { speed: 14, g: 0, vyBias: 0, minScale: 0.26, maxScale: 0.48, life: 0.62, spin: 5 });
        } else if (bId === 'bl_blue_storm') {
          const edgeX = Math.random() < 0.5 ? 6 : bw - 6;
          const edgeY = 24 + Math.random() * (bh - 48);
          spawnTypedParticles(edgeX, edgeY, 1, 'spark', [0x7dd3fc, 0x38bdf8, 0xffffff], { speed: 55, g: 40, vyBias: 0, minScale: 0.22, maxScale: 0.36, life: 0.35, spin: 14 });
        } else if (bId === 'bl_samurai_slash') {
          spawnTypedParticles(Math.random() * bw, Math.random() * bh, 1, 'ember_petal', [0xfb7185, 0xfda4af, 0xfef08a], { speed: 32, g: 24, vyBias: 10, minScale: 0.2, maxScale: 0.34, life: 0.75, spin: 6 });
        } else if (bId === 'bl_prism_rainbow') {
          spawnTypedParticles(Math.random() * bw, bh - 10, 1, 'glow_orb', PALETTE_HEX, { speed: 24, g: -60, vyBias: -42, minScale: 0.26, maxScale: 0.44, life: 0.85, spin: 2 });
        } else if (bId === 'bl_neon_shadow') {
          const sideX = Math.random() < 0.5 ? 10 : bw - 10;
          spawnTypedParticles(sideX, Math.random() * bh, 1, 'hex_rune', [0x22d3ee, 0xe879f9], { speed: 22, g: 0, vyBias: -10, minScale: 0.24, maxScale: 0.4, life: 0.68, spin: 3 });
        }
      }
    }

    // و) تحديث مظلّل الانكسار الهوائي (ShockwaveFilter) على حاوية الأحجار
    if (shockwaveFilter && rt.worldContainer) {
      if (shockwaveState.active) {
        shockwaveState.time += dt / shockwaveState.duration;
        if (shockwaveState.time >= 1) {
          shockwaveState.active = false;
          rt.worldContainer.filters = null;
        } else {
          shockwaveFilter.uniforms.uCenter[0] = shockwaveState.cx;
          shockwaveFilter.uniforms.uCenter[1] = shockwaveState.cy;
          shockwaveFilter.uniforms.uTime = shockwaveState.time;
          shockwaveFilter.uniforms.uRadius = shockwaveState.radius;
          shockwaveFilter.uniforms.uAmplitude = shockwaveState.amp;
          if (rt.app.renderer && shockwaveFilter.resolution !== rt.app.renderer.resolution) {
            shockwaveFilter.resolution = rt.app.renderer.resolution;
          }
          rt.worldContainer.filterArea = rt.app.screen;
          if (!rt.worldContainer.filters || rt.worldContainer.filters[0] !== shockwaveFilter) {
            rt.worldContainer.filters = [shockwaveFilter];
          }
        }
      } else if (rt.worldContainer.filters) {
        rt.worldContainer.filters = null;
      }
    }

    // ز) تحديث مظلّل التوهّج الضوئي (BloomFilter) على كامل مشهد الرقعة + فصله عند السكون
    if (bloomFilter && rt.stage) {
      if (bloomLevel > bloomFloorMin) {
        bloomLevel = Math.max(bloomFloorMin, bloomLevel - dt * 1.55);
      }
      if (bloomLevel > 0.015 && !rt.isBalanced()) {
        bloomFilter.uniforms.uIntensity = bloomLevel;
        if (rt.app.renderer && bloomFilter.resolution !== rt.app.renderer.resolution) {
          bloomFilter.resolution = rt.app.renderer.resolution;
        }
        rt.stage.filterArea = rt.app.screen;
        if (!rt.stage.filters || rt.stage.filters[0] !== bloomFilter) {
          rt.stage.filters = [bloomFilter];
        }
      } else if (rt.stage.filters) {
        rt.stage.filters = null;
      }
    }
  }

  // ==========================================================================
  // واجهة تشغيل مؤثرات خطوات اللعب والمهارات مباشرةً على GPU
  // ==========================================================================
  function fireStepVfx(step) {
    if (!step || !ensureInitialized()) return false;
    const cleared = Array.isArray(step.cleared) ? step.cleared : [];
    const specials = Array.isArray(step.specialsTriggered) ? step.specialsTriggered : [];

    specials.forEach((sp) => {
      const pt = cellToLocal(sp.r, sp.c);
      const cw = pt.cellW;
      const t = sp.type;

      if (t === 'row_blast' || t === 'skill_row_blast') {
        spawnLaser(pt.x, pt.y, 'h', 0x38bdf8, Math.max(20, cw * 0.5));
        for (let c = 0; c < pt.cols; c++) {
          const cp = cellToLocal(sp.r, c);
          spawnParticles(cp.x, cp.y, 5, [0x38bdf8, 0xfde047, 0xffffff], 220, false);
        }
        spawnRing(pt.x, pt.y, cw * 1.4, 0x38bdf8, false);
      } else if (t === 'col_blast') {
        spawnLaser(pt.x, pt.y, 'v', 0x38bdf8, Math.max(20, cw * 0.5));
        for (let r = 0; r < pt.rows; r++) {
          const rp = cellToLocal(r, sp.c);
          spawnParticles(rp.x, rp.y, 5, [0x38bdf8, 0xfde047, 0xffffff], 220, false);
        }
        spawnRing(pt.x, pt.y, cw * 1.4, 0x38bdf8, false);
      } else if (t === 'bomb_3x3' || t === 'barrel_blast') {
        spawnFireball(pt.x, pt.y, cw * 1.85, 0xef4444, 0xf97316);
      } else if (t === 'mega_nuke_5x5') {
        spawnFireball(pt.x, pt.y, cw * 2.95, 0xdc2626, 0xfb923c);
        spawnRing(pt.x, pt.y, cw * 3.1, 0xfacc15, true);
      } else if (t === 'cross_laser') {
        spawnLaser(pt.x, pt.y, 'h', 0xfacc15, Math.max(22, cw * 0.52));
        spawnLaser(pt.x, pt.y, 'v', 0x38bdf8, Math.max(22, cw * 0.52));
        spawnRing(pt.x, pt.y, cw * 1.8, 0xfde047, true);
      } else if (t === 'mega_cross_3x3' || t === 'super_cross') {
        for (let d = -1; d <= 1; d++) {
          const rIdx = sp.r + d;
          const cIdx = sp.c + d;
          if (rIdx >= 0 && rIdx < pt.rows) {
            const rp = cellToLocal(rIdx, sp.c);
            spawnLaser(rp.x, rp.y, 'h', d === 0 ? 0xfacc15 : 0x38bdf8, d === 0 ? cw * 0.52 : cw * 0.36);
          }
          if (cIdx >= 0 && cIdx < pt.cols) {
            const cp = cellToLocal(sp.r, cIdx);
            spawnLaser(cp.x, cp.y, 'v', d === 0 ? 0xf43f5e : 0x38bdf8, d === 0 ? cw * 0.52 : cw * 0.36);
          }
        }
        spawnFireball(pt.x, pt.y, cw * 2.2, 0xf43f5e, 0xf59e0b);
      } else if (t === 'prism_core' || t === 'prism_mega' || t === 'prism_double') {
        spawnRing(pt.x, pt.y, cw * 2.5, 0xc084fc, true);
        spawnParticles(pt.x, pt.y, 24, [0xfde047, 0xc084fc, 0x38bdf8, 0xffffff], 270, false);
        spawnParticles(pt.x, pt.y, 8, [0xffffff, 0xc084fc], 160, true);
        cleared.slice(0, 16).forEach((cl) => {
          const tp = cellToLocal(cl.r, cl.c);
          const col = TILE_HEX[cl.type] || 0xc084fc;
          spawnLightning(pt.x, pt.y, tp.x, tp.y, col, 3.2);
          spawnParticles(tp.x, tp.y, 5, [col, 0xffffff], 190, false);
        });
        pulseBloom(1.0);
      }
    });

    if (cleared.length > 0) {
      let sumX = 0, sumY = 0;
      const sampleStep = cleared.length > 16 ? 2 : 1;
      for (let i = 0; i < cleared.length; i += sampleStep) {
        const cl = cleared[i];
        const cp = cellToLocal(cl.r, cl.c);
        sumX += cp.x;
        sumY += cp.y;
        const col = TILE_HEX[cl.type] || 0xfacc15;
        if (specials.length === 0 || i < 8) {
          spawnParticles(cp.x, cp.y, specials.length ? 3 : 6, [col, 0xffffff, 0xfde047], 195, false);
        }
      }
      const cnt = Math.max(1, Math.ceil(cleared.length / sampleStep));
      const comboLv = Number(step.comboLevel || 1);
      const cx = sumX / cnt;
      const cy = sumY / cnt;
      const cw0 = cellToLocal(0, 0).cellW;

      if (comboLv >= 3) {
        spawnRing(cx, cy, cw0 * 1.5, 0xfacc15, comboLv >= 4);
        spawnParticles(cx, cy, 6, [0xfde047, 0xffffff], 150, true);
        pulseBloom(Math.min(0.95, 0.35 + comboLv * 0.14));
      }

      // v102: بصمة GPU سينمائية مميّزة لكل بركة من البركات التسع (صفر تأثير على التوازن)
      if (activeBlessings.size > 0) {
        if (activeBlessings.has('bl_blue_storm') && cleared.length >= 2) {
          const lim = Math.min(cleared.length - 1, comboLv >= 2 ? 5 : 2);
          for (let k = 0; k < lim; k++) {
            const pA = cellToLocal(cleared[k].r, cleared[k].c);
            const pB = cellToLocal(cleared[k + 1].r, cleared[k + 1].c);
            spawnLightning(pA.x, pA.y, pB.x, pB.y, 0x38bdf8, comboLv >= 2 ? 3.1 : 2.3);
          }
          spawnTypedParticles(cx, cy, 4, 'spark', [0x7dd3fc, 0x38bdf8, 0xffffff], { speed: 210, g: 120, minScale: 0.2, maxScale: 0.34, life: 0.32 });
        }
        if (activeBlessings.has('bl_phoenix_flame')) {
          spawnTypedParticles(cx, cy, comboLv >= 2 ? 10 : 6, 'ember_petal', [0xfef08a, 0xf97316, 0xef4444], { speed: 165, g: -260, vyBias: -135, minScale: 0.28, maxScale: 0.52, life: 0.52, spin: 7 });
          if (cleared.length >= 4 || comboLv >= 2) spawnRing(cx, cy, cw0 * 1.35, 0xf97316, false);
        }
        if (activeBlessings.has('bl_royal_frost')) {
          spawnTypedParticles(cx, cy, comboLv >= 2 ? 9 : 6, 'snowflake', [0xffffff, 0xe0f2fe, 0x67e8f9, 0x38bdf8], { speed: 145, g: 85, vyBias: -30, minScale: 0.28, maxScale: 0.54, life: 0.58, spin: 6 });
          if (cleared.length >= 4 || comboLv >= 2) spawnRing(cx, cy, cw0 * 1.4, 0x67e8f9, false);
        }
        if (activeBlessings.has('bl_golden_throne')) {
          spawnTypedParticles(cx, cy, comboLv >= 2 ? 10 : 6, 'star_flare', [0xffffff, 0xfef9c3, 0xfacc15, 0xf59e0b], { speed: 185, g: -40, vyBias: -60, minScale: 0.3, maxScale: 0.58, life: 0.5, spin: 9 });
          if (comboLv >= 2) pulseBloom(0.55);
        }
        if (activeBlessings.has('bl_galaxy_rift')) {
          spawnTypedParticles(cx, cy, 7, 'diamond_glint', [0xf5d0fe, 0xc084fc, 0x38bdf8], { speed: 175, g: 0, vyBias: 0, minScale: 0.28, maxScale: 0.54, life: 0.52, spin: 10 });
          if (specials.length > 0 || cleared.length >= 4 || comboLv >= 2) {
            spawnRing(cx, cy, cw0 * 1.65, 0xc084fc, comboLv >= 3 || specials.length > 0);
          }
        }
        if (activeBlessings.has('bl_emerald_gleam')) {
          const sampleN = Math.min(cleared.length, 4);
          for (let k = 0; k < sampleN; k++) {
            const tp = cellToLocal(cleared[k].r, cleared[k].c);
            spawnTypedParticles(tp.x, tp.y, 2, 'diamond_glint', [0xffffff, 0xdcfce7, 0x4ade80, 0x22c55e], { speed: 95, g: 20, vyBias: -15, minScale: 0.3, maxScale: 0.55, life: 0.44, spin: 8 });
          }
          if (cleared.length >= 4) spawnRing(cx, cy, cw0 * 1.3, 0x4ade80, false);
        }
        if (activeBlessings.has('bl_samurai_slash') && (cleared.length >= 4 || comboLv >= 2)) {
          const rad = cw0 * 0.95;
          activeSlashes.push({ x1: cx - rad, y1: cy - rad * 0.7, x2: cx + rad, y2: cy + rad * 0.7, curveX: 12, curveY: -14, color: 0xfb7185, life: 0, maxLife: 0.24 });
          activeSlashes.push({ x1: cx + rad, y1: cy - rad * 0.7, x2: cx - rad, y2: cy + rad * 0.7, curveX: -12, curveY: -14, color: 0xfde047, life: 0, maxLife: 0.24 });
        }
        if (activeBlessings.has('bl_prism_rainbow')) {
          spawnTypedParticles(cx, cy, 9, 'glow_orb', PALETTE_HEX, { speed: 195, g: 45, vyBias: -55, minScale: 0.28, maxScale: 0.5, life: 0.48, spin: 4 });
          spawnRing(cx, cy, cw0 * 1.3, PALETTE_HEX[comboLv % PALETTE_HEX.length], false);
          if (comboLv >= 2) pulseBloom(0.62);
        }
        if (activeBlessings.has('bl_neon_shadow')) {
          spawnTypedParticles(cx, cy, comboLv >= 2 ? 8 : 5, 'hex_rune', [0x22d3ee, 0xe879f9, 0xffffff], { speed: 170, g: 0, vyBias: 0, minScale: 0.28, maxScale: 0.5, life: 0.46, spin: 6 });
          if (specials.length > 0 || comboLv >= 2 || cleared.length >= 4) {
            spawnRing(cx, cy, cw0 * 1.45, 0x22d3ee, false);
            spawnRing(cx, cy, cw0 * 1.1, 0xe879f9, false);
          }
        }
      }
    }
    return true;
  }

  function fireSkillVfx(payload) {
    if (!payload || !ensureInitialized()) return false;
    const pType = payload.persona && payload.persona.skillType;
    const sample = cellToLocal(0, 0);
    const midR = Math.floor(sample.rows / 2);
    const midC = Math.floor(sample.cols / 2);

    if (pType === 'blast_row') {
      const br = typeof payload.blastRow === 'number' ? payload.blastRow : midR;
      const pt = cellToLocal(br, midC);
      spawnLaser(pt.x, pt.y, 'h', 0xc084fc, Math.max(22, pt.cellW * 0.56));
      for (let c = 0; c < pt.cols; c++) {
        const cp = cellToLocal(br, c);
        spawnParticles(cp.x, cp.y, 6, [0xc084fc, 0x38bdf8, 0xfde047], 230, false);
      }
      spawnRing(pt.x, pt.y, pt.cellW * 1.8, 0xc084fc, true);
    } else if (Array.isArray(payload.convertedCells) && payload.convertedCells.length) {
      payload.convertedCells.forEach((cc) => {
        const cp = cellToLocal(cc.r, cc.c);
        spawnRing(cp.x, cp.y, cp.cellW * 0.95, 0xfde047, false);
        spawnParticles(cp.x, cp.y, 8, [0xfde047, 0x38bdf8, 0xffffff], 190, false);
      });
      pulseBloom(0.6);
    } else {
      const mid = cellToLocal(midR, midC);
      const col = pType === 'freeze_time' ? 0x38bdf8 : 0xc084fc;
      spawnRing(mid.x, mid.y, mid.cellW * 2.5, col, true);
      spawnParticles(mid.x, mid.y, 22, [col, 0xfde047, 0xffffff], 230, false);
      pulseBloom(0.75);
    }
    return true;
  }

  function fireBookSkillVfx(payload) {
    if (!payload || !ensureInitialized()) return false;
    const kind = payload.vfxKind || 'cross';
    const cells = Array.isArray(payload.affectedCells) ? payload.affectedCells : [];
    const sample = cellToLocal(0, 0);
    const ctr = payload.center || { r: Math.floor(sample.rows / 2), c: Math.floor(sample.cols / 2) };
    const ctrPt = cellToLocal(ctr.r, ctr.c);
    const topX = sample.boardW * 0.5;
    const topY = 4;

    if (kind === 'spark') {
      cells.forEach((cl) => {
        const tp = cellToLocal(cl.r, cl.c);
        spawnLightning(topX, topY, tp.x, tp.y, 0xfacc15, 3.6);
        spawnLightning(topX, topY, tp.x, tp.y, 0x38bdf8, 2.2);
        spawnRing(tp.x, tp.y, tp.cellW * 1.2, 0xfde047, false);
        spawnParticles(tp.x, tp.y, 12, [0xfde047, 0xf59e0b, 0x38bdf8, 0xffffff], 240, false);
      });
      if (cells.length) {
        const p0 = cellToLocal(cells[0].r, cells[0].c);
        spawnRing(p0.x, p0.y, p0.cellW * 1.8, 0x38bdf8, true);
      }
      pulseBloom(0.85);
    } else if (kind === 'fire') {
      spawnFireball(ctrPt.x, ctrPt.y, ctrPt.cellW * 2.15, 0xef4444, 0xf97316);
    } else if (kind === 'ice') {
      cells.slice(0, 12).forEach((cl) => {
        const tp = cellToLocal(cl.r, cl.c);
        spawnRing(tp.x, tp.y, tp.cellW * 1.15, 0x38bdf8, false);
        spawnParticles(tp.x, tp.y, 8, [0xe0f2fe, 0x7dd3fc, 0x38bdf8, 0xffffff], 200, false);
      });
      pulseBloom(0.62);
    } else if (kind === 'earth') {
      [sample.rows - 2, sample.rows - 1].forEach((rr) => {
        const rp = cellToLocal(rr, ctr.c);
        spawnLaser(rp.x, rp.y, 'h', 0xf59e0b, Math.max(20, rp.cellW * 0.5));
      });
      spawnRing(ctrPt.x, sample.boardH - sample.cellW, sample.cellW * 2.4, 0xf59e0b, true);
      cells.slice(0, 12).forEach((cl) => {
        const tp = cellToLocal(cl.r, cl.c);
        spawnParticles(tp.x, tp.y, 6, [0xf59e0b, 0x94a3b8, 0xfde047], 220, false);
      });
    } else if (kind === 'wind') {
      spawnLaser(ctrPt.x, ctrPt.y, 'h', 0x22c55e, Math.max(22, ctrPt.cellW * 0.54));
      cells.forEach((cl) => {
        const tp = cellToLocal(cl.r, cl.c);
        spawnParticles(tp.x, tp.y, 7, [0x4ade80, 0x38bdf8, 0xffffff], 225, false);
      });
      spawnRing(ctrPt.x, ctrPt.y, ctrPt.cellW * 1.8, 0x4ade80, true);
    } else {
      spawnLaser(ctrPt.x, ctrPt.y, 'h', 0xc084fc, Math.max(20, ctrPt.cellW * 0.5));
      spawnLaser(ctrPt.x, ctrPt.y, 'v', 0xfacc15, Math.max(20, ctrPt.cellW * 0.5));
      spawnRing(ctrPt.x, ctrPt.y, ctrPt.cellW * 2.1, 0xfde047, true);
    }
    return true;
  }

  function setAmbientBloom(isHighIntensity) {
    bloomFloorMin = isHighIntensity ? 0.28 : 0;
    if (isHighIntensity) pulseBloom(0.45);
  }

  function setActiveBlessings(ids) {
    activeBlessings.clear();
    activeBlessingsList = [];
    ambientBlessingIdx = 0;
    if (Array.isArray(ids)) {
      ids.forEach((id) => {
        if (id) {
          const s = String(id);
          if (!activeBlessings.has(s)) {
            activeBlessings.add(s);
            activeBlessingsList.push(s);
          }
        }
      });
    }
  }

  function spawnSlashTrail(r1, c1, r2, c2) {
    if (!activeBlessings.has('bl_samurai_slash') || !ensureInitialized()) return;
    const p1 = cellToLocal(r1, c1);
    const p2 = cellToLocal(r2, c2);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const ext = 0.65;
    const bend = (Math.random() < 0.5 ? 1 : -1) * Math.min(26, len * 0.42);
    activeSlashes.push({
      x1: p1.x - dx * ext,
      y1: p1.y - dy * ext,
      x2: p2.x + dx * ext,
      y2: p2.y + dy * ext,
      curveX: nx * bend,
      curveY: ny * bend,
      color: 0xfb7185,
      life: 0,
      maxLife: 0.26
    });
    spawnTypedParticles((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, 7, 'ember_petal', [0xfb7185, 0xfef08a, 0xffffff], { speed: 195, g: 120, minScale: 0.22, maxScale: 0.38, life: 0.34, spin: 12 });
  }

  // v102: عرض احتفالي فوري لتوقيع البركة على الرقعة لحظة اختيار البطاقة!
  function celebrateBlessing(blessingId) {
    if (!blessingId || !ensureInitialized()) return false;
    const rt = window.TowerPixiBoard99.getRuntime();
    const w = (rt && rt.app && rt.app.screen.width) || 320;
    const h = (rt && rt.app && rt.app.screen.height) || 420;
    const cx = w * 0.5;
    const cy = h * 0.48;
    const rad = Math.min(w, h) * 0.44;

    if (blessingId === 'bl_blue_storm') {
      spawnRing(cx, cy, rad, 0x38bdf8, true);
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        spawnLightning(cx, cy, cx + Math.cos(ang) * rad * 0.95, cy + Math.sin(ang) * rad * 0.95, 0x38bdf8, 3.4);
      }
      spawnTypedParticles(cx, cy, 18, 'spark', [0x7dd3fc, 0x38bdf8, 0xffffff], { speed: 260, g: 90, minScale: 0.24, maxScale: 0.44, life: 0.5 });
    } else if (blessingId === 'bl_phoenix_flame') {
      spawnRing(cx, cy, rad, 0xf97316, true);
      spawnTypedParticles(cx, cy, 24, 'ember_petal', [0xfef08a, 0xf97316, 0xef4444], { speed: 230, g: -220, vyBias: -140, minScale: 0.32, maxScale: 0.62, life: 0.72, spin: 8 });
      pulseBloom(0.85);
    } else if (blessingId === 'bl_royal_frost') {
      spawnRing(cx, cy, rad, 0x67e8f9, true);
      spawnTypedParticles(cx, cy, 22, 'snowflake', [0xffffff, 0xe0f2fe, 0x67e8f9, 0x38bdf8], { speed: 210, g: 60, vyBias: -25, minScale: 0.34, maxScale: 0.64, life: 0.85, spin: 6 });
      pulseBloom(0.75);
    } else if (blessingId === 'bl_golden_throne') {
      spawnRing(cx, cy, rad, 0xfacc15, true);
      spawnTypedParticles(cx, cy, 24, 'star_flare', [0xffffff, 0xfef9c3, 0xfacc15, 0xf59e0b], { speed: 240, g: -40, vyBias: -60, minScale: 0.36, maxScale: 0.68, life: 0.72, spin: 9 });
      pulseBloom(0.9);
    } else if (blessingId === 'bl_galaxy_rift') {
      spawnRing(cx, cy, rad * 1.05, 0xc084fc, true);
      spawnRing(cx, cy, rad * 0.72, 0x38bdf8, false);
      spawnTypedParticles(cx, cy, 24, 'diamond_glint', [0xf5d0fe, 0xc084fc, 0x38bdf8, 0xffffff], { speed: 225, g: 0, vyBias: 0, minScale: 0.34, maxScale: 0.62, life: 0.76, spin: 10 });
      pulseBloom(0.88);
    } else if (blessingId === 'bl_emerald_gleam') {
      spawnRing(cx, cy, rad, 0x4ade80, true);
      spawnTypedParticles(cx, cy, 24, 'diamond_glint', [0xffffff, 0xdcfce7, 0x4ade80, 0x22c55e], { speed: 215, g: 30, vyBias: -30, minScale: 0.34, maxScale: 0.64, life: 0.72, spin: 8 });
      pulseBloom(0.75);
    } else if (blessingId === 'bl_samurai_slash') {
      activeSlashes.push({ x1: cx - rad * 0.9, y1: cy - rad * 0.75, x2: cx + rad * 0.9, y2: cy + rad * 0.75, curveX: 24, curveY: -22, color: 0xfb7185, life: 0, maxLife: 0.38 });
      activeSlashes.push({ x1: cx + rad * 0.9, y1: cy - rad * 0.75, x2: cx - rad * 0.9, y2: cy + rad * 0.75, curveX: -24, curveY: -22, color: 0xfde047, life: 0, maxLife: 0.38 });
      spawnRing(cx, cy, rad * 0.9, 0xfb7185, true);
      spawnTypedParticles(cx, cy, 18, 'ember_petal', [0xfb7185, 0xfef08a, 0xffffff], { speed: 240, g: 110, minScale: 0.28, maxScale: 0.5, life: 0.55 });
      pulseBloom(0.82);
    } else if (blessingId === 'bl_prism_rainbow') {
      spawnRing(cx, cy, rad, 0xf472b6, true);
      spawnRing(cx, cy, rad * 0.7, 0x38bdf8, false);
      spawnTypedParticles(cx, cy, 26, 'glow_orb', PALETTE_HEX, { speed: 240, g: 20, vyBias: -45, minScale: 0.34, maxScale: 0.6, life: 0.72 });
      pulseBloom(0.92);
    } else if (blessingId === 'bl_neon_shadow') {
      spawnRing(cx, cy, rad, 0x22d3ee, true);
      spawnRing(cx, cy, rad * 0.75, 0xe879f9, false);
      spawnTypedParticles(cx, cy, 22, 'hex_rune', [0x22d3ee, 0xe879f9, 0xffffff], { speed: 230, g: 0, vyBias: 0, minScale: 0.34, maxScale: 0.62, life: 0.72, spin: 7 });
      pulseBloom(0.85);
    }
    return true;
  }

  window.TowerPixiVfx100 = {
    version: '1.3',
    isActive: () => Boolean(window.TowerPixiBoard99 && window.TowerPixiBoard99.isEnabled() && ensureInitialized()),
    fireStepVfx,
    fireSkillVfx,
    fireBookSkillVfx,
    pulseBloom,
    setAmbientBloom,
    setActiveBlessings,
    spawnSlashTrail,
    celebrateBlessing,
    fireRageHazardVfx: (elem, coords) => {
      if (!ensureInitialized()) return false;
      const list = Array.isArray(coords) ? coords : [];
      const rt = window.TowerPixiBoard99.getRuntime();
      const bw = (rt && rt.app && rt.app.screen.width) || 320;
      const topX = bw * 0.5;
      list.forEach((p) => {
        const pt = cellToLocal(p.r, p.c);
        if (elem === 'fire') {
          spawnTypedParticles(pt.x, pt.y, 12, 'ember_petal', [0xfef08a, 0xf97316, 0xef4444], { speed: 185, g: -220, vyBias: -95, minScale: 0.3, maxScale: 0.56, life: 0.58 });
          spawnRing(pt.x, pt.y, pt.cellW * 1.15, 0xf97316, false);
        } else if (elem === 'frost') {
          spawnTypedParticles(pt.x, pt.y, 12, 'snowflake', [0xffffff, 0xe0f2fe, 0x67e8f9, 0x38bdf8], { speed: 165, g: 75, minScale: 0.3, maxScale: 0.56, life: 0.62 });
          spawnRing(pt.x, pt.y, pt.cellW * 1.15, 0x67e8f9, false);
        } else if (elem === 'shadow') {
          spawnTypedParticles(pt.x, pt.y, 10, 'glow_orb', [0x9333ea, 0xc084fc, 0x4c1d95], { speed: 150, g: 0, minScale: 0.34, maxScale: 0.58, life: 0.56 });
          spawnRing(pt.x, pt.y, pt.cellW * 1.1, 0x9333ea, false);
        } else if (elem === 'lightning') {
          spawnLightning(topX, 4, pt.x, pt.y, 0xfacc15, 3.4);
          spawnTypedParticles(pt.x, pt.y, 10, 'spark', [0xfef08a, 0x38bdf8, 0xffffff], { speed: 210, g: 80, minScale: 0.24, maxScale: 0.42, life: 0.45 });
        } else {
          spawnTypedParticles(pt.x, pt.y, 12, 'diamond_glint', [0xc084fc, 0x38bdf8, 0xfacc15], { speed: 180, g: 0, minScale: 0.3, maxScale: 0.54, life: 0.55 });
          spawnRing(pt.x, pt.y, pt.cellW * 1.25, 0xc084fc, true);
        }
      });
      pulseBloom(0.7);
      return true;
    },
    fireCharacterFinisherVfx: (elem, hexColor) => {
      if (!ensureInitialized()) return false;
      const rt = window.TowerPixiBoard99.getRuntime();
      const w = (rt && rt.app && rt.app.screen.width) || 320;
      const h = (rt && rt.app && rt.app.screen.height) || 420;
      const cx = w * 0.5;
      const cy = h * 0.46;
      const col = parseHexColor(hexColor || 0xfacc15);
      const rad = Math.min(w, h) * 0.48;
      spawnRing(cx, cy, rad, col, true);
      spawnLaser(cx, cy, 'h', col, 36);
      spawnLaser(cx, cy, 'v', 0xffffff, 26);
      if (elem === 'fire') {
        spawnFireball(cx, cy, rad * 0.72, 0xdc2626, 0xf97316);
      } else if (elem === 'frost') {
        spawnTypedParticles(cx, cy, 32, 'snowflake', [0xffffff, 0xe0f2fe, 0x67e8f9, 0x38bdf8], { speed: 270, g: 40, minScale: 0.34, maxScale: 0.66, life: 0.85 });
      } else if (elem === 'lightning') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          spawnLightning(cx, cy, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, col, 3.8);
        }
      } else if (elem === 'shadow' || elem === 'slash') {
        activeSlashes.push({ x1: cx - rad, y1: cy - rad * 0.7, x2: cx + rad, y2: cy + rad * 0.7, curveX: 28, curveY: -24, color: col, life: 0, maxLife: 0.52 });
        activeSlashes.push({ x1: cx + rad, y1: cy - rad * 0.7, x2: cx - rad, y2: cy + rad * 0.7, curveX: -28, curveY: -24, color: 0xffffff, life: 0, maxLife: 0.52 });
      } else {
        spawnTypedParticles(cx, cy, 32, 'diamond_glint', [col, 0xfef08a, 0xffffff, 0x38bdf8], { speed: 280, g: 0, minScale: 0.34, maxScale: 0.66, life: 0.85 });
      }
      pulseBloom(1.0);
      return true;
    },
    clearAll: clearAllVfx100
  };
})();
