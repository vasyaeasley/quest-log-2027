/* QUEST LOG 2027 - app.js
 * Part 1: rules engine and persistence (no DOM).  Part 2: UI. */

/* ================================================================
 * PART 1 - ENGINE
 * ================================================================ */
(() => {
'use strict';
const D = window.QDATA, KEY = 'quest2027_rpg_v2', VERSION = 2;
const { REWARD: R, PENALTY: PEN } = D;

/* ---------- calendar: every date is a YYYY-MM-DD key, compared at UTC noon so DST never shifts a day ---------- */
const pad = n => String(n).padStart(2, '0');
const toMs = k => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d, 12); };
const fromMs = ms => { const d = new Date(ms); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
const addDays = (k, n) => fromMs(toMs(k) + n * 864e5);
const diffDays = (a, b) => Math.round((toMs(b) - toMs(a)) / 864e5);
const dow = k => new Date(toMs(k)).getUTCDay();
const weekendKey = d => dow(d) === 6 ? 'sat' : dow(d) === 0 ? 'sun' : '';
const validClock = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const minutesOf = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
function clockLabel(min) {
  const h = Math.floor(min / 60) % 24;
  return `${h % 12 || 12}:${pad(min % 60)} ${h < 12 ? 'AM' : 'PM'}`;
}
const validWake = t => validClock(t) && t > '04:00' && t < '12:30';
const validHours = (open, close) => validClock(open) && validClock(close) && open >= '04:00' && close > open;
const mondayOf = k => addDays(k, -((dow(k) + 6) % 7));
const isKey = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && fromMs(toMs(k)) === k;
/* 4:00 AM grace: before that, it is still yesterday */
function gameDay(now = new Date()) {
  const k = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return now.getHours() < 4 ? addDays(k, -1) : k;
}
/* Stable 0-1 number for a string, so date-seeded picks survive a refresh. */
function chance(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
const pickBy = (seed, list) => list[Math.floor(chance(seed) * list.length)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- state ---------- */
let S = null, memoryOnly = false, emit = () => {}, previousSave = null;
const mkDay = d => ({ d, quests: [], learn: {}, saved: false, status: '', xp: 0, dmg: 0, cursed: false, cut: 0, chest: false, sprints: 0, workouts: 0, made: false, recap: null, deep: 0, recovery: {},
  rerolled: false, activities: [], combo: null, stretches: {}, stretchBonus: null, hits: [], linkedRewards: [] });
const mkTile = t => ({ type: t.type, short: t.short, title: t.title, icon: t.icon, done: false, count: 0, target: t.target || 1, subs: (t.subs || []).map(x => ({ t: x, d: false })), paid: false });
function fresh(today) {
  return {
    v: VERSION, seasonWipeId: '', created: today, lastDay: today, poolsReady: true, weekendPoolsReady: true,
    syncMeta: { deviceId: uid(), updatedAt: 0, tombstones: {}, receipts: {} },
    hero: { level: 1, xp: 0, loose: 0, hp: 100, gold: 0, streak: 0, best: 0, saves: 0, wards: 0, disc: 0, cursed: false, missRun: 0, soul: null, hollow: null, multBreak: '', life: 0, pendingChests: [], claimedChests: [], chestPaid: {},
      familyTier: {}, familyWins: {}, cleanNoShrinkStreak: 0, curfewStreak: 0 },
    passes: [], curfew: {},
    cat: { quest: 0, learn: 0, train: 0, bingo: 0, boss: 0, focus: 0, chest: 0 },
    days: {}, queue: [], templates: D.QUESTS.map(q => ({ ...q, days: q.days.slice() })),
    schedule: { phys130b: [2, 4, 5], phys135b: [1, 3, 4, 5], chem: [2, 3, 4], russian: [1, 2, 3, 4],
      blocks: D.MEETINGS.map(m => ({ ...m })), labels: Object.fromEntries(D.CLASSES.map(c => [c.id, c.code])) },
    topics: Object.fromEntries(D.CLASSES.map(c => [c.id, ''])), living: false,
    bosses: {}, trophies: [], sessions: {}, workoutLog: [], machineLog: [], prs: [], lastGym: '', nextGym: 'P',
    bingo: { tiles: D.BINGO.map(mkTile), lines: [], focus: { week: '', ids: [] } },
    shop: { owned: [], tint: 'amber', equipped: Object.fromEntries(D.SLOTS.map(slot => [slot, { ids: [] }])) },
    tower: { unlocked: 1, floor: 1 }, timer: null,
    settings: { stakes: 'auto', week: 0, crt: false, reduced: false, muted: false, haptics: true, bedtime: '23:30', ambient: false, compassExpanded: false,
      gymDays: D.GYM_DAYS.slice(), ownsBands: false, curfewTz: D.CURFEW.tz, maxes: { ...D.BASELINE }, baseline: {},
      weekend: { sat: { ...D.WEEKEND.sat }, sun: { ...D.WEEKEND.sun } } },
    flags: { intro: false, armed: false, quarter: false }
  };
}

/* Everything loaded or imported passes through here, so a bad file can never poison the game. */
const num = (v, d, lo = 0, hi = 1e9) => (typeof v === 'number' && isFinite(v)) ? Math.min(hi, Math.max(lo, v)) : d;
const int = (...a) => Math.round(num(...a));
const str = (v, max = 200, d = '') => typeof v === 'string' ? v.slice(0, max) : d;
const idOf = v => str(v, 40).replace(/[^\w@-]/g, '') || uid();
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const arr = (v, max = 5000) => Array.isArray(v) ? v.slice(0, max) : [];
const oneOf = (v, list, d) => list.includes(v) ? v : d;
const normAward = a => a && typeof a === 'object' ? { xp: int(a.xp, 0), gold: int(a.gold, 0), dmg: int(a.dmg, 0), crit: !!a.crit, boss: str(a.boss, 40), hitId: str(a.hitId, 40), disc: oneOf(a.disc, ['', 'step', 'full'], ''), heal: int(a.heal, 0), banked: !!a.banked } : null;
const normSets = sets => arr(sets, 12).map(s => ({ lb: num(obj(s).lb, null, 0, 5000), reps: int(obj(s).reps, null, 1, 9999) || null }));
function normActivity(a) {
  return { id: idOf(a.id), kind: a.kind, type: oneOf(a.type, D.ACTIVITIES[a.kind], D.ACTIVITIES[a.kind][0]),
    label: str(a.label, 60), miles: num(a.miles, 0, 0, 1000), minutes: int(a.minutes, 0, 0, 1440), grade: str(a.grade, 12),
    intensity: oneOf(a.intensity, ['Light', 'Moderate', 'Hard'], 'Moderate'), friends: !!a.friends, note: str(a.note, 200),
    tile: int(a.tile, -1, -1, 24), award: normAward(a.award) };
}
const GROUPS = ['push', 'pull', 'legs', 'core', 'forearms'];
function normTrial(t) {
  if (!t || typeof t !== 'object' || !(Object.hasOwn(D.FAMILIES, t.family) || ['mobility', 'focus'].includes(t.family))) return null;
  return { t: str(t.t, 40), family: t.family, muscles: arr(t.muscles, 5).map(m => str(m, 12)), tier: int(t.tier, 0, 0, 200), base: int(t.base, 1, 1, 9999), target: int(t.target, 1, 1, 9999),
    unit: oneOf(t.unit, ['reps', 'sec', 'min'], 'reps'), red: !!t.red };
}
const normQuest = q => ({
  id: idOf(q.id), title: str(q.title, 140, 'Quest'), shrink: str(q.shrink, 140), phase: oneOf(q.phase, D.PHASES.map(p => p.id), 'morning'), tier: oneOf(q.tier, ['S', 'M', 'L'], 'M'),
  core: q.core ? idOf(q.core) : '', done: !!q.done, shrunk: !!q.shrunk, deferred: !!q.deferred, overdue: !!q.overdue, roll: num(q.roll, Math.random(), 0, 1), award: normAward(q.award),
  ...(normTrial(q.trial) && { trial: normTrial(q.trial) })
});
/* Every level from 2 up is either claimed or waiting. Levels reached before chests existed count as claimed. */
function normalizeChests(H, h, grandfathered) {
  const levels = v => [...new Set(arr(v).filter(n => Number.isInteger(n) && n > 1 && n <= 999))];
  const claimed = new Set(levels(h.claimedChests));
  for (let l = 2; l <= grandfathered; l++) claimed.add(l);
  const pending = new Set(levels(h.pendingChests).filter(l => !claimed.has(l)));
  for (let l = 2; l <= H.level; l++) if (!claimed.has(l)) pending.add(l);
  H.claimedChests = [...claimed].sort((a, b) => a - b);
  H.pendingChests = [...pending].sort((a, b) => a - b);
  H.chestPaid = {};
  for (const l of H.claimedChests) {
    const paid = int(obj(h.chestPaid)[l], 0);
    if (paid) H.chestPaid[l] = paid;
  }
}
// Reworded built-in quests replace earlier text only where it was never edited.
function freshCopy(t) {
  const old = D.OLD_QUEST_TEXT[t.id], now = old && D.QUESTS.find(q => q.id === t.id);
  if (!now) return t;
  return { ...t, title: old.some(o => o[0] === t.title) ? now.title : t.title, shrink: old.some(o => o[1] === t.shrink) ? now.shrink : t.shrink };
}
function normalize(raw, today) {
  raw = obj(raw);
  const s = fresh(today), h = obj(raw.hero), H = s.hero;
  if (raw.seasonWipeId === D.SEASON.id) s.seasonWipeId = D.SEASON.id;
  if (isKey(raw.created)) s.created = raw.created;
  if (isKey(raw.lastDay)) s.lastDay = raw.lastDay;
  H.level = int(h.level, 1, 1, 999);
  // Saves from before v1.6 used a steeper curve. Carry XP past the new cap into the next level instead of clipping it.
  const preChest = !Array.isArray(h.claimedChests), reachedLevel = H.level;
  H.xp = int(h.xp, 0, 0, (preChest ? oldNeed(H.level) : need(H.level)) - 1);
  while (H.level < 999 && H.xp >= need(H.level)) H.xp -= need(H.level++);
  H.xp = Math.min(H.xp, need(H.level) - 1);
  normalizeChests(H, h, preChest ? reachedLevel : 1);
  H.loose = int(h.loose, 0); H.hp = int(h.hp, 100, 0, 100); H.gold = int(h.gold, 0);
  H.streak = int(h.streak, 0); H.best = Math.max(H.streak, int(h.best, 0)); H.saves = int(h.saves, 0); H.wards = int(h.wards, 0, 0, 9);
  H.disc = int(h.disc, 0, 0, 2); H.cursed = !!h.cursed; H.missRun = int(h.missRun, 0); H.multBreak = isKey(h.multBreak) ? h.multBreak : ''; H.life = int(h.life, 0);
  s.passes = arr(raw.passes, 2000).filter(p => p && ['shrink', 'shield'].includes(p.k) && typeof p.id === 'string').map(p => ({
    id: str(p.id, 60).replace(/[^\w@-]/g, ''), at: int(p.at, 0, 0, 1e14), k: p.k, n: int(p.n, 0, -2, 2), why: str(p.why, 12), d: isKey(p.d) ? p.d : s.created }));
  // Saves from before the ledger kept two shield counters. Carry up to three over and pay gold for a fourth.
  if (!Array.isArray(raw.passes) && typeof h.free === 'number') {
    const had = int(h.free, 2, 0, 2) + int(h.extra, 0, 0, 4), kept = Math.min(D.PASSES.cap, had);
    s.passes.push({ id: 'legacy-shield', at: 0, k: 'shield', n: kept - D.PASSES.start, why: 'legacy', d: s.created });
    H.gold += (had - kept) * D.PASSES.legacyGold;
  }
  for (const [d, c] of Object.entries(obj(raw.curfew))) if (isKey(d) && ['hit', 'miss'].includes(c?.r)) s.curfew[d] = { r: c.r, hp: int(c.hp, 0, 0, 100), at: int(c.at, 0, 0, 1e14) };
  if (h.soul && isKey(h.soul.from) && int(h.soul.xp, 0) > 0) H.soul = { xp: int(h.soul.xp, 0), from: h.soul.from };
  if (h.hollow) H.hollow = { trial: int(h.hollow.trial, 0, 0, 1) };
  if (!H.hollow && H.hp === 0) H.hp = 1;
  for (const k in s.cat) s.cat[k] = int(obj(raw.cat)[k], 0);
  for (const [d, r] of Object.entries(obj(raw.days))) {
    if (!isKey(d) || !r) continue;
    const day = mkDay(d);
    if (weekendKey(d) && typeof r.weekendRest?.on === 'boolean') day.weekendRest = { on: r.weekendRest.on, ...(r.weekendRest.checkIn === true && { checkIn: true }) };
    if (weekendKey(d) && r.weekendLoss) {
      const loss = obj(r.weekendLoss);
      day.weekendLoss = { loose: int(loss.loose, 0), xp: int(loss.xp, 0), levels: int(loss.levels, 0, 0, 1) };
    }
    day.quests = arr(r.quests, 200).filter(Boolean).map(normQuest);
    day.rerolled = !!r.rerolled;
    day.activities = arr(r.activities).filter(a => a && Object.hasOwn(D.ACTIVITIES, a.kind) && a.award).map(normActivity).filter(a => a.award);
    day.combo = normAward(r.combo);
    for (const [key, check] of Object.entries(obj(r.stretches))) {
      if (/^W([1-9]|10)-[ABCPRLH]-[0-3]$/.test(key)) day.stretches[key] = { done: check?.done === true };
    }
    for (const [key, c] of Object.entries(obj(r.recovery))) {
      if (/^W([1-9]|10)-[ABCPRLH]$/.test(key) && ['ready', 'pain'].includes(c?.check)) day.recovery[key] = { check: c.check, g: arr(c.g, 5).filter(g => GROUPS.includes(g)) };
    }
    const bonus = obj(r.stretchBonus);
    const stretchAward = normAward(bonus.award);
    if (typeof bonus.key === 'string' && /^W([1-9]|10)-[ABCPRLH]$/.test(bonus.key) && stretchAward) {
      day.stretchBonus = { key: bonus.key, award: stretchAward };
    }
    day.hits = arr(r.hits, 12).filter(Boolean).map(x => ({ id: idOf(x.id), label: str(x.label, 60), dmg: int(x.dmg, 0) }));
    day.linkedRewards = arr(r.linkedRewards, 37).filter(x => x && normAward(x.award)).map(x => ({ line: !!x.line, i: int(x.i, 0, 0, x.line ? 11 : 24), award: normAward(x.award) }));
    for (const c of D.CLASSES) { const l = obj(obj(r.learn)[c.id]); day.learn[c.id] = { topic: str(l.topic, 160), note: str(l.note, 280), done: !!l.done, living: !!l.living, award: normAward(l.award) }; }
    day.saved = !!r.saved; day.status = oneOf(r.status, ['', 'saved', 'missed', 'rest', 'ward', 'safe'], ''); day.xp = int(r.xp, 0); day.dmg = int(r.dmg, 0);
    ['cursed', 'chest', 'made'].forEach(k => { day[k] = !!r[k]; });
    ['cut', 'sprints', 'workouts', 'deep'].forEach(k => { day[k] = int(r[k], 0); });
    if (r.recap) day.recap = { base: int(r.recap.base, 0), mult: num(r.recap.mult, 1, 1, 2), banked: int(r.recap.banked, 0), streak: int(r.recap.streak, 0), quests: int(r.recap.quests, 0), learn: int(r.recap.learn, 0) };
    s.days[d] = day;
  }
  s.queue = arr(raw.queue, 500).filter(q => q && isKey(q.due)).map(q => ({ ...normQuest(q), due: q.due }));
  if (Array.isArray(raw.templates)) {
    const templates = arr(raw.templates).filter(Boolean).map(freshCopy).map(t => ({ id: idOf(t.id), title: str(t.title, 140, 'Quest'), shrink: str(t.shrink, 140), phase: oneOf(t.phase, D.PHASES.map(p => p.id), 'morning'), tier: oneOf(t.tier, ['S', 'M', 'L'], 'M'), pool: !!t.pool, days: arr(t.days, 7).filter(n => Number.isInteger(n) && n >= 0 && n < 7) }));
    // Replace only the old built-in templates, never today's roll or user repeats.
    if (raw.poolsReady) {
      if (!raw.weekendPoolsReady) {
        const have = new Set(templates.map(t => t.id));
        templates.push(...s.templates.filter(t => t.id.startsWith('pool-weekend-') && !have.has(t.id)));
      }
      s.templates = templates;
    }
    else s.templates.push(...templates.filter(t => !/^q-(water|targets|class|library|outside|move|pset|pack|lights)$/.test(t.id)));
  }
  const schedule = obj(raw.schedule);
  for (const c of D.CLASSES) {
    if (Array.isArray(schedule[c.id])) s.schedule[c.id] = schedule[c.id].filter(n => Number.isInteger(n) && n >= 0 && n < 7).slice(0, 7);
    s.schedule.labels[c.id] = str(obj(schedule.labels)[c.id], 32).trim() || c.code;
    s.topics[c.id] = str(obj(raw.topics)[c.id], 160);
  }
  if (Array.isArray(schedule.blocks)) {
    s.schedule.blocks = arr(schedule.blocks, 80).filter(validMeeting).map(m => ({
      cid: m.cid, day: m.day, start: m.start, end: m.end, kind: str(m.kind, 24).trim() || 'Class', zoom: !!m.zoom
    }));
  } else {
    s.schedule.blocks = s.schedule.blocks.filter(m => s.schedule[m.cid].includes(m.day));
    for (const c of D.CLASSES) for (const day of s.schedule[c.id]) {
      if (!s.schedule.blocks.some(m => m.cid === c.id && m.day === day)) {
        s.schedule.blocks.push({ ...D.MEETINGS.find(m => m.cid === c.id), day, zoom: false });
      }
    }
  }
  s.living = !!raw.living;
  for (const [id, b] of Object.entries(obj(raw.bosses)).slice(-200)) if (b && isKey(b.start) && isKey(b.end)) s.bosses[idOf(id)] = { id: idOf(id), week: int(b.week, 0, 0, 12), start: b.start, end: b.end, sprite: str(b.sprite, 20).replace(/\W/g, '') || 'slime', name: str(b.name, 40), taunt: str(b.taunt, 120), max: int(b.max, 400, 1), hp: int(b.hp, 400), dead: isKey(b.dead) ? b.dead : '', struck: !!b.struck };
  s.trophies = arr(raw.trophies, 300).filter(Boolean).map(t => ({ id: idOf(t.id), name: str(t.name, 40), sprite: str(t.sprite, 20).replace(/\W/g, '') || 'slime', day: isKey(t.day) ? t.day : today }));
  for (const b of Object.values(s.bosses)) {
    const current = D.ENCOUNTERS[b.week - 1] || (b.week === 0 ? D.TRAINING_BOSS : D.ROAMING.find(r => r.name === b.name));
    if (current) { b.name = current.name; b.sprite = current.sprite; b.taunt = current.taunt; }
    b.bounty = normAward(obj(obj(raw.bosses)[b.id]).bounty);
  }
  for (const t of s.trophies) {
    const b = s.bosses[t.id] || D.ENCOUNTERS.find(e => e.id === t.id);
    if (b) { t.name = b.name; t.sprite = b.sprite; }
  }
  for (const [k, v] of Object.entries(obj(raw.sessions))) if (/^W([1-9]|10)-[ABCPRLH]$/.test(k) && v) {
    const x = s.sessions[k] = { sets: {}, actual: {}, swaps: {}, done: isKey(v.done) ? v.done : '', times: int(v.times, 0) };
    const id = k.slice(-1);
    // v1.1 created empty sessions just by viewing a card. Only keep its plan if used.
    if (gymCycle.includes(id) && (v.legacy || !raw.nextGym)) {
      x.legacy = !!x.done || legacyOrders[id].some(e => arr(obj(v.sets)[e], 12).some(Boolean) ||
        normSets(obj(v.actual)[e]).some(a => a.lb !== null || a.reps !== null) || !!obj(v.swaps)[e]);
    }
    // The home circuit used to assume a pull-up bar. Keep that slot for cards already in use.
    if (id === 'H' && (v.bar || arr(obj(v.sets).pull, 12).some(Boolean))) x.bar = true;
    const od = obj(v.od);
    if (isKey(od.d) && exerciseOrder(id, x).includes(od.e) && Object.hasOwn(D.OVERDRIVE.mods, od.mod)) x.od = { d: od.d, e: od.e, mod: od.mod, p: num(od.p, 0, 0, 0.4), ok: !!od.ok };
    for (const e of exerciseOrder(id, x)) {
      x.sets[e] = arr(obj(v.sets)[e], 12).map(Boolean);
      x.actual[e] = normSets(obj(v.actual)[e]);
      x.swaps[e] = str(obj(v.swaps)[e], 60);
    }
  }
  s.workoutLog = arr(raw.workoutLog).filter(w => w && isKey(w.d)).map((w, i) => ({ id: idOf(w.id || `w-${w.d}-${str(w.k, 8)}-${i}`), d: w.d, k: str(w.k, 8).replace(/[^\w-]/g, ''), xp: int(w.xp, 0),
    ...(Array.isArray(w.g) && { g: w.g.filter(g => GROUPS.includes(g)) }),
    ...(Object.hasOwn(D.OVERDRIVE.mods, obj(w.od).mod) && { od: { name: str(w.od.name, 60), mod: w.od.mod, ok: !!w.od.ok } }),
    lifts: arr(w.lifts, 5).filter(Boolean).map(l => ({ name: str(l.name, 60), sets: normSets(l.sets), pr: !!l.pr })) }));
  s.machineLog = arr(raw.machineLog).filter(m => m && isKey(m.d) && /^[\w@-]{1,40}$/.test(str(m.id, 41)) &&
    str(m.name, 60).trim() && validMachineSet(m.lb, m.reps))
    .map(m => ({ id: m.id, d: m.d, name: m.name.trim().slice(0, 60), lb: m.lb, reps: m.reps }));
  const previous = s.workoutLog.filter(w => /-[PRL]$/.test(w.k)).at(-1);
  s.lastGym = oneOf(raw.lastGym, gymCycle, previous?.k.slice(-1) || '');
  s.nextGym = oneOf(raw.nextGym, gymCycle, following(s.lastGym));
  s.prs = arr(raw.prs).filter(p => p && isKey(p.d) && (p.k === 'push' || p.k === 'pull')).map((p, i) => ({ id: idOf(p.id || `pr-${p.d}-${p.k}-${int(p.r, 0)}-${i}`), d: p.d, k: p.k, r: int(p.r, 0, 0, 999), pr: !!p.pr, award: normAward(p.award) }));
  const rb = obj(raw.bingo), rt = arr(rb.tiles, 25);
  if (rt.length === 25) s.bingo.tiles = rt.map((t, i) => {
    t = obj(t); const base = s.bingo.tiles[i];
    if (i === 12) return { ...base, paid: !!t.paid };
    return { type: oneOf(t.type, ['once', 'count', 'project'], base.type), short: str(t.short, 14).trim() || base.short, title: str(t.title, 160).trim() || base.title, icon: oneOf(t.icon, D.TILE_ICONS, 'star'), done: !!t.done, count: int(t.count, 0, 0, 9999), target: int(t.target, 1, 1, 9999), subs: arr(t.subs, 20).filter(Boolean).map(x => ({ t: str(x.t, 100), d: !!x.d })), paid: !!t.paid };
  });
  s.bingo.lines = arr(rb.lines, 12).filter(n => Number.isInteger(n) && n >= 0 && n < 12);
  s.bingo.focus = { week: isKey(obj(rb.focus).week) ? rb.focus.week : '', ids: arr(obj(rb.focus).ids, 2).filter(n => Number.isInteger(n) && n >= 0 && n < 25) };
  const shop = obj(raw.shop), tower = obj(raw.tower);
  s.shop.owned = [...new Set(arr(shop.owned).filter(x => D.COSMETICS.some(i => (i.tint || i.id) === x)))];
  for (const slot of D.SLOTS) {
    const ids = slot === 'flame' ? [shop.tint] : arr(shop.equipped?.[slot]?.ids);
    s.shop.equipped[slot].ids = [...new Set(ids.filter(id => s.shop.owned.includes(id) &&
      D.COSMETICS.some(it => it.slot === slot && (it.tint || it.id) === id)))].slice(0, slot === 'props' ? 2 : 1);
  }
  s.shop.tint = s.shop.equipped.flame.ids[0] || 'amber';
  const reached = D.floorAt(H.level), unlocked = int(tower.unlocked, 1, 1, D.FLOORS.length);
  s.tower.unlocked = Math.max(reached, unlocked);
  s.tower.floor = reached > unlocked ? reached : int(tower.floor, unlocked, 1, unlocked);
  const t = obj(raw.timer);
  if (t.total) s.timer = { total: int(t.total, 1500, 60, 14400), left: int(t.left, 0, 0, 14400), endAt: num(t.endAt, 0, 0, 1e14), running: !!t.running };
  const st = obj(raw.settings);
  Object.assign(s.settings, { stakes: oneOf(st.stakes, ['auto', 'safe', 'hard'], 'auto'), week: int(st.week, 0, 0, 11), crt: !!st.crt, reduced: !!st.reduced, muted: !!st.muted, haptics: st.haptics !== false, ambient: !!st.ambient });
  if (validClock(st.bedtime)) s.settings.bedtime = st.bedtime;
  s.settings.ownsBands = !!st.ownsBands;
  if (Array.isArray(st.gymDays)) s.settings.gymDays = [...new Set(st.gymDays.filter(n => Number.isInteger(n) && n >= 0 && n < 7))].sort();
  s.settings.curfewTz = oneOf(st.curfewTz, D.CURFEW.zones.map(z => z[0]), D.CURFEW.tz);
  for (const k in s.settings.maxes) s.settings.maxes[k] = int(obj(st.maxes)[k], D.BASELINE[k], 0, 999);
  for (const [k, b] of Object.entries(obj(st.baseline))) if (Object.hasOwn(D.FAMILIES, k) && isKey(b?.d)) s.settings.baseline[k] = { tier: int(b.tier, 0, 0, 60), d: b.d };
  for (const key of Object.keys(D.WEEKEND)) {
    const hours = obj(st.weekend?.[key]), target = s.settings.weekend[key];
    if (validWake(hours.wake)) target.wake = hours.wake;
    if (validHours(hours.open, hours.close)) { target.open = hours.open; target.close = hours.close; }
  }
  s.settings.compassExpanded = !!st.compassExpanded;
  for (const k in s.flags) s.flags[k] = !!obj(raw.flags)[k];
  recount(s);
  window.QuestSync.restoreMetadata(s, raw);
  return s;
}

/* ---------- one-time season wipe ---------- */
const seasonDue = (s, now = Date.now()) => now >= D.SEASON.at && s.seasonWipeId !== D.SEASON.id;
/* Hero, history and loot start over. Settings, classes, quest templates and tile text survive.
   Stamped with the wipe instant, not the clock, so a freshly wiped device never outranks real progress. */
function seasonReset(old, today = gameDay()) {
  const s = fresh(today), keep = JSON.parse(JSON.stringify(old));
  s.seasonWipeId = D.SEASON.id;
  // Day one counts. Between midnight and 4 AM it is still Jan 3, which is exempt: its save was just erased.
  s.created = today < D.QUARTER.start ? today : addDays(today, -1);
  for (const k of ['templates', 'schedule', 'topics', 'living', 'settings']) s[k] = keep[k];
  Object.assign(s.settings, { week: 0, maxes: { ...D.BASELINE }, baseline: {} });
  s.bingo.tiles = keep.bingo.tiles.map(t => ({ ...t, done: false, count: 0, paid: false, subs: t.subs.map(x => ({ ...x, d: false })) }));
  s.flags.intro = keep.flags.intro;
  const { deviceId, receipts, tombstones } = keep.syncMeta;
  s.syncMeta = { deviceId, receipts, updatedAt: D.SEASON.at, tombstones: Object.fromEntries(Object.entries(tombstones).filter(([k]) => k.startsWith('templates:'))) };
  recount(s);
  return s;
}
/* Called on load, after imports, before every sync and on the 30-second clock check. */
function checkSeason(now = Date.now()) {
  if (!S || !seasonDue(S, now)) return false;
  S = seasonReset(S, gameDay(new Date(now)));
  today(); bossAt();
  persist();
  if (!memoryOnly) emit('changed');
  return true;
}

function persist() {
  if (memoryOnly) return;
  try {
    const json = JSON.stringify(S);
    localStorage.setItem(KEY, json);
    previousSave = JSON.parse(json);
  } catch (e) { memoryOnly = true; emit('memory'); }
}
function save() {
  recount(S);
  if (memoryOnly) return;
  const changed = window.QuestSync.track(S, previousSave);
  persist();
  if (changed && !memoryOnly) emit('changed');
}
function applySync(state, metadataOnly) {
  if (metadataOnly) {
    S.syncMeta = state.syncMeta;
    persist(); return;
  }
  const next = normalize(state, gameDay());
  next.syncMeta.deviceId = S.syncMeta.deviceId;
  next.timer = S.timer;
  const floors = D.FLOORS.slice(S.tower.unlocked, next.tower.unlocked);
  S = next; persist(); emit('synced', floors);
}
function load(date) {
  previousSave = null;
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { memoryOnly = true; }
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      S = normalize(parsed, date);
      if (!parsed?.syncMeta) S.syncMeta.updatedAt = Date.now();
      previousSave = JSON.parse(JSON.stringify(S));
      checkSeason();
      return true;
    } catch (e) {
      try { localStorage.setItem(KEY + '_corrupt', raw); } catch (e2) { /* storage full: nothing else to do */ }
    }
  }
  S = fresh(date);
  if (seasonDue(S)) S.seasonWipeId = D.SEASON.id;
  // Generated day-one records are not edits when adopting an existing Gist.
  today(); bossAt(); recount(S);
  previousSave = JSON.parse(JSON.stringify(S));
  return false;
}

/* ---------- derived values ---------- */
const oldNeed = level => 100 + (level - 1) * 35;
const need = level => D.XP_CURVE.base + D.XP_CURVE.step * (level - 1);
/* XP banked to arrive at a level: the exact sum of need(1)..need(level - 1). Sync merges rely on this. */
function totalXpForLevel(level) {
  let total = 0;
  for (let l = 1; l < level; l++) total += need(l);
  return total;
}
const rank = l => D.RANKS.find(r => l >= r[0])[1];
const multFor = streak => D.STREAK_TIERS.find(t => streak >= t[0])[1];
const inQuarter = d => d >= D.QUARTER.start && d <= D.QUARTER.end;
const hardcore = (d = S.lastDay) => S.settings.stakes === 'hard' || (S.settings.stakes === 'auto' && inQuarter(d));
const isRest = d => !!D.QUARTER.restDays[d];

/* ---------- Shrink Tokens and Defer Shields: a ledger, so two devices add up instead of overwriting ---------- */
function passes(kind, s = S, before = '') {
  const P = D.PASSES, list = s.passes.filter(p => p.k === kind).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
  const stop = before ? list.findIndex(p => p.id === before) : list.length;
  return list.slice(0, stop)
    .reduce((n, p) => Math.max(0, Math.min(P.cap, n + p.n)), P.start);
}
const shields = () => passes('shield'), tokens = () => passes('shrink');
// A daily has a different id on every device, so key it by its template.
const passId = (kind, q) => `${kind}-${q.core || q.id}-${S.lastDay}`;
const hasPass = (id, s = S) => s.passes.some(p => p.id === id);
function spendPass(k, id, why) {
  if (passes(k) < 1) return false;
  addPass(k, id, -1, why); return true;
}
function addPass(k, id, n, why, d = S.lastDay, at = Date.now()) { S.passes = [...S.passes.filter(p => p.id !== id), { id, at, k, n, why, d }]; }
function refundPass(id) {
  const p = S.passes.find(x => x.id === id);
  if (!p || p.d !== S.lastDay) return false;
  S.passes = S.passes.filter(x => x !== p); return true;
}

/* ---------- progress derived from day records, never stored as loose counters ---------- */
const daysOf = s => Object.keys(s.days).sort().map(d => s.days[d]);
const familyGroups = { push: ['push'], legs: ['legs'], core: ['core'], db_upper: ['push', 'pull'], db_lower: ['legs'], src_pull: ['pull', 'forearms'] };
/* Clean full-size wins raise a family. Red Gates pay in XP and feats, never in tiers. Joint pain steps back and pauses it. */
function familyProgress(s) {
  const tier = {}, wins = {}, paused = {}, base = s.settings.baseline, used = new Set();
  for (const f in D.FAMILIES) { tier[f] = 0; wins[f] = 0; }
  const calibrate = d => { for (const f in base) if (!used.has(f) && base[f].d <= d) { used.add(f); tier[f] = base[f].tier; wins[f] = 0; paused[f] = ''; } };
  for (const day of daysOf(s)) {
    calibrate(day.d);
    for (const q of day.quests) {
      const f = q.trial?.family;
      if (!D.FAMILIES[f] || !q.done || q.shrunk || q.deferred || q.trial.red || paused[f] > day.d) continue;
      if (++wins[f] >= D.FAMILIES[f].wins) { wins[f] = 0; tier[f]++; }
    }
    const hurtGroups = Object.values(day.recovery).filter(r => r.check === 'pain').flatMap(r => r.g);
    if (hurtGroups.length) for (const f in D.FAMILIES) if (familyGroups[f].some(g => hurtGroups.includes(g))) {
      tier[f] = Math.max(0, tier[f] - 1); wins[f] = 0; paused[f] = addDays(day.d, D.TRIAL_RULES.painDays);
    }
  }
  calibrate('9999-12-31');
  return { tier, wins };
}
/* Saved days in a row without a shrink, since the last token was forged. Rest and safe days are neutral. */
function cleanStreak(s, through = s.lastDay) {
  const forged = s.passes.filter(p => p.why === 'forge').reduce((m, p) => p.d > m ? p.d : m, '');
  const shrunk = new Set(s.passes.filter(p => p.k === 'shrink' && p.n < 0).map(p => p.d));
  let n = 0;
  for (const day of daysOf(s)) {
    if (day.d <= forged || day.d > through) continue;
    if (shrunk.has(day.d) || ['missed', 'ward'].includes(day.status)) n = 0;
    else if (day.saved) n++;
  }
  return n;
}
/* One slip or unlogged night is forgiven. Two in a row end the streak. */
function curfewRun(s) {
  const keys = Object.keys(s.curfew).filter(d => d <= s.lastDay).sort(); // ignores dates from a wrong clock
  if (!keys.length) return { n: 0, best: 0, hits: 0 };
  let n = 0, best = 0, off = 0, hits = 0;
  // Last night can still be checked in, so only nights before it count as unlogged.
  const closed = addDays(s.lastDay, -2), last = keys.at(-1) > closed ? keys.at(-1) : closed;
  keys.forEach((d, i) => {
    if (i && (off += diffDays(keys[i - 1], d) - 1) >= 2) n = 0;
    if (s.curfew[d].r === 'hit') { off = 0; hits++; best = Math.max(best, ++n); }
    else if (++off >= 2) n = 0;
  });
  if (off + diffDays(keys.at(-1), last) >= 2) n = 0;
  return { n, best, hits };
}
function recount(s) {
  const f = familyProgress(s);
  s.hero.familyTier = f.tier; s.hero.familyWins = f.wins;
  s.hero.cleanNoShrinkStreak = cleanStreak(s);
  s.hero.curfewStreak = curfewRun(s).n;
}
/* 0 = before the quarter, 1-10 = weeks, 11 = finals, 12 = off-season */
function weekOf(d = S.lastDay) {
  if (S.settings.week) return S.settings.week;
  if (d < D.QUARTER.start) return 0;
  if (d > D.QUARTER.end) return 12;
  return d >= D.QUARTER.finalsStart ? 11 : Math.min(10, Math.floor(diffDays(D.QUARTER.start, d) / 7) + 1);
}
function bossAt(d = S.lastDay) {
  let e;
  const mon = mondayOf(d), ov = S.settings.week;
  if (ov) { const b = D.ENCOUNTERS[ov - 1]; e = { ...b, id: `OV${ov}@${mon}`, start: mon, end: addDays(mon, 6) }; }
  else e = D.ENCOUNTERS.find(x => d >= x.start && d <= x.end);
  if (!e) {
    const pre = d < D.QUARTER.start, i = Math.floor(toMs(mon) / 6048e5) % D.ROAMING.length;
    e = { ...(pre ? D.TRAINING_BOSS : D.ROAMING[i]), week: pre ? 0 : 12, id: 'TC@' + mon, start: mon, end: addDays(mon, 6) };
  }
  return S.bosses[e.id] || (S.bosses[e.id] = { id: e.id, week: e.week, start: e.start, end: e.end, sprite: e.sprite, name: e.name, taunt: e.taunt, max: e.hp, hp: e.hp, dead: '', struck: false });
}
const scheduled = (cid, d = S.lastDay) => (S.schedule[cid] || []).includes(dow(d)) && !isRest(d);
function validMeeting(m) {
  return m && D.CLASSES.some(c => c.id === m.cid) && Number.isInteger(m.day) && m.day >= 0 && m.day <= 6 &&
    Number.isInteger(m.start) && Number.isInteger(m.end) && m.start >= 240 && m.end <= 1440 && m.end > m.start;
}
function setSchedule(cid, label, blocks) {
  if (!label.trim() || !D.CLASSES.some(c => c.id === cid) || blocks.length > 20 || !blocks.every(m => m.cid === cid && validMeeting(m))) return false;
  S.schedule.labels[cid] = label.trim().slice(0, 32);
  S.schedule.blocks = [...S.schedule.blocks.filter(m => m.cid !== cid), ...blocks];
  S.schedule[cid] = [...new Set(blocks.map(m => m.day))].sort();
  save(); return true;
}
function setWeekend(key, { wake, open, close }) {
  if (!Object.hasOwn(D.WEEKEND, key) || !validWake(wake) || !validHours(open, close)) return false;
  Object.assign(S.settings.weekend[key], { wake, open, close });
  save(); return true;
}
const restCostsShield = (d = S.lastDay) => !!S.days[addDays(d, weekendKey(d) === 'sat' ? 1 : -1)]?.weekendRest?.on;
function toggleWeekendRest() {
  if (!weekendKey(S.lastDay) || isRest(S.lastDay)) return false;
  const day = today(), on = !day.weekendRest?.on, id = 'rest-' + day.d;
  if (day.saved) return false;
  // One rest day a weekend is free. Resting both costs a shield.
  if (!on) refundPass(id);
  else if (restCostsShield() && !hasPass(id) && !spendPass('shield', id, 'rest')) return false;
  day.weekendRest = { ...day.weekendRest, on };
  save(); return true;
}
function restCheckIn() {
  const day = today();
  if (!day.weekendRest?.on || day.weekendRest.checkIn) return false;
  day.weekendRest = { ...day.weekendRest, checkIn: true };
  save(); return true;
}
function spotlight(date, limit) {
  const { tiles, focus } = S.bingo;
  const start = Math.abs(diffDays('1970-01-01', date)) % tiles.length;
  const ids = new Set(focus.week === mondayOf(date) ? focus.ids : []);
  tiles.forEach((_, i) => ids.add((start + i) % tiles.length));
  return [...ids].filter(i => i !== 12 && !tileDone(i)).slice(0, limit);
}
function weekendRhythm(date, key, time, classes) {
  const sat = key === 'sat', day = S.days[date], resting = !!day?.weekendRest?.on;
  const settings = S.settings.weekend[key], muscles = split(S.nextGym).focus;
  const wake = minutesOf(settings.wake), open = minutesOf(settings.open), close = minutesOf(settings.close);
  const targets = spotlight(date, sat && !resting ? 2 : 1);
  const names = targets.map(i => S.bingo.tiles[i].short).join(' / ');
  const anchor = !!day && (day.workouts > 0 || day.activities.some(a => a.kind === 'run' || a.kind === 'climb') ||
    Object.values(day.learn).some(l => l.done) || day.quests.filter(q => q.done).length >= 2);
  const route = [];
  const add = (start, end, title, note, action = '') => {
    if (start < end) route.push({ start, end, title, note, action });
  };
  const mobility = 'Rest, Stretching & Easy Mobility';
  add(240, wake, 'WAKE ANCHOR', sat ? 'Feet on floor, water, no PC or phone for the first 30 min.' :
    'Keep wake close to weekdays so Monday won’t hit like jet lag.');
  const focus = sat ? wake : Math.max(wake, 630), midday = sat ? 780 : 750;
  add(wake, focus, 'EASE IN', 'Water and breakfast. Look at the trial before anything with a screen.');
  if (resting) add(focus, midday, 'SLOW MORNING', mobility);
  else if (sat) add(wake, midday, 'MORNING RUN', `Outdoor / Long Run · No gym needed. SRC opens at ${clockLabel(open)}.`, 'run');
  else add(focus, midday, 'MORNING FOCUS', 'Homework overflow & weak-spot review · 45–90 min, phone away.', 'sprint');
  const admin = !names ? 'Errands, a little tidying or time for fun.' : resting ? 'One light step or a small errand.' :
    sat ? 'Take a tile step, run errands or have fun.' : 'Groceries, meal prep, laundry, room reset or one Bingo step.';
  const adminEnd = Math.max(open, midday + 30);
  add(midday, adminEnd, sat ? 'BINGO SPOTLIGHT' : 'LIFE ADMIN RESET',
    names ? `${names} · ${admin}` : admin, targets.length ? 'bingo' : '');
  // Sunday prep is a reminder inside the evening, not an early closure of the SRC.
  const prep = 1230;
  if (resting) add(adminEnd, sat ? close : prep, 'RECOVERY', mobility);
  else if (sat) add(open, close, 'SRC OPEN', `Climb (The Rock) or ${muscles}. Skip heavy back work right after a hard climb.`);
  else {
    add(open, close, 'SRC OPEN', `Climb with friends (belay 5:30–9:30 PM), ${muscles}, or rest & stretching.`);
    add(Math.max(close, adminEnd), prep, 'WIND DOWN', 'Free time, dinner or a gentle stretch.');
  }
  if (sat) add(Math.max(close, adminEnd), 1680, 'EARNED FREE TIME', 'PC or friends, guilt-free once your anchors feel covered.');
  else {
    const monday = addDays(date, 1);
    const first = !isRest(monday) && S.schedule.blocks.filter(m => m.day === 1).sort((a, b) => a.start - b.start)[0];
    const preview = first ? `${clockLabel(first.start)} ${S.schedule.labels[first.cid]}` : isRest(monday) ? 'Rest Shrine' : 'no classes';
    const gym = !resting && time >= prep && time >= open && time < close ? ` SRC open until ${clockLabel(close)}.` : '';
    add(prep, 1680, 'SUNDAY PREP', `5-min Monday pack: clothes, bag & shoes. Monday: ${preview}.${resting ? '' : ` Up next: ${muscles}.`}${gym} Wind down by the fire.`);
  }
  for (const m of classes) route.push({ ...m, title: S.schedule.labels[m.cid], note: m.kind + (m.zoom ? ' · ZOOM / ONLINE' : '') });
  route.sort((a, b) => a.start - b.start);
  const active = route.filter(m => m.start <= time && time < m.end);
  const current = active.find(m => m.cid) || active.at(-1);
  return { route, time, current, next: route.find(m => m.start > time), weekend: true, resting, targets, anchor };
}
function compass(date = S.lastDay, now = new Date()) {
  const day = dow(date), rest = isRest(date);
  const time = (now.getHours() + (now.getHours() < 4 ? 24 : 0)) * 60 + now.getMinutes();
  const classes = rest ? [] : S.schedule.blocks.filter(m => m.day === day).sort((a, b) => a.start - b.start);
  const key = weekendKey(date);
  if (key && !rest) return weekendRhythm(date, key, time, classes);
  const route = [], tips = D.WINDOWS[day] || [], muscles = split(S.nextGym).focus;
  const escape = day === 3 && classes.some(m => m.cid === 'russian' && m.zoom && m.start === 600 && m.end === 650);
  const defaults = D.MEETINGS.filter(m => m.day === day);
  const standard = classes.length === defaults.length && classes.every(m => defaults.some(t =>
    t.cid === m.cid && t.start === m.start && t.end === m.end && t.zoom === m.zoom));
  let gap = 0, end = 240;
  if (!classes.length) route.push({ start: 240, end: 1680, title: rest ? D.QUARTER.restDays[date] + ' SHRINE' : 'WIDE OPEN',
    note: rest ? 'No classes. Rest or light the fire if you like.' : 'Long run, climb, catch-up study, or rest.' });
  classes.forEach((m, i) => {
    const next = classes[i + 1];
    route.push({ ...m, title: S.schedule.labels[m.cid], note: [m.kind, m.zoom && 'ZOOM / ONLINE'].filter(Boolean).join(' · ') });
    end = Math.max(end, m.end);
    const until = next?.start ?? 1680;
    if (until - end < 20) return;
    const title = !next && day === 4 ? 'LOW-ENERGY' : next && until - end < 90 ? 'TIGHT GAP' : 'OPEN';
    const note = standard && tips[gap++]?.replace('{muscles}', muscles) || (next ? 'Study, move or take a break.' : 'Unwind and save when ready.');
    route.push({ start: end, end: until, title, note });
  });
  const current = route.find(x => x.start <= time && x.end > time);
  const next = route.find(x => x.start > time);
  return { route, time, current, next, nudge: escape && time >= 630 && time <= 680 };
}

/* ---------- days ---------- */
function dayRec(d) { return S.days[d] || (S.days[d] = mkDay(d)); }
function dailyTemplates(d) {
  const eligible = S.templates.filter(t => t.days.includes(dow(d)));
  const seed = diffDays('1970-01-01', d);
  return D.PHASES.flatMap(({ id }, i) => {
    const group = eligible.filter(t => t.phase === id), pool = group.filter(t => t.pool);
    const start = (seed + i * 7) % (pool.length || 1);
    const pick = pool.slice(start).concat(pool.slice(0, start)).slice(0, 1 + ((seed + i) & 1));
    const weekend = pool.filter(t => t.id.startsWith('pool-weekend-'));
    if (weekend.length && (id !== 'morning' || seed % 3 !== 0)) {
      const anchor = weekend[Math.abs(seed) % weekend.length];
      if (!pick.includes(anchor)) pick[0] = anchor;
    }
    return [...pick, ...group.filter(t => !t.pool)];
  });
}
function reroll(id) {
  const day = today(), q = findQ(id);
  if (day.rerolled || !q || !q.core || q.done || q.deferred) return false;
  const options = S.templates.filter(t => t.pool && t.phase === q.phase && t.days.includes(dow(day.d)) && !day.quests.some(x => x.core === t.id));
  if (!options.length) return false;
  const t = options[Math.abs(diffDays('1970-01-01', day.d)) % options.length];
  day.quests[day.quests.indexOf(q)] = normQuest({ ...t, id: uid(), core: t.id });
  day.rerolled = true; save(); return true;
}
function editPool(id, phase, title, shrink) {
  const existing = S.templates.find(t => t.pool && t.id === id);
  if (!title.trim() || !D.PHASES.some(p => p.id === phase)) return false;
  const fields = { phase, title: title.trim().slice(0, 140), shrink: shrink.trim().slice(0, 140) };
  if (existing) Object.assign(existing, fields);
  else S.templates.push({ ...fields, id: 'pool-' + uid(), tier: 'M', pool: true, days: [0, 1, 2, 3, 4, 5, 6] });
  save(); return true;
}
function today() {
  const d = S.lastDay, day = dayRec(d);
  if (!day.made) {
    day.made = true;
    day.cursed = S.hero.cursed;
    D.CLASSES.forEach(c => { day.learn[c.id] = { topic: S.topics[c.id] || '', note: '', done: false, living: S.living, award: null }; });
    dailyTemplates(d).forEach(t => day.quests.push(normQuest({ ...t, id: uid(), core: t.id })));
    S.queue.filter(q => q.due <= d).forEach(q => {
      const { due, ...rest } = q;
      /* a deferred daily returns only if today did not already spawn the same one */
      if (rest.core && day.quests.some(x => x.core === rest.core)) { rest.title = rest.title.replace(/ \(deferred\)$/, '') + ' (deferred)'; }
      day.quests.push({ ...rest, core: '', deferred: false, done: false, award: null, overdue: rest.overdue || due < d });
    });
    S.queue = S.queue.filter(q => q.due > d);
  }
  addTrials(day);
  D.CLASSES.forEach(c => { if (!day.learn[c.id]) day.learn[c.id] = { topic: '', note: '', done: false, living: false, award: null }; });
  return day;
}

/* ---------- muscle groups, trials and the 48-hour cooldown ---------- */
const gymDay = (d = S.lastDay) => S.settings.gymDays.includes(dow(d)) && !isRest(d);
const MOVES = new Map(Object.values(D.EXERCISES).flatMap(e => [e, ...e.swaps]).map(m => [m.name, m.muscles]));
const groupOf = (name, e) => D.MUSCLE_GROUP[(MOVES.get(name) || D.EXERCISES[e]?.muscles || [])[0]];
const sessionGroups = s => [...new Set(split(s).order.filter(e => e !== split(s).optional).map(e => groupOf(D.EXERCISES[e].name, e)))];
const activityGroups = a => a.type === 'Core & Stretch' ? ['core'] : a.kind === 'climb' ? ['pull', 'forearms'] : activityGroup(a) === 'warmup' ? [] : ['legs'];
function trainedGroups(d) {
  const day = S.days[d], out = new Set();
  for (const w of S.workoutLog) if (w.d === d) (w.g || w.lifts.map(l => groupOf(l.name))).forEach(g => g && out.add(g));
  for (const a of day?.activities || []) activityGroups(a).forEach(g => out.add(g));
  for (const q of day?.quests || []) if (q.trial && q.done) out.add(q.trial.muscles[0]);
  return out;
}
/* Groups flagged with joint pain in the last week */
function painGroups(d = S.lastDay) {
  const from = addDays(d, 1 - D.TRIAL_RULES.painDays), out = new Set();
  for (const day of Object.values(S.days)) if (day.d >= from && day.d <= d) {
    for (const r of Object.values(day.recovery)) if (r.check === 'pain') r.g.forEach(g => out.add(g));
  }
  return out;
}
const isPhysical = q => !!q.trial && q.trial.family !== 'focus';
const amount = (n, unit) => unit === 'sec' ? n < 60 ? `${n}s` : `${Math.floor(n / 60)}:${pad(n % 60)}` : n;
/* A clean number between 1.25x and 1.35x, multiples of five when one fits */
function redTarget(base) {
  const [lo, hi] = D.TRIAL_RULES.red, all = [];
  for (let n = Math.ceil(base * lo); n <= base * hi; n++) all.push(n);
  const fives = all.filter(n => n % 5 === 0), near = (a, b) => Math.abs(a - base * 1.3) - Math.abs(b - base * 1.3);
  return (fives.length ? fives : all).sort(near)[0] || Math.ceil(base * lo);
}
const avoidedClass = d => {
  const last = c => Object.values(S.days).filter(x => x.d < d && x.learn[c.id]?.done).reduce((m, x) => x.d > m ? x.d : m, '');
  return D.CLASSES.slice().sort((a, b) => last(a).localeCompare(last(b)))[0];
};
function buildTrial(t, d, i, red) {
  const tier = S.hero.familyTier[t.family] || 0, base = t.baseTarget + t.stepPerTier * tier, target = red ? redTarget(base) : base;
  const label = S.schedule.labels[avoidedClass(d).id], small = Math.ceil(base * D.TRIAL_RULES.shrink);
  const write = n => t.title.replace('{n}', amount(n, t.unit)).replace('{class}', label);
  // A clock lock gets easier with more time, everything else with less.
  const shrink = t.lock === 'clock' ? write(base * 2) : write(small);
  return normQuest({ id: `trial-${d}-${i}`, title: write(target), shrink, phase: t.lock || t.equipment.includes('src') ? 'campus' : 'living', tier: 'M', roll: 1,
    trial: { t: t.id, family: t.family, muscles: t.muscles, tier, base, target, unit: t.unit, red } });
}
const equipped = (t, d) => t.equipment.every(x => x === 'src' ? gymDay(d) : x === 'bands' ? S.settings.ownsBands : true);
function rollTrial(d) {
  const yesterday = addDays(d, -1), last = S.days[yesterday]?.quests.filter(q => q.trial).map(q => q.trial.t) || [];
  const resting = new Set([...trainedGroups(yesterday), ...trainedGroups(d), ...(gymDay(d) ? sessionGroups(S.nextGym) : []), ...painGroups(d)]);
  const pool = D.TRIALS.filter(t => t.family !== 'focus' && equipped(t, d) && !last.includes(t.id));
  const open = pool.filter(t => t.family !== 'mobility' && !resting.has(t.muscles[0]));
  const families = [...new Set(open.map(t => t.family))].flatMap(f => Array(f === 'src_pull' ? D.TRIAL_RULES.srcWeight : 1).fill(f));
  const family = families.length ? pickBy(d + ':family', families) : 'mobility';
  const t = pickBy(d + ':trial', (families.length ? open : pool).filter(x => x.family === family));
  return { t, red: t.isRedGateEligible && !S.hero.cursed && chance(d + ':red') < D.TRIAL_RULES.redChance };
}
/* One physical trial a day, plus an optional focus lock on weekdays. Ids come from the date so devices agree. */
function addTrials(day) {
  if (day.saved || isRest(day.d) || day.d !== S.lastDay) return;
  const has = i => day.quests.some(q => q.id === `trial-${day.d}-${i}`);
  if (!has(0)) { const { t, red } = rollTrial(day.d); day.quests.push(buildTrial(t, day.d, 0, red)); }
  if (!weekendKey(day.d) && !has(1)) {
    const last = S.days[addDays(day.d, -1)]?.quests.find(q => q.trial?.family === 'focus')?.trial.t;
    day.quests.push(buildTrial(pickBy(day.d + ':lock', D.TRIALS.filter(t => t.family === 'focus' && t.id !== last)), day.d, 1, false));
  }
}
function calibrate(family, tier) {
  if (!Object.hasOwn(D.FAMILIES, family) || !Number.isInteger(tier) || tier < 0 || tier > 60) return false;
  S.settings.baseline[family] = { tier, d: S.lastDay };
  recount(S);
  const day = today(), i = day.quests.findIndex(q => q.trial?.family === family && !q.done && !q.shrunk && !q.deferred);
  if (i >= 0) { const q = day.quests[i]; day.quests[i] = buildTrial(D.TRIALS.find(t => t.id === q.trial.t) || D.TRIALS[0], day.d, 0, q.trial.red); }
  save(); return true;
}
function setMax(k, n) {
  if (!Object.hasOwn(D.BASELINE, k) || !Number.isInteger(n) || n < 0 || n > 999) return false;
  S.settings.maxes[k] = n; save(); return true;
}
/* Three sets of your max is about what a day should ask for (1.5x for squats). */
function suggestTiers() {
  const m = S.settings.maxes, at = (f, total) => Math.max(0, Math.floor((total - D.FAMILIES[f].base) / D.FAMILIES[f].step));
  return { push: at('push', m.push * 3), legs: at('legs', m.squat * 1.5), src_pull: at('src_pull', m.pull * 3) };
}
function setGymDays(days) { S.settings.gymDays = [...new Set(days)].filter(n => n >= 0 && n < 7).sort(); save(); }
/* A relief pass for today's scheduled workout */
const liftWaived = (d = S.lastDay) => hasPass('lift-' + d);
function waiveWorkout() {
  const day = today();
  if (day.saved || !gymDay()) return false;
  if (liftWaived()) { refundPass('lift-' + day.d); save(); return true; }
  if (fuelFor(day).weekendMove) return false;
  if (!spendPass('shield', 'lift-' + day.d, 'workout')) return false;
  save(); return true;
}
/* Training unlocks the games. Studying never does. */
function gaming(day = today()) {
  const f = fuelFor(day), gym = gymDay(day.d);
  const free = isRest(day.d) || !!day.weekendRest?.on || liftWaived(day.d);
  const open = free || f.weekendMove || !gym && (f.move || day.quests.some(q => isPhysical(q) && (q.done || q.deferred)));
  return { open, free, gym, label: open ? 'GAMING UNLOCKED' : `GAMING LOCKED — Log ${gym ? 'Workout' : 'Trial'}` };
}

/* ---------- curfew ---------- */
function zoned(now, tz) {
  const d = new Date(now);
  if (tz === 'device') return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, min: d.getHours() * 60 + d.getMinutes() };
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
const curfewAt = night => {
  const late = D.CURFEW.lateNights.includes(dow(night)), hours = late ? D.CURFEW.late : D.CURFEW.week;
  return { late, warn: 1440 + hours.warn, limit: 1440 + hours.limit };
};
/* m counts minutes from the start of the evening's own date, so 12:30 AM is 1470. */
function curfew(now = Date.now()) {
  const C = D.CURFEW, z = zoned(now, S.settings.curfewTz), after = z.min < C.rollover;
  const night = after ? addDays(z.date, -1) : z.date, m = z.min + (after ? 1440 : 0);
  const { late, warn, limit } = curfewAt(night);
  const phase = m >= limit ? 'late' : m >= warn ? 'warn' : m >= C.opens ? 'open' : 'day';
  const last = addDays(night, -1), ask = phase === 'day' && m < C.checkInUntil && !S.curfew[last] && last >= S.created;
  return { night, m, late, warn, limit, phase, entry: S.curfew[night] || null, last, ask, left: limit - m };
}
/* Tonight closes as a hit until lights-out and a miss after. Last night can be checked in until early afternoon. */
function logCurfew(r, now = Date.now()) {
  const c = curfew(now);
  let key = '';
  if (r === 'hit') key = ['open', 'warn'].includes(c.phase) && !c.entry ? c.night : c.ask ? c.last : '';
  if (r === 'miss') key = c.phase === 'late' && c.entry?.r !== 'miss' ? c.night : c.ask ? c.last : '';
  if (!key) return null;
  const h = S.hero, before = h.curfewStreak, again = S.curfew[addDays(key, -1)]?.r === 'miss', out = { r, night: key, hp: 0, again };
  if (r === 'miss' && hardcore() && !h.hollow) {
    out.hp = Math.min(h.hp - 1, again ? D.CURFEW.missAgain : D.CURFEW.miss); // honesty never costs the last point
    h.hp -= out.hp;
  }
  S.curfew[key] = { r, hp: out.hp, at: now };
  recount(S);
  out.streak = h.curfewStreak; out.dropped = before > 0 && !h.curfewStreak;
  grantFeats(); save(); return out;
}
const rested = (d = S.lastDay) => S.curfew[addDays(d, -1)]?.r === 'hit';

/* ---------- feats and S-Rank ---------- */
const floorBoss = t => /^(W\d+|FINALS)$/.test(t.id);
/* Only things that can no longer be undone count toward a permanent unlock. */
function feats() {
  const settled = (award, d) => award?.banked || d < S.lastDay;
  return {
    overdrives: new Set(S.workoutLog.filter(w => w.od?.ok).map(w => w.d)).size,
    redGates: daysOf(S).reduce((n, day) => n + day.quests.filter(q => q.trial?.red && q.done && !q.shrunk && settled(q.award, day.d)).length, 0),
    curfew: curfewRun(S).best,
    bosses: S.trophies.filter(t => floorBoss(t) && settled(S.bosses[t.id]?.bounty, t.day)).length
  };
}
function sProgress() {
  const G = D.S_GATE, f = feats(), from = S.created > D.QUARTER.start ? S.created : D.QUARTER.start;
  const nights = Math.max(0, diffDays(from, S.lastDay)), hits = Object.keys(S.curfew).filter(d => d >= from && S.curfew[d].r === 'hit').length;
  const slips = new Set(daysOf(S).filter(d => inQuarter(d.d) && ['missed', 'ward'].includes(d.status)).map(d => d.d));
  for (const p of S.passes) if (p.k === 'shield' && ['defer', 'workout', 'rest'].includes(p.why)) slips.add(p.d);
  const level = D.RANKS[0][0], rate = nights ? Math.min(1, hits / nights) : 0;
  return [
    { id: 'xp', label: 'Total XP', have: totalXpForLevel(S.hero.level) + S.hero.xp, need: totalXpForLevel(level), ok: S.hero.level >= level },
    { id: 'bosses', label: 'Floor bosses cleared', have: f.bosses, need: G.bosses, ok: f.bosses >= G.bosses },
    { id: 'overdrives', label: 'Overdrive lifts cleared', have: f.overdrives, need: G.overdrives, ok: f.overdrives >= G.overdrives },
    { id: 'curfew', label: 'Curfews hit', have: hits, need: G.curfewHits, ok: hits >= G.curfewHits },
    { id: 'rate', label: 'Curfew rate', have: Math.round(rate * 100), need: G.curfewRate * 100, unit: '%', ok: rate >= G.curfewRate },
    { id: 'slips', label: 'Missed or deferred days', have: slips.size, need: G.slips, max: true, ok: slips.size <= G.slips }
  ];
}
/* The level that decides the rank. Short of the S gate you stay A no matter how much XP you have. */
const rankLevel = (level = S.hero.level) => level >= D.RANKS[0][0] && !sProgress().slice(1).every(x => x.ok) ? D.RANKS[0][0] - 1 : level;
let newFeats = [];
function featMet({ kind, goal }, f = feats()) {
  if (kind !== 'rank') return f[kind] >= goal;
  return rankLevel() >= D.RANKS.find(r => r[1].startsWith(goal + '-'))[0];
}
function grantFeats() {
  const f = feats();
  for (const it of D.COSMETICS) if (it.feat && !S.shop.owned.includes(it.id) && featMet(it.feat, f)) { S.shop.owned.push(it.id); newFeats.push(it); }
}
const takeFeats = () => newFeats.splice(0);

const counts = (day = today()) => ({
  learn: Object.values(day.learn).filter(l => l.done).length,
  quests: day.quests.filter(q => q.done && !q.shrunk && !q.trial).length,
  shrunk: day.quests.filter(q => q.done && q.shrunk && !q.trial).length,
  trials: day.quests.filter(q => q.done && q.trial).length,
  workouts: day.workouts,
  active: day.activities.some(a => a.kind !== 'sport' || a.minutes >= 20 || a.type === 'Core & Stretch' && a.minutes >= 15)
});
/* Fuel is always recomputed from the day's records, so two synced devices can never disagree about it. */
function fuelFor(day = today()) {
  const F = D.FUEL, cap = (n, each, max) => Math.min(max, n * each);
  const learned = Object.values(day.learn).filter(l => l.done), acts = day.activities;
  const isCore = a => a.type === 'Core & Stretch', has = (kind, test = () => true) => acts.some(a => a.kind === kind && test(a));
  const finished = day.quests.filter(q => q.done && !isPhysical(q)), physical = day.quests.filter(isPhysical);
  const parts = {
    quests: finished.reduce((n, q) => n + (q.shrunk ? F.shrunk : F.quest[q.tier]), 0),
    learn: learned.length * F.learn,
    living: cap(learned.filter(l => l.living).length, F.living, F.livingCap),
    trial: physical.reduce((n, q) => n + (q.deferred ? F.trial : !q.done ? 0 : q.shrunk ? D.TRIAL_RULES.shrunkFuel : F.trial), 0),
    workout: day.workouts || liftWaived(day.d) ? F.workout : 0,
    run: has('run', a => activityGroup(a) !== 'warmup') ? F.run : 0,
    climb: has('climb') ? F.climb : 0,
    sport: has('sport', a => !isCore(a) && a.minutes >= F.sportMinutes) ? F.sport : 0,
    mobility: cap((day.stretchBonus ? 1 : 0) + acts.filter(a => isCore(a) && a.minutes >= F.coreMinutes).length, F.mobility, F.mobilityCap),
    sprint: cap(day.sprints, F.sprint, F.sprintCap),
    warmup: cap(acts.filter(a => activityGroup(a) === 'warmup').length, F.warmup, F.warmupCap)
  };
  return { parts, total: Object.values(parts).reduce((a, b) => a + b, 0), learn: learned.length > 0,
    study: !!(learned.length || day.deep || day.quests.some(q => q.done && q.trial?.family === 'focus')),
    trial: physical.every(q => q.done || q.deferred),
    move: !!(parts.workout || parts.run || parts.climb || parts.sport),
    weekendMove: !!(parts.workout || parts.run || parts.climb || D.FUEL.weekend.sportCounts && parts.sport),
    recovery: !!(day.weekendRest?.checkIn || acts.length || day.workouts || Object.values(day.stretches).some(x => x.done)) };
}
function gate(day = today()) {
  const c = counts(day), fuel = fuelFor(day), F = D.FUEL, quests = c.quests + c.shrunk, gym = gymDay(day.d);
  const cursed = S.hero.cursed && !day.saved, weekend = weekendKey(day.d), resting = weekend && day.weekendRest?.on;
  const out = { ok: false, msg: '', mode: 'weekday', cursed, quests, needQuests: 0, reqs: [], fuel, target: F.target };
  if (isRest(day.d)) {
    const work = c.learn || c.workouts || c.active;
    out.mode = 'holiday';
    out.ok = cursed ? !!work && quests >= 2 : !!(work || c.shrunk || c.quests >= 2);
    if (!out.ok) out.msg = cursed ? 'Learn or move, plus 2 quests. Small versions count.' : 'Optional today. 2 quests, a class or any movement lights it.';
    return out;
  }
  const req = (id, ok, tag, what) => out.reqs.push({ id, ok: !!ok, tag, what });
  if (resting) req('move', fuel.recovery, 'RECOVERY', 'a stretch or a rest check-in');
  else {
    if (weekend || gym) req('move', fuel.weekendMove, weekend && !gym ? 'MOVE' : 'WORKOUT', gym ? 'the scheduled workout (a run or climb covers it)' : 'a run, climb or workout');
    if (!weekend) req('study', fuel.study, 'STUDY', `a class, a focus lock or a ${F.deepMinutes}-min sprint`);
    req('trial', fuel.trial, 'TRIAL', "today's trial");
  }
  const missing = out.reqs.filter(x => !x.ok).map(x => x.what);
  if (weekend && (resting || !cursed)) {
    const total = day.quests.filter(q => q.core).length + day.cut;
    out.mode = resting ? 'rest' : 'weekend';
    out.needQuests = Math.min(F.weekend.quests, Math.ceil(total * F.weekend.share));
  } else {
    if (cursed) { out.mode = 'cursed'; out.needQuests = F.cursedQuests; }
    if (fuel.total < F.target) missing.push(`${F.target - fuel.total} more fuel`);
  }
  const short = Math.max(0, out.needQuests - quests);
  if (short) missing.push(`${short} more quest${short === 1 ? '' : 's'}`);
  out.ok = !missing.length;
  if (!out.ok) out.msg = `Needs ${missing.join(' + ')}.`;
  if (day.saved) { out.ok = true; out.msg = ''; }
  return out;
}
function fullClear(day = today()) {
  const core = day.quests.filter(q => q.core);
  return core.length >= 3 && !day.cut && core.every(q => q.done) && D.CLASSES.every(c => !scheduled(c.id, day.d) || day.learn[c.id].done);
}

/* ---------- XP, gold, HP ---------- */
function gainXP(base, cat) {
  const x = Math.round(base * (S.hero.cursed ? PEN.curse : 1) * (rested() ? D.CURFEW.aura : 1));
  S.hero.loose += x; S.hero.life += x; S.cat[cat] += x; today().xp += x;
  return x;
}
function heal(n) {
  if (S.hero.hollow) return 0;
  const before = S.hero.hp; S.hero.hp = Math.min(100, before + n);
  return S.hero.hp - before;
}
function bank(x) {
  const h = S.hero, ups = [];
  h.xp += x;
  while (h.xp >= need(h.level)) { h.xp -= need(h.level); h.level++; ups.push(h.level);
    // A level won back after going Hollow already had its chest.
    if (!h.claimedChests.includes(h.level) && !h.pendingChests.includes(h.level)) h.pendingChests.push(h.level);
  }
  const floor = D.floorAt(h.level);
  if (floor > S.tower.unlocked) S.tower.floor = S.tower.unlocked = floor;
  return ups;
}
const chestGold = level => D.CHEST.gold + D.CHEST.perLevel * level;
const chestBonus = level => ({ shield: level % D.CHEST.shieldEvery === 0, wards: level % D.CHEST.wardEvery === 0 });
function claimChest(level = Math.min(...S.hero.pendingChests)) {
  const h = S.hero, C = D.CHEST;
  if (!h.pendingChests.includes(level) || h.claimedChests.includes(level)) return null;
  const bonus = chestBonus(level), out = { level, base: chestGold(level), gold: chestGold(level), hp: heal(C.hp), shield: 0, wards: 0, overflow: [] };
  const over = key => { out.gold += C.overflow[key]; out.overflow.push(key); };
  if (bonus.shield) {
    const room = shields() < D.PASSES.cap;
    addPass('shield', 'chest-' + level, room ? 1 : 0, 'chest');
    if (room) out.shield = 1; else over('shield');
  }
  if (bonus.wards) { if (h.wards < C.maxWards) { h.wards++; out.wards = 1; } else over('wards'); }
  h.gold += out.gold;
  h.pendingChests = h.pendingChests.filter(l => l !== level);
  h.claimedChests = [...h.claimedChests, level].sort((a, b) => a - b);
  h.chestPaid = { ...h.chestPaid, [level]: out.gold };
  save(); return out;
}
/* Loose XP is taken first, then progress inside the current level. Never costs a level. */
function drainXP(n) {
  const h = S.hero, a = Math.min(h.loose, n), b = Math.min(h.xp, n - a);
  h.loose -= a; h.xp -= b;
  return a + b;
}
function hurt(n) {
  const h = S.hero;
  if (h.hollow) return { dmg: 0, hollow: false };
  const dmg = Math.min(h.hp, n);
  h.hp -= dmg;
  if (h.hp > 0) return { dmg, hollow: false };
  h.streak = 0; h.loose = 0; h.level = Math.max(1, h.level - 1); h.xp = Math.min(h.xp, need(h.level) - 1); h.hollow = { trial: 0 };
  return { dmg, hollow: true };
}
function damageBoss(n) {
  const b = bossAt(), hit = b.dead ? 0 : Math.min(b.hp, n);
  if (!hit) return { hit: 0, id: b.id, killed: null };
  b.hp -= hit; today().dmg += hit;
  if (b.hp > 0) return { hit, id: b.id, killed: null };
  b.dead = S.lastDay;
  S.trophies.push({ id: b.id, name: b.name, sprite: b.sprite, day: S.lastDay });
  const xp = gainXP(R.boss.xp, 'boss'), hp = heal(R.boss.hp);
  S.hero.gold += R.boss.gold;
  b.bounty = { xp, gold: R.boss.gold, heal: hp };
  return { hit, id: b.id, killed: { name: b.name, sprite: b.sprite, xp, gold: R.boss.gold, hp } };
}
/* Shared path for every completed piece of work */
function award({ xp, dmg, gold, cat, label = cat, crit = false, fixed = false, roll = Math.random() }) {
  const x = gainXP(xp * (crit && !fixed ? 1.5 + roll * 0.5 : 1), cat);
  S.hero.gold += gold;
  const b = damageBoss(dmg);
  const a = { xp: x, gold, dmg: b.hit, crit, boss: b.id, hitId: uid(), disc: '', heal: 0, banked: false };
  if (b.hit) {
    const hits = today().hits;
    hits.unshift({ id: a.hitId, label: label.slice(0, 60), dmg: b.hit });
    hits.length = Math.min(12, hits.length);
  }
  return { a, killed: b.killed };
}
function revoke(a, cat) {
  const h = S.hero, day = today();
  h.loose = Math.max(0, h.loose - a.xp); h.life = Math.max(0, h.life - a.xp); S.cat[cat] = Math.max(0, S.cat[cat] - a.xp); day.xp = Math.max(0, day.xp - a.xp);
  h.gold = Math.max(0, h.gold - a.gold);
  const b = S.bosses[a.boss];
  if (b && a.dmg && b.dead === day.d && b.bounty && !b.bounty.banked) {
    revoke(b.bounty, 'boss');
    if (!h.hollow) h.hp = Math.max(1, h.hp - b.bounty.heal);
    S.trophies = S.trophies.filter(t => t.id !== b.id);
    b.dead = ''; b.bounty = null;
  }
  if (b && !b.dead) { b.hp = Math.min(b.max, b.hp + a.dmg); day.dmg = Math.max(0, day.dmg - a.dmg); }
  day.hits = day.hits.filter(x => x.id !== a.hitId);
  if (a.disc === 'step') h.disc = Math.max(0, h.disc - 1);
  if (a.disc === 'full') { h.disc = 2; h.gold = Math.max(0, h.gold - R.discipline.gold); if (!h.hollow) h.hp = Math.max(1, h.hp - a.heal); }
}
const done = () => save();

/* ---------- actions ---------- */
const findQ = id => today().quests.find(q => q.id === id);
function completeQuest(id) {
  const q = findQ(id); if (!q || q.done || q.deferred) return null;
  if (q.trial) {
    const red = q.trial.red && !q.shrunk, t = q.trial.family === 'focus' ? R.lock : red ? R.redGate : R.trial, k = q.shrunk ? 0.5 : 1;
    const r = award({ xp: t.xp * k, dmg: Math.round(t.dmg * k), gold: Math.ceil(t.gold * k), cat: t === R.lock ? 'focus' : 'quest', label: q.title });
    q.done = true; q.award = r.a; done();
    return { ...r, red };
  }
  const t = D.TIERS[q.tier], half = q.shrunk || q.overdue ? 0.5 : 1;
  const crit = !q.shrunk && !q.overdue && q.roll < 0.15;
  const r = award({ xp: t.xp * half, dmg: Math.round(t.dmg * (q.shrunk ? 0.5 : 1)), gold: q.shrunk ? Math.ceil(t.gold / 2) : t.gold, cat: 'quest', label: q.title, crit, roll: (q.roll * 7.3) % 1 });
  q.done = true; q.award = r.a; done();
  return r;
}
function undoQuest(id) {
  const q = findQ(id); if (!q || !q.done) return false;
  if (!q.award || q.award.banked) return false;
  revoke(q.award, q.trial?.family === 'focus' ? 'focus' : 'quest'); q.done = false; q.award = null; done(); return true;
}
/* Every shrink costs a token. Changing your mind the same day gives it back. */
function shrinkQuest(id) {
  const q = findQ(id); if (!q || q.done || q.deferred) return null;
  const key = passId('sh', q);
  if (q.shrunk) refundPass(key);
  else if (!hasPass(key) && !spendPass('shrink', key, 'shrink')) return { fail: true };
  q.shrunk = !q.shrunk; done(); return q;
}
function deferQuest(id) {
  const q = findQ(id); if (!q || q.done || q.deferred) return null;
  const h = S.hero, tomorrow = addDays(S.lastDay, 1), out = { broke: false, hp: 0, xp: 0, hollow: false, safe: !hardcore(), trial: isPhysical(q) };
  if (!spendPass('shield', passId('df', q), 'defer')) {
    if (q.trial) return { fail: true };
    out.broke = true;
    if (hardcore()) {
      out.xp = drainXP(PEN.shieldXp); h.multBreak = tomorrow;
      const r = hurt(PEN.shieldHp); out.hp = r.dmg; out.hollow = r.hollow;
    }
  }
  q.deferred = true;
  if (!q.trial) S.queue.push({ ...normQuest(q), deferred: false, due: tomorrow });
  done(); return out;
}
function deleteQuest(id, forever) {
  const day = today(), q = findQ(id); if (!q || q.trial) return;
  if (q.core) { day.cut++; if (forever) S.templates = S.templates.filter(t => t.id !== q.core); }
  day.quests = day.quests.filter(x => x !== q); done();
}
function addQuest({ title, shrink, phase, tier, repeat }) {
  title = str(title, 140).trim(); if (!title) return false;
  const base = { id: 'c-' + uid(), title, shrink: str(shrink, 140).trim(), phase, tier };
  if (repeat) S.templates.push({ ...base, days: [0, 1, 2, 3, 4, 5, 6] });
  today().quests.push(normQuest({ ...base, id: uid(), core: repeat ? base.id : '' })); done(); return true;
}
function setLearnText(cid, field, v) {
  const l = today().learn[cid]; if (!l) return;
  l[field] = str(v, field === 'note' ? 280 : 160);
  if (field === 'topic') S.topics[cid] = l.topic;
  done();
}
function toggleLiving(cid) {
  const day = today();
  if (cid) { const l = day.learn[cid]; if (l.done) return null; l.living = !l.living; done(); return l.living; }
  S.living = !S.living;
  Object.values(day.learn).forEach(l => { if (!l.done) l.living = S.living; });
  done(); return S.living;
}
function completeLearn(cid) {
  const day = today(), l = day.learn[cid], h = S.hero; if (!l || l.done) return null;
  const all = D.CLASSES.every(c => c.id === cid || day.learn[c.id].done);
  const r = award({ xp: R.learn.xp + (l.living ? R.living.xp : 0), dmg: R.learn.dmg + (l.living ? R.living.dmg : 0), gold: R.learn.gold, cat: 'learn', label: S.schedule.labels[cid], crit: all });
  r.living = l.living; r.all = all;
  if (l.living) {
    if (++h.disc >= 3) { h.disc = 0; h.gold += R.discipline.gold; r.a.heal = heal(R.discipline.hp); r.a.disc = 'full'; r.discipline = true; } else r.a.disc = 'step';
  }
  l.done = true; l.award = r.a; done(); return r;
}
function undoLearn(cid) {
  const l = today().learn[cid]; if (!l || !l.done || !l.award || l.award.banked) return false;
  revoke(l.award, 'learn'); l.done = false; l.award = null; done(); return true;
}

/* ---------- training ---------- */
const sessKey = (w, s) => `W${w}-${s}`;
const gymCycle = ['P', 'R', 'L'];
const following = id => gymCycle[(gymCycle.indexOf(id) + 1) % gymCycle.length];
const legacyOrders = {
  P: ['incline', 'push', 'press', 'raise', 'rope'],
  R: ['pull', 'row', 'lat', 'face', 'curl'],
  L: ['squat', 'rdl', 'legs', 'calf', 'core']
};
const split = s => D.SESSIONS.find(x => x.id === s) || D.SESSIONS[3]; // A/B/C saves used the home circuit.
const exerciseOrder = (s, x) => x.legacy ? legacyOrders[s] : x.bar ? ['push', 'pull', 'ohp', 'plank'] : split(s).order;
const baseTargets = (w, e, x) => {
  const plan = D.PLAN[w - 1];
  if (e === 'drop' && (!x?.swaps.drop || x.swaps.drop === D.EXERCISES.drop.name)) return ['All out'];
  if (plan[e]) return e === 'plank' ? [plan.plank] : plan[e];
  const target = x?.legacy && e === 'row' ? '8-10' : x?.legacy && e === 'core' ? 'controlled reps' : D.EXERCISES[e].target;
  return Array(x?.legacy ? 3 : 2).fill(target);
};
/* Never more than 40% over plan, never less than one more rep. */
const surge = (n, p) => Math.min(Math.floor(n * (1 + D.OVERDRIVE.reps[1])), Math.max(n + 1, Math.round(n * (1 + p))));
const surgeable = v => typeof v === 'number' ? surge(v, 0.25) > v : /^\d+-\d+$/.test(v);
const targets = (w, e, x) => {
  const list = baseTargets(w, e, x), od = x?.od;
  if (od?.e !== e) return list;
  if (od.mod === 'backoff' || od.mod === 'set') return [...list, list.at(-1)];
  return od.mod !== 'reps' ? list : list.map(v => typeof v === 'number' ? surge(v, od.p) : v.replace(/\d+/g, n => surge(+n, od.p)));
};
/* Date-seeded, so closing the app does not change which lift got hit. */
function rollOverdrive(w, s, x, d = S.lastDay) {
  if (!gymDay(d) || S.workoutLog.some(l => l.d === d && l.od)) return null;
  const O = D.OVERDRIVE, seed = `${d}:${s}:`, hurtGroups = painGroups(d);
  const group = e => groupOf(x.swaps[e] || D.EXERCISES[e].name, e);
  const lifts = exerciseOrder(s, x).filter(e => e !== split(s).optional && !hurtGroups.has(group(e)));
  if (!lifts.length) return null;
  // Yesterday's muscles and today's trial only ever get a technique change, not more volume.
  const busy = new Set([...trainedGroups(addDays(d, -1)), ...(S.days[d]?.quests || []).filter(isPhysical).map(q => q.trial.muscles[0])]);
  const fresh = lifts.filter(e => !busy.has(group(e)));
  const pool = fresh.length ? fresh : lifts, volume = fresh.length && chance(seed + 'kind') >= O.smart;
  const weighted = volume ? pool.flatMap(e => Array(O.safeGear.test(D.EXERCISES[e].gear) ? 3 : 1).fill(e)) : pool;
  const e = pickBy(seed + 'lift', weighted);
  let mod = pickBy(seed + 'mod', volume ? O.volumeMods : fresh.length ? O.smartMods : O.smartMods.filter(m => m !== 'backoff'));
  if (mod === 'reps' && !baseTargets(w, e, x).every(surgeable)) mod = 'set';
  return { d, e, mod, p: O.reps[0] + chance(seed + 'size') * (O.reps[1] - O.reps[0]), ok: false };
}
function session(w, s) {
  const k = sessKey(w, s);
  const cur = S.sessions[k] || (S.sessions[k] = { sets: {}, actual: {}, swaps: {}, done: '', times: 0 });
  if (!cur.done && (cur.od?.d !== S.lastDay || S.workoutLog.some(l => l.d === S.lastDay && l.od))) {
    const od = rollOverdrive(w, s, cur);
    if (od) cur.od = od; else delete cur.od;
  }
  for (const e of exerciseOrder(s, cur)) {
    const n = targets(w, e, cur).length, sets = cur.sets[e] || [], actual = cur.actual[e] || [];
    if (!cur.sets[e] || sets.length !== n) cur.sets[e] = Array.from({ length: n }, (_, i) => !!sets[i]);
    if (!cur.actual[e] || actual.length !== n) cur.actual[e] = Array.from({ length: n }, (_, i) => actual[i] || { lb: null, reps: null });
  }
  return cur;
}
function toggleOverdrive(w, s) {
  const x = session(w, s);
  if (x.done || !x.od || !x.od.ok && !x.sets[x.od.e].every(Boolean)) return null;
  x.od.ok = !x.od.ok; save(); return x.od.ok;
}
/* 'pain' pauses that muscle's trials and Overdrives for a week and steps its tier back. */
function checkRecovery(w, s, check) {
  const x = session(w, s), day = today();
  if (!x.od || x.od.d !== S.lastDay || !['ready', 'pain'].includes(check) || !x.sets[x.od.e].some(Boolean)) return false;
  day.recovery[sessKey(w, s)] = { check, g: [groupOf(x.swaps[x.od.e] || D.EXERCISES[x.od.e].name, x.od.e)].filter(Boolean) };
  save(); return true;
}
function swap(w, s, e, name) {
  const x = session(w, s);
  if (x.done || !name.trim() || !x.sets[e]) return false;
  name = name.trim().slice(0, 60);
  if (name !== (x.swaps[e] || D.EXERCISES[e].name)) {
    x.swaps[e] = name;
    x.sets[e].fill(false); delete x.actual[e];
    session(w, s); save();
  }
  return true;
}
function setActual(w, s, e, i, field, value) {
  const x = session(w, s);
  if (x.done || !x.actual[e]?.[i] || !['lb', 'reps'].includes(field)) return false;
  if (value !== '' && !(field === 'lb' ? +value >= 0 && +value <= 5000 : Number.isInteger(+value) && +value > 0 && +value <= 9999)) return false;
  x.actual[e][i][field] = value === '' ? null : +value; save(); return true;
}
const epley = set => set.lb * (1 + set.reps / 30);
function validMachineSet(lb, reps) {
  return Number.isFinite(lb) && lb > 0 && lb <= 5000 && Number.isInteger(reps) && reps > 0 && reps <= 9999;
}
function logMachine(name, lb, reps) {
  name = name.trim().slice(0, 60);
  if (!name || !validMachineSet(lb, reps)) return false;
  S.machineLog.push({ id: uid(), d: S.lastDay, name, lb, reps });
  save();
  return true;
}
function bestSet(sets, estimated = false) {
  const score = set => estimated ? epley(set) : set.lb || 0;
  return sets.filter(s => s.reps).reduce((best, s) => !best || score(s) > score(best) ||
    (score(s) === score(best) && s.reps > best.reps) ? s : best, null);
}
function strengthSeries(group, estimated = false) {
  const series = new Map();
  function add(d, name, sets, machine = false) {
    const timed = /plank/i.test(name) && !machine;
    const set = bestSet(sets, estimated && !timed);
    if (!set) return;
    const key = (machine ? 'machine:' : 'lift:') + name;
    if (!series.has(key)) series.set(key, { key, name, machine, timed, points: [] });
    const { points } = series.get(key);
    const value = estimated && !timed ? epley(set) : set.lb || 0;
    const start = points[0]?.value ?? value;
    points.push({ d, lb: set.lb || 0, reps: set.reps, value, gain: start ? (value - start) * 100 / start : value ? null : 0 });
  }
  for (const w of S.workoutLog) {
    const id = w.k.slice(-1);
    if ((gymCycle.includes(id) ? id : 'H') !== group) continue;
    for (const l of w.lifts) add(w.d, l.name, l.sets);
  }
  if (group === 'H') {
    // Standalone sets have no session ID. Keep every entry, chart the best per machine/day.
    const sessions = new Map();
    for (const m of S.machineLog) {
      const key = m.d + ':' + m.name;
      if (!sessions.has(key)) sessions.set(key, []);
      sessions.get(key).push(m);
    }
    for (const sets of sessions.values()) add(sets[0].d, sets[0].name, sets, true);
  }
  return [...series.values()];
}
function liftStats({ name, sets }) {
  let max = 0, volume = 0;
  if (!/plank/i.test(name)) for (const { lb, reps } of sets) {
    if (!lb || !reps) continue;
    max = Math.max(max, Math.round(epley({ lb, reps }) * 10) / 10);
    volume += lb * reps;
  }
  return { max, volume: Math.round(volume * 10) / 10 };
}
function liftHistory() {
  const history = new Map();
  for (const w of S.workoutLog) for (const l of w.lifts) {
    const old = history.get(l.name), stats = liftStats(l);
    history.set(l.name, { last: l.sets, previous: old?.last, max: Math.max(old?.max || 0, stats.max), volume: Math.max(old?.volume || 0, stats.volume) });
  }
  return history;
}
function toggleSet(w, s, e, i) { const x = session(w, s); if (x.done) return null; x.sets[e][i] = !x.sets[e][i]; if (x.od?.e === e && !x.sets[e][i]) x.od.ok = false; done(); return x.sets[e][i]; }
function toggleExercise(w, s, e) { const x = session(w, s); if (x.done) return null; const to = !x.sets[e].every(Boolean); x.sets[e] = x.sets[e].map(() => to); if (x.od?.e === e && !to) x.od.ok = false; done(); return to; }
function sessionReady(w, s) {
  const x = session(w, s);
  // The extra Overdrive set is a dare, not a requirement.
  return exerciseOrder(s, x).every(e => (!x.legacy && split(s).optional === e) || x.sets[e].slice(0, baseTargets(w, e, x).length).every(Boolean));
}
function stretchState(w, s) {
  const day = today(), key = sessKey(w, s), routine = D.STRETCHES[split(s).id];
  const checked = routine.moves.map((_, i) => !!day.stretches[`${key}-${i}`]?.done);
  const bonus = day.stretchBonus, mine = bonus?.key === key;
  const finished = S.sessions[key]?.done;
  const locked = (mine && bonus.award.banked) || (!!finished && finished !== S.lastDay);
  return { key, routine, checked, mine, paid: !!bonus, locked };
}
function claimStretch(w, s) {
  const day = today(), { key, checked } = stretchState(w, s);
  if (day.stretchBonus || S.sessions[key]?.done !== S.lastDay || !checked.every(Boolean)) return null;
  const r = award({ ...R.stretch, cat: 'train', label: 'STRETCH & MOBILITY' });
  day.stretchBonus = { key, award: r.a };
  return r;
}
function toggleStretch(w, s, i) {
  const day = today(), { key, checked, locked, mine } = stretchState(w, s);
  if (locked || !Number.isInteger(i) || i < 0 || i >= checked.length) return null;
  day.stretches[`${key}-${i}`] = { done: !checked[i] };
  if (mine && checked[i]) {
    revoke(day.stretchBonus.award, 'train');
    day.stretchBonus = null;
  }
  const bonus = claimStretch(w, s);
  save();
  return { checked: !checked[i], bonus };
}
function finishSession(w, s) {
  const x = session(w, s); if (x.done || !sessionReady(w, s)) return null;
  const history = liftHistory(), lifts = [], groups = new Set();
  for (const e of exerciseOrder(s, x)) {
    const name = x.swaps[e] || D.EXERCISES[e].name, sets = x.actual[e];
    if (!x.legacy && split(s).optional === e && !x.sets[e].some(Boolean) && !sets.some(set => set.reps || set.lb !== null)) continue;
    if (sets.some(set => set.lb !== null && !set.reps)) return null;
    const old = history.get(name), { max, volume } = liftStats({ name, sets });
    groups.add(groupOf(name, e));
    lifts.push({ name, sets, pr: !!old?.max && (max > old.max || volume > old.volume) });
  }
  const r = award({ ...R.workout, cat: 'train', label: split(s).name, crit: true, fixed: true });
  x.done = S.lastDay; x.times++; today().workouts++;
  // Remember what was done independently of the outstanding recommendation.
  if (gymCycle.includes(s)) {
    S.lastGym = s;
    if (s === S.nextGym) S.nextGym = following(s);
  }
  if (x.od?.ok) r.overdrive = award({ ...R.overdrive, cat: 'train', label: 'OVERDRIVE' });
  S.workoutLog.push({ id: uid(), d: S.lastDay, k: sessKey(w, s), xp: r.a.xp, g: [...groups].filter(Boolean), lifts,
    ...(x.od && { od: { name: x.swaps[x.od.e] || D.EXERCISES[x.od.e].name, mod: x.od.mod, ok: x.od.ok } }) });
  r.records = lifts.filter(l => l.pr).map(l => l.name);
  r.stretch = claimStretch(w, s);
  r.combo = hybrid(); grantFeats(); done(); return r;
}
function repeatSession(w, s) {
  const x = session(w, s);
  if (!x.done || x.done === S.lastDay) return false;
  x.done = ''; x.actual = {}; x.sets = {}; x.legacy = false; delete x.bar; delete x.od;
  session(w, s); done(); return true;
}
const bestPR = k => S.prs.filter(p => p.k === k).reduce((m, p) => Math.max(m, p.r), S.settings.maxes[k]);
function logPR(k, reps) {
  reps = Math.floor(Number(reps)); if (!(reps > 0 && reps < 1000)) return null;
  const old = bestPR(k), isPR = reps > old, r = isPR ? award({ ...R.pr, cat: 'train', label: D.EXERCISES[k].name + ' PR' }) : { a: null, killed: null };
  S.prs.push({ id: uid(), d: S.lastDay, k, r: reps, pr: isPR, award: r.a }); done();
  return { ...r, isPR, old };
}
function undoPR() {
  const p = S.prs[S.prs.length - 1]; if (!p || p.d !== S.lastDay || p.award?.banked) return false;
  if (p.award) revoke(p.award, 'train');
  S.prs.pop(); done(); return true;
}

/* ---------- hybrid activity ledger ---------- */
function hybrid() {
  const day = today();
  if (day.combo || !day.workouts || !day.activities.length) return null;
  const r = award({ ...R.combo, cat: 'train', label: 'HYBRID COMBO' });
  day.combo = r.a; return r;
}
const activityGroup = a => a.type === D.ACTIVITIES.run[0] ? 'warmup' : a.kind;
function activityPay(a, previous) {
  const group = activityGroup(a);
  if (previous >= (group === 'warmup' || group === 'sport' ? 2 : 1)) return { xp: group === 'run' ? R.extraRun : 0, dmg: 0, gold: 0 };
  if (group !== 'sport') return R[group];
  const P = R.sport, xp = Math.min(P.max, P.base + Math.round(a.minutes / P.per * ({ Light: 0.7, Moderate: 1, Hard: 1.3 })[a.intensity]));
  return { xp, dmg: Math.min(P.dmg, xp), gold: Math.min(P.gold, Math.round(xp / 5)) };
}
const bingoLabel = a => a.type === 'RUN CLUB' ? 'RUN CLUB' : a.kind === 'climb' && a.type === 'SRC' ? 'SRC CLIMB' : '';
function logActivity(input) {
  input = { minutes: 0, ...input };
  if (!Object.hasOwn(D.ACTIVITIES, input.kind) || !D.ACTIVITIES[input.kind].includes(input.type)) return null;
  if (input.kind === 'run' && !(input.miles > 0 && input.miles <= 1000)) return null;
  if (!Number.isInteger(input.minutes) || input.minutes < (input.kind === 'sport' ? 15 : 0) || input.minutes > 1440) return null;
  if (input.type === 'Custom' && !str(input.label, 60).trim()) return null;
  const day = today(), a = normActivity({ ...input, id: uid(), tile: -1 });
  const previous = day.activities.filter(x => activityGroup(x) === activityGroup(a)).length;
  const r = award({ ...activityPay(a, previous), cat: 'train', label: a.kind === 'climb' ? a.type + ' CLIMB' : a.label || a.type });
  a.award = r.a;
  day.activities.push(a);
  const label = bingoLabel(a);
  if (input.bingo && label) {
    const i = S.bingo.tiles.findIndex(t => t.type === 'count' && t.short.trim().toUpperCase() === label && t.count < 9999);
    if (i >= 0) { a.tile = i; S.bingo.tiles[i].count++; r.bingo = settleBingo(true); }
  }
  r.combo = hybrid(); done(); return r;
}
function undoActivity(id) {
  const day = today(), i = day.activities.findIndex(a => a.id === id);
  if (i < 0 || day.activities[i].award.banked) return false;
  const [a] = day.activities.splice(i, 1);
  if (!day.activities.length && day.combo && !day.combo.banked) { revoke(day.combo, 'train'); day.combo = null; }
  revoke(a.award, 'train');
  // Promote the first capped entry if an earlier payout slot was freed.
  const group = day.activities.filter(x => activityGroup(x) === activityGroup(a));
  group.forEach((x, n) => {
    const pay = activityPay(x, n);
    if (x.award.banked || x.award.gold === pay.gold) return;
    revoke(x.award, 'train');
    x.award = award({ ...pay, cat: 'train', label: x.label || x.type }).a;
  });
  const tile = S.bingo.tiles[a.tile];
  if (tile && tile.type === 'count' && tile.short.trim().toUpperCase() === bingoLabel(a)) {
    tile.count = Math.max(0, tile.count - 1);
    day.linkedRewards = day.linkedRewards.filter(x => {
      if (x.line ? LINES[x.i].every(tileDone) : tileDone(x.i)) return true;
      if (x.line) S.bingo.lines = S.bingo.lines.filter(n => n !== x.i);
      else S.bingo.tiles[x.i].paid = false;
      revoke(x.award, 'bingo'); return false;
    });
  }
  done(); return true;
}

/* ---------- bingo ---------- */
const LINES = [];
for (let i = 0; i < 5; i++) { LINES.push([0, 1, 2, 3, 4].map(j => i * 5 + j)); LINES.push([0, 1, 2, 3, 4].map(j => j * 5 + i)); }
LINES.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
function tileDone(i) {
  const t = S.bingo.tiles[i];
  if (i === 12) return S.hero.saves >= 30;
  return t.type === 'once' ? t.done : t.type === 'count' ? t.count >= t.target : t.subs.length > 0 && t.subs.every(x => x.d);
}
function bingoStats() {
  const n = S.bingo.tiles.filter((_, i) => tileDone(i)).length, lines = LINES.map((l, i) => l.every(tileDone) ? i : -1).filter(i => i >= 0);
  return { n, lines, tier: lines.length >= 2 || n >= 15 ? 3 : lines.length ? 2 : n >= 5 ? 1 : 0 };
}
/* Pays each tile and line exactly once, no matter how often it is toggled */
function settleBingo(linked = false) {
  const got = { tiles: [], lines: [], xp: 0, gold: 0 };
  function pay(i, line) {
    const reward = line ? R.line : R.tile, xp = gainXP(reward.xp, 'bingo');
    got[line ? 'lines' : 'tiles'].push(i); got.xp += xp; got.gold += reward.gold;
    if (linked) today().linkedRewards.push({ i, line, award: { xp, gold: reward.gold } });
  }
  S.bingo.tiles.forEach((t, i) => { if (!t.paid && tileDone(i)) { t.paid = true; pay(i, false); } });
  bingoStats().lines.forEach(i => { if (!S.bingo.lines.includes(i)) { S.bingo.lines.push(i); pay(i, true); } });
  S.hero.gold += got.gold;
  return got;
}
function editTile(i, fn) { if (i !== 12) fn(S.bingo.tiles[i]); const g = settleBingo(); done(); return g; }
function focusIds() { const w = mondayOf(S.lastDay); if (S.bingo.focus.week !== w) S.bingo.focus = { week: w, ids: [] }; return S.bingo.focus.ids; }
function toggleFocus(i) { const f = focusIds(), at = f.indexOf(i); if (at >= 0) f.splice(at, 1); else if (f.length >= 2) return false; else f.push(i); done(); return true; }

/* ---------- shop ---------- */
function teleport(floor) {
  if (!Number.isInteger(floor) || floor < 1 || floor > S.tower.unlocked) return false;
  S.tower.floor = floor; save(); return true;
}
function equip(shop, it) {
  const slot = shop.equipped[it.slot], id = it.tint || it.id;
  slot.ids = slot.ids.includes(id) ? slot.ids.filter(x => x !== id) :
    [...slot.ids, id].slice(it.slot === 'props' ? -2 : -1);
  shop.tint = shop.equipped.flame.ids[0] || 'amber';
}
function shopState(it) {
  const h = S.hero;
  if (it.slot) {
    const id = it.tint || it.id;
    return S.shop.owned.includes(id) ? { ok: true, owned: true, on: S.shop.equipped[it.slot].ids.includes(id) } : it.feat ? { ok: false, feat: true, why: 'FEAT: ' + it.feat.hint } : { ok: h.gold >= it.cost, why: 'NEED GOLD' };
  }
  if (it.id === 'tonic' && h.hollow) return { ok: false, why: 'HOLLOWED' };
  if (it.id === 'tonic' && h.hp >= 100) return { ok: false, why: 'HP FULL' };
  if (it.id === 'shield') {
    if (shields() >= D.PASSES.cap) return { ok: false, why: 'MAX ' + D.PASSES.cap };
    const last = S.passes.filter(p => p.why === 'shop').reduce((m, p) => p.d > m ? p.d : m, ''), wait = last && D.PASSES.shopDays - diffDays(last, S.lastDay);
    if (wait > 0) return { ok: false, why: `RESTOCK ${wait}D` };
  }
  if (it.id === 'ward' && h.wards >= 3) return { ok: false, why: 'MAX 3' };
  return { ok: h.gold >= it.cost, why: 'NEED GOLD' };
}
function buy(id) {
  const it = D.SHOP.find(x => x.id === id); if (!it) return null;
  const st = shopState(it), h = S.hero;
  if (st.owned) { equip(S.shop, it); done(); return { equip: true, on: !st.on, it }; }
  if (!st.ok) return { fail: st.why };
  h.gold -= it.cost;
  const out = { it };
  if (it.slot) { S.shop.owned.push(it.tint || it.id); equip(S.shop, it); }
  else if (id === 'tonic') out.heal = heal(35);
  else if (id === 'shield') addPass('shield', 'buy-' + uid(), 1, 'shop');
  else if (id === 'ward') h.wards++;
  done(); return out;
}

/* ---------- focus sprint ---------- */
const timerLeft = (now = Date.now()) => !S.timer ? 0 : S.timer.running ? Math.max(0, Math.ceil((S.timer.endAt - now) / 1000)) : S.timer.left;
function startTimer(min) { const total = Math.round(min * 60); S.timer = { total, left: total, endAt: Date.now() + total * 1000, running: true }; done(); }
function pauseTimer() { const t = S.timer; if (!t) return; if (t.running) { t.left = timerLeft(); t.running = false; } else { t.endAt = Date.now() + t.left * 1000; t.running = true; } done(); }
function dropTimer() { S.timer = null; done(); }
function finishTimer() { const deep = S.timer?.total >= D.FUEL.deepMinutes * 60; S.timer = null; today().sprints++; if (deep) today().deep++; const r = award({ xp: R.sprint.xp, dmg: R.sprint.dmg, gold: R.sprint.gold, cat: 'focus' }); done(); return r; }

/* ---------- campfire ---------- */
function lockAwards(day) {
  day.quests.forEach(q => { if (q.award) q.award.banked = true; });
  Object.values(day.learn).forEach(l => { if (l.award) l.award.banked = true; });
  S.prs.forEach(p => { if (p.award) p.award.banked = true; });
  day.activities.forEach(a => { a.award.banked = true; });
  if (day.combo) day.combo.banked = true;
  if (day.stretchBonus) day.stretchBonus.award.banked = true;
  day.linkedRewards = [];
  Object.values(S.bosses).forEach(b => { if (b.bounty) b.bounty.banked = true; });
}
function multToday(streak) { return S.hero.multBreak === S.lastDay ? 1 : multFor(streak); }
function previewSave() { const st = S.hero.streak + (today().saved ? 0 : 1); return { streak: st, mult: multToday(st), loose: S.hero.loose }; }
/* First tap of the day saves it. Later taps only bank whatever was earned since. */
function lightCampfire() {
  const h = S.hero, day = today();
  const out = { stoke: day.saved, before: h.level, day: S.lastDay, dmg: day.dmg };
  if (!day.saved) {
    if (!gate(day).ok) return null;
    if (fullClear(day)) { day.chest = true; out.chest = { xp: gainXP(R.fullClear.xp, 'chest'), gold: R.fullClear.gold, hp: heal(R.fullClear.hp) }; h.gold += R.fullClear.gold; }
    h.streak++; h.best = Math.max(h.best, h.streak); h.saves++;
    out.bingo = settleBingo();
  }
  out.streak = h.streak; out.mult = multToday(h.streak); out.base = h.loose; out.banked = Math.round(h.loose * out.mult);
  h.life += out.banked - out.base; h.loose = 0;
  let total = out.banked;
  if (!day.saved) {
    if (h.soul) { out.soul = Math.round(h.soul.xp * PEN.soulReclaim); total += out.soul; h.soul = null; }
    if (h.cursed) { h.cursed = false; out.uncursed = true; }
    h.missRun = 0;
    if (h.hollow) { h.hollow.trial++; out.trial = h.hollow.trial; if (h.hollow.trial >= PEN.trialDays) { h.hollow = null; h.hp = PEN.trialHp; out.relit = true; } }
  }
  const previousFloor = S.tower.unlocked;
  out.levels = bank(total); out.after = h.level;
  out.floors = D.FLOORS.slice(previousFloor, S.tower.unlocked);
  const c = counts(day);
  const prev = day.recap;
  day.saved = true; day.status = 'saved';
  day.recap = { base: out.base + (prev ? prev.base : 0), mult: out.mult, banked: total + (prev ? prev.banked : 0), streak: h.streak, quests: c.quests + c.shrunk, learn: c.learn };
  lockAwards(day); grantFeats(); done();
  return out;
}
function tomorrowFirst() {
  const t = addDays(S.lastDay, 1), order = D.PHASES.map(p => p.id);
  const list = [...dailyTemplates(t), ...S.queue.filter(x => x.due <= t)].sort((x, y) => order.indexOf(x.phase) - order.indexOf(y.phase));
  return list.length ? list[0].title : 'Open the camp and add one quest';
}

/* ---------- day rollover ---------- */
function settle(target) {
  const events = [];
  const h = S.hero;
  if (target < S.lastDay) {
    /* one day back is normal when flying west; more means the device clock was wrong */
    if (diffDays(target, S.lastDay) > 1) { S.lastDay = target; save(); }
    return events;
  }
  /* over a year away (or a wildly wrong clock): resume without replaying every day */
  if (diffDays(S.lastDay, target) > 400) { S.lastDay = target; save(); return events; }
  while (S.lastDay < target) {
    const d = S.lastDay, day = dayRec(d), next = addDays(d, 1), hard = hardcore(d);
    const before = hard && weekendKey(d) && !day.weekendRest?.on ? { loose: h.loose, xp: h.xp, level: h.level } : null;
    if (!day.saved) {
      if (!hard || d === S.created) day.status = 'safe';
      else if (isRest(d) || day.weekendRest?.on) { day.status = 'rest'; events.push({ type: 'rest', d }); }
      else if (h.wards > 0) { h.wards--; day.status = 'ward'; events.push({ type: 'ward', d }); }
      else {
        day.status = 'missed'; h.missRun++;
        const ev = { type: 'miss', d, streak: h.streak, soul: null, shattered: null };
        h.streak = 0;
        if (h.soul) { ev.shattered = h.soul.xp; h.soul = null; }
        else if (h.missRun === 1) {
          const lost = Math.round(h.loose * PEN.soulDrop);
          if (lost > 0) { h.loose -= lost; h.soul = { xp: lost, from: d }; ev.soul = lost; }
        }
        h.cursed = true;
        if (h.hollow) h.hollow.trial = 0;
        const r = hurt(PEN.missHp); ev.hp = r.dmg; events.push(ev);
        if (r.hollow) events.push({ type: 'hollow', d, level: h.level });
      }
    }
    const b = bossAt(d);
    if (hard && !day.weekendRest?.on && d === b.end && !b.dead && !b.struck && d !== S.created) {
      b.struck = true;
      const xp = drainXP(PEN.bossXp), r = hurt(PEN.bossHp);
      events.push({ type: 'boss', d, name: b.name, sprite: b.sprite, xp, hp: r.dmg });
      if (r.hollow) events.push({ type: 'hollow', d, level: h.level });
    }
    // Another offline device may have marked this date as a rest day.
    if (before && (day.status === 'missed' || day.status === 'ward' || b.struck && b.end === d)) {
      day.weekendLoss = { loose: before.loose - h.loose, xp: before.xp - h.xp, levels: before.level - h.level };
    }
    /* unfinished one-off quests carry over at half XP; dailies respawn on their own */
    if (day.made) day.quests.filter(q => !q.core && !q.trial && !q.done && !q.deferred).forEach(q => S.queue.push({ ...normQuest(q), overdue: true, due: next }));
    if (day.saved && cleanStreak(S, d) >= D.PASSES.forgeDays) {
      const room = tokens() < D.PASSES.cap, burst = R.forgeBurst;
      // Dated by the day, not the clock, so a device that opens late can't slot it after a spend.
      addPass('shrink', 'forge-' + d, room ? 1 : 0, 'forge', d, Date.parse(d + 'T12:00:00Z'));
      if (!room) { h.loose += burst.xp; h.life += burst.xp; S.cat.chest += burst.xp; h.gold += burst.gold; }
      events.push({ type: 'forge', d, token: room, ...burst });
    }
    S.lastDay = next;
  }
  grantFeats();
  if (events.length || !dayRec(target).made) { recount(S); today(); save(); }
  return events;
}
function checkArmed() {
  if (S.settings.stakes === 'auto' && inQuarter(S.lastDay) && !S.flags.armed) { S.flags.armed = true; persist(); return true; }
  return false;
}
function quarterStats() {
  const ds = Object.values(S.days).filter(d => inQuarter(d.d));
  return {
    saved: ds.filter(d => d.saved).length, missed: ds.filter(d => d.status === 'missed').length,
    quests: ds.reduce((n, d) => n + d.quests.filter(q => q.done).length, 0), learn: ds.reduce((n, d) => n + Object.values(d.learn).filter(l => l.done).length, 0),
    workouts: S.workoutLog.filter(w => inQuarter(w.d)).length, kills: S.trophies.filter(t => inQuarter(t.day)).length,
    xp: ds.reduce((n, d) => n + d.xp, 0), push: bestPR('push'), pull: bestPR('pull'),
    trials: ds.reduce((n, d) => n + d.quests.filter(q => isPhysical(q) && q.done).length, 0), ...feats()
  };
}
function claimQuarter() {
  if (S.flags.quarter || S.lastDay < D.QUARTER.end) return null;
  S.flags.quarter = true; const xp = gainXP(R.quarter.xp, 'chest'); S.hero.gold += R.quarter.gold; done(); return { xp, gold: R.quarter.gold };
}

/* ---------- backup ---------- */
const exportJSON = () => JSON.stringify({ app: 'quest-log-2027', v: VERSION, exported: new Date().toISOString(), state: S }, null, 1);
function importJSON(text) {
  let p;
  try { p = JSON.parse(text); } catch (e) { return { error: 'That is not valid JSON.' }; }
  const st = p && p.app === 'quest-log-2027' ? p.state : p;
  if (!st || typeof st !== 'object' || !st.hero || typeof st.hero.level !== 'number' || !st.days || !st.bingo) return { error: 'This is not a Quest Log 2027 save.' };
  if (st.v !== VERSION) return { error: `Save version ${st.v} is not supported (expected ${VERSION}).` };
  const device = S.syncMeta.deviceId;
  S = normalize(st, gameDay());
  S.syncMeta.deviceId = device;
  const wiped = seasonDue(S);
  if (wiped) S = seasonReset(S);
  previousSave = null;
  /* restoring an older backup must not punish the days it knows nothing about */
  const now = gameDay();
  if (S.lastDay < now) S.lastDay = now;
  save(); return { ok: true, wiped };
}
function reset() { previousSave = null; S = fresh(gameDay()); if (seasonDue(S)) S.seasonWipeId = D.SEASON.id; save(); }

window.QuestEngine = {
  KEY, get S() { return S; }, get memoryOnly() { return memoryOnly; }, onEmit(f) { emit = f; },
  load, save, reset, exportJSON, importJSON, normalize, applySync, compass, setSchedule, setWeekend, toggleWeekendRest, restCheckIn, clockLabel,
  finishIntro() { S.flags.intro = true; persist(); },
  gameDay, addDays, diffDays, dow, mondayOf, need, totalXpForLevel, bank, chestGold, chestBonus, claimChest, rank, rankLevel, sProgress, feats, takeFeats, multFor, multToday, hardcore, isRest, inQuarter, shields, weekOf, bossAt, scheduled,
  seasonDue, seasonReset, checkSeason, tokens, passes, hasPass, restCostsShield, gymDay, liftWaived, waiveWorkout, setGymDays, gaming, curfew, curfewAt, logCurfew, rested, curfewRun,
  trainedGroups, painGroups, sessionGroups, groupOf, isPhysical, amount, rollTrial, redTarget, calibrate, setMax, suggestTiers, rollOverdrive, toggleOverdrive, checkRecovery,
  today, counts, fuelFor, gate, fullClear, previewSave, tomorrowFirst, lightCampfire, settle, checkArmed, quarterStats, claimQuarter,
  completeQuest, undoQuest, shrinkQuest, deferQuest, deleteQuest, addQuest, setLearnText, toggleLiving, completeLearn, undoLearn,
  session, targets, exerciseOrder, swap, setActual, liftHistory, bestSet, epley, strengthSeries, logMachine, toggleSet, toggleExercise, sessionReady, finishSession, repeatSession, bestPR, logPR, undoPR,
  logActivity, undoActivity, bingoLabel, editPool, reroll, stretchState, toggleStretch,
  LINES, tileDone, bingoStats, settleBingo, editTile, focusIds, toggleFocus, shopState, buy, teleport, equip, timerLeft, startTimer, pauseTimer, dropTimer, finishTimer,
  restoreQuests() { const have = new Set(S.templates.map(t => t.id)); D.QUESTS.forEach(q => { if (!have.has(q.id)) S.templates.push({ ...q, days: q.days.slice() }); }); save(); }
};
})();

