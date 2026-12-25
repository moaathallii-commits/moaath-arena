import { MYTHIC_ITEMS } from './fusion_catalog.js';
/**
 * Infinite Evolution — Future-Proof Dynamic Content Registry (v2.1.8 #224)
 * Patch-Only:
 * - Aligns default defeat_keep_coins_ratio to 0.25 (matching Worker & Economy)
 * - Preserves client-side 100-pattern weapon visual identity (vfxFamily, basePatternId, perkAr/En)
 *   when merging Worker live catalog payloads unless explicitly overridden in prices_override.
 */
import { bus } from '../core/event_bus.js';
import { SIEGE_ITEMS_15 } from './siege_arsenal_v450.js';

export const STAGES_PER_CHAPTER = 7;

function normalizeUnifiedDirectPrice(entity) {
  if (!entity || !entity.coinPrice || entity.coinPrice <= 0) {
    if (entity) { entity.directPriceSyp = 0; entity.directPriceUsd = 0; }
    return entity;
  }
  const mult = entity.tier === 'leg' ? 0.8 : (entity.tier === 'vip' ? 0.85 : 1);
  const syp = entity.tier === 'std'
    ? Math.round(entity.coinPrice)
    : Math.max(5, Math.round((entity.coinPrice * mult) / 5) * 5);
  entity.directPriceSyp = syp;
  entity.directPriceUsd = Number((syp / 150).toFixed(2));
  return entity;
}

class ContentRegistry {
  constructor() {
    this.items = new Map();
    this.commanders = new Map();
    this.chapters = new Map();
    this.bosses = new Map();
    this.vfxFamilies = new Map();
    this.coinPacks = [];
    this.liveConfig = {
      usd_to_syp: 150,
      coins_per_syp: 1,
      instant_charge_price_coins: 60,
      revive_price_coins: 30,
      defeat_keep_coins_ratio: 0.25,
      salvage_free_ratio: 0.70,
      salvage_ad_ratio: 0.90,
      test_drive_cooldown_hours: 24,
      referral_enabled: true,
      referral_rate: 0.02,
      referral_tz_offset_hours: 3,
      ult_cooldowns_sec: [30, 60, 90],
      sham_cash_wallet: {
        name: 'معاذ العلي',
        id: 'da3e13cd8a2ef2af282445e148df9599',
        whatsapp: '963965461504'
      }
    };
  }

  registerItem(item) { if (item?.id) this.items.set(item.id, normalizeUnifiedDirectPrice({ ...item })); }
  registerItems(list) { for (const it of list) this.registerItem(it); }
  registerCommander(cmd) { if (cmd?.id) this.commanders.set(cmd.id, normalizeUnifiedDirectPrice({ ...cmd })); }
  registerChapter(ch) { if (ch?.chapter) this.chapters.set(ch.chapter, { ...ch }); }
  registerBoss(boss) { if (boss?.id) this.bosses.set(boss.id, { ...boss }); }
  registerVfxFamily(f) { if (f?.id) this.vfxFamilies.set(f.id, { ...f }); }
  setCoinPacks(packs) { this.coinPacks = Array.isArray(packs) ? packs : []; }

  applyLivePayload(payload) {
    if (!payload) return;
    if (payload.config) {
      this.liveConfig = {
        ...this.liveConfig,
        ...payload.config,
        sham_cash_wallet: { ...this.liveConfig.sham_cash_wallet, ...(payload.config.sham_cash_wallet || {}) }
      };
    }
    if (Array.isArray(payload.catalog?.coinPacks)) {
      this.coinPacks = payload.catalog.coinPacks;
    }
    const overrides = payload.config?.prices_override || {};
    for (const [id, item] of Object.entries(payload.catalog?.items || {})) {
      const existing = this.items.get(id) || {};
      const ov = overrides[id] || {};
      const merged = { ...existing, ...item, ...ov, id };
      if (existing.vfxFamily && !ov.vfxFamily) merged.vfxFamily = existing.vfxFamily;
      if (existing.basePatternId && !ov.basePatternId) merged.basePatternId = existing.basePatternId;
      if (existing.perkAr && !ov.perkAr) merged.perkAr = existing.perkAr;
      if (existing.perkEn && !ov.perkEn) merged.perkEn = existing.perkEn;
      if (!ov.directPriceSyp) normalizeUnifiedDirectPrice(merged);
      this.items.set(id, merged);
    }
    for (const [id, cmd] of Object.entries(payload.catalog?.commanders || {})) {
      const existing = this.commanders.get(id) || {};
      const mCmd = { ...existing, ...cmd, ...(overrides[id] || {}), id };
      if (!overrides[id]?.directPriceSyp) normalizeUnifiedDirectPrice(mCmd);
      this.commanders.set(id, mCmd);
    }
    for (const [id, boss] of Object.entries(payload.config?.extensions?.bosses || {})) {
      const existing = this.bosses.get(id) || {};
      this.bosses.set(id, { ...existing, ...boss, id });
    }
    bus.emit('registry:updated', this);
  }

  getItemSafe(id, fallbackSlot = 'car') {
    if (id && this.items.has(id)) return this.items.get(id);
    const defaults = { car: 'car_std_01', primary: 'wpn_pri_std_01', side: 'wpn_side_std_01', armor: 'arm_std_01', drone: null };
    const fbId = defaults[fallbackSlot];
    return fbId ? this.items.get(fbId) : null;
  }

  getItemsBySlot(slot, tierFilter = 'all') {
    const tierOrder = { std: 0, vip: 1, leg: 2, mythic: 3 };
    return Array.from(this.items.values())
      .filter((it) => it.slot === slot && (tierFilter === 'all' || it.tier === tierFilter))
      .sort((a, b) => (tierOrder[a.tier] - tierOrder[b.tier]) || ((a.index || 0) - (b.index || 0)));
  }

  getCommanderSafe(id) {
    if (id && this.commanders.has(id)) return this.commanders.get(id);
    return this.commanders.get('cmd_01_tariq') || Array.from(this.commanders.values())[0] || null;
  }

  getAllCommanders() { return Array.from(this.commanders.values()); }
  getChapterSafe(ch) { return this.chapters.get(ch) || this.chapters.get(1); }
  getAllChapters() { return Array.from(this.chapters.values()).sort((a, b) => a.chapter - b.chapter); }
    getMaxCampaignStage() { return Math.max(STAGES_PER_CHAPTER, this.chapters.size * STAGES_PER_CHAPTER); }
      getMaxStage() { return this.getMaxCampaignStage(); }
  getBossSafe(id) { return (id && this.bosses.get(id)) || this.bosses.get('boss_01_juggernaut'); }
}

export const IE_REGISTRY = new ContentRegistry();
IE_REGISTRY.registerItems(SIEGE_ITEMS_15);
IE_REGISTRY.registerItems(Object.values(MYTHIC_ITEMS));
