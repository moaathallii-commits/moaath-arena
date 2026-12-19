/**
 * Infinite Evolution -- Weekly Clan Wars Tournament Engine (v4.4.0 #440)
 */
import { getSyriaWeekKey } from './endgame_e2.js';

const WAR_STORAGE_KEY = 'ie_clan_war_weekly_v1';

export const CLAN_WAR_MILESTONES = Object.freeze([
  { id: 'cw_m1', target: 1500,  coins: 60,  shards: 10, labelAr: '\u0635\u0646\u062f\u0648\u0642 \u0627\u0644\u0637\u0644\u064a\u0639\u0629', labelEn: 'Vanguard Chest' },
  { id: 'cw_m2', target: 4500,  coins: 120, shards: 22, labelAr: '\u0635\u0646\u062f\u0648\u0642 \u0627\u0644\u0639\u0627\u0635\u0641\u0629', labelEn: 'Storm Chest' },
  { id: 'cw_m3', target: 10000, coins: 220, shards: 40, labelAr: '\u0635\u0646\u062f\u0648\u0642 \u0633\u064a\u062f \u0627\u0644\u062d\u0631\u0628', labelEn: 'Warlord Chest' }
]);

const RIVAL_CLANS_POOL = Object.freeze([
  { id: 'riv_sham',    tag: 'SYR', name: '\u0635\u0642\u0648\u0631 \u0627\u0644\u0634\u0627\u0645', emblem: '\ud83d\udd25', basePts: 11200 },
  { id: 'riv_neon',    tag: 'NEO', name: '\u0630\u0626\u0627\u0628 \u0627\u0644\u0646\u064a\u0648\u0646', emblem: '\u26a1', basePts: 14800 },
  { id: 'riv_desert',  tag: 'DSR', name: '\u062f\u0631\u0639 \u0627\u0644\u0635\u062d\u0631\u0627\u0621', emblem: '\ud83e\udd85', basePts: 8900 },
  { id: 'riv_omega',   tag: 'OMG', name: '\u062d\u0631\u0633 \u0623\u0648\u0645\u064a\u063a\u0627', emblem: '\ud83d\udc51', basePts: 18400 },
  { id: 'riv_thunder', tag: 'THD', name: '\u0641\u064a\u0644\u0642 \u0627\u0644\u0631\u0639\u062f', emblem: '\ud83d\udee1\ufe0f', basePts: 12900 }
]);

export function loadClanWarState(nowMs = Date.now()) {
  const weekKey = getSyriaWeekKey(nowMs);
  const def = { weekKey, personalPts: 0, battles: 0, claimedMilestones: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(WAR_STORAGE_KEY) || 'null');
    if (!raw || raw.weekKey !== weekKey) return def;
    return {
      weekKey,
      personalPts: Math.max(0, Math.floor(Number(raw.personalPts || 0))),
      battles: Math.max(0, Math.floor(Number(raw.battles || 0))),
      claimedMilestones: raw.claimedMilestones && typeof raw.claimedMilestones === 'object' ? raw.claimedMilestones : {}
    };
  } catch {
    return def;
  }
}

export function saveClanWarState(st) {
  try { localStorage.setItem(WAR_STORAGE_KEY, JSON.stringify(st)); } catch {}
  return st;
}

export function recordClanWarRun(runRes, nowMs = Date.now()) {
  if (!runRes) return null;
  const st = loadClanWarState(nowMs);
  const isRaid = runRes.mode === 'raid';
  const isEndless = runRes.mode === 'endless' || runRes.mode === 'skill_league';
  const diffBoost = runRes.difficulty === 'nightmare' ? 1.75 : (runRes.difficulty === 'heroic' ? 1.40 : 1.0);
  let pts = 0;
  if (isRaid) {
    pts = runRes.victory && runRes.bossDefeated ? 1650 : 480;
  } else if (isEndless) {
    pts = Math.min(2400, Math.round(Number(runRes.meters || 0) * 0.25) + Number(runRes.endlessBossKills || 0) * 420);
  } else {
    pts = Math.round(((runRes.victory ? 680 : 220) + (runRes.bossDefeated ? 420 : 0)) * diffBoost);
  }
  st.personalPts += Math.max(120, pts);
  st.battles += 1;
  return { added: Math.max(120, pts), state: saveClanWarState(st) };
}

export function claimClanWarMilestone(msId, nowMs = Date.now()) {
  const def = CLAN_WAR_MILESTONES.find((m) => m.id === msId);
  if (!def) throw new Error('MILESTONE_NOT_FOUND');
  const st = loadClanWarState(nowMs);
  if (st.claimedMilestones[msId]) throw new Error('ALREADY_CLAIMED');
  if (st.personalPts < def.target) throw new Error('TARGET_NOT_MET');
  st.claimedMilestones[msId] = true;
  saveClanWarState(st);
  return { milestone: def, state: st };
}

export function getWeeklyWarCountdown(nowMs = Date.now()) {
  const syMs = nowMs + 3 * 3600 * 1000;
  const d = new Date(syMs);
  const dayOfWeek = (d.getUTCDay() + 6) % 7;
  const daysLeft = 6 - dayOfWeek;
  const hrsLeft = 23 - d.getUTCHours();
  return { days: Math.max(0, daysLeft), hours: Math.max(0, hrsLeft) };
}

export function buildClanWarBoard(myClan, nowMs = Date.now()) {
  const st = loadClanWarState(nowMs);
  const dayFactor = Math.max(0.25, Math.min(1.0, (((new Date(nowMs + 3 * 3600 * 1000).getUTCDay() + 6) % 7) + 1) / 7));
  const myTag = String(myClan?.tag || '').toUpperCase();
  const rivals = RIVAL_CLANS_POOL.filter((r) => r.tag !== myTag).slice(0, 3).map((r) => ({
    id: r.id, tag: r.tag, name: r.name, emblem: r.emblem,
    warPts: Math.round(r.basePts * dayFactor),
    isMe: false
  }));
  const myPts = Math.floor(Number(myClan?.weeklyDamage || 0)) + st.personalPts;
  const list = [
    ...rivals,
    {
      id: myClan?.id || 'my_clan',
      tag: myClan?.tag || 'EVO',
      name: myClan?.name || '\u0639\u0634\u064a\u0631\u062a\u0643',
      emblem: myClan?.emblem || '\ud83d\udee1\ufe0f',
      warPts: myPts,
      isMe: true
    }
  ].sort((a, b) => b.warPts - a.warPts);
  const myRank = Math.max(1, list.findIndex((c) => c.isMe) + 1);
  return { weekKey: st.weekKey, list, myRank, warState: st, countdown: getWeeklyWarCountdown(nowMs) };
}
