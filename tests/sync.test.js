const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
const realNow = Date.now, opened = realNow();
Date.now = () => Date.UTC(2026, 11, 20, 20) + realNow() - opened; // before the season wipe
require('../data.js');
require('../sync.js');
require('../app.js');
const E = QuestEngine, Q = QuestSync, day = '2027-01-06';
const file = 'quest-log-2027-sync.json', token = 'test-only-gist-credential';
const credentials = 'quest2027_sync_v1', baseline = 'quest2027_sync_base_v1';
function device(state) {
  const data = new Map();
  if (state) data.set(E.KEY, JSON.stringify(state));
  const storage = {
    getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k)
  };
  return storage;
}
function use(storage = device()) {
  global.localStorage = storage;
  E.load(day); E.today(); E.bossAt(); E.save();
  return storage;
}
const copy = () => JSON.parse(E.exportJSON()).state;
const run = () => E.logActivity({ kind: 'run', type: 'FULL RUN', miles: 3.1 });

test('Gist preserves the highest floor, latest teleport and independent slots; duplicate purchases cost once', () => {
  use(device({ hero: { level: 11, gold: 1200 } }));
  const base = copy();
  E.buy('cat'); E.buy('paper'); E.teleport(3);
  const a = Q.readFile(Q.payload(copy()));
  use(device(base));
  E.S.syncMeta.updatedAt = a.syncMeta.updatedAt + 50;
  E.buy('cat'); E.buy('tent'); E.buy('cat'); E.teleport(2);
  const b = copy();
  a.tower.unlocked = 6;
  for (const merged of [Q.merge(a, b, base), Q.merge(b, a, base)]) {
    use(device(merged));
    assert.deepEqual([E.S.tower.unlocked, E.S.tower.floor], [6, 2]);
    assert.deepEqual(E.S.shop.owned.slice().sort(), ['cat', 'paper', 'tent']);
    assert.deepEqual(E.S.shop.equipped.pet.ids, []);
    assert.deepEqual(E.S.shop.equipped.shelter.ids, ['tent']);
    assert.deepEqual(E.S.shop.equipped.overhead.ids, ['paper']);
    assert.equal(E.S.hero.gold, 1200 - 240 - 120 - 180);
  }
});

test('standalone machine sets merge once by ID, without creating a workout or advancing the queue', () => {
  use();
  const base = copy();
  E.logMachine('Pec Deck', 40, 8);
  const a = Q.readFile(Q.payload(copy()));
  use(device(base));
  E.logMachine('Leg Press', 90, 10);
  const b = copy();
  const merged = Q.merge(Q.merge(a, b, base), b, base);
  use(device(merged));
  assert.deepEqual(E.S.machineLog.map(m => m.lb).sort(), [40, 90]);
  assert.equal(E.S.nextGym, base.nextGym);
  assert.equal(E.S.workoutLog.length, 0);
  assert.equal(E.S.hero.loose, base.hero.loose);
});

