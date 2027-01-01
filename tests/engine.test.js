/* Run with node --test tests/engine.test.js. No browser or packages needed. */
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
const realNow = Date.now, opened = realNow();
Date.now = () => Date.UTC(2026, 11, 20, 20) + realNow() - opened; // before the season wipe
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
const R = QDATA.REWARD, trials = () => E.today().quests.filter(q => q.trial);
const clearTrial = () => E.completeQuest(trials()[0].id);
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
  // One free and three extra shields: three fit the new cap, the fourth is paid out once.
  assert.deepEqual([E.shields(), E.tokens(), E.S.hero.gold], [3, 2, QDATA.PASSES.legacyGold]);
  E.S.hero.gold = 999;
  assert.equal(E.buy('shield').fail, 'MAX 3');
  assert.equal(E.S.templates.filter(t => t.id === 'c-7').length, 1);
  assert.ok(!E.S.templates.some(t => t.id === 'q-targets'));
});

test('daily pools are stable, preview matches tomorrow, reroll is consumed only once', () => {
  const first = fresh().quests.map(q => q.title);
  const day = fresh();
  assert.deepEqual(day.quests.map(q => q.title), first);
  for (const p of QDATA.PHASES) assert.ok([1, 2].includes(day.quests.filter(q => q.phase === p.id && !q.trial).length));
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
  assert.deepEqual([r.a.xp, r.a.dmg, r.a.gold, r.a.crit], [50, 40, 12, true]);
  assert.equal(run().combo.a.xp, R.combo.xp);
  assert.equal(run('NIGHT / FUN RUN').a.xp, R.extraRun);
  assert.equal(E.S.hero.loose, 50 + R.run.xp + R.combo.xp + R.extraRun);
  E.save(); E.load(start);
  const history = E.liftHistory().get('Incline DB Press');
  assert.deepEqual(history.last[0], { lb: 30, reps: 8 });
  assert.deepEqual([history.max, history.volume], [38, 240]);
  E.settle('2027-01-06');
  assert.ok(E.repeatSession(1, 'P'));
  run();
  const next = workout(35);
  assert.deepEqual(next.records, ['Incline DB Press']);
  assert.equal(next.combo.a.dmg, R.combo.dmg);
  assert.equal(E.liftHistory().get('Incline DB Press').volume, 280);
});

test('strength curves share a percent scale but not a baseline or history across swaps', () => {
  const lift = (name, lb, reps = 8) => ({ name, sets: [{ lb, reps }] });
  const db = 'Incline DB Press', machine = 'Hammer Strength Incline Press';
  fresh({ workoutLog: [
    { d: start, k: 'W1-P', lifts: [lift(db, 15), lift('Pec Deck', 90)] },
    { d: '2027-01-07', k: 'W1-P', lifts: [lift(db, 18), lift('Pec Deck', 108)] },
    { d: '2027-01-08', k: 'W1-P', lifts: [lift(machine, 140)] }
  ] });
  assert.deepEqual(E.strengthSeries('P').map(l => l.points.map(p => p.gain)), [[0, 20], [0, 20], [0]]);
  assert.equal(E.liftHistory().get(db).last[0].lb, 18);
  assert.equal(E.liftHistory().get(machine).last[0].lb, 140);
});

test('estimated max picks the strongest Epley set and rewards another rep at the same weight', () => {
  fresh({ workoutLog: [{ d: start, k: 'W1-H', lifts: [{ name: 'DB Overhead Press', sets: [{ lb: 30, reps: 12 }, { lb: 35, reps: 3 }] }] }] });
  assert.equal(E.strengthSeries('H')[0].points[0].lb, 35);
  assert.equal(E.strengthSeries('H', true)[0].points[0].value, 42);
  assert.ok(!E.logMachine('Pec Deck', 30, 1.5));
  E.logMachine('Pec Deck', 30, 8);
  E.logMachine('Pec Deck', 25, 10);
  E.settle('2027-01-06');
  E.logMachine('Pec Deck', 30, 9);
  E.load('2027-01-06');
  assert.deepEqual(E.strengthSeries('H', true)[1].points.map(p => p.value), [38, 39]);
  assert.equal(E.today().workouts, 0);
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
  assert.equal(E.bossAt().hp, 20);
  assert.equal(E.S.trophies.length, 0);
  assert.equal(E.S.hero.loose, 50);
  assert.equal(E.S.hero.gold, 12);
  assert.equal(E.S.bingo.tiles[0].count, 9);
  assert.ok(!E.S.bingo.tiles[0].paid && !E.today().combo);
  run('RUN CLUB'); E.completeLearn('chem'); clearTrial(); assert.ok(E.lightCampfire());
  assert.equal(E.undoActivity(E.today().activities[0].id), false);
  assert.equal(E.S.bingo.tiles[0].count, 10);
});

