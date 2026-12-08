/**
 * Infinite Evolution — 60fps AAA Highway Renderer, Cached Depth Vignette & Asphalt Scorch Marks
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
    this.roadAsset = 'assets/roads/road_01_desert.webp';
    this.ambientTint = 'rgba(251, 191, 36, 0.05)';
    this.tireMarks = [];
    this.scorchMarks = [];
    this.streaks = Array.from({ length: 20 }, () => ({
      x: 0.18 + Math.random() * 0.64,
      y: Math.random(),
      len: 30 + Math.random() * 52,
      speed: 1.2 + Math.random() * 0.9
    }));
    // Cached static vignette offscreen canvas (rebuilt ONLY on resize!)
    this._vigCanvas = null;
    this._vigW = 0;
    this._vigH = 0;
  }

  setChapter(chapterCfg) {
    this.roadAsset = chapterCfg?.roadAsset || 'assets/roads/road_01_desert.webp';
    this.ambientTint = chapterCfg?.ambientTint || 'rgba(0,0,0,0)';
    this.tireMarks = [];
    this.scorchMarks = [];
    assets.loadImage(this.roadAsset);
  }

  addTireMark(x1, x2, y, isNitro = false) {
    if (this.tireMarks.length > 72) this.tireMarks.splice(0, 2);
    this.tireMarks.push({ x1, x2, y, isNitro, life: isNitro ? 0.48 : 0.36, maxLife: isNitro ? 0.48 : 0.36 });
  }

  addScorchMark(x, y, size = 56) {
    if (this.scorchMarks.length > 18) this.scorchMarks.shift();
    this.scorchMarks.push({ x, y, size, life: 2.5, maxLife: 2.5 });
  }

  _ensureVignetteCache(width, height) {
    if (this._vigCanvas && this._vigW === width && this._vigH === height) return;
    this._vigW = width;
    this._vigH = height;
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const gctx = c.getContext('2d');
    const bounds = getTrackBounds(width);

    const leftGrad = gctx.createLinearGradient(0, 0, bounds.asphaltLeft + 18, 0);
    leftGrad.addColorStop(0, 'rgba(5, 9, 20, 0.72)');
    leftGrad.addColorStop(0.74, 'rgba(5, 9, 20, 0.22)');
    leftGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    gctx.fillStyle = leftGrad;
    gctx.fillRect(0, 0, bounds.asphaltLeft + 18, height);

    const rightGrad = gctx.createLinearGradient(width, 0, bounds.asphaltRight - 18, 0);
    rightGrad.addColorStop(0, 'rgba(5, 9, 20, 0.72)');
    rightGrad.addColorStop(0.74, 'rgba(5, 9, 20, 0.22)');
    rightGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    gctx.fillStyle = rightGrad;
    gctx.fillRect(bounds.asphaltRight - 18, 0, width - (bounds.asphaltRight - 18), height);

    const depthGrad = gctx.createLinearGradient(0, 0, 0, height);
    depthGrad.addColorStop(0, 'rgba(7, 12, 24, 0.34)');
    depthGrad.addColorStop(0.22, 'rgba(7, 12, 24, 0)');
    depthGrad.addColorStop(0.86, 'rgba(7, 12, 24, 0)');
    depthGrad.addColorStop(1, 'rgba(7, 12, 24, 0.38)');
    gctx.fillStyle = depthGrad;
    gctx.fillRect(0, 0, width, height);

    this._vigCanvas = c;
  }

  update(dt, roadSpeedPx) {
    this.scrollY += roadSpeedPx * dt;
    for (let i = this.tireMarks.length - 1; i >= 0; i--) {
      const m = this.tireMarks[i];
      m.y += roadSpeedPx * dt;
      m.life -= dt;
      if (m.life <= 0) this.tireMarks.splice(i, 1);
    }
    for (let i = this.scorchMarks.length - 1; i >= 0; i--) {
      const sc = this.scorchMarks[i];
      sc.y += roadSpeedPx * dt;
      sc.life -= dt;
      if (sc.life <= 0 || sc.y > 1200) this.scorchMarks.splice(i, 1);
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

    // 1. Pre-baked static edge/depth vignette (1 single GPU blit!)
    this._ensureVignetteCache(width, height);
    if (this._vigCanvas) ctx.drawImage(this._vigCanvas, 0, 0);

    // 2. Persistent Asphalt Explosion Scorch Decals
    if (this.scorchMarks.length > 0 && vfxAtlas.scorch) {
      ctx.save();
      for (const sc of this.scorchMarks) {
        ctx.globalAlpha = Math.min(0.85, (sc.life / sc.maxLife) * 1.4);
        ctx.drawImage(vfxAtlas.scorch, sc.x - sc.size * 0.5, sc.y - sc.size * 0.5, sc.size, sc.size);
      }
      ctx.restore();
    }

    // 3. Guardrail Neon Boundary Accents
    const bounds = getTrackBounds(width);
    ctx.strokeStyle = nitroActive ? 'rgba(56, 189, 248, 0.58)' : 'rgba(250, 204, 21, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bounds.asphaltLeft, 0); ctx.lineTo(bounds.asphaltLeft, height);
    ctx.moveTo(bounds.asphaltRight, 0); ctx.lineTo(bounds.asphaltRight, height);
    ctx.stroke();

    // 4. Tire Skid Marks & Cyan Nitro Ribbons
    for (let i = 1; i < this.tireMarks.length; i++) {
      const prev = this.tireMarks[i - 1];
      const cur = this.tireMarks[i];
      if (Math.abs(cur.y - prev.y) > 48) continue;
      const a = Math.max(0, cur.life / cur.maxLife);
      ctx.strokeStyle = cur.isNitro
        ? `rgba(56, 189, 248, ${(a * 0.65).toFixed(2)})`
        : `rgba(10, 12, 18, ${(a * 0.44).toFixed(2)})`;
      ctx.lineWidth = cur.isNitro ? 4.5 : 3.5;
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
    ctx.strokeStyle = nitroActive ? 'rgba(56, 189, 248, 0.58)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = nitroActive ? 2.2 : 1.0;
    ctx.beginPath();
    for (const s of this.streaks) {
      const sx = s.x * width, sy = s.y * height;
      const len = nitroActive ? s.len * 2.1 : s.len * 0.6;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + len);
    }
    ctx.stroke();
  }
}
