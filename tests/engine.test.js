/* Run with node --test tests/engine.test.js. No browser or packages needed. */
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
let stored;
global.localStorage = { getItem: () => stored, setItem: (_, value) => { stored = value; } };
require('../data.js');
require('../app.js');
const E = QuestEngine;
const start = '2027-01-05';
function fresh(raw) {
  stored = raw && JSON.stringify(raw);
  E.load(start);
  return E.today();
}
function workout(weight = 30) {
  const s = E.session(1, 'P');
  E.setActual(1, 'P', 'incline', 0, 'lb', weight);
  E.setActual(1, 'P', 'incline', 0, 'reps', 8);
  for (const e in s.sets) E.toggleExercise(1, 'P', e);
  return E.finishSession(1, 'P');
}
const run = (type = 'FULL RUN') => E.logActivity({ kind: 'run', type, minutes: 0, miles: 3.1, bingo: true });

test('existing v2 work, schedules, custom repeats and partial home sets survive migration twice', () => {
  const raw = {
    v: 2, lastDay: start, hero: { level: 6, extra: 3, free: 1 }, schedule: { chem: [5] },
    templates: [{ id: 'q-targets', title: 'Old default' }, { id: 'c-7', title: 'My daily', days: [3] }],
    days: { [start]: { d: start, made: true, quests: [{ id: 'x', title: 'Already done', done: true }] } },
    sessions: { 'W1-A': { sets: { push: [true, false, false] } } }, workoutLog: [{ d: start, k: 'W1-B', xp: 73 }]
  };
  fresh(raw);
  E.save(); E.load(start);
  assert.equal(E.today().quests[0].done, true);
  assert.equal(E.S.hero.level, 6);
  assert.deepEqual(E.S.schedule.chem, [5]);
  assert.equal(E.session(1, 'A').sets.push[0], true);
  assert.equal(E.S.workoutLog[0].xp, 73);
  assert.equal(E.S.hero.extra, 3);
  assert.equal(E.buy('shield').fail, 'MAX 2 EXTRA');
  E.S.settings.stakes = 'safe';
  E.settle('2027-01-11');
  assert.equal(E.shields(), 4);
  assert.equal(E.S.templates.filter(t => t.id === 'c-7').length, 1);
  assert.ok(!E.S.templates.some(t => t.id === 'q-targets'));
});

test('daily pools are stable, preview matches tomorrow, reroll is consumed only once', () => {
  const first = fresh().quests.map(q => q.title);
  const day = fresh();
  assert.deepEqual(day.quests.map(q => q.title), first);
  for (const p of QDATA.PHASES) assert.ok([1, 2].includes(day.quests.filter(q => q.phase === p.id).length));
  const previous = day.quests[0].title;
  assert.ok(E.reroll(day.quests[0].id));
  assert.notEqual(previous, day.quests[0].title);
  E.load(start);
  assert.ok(!E.reroll(E.today().quests[1].id));
  const preview = E.tomorrowFirst();
  E.settle('2027-01-06');
  assert.equal(E.today().quests[0].title, preview);
  assert.notDeepEqual(E.today().quests.map(q => q.title), first);
});

test('strength crit, combo in either order, ghost sets, volume and estimated max', () => {
  fresh();
  const r = workout();
  assert.deepEqual([r.a.xp, r.a.dmg, r.a.gold, r.a.crit], [55, 50, 12, true]);
  assert.equal(run().combo.a.xp, 25);
  assert.equal(run('NIGHT / FUN RUN').a.xp, 10);
  assert.equal(E.S.hero.loose, 115);
  E.save(); E.load(start);
  const history = E.liftHistory().get('Incline DB Press');
  assert.deepEqual(history.last[0], { lb: 30, reps: 8 });
  assert.deepEqual([history.max, history.volume], [38, 240]);
  E.lightCampfire(); E.settle('2027-01-06');
  assert.ok(E.repeatSession(1, 'P'));
  run();
  const next = workout(35);
  assert.deepEqual(next.records, ['Incline DB Press']);
  assert.equal(next.combo.a.dmg, 20);
  assert.equal(E.liftHistory().get('Incline DB Press').volume, 280);
});

test('activity undo rolls back linked Bingo, combo and killing blow, but not banked work', () => {
  fresh();
  const b = E.bossAt(), tile = E.S.bingo.tiles[0];
  tile.count = 9; b.hp = 60;
  workout(); run('RUN CLUB');
  assert.equal(tile.count, 10);
  assert.ok(b.dead && tile.paid);
  E.load(start);
  assert.ok(E.undoActivity(E.today().activities[0].id));
  assert.equal(E.bossAt().hp, 10);
  assert.equal(E.S.trophies.length, 0);
  assert.equal(E.S.hero.loose, 55);
  assert.equal(E.S.hero.gold, 12);
  assert.equal(E.S.bingo.tiles[0].count, 9);
  assert.ok(!E.S.bingo.tiles[0].paid && !E.today().combo);
  run('RUN CLUB'); E.lightCampfire();
  assert.equal(E.undoActivity(E.today().activities[0].id), false);
  assert.equal(E.S.bingo.tiles[0].count, 10);
});

test('payout caps, renamed Bingo tiles and the 20 minute sport gate', () => {
  fresh();
  const sport = minutes => E.logActivity({ kind: 'sport', type: 'Tennis', minutes, intensity: 'Moderate' });
  sport(15);
  assert.equal(E.gate().ok, false);
  const r = sport(120);
  assert.deepEqual([r.a.xp, r.a.dmg, r.a.gold], [40, 30, 6]);
  assert.ok(E.gate().ok);
  assert.equal(sport(180).a.xp, 0);
  E.S.bingo.tiles[0].short = 'ANOTHER GOAL';
  run('RUN CLUB');
  assert.equal(E.S.bingo.tiles[0].count, 0);
  const climb = bingo => E.logActivity({ kind: 'climb', type: 'SRC', minutes: 0, bingo });
  assert.equal(climb(false).a.xp, 30);
  assert.equal(E.S.bingo.tiles[7].count, 0);
  assert.equal(climb(true).a.xp, 0);
  assert.equal(E.S.bingo.tiles[7].count, 1);
  assert.deepEqual([1, 2, 3].map(() => run('WARMUP / COOLDOWN').a.xp), [10, 10, 0]);
});

test('penalty requires movement or learning plus two quests, reclaims soul only on save', () => {
  fresh(); E.S.created = '2027-01-04';
  E.settle('2027-01-06');
  assert.equal(E.S.hero.soul, null);
  fresh(); E.S.created = '2027-01-04'; E.S.hero.loose = 100;
  E.settle('2027-01-06');
  assert.equal(E.S.hero.hp, 75);
  assert.equal(E.S.hero.soul.xp, 40);
  for (const q of E.today().quests.slice(0, 2)) { E.shrinkQuest(q.id); E.completeQuest(q.id); }
  assert.equal(E.lightCampfire(), null);
  assert.equal(run().a.xp, 19);
  assert.equal(E.lightCampfire().soul, 30);
  assert.equal(E.S.hero.cursed, false);
});
