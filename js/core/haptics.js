/**
 * Infinite Evolution — Capacitor Haptics + Web Vibration Bridge (Decision 20)
 * Tactile feedback for explosions, turbo, near miss, UI clicks & victory star slams.
 */
class HapticsController {
  constructor() {
    this.enabled = localStorage.getItem('ie_haptics') !== '0';
    this.lastPulseAt = 0;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    localStorage.setItem('ie_haptics', this.enabled ? '1' : '0');
  }

  _plugin() {
    return window.Capacitor?.Plugins?.Haptics || null;
  }

  _canFire(minGapMs = 45) {
    if (!this.enabled) return false;
    const now = performance.now();
    if (now - this.lastPulseAt < minGapMs) return false;
    this.lastPulseAt = now;
    return true;
  }

  light() {
    if (!this._canFire(45)) return;
    const h = this._plugin();
    if (h?.impact) { h.impact({ style: 'LIGHT' }).catch(() => {}); return; }
    try { navigator.vibrate?.(10); } catch { /* ignore */ }
  }

  medium() {
    if (!this._canFire(70)) return;
    const h = this._plugin();
    if (h?.impact) { h.impact({ style: 'MEDIUM' }).catch(() => {}); return; }
    try { navigator.vibrate?.(22); } catch { /* ignore */ }
  }

  heavy() {
    if (!this._canFire(110)) return;
    const h = this._plugin();
    if (h?.impact) { h.impact({ style: 'HEAVY' }).catch(() => {}); return; }
    try { navigator.vibrate?.(42); } catch { /* ignore */ }
  }

  success() {
    if (!this._canFire(120)) return;
    const h = this._plugin();
    if (h?.notification) { h.notification({ type: 'SUCCESS' }).catch(() => {}); return; }
    try { navigator.vibrate?.([18, 40, 28]); } catch { /* ignore */ }
  }

  directionalImpact(dirX = 0, intensity = 1.0) {
    if (intensity >= 1.35) { this.heavy(); return; }
    if (intensity >= 0.75 || Math.abs(dirX) > 0.4) { this.medium(); return; }
    this.light();
  }
}

export const haptics = new HapticsController();
