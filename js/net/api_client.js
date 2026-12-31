/**
 * Infinite Evolution — Unified Worker API Client (Phase 2 v1.1.0 #201)
 */
import { bus } from '../core/event_bus.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcUpgradeCost, scoreItemPower, getOverchargeSpecs, ENERGY_MAX_FREE, ENERGY_REGEN_MS, ENERGY_AD_DAILY_MAX, calcEnergyPurchaseCosts } from '../config/catalog.js';
import { MYTHIC_FUSION_RECIPES, MYTHIC_SHARD_PACKS, FUSION_REFUND_RATE, isItemEligibleForReq, computeFusionRefund, getMythicShardsBalance } from '../config/fusion_catalog.js';
import { calcCommanderUpgradeCost } from '../config/commanders.js';
import { CRATE_MAP, rollCrateOffline, findCosmeticDef } from '../config/meta_d2.js';
import { LOGIN_STREAK_7, DAILY_MISSIONS, DAILY_BONUS_CHEST, SEASON_PASS_CONFIG, SEASON_PASS_TIERS, getSyriaDayKey } from '../config/liveops_e1.js';
import { ENDLESS_CONFIG, RAID_BOSS_MAP, ACHIEVEMENT_MAP, CLAN_CREATE_COST, CLAN_WEEKLY_TARGET_DMG, CLAN_WEEKLY_CHEST_REWARD, resolveLeagueTier, getAchievementMetricValue, getSyriaWeekKey } from '../config/endgame_e2.js';

export const WORKER_BASE_URL = 'https://moaath-arena-worker.moaathallii.workers.dev';

const STORAGE_KEYS = {
  token: 'ie_auth_token_v1',
  player: 'ie_player_cache_v1',
  queue: 'ie_pending_runs_v1',
  refStats: 'ie_ref_stats_cache_v1'
};

function generateLocalCode(uid) {
  const clean = (uid || 'LOCAL1').replace(/[^A-Z0-9]/gi, '').toUpperCase();
  return `IE-${(clean + '7K9M2P').slice(0, 6)}`;
}

function createDefaultLocalPlayer() {
  const uid = `loc_${Date.now().toString(36)}`;
  return {
    uid, schemaVersion: 3, prologueDone: false, clanId: null,
    displayName: 'بطل الطريق', isGuest: true,
    lang: localStorage.getItem('ie_lang') || 'ar',
    createdAt: Date.now(),
    coins: 0, instantCharges: 1, directTickets: 0,
    campaignStage: 1, bestEndlessMeters: 0, firstBossKills: {},
    overchargeCapacitorLevel: 1, stageMedals: {},
    energy: ENERGY_MAX_FREE, energyUpdatedAt: Date.now(),
    energyPurchasesToday: 0, energyPurchaseDay: null, energyAdsToday: 0, energyAdDay: null,
    testDriveLastAt: 0, activeTestDrive: null,
    equipped: {
      car: 'car_std_01', primary: 'wpn_pri_std_01', side: 'wpn_side_std_01',
      armor: 'arm_std_01', drone: null, commander: 'cmd_01_tariq'
    },
    owned: {
      car_std_01: { level: 1, spentCoins: 0 },
      wpn_pri_std_01: { level: 1, spentCoins: 0 },
      wpn_side_std_01: { level: 1, spentCoins: 0 },
      arm_std_01: { level: 1, spentCoins: 0 }
    },
    commanders: {
      cmd_01_tariq: { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } },
      cmd_02_lina: { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } }
    },
    custom_vault: {},
    referralCode: generateLocalCode(uid),
    referredBy: null, referralCarryOver: 0, referralTotalEarned: 0,
    pendingReferralPopup: null, extensions: {}
  };
}

class ApiClient {
  constructor() {
    this.token = localStorage.getItem(STORAGE_KEYS.token) || '';
    this.online = false;
    this.player = this._loadJson(STORAGE_KEYS.player) || createDefaultLocalPlayer();
    this.cachedRefStats = this._loadJson(STORAGE_KEYS.refStats) || null;
    // Anti-Clock-Tamper Monotonic Clock Anchors (immune to phone clock manipulation!)
    this._serverAnchorMs = 0;
    this._perfAnchorMs = 0;
    this._clockTampered = false;
    this._checkStoredClockIntegrity();
  }

  _checkStoredClockIntegrity() {
    try {
      const lastKnown = Number(localStorage.getItem('ie_last_server_ms') || 0);
      const now = Date.now();
      if (lastKnown > 0 && now < lastKnown - 120000) {
        this._clockTampered = true;
      }
    } catch { /* ignore */ }
  }

  _syncServerClock(serverTimeMs) {
    const ms = Number(serverTimeMs);
    if (!ms || ms < 1700000000000) return;
    this._serverAnchorMs = ms;
    this._perfAnchorMs = performance.now();
    this._clockTampered = false;
    try { localStorage.setItem('ie_last_server_ms', String(ms)); } catch { /* ignore */ }
  }

  getTrustedNowMs() {
    if (this._serverAnchorMs > 0) {
      return Math.round(this._serverAnchorMs + (performance.now() - this._perfAnchorMs));
    }
    const lastKnown = Number(localStorage.getItem('ie_last_server_ms') || 0);
    return Math.max(lastKnown, Date.now());
  }

  _getSyriaDayKey(nowMs) {
    const d = new Date(nowMs + 3 * 3600 * 1000);
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  }

  getEnergyState() {
    const p = this.player || {};
    const maxFree = Number(IE_REGISTRY.liveConfig?.energy_max_free ?? ENERGY_MAX_FREE);
    const regenMs = Number(IE_REGISTRY.liveConfig?.energy_regen_ms ?? ENERGY_REGEN_MS);
    const adMax = Number(IE_REGISTRY.liveConfig?.energy_ad_daily_max ?? ENERGY_AD_DAILY_MAX);
    const hasServerClock = this._serverAnchorMs > 0;
    const now = this.getTrustedNowMs();
    const dayKey = this._getSyriaDayKey(now);

    let energy = Math.max(0, Math.floor(Number(p.energy ?? maxFree)));
    let updatedAt = Number(p.energyUpdatedAt || now);
    if (updatedAt > now) updatedAt = now;

    let nextInMs = 0;
    const offlineLocked = !hasServerClock && (energy <= 0 || this._clockTampered);
    if (energy < maxFree) {
      if (hasServerClock) {
        const elapsed = Math.max(0, now - updatedAt);
        const gained = Math.floor(elapsed / regenMs);
        if (gained > 0) {
          energy = Math.min(maxFree, energy + gained);
          updatedAt = energy >= maxFree ? now : (updatedAt + gained * regenMs);
        }
        nextInMs = energy < maxFree ? Math.max(1000, regenMs - (now - updatedAt)) : 0;
      } else {
        nextInMs = regenMs;
      }
    }

    const purchasesToday = p.energyPurchaseDay === dayKey ? Number(p.energyPurchasesToday || 0) : 0;
    const adsToday = p.energyAdDay === dayKey ? Number(p.energyAdsToday || 0) : 0;
    const pricing = calcEnergyPurchaseCosts(p.campaignStage || 1, purchasesToday);

    return {
      energy, maxFree, nextInMs, offlineLocked, hasServerClock,
      purchasesToday, adsToday, adsLeft: Math.max(0, adMax - adsToday), adMax,
      pricing
    };
  }