test('payout caps, renamed Bingo tiles and the 20 minute sport gate', () => {
  fresh();
  const sport = minutes => E.logActivity({ kind: 'sport', type: 'Tennis', minutes, intensity: 'Moderate' });
  sport(15);
  assert.deepEqual([E.fuelFor().move, E.fuelFor().total], [false, 0]);
  const r = sport(120);
  assert.deepEqual([r.a.xp, r.a.dmg, r.a.gold], [R.sport.max, R.sport.dmg, R.sport.gold]);
  assert.deepEqual([E.fuelFor().move, E.fuelFor().total], [true, 3]);
  assert.equal(sport(180).a.xp, 0);
  assert.equal(E.fuelFor().total, 3);
  E.S.bingo.tiles[0].short = 'ANOTHER GOAL';
  run('RUN CLUB');
  assert.equal(E.S.bingo.tiles[0].count, 0);
  const climb = bingo => E.logActivity({ kind: 'climb', type: 'SRC', minutes: 0, bingo });
  assert.equal(climb(false).a.xp, R.climb.xp);
  assert.equal(E.S.bingo.tiles[7].count, 0);
  assert.equal(climb(true).a.xp, 0);
  assert.equal(E.S.bingo.tiles[7].count, 1);
  assert.deepEqual([1, 2, 3].map(() => run('WARMUP / COOLDOWN').a.xp), [3, 3, 0]);
});