test('two devices converge after offline Learn vs. workout + run, preserving credentials outside game data', async () => {
  let gist;
  const calls = [];
  const request = async (url, options) => {
    const { method, headers, body } = options;
    assert.equal(headers.Authorization, `Bearer ${token}`);
    assert.equal(headers.Accept, 'application/vnd.github+json');
    assert.equal(headers['X-GitHub-Api-Version'], '2026-03-10');
    assert.ok(!url.includes(token) && !body?.includes(token));
    calls.push(method);
    if (body) {
      const change = JSON.parse(body);
      gist = { ...gist, ...change, id: 'abc123', updated_at: String(calls.length) };
      assert.equal(gist.description, 'Quest Log 2027 Sync');
      assert.equal(gist.public, false);
      assert.equal(JSON.parse(change.files[file].content).v, 2);
    }
    return { ok: true, json: async () => url.endsWith('?per_page=100') ? (gist ? [gist] : []) : gist };
  };
  const mac = use(), a = Q.create(E, mac, () => {}, request);
  E.S.settings.muted = true; E.save();
  assert.ok(await a.sync({ token, gistId: '' }));
  const phone = use(), b = Q.create(E, phone, () => {}, request);
  const phoneId = E.S.syncMeta.deviceId;
  assert.ok(await b.sync({ token, gistId: '' }));
  assert.deepEqual(calls, ['GET', 'POST', 'GET', 'GET']);
  assert.equal(E.S.syncMeta.deviceId, phoneId);
  assert.ok(E.S.settings.muted && b.info.auto);
  assert.equal(b.pull(), undefined);
  const s = E.session(1, 'P');
  E.setActual(1, 'P', 'incline', 0, 'lb', 35);
  E.setActual(1, 'P', 'incline', 0, 'reps', 8);
  for (const key in s.sets) E.toggleExercise(1, 'P', key);
  E.finishSession(1, 'P'); run();
  const gym = copy();
  use(mac);
  E.setLearnText('chem', 'note', 'Reaction rate'); E.completeLearn('chem');
  const study = copy();
  assert.ok(await a.sync());
  use(phone);
  assert.ok(await b.sync());
  use(mac);
  assert.ok(await a.sync());
  const merged = copy();
  assert.equal(merged.days[day].learn.chem.note, 'Reaction rate');
  assert.ok(merged.days[day].learn.chem.done);
  assert.equal(merged.days[day].activities[0].miles, 3.1);
  assert.equal(merged.workoutLog.length, 1);
  assert.equal(merged.sessions['W1-P'].actual.incline[0].lb, 35);
  assert.equal(merged.nextGym, 'R');
  for (const k of ['loose', 'gold']) assert.equal(merged.hero[k], gym.hero[k] + study.hero[k]);
  assert.equal(merged.cat.learn, study.cat.learn);
  assert.equal(merged.cat.train, gym.cat.train);
  assert.ok(await a.sync());
  assert.deepEqual(calls.slice(-2), ['GET', 'GET']);
  assert.equal(E.S.hero.loose, merged.hero.loose);
  assert.ok(!E.exportJSON().includes(token));
  assert.ok(!mac.getItem(baseline).includes(token));
  assert.equal(JSON.parse(mac.getItem(credentials)).token, token);
  a.disconnect();
  assert.equal(mac.getItem(credentials), null);
  assert.equal(mac.getItem(baseline), null);
  assert.ok(mac.getItem(E.KEY));
});

test('truncated, public, malformed and unavailable Gists never trigger PATCH or alter the local save', async () => {
  const storage = use();
  run();
  const before = storage.getItem(E.KEY);
  for (const failure of ['truncated', 'public', 'malformed', 401, 403, 404, 'offline']) {
    const calls = [];
    const c = Q.create(E, storage, () => {}, async (url, options) => {
      calls.push([url, options.method]);
      if (failure === 'offline') throw new TypeError(token);
      return { ok: typeof failure !== 'number', status: failure, json: async () => ({
        public: failure === 'public', files: { [file]: { content: failure === 'malformed' ? '{' : before, truncated: failure === 'truncated' } }
      }) };
    });
    assert.equal(await c.sync({ token, gistId: 'abc123' }), false);
    assert.deepEqual(calls, [['https://api.github.com/gists/abc123', 'GET']]);
    assert.ok(!c.info.error.includes(token));
    assert.equal(c.info.status, failure === 'offline' ? 'OFFLINE' : 'SYNC ERR');
    if (failure === 'truncated') assert.match(c.info.error, /truncated/);
    assert.equal(storage.getItem(E.KEY), before);
    assert.equal(storage.getItem(credentials), null);
  }
});

test('stale copies cannot revive deleted runs, undone Learn or a decremented counter; independent sets survive', () => {
  use();
  E.completeLearn('russian'); run();
  E.S.bingo.tiles[0].count = 3;
  E.session(1, 'P'); E.save();
  const base = copy();
  E.undoLearn('russian'); E.undoActivity(E.today().activities[0].id);
  E.S.bingo.tiles[0].count--;
  E.setActual(1, 'P', 'incline', 0, 'reps', 9);
  E.toggleSet(1, 'P', 'incline', 0);
  const local = copy();
  use(device(base));
  E.setActual(1, 'P', 'incline', 1, 'reps', 8);
  E.toggleSet(1, 'P', 'incline', 1);
  const result = E.normalize(Q.merge(local, copy(), base), day);
  assert.equal(result.days[day].learn.russian.done, false);
  assert.equal(result.days[day].activities.length, 0);
  assert.equal(result.bingo.tiles[0].count, 2);
  assert.deepEqual(result.sessions['W1-P'].sets.incline, [true, true]);
  assert.deepEqual(result.sessions['W1-P'].actual.incline.map(x => x.reps), [9, 8]);
});

