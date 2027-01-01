/* v1.7 rules: the wipe, quarter pacing, trials, Overdrive, tokens, curfew and feats. Run with node --test. */
const test = require('node:test');
const assert = require('node:assert/strict');
process.env.TZ = 'America/Los_Angeles';
global.window = global;
let clock = Date.UTC(2026, 11, 20, 20);
Date.now = () => clock;
let store = new Map();
global.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) };
require('../data.js');
require('../sync.js');
require('../app.js');
const E = QuestEngine, D = QDATA, Q = QuestSync, ID = 'winter2027_jan4';
const epoch = Date.parse('2027-01-04T08:00:00Z');
const pst = (day, h, m = 0) => Date.parse(day + 'T00:00:00-08:00') + (h * 60 + m) * 60000;
const copy = () => JSON.parse(JSON.stringify(E.S));
const trial = (i = 0) => E.today().quests.find(q => q.id === `trial-${E.S.lastDay}-${i}`);
function start(day, raw) {
  store = new Map(raw ? [[E.KEY, JSON.stringify(raw)]] : []);
  clock = pst(day, 9);
  E.load(day); E.today();
  E.S.created = E.addDays(day, -1); E.save();
}
function next(day = E.addDays(E.S.lastDay, 1)) { clock = pst(day, 9); return E.settle(day); }
function workout(id = E.S.nextGym, overdrive = true) {
  const w = Math.max(1, Math.min(10, E.weekOf()));
  if (E.S.sessions[`W${w}-${id}`]?.done) E.repeatSession(w, id);
  const x = E.session(w, id);
  for (const e in x.sets) E.toggleExercise(w, id, e);
  if (overdrive) E.toggleOverdrive(w, id);
  return E.finishSession(w, id);
}
const used = () => ({
  v: 2, lastDay: '2027-01-03', created: '2026-12-20',
  hero: { level: 7, xp: 90, gold: 900, hp: 40, streak: 6, best: 6, saves: 12, wards: 2, claimedChests: [2, 3], pendingChests: [4], chestPaid: { 2: 35 } },
  shop: { owned: ['cat', 'tent'], equipped: { pet: { ids: ['cat'] } } }, tower: { unlocked: 4, floor: 3 },
  trophies: [{ id: 'TC@x', name: 'Dummy', sprite: 'dummy', day: '2026-12-30' }],
  days: { '2027-01-02': { quests: [], saved: true } }, workoutLog: [{ id: 'w', d: '2027-01-02', k: 'W1-P', xp: 5, lifts: [] }],
  curfew: { '2027-01-02': { r: 'hit' } }, passes: [{ id: 'sh-x', k: 'shrink', n: -1, d: '2027-01-02', at: 5 }],
  schedule: { labels: { chem: 'MY CHEM' }, blocks: [{ cid: 'chem', day: 2, start: 600, end: 660, kind: 'Lab' }] },
  settings: { muted: true, reduced: true, ownsBands: true, maxes: { push: 40 } }, syncMeta: { deviceId: 'old', updatedAt: 99 },
});
const wiped = s => {
  const h = s.hero;
  assert.deepEqual([s.seasonWipeId, h.level, h.xp, h.loose, h.gold, h.hp, h.streak, h.best, h.saves, h.wards], [ID, 1, 0, 0, 0, 100, 0, 0, 0, 0]);
  assert.deepEqual([h.pendingChests, h.claimedChests, s.shop.owned, s.trophies, s.workoutLog, s.passes, s.curfew, s.tower], [[], [], [], [], [], [], {}, { unlocked: 1, floor: 1 }]);
  assert.deepEqual([E.passes('shrink', s), E.passes('shield', s)], [2, 2]);
  assert.deepEqual([s.schedule.labels.chem, s.settings.muted, s.settings.reduced, s.settings.ownsBands], ['MY CHEM', true, true, true]);
  assert.ok(s.schedule.blocks.some(b => b.cid === 'chem' && b.start === 600));
};

