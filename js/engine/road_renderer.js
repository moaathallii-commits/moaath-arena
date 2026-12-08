/**
 * Infinite Evolution — Seamless Vertical Road & Environment Renderer
 * Supports 512x1024 seamless textures + Nitro speed streaks.
 */
import { assets } from './asset_loader.js';

export class RoadRenderer {
  constructor() {
    this.scrollY = 0;
    this.roadAsset = 'assets/roads/road_01_desert.webp';
    this.ambientTint = 'rgba(251, 191, 36, 0.05)';
    this.streaks = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 26 + Math.random() * 44,
      speed: 1.1 + Math.random() * 0.9
    }));
  }

  setChapter(chapterCfg) {
    this.roadAsset = chapterCfg?.roadAsset || 'assets/roads/road_01_desert.webp';
    this.ambientTint = chapterCfg?.ambientTint || 'rgba(0,0,0,0)';
    assets.loadImage(this.roadAsset);
  }

  update(dt, roadSpeedPx) {
    this.scrollY += roadSpeedPx * dt;
    for (const s of this.streaks) {
      s.y += (roadSpeedPx * s.speed * dt) / 760;
      if (s.y > 1.15) {
        s.y = -0.15;
        s.x = 0.08 + Math.random() * 0.84;
      }
    }
  }

  draw(ctx, width, height, nitroActive = false) {
    const img = assets.getImage(this.roadAsset);
    if (img) {
      const tileH = Math.round(width * (img.height / img.width));
      const offset = ((this.scrollY % tileH) + tileH) % tileH;
      for (let y = offset - tileH; y < height + tileH; y += tileH) {
        ctx.drawImage(img, 0, Math.floor(y), width, tileH + 1);
      }
    } else {
      // Crisp procedural highway fallback while texture finishes loading
      ctx.fillStyle = '#131b2c';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(width * 0.1, 0, width * 0.8, height);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 4;
      ctx.setLineDash([28, 28]);
      ctx.lineDashOffset = -this.scrollY;
      ctx.beginPath();
      ctx.moveTo(width * 0.5, 0);
      ctx.lineTo(width * 0.5, height);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Subtle chapter atmosphere glaze
    if (this.ambientTint) {
      ctx.fillStyle = this.ambientTint;
      ctx.fillRect(0, 0, width, height);
    }

    // Speed lines during normal cruise or intense Nitro boost
    ctx.save();
    ctx.strokeStyle = nitroActive ? 'rgba(56, 189, 248, 0.52)' : 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = nitroActive ? 2.5 : 1.2;
    for (const s of this.streaks) {
      const sx = s.x * width;
      const sy = s.y * height;
      const len = nitroActive ? s.len * 1.9 : s.len * 0.65;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + len);
      ctx.stroke();
    }
    ctx.restore();
  }
}