/* ================================================================
 * PART 2 - UI
 * ================================================================ */
(() => {
'use strict';
if (typeof document === 'undefined') return;
const E = window.QuestEngine, D = window.QDATA, X = window.Sprites, A = window.GameAudio;
let cloud;
const $ = (q, r = document) => r.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const S = () => E.S, H = () => E.S.hero;
const img = X.img, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, fmtX = m => m.toFixed(2).replace(/0$/, '') + 'x';
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], DAYN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const nice = k => `${DAYN[E.dow(k)]} ${MON[+k.slice(5, 7) - 1]} ${+k.slice(8)}`;
const TABS = [['camp', 'CAMP', 'camp'], ['train', 'TRAIN', 'dumbbell'], ['bingo', 'BINGO', 'bingo'], ['stats', 'STATS', 'chart']];

/* View-only state. fake overrides hero fields for the sandbox previews and is never saved. */
const UI = { tab: 'camp', week: 0, card: 0, shut: {}, add: null, mins: 25, custom: 90, rest: null, restLen: 75, logs: 7, find: '', fake: null, fakeBoss: null, listAll: false, winUntil: 0, prMsg: '', install: null, waiting: null, busy: false };
const view = () => UI.fake ? { ...H(), ...UI.fake } : H();
const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const still = () => S().settings.reduced || mq.matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- juice ---------- */
const sfx = n => A.play(n);
function buzz(p) { if (S().settings.haptics && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* blocked by the browser */ } }
const centre = el => { const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 }; };
function float(at, text, cls = 'cyan', delay = 0) {
  const el = document.createElement('div');
  el.className = 'float ' + cls; el.textContent = text; el.style.animationDelay = delay + 'ms';
  $('#fx').append(el);
  const w = el.offsetWidth;
  el.style.left = Math.max(6, Math.min(innerWidth - w - 6, at.x - w / 2)) + 'px'; el.style.top = Math.max(80, at.y - 26) + 'px';
  setTimeout(() => el.remove(), 1300 + delay);
}
function burst(at, colors, n = 16, power = 90) {
  if (still() || !Element.prototype.animate) return;
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i'), a = Math.random() * 6.28, d = power * (0.35 + Math.random() * 0.75);
    b.className = 'bit'; b.style.background = colors[i % colors.length];
    $('#fx').append(b);
    const p = (x, y, s) => `translate(${Math.round(at.x + x)}px,${Math.round(at.y + y)}px) scale(${s})`;
    b.animate([{ transform: p(0, 0, 1) }, { transform: p(Math.cos(a) * d * 0.8, Math.sin(a) * d * 0.8 - 22, 1), offset: 0.55 }, { transform: p(Math.cos(a) * d, Math.sin(a) * d + 34, 0.35), opacity: 0.2 }], { duration: 520 + Math.random() * 380, easing: 'steps(14)' }).onfinish = () => b.remove();
    setTimeout(() => b.remove(), 1200);
  }
}
const SPARK = ['#ffd24c', '#fff1b8', '#ffae33', '#ff6229'], SOUL = ['#2de2e6', '#a0fbf5', '#1fb0bd'], BLOOD = ['#e83b4a', '#8e2233', '#ff9a8c'];
function flashClass(cls, ms) { const r = document.documentElement; r.classList.remove(cls); void r.offsetWidth; r.classList.add(cls); setTimeout(() => r.classList.remove(cls), ms); }
const shake = () => { if (!still()) flashClass('shake', 340); };
const flash = c => { if (still()) return; document.documentElement.style.setProperty('--flash', c); flashClass('redflash', 420); };
function win(sec = 1.4) { UI.winUntil = performance.now() / 1000 + sec; X.Diorama.cheer(sec); }