test('the wipe fires once at the exact UTC instant, never by local midnight, and keeps preferences', () => {
  store = new Map([[E.KEY, JSON.stringify(used())], ['quest2027_sync_v1', 'token']]);
  clock = epoch - 1000; E.load('2027-01-03');
  assert.deepEqual([E.S.hero.level, E.S.seasonWipeId, E.checkSeason()], [7, '', false]);
  clock = epoch;
  assert.equal(E.checkSeason(), true);
  wiped(E.S);
  assert.equal(store.get('quest2027_sync_v1'), 'token');
  E.S.hero.gold = 50; E.save();
  E.load('2027-01-04');
  assert.deepEqual([E.S.hero.gold, E.checkSeason()], [50, false]);
  store = new Map([[E.KEY, JSON.stringify(used())]]); E.load('2027-01-04'); wiped(E.S);
  assert.ok(E.importJSON(JSON.stringify({ ...used(), bingo: {} })).wiped); wiped(E.S);
});

test('a wiped save beats a stale one from either side of a merge', () => {
  clock = epoch + 5000; store = new Map([[E.KEY, JSON.stringify(used())]]); E.load('2027-01-04');
  const mine = copy(), stale = { ...E.normalize(used(), '2027-01-03'), seasonWipeId: '' };
  stale.syncMeta.updatedAt = clock + 1e9; stale.hero.u = clock + 1e9;
  stale.schedule.u = clock + 1e9; stale.schedule.labels.russian = 'NEWER';
  for (const merged of [Q.merge(mine, stale, null), Q.merge(stale, mine, null), Q.merge(mine, stale, stale)]) {
    wiped(merged); assert.equal(merged.schedule.labels.russian, 'NEWER');
  }
});

test('crossing the wipe keeps custom quests, tile text and hero progress from the right sides', () => {
  store = new Map(); clock = epoch + 9 * 36e5; E.load('2027-01-04');
  const old = E.normalize(used(), '2027-01-04');
  old.seasonWipeId = ''; old.schedule.u = old.settings.u = 40; old.templates.push({ ...old.templates[0], id: 'mine', title: 'MY QUEST', u: 50 });
  Object.assign(old.bingo.tiles[3], { title: 'MY TILE', u: 60 });
  Object.assign(old.bingo.tiles[4], { title: 'LATE EDIT', u: epoch + 9e9, done: true });
  const won = copy(); won.hero.hp = 61; won.hero.loose = 30; won.hero.u = epoch + 5;
  Object.assign(won.bingo.tiles[4], { done: true, paid: true, u: epoch + 5 }); won.syncMeta.updatedAt = epoch + 5;
  for (const merged of [Q.merge(won, old), Q.merge(old, won)]) {
    wiped({ ...merged, hero: { ...merged.hero, hp: 100, loose: 0 } });
    assert.equal(merged.hero.hp, 61); assert.equal(merged.hero.loose, 30);
    assert.ok(merged.templates.some(q => q.id === 'mine'));
    assert.equal(merged.bingo.tiles[3].title, 'MY TILE');
    assert.ok(merged.bingo.tiles[4].done && merged.bingo.tiles[4].title !== 'LATE EDIT');
  }
});

test('a wipe between midnight and 4 AM never punishes the day it erased', () => {
  store = new Map([[E.KEY, JSON.stringify({ ...used(), settings: { stakes: 'hard' } })]]);
  clock = epoch + 3e5; E.load('2027-01-03');
  assert.equal(E.S.seasonWipeId, ID);
  const events = next('2027-01-04');
  assert.deepEqual(events.filter(e => ['miss', 'boss'].includes(e.type)), []);
  assert.equal(E.S.hero.hp, 100);
});

