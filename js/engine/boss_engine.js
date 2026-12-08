/**
 * Infinite Evolution — 60fps Boss Engine (Zero ctx.filter!)
 */
import { IE_REGISTRY } from '../config/registry.js';
import { assets } from './asset_loader.js';
import { vfxAtlas } from './vfx_atlas.js';
import { audio } from './audio_synth.js';

export class BossEngine {
  constructor() {
    this.active = false;
    this.bossCfg = null;
    this.x = 200; this.y = -140; this.targetY = 132; this.size = 196;
    this.hp = 1000; this.maxHp = 1000;
    this.enrageTimer = 55; this.enraged = false;
    this.fireTimer = 1.4; this.movePhase = 0; this.hitFlash = 0;
  }

  reset() { this.active = false; this.bossCfg = null; this.enraged = false; }

  spawn(bossId, chapterScale, canvasW) {
    const cfg = IE_REGISTRY.getBossSafe(bossId);
    this.bossCfg = cfg;
    this.active = true;
    this.x = canvasW * 0.5; this.y = -130; this.targetY = 134;
    this.size = Math.min(204, canvasW * 0.50);
    this.maxHp = Math.round((cfg.baseHp || 1350) * Math.max(1, chapterScale * 0.85));
    this.hp = this.maxHp;
    this.enrageTimer = cfg.enrageSec || 55;
    this.enraged = false;
    this.fireTimer = 1.5; this.movePhase = 0; this.hitFlash = 0;
    assets.loadImage(cfg.asset);
    audio.playBossWarning();
    audio.setBossMusic(true);
  }

  getHitbox() {
    const anchor = assets.getBossAnchor(this.bossCfg?.id);
    const w = (anchor.hitbox?.w || 0.62) * this.size;
    const h = (anchor.hitbox?.h || 0.72) * this.size;
    return { x: this.x - w * 0.5, y: this.y - h * 0.5, w, h };
  }

  update(dt, canvasW, weaponSys, player) {
    if (!this.active || !this.bossCfg) return;
    const bDt = player.timeDilationTimer > 0 ? dt * 0.32 : dt;
    if (this.y < this.targetY) { this.y += 145 * dt; return; }

    this.movePhase += bDt * (this.enraged ? 1.55 : 0.95);
    this.x = canvasW * 0.5 + Math.sin(this.movePhase) * Math.max(36, canvasW * 0.21);
    if (this.hitFlash > 0) this.hitFlash -= dt;

    this.enrageTimer = Math.max(0, this.enrageTimer - bDt);
    if (this.enrageTimer <= 0 && !this.enraged) {
      this.enraged = true;
      audio.playBossWarning();
    }

    this.fireTimer -= bDt;
    if (this.fireTimer <= 0) {
      this.fireTimer = this.enraged ? 0.75 : 1.25;
      this._firePattern(weaponSys, player);
    }
  }

  _firePattern(weaponSys, player) {
    const anchor = assets.getBossAnchor(this.bossCfg.id);
    const muzzles = anchor.mainMuzzles || [{ x: -0.1, y: 0.45 }, { x: 0.1, y: 0.45 }];
    const color = this.enraged ? '#ef4444' : (this.bossCfg.accentColor || '#f59e0b');
    const dmg = this.enraged ? 24 : 15;

    for (const m of muzzles) {
      const mx = this.x + m.x * this.size;
      const my = this.y + m.y * this.size;
      const spread = this.enraged ? [-0.26, 0, 0.26] : [-0.14, 0.14];
      for (const ang of spread) {
        const spd = this.enraged ? 335 : 270;
        weaponSys.spawnEnemyBullet(mx, my, Math.sin(ang) * spd, Math.cos(ang) * spd, dmg, color, 7);
      }
    }

    for (const t of [anchor.leftTurret, anchor.rightTurret].filter(Boolean)) {
      const tx = this.x + t.x * this.size;
      const ty = this.y + t.y * this.size;
      const dx = player.x - tx;
      const dy = Math.max(60, player.y - ty);
      const len = Math.hypot(dx, dy);
      weaponSys.spawnEnemyBullet(tx, ty, (dx / len) * 285, (dy / len) * 285, dmg * 0.85, '#f43f5e', 6);
    }
  }

  draw(ctx) {
    if (!this.active || !this.bossCfg) return;
    const img = assets.getImage(this.bossCfg.asset);
    ctx.save();
    ctx.translate(this.x, this.y);

    // Boss ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath(); ctx.ellipse(12, 18, this.size * 0.34, this.size * 0.38, 0, 0, Math.PI * 2); ctx.fill();

    if (this.enraged) {
      const rGlow = vfxAtlas.getGlow('#ef4444');
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.55;
      ctx.drawImage(rGlow, -this.size * 0.72, -this.size * 0.72, this.size * 1.44, this.size * 1.44);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    if (img) ctx.drawImage(img, -this.size * 0.5, -this.size * 0.5, this.size, this.size);

    if (this.hitFlash > 0 && vfxAtlas.hitFlash) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.65;
      ctx.drawImage(vfxAtlas.hitFlash, -this.size * 0.45, -this.size * 0.45, this.size * 0.9, this.size * 0.9);
    }
    ctx.restore();
  }
}
