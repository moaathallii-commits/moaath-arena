/**
 * Infinite Evolution — Asset & Muzzle Anchor Loader
 * Loads assets/muzzle_anchors.json and caches all WebP/PNG sprites safely.
 * Future-proof: provides normalized fallback anchors if a newly added item
 * doesn't have an anchor entry yet.
 */

const FALLBACK_CAR_ANCHOR = Object.freeze({
  turretMount: { x: 0, y: -0.04 },
  sideHardpoints: [{ x: -0.19, y: 0.02 }, { x: 0.19, y: 0.02 }],
  exhausts: [{ x: -0.08, y: 0.45 }, { x: 0.08, y: 0.45 }],
  hitbox: { w: 0.34, h: 0.70 }
});

const FALLBACK_WPN_ANCHOR = Object.freeze({
  muzzles: [{ x: 0, y: -0.45 }]
});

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
    this.anchors = {
      cars: {},
      weapons_primary: {},
      weapons_side: {},
      drones: {},
      bosses: {},
      raid_bosses: {}
    };
    this.anchorsLoaded = false;
  }

  async loadAnchors() {
    if (this.anchorsLoaded) return this.anchors;
    try {
      const res = await fetch('assets/muzzle_anchors.json');
      if (res.ok) {
        const json = await res.json();
        this.anchors = { ...this.anchors, ...json };
        this.anchorsLoaded = true;
      }
    } catch (err) {
      console.warn('[AssetLoader] Could not fetch assets/muzzle_anchors.json, using safe defaults:', err.message);
    }
    return this.anchors;
  }

  loadImage(src) {
    if (!src) return Promise.resolve(null);
    const existing = this.images.get(src);
    if (existing) {
      if (existing.ready) return Promise.resolve(existing.img);
      return existing.promise;
    }
    const img = new Image();
    const record = { img, ready: false, failed: false, promise: null };
    record.promise = new Promise((resolve) => {
      img.onload = () => {
        record.ready = true;
        resolve(img);
      };
      img.onerror = () => {
        record.failed = true;
        resolve(null);
      };
      img.src = src;
    });
    this.images.set(src, record);
    return record.promise;
  }

  getImage(src) {
    if (!src) return null;
    const rec = this.images.get(src);
    if (!rec) {
      this.loadImage(src);
      return null;
    }
    return rec.ready && !rec.failed ? rec.img : null;
  }

  async preloadList(paths) {
    await Promise.allSettled(paths.filter(Boolean).map((p) => this.loadImage(p)));
  }

  getCarAnchor(carId) {
    return this.anchors?.cars?.[carId] || FALLBACK_CAR_ANCHOR;
  }

  getPrimaryAnchor(wpnId) {
    return this.anchors?.weapons_primary?.[wpnId] || FALLBACK_WPN_ANCHOR;
  }

  getSideAnchor(wpnId) {
    return this.anchors?.weapons_side?.[wpnId] || FALLBACK_WPN_ANCHOR;
  }

  getDroneAnchor(drnId) {
    return this.anchors?.drones?.[drnId] || FALLBACK_WPN_ANCHOR;
  }

  getBossAnchor(bossId) {
    return this.anchors?.bosses?.[bossId] || this.anchors?.raid_bosses?.[bossId] || FALLBACK_BOSS_ANCHOR;
  }
}

export const assets = new AssetLoader();