test('two devices that wipe separately keep only what was earned after it, even past an old Gist', async () => {
  let gist, n = 0;
  const api = async (_, { body }) => {
    if (body) gist = { id: 'abc', public: false, updated_at: String(++n), files: JSON.parse(body).files };
    return { ok: true, json: async () => JSON.parse(JSON.stringify(gist)) };
  };
  const file = 'quest-log-2027-sync.json', remote = () => JSON.parse(gist.files[file].content);
  const use = (s, day) => {
    store = s; E.load(day);
    return Q.create(E, { getItem: k => s.get(k) ?? null, setItem: (k, v) => s.set(k, v), removeItem: k => s.delete(k) }, () => {}, api);
  };
  const setup = { token: 't', gistId: 'abc' };
  const mac = new Map([[E.KEY, JSON.stringify(used())]]), phone = new Map([[E.KEY, JSON.stringify(used())]]);
  clock = epoch - 864e5; store = mac; E.load('2027-01-03');
  gist = { id: 'abc', public: false, updated_at: '0', files: Q.payload(copy()).files };
  assert.ok(await use(mac, '2027-01-03').sync(setup)); assert.ok(await use(phone, '2027-01-03').sync(setup));
  clock = epoch + 36e5;
  let c = use(mac, '2027-01-04'); E.completeLearn('chem'); const learned = E.S.hero.loose;
  assert.ok(await c.sync()); assert.equal(remote().hero.level, 1);
  clock += 1000; c = use(phone, '2027-01-04'); E.completeLearn('russian');
  assert.ok(await c.sync());
  assert.deepEqual([E.S.hero.level, E.S.hero.loose, E.S.workoutLog.length], [1, learned * 2, 0]);
  // An app still on v1.6 drops the season stamp when it writes. That copy must not win or trigger a second wipe.
  const old = remote(); delete old.seasonWipeId; delete old.passes; old.hero.level = 7; old.syncMeta.updatedAt = clock + 1e7;
  gist = { ...gist, updated_at: 'old', files: Q.payload(old).files };
  assert.ok(await c.sync());
  assert.deepEqual([E.S.hero.level, E.S.hero.loose, remote().seasonWipeId], [1, learned * 2, ID]);
  // v1.6 also drops settings it has never heard of. Missing is not the same as changed to the default.
  Object.assign(E.S.settings, { gymDays: [2, 4], ownsBands: true, curfewTz: 'America/New_York' }); E.S.settings.maxes.push = 22; E.save();
  assert.ok(await c.sync());
  const gone = remote(); for (const k of ['gymDays', 'ownsBands', 'curfewTz', 'maxes', 'baseline']) delete gone.settings[k];
  for (const id of [ID, undefined]) {
    gist = { ...gist, updated_at: 'gone' + id, files: Q.payload({ ...gone, seasonWipeId: id }).files };
    assert.ok(await c.sync());
    for (const s of [E.S.settings, remote().settings]) assert.deepEqual([s.gymDays, s.ownsBands, s.curfewTz, s.maxes.push], [[2, 4], true, 'America/New_York', 22]);
  }
  // A brand-new phone adopts an old Gist without its progress.
  gist = { id: 'abc', public: false, updated_at: 'x', files: Q.payload({ ...E.normalize(used(), '2027-01-03'), seasonWipeId: '' }).files };
  assert.ok(await use(new Map(), '2027-01-04').sync(setup)); wiped(E.S);
});

/* Plays all 70 days on the real engine. */
function play({ quests, learn, overdrive, curfew, extras }) {
  start('2027-01-04');
  const out = { level4: 0, boss1: 0, day1: null };
  for (let i = 0; i < 70; i++) {
    const day = E.today(), d = E.S.lastDay, dow = E.dow(d), weekend = dow === 0 || dow === 6;
    if (trial()) E.completeQuest(trial().id);
    if (E.gymDay()) workout(undefined, overdrive);
    if (weekend && !E.fuelFor().weekendMove || extras && dow === 2) E.logActivity({ kind: 'run', type: 'FULL RUN', miles: 3 });
    if (extras && dow === 4) E.logActivity({ kind: 'climb', type: 'SRC' });
    for (const c of D.CLASSES.slice(0, weekend ? Math.max(0, learn - 2) : learn)) E.completeLearn(c.id);
    if (learn > 1 && trial(1)) E.completeQuest(trial(1).id);
    const core = day.quests.filter(q => q.core);
    core.slice(0, quests).forEach(q => E.completeQuest(q.id));
    for (let n = 0; !E.gate().ok && n < core.length; n++) if (!core[n].done) E.completeQuest(core[n].id);
    assert.ok(E.lightCampfire(), `${d} ${E.gate().msg}`);
    while (E.S.hero.pendingChests.length) E.claimChest();
    if (!i) out.day1 = { level: E.S.hero.level, gold: E.S.hero.gold, hp: E.bossAt().hp };
    if (!out.level4 && E.S.hero.level >= 4) out.level4 = i + 1;
    if (!out.boss1 && E.bossAt('2027-01-04').dead) out.boss1 = i + 1;
    if (curfew?.(i)) { clock = pst(d, 23); E.logCurfew('hit'); }
    next();
  }
  const h = E.S.hero;
  return { ...out, level: h.level, total: E.totalXpForLevel(h.level) + h.xp, gold: h.gold, rank: E.rank(E.rankLevel()) };
}
test('seventy days of play lands on B, A and S, and one day is still Level 1', () => {
  const bare = play({ quests: 2, learn: 1 }), steady = play({ quests: 2, learn: 2, overdrive: true, curfew: d => d % 3 }),
    hard = play({ quests: 5, learn: 3, overdrive: true, curfew: () => true, extras: true });
  if (process.env.SHOW) console.log({ bare, steady, hard });
  for (const r of [bare, steady, hard]) {
    assert.equal(r.day1.level, 1);
    assert.ok(r.day1.gold < 60 && r.day1.hp > 300);
    assert.ok(r.boss1 >= 4);
  }
  assert.match(bare.rank, /^B/); assert.match(steady.rank, /^A/); assert.match(hard.rank, /^S/);
  assert.ok(steady.level4 >= 9 && steady.level4 <= 14, String(steady.level4));
});

