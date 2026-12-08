/**
 * Infinite Evolution — Unified Worker API Client + Resilient Offline Fallback
 * Endpoint: https://moaath-arena-worker.moaathallii.workers.dev
 */
import { bus } from '../core/event_bus.js';
import { IE_REGISTRY } from '../config/registry.js';
import { calcUpgradeCost } from '../config/catalog.js';

export const WORKER_BASE_URL = 'https://moaath-arena-worker.moaathallii.workers.dev';

const STORAGE_KEYS = {
  token: 'ie_auth_token_v1',
  player: 'ie_player_cache_v1',
  queue: 'ie_pending_runs_v1'
};

function generateLocalCode(uid) {
  const clean = (uid || 'LOCAL1').replace(/[^A-Z0-9]/gi, '').toUpperCase();
  return `IE-${(clean + '7K9M2P').slice(0, 6)}`;
}

function createDefaultLocalPlayer() {
  const uid = `loc_${Date.now().toString(36)}`;
  return {
    uid,
    schemaVersion: 1,
    displayName: 'بطل الطريق',
    isGuest: true,
    lang: localStorage.getItem('ie_lang') || 'ar',
    createdAt: Date.now(),
    coins: 0,
    instantCharges: 1,
    directTickets: 0,
    campaignStage: 1,
    bestEndlessMeters: 0,
    firstBossKills: {},
    equipped: {
      car: 'car_std_01',
      primary: 'wpn_pri_std_01',
      side: 'wpn_side_std_01',
      armor: 'arm_std_01',
      drone: null,
      commander: 'cmd_01_tariq'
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
    referredBy: null,
    referralCarryOver: 0,
    referralTotalEarned: 0,
    pendingReferralPopup: null,
    extensions: {}
  };
}

class ApiClient {
  constructor() {
    this.token = localStorage.getItem(STORAGE_KEYS.token) || '';
    this.online = false;
    this.player = this._loadCachedPlayer() || createDefaultLocalPlayer();
  }

  _loadCachedPlayer() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.player);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  _savePlayer(p) {
    if (!p) return;
    this.player = p;
    try {
      localStorage.setItem(STORAGE_KEYS.player, JSON.stringify(p));
    } catch { /* quota safe */ }
    bus.emit('player:updated', p);
  }

  _setToken(t) {
    this.token = t || '';
    if (this.token) localStorage.setItem(STORAGE_KEYS.token, this.token);
    else localStorage.removeItem(STORAGE_KEYS.token);
  }

  async _req(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs || 7000);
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

  async bootstrap() {
    // 1. Fetch live config & dynamic extensions
    try {
      const live = await this._req('/api/config/live');
      IE_REGISTRY.applyLivePayload(live);
    } catch {
      // Proceed smoothly with bundled Phase 1 catalog
    }

    // 2. Authenticate or restore player state
    try {
      if (this.token) {
        const st = await this._req('/api/player/state');
        if (st.player) this._savePlayer(st.player);
      } else {
        const gst = await this._req('/api/auth/guest', {
          method: 'POST',
          body: { lang: localStorage.getItem('ie_lang') || 'ar' }
        });
        if (gst.token) this._setToken(gst.token);
        if (gst.player) this._savePlayer(gst.player);
      }
      await this._flushPendingRuns();
    } catch (err) {
      if (err.status === 401) {
        // Token expired — re-auth guest transparently
        this._setToken('');
        try {
          const gst = await this._req('/api/auth/guest', { method: 'POST', body: {} });
          if (gst.token) this._setToken(gst.token);
          if (gst.player) this._savePlayer(gst.player);
        } catch { /* stay in resilient local mode */ }
      }
    }

    // Trigger midnight referral popup if waiting!
    if (this.player?.pendingReferralPopup) {
      bus.emit('referral:payout_ready', this.player.pendingReferralPopup);
    }
    return this.player;
  }

  async register({ username, password, displayName }) {
    const res = await this._req('/api/auth/register', {
      method: 'POST',
      body: { username, password, displayName }
    });
    if (res.token) this._setToken(res.token);
    if (res.player) this._savePlayer(res.player);
    return res;
  }

  async login({ username, password }) {
    const res = await this._req('/api/auth/login', {
      method: 'POST',
      body: { username, password }
    });
    if (res.token) this._setToken(res.token);
    if (res.player) this._savePlayer(res.player);
    if (this.player?.pendingReferralPopup) {
      bus.emit('referral:payout_ready', this.player.pendingReferralPopup);
    }
    return res;
  }

  async buyItem(itemId) {
    try {
      const res = await this._req('/api/garage/buy', { method: 'POST', body: { itemId } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      // Offline resilient buy
      const item = IE_REGISTRY.items.get(itemId);
      if (!item || this.player.coins < item.coinPrice) throw new Error('INSUFFICIENT_COINS');
      const p = structuredClone(this.player);
      p.coins -= item.coinPrice;
      p.owned[itemId] = { level: 1, spentCoins: 0 };
      this._savePlayer(p);
      return { ok: true, offline: true, player: p };
    }
  }

  async upgradeItem(itemId) {
    try {
      const res = await this._req('/api/garage/upgrade', { method: 'POST', body: { itemId } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      // Offline resilient quadratic upgrade
      const p = structuredClone(this.player);
      const owned = p.owned[itemId];
      const item = IE_REGISTRY.items.get(itemId);
      if (!owned || !item) throw new Error('ITEM_NOT_OWNED');
      const cost = calcUpgradeCost(item.tier, owned.level);
      if (p.coins < cost) throw new Error('INSUFFICIENT_COINS');
      p.coins -= cost;
      owned.level += 1;
      owned.spentCoins = (owned.spentCoins || 0) + cost;
      this._savePlayer(p);
      return { ok: true, offline: true, newLevel: owned.level, cost, player: p };
    }
  }

  async equipItem(itemId) {
    try {
      const res = await this._req('/api/garage/equip', { method: 'POST', body: { itemId } });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status) throw err;
      const item = IE_REGISTRY.items.get(itemId);
      if (!item) throw new Error('ITEM_NOT_FOUND');
      const p = structuredClone(this.player);
      p.equipped[item.slot] = itemId;
      this._savePlayer(p);
      return { ok: true, offline: true, player: p };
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

  async startRun(stage, mode = 'campaign') {
    try {
      const res = await this._req('/api/run/start', { method: 'POST', body: { stage, mode } });
      return res.runId || '';
    } catch {
      return `local_run_${Date.now().toString(36)}`;
    }
  }

  async submitRun(payload) {
    try {
      const res = await this._req('/api/run/submit', { method: 'POST', body: payload });
      if (res.player) this._savePlayer(res.player);
      return res;
    } catch (err) {
      if (err.status && err.status !== 500) throw err;
      // Offline queue + local calculation matching server exact rules (75% Fair Consolation)
      this._enqueueRun(payload);
      const p = structuredClone(this.player);
      const keepRatio = Number(IE_REGISTRY.liveConfig?.defeat_keep_coins_ratio ?? 0.75);
      const stageCoinsAwarded = payload.victory
        ? payload.roadCoins
        : Math.floor(payload.roadCoins * keepRatio);
      const ch = Math.ceil((payload.stage || 1) / 5);
      let firstBossBonus = 0;
      if (payload.victory && payload.bossDefeated && payload.bossId && !p.firstBossKills[payload.bossId]) {
        firstBossBonus = 75 + (ch - 1) * 20;
        p.firstBossKills[payload.bossId] = Date.now();
      }
      const totalEarned = stageCoinsAwarded + firstBossBonus;
      p.coins += totalEarned;
      if (payload.victory) p.campaignStage = Math.max(p.campaignStage, (payload.stage || 1) + 1);
      p.bestEndlessMeters = Math.max(p.bestEndlessMeters || 0, payload.meters || 0);
      this._savePlayer(p);
      return {
        ok: true,
        offline: true,
        victory: payload.victory,
        stageCoinsAwarded,
        firstBossBonus,
        totalEarned,
        player: p
      };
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
    try {
      list = JSON.parse(localStorage.getItem(STORAGE_KEYS.queue) || '[]');
    } catch { return; }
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

  // --- SMART 2% REFERRAL API ---
  async bindReferralCode(code) {
    const res = await this._req('/api/referral/bind', { method: 'POST', body: { code } });
    if (res.player) this._savePlayer(res.player);
    return res;
  }

  async getReferralStats() {
    try {
      const res = await this._req('/api/referral/stats');
      if (res.pendingReferralPopup) {
        bus.emit('referral:payout_ready', res.pendingReferralPopup);
      }
      return res;
    } catch {
      // Offline graceful stats calculation using Syria UTC+3 clock
      const now = Date.now();
      const offsetMs = 3 * 3600 * 1000;
      const d = new Date(now + offsetMs);
      const nextMidLocal = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
      const nextPayoutAtMs = nextMidLocal - offsetMs;
      const code = this.player.referralCode;
      return {
        ok: true,
        offline: true,
        rate: 0.02,
        referralCode: code,
        isGuest: this.player.isGuest,
        referredBy: this.player.referredBy,
        totalInvited: 0,
        activeTodayCount: 0,
        todayPendingFloat: 0,
        carryOverFloat: this.player.referralCarryOver || 0,
        estimatedNextPayoutFloat: this.player.referralCarryOver || 0,
        totalEarnedCoins: this.player.referralTotalEarned || 0,
        nextPayoutAtMs,
        secondsUntilMidnight: Math.max(0, Math.floor((nextPayoutAtMs - now) / 1000)),
        invitedList: [],
        payoutHistory: [],
        shareTextAr: `انضم معي إلى لعبة تطور لانهائي! استخدم كود الإحالة الخاص بي (${code}) وانطلق في السباق القتالي!`,
        shareTextEn: `Join me in Infinite Evolution! Use my referral code (${code}) and start racing!`
      };
    }
  }

  async ackReferralPopup() {
    const p = structuredClone(this.player);
    p.pendingReferralPopup = null;
    this._savePlayer(p);
    try {
      await this._req('/api/referral/ack-popup', { method: 'POST', body: {} });
    } catch { /* already cleared locally */ }
  }
}

export const api = new ApiClient();