test('a lost PATCH response and edits during retry do not double-pay or drop local work', async () => {
  const storage = use();
  let gist, patches = 0;
  const request = async (_, { method, body }) => {
    if (body) gist = { ...gist, ...JSON.parse(body), id: 'abc', updated_at: String(patches) };
    if (method === 'PATCH') {
      if (++patches === 1) throw new TypeError('Connection lost after write');
      if (patches === 2) E.setLearnText('chem', 'note', 'During the write');
    }
    return { ok: true, json: async () => gist || [] };
  };
  const client = () => Q.create(E, storage, () => {}, request);
  const a = client();
  assert.ok(await a.sync({ token, gistId: '' }));
  run();
  assert.equal(await a.sync(), false);
  use(storage);
  const b = client();
  E.completeLearn('phys130b');
  const total = E.S.hero.loose;
  assert.ok(await b.sync());
  assert.equal(E.today().learn.chem.note, 'During the write');
  assert.ok(await b.sync());
  assert.equal(Q.readFile(gist).days[day].learn.chem.note, 'During the write');
  assert.equal(E.S.hero.loose, total);
  assert.equal(E.S.cat.train, QDATA.REWARD.run.xp);
  assert.equal(patches, 3);
  b.disconnect();
});

test('an intervening Gist revision is recovered when both devices PATCH from the same GET', async () => {
  const storage = use(), base = copy();
  E.completeLearn('chem');
  const missed = Q.payload(copy());
  E.applySync(base); run();
  const local = copy();
  let remote = { ...Q.payload(base), history: [{ version: 'a' }] };
  storage.setItem(baseline, JSON.stringify({ gistId: 'abc', state: base }));
  let patches = 0;
  const c = Q.create(E, storage, () => {}, async (url, { method, body }) => {
    if (method === 'PATCH') {
      patches++;
      remote = { ...remote, ...JSON.parse(body), history: [{ version: 'c' }, { version: 'b' }] };
    }
    return { ok: true, json: async () => url.endsWith('/b') ? missed : remote };
  });
  assert.ok(await c.sync({ token, gistId: 'abc' }));
  const final = Q.readFile(remote);
  assert.equal(patches, 2);
  assert.ok(final.days[day].learn.chem.done);
  assert.equal(final.days[day].activities.length, 1);
  assert.equal(final.hero.loose, local.hero.loose + Q.readFile(missed).hero.loose);
});

test('two offline completions of the same class grant one award alongside independent work', () => {
  use();
  const base = copy();
  E.completeLearn('chem');
  const mac = copy();
  use(device(base));
  E.completeLearn('chem'); run();
  const phone = copy(), merged = Q.merge(mac, phone, base);
  assert.equal(merged.hero.loose, phone.hero.loose);
  assert.equal(merged.hero.gold, phone.hero.gold);
  assert.deepEqual(merged.cat, phone.cat);
});

test('a campfire saved on the Mac overrides a stale offline miss, retaining new loose XP', () => {
  use();
  E.S.created = '2027-01-04';
  E.S.hero.xp = 70;
  for (const c of ['chem', 'russian', 'phys130b']) E.completeLearn(c);
  E.completeQuest(`trial-${day}-0`); E.logActivity({ kind: 'climb', type: 'SRC' });
  const base = copy();
  assert.ok(E.lightCampfire());
  const banked = copy();
  use(device(base));
  E.settle('2027-01-07');
  assert.equal(E.S.hero.cursed, true);
  const newXP = run().a.xp;
  const result = Q.merge(copy(), banked, base);
  assert.equal(result.days[day].status, 'saved');
  assert.equal(result.hero.loose, newXP);
  for (const k of ['level', 'xp', 'hp', 'streak', 'cursed', 'soul']) assert.equal(result.hero[k], banked.hero[k]);
});

test('Gist merges independent holds and counts the same daily stretch reward only once', () => {
  use();
  for (const e of QDATA.SESSIONS[0].order) E.toggleExercise(1, 'P', e);
  E.finishSession(1, 'P');
  const base = copy();
  E.toggleStretch(1, 'P', 0);
  const left = copy();
  E.toggleStretch(1, 'P', 1); E.toggleStretch(1, 'P', 2);
  const paid = copy();
  use(device(base));
  E.toggleStretch(1, 'P', 1);
  const mixed = E.normalize(Q.merge(left, copy(), base), day);
  assert.ok(mixed.days[day].stretches['W1-P-0'].done && mixed.days[day].stretches['W1-P-1'].done);
  E.toggleStretch(1, 'P', 0); E.toggleStretch(1, 'P', 2);
  const merged = Q.merge(paid, copy(), base);
  assert.equal(merged.hero.loose, paid.hero.loose);
  assert.equal(merged.hero.gold, paid.hero.gold);
  assert.equal(merged.days[day].stretchBonus.key, 'W1-P');
  assert.equal(merged.days[day].hits.filter(h => h.label === 'STRETCH & MOBILITY').length, 1);
  use(device(merged));
  E.toggleStretch(1, 'P', 1);
  const undone = Q.merge(copy(), merged, merged);
  assert.equal(undone.days[day].stretchBonus, null);
  assert.equal(undone.hero.loose, base.hero.loose);
});