test('S-Rank needs the habits as well as the XP', () => {
  start('2027-03-01');
  E.S.hero.level = 25;
  assert.match(E.rank(E.rankLevel()), /^A/);
  assert.equal(E.sProgress().length, 6);
  assert.equal(E.rankLevel(18), 18);
});

test('a quarter of trials respects gear, gym days, cooldown and no repeats, and never rerolls', () => {
  start('2027-01-04');
  const seen = new Set(); let red = 0;
  for (let i = 0; i < 70; i++) {
    const d = E.S.lastDay, before = E.trainedGroups(E.addDays(d, -1)), t = trial(), session = E.sessionGroups(E.S.nextGym);
    if (E.isRest(d)) { assert.equal(t, undefined); next(); continue; }
    const def = D.TRIALS.find(x => x.id === t.trial.t), easy = def.family === 'mobility' || def.family === 'focus';
    assert.ok(!def.equipment.includes('bands'));
    if (t.trial.family === 'src_pull') assert.ok(E.gymDay(d));
    assert.ok(easy || !before.has(def.muscles[0]), d + def.id);
    if (E.gymDay(d)) assert.ok(easy || !session.includes(def.muscles[0]), d + def.id);
    const yesterday = (E.S.days[E.addDays(d, -1)]?.quests || []).map(q => q.trial?.t);
    for (const q of E.today().quests.filter(q => q.trial)) assert.ok(!yesterday.includes(q.trial.t));
    const title = t.title; E.load(d); assert.equal(trial().title, title);
    if (t.trial.red) { red++; const k = t.trial.target / t.trial.base; assert.ok(k >= 1.25 && k <= 1.35, String(k)); }
    seen.add(def.family);
    if (E.gymDay()) workout();
    E.completeQuest(t.id); E.today().saved = true; E.save(); next();
  }
  assert.ok(red >= 5 && red <= 20, String(red));
  assert.ok(seen.size >= 5, [...seen].join());
  const bands = () => Array.from({ length: 60 }, (_, i) => E.rollTrial(E.addDays('2027-05-01', i)).t).some(t => t.equipment.includes('bands'));
  assert.ok(!bands()); E.S.settings.ownsBands = true; assert.ok(bands());
});