  _loadJson(key) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
  }

  _savePlayer(p) {
    if (!p) return;
    if (p.overchargeCapacitorLevel == null) {
      p.overchargeCapacitorLevel = this.player?.overchargeCapacitorLevel || 1;
    }
    if (!p.stageMedals) p.stageMedals = this.player?.stageMedals || {};
    if (!p.bonusCards) p.bonusCards = this.player?.bonusCards || {};
    if (!p.cosmetics) p.cosmetics = this.player?.cosmetics || { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [] };
    if (!p.loginStreak) p.loginStreak = this.player?.loginStreak || { day: 1, lastClaimDay: null };
    if (!p.seasonPass) p.seasonPass = this.player?.seasonPass || { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {} };
    if (!p.dailyMissions) p.dailyMissions = this.player?.dailyMissions || { dayKey: getSyriaDayKey(this.getTrustedNowMs()), progress: {}, claimed: {}, bonusClaimed: false };
    if (p.energy == null) {
      p.energy = this.player?.energy ?? ENERGY_MAX_FREE;
      p.energyUpdatedAt = this.player?.energyUpdatedAt || this.getTrustedNowMs();
      p.energyPurchasesToday = this.player?.energyPurchasesToday || 0;
      p.energyPurchaseDay = this.player?.energyPurchaseDay || null;
      p.energyAdsToday = this.player?.energyAdsToday || 0;
      p.energyAdDay = this.player?.energyAdDay || null;
    }
    this.player = p;
    try { localStorage.setItem(STORAGE_KEYS.player, JSON.stringify(p)); } catch { /* ignore */ }
    bus.emit('player:updated', p);
  }

  _setToken(t) {
    this.token = t || '';
    if (this.token) localStorage.setItem(STORAGE_KEYS.token, this.token);
    else localStorage.removeItem(STORAGE_KEYS.token);
  }

  async _req(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs || 6500);
    try {
      const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
      if (this.token) headers.Authorization = `Bearer ${this.token}`;
      const res = await fetch(`${WORKER_BASE_URL}${path}`, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal
      });
      const data = await res.json().catch(() => ({ ok: false, error: 'BAD_JSON' }));
      if (!res.ok) {
        const err = new Error(data.error || `HTTP_${res.status}`);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      if (data && data.serverTimeMs) this._syncServerClock(data.serverTimeMs);
      this.online = true;
      bus.emit('net:status', true);
      return data;
    } catch (err) {
      if (err.name === 'AbortError' || err instanceof TypeError) {
        this.online = false;
        bus.emit('net:status', false);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  
  
  _enqueueMutation(fn) {
    this._pendingMutations = (this._pendingMutations || 0) + 1;
    const prev = this._mutChain || Promise.resolve();
    const next = prev.catch(() => {}).then(async () => {
      try { return await fn(); }
      finally { this._pendingMutations = Math.max(0, (this._pendingMutations || 1) - 1); }
    });
    this._mutChain = next;
    return next;
  }

  _checkCoinGrant(nextPlayer, prevCoins = 0, isColdBoot = false) {
    if (!nextPlayer) return;
    const grant = nextPlayer?.extensions?.lastCoinGrant;
    const nextCoins = Math.floor(Number(nextPlayer.coins || 0));
    try {
      const seenTx = localStorage.getItem('ie_last_seen_grant_tx') || '';
      if (grant && grant.txId && Number(grant.coins || 0) > 0 && String(grant.txId) !== seenTx) {
        localStorage.setItem('ie_last_seen_grant_tx', String(grant.txId));
        bus.emit('shop:coins_granted', {
          txId: String(grant.txId),
          coins: Math.floor(Number(grant.coins)),
          newBalance: nextCoins,
          source: 'admin_grant'
        });
        return;
      }
      if (!isColdBoot && prevCoins >= 0 && nextCoins > prevCoins) {
        const delta = nextCoins - prevCoins;
        if (delta >= 20) {
          bus.emit('shop:coins_granted', {
            txId: 'sync_' + nextCoins,
            coins: delta,
            newBalance: nextCoins,
            source: 'sync'
          });
        }
      }
    } catch {}
  }

  async syncPlayerState(force = false) {
    if (!this.token) return null;
    if ((this._pendingMutations || 0) > 0) return this.player;
    const now = Date.now();
    if (!force && now - (this._lastSyncAt || 0) < 3500) return this.player;
    this._lastSyncAt = now;
    try {
      const prevCoins = Math.floor(Number(this.player?.coins || 0));
      const st = await this._req('/api/player/state', { timeoutMs: 4500 });
      if (st?.player && (this._pendingMutations || 0) === 0) {
        this._savePlayer(st.player);
        this._checkCoinGrant(st.player, prevCoins, false);
        if (st.player.pendingReferralPopup) {
          bus.emit('referral:payout_ready', st.player.pendingReferralPopup);
        }
        return st.player;
      }
    } catch { /* stay quiet offline */ }
    return null;
  }

  async bootstrap() {
    try {
      const live = await this._req('/api/config/live');
      IE_REGISTRY.applyLivePayload(live);
    } catch { /* bundled 155 catalog is already active */ }

    try {
      if (this.token) {
        const st = await this._req('/api/player/state');
        if (st.player) {
          const prevBootCoins = Math.floor(Number(this.player?.coins || 0));
          this._savePlayer(st.player);
          this._checkCoinGrant(st.player, prevBootCoins, true);
        }
      } else {
        const gst = await this._req('/api/auth/guest', { method: 'POST', body: { lang: localStorage.getItem('ie_lang') || 'ar' } });
        if (gst.token) this._setToken(gst.token);
        if (gst.player) this._savePlayer(gst.player);
      }
      await this._flushPendingRuns();
    } catch (err) {
      if (err.status === 401) {
        this._setToken('');
        try {
          const gst = await this._req('/api/auth/guest', { method: 'POST', body: {} });
          if (gst.token) this._setToken(gst.token);
          if (gst.player) this._savePlayer(gst.player);
        } catch { /* stay local */ }
      }
    }

    if (this.player?.pendingReferralPopup) {
      bus.emit('referral:payout_ready', this.player.pendingReferralPopup);
    }
    return this.player;
  }

  async register({ username, password, displayName }) {
    const res = await this._req('/api/auth/register', { method: 'POST', body: { username, password, displayName } });
    if (res.token) this._setToken(res.token);
    if (res.player) this._savePlayer(res.player);
    return res;
  }

  async login({ username, password }) {
    const res = await this._req('/api/auth/login', { method: 'POST', body: { username, password } });
    if (res.token) this._setToken(res.token);
    if (res.player) this._savePlayer(res.player);
    if (this.player?.pendingReferralPopup) bus.emit('referral:payout_ready', this.player.pendingReferralPopup);
    return res;
  }

  // --- GARAGE ACTIONS ---
  async buyItem(itemId) {
    return this._enqueueMutation(async () => {
      try {
        const res = await this._req('/api/garage/buy', { method: 'POST', body: { itemId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status) throw err;
        const item = IE_REGISTRY.items.get(itemId);
        if (!item || item.allowCoins === false || item.tier === 'mythic') throw new Error('FUSION_ONLY_ITEM');
        if (this.player.coins < item.coinPrice) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        p.coins -= item.coinPrice;
        p.owned[itemId] = { level: 1, spentCoins: 0, pendingBuySync: true };
        if (item.slot === 'drone' && !p.equipped?.drone) {
          p.equipped = { ...(p.equipped || {}), drone: itemId };
        }
        this._savePlayer(p);
        return { ok: true, offline: true, player: p };
      }
    });
  }

  async upgradeItem(itemId) {
    return this._enqueueMutation(async () => {
      try {
        const res = await this._req('/api/garage/upgrade', { method: 'POST', body: { itemId } });
        if (res.player) this._savePlayer(res.player);
        if (!res?.liveopsTracked) this._bumpLocalMission('m_upgrade_1', 1);
        return res;
      } catch (err) {
        // v3.9.8: Auto-recover if an offline/lagged buy was not synced to server yet!
        if (err.status === 400 && err.message === 'ITEM_NOT_OWNED' && this.player?.owned?.[itemId]) {
          try {
            const buySync = await this._req('/api/garage/buy', { method: 'POST', body: { itemId } });
            if (buySync?.player) this._savePlayer(buySync.player);
            const retryRes = await this._req('/api/garage/upgrade', { method: 'POST', body: { itemId } });
            if (retryRes?.player) this._savePlayer(retryRes.player);
            if (!retryRes?.liveopsTracked) this._bumpLocalMission('m_upgrade_1', 1);
            return retryRes;
          } catch (retryErr) {
            if (retryErr.status) {
              try { const st = await this._req('/api/player/state', { timeoutMs: 4000 }); if (st?.player) this._savePlayer(st.player); } catch {}
              throw retryErr;
            }
          }
        }
        if (err.status) throw err;
      const p = structuredClone(this.player);
      const owned = p.owned[itemId];
      const item = IE_REGISTRY.items.get(itemId);
      if (!owned || !item) throw new Error('ITEM_NOT_OWNED');
        const curBook = Math.max(1, Math.min(5, Math.floor(Number(p.currentBook || 1))));
        if (owned.level >= curBook * 30) throw new Error('BOOK_CURRENCY_LOCKED');
        const cost = calcUpgradeCost(item.tier, owned.level);
        if (p.coins < cost) throw new Error('INSUFFICIENT_COINS');
      p.coins -= cost;
      owned.level += 1;
      owned.spentCoins = (owned.spentCoins || 0) + cost;
      const dmUp = this._ensureDailyMissionsOn(p);
      dmUp.progress.m_upgrade_1 = Number(dmUp.progress.m_upgrade_1 || 0) + 1;
      this._savePlayer(p);
      return { ok: true, offline: true, newLevel: owned.level, cost, player: p };
    }
    });
  }

  async salvageItem(itemId, mode = 'free') {
    try {
      const res = await this._req('/api/garage/salvage', { method: 'POST', body: { itemId, mode } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const p = structuredClone(this.player);
      const owned = p.owned[itemId];
      if (!owned || owned.level <= 1 || !owned.spentCoins) throw new Error('NOTHING_TO_SALVAGE');
      const ratio = mode === 'ad' ? 0.90 : 0.70;
      const refund = Math.floor(owned.spentCoins * ratio);
      p.coins += refund;
      p.owned[itemId] = { level: 1, spentCoins: 0 };
      this._savePlayer(p);
      return { ok: true, offline: true, refund, ratio, player: p };
    }
  }

  async equipItem(itemId) {
    return this._enqueueMutation(async () => {
      try {
        const res = await this._req('/api/garage/equip', { method: 'POST', body: { itemId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status === 400 && err.message === 'ITEM_NOT_OWNED' && this.player?.owned?.[itemId]) {
          try {
            const b = await this._req('/api/garage/buy', { method: 'POST', body: { itemId } });
            if (b?.player) this._savePlayer(b.player);
            const r = await this._req('/api/garage/equip', { method: 'POST', body: { itemId } });
            if (r?.player) this._savePlayer(r.player);
            return r;
          } catch (re) { if (re.status) throw re; }
        }
        if (err.status) throw err;
        const item = IE_REGISTRY.items.get(itemId);
        if (!item) throw new Error('ITEM_NOT_FOUND');
        const p = structuredClone(this.player);
        p.equipped[item.slot] = itemId;
        this._savePlayer(p);
        return { ok: true, offline: true, player: p };
      }
    });
  }

  async autoEquipBest() {
    try {
      const res = await this._req('/api/garage/auto-equip', { method: 'POST', body: {} });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const p = structuredClone(this.player);
      for (const slot of ['car', 'primary', 'side', 'armor', 'drone']) {
        let bestId = p.equipped[slot] || null;
        let bestSc = -1;
        for (const [id, own] of Object.entries(p.owned || {})) {
          const it = IE_REGISTRY.items.get(id);
          if (!it || it.slot !== slot) continue;
          const sc = scoreItemPower(it, own.level || 1);
          if (sc > bestSc) { bestSc = sc; bestId = id; }
        }
        if (bestId) p.equipped[slot] = bestId;
      }
      this._savePlayer(p);
      return { ok: true, offline: true, player: p };
    }
  }

  async claimCodexMilestone(milestoneId) {
    return this._enqueueMutation(async () => {
      try {
        const res = await this._req('/api/codex/claim', { method: 'POST', body: { milestoneId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const MAP = {
          codex_sov_1:  { req: 1,  coins: 1500,  shards: 5 },
          codex_sov_3:  { req: 3,  coins: 4000,  shards: 12 },
          codex_sov_6:  { req: 6,  coins: 8000,  shards: 20 },
          codex_sov_12: { req: 12, coins: 16000, shards: 35 },
          codex_sov_20: { req: 20, coins: 30000, shards: 60 },
          codex_sov_30: { req: 30, coins: 60000, shards: 120 }
        };
        const ms = MAP[milestoneId];
        if (!ms) throw new Error('MILESTONE_NOT_FOUND');
        const p = structuredClone(this.player);
        p.extensions = p.extensions || {};
        p.extensions.codexClaims = p.extensions.codexClaims || {};
        if (p.extensions.codexClaims[milestoneId]) throw new Error('ALREADY_CLAIMED');
        const cnt = Object.keys(p.owned || {}).filter((id) => id.includes('_myth_')).length;
        if (cnt < ms.req) throw new Error('MILESTONE_LOCKED');
        p.extensions.codexClaims[milestoneId] = Date.now();
        p.coins = Math.max(0, Math.floor(Number(p.coins || 0))) + ms.coins;
        p.mythicShards = getMythicShardsBalance(p) + ms.shards;
        p.extensions.mythicShards = p.mythicShards;
        this._savePlayer(p);
        return { ok: true, offline: true, milestoneId, rewardCoins: ms.coins, rewardShards: ms.shards, player: p };
      }
    });
  }

  async fuseMythicRecipe(recipeId, sacrificeIds = []) {
    return this._enqueueMutation(async () => {
      try {
        const res = await this._req('/api/garage/fuse', { method: 'POST', body: { recipeId, sacrificeIds } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const rec = MYTHIC_FUSION_RECIPES.find((r) => r.id === recipeId);
        if (!rec) throw new Error('RECIPE_NOT_FOUND');
        const p = structuredClone(this.player);
        if (p.owned?.[rec.outputId]) throw new Error('ALREADY_OWNED');
        const ids = Array.from(new Set(sacrificeIds));
        if (ids.length !== rec.slotsReq.length) throw new Error('INVALID_SACRIFICE_COUNT');
        for (let i = 0; i < rec.slotsReq.length; i++) {
          const itDef = IE_REGISTRY.items.get(ids[i]);
          const ownEn = p.owned?.[ids[i]];
          if (!isItemEligibleForReq(itDef, ownEn, rec.slotsReq[i])) throw new Error('MATERIAL_NOT_ELIGIBLE');
        }
        const shardsHave = getMythicShardsBalance(p);
        if (shardsHave < rec.shardsRequired) throw new Error('INSUFFICIENT_SHARDS');
        if ((p.coins || 0) < rec.costCoins) throw new Error('INSUFFICIENT_COINS');

        const refundCoins = computeFusionRefund(p.owned, ids);
        for (const sid of ids) delete p.owned[sid];
        p.coins = Math.max(0, Number(p.coins || 0) - rec.costCoins + refundCoins);
        p.mythicShards = Math.max(0, shardsHave - rec.shardsRequired);
        p.extensions = { ...(p.extensions || {}), mythicShards: p.mythicShards };
        p.owned[rec.outputId] = { level: 1, spentCoins: 0 };
        p.equipped = { ...(p.equipped || {}), [rec.slot]: rec.outputId };
        this._savePlayer(p);
        return { ok: true, offline: true, outputId: rec.outputId, refundCoins, player: p };
      }
    });
  }

  async buyMythicShards(packId) {
    return this._enqueueMutation(async () => {
      try {
        const res = await this._req('/api/garage/buy-shards', { method: 'POST', body: { packId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const pk = MYTHIC_SHARD_PACKS.find((x) => x.id === packId);
        if (!pk) throw new Error('PACK_NOT_FOUND');
        if ((this.player?.coins || 0) < pk.costCoins) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        p.coins = Math.max(0, Math.floor(Number(p.coins || 0)) - pk.costCoins);
        p.mythicShards = getMythicShardsBalance(p) + pk.shards;
        p.extensions = { ...(p.extensions || {}), mythicShards: p.mythicShards };
        this._savePlayer(p);
        return { ok: true, offline: true, packId, shardsAdded: pk.shards, costCoins: pk.costCoins, player: p };
      }
    });
  }

  async activateTestDrive(itemId) {
    try {
      const res = await this._req('/api/garage/test-drive', { method: 'POST', body: { itemId } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const item = IE_REGISTRY.items.get(itemId);
      if (!item || (item.tier !== 'vip' && item.tier !== 'leg')) throw new Error('TEST_DRIVE_VIP_LEG_ONLY');
      const cd = 24 * 3600 * 1000;
      if (Date.now() - (this.player.testDriveLastAt || 0) < cd) throw new Error('TEST_DRIVE_COOLDOWN');
      const p = structuredClone(this.player);
      p.testDriveLastAt = Date.now();
      p.activeTestDrive = { itemId, slot: item.slot, activatedAt: Date.now() };
      this._savePlayer(p);
      return { ok: true, offline: true, activeTestDrive: p.activeTestDrive, player: p };
    }
  }

  // --- COMMANDER ACTIONS ---
  async buyCommander(commanderId) {
    try {
      const res = await this._req('/api/commander/buy', { method: 'POST', body: { commanderId } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const cmd = IE_REGISTRY.commanders.get(commanderId);
      if (!cmd || this.player.coins < cmd.coinPrice) throw new Error('INSUFFICIENT_COINS');
      const p = structuredClone(this.player);
      p.coins -= cmd.coinPrice;
      p.commanders[commanderId] = { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } };
      this._savePlayer(p);
      return { ok: true, offline: true, player: p };
    }
  }

  async upgradeCommander(commanderId) {
    try {
      const res = await this._req('/api/commander/upgrade', { method: 'POST', body: { commanderId } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const p = structuredClone(this.player);
      const own = p.commanders[commanderId];
      const cmd = IE_REGISTRY.commanders.get(commanderId);
      if (!own || !cmd) throw new Error('COMMANDER_NOT_OWNED');
      const cost = calcCommanderUpgradeCost(cmd.tier, own.strikeLevel || 1);
      if (p.coins < cost) throw new Error('INSUFFICIENT_COINS');
      p.coins -= cost;
      own.strikeLevel = (own.strikeLevel || 1) + 1;
      this._savePlayer(p);
      return { ok: true, offline: true, strikeLevel: own.strikeLevel, player: p };
    }
  }

  async unlockSkillNode(commanderId, branch) {
    try {
      const res = await this._req('/api/commander/skill-node', { method: 'POST', body: { commanderId, branch } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const p = structuredClone(this.player);
      const own = p.commanders[commanderId];
      if (!own) throw new Error('COMMANDER_NOT_OWNED');
      const tree = { offense: 0, duration_range: 0, tactics: 0, ...(own.tree || {}) };
      const avail = Math.floor((own.strikeLevel || 1) / 5);
      const spent = tree.offense + tree.duration_range + tree.tactics;
      if (spent >= avail) throw new Error('NO_SKILL_POINTS');
      tree[branch] += 1;
      own.tree = tree;
      this._savePlayer(p);
      return { ok: true, offline: true, tree, player: p };
    }
  }

  async equipCommander(commanderId) {
    try {
      const res = await this._req('/api/commander/equip', { method: 'POST', body: { commanderId } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const p = structuredClone(this.player);
      p.equipped.commander = commanderId;
      this._savePlayer(p);
      return { ok: true, offline: true, player: p };
    }
  }

  // --- v4.5.1: SERVER-SYNCED TACTICAL CHIP PURCHASE ---
  async buyTacticalChip(chipId, coinPrice = 0) {
    return this._enqueueMutation(async () => {
      try {
        const res = await this._req('/api/chips/buy', { method: 'POST', body: { chipId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        if ((this.player?.coins || 0) < coinPrice) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        p.coins = Math.max(0, Number(p.coins || 0) - coinPrice);
        p.extensions = { ...(p.extensions || {}) };
        const oc = Array.isArray(p.extensions.ownedChips) ? p.extensions.ownedChips : [];
        if (!oc.includes(chipId)) oc.push(chipId);
        p.extensions.ownedChips = oc;
        this._savePlayer(p);
        return { ok: true, offline: true, chipId, player: p };
      }
    });
  }

  // --- OVERCHARGE CAPACITOR UPGRADE (Lv.1 -> Lv.10 across ALL cars!) ---
  async upgradeOverchargeCapacitor() {
    const curLv = Math.max(1, Math.min(10, Math.floor(Number(this.player?.overchargeCapacitorLevel || 1))));
    const specs = getOverchargeSpecs(curLv);
    if (curLv >= specs.maxLevel) throw new Error('MAX_LEVEL');
    const cost = specs.upgradeCost;

    try {
      const res = await this._req('/api/garage/upgrade-capacitor', { method: 'POST', body: {} });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      // Only rethrow genuine business errors from server; fall back locally if worker route not yet deployed (404) or offline
      if (err.status && err.status !== 404 && err.status < 500) throw err;
      if ((this.player?.coins || 0) < cost) throw new Error('INSUFFICIENT_COINS');
      const p = structuredClone(this.player);
      p.coins -= cost;
      p.overchargeCapacitorLevel = curLv + 1;
      this._savePlayer(p);
      return { ok: true, offline: true, newLevel: p.overchargeCapacitorLevel, cost, player: p };
    }
  }

  // --- SHOP ---
  async buyInstantCharge(qty = 1) {
    try {
      const res = await this._req('/api/shop/buy-instant-charge', { method: 'POST', body: { qty } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const cost = qty * 60;
      if (this.player.coins < cost) throw new Error('INSUFFICIENT_COINS');
      const p = structuredClone(this.player);
      p.coins -= cost;
      p.instantCharges = (p.instantCharges || 0) + qty;
      this._savePlayer(p);
      return { ok: true, offline: true, player: p };
    }
  }

  async submitShamReceipt(payload) {
    try {
      return await this._req('/api/shop/sham-receipt', { method: 'POST', body: payload });
    } catch {
      return { ok: true, offline: true, txId: `local_${Date.now().toString(36)}` };
    }
  }

  // --- ENERGY: BUY EXTRA ATTEMPTS & AD REFILL ---
  async buyEnergy(qty = 1) {
    const q = Number(qty) === 5 ? 5 : 1;
    const est = this.getEnergyState();
    const cost = q === 5 ? est.pricing.price5 : est.pricing.price1;
    try {
      const res = await this._req('/api/energy/buy', { method: 'POST', body: { qty: q } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status && err.status !== 404 && err.status < 500) throw err;
      if ((this.player?.coins || 0) < cost) throw new Error('INSUFFICIENT_COINS');
      const p = structuredClone(this.player);
      const now = this.getTrustedNowMs();
      const dayKey = this._getSyriaDayKey(now);
      p.coins -= cost;
      p.energy = est.energy + q;
      if (p.energy >= est.maxFree) p.energyUpdatedAt = now;
      p.energyPurchasesToday = est.purchasesToday + 1;
      p.energyPurchaseDay = dayKey;
      this._savePlayer(p);
      return { ok: true, offline: true, qty: q, cost, player: p };
    }
  }

  async claimAdEnergy() {
    const est = this.getEnergyState();
    if (est.adsLeft <= 0) throw new Error('AD_LIMIT_REACHED');
    try {
      const res = await this._req('/api/energy/ad-refill', { method: 'POST', body: {} });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status && err.status !== 404 && err.status < 500) throw err;
      const p = structuredClone(this.player);
      const now = this.getTrustedNowMs();
      const dayKey = this._getSyriaDayKey(now);
      p.energy = est.energy + 1;
      if (p.energy >= est.maxFree) p.energyUpdatedAt = now;
      p.energyAdsToday = est.adsToday + 1;
      p.energyAdDay = dayKey;
      this._savePlayer(p);
      return { ok: true, offline: true, added: 1, player: p };
    }
  }

  // --- RUNS (Anti-Tamper 1 Energy Consumption) ---
  async startRun(stage, mode = 'campaign') {
    const est = this.getEnergyState();
    if (mode !== 'raid' && est.energy < 1) throw new Error('NO_ENERGY');
    try {
      const res = await this._req('/api/run/start', { method: 'POST', body: { stage, mode } });
      if (res.player) this._savePlayer(res.player);
      return res.runId || '';
    } catch (err) {
      if (err.status && err.status !== 404 && err.status < 500) {
        if (err.data?.player) this._savePlayer(err.data.player);
        throw err;
      }
      if (mode !== 'raid' && mode !== 'skill_league') {
        const p = structuredClone(this.player);
        const now = this.getTrustedNowMs();
        const wasFull = est.energy >= est.maxFree;
        p.energy = Math.max(0, est.energy - 1);
        if (wasFull) p.energyUpdatedAt = now;
        this._savePlayer(p);
      }
      return `local_run_${Date.now().toString(36)}`;
    }
  }

  async reviveRun(runId, payMethod = 'ad') {
    try {
      const res = await this._req('/api/run/revive', { method: 'POST', body: { runId, payMethod } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      if (payMethod === 'coins') {
        if (this.player.coins < 30) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        p.coins -= 30;
        this._savePlayer(p);
      }
      return { ok: true, offline: true, payMethod, shieldRatio: 0.5 };
    }
  }

  async submitRun(payload) {
    try {
      const res = await this._req('/api/run/submit', { method: 'POST', body: payload });
      if (res.player) this._savePlayer(res.player);
      if (!res?.liveopsTracked) this._recordLocalRunLiveOps(payload);
      return res;
    } catch (err) {
      if (err.status && err.status !== 500) throw err;
      this._enqueueRun(payload);
      const p = structuredClone(this.player);
      const ch = Math.ceil((payload.stage || 1) / 7);
      const sub = (((payload.stage || 1) - 1) % 7) + 1;
      const collectedRaw = Math.max(0, Math.floor(Number(payload.roadCoins || 0))) + Math.min(20, Math.max(0, Math.floor(Number(payload.nearMissCoins || 0))));
      const isCampMode = !payload.mode || payload.mode === 'campaign';
      const diffMult = isCampMode ? (payload.difficulty === 'nightmare' ? 2.10 : (payload.difficulty === 'heroic' ? 1.50 : 1.0)) : 1.0;
      const stars = Math.max(0, Math.min(3, Math.floor(Number(payload.stars || 0))));
      const starMult = (isCampMode && payload.victory) ? (stars >= 3 ? 1.35 : (stars === 2 ? 1.15 : 1.0)) : 1.0;
      const maxReachedCh = Math.ceil(Math.max(1, Number(p.campaignStage || 1)) / 7);
      const isOldEasyFarm = (isCampMode && (!payload.difficulty || payload.difficulty === 'normal') && ch < maxReachedCh - 2);
      const farmMult = isOldEasyFarm ? 0.50 : 1.0;
      const isFirstClear = (isCampMode && payload.victory && (payload.stage || 1) >= Math.max(1, Number(p.campaignStage || 1)));
      const campaignRoadCap = Math.round((22 + ch * 14) * diffMult);
      const collected = Math.min(collectedRaw, campaignRoadCap);
      const keepRatio = Number(IE_REGISTRY.liveConfig?.defeat_keep_coins_ratio ?? 0.25);
      let stageClearBonus = payload.victory ? Math.round((24 + (ch - 1) * 8 + (sub - 1) * 2) * diffMult * (isFirstClear ? 2.0 : 1.0) * starMult * farmMult) : 0;
      let roadAwarded = payload.victory ? Math.round(collected * starMult * farmMult) : Math.floor(collected * keepRatio * farmMult);
      let leagueGain = payload.victory ? (90 + ch * 18) : 20;
      let clanDmgAdd = payload.victory ? 450 : 120;
      if (payload.mode === 'endless') {
        stageClearBonus = Math.min(500, Math.round((Math.min(Number(payload.meters || 0), 80000) / 1000) * ENDLESS_CONFIG.coinsPerKm));
        roadAwarded = Math.min(ENDLESS_CONFIG.maxRoadCoinsCap, collectedRaw);
        leagueGain = Math.round((Number(payload.meters || 0) / 100) * ENDLESS_CONFIG.leagueScorePer100m) + (payload.endlessBossKills || 0) * 180;
        clanDmgAdd = Math.max(300, Math.round(Number(payload.meters || 0) * 0.45));
      } else if (payload.mode === 'raid') {
        const rb = RAID_BOSS_MAP.get(payload.raidBossId);
        const dayKey = getSyriaDayKey(this.getTrustedNowMs());
        p.extensions = { ...(p.extensions || {}) };
        const prevR = p.extensions.raidState?.dayKey === dayKey ? Number(p.extensions.raidState.used || 0) : 0;
        p.extensions.raidState = { dayKey, used: prevR + 1 };
        const raidCollected = Math.min(collectedRaw, 45);
        stageClearBonus = (payload.victory && payload.bossDefeated && rb) ? rb.rewardCoins : 0;
        roadAwarded = payload.victory ? raidCollected : Math.floor(raidCollected * keepRatio);
        leagueGain = (payload.victory && payload.bossDefeated && rb) ? rb.leaguePts : 40;
        clanDmgAdd = (payload.victory && payload.bossDefeated && rb) ? rb.clanDmg : 350;
        if (payload.victory && payload.bossDefeated && rb?.rewardCrate) {
          this._grantLocalReward(p, { crateId: rb.rewardCrate });
        }
      }
      const stageCoinsAwarded = stageClearBonus + roadAwarded;
      p.league = { tier: 'bronze', weeklyScore: 0, ...(p.league || {}) };
      p.league.weeklyScore = Math.max(0, Math.floor(Number(p.league.weeklyScore || 0)) + leagueGain);
      p.league.tier = resolveLeagueTier(p.league.weeklyScore).current.id;
      if (p.clanId) this._bumpLocalClanDamage(p.clanId, clanDmgAdd);
      let firstBossBonus = 0;
      if (payload.victory && payload.bossDefeated && payload.bossId && !p.firstBossKills[payload.bossId]) {
        firstBossBonus = 120 + (ch - 1) * 45;
        p.firstBossKills[payload.bossId] = Date.now();
      }
      if (payload.mode === 'endless' && (payload.endlessBossKills || 0) > 0) {
        const maxBk = Math.min(20, Math.floor(Math.max(0, Number(payload.meters || 0)) / 4800));
        const bk = Math.min(maxBk, Math.floor(Number(payload.endlessBossKills || 0)));
        if (bk > 0) firstBossBonus += Math.round(bk * 50 + 15 * ((bk * (bk - 1)) / 2));
      }
      let medalBonus = 0;
      const newMedalsEarned = [];
      if (payload.victory && payload.medals && (!payload.mode || payload.mode === 'campaign')) {
        p.stageMedals = { ...(p.stageMedals || {}) };
        const sKey = `s${payload.stage || 1}`;
        const prev = p.stageMedals[sKey] || { clear: false, kills85: false, rescue: false, noDmg: false };
        for (const mk of ['clear', 'kills85', 'rescue', 'noDmg']) {
          if (payload.medals[mk] && !prev[mk]) {
            prev[mk] = true;
            medalBonus += 5;
            newMedalsEarned.push(mk);
          }
        }
        p.stageMedals[sKey] = prev;
      }
      const totalEarned = stageCoinsAwarded + firstBossBonus + medalBonus;
      p.coins += totalEarned;
      let mythicShardsGain = 0;
      if (payload.mode === 'raid' && payload.victory && payload.bossDefeated) {
        const rbT = Number(payload.stage || 1);
        mythicShardsGain = rbT >= 8 ? 3 : (rbT >= 5 ? 2 : 1);
      } else if (payload.mode === 'endless' && (payload.endlessBossKills || 0) > 0) {
        mythicShardsGain = Math.min(4, Math.floor(Number(payload.endlessBossKills || 0)));
      } else if (payload.victory && payload.bossDefeated) {
        if (payload.difficulty === 'nightmare') mythicShardsGain = 2;
        else if (payload.difficulty === 'heroic' || ch >= 5) mythicShardsGain = 1;
      }
      if (mythicShardsGain > 0) {
        const curSh = getMythicShardsBalance(p);
        p.mythicShards = curSh + mythicShardsGain;
        p.extensions = { ...(p.extensions || {}), mythicShards: p.mythicShards };
      }
      p.instantCharges = Math.max(0, (p.instantCharges || 0) - (payload.usedInstantCharges || 0));
      p.activeTestDrive = null;
      if (payload.victory && (!payload.mode || payload.mode === 'campaign')) p.campaignStage = Math.max(p.campaignStage, (payload.stage || 1) + 1);
      p.bestEndlessMeters = Math.max(p.bestEndlessMeters || 0, payload.meters || 0);
      const dmOff = this._ensureDailyMissionsOn(p);
      dmOff.progress.m_runs_2 = Number(dmOff.progress.m_runs_2 || 0) + 1;
      dmOff.progress.m_meters_12k = Number(dmOff.progress.m_meters_12k || 0) + Math.max(1000, Math.floor(Number(payload.meters || 0)));
      dmOff.progress.m_coins_100 = Number(dmOff.progress.m_coins_100 || 0) + Math.max(0, Math.floor(collected));
      if (payload.victory || payload.bossDefeated) dmOff.progress.m_win_1 = Number(dmOff.progress.m_win_1 || 0) + 1;
      const offXp = (payload.victory ? 25 : 10) + (payload.bossDefeated ? 15 : 0) + (medalBonus > 0 ? 10 : 0);
      p.seasonPass = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(p.seasonPass || {}) };
      p.seasonPass.xp = Number(p.seasonPass.xp || 0) + offXp;
      this._savePlayer(p);
      return { ok: true, offline: true, victory: payload.victory, stageClearBonus, roadAwarded, stageCoinsAwarded, firstBossBonus, medalBonus, newMedalsEarned, totalEarned, mythicShardsGain, player: p };
    }
  }

  _enqueueRun(payload) {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.queue) || '[]');
      list.push(payload);
      localStorage.setItem(STORAGE_KEYS.queue, JSON.stringify(list.slice(-15)));
    } catch { /* ignore */ }
  }

  async _flushPendingRuns() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(STORAGE_KEYS.queue) || '[]'); } catch { return; }
    if (!list.length) return;
    const remaining = [];
    for (const run of list) {
      try {
        const res = await this._req('/api/run/submit', { method: 'POST', body: run });
        if (res.player) this._savePlayer(res.player);
      } catch (err) {
        if (!err.status) remaining.push(run);
      }
    }
    localStorage.setItem(STORAGE_KEYS.queue, JSON.stringify(remaining));
  }

  // --- SMART 2% REFERRAL ---
  getInstantReferralFallback() {
    if (this.cachedRefStats) return this.cachedRefStats;
    const now = Date.now();
    const offsetMs = 3 * 3600 * 1000;
    const d = new Date(now + offsetMs);
    const nextMidLocal = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
    const nextPayoutAtMs = nextMidLocal - offsetMs;
    const code = this.player.referralCode;
    return {
      ok: true, cached: true, rate: 0.02, referralCode: code,
      isGuest: this.player.isGuest, referredBy: this.player.referredBy,
      totalInvited: 0, activeTodayCount: 0, todayPendingFloat: 0,
      carryOverFloat: this.player.referralCarryOver || 0,
      estimatedNextPayoutFloat: this.player.referralCarryOver || 0,
      totalEarnedCoins: this.player.referralTotalEarned || 0,
      nextPayoutAtMs, secondsUntilMidnight: Math.max(0, Math.floor((nextPayoutAtMs - now) / 1000)),
      invitedList: [], payoutHistory: [],
      shareTextAr: `انضم معي إلى لعبة تطور لانهائي! استخدم كود الإحالة الخاص بي (${code}) وانطلق في السباق القتالي!`,
      shareTextEn: `Join me in Infinite Evolution! Use my referral code (${code}) and start racing!`
    };
  }

  async bindReferralCode(code) {
    const res = await this._req('/api/referral/bind', { method: 'POST', body: { code } });
    if (res.player) this._savePlayer(res.player);
    return res;
  }

  async getReferralStats() {
    try {
      const res = await this._req('/api/referral/stats');
      this.cachedRefStats = res;
      try { localStorage.setItem(STORAGE_KEYS.refStats, JSON.stringify(res)); } catch { /* ignore */ }
      if (res.pendingReferralPopup) bus.emit('referral:payout_ready', res.pendingReferralPopup);
      return res;
    } catch {
      return this.getInstantReferralFallback();
    }
  }

  async completePrologue() {
    const wasDone = Boolean(this.player?.prologueDone);
    const p = structuredClone(this.player);
    p.prologueDone = true;
    if (!wasDone) p.coins = (p.coins || 0) + 40;
    this._savePlayer(p);
    try {
      const res = await this._req('/api/player/prologue-complete', { method: 'POST', body: {} });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch {
      return { ok: true, offline: true, bonusCoins: wasDone ? 0 : 40, player: p };
    }
  }

    // --- PHASE D2: 3D CRATE OPENING & 30-CARD ALBUM ---
    async openCrate(crateId) {
      const crate = CRATE_MAP.get(crateId);
      if (!crate) throw new Error('CRATE_NOT_FOUND');
      try {
        const res = await this._req('/api/crate/open', { method: 'POST', body: { crateId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        if ((this.player?.coins || 0) < crate.coinPrice) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        const roll = rollCrateOffline(crateId, p.bonusCards);
        p.coins = Math.max(0, (p.coins || 0) - roll.cost + roll.totalCoinsBack);
        p.instantCharges = (p.instantCharges || 0) + (roll.bonusInstant || 0);
        p.bonusCards = roll.nextBonusCards;
        const _crMap = { crate_bronze: 0, crate_silver: 0, crate_gold: 1, crate_omega: 3 };
        const mythicShardsGain = _crMap[crateId] || 0;
        p.mythicShards = getMythicShardsBalance(p) + mythicShardsGain;
        p.extensions = { ...(p.extensions || {}), mythicShards: p.mythicShards };
        this._savePlayer(p);
        return { ok: true, offline: true, ...roll, mythicShardsGain, player: p };
      }
    }

    // --- PHASE D2: VEHICLE COSMETICS (Paint / Underglow / License Plate) ---
    async buyCosmetic(kind, id) {
      const def = findCosmeticDef(kind, id);
      if (!def) throw new Error('COSMETIC_NOT_FOUND');
      try {
        const res = await this._req('/api/cosmetics/buy', { method: 'POST', body: { kind, id } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        if ((this.player?.coins || 0) < def.price) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        p.cosmetics = { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [], ...(p.cosmetics || {}) };
        p.coins = Math.max(0, (p.coins || 0) - def.price);
        const key = `${kind}:${id}`;
        if (!p.cosmetics.owned.includes(key)) p.cosmetics.owned.push(key);
        p.cosmetics[kind] = id;
        this._savePlayer(p);
        return { ok: true, offline: true, player: p };
      }
    }

    async equipCosmetic(kind, value) {
      try {
        const res = await this._req('/api/cosmetics/equip', { method: 'POST', body: { kind, value } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const p = structuredClone(this.player);
        p.cosmetics = { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [], ...(p.cosmetics || {}) };
        p.cosmetics[kind] = value;
        this._savePlayer(p);
        return { ok: true, offline: true, player: p };
      }
    }

    // --- PHASE E1: LIVEOPS (7-DAY LOGIN, DAILY MISSIONS, SEASON PASS S1) ---
    _ensureDailyMissionsOn(p) {
      const dayKey = getSyriaDayKey(this.getTrustedNowMs());
      if (!p.dailyMissions || p.dailyMissions.dayKey !== dayKey) {
        p.dailyMissions = { dayKey, progress: {}, claimed: {}, bonusClaimed: false };
      }
      p.dailyMissions.progress = p.dailyMissions.progress || {};
      p.dailyMissions.claimed = p.dailyMissions.claimed || {};
      return p.dailyMissions;
    }

    _bumpLocalMission(missionId, delta = 1) {
      if (!this.player) return;
      const p = structuredClone(this.player);
      const dm = this._ensureDailyMissionsOn(p);
      dm.progress[missionId] = Math.floor(Number(dm.progress[missionId] || 0)) + Math.max(0, Math.floor(delta));
      this._savePlayer(p);
    }

    _recordLocalRunLiveOps(payload) {
      if (!this.player || !payload) return;
      const p = structuredClone(this.player);
      const dm = this._ensureDailyMissionsOn(p);
      dm.progress.m_runs_2 = Number(dm.progress.m_runs_2 || 0) + 1;
      dm.progress.m_meters_12k = Number(dm.progress.m_meters_12k || 0) + Math.max(1000, Math.floor(Number(payload.meters || 0)));
      dm.progress.m_coins_100 = Number(dm.progress.m_coins_100 || 0) + Math.max(0, Math.floor(Number(payload.roadCoins || 0) + Number(payload.nearMissCoins || 0)));
      if (payload.victory || payload.bossDefeated) dm.progress.m_win_1 = Number(dm.progress.m_win_1 || 0) + 1;
      const xpGain = (payload.victory ? 25 : 10) + (payload.bossDefeated ? 15 : 0);
      p.seasonPass = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(p.seasonPass || {}) };
      p.seasonPass.xp = Number(p.seasonPass.xp || 0) + xpGain;
      this._savePlayer(p);
    }

    _grantLocalReward(p, rew) {
      let coinsAwarded = Number(rew.coins || 0);
      let xpAwarded = Number(rew.xp || 0);
      let instantAwarded = Number(rew.instant || 0);
      let energyAwarded = Number(rew.energy || 0);
      let cards = [];
      if (rew.crateId) {
        const roll = rollCrateOffline(rew.crateId, p.bonusCards);
        p.bonusCards = roll.nextBonusCards;
        cards = roll.cards || [];
        coinsAwarded += Number(roll.dupRefundTotal || 0);
      }
      if (rew.cosmetic) {
        p.cosmetics = { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [], ...(p.cosmetics || {}) };
        if (!p.cosmetics.owned.includes(rew.cosmetic)) p.cosmetics.owned.push(rew.cosmetic);
      }
      p.coins = Math.max(0, Number(p.coins || 0) + coinsAwarded);
      p.instantCharges = Math.max(0, Number(p.instantCharges || 0) + instantAwarded);
      if (energyAwarded > 0) p.energy = Math.max(0, Number(p.energy || 0) + energyAwarded);
      if (xpAwarded > 0) {
        p.seasonPass = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(p.seasonPass || {}) };
        p.seasonPass.xp = Number(p.seasonPass.xp || 0) + xpAwarded;
      }
      return { coinsAwarded, xpAwarded, instantAwarded, energyAwarded, cards };
    }

    async claimLoginStreak() {
      try {
        const res = await this._req('/api/liveops/claim-login', { method: 'POST', body: {} });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const dayKey = getSyriaDayKey(this.getTrustedNowMs());
        const p = structuredClone(this.player);
        p.loginStreak = { day: 1, lastClaimDay: null, ...(p.loginStreak || {}) };
        if (p.loginStreak.lastClaimDay === dayKey) throw new Error('ALREADY_CLAIMED_TODAY');
        const curDay = Math.max(1, Math.min(7, Number(p.loginStreak.day || 1)));
        const def = LOGIN_STREAK_7[curDay - 1] || LOGIN_STREAK_7[0];
        const granted = this._grantLocalReward(p, def);
        p.loginStreak = { day: curDay >= 7 ? 1 : curDay + 1, lastClaimDay: dayKey };
        this._savePlayer(p);
        return { ok: true, offline: true, day: curDay, ...granted, player: p };
      }
    }

    async claimDailyMission(missionId) {
      try {
        const res = await this._req('/api/liveops/claim-mission', { method: 'POST', body: { missionId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const def = DAILY_MISSIONS.find((m) => m.id === missionId);
        if (!def) throw new Error('MISSION_NOT_FOUND');
        const p = structuredClone(this.player);
        const dm = this._ensureDailyMissionsOn(p);
        if (dm.claimed[missionId]) throw new Error('ALREADY_CLAIMED');
        if (Number(dm.progress[missionId] || 0) < def.target) throw new Error('MISSION_INCOMPLETE');
        dm.claimed[missionId] = true;
        const granted = this._grantLocalReward(p, def);
        this._savePlayer(p);
        return { ok: true, offline: true, missionId, ...granted, player: p };
      }
    }

    async claimDailyBonus() {
      try {
        const res = await this._req('/api/liveops/claim-mission', { method: 'POST', body: { missionId: 'daily_bonus' } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const p = structuredClone(this.player);
        const dm = this._ensureDailyMissionsOn(p);
        const claimedCnt = DAILY_MISSIONS.filter((m) => Boolean(dm.claimed[m.id])).length;
        if (dm.bonusClaimed) throw new Error('ALREADY_CLAIMED');
        if (claimedCnt < DAILY_BONUS_CHEST.requiredClaimed) throw new Error('MISSION_INCOMPLETE');
        dm.bonusClaimed = true;
        const granted = this._grantLocalReward(p, DAILY_BONUS_CHEST);
        this._savePlayer(p);
        return { ok: true, offline: true, missionId: 'daily_bonus', ...granted, player: p };
      }
    }

    async claimSeasonPassTier(tier, track = 'free') {
      try {
        const res = await this._req('/api/liveops/claim-pass', { method: 'POST', body: { tier, track } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const row = SEASON_PASS_TIERS.find((x) => x.tier === Number(tier));
        if (!row) throw new Error('TIER_NOT_FOUND');
        const p = structuredClone(this.player);
        p.seasonPass = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(p.seasonPass || {}) };
        const unlockedTier = Math.min(30, Math.floor(Number(p.seasonPass.xp || 0) / SEASON_PASS_CONFIG.xpPerTier) + 1);
        if (row.tier > unlockedTier) throw new Error('TIER_LOCKED');
        if (track === 'vip' && !p.seasonPass.vip) throw new Error('VIP_REQUIRED');
        const bag = track === 'vip' ? (p.seasonPass.claimedVip = p.seasonPass.claimedVip || {}) : (p.seasonPass.claimedFree = p.seasonPass.claimedFree || {});
        if (bag[`t${row.tier}`]) throw new Error('ALREADY_CLAIMED');
        bag[`t${row.tier}`] = true;
        const granted = this._grantLocalReward(p, track === 'vip' ? row.vip : row.free);
        this._savePlayer(p);
        return { ok: true, offline: true, tier: row.tier, track, ...granted, player: p };
      }
    }

    async buySeasonPassVip() {
      try {
        const res = await this._req('/api/liveops/buy-pass-vip', { method: 'POST', body: {} });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const cost = SEASON_PASS_CONFIG.vipPriceCoins;
        if ((this.player?.coins || 0) < cost) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        p.seasonPass = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(p.seasonPass || {}) };
        if (p.seasonPass.vip) throw new Error('ALREADY_OWNED');
        p.coins -= cost;
        p.seasonPass.vip = true;
        this._savePlayer(p);
        return { ok: true, offline: true, player: p };
      }
    }

    // --- PHASE E2: LEAGUES, 20 ACHIEVEMENTS & CLANS ---
    _loadLocalClans() {
      try { return JSON.parse(localStorage.getItem('ie_local_clans_v1') || 'null') || null; }
      catch { return null; }
    }
    _saveLocalClans(data) {
      try { localStorage.setItem('ie_local_clans_v1', JSON.stringify(data)); } catch { /* ignore */ }
    }
    _ensureLocalClans() {
      let db = this._loadLocalClans();
      if (!db) {
        db = {
          clans: {
            clan_vanguard: { id: 'clan_vanguard', name: 'طليعة التطور', tag: 'EVO', emblem: '🦅', weeklyDamage: 14200, totalScore: 18400, memberCount: 12, membersList: [{ name: 'طارق', role: 'leader', contrib: 6200 }, { name: 'راكان', role: 'member', contrib: 4800 }] },
            clan_sham:     { id: 'clan_sham',     name: 'صقور الشام',   tag: 'SYR', emblem: '🔥', weeklyDamage: 19600, totalScore: 24900, memberCount: 18, membersList: [{ name: 'معاذ', role: 'leader', contrib: 9100 }, { name: 'صقر', role: 'member', contrib: 5400 }] }
          },
          claimedWeeks: {}
        };
        this._saveLocalClans(db);
      }
      return db;
    }
    _bumpLocalClanDamage(clanId, dmg) {
      const db = this._ensureLocalClans();
      const c = db.clans[clanId];
      if (!c) return;
      c.weeklyDamage = Math.floor(Number(c.weeklyDamage || 0)) + Math.max(0, Math.floor(dmg));
      c.totalScore = Math.floor(Number(c.totalScore || 0)) + Math.max(0, Math.floor(dmg * 0.25));
      this._saveLocalClans(db);
    }
    getLocalClansFallback() {
      const db = this._ensureLocalClans();
      const weekKey = getSyriaWeekKey(this.getTrustedNowMs());
      const myClan = this.player?.clanId ? (db.clans[this.player.clanId] || null) : null;
      return {
        ok: true, offline: true, myClan,
        weeklyClaimed: Boolean(db.claimedWeeks[weekKey]),
        clans: Object.values(db.clans).sort((a, b) => (b.weeklyDamage || 0) - (a.weeklyDamage || 0))
      };
    }

    async getLeagueLeaderboard() {
      try {
        return await this._req('/api/e2/leaderboard');
      } catch {
        const p = this.player || {};
        const mySc = Math.floor(Number(p.league?.weeklyScore || 0));
        const bots = [
          { displayName: 'صقر الطريق', weeklyScore: 16200, title: 'قاهر العمالقة' },
          { displayName: 'فارس النيون', weeklyScore: 8400, title: 'سيد النيون' },
          { displayName: 'نمر الصحراء', weeklyScore: 3100, title: 'فاتح الصحراء' },
          { displayName: p.displayName || 'بطل الطريق', weeklyScore: mySc, title: p.achievements?.activeTitle || '', isMe: true }
        ].sort((a, b) => b.weeklyScore - a.weeklyScore);
        return { ok: true, offline: true, leaderboard: bots };
      }
    }

    async claimAchievement(achId) {
      const def = ACHIEVEMENT_MAP.get(achId);
      if (!def) throw new Error('ACHIEVEMENT_NOT_FOUND');
      try {
        const res = await this._req('/api/e2/achievement/claim', { method: 'POST', body: { achId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const p = structuredClone(this.player);
        p.achievements = { claimed: {}, activeTitle: '', ...(p.achievements || {}) };
        if (p.achievements.claimed[achId]) throw new Error('ALREADY_CLAIMED');
        if (getAchievementMetricValue(p, def.metric) < def.target) throw new Error('ACHIEVEMENT_LOCKED');
        p.achievements.claimed[achId] = Date.now();
        if (!p.achievements.activeTitle) p.achievements.activeTitle = def.titleAr;
        const granted = this._grantLocalReward(p, { coins: def.coins, xp: def.xp });
        this._savePlayer(p);
        return { ok: true, offline: true, achId, ...granted, player: p };
      }
    }

    async equipPlayerTitle(titleStr) {
      const clean = String(titleStr || '').trim().slice(0, 28);
      try {
        const res = await this._req('/api/e2/title/equip', { method: 'POST', body: { title: clean } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const p = structuredClone(this.player);
        p.achievements = { claimed: {}, activeTitle: '', ...(p.achievements || {}) };
        p.achievements.activeTitle = clean;
        this._savePlayer(p);
        return { ok: true, offline: true, title: clean, player: p };
      }
    }

    async getClansHub() {
      try {
        return await this._req('/api/e2/clans');
      } catch {
        return this.getLocalClansFallback();
      }
    }

    async createClan({ name, tag, emblem = '🛡️' }) {
      try {
        const res = await this._req('/api/e2/clan/create', { method: 'POST', body: { name, tag, emblem } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        if ((this.player?.coins || 0) < CLAN_CREATE_COST) throw new Error('INSUFFICIENT_COINS');
        const p = structuredClone(this.player);
        p.coins -= CLAN_CREATE_COST;
        const cid = `clan_${Date.now().toString(36)}`;
        p.clanId = cid;
        const db = this._ensureLocalClans();
        db.clans[cid] = {
          id: cid, name, tag, emblem, weeklyDamage: 0, totalScore: Number(p.league?.weeklyScore || 0),
          memberCount: 1, membersList: [{ name: p.displayName || 'بطل الطريق', role: 'leader', contrib: 0 }]
        };
        this._saveLocalClans(db);
        this._savePlayer(p);
        return { ok: true, offline: true, clanId: cid, player: p };
      }
    }

    async joinClan(clanId) {
      try {
        const res = await this._req('/api/e2/clan/join', { method: 'POST', body: { clanId } });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const db = this._ensureLocalClans();
        if (!db.clans[clanId]) throw new Error('CLAN_NOT_FOUND');
        const p = structuredClone(this.player);
        p.clanId = clanId;
        db.clans[clanId].memberCount = Math.min(30, Number(db.clans[clanId].memberCount || 1) + 1);
        db.clans[clanId].membersList = [...(db.clans[clanId].membersList || []), { name: p.displayName || 'بطل الطريق', role: 'member', contrib: 0 }];
        this._saveLocalClans(db);
        this._savePlayer(p);
        return { ok: true, offline: true, clanId, player: p };
      }
    }

    async leaveClan() {
      try {
        const res = await this._req('/api/e2/clan/leave', { method: 'POST', body: {} });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const p = structuredClone(this.player);
        p.clanId = null;
        this._savePlayer(p);
        return { ok: true, offline: true, player: p };
      }
    }

    async claimClanWeeklyChest() {
      try {
        const res = await this._req('/api/e2/clan/claim-weekly', { method: 'POST', body: {} });
        if (res.player) this._savePlayer(res.player);
        return res;
      } catch (err) {
        if (err.status && err.status !== 404 && err.status < 500) throw err;
        const db = this._ensureLocalClans();
        const weekKey = getSyriaWeekKey(this.getTrustedNowMs());
        const myClan = this.player?.clanId ? db.clans[this.player.clanId] : null;
        if (!myClan || Number(myClan.weeklyDamage || 0) < CLAN_WEEKLY_TARGET_DMG) throw new Error('CLAN_TARGET_NOT_MET');
        if (db.claimedWeeks[weekKey]) throw new Error('ALREADY_CLAIMED');
        db.claimedWeeks[weekKey] = true;
        this._saveLocalClans(db);
        const p = structuredClone(this.player);
        const granted = this._grantLocalReward(p, CLAN_WEEKLY_CHEST_REWARD);
        this._savePlayer(p);
        return { ok: true, offline: true, ...granted, player: p };
      }
    }

    async ackReferralPopup() {
    const p = structuredClone(this.player);
    p.pendingReferralPopup = null;
    this._savePlayer(p);
    try { await this._req('/api/referral/ack-popup', { method: 'POST', body: {} }); } catch { /* ignore */ }
  }
}

export const api = new ApiClient();