test('weekend spotlight favors unfinished focus, falls back by date and never suggests FREE', () => {
  use();
  const sat = '2027-01-09', sun = '2027-01-10';
  E.toggleFocus(1); E.toggleFocus(2);
  assert.deepEqual(E.compass(sat).targets, [1, 2]);
  E.editTile(1, t => { t.done = true; });
  assert.deepEqual(E.compass(sun).targets, [2]);
  const saturday = E.compass(sat, new Date(2027, 0, 9, 13, 30));
  assert.equal(saturday.current.action, 'bingo');
  assert.ok(saturday.current.note.includes(E.S.bingo.tiles[2].short));
  const sunday = E.compass(sun, new Date(2027, 0, 10, 21));
  assert.match(sunday.current.note, /10:00 AM RUSN 002/);
  assert.match(E.compass('2027-01-17', new Date(2027, 0, 17, 21)).current.note, /Rest Shrine/);
  E.S.bingo.tiles.forEach(t => { t.type = 'once'; t.done = true; });
  assert.deepEqual(E.compass(sat).targets, []);
  assert.equal(E.compass(sat).route.find(x => x.title === 'BINGO SPOTLIGHT').action, '');
});

test('Gist payload merges weekend hours and date-specific rest independently of settings and study edits', () => {
  const sat = '2027-01-09', sun = '2027-01-10';
  use(device({ lastDay: sat }));
  const base = copy();
  E.setWeekend('sat', { wake: '09:45', open: '15:00', close: '19:00' });
  E.toggleWeekendRest();
  const mac = Q.readFile(Q.payload(copy()));
  use(device(base));
  E.S.settings.muted = true;
  E.setWeekend('sat', { wake: '10:30', open: '14:30', close: '19:30' });
  E.setWeekend('sun', { wake: '10:15', open: '15:30', close: '22:00' });
  E.completeLearn('russian');
  use(device(Q.merge(mac, copy(), base)));
  assert.ok(E.S.settings.muted && E.compass().resting && E.compass().anchor);
  assert.equal(E.compass().route[0].end, 585);
  E.toggleWeekendRest();
  const src = date => E.compass(date).route.find(x => x.title === 'SRC OPEN');
  assert.deepEqual([src(sat).start, src(sat).end, src(sun).start, src(sun).end], [870, 1170, 930, 1320]);
  assert.equal(E.compass(sun).route[0].end, 615);
  assert.ok(!E.compass(sun).resting);
});

test('an offline Sunday rest choice cancels a stale missed-day and boss penalty on sync', () => {
  const sun = '2027-01-10';
  use(device({ created: day, lastDay: sun, hero: { streak: 6, level: 4, xp: 75, loose: 25 } }));
  const base = copy();
  E.toggleWeekendRest();
  const resting = copy();
  use(device(base));
  E.settle('2027-01-11');
  assert.equal(E.S.hero.hp, 60);
  const extra = run().a.xp;
  E.load('2027-01-11');
  const merged = Q.merge(copy(), resting, base);
  assert.equal(merged.days[sun].status, 'rest');
  assert.equal(merged.bosses.W1.struck, false);
  for (const key of ['xp', 'hp', 'streak', 'level', 'cursed', 'soul']) assert.equal(merged.hero[key], base.hero[key]);
  assert.equal(merged.hero.loose, base.hero.loose + extra);
});