test('tiers rise on clean full wins only; red, shrunk, shielded and painful days never push them', () => {
  start('2027-01-04');
  const put = (n, over = {}, red = false) => {
    const d = '2027-01-' + String(n).padStart(2, '0');
    E.S.days[d] = { ...JSON.parse(JSON.stringify(E.S.days['2027-01-04'])), d, recovery: {},
      quests: [{ id: `trial-${d}-0`, title: 'T', tier: 'M', phase: 'campus', done: true, shrunk: false, deferred: false, trial: { t: 'x', family: 'push', muscles: ['push'], red }, ...over }] };
  };
  const tier = () => { E.save(); return [E.S.hero.familyTier.push, E.S.hero.familyWins.push]; };
  put(5); put(6);
  assert.deepEqual(tier(), [0, 2]);
  put(7, { shrunk: true }); put(8, { done: false, deferred: true }); put(9, {}, true);
  assert.deepEqual(tier(), [0, 2], 'a Red Gate win never lifts the tier');
  put(10); assert.deepEqual(tier(), [1, 0]);
  E.S.days['2027-01-10'].recovery = { 'W1-P': { check: 'pain', g: ['push'] } };
  put(11); put(12); put(13);
  assert.deepEqual(tier(), [0, 0]);
  put(18); put(19); put(20);
  assert.equal(tier()[0], 1);
  E.S.lastDay = '2027-01-20';
  assert.ok(E.calibrate('push', 4)); assert.equal(E.S.hero.familyTier.push, 4);
});

test('Overdrive is fixed by date, stays under 40% and avoids a flagged muscle', () => {
  const kinds = { smart: 0, volume: 0 };
  for (let i = 0; i < 200; i++) {
    const d = E.addDays('2027-01-04', i);
    if (![1, 3, 5].includes(E.dow(d)) || E.isRest(d)) continue;
    start(d);
    const a = { ...E.session(2, 'P').od }; E.load(d); assert.deepEqual({ ...E.session(2, 'P').od }, a);
    kinds[D.OVERDRIVE.volumeMods.includes(a.mod) ? 'volume' : 'smart']++;
    const x = E.S.sessions['W2-P'], plan = E.targets(2, a.e, { ...x, od: null }), now = E.targets(2, a.e, x);
    if (a.mod === 'reps') plan.forEach((v, n) => { const p = parseInt(v), q = parseInt(now[n]); assert.ok(q > p && q <= p * 1.4, `${v} > ${now[n]}`); });
    if (['set', 'backoff'].includes(a.mod)) assert.equal(now.length, plan.length + 1);
  }
  const share = kinds.volume / (kinds.volume + kinds.smart);
  assert.ok(share > 0.2 && share < 0.5, String(share));
  start('2027-01-05'); assert.ok(!E.session(1, 'P').od);
  start('2027-01-04'); const x = E.session(1, 'P');
  assert.ok(!E.toggleOverdrive(1, 'P'), 'not before its sets are done');
  for (const e in x.sets) E.toggleExercise(1, 'P', e);
  assert.ok(E.toggleOverdrive(1, 'P'));
  const group = E.groupOf(D.EXERCISES[x.od.e].name, x.od.e);
  assert.ok(E.finishSession(1, 'P').overdrive);
  assert.ok(E.checkRecovery(1, 'P', 'pain'));
  assert.ok(E.painGroups('2027-01-08').has(group) && !E.painGroups('2027-01-20').has(group));
  for (let i = 1; i < 7; i++) { const { t } = E.rollTrial(E.addDays('2027-01-04', i)); assert.ok(t.family === 'mobility' || t.family === 'focus' || t.muscles[0] !== group); }
  next('2027-01-06');
  const od = E.rollOverdrive(2, 'P', E.session(2, 'P')); assert.ok(!od || E.groupOf(D.EXERCISES[od.e].name, od.e) !== group);
  assert.equal(E.feats().overdrives, 1);
});

test('shrinking costs tokens, trials cost a token or a shield, and same-day changes refund', () => {
  start('2027-01-05');
  const [a, b, c] = E.today().quests.filter(q => q.core);
  assert.ok(E.shrinkQuest(a.id)); assert.ok(E.shrinkQuest(b.id));
  assert.deepEqual([E.tokens(), E.shrinkQuest(c.id), c.shrunk, E.shrinkQuest(trial().id)], [0, { fail: true }, false, { fail: true }]);
  E.shrinkQuest(a.id); assert.equal(E.tokens(), 1);
  E.shrinkQuest(trial().id); assert.deepEqual([trial().shrunk, E.tokens()], [true, 0]);
  E.completeLearn('chem'); E.completeLearn('russian'); E.completeQuest(b.id);
  assert.equal(E.gate().reqs.find(x => x.id === 'trial').ok, false);
  const hp = E.S.hero.hp; E.deferQuest(trial().id);
  assert.deepEqual([E.shields(), E.S.hero.hp, E.S.queue.length, E.gate().reqs.every(x => x.ok)], [1, hp, 0, true]);
  start('2027-01-04'); assert.ok(E.waiveWorkout());
  assert.deepEqual([E.shields(), E.gate().reqs.find(x => x.id === 'move').ok, E.gaming().open], [1, true, true]);
  E.waiveWorkout(); assert.deepEqual([E.shields(), E.gaming().open], [2, false]);
});