/* ---------- praise ---------- */
const PRAISE_KEY = 'quest2027_praise';
let recentPraise = {};
try { recentPraise = JSON.parse(sessionStorage.getItem(PRAISE_KEY)) || {}; } catch (e) { /* memory only */ }
function say(bucket) {
  const line = D.pickPraise(bucket, recentPraise);
  try { sessionStorage.setItem(PRAISE_KEY, JSON.stringify(recentPraise)); } catch (e) { /* memory only */ }
  return line;
}
/* Small wins get a quiet toast, core effort a normal one. Big moments pass { praise } to banner() instead. */
function praise(bucket, { note = '', ms } = {}) {
  const quiet = D.PRAISE_TIERS[1].includes(bucket), line = say(bucket);
  toast(`<span>${esc(line)}${note ? `<br><span class="small muted">${note}</span>` : ''}</span>`, { cls: quiet ? 'quiet' : 'praise', ms: ms || (quiet ? 2800 : 4200) });
}

const banners = []; let bannerBusy = false;
function banner(title, sub, { color = '#ffd24c', icon = 'star', sound, buzz: bz, praise: bucket } = {}) {
  return new Promise(res => { banners.push({ title, sub, color, icon, sound, bz, line: bucket ? say(bucket) : '', res }); if (!bannerBusy) nextBanner(); });
}
function nextBanner() {
  const b = banners.shift(), el = $('#banner');
  if (!b) { bannerBusy = false; el.className = ''; el.innerHTML = ''; return; }
  bannerBusy = true;
  const ms = b.line ? Math.min(banners.length ? 2900 : 3900, 1800 + 26 * b.line.length) : 1900;
  el.style.setProperty('--c', b.color); el.style.setProperty('--slab', ms + 'ms');
  el.innerHTML = `<div><div class="line"></div>${img(b.icon, 64)}<h2>${esc(b.title)}</h2>${b.line ? `<p class="praise">${esc(b.line)}</p>` : ''}<p>${esc(b.sub || '')}</p><div class="line" style="margin-top:12px"></div></div>`;
  el.className = 'show' + (['curse', 'damage', 'shield'].includes(b.sound) || /HOLLOWED|SHIELD BROKEN/.test(b.title) ? ' alarm' : '');
  if (b.sound) sfx(b.sound);
  buzz(b.bz || 40);
  let over = false;
  const end = () => { if (over) return; over = true; clearTimeout(tm); el.onclick = null; b.res(); nextBanner(); };
  const tm = setTimeout(end, ms); el.onclick = end;
}
function toast(html, { bad = false, ms = 3200, keep = false, cls = '' } = {}) {
  const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : '') + (cls ? ' ' + cls : ''); t.innerHTML = html;
  const box = $('#toasts'); [...box.children].filter(x => x.innerHTML === t.innerHTML).forEach(x => x.remove()); while (box.children.length > 2) box.firstChild.remove();
  box.append(t); if (!keep) setTimeout(() => t.remove(), ms); return t;
}
function nope(el, msg) { sfx('error'); buzz(30); if (el) { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); } if (msg) toast(esc(msg), { bad: true }); }