test('Winter Compass follows the seven daily routes, Wednesday Zoom, MLK and the 4 AM boundary', () => {
  use();
  const unchanged = copy();
  const expected = [
    [[650, 960], [1010, 1680]], [[650, 840], [1010, 1680]], [[650, 960], [1250, 1680]],
    [[650, 720], [770, 840], [1010, 1680]], [[710, 960], [1010, 1680]],
    [[240, 630], [630, 780], [780, 900], [900, 1140], [1140, 1680]],
    [[240, 600], [600, 630], [630, 750], [750, 900], [900, 1380], [1230, 1680]]
  ];
  const notes = [/SRC Gym/, /Running Club/, /No extra studying/, /zero guilt/, /Mechanics/, /The Rock/, /belay 5:30–9:30 PM/];
  expected.forEach((windows, i) => {
    const { route } = E.compass(E.addDays('2027-01-04', i));
    assert.equal(route.some(x => x.zoom || /zoom/i.test(x.note)), i === 2);
    assert.deepEqual(route.filter(x => !x.cid).map(x => [x.start, x.end]), windows);
    assert.match(route.map(x => x.note).join(' '), notes[i]);
  });
  const wed = E.compass(day).route.map(x => x.note).join(' ');
  const thu = E.compass('2027-01-07', new Date(2027, 0, 7, 10, 45));
  const thursday = thu.route.map(x => x.note).join(' ');
  assert.match(wed, /ESCAPE ROOM.*SRC Gym/);
  assert.doesNotMatch(wed, /Low energy|Shoulder\/Leg Stretching/);
  assert.match(thursday, /Low energy.*Core & Shoulder\/Leg Stretching/);
  assert.doesNotMatch(thursday, /ESCAPE ROOM|Zoom|Stacked night|SRC Gym/i);
  assert.equal(thu.nudge, false);
  const at = (h, m) => E.compass(day, new Date(2027, 0, 6, h, m));
  assert.ok(at(10, 30).current.zoom && at(10, 30).nudge);
  assert.ok(!at(10, 29).nudge && at(11, 19).nudge && !at(11, 21).nudge);
  assert.equal(at(18, 30).current.kind, 'Lab');
  const late = new Date(2027, 0, 19, 3, 59);
  assert.equal(E.gameDay(late), '2027-01-18');
  const rest = E.compass(E.gameDay(late), late);
  assert.equal(rest.route.length, 1);
  assert.equal(rest.current.title, 'MLK DAY SHRINE');
  assert.deepEqual(copy(), unchanged);
  assert.ok(E.setSchedule('russian', 'New class', [{ cid: 'russian', day: 5, kind: 'Lab', start: 610, end: 680, zoom: true }]));
  E.load(day);
  assert.equal(at(10, 30).nudge, false);
  assert.equal(E.compass('2027-01-08').route[0].title, 'New class');
  assert.deepEqual(E.S.schedule.russian, [5]);
});

const climbTo = (level, extra = 0) => { const h = E.S.hero; E.bank(E.totalXpForLevel(level) + extra - E.totalXpForLevel(h.level) - h.xp); E.save(); };

test('two devices levelling offline add banked XP exactly and keep one chest per level', () => {
  use(); climbTo(3, 20); E.claimChest(2);
  const base = copy();
  climbTo(5, 10); E.claimChest(3);
  const a = copy();
  use(device(base));
  climbTo(8, 1); E.claimChest(3); E.claimChest(5); E.claimChest(6);
  const b = copy();
  for (const merged of [Q.merge(a, b, base), Q.merge(b, a, base)]) {
    const h = E.normalize(merged, day).hero, total = x => E.totalXpForLevel(x.level) + x.xp;
    assert.equal(total(h), total(a.hero) + total(b.hero) - total(base.hero));
    assert.ok(h.xp < E.need(h.level));
    assert.deepEqual(h.claimedChests, [2, 3, 5, 6]);
    assert.deepEqual(h.pendingChests, Array.from({ length: h.level - 1 }, (_, i) => i + 2).filter(l => ![2, 3, 5, 6].includes(l)));
    // Level 3's shield fills the last slot, so level 6's comes back as gold.
    assert.equal(h.gold, [2, 3, 5, 6].reduce((n, l) => n + E.chestGold(l), 0) + QDATA.CHEST.overflow.shield);
    assert.deepEqual([E.passes('shield', merged), h.wards], [3, 1]);
  }
});

test('different chest shields from two devices both count, with the overflow paid in gold', () => {
  use(device({ hero: { level: 1, claimedChests: [] } })); climbTo(6);
  const base = copy();
  E.claimChest(3);
  const a = copy();
  use(device(base)); E.claimChest(6);
  const merged = Q.merge(a, copy(), base);
  assert.equal(E.passes('shield', merged), 3);
  assert.equal(merged.hero.gold, E.chestGold(3) + E.chestGold(6) + QDATA.CHEST.overflow.shield);
});

