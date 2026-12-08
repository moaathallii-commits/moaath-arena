/**
 * Infinite Evolution — World-Class 3D-Depth Highway Renderer
 *  - Crisp metallic 3D guardrails + reflective cat's-eye road studs (eliminates blurry 512px edges!)
 *  - Persistent asphalt blast scorch decals & glowing tire/nitro trails
 *  - Overhead 3D Parallax Layer (drawOverhead): steel highway sign gantries, neon arches,
 *    overhead lamp pools & drifting cloud shadows passing OVER vehicles at 1.24x speed!
 */
import { assets } from './asset_loader.js';
import { vfxAtlas } from './vfx_atlas.js';

export function getTrackBounds(width) {
  const asphaltLeft = width * 0.178;
  const asphaltRight = width * 0.822;
  const asphaltW = asphaltRight - asphaltLeft;
  const laneWidth = asphaltW / 4;
  const laneCenters = [
    asphaltLeft + laneWidth * 0.5,
    asphaltLeft + laneWidth * 1.5,
    asphaltLeft + laneWidth * 2.5,
    asphaltLeft + laneWidth * 3.5
  ];
  return {
    asphaltLeft, asphaltRight, asphaltW, laneWidth, laneCenters,
    minPlayerX: asphaltLeft + Math.max(26, width * 0.068),
    maxPlayerX: asphaltRight - Math.max(26, width * 0.068),
    minEnemyX: asphaltLeft + Math.max(24, width * 0.062),
    maxEnemyX: asphaltRight - Math.max(24, width * 0.062)
  };
}

export class RoadRenderer {
  constructor() {
    this.scrollY = 0;
    this.overheadScrollY = 0;
    this.cloudScrollY = 0;
    this.roadAsset = 'assets/roads/road_01_desert.webp';
    this.gantryAsset = 'assets/env/gantry_highway.webp';
    this.ambientTint = 'rgba(251, 191, 36, 0.04)';
    this.tireMarks = [];
    this.scorchMarks = [];
    this.streaks = Array.from({ length: 24 }, () => ({
      x: 0.18 + Math.random() * 0.64,
      y: Math.random(),
      len: 32 + Math.random() * 58,
      speed: 1.25 + Math.random() * 0.95
    }));
    this._vigCanvas = null;
    this._vigW = 0;
    this._vigH = 0;
  }

  setChapter(chapterCfg) {
    this.roadAsset = chapterCfg?.roadAsset || 'assets/roads/road_01_desert.webp';
    this.gantryAsset = (chapterCfg?.chapter || 1) >= 3
      ? 'assets/env/gantry_neon.webp'
      : 'assets/env/gantry_highway.webp';
    this.ambientTint = chapterCfg?.ambientTint || 'rgba(0,0,0,0)';
    this.tireMarks = [];
    this.scorchMarks = [];
    this.overheadScrollY = 260;
    assets.preloadList([this.roadAsset, this.gantryAsset, 'assets/env/cloud_shadow.webp']);
  }

  addTireMark(x1, x2, y, isNitro = false) {
    if (this.tireMarks.length > 76) this.tireMarks.splice(0, 2);
    this.tireMarks.push({ x1, x2, y, isNitro, life: isNitro ? 0.50 : 0.36, maxLife: isNitro ? 0.50 : 0.36 });
  }

  addScorchMark(x, y, size = 58) {
    if (this.scorchMarks.length > 18) this.scorchMarks.shift();
    this.scorchMarks.push({ x, y, size, life: 2.8, maxLife: 2.8 });
  }