let hitTimer;
function attackBanner(b, dmg) {
  const el = $('#attack');
  el.dataset.boss = b.id; el.dataset.hp = b.hp;
  el.innerHTML = `<span>${img('boss_' + b.sprite, 48)}<i></i></span><div class="grow"><h3>-${dmg} DMG</h3>${esc(b.name)}: ${b.hp} / ${b.max} HP</div>`;
  el.hidden = false;
  clearTimeout(hitTimer);
  hitTimer = setTimeout(() => { el.hidden = true; }, 3500);
}
/* One feedback path for every kind of finished work. voice is the praise bucket, skipped when a banner speaks instead. */
function reward(r, at, sound = 'chime', voice = '', note = '') {
  if (!r || !r.a) return;
  const a = r.a;
  float(at, a.crit ? `CRIT! +${a.xp}` : `+${a.xp} XP`, a.crit ? 'crit' : 'cyan');
  if (a.gold) float({ x: at.x + 34, y: at.y + 24 }, `+${a.gold} G`, 'gold', 160);
  burst(at, a.crit ? SPARK : SOUL, a.crit ? 34 : 14, a.crit ? 150 : 80);
  sfx(a.crit ? 'crit' : sound); buzz(a.crit ? [30, 40, 60] : 18);
  if (a.crit) { shake(); win(); }
  const dmg = a.dmg + (r.combo?.a.dmg || 0) + (r.stretch?.a.dmg || 0);
  if (dmg) {
    attackBanner(S().bosses[a.boss], dmg);
    const c = $('#boss-slot canvas'), seen = c && UI.tab === 'camp' && c.getBoundingClientRect().bottom > 120;
    sfx('hit');
    if (!r.killed && !r.combo?.killed && !r.stretch?.killed) actor.hit();
    if (seen) float(centre(c), `-${dmg}`, 'red');
  }
  if (r.combo) {
    burst(centre(), [...SOUL, ...SPARK], 46, 180);
    banner('HYBRID COMBO', `+${r.combo.a.xp} XP, +${r.combo.a.dmg} DMG, +${r.combo.a.gold} G`, { icon: 'flame', sound: 'crit', praise: 'combo' });
  }
  if (r.stretch) stretchBanner(r.stretch);
  const k = r.killed || r.combo?.killed || r.stretch?.killed;
  if (k) {
    actor.shatter(); shake();
    setTimeout(() => { burst(centre($('#boss-slot canvas')), SPARK, 40, 170); win(3); }, 300);
    banner('BOSS SLAIN!', `${k.name}: +${k.xp} XP, +${k.gold} gold${k.hp ? `, +${k.hp} HP` : ''}`, { icon: 'boss_' + k.sprite, sound: 'bossDown', buzz: [60, 50, 120], praise: 'boss' });
  }
  if (!voice) return;
  if (!D.PRAISE_TIERS[3].includes(voice)) { if (!k && !r.combo || note) praise(voice, { note }); return; }
  const [title, icon, color] = BIG[voice];
  banner(title, `+${a.xp} XP / ${a.dmg} DMG / +${a.gold} G`, { icon, color, praise: voice });
}
const BIG = { hardclimb: ['HARD CLIMB', 'chalk', '#4ce062'], hardrun: ['HARD RUN', 'shoe', '#4ce062'], redgate: ['RED GATE CLEARED', 'skull', '#ff4a5e'] };
const stretchBanner = r => banner('MOBILITY BONUS', `+${r.a.xp} XP / ${r.a.dmg} DMG / +${r.a.gold} G`, { icon: 'star', sound: 'chime', color: '#93ebac', praise: 'stretched' });
function bingoReward(g, at) {
  if (!g || !g.tiles.length && !g.lines.length) return;
  burst(at || centre(), SPARK, 34, 150); win(2);
  if (g.lines.length) return banner(g.lines.length > 1 ? 'DOUBLE LINE' : 'BINGO LINE', `+${g.xp} XP, +${g.gold} gold`, { icon: 'trophy', sound: 'bingo', buzz: [40, 40, 90], praise: 'bingoLine' });
  return banner('TILE CLEARED', `+${g.xp} XP, +${g.gold} gold`, { icon: 'star', sound: 'bingo', praise: 'bingo' });
}
function pain(at, hp, xp, sound = 'damage') {
  if (hp) float(at, `-${hp} HP`, 'red'); if (xp) float({ x: at.x, y: at.y + 24 }, `-${xp} XP`, 'amber', 180);
  burst(at, BLOOD, 22, 110); shake(); flash('#e83b4a'); sfx(sound); buzz([70, 40, 70]);
}

/* ---------- modals ---------- */
const stack = [];
function openModal({ title, icon, color, render, onClose, closable = true, backdrop = false }) {
  const el = document.createElement('div'), prev = document.activeElement, prevId = prev && prev.id;
  el.className = 'modal';
  const id = 'm' + Date.now().toString(36) + stack.length;
  el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="${id}" tabindex="-1"${color ? ` style="--fr:${color}"` : ''}><header>${icon ? img(icon, 32) : ''}<h2 id="${id}">${esc(title)}</h2>${closable ? `<button class="btn sq" data-act="close" aria-label="Close">X</button>` : ''}</header><div class="body"></div></div>`;
  let resolve; const m = { el, closable, done: new Promise(r => { resolve = r; }), result: undefined };
  m.refresh = () => { const b = $('.body', el), y = b.scrollTop; keepFocus(b, () => { b.innerHTML = render(m); }); b.scrollTop = y; if (m.after) m.after(); };
  m.close = v => {
    const i = stack.indexOf(m); if (i < 0) return;
    stack.splice(i, 1); el.remove(); if (onClose) onClose(v); resolve(v);
    const back = prev && prev.isConnected ? prev : prevId && document.getElementById(prevId);
    if (back && back !== document.body) back.focus({ preventScroll: true });
  };
  if (backdrop) el.addEventListener('click', e => { if (e.target === el) m.close(); });
  stack.push(m); $('#modals').append(el); m.refresh(); $('.sheet', el).focus({ preventScroll: true });
  return m;
}
const top = () => stack[stack.length - 1];
function ask(title, text, yes, { no = 'CANCEL', danger = false, icon = 'scroll', alt } = {}) {
  return openModal({ title, icon, color: danger ? '#8e2233' : undefined, render: () => `<p>${text}</p><div class="form"><button class="btn block ${danger ? 'danger' : 'primary'}" data-act="answer" data-v="yes">${yes}</button>${alt ? `<button class="btn block" data-act="answer" data-v="alt">${alt}</button>` : ''}<button class="btn block" data-act="answer" data-v="">${no}</button></div>` }).done;
}
document.addEventListener('keydown', e => {
  const m = top(); if (!m) return;
  if (e.key === 'Escape' && m.closable) { m.close(); return; }
  if (e.key !== 'Tab') return;
  const f = [...m.el.querySelectorAll('button,input,select,textarea,a[href]')].filter(x => x.offsetParent !== null); if (!f.length) return;
  const a = document.activeElement, first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (a === first || !f.includes(a))) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && (a === last || !m.el.contains(a))) { e.preventDefault(); first.focus(); }
});
/* Re-rendering must not steal the keyboard or cursor */
function keepFocus(root, fn) {
  const a = document.activeElement, id = a && root.contains(a) ? a.id : '';
  let sel = null; try { sel = id && [a.selectionStart, a.selectionEnd]; } catch (e) { /* number inputs */ }
  fn();
  const n = id && document.getElementById(id); if (!n) return;
  n.focus({ preventScroll: true }); try { if (sel && sel[0] !== null) n.setSelectionRange(sel[0], sel[1]); } catch (e) { /* number inputs */ }
}

/* ---------- HUD ---------- */
const levelRank = (level = view().level) => E.rank(E.rankLevel(level));
const avatar = document.createElement('canvas'); avatar.width = avatar.height = 36;
function hearts(h) {
  let s = '';
  for (let i = 0; i < 5; i++) { const v = h.hp - i * 20; s += img(v > 10 ? (h.cursed ? 'heartCursed' : 'heart') : v > 0 ? (h.cursed ? 'heartCursedHalf' : 'heartHalf') : 'heartEmpty', 16); }
  return s;
}
const moodOf = h => h.hollow || h.hp <= 30 ? 'hurt' : h.cursed ? 'cursed' : '';
const beforeSeason = () => Date.now() < D.SEASON.at;
function seasonLeft() {
  const m = Math.max(0, Math.ceil((D.SEASON.at - Date.now()) / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24;
  return d ? `${d}D ${h}H` : h ? `${h}H ${m % 60}M` : `${m}M`;
}
/* ---------- time locks ---------- */
const lightsOut = c => clockLabel(c.limit % 1440);
function gamingPill() {
  const g = E.gaming();
  return `<button class="lock-pill ${g.open ? 'open' : ''}" id="gaming" data-act="gaming">${img(g.open ? 'star' : 'lock', 16)}<span>${g.label}</span></button>`;
}
function curfewPill() {
  const c = E.curfew(), e = c.entry?.r;
  const text = e === 'hit' ? 'LIGHTS OUT' : e === 'miss' ? 'MISSED' : c.phase === 'late' ? 'PAST CURFEW' : c.phase === 'warn' ? `LAST RUN ${c.left}M` : lightsOut(c);
  return `<button class="lock-pill night ${e ? 'open' : c.phase}" id="curfew" data-act="curfew" aria-label="Shadow Hour curfew: ${text}${E.rested() ? '. Rested Aura is on' : ''}">${img('moon', 16)}<span>${text}${E.rested() ? ' <b>AURA</b>' : ''}</span></button>`;
}
function curfewModal() {
  const C = D.CURFEW, pct = Math.round((C.aura - 1) * 100);
  openModal({ title: 'SHADOW HOUR', icon: 'moon', color: '#5a2a8f', backdrop: true, render: () => {
    const c = E.curfew(), run = H().curfewStreak, best = E.feats().curfew, zone = C.zones.find(z => z[0] === S().settings.curfewTz)?.[1];
    const week = Array.from({ length: 7 }, (_, i) => E.addDays(c.night, i - 6)).map(d => { const r = S().curfew[d]?.r; return `<span class="${r || ''}"><small>${DAYN[E.dow(d)][0]}</small>${r === 'hit' ? 'OK' : r === 'miss' ? 'X' : '-'}</span>`; }).join('');
    const tonight = c.entry?.r === 'hit' ? '<p class="green">Logged for tonight. Screen off, go.</p>' : c.entry ? '<p class="muted">Logged as a late one. Tomorrow night is the one that matters now.</p>' :
      c.phase === 'late' ? '<button class="btn block" data-act="curfew-log" data-v="miss">I STAYED UP LATE</button>' :
      c.phase === 'day' ? '' : '<button class="btn primary block" data-act="curfew-log" data-v="hit">LIGHTS OUT NOW</button>';
    return `<p>Tonight the lights go out at <b class="gold">${lightsOut(c)}</b>. Last Run warning at ${clockLabel(c.warn % 1440)}.</p>
      ${E.rested() ? `<p class="cyan">Rested Aura is on: +${pct}% XP today.</p>` : ''}${c.ask ? `<h3>LAST NIGHT (${nice(c.last)})</h3><div class="btns"><button class="btn good" data-act="curfew-log" data-v="hit">I MADE IT</button><button class="btn" data-act="curfew-log" data-v="miss">STAYED UP</button></div>` : ''}${tonight}
      <div class="nights" role="img" aria-label="Last seven nights">${week}</div>
      <ul class="rows"><li><span>Curfew streak</span><b class="gold">${run}</b></li><li><span>Best</span><b>${best}</b></li><li><span>Sunday to Thursday</span><b>12:00 AM</b></li><li><span>Friday and Saturday</span><b>1:30 AM</b></li><li><span>Clock used</span><b>${esc(zone || '')}</b></li></ul>
      <p class="small muted">Made it: +${pct}% XP the next day. One late night costs the aura and ${C.miss} HP. Two in a row costs ${C.missAgain} HP and the streak. You can log last night until ${clockLabel(C.checkInUntil)}. HP is only at risk in hardcore mode.</p>`;
  } });
}
function passesModal() {
  const P = D.PASSES, card = (icon, n, name, text) => `<div class="well pass"><div class="row">${img(icon, 32)}<h3 class="grow">${name}</h3><b class="gold">${n} / ${P.cap}</b></div><p class="small">${text}</p></div>`;
  openModal({ title: 'RELIEF PASSES', icon: 'shield', backdrop: true, render: () => card('token', E.tokens(), 'SHRINK TOKENS', `One token cuts one quest or trial down to its small version. You can't buy them. ${P.forgeDays} saved days with no shrinks forges one. You are at ${H().cleanNoShrinkStreak} / ${P.forgeDays}.`) +
    card('shield', E.shields(), 'DEFER SHIELDS', `Your weekend, trip and midterm passes. One moves a quest to tomorrow, covers a trial, covers a workout, or pays for a second rest day in the same weekend. You get one from every level-${D.CHEST.shieldEvery} chest (3, 6, 9...), or from the shop once every ${P.shopDays} days.`) +
    '<p class="small muted">Change your mind the same day and a shrink or a skipped workout gives its pass back.</p>' });
}
const curfewKey = 'quest2027_lastrun';
/* One banner at Last Run and one at lights-out, per night. */
function checkCurfew() {
  const c = E.curfew();
  if (c.entry || !['warn', 'late'].includes(c.phase) || !S().flags.intro) return;
  const mark = `${c.night}:${c.phase}`;
  if (sessionStorage.getItem(curfewKey) === mark) return;
  sessionStorage.setItem(curfewKey, mark);
  if (c.phase === 'warn') banner('LAST RUN', `Finish this one, then log off. Lights out at ${lightsOut(c)}.`, { icon: 'moon', color: '#b366ff', sound: 'timer', buzz: [60, 60, 60] });
  else banner('LIGHTS OUT', 'It is past curfew. Whatever it is, it will be there tomorrow.', { icon: 'moon', color: '#b366ff', sound: 'livingOff', buzz: [60, 60, 120] });
}

function renderHud() {
  UI.heroLevel = E.rankLevel(view().level);
  const h = view(), need = E.need(h.level), hard = E.hardcore(), a = Math.min(1, h.xp / need), b = Math.min(1 - a, h.loose / need), w = E.weekOf();
  const mode = h.hollow ? `<span class="hollow">HOLLOWED: TRIAL ${h.hollow.trial}/2</span>` : h.cursed ? '<span class="cursed">CURSED: 0.75x XP</span>' : hard ? `<span class="hard">HARDCORE${w >= 1 && w <= 10 ? ' WEEK ' + w : w === 11 ? ' FINALS' : ''}</span>` : `<span class="safe">${beforeSeason() ? 'TRAINING' : 'SAFE MODE'}</span>`;
  const p = E.previewSave(), sh = E.shields(), tk = E.tokens();
  $('#hud').innerHTML = `<div class="hud-grid"><div class="avatar ${moodOf(h)}" id="avatar-slot"></div><div>
    <div class="hud-1"><div class="lv">LEVEL ${h.level}<b>${levelRank(h.level)}</b></div>
      <span class="stat gold" aria-label="${h.gold} gold">${img('coin', 16)}${h.gold}</span>
      <button class="icon-btn" id="btn-mute" data-act="mute" aria-label="Sound" aria-pressed="${!S().settings.muted}">${img(S().settings.muted ? 'soundOff' : 'soundOn', 20)}</button>
      <button class="icon-btn" id="btn-gear" data-act="settings" aria-label="Settings">${img('gear', 22)}</button></div>
    <div class="xpbar" role="img" aria-label="XP ${h.xp} of ${need}, ${h.loose} loose and not yet banked"><i style="width:calc((100% - 6px)*${a.toFixed(3)})"></i>${h.loose ? `<i class="loose" style="left:calc(3px + (100% - 6px)*${a.toFixed(3)});width:calc((100% - 6px)*${b.toFixed(3)})"></i>` : ''}<span>XP ${h.xp}/${need}${h.loose ? `<em>+${h.loose} LOOSE</em>` : ''}</span></div>
    <div class="hud-3"><span class="hearts" role="img" aria-label="${h.hp} of 100 HP">${hearts(h)}<b>${h.hp}/100</b></span><button class="passes" id="passes" data-act="passes" aria-label="${plural(sh, 'Defer Shield')}, ${plural(tk, 'Shrink Token')}. What are these?"><span class="${sh ? '' : 'none'}">${img(sh ? 'shield' : 'shieldEmpty', 16)}${sh}</span><span class="${tk ? '' : 'none'}">${img('token', 16)}${tk}</span></button><span class="stat ${h.streak > 2 ? 'amber' : ''}" aria-label="${h.streak} day streak">${img(h.cursed ? 'flame_cursed' : S().shop.tint === 'amber' ? 'flame' : 'flame_' + S().shop.tint, 16)}${h.streak}</span></div>
  </div></div><div class="strip">${mode}<button class="sync-pill" id="sync-pill" data-act="sync-now" aria-label="Sync now" hidden></button>${H().pendingChests.length && !UI.fake ? `<button class="chest-pill" data-act="chest" aria-label="${plural(H().pendingChests.length, 'level-up chest')} waiting. Open">${img('chest', 16)}x${H().pendingChests.length}</button>` : ''}<span>${h.wards ? `<span class="gold">WARD x${h.wards}</span> ` : ''}${H().multBreak === S().lastDay ? '<span class="red">BROKEN 1.0x</span>' : `${fmtX(p.mult)} FLAME`}</span></div><div class="strip locks">${gamingPill()}${curfewPill()}</div>${beforeSeason() ? `<div class="season-pill">SAFE MODE — RESETS JAN 4 · 12:00 AM PST <b id="season-left">${seasonLeft()}</b></div>` : ''}`;
  $('#avatar-slot').append(avatar);
  syncStatus();
  updateDusk();
}
function syncStatus() {
  const info = cloud?.info;
  if (!info) return;
  const pill = $('#sync-pill'), detail = $('#sync-detail');
  if (pill) {
    pill.hidden = !info.connected && info.status !== 'SYNCING';
    pill.dataset.status = info.status;
    pill.textContent = info.status;
    pill.setAttribute('aria-label', `${info.status}. Sync now`);
  }
  if (detail) {
    detail.textContent = `${info.connected || info.error || info.status === 'SYNCING' ? info.status : 'Local only'} · Last sync: ${info.lastSyncAt ? new Date(info.lastSyncAt).toLocaleString() : 'never'}${info.error ? ' · ' + info.error : ''}`;
    detail.classList.toggle('red', !!info.error);
  }
}
function updateDusk() {
  const el = $('#dusk'), c = E.curfew(), live = c.entry ? '' : c.phase;
  const now = new Date(), [hh, mm] = S().settings.bedtime.split(':').map(Number);
  const minutes = (h, m) => (h < 4 ? h + 24 : h) * 60 + m;
  const winding = !E.today().saved && minutes(now.getHours(), now.getMinutes()) >= minutes(hh, mm) - 45;
  const text = live === 'late' ? `Past lights-out (${lightsOut(c)}). Close it. It will be there tomorrow.` : live === 'warn' ? `LAST RUN: ${c.left} min to lights-out. Finish this one, then log off.` : winding ? "It's getting late. Light the fire and go to bed." : '';
  el.hidden = !text; el.classList.toggle('last-run', ['warn', 'late'].includes(live));
  if (text && el.textContent !== text) el.textContent = text;
}
function renderNav() {
  const dot = { camp: !E.today().saved && E.gate().ok || H().pendingChests.length > 0 };
  $('#nav').innerHTML = TABS.map(([id, n, ic]) => `<button id="nav-${id}" data-act="tab" data-v="${id}"${UI.tab === id ? ' aria-current="page"' : ''}>${img(ic, 24)}${n}${dot[id] && UI.tab !== id ? '<i class="dot"></i>' : ''}</button>`).join('');
}
const RENDER = {};
function render(all) {
  const attack = $('#attack'), boss = E.bossAt();
  if (attack.dataset.boss !== boss.id || +attack.dataset.hp !== boss.hp) attack.hidden = true;
  renderHud(); renderNav();
  const el = $('#tab-' + UI.tab), main = $('#main'), y = main.scrollTop, sideY = $('.camp-scroll')?.scrollTop || 0;
  keepFocus(el, () => { el.innerHTML = RENDER[UI.tab](); mount(el); });
  if ($('.camp-scroll', el)) $('.camp-scroll', el).scrollTop = sideY;
  main.scrollTop = y;
  syncScene();
  if (all) stack.forEach(m => m.refresh());
  const games = E.gaming();
  if (UI.gamesOpen === false && games.open && !games.free) toast(`${img('star', 16)}Gaming unlocked. Go play, no guilt.`);
  UI.gamesOpen = games.open;
  // Wait a beat so the banner for the action itself goes first.
  const fresh = E.takeFeats();
  if (fresh.length) setTimeout(() => fresh.forEach(it => banner('FEAT UNLOCKED', `${it.name}. Equip it in the Sanctuary.`, { icon: it.icon, color: '#b366ff', sound: 'level', praise: 'feat' })));
}
/* Animated canvases outlive re-renders and are dropped back into their slots */
const campCanvas = document.createElement('canvas'), bossCanvas = document.createElement('canvas'), actor = new X.BossActor(bossCanvas);
const shelfActor = new X.BossActor(document.createElement('canvas'));
campCanvas.setAttribute('role', 'img'); campCanvas.setAttribute('aria-label', 'Animated campfire scene');
bossCanvas.setAttribute('aria-hidden', 'true');
function mount(el) {
  const s = $('#scene-slot', el), b = $('#boss-slot', el);
  if (s) { s.prepend(campCanvas); X.Diorama.attach(campCanvas); }
  if (b) b.prepend(bossCanvas);
  const active = $('#active-boss', el);
  if (active) { shelfActor.set(E.bossAt().sprite, false); active.prepend(shelfActor.canvas); }
}
const campItems = shop => Object.values(shop.equipped).flatMap(slot => slot.ids);
function syncScene() {
  const h = view(), b = UI.fakeBoss || E.bossAt();
  X.Diorama.set({ floor: UI.fake?.level ? D.floorAt(h.level) : S().tower.floor, items: campItems(S().shop),
    cursed: !!h.cursed, wounded: h.hp <= 30, hollowed: !!h.hollow, fireflies: h.streak >= 7, living: S().living || Object.values(E.today().learn).some(l => l.living), level: E.rankLevel(h.level), tint: S().shop.tint, boss: b.sprite, bossDead: !!b.dead });
  actor.set(b.sprite, !!b.dead);
}

