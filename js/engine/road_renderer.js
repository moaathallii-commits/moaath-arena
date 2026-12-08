/**
 * Infinite Evolution — AAA Highway Renderer, Strict Asphalt Track Bounds & Tire Trails
 * Exact pixel-measured asphalt interior across road_01..road_14: [17.5% .. 82.5%] of width.
 */
import { assets } from './asset_loader.js';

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
    asphaltLeft,
    asphaltRight,
    asphaltW,
    laneWidth,
    laneCenters,
    // Safe center bounds so NO vehicle tires or fenders EVER cross the metal guardrails!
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
    this.streaks = Array.from({ length: 24 }, () => ({
      x: 0.18 + Math.random() * 0.64,
      y: Math.random(),
      len: 30 + Math.random() * 54,
      speed: 1.2 + Math.random() * 0.9
    }));
    this.dust = Array.from({ length: 20 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 1.2 + Math.random() * 2.2,
      speed: 1.35 + Math.random() * 0.65,
      alpha: 0.14 + Math.random() * 0.22
    }));
    this.lightPhase = 0;
  }

  setChapter(chapterCfg) {
    this.roadAsset = chapterCfg?.roadAsset || 'assets/roads/road_01_desert.webp';
    this.ambientTint = chapterCfg?.ambientTint || 'rgba(0,0,0,0)';
    this.tireMarks = [];
    assets.loadImage(this.roadAsset);
  }

  addTireMark(x1, x2, y, isNitro = false) {
    if (this.tireMarks.length > 90) this.tireMarks.splice(0, 2);
    this.tireMarks.push({ x1, x2, y, isNitro, life: isNitro ? 0.55 : 0.42, maxLife: isNitro ? 0.55 : 0.42 });
  }

  update(dt, roadSpeedPx) {
    this.scrollY += roadSpeedPx * dt;
    this.lightPhase += dt * 1.2;

    for (let i = this.tireMarks.length - 1; i >= 0; i--) {
      const m = this.tireMarks[i];
      m.y += roadSpeedPx * dt;
      m.life -= dt;
      if (m.life <= 0) this.tireMarks.splice(i, 1);
    }

    for (const s of this.streaks) {
      s.y += (roadSpeedPx * s.speed * dt) / 760;
      if (s.y > 1.15) { s.y = -0.15; s.x = 0.18 + Math.random() * 0.64; }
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

    const bounds = getTrackBounds(width);

    // 1. Sleek Edge Vignette (softens outer desert/bridge edges & creates AAA focal depth on track!)
    const leftGrad = ctx.createLinearGradient(0, 0, bounds.asphaltLeft + 18, 0);
    leftGrad.addColorStop(0, 'rgba(5, 9, 20, 0.72)');
    leftGrad.addColorStop(0.72, 'rgba(5, 9, 20, 0.22)');
    leftGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, bounds.asphaltLeft + 18, height);

    const rightGrad = ctx.createLinearGradient(width, 0, bounds.asphaltRight - 18, 0);
    rightGrad.addColorStop(0, 'rgba(5, 9, 20, 0.72)');
    rightGrad.addColorStop(0.72, 'rgba(5, 9, 20, 0.22)');
    rightGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(bounds.asphaltRight - 18, 0, width - (bounds.asphaltRight - 18), height);

    // 2. Top-to-bottom atmospheric depth glaze + subtle glossy asphalt sheen
    const depthGrad = ctx.createLinearGradient(0, 0, 0, height);
    depthGrad.addColorStop(0, 'rgba(7, 12, 24, 0.36)');
    depthGrad.addColorStop(0.25, 'rgba(7, 12, 24, 0)');
    depthGrad.addColorStop(0.85, 'rgba(7, 12, 24, 0)');
    depthGrad.addColorStop(1, 'rgba(7, 12, 24, 0.42)');
    ctx.fillStyle = depthGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle moving sunlight / highway specular band
    const sheenY = ((this.scrollY * 0.45) % (height + 260)) - 130;
    const sheenGrad = ctx.createLinearGradient(0, sheenY - 80, 0, sheenY + 80);
    sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sheenGrad.addColorStop(0.5, 'rgba(255,255,255,0.045)');
    sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(bounds.asphaltLeft, sheenY - 80, bounds.asphaltW, 160);

    // 3. Guardrail Neon Boundary Accents (gives razor-clear visual feedback of track edges!)
    ctx.save();
    ctx.strokeStyle = nitroActive ? 'rgba(56, 189, 248, 0.55)' : 'rgba(250, 204, 21, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bounds.asphaltLeft, 0); ctx.lineTo(bounds.asphaltLeft, height);
    ctx.moveTo(bounds.asphaltRight, 0); ctx.lineTo(bounds.asphaltRight, height);
    ctx.stroke();
    ctx.restore();

    // 4. Tire Skid Marks & Cyan Nitro Ribbons
    for (let i = 1; i < this.tireMarks.length; i++) {
      const prev = this.tireMarks[i - 1];
      const cur = this.tireMarks[i];
      if (Math.abs(cur.y - prev.y) > 48) continue;
      const a = Math.max(0, cur.life / cur.maxLife);
      ctx.save();
      if (cur.isNitro) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(56, 189, 248, ${(a * 0.62).toFixed(2)})`;
        ctx.lineWidth = 5;
      } else {
        ctx.strokeStyle = `rgba(10, 12, 18, ${(a * 0.45).toFixed(2)})`;
        ctx.lineWidth = 4;
      }
      ctx.beginPath();
      ctx.moveTo(prev.x1, prev.y); ctx.lineTo(cur.x1, cur.y);
      ctx.moveTo(prev.x2, prev.y); ctx.lineTo(cur.x2, cur.y);
      ctx.stroke();
      ctx.restore();
    }

    if (this.ambientTint) {
      ctx.fillStyle = this.ambientTint;
      ctx.fillRect(0, 0, width, height);
    }
    if (timeSlowActive) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
      ctx.fillRect(0, 0, width, height);
    }

    // 5. Parallax Dust & High-Speed Motion Lines
    ctx.save();
    for (const d of this.dust) {
      ctx.fillStyle = `rgba(255, 245, 220, ${d.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(d.x * width, d.y * height, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = nitroActive ? 'rgba(56, 189, 248, 0.65)' : 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = nitroActive ? 2.4 : 1.0;
    for (const s of this.streaks) {
      const sx = s.x * width, sy = s.y * height;
      const len = nitroActive ? s.len * 2.2 : s.len * 0.6;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + len); ctx.stroke();
    }
    if (nitroActive) {
      const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.22, width * 0.5, height * 0.5, height * 0.68);
      vig.addColorStop(0, 'rgba(56, 189, 248, 0)');
      vig.addColorStop(1, 'rgba(14, 165, 233, 0.30)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}