  _ensureVignetteCache(width, height) {
    if (this._vigCanvas && this._vigW === width && this._vigH === height) return;
    this._vigW = width; this._vigH = height;
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    const gctx = c.getContext('2d');
    const bounds = getTrackBounds(width);

    // Rich dark side atmospheric framing hides blurry 512px outer sand edges!
    const leftGrad = gctx.createLinearGradient(0, 0, bounds.asphaltLeft + 14, 0);
    leftGrad.addColorStop(0, 'rgba(5, 9, 20, 0.88)');
    leftGrad.addColorStop(0.75, 'rgba(5, 9, 20, 0.48)');
    leftGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    gctx.fillStyle = leftGrad;
    gctx.fillRect(0, 0, bounds.asphaltLeft + 14, height);

    const rightGrad = gctx.createLinearGradient(width, 0, bounds.asphaltRight - 14, 0);
    rightGrad.addColorStop(0, 'rgba(5, 9, 20, 0.88)');
    rightGrad.addColorStop(0.75, 'rgba(5, 9, 20, 0.48)');
    rightGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    gctx.fillStyle = rightGrad;
    gctx.fillRect(bounds.asphaltRight - 14, 0, width - (bounds.asphaltRight - 14), height);

    const depthGrad = gctx.createLinearGradient(0, 0, 0, height);
    depthGrad.addColorStop(0, 'rgba(6, 10, 20, 0.45)');
    depthGrad.addColorStop(0.20, 'rgba(6, 10, 20, 0)');
    depthGrad.addColorStop(0.86, 'rgba(6, 10, 20, 0)');
    depthGrad.addColorStop(1, 'rgba(6, 10, 20, 0.42)');
    gctx.fillStyle = depthGrad;
    gctx.fillRect(0, 0, width, height);

    this._vigCanvas = c;
  }

  update(dt, roadSpeedPx) {
    this.scrollY += roadSpeedPx * dt;
    // Overhead steel bridges & clouds scroll faster/slower for authentic 3D parallax!
    this.overheadScrollY += roadSpeedPx * 1.24 * dt;
    this.cloudScrollY += roadSpeedPx * 0.42 * dt;

    for (let i = this.tireMarks.length - 1; i >= 0; i--) {
      const m = this.tireMarks[i];
      m.y += roadSpeedPx * dt; m.life -= dt;
      if (m.life <= 0) this.tireMarks.splice(i, 1);
    }
    for (let i = this.scorchMarks.length - 1; i >= 0; i--) {
      const sc = this.scorchMarks[i];
      sc.y += roadSpeedPx * dt; sc.life -= dt;
      if (sc.life <= 0 || sc.y > 1250) this.scorchMarks.splice(i, 1);
    }
    for (const s of this.streaks) {
      s.y += (roadSpeedPx * s.speed * dt) / 760;
      if (s.y > 1.15) { s.y = -0.15; s.x = 0.18 + Math.random() * 0.64; }
    }
  }

  draw(ctx, width, height, nitroActive = false, timeSlowActive = false) {
    const img = assets.getImage(this.roadAsset);
    if (img) {
      const tileH = Math.round(width * (img.height / img.width));
      const offset = ((this.scrollY % tileH) + tileH) % tileH;
      for (let y = offset - tileH; y < height + tileH; y += tileH) {
        ctx.drawImage(img, 0, Math.floor(y), width, tileH + 1);
      }
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);
    }

    // 1. Pre-baked atmospheric framing vignette
    this._ensureVignetteCache(width, height);
    if (this._vigCanvas) ctx.drawImage(this._vigCanvas, 0, 0);

    // 2. Crisp Vector Metallic 3D Guardrails + Reflective Blinking Cat's-Eyes (erases blurry edge seam!)
    const bounds = getTrackBounds(width);
    const railW = 9;
    const postSpacing = 68;
    const postOff = ((this.scrollY % postSpacing) + postSpacing) % postSpacing;