test('a v1.5 device that strips chest fields cannot eat a waiting chest or pay a claimed one twice', async () => {
  const storage = use(); climbTo(4); E.claimChest(2);
  let remote = { id: 'abc123', public: false, updated_at: '1', files: { [file]: { content: JSON.stringify(copy()) } } };
  const api = async (url, { method, body }) => {
    if (method === 'PATCH') remote = { ...remote, updated_at: remote.updated_at + '1', files: { [file]: JSON.parse(body).files[file] } };
    return { ok: true, json: async () => JSON.parse(JSON.stringify(remote)) };
  };
  const sync = Q.create(E, storage, () => {}, api);
  assert.ok(await sync.sync({ token, gistId: 'abc123' }));
  const old = JSON.parse(remote.files[file].content);
  for (const k of ['pendingChests', 'claimedChests', 'chestPaid']) delete old.hero[k];
  old.hero.gold += 7; old.hero.u = Date.now() + 5; old.syncMeta.updatedAt = old.hero.u;
  remote = { ...remote, updated_at: 'old', files: { [file]: { content: JSON.stringify(old) } } };
  assert.ok(await sync.sync());
  assert.deepEqual([E.S.hero.claimedChests, E.S.hero.pendingChests], [[2], [3, 4]]);
  assert.equal(E.S.hero.gold, E.chestGold(2) + 7);
  assert.equal(E.claimChest(2), null);
});

test('one shield chest opened twice, as a shield here and as gold there, loses nothing', () => {
  use(device({ hero: { level: 1, claimedChests: [] } })); climbTo(6);
  const base = copy();
  E.claimChest(3); E.claimChest(6);
  const a = copy();
  use(device(base)); E.claimChest(6);
  const b = copy();
  for (const merged of [Q.merge(a, b, base), Q.merge(b, a, base)]) {
    assert.equal(E.passes('shield', merged), 3);
    assert.equal(merged.hero.gold, E.chestGold(3) + E.chestGold(6) + QDATA.CHEST.overflow.shield);
  }
});

test('levels assumed claimed by an upgrade never hand out a ward', () => {
  use(device({ hero: { level: 9, wards: 1, gold: 9 } }));
  const base = copy(), a = copy(), b = copy();
  Object.assign(a.hero, { level: 10, wards: 2, u: 20 }); a.hero.claimedChests.push(10);
  Object.assign(b.hero, { wards: 0, u: 30 });
  for (const { hero } of [Q.merge(a, b, base), Q.merge(b, a, base)]) assert.ok(hero.wards < 2);
});

test('a second device upgrading from v1.5 later cannot wipe waiting chests', async () => {
  let remote;
  const api = async (url, { method, body }) => {
    if (method === 'PATCH') remote = { ...remote, updated_at: remote.updated_at + '1', files: { [file]: JSON.parse(body).files[file] } };
    return { ok: true, json: async () => JSON.parse(JSON.stringify(remote)) };
  };
  const strip = state => { for (const k of ['pendingChests', 'claimedChests', 'chestPaid']) delete state.hero[k]; return state; };
  for (const edit of [true, false]) for (const stripped of [true, false]) {
    const phone = use(); climbTo(6); E.claimChest(2);
    remote = { id: 'abc123', public: false, updated_at: '1', files: { [file]: { content: JSON.stringify(copy()) } } };
    const first = Q.create(E, phone, () => {}, api);
    assert.ok(await first.sync({ token, gistId: 'abc123' }));
    const old = strip(JSON.parse(remote.files[file].content));

    // The Mac pulled that save on v1.5, then upgraded.
    if (stripped) remote = { ...remote, updated_at: 'mac', files: { [file]: { content: JSON.stringify(old) } } };
    const mac = device(old);
    mac.setItem(baseline, JSON.stringify({ gistId: 'abc123', state: old }));
    mac.setItem(credentials, JSON.stringify({ token, gistId: 'abc123', auto: false, lastRemoteUpdated: '0' }));
    use(mac);
    if (edit) run();
    assert.ok(await Q.create(E, mac, () => {}, api).sync());

    use(phone);
    assert.ok(await Q.create(E, phone, () => {}, api).sync());
    assert.deepEqual([E.S.hero.claimedChests, E.S.hero.pendingChests], [[2], [3, 4, 5, 6]], `phone, edit ${edit}, stripped ${stripped}`);

    use(mac);
    assert.ok(await Q.create(E, mac, () => {}, api).sync());
    assert.deepEqual([E.S.hero.claimedChests, E.S.hero.pendingChests], [[2], [3, 4, 5, 6]], `mac, edit ${edit}, stripped ${stripped}`);
  }
});
