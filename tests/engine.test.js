/* Run with node --test tests/engine.test.js. No browser or packages needed. */
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
let stored;
global.localStorage = { getItem: () => stored, setItem: (_, value) => { stored = value; } };
require('../data.js');
require('../sync.js');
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

test('only the recommended gym split advances the queue, including after reload', () => {
  fresh();
  const gym = date => E.compass(date).route.find(x => !x.cid).note;
  function finish(id, week = 1) {
    const plan = QDATA.SESSIONS.find(s => s.id === id);
    for (const e of plan.order) if (e !== plan.optional) E.toggleExercise(week, id, e);
    const { a } = E.finishSession(week, id);
    assert.deepEqual([a.xp, a.dmg, a.gold, a.crit], [55, 50, 12, true]);
  }
  assert.equal(E.S.nextGym, 'P');
  assert.match(gym('2027-01-04'), /Chest, Shoulders & Triceps/);
  finish('P');
  assert.equal(E.S.nextGym, 'R');
  assert.match(gym('2027-01-06'), /Rear Shoulders & Biceps/);
  finish('R');
  assert.equal(E.S.nextGym, 'L');
  assert.equal(E.S.workoutLog.at(-1).lifts.length, 4);
  finish('P', 2);
  finish('H');
  E.load(start);
  assert.deepEqual([E.S.lastGym, E.S.nextGym], ['P', 'L']);
  for (const d of ['2027-01-08', '2027-01-09', '2027-01-10']) assert.match(gym(d), /Hamstrings, Glutes/);
  finish('L');
  assert.deepEqual([E.S.lastGym, E.S.nextGym], ['L', 'P']);
});

test('stretch checks never gate workouts; one daily bonus before or after finish, undo until banked', () => {
  fresh();
  for (let i = 0; i < 3; i++) E.toggleStretch(1, 'P', i);
  assert.equal(E.S.hero.loose, 0);
  E.load(start);
  const hp = E.bossAt().hp;
  const result = workout();
  assert.deepEqual([result.stretch.a.xp, result.stretch.a.dmg, result.stretch.a.gold], [10, 5, 2]);
  assert.equal(E.bossAt().hp, hp - 55);
  E.load(start);
  E.toggleStretch(1, 'P', 1);
  assert.deepEqual([E.S.hero.loose, E.S.hero.gold, E.bossAt().hp], [55, 12, hp - 50]);
  assert.equal(E.toggleStretch(1, 'P', 1).bonus.a.xp, 10);
  for (const e of Object.keys(E.session(1, 'H').sets)) E.toggleExercise(1, 'H', e);
  assert.ok(E.finishSession(1, 'H'));
  for (let i = 0; i < 3; i++) assert.equal(E.toggleStretch(1, 'H', i).bonus, null);
  assert.equal(E.S.hero.loose, 120);
  E.lightCampfire(); E.load(start);
  assert.equal(E.toggleStretch(1, 'P', 0), null);
  E.settle(E.addDays(start, 1));
  assert.ok(E.repeatSession(1, 'P'));
  assert.deepEqual(E.stretchState(1, 'P').checked, [false, false, false]);
  assert.equal(workout().stretch, null);
  E.toggleStretch(1, 'P', 0); E.toggleStretch(1, 'P', 1);
  assert.equal(E.toggleStretch(1, 'P', 2).bonus.a.xp, 10);
});

test('15-minute light Core & Stretch counts for the save gate, not a workout or stretch bonus', () => {
  fresh();
  E.logActivity({ kind: 'sport', type: 'Core & Stretch', minutes: 15, intensity: 'Light' });
  E.load(start);
  assert.equal(E.gate().ok, true);
  assert.equal(E.today().workouts, 0);
  assert.equal(E.today().stretchBonus, null);
  assert.equal(E.undoActivity(E.today().activities[0].id), true);
  assert.equal(E.gate().ok, false);
});

test('gym set counts follow the selected finisher, without changing progressions or Home', () => {
  fresh();
  const x = E.session(1, 'P');
  assert.deepEqual(Object.values(x.sets).map(a => a.length), [3, 2, 2, 2, 1]);
  E.toggleExercise(1, 'P', 'incline');
  E.swap(1, 'P', 'drop', 'Tricep Rope Pushdown');
  E.setActual(1, 'P', 'drop', 1, 'reps', 11);
  E.load(start);
  const restored = E.session(1, 'P');
  assert.equal(restored.actual.drop[1].reps, 11);
  assert.deepEqual(restored.sets.incline, [true, true]);
  E.swap(1, 'P', 'drop', 'Mechanical Drop Set');
  assert.deepEqual(restored.sets.drop, [false]);
  assert.deepEqual(Object.values(E.session(1, 'H').sets).map(a => a.length), [3, 5, 3, 1]);
  assert.equal(E.session(1, 'R').sets.pull.length, 5);
});

test('v1.1 preserves partial workouts, migrates unused cards and seeds the queue from gym history', () => {
  fresh({
    workoutLog: [{ d: '2027-01-03', k: 'W1-R' }, { d: '2027-01-04', k: 'W1-H' }],
    sessions: {
      'W1-P': { sets: { press: [true, true, false] }, actual: { press: [{ lb: 20, reps: 10 }, { lb: 25, reps: 8 }, { lb: 30, reps: 6 }] } },
      'W1-L': { sets: { squat: [false, false, false] } }
    }
  });
  assert.deepEqual([E.S.lastGym, E.S.nextGym], ['R', 'L']);
  assert.equal(E.session(1, 'L').sets.squat.length, 2);
  E.save(); E.load(start);
  const x = E.session(1, 'P');
  assert.deepEqual(x.sets.press, [true, true, false]);
  assert.equal(x.actual.press[2].lb, 30);
  for (const e in x.sets) E.toggleExercise(1, 'P', e);
  assert.ok(E.finishSession(1, 'P'));
  E.settle('2027-01-06');
  assert.ok(E.repeatSession(1, 'P'));
  assert.equal(E.session(1, 'P').sets.dip.length, 2);
  assert.equal(E.liftHistory().get('Machine / DB Overhead Press').last[2].reps, 6);
});

test('existing shared-sprite bosses and trophies migrate without resetting damage or defeat dates', () => {
  const boss = QDATA.ENCOUNTERS[7];
  fresh({ bosses: { W8: { ...boss, hp: 317, sprite: 'chimera' } },
    trophies: [{ id: 'W6', day: '2027-02-10', sprite: 'wraith' }] });
  assert.equal(E.bossAt(boss.start).hp, 317);
  assert.equal(E.bossAt(boss.start).sprite, 'hydra');
  assert.deepEqual([E.S.trophies[0].sprite, E.S.trophies[0].day], ['serpent', '2027-02-10']);
});

test('weekly bosses have distinct pixel silhouettes, not just different palette keys', () => {
  require('../sprites.js');
  assert.deepEqual(Sprites.problems, []);
  const masks = QDATA.ENCOUNTERS.map(e => {
    const sprite = Sprites.SPR['boss_' + e.sprite];
    const alpha = sprite.rgba.filter((_, i) => i % 4 === 3);
    return alpha.join(',');
  });
  assert.equal(new Set(masks).size, 11);
});