    for (const side of [-1, 1]) {
      const rx = side === -1 ? bounds.asphaltLeft - railW : bounds.asphaltRight;
      // Dark steel shadow beside guardrail
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(side === -1 ? rx + railW : rx - 4, 0, 4, height);
      // Brushed metallic guardrail body
      ctx.fillStyle = '#334155';
      ctx.fillRect(rx, 0, railW, height);
      // Specular highlight bevel
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(side === -1 ? rx + 2 : rx + railW - 4, 0, 2, height);
      // Inner cyber accent trim
      ctx.fillStyle = nitroActive ? 'rgba(56, 189, 248, 0.85)' : 'rgba(250, 204, 21, 0.55)';
      ctx.fillRect(side === -1 ? rx + railW - 1.5 : rx, 0, 1.5, height);

      // Repeating steel guardrail posts + luminous cat's-eye road reflectors
      for (let py = postOff - postSpacing; py < height + postSpacing; py += postSpacing) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(rx - 1, py, railW + 2, 7);
        ctx.fillStyle = nitroActive ? '#38bdf8' : '#facc15';
        ctx.fillRect(side === -1 ? bounds.asphaltLeft + 2 : bounds.asphaltRight - 5, py + 1, 3, 5);
      }
    }

    // 3. Persistent Asphalt Explosion Scorch Decals
    if (this.scorchMarks.length > 0 && vfxAtlas.scorch) {
      ctx.save();
      for (const sc of this.scorchMarks) {
        ctx.globalAlpha = Math.min(0.88, (sc.life / sc.maxLife) * 1.4);
        ctx.drawImage(vfxAtlas.scorch, sc.x - sc.size * 0.5, sc.y - sc.size * 0.5, sc.size, sc.size);
      }
      ctx.restore();
    }

    // 4. Tire Skid Marks & Cyan Nitro Ribbons
    for (let i = 1; i < this.tireMarks.length; i++) {
      const prev = this.tireMarks[i - 1];
      const cur = this.tireMarks[i];
      if (Math.abs(cur.y - prev.y) > 48) continue;
      const a = Math.max(0, cur.life / cur.maxLife);
      ctx.strokeStyle = cur.isNitro
        ? `rgba(56, 189, 248, ${(a * 0.72).toFixed(2)})`
        : `rgba(10, 12, 18, ${(a * 0.45).toFixed(2)})`;
      ctx.lineWidth = cur.isNitro ? 4.8 : 3.5;
      ctx.beginPath();
      ctx.moveTo(prev.x1, prev.y); ctx.lineTo(cur.x1, cur.y);
      ctx.moveTo(prev.x2, prev.y); ctx.lineTo(cur.x2, cur.y);
      ctx.stroke();
    }

    if (timeSlowActive) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
      ctx.fillRect(0, 0, width, height);
    }

    // 5. High-Speed Motion Lines
    ctx.strokeStyle = nitroActive ? 'rgba(56, 189, 248, 0.65)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = nitroActive ? 2.4 : 1.0;
    ctx.beginPath();
    for (const s of this.streaks) {
      const sx = s.x * width, sy = s.y * height;
      const len = nitroActive ? s.len * 2.2 : s.len * 0.6;
      ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + len);
    }
    ctx.stroke();
  }

  /**
   * 3D OVERHEAD PARALLAX LAYER — Drawn AFTER cars & projectiles!
   * Overhead steel highway sign gantries & cloud shadows sweep OVER the action for true 3D depth!
   */
  drawOverhead(ctx, width, height, nitroActive = false) {
    // 1. Drifting Atmospheric Cloud Shadow
    const cloudImg = assets.getImage('assets/env/cloud_shadow.webp');
    if (cloudImg) {
      const periodC = height + 540;
      const cy = ((this.cloudScrollY % periodC) + periodC) % periodC - 260;
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.drawImage(cloudImg, -20, cy, width + 40, width * 0.5);
      ctx.restore();
    }

    // 2. Overhead 3D Steel Highway Gantry Bridge sweeping past every ~1500px!
    const gantryImg = assets.getImage(this.gantryAsset);
    if (gantryImg) {
      const periodG = Math.max(1350, height * 1.9);
      const gy = ((this.overheadScrollY % periodG) + periodG) % periodG - 210;
      if (gy > -200 && gy < height + 80) {
        const gh = Math.round(width * (gantryImg.height / gantryImg.width));
        // Soft overhead light pool cast onto asphalt below the bridge
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = nitroActive ? 'rgba(56, 189, 248, 0.08)' : 'rgba(254, 249, 195, 0.05)';
        ctx.fillRect(width * 0.18, gy + gh * 0.4, width * 0.64, gh * 0.7);
        ctx.restore();
        // Crisp 3D steel gantry arch drawn OVER cars!
        ctx.drawImage(gantryImg, 0, Math.floor(gy), width, gh);
      }
    }

    // 3. Nitro Edge Speed Tunnel Vignette
    if (nitroActive) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 10;
      ctx.strokeRect(0, 0, width, height);
      ctx.restore();
    }
  }
}