test('seven clean saves forge one token, or a burst at the cap; a shrink restarts the count', () => {
  start('2027-01-04');
  const clean = shrink => {
    const day = E.today(); day.saved = true;
    if (shrink) E.shrinkQuest(day.quests.find(q => q.core).id);
    E.save(); return next().find(x => x.type === 'forge');
  };
  for (let i = 1; i < 7; i++) assert.equal(clean(), undefined);
  assert.equal(E.S.hero.cleanNoShrinkStreak, 6);
  assert.equal(clean().token, true);
  assert.deepEqual([E.tokens(), E.S.hero.cleanNoShrinkStreak], [3, 0]);
  const gold = E.S.hero.gold; for (let i = 1; i < 7; i++) clean();
  assert.equal(clean().token, false);
  assert.deepEqual([E.tokens(), E.S.hero.gold], [3, gold + D.REWARD.forgeBurst.gold]);
  for (let i = 0; i < 3; i++) clean();
  clean(true); assert.deepEqual([E.S.hero.cleanNoShrinkStreak, E.tokens()], [0, 2]);
});

test('a device that rolls over late cannot hand back a token spent after the forge', () => {
  start('2027-01-12');
  E.S.passes = [0, 1].map(i => ({ id: 'spent' + i, k: 'shrink', n: -1, why: 'shrink', d: '2027-01-11', at: pst('2027-01-11', 9 + i) }));
  for (let i = 0; i < 7; i++) { E.today().saved = true; if (i < 6) next(); }
  E.save();
  const before = copy();
  next(); assert.equal(E.tokens(), 1);
  clock += 36e5; E.shrinkQuest(trial().id); assert.equal(E.tokens(), 0);
  const a = copy();
  store = new Map([[E.KEY, JSON.stringify(before)]]); clock = pst('2027-01-18', 9); E.load('2027-01-18');
  clock = pst('2027-01-19', 15); E.settle('2027-01-19');
  const b = copy();
  for (const merged of [Q.merge(a, b), Q.merge(b, a)]) assert.equal(E.passes('shrink', merged), 0);
});

test('two devices that roll past the same full forge are paid one burst', () => {
  start('2027-01-04'); E.S.passes.push({ id: 'forge-2026-12-31', at: 1, k: 'shrink', n: 1, why: 'forge', d: '2026-12-31' });
  for (let i = 0; i < 6; i++) { E.today().saved = true; E.save(); next(); }
  E.today().saved = true; E.save();
  const base = copy(); next(); const a = copy();
  store.set(E.KEY, JSON.stringify(base)); E.load(base.lastDay); next();
  const merged = Q.merge(a, copy(), base);
  assert.ok(a.hero.gold > base.hero.gold);
  assert.deepEqual([merged.hero.gold, merged.hero.loose], [a.hero.gold, a.hero.loose]);
});

test('lights-out is 12:00 AM Sunday to Thursday and 1:30 AM on Friday and Saturday', () => {
  start('2027-01-04');
  const at = (d, min) => E.curfew(pst(d, 0, min));
  for (const [d, warn, limit] of [['2027-01-03', 1410, 1440], ['2027-01-07', 1410, 1440], ['2027-01-08', 1500, 1530], ['2027-01-09', 1500, 1530]]) {
    assert.deepEqual([warn - 1, warn, limit - 1, limit, 1679].map(m => at(d, m).phase), ['open', 'warn', 'warn', 'late', 'late']);
    assert.equal(at(d, limit).night, d);
  }
  E.S.settings.curfewTz = 'Europe/Berlin';
  assert.equal(E.curfew(Date.parse('2027-01-05T22:45:00Z')).phase, 'warn');
});

