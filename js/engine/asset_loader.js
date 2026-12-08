/**
 * Infinite Evolution — Asset & Muzzle Anchor Loader (Future-Proof Safe Fallbacks)
 */
const FALLBACK_CAR_ANCHOR = Object.freeze({
  turretMount: { x: 0, y: -0.04 },
  sideHardpoints: [{ x: -0.19, y: 0.02 }, { x: 0.19, y: 0.02 }],
  exhausts: [{ x: -0.08, y: 0.45 }, { x: 0.08, y: 0.45 }],
  hitbox: { w: 0.34, h: 0.70 }
});
const FALLBACK_WPN_ANCHOR = Object.freeze({ muzzles: [{ x: 0, y: -0.45 }] });
const FALLBACK_SIDE_ANCHOR = Object.freeze({ muzzles: [{ x: -0.13, y: -0.45 }, { x: 0.13, y: -0.45 }] });
const FALLBACK_BOSS_ANCHOR = Object.freeze({
  core: { x: 0, y: 0 },
  leftTurret: { x: -0.22, y: 0.16 },
  rightTurret: { x: 0.22, y: 0.16 },
  mainMuzzles: [{ x: -0.10, y: 0.46 }, { x: 0.10, y: 0.46 }],
  hitbox: { w: 0.62, h: 0.75 }
});

class AssetLoader {
  constructor() {
    this.images = new Map();
    this.anchors = { cars: {}, weapons_primary: {}, weapons_side: {}, drones: {}, bosses: {}, raid_bosses: {} };
    this.anchorsLoaded = false;
  }

  async loadAnchors() {
    if (this.anchorsLoaded) return this.anchors;
    try {
      const res = await fetch('assets/muzzle_anchors.json');
      if (res.ok) {
        this.anchors = { ...this.anchors, ...(await res.json()) };
        this.anchorsLoaded = true;
      }
    } catch (err) {
      console.warn('[AssetLoader] Using fallback anchors:', err.message);
    }
    return this.anchors;
  }

  loadImage(src) {
    if (!src) return Promise.resolve(null);
    const existing = this.images.get(src);
    if (existing) return existing.ready ? Promise.resolve(existing.img) : existing.promise;
    const img = new Image();
    const record = { img, ready: false, failed: false, promise: null };
    record.promise = new Promise((resolve) => {
      img.onload = () => { record.ready = true; resolve(img); };
      img.onerror = () => { record.failed = true; resolve(null); };
      img.src = src;
    });
    this.images.set(src, record);
    return record.promise;
  }

  getImage(src) {
    if (!src) return null;
    const rec = this.images.get(src);
    if (!rec) { this.loadImage(src); return null; }
    return rec.ready && !rec.failed ? rec.img : null;
  }

  async preloadList(paths) {
    await Promise.allSettled(paths.filter(Boolean).map((p) => this.loadImage(p)));
  }

  getCarAnchor(id) { return this.anchors?.cars?.[id] || FALLBACK_CAR_ANCHOR; }
  getPrimaryAnchor(id) { return this.anchors?.weapons_primary?.[id] || FALLBACK_WPN_ANCHOR; }
  getSideAnchor(id) { return this.anchors?.weapons_side?.[id] || FALLBACK_SIDE_ANCHOR; }
  getDroneAnchor(id) { return this.anchors?.drones?.[id] || FALLBACK_WPN_ANCHOR; }
  getBossAnchor(id) { return this.anchors?.bosses?.[id] || this.anchors?.raid_bosses?.[id] || FALLBACK_BOSS_ANCHOR; }
}

export const assets = new AssetLoader();