/* ---------- CAMP ---------- */
const xpOf = n => Math.round(n * (H().cursed ? D.PENALTY.curse : 1) * (E.rested() ? D.CURFEW.aura : 1));
function bossHtml() {
  const day = E.today();
  const b = UI.fakeBoss || E.bossAt(), left = E.diffDays(S().lastDay, b.end), hard = E.hardcore() && !day.weekendRest?.on;
  const when = b.dead ? 'Slain. Trophy on the Stats shelf.' : day.weekendRest?.on ? 'Rest Mode · No strike tonight.' : !hard ? b.taunt : left <= 0 ? `Strikes tonight: -${D.PENALTY.bossHp} HP, -${D.PENALTY.bossXp} XP` : `Strikes ${nice(b.end)}`;
  return `<div class="boss"><span id="boss-slot"></span><div class="grow"><div class="nm">${esc(b.name)}</div><div class="hpbar" role="img" aria-label="Boss HP ${b.hp} of ${b.max}"><i style="width:calc((100% - 6px)*${(b.hp / b.max).toFixed(3)})"></i><span>${b.dead ? 'DEFEATED' : `${b.hp} / ${b.max}`}</span></div><div class="small ${hard && !b.dead && left <= 1 ? 'red' : 'muted'}">${esc(when)}</div></div>
    <div class="boss-log small"><p>Real work hurts it.</p>
    <button class="text-btn cyan" data-act="hits" aria-expanded="${!!UI.hits}">TODAY / ${day.dmg} DMG ${UI.hits ? '-' : '+'}</button>
    ${UI.hits ? `<ul class="rows">${day.hits.map(x => `<li><span>${esc(x.label)}</span><b class="red">-${x.dmg}</b></li>`).join('') || '<li>Nothing yet. It is just standing there.</li>'}</ul>` : ''}</div></div>`;
}
function pillsHtml() {
  const q = D.QUARTER, items = [[q.start, 'START'], [q.finalsStart, 'FINALS'], [q.end, 'END']], next = items.findIndex(([d]) => d >= S().lastDay);
  return `<div class="pills">${items.map(([d, n], i) => { const l = E.diffDays(S().lastDay, d); return `<div class="pill well ${i === next ? 'next' : ''}">${n}<b>${l > 0 ? l + (l === 1 ? ' DAY' : ' DAYS') : l === 0 ? 'TODAY' : 'DONE'}</b>${MON[+d.slice(5, 7) - 1]} ${+d.slice(8)}</div>`; }).join('')}</div>`;
}
function alertsHtml() {
  const h = H(), day = E.today(), out = [], box = (cls, ic, t, p, extra = '') => out.push(`<div class="panel alert ${cls}">${img(ic, 40)}<div class="grow"><h3>${t}</h3><p>${p}</p>${extra}</div></div>`);
  if (h.pendingChests.length) {
    const n = h.pendingChests.length;
    box('chest loot', 'chest', n > 1 ? `${n} LEVEL-UP CHESTS` : `LEVEL ${h.pendingChests[0]} CHEST`, 'Yours for levelling up. There is always something inside.', `<button class="btn primary block" style="margin-top:10px" id="open-chest" data-act="chest">OPEN ${n > 1 ? 'THE FIRST' : 'IT'}</button>`);
  }
  if (h.hollow) box('hollow', 'skull', 'REDEMPTION TRIAL', `Save ${2 - h.hollow.trial} more ${h.hollow.trial ? 'day' : 'days in a row'} to relight the fire and return to 60 HP.`);
  if (h.cursed && !day.saved) {
    const g = E.gate(), rest = ['rest', 'holiday'].includes(g.mode), need = g.needQuests || 2;
    box('curse alarm', 'boss_centipede', 'ESCAPE CHECKLIST', `0.75x XP until you escape.${h.soul ? ` Dropped Soul: ${h.soul.xp} XP. Reclaim ${Math.round(h.soul.xp * D.PENALTY.soulReclaim)} today or lose it on a miss.` : ''}`,
      rest ? `<ol><li>${g.ok ? 'Done. The fire is ready.' : esc(g.msg)}</li><li>Light the campfire today</li></ol>` :
        `<ol>${g.reqs.map(r => `<li>${r.ok ? 'Done' : 'Open'} / ${esc(r.what[0].toUpperCase() + r.what.slice(1))}</li>`).join('')}<li>${Math.min(g.target, g.fuel.total)}/${g.target} fuel</li><li>${Math.min(need, g.quests)}/${need} quests, shrunk is fine</li><li>Light the campfire today</li></ol>`);
  }
  const c = E.curfew();
  if (c.ask) box('night', 'moon', 'LIGHTS OUT LAST NIGHT?', `${nice(c.last)}, curfew was ${lightsOut(E.curfewAt(c.last))}. Just be honest. Made it pays +${Math.round((D.CURFEW.aura - 1) * 100)}% XP today.`, '<div class="btns"><button class="btn good" id="curfew-hit" data-act="curfew-log" data-v="hit">I MADE IT</button><button class="btn" data-act="curfew-log" data-v="miss">STAYED UP</button></div>');
  if (E.isRest(S().lastDay)) box('rest', 'tent', `${D.QUARTER.restDays[S().lastDay]}: REST SHRINE`, 'No penalty if you skip today. Saving still counts.');
  if (S().lastDay >= D.QUARTER.end && !S().flags.quarter) box('chest', 'chest', 'QUARTER CLEAR', 'Your Grand Chest is ready.', '<button class="btn primary block" style="margin-top:10px" data-act="quarter">OPEN IT</button>');
  return out.join('');
}
const FAMILY = { focus: 'FOCUS LOCK', mobility: 'RECOVERY TRIAL' };
function trialHtml(q) {
  const t = q.trial, R = D.REWARD, def = D.TRIALS.find(x => x.id === t.t), fam = D.FAMILIES[t.family], red = t.red && !q.shrunk, k = q.shrunk ? 0.5 : 1;
  const pay = t.family === 'focus' ? R.lock : red ? R.redGate : R.trial, must = E.isPhysical(q) && E.gate().reqs.some(r => r.id === 'trial');
  const wins = fam && H().familyWins[t.family];
  return `<div class="quest panel trial ${red ? 'system alarm red-gate' : ''} ${q.shrunk ? 'shrunk' : ''}"><div class="trial-h"><span>${t.red ? 'RED GATE / SUDDEN TRIAL' : fam ? `${fam.label.toUpperCase()} TRIAL` : FAMILY[t.family]}</span><span class="${must ? 'amber' : 'muted'}">${must ? 'REQUIRED' : 'OPTIONAL'}</span></div>
    <div class="t">${esc(q.shrunk ? q.shrink : q.title)}</div><p class="small muted">${esc(def?.desc || '')}</p>
    ${red ? `<p class="small">Normally ${E.amount(t.base, t.unit)}. Today only, and it never raises your tier.</p>` : fam && !t.red ? `<p class="small muted">Tier ${t.tier}. ${q.shrunk ? 'Shrunk days hold the tier where it is.' : `${plural(fam.wins - wins, 'clean win')} to go up.`}</p>` : ''}
    <div class="meta"><span class="cyan">+${xpOf(pay.xp * k)} XP</span> &nbsp; <span class="red">${Math.round(pay.dmg * k)} DMG</span>${q.shrunk ? ' &nbsp; <span class="green">SHRUNK</span>' : ''}</div>
    <div class="acts"><button class="btn good" data-act="q-done" data-id="${q.id}">DONE</button><button class="btn" data-act="q-shrink" data-id="${q.id}">${q.shrunk ? 'FULL' : `${img('token', 16)}SHRINK`}</button><button class="btn" data-act="q-defer" data-id="${q.id}">${img(E.shields() ? 'shield' : 'shieldEmpty', 16)}DEFER</button></div></div>`;
}
function workoutRow() {
  const day = E.today(), f = E.fuelFor(day), s = D.SESSIONS.find(x => x.id === S().nextGym), waived = E.liftWaived();
  if (!E.gymDay() || day.weekendRest?.on) return '';
  if (waived) return `<div class="quest fin">${img('shield', 16)}<span class="t">Scheduled workout</span>${day.saved ? '<span class="muted small">Covered</span>' : '<button class="btn" data-act="waive">TAKE IT BACK</button>'}</div>`;
  if (f.weekendMove) return `<div class="quest fin ok">${img('star', 16)}<span class="t">${f.parts.workout ? 'Scheduled workout' : 'Moved today. That covers the workout'}</span></div>`;
  if (day.saved) return '';
  return `<div class="quest panel trial"><div class="trial-h"><span>SCHEDULED WORKOUT</span><span class="amber">REQUIRED</span></div><div class="t">${esc(s?.name || 'Workout')}</div><p class="small muted">A run or a climb covers it too. Logging it unlocks the games.</p>
    <div class="btns"><button class="btn good" data-act="tab" data-v="train">GO TRAIN</button><button class="btn" data-act="waive">${img(E.shields() ? 'shield' : 'shieldEmpty', 16)}RELIEF PASS</button></div></div>`;
}
function trialsHtml() {
  const day = E.today(), qs = day.quests.filter(q => q.trial), row = workoutRow();
  if (!qs.length && !row) return '';
  return `<div class="section" id="trials"><h2>${img('skull', 24)}TODAY'S TRIALS<span class="end">${qs.filter(q => q.done || q.deferred).length}/${qs.length}</span></h2>${row}${qs.map(questHtml).join('')}</div>`;
}
function questHtml(q) {
  const t = D.TIERS[q.tier], half = q.shrunk || q.overdue, xp = xpOf(t.xp * (half ? 0.5 : 1)), dmg = Math.round(t.dmg * (q.shrunk ? 0.5 : 1));
  if (q.done) return `<div class="quest fin ok">${img('star', 16)}<span class="t">${esc(q.shrunk && q.shrink ? q.shrink : q.title)}</span><span class="xp">+${q.award ? q.award.xp : 0}</span>${q.award && !q.award.banked ? `<button class="btn" data-act="q-undo" data-id="${q.id}" aria-label="Undo ${esc(q.title)}">UNDO</button>` : ''}</div>`;
  if (q.deferred) return `<div class="quest fin">${img('shield', 16)}<span class="t">${esc(q.title)}</span><span class="muted small">${q.trial ? 'Covered' : 'Tomorrow'}</span></div>`;
  if (q.trial) return trialHtml(q);
  return `<div class="quest panel ${q.shrunk ? 'shrunk' : ''}"><div class="t">${esc(q.shrunk ? q.shrink || q.title + ' (15 min)' : q.title)}</div>
    <div class="meta"><span class="cyan">+${xp} XP</span> &nbsp; <span class="red">${dmg} DMG</span>${q.shrunk ? ' &nbsp; <span class="green">SHRUNK</span>' : ''}${q.overdue ? ' &nbsp; <span class="amber">CARRIED OVER</span>' : ''}${q.core && !E.today().rerolled ? `<button class="text-btn muted" data-act="reroll" data-id="${q.id}">REROLL</button>` : ''}</div>
    <div class="acts"><button class="btn good" data-act="q-done" data-id="${q.id}">DONE</button><button class="btn" data-act="q-shrink" data-id="${q.id}">${q.shrunk ? 'FULL' : `${img('token', 16)}SHRINK`}</button><button class="btn" data-act="q-defer" data-id="${q.id}">${img(E.shields() ? 'shield' : 'shieldBroken', 16)}DEFER</button><button class="btn sq" data-act="q-del" data-id="${q.id}" aria-label="Delete ${esc(q.title)}">X</button></div></div>`;
}
function phaseNow() { const h = new Date().getHours(); if (h < 4) return 'evening'; return D.PHASES.filter(p => h >= p.from).pop().id; }
function addHtml() {
  const a = UI.add; if (!a) return `<button class="btn block" data-act="add-open">+ ADD QUEST</button>`;
  return `<div class="panel form"><h3>NEW QUEST</h3>
    <label class="f">QUEST<input class="in" id="add-title" data-in="add" data-f="title" maxlength="140" value="${esc(a.title)}" placeholder="Email Prof about office hours" enterkeyhint="done"></label>
    <label class="f">SHRUNK VERSION (OPTIONAL)<input class="in" id="add-shrink" data-in="add" data-f="shrink" maxlength="140" value="${esc(a.shrink)}" placeholder="Write one sentence of it" enterkeyhint="done"></label>
    <div class="two"><label class="f">PHASE<select class="in" id="add-phase" data-in="add" data-f="phase">${D.PHASES.map(p => `<option value="${p.id}"${a.phase === p.id ? ' selected' : ''}>${p.name}</option>`).join('')}</select></label>
    <label class="f">REWARD<select class="in" id="add-tier" data-in="add" data-f="tier">${Object.entries(D.TIERS).map(([k, t]) => `<option value="${k}"${a.tier === k ? ' selected' : ''}>${t.xp} XP</option>`).join('')}</select></label></div>
    <button class="switch" role="switch" aria-checked="${a.repeat}" id="add-repeat" data-act="add-repeat"><span class="tog"></span>Repeat every day</button>
    <div class="btns"><button class="btn good" data-act="add-save">ADD</button><button class="btn" data-act="add-close">CANCEL</button></div></div>`;
}
function learnHtml() {
  const day = E.today(), h = H();
  return `<div class="section" id="learn-queue" tabindex="-1"><h2>${img('scroll', 24)}LEARN QUEUE<span class="end">${E.counts().learn}/4</span></h2>
    <div class="panel well" style="padding:6px 14px"><button class="switch" role="switch" aria-checked="${S().living}" id="lrm-all" data-act="living"><span class="tog"></span><span class="grow"><span class="head" style="font-size:13px">LIVING ROOM MODE</span><br><span class="small muted">PC closed: +${D.REWARD.living.xp} XP, +${D.REWARD.living.dmg} DMG a class</span></span>${img('potion', 32)}</button>
    <div class="row small" style="padding-bottom:9px"><span class="disc" role="img" aria-label="Discipline ${h.disc} of 3">${[0, 1, 2].map(i => `<i class="${i < h.disc ? 'on' : ''}"></i>`).join('')}</span><span class="muted">Fill 3: +${D.REWARD.discipline.hp} HP, +${D.REWARD.discipline.gold} gold</span></div></div>
    ${D.CLASSES.map(c => {
      const l = day.learn[c.id], locked = l.done && l.award && l.award.banked, code = esc(S().schedule.labels[c.id]);
      return `<div class="panel chip ${l.done ? 'done' : ''}" style="--c:${c.color}"><div class="top">${img(c.icon, 32)}<div class="grow"><div class="code">${code}</div><div class="small muted">${l.done ? `<span class="cyan">+${l.award ? l.award.xp : 0} XP</span>${locked ? ' banked' : ''}` : E.scheduled(c.id) ? `${esc(c.name)}, +${xpOf(D.REWARD.learn.xp + (l.living ? D.REWARD.living.xp : 0))} XP` : 'Not scheduled: bonus'}</div></div>
        <button class="lrm" id="lrm-${c.id}" data-act="living" data-v="${c.id}" aria-pressed="${l.living}" aria-label="Living Room Mode for ${code}">${img('potion', 24)}</button>
        <button class="check" id="chk-${c.id}" data-act="learn" data-v="${c.id}" aria-pressed="${l.done}" aria-label="${code} done"><i></i></button></div>
      <div class="fields"><input class="in" id="tp-${c.id}" data-in="topic" data-v="${c.id}" maxlength="160" value="${esc(l.topic)}" placeholder="Topic: ${esc(c.hint.replace('e.g. ', ''))}" aria-label="${code} topic" enterkeyhint="done">
      <input class="in" id="nt-${c.id}" data-in="note" data-v="${c.id}" maxlength="280" value="${esc(l.note)}" placeholder="What clicked?" aria-label="What clicked in ${code}" enterkeyhint="done"></div></div>`;
    }).join('')}</div>`;
}
const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function timerHtml() {
  const t = S().timer;
  let b;
  if (!t) b = `<div class="seg">${[25, 45, 'custom'].map(m => `<button class="btn ${UI.mins === m ? 'on' : ''}" data-act="t-len" data-v="${m}" aria-pressed="${UI.mins === m}">${m === 'custom' ? 'CUSTOM' : m + ' MIN'}</button>`).join('')}</div>
    ${UI.mins === 'custom' ? `<label class="f">MINUTES (10 TO 180)<input class="in" id="t-custom" data-in="custom" type="number" inputmode="numeric" min="10" max="180" value="${esc(UI.custom)}"></label>` : ''}
    <button class="btn primary block" data-act="t-start">START SPRINT</button>`;
  else { const l = E.timerLeft(); b = `<div class="timer"><span id="t-glass">${img('hourglass', 48)}</span><div class="grow"><div class="clock" id="t-clock" role="timer">${mmss(l)}</div></div></div><div class="meter"><i id="t-bar" style="width:calc((100% - 6px)*${(1 - l / t.total).toFixed(3)})"></i></div>
    <div class="btns"><button class="btn" data-act="t-pause">${t.running ? 'PAUSE' : 'RESUME'}</button><button class="btn danger" data-act="t-drop">ABANDON</button></div>`; }
  return `<div class="section" id="focus-sprint" tabindex="-1"><h2>${img('hourglass', 24)}FOCUS SPRINT<span class="end">${E.today().sprints ? `${E.today().sprints} TODAY` : `+${xpOf(D.REWARD.sprint.xp)} XP`}</span></h2><div class="panel form">${b}</div></div>`;
}
/* ---------- campfire fuel ---------- */
function gateTags(g) {
  const tag = (on, text) => `<span class="gate-tag ${on ? 'on' : ''}">${text}</span>`;
  if (g.mode === 'holiday') return tag(true, 'OPTIONAL');
  return g.reqs.map(r => tag(r.ok, r.tag)).join('') + (g.cursed ? tag(g.quests >= g.needQuests, `${Math.min(g.quests, g.needQuests)}/${g.needQuests} QUESTS`) : '');
}
const byQuests = g => ['weekend', 'rest'].includes(g.mode);
function fuelBar(g) {
  const have = byQuests(g) ? g.quests : g.fuel.total, want = byQuests(g) ? g.needQuests : g.target;
  const label = g.mode === 'holiday' ? 'REST SHRINE' : `<b>${have}</b> / ${want} ${byQuests(g) ? 'QUESTS' : 'FUEL'}`;
  const part = g.mode === 'holiday' ? +g.ok : want ? Math.min(1, have / want) : 1;
  return `<button class="fuel ${g.ok ? 'full' : ''}" id="btn-fuel" data-act="fuel" aria-haspopup="dialog"><span class="fuel-n">${label}</span>${gateTags(g)}<span class="fuel-q" aria-hidden="true">HOW?</span><span class="vh">Show what earns fuel</span>
    <i class="meter"><i style="width:calc((100% - 6px)*${part.toFixed(3)})"></i></i></button>`;
}
/* next is what one more of it adds right now. meets lists the requirements it also covers. */
function fuelRows(g) {
  const F = D.FUEL, p = g.fuel.parts, day = E.today(), T = D.TIERS;
  const left = day.quests.filter(q => !q.done && !q.deferred), worth = q => q.shrunk ? F.shrunk : F.quest[q.tier];
  const open = left.filter(q => !q.trial).map(worth), trial = left.find(E.isPhysical), lock = day.quests.find(q => q.trial?.family === 'focus'), lockHas = lock?.done ? worth(lock) : 0;
  const once = key => p[key] ? 0 : F[key], capped = key => p[key] < F[key + 'Cap'] ? F[key] : 0;
  const unmet = g.reqs.filter(r => !r.ok).map(r => r.id), move = ['move'];
  return [
    { name: 'Finished workout', pays: `+${F.workout}`, have: p.workout, next: once('workout'), meets: move },
    { name: 'Run', pays: `+${F.run}`, have: p.run, next: once('run'), meets: move },
    { name: 'Climb', pays: `+${F.climb}`, have: p.climb, next: once('climb'), meets: move },
    { name: `Sport, ${F.sportMinutes}+ min`, pays: `+${F.sport}`, have: p.sport, next: once('sport') },
    { name: 'Class learned', pays: `+${F.learn} each`, have: p.learn, next: D.CLASSES.some(c => !day.learn[c.id].done) ? F.learn : 0, meets: ['study'] },
    { name: 'Living Room Mode', pays: `+${F.living} on top of a class, ${F.livingCap} max a day`, have: p.living, next: 0 },
    { name: 'Daily trial', pays: `+${F.trial}, shrunk = ${D.TRIAL_RULES.shrunkFuel}. A shield covers it in full`, have: p.trial, next: trial ? trial.shrunk ? D.TRIAL_RULES.shrunkFuel : F.trial : 0, meets: ['trial'] },
    { name: 'Focus lock', pays: `+${F.quest.M}, and it counts as study`, have: lockHas, next: lock && !lock.done ? worth(lock) : 0, meets: ['study'] },
    { name: 'Quests', pays: `${['S', 'M', 'L'].map(t => `${T[t].xp} XP = ${F.quest[t]}`).join(', ')}. Shrunk = ${F.shrunk}`, have: p.quests - lockHas, next: Math.max(0, ...open), quest: true },
    { name: 'Focus sprint', pays: `+${F.sprint}, ${F.sprintCap} max a day. ${F.deepMinutes}+ min counts as study`, have: p.sprint, next: capped('sprint'), meets: ['study'] },
    { name: `Stretch bonus or ${F.coreMinutes} min Core`, pays: `+${F.mobility}, ${F.mobilityCap} max a day`, have: p.mobility, next: capped('mobility') },
    { name: 'Warmup run', pays: `+${F.warmup}, ${F.warmupCap} max a day`, have: p.warmup, next: capped('warmup') }
  ].map(r => ({ ...r, lights: !g.ok && (r.next > 0 || unmet.some(id => r.meets?.includes(id))) && g.fuel.total + r.next >= g.target && unmet.every(id => r.meets?.includes(id)) && g.quests + (r.quest ? 1 : 0) >= g.needQuests }));
}
function fuelModal() {
  const li = (name, sub, value, cls = '') => `<li class="${cls}"><span>${name}<br><span class="small muted">${sub}</span></span><b class="${value ? 'gold' : 'muted'}">${value}</b></li>`;
  openModal({ title: 'CAMPFIRE FUEL', icon: 'camp', color: '#b05a1a', backdrop: true, render: () => {
    const g = E.gate(), state = `<p class="${g.ok ? 'green' : 'amber'}">${g.ok ? E.today().saved ? 'The fire is already lit.' : 'Enough. You can light it now.' : esc(g.msg)}</p>`;
    if (g.mode === 'holiday') return `${state}<p>It is a holiday. Nothing is lost if you skip it. ${g.cursed ? 'To break the curse today, do one class or any movement, plus 2 quests. Shrunk counts.' : 'If you want the save anyway, 2 quests, one shrunk quest, a class or any movement will do.'}</p>`;
    const needs = g.reqs.map(r => li(r.tag, esc(r.what[0].toUpperCase() + r.what.slice(1)) + '.', r.ok ? 'DONE' : 'OPEN')).join('');
    if (byQuests(g)) return `${state}<ul class="rows">${li('Daily quests', `Any ${g.needQuests} today. Shrunk counts.`, `${g.quests}/${g.needQuests}`)}${needs}</ul>
      ${g.mode === 'weekend' ? '<p class="small muted">Worn out? Turn on Weekend Rest Mode in Next Up. Movement and the trial both step aside for something gentle.</p>' : '<p class="small muted">One stretch, any light activity, or the rest check-in in Next Up.</p>'}`;
    const rows = fuelRows(g);
    return `${state}<h3>MUST HAVE TODAY</h3><ul class="rows">${needs}</ul><h3>${Math.min(g.target, g.fuel.total)} / ${g.target} FUEL</h3><p class="small muted">Small quests alone never light it. Each kind of movement pays once a day. No room for the workout or the trial? A Defer Shield covers either one.${g.cursed ? ` Cursed days also need ${g.needQuests} quests.` : ''}</p>
      <ul class="rows fuel-rows">${rows.map(r => `<li class="${r.have ? 'has' : ''}"><span>${r.name}${r.lights ? ' <span class="lights">LIGHTS IT</span>' : ''} <span class="small muted">${r.pays}</span></span><b class="${r.have ? 'gold' : 'muted'}">${r.have || '-'}</b></li>`).join('')}</ul>`;
  } });
}
/* The full sentence lives in the HOW? sheet. The button only has room for the headlines. */
function gateShort(g) {
  if (g.mode === 'holiday') return esc(g.msg);
  const need = g.reqs.filter(r => !r.ok).map(r => r.tag), quests = Math.max(0, g.needQuests - g.quests);
  if (!byQuests(g) && g.fuel.total < g.target) need.push(`${g.target - g.fuel.total} FUEL`);
  if (quests) need.push(`${quests} QUEST${quests === 1 ? '' : 'S'}`);
  return 'NEEDS ' + need.join(' + ');
}
function saveHtml() {
  const day = E.today(), h = H(), g = E.gate(), p = E.previewSave();
  let label, sub, cls = '';
  if (!day.saved) { label = 'LIGHT CAMPFIRE<small>'; sub = g.ok ? `SAVE DAY: ${h.loose} XP x ${fmtX(p.mult)}` : gateShort(g); cls = g.ok ? 'ready' : ''; }
  else if (h.loose) { label = 'STOKE THE FIRE<small>'; sub = `BANK ${h.loose} MORE XP`; cls = 'ready'; }
  else { label = 'DAY SAVED<small>'; sub = 'You can stop here. See the recap.'; }
  return `<div class="savebar">${day.saved ? '' : fuelBar(g)}<button class="btn block fire ${day.saved && !h.loose ? 'good' : 'primary'} ${cls}" id="btn-save" data-act="save"${!day.saved && !g.ok ? ' aria-disabled="true"' : ''}>${img('camp', 32)}<span>${label}${sub}</small></span></button></div>`;
}
const clockLabel = E.clockLabel;
function rhythmLinks(action) {
  if (action === 'run') return '<button class="btn rhythm-link" data-act="rhythm-run">LOG RUN</button>';
  if (action === 'sprint') return '<div class="seg"><button class="btn rhythm-link" data-act="rhythm-focus" data-v="learn-queue">LEARN</button><button class="btn rhythm-link" data-act="rhythm-focus" data-v="focus-sprint">SPRINT</button></div>';
  if (action === 'bingo') return '<button class="btn rhythm-link" data-act="tab" data-v="bingo">OPEN BINGO</button>';
  return '';
}
function weekendHtml({ time, targets, resting, anchor, current }, expanded) {
  const morning = time < 780;
  const target = (expanded || morning) && targets.length ? `<button class="rhythm-target" data-act="tab" data-v="bingo">
    <span class="head">WEEKEND BINGO TARGET</span>${targets.map(i => esc(S().bingo.tiles[i].short)).join(' · ')} →</button>` : '';
  const nudge = anchor ? 'ANCHOR HIT · Free time unlocked.' : morning && !resting ? 'Move first, PC after. It feels better in that order.' : '';
  return `<div class="rhythm">
    ${nudge ? `<span class="${anchor ? 'cyan' : 'amber'}">${nudge}</span>` : ''}${target}
    ${expanded ? '' : rhythmLinks(current?.action)}
    <button class="switch" data-act="weekend-rest" role="switch" aria-checked="${resting}"><span class="tog"></span><span class="grow">Weekend Rest Mode${!resting && E.restCostsShield() ? '<br><span class="small muted">Second rest day this weekend: costs 1 Defer Shield</span>' : ''}</span></button>
    ${resting ? `<span class="cyan">Today only. Skipping costs nothing. To save anyway: your quests plus one gentle thing. One rest day a weekend is free.</span>
      ${E.today().saved || E.today().weekendRest.checkIn ? '' : '<button class="btn rhythm-link" data-act="rest-checkin">REST CHECK-IN</button>'}` : ''}</div>`;
}
function compassHtml() {
  const compass = E.compass(), { route, current, next, time, nudge, weekend } = compass, focus = current || next;
  const expanded = S().settings.compassExpanded;
  const countdown = current?.cid ? `${current.zoom ? 'Zoom' : 'Class'} ends in ${current.end - time}m` :
    next ? `${next.title} in ${next.start - time}m` : '';
  UI.compassMinute = time;
  const item = m => `<li class="${m === current ? 'here' : ''}">
    <span class="route-time">${clockLabel(m.start)}${m.end === 1680 ? '+' : ' – ' + clockLabel(m.end)}</span>
    <strong>${esc(m.title)}</strong><p>${esc(m.note)}</p>${rhythmLinks(m.action)}</li>`;
  const timeline = [];
  for (const m of route) {
    if (m === focus && !current) timeline.push(`<li class="marker">NOW · ${clockLabel(time)}</li>`);
    timeline.push(item(m));
    if (m === current) timeline.push(`<li class="marker">NOW · ${clockLabel(time)}</li>`);
  }
  return `<button class="compass-head" data-act="compass" aria-expanded="${expanded}">
    <span class="row"><span class="head cyan">NEXT UP</span><span class="grow small">${esc(countdown)}</span>${expanded ? '−' : '+'}</span>
    <span>${esc(focus.title)} · ${esc(focus.note)}</span>
    ${nudge ? '<span class="escape-room">ZOOM OVER. Pack the bag and get out of the bedroom before Steam gets ideas.</span>' : ''}
    </button>${weekend ? weekendHtml(compass, expanded) : ''}${expanded ? `<ol class="route">${timeline.join('')}</ol><p class="muted small">Just suggestions. Ignore me whenever.</p>` : ''}`;
}
RENDER.camp = () => {
  const daily = E.today().quests.filter(q => !q.trial), now = phaseNow(), w = E.weekOf();
  return `<div class="desktop-group camp-side"><div class="desktop-group camp-scroll"><div class="camp-top"><div class="scene ${H().cursed ? 'cursed-sky' : ''}" id="scene-slot">
    <div class="scene-head"><span>${nice(S().lastDay)}</span><button data-act="teleport" aria-label="Floor Teleport, floor ${S().tower.floor}">FLR ${S().tower.floor}</button>
    <span class="amber">${w === 0 ? 'TRAINING CAMP' : w === 11 ? 'FINALS' : w === 12 ? 'OFF-SEASON' : 'WEEK ' + w}</span></div></div>${bossHtml()}</div>${pillsHtml()}</div>
    <div id="compass" class="panel">${compassHtml()}</div>${saveHtml()}</div><div class="desktop-group camp-tasks">${alertsHtml()}
    <button class="btn block" data-act="activity">+ LOG ACTIVITY</button>
    ${trialsHtml()}
    <div class="section"><h2>${img('star', 24)}DAILY QUESTS<span class="end">${daily.filter(q => q.done).length}/${daily.length}</span></h2>
    ${D.PHASES.map(p => {
      const qs = daily.filter(q => q.phase === p.id), shut = UI.shut[p.id];
      return `<div class="phase"><button class="phase-h ${p.id === now ? 'now' : ''}" id="ph-${p.id}" data-act="phase" data-v="${p.id}" aria-expanded="${!shut}">${img(p.icon, 20)}${p.name}${p.id === now ? ' (NOW)' : ''}<span class="n">${qs.filter(q => q.done).length}/${qs.length} ${shut ? '+' : '-'}</span></button>${shut ? '' : qs.map(questHtml).join('') || '<p class="muted">Nothing here today. Enjoy that.</p>'}</div>`;
    }).join('')}${addHtml()}</div>${learnHtml()}${timerHtml()}</div>`;
};

