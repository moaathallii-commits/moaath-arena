/**
 * Infinite Evolution — Pre-Rendered Offscreen VFX & Decal Atlas (True 60fps Mobile Engine)
 * Eliminates expensive per-frame createRadialGradient / ctx.filter calls on Android WebView.
 * Every glow, enemy plasma orb, coin halo, explosion fireball, smoke puff, and asphalt scorch mark
 * is baked ONCE to tiny offscreen canvases and blitted at native GPU speed.
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

class VfxAtlas {
  constructor() {
    this.glows = new Map();
    this.orbs = new Map();
    this.ready = false;
    this.smokeDark = null;
    this.smokeLight = null;
    this.scorch = null;
    this.hitFlash = null;
    this.fireball = null;
    this.coinGlow = null;
    this.pickupGlow = null;
    this.enemyBullet = null;
  }

  init() {
    if (this.ready) return;
    this.ready = true;

    this.smokeDark = this._bakeRadial(48, [
      [0, 'rgba(20, 24, 34, 0.72)'],
      [0.55, 'rgba(28, 34, 46, 0.34)'],
      [1, 'rgba(20, 24, 34, 0)']
    ]);
    this.smokeLight = this._bakeRadial(40, [
      [0, 'rgba(226, 232, 240, 0.45)'],
      [0.55, 'rgba(203, 213, 225, 0.18)'],
      [1, 'rgba(226, 232, 240, 0)']
    ]);
    this.scorch = this._bakeScorch(72);
    this.hitFlash = this._bakeRadial(64, [
      [0, 'rgba(255, 255, 255, 0.92)'],
      [0.45, 'rgba(254, 249, 195, 0.45)'],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
    this.fireball = this._bakeRadial(96, [
      [0, 'rgba(255, 255, 255, 1)'],
      [0.24, 'rgba(254, 240, 138, 0.96)'],
      [0.54, 'rgba(249, 115, 22, 0.78)'],
      [0.82, 'rgba(220, 38, 38, 0.32)'],
      [1, 'rgba(0, 0, 0, 0)']
    ]);
    this.coinGlow = this._bakeRadial(48, [
      [0, 'rgba(250, 204, 21, 0.52)'],
      [0.6, 'rgba(245, 158, 11, 0.18)'],
      [1, 'rgba(250, 204, 21, 0)']
    ]);
    this.pickupGlow = this._bakeRadial(52, [
      [0, 'rgba(56, 189, 248, 0.56)'],
      [0.6, 'rgba(14, 165, 233, 0.2)'],
      [1, 'rgba(56, 189, 248, 0)']
    ]);
    this.enemyBullet = this._bakeEnemyBullet('#f43f5e');
  }

  _bakeRadial(size, stops) {
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    const r = size * 0.5;
    const g = ctx.createRadialGradient(r, r, 1, r, r, r);
    for (const [pos, col] of stops) g.addColorStop(pos, col);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return c;
  }

  _bakeScorch(size) {
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    const r = size * 0.5;
    const g = ctx.createRadialGradient(r, r, 2, r, r, r);
    g.addColorStop(0, 'rgba(8, 10, 14, 0.84)');
    g.addColorStop(0.5, 'rgba(15, 18, 24, 0.56)');
    g.addColorStop(0.8, 'rgba(30, 20, 15, 0.22)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(r, r, r, 0, Math.PI * 2);
    ctx.fill();
    // Subtle radial blast streaks
    ctx.strokeStyle = 'rgba(10, 12, 16, 0.48)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      ctx.beginPath();
      ctx.moveTo(r + Math.cos(a) * 6, r + Math.sin(a) * 6);
      ctx.lineTo(r + Math.cos(a) * (r - 4), r + Math.sin(a) * (r - 4));
      ctx.stroke();
    }
    return c;
  }

  _bakeEnemyBullet(color) {
    const size = 32;
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    const r = size * 0.5;
    // Outer dark contrast rim so it pops over desert/neon/ice!
    ctx.fillStyle = 'rgba(10, 4, 16, 0.9)';
    ctx.beginPath(); ctx.arc(r, r, 11.5, 0, Math.PI * 2); ctx.fill();
    // Luminous colored core
    const g = ctx.createRadialGradient(r, r, 1, r, r, 10);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, color);
    g.addColorStop(1, 'rgba(244, 63, 94, 0.25)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(r, r, 10, 0, Math.PI * 2); ctx.fill();
    return c;
  }

  getGlow(color = '#fde047') {
    if (!this.ready) this.init();
    if (this.glows.has(color)) return this.glows.get(color);
    const c = makeCanvas(48, 48);
    const ctx = c.getContext('2d');
    const r = 24;
    const g = ctx.createRadialGradient(r, r, 1, r, r, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 48, 48);
    this.glows.set(color, c);
    return c;
  }

  getEnemyBullet(color = '#f43f5e') {
    if (!this.ready) this.init();
    if (this.orbs.has(color)) return this.orbs.get(color);
    const c = this._bakeEnemyBullet(color);
    this.orbs.set(color, c);
    return c;
  }
}

export const vfxAtlas = new VfxAtlas();