test('a cursed gym day needs the workout, study, the trial and two quests, and reclaims the soul only on save', () => {
  fresh(); E.S.created = '2027-01-04';
  E.settle('2027-01-06');
  assert.equal(E.S.hero.soul, null);
  fresh(); E.S.created = '2027-01-04'; E.S.hero.loose = 100;
  E.settle('2027-01-06');
  assert.equal(E.S.hero.hp, 75);
  assert.equal(E.S.hero.soul.xp, 40);
  for (const q of E.today().quests.slice(0, 2)) { E.shrinkQuest(q.id); E.completeQuest(q.id); }
  assert.equal(E.lightCampfire(), null);
  assert.equal(run().a.xp, Math.round(R.run.xp * QDATA.PENALTY.curse));
  assert.equal(E.lightCampfire(), null);
  E.completeLearn('chem');
  assert.match(E.gate().msg, /^Needs today's trial/);
  assert.equal(trials()[0].trial.red, false);
  clearTrial();
  assert.equal(E.lightCampfire().soul, 30);
  assert.equal(E.S.hero.cursed, false);
});

test('only the recommended gym split advances the queue, including after reload', () => {
  fresh();
  const gym = date => E.compass(date).route.find(x => x.title === 'SRC OPEN' || x.note.includes('SRC Gym:')).note;
  function finish(id, week = 1) {
    const plan = QDATA.SESSIONS.find(s => s.id === id);
    for (const e of plan.order) if (e !== plan.optional) E.toggleExercise(week, id, e);
    const { a } = E.finishSession(week, id);
    assert.deepEqual([a.xp, a.dmg, a.gold, a.crit], [50, 40, 12, true]);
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

test('weekend rest is per game day and prevents misses and Sunday strikes without awarding a save', () => {
  for (const date of ['2027-01-09', '2027-01-10']) {
    fresh({ created: start, lastDay: date, hero: { streak: 7, loose: 50, wards: 1 } });
    const before = { ...E.S.hero };
    assert.ok(E.toggleWeekendRest());
    E.load(date);
    const c = E.compass();
    assert.ok(c.resting);
    assert.equal(c.route[0].title, 'WAKE ANCHOR');
    assert.equal(c.targets.length, 1);
    assert.match(c.route.map(x => x.note).join(' '), /Rest, Stretching & Easy Mobility/);
    assert.ok(!c.route.some(x => x.action === 'run' || /SRC OPEN|MORNING RUN/.test(x.title)));
    assert.deepEqual(E.settle(E.addDays(date, 1)), [{ type: 'rest', d: date }]);
    assert.deepEqual(E.S.hero, before);
    assert.equal(E.S.days[date].saved, false);
    assert.ok(!E.compass().resting);
    assert.equal(E.S.bosses.W1.struck, false);
  }
  fresh({ created: start, lastDay: '2027-01-10', hero: { streak: 7 } });
  E.toggleWeekendRest(); E.toggleWeekendRest();
  assert.deepEqual(E.settle('2027-01-11').map(x => x.type), ['miss', 'boss']);
  assert.equal(E.toggleWeekendRest(), false);
});

test('morning anchors reflect actual work, including undo', () => {
  fresh({ lastDay: '2027-01-09' });
  assert.equal(E.compass().anchor, false);
  run();
  assert.ok(E.compass().anchor);
  E.undoActivity(E.today().activities[0].id);
  assert.equal(E.compass().anchor, false);
  E.completeLearn('chem');
  assert.ok(E.compass().anchor);
  E.undoLearn('chem');
  const [a, b] = E.today().quests;
  E.shrinkQuest(a.id); E.completeQuest(a.id);
  assert.equal(E.compass().anchor, false);
  E.completeQuest(b.id);
  assert.ok(E.compass().anchor);
  E.undoQuest(b.id);
  workout();
  assert.ok(E.compass().anchor);
});

test('v1.3.1 weekend migration preserves the active roll, custom repeats and future pool edits', () => {
  const sat = '2027-01-09', sun = '2027-01-10';
  const raw = { lastDay: sat, poolsReady: true, templates: [
    ...QDATA.QUESTS.filter(t => !t.id.startsWith('pool-weekend-')), { id: 'my-repeat', title: 'My repeat', days: [0] }
  ], days: { [sat]: { made: true, quests: [{ id: 'a', title: 'Already rolled', done: true }] } },
  settings: { weekend: { sat: { wake: '25:00', open: '16:00', close: '12:00' } } } };
  fresh(raw);
  assert.deepEqual(E.S.settings.weekend, QDATA.WEEKEND);
  assert.equal(E.setWeekend('sun', { wake: '10:00', open: '19:00', close: '18:00' }), false);
  E.save(); E.load(sat);
  assert.deepEqual(E.today().quests.filter(q => !q.trial).map(q => [q.title, q.done]), [['Already rolled', true]]);
  assert.equal(E.S.templates.filter(t => t.id.startsWith('pool-weekend-')).length, 4);
  const next = E.tomorrowFirst();
  E.settle(sun);
  assert.equal(E.today().quests[0].title, next);
  const pack = E.today().quests.find(q => q.core === 'pool-weekend-pack');
  assert.ok(pack && E.today().quests.some(q => q.title === 'My repeat'));
  assert.ok(E.today().quests.some(q => /pool-weekend-(bingo|reset)/.test(q.core)));
  E.deleteQuest(pack.id, true); E.load(sun);
  assert.ok(!E.S.templates.some(t => t.id === 'pool-weekend-pack'));
  E.settle('2027-01-11');
  assert.ok(!E.today().quests.some(q => q.core.startsWith('pool-weekend-')));
});

test('stretch checks never gate workouts; one daily bonus before or after finish, undo until banked', () => {
  fresh();
  for (let i = 0; i < 3; i++) E.toggleStretch(1, 'P', i);
  assert.equal(E.S.hero.loose, 0);
  E.load(start);
  const hp = E.bossAt().hp;
  const result = workout();
  assert.deepEqual([result.stretch.a.xp, result.stretch.a.dmg, result.stretch.a.gold], [4, 4, 1]);
  assert.equal(E.bossAt().hp, hp - 44);
  E.load(start);
  E.toggleStretch(1, 'P', 1);
  assert.deepEqual([E.S.hero.loose, E.S.hero.gold, E.bossAt().hp], [50, 12, hp - 40]);
  assert.equal(E.toggleStretch(1, 'P', 1).bonus.a.xp, 4);
  for (const e of Object.keys(E.session(1, 'H').sets)) E.toggleExercise(1, 'H', e);
  assert.ok(E.finishSession(1, 'H'));
  for (let i = 0; i < 3; i++) assert.equal(E.toggleStretch(1, 'H', i).bonus, null);
  assert.equal(E.S.hero.loose, 104);
  E.completeLearn('chem'); clearTrial();
  assert.ok(E.lightCampfire()); E.load(start);
  assert.equal(E.toggleStretch(1, 'P', 0), null);
  E.settle(E.addDays(start, 1));
  assert.ok(E.repeatSession(1, 'P'));
  assert.deepEqual(E.stretchState(1, 'P').checked, [false, false, false]);
  assert.equal(workout().stretch, null);
  E.toggleStretch(1, 'P', 0); E.toggleStretch(1, 'P', 1);
  assert.equal(E.toggleStretch(1, 'P', 2).bonus.a.xp, 4);
});

test('15-minute light Core & Stretch is half a fuel of mobility, not a workout, anchor or stretch bonus', () => {
  fresh();
  E.logActivity({ kind: 'sport', type: 'Core & Stretch', minutes: 15, intensity: 'Light' });
  E.load(start);
  assert.deepEqual([E.fuelFor().total, E.fuelFor().move, E.fuelFor().study], [0.5, false, false]);
  assert.equal(E.today().workouts, 0);
  assert.equal(E.today().stretchBonus, null);
  assert.equal(E.undoActivity(E.today().activities[0].id), true);
  assert.equal(E.fuelFor().total, 0);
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
  assert.deepEqual(Object.values(E.session(1, 'H').sets).map(a => a.length), [3, 2, 3, 1]);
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

test('old saves ascend by level, keep teleports after level loss and announce each new floor once', () => {
  fresh({ hero: { level: 4 }, shop: { owned: ['ruby'], tint: 'ruby' } });
  assert.equal(E.S.shop.tint, 'ruby');
  assert.equal(E.S.tower.floor, 2);
  assert.equal(E.teleport(3), false);
  assert.ok(E.teleport(1));
  E.today().saved = true;
  E.S.hero.loose = [4, 5, 6, 7].reduce((sum, lv) => sum + E.need(lv), 0);
  assert.deepEqual(E.lightCampfire().floors.map(f => f.id), [3, 4]);
  assert.equal(E.S.tower.floor, 4);
  E.S.hero.level = 7;
  E.S.hero.cursed = true;
  E.teleport(2);
  E.load(start);
  assert.equal(E.S.tower.unlocked, 4);
  assert.equal(E.S.tower.floor, 2);
  E.S.hero.loose = E.need(7);
  assert.deepEqual(E.lightCampfire().floors, []);
  assert.equal(E.S.tower.floor, 2);
});

test('Sanctuary slots replace, stack and remove without recharging or trusting unowned items', () => {
  fresh({ hero: { gold: 8000 }, shop: { owned: ['cat', 'cat', 'unknown'], equipped: { pet: { ids: ['owl'] } } } });
  assert.deepEqual(E.S.shop.equipped.pet.ids, []);
  const original = QDATA.COSMETICS.slice(0, 21);
  for (const it of original) E.buy(it.id);
  E.load(start);
  assert.equal(E.S.shop.owned.length, 21);
  assert.equal(E.S.shop.tint, 'violet');
  const gold = E.S.hero.gold;
  assert.deepEqual(E.S.shop.equipped.props.ids, ['rack', 'scope']);
  E.buy('cat'); E.buy('owl'); E.buy('tea'); E.buy('butterflies');
  E.load(start);
  const loadout = E.S.shop.equipped;
  assert.deepEqual(loadout.pet.ids, ['owl']);
  assert.deepEqual(loadout.props.ids, ['scope', 'tea']);
  assert.deepEqual(loadout.butterflies.ids, []);
  assert.deepEqual(loadout.fireflies.ids, ['fireflies']);
  assert.equal(E.S.hero.gold, gold);
  E.buy('tint-violet');
  assert.equal(E.S.shop.tint, 'amber');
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
  const all = [...QDATA.ENCOUNTERS, QDATA.TRAINING_BOSS, ...QDATA.ROAMING];
  assert.equal(new Set(all.map(e => Sprites.SPR['boss_' + e.sprite]?.rgba.filter((_, i) => i % 4 === 3).join(','))).size, 16);
  const icons = QDATA.SHOP.map(it => Sprites.SPR[it.icon].rgba.join(','));
  assert.equal(new Set(icons).size, icons.length);
});

const sat = '2027-01-09';
// A stand-in lock takes the physical trial's id, so these tests only weigh quests and anchors.
const quests = (...tiers) => E.today().quests = [...tiers.map((tier, i) => ({ id: 'q' + i, core: 'c' + i, title: 'Quest', shrink: '', phase: 'campus', tier, roll: 1 })),
  { id: `trial-${E.S.lastDay}-0`, core: '', title: 'Lock', shrink: '', phase: 'campus', tier: 'M', trial: { t: 'x', family: 'focus', muscles: [], unit: 'min' } }];
const finish = (...ids) => ids.forEach(i => E.completeQuest('q' + i));

test('weekday fuel needs 6 and a study anchor; capped sources cannot be spammed', () => {
  fresh(); quests('L', 'L', 'M', 'M', 'S');
  finish(0, 1, 2, 3, 4);
  assert.deepEqual([E.fuelFor().total, E.gate().ok, E.lightCampfire()], [6.5, false, null]);
  fresh(); quests('M', 'M', 'L', 'M');
  E.completeLearn('chem'); finish(0, 1);
  assert.equal(E.gate().ok, false);
  finish(2);
  assert.deepEqual([E.fuelFor().total, E.gate().ok], [6, true]);
  assert.ok(E.lightCampfire());
  fresh(); quests('L', 'M', 'M');
  workout(); finish(0, 1);
  assert.deepEqual([E.fuelFor().total, E.gate().ok, E.gate().msg], [6, false, 'Needs a class, a focus lock or a 25-min sprint.']);
  E.today().deep = 1;
  assert.equal(E.gate().ok, true);
  fresh(); quests('M');
  E.today().sprints = 20;
  for (let i = 0; i < 5; i++) { run('WARMUP / COOLDOWN'); E.logActivity({ kind: 'sport', type: 'Core & Stretch', minutes: 20 }); }
  assert.deepEqual([E.fuelFor().total, E.fuelFor().move, E.fuelFor().study], [3, false, false]);
  E.toggleLiving();
  for (const c of QDATA.CLASSES) E.completeLearn(c.id);
  assert.deepEqual([E.fuelFor().parts.learn, E.fuelFor().parts.living], [8, 1]);
});

test('a cursed day also needs two quests and can be escaped on shrunk ones', () => {
  fresh(); quests('M', 'M', 'M'); E.S.hero.cursed = true;
  for (const c of ['chem', 'russian', 'phys130b']) E.completeLearn(c);
  assert.deepEqual([E.fuelFor().total, E.gate().ok], [6, false]);
  E.shrinkQuest('q0'); E.shrinkQuest('q1');
  assert.equal(E.tokens(), 0);
  finish(0, 1);
  assert.equal(E.gate().ok, true);
  assert.ok(E.lightCampfire().uncursed);
});

test('weekends need 4 of 6 quests plus movement, or gentle recovery in Rest Mode', () => {
  const weekend = (...tiers) => { stored = null; E.load(sat); quests(...tiers); };
  weekend('M', 'M', 'M', 'M', 'M', 'M'); finish(0, 1, 2);
  run();
  assert.deepEqual([E.gate().needQuests, E.gate().ok], [4, false]);
  finish(3);
  assert.equal(E.gate().ok, true);
  E.undoActivity(E.today().activities[0].id);
  assert.equal(E.gate().ok, false);
  E.toggleWeekendRest();
  assert.equal(E.gate().ok, false);
  E.toggleStretch(1, 'L', 0);
  assert.equal(E.gate().ok, true);
  E.toggleStretch(1, 'L', 0);
  assert.ok(E.restCheckIn()); E.load(sat);
  assert.deepEqual([E.gate().mode, E.gate().ok, E.restCheckIn()], ['rest', true, false]);
  weekend('M', 'M', 'M'); run(); finish(0, 1);
  assert.deepEqual([E.gate().needQuests, E.gate().ok], [2, true]);
});

test('the holiday Rest Shrine keeps its lenient save and never costs anything', () => {
  const mlk = '2027-01-18';
  stored = null; E.load(mlk); quests('M', 'M'); E.S.created = start;
  assert.equal(E.gate().mode, 'holiday');
  E.shrinkQuest('q0'); finish(0);
  assert.equal(E.gate().ok, true);
  assert.deepEqual(E.settle(E.addDays(mlk, 1)).map(x => x.type), ['rest']);
  assert.equal(E.S.hero.hp, 100);
});

test('the XP curve rises every level and totals match banking, across multi-level jumps', () => {
  fresh();
  for (let l = 1; l < 60; l++) assert.ok(E.need(l + 1) > E.need(l));
  E.S.hero.loose = E.totalXpForLevel(7) + 5;
  E.today().saved = true;
  assert.deepEqual(E.lightCampfire().levels, [2, 3, 4, 5, 6, 7]);
  assert.deepEqual([E.S.hero.level, E.S.hero.xp], [7, 5]);
  assert.deepEqual(E.S.hero.pendingChests, [2, 3, 4, 5, 6, 7]);
});

test('a v1.5 save keeps its XP under the new curve and only earns chests from here on', () => {
  fresh({ v: 2, lastDay: start, hero: { level: 6, xp: 274, gold: 90 }, nextGym: 'L', prs: [{ d: start, k: 'pull', r: 6 }],
    days: { [start]: { made: true, quests: [{ id: 'x', title: 'Mine', core: 'pool-bed', done: true }] } },
    templates: [{ id: 'pool-bed', title: "Make bed immediately so you don't crawl back in", shrink: 'My own words', pool: true }], poolsReady: true });
  assert.deepEqual([E.S.hero.level, E.S.hero.xp], [6, 274]);
  assert.deepEqual([E.S.hero.pendingChests, E.S.hero.claimedChests], [[], [2, 3, 4, 5, 6]]);
  assert.deepEqual([E.S.nextGym, E.S.prs[0].r, E.today().quests[0].title, E.S.hero.gold], ['L', 6, 'Mine', 90]);
  assert.equal(E.S.templates[0].shrink, 'My own words');
  assert.equal(E.S.templates[0].title, QDATA.QUESTS.find(q => q.id === 'pool-bed').title);
  E.save(); E.load(start);
  E.bank(E.need(6));
  assert.deepEqual([E.S.hero.level, E.S.hero.pendingChests], [7, [7]]);
});

test('each chest pays once, survives reload and hollow level loss, and turns capped items into gold', () => {
  fresh(); const h = () => E.S.hero;
  E.bank(E.totalXpForLevel(4)); E.save(); E.load(start);
  assert.equal(E.claimChest(9), null);
  assert.deepEqual([E.claimChest().level, E.claimChest(3).shield, E.shields()], [2, 1, 3]);
  const gold = h().gold; E.load(start);
  assert.equal(E.claimChest(3), null);
  assert.equal(h().gold, gold);
  h().level = 2; h().xp = 0;
  E.bank(E.need(2) + E.need(3));
  assert.deepEqual(h().pendingChests, [4]);
  h().wards = 3; h().hollow = { trial: 0 }; h().hp = 20;
  E.bank(E.totalXpForLevel(15) - E.totalXpForLevel(4));
  const r = E.claimChest(15);
  assert.deepEqual([r.gold, r.hp, E.shields(), h().wards], [E.chestGold(15) + 120 + 150, 0, 3, 3]);
});

test('every exercise and swap has a full guide, and a custom swap still gets one', () => {
  const moves = Object.values(QDATA.EXERCISES).flatMap(x => [x, ...x.swaps]);
  for (const { name } of moves) {
    const g = QDATA.GUIDES[name];
    assert.ok(g && g.growth && g.setup.length >= 2 && g.cues.length >= 2, name);
  }
  assert.equal(QDATA.guideFor('Zercher Something'), QDATA.CUSTOM_GUIDE);
});

test('praise never repeats back to back and keeps "good boy" off the fire lines', () => {
  const buckets = Object.values(QDATA.PRAISE_TIERS).flat();
  assert.deepEqual(buckets.sort(), Object.keys(QDATA.PRAISE).sort());
  for (const b of buckets) {
    const recent = {}; let last;
    for (let i = 0; i < 60; i++) { const line = QDATA.pickPraise(b, recent); assert.notEqual(line, last); last = line; }
  }
  for (const b of ['workout', 'pr', 'reps', 'hardrun', 'combo', 'boss']) assert.doesNotMatch(QDATA.PRAISE[b].join(' '), /good boy/i);
});
