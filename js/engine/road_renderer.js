/**
 * Infinite Evolution — High-Speed Road Renderer with Parallax Dust & Nitro Tunnel
 */
import { assets } from './asset_loader.js';

export class RoadRenderer {
  constructor() {
    this.scrollY = 0;
    this.roadAsset = 'assets/roads/road_01_desert.webp';
    this.ambientTint = 'rgba(251, 191, 36, 0.05)';
    this.streaks = Array.from({ length: 22 }, () => ({
      x: Math.random(), y: Math.random(),
      len: 28 + Math.random() * 48,
      speed: 1.15 + Math.random() * 0.95
    }));
    this.dust = Array.from({ length: 24 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 1.2 + Math.random() * 2.4,
      speed: 1.35 + Math.random() * 0.65,
      alpha: 0.16 + Math.random() * 0.24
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
      if (s.y > 1.15) { s.y = -0.15; s.x = 0.06 + Math.random() * 0.88; }
    }
    for (const d of this.dust) {
      d.y += (roadSpeedPx * d.speed * dt) / 680;
      if (d.y > 1.1) { d.y = -0.08; d.x = Math.random(); }
    }
  }

  draw(ctx, width, height, nitroActive = false, timeSlowActive = false) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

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

    if (this.ambientTint) {
      ctx.fillStyle = this.ambientTint;
      ctx.fillRect(0, 0, width, height);
    }

    // Kronos Time Dilation cool violet glaze
    if (timeSlowActive) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
      ctx.fillRect(0, 0, width, height);
    }

    // Parallax dust / ember motes
    ctx.save();
    for (const d of this.dust) {
      ctx.fillStyle = `rgba(255, 245, 220, ${d.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(d.x * width, d.y * height, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Speed lines & Nitro edge vignette
    ctx.strokeStyle = nitroActive ? 'rgba(56, 189, 248, 0.62)' : 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = nitroActive ? 2.6 : 1.1;
    for (const s of this.streaks) {
      const sx = s.x * width;
      const sy = s.y * height;
      const len = nitroActive ? s.len * 2.1 : s.len * 0.65;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + len);
      ctx.stroke();
    }

    if (nitroActive) {
      const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.25, width * 0.5, height * 0.5, height * 0.68);
      vig.addColorStop(0, 'rgba(56, 189, 248, 0)');
      vig.addColorStop(1, 'rgba(14, 165, 233, 0.26)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}