/* ---------- TRAIN ---------- */
const trainWeek = () => UI.week || Math.max(1, Math.min(10, E.weekOf()));
const setLabel = (e, v) => v === 'neg' ? 'NEG' : v === 'max' ? 'MAX' : e === 'plank' ? v + 's' : v;
function restHtml(home) {
  if (UI.rest) return `<div class="panel rest-on form"><div class="timer"><span id="r-glass">${img('hourglass', 48)}</span><div class="grow"><h3 class="amber">${UI.rest.hold ? 'HOLD' : 'REST'}</h3><div class="clock" id="r-clock" role="timer">${mmss(restLeft())}</div></div><button class="btn" data-act="r-stop">SKIP</button></div><div class="meter"><i id="r-bar" style="width:0"></i></div></div>`;
  return `<div class="panel form"><h3>REST TIMER</h3><div class="seg">${(home ? [60, 75, 90] : [120, 150, 180]).map(s => `<button class="btn" data-act="r-start" data-v="${s}">${s} SEC</button>`).join('')}</div></div>`;
}
const nextBadge = s => S().nextGym === s.id ? '<span class="up-next">UP NEXT</span>' : '';
function lastSplit(s) {
  const last = S().workoutLog.filter(w => s.id === 'H' ? /-[HABC]$/.test(w.k) : w.k.endsWith('-' + s.id)).at(-1);
  if (!last) return 'Not done yet';
  const days = E.diffDays(last.d, S().lastDay);
  return 'Last done: ' + (days <= 0 ? 'today' : plural(days, 'day') + ' ago');
}
function liftCue(e, rows, units, legacy) {
  if (e === 'drop' && rows.length === 1) return '1 all-out round';
  const volume = units === 'sec' ? `${rows.length} timed holds` : `${rows.length} x ${rows[0]}`;
  if (legacy) return volume;
  const rir = { squat: '1–2', raise: '0', curl: '0', extension: '0', drop: '0' };
  return `${volume} · ${rir[e] || '0–1'} RIR`;
}
function selectedLift(e, x) {
  const ex = D.EXERCISES[e], name = x.swaps[e];
  if (!name || name === ex.name) return ex;
  const swap = ex.swaps.find(m => m.name === name);
  if (swap) return { ...swap, name: swap.display || swap.name };
  return { name, muscles: ex.muscles, cue: `Custom lift. Tags show the goal of this slot: ${ex.muscles[0].toLowerCase()}.` };
}
function musclePills(muscles) {
  return `<span class="muscles">${muscles.map(m => `<span data-muscle="${m}">${m}</span>`).join('')}</span>`;
}
function muscleGuide(lifts) {
  const groups = new Map();
  for (const lift of lifts) for (const muscle of lift.muscles) {
    if (!groups.has(muscle)) groups.set(muscle, []);
    groups.get(muscle).push(esc(lift.name));
  }
  return `<details class="muscle-guide"${$('.muscle-guide')?.open ? ' open' : ''}><summary>Muscle Guide</summary>
    <p class="small muted">Solid = main muscle. Muted = assisting muscle. Lats are the broad muscles along your back.</p>
    ${[...groups].map(([m, names]) => `<p>${musclePills([m])} ${names.join(' · ')}</p>`).join('')}</details>`;
}
function stretchHtml(w, s) {
  const { key, routine, checked, paid, mine, locked } = E.stretchState(w, s);
  const count = checked.filter(Boolean).length, finished = E.session(w, s).done;
  if (finished && finished !== S().lastDay) return '';
  let status = 'Once per day after finishing this session';
  if (mine) status = locked ? 'Bonus banked' : 'Bonus earned · uncheck to undo';
  else if (paid) status = 'Daily bonus already earned';
  else if (count === checked.length) status = finished ? 'Recheck a stretch to claim the bonus' : 'Ready · finish this session to earn the bonus';
  const open = $('.mobility')?.open || UI.rest?.hold?.startsWith(key + '-');
  const bonus = D.REWARD.stretch;
  return `<details class="mobility well"${open ? ' open' : ''}><summary>STRETCH &amp; MOBILITY (OPTIONAL BONUS)
    <span>${count}/${checked.length} · ~${routine.minutes} MIN · +${xpOf(bonus.xp)} XP / +${bonus.dmg} DMG / +${bonus.gold} G</span></summary>
    <p class="cyan">${esc(routine.focus)}</p><p class="small">${status}</p>
    <p class="small muted">Stay comfortable. For two sides, start the timer again after switching sides.</p>
    ${routine.moves.map((m, i) => {
      const id = `${key}-${i}`, running = UI.rest?.hold === id;
      const duration = m.reps ? `${m.reps} slow reps` : `${m.seconds}s${m.perSide ? ' / side' : ''}`;
      return `<div class="hold"><div class="row"><h3 class="grow">${esc(m.name)}</h3>
        <button class="check" data-act="stretch" data-s="${s}" data-i="${i}" aria-label="${esc(m.name)} complete" aria-pressed="${checked[i]}"${locked ? ' disabled' : ''}><i></i></button></div>
        <p class="small">${esc(m.cue)}</p><div class="row"><span class="grow amber">${duration}</span>
        ${running ? `<button class="btn" data-act="r-stop">STOP <span id="hold-clock">${mmss(restLeft())}</span></button>` :
          `<button class="btn" data-act="r-start" data-hold="${id}" data-v="${m.seconds}">START HOLD · ${m.seconds}s</button>`}</div></div>`;
    }).join('')}</details>`;
}
const moves = new Map(Object.values(D.EXERCISES).flatMap(ex => [ex, ...ex.swaps]).map(m => [m.name, m]));
function weightTag(name, machine = false) {
  const gear = moves.get(name)?.gear;
  if (machine) return 'stack weight';
  if (gear === 'BAND') return 'band resistance';
  if (gear === 'DB' || /\b(DB|dumbbell)\b/i.test(name)) return 'per hand';
  if (gear === 'BAR' || gear === 'WEIGHT' || /barbell|hammer strength|hack squat|leg press/i.test(name)) return 'total bar/plate';
  if (/^Assisted/.test(name)) return 'assistance stack';
  if (gear?.startsWith('BW') || /dips?|pull-ups?|push-ups?|chin-ups?|plank/i.test(name)) return 'added lb / BW';
  return 'stack weight';
}
const rounded = n => +n.toFixed(1);
const signed = n => (rounded(n) > 0 ? '+' : '') + rounded(n);
function setDelta(first, last, timed) {
  if (last.lb !== first.lb && (last.lb || first.lb)) return `${signed((last.lb || 0) - (first.lb || 0))} lb`;
  return `${signed(last.reps - first.reps)} ${timed ? 'sec' : 'reps'}`;
}
function liftImprovement(x, e, prev) {
  const old = E.bestSet((x.done ? prev?.previous : prev?.last) || []), now = E.bestSet(x.actual[e]);
  if (!old || !now) return '';
  const name = x.swaps[e] || D.EXERCISES[e].name;
  const change = setDelta(old, now, /plank/i.test(name));
  return change.startsWith('+') && !/^Assisted/.test(name) ? 'NEW BEST! ' + change : '';
}
const odLive = x => x.od?.d === S().lastDay && (!x.done || x.done === S().lastDay) ? x.od : null;
function overdriveAlert(x) {
  const od = odLive(x); if (!od) return '';
  const mod = D.OVERDRIVE.mods[od.mod];
  return `<div class="system od-alert" role="note">${img('skull', 32)}<div class="grow"><h3>SYSTEM ALERT: OVERDRIVE</h3><p><b>${esc(selectedLift(od.e, x).name)}</b> got hit. ${mod.name}.</p><p class="small">${mod.note} Clearing it pays +${xpOf(D.REWARD.overdrive.xp)} XP. Skipping it costs nothing.</p></div></div>`;
}
function recoveryCard(x, w, id) {
  const od = odLive(x); if (!od) return '';
  const group = E.groupOf(x.swaps[od.e] || D.EXERCISES[od.e].name, od.e), check = E.today().recovery[`W${w}-${id}`]?.check;
  const moves = D.RECOVERY[group] || D.RECOVERY.core, ticked = x.sets[od.e].some(Boolean);
  const pick = (v, text) => `<button class="btn ${check === v ? 'on' : ''}" id="recovery-${v}" data-act="recovery" data-s="${id}" data-v="${v}" aria-pressed="${check === v}"${ticked ? '' : ' aria-disabled="true"'}>${text}</button>`;
  return `<details class="recovery well"${$('.recovery')?.open ? ' open' : ''}><summary>POST-OVERDRIVE RECOVERY <span>${check === 'pain' ? 'DIALED BACK' : check ? 'READY' : '2 MIN'}</span></summary>
    <ul class="rows">${moves.map(([name, time]) => `<li><span>${esc(name)}</span><b class="cyan">${time}</b></li>`).join('')}</ul><p class="small">${D.RECOVERY.fuel}</p>
    <h3>HOW DOES IT FEEL?</h3><div class="checkin">${pick('ready', 'Normal soreness — ready')}${pick('pain', 'Sharp joint pain — dial back')}</div>
    <p class="small muted">${check === 'pain' ? `Noted. That area gets ${D.TRIAL_RULES.painDays} days off from trials and Overdrives, and its tier steps back one. If it still hurts next week, get it looked at.` : check ? 'Good. Progression stays on.' : ticked ? 'Be honest. Sharp pain is not something to push through.' : 'Check in after your first set of it.'}</p></details>`;
}
function splitCard(s, w) {
  const p = D.PLAN[w - 1], history = E.liftHistory();
  const legacy = ['A', 'B', 'C'].filter(k => Object.values(S().sessions[`W${w}-${k}`]?.sets || {}).some(a => a.some(Boolean)));
  const id = s.id === 'H' && legacy.includes(UI.legacy) ? UI.legacy : s.id;
  const x = E.session(w, id), ready = E.sessionReady(w, id);
  const texts = { push: `${p.pushText} / goal 30`, pull: `${p.pullText} / goal 10 strict`, ohp: `15 lb, 3 x ${p.ohp[0]}`, plank: p.plank + ' seconds' };
  const gym = s.id !== 'H';
  const order = E.exerciseOrder(id, x), lifts = order.map(e => selectedLift(e, x)), od = odLive(x);
  const pay = D.REWARD.workout, extra = od?.ok && !x.done ? D.REWARD.overdrive : { xp: 0, dmg: 0, gold: 0 };
  return `${overdriveAlert(x)}<article class="panel form"><div class="row">${img(x.done ? 'trophy' : 'dumbbell', 32)}<div class="grow"><h3 class="${x.done ? 'green' : 'amber'}">${s.name} ${nextBadge(s)}</h3><p>${s.focus} / ${gym ? x.legacy ? '40-50' : '35–40' : '20'} min</p>
    <p class="muted small">${lastSplit(s)}</p></div></div>
    ${muscleGuide(lifts)}
    ${x.legacy ? '<p class="amber small">v1.1 session / original sets preserved. The next session uses two hard sets.</p>' : gym ? `<details class="warmup well"><summary>2 HARD SETS · 0–1 RIR</summary>
    <p>Warm-up tip: 1–2 light ramp sets, rest 2–3 min between hard sets. RIR = reps in reserve. Follow each lift's target.</p></details>` : ''}
    <p class="fit cyan">FIT: ${s.note}</p>
    ${s.id === 'H' && legacy.length ? `<div class="seg">${['H', ...legacy].map(k => `<button class="btn ${id === k ? 'on' : ''}" data-act="legacy" data-v="${k}">${k === 'H' ? 'HOME' : 'OLD ' + k}</button>`).join('')}</div>` : ''}
    <button class="btn" data-act="activity" data-v="warmup">+ Warmup/Cooldown Run</button>
    <p class="small muted">LOG WT opens your sets. Gray numbers are from last session. Finish the session to chart your entries.</p>
    ${order.map((e, index) => {
      const ex = D.EXERCISES[e], { name, cue, muscles } = lifts[index], prev = history.get(x.swaps[e] || ex.name), rows = E.targets(w, e, x);
      const all = x.sets[e].every(Boolean), open = UI.exercise === e, attrs = `data-s="${id}" data-e="${e}"`;
      const units = /plank/i.test(name) ? 'sec' : 'reps';
      const optional = !x.legacy && s.optional === e;
      const lead = gym && !x.legacy && (e === 'push' || e === 'pull');
      const hint = e === 'drop' && rows.length === 1 ? 'No rest: Close-grip or diamond → regular → hands-elevated push-ups. Log total reps.' :
        e === 'extension' ? 'Optional: drop the weight on the last set.' : '';
      const hit = od?.e === e, mod = hit && D.OVERDRIVE.mods[od.mod];
      const plan = hit && ['reps', 'set', 'backoff'].includes(od.mod) && rows.length > 1 ? rows.map(r => setLabel(e, r)).join(' / ') : texts[e] || liftCue(e, rows, units, x.legacy);
      return `<div class="ex well ${hit ? 'hit' : ''}">${hit ? `<span class="od-tag">OVERDRIVE / ${mod.name}</span>` : ''}${optional ? `<span class="optional">OPTIONAL / ${e === 'face' ? 'SHOULDER HEALTH' : 'FINISHER'}</span>` : lead ? '<span class="optional">FRESH LEAD-IN</span>' : ''}<div class="row">
        <button class="lift-name grow" data-act="expand" ${attrs} aria-expanded="${open}"><span class="head">${open ? '-' : '+'} ${esc(name)}</span><br>${plan} <span class="cyan">${x.sets[e].filter(Boolean).length}/${rows.length}</span></button>
        <button class="help" id="guide-${id}-${e}" data-act="guide" ${attrs} aria-haspopup="dialog" aria-label="How to do ${esc(name)}">?</button>
        <button class="check" data-act="ex" ${attrs} aria-pressed="${all}" aria-label="${esc(name)} complete"${x.done ? ' disabled' : ''}><i></i></button></div>
        ${musclePills(muscles)}<p class="lift-cue">${esc(cue)}</p>
        ${hint ? `<p class="small muted">${hint}</p>` : ''}${hit ? `<p class="small amber">${mod.note}</p>` : ''}
        <div class="row"><button class="btn primary grow" data-act="expand" ${attrs} aria-expanded="${open}">${x.done ? 'VIEW SETS' : 'LOG WT'} ${open ? '−' : '+'}</button>
        ${x.done ? '' : `<button class="btn" data-act="swap" ${attrs}>SWAP</button>`}</div>
        ${open ? `<p class="small">Set / lb <span class="cyan">(${weightTag(x.swaps[e] || ex.name)})</span> × ${units}${prev?.max ? ` / best ${prev.max} lb e1RM` : ''}</p>
          <span class="lift-best small green" aria-live="polite">${liftImprovement(x, e, prev)}</span>${rows.map((r, i) => {
          const field = (k, ghost) => `<input class="in" id="actual-${id}-${e}-${i}-${k}" data-in="actual" ${attrs} data-i="${i}" data-f="${k}" aria-label="Set ${i + 1} ${k === 'lb' ? k : units}" type="number" inputmode="${k === 'lb' ? 'decimal' : 'numeric'}" min="${k === 'lb' ? 0 : 1}" max="${k === 'lb' ? 5000 : 9999}" step="${k === 'lb' ? 'any' : 1}" value="${x.actual[e][i][k] ?? ''}" placeholder="${prev?.last[i]?.[k] ?? ghost}" ${x.done ? 'disabled' : ''}>`;
          return `<div class="set-row"><span>${i + 1}</span>${field('lb', e === 'ohp' && name === ex.name ? 15 : 'lb')} x ${field('reps', ex.target ? units : setLabel(e, r))}<button class="check" data-act="set" ${attrs} data-i="${i}" aria-pressed="${x.sets[e][i]}" aria-label="Set ${i + 1} complete"${x.done ? ' disabled' : ''}><i></i></button></div>`;
        }).join('')}` : ''}${hit ? `<button class="btn block od-clear ${od.ok ? 'on' : all && !x.done ? 'primary' : ''}" id="od-clear" data-act="overdrive" data-s="${id}" aria-pressed="${od.ok}"${x.done || !all ? ' aria-disabled="true"' : ''}>${od.ok ? 'OVERDRIVE CLEARED' : x.done ? 'OVERDRIVE SKIPPED' : all ? 'I CLEARED THE OVERDRIVE' : 'FINISH ITS SETS TO CLEAR'}</button>` : ''}</div>${hit ? recoveryCard(x, w, id) : ''}`;
    }).join('')}
    ${stretchHtml(w, id)}
    ${x.done ? `<button class="btn block" data-act="repeat" data-s="${id}">${x.done === S().lastDay ? 'DONE TODAY' : 'RUN IT AGAIN'}</button>` : `<button class="btn block big ${ready ? 'primary' : ''}" data-act="finish" data-s="${id}" aria-disabled="${!ready}">FINISH SESSION</button><p class="small amber">Guaranteed CRIT / +${xpOf(pay.xp) + (extra.xp && xpOf(extra.xp))} XP / ${pay.dmg + extra.dmg} DMG / ${pay.gold + extra.gold} G</p>`}</article>`;
}
function guideModal(s, e) {
  const x = E.session(trainWeek(), s), ex = D.EXERCISES[e], lift = selectedLift(e, x);
  const guide = D.guideFor(x.swaps[e] || ex.name), [main, ...assist] = lift.muscles, custom = guide === D.CUSTOM_GUIDE;
  const slot = (n, name, body) => `<section class="slot"><h3><i>${n}</i>${name}</h3>${body}</section>`, list = a => `<ul>${a.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const m = openModal({ title: lift.name, icon: 'dumbbell', backdrop: true, render: () => `
    ${custom ? '<p class="amber small">Custom swap. I don\'t know this one, so these are general tips. Muscles are the goal of the slot it replaced.</p>' : ''}
    ${slot(1, 'SETUP', list(guide.setup))}${slot(2, 'EXECUTION CUES', list(guide.cues))}
    ${slot(3, 'TARGET MUSCLES', `<div class="row wrap"><span class="small">Main</span>${musclePills([main])}</div>${assist.length ? `<div class="row wrap assist"><span class="small">Also</span>${musclePills(assist)}</div>` : ''}`)}
    ${slot(4, 'GROWTH TIP', `<p>${esc(guide.growth)}</p>`)}` });
  m.el.classList.add('guide'); $('.sheet', m.el).classList.add('system');
}
function swapModal(s, e) {
  const ex = D.EXERCISES[e], x = E.session(trainWeek(), s);
  const m = openModal({ title: 'SWAP LIFT', icon: 'dumbbell', render: () => `<p>${esc(selectedLift(e, x).name)} / Swapping clears the sets you logged for it today.</p>
    ${[ex, ...ex.swaps].map(option => `<button class="btn swap-option" data-act="pick-swap" data-v="${esc(option.name)}" aria-pressed="${(x.swaps[e] || ex.name) === option.name}">
      <span>${esc(option.display || option.name)}</span>
      <span class="row wrap"><span class="cyan">${esc(option.shift || 'Original: ' + ex.muscles[0])}</span>
      <span class="gear">${option.difficulty} · ${option.gear}</span></span>
      <span class="why">${esc(option.reason || ex.cue)}</span></button>`).join('')}
    <label class="f">CUSTOM EXERCISE<input class="in" id="swap-name" maxlength="60"></label><button class="btn good" data-act="pick-swap">USE CUSTOM</button>` });
  m.pick = name => { if (!E.swap(trainWeek(), s, e, name)) return nope($('#swap-name'), 'Enter a lift name.'); m.close(); render(); };
}
const coreButton = '<button class="btn block" data-act="quick-core">CORE &amp; STRETCH (15 MIN)</button>';
const activityButtons = () => `<div class="seg">${[['run', 'RUN'], ['climb', 'CLIMB'], ['sport', 'WILDCARD']].map(([k, n]) => `<button class="btn" data-act="activity" data-v="${k}">${n}</button>`).join('')}</div>${coreButton}`;
function activityRows() {
  return E.today().activities.slice().reverse().map(a => `<div class="row log well"><div class="grow"><h3>${esc(a.label || a.type)}${a.kind === 'climb' ? ' CLIMB' : ''}</h3>
    ${[a.miles && a.miles + ' mi', a.minutes && a.minutes + ' min', a.grade, a.kind === 'sport' && a.intensity, a.friends && 'with friends', '+' + a.award.xp + ' XP'].filter(Boolean).map(esc).join(' / ')}
    <p class="small muted">${esc(a.note)}</p></div>${!a.award.banked ? `<button class="btn" data-act="undo-activity" data-id="${a.id}">UNDO</button>` : ''}</div>`).join('');
}
function activityModal(kind) {
  if (!kind) return openModal({ title: 'LOG ACTIVITY', icon: 'shoe', render: () => activityButtons() + activityRows() });
  const warm = kind === 'warmup';
  if (warm) kind = 'run';
  const names = D.ACTIVITIES[kind].filter(name => name !== 'Core & Stretch'), run = kind === 'run', climb = kind === 'climb';
  const chips = (id, values, selected) => `<div class="chips" id="${id}">${values.map(v => `<button class="btn ${selected === v ? 'on' : ''}" data-act="choice" data-v="${v}" aria-pressed="${selected === v}">${v}</button>`).join('')}</div>`;
  const toggle = (id, label, on) => `<button id="${id}" class="switch" role="switch" aria-checked="${on}" data-act="toggle"><span class="tog"></span>${label}</button>`;
  const grades = ['V0','V1','V2','V3','V4','V5','V6','V7','V8','V8+','5.7','5.8','5.9','5.10','5.11','5.12','5.13'];
  const m = openModal({ title: run ? 'LOG RUN' : climb ? 'LOG CLIMB' : 'WILDCARD', icon: run ? 'shoe' : climb ? 'chalk' : 'star', render: () => `
    ${!run && !climb ? '<p class="gold">Anything that got you moving goes here.</p>' + coreButton : ''}
    ${chips('activity-type', names, run && !warm ? names[1] : names[0])}
    ${run ? `<label class="f">MILES<input id="miles" class="in" type="number" inputmode="decimal" step="any" min="0.01" max="1000" placeholder="0.0"></label>
      <div class="chips">${[0.5, 1, 3.1, 5, 8].map(n => `<button class="btn" data-act="miles" data-v="${n}">${n}</button>`).join('')}</div>` :
      climb ? `<label class="f">GRADE (OPTIONAL)<select id="grade" class="in"><option value="">Not graded</option>${grades.map(v => `<option>${v}</option>`).join('')}</select></label>` :
      `<label class="f" hidden id="custom-sport">ACTIVITY NAME<input class="in" maxlength="60"></label>${chips('intensity', ['Light', 'Moderate', 'Hard'], 'Moderate')}`}
    ${climb ? '' : `<label class="f">MINUTES ${run ? '(OPTIONAL)' : '(15 MINIMUM, 20+ FOR FUEL)'}<input id="minutes" class="in" inputmode="numeric" type="number" min="${run ? 0 : 15}" max="1440"></label>`}
    ${toggle('friends', 'With friends', false)}${toggle('count-bingo', 'Count toward Bingo', true)}
    <label class="f">NOTE (OPTIONAL)<input id="activity-note" class="in" maxlength="200"></label>
    <p class="small muted">${run ? `2 paid warmups / day. First full run pays ${xpOf(D.REWARD.run.xp)} XP, extras ${xpOf(D.REWARD.extraRun)} XP.` : climb ? `First climb pays ${xpOf(D.REWARD.climb.xp)} XP each day.` : `Up to ${xpOf(D.REWARD.sport.max)} XP each for your first two sports today.`}</p>
    <button class="btn good big" data-act="log-activity">LOG ACTIVITY</button>` });
  const type = () => $('#activity-type .on').dataset.v;
  m.update = () => {
    $('#count-bingo').hidden = !E.bingoLabel({ kind, type: type() });
    if (kind === 'sport') $('#custom-sport').hidden = type() !== 'Custom';
  };
  m.update();
  m.submit = el => {
    const at = centre(el), checked = s => $(s).getAttribute('aria-checked') === 'true';
    const r = E.logActivity({ kind, type: type(), minutes: Number($('#minutes')?.value || 0), miles: Number($('#miles')?.value || 0), grade: $('#grade')?.value,
      label: type() === 'Custom' ? $('#custom-sport input').value.trim() : '', intensity: $('#intensity .on')?.dataset.v,
      friends: checked('#friends'), bingo: checked('#count-bingo'), note: $('#activity-note').value });
    if (!r) return nope(el, run ? 'Enter positive miles and optional whole minutes.' : 'Enter 15-1440 whole minutes and a name for Custom.');
    m.close(); render(); reward(r, at, 'chime', D.activityPraise(E.today().activities.at(-1))); bingoReward(r.bingo, at);
    if (!r.a.xp) toast('Logged in Stats. You already hit the paid limit for today.');
  };
}
function machineModal() {
  const names = [...new Set(S().machineLog.map(m => m.name))];
  openModal({ title: 'LOG OTHER MACHINE', icon: 'dumbbell', render: () => `
    <p>Save one set to Stats → Other. Use the same machine name and stack weight each visit.</p>
    <label class="f">MACHINE<input class="in" id="machine-name" list="machines" data-in="machine" maxlength="60" placeholder="Pec Deck"></label>
    <datalist id="machines">${names.map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
    <div class="two"><label class="f">LB<input class="in" id="machine-lb" type="number" inputmode="decimal" min="0" max="5000" step="any"></label>
    <label class="f">REPS<input class="in" id="machine-reps" type="number" inputmode="numeric" min="1" max="9999"></label></div>
    <button class="btn primary" data-act="save-machine">LOG SET</button>` });
}
RENDER.train = () => {
  const w = trainWeek(), cur = E.weekOf();
  const prs = S().prs.slice(-4).reverse();
  return `<div class="section"><h2>${img('shoe', 24)}LOG ACTIVITY<span class="end">${E.today().combo ? 'COMBO' : 'HYBRID'}</span></h2>${activityButtons()}<button class="btn block" data-act="machine">+ LOG OTHER MACHINE</button>${activityRows()}</div>
    <div class="desktop-group training"><h2>${img('dumbbell', 24)}SRC / HYBRID<span class="end">WEEK ${w}</span></h2>
    <div class="weeks">${D.PLAN.map((_, i) => `<button class="btn ${i + 1 === w ? 'on' : ''}" data-act="week" data-v="${i + 1}" aria-pressed="${i + 1 === w}" aria-label="Week ${i + 1}"><span class="${i + 1 === cur ? 'cur' : ''}">W${i + 1}</span><span class="pip">${D.SESSIONS.map(s => `<i class="${(S().sessions[`W${i + 1}-${s.id}`] || {}).done ? 'on' : ''}"></i>`).join('')}</span></button>`).join('')}</div>
    <div class="two splits">${D.SESSIONS.map((s, i) => `<button class="btn ${i === UI.card ? 'on' : ''}" data-act="split" data-v="${i}" aria-pressed="${i === UI.card}">${s.name}${nextBadge(s)}</button>`).join('')}</div>
    ${splitCard(D.SESSIONS[UI.card], w)}</div>${restHtml(D.SESSIONS[UI.card].id === 'H')}
    <div class="section"><h2>${img('crown', 24)}MAX-REP TEST</h2><div class="panel form"><div class="two">${['push', 'pull'].map(k => `<div class="form"><div><h3>${D.EXERCISES[k].name}</h3><p class="small muted">Best: <span class="gold">${E.bestPR(k)}</span></p></div><input class="in" id="pr-${k}" type="number" inputmode="numeric" min="1" max="999" placeholder="Reps" aria-label="${D.EXERCISES[k].name} reps"><button class="btn primary" data-act="pr" data-v="${k}">LOG</button></div>`).join('')}</div>
      ${prs.length ? `<ul class="rows">${prs.map((x, i) => `<li><span>${nice(x.d)}: ${D.EXERCISES[x.k].name.toLowerCase()}</span><b class="${x.pr ? 'gold' : ''}">${x.r}${x.pr ? ' PR' : ''}</b>${!i && x.d === S().lastDay && (!x.award || !x.award.banked) ? '<button class="btn" data-act="pr-undo">UNDO</button>' : ''}</li>`).join('')}</ul>` : `<p class="small muted">Baseline is ${S().settings.maxes.push} push-ups and ${S().settings.maxes.pull} pull-ups. A new best pays +${xpOf(D.REWARD.pr.xp)} XP.</p>`}</div></div>`;
};

/* ---------- BINGO ---------- */
const tileProg = i => { const t = S().bingo.tiles[i]; if (i === 12) return `${Math.min(30, H().saves)}/30`; return t.type === 'count' ? `${t.count}/${t.target}` : t.type === 'project' ? `${t.subs.filter(x => x.d).length}/${t.subs.length}` : E.tileDone(i) ? 'DONE' : ''; };
RENDER.bingo = () => {
  const b = E.bingoStats(), inLine = new Set(b.lines.flatMap(i => E.LINES[i])), f = E.focusIds(), tiles = S().bingo.tiles;
  const tier = (n, ic, name, sub) => `<div class="well ${b.tier >= n ? 'on' : ''}">${img(b.tier >= n ? ic : 'trophyLocked', 40)}<br>${name}<br>${sub}</div>`;
  return `<h2>${img('bingo', 24)}2027 BINGO<span class="end">${b.n}/25</span></h2>
    <div class="tiers">${tier(1, 'trophyBronze', 'BRONZE', '5 tiles')}${tier(2, 'trophySilver', 'SILVER', '1 line')}${tier(3, 'trophy', 'GOLD', '2 lines / 15')}</div>
    <div class="grid">${tiles.map((t, i) => `<button class="tile ${inLine.has(i) ? 'line' : E.tileDone(i) ? 'done' : ''} ${f.includes(i) ? 'focus' : ''} ${i === 12 ? 'free' : ''}" id="tile-${i}" data-act="tile" data-v="${i}" aria-label="${esc(t.title)}${tileProg(i) ? ', ' + tileProg(i) : ''}">${img(t.icon, 24)}<span class="l">${esc(t.short)}</span><span class="p">${tileProg(i)}</span>${f.includes(i) ? img('star', 16, 'st') : ''}</button>`).join('')}</div>
    <div class="desktop-group bingo-info"><div class="section"><h2>${img('star', 24)}FOCUS THIS WEEK<span class="end">${f.length}/2</span></h2>${f.length ? f.map(i => itemHtml(i)).join('') : '<p class="muted">Open a tile and star it. Pick up to 2 per week.</p>'}</div>
    <div class="section"><button class="btn block" data-act="list-all" aria-expanded="${UI.listAll}">${UI.listAll ? 'HIDE' : 'SHOW'} FULL LIST</button>${UI.listAll ? tiles.map((_, i) => itemHtml(i)).join('') : ''}</div></div>`;
};
const itemHtml = i => { const t = S().bingo.tiles[i]; return `<button class="item panel" data-act="tile" data-v="${i}">${img(E.tileDone(i) ? 'trophy' : t.icon, 32)}<span class="grow">${esc(t.title)}</span><span style="font-size:13px" class="head ${E.tileDone(i) ? 'green' : 'muted'}">${tileProg(i)}</span></button>`; };
function tileModal(i) {
  let edit = false;
  const original = { ...S().bingo.tiles[i] };
  function restoreText(t) {
    for (const key of ['short', 'title']) if (!t[key].trim()) t[key] = original[key] || D.BINGO[i][key];
  }
  const m = openModal({ title: i === 12 ? 'FREE SPACE' : 'BINGO TILE', icon: S().bingo.tiles[i].icon, color: '#b07a1e', onClose: () => { const g = E.editTile(i, restoreText); render(); bingoReward(g); }, render: () => {
    const t = S().bingo.tiles[i], done = E.tileDone(i), foc = E.focusIds().includes(i);
    const starBtn = `<button class="btn block ${foc ? 'on' : ''}" data-act="focus" data-v="${i}" aria-pressed="${foc}">${img('star', 16)}${foc ? 'FOCUSED THIS WEEK' : 'FOCUS THIS WEEK'}</button>`;
    if (i === 12) return `<p style="font-size:24px">30 Saved Days</p><div class="hpbar"><i style="width:calc((100% - 6px)*${Math.min(1, H().saves / 30)});background:var(--amber)"></i><span>${Math.min(30, H().saves)} / 30</span></div><p class="muted">Fills itself. Each lit campfire adds one.</p>${starBtn}`;
    if (edit) return `<div class="form"><label class="f">GOAL<textarea class="in" id="te-title" data-in="tile" data-f="title" data-v="${i}" maxlength="160">${esc(t.title)}</textarea></label>
      <label class="f">SHORT LABEL (14 MAX)<input class="in" id="te-short" data-in="tile" data-f="short" data-v="${i}" maxlength="14" value="${esc(t.short)}"></label>
      <label class="f">TYPE<select class="in" id="te-type" data-in="tile" data-f="type" data-v="${i}">${[['once', 'One-off'], ['count', 'Counter'], ['project', 'Mini-project']].map(([v, n]) => `<option value="${v}"${t.type === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      ${t.type === 'count' ? `<label class="f">TARGET<input class="in" id="te-target" data-in="tile" data-f="target" data-v="${i}" type="number" inputmode="numeric" min="1" max="9999" value="${t.target}"></label>` : ''}
      <div class="icons" role="group" aria-label="Icon">${D.TILE_ICONS.map(n => `<button data-act="tile-icon" data-v="${i}" data-n="${n}" aria-pressed="${t.icon === n}" aria-label="${n}">${img(n, 24)}</button>`).join('')}</div>
      <button class="btn good block" data-act="tile-edit">DONE EDITING</button></div>`;
    let body = '';
    if (t.type === 'once') body = `<button class="btn big block ${done ? '' : 'good'}" data-act="tile-once" data-v="${i}">${done ? 'MARK NOT DONE' : 'MARK COMPLETE'}</button>`;
    if (t.type === 'count') body = `<div class="hpbar"><i style="width:calc((100% - 6px)*${Math.min(1, t.count / t.target)});background:var(--green)"></i><span>${t.count} / ${t.target}</span></div><div class="btns"><button class="btn big" data-act="tile-n" data-v="${i}" data-n="-1"${t.count ? '' : ' aria-disabled="true"'}>-1</button><button class="btn big good" data-act="tile-n" data-v="${i}" data-n="1">+1</button></div>`;
    if (t.type === 'project') body = `<div class="form">${t.subs.map((x, j) => `<div class="row"><button class="check" data-act="sub" data-v="${i}" data-j="${j}" aria-pressed="${x.d}" aria-label="${esc(x.t || 'Step')} done"><i></i></button><input class="in grow" id="sub-${j}" data-in="sub" data-v="${i}" data-j="${j}" maxlength="100" value="${esc(x.t)}" aria-label="Step ${j + 1}"><button class="btn sq" data-act="sub-del" data-v="${i}" data-j="${j}" aria-label="Remove step">X</button></div>`).join('')}${t.subs.length < 20 ? `<button class="btn block" data-act="sub-add" data-v="${i}">+ ADD STEP</button>` : ''}</div>`;
    return `<p style="font-size:25px;line-height:1.05">${esc(t.title)}</p>${done ? '<p class="green head" style="font-size:14px">COMPLETE</p>' : `<p class="muted small">${t.paid ? 'Reward already paid.' : `Pays +${D.REWARD.tile.xp} XP and +${D.REWARD.tile.gold} gold. A line pays +${D.REWARD.line.xp} XP and +${D.REWARD.line.gold} gold.`}</p>`}${body}${starBtn}<button class="btn block" data-act="tile-edit">EDIT TILE</button>`;
  } });
  m.toggleEdit = () => { if (edit) { restoreText(tile(i)); E.save(); } edit = !edit; m.refresh(); };
}

/* ---------- STATS ---------- */
const strengthGroups = { P: 'PUSH', R: 'PULL', L: 'LEGS', H: 'OTHER' };
const strengthView = { group: 'P', lift: '', pounds: false, estimated: false };
const palette = ['#34e5ff', '#ffb84d', '#ff6b6b', '#4ade80', '#c084fc', '#60a5fa', '#fb7185'];
const liftColor = i => palette[i] || `hsl(${Math.round(i * 137.5) % 360} 85% 74%)`;
const swatch = i => `<i class="swatch" style="background:${liftColor(i)}"></i>`;
const setText = (p, timed) => `${p.lb ? p.lb + ' lb' : 'BW'} × ${p.reps}${timed ? 's' : ''}`;
const liftLabel = l => esc(l.machine ? l.name : moves.get(l.name)?.display || l.name);
function strengthChart(lines) {
  const { pounds, estimated } = strengthView;
  const dates = [...new Set(lines.flatMap(l => l.points.map(p => p.d)))].sort();
  const x = new Map(dates.map((d, i) => [d, dates.length === 1 ? 180 : 68 + Math.round(230 * i / (dates.length - 1))]));
  const value = p => pounds ? p.value : p.gain;
  const values = lines.flatMap(l => l.points.map(value)).filter(v => v !== null);
  const min = Math.min(...values, pounds ? Infinity : 0), max = Math.max(...values, pounds ? -Infinity : 0);
  const pad = Math.max(max === min ? 1 : 0.1, (max - min) * 0.12);
  const low = pounds ? Math.max(0, min - pad) : min - pad, high = max + pad;
  const y = v => Math.round(128 - (v - low) * 102 / (high - low));
  const ticks = min === max ? [low, min, high] : [min, !pounds && min < 0 && max > 0 ? 0 : (min + max) / 2, max];
  const grid = [...new Set(ticks)].filter(v => pounds || !v || Math.abs(y(v) - y(0)) >= 14).map(v => `<path d="M54 ${y(v)}H322" stroke="${!pounds && !v ? '#8999b9' : '#323c55'}"${!pounds && !v ? ' stroke-dasharray="5 4"' : ''}/>
    <text x="49" y="${y(v) + 4}" text-anchor="end">${rounded(v)}${pounds ? '' : '%'}</text>`).join('');
  // Spread coincident squares sideways, never vertically: equal gains stay level.
  const stacks = new Map();
  for (const l of lines) for (const p of l.points) {
    if (value(p) === null) continue;
    p.y = y(value(p));
    const key = p.d;
    if (!stacks.has(key)) stacks.set(key, []);
    stacks.get(key).push(p);
  }
  for (const stack of stacks.values()) {
    const heights = stack.map(p => p.y).sort((a, b) => a - b);
    if (heights.every((v, i) => !i || v - heights[i - 1] >= 12)) {
      for (const p of stack) p.x = x.get(p.d);
      continue;
    }
    const span = Math.min(210 / dates.length, (stack.length - 1) * 13);
    const start = Math.max(62, Math.min(314 - span, x.get(stack[0].d) - span / 2));
    stack.forEach((p, i) => { p.x = Math.round(start + span * i / Math.max(1, stack.length - 1)); });
  }
  let paths = '', dots = '';
  for (const l of lines) {
    const color = liftColor(l.index);
    const points = l.points.filter(p => p.x !== undefined);
    if (points.length > 1) paths += `<polyline points="${points.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    for (const p of points) {
      const gain = p.gain === null ? 'No % from BW' : signed(p.gain) + '%';
      const estimate = !l.timed && p.lb ? ` · Est. max ${rounded(E.epley(p))} lb` : '';
      const label = `${liftLabel(l)} · ${p.d} · ${setText(p, l.timed)} · ${gain}${estimate}`;
      dots += `<g transform="translate(${p.x} ${p.y})" data-act="strength-point" role="button" tabindex="0" aria-label="${label}">
        <rect x="-8" y="-10" width="16" height="20" fill="transparent"/><rect x="-5" y="-5" width="10" height="10" fill="${color}" stroke="#090a12"/></g>`;
    }
  }
  const ends = dates.length === 1 ? dates : [dates[0], dates.at(-1)];
  const axis = ends.map(d => `<text x="${x.get(d)}" y="155" text-anchor="middle">${+d.slice(5, 7)}/${+d.slice(8)}</text>`).join('');
  return `<svg class="chart strength-plot" viewBox="0 0 330 160" shape-rendering="crispEdges" aria-label="${estimated ? 'Estimated max' : 'Top weight'} in ${pounds ? 'pounds' : 'percent gain'}">
    <text x="54" y="13">${pounds ? 'LB' : '% GAIN'}</text>${grid}${axis}${paths}${dots}
    ${lines.some(l => l.points.length === 1) ? '<text class="v" x="315" y="13" text-anchor="end">START</text>' : ''}</svg>
    <p class="small muted" id="strength-readout" aria-live="polite">Tap a square for the set.${!pounds && lines.some(l => l.points.some(p => p.gain === null)) ? ' Switch to LBS for added weight after a BW start.' : ''}</p>`;
}
function timeline() {
  const { group, lift, pounds, estimated } = strengthView;
  const lines = E.strengthSeries(group, estimated).map((l, index) => ({ ...l, index }));
  const single = lines.find(l => l.key === lift);
  const button = (field, v, label, active) => `<button class="btn${active ? ' on' : ''}" data-act="strength" data-f="${field}" data-v="${esc(v)}" aria-pressed="${active}">${label}</button>`;
  const tabs = Object.entries(strengthGroups).map(([k, label]) => button('group', k, label, group === k)).join('');
  const start = single?.points[0], now = single?.points.at(-1);
  return `<h2>${img('chart', 24)}STRENGTH TIMELINES</h2><div class="panel form">
    <div class="seg">${tabs}</div>
    ${lines.length ? `<div class="row wrap strength-tools">
      <div class="seg">${button('metric', 'top', 'TOP WT', !estimated)}${button('metric', 'max', 'EST. MAX', estimated)}</div>
      <div class="seg">${button('mode', 'gain', '% GAIN', !pounds)}${button('mode', 'lb', 'LBS', pounds)}</div></div>
      ${single ? `<h3 class="cyan">${liftLabel(single)}</h3>` : ''}
      ${strengthChart(single ? [single] : lines)}
      <div class="row wrap legend">${button('lift', '', 'ALL', !single)}${lines.map(l => button('lift', l.key, swatch(l.index) + `<span>${liftLabel(l)}</span>`, l === single)).join('')}</div>
      ${single ? `<div class="well small">START → NOW · ${rounded(start.value)} → ${rounded(now.value)} lb
        <p class="cyan">${signed(now.value - start.value)} lb / ${now.gain === null ? 'N/A' : signed(now.gain) + '%'}</p>
        BEST SET · ${setText(E.bestSet(single.points, estimated && !single.timed), single.timed)}</div>` : ''}
      ${estimated && (single ? single.timed : lines.some(l => l.timed)) ? '<p class="small muted">Timed holds show load only, not a rep estimate.</p>' : ''}` :
      '<p class="muted">Log a set on TRAIN to start charting your strength curve.</p>'}</div>`;
}
function scoreboard() {
  const groups = Object.entries(strengthGroups).map(([group, title]) => {
    const lines = E.strengthSeries(group);
    if (!lines.length) return '';
    return `<details class="panel lift-group"${group === strengthView.group ? ' open' : ''}><summary>${title} · ${lines.length}</summary>
      ${lines.map((l, i) => {
        const first = l.points[0], last = l.points.at(-1), change = setDelta(first, last, l.timed);
        return `<button class="lift-score" data-act="strength" data-group="${group}" data-f="lift" data-v="${esc(l.key)}">
          <span>${swatch(i)} ${liftLabel(l)} <span class="muted">(${weightTag(l.name, l.machine)})</span></span>
          <span class="row wrap">BEST SET · ${setText(E.bestSet(l.points), l.timed)} <b class="${change.startsWith('+') ? 'green' : 'muted'}">${change}</b></span>
          <span class="small">START → NOW · ${setText(first, l.timed)} → ${setText(last, l.timed)}</span></button>`;
      }).join('')}</details>`;
  }).join('');
  return groups ? `<div class="section"><h2>${img('dumbbell', 24)}LIFT SCOREBOARD</h2>${groups}</div>` : '';
}
function lineChart(k, color) {
  const base = { r: D.BASELINE[k], d: '' }, pts = [base, ...S().prs.filter(p => p.k === k).slice(-11)], W = 330, HH = 132, L = 30, R = 12, T = 18, B = 20;
  const hi = Math.max(...pts.map(p => p.r)), lo = Math.min(...pts.map(p => p.r)), pad = Math.max(2, Math.ceil((hi - lo) * 0.25)), max = hi + pad, min = Math.max(0, lo - pad);
  const x = i => Math.round((L + 14 + i * (W - L - R - 28) / Math.max(1, pts.length - 1)) / 3) * 3, y = v => Math.round((T + (HH - T - B) * (1 - (v - min) / (max - min))) / 3) * 3;
  let g = '';
  for (const v of [min, Math.round((min + max) / 2), max]) g += `<rect x="${L}" y="${y(v)}" width="${W - L - R}" height="1.5" fill="#262d42"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  let dots = '', line = '';
  pts.forEach((p, i) => {
    if (i) {
      const x0 = x(i - 1), y0 = y(pts[i - 1].r), x1 = x(i), y1 = y(p.r), n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 3));
      for (let s = 0; s < n; s++) line += `<rect x="${Math.round((x0 + (x1 - x0) * s / n) / 3) * 3 - 1.5}" y="${Math.round((y0 + (y1 - y0) * s / n) / 3) * 3 - 1.5}" width="3" height="3" fill="${color}" opacity=".75"/>`;
    }
    dots += `<rect x="${x(i) - 6}" y="${y(p.r) - 6}" width="12" height="12" fill="#090a12"/><rect x="${x(i) - 4.5}" y="${y(p.r) - 4.5}" width="9" height="9" fill="${p.pr ? '#ffd24c' : color}"/><rect x="${x(i) - 4.5}" y="${y(p.r) - 4.5}" width="3" height="3" fill="#fff"/><text class="v" x="${x(i)}" y="${y(p.r) - 10}" text-anchor="middle">${p.r}</text>`;
    if (!i || i === pts.length - 1) dots += `<text x="${x(i)}" y="${HH - 3}" text-anchor="middle">${i ? `${+p.d.slice(5, 7)}/${+p.d.slice(8)}` : 'BASE'}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${HH}" shape-rendering="crispEdges" role="img" aria-label="${D.EXERCISES[k].name} max: ${pts.map(p => p.r).join(', ')}">${g}${line}${dots}</svg>`;
}
const CATS = [['quest', 'QUESTS', '#ffae33'], ['learn', 'CLASSES', '#2de2e6'], ['train', 'TRAINING', '#4ce062'], ['bingo', 'BINGO', '#ffd24c'], ['boss', 'BOSSES', '#e83b4a'], ['focus', 'SPRINTS', '#b366ff'], ['chest', 'CHESTS', '#ff6229']];
function catChart() {
  const max = Math.max(1, ...CATS.map(c => S().cat[c[0]]));
  return `<svg class="chart" viewBox="0 0 330 ${CATS.length * 24}" shape-rendering="crispEdges" role="img" aria-label="XP by category: ${CATS.map(c => `${c[1]} ${S().cat[c[0]]}`).join(', ')}">${CATS.map(([k, n, c], i) => { const v = S().cat[k], w = Math.round(v / max * 180 / 6) * 6; let bar = ''; for (let x = 0; x < w; x += 6) bar += `<rect x="${86 + x}" y="${i * 24 + 4}" width="5" height="14" fill="${c}"/>`; return `<text x="0" y="${i * 24 + 15}">${n}</text><rect x="84" y="${i * 24 + 2}" width="184" height="18" fill="#0a0d15"/>${bar}<text class="v" x="330" y="${i * 24 + 15}" text-anchor="end">${v}</text>`; }).join('')}</svg>`;
}
const CELL = { saved: '#2f9e48', cursedSave: '#7a3cc0', missed: '#a02a3a', rest: '#2b7f8f', ward: '#b58a22', safe: '#39425c' };
function heatmap() {
  const now = S().lastDay, from = E.addDays(E.mondayOf(now), -21);
  let s = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span aria-hidden="true">${d}</span>`).join('');
  for (let i = 0; i < 28; i++) {
    const d = E.addDays(from, i), r = S().days[d], st = r ? r.saved ? (r.cursed ? 'cursedSave' : 'saved') : r.status : '', c = CELL[st];
    s += `<div class="cell ${c ? '' : 'empty'} ${d === now ? 'now' : ''}"${c ? ` style="--b:${c}"` : ''} role="img" aria-label="${nice(d)}: ${{ saved: 'saved', cursedSave: 'saved while cursed', missed: 'missed', rest: 'rest day', ward: 'warded', safe: 'unsaved, safe mode' }[st] || (d > now ? 'ahead' : 'no record')}">${+d.slice(8)}</div>`;
  }
  return `<div class="heat">${s}</div><div class="legend">${[['saved', 'Saved'], ['cursedSave', 'Saved cursed'], ['missed', 'Missed'], ['rest', 'Rest'], ['ward', 'Warded'], ['safe', 'Safe']].map(([k, n]) => `<span><i style="--b:${CELL[k]}"></i>${n}</span>`).join('')}</div>`;
}
function notesHtml() {
  const q = UI.find.trim().toLowerCase(), all = [];
  Object.values(S().days).sort((a, b) => a.d < b.d ? 1 : -1).forEach(d => D.CLASSES.forEach(c => { const l = d.learn[c.id]; if (l && (l.note || l.done && l.topic)) all.push({ d: d.d, c: { ...c, code: S().schedule.labels[c.id] }, l }); }));
  const hit = all.filter(x => !q || `${x.c.code} ${x.c.name} ${x.l.topic} ${x.l.note} ${nice(x.d)}`.toLowerCase().includes(q));
  return hit.slice(0, 40).map(x => `<div class="log well">${img(x.c.icon, 24)}<div class="grow"><div class="d" style="color:${x.c.color}">${esc(x.c.code)} <span class="muted">${nice(x.d)}</span></div>${x.l.topic ? `<div>${esc(x.l.topic)}</div>` : ''}${x.l.note ? `<div class="gold">${esc(x.l.note)}</div>` : ''}</div></div>`).join('') + (hit.length > 40 ? `<p class="muted small">Showing 40 of ${hit.length}. Search to narrow it.</p>` : '') || `<p class="muted">${q ? 'No matches.' : 'Fill in "What clicked?" on a class and it lands here.'}</p>`;
}
function movementStats() {
  const weeks = Array.from({ length: 8 }, (_, i) => E.addDays(E.mondayOf(S().lastDay), (i - 7) * 7));
  const days = Object.values(S().days), entries = days.flatMap(d => d.activities);
  const miles = weeks.map(w => days.filter(d => E.mondayOf(d.d) === w).flatMap(d => d.activities).reduce((sum, a) => sum + a.miles, 0));
  const peak = Math.max(1, ...miles);
  const records = [...E.liftHistory()].filter(([, v]) => v.max);
  return `<div class="section"><h2>${img('shoe', 24)}WEEKLY MILES</h2><div class="panel form">
    <div class="miles">${weeks.map((w, i) => `<div><span>${+miles[i].toFixed(2)}</span><i style="height:${Math.round(100 * miles[i] / peak)}px"></i><span>${+w.slice(5, 7)}/${+w.slice(8)}</span></div>`).join('')}</div>
    <h3 class="cyan">ACTIVITY / ALL TIME</h3><p>${entries.length} logged / ${entries.filter(a => a.friends).length} with friends</p>
    <p>${entries.filter(a => a.kind === 'climb').length} climbs / ${entries.filter(a => a.kind === 'sport').reduce((n, a) => n + a.minutes, 0)} sport minutes / ${days.filter(d => d.combo).length} combos</p>
    ${entries.length ? `<details><summary>Recent activity</summary>${days.sort((a, b) => b.d.localeCompare(a.d)).flatMap(d => d.activities.slice().reverse().map(a => `<p class="small">${nice(d.d)} / ${[a.label || a.type, a.grade, a.miles && a.miles + ' mi', a.minutes && a.minutes + ' min', a.friends && 'with friends', a.note].filter(Boolean).map(esc).join(' / ')}</p>`)).slice(0, 20).join('')}</details>` : ''}</div></div>
    <div class="section"><h2>${img('dumbbell', 24)}STRENGTH PRs</h2><div class="panel"><p class="small muted">Estimated 1RM / session volume (lb)</p>
    <ul class="rows">${records.map(([name, v]) => `<li><span>${esc(name)}</span><b class="cyan">${v.max} / ${v.volume}</b></li>`).join('') || '<li>Log weight and reps to start.</li>'}</ul></div></div>`;
}
function bossShelf() {
  const active = E.bossAt(), trophies = new Map(S().trophies.map(t => [t.id, t]));
  const trophy = t => `<div class="well slain">${img('boss_' + t.sprite, 72)}<span>${esc(t.name)}</span><b>SLAIN</b><small>${nice(t.day)}</small></div>`;
  let count = 0;
  const plaques = D.ENCOUNTERS.map(e => {
    const current = active.week === e.week, label = e.week === 11 ? 'FINALS' : 'WEEK ' + e.week;
    const t = trophies.get(e.id) || (current && trophies.get(active.id));
    if (t) { count++; return trophy(t); }
    if (current) return `<div class="well active" id="active-boss"><span>${e.name}</span><b>ACTIVE</b></div>`;
    if (e.start > S().lastDay) return `<div class="well locked">${img('bossSeal', 72)}<span>${label}</span><b>???</b></div>`;
    return `<div class="well escaped">${img('boss_' + e.sprite, 72)}<span>${e.name}</span><b>ESCAPED</b></div>`;
  });
  const extra = S().trophies.filter(t => {
    if (D.ENCOUNTERS.some(e => e.id === t.id) || t.id === active.id && active.week >= 1 && active.week <= 11) return false;
    const original = D.ENCOUNTERS.find(e => e.sprite === t.sprite);
    return !original || original.start <= S().lastDay;
  }).slice(-8);
  return `<div class="section"><h2>${img('trophy', 24)}BOSS SHELF<span class="end">${count}/${D.ENCOUNTERS.length}</span></h2><div class="shelf">${plaques.join('')}${extra.map(trophy).join('')}</div></div>`;
}
function shrineShop() {
  const category = UI.category || 'ALL';
  const have = E.feats(), owned = D.COSMETICS.filter(it => S().shop.owned.includes(it.id)).length;
  const row = it => {
    const st = E.shopState(it);
    if (it.feat && !st.owned) {
      const { kind, goal, hint } = it.feat, progress = kind === 'rank' ? levelRank(H().level)[0] : `${Math.min(goal, have[kind])}/${goal}`;
      return `<div class="panel it locked-feat">${img(it.icon, 40)}<div class="grow"><h3>${esc(it.name)}</h3><span class="feat-hint">FEAT: ${esc(hint)}</span><p class="small muted">${it.desc}</p></div><span class="feat-n" aria-label="Locked, ${progress}">${img('lock', 16)}${progress}</span></div>`;
    }
    const slot = it.category === 'LIFE' ? 'Wildlife' : it.slot === 'props' ? 'Props · 2 slots' : it.slot;
    return `<div class="panel it">${img(it.icon, 40)}<div class="grow"><h3>${esc(it.name)}</h3>
      ${slot ? `<span class="head small cyan">${slot}</span>` : ''}<p class="small muted">${it.desc}</p></div>
      <button class="btn ${st.on ? 'on' : st.ok && !st.owned ? 'primary' : ''}" id="buy-${it.id}" data-act="buy" data-v="${it.id}"${st.ok ? '' : ' aria-disabled="true"'}>${st.owned ? st.on ? 'REMOVE' : 'EQUIP' : `${it.cost} G`}</button></div>`;
  };
  return `<h2>${img('lantern', 24)}SHRINE SHOP<span class="end gold">${H().gold} G</span></h2>
    <div class="shop">${D.SHOP.filter(it => !it.slot).map(row).join('')}</div>
    <h2>${img('tent', 24)}SANCTUARY<span class="end cyan">${owned} / ${D.COSMETICS.length} OWNED</span></h2>
    <div class="chips">${['ALL', ...new Set(D.COSMETICS.map(it => it.category))].map(c => `<button class="btn ${category === c ? 'on' : ''}" data-act="category" data-v="${c}" aria-pressed="${category === c}">${c}</button>`).join('')}</div>
    ${[false, true].map(feat => {
      const items = D.COSMETICS.filter(it => !!it.feat === feat && (category === 'ALL' || it.category === category));
      return items.length ? `<h3 class="shelf-h">${feat ? 'SYSTEM DROPS <span class="small muted">Earned, never sold</span>' : 'GOLD SHOP'}</h3><div class="shop">${items.map(row).join('')}</div>` : '';
    }).join('')}`;
}
function sRankHtml() {
  const rows = E.sProgress(), show = (r, n) => r.id === 'xp' ? n.toLocaleString('en-US') : n + (r.unit || '');
  return `<ul class="rows s-rank">${rows.map(r => `<li class="${r.ok ? 'has' : ''}"><span>${img(r.ok ? 'star' : 'lock', 16)}${r.label}</span><b class="${r.ok ? 'green' : r.max ? 'red' : 'muted'}">${show(r, r.have)} / ${r.max ? 'max ' : ''}${show(r, r.need)}</b></li>`).join('')}</ul>
    <p class="small muted">${rows.every(r => r.ok) ? 'Every gate is open. That is S-Rank.' : 'XP alone stops at A-Rank. S needs every line here.'}</p>`;
}
const tierAmount = (f, tier) => `${E.amount(f.base + tier * f.step, f.unit)}${f.unit === 'sec' ? ' of hold' : ' reps'}`;
function tiersHtml() {
  const h = H();
  return `<ul class="rows tier-list">${Object.entries(D.FAMILIES).map(([k, f]) => {
    const tier = h.familyTier[k] || 0, wins = h.familyWins[k] || 0;
    return `<li><span>${f.label}<br><span class="small muted">Tier ${tier}, ${tierAmount(f, tier)} a day</span></span><span class="wins" role="img" aria-label="${wins} of ${f.wins} clean wins">${Array.from({ length: f.wins }, (_, i) => `<i class="${i < wins ? 'on' : ''}"></i>`).join('')}</span></li>`;
  }).join('')}</ul>`;
}
RENDER.stats = () => {
  const h = H(), saved = Object.values(S().days).filter(d => d.recap).sort((a, b) => a.d < b.d ? 1 : -1);
  const aura = S().prs.some(p => p.pr) || S().workoutLog.some(w => w.lifts.some(l => l.pr));
  return `<div class="desktop-group pedestal"><div class="section"><h2>${img('crown', 24)}CHARACTER SHEET</h2>
    <div class="panel row portrait ${h.cursed ? 'alarm' : ''}"><canvas id="character" width="36" height="36"></canvas>
    <div class="grow"><h3 class="cyan">LV ${h.level}<br>${levelRank(h.level)}</h3><p>${h.hp}/100 HP${h.cursed ? ' / CURSED' : ''}</p>
    <p class="small">Push ${E.bestPR('push')} / Pull ${E.bestPR('pull')}</p>${aura ? '<h3 class="gold">STRENGTH AURA</h3>' : ''}</div></div>
    <button class="btn" data-act="ranks">VIEW RANKS</button></div>
    <div class="kpis"><div class="well"><b>${h.saves}</b>SAVED DAYS</div><div class="well"><b>${h.best}</b>BEST STREAK</div><div class="well"><b>${h.life}</b>TOTAL XP</div></div>
    <div class="section" id="s-rank"><h2>${img('crown', 24)}S-RANK GATE</h2><div class="panel form">${sRankHtml()}</div></div>
    <div class="section"><h2>${img('moon', 24)}FEAT COUNTS</h2><div class="kpis feats">${[['overdrives', 'OVERDRIVES'], ['redGates', 'RED GATES'], ['bosses', 'FLOOR BOSSES'], ['curfew', 'BEST CURFEW']].map(([k, n]) => `<div class="well"><b>${E.feats()[k]}</b>${n}</div>`).join('')}</div></div>
    </div><div class="desktop-group metrics">
    <div class="section"><h2>${img('dumbbell', 24)}TRIAL TIERS</h2><div class="panel form">${tiersHtml()}<button class="btn" data-act="calibrate">CALIBRATE</button></div></div>${movementStats()}
    <div class="section"><h2>${img('camp', 24)}LAST 28 DAYS</h2><div class="panel form">${heatmap()}</div></div>
    <div class="section"><h2>${img('dumbbell', 24)}PUSH-UP MAX</h2><div class="panel">${lineChart('push', '#ff6229')}</div></div>
    <div class="section"><h2>${img('pullbar', 24)}PULL-UP MAX</h2><div class="panel">${lineChart('pull', '#2de2e6')}</div></div>
    <div class="section" id="strength">${timeline()}</div>${scoreboard()}
    <div class="section" id="shrine">${shrineShop()}</div>
    <div class="section"><h2>${img('xp', 24)}XP BY SOURCE</h2><div class="panel">${catChart()}</div></div>
    ${bossShelf()}
    <div class="section"><h2>${img('scroll', 24)}SAVE CHRONICLE</h2>${saved.slice(0, UI.logs).map(d => `<div class="log well">${img(d.chest ? 'chestOpen' : 'camp', 32)}<div class="grow"><div class="d">${nice(d.d)}${d.cursed ? ' <span class="violet">CURSED</span>' : ''}</div><div class="small muted">${plural(d.recap.quests, 'quest')}, ${d.recap.learn} ${d.recap.learn === 1 ? 'class' : 'classes'}, ${plural(d.workouts, 'workout')}, ${d.dmg} damage</div></div><div class="d cyan">+${d.recap.banked}<br><span class="amber">${img('flame', 16)}${d.recap.streak}</span></div></div>`).join('') || '<p class="muted">Light your first campfire to start the chronicle.</p>'}${saved.length > UI.logs ? '<button class="btn block" data-act="logs">SHOW MORE</button>' : ''}</div>
    <div class="section"><h2>${img('bookIcon', 24)}WHAT CLICKED</h2><input class="in" id="find" data-in="find" type="search" value="${esc(UI.find)}" placeholder="Search notes and topics" aria-label="Search notes"><div class="section" id="notes">${notesHtml()}</div></div></div>`;
};

/* ---------- the campfire ritual ---------- */
async function saveDay(el) {
  const day = E.today(), g = E.gate();
  if (UI.busy) return;
  if (day.saved && !H().loose) { recap(null); return; }
  if (!day.saved) {
    if (!g.ok) { nope(el, g.msg); return; }
    const deferred = day.quests.filter(q => q.core && q.deferred).length;
    const left = day.quests.filter(q => q.core && !q.done && !q.deferred).length + D.CLASSES.filter(c => E.scheduled(c.id) && !day.learn[c.id].done).length;
    if (!day.cut && (left || deferred)) {
      const go = await ask('LIGHT IT NOW?', `${plural(left, 'daily task')} unfinished. ${plural(deferred, 'daily quest')} deferred to tomorrow. Saving now skips today's full-clear bonus (+${D.REWARD.fullClear.xp} XP, +${D.REWARD.fullClear.gold} gold, +${D.REWARD.fullClear.hp} HP).`, 'LIGHT THE FIRE', { no: 'KEEP GOING', icon: 'camp' });
      if (!go) return;
    }
  }
  UI.busy = true;
  const rough = H().cursed || H().hollow || day.quests.filter(q => q.done && q.shrunk).length > 1;
  const r = E.lightCampfire();
  if (!r) { UI.busy = false; return; }
  sfx('save'); win(4); burst(centre(el), SPARK, 44, 190); render();
  if (r.uncursed) {
    flash('#ffae33'); flashClass('escape', 1200); burst(centre(), [...BLOOD, ...SPARK], 60, 240);
  }
  if (r.stoke) { float(centre(el), `+${r.banked} BANKED`, 'cyan'); buzz(40); }
  else await banner(r.uncursed ? 'PENALTY ESCAPED' : 'DAY SAVED', `${r.banked} XP banked at ${fmtX(r.mult)}`, { icon: 'camp', color: '#ffae33', praise: day.weekendRest?.on ? 'rest' : rough ? 'hardSave' : 'save', buzz: [40, 60, 40, 60, 90] });
  if (r.relit) await banner('FIRE RELIT', 'Two days in a row. Back to 60 HP.', { icon: 'camp', color: '#4ce062', sound: 'save' });
  if (r.levels.length) { win(3); await levelBanner(r.before, r.after); }
  await floorBanners(r.floors);
  await bingoReward(r.bingo);
  if (!r.stoke) await recap(r).done;
  UI.busy = false;
}
async function floorBanners(floors) {
  for (const f of floors) await banner(`FLOOR ${f.id} UNLOCKED:`, f.name.toUpperCase(), { icon: 'tent', sound: 'chime' });
}
function levelBanner(from, to) {
  const got = []; for (let l = from + 1; l <= to; l++) if (D.UNLOCKS[l]) got.push(D.UNLOCKS[l]);
  // A level won back after going Hollow has no second chest.
  const chests = H().pendingChests.filter(l => l > from && l <= to).length;
  return banner('LEVEL UP!', `Level ${to} ${levelRank(to)}${got.length ? `. New in camp: ${got.join(', ').toLowerCase()}` : ''}.${chests ? ` ${chests > 1 ? chests + ' chests' : 'A chest'} waiting in camp.` : ''}`, { icon: 'crown', sound: 'level', buzz: [30, 30, 30, 30, 100] });
}
function recap(r) {
  const day = E.today(), rc = day.recap, c = E.counts(), row = (a, b, cls = '') => `<li><span>${a}</span><b class="${cls}">${b}</b></li>`;
  const cv = document.createElement('canvas');
  const m = openModal({ title: nice(S().lastDay), icon: 'camp', color: '#b05a1a',
    onClose: () => { if (campCanvas.isConnected) X.Diorama.attach(campCanvas); }, render: () => {
    const rows = [];
    if (r) {
      rows.push(row('Loose XP earned', r.base, 'amber'), row('Flame multiplier', fmtX(r.mult)));
      if (r.soul) rows.push(row('Dropped Soul reclaimed', '+' + r.soul, 'violet'));
      rows.push(row('XP banked', '+' + (r.banked + (r.soul || 0)), 'cyan'));
      if (r.chest) rows.push(row('Full-clear bonus', `+${r.chest.gold} G${r.chest.hp ? `, +${r.chest.hp} HP` : ''}, +${r.chest.xp} XP`, 'gold'));
      if (r.uncursed) rows.push(row('Curse', 'LIFTED', 'green'));
      if (r.trial && !r.relit) rows.push(row('Redemption trial', `${r.trial}/2`, 'red'));
    } else rows.push(row('XP banked', '+' + rc.banked, 'cyan'), row('Flame multiplier', fmtX(rc.mult)));
    rows.push(row('Days without a shrink', `${H().cleanNoShrinkStreak} / ${D.PASSES.forgeDays}`, 'violet'), row('Quests, classes, workouts', `${c.quests + c.shrunk}, ${c.learn}, ${c.workouts}`), row('Boss damage today', day.dmg, 'red'), row('Streak', plural(H().streak, 'day'), 'amber'), row('Level', H().level), row('HP', `${H().hp}/100`));
    return `<div class="scene" id="recap-scene"></div><p class="stamp">SAVED</p><ul class="rows">${rows.join('')}</ul><div class="well" style="padding:12px"><h3 class="amber">FIRST UP TOMORROW</h3><p>${esc(E.tomorrowFirst())}</p></div>${H().pendingChests.length ? `<button class="btn block" id="recap-chest" data-act="chest">${img('chest', 24)}OPEN ${plural(H().pendingChests.length, 'CHEST').toUpperCase()}</button>` : ''}<button class="btn primary big block" data-act="bed">HEAD TO BED</button><p class="muted small" style="text-align:center">That's today closed. You don't owe it anything else.</p>`;
  } });
  m.after = () => { const s = $('#recap-scene', m.el); s.append(cv); X.Diorama.attach(cv); };
  m.after();
  if (r && r.chest) setTimeout(() => { if (cv.isConnected) { sfx('coin'); burst(centre(cv), SPARK, 40, 160); } }, 500);
  return m;
}

function chestModal() {
  if (!H().pendingChests.length) return;
  let level = Math.min(...H().pendingChests), got = null, line = '', busy = false;
  const row = (a, b, cls) => `<li><span>${a}</span><b class="${cls}">${b}</b></li>`;
  const m = openModal({ title: 'LEVEL-UP CHEST', icon: 'crown', color: '#b07a1e', backdrop: true, render: () => {
    const left = H().pendingChests.length;
    if (!got) return `<div class="chest-box"><button class="chest-art" data-act="chest-open" aria-label="Open the level ${level} chest">${img('chest', 128)}</button></div>
      <p class="head amber" style="text-align:center">LEVEL ${level}</p><button class="btn primary big block" id="chest-go" data-act="chest-open">OPEN IT</button>`;
    return `<div class="chest-box open">${img('chestOpen', 128)}</div><p class="chest-line" role="status">${esc(line)}</p>
      <ul class="rows">${row('Gold', '+' + got.base, 'gold')}${got.hp ? row('Healed', `+${got.hp} HP`, 'green') : ''}${got.shield ? row('Defer Shield', '+1', 'cyan') : ''}${got.wards ? row('Soul Ward', '+1', 'violet') : ''}
      ${got.overflow.map(k => row(`${k === 'shield' ? 'Shields' : 'Wards'} already full`, `+${D.CHEST.overflow[k]} G`, 'gold')).join('')}</ul>
      <button class="btn primary big block" id="chest-go" data-act="${left ? 'chest-next' : 'close'}">${left ? `NEXT CHEST (${left} LEFT)` : 'NICE'}</button>`;
  } });
  m.el.classList.add('chest-modal');
  m.next = () => { level = Math.min(...H().pendingChests); got = null; sfx('open'); m.refresh(); };
  m.open = async () => {
    if (busy || got) return;
    busy = true;
    const art = $('.chest-art', m.el), quiet = still();
    if (!quiet) { art.classList.add('shaking'); sfx('tick'); buzz([20, 60, 20, 60, 30]); await wait(650); }
    busy = false;
    if (!m.el.isConnected) return;
    got = E.claimChest(level);
    if (!got) { m.close(); render(true); toast('That chest was already opened on your other device.'); return; }
    line = say('chest');
    render(true);
    const at = centre($('.chest-box', m.el));
    burst(at, [...SPARK, '#fff8e0'], 56, 190); win(2); sfx('level'); buzz([40, 40, 120]);
    float(at, `+${got.gold} G`, 'gold', 120); setTimeout(() => sfx('coin'), 420);
  };
}
function bedtime() {
  const start = performance.now(), line = say('bedtime');
  const m = openModal({ title: 'NIGHTFALL', closable: false, onClose: () => A.ambience(false), render: () => `
    <canvas width="192" height="112" aria-label="The hero rests beside glowing coals"></canvas>
    <div class="rest-card"><p class="rest-line">${esc(line)}</p><h3>RESTING · HP RECOVERING</h3><p class="muted small">Tomorrow: ${esc(E.tomorrowFirst())}</p>
    ${!E.curfew().entry && ['open', 'warn'].includes(E.curfew().phase) ? '<button class="btn primary" id="bed-out" data-act="curfew-log" data-v="hit">LIGHTS OUT NOW</button>' : ''}<button class="text-btn" data-act="wake">Wake / Back to Camp</button></div>` });
  m.el.classList.add('nightfall');
  m.draw = (ms, reduced) => {
    const elapsed = (ms - start) / 1000, progress = reduced ? 1 : Math.min(1, elapsed / 3.6);
    X.drawNight($('canvas', m.el), E.rankLevel(), progress, reduced ? 0 : elapsed);
    if (progress === 1) m.el.classList.add('resting');
  };
  A.ambience(S().settings.ambient);
}
function penaltyZone(html) {
  const g = E.gate(), way = g.mode === 'holiday' ? 'one class or any movement, plus 2 quests' : [...g.reqs.map(r => r.what), `${g.target} fuel`, plural(D.FUEL.cursedQuests, 'quest')].join(' + ');
  const m = openModal({ title: 'PENALTY ZONE', icon: 'skull', closable: false, render: () => `
    <canvas class="desert" width="192" height="112" aria-label="Giant Desert Centipede"></canvas>
    <div class="system alarm form"><h3>PENALTY QUEST: SURVIVE</h3>${html}
    <p>Streak broken. Cursed: 0.75x XP.</p><p>To get out today: ${way}. Shrunk ones count. Lighting the fire gets back 75% of the Dropped Soul.</p></div>
    <button class="btn danger block" data-act="close">ENTER CAMP</button>` });
  m.el.classList.add('penalty');
  m.draw = (ms, reduced) => X.drawPenalty($('canvas', m.el), reduced ? 0 : ms / 1000);
  sfx('curse'); buzz([80, 50, 140]); flash('#ff2244');
  return m;
}
function heroPreview(preview = false) {
  const ranks = D.RANKS.slice().reverse();
  const m = openModal({ title: 'HERO RANKS', render: () => `<div class="ranks">${ranks.map(([level, name], i) => {
    const locked = level > E.rankLevel(), gated = locked && level <= H().level;
    return `<div class="well"><canvas class="${locked && !preview ? 'silhouette' : ''}" width="36" height="36" data-level="${level}" aria-label="${name}"></canvas>
      <h3 class="cyan">${name[0]}-RANK</h3><p class="small">Lv ${level}${ranks[i + 1] ? '–' + (ranks[i + 1][0] - 1) : '+'}</p>
      <span class="head ${locked ? 'muted' : 'gold'}">${gated ? 'GATED' : locked ? 'LOCKED' : 'OPEN'}</span></div>`;
  }).join('')}</div><h3 class="amber">WHAT S-RANK TAKES</h3>${sRankHtml()}<button class="btn" data-act="rank-toggle" aria-pressed="${preview}">${preview ? 'HIDE' : 'SHOW'} PREVIEW</button>` });
  m.toggle = () => { preview = !preview; m.refresh(); };
  m.draw = (ms, reduced) => m.el.querySelectorAll('canvas').forEach(c => X.drawHero(c, +c.dataset.level, false, reduced ? 0 : ms / 1000, []));
}
function floorTeleport() {
  const m = openModal({ title: 'FLOOR TELEPORT', icon: 'tent', render: () => D.FLOORS.map(f =>
    `<button class="btn ${f.id === S().tower.floor ? 'on' : ''}" data-act="floor" data-v="${f.id}" ${f.id > S().tower.unlocked ? 'disabled' : ''}>${f.id} · ${f.name} · ${f.id > S().tower.unlocked ? 'LOCKED LV ' + f.level : f.id === S().tower.floor ? 'HERE' : 'VISIT'}</button>`).join('') });
  m.select = floor => { if (E.teleport(floor)) { m.close(); render(); sfx('chime'); } };
}
function sanctuaryPreview() {
  let floor = S().tower.floor;
  const shop = structuredClone(S().shop);
  const m = openModal({ title: 'FLOOR & SANCTUARY', render: () => `<div class="preview-stage">
    <div class="scene"><canvas width="96" height="56"></canvas></div>
    <h3 class="cyan">${floor} · ${D.FLOORS[floor - 1].name}</h3>
    <div class="seg">${D.FLOORS.map(f => `<button class="btn ${floor === f.id ? 'on' : ''}" data-act="floor" data-v="${f.id}">${f.id}</button>`).join('')}</div></div>
    <p class="small muted">Preview only. No gold spent or changes saved.</p>
    <div class="chips">${D.COSMETICS.map(it => {
      const active = shop.equipped[it.slot].ids.includes(it.tint || it.id);
      return `<button class="btn ${active ? 'on' : ''}" data-act="try-item" data-v="${it.id}" aria-pressed="${active}">${img(it.icon, 32)}${esc(it.name)}</button>`;
    }).join('')}</div>` });
  m.select = n => { floor = n; m.refresh(); };
  m.tryItem = id => { E.equip(shop, D.COSMETICS.find(it => it.id === id)); m.refresh(); };
  m.after = () => X.Diorama.fit($('canvas', m.el));
  m.after();
  m.draw = (ms, reduced) => X.Diorama.preview($('canvas', m.el), {
    floor, items: campItems(shop), tint: shop.tint, level: D.FLOORS[floor - 1].level
  }, ms / 1000, reduced);
}

/* ---------- day rollover ---------- */
const seasonBanner = () => banner('NEW SEASON', 'Winter 2027, day one. Everyone starts at E-Rank.', { icon: 'crown', color: '#b366ff', sound: 'level', buzz: [60, 60, 200] });
async function syncDay() {
  if (E.checkSeason()) { applySettings(); render(true); await seasonBanner(); }
  const t = E.gameDay();
  if (t !== S().lastDay) { const ev = E.settle(t); render(true); await report(ev); }
  if (E.checkArmed()) {
    render();
    await banner('WINTER HARDCORE', 'Stakes are live', { color: '#ff6229', icon: 'skull', sound: 'curse', buzz: [80, 60, 160] });
    await openModal({ title: 'HARDCORE STAKES', icon: 'skull', color: '#b3401c', render: () => `<p>Winter quarter has started. From tonight:</p><ul class="rows"><li>Unsaved day<b class="red">-${D.PENALTY.missHp} HP, Cursed</b></li><li>Loose XP<b class="red">40% drops</b></li><li>Boss alive at its deadline<b class="red">-${D.PENALTY.bossHp} HP, -${D.PENALTY.bossXp} XP</b></li><li>Two late nights in a row<b class="red">-${D.CURFEW.missAgain} HP, streak gone</b></li><li>HP reaches 0<b class="red">Hollowed, -1 level</b></li></ul><p>The fire needs ${D.FUEL.target} fuel, today's trial, a real study block, and the workout on gym days. Habits alone won't light it.</p><p>You have ${plural(E.tokens(), 'Shrink Token')} and ${plural(E.shields(), 'Defer Shield')}. Keep them for days that are actually bad.</p><button class="btn primary big block" data-act="close">BEGIN WEEK 1</button>` }).done;
  }
}
async function report(ev) {
  if (!ev.length) return;
  const has = t => ev.some(e => e.type === t), boss = ev.filter(e => e.type === 'boss');
  if (has('hollow')) { shake(); flash('#e83b4a'); await banner('HOLLOWED', 'The fire went out', { color: '#e83b4a', icon: 'skull', sound: 'curse', buzz: [100, 60, 200] }); }
  if (boss.length) { shake(); flash('#e83b4a'); await banner('BOSS STRIKES', boss[boss.length - 1].name, { color: '#e83b4a', icon: 'boss_' + boss[boss.length - 1].sprite, sound: 'damage' }); }
  const line = e => {
    const d = `<span class="muted">${nice(e.d)}</span><br>`;
    if (e.type === 'miss' && e.n > 1) return [`<span class="muted">${nice(e.d)} to ${nice(e.to)}</span><br>Missed ${e.n} saves`, e.hp ? `-${e.hp} HP` : '', 'red'];
    if (e.type === 'miss') return [d + 'Missed the save' + (e.streak ? `, ${e.streak}-day streak lost` : '') + (e.soul ? `<br><span class="violet">${e.soul} XP dropped as a Soul</span>` : '') + (e.shattered ? `<br><span class="red">Dropped Soul shattered: ${e.shattered} XP</span>` : ''), e.hp ? `-${e.hp} HP` : '', 'red'];
    if (e.type === 'boss') return [d + `${esc(e.name)} struck`, [e.hp && `-${e.hp} HP`, e.xp && `-${e.xp} XP`].filter(Boolean).join('<br>'), 'red'];
    if (e.type === 'hollow') return [d + `HP hit 0. Now level ${e.level}.`, 'HOLLOW', 'red'];
    if (e.type === 'ward') return [d + 'Soul Ward absorbed the miss', 'SAFE', 'gold'];
    if (e.type === 'forge') return [d + `${D.PASSES.forgeDays} clean days, zero shrinks. ${e.token ? 'The forge made you a Shrink Token.' : 'Tokens were already full, so it paid out instead.'}`, e.token ? '+1 TOKEN' : `+${e.xp} XP<br>+${e.gold} G`, 'violet'];
    return [d + 'Rest Shrine, no penalty', 'SAFE', 'green'];
  };
  const rows = []; let run = null;
  for (const e of ev) {
    const plain = e.type === 'miss' && !e.soul && !e.shattered && !e.streak;
    if (plain && run) { run.n++; run.to = e.d; run.hp += e.hp; } else rows.push(plain ? run = { ...e, n: 1 } : e);
    if (!plain) run = null;
  }
  const h = H(), day = E.today();
  const next = h.hollow ? 'Save two days in a row to relight the fire at 60 HP.' : h.soul ? `Save today to reclaim ${Math.round(h.soul.xp * D.PENALTY.soulReclaim)} XP and lift the Curse.` : h.cursed && !day.saved ? 'Save today to lift the Curse.' : '';
  const summary = `<ul class="rows">${rows.map(line).map(([a, b, c]) => `<li><span>${a}</span><b class="${c}">${b}</b></li>`).join('')}</ul>${next ? `<p>${next}</p>` : ''}`;
  if (has('miss')) {
    UI.tab = 'camp'; showTab(); render(); $('#main').scrollTop = 0;
    await penaltyZone(`<p>Missed save: -${D.PENALTY.missHp} HP / 40% loose XP dropped on the first miss.</p>${summary}`).done;
  } else await openModal({ title: ev.every(e => e.type === 'forge') ? 'TOKEN FORGE' : 'WHILE YOU WERE AWAY', icon: boss.length ? 'soul' : has('forge') ? 'token' : 'tent', render: () => `${summary}<button class="btn primary big block" data-act="close">CONTINUE</button>` }).done;
}

/* ---------- settings ---------- */
function calibrateModal() {
  const names = { push: 'Push-ups in one set', pull: 'Pull-ups in one set', squat: 'Squats in one set' };
  openModal({ title: 'CALIBRATION', icon: 'dumbbell', render: () => {
    const h = H(), m = S().settings.maxes;
    return `<p class="small muted">Tiers climb on their own. Use this when a trial is way too easy or way too hard, not when you just don't feel like it.</p>
      <div class="section"><h3 class="amber">YOUR MAXES</h3>${Object.entries(names).map(([k, n]) => `<label class="f">${n}<input class="in" id="max-${k}" data-in="max" data-v="${k}" type="number" inputmode="numeric" min="0" max="999" value="${m[k]}"></label>`).join('')}
      <button class="btn" id="tier-suggest" data-act="tier-suggest">SET TIERS FROM THESE</button></div>
      <div class="section"><h3 class="amber">TRIAL TIERS</h3>${Object.entries(D.FAMILIES).map(([k, f]) => { const tier = h.familyTier[k] || 0;
        return `<div class="row tier-row"><span class="grow">${f.label}<br><span class="small muted">Tier ${tier}, ${tierAmount(f, tier)}</span></span><button class="btn sq" id="tier-${k}-down" data-act="tier" data-v="${k}" data-n="-1" aria-label="${f.label} down a tier"${tier ? '' : ' aria-disabled="true"'}>-</button><button class="btn sq" id="tier-${k}-up" data-act="tier" data-v="${k}" data-n="1" aria-label="${f.label} up a tier">+</button></div>`; }).join('')}</div>`;
  } });
}
const standalone = () => navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
function installHtml() {
  if (standalone()) return '';
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return `<div class="section"><h3 class="amber">INSTALL</h3>${UI.install ? '<button class="btn primary block" data-act="install">INSTALL APP</button>' : `<p>${ios ? 'In Safari, tap Share, then Add to Home Screen.' : 'Open the browser menu and choose Install app or Add to Home screen.'}</p>`}</div>`;
}
function poolModal() {
  openModal({ title: 'DAILY POOLS', icon: 'scroll', render: () => `<p>Changes apply to future rolls. One free reroll each day.</p>${D.PHASES.map(p => `<div class="section"><h3 class="amber">${p.name}</h3>
    ${S().templates.filter(t => t.pool && t.phase === p.id).map(t => `<button class="pool-item well" data-act="edit-pool" data-id="${t.id}">${esc(t.title)}</button>`).join('')}
    <button class="btn" data-act="edit-pool" data-v="${p.id}">+ ADD TO POOL</button></div>`).join('')}` });
}
function poolEditor(id, phase) {
  const t = S().templates.find(x => x.id === id) || { phase, title: '', shrink: '' };
  const m = openModal({ title: 'POOL QUEST', render: () => `
    <label class="f">QUEST<textarea class="in" maxlength="140" id="pool-title">${esc(t.title)}</textarea></label>
    <label class="f">SHRINK TO<input class="in" maxlength="140" id="pool-shrink" value="${esc(t.shrink)}"></label>
    <button class="btn good" data-act="save-pool">SAVE QUEST</button>` });
  m.submit = () => {
    if (!E.editPool(id, t.phase, $('#pool-title').value, $('#pool-shrink').value)) return nope($('#pool-title'), 'Name your quest.');
    m.close(); refreshTop();
  };
}
function scheduleEditor(cid) {
  const clock = n => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  const row = m => `<div class="well meeting section">
    <div class="row"><select class="in day" aria-label="Day">${[1, 2, 3, 4, 5, 6, 0].map(d =>
      `<option value="${d}"${d === m.day ? ' selected' : ''}>${DAYN[d]}</option>`).join('')}</select>
      <input class="in kind" aria-label="Meeting type" maxlength="24" value="${esc(m.kind)}"></div>
    <div class="two">${['start', 'end'].map(k => `<label class="f">${k.toUpperCase()}<input type="time" required class="in ${k}" value="${clock(m[k])}"></label>`).join('')}</div>
    <div class="row"><label class="grow"><input type="checkbox" ${m.zoom ? 'checked' : ''}> Zoom</label>
      <button class="btn" data-act="remove-class">REMOVE</button></div></div>`;
  const m = openModal({ title: 'CLASS SCHEDULE', render: () => `
    <label class="f">CLASS LABEL<input class="in" id="class-label" maxlength="32" value="${esc(S().schedule.labels[cid])}"></label>
    <div class="section" id="meetings">${S().schedule.blocks.filter(x => x.cid === cid).sort((a,b) => a.day - b.day || a.start - b.start).map(row).join('')}</div>
    <button class="btn" data-act="add-class">+ MEETING</button><button class="btn good" data-act="save-class">SAVE SCHEDULE</button>` });
  m.add = () => $('#meetings').insertAdjacentHTML('beforeend', row({ day: 1, start: 600, end: 650, kind: 'Lecture' }));
  m.submit = el => {
    const meetings = [...m.el.querySelectorAll('.meeting')].map(r => ({
      cid, day: +$('.day', r).value, kind: $('.kind', r).value.trim() || 'Class', zoom: $('[type=checkbox]', r).checked,
      start: $('.start', r).valueAsNumber / 60000, end: $('.end', r).valueAsNumber / 60000
    }));
    if (!E.setSchedule(cid, $('#class-label').value, meetings)) return nope(el, 'Enter a label and up to 20 meetings with end after start (4 AM – midnight).');
    m.close(); refreshTop(); render();
  };
}
function cloudHtml() {
  if (!cloud) return '<p>Cloud sync needs browser storage.</p>';
  const { connected, gistId, auto } = cloud.info;
  return `<div class="section"><h3 class="amber">CLOUD SYNC</h3>
    <p class="small muted">Optional. Use a GitHub token with Gists read/write only. The token stays in this browser. Secret Gists are unlisted, not private: anyone with the link can read your save.</p>
    <label class="f">GITHUB TOKEN<input id="sync-token" type="password" class="in" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${connected ? 'Paste to reconnect' : 'Gists read/write'}"></label>
    <label class="f">GIST ID (OPTIONAL)<input id="sync-id" class="in" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Auto-discover or create" value="${esc(gistId || '')}"></label>
    <button class="btn primary" data-act="sync-connect">CONNECT / AUTO-SETUP</button>
    <p class="small" id="sync-detail" role="status"></p>
    ${connected ? `<button class="switch" role="switch" aria-checked="${auto}" data-act="sync-auto"><span class="tog"></span>Auto-sync on change / open</button>
      <button class="btn good" data-act="sync-now">SYNC NOW</button>
      <button class="btn" data-act="sync-clear">Disconnect &amp; Clear Token</button>` : ''}</div>`;
}
function weekendSettings() {
  return `<p class="small muted">Keep wake targets near your 10 AM weekday rhythm. SRC hours may change on holidays. Belay Wall: Sunday–Thursday 5:30–9:30 PM.</p>
    ${['sat', 'sun'].map(key => {
      const name = key === 'sat' ? 'Saturday' : 'Sunday';
      const input = (field, label) => `<label class="f">${label}<input class="in" id="${key}-${field}" type="time" aria-label="${name} ${label}" required value="${S().settings.weekend[key][field]}"></label>`;
      return `<div class="well section meeting"><h3 class="cyan">${name}</h3>${input('wake', 'Wake target')}
        <div class="two">${input('open', 'SRC opens')}${input('close', 'SRC closes')}</div>
        <button class="btn" data-act="save-weekend" data-v="${key}">SAVE ${name.toUpperCase()}</button></div>`;
    }).join('')}<p class="small muted">Turn on Weekend Rest Mode in Next Up for just that Saturday or Sunday.</p>`;
}
function settingsModal() {
  const sw = (k, n, on, sub = '') => `<button class="switch" role="switch" id="sw-${k}" aria-checked="${on}" data-act="setting" data-v="${k}"><span class="tog"></span><span>${n}${sub ? `<br><span class="small muted">${sub}</span>` : ''}</span></button>`;
  const modal = openModal({ title: 'SETTINGS', icon: 'gear', render: () => {
    const s = S().settings, hard = E.hardcore();
    return `<div class="section"><h3 class="amber">STAKES</h3><div class="seg">${[['auto', 'AUTO'], ['safe', 'SAFE'], ['hard', 'HARDCORE']].map(([v, n]) => `<button class="btn ${s.stakes === v ? 'on' : ''}" data-act="stakes" data-v="${v}" aria-pressed="${s.stakes === v}">${n}</button>`).join('')}</div>
      <p class="small muted">${s.stakes === 'auto' ? `Auto arms penalties on Jan 4 and rests them after Mar 19. Right now: <span class="${hard ? 'red' : 'green'}">${hard ? 'hardcore' : 'safe'}</span>.` : hard ? 'Penalties are on every day, starting tonight.' : 'No penalties at all.'}</p></div>
    ${cloudHtml()}
    <div class="section"><h3 class="amber">DAILY RITUALS</h3>
      <button class="btn" data-act="pools">EDIT QUEST POOLS</button>
      <label class="f">BEDTIME TARGET<input type="time" class="in" data-in="bedtime" value="${s.bedtime}" required></label>${sw('ambient', 'Bedtime wind & embers', s.ambient)}</div>
    <div class="section"><h3 class="amber">TRAINING DAYS</h3><p class="small muted">The days you lift at the SRC. The workout is required on these, and pull-up trials only roll here.</p>
      <div class="week-days" role="group" aria-label="Gym days">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="btn ${s.gymDays.includes(d) ? 'on' : ''}" id="gym-${d}" data-act="gym-day" data-v="${d}" aria-pressed="${s.gymDays.includes(d)}" aria-label="${DAYN[d]}">${DAYN[d][0]}</button>`).join('')}</div>
      ${sw('ownsBands', 'I own resistance bands', s.ownsBands, 'Adds band trials to the pool.')}<button class="btn" data-act="calibrate">BASELINE CALIBRATION</button></div>
    <div class="section"><h3 class="amber">SHADOW HOUR</h3><p class="small muted">Lights out at 12:00 AM, or 1:30 AM on Friday and Saturday. Last Run warning 30 minutes before.</p>
      <label class="f">CURFEW CLOCK<select class="in" id="curfew-tz" data-in="tz">${D.CURFEW.zones.map(([v, n]) => `<option value="${v}"${s.curfewTz === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <p class="small muted">It reads ${clockLabel((E.curfew().m % 1440 + 1440) % 1440)} there right now. Quest days still turn over at 4 AM on this device's clock.</p></div>
    <div class="section"><h3 class="amber">TRAINING SANDBOX</h3><p class="small muted">Visual previews only. Your save is never touched.</p><button class="btn" data-act="sandbox" data-v="sanctuary">Preview Floor &amp; Sanctuary</button><div class="two">${[['dmg', 'TEST DAMAGE'], ['curse', 'CURSED'], ['hollow', 'HOLLOWED'], ['shield', 'SHIELD BREAK'], ['level', 'LEVEL UP'], ['boss', 'PREVIEW BOSS'], ['penalty', 'Preview Penalty Zone'], ['bed', 'Preview Bedtime'], ['hero', 'Preview Hero Ranks']].map(([v, n]) => `<button class="btn" data-act="sandbox" data-v="${v}">${n}</button>`).join('')}</div></div>
    <div class="section"><h3 class="amber">DAY COMPASS</h3>${sw('compassExpanded', 'Expand Day Compass', s.compassExpanded, 'Suggested windows never cost HP.')}
      ${weekendSettings()}</div>
    <div class="section"><h3 class="amber">CLASS SCHEDULE</h3>
      <p class="small muted">Edit labels, days, times and Zoom. Class days count toward the full-clear bonus.</p>
      ${D.CLASSES.map(c => `<button class="btn" data-act="sched" data-v="${c.id}"><span class="grow" style="color:${c.color}">${esc(S().schedule.labels[c.id])}</span>${S().schedule[c.id].map(d => DAYN[d]).join(' ') || 'EDIT'}</button>`).join('')}</div>
    <div class="section"><h3 class="amber">DISPLAY AND SOUND</h3><div>${sw('crt', 'CRT scanlines', s.crt)}${sw('reduced', 'Reduced motion', s.reduced)}${sw('sound', 'Sound', !s.muted)}${navigator.vibrate ? sw('haptics', 'Vibration', s.haptics) : ''}</div>
      <button class="btn" data-act="test-sound">TEST SOUND</button><p class="cyan" role="status" id="audio-status">Audio session: ${A.session()}</p>
      <p class="muted small">No chime? Check volume and Silent Mode.</p></div>
    <div class="section"><h3 class="amber">QUARTER WEEK</h3><select class="in" id="set-week" data-in="week" aria-label="Quarter week override"><option value="0">Auto (by date)</option>${D.ENCOUNTERS.map(e => `<option value="${e.week}"${s.week === e.week ? ' selected' : ''}>${e.week === 11 ? 'Finals' : 'Week ' + e.week}: ${e.start > S().lastDay && s.week !== e.week ? '???' : e.name}</option>`).join('')}</select></div>
    ${installHtml()}
    <div class="section"><h3 class="amber">SAVE DATA</h3><p class="small muted">Export a backup every week or so. Backups exclude sync credentials.</p><div class="btns"><button class="btn" data-act="export">EXPORT</button><button class="btn" data-act="import">IMPORT</button></div><button class="btn block" data-act="restore">RESTORE DEFAULT QUESTS</button><button class="btn danger block" data-act="reset">RESET SAVE</button></div>`;
  } });
  modal.after = syncStatus;
  syncStatus();
}
function applySettings() {
  const s = S().settings, c = document.documentElement.classList;
  c.toggle('crt', s.crt); c.toggle('reduced', still()); A.setMuted(s.muted);
}
async function copyText(t, field) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { field.focus(); field.select(); try { return document.execCommand('copy'); } catch (e2) { return false; } }
}
function exportModal() {
  const json = E.exportJSON();
  const m = openModal({ title: 'EXPORT SAVE', icon: 'chest', render: () => `<button class="btn primary block" data-act="dl">DOWNLOAD FILE</button><button class="btn block" data-act="copy">COPY TEXT</button><textarea class="in" id="ex-text" readonly aria-label="Save data">${esc(json)}</textarea>` });
  m.json = json;
}
function importModal() {
  openModal({ title: 'IMPORT SAVE', icon: 'chestOpen', render: () => `<label class="f">BACKUP FILE<input class="in" id="im-file" type="file" accept="application/json,.json,text/plain" data-in="file"></label><label class="f">OR PASTE TEXT<textarea class="in" id="im-text" spellcheck="false" autocapitalize="off"></textarea></label><button class="btn primary block" data-act="import-go">REPLACE CURRENT SAVE</button>` });
}
function bossPreview() {
  const all = [D.TRAINING_BOSS, ...D.ENCOUNTERS, ...D.ROAMING];
  let i = 0; const cv = document.createElement('canvas'), a = new X.BossActor(cv); cv.style.cssText = 'width:200px;height:200px';
  const m = openModal({ title: 'BOSS PREVIEW', icon: 'skull', onClose: () => { UI.preview = null; }, render: () => `<p class="small amber">May spoil future bosses.</p><div class="well" id="bp" style="display:grid;place-items:center;padding:12px"></div><p class="head" style="text-align:center">${all[i].name}<br><span class="small muted">${all[i].hp} HP</span></p><div class="btns"><button class="btn" data-act="bp" data-n="-1">PREV</button><button class="btn" data-act="bp" data-n="1">NEXT</button></div><div class="btns"><button class="btn danger" data-act="bp" data-v="hit">HIT</button><button class="btn primary" data-act="bp" data-v="kill">DEFEAT</button></div>` });
  m.after = () => $('#bp', m.el).append(cv); m.after();
  UI.preview = a; a.set(all[0].sprite, false);
  m.step = n => { i = (i + n + all.length) % all.length; a.shards = null; a.set(all[i].sprite, false); m.refresh(); };
  m.act = v => { if (a.dead) { a.shards = null; a.set(a.kind, false); return; } if (v === 'hit') { a.hit(); sfx('hit'); shake(); float(centre(cv), '-40', 'red'); } else { a.shatter(); sfx('bossDown'); shake(); burst(centre(cv), SPARK, 40, 170); } };
}
let fakeTimer = 0;
function fake(over, ms = 5000) {
  clearTimeout(fakeTimer); UI.fake = over; UI.tab = 'camp'; showTab(); $('#main').scrollTop = 0; render();
  fakeTimer = setTimeout(() => { UI.fake = null; render(); }, ms);
}
function sandbox(v) {
  if (v === 'penalty') return penaltyZone(`<p>Preview only. The real one costs ${D.PENALTY.missHp} HP and drops 40% of loose XP as a Soul.</p>`);
  if (v === 'bed') return bedtime();
  if (v === 'hero') return heroPreview(true);
  if (v === 'sanctuary') return sanctuaryPreview();
  if (v === 'boss') { bossPreview(); return; }
  while (top()) top().close();
  const at = { x: innerWidth / 2, y: innerHeight / 2 };
  if (v === 'dmg') { fake({ hp: 25 }); pain(at, 75, 0); }
  if (v === 'curse') { fake({ cursed: true, hp: 75 }); shake(); flash('#b366ff'); banner('CURSED', 'Preview only', { color: '#b366ff', icon: 'heartCursed', sound: 'curse' }); }
  if (v === 'hollow') { fake({ hp: 0, hollow: { trial: 0 }, streak: 0 }); shake(); flash('#e83b4a'); banner('HOLLOWED', 'Preview only', { color: '#e83b4a', icon: 'skull', sound: 'curse' }); }
  if (v === 'shield') { fake({ hp: 85 }); pain(at, 15, 20, 'shield'); banner('SHIELD BROKEN', 'Preview only', { color: '#7fb5ff', icon: 'shieldBroken' }); }
  if (v === 'level') { fake({ level: 7, streak: 7 }, 9000); win(3); banner('LEVEL UP!', 'Preview: the level 7 camp', { icon: 'crown', sound: 'level' }); }
}