test('a curfew hit grants 15% XP next day; one miss stings, two in a row end the streak', () => {
  start('2027-01-04');
  assert.ok(!E.logCurfew('hit', pst('2027-01-04', 15)));
  assert.equal(E.logCurfew('hit', pst('2027-01-04', 22)).streak, 1);
  E.today().saved = true; next('2027-01-05'); E.completeLearn('chem');
  assert.equal(E.S.hero.loose, Math.round(D.REWARD.learn.xp * 1.15));
  assert.equal(E.logCurfew('hit', pst('2027-01-05', 22, 30)).streak, 2);
  assert.ok(!E.logCurfew('hit', pst('2027-01-07', 0, 30)), 'too late to call it a hit');
  const miss = E.logCurfew('miss', pst('2027-01-07', 0, 30));
  assert.deepEqual([miss.hp, miss.again], [D.CURFEW.miss, false]);
  next('2027-01-07'); assert.ok(!E.rested());
  const second = E.logCurfew('miss', pst('2027-01-08', 8));
  assert.deepEqual([second.night, second.hp, second.again, second.streak], ['2027-01-07', D.CURFEW.missAgain, true, 0]);
  assert.equal(E.S.hero.level, 1);
  E.S.hero.hp = 3;
  E.logCurfew('miss', pst('2027-01-09', 2)); assert.equal(E.S.hero.hp, 1);
});

test('the workout unlocks games the moment it is logged, and studying never does', () => {
  start('2027-01-04');
  for (const c of D.CLASSES) E.completeLearn(c.id);
  E.completeQuest(trial().id);
  assert.equal(E.gaming().label, 'GAMING LOCKED — Log Workout');
  workout(); assert.equal(E.gaming().label, 'GAMING UNLOCKED');
  next('2027-01-05'); E.completeLearn('chem'); assert.equal(E.gaming().open, false);
  E.completeQuest(trial().id); assert.equal(E.gaming().open, true);
});

test('a curfew record from a wrong clock changes nothing and costs nothing', () => {
  start('2027-01-06');
  E.S.curfew = { '2027-01-04': { r: 'hit' }, '2027-01-05': { r: 'hit' }, '9999-12-31': { r: 'hit' } };
  const t = process.hrtime.bigint(); E.save();
  assert.equal(E.S.hero.curfewStreak ?? 2, 2); assert.equal(E.feats().curfew, 2);
  assert.ok(Number(process.hrtime.bigint() - t) < 2e8);
});

test('opening every split first still pays one Overdrive a day', () => {
  start('2027-01-04');
  for (const id of ['P', 'L', 'R']) { const x = E.session(1, id); for (const e in x.sets) E.toggleExercise(1, id, e); }
  const paid = ['P', 'L', 'R'].map(id => { E.session(1, id); E.toggleOverdrive(1, id); return !!E.finishSession(1, id).overdrive; });
  assert.deepEqual(paid, [true, false, false]); assert.equal(E.feats().overdrives, 1);
});

test('a second rest day in one weekend costs a shield, and the first is free', () => {
  start('2027-01-09'); assert.ok(E.toggleWeekendRest()); assert.equal(E.shields(), 2);
  next('2027-01-10'); assert.ok(E.toggleWeekendRest()); assert.equal(E.shields(), 1);
  E.toggleWeekendRest(); assert.equal(E.shields(), 2);
  E.toggleWeekendRest(); E.today().saved = true;
  assert.ok(!E.toggleWeekendRest(), 'no refund once the day is saved'); assert.equal(E.shields(), 1);
});

test('feats cannot be bought, and unlock from records', () => {
  start('2027-01-04'); E.S.hero.gold = 99999;
  for (const it of D.COSMETICS) {
    if (it.feat) { assert.match(E.buy(it.id).fail, /^FEAT: /); assert.equal(it.cost, 0); }
    else assert.ok(it.cost >= 60 && it.cost <= 1800);
  }
  E.takeFeats();
  for (let i = 0; i < 7; i++) { clock = pst(E.S.lastDay, 23); E.logCurfew('hit'); next(); }
  assert.deepEqual(E.takeFeats().map(x => x.id), ['raven']);
  assert.ok(E.S.shop.owned.includes('raven') && !E.takeFeats().length);
});