/* ---------- actions: every data-act in the markup maps to one entry here ---------- */
function showTab() { TABS.forEach(([id]) => { $('#tab-' + id).hidden = id !== UI.tab; }); }
const tile = i => S().bingo.tiles[i];
const refreshTop = () => { if (top()) top().refresh(); };
function doTile(i, fn, el) { const at = centre(el), g = E.editTile(i, fn); refreshTop(); render(); bingoReward(g, at); }
const restLeft = () => UI.rest ? Math.max(0, Math.ceil((UI.rest.endAt - Date.now()) / 1000)) : 0;
const off = el => el.getAttribute('aria-disabled') === 'true';
let lock = null;
async function wake(on) {
  try {
    if (on && !lock && navigator.wakeLock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
    if (!on && lock) { const l = lock; lock = null; await l.release(); }
  } catch (e) { lock = null; }
}
const ACT = {
  strength: el => {
    const { f, v, group } = el.dataset;
    if (group) strengthView.group = group;
    if (f === 'group') {
      Object.assign(strengthView, { group: v, lift: '', pounds: false });
      const scores = $(`.lift-score[data-group="${v}"]`)?.closest('details');
      if (scores) scores.open = true;
    }
    if (f === 'lift') Object.assign(strengthView, { lift: v, pounds: !!v });
    if (f === 'metric') strengthView.estimated = v === 'max';
    if (f === 'mode') strengthView.pounds = v === 'lb';
    const card = $('#strength');
    card.innerHTML = timeline();
    if (group) card.scrollIntoView({ block: 'start' });
  },
  'strength-point': el => {
    $('#strength-readout').textContent = el.getAttribute('aria-label');
  },
  'save-weekend': el => {
    const key = el.dataset.v, read = field => $(`#${key}-${field}`).value;
    if (!E.setWeekend(key, { wake: read('wake'), open: read('open'), close: read('close') })) {
      return nope(el, 'Wake after 4 AM and before 12:30 PM. SRC must open from 4 AM onward and close later the same day.');
    }
    render(); toast('Weekend hours saved.');
  },
  'weekend-rest': el => {
    if (E.today().saved) return nope(el, 'Campfire is lit. Today is settled.');
    if (!E.toggleWeekendRest()) return E.restCostsShield() && !E.shields() ? nope(el, 'A second rest day costs a Defer Shield, and you are out.') : undefined;
    render(); if (E.today().weekendRest.on) praise('rest'); $('[data-act="weekend-rest"]').focus({ preventScroll: true });
  },
  'rest-checkin': () => {
    if (!E.restCheckIn()) return;
    render(); win(2);
    banner('RESTING', 'Checked in. Recovery counts today.', { icon: 'tent', color: '#93ebac', sound: 'save', praise: 'rest' });
  },
  fuel: () => { sfx('open'); fuelModal(); },
  curfew: () => { sfx('open'); curfewModal(); },
  'curfew-log': el => {
    const at = centre(el), r = E.logCurfew(el.dataset.v);
    if (!r) return nope(el, 'That night is already closed.');
    render(); refreshTop();
    if (r.r === 'hit') { sfx('chime'); burst(at, ['#b366ff', '#e0bfff', '#2de2e6'], 18, 90); praise('curfew', { note: `${plural(r.streak, 'night')} in a row. +${Math.round((D.CURFEW.aura - 1) * 100)}% XP ${E.rested() ? 'today' : 'tomorrow'}.` }); return; }
    if (r.hp) pain(at, r.hp, 0); else sfx('undo');
    toast(r.again ? `Two late ones in a row${r.dropped ? ', so the streak is gone' : ''}. Pick a bedtime now, while you still believe it.` : 'Thanks for being straight about it. No aura this time. One late night is fine, just not two.', { ms: 6000 });
    if (H().hollow && r.hp) banner('HOLLOWED', `The fire went out. Level ${H().level}.`, { color: '#e83b4a', icon: 'skull', sound: 'curse', buzz: [100, 60, 200] });
  },
  gaming: el => {
    const g = E.gaming();
    if (g.open) return toast(g.free ? 'Nothing owed today. Play.' : 'You trained today. Play all you want until Last Run.');
    nope(el, g.gym ? "Log today's workout first. A run or climb works too. Studying never locks this." : "Clear today's trial first, or log any real movement. Studying never locks this.");
  },
  passes: () => { sfx('open'); passesModal(); },
  waive: async el => {
    if (!E.liftWaived()) {
      if (!E.shields()) return nope(el, 'No Defer Shields left.');
      if (await ask('SKIP THE WORKOUT?', `Spends 1 Defer Shield (${E.shields()} left). Today's workout counts as covered and the games unlock. It also counts as a slip toward S-Rank.`, 'SPEND IT', { icon: 'shield' }) !== 'yes') return;
    }
    if (!E.waiveWorkout()) return nope(el, 'Nothing to skip. You already moved today, or the day is closed.');
    render(); sfx('defer'); toast(E.liftWaived() ? 'Workout covered. Actually rest.' : 'Shield back in your pocket.');
  },
  overdrive: el => {
    const at = centre(el), ok = E.toggleOverdrive(trainWeek(), el.dataset.s);
    if (ok === null) return nope(el, E.session(trainWeek(), el.dataset.s).done ? 'Session already cleared.' : 'Check off every set of it first.');
    render(); sfx(ok ? 'crit' : 'undo');
    if (ok) { burst(at, SPARK, 24, 120); buzz([30, 40, 60]); toast('Marked. It pays when you finish the session.'); }
  },
  recovery: el => {
    if (!E.checkRecovery(trainWeek(), el.dataset.s, el.dataset.v)) return nope(el, 'Check in after your first set of it.');
    sfx('tap'); render();
  },
  calibrate: () => { sfx('open'); calibrateModal(); },
  tier: el => {
    if (!E.calibrate(el.dataset.v, (H().familyTier[el.dataset.v] || 0) + +el.dataset.n)) return nope(el, 'That is as far as it goes.');
    sfx('tap'); refreshTop(); render();
  },
  'tier-suggest': () => { for (const [k, tier] of Object.entries(E.suggestTiers())) E.calibrate(k, tier); sfx('chime'); refreshTop(); render(); toast('Push, leg and pull-up tiers now match your maxes.'); },
  'gym-day': el => { const d = +el.dataset.v, days = S().settings.gymDays; E.setGymDays(days.includes(d) ? days.filter(x => x !== d) : [...days, d]); sfx('tap'); refreshTop(); render(); },
  guide: el => { sfx('open'); guideModal(el.dataset.s, el.dataset.e); },
  chest: () => { sfx('open'); chestModal(); },
  'chest-open': () => top().open(),
  'chest-next': () => top().next(),
  'rhythm-run': () => { ACT.tab($('#nav-train')); activityModal('run'); },
  'rhythm-focus': el => {
    const section = $('#' + el.dataset.v);
    section.focus({ preventScroll: true }); section.scrollIntoView({ block: 'start' });
  },
  compass: () => {
    S().settings.compassExpanded = !S().settings.compassExpanded;
    E.save(); $('#compass').innerHTML = compassHtml();
    $('.compass-head').focus({ preventScroll: true });
  },
  'sync-connect': async () => {
    const modal = top(), token = $('#sync-token').value, gistId = $('#sync-id').value;
    $('#sync-token').value = '';
    if (await cloud.sync({ token, gistId }) && modal.el.isConnected) modal.refresh();
  },
  'sync-now': () => cloud.sync(),
  'sync-auto': () => { cloud.auto(); refreshTop(); },
  'sync-clear': () => { cloud.disconnect(); refreshTop(); },
  sched: el => scheduleEditor(el.dataset.v),
  'add-class': () => top().add(),
  'remove-class': el => el.closest('.meeting').remove(),
  'save-class': el => top().submit(el),
  hits: () => { UI.hits = !UI.hits; render(); },
  pools: poolModal,
  'edit-pool': el => poolEditor(el.dataset.id, el.dataset.v),
  'save-pool': () => top().submit(),
  reroll: el => {
    if (!E.reroll(el.dataset.id)) return nope(el, 'No spare quest in this pool.');
    sfx('chime'); render(); toast('Swapped. Next free one is tomorrow.');
  },
  'test-sound': () => { const ok = A.test(); $('#audio-status').textContent = `Audio session: ${A.session()}${ok ? '' : ' / unavailable'}`; },
  teleport: floorTeleport,
  floor: el => top().select(+el.dataset.v),
  'try-item': el => top().tryItem(el.dataset.v),
  ranks: () => heroPreview(),
  'rank-toggle': () => top().toggle(),
  category: el => { UI.category = el.dataset.v; $('#shrine').innerHTML = shrineShop(); },
  bed: () => { top().close(); bedtime(); },
  wake: () => { top().close(); },
  close: () => { sfx('tap'); if (top()) top().close(); },
  answer: el => { sfx('tap'); top().close(el.dataset.v); },
  tab: el => { UI.tab = el.dataset.v; sfx('tab'); showTab(); $('#main').scrollTop = 0; render(); },
  mute: () => { const s = S().settings; s.muted = !s.muted; E.save(); applySettings(); renderHud(); if (!s.muted) sfx('chime'); },
  settings: () => { sfx('open'); settingsModal(); },

  phase: el => { UI.shut[el.dataset.v] = !UI.shut[el.dataset.v]; sfx('tap'); render(); },
  'q-done': el => { const at = centre(el), q = E.today().quests.find(x => x.id === el.dataset.id), fam = q?.trial?.family, tier = H().familyTier[fam], r = E.completeQuest(el.dataset.id);
    render(); if (!r) return;
    reward(r, at, 'chime', D.questPraise(q));
    const f = D.FAMILIES[fam], now = H().familyTier[fam];
    if (f && now > tier) toast(`${img('dumbbell', 16)}${f.label} tier ${now}. From here it's ${tierAmount(f, now)}.`, { ms: 5000 }); },
  'q-undo': el => { if (E.undoQuest(el.dataset.id)) { sfx('undo'); render(); } },
  'q-shrink': el => {
    const q = E.shrinkQuest(el.dataset.id); if (!q) return;
    if (q.fail) return nope(el, `No Shrink Tokens left. ${D.PASSES.forgeDays} saved days without one forges the next.`);
    sfx('tap'); render(); toast(`${img('token', 16)}${q.shrunk ? 'Shrunk' : 'Back to full size'}. ${plural(E.tokens(), 'token')} left.`);
  },
  'q-defer': async el => {
    const id = el.dataset.id, at = centre(el);
    const q = E.today().quests.find(x => x.id === id), hard = E.hardcore();
    if (q?.trial) {
      if (!E.shields()) return nope(el, 'No Defer Shields left. Do it, or shrink it.');
      if (await ask('COVER THIS TRIAL?', `Spends 1 Defer Shield (${E.shields()} left). The gate counts it, your tier stays put, and it pays no XP.`, 'SPEND IT', { icon: 'shield' }) !== 'yes') return;
    } else if (!E.shields()) {
      const v = await ask('NO SHIELDS LEFT', hard ? `Deferring now is a Shield Break: -${D.PENALTY.shieldHp} HP, -${D.PENALTY.shieldXp} XP, and tomorrow's flame multiplier drops to 1.0x.` : `In hardcore this would cost ${D.PENALTY.shieldHp} HP, ${D.PENALTY.shieldXp} XP and tomorrow's multiplier. Safe mode takes nothing.`, 'BREAK THE SHIELD', { danger: true, icon: 'shieldBroken', alt: q && !q.shrunk && E.tokens() ? 'SHRINK IT INSTEAD' : '' });
      if (v === 'alt') { E.shrinkQuest(id); render(); return; }
      if (v !== 'yes') return;
    }
    const r = E.deferQuest(id); if (!r || r.fail) return;
    render();
    if (!r.broke) { sfx('defer'); buzz(25); float(at, r.trial ? 'COVERED' : 'DEFERRED', 'gold'); toast(`${img('shield', 16)}${r.trial ? 'Covered' : 'Moved to tomorrow'}. ${plural(E.shields(), 'Shield')} left.`); return; }
    pain(at, r.hp, r.xp, 'shield');
    banner('SHIELD BROKEN', r.safe ? 'Safe mode: no damage taken' : [r.hp && `-${r.hp} HP`, r.xp && `-${r.xp} XP`, '1.0x tomorrow'].filter(Boolean).join(', '), { color: '#7fb5ff', icon: 'shieldBroken' });
    if (r.hollow) banner('HOLLOWED', `The fire went out. Level ${H().level}.`, { color: '#e83b4a', icon: 'skull', sound: 'curse', buzz: [100, 60, 200] });
  },
  'q-del': async el => {
    const q = E.today().quests.find(x => x.id === el.dataset.id); if (!q) return;
    const v = q.core ? await ask('DELETE DAILY QUEST?', `"${esc(q.title)}"<br><br>Deleting a daily gives up today's full-clear bonus.`, 'JUST TODAY', { alt: 'EVERY DAY', danger: true }) : await ask('DELETE QUEST?', `"${esc(q.title)}"`, 'DELETE', { danger: true });
    if (v) { E.deleteQuest(q.id, v === 'alt'); sfx('undo'); render(); }
  },
  'add-open': () => { UI.add = { title: '', shrink: '', phase: phaseNow(), tier: 'M', repeat: false }; sfx('open'); render(); $('#add-title').focus(); },
  'add-close': () => { UI.add = null; sfx('tap'); render(); },
  'add-repeat': () => { UI.add.repeat = !UI.add.repeat; sfx('tap'); render(); },
  'add-save': () => { if (!UI.add.title.trim()) { nope($('#add-title'), 'Give the quest a name first.'); $('#add-title').focus(); return; } E.addQuest(UI.add); UI.shut[UI.add.phase] = false; UI.add = null; sfx('chime'); toast(`${img('star', 16)}Quest added.`); render(); },

  living: el => {
    const v = E.toggleLiving(el.dataset.v);
    if (v === null) { nope(el, 'Already finished. Undo the class to change it.'); return; }
    sfx(v ? 'living' : 'livingOff'); buzz(v ? 30 : 12); if (v) burst(centre(el), ['#b366ff', '#e0bfff', '#6a35a8'], 16, 90); render();
  },
  learn: el => {
    const id = el.dataset.v, at = centre(el);
    if (E.today().learn[id].done) { if (E.undoLearn(id)) { sfx('undo'); render(); } else nope(el, 'Already banked by the campfire.'); return; }
    const r = E.completeLearn(id); render(); reward(r, at, r.living ? 'living' : 'chime', r.all ? '' : r.living ? 'living' : 'study');
    if (r.all) banner('ALL FOUR CLASSES', 'Guaranteed critical hit', { icon: 'crown', color: '#2de2e6', praise: 'crit' });
    if (r.discipline) banner('DISCIPLINE FULL', `${r.a.heal ? `+${r.a.heal} HP, ` : ''}+${D.REWARD.discipline.gold} gold`, { icon: 'potion', color: '#b366ff', sound: 'living' });
  },

  't-len': el => { UI.mins = el.dataset.v === 'custom' ? 'custom' : +el.dataset.v; sfx('tap'); render(); },
  't-start': el => { const m = UI.mins === 'custom' ? Math.floor(+UI.custom) : UI.mins; if (!(m >= 10 && m <= 180)) { nope(el, 'Pick 10 to 180 minutes.'); return; } E.startTimer(m); wake(true); sfx('timer'); render(); },
  't-pause': () => { E.pauseTimer(); wake(!!S().timer.running); sfx('tap'); render(); },
  't-drop': async () => { if (await ask('ABANDON SPRINT?', 'No penalty. No XP either. Sometimes that is the right call.', 'ABANDON', { no: 'KEEP GOING', danger: true, icon: 'hourglass' })) { E.dropTimer(); wake(false); sfx('undo'); render(); } },
  save: el => saveDay(el),
  quarter: async el => {
    const q = E.quarterStats(), r = E.claimQuarter(); if (!r) return;
    burst(centre(el), SPARK, 50, 200); win(4); render(); await banner('QUARTER CLEAR', `+${r.xp} XP, +${r.gold} gold`, { icon: 'chestOpen', sound: 'bossDown', buzz: [60, 60, 200] });
    openModal({ title: 'WINTER 2027', icon: 'chestOpen', color: '#b07a1e', render: () => `<ul class="rows">${[['Days saved', q.saved], ['Days missed', q.missed], ['Quests done', q.quests], ['Classes logged', q.learn], ['Workouts', q.workouts], ['Trials cleared', q.trials], ['Overdrives cleared', q.overdrives], ['Red Gates beaten', q.redGates], ['Bosses slain', q.kills], ['XP earned', q.xp], ['Best push-ups', q.push], ['Best pull-ups', q.pull]].map(([a, b]) => `<li><span>${a}</span><b class="gold">${b}</b></li>`).join('')}</ul><button class="btn primary big block" data-act="close">SPRING AWAITS</button>` });
  },

  week: el => { UI.week = +el.dataset.v; UI.exercise = ''; sfx('tab'); render(); },
  split: el => { UI.card = +el.dataset.v; UI.exercise = ''; sfx('tab'); render(); },
  legacy: el => { UI.legacy = el.dataset.v; render(); },
  expand: el => { UI.exercise = UI.exercise === el.dataset.e ? '' : el.dataset.e; render(); },
  swap: el => swapModal(el.dataset.s, el.dataset.e),
  machine: machineModal,
  'save-machine': el => {
    const name = $('#machine-name').value.trim();
    if (!name) return nope($('#machine-name'), 'Enter a machine name.');
    if (!E.logMachine(name, +$('#machine-lb').value, +$('#machine-reps').value)) return nope(el, 'Enter a positive weight up to 5000 lb and 1–9999 whole reps.');
    Object.assign(strengthView, { group: 'H', lift: '', pounds: false });
    top().close(); sfx('tap'); toast('Set logged · STATS → OTHER');
  },
  'pick-swap': el => top().pick(el.dataset.v || $('#swap-name').value),
  activity: el => {
    if (top() && el.dataset.v) top().close();
    activityModal(el.dataset.v);
  },
  choice: el => {
    for (const b of el.parentElement.children) { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); }
    top().update();
  },
  miles: el => { $('#miles').value = el.dataset.v; },
  toggle: el => el.setAttribute('aria-checked', el.getAttribute('aria-checked') !== 'true'),
  'log-activity': el => top().submit(el),
  'quick-core': el => {
    const at = centre(el), r = E.logActivity({ kind: 'sport', type: 'Core & Stretch', minutes: 15, intensity: 'Light' });
    if (!r) return nope(el, 'Could not log Core & Stretch.');
    top()?.close(); render(); reward(r, at, 'chime', 'stretch', '15 min logged. You can undo it in Train until you bank.');
  },
  stretch: el => {
    const at = centre(el), r = E.toggleStretch(trainWeek(), el.dataset.s, +el.dataset.i);
    if (!r) return nope(el, 'This stretch is locked.');
    render();
    if (r.bonus) { reward(r.bonus, at); if (!r.bonus.stretch) stretchBanner(r.bonus); }
    else { sfx(r.checked ? 'tick' : 'undo'); if (r.checked) praise('stretch'); }
  },
  'undo-activity': el => { if (E.undoActivity(el.dataset.id)) { sfx('undo'); render(); refreshTop(); } },
  set: el => { const { s, e, i } = el.dataset, v = E.toggleSet(trainWeek(), s, e, +i); if (v === null) { nope(el, 'Session already cleared.'); return; } sfx(v ? 'tick' : 'undo'); buzz(15); render(); },
  ex: el => { const v = E.toggleExercise(trainWeek(), el.dataset.s, el.dataset.e); if (v === null) { nope(el, 'Session already cleared.'); return; } sfx(v ? 'chime' : 'undo'); buzz(15); render(); },
  finish: el => {
    const at = centre(el), r = E.finishSession(trainWeek(), el.dataset.s);
    if (!r) return nope(el, 'Check off every exercise and add reps for each weight.');
    render(); reward(r, at);
    banner('SESSION CLEAR', `CRIT +${r.a.xp} XP / ${r.a.dmg} DMG / +${r.a.gold} G`, { icon: 'dumbbell', color: '#4ce062', praise: 'workout' });
    if (r.overdrive) banner('OVERDRIVE CLEARED', `+${r.overdrive.a.xp} XP / ${r.overdrive.a.dmg} DMG / +${r.overdrive.a.gold} G`, { icon: 'skull', color: '#ffae33', praise: 'overdrive' });
    if (r.records.length) banner('NEW PR', r.records.join(' / '), { icon: 'crown', sound: 'level', praise: 'pr' });
  },
  repeat: el => { if (E.repeatSession(trainWeek(), el.dataset.s)) { sfx('open'); render(); } else nope(el, 'Cleared today. Repeat it from tomorrow.'); },
  pr: el => {
    const f = $('#pr-' + el.dataset.v), at = centre(el), r = E.logPR(el.dataset.v, f.value);
    if (!r) { nope(f, 'Enter your reps first.'); return; }
    f.value = ''; render();
    if (r.isPR) { reward(r, at, 'crit'); win(3); banner('NEW PR', `${E.bestPR(el.dataset.v)} ${el.dataset.v === 'push' ? 'push-ups' : 'pull-ups'}, up from ${r.old}. +${r.a.xp} XP`, { icon: 'crown', sound: 'level', buzz: [40, 40, 120], praise: 'reps' }); }
    else { sfx('chime'); toast(`Logged. Best is still ${r.old}. Testing it takes nerve too.`); }
  },
  'pr-undo': () => { if (E.undoPR()) { sfx('undo'); render(); } },
  'r-start': el => { const s = +el.dataset.v; UI.rest = { total: s, endAt: Date.now() + s * 1000, hold: el.dataset.hold }; wake(true); sfx('timer'); render(); },
  'r-stop': () => { UI.rest = null; if (!S().timer) wake(false); sfx('tap'); render(); },

  tile: el => { sfx('open'); tileModal(+el.dataset.v); },
  'list-all': () => { UI.listAll = !UI.listAll; sfx('tap'); render(); },
  'tile-edit': () => { sfx('tap'); const m = top(); m.toggleEdit(); render(); },
  'tile-icon': el => { tile(+el.dataset.v).icon = el.dataset.n; E.save(); sfx('tap'); refreshTop(); },
  'tile-once': el => { const was = tile(+el.dataset.v).done; if (was) sfx('undo'); doTile(+el.dataset.v, t => { t.done = !was; }, el); },
  'tile-n': el => { if (off(el)) { nope(el); return; } const n = +el.dataset.n; sfx(n > 0 ? 'chime' : 'undo'); buzz(12); doTile(+el.dataset.v, t => { t.count = Math.max(0, Math.min(9999, t.count + n)); }, el); },
  sub: el => { const j = +el.dataset.j; sfx(tile(+el.dataset.v).subs[j].d ? 'undo' : 'chime'); doTile(+el.dataset.v, t => { t.subs[j].d = !t.subs[j].d; }, el); },
  'sub-add': el => { const t = tile(+el.dataset.v); t.subs.push({ t: '', d: false }); E.save(); sfx('tap'); refreshTop(); const f = $('#sub-' + (t.subs.length - 1)); if (f) f.focus(); },
  'sub-del': el => { const t = tile(+el.dataset.v); t.subs.splice(+el.dataset.j, 1); E.save(); sfx('undo'); refreshTop(); },
  focus: el => { if (!E.toggleFocus(+el.dataset.v)) { nope(el, 'Two focus tiles already. Unstar one first.'); return; } sfx('coin'); refreshTop(); render(); },

  buy: el => {
    const at = centre(el), r = E.buy(el.dataset.v); if (!r) return;
    if (r.fail) { nope(el, /^RESTOCK/.test(r.fail) ? `Next shield in stock in ${r.fail.slice(8).toLowerCase()}.` : /^FEAT/.test(r.fail) ? 'Not for sale. Earn it.' : { 'NEED GOLD': 'Not enough gold yet.', 'HP FULL': 'HP is already full.', 'MAX 3': 'You can hold 3 at most.', HOLLOWED: 'Tonics do nothing while Hollowed. Finish the trial.' }[r.fail]); return; }
    render(); sfx(r.equip ? 'living' : 'coin'); buzz(25); burst(at, SPARK, 18, 90);
    if (r.heal) float(at, `+${r.heal} HP`, 'green'); else if (!r.equip) float(at, `-${r.it.cost} G`, 'gold');
  },
  logs: () => { UI.logs += 14; sfx('tap'); render(); },

  stakes: el => { S().settings.stakes = el.dataset.v; E.save(); sfx('tap'); render(); refreshTop(); },
  setting: el => { const k = el.dataset.v, s = S().settings; if (k === 'sound') s.muted = !s.muted; else s[k] = !s[k]; E.save(); applySettings(); sfx('tap'); if (k === 'haptics') buzz(30); if (k === 'compassExpanded' || k === 'ownsBands') render(); else renderHud(); refreshTop(); },
  sandbox: el => sandbox(el.dataset.v),
  bp: el => { const m = top(); if (el.dataset.n) { sfx('tab'); m.step(+el.dataset.n); } else m.act(el.dataset.v); },
  restore: () => { E.restoreQuests(); sfx('chime'); toast('Default quests are back from tomorrow.'); },
  install: async () => { const p = UI.install; if (!p) return; UI.install = null; p.prompt(); await p.userChoice; refreshTop(); },
  export: () => { sfx('open'); exportModal(); },
  import: () => { sfx('open'); importModal(); },
  dl: () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([top().json], { type: 'application/json' })); a.href = u; a.download = `quest-log-${S().lastDay}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); sfx('coin'); toast('Backup file created.'); },
  copy: async () => { const ok = await copyText(top().json, $('#ex-text')); sfx(ok ? 'coin' : 'error'); toast(ok ? 'Copied.' : 'Copy was blocked. Select the text and copy it by hand.', { bad: !ok }); },
  'import-go': async el => {
    const text = $('#im-text').value.trim(); if (!text) { nope(el, 'Choose a file or paste a backup first.'); return; }
    if (!await ask('REPLACE SAVE?', 'The backup replaces this device’s save and disconnects cloud sync. The Gist is not erased.', 'REPLACE', { danger: true })) return;
    const r = E.importJSON(text); if (r.error) { nope(el, r.error); return; }
    cloud?.disconnect();
    while (top()) top().close();
    applySettings(); render(); sfx('level'); toast(r.wiped ? 'Restored. That backup was from before Jan 4, so its progress was reset for the new season.' : 'Save restored.', { ms: r.wiped ? 7000 : 3200 }); syncDay();
  },
  reset: async () => {
    if (!await ask('RESET SAVE?', 'Local progress will be erased and cloud sync disconnected. The Gist is not erased.', 'CONTINUE', { danger: true, icon: 'skull' })) return;
    if (!await ask('LAST CHANCE', 'There is no undo. Export first if you might want this back.', 'ERASE EVERYTHING', { danger: true, icon: 'skull' })) return;
    while (top()) top().close();
    cloud?.disconnect(); E.reset(); Object.assign(UI, { tab: 'camp', week: 0, card: 0, add: null, rest: null, find: '' }); wake(false); applySettings(); showTab(); render(); sfx('curse'); intro();
  },
  update: () => { UI.updating = true; if (UI.waiting) UI.waiting.postMessage('SKIP_WAITING'); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (f) f(el, e);
});

const IN = {
  machine: el => {
    const last = S().machineLog.findLast(m => m.name === el.value.trim());
    for (const f of ['lb', 'reps']) $('#machine-' + f).placeholder = last?.[f] ?? '';
  },
  bedtime: el => { if (el.validity.valid && el.value) { S().settings.bedtime = el.value; E.save(); updateDusk(); } },
  actual: el => {
    const { s, e, i, f } = el.dataset;
    if (!E.setActual(trainWeek(), s, e, +i, f, el.value)) {
      el.value = E.session(trainWeek(), s).actual[e][i][f] ?? '';
      nope(el, f === 'lb' ? 'Weight: 0-5000 lb.' : 'Enter 1-9999 whole reps or seconds.');
    }
    const x = E.session(trainWeek(), s);
    $('.lift-best', el.closest('.ex')).textContent = liftImprovement(x, e, E.liftHistory().get(x.swaps[e] || D.EXERCISES[e].name));
  },
  add: el => { UI.add[el.dataset.f] = el.value; },
  topic: el => E.setLearnText(el.dataset.v, 'topic', el.value),
  note: el => E.setLearnText(el.dataset.v, 'note', el.value),
  custom: el => { UI.custom = el.value; },
  max: el => { if (el.value !== '' && !E.setMax(el.dataset.v, +el.value)) nope(el, 'Whole reps, 0 to 999.'); },
  tz: el => { S().settings.curfewTz = el.value; E.save(); sfx('tap'); render(); refreshTop(); },
  find: el => { UI.find = el.value; $('#notes').innerHTML = notesHtml(); },
  tile: el => {
    const t = tile(+el.dataset.v), f = el.dataset.f;
    if (f === 'target') t.target = Math.max(1, Math.min(9999, Math.floor(+el.value) || 1));
    else if (f === 'type') { t.type = el.value; refreshTop(); }
    else t[f] = el.value;
    E.save();
  },
  sub: el => { tile(+el.dataset.v).subs[+el.dataset.j].t = el.value; E.save(); },
  week: el => { S().settings.week = +el.value; UI.week = 0; E.save(); sfx('tap'); render(); },
  file: async el => { const f = el.files[0]; if (!f) return; if (f.size > 2e7) { nope(el, 'That file is too large.'); return; } $('#im-text').value = await f.text(); sfx('tap'); }
};
document.addEventListener('input', e => { const f = IN[e.target.dataset && e.target.dataset.in]; if (f) f(e.target); });
document.addEventListener('keydown', e => {
  if (e.target.dataset?.act === 'strength-point' && ['Enter', ' '].includes(e.key)) {
    e.preventDefault(); ACT['strength-point'](e.target); return;
  }
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  if (e.target.id === 'add-title' || e.target.id === 'add-shrink') ACT['add-save'](); else e.target.blur();
});

/* ---------- clocks and the frame loop ---------- */
function tick() {
  const minute = Math.floor(Date.now() / 6e4);
  if (UI.hudMinute !== minute) { UI.hudMinute = minute; keepFocus($('#hud'), renderHud); } else updateDusk();
  checkCurfew();
  if (UI.tab === 'camp' && UI.compassMinute % 60 !== new Date().getMinutes()) $('#compass').innerHTML = compassHtml();
  const t = S().timer;
  if (t) {
    const l = E.timerLeft();
    if (t.running && l <= 0) {
      const r = E.finishTimer(); wake(false); render();
      reward(r, centre($('#btn-save')), 'timer'); buzz([100, 60, 100, 60, 200]);
      praise('sprint', { note: `Sprint done, +${r.a.xp} XP`, ms: 9000 });
    } else if ($('#t-clock')) { $('#t-clock').textContent = mmss(l); $('#t-bar').style.width = `calc((100% - 6px)*${(1 - l / t.total).toFixed(3)})`; if (t.running) $('#t-glass img').src = X.url(l % 2 ? 'hourglass2' : 'hourglass'); }
  }
  if (UI.rest) {
    const l = restLeft();
    if ($('#hold-clock')) $('#hold-clock').textContent = mmss(l);
    if (!l) { const hold = UI.rest.hold; UI.rest = null; if (!S().timer) wake(false); sfx('timer'); buzz([80, 50, 80]); toast(`${img('dumbbell', 16)}${hold ? 'Hold complete. Switch sides or move on.' : 'Rest over. Next set.'}`); if (UI.tab === 'train') render(); }
    else if ($('#r-clock')) { if (l <= 3 && $('#r-clock').textContent !== mmss(l)) sfx('tick'); $('#r-clock').textContent = mmss(l); $('#r-bar').style.width = `calc((100% - 6px)*${(1 - l / UI.rest.total).toFixed(3)})`; $('#r-glass img').src = X.url(l % 2 ? 'hourglass2' : 'hourglass'); }
  }
}
const dust = $('#dust'), dctx = dust.getContext('2d'); let motes = [];
function sizeDust() { dust.width = Math.ceil(innerWidth / 3); dust.height = Math.ceil(innerHeight / 3); motes = Array.from({ length: Math.min(46, Math.round(dust.width * dust.height / 900)) }, () => ({ x: Math.random() * dust.width, y: Math.random() * dust.height, v: 1.5 + Math.random() * 5, p: Math.random() * 6.28, hot: Math.random() < 0.4 })); }
function drawDust(t, dt) {
  dctx.clearRect(0, 0, dust.width, dust.height);
  const cold = view().cursed;
  motes.forEach(m => {
    m.y += (cold ? m.v : -m.v) * dt; if (m.y < -2) m.y = dust.height; if (m.y > dust.height + 2) m.y = 0;
    dctx.globalAlpha = 0.25 + 0.3 * Math.sin(t * 1.4 + m.p) ** 2;
    dctx.fillStyle = m.hot ? (cold ? '#b366ff' : '#ff9a3d') : '#5f8f9e';
    dctx.fillRect(Math.round(m.x + Math.sin(t * 0.7 + m.p) * 3), Math.round(m.y), 1, 1);
  });
}
let last = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  if (document.hidden || ms - last < 78) return;
  const t = ms / 1000, dt = Math.min(0.2, (ms - last) / 1000), q = still(); last = ms;
  X.Diorama.tick(t, q);
  if (UI.tab === 'camp') actor.draw(t, q);
  if (UI.tab === 'stats' && shelfActor.canvas.isConnected) shelfActor.draw(t, q);
  if (UI.preview) UI.preview.draw(t, q);
  const h = view();
  X.drawHero(avatar, UI.heroLevel, h.cursed, q ? 0 : t);
  if (UI.tab === 'stats') X.drawHero($('#character'), UI.heroLevel, h.cursed, q ? 0 : t);
  top()?.draw?.(ms, q);
  if (!q) drawDust(t, dt); else dctx.clearRect(0, 0, dust.width, dust.height);
}

/* ---------- boot ---------- */
async function intro() {
  if (S().flags.intro) return;
  await openModal({ title: 'QUEST LOG 2027', icon: 'camp', color: '#b05a1a', render: () => `<ul class="rows" style="text-align:left"><li><span>Finish quests, classes and workouts. The XP stays <span class="amber">loose</span>.</span></li><li><span>Light the campfire to bank it and close the day. That takes a study block, today's trial, and the workout on gym days. The day turns over at 4 AM.</span></li><li><span>${E.hardcore() ? `Penalties are live: an unsaved day costs ${D.PENALTY.missHp} HP.` : 'Penalties stay off until Jan 4, and all progress resets that night. So break things.'}</span></li><li><span>Set your gym days and class times in Settings.</span></li></ul><button class="btn primary big block" data-act="close">ENTER CAMP</button>` }).done;
  E.finishIntro();
}
function serviceWorker() {
  if (!('serviceWorker' in navigator) || !/^http/.test(location.protocol)) return;
  const offer = w => { UI.waiting = w; toast('<span>New version ready.</span><button class="btn primary" data-act="update">UPDATE</button>', { keep: true }); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (UI.updating) location.reload(); });
  navigator.serviceWorker.register('./sw.js').then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => { /* the app still works online */ });
}
function localRaw() { try { return localStorage.getItem(E.KEY) || ''; } catch (e) { return ''; } }
async function boot() {
  document.body.style.backgroundImage = `url(${X.texture('brick')})`;
  document.documentElement.style.setProperty('--tx', `url(${X.texture('panel')})`);
  const blocked = () => toast('This browser is blocking storage. Progress will be lost when you close the page.', { bad: true, ms: 9000 });
  let ready = false;
  E.onEmit((event, floors) => {
    if (event === 'memory') blocked();
    if (event === 'changed') cloud?.changed();
    if (event === 'synced' && ready) {
      if (floors?.length) floorBanners(floors);
      const drafts = ['push', 'pull'].map(k => $('#pr-' + k)?.value);
      applySettings(); render();
      drafts.forEach((v, i) => { if (v) $('#pr-' + ['push', 'pull'][i]).value = v; });
      if (S().lastDay !== E.gameDay()) syncDay();
    }
  });
  const before = localRaw();
  E.load(E.gameDay());
  const wiped = before && !before.includes(D.SEASON.id) && S().seasonWipeId === D.SEASON.id;
  if (!E.memoryOnly) cloud = window.QuestSync.create(E, localStorage, syncStatus);
  const pull = cloud?.pull();
  if (pull && E.gameDay() !== S().lastDay) await pull;
  applySettings(); sizeDust();
  const target = E.gameDay(), ev = target !== S().lastDay ? E.settle(target) : [];
  showTab(); render(); E.save(); ready = true;
  if (E.memoryOnly) blocked();
  requestAnimationFrame(frame);
  setInterval(tick, 500); setInterval(() => { if (!document.hidden) syncDay(); }, 30000);
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) return;
    if (S().timer?.running) wake(true);
    const pull = cloud?.pull();
    if (pull && E.gameDay() !== S().lastDay) await pull;
    tick(); syncDay();
  });
  addEventListener('online', () => { if (cloud?.info.auto) cloud.sync(); });
  addEventListener('offline', () => cloud?.offline());
  addEventListener('resize', () => {
    sizeDust(); X.Diorama.fit(campCanvas);
    document.querySelectorAll('#recap-scene canvas, .preview-stage canvas').forEach(c => X.Diorama.fit(c));
  });
  addEventListener('storage', e => {
    cloud?.storageChanged(e.key);
    if (e.key === E.KEY) { E.load(E.gameDay()); applySettings(); render(true); }
  });
  if (mq.addEventListener) mq.addEventListener('change', applySettings);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); UI.install = e; });
  addEventListener('appinstalled', () => { UI.install = null; });
  if (standalone() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (S().timer && S().timer.running) wake(true);
  serviceWorker();
  await intro();
  if (wiped) await seasonBanner();
  await report(ev);
  await syncDay();
}
boot();
})();
