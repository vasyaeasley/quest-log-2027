/* QUEST LOG 2027 - data.js
 * All tunable content lives here: calendar, bosses, training plan, bingo tiles, shop, quests. */
(() => {
'use strict';

const QUARTER = {
  start: '2027-01-04', instructionEnd: '2027-03-12', finalsStart: '2027-03-13', end: '2027-03-19',
  /* Zero-penalty holidays. Add more dates here (YYYY-MM-DD) if you want them. */
  restDays: { '2027-01-18': 'MLK DAY', '2027-02-15': "PRESIDENTS' DAY" },
  milestones: [
    { date: '2027-01-04', name: 'Quarter Start', note: 'Week 1. Hardcore stakes arm.' },
    { date: '2027-01-18', name: 'MLK Rest Shrine', note: 'No missed-day penalty.' },
    { date: '2027-02-01', name: 'Midterm Boss Wave', note: 'Weeks 5 and 6.' },
    { date: '2027-02-15', name: "Presidents' Day Shrine", note: 'No missed-day penalty.' },
    { date: '2027-03-12', name: 'Last Day of Instruction', note: 'The Lich strikes tonight.' },
    { date: '2027-03-13', name: 'Finals Gauntlet', note: 'Final boss. Exams Mar 13 and 15-19.' },
    { date: '2027-03-19', name: 'Quarter Clear', note: 'Grand Chest opens.' }
  ]
};

/* One encounter per week. HP is tuned to about five to seven days of real work (roughly 70-100 damage a day).
 * A living boss strikes when its end date rolls over. */
const ENCOUNTERS = [
  { id: 'W1', week: 1, start: '2027-01-04', end: '2027-01-10', sprite: 'slime', name: 'CRYPT SENTINEL', hp: 560, taunt: 'It hunts the hours you lose.' },
  { id: 'W2', week: 2, start: '2027-01-11', end: '2027-01-17', sprite: 'golem', name: 'MOSS COLOSSUS', hp: 520, taunt: 'Slow, patient, made of backlog.' },
  { id: 'W3', week: 3, start: '2027-01-18', end: '2027-01-24', sprite: 'automaton', name: 'CLOCKWORK REAPER', hp: 540, taunt: 'Every tick obeys a Lagrangian.' },
  { id: 'W4', week: 4, start: '2027-01-25', end: '2027-01-31', sprite: 'juggernaut', name: 'PENDULUM JUGGERNAUT', hp: 560, taunt: 'Every minute swings back harder.' },
  { id: 'W5', week: 5, start: '2027-02-01', end: '2027-02-07', sprite: 'wraith', name: 'STORM WRAITH', hp: 640, taunt: 'Midterm wave. Curl up or fight.' },
  { id: 'W6', week: 6, start: '2027-02-08', end: '2027-02-14', sprite: 'serpent', name: 'VOLTAIC ARC-SERPENT', hp: 660, taunt: 'A closed loop of unfinished work.' },
  { id: 'W7', week: 7, start: '2027-02-15', end: '2027-02-21', sprite: 'chimera', name: 'ALCHEMICAL CHIMERA', hp: 580, taunt: 'Three heads, one unbalanced equation.' },
  { id: 'W8', week: 8, start: '2027-02-22', end: '2027-02-28', sprite: 'hydra', name: 'CATALYST HYDRA', hp: 620, taunt: 'It lowers the barrier to quitting.' },
  { id: 'W9', week: 9, start: '2027-03-01', end: '2027-03-07', sprite: 'furnace', name: 'CRUCIBLE FURNACE-TITAN', hp: 640, taunt: 'Finish the lab report first.' },
  { id: 'W10', week: 10, start: '2027-03-08', end: '2027-03-12', sprite: 'lich', name: 'SYLLABUS LICH', hp: 500, taunt: 'Every topic you skipped, risen.' },
  { id: 'FINALS', week: 11, start: '2027-03-13', end: '2027-03-19', sprite: 'dragon', name: 'OBSIDIAN EXAM DRAGON', hp: 760, taunt: 'Everything you learned, all at once.' }
];
const TRAINING_BOSS = { sprite: 'dummy', name: 'OAKEN SPARRING POST', hp: 400, taunt: 'Harmless. Hit it all you want.' };
const ROAMING = [
  { sprite: 'cairn', name: 'WANDERING GOLEM', hp: 560, taunt: 'Off-season sparring partner.' },
  { sprite: 'stray', name: 'STRAY WRAITH', hp: 600, taunt: 'Lost on the way to a midterm.' },
  { sprite: 'rustbot', name: 'RUSTED AUTOMATON', hp: 560, taunt: 'Still counting down to something.' },
  { sprite: 'feral', name: 'FERAL CHIMERA', hp: 640, taunt: 'Escaped the lab over break.' }
];

/* Total XP to reach them: C 1,590 / B 6,710 / A 9,750 / S 12,240. S also needs everything in S_GATE. */
const RANKS = [[19, 'S-RANK MONARCH'], [16, 'A-RANK VANGUARD'], [12, 'B-RANK KNIGHT'], [4, 'C-RANK FIGHTER'], [1, 'E-RANK NOVICE']];
const UNLOCKS = { 2: 'Lantern and backpack', 3: 'Physics tomes and alchemy bottle', 4: 'Climbing rope and chalk bag', 5: 'Hovering crystal beacon', 7: 'Stone banner and gilded chest' };
const S_GATE = { bosses: 7, overdrives: 15, curfewHits: 40, curfewRate: 0.8, slips: 7 };
const STREAK_TIERS = [[21, 1.12, 'FLAME ASCENDED'], [14, 1.09, ''], [7, 1.06, ''], [3, 1.03, ''], [0, 1, '']];

/* Daily pay. Bare minimum lands near 100 XP a day, steady near 150, hard consistency near 200. */
const TIERS = {
  S: { xp: 4, dmg: 4, gold: 1, label: 'MINOR' },
  M: { xp: 7, dmg: 8, gold: 3, label: 'STANDARD' },
  L: { xp: 11, dmg: 12, gold: 4, label: 'MAJOR' }
};
const REWARD = {
  learn: { xp: 15, dmg: 15, gold: 4 }, living: { xp: 3, dmg: 5 }, discipline: { hp: 10, gold: 10 },
  workout: { xp: 50, dmg: 40, gold: 12 }, pr: { xp: 40, dmg: 25, gold: 8 }, sprint: { xp: 4, dmg: 4, gold: 1 },
  warmup: { xp: 3, dmg: 3, gold: 1 }, run: { xp: 20, dmg: 20, gold: 5 }, climb: { xp: 22, dmg: 22, gold: 5 },
  combo: { xp: 10, dmg: 10, gold: 3 }, extraRun: 5, sport: { base: 4, per: 6, max: 20, dmg: 20, gold: 4 },
  stretch: { xp: 4, dmg: 4, gold: 1 },
  trial: { xp: 35, dmg: 25, gold: 6 }, redGate: { xp: 55, dmg: 40, gold: 12 }, lock: { xp: 12, dmg: 12, gold: 4 },
  overdrive: { xp: 12, dmg: 10, gold: 4 }, forgeBurst: { xp: 60, gold: 40 },
  fullClear: { xp: 20, gold: 12, hp: 15 }, boss: { xp: 60, gold: 50, hp: 15 },
  tile: { xp: 30, gold: 25 }, line: { xp: 90, gold: 75 }, quarter: { xp: 250, gold: 200 }
};
const PENALTY = { missHp: 25, soulDrop: 0.4, soulReclaim: 0.75, curse: 0.75, shieldHp: 15, shieldXp: 20, bossHp: 15, bossXp: 50, trialDays: 2, trialHp: 60 };

/* need(level) = base + step * (level - 1). sync.js reads the same totals through QuestEngine. */
const XP_CURVE = { base: 510, step: 20 };

/* Campfire fuel. Everything is derived from the day's records, so nothing here can drift during a sync. */
const FUEL = {
  target: 6,
  quest: { S: 0.5, M: 1, L: 2 }, shrunk: 0.5,
  learn: 2, living: 0.5, livingCap: 1,
  workout: 3, run: 3, climb: 3, sport: 3, sportMinutes: 20,
  warmup: 0.5, warmupCap: 1, mobility: 0.5, mobilityCap: 1, sprint: 0.5, sprintCap: 1,
  trial: 1, deepMinutes: 25,
  cursedQuests: 2,
  coreMinutes: 15,
  // sportCounts: let a 20-min sport stand in for the weekend run, climb or workout
  weekend: { quests: 4, share: 2 / 3, sportCounts: false }
};

/* One chest per level gained. A bonus over its cap turns into the gold listed in overflow. */
const CHEST = { gold: 25, perLevel: 5, hp: 15, shieldEvery: 3, wardEvery: 5, maxWards: 3, overflow: { shield: 120, wards: 150 } };

/* Shrink Tokens and Defer Shields. Both start at 2 and hold at 3. */
const PASSES = { start: 2, cap: 3, forgeDays: 7, shopDays: 14, legacyGold: 110 };

/* One-time wipe at midnight Pacific on Jan 4, as a UTC instant so time zones cannot move it. */
const SEASON = { id: 'winter2027_jan4', at: Date.parse('2027-01-04T08:00:00Z'), day: '2027-01-04' };

/* Minutes past midnight for the night that just ended. Nights are named after the evening they start on. */
const CURFEW = {
  tz: 'America/Los_Angeles', week: { warn: -30, limit: 0 }, late: { warn: 60, limit: 90 }, lateNights: [5, 6],
  opens: 21 * 60, rollover: 4 * 60, checkInUntil: 14 * 60, aura: 1.15, miss: 8, missAgain: 18,
  zones: [['America/Los_Angeles', 'Pacific (UCR)'], ['America/Denver', 'Mountain'], ['America/Chicago', 'Central'], ['America/New_York', 'Eastern'], ['Europe/London', 'London'], ['Europe/Berlin', 'Central Europe'], ['Asia/Tokyo', 'Tokyo'], ['device', "This device's clock"]]
};
const GYM_DAYS = [1, 3, 5];

const PHASES = [
  { id: 'morning', name: 'MORNING', icon: 'tent', from: 4 },
  { id: 'campus', name: 'CAMPUS', icon: 'shoe', from: 10 },
  { id: 'living', name: 'LIVING ROOM', icon: 'potion', from: 17 },
  { id: 'evening', name: 'EVENING', icon: 'lantern', from: 21 }
];

/* days: 0 = Sunday ... 6 = Saturday */
const ALL = [0, 1, 2, 3, 4, 5, 6];
const quest = (id, phase, title, shrink, tier = 'M') => ({ id: 'pool-' + id, phase, title, shrink, tier, days: ALL, pool: true });
const QUESTS = [
  quest('alarm', 'morning', 'Feet on the floor within 5 min of the alarm, no scrolling in bed', 'Sit up and get your feet off the bed before any app'),
  quest('thanks', 'morning', 'Write the 3 things that would make today a win, on paper', 'Write 1', 'S'),
  quest('daylight', 'morning', 'First 30 min awake with no phone: water, clothes, bag packed', 'First 10 min, no phone'),
  quest('bed', 'morning', "Make the bed so you can't crawl back in", 'Pull the blanket flat', 'S'),
  quest('desk', 'campus', 'Start library/desk block with phone zipped in bag (no 30m scroll)', '15 min, phone face-down across table', 'L'),
  quest('hard', 'campus', 'Open the hard problem before texts or feeds', 'Read problem 1 and copy it down'),
  quest('away', 'campus', 'Attend scheduled classes with phone silent & away', 'Stay phone-free for the first 30 min'),
  quest('derive', 'campus', 'Ask 1 real question or do 1 derivation from scratch, no peeking', 'Just write the starting equation', 'L'),
  quest('room', 'living', 'Study 45 min in living room before walking near bedroom PC', '15 min living room start', 'L'),
  quest('steam', 'living', 'Zero Steam/game launches until the workout or trial is logged', 'Wait 15 min & do one set first'),
  quest('body', 'living', 'Move for real: climb, run, lift, or play something with friends', '10 push-ups and 15 squats, right where you are'),
  quest('park', 'evening', 'Park phone charger across the room before midnight', 'Flip phone grayscale & put out of reach'),
  quest('bag', 'evening', 'Pack gym shoes/chalk bag + water bottle for tomorrow', 'Shoes by the door', 'S'),
  quest('reset', 'evening', '2 min clearing the desk, 5 min stretching, then bed', 'Just clear the desk', 'S'),
  { ...quest('weekend-wake', 'morning', 'Up within 1 hr of weekday wake time, first hour off the PC', 'Out of bed, 15 min off every screen', 'S'), days: [6, 0] },
  { ...quest('weekend-bingo', 'living', 'Complete 1 Bingo tile step (or log toward a counter)', 'Choose the next tiny step', 'S'), days: [6, 0] },
  { ...quest('weekend-reset', 'living', '20-min apartment/room/laundry reset or grocery/meal prep', 'Put away five things'), days: [6, 0] },
  { ...quest('weekend-pack', 'evening', '5-min Sunday pack: bag, gym shoes & water bottle ready for Monday', 'Put your bag by the door', 'S'), days: [0] }
];

/* Earlier wordings. A stored template still using it gets the new text; anything you edited is left alone. */
const OLD_QUEST_TEXT = {
  'pool-alarm': [['Feet on floor within 5 min of alarm (no bed scrolling)', 'Sit upright & drop feet off bed before opening any app']],
  'pool-thanks': [["Name 3 things you're grateful for today", 'Name 1 genuine thing'], ['Name 3 things that went okay lately', 'Name 1. Good coffee counts']],
  'pool-daylight': [['Sunlight + big glass of water before phone apps', '1 glass of water by the window'], ['Daylight and a big glass of water before the phone', 'One glass of water by the window']],
  'pool-bed': [["Make bed immediately so you don't crawl back in", 'Pull blanket flat']],
  'pool-hard': [['Open the hard problem FIRST before checking texts/feeds', 'Read & copy problem #1']],
  'pool-derive': [['Ask 1 question or solve 1 derivation from scratch (no peeking)', 'Write out the starting equation alone']],
  'pool-body': [['Active body check: climb, run, lift, or sport w/ friends', '10 push-ups + 2 strict pull-ups'], ['Move for real: climb, run, lift, or play something with friends', '10 push-ups and 2 strict pull-ups']],
  'pool-reset': [['2-min desk/room reset + 5 min stretch before bed', 'Clear just your workspace']],
  'pool-weekend-wake': [['Up within 1 hr of weekday wake time + sunlight', 'Open the curtains and drink water']],
  'pool-steam': [['Zero Steam/game launches until daily Learn + Movement hit', 'Wait 15 min & solve 1 step first']]
};

const WEEKEND = {
  sat: { wake: '10:30', open: '15:00', close: '19:00' },
  sun: { wake: '10:00', open: '15:00', close: '23:00' }
};

const CLASSES = [
  { id: 'phys130b', code: 'PHYS 130B', name: 'Mechanics', icon: 'phys130b', color: '#7fb5ff', hint: 'e.g. Coupled oscillators' },
  { id: 'phys135b', code: 'PHYS 135B', name: 'E&M', icon: 'phys135b', color: '#ff7a6b', hint: 'e.g. Faraday induction' },
  { id: 'chem', code: 'CHEM 002B/02LB', name: 'Chemistry + Lab', icon: 'chem', color: '#b366ff', hint: 'e.g. Rate laws, lab prep' },
  { id: 'russian', code: 'RUSN 002', name: 'Language', icon: 'russian', color: '#e3cf9f', hint: 'e.g. Verbs of motion, 20 new words' }
];

// Local minutes from midnight. The route ends at the 4 AM game-day boundary.
const meeting = (cid, days, start, end, kind = 'Lecture', zoom = false) =>
  days.map(day => ({ cid, day, start, end, kind, zoom }));
const MEETINGS = [
  ...meeting('russian', [1, 2, 4], 600, 650),
  ...meeting('russian', [3], 600, 650, 'Lecture', true),
  ...meeting('phys135b', [1, 3, 5], 960, 1010),
  ...meeting('phys135b', [4], 720, 770, 'Discussion'),
  ...meeting('phys130b', [2, 4], 840, 920),
  ...meeting('phys130b', [5], 660, 710, 'Discussion'),
  ...meeting('chem', [2, 4], 930, 1010),
  ...meeting('chem', [3], 1020, 1070, 'Discussion'),
  ...meeting('chem', [3], 1080, 1250, 'Lab')
];
const WINDOWS = {
  1: ['Study after Russian → SRC Gym: {muscles} before 4 PM.', 'Light evening. Save by the fire.'],
  2: ['Study after Russian. Swap it with gym anytime.', 'Free time. Optional treadmill run or gym with friends. Running Club meets at 4 PM during Chem.'],
  3: ['ESCAPE ROOM: Leave after Zoom → library study → SRC Gym: {muscles} before 4 PM.', 'Stacked night. Light the campfire after lab. No extra studying.'],
  4: ['Snack / light review.', 'Lunch / reset.', 'Low energy? Core & Shoulder/Leg Stretching (optional). Rest with zero guilt.'],
  5: ['After Mechanics → SRC Gym: {muscles} (optional light HW).', 'Light evening. Leave overflow for the weekend.']
};

/* neg = slow negative, max = max test. Plank and hold values are seconds. */
const mk = (push, pull, ohp, plank, extra = {}) => ({ push, pull, ohp, plank, ...extra });
const rep = (n, r) => Array(n).fill(r);
const PLAN = [
  mk(rep(3, 7), [2, 2, 2, 'neg', 'neg'], rep(3, 10), 45, { pushText: '3 x 7', pullText: '3 x 2 + 2 slow negatives' }),
  mk(rep(3, 8), [2, 2, 2, 2, 'neg'], rep(3, 10), 45, { pushText: '3 x 8', pullText: '4 x 2 + 1 negative' }),
  mk(rep(4, 7), [3, 2, 2], rep(3, 12), 55, { pushText: '4 x 7', pullText: '3-2-2' }),
  mk(rep(4, 8), [3, 3, 2], rep(3, 12), 55, { pushText: '4 x 8', pullText: '3-3-2' }),
  mk(rep(3, 10), [3, 3, 2, 2], rep(3, 12), 65, { pushText: '3 x 10', pullText: '3-3-2-2' }),
  mk(rep(4, 9), [4, 3, 2], rep(3, 12), 65, { pushText: '4 x 9', pullText: '4-3-2' }),
  mk(rep(4, 10), [4, 3, 3], rep(3, 15), 75, { pushText: '4 x 10', pullText: '4-3-3' }),
  mk(rep(5, 9), [4, 4, 3], rep(3, 15), 75, { pushText: '5 x 9', pullText: '4-4-3' }),
  mk(rep(4, 12), [5, 4, 3], rep(3, 15), 90, { pushText: '4 x 12', pullText: '5-4-3' }),
  mk(['max', 10, 10], ['max', 3, 3], rep(3, 15), 90, { pushText: 'MAX TEST + 2 x 10', pullText: 'MAX TEST + 2 x 3' })
];
const SESSIONS = [
  { id: 'P', name: 'UPPER PUSH', focus: 'Chest, Shoulders & Triceps', note: 'Mon/Fri noon; skip Wed lab 6-9 PM.', order: ['push', 'incline', 'dip', 'raise', 'drop'] },
  { id: 'R', name: 'UPPER PULL', focus: 'Back (Lats + Upper), Rear Shoulders & Biceps', note: 'Rest a day before climbing.', order: ['pull', 'row', 'lat', 'curl', 'face'], optional: 'face' },
  { id: 'L', name: 'LEGS & CORE', focus: 'Quads, Hamstrings, Glutes, Calves & Abs', note: 'Fits weekends or Fri after class.', order: ['squat', 'rdl', 'extension', 'core', 'calf'], optional: 'calf' },
  { id: 'H', name: 'HOME / EXPRESS', focus: 'Full Body: Chest, Back, Shoulders & Core', note: 'Exam day or before Wed lab. Just the two 15s and the floor.', order: ['push', 'dbrow', 'ohp', 'plank'] }
];
// The first muscle is the primary target. Keep saved exercise names stable for PR history.
const move = (name, muscles, cue, gear, difficulty = 'SAME', shift = '', reason = '') =>
  ({ name, muscles: muscles.split('/'), cue, gear, difficulty, shift, reason });
const lift = (target, main, ...swaps) => ({ ...main, target, swaps });
const overhead = move('Seated Barbell OHP', 'Shoulders/Triceps', 'Press straight up without arching your back.', 'BAR', 'HARDER', 'Same: Shoulders', 'Use the rack to add weight in small steps.');
const step = move('Step-Ups', 'Glutes/Quads', 'Drive through the whole foot on the box.', 'BW', 'SAME', 'More: Glutes', 'No machine needed; train one leg at a time.');
const weighted = move('Weighted Plank', 'Abs/Shoulders', 'Brace your belly and keep your hips level.', 'WEIGHT', 'HARDER', 'Same: Abs', 'Add resistance instead of holding longer.');
const triceps = [
  move('Overhead Cable Extension', 'Triceps', 'Keep elbows still and straighten your arms overhead.', 'CABLE', 'SAME', 'More: Long head of triceps', 'Train the back of your arms in a stretched position.'),
  move('Close-Grip Bench', 'Triceps/Chest/Shoulders', 'Use a shoulder-width grip and keep elbows near your ribs.', 'BAR', 'HARDER', 'More: Chest', 'Use a bench to press a heavier load.')
];
const EXERCISES = {
  incline: lift('6-10', move('Incline DB Press', 'Upper Chest/Shoulders/Triceps', 'Build upper chest. Lower slowly to chest level.', 'DB'),
    move('Barbell Incline Bench', 'Upper Chest/Shoulders/Triceps', 'Lower the bar toward your upper chest.', 'BAR', 'SAME', 'Same: Upper chest', 'Use one bar when the dumbbells are taken.'),
    move('Hammer Strength Incline Press', 'Upper Chest/Shoulders/Triceps', 'Press up with your back against the pad.', 'MACHINE', 'EASIER', 'Same: Upper chest', 'Guided handles take care of balance.'),
    move('Flat DB Bench', 'Chest/Triceps/Shoulders', 'Lower beside your chest, then press straight up.', 'DB', 'SAME', 'More: Mid chest', 'Use a flat bench if inclines are busy.')),
  push: lift('', move('PUSH-UPS', 'Chest/Shoulders/Triceps', 'Build pressing strength. Lower your body in one line.', 'BW'),
    move('Weighted Push-Ups', 'Chest/Shoulders/Triceps', 'Brace your middle and lower with control.', 'BW + LOAD', 'HARDER', 'Same: Chest', 'Add a vest when regular reps feel easy.'),
    move('Assisted Dips', 'Triceps/Chest', 'Keep shoulders down and bend elbows comfortably.', 'MACHINE', 'EASIER', 'More: Triceps', 'Adjust the assistance to build clean reps.'),
    move('Full Dips', 'Triceps/Chest/Shoulders', 'Press the bars down without shrugging.', 'BW', 'HARDER', 'More: Triceps', 'Lift your full weight at a dip station.')),
  dip: lift('8-10', move('Weighted / Machine Dip', 'Triceps/Chest/Shoulders', 'Work the backs of your arms. Keep shoulders down.', 'DIP STATION'),
    move('Cybex Chest Press', 'Chest/Triceps', 'Set handles at chest height and press forward.', 'MACHINE', 'EASIER', 'More: Chest', 'A supported seat makes it easier to stabilize.'),
    move('Flat DB Press', 'Chest/Triceps/Shoulders', 'Press both weights evenly over your chest.', 'DB', 'SAME', 'More: Chest', 'Choose your own grip instead of fixed bars.'),
    move('Pec Deck', 'Chest', 'Bring your arms together like a wide hug.', 'MACHINE', 'EASIER', 'More: Chest', 'Rest tired triceps while working chest.')),
  raise: lift('12-15', move('Cable Lateral Raise', 'Side Shoulders', 'Build shoulder width. Control the drop.', 'CABLE'),
    move('DB Lateral Raise', 'Side Shoulders', 'Lift out to the sides without swinging.', 'DB', 'SAME', 'Same: Side shoulders', 'Skip the cable line.'),
    move('Machine Lateral Raise', 'Side Shoulders', 'Lead with elbows and keep your neck relaxed.', 'MACHINE', 'EASIER', 'Same: Side shoulders', 'Pads guide both arms together.')),
  drop: lift('10-12', move('Mechanical Drop Set', 'Triceps/Chest/Shoulders', 'Finish your pressing muscles with easier steps as you tire.', 'BW'),
    move('Tricep Rope Pushdown', 'Triceps', 'Pin elbows to your sides and press the rope down.', 'CABLE', 'EASIER', 'More: Triceps', 'Adjust the load without doing more push-ups.'), ...triceps),
  pull: lift('', move('PULL-UPS', 'Lats/Biceps/Upper Back', 'Build a wider back. Pull chest toward bar, lower slowly.', 'BW'),
    move('Assisted Pull-Up Machine', 'Lats/Biceps', 'Drive elbows down and lower slowly.', 'MACHINE', 'EASIER', 'Same: Lats', 'Extra support helps build full reps.'),
    move('Weighted Chin-Ups', 'Lats/Biceps', 'Use palms facing you and avoid swinging.', 'BW + LOAD', 'HARDER', 'More: Biceps', 'Add weight once strict reps feel easy.')),
  dbrow: lift('15-20', move('15-lb DB Row', 'Upper Back/Lats/Biceps', 'Hinge, flat back, pull to your pocket.', 'DB'),
    move('DB Rear Shoulder Fly', 'Rear Shoulders/Upper Back', 'Hinge and open your arms wide, slowly.', 'DB', 'SAME', 'More: Rear shoulders', 'Light weight feels heavy here.'),
    move('PULL-UPS', 'Lats/Biceps/Upper Back', 'Pull chest toward bar, lower slowly.', 'BW', 'HARDER', 'More: Lats', 'Only if you are doing this one at the SRC.')),
  row: lift('6-10', move('Chest-Supported / Hammer Strength Row', 'Upper Back/Lats/Biceps', 'Build upper back. Pull elbows back without rocking.', 'MACHINE'),
    move('Seated Cable Row', 'Upper Back/Lats/Biceps', 'Pull toward your ribs with a tall chest.', 'CABLE', 'SAME', 'Same: Upper back', 'Choose a comfortable handle and grip.'),
    move('Barbell Bent-Over Row', 'Upper Back/Lats/Abs', 'Hinge at the hips and pull to your ribs.', 'BAR', 'HARDER', 'More: Core', 'Train your trunk to hold you steady.')),
  lat: lift('8-12', move('Lat Pulldown', 'Lats/Biceps', 'Work the sides of your back. Pull elbows toward hips.', 'CABLE'),
    move('Single-Arm Cable Pulldown', 'Lats/Biceps', 'Pull one elbow down toward your pocket.', 'CABLE', 'SAME', 'Same: Lats', 'Give each side its own set.'),
    move('Straight-Arm Pulldown', 'Lats', 'Sweep the bar toward your thighs with soft elbows.', 'CABLE', 'SAME', 'More: Lats', 'Keep tired biceps out of the movement.')),
  face: lift('12-15', move('Cable Face Pulls', 'Rear Shoulders/Upper Back', 'Train the backs of your shoulders. Pull toward eye level.', 'CABLE'),
    { ...move('Rear Delt Pec Deck', 'Rear Shoulders/Upper Back', 'Open arms wide with your chest on the pad.', 'MACHINE', 'EASIER', 'Same: Rear shoulders', 'Chest support keeps you from swinging.'), display: 'Rear Shoulder Pec Deck' },
    move('Band Pull-Aparts', 'Rear Shoulders/Upper Back', 'Pull the band apart at chest height.', 'BAND', 'EASIER', 'Same: Rear shoulders', 'No cable station needed.')),
  curl: lift('10-12', move('Incline DB Curls', 'Biceps', 'Build the front of your arms. Keep elbows still.', 'DB'),
    move('Cable Curl', 'Biceps', 'Curl without leaning back.', 'CABLE', 'SAME', 'Same: Biceps', 'Keep tension through the whole curl.'),
    move('EZ-Bar Curl', 'Biceps/Forearms', 'Keep wrists straight on the angled grips.', 'BAR', 'SAME', 'More: Forearms', 'Angled grips may feel easier on your wrists.')),
  squat: lift('6-8', move('Barbell Rack Squat', 'Quads/Glutes/Abs', 'Build thighs and hips. Keep your whole foot planted.', 'BAR'),
    move('Hack Squat', 'Quads/Glutes', 'Keep your back on the pad as knees bend.', 'MACHINE', 'EASIER', 'More: Quads', 'The sled guides your path.'),
    move('Cybex Leg Press', 'Quads/Glutes', 'Press through both feet and keep hips down.', 'MACHINE', 'EASIER', 'Same: Quads', 'No rack or bar on your shoulders.'),
    move('Bulgarian Split Squat', 'Quads/Glutes', 'Lower straight down over the front foot.', 'DB', 'HARDER', 'More: Glutes', 'Challenge one leg and your balance.')),
  rdl: lift('8-10', move('Romanian Deadlift', 'Hamstrings/Glutes', 'Work the backs of your thighs. Push hips back, bar close.', 'BAR'),
    move('Seated Leg Curl', 'Hamstrings', 'Pull heels down while keeping hips seated.', 'MACHINE', 'EASIER', 'More: Hamstrings', 'Rest your lower back between heavy lifts.'),
    move('Lying Leg Curl', 'Hamstrings', 'Curl heels up without lifting your hips.', 'MACHINE', 'EASIER', 'More: Hamstrings', 'Isolate the backs of your thighs without gripping weights.'),
    move('DB RDL', 'Hamstrings/Glutes', 'Slide the weights down your thighs as hips move back.', 'DB', 'SAME', 'Same: Hamstrings', 'Use a lighter pair without a barbell.')),
  extension: lift('10-12', move('Leg Extension / Walking Lunge', 'Quads/Glutes', 'Train the fronts of your thighs. Control each bend.', 'MACHINE / BW'),
    move('Leg Press', 'Quads/Glutes', 'Bend your knees slowly, then press evenly.', 'MACHINE', 'SAME', 'More: Glutes', 'Use both legs together with back support.'), step),
  calf: lift('12-15', move('Standing / Seated Calf Raise', 'Calves', 'Build lower legs. Rise onto toes and lower slowly.', 'MACHINE'),
    move('Leg Press Calf Press', 'Calves', 'Move at the ankles, keeping knees soft.', 'MACHINE', 'SAME', 'Same: Calves', 'Stay on the leg press instead of switching stations.'),
    move('DB Calf Raise', 'Calves', 'Rise evenly on both feet and pause at the top.', 'DB', 'SAME', 'Same: Calves', 'No calf machine needed.')),
  core: lift('10-15', move('Hanging Knee / Leg Raise', 'Abs/Hip Flexors', 'Train lower abs. Curl hips up without swinging.', 'BW'),
    move('Cable Crunch', 'Abs', 'Curl ribs toward hips rather than pulling with arms.', 'CABLE', 'SAME', 'Same: Abs', 'Load your abs without hanging.'),
    move('Progressive Plank', 'Abs/Shoulders', 'Keep hips level and breathe as you brace.', 'BW', 'EASIER', 'Same: Abs', 'Start with short holds if grip is tired.'), weighted),
  // Keep partially logged v1.1 workouts finishable with their original movements.
  press: lift('8-10', move('Machine / DB Overhead Press', 'Shoulders/Triceps', 'Press overhead with ribs down.', 'DB / MACHINE'), overhead,
    move('Cable Shoulder Press', 'Shoulders/Triceps', 'Press up slowly without leaning back.', 'CABLE', 'SAME', 'Same: Shoulders', 'Change the handle angle for comfort.')),
  rope: lift('10-12', move('Tricep Rope Pushdown', 'Triceps', 'Train the backs of your arms. Keep elbows tucked.', 'CABLE'), ...triceps),
  legs: lift('10-12', move('Seated Leg Curl / Walking Lunges', 'Hamstrings/Glutes/Quads', 'Train your thighs with slow knee bends.', 'MACHINE / BW'),
    move('Leg Extension Machine', 'Quads', 'Straighten your legs without kicking.', 'MACHINE', 'EASIER', 'More: Quads', 'Focus on the fronts of your thighs.'), step),
  ohp: lift('', move('DB Overhead Press', 'Shoulders/Triceps', 'Build shoulders. Press up with ribs down.', 'DB'),
    move('Machine Shoulder Press', 'Shoulders/Triceps', 'Keep your back supported and press overhead.', 'MACHINE', 'EASIER', 'Same: Shoulders', 'Guided handles reduce the balance challenge.'), overhead),
  plank: lift('', move('Plank', 'Abs/Shoulders', 'Strengthen your middle. Stay straight and breathe.', 'BW'), weighted,
    move('Side Plank', 'Side Abs/Shoulders', 'Stack your hips and keep your body straight.', 'BW', 'HARDER', 'More: Side abs', 'Train each side to resist bending.'))
};
/* ---------- Form guide. Keyed by saved exercise name, so swaps and old sessions find their own entry. ---------- */
const form = (setup, cues, growth) => ({ setup, cues, growth });
const GUIDES = {
  'Incline DB Press': form(
    ['Set the bench to about 30 degrees. Any steeper and it turns into a shoulder press.', 'Kick the dumbbells up off your knees as you lie back.', 'Squeeze your shoulder blades together and plant both feet.'],
    ['Lower for 2-3 seconds until the weights sit beside your upper chest.', 'Keep your elbows about 45 degrees from your ribs.', 'Breathe in on the way down, out as you press.'],
    'Pause for a second in the deep stretch at the bottom. When every set hits 10 clean reps, go up 5 lb per hand.'),
  'Barbell Incline Bench': form(
    ['Bench at about 30 degrees, eyes just under the racked bar.', 'Grip a little wider than your shoulders, wrists stacked over elbows.', 'Set the safeties or grab a spotter.'],
    ['Lower to your upper chest, just below the collarbones.', 'Tap the chest lightly. No bounce.', 'Press up and slightly back until the bar is over your shoulders.'],
    'Keep your shoulder blades pinned so the chest gets the stretch. Hit 10 on every set, then add 5 lb.'),
  'Hammer Strength Incline Press': form(
    ['Set the seat so the handles line up with your upper chest.', 'Put your back and head flat on the pad.', 'Feet flat, shoulder blades pulled back.'],
    ['Press without letting your shoulders roll forward.', 'Stop just short of slamming your elbows straight.', 'Take about 3 seconds on the way back.'],
    'The machine handles balance, so you can push close to failure here. Chase the last two slow reps.'),
  'Flat DB Bench': form(
    ['Sit with the dumbbells on your thighs, then roll back with them.', 'Shoulder blades tucked under you, feet planted.', 'Start with the weights stacked over your shoulders.'],
    ['Lower until your upper arms dip just past the bench.', 'Keep your wrists straight over your elbows.', 'Press up in a slight arc without clanking the weights.'],
    'Dumbbells go deeper than a bar, so use that. Own the bottom inch before adding weight.'),
  'PUSH-UPS': form(
    ['Hands just outside your shoulders, fingers spread.', 'Squeeze your glutes and brace so you are one straight line.', 'Look at the floor a little ahead of your hands.'],
    ['Lower for 2 seconds until your chest nearly touches.', 'Elbows angle back, not straight out to the sides.', 'Push the floor away and breathe out.'],
    'Get your chest all the way down every rep. Once sets feel easy, slow the lowering to 3 seconds before adding reps.'),
  'Weighted Push-Ups': form(
    ['Wear a vest, or have someone set a plate across your upper back.', 'Hands just outside your shoulders, feet hip width.', 'Brace before the weight pulls your hips down.'],
    ['Lower under control until your chest is an inch off the floor.', 'Hips and shoulders rise together.', 'Breathe in going down, out going up.'],
    'Start with 5-10 lb. If your hips sag, the load is ahead of you, so drop it and keep the depth.'),
  'Assisted Dips': form(
    ['Pick an assist weight that leaves you 2 reps in the tank.', 'Set both knees or feet on the pad before you let go.', 'Lock your elbows and push your shoulders down.'],
    ['Lean forward slightly and bend until your upper arms are about level with the floor.', 'Lower for 2-3 seconds.', 'Press the bars down without shrugging.'],
    'Less assistance is the progress here. Take 5-10 lb off the stack once every set feels clean.'),
  'Full Dips': form(
    ['Step up to the bars and lock your arms before lifting your feet.', 'Push your shoulders down, away from your ears.', 'Cross your ankles and brace.'],
    ['Lean slightly forward and lower for 2-3 seconds.', 'Stop when your upper arms are level with the floor, sooner if your shoulders complain.', 'Press to straight arms without swinging.'],
    'Lean forward for more chest, stay upright for more triceps. Add weight once you own 12 deep reps.'),
  'Weighted / Machine Dip': form(
    ['On the machine, set the seat so the handles start near your ribs.', 'With a belt, clip the weight and let it hang still first.', 'Shoulders down, chest up.'],
    ['Lower for 3 seconds to a comfortable stretch.', 'Keep your elbows tracking back.', 'Press hard and finish with straight arms.'],
    'The deep half does most of the building. Add 5 lb only if your depth stays the same.'),
  'Cybex Chest Press': form(
    ['Set the seat so the handles match the middle of your chest.', 'Back flat on the pad, feet on the floor.', 'Use the foot lever, if it has one, to start the first rep.'],
    ['Press forward and keep your shoulders on the pad.', 'Come back slowly until your chest stretches.', 'Breathe out as you push.'],
    'Do not let the stack touch down between reps. Constant tension makes a light weight feel heavy.'),
  'Flat DB Press': form(
    ['Dumbbells on your thighs, then lie back with them.', 'Shoulder blades squeezed, feet planted.', 'Turn your palms slightly in if your shoulders prefer it.'],
    ['Lower both weights together, 2-3 seconds.', 'Forearms stay vertical the whole way.', 'Press until the weights are over your shoulders.'],
    'Think about bringing your elbows toward each other instead of lifting the weights. Your chest will notice.'),
  'Pec Deck': form(
    ['Set the seat so your elbows or hands sit at mid-chest height.', 'Put your back flat on the pad.', 'Set the arms to start where you feel a stretch, not a yank.'],
    ['Bring the handles together like a wide hug.', 'Squeeze for 1 second.', 'Open up slowly for 3 seconds.'],
    'Let the open position stretch you for a beat each rep. Go light enough to feel chest, not shoulders.'),
  'Cable Lateral Raise': form(
    ['Set the pulley near the bottom and stand side-on.', 'Hold the handle in your far hand with the cable crossing in front of you.', 'Stand tall with a soft bend in the elbow.'],
    ['Lift out to the side until your hand reaches shoulder height.', 'Lead with your elbow.', 'Take 3 seconds to lower.'],
    'The cable keeps pulling at the bottom, so start each rep from a full stretch across your body.'),
  'DB Lateral Raise': form(
    ['Stand with light dumbbells at your sides.', 'Lean forward slightly and bend your elbows a touch.', 'Brace so your hips stay out of it.'],
    ['Raise out wide until your arms are level with the floor.', 'Reach toward the walls, not the ceiling.', 'Lower slower than you lifted.'],
    'Go lighter than your ego wants. After the last full rep, do 5 small ones from the bottom.'),
  'Machine Lateral Raise': form(
    ['Set the seat so your shoulders line up with the machine pivots.', 'Press your forearms into the pads.', 'Sit tall with your chest against the support if there is one.'],
    ['Drive your elbows out and up to shoulder height.', 'Keep your neck long and relaxed.', 'Lower for 2-3 seconds.'],
    'A safe one to push near failure. When you can hold the top of rep 15 for a second, move the pin.'),
  'Mechanical Drop Set': form(
    ['You need three push-up versions: diamond, regular, then hands on a bench.', 'Put the bench right next to you so there is no walking between them.', 'Brace the same way for all three.'],
    ['Diamond first. Stop 1 rep before your form goes.', 'Switch to the next easier one with no rest.', 'Keep the lowering at 2 seconds even when it burns.'],
    'The point is staying close to failure for longer. Log the total and beat it by 1 or 2 next time.'),
  'Tricep Rope Pushdown': form(
    ['Clip the rope to a high pulley.', 'Step back half a pace and lean forward a little.', 'Tuck your elbows against your sides.'],
    ['Push down and split the rope apart at the bottom.', 'Only your forearms move.', 'Let it rise for 2-3 seconds until your forearms pass level.'],
    'Hold the lockout for a full second each rep. Add weight when all sets hit 12 with still elbows.'),
  'Overhead Cable Extension': form(
    ['Set the pulley around hip height or lower with a rope attached.', 'Face away with the rope behind your head.', 'Stagger your feet and brace your stomach.'],
    ['Straighten your arms up and forward.', 'Keep your elbows pointing ahead, not flaring wide.', 'Lower slowly behind your head to a deep stretch.'],
    'The long head of your triceps grows well from being loaded while stretched. Take your time at the bottom.'),
  'Close-Grip Bench': form(
    ['Hands at shoulder width. Any closer mostly annoys your wrists.', 'Shoulder blades tucked, feet planted.', 'Set the safeties at chest height.'],
    ['Lower to your lower chest with elbows near your ribs.', 'Touch lightly.', 'Press up and squeeze your triceps at the top.'],
    'Triceps love the lockout, so finish every rep. Add 5 lb when the last set still moves fast.'),
  'PULL-UPS': form(
    ['Grip just wider than your shoulders, palms away.', 'Start from a full hang with straight arms.', 'Pull your shoulders down before your elbows bend.'],
    ['Drive your elbows toward your back pockets.', 'Chin over the bar without kicking.', 'Lower for 3 seconds to a full hang.'],
    'Slow lowers build pull-ups faster than half reps do. Stop a rep early and keep them all strict.'),
  'Assisted Pull-Up Machine': form(
    ['Remember that more weight on the stack means more help.', 'Kneel on the pad and grip just wider than your shoulders.', 'Hang long before the first rep.'],
    ['Pull your elbows down to your sides.', 'Bring your chest up toward the handles.', 'Lower for 3 seconds and straighten your arms.'],
    'Cut the assistance by one plate when every set lands on 10. That is you getting stronger.'),
  'Weighted Chin-Ups': form(
    ['Clip a light plate to a belt, or hold a dumbbell between your feet.', 'Palms facing you, hands at shoulder width.', 'Let the weight stop swinging first.'],
    ['Pull until your chin clears the bar.', 'Keep your ribs down and legs quiet.', 'Lower all the way, slowly.'],
    'Go up by 2.5-5 lb at a time. The stretch at the bottom builds your lats and biceps, so do not cut it short.'),
  'Chest-Supported / Hammer Strength Row': form(
    ['Set the seat so the pad meets the middle of your chest.', 'Reach forward and take the handles.', 'Plant your feet and keep your chest on the pad.'],
    ['Drive your elbows back and squeeze your shoulder blades.', 'Chest stays glued to the pad.', 'Let your arms reach all the way forward over 2-3 seconds.'],
    'Let your shoulder blades spread at the front before each pull. That extra range is where upper back gets built.'),
  '15-lb DB Row': form(
    ['Hinge at the hips until your chest is close to parallel with the floor.', 'Soft knees, flat back, one dumbbell in each hand.', 'Brace like someone is about to poke your stomach.'],
    ['Pull your elbows toward your back pockets, not toward your ears.', 'Hold the top for a full second.', 'Lower for 3 seconds. Light weight only works if you go slow.'],
    'Fifteens get easy fast, so spend the progress on tempo. Once 20 slow reps is clean, go one arm at a time with a 2-second squeeze.'),
  'DB Rear Shoulder Fly': form(
    ['Hinge forward with a flat back and let the dumbbells hang under your chest.', 'Turn your palms to face each other, elbows slightly bent.'],
    ['Open your arms out wide like you are pushing two walls apart.', 'Stop at shoulder height and pause.', 'Lower slowly. If you have to swing, do fewer.'],
    'These muscles are small. Chase a burn in the back of your shoulders, not a bigger number.'),
  'Seated Cable Row': form(
    ['Feet on the plates, knees soft.', 'Sit tall and start with your arms long.', 'Use the close handle for lats, a wider bar for upper back.'],
    ['Pull the handle to your lower ribs.', 'Keep your torso still. No rowing-boat swing.', 'Return slowly and feel the stretch.'],
    'Hold the squeeze for a full second. If you have to lean back to get it there, it is too heavy.'),
  'Barbell Bent-Over Row': form(
    ['Stand with the bar over the middle of your feet.', 'Push your hips back until your torso is close to 45 degrees.', 'Flat back, tight stomach, grip just outside your knees.'],
    ['Row the bar to your lower ribs.', 'Hips stay put the whole set.', 'Lower under control to straight arms.'],
    'End the set when your lower back tires, not after. Strict reps at a lower weight beat heaving.'),
  'Lat Pulldown': form(
    ['Set the thigh pad snug so you stay seated.', 'Grip a bit wider than your shoulders.', 'Sit tall and lean back only slightly.'],
    ['Pull the bar to your upper chest.', 'Think elbows to hips, not hands to chest.', 'Let it rise for 3 seconds until your arms are straight.'],
    'Let the bar pull your shoulders up at the top for a real lat stretch. Add a plate once every set hits 12.'),
  'Single-Arm Cable Pulldown': form(
    ['Put a single handle on a high pulley.', 'Kneel or sit facing it with your arm reaching up.', 'Hold something with your free hand so you do not twist.'],
    ['Pull your elbow down toward your pocket.', 'Keep your ribs still.', 'Reach back up slowly until your side stretches.'],
    'Start with your weaker side and match its reps on the other. That is how you even things out.'),
  'Straight-Arm Pulldown': form(
    ['Put a bar or rope on a high pulley.', 'Step back and hinge slightly at the hips.', 'Soft elbows, then leave them that way.'],
    ['Sweep the bar down to your thighs in an arc.', 'Your elbow angle never changes.', 'Let it float up for 3 seconds to just above your head.'],
    'Your biceps sit this one out, so focus on your lats. Go light and hunt for the stretch at the top.'),
  'Cable Face Pulls': form(
    ['Set the pulley at about face height with the rope on.', 'Thumbs point back toward you.', 'Step back until the cable is tight.'],
    ['Pull the rope toward your eyes and split it apart.', 'Finish with your elbows high and hands beside your ears.', 'Return slowly.'],
    'Hold the finish for a second every rep. Get to 15 clean ones before you touch the pin.'),
  'Rear Delt Pec Deck': form(
    ['Sit facing the pad with your chest against it.', 'Set the handles straight out at shoulder height.', 'Keep a soft bend in your elbows.'],
    ['Open your arms wide, leading with your elbows.', 'Stop when your hands are level with your shoulders.', 'Come back over 2-3 seconds without letting the stack rest.'],
    'Keep your shoulder blades relaxed so rear shoulders do the job. Small muscle, light weight, high reps.'),
  'Band Pull-Aparts': form(
    ['Hold a band at chest height, hands at shoulder width.', 'Arms nearly straight.', 'Stand tall with your ribs down.'],
    ['Pull the band apart until it touches your chest.', 'Squeeze for a second.', 'Let it close slowly. Do not let it snap back.'],
    'Move your hands closer together to make it harder. Aim for a slow burn across the back of your shoulders.'),
  'Incline DB Curls': form(
    ['Set the bench to 45-60 degrees and sit all the way back.', 'Let your arms hang straight down behind you.', 'Palms forward, shoulders pulled back.'],
    ['Curl without letting your elbows drift forward.', 'Squeeze at the top.', 'Lower for 3 seconds to a dead hang.'],
    'The stretch at the bottom is the whole reason to do this one. Never cut it, even on the last rep.'),
  'Cable Curl': form(
    ['Put a straight or EZ bar on the lowest pulley.', 'Stand one step back, elbows at your sides.', 'Soft knees, tight stomach.'],
    ['Curl up without leaning back.', 'Elbows stay pinned.', 'Lower slowly until your arms are straight.'],
    'The cable pulls the whole way, so control both directions. Add a plate once 12 feels smooth.'),
  'EZ-Bar Curl': form(
    ['Grip the angled parts of the bar.', 'Stand tall with your elbows just in front of your ribs.', 'Squeeze your glutes to stop the sway.'],
    ['Curl to about shoulder height.', 'Keep your wrists straight.', 'Take 2-3 seconds to lower.'],
    'If your back is helping, drop 5 lb. Strict reps to near failure grow more arm than swinging does.'),
  'Barbell Rack Squat': form(
    ['Set the bar at mid-chest height and the safeties just below your bottom position.', 'Rest the bar on your upper back, not your neck.', 'Feet at shoulder width, toes turned out a little.'],
    ['Take a big breath, brace, then sit down between your hips.', 'Knees follow your toes and your whole foot stays down.', 'Drive up and breathe out near the top.'],
    'Depth you control beats extra plates. When all sets hit 8 at full depth, add 5 lb.'),
  'Hack Squat': form(
    ['Put your shoulders under the pads and back flat on the sled.', 'Feet at shoulder width, around the middle of the platform.', 'Unlock the safeties with your legs already braced.'],
    ['Lower for 3 seconds as deep as your hips stay on the pad.', 'Knees go out over your toes.', 'Push through your whole foot and stop just short of locking out.'],
    'Feet lower on the platform hits quads harder. Pause at the bottom before adding weight.'),
  'Cybex Leg Press': form(
    ['Set the seat so your knees start at 90 degrees or deeper.', 'Feet at shoulder width on the plate.', 'Hips and lower back stay on the pad.'],
    ['Press through your heels and midfoot.', 'Do not snap your knees straight.', 'Return over 3 seconds until your thighs come close to your chest.'],
    'Only count reps where your hips stay down. Use the full depth, then load it.'),
  'Bulgarian Split Squat': form(
    ['Put your back foot on a bench, laces down.', 'Step your front foot far enough out that the heel stays flat.', 'Hold dumbbells at your sides.'],
    ['Drop straight down until your back knee nearly touches.', 'Most of your weight stays on the front foot.', 'Push the floor away to stand up.'],
    'Lean forward slightly for more glutes, stay tall for more quads. Start with the weaker leg. Yes, it is awful.'),
  'Romanian Deadlift': form(
    ['Start standing with the bar against your thighs.', 'Feet at hip width, knees soft.', 'Pull your shoulders down and brace.'],
    ['Push your hips back as if closing a car door.', 'Keep the bar touching your legs and your back flat.', 'Stop at a strong hamstring stretch, then drive your hips forward.'],
    'The stretch is the signal, not how low the bar gets. Take 3 seconds down and add 5 lb when you hit 10.'),
  'Seated Leg Curl': form(
    ['Line your knees up with the machine pivot.', 'Pad just above your heels, thigh pad snug.', 'Sit back fully and hold the handles.'],
    ['Pull your heels down and under you.', 'Squeeze for 1 second.', 'Let your legs rise over 3 seconds.'],
    'Lean forward slightly to stretch your hamstrings more. It makes the same weight do more.'),
  'Lying Leg Curl': form(
    ['Lie face down with your knees just off the edge of the pad.', 'Roller sits just above your heels.', 'Press your hips into the bench.'],
    ['Curl your heels toward your glutes.', 'Hips do not lift.', 'Lower for 3 seconds until your legs are nearly straight.'],
    'Cramping usually means fatigue, so rest and carry on lighter. Slow lowers do most of the building here.'),
  'DB RDL': form(
    ['Stand with dumbbells in front of your thighs.', 'Feet at hip width, knees soft.', 'Chest proud, back flat.'],
    ['Slide the weights down your legs as your hips go back.', 'Keep your neck in line with your spine.', 'Stop around mid-shin, then squeeze your glutes to stand.'],
    'If your grip quits first, use straps or split the set. Your hamstrings should be the ones complaining.'),
  'Leg Extension / Walking Lunge': form(
    ['Machine: line your knees up with the pivot, pad just above your ankles.', 'Lunges: clear a path and hold light dumbbells if you need more.', 'Sit or stand tall and brace.'],
    ['Machine: straighten fully, squeeze, then lower for 3 seconds.', 'Lunges: take a long step and drop your back knee gently.', 'Keep every rep the same speed.'],
    'On the machine, hold the top for a second. On lunges, a longer step adds glutes.'),
  'Leg Press': form(
    ['Put your back and hips flat on the seat.', 'Feet at shoulder width in the middle of the platform.', 'Release the safeties once your legs are holding the load.'],
    ['Lower for 3 seconds until your knees pass 90 degrees.', 'Knees track over your toes.', 'Press evenly and keep a soft bend at the top.'],
    'Feet higher for glutes, lower for quads. Take one plate off and go deeper if your hips lift.'),
  'Step-Ups': form(
    ['Pick a box at about knee height.', 'Put your whole foot on it.', 'Hold dumbbells once bodyweight is easy.'],
    ['Drive through the top foot. No push from the floor leg.', 'Stand fully tall at the top.', 'Take 2-3 seconds to lower.'],
    'The slow step down is half the work. Finish all reps on one leg before you switch.'),
  'Standing / Seated Calf Raise': form(
    ['Balls of your feet on the edge, heels hanging.', 'Standing: knees straight. Seated: pad low on your thighs.', 'Hold on for balance.'],
    ['Rise as high as you can and pause for 1 second.', 'Lower for 3 seconds below the step.', 'No bouncing.'],
    'Hold the bottom stretch for 2 seconds. Calves are stubborn and that pause is what gets through to them.'),
  'Leg Press Calf Press': form(
    ['Put the balls of your feet on the bottom edge of the platform.', 'Keep the safeties on.', 'Legs nearly straight, knees soft.'],
    ['Push through your toes.', 'Only your ankles move.', 'Let your toes come back slowly to a full stretch.'],
    'Pick a weight that lets you reach the full stretch. When 15 is easy, add a second pause before a second plate.'),
  'DB Calf Raise': form(
    ['Stand with the balls of your feet on a step or plate.', 'Hold a dumbbell in one hand and a rail in the other.', 'Spread your weight across your big and second toes.'],
    ['Rise straight up, no rolling outward.', 'Pause at the top.', 'Lower below the step for 3 seconds.'],
    'Switch to one leg at a time before grabbing heavier dumbbells. It doubles the work for free.'),
  'Hanging Knee / Leg Raise': form(
    ['Hang from the bar with straight arms, or rest in the arm slings.', 'Shoulders down, legs still.', 'Breathe out to set your ribs.'],
    ['Curl your hips up toward your ribs.', 'Lift without swinging.', 'Lower for 2-3 seconds.'],
    'If your lower back never rounds, your hip flexors are doing it. Bend your knees and curl higher.'),
  'Cable Crunch': form(
    ['Kneel facing a high pulley with the rope beside your head.', 'Hips above your knees.', 'Start with your back long.'],
    ['Curl your ribs down toward your hips.', 'Hips stay where they are.', 'Breathe out hard, then unroll slowly.'],
    'Abs grow with load like anything else. Add a plate when you can do 15 without using your arms.'),
  'Progressive Plank': form(
    ['Elbows under your shoulders, forearms flat.', 'Feet at hip width.', 'Start on your knees if you need to.'],
    ['Squeeze your glutes and pull your elbows toward your toes.', 'Keep your hips level.', 'Breathe in short, steady breaths.'],
    'Add 5-10 seconds a week. Once you pass a minute, make it harder instead of longer.'),
  'Weighted Plank': form(
    ['Get into a forearm plank first.', 'Have someone place a plate across your upper hips.', 'Elbows under shoulders, feet at hip width.'],
    ['Squeeze your glutes and legs hard.', 'Do not let your lower back sag.', 'Keep breathing behind the brace.'],
    'Short and heavy works better here. Add 5 lb when 30-45 seconds stays flat the whole time.'),
  'Machine / DB Overhead Press': form(
    ['Set the seat so the handles or dumbbells start at shoulder height.', 'Lower back against the pad, feet planted.', 'Ribs down before you press.'],
    ['Press straight up without leaning back.', 'Finish with your biceps near your ears.', 'Lower for 2-3 seconds to your shoulders.'],
    'Bring it all the way down to your shoulders each rep. Half presses make half shoulders.'),
  'Seated Barbell OHP': form(
    ['Set the seat nearly upright, bar at forehead height.', 'Grip just outside your shoulders, wrists straight.', 'Set the safeties and plant your feet.'],
    ['Lower the bar to your chin or collarbones.', 'Move your head back slightly, then press straight up.', 'Breathe in at the top, out through the hard part.'],
    'This lift moves up slowly. Use the smallest plates you can find, and count an extra rep as progress.'),
  'Cable Shoulder Press': form(
    ['Set the pulleys low, one handle in each hand.', 'Sit or stand with your hands at shoulder height.', 'Brace so the cables do not pull you back.'],
    ['Press up and slightly in.', 'Ribs stay down.', 'Lower for 3 seconds.'],
    'The cables never let go of the tension, so pause at the bottom and keep it honest. Lighter than dumbbells is normal.'),
  'Seated Leg Curl / Walking Lunges': form(
    ['Machine: line your knees up with the pivot, thigh pad snug.', 'Lunges: clear a path and stand tall.', 'Brace before the first rep.'],
    ['Machine: pull your heels under you, then release for 3 seconds.', 'Lunges: take a long step and sink straight down.', 'Push through your front heel to stand.'],
    'Lean forward slightly on the curl, or take longer steps on the lunge. Both put your hamstrings on a stretch.'),
  'Leg Extension Machine': form(
    ['Line your knees up with the machine pivot.', 'Pad rests just above your ankles.', 'Sit all the way back and hold the handles.'],
    ['Straighten your legs without kicking.', 'Squeeze the top for 1 second.', 'Lower for 3 seconds, as far as it goes.'],
    'Lean back a little to stretch the front of your thighs more. Last set, push until the reps slow right down.'),
  'DB Overhead Press': form(
    ['Sit against an upright bench, or stand with your feet at hip width.', 'Dumbbells at ear height, palms forward or slightly in.', 'Glutes tight, ribs down.'],
    ['Press up without arching your back.', 'Keep your forearms vertical.', 'Lower for 2-3 seconds to ear height or below.'],
    'Go deep enough that your elbows pass your shoulders. Add reps to the top of your range before weight.'),
  'Machine Shoulder Press': form(
    ['Set the seat so the handles start around ear height.', 'Back flat on the pad.', 'Choose the grip that feels best on your shoulders.'],
    ['Press up without shrugging.', 'Stop just short of a hard lockout.', 'Lower slowly and stay off the stack.'],
    'No balancing needed, so take the last set close to failure. Move the pin when every set hits the top rep.'),
  'Plank': form(
    ['Elbows directly under your shoulders.', 'Feet at hip width, legs straight.', 'Tuck your hips slightly so your back is flat.'],
    ['Squeeze your glutes like you mean it.', 'Keep your head in line with your back.', 'Breathe slowly through your nose.'],
    'A hard 30 seconds beats a saggy 2 minutes. Stop when your hips drop, and beat that time next week.'),
  'Side Plank': form(
    ['Elbow under your shoulder, feet stacked or staggered.', 'Hips pointing straight at the wall.', 'Bend your knees for an easier start.'],
    ['Lift your hips until your body is one line.', 'Push the floor away with your forearm.', 'Breathe and hold, then switch.'],
    'Start with the weaker side. Once 45 seconds is steady, lift your top leg.')
};
const CUSTOM_GUIDE = form(
  ['Set up so your joints line up with the handle, pad or bar path.', 'Do one light set first to find your stance and grip.', 'Brace before the first rep.'],
  ['Lower for 2-3 seconds, then lift with control.', 'Use the fullest range that stays comfortable.', 'Breathe out through the hard part.'],
  'Keep 1-2 good reps in reserve. When every set hits the top of your rep range, add the smallest jump you can.');
const guideFor = name => GUIDES[name] || CUSTOM_GUIDE;

/* ---------- Praise. Buckets by what happened, not how big the number was. Edit freely. ---------- */
const PRAISE = {
  // Tier 1: small steps
  small: [
    'One down. That counts.', 'Nice. Small thing, handled.', "That's off your plate now.", 'Good. No speech needed.', 'Tidy work.',
    'Future you says thanks.', 'Done is a lovely word.', 'Little one, still yours.', 'Quietly ahead of where you were.', 'See? Painless. Mostly.',
    'Checked off for real.', 'You said you would, and you did.', 'Small gear, still turns the machine.'
  ],
  morning: [
    "You're up. That's the hard part.", 'Morning, you. Good start.', 'Feet on the floor. Gravity loses one.', 'Go easy, the day just opened.', 'Water, light, go. Nice.',
    "Phone can wait. You didn't.", 'Slow start still counts as a start.', 'The bed put up a fight. You won.', 'Good morning to you specifically.', 'Delta-v applied. Nice work getting moving.',
    'First domino down.', 'Awake enough. Good enough.'
  ],
  shrunk: [
    'Rough day and you still took the small version. Good boy. That counts.', 'Small version, real effort.', "You didn't ghost it. That's the win.", 'Shrunk it and did it. Smart.',
    'Low battery, still moving. Proud of you.', 'Half a step is a step. Breathe.', "You met yourself where you were. That's hard.", 'Good boy. That was enough for today.',
    "That's all it needed to be.", 'Not every day is a big one. You still showed.', 'Kept the thread. Be nice to yourself now.', 'That took more than it looked like. I know.'
  ],
  stretch: [
    'Good boy. Let that one melt.', 'Shoulders down. There you go.', 'Your body noticed that. Thank you.', 'Slow breath out. Nice.', 'Softer already.',
    "That's you taking care of you.", 'No rush on the next one.', 'Tomorrow you will feel this. In a good way.', 'Good. Unclench your jaw too.', 'Easy does it. Lovely.', 'One less knot.', 'Held it. Well done.'
  ],
  warmup: [
    "Engine's warm.", "Legs are awake. Let's see what they've got.", 'Good. Blood is moving.', 'Smart. Cold starts are how people get hurt.', 'Easy miles still count as miles.',
    'Nice and loose.', "That's the boring part done right.", 'Heart rate up, excuses down.', 'Ready when you are.', 'Warm. Now pick your line.'
  ],
  // Tier 2: real effort
  study: [
    'Switching subjects takes real activation energy. Good on you for getting over the hump.', 'Good boy. That was a dense one and you stayed with it.', "You sat with the confusing part instead of closing the tab. That's the whole skill.",
    'That derivation fought back. You finished it anyway.', "It's allowed to feel slow. Slow is what learning feels like from the inside.", 'I believe in you. Also, you just proved it, so that was easy.',
    'One more idea that belongs to you now. Nobody gets to take it back.', "Work done equals force times distance. You did both. I'm proud of you.", "Messy notes, clear head. That's a fair trade.",
    "You didn't need to feel ready. You just opened it and went.", 'Past you would have found this impossible. Past you was being dramatic.', 'Good boy. Close the book for a minute and let it settle.',
    'Entropy was winning at that desk. Not any more.', "Your midterm self just got a present and doesn't know it yet."
  ],
  living: [
    'Phone stayed in the bag and your brain actually worked. Keep rolling.', 'You left the room with the gaming PC in it. That was the real exam.', 'Good boy. Couch, notebook, no excuses needed.',
    'Different room, different you. Noted.', 'Turns out it was never willpower. It was the chair. Good move.', 'Living room, full focus. I believed you would, and you did.',
    'You made the right thing the easy thing. Very clever, honestly.', "That's a clean block of work. Stand up and stretch.", 'No tabs, no PC, no drama. Just you getting it done.', 'You picked the harder seat and sat in it. Proud of you.'
  ],
  sprint: [
    "Whole timer, no bailing. That's rarer than you think.", 'You gave one thing your full attention. In this century. Look at you.', 'Phone stayed in the bag and your brain actually worked. Keep rolling.',
    'Good boy. Look out of a window for a minute.', 'That was a real block of focus, not the fake kind.', "You wanted to check something around minute nine. You didn't.",
    'Clean sprint. Get water before you decide on another.', 'Potential energy, converted. Nicely done.', 'Done. Stand up, your spine has been very patient.', 'You outlasted the itch to switch tabs. I knew you could.'
  ],
  soft: [
    "That took real effort, even if it felt small. Go breathe, I've got faith in you.", 'Good boy. Tomorrow starts easier because of that.', 'You looked after the place, and yourself a little. Both count.',
    "You can slow down now. Nothing's chasing you.", "That's one less thing to think about in bed.", 'Look at you, being kind to tomorrow morning.', 'Unclench your shoulders. That one is handled.',
    'You did that tired. I noticed.', "It's okay if that was all you had. It was plenty.", 'Good. Dim the lights, the hard part is behind you.', 'Small bit of calm, made by hand. Well done.', 'Good boy. Leave the rest for someone better rested. Also you.'
  ],
  core: [
    'That one had some weight to it. You carried it.', "You did the annoying thing. That's most of adulthood, and you're good at it.", "That's a real dent in the day.", 'Good boy. That was worth doing and you did it.',
    "You could've talked yourself out of that. You didn't.", 'Momentum is mass times velocity. You just added both.', 'Steady. Exactly what today needed.', "That's been sitting there all day. Gone now.",
    "No audience, no applause, still done. I'm impressed.", 'Good work. Take the long way to the fridge.', 'You kept a promise to yourself. Those are the easy ones to break.', 'Honest work. Keep that pace.'
  ],
  run: [
    'Out the door and back with miles in your legs. Yes.', 'Rhythm found. Hold on to that feeling.', 'You kept turning them over when it got boring. That wins races.', "Lungs open, head clear. That's why we run.",
    'Delta-v applied. You are moving.', 'Every street out there just got a bit shorter.', "That's base. You can't buy it and you can't fake it.", 'Good legs today. Good head, better.',
    'You ran your own race. Strong finish.', 'Left, right, repeat. You make it look simple.', 'That pace was yours the whole way. More of that.', 'Shoes dirty, mind clean. Go eat something.'
  ],
  climb: [
    'You trusted your feet. It shows.', 'Chalk on everything, grin on your face. Good session.', "You fell off it, then got back on it. That's the sport.", 'Problem solved with your whole body. Very physics of you.',
    'Grip held. Nerve held too.', 'Hips in, eyes up, go again. Great climbing.', 'That wall is a little smaller than it was this morning.', 'You read it, you tried it, you moved. Send energy.',
    "Forearms cooked? That's the receipt.", 'You stayed calm on the scary move. Huge.', 'Quiet feet, loud effort. Love it.', 'Gravity had a long day. Good.'
  ],
  sport: [
    'You showed up and played. Best kind of training.', "That's real movement and you had fun. Cheating, basically.", 'Quick feet, good hustle. Keep it rolling.', 'You went for the ones you could have let go.',
    "Sweaty and smiling. That's the goal.", 'Legs did their job, lungs did theirs. Strong.', "That's an engine getting built while you weren't looking.", 'Win, lose or just wander, you moved.',
    'You brought energy to that. Everyone felt it.', 'Nobody stood still out there, least of all you.', "That's how you get out of your head. Nice."
  ],
  // Tier 3: fire
  workout: [
    "That's how you finish a session. Remember how that last set felt.", "Left nothing in the tank. That's the standard now.", "You were done three sets ago and you kept lifting. That's the whole story.",
    "Last rep looked like the first one. That's strength.", 'The bar got heavy. You got heavier.', 'You came in tired and went out taller. Write that down.', 'Every set. Every one. Nobody handed you that.',
    "Legs shaking, form holding. That's what I came to see.", 'You answered every set today. Rack it, walk tall.', 'That was work. Real, ugly, beautiful work.', 'You had the exit right there and you went back to the rack.',
    'Chalk up the day. You owned that room.', 'Log it. That one goes in the book.'
  ],
  pr: [
    'PR. Straight up earned. You walked in heavy and walked out dangerous.', 'That number has never had your name on it before. Now it does.', "Clock doesn't lie and neither does the bar. New best.",
    "There it's. All those ordinary Tuesdays just cashed in.", 'Nobody in that room knew what you just did. I did.', "You've been knocking on that door for weeks. You just took it off the hinges.",
    "That's the strongest you've ever been. Today. Right now.", 'You looked at the old number and went straight past it.', 'That rep started to slow and you said no. New record.', "Old you wouldn't believe this set. Tell him anyway.", 'Ripped it wide open. Take the long rest, you earned it.'
  ],
  reps: [
    'New best, all bodyweight, no excuses to hide behind. Massive.', 'You found one more when there were none left. PR.', 'That last rep was pure stubbornness. Perfect.',
    'Arms screaming, chin up, rep counts. New record.', 'More than ever before. Strict. Yours.', 'You dug deep when everything said drop. Look what was down there.', 'The ceiling just moved and you moved it.',
    "That used to be a goal. Now it's a warm memory.", 'Count it again if you want. It still says PR.', 'You versus last month. Not close.'
  ],
  hardrun: [
    'Look at that. You dug deep when your legs told you to shut it down.', 'You hit the wall and ran straight through it.', 'That was a big one. Hands on knees, head up, be proud.', 'Most people turned around a long time ago. You kept going.',
    "The hard part started and you leaned in. That's a runner.", 'You emptied it out there. Every last bit.', "That's race-day grit on an ordinary day.", 'Long effort, strong finish. Somebody get this kid some water.',
    'Your body asked to stop. You said not yet. Then you said it again.', 'You held it when holding it hurt. Huge.'
  ],
  hardclimb: [
    'That grade does not get handed out. You took it.', 'Fingers fried, brain fried, top reached. Unreal.', 'You committed to the move that scared you. That is the whole sport.',
    "Skin's gone. Worth it.", 'You were one slip from letting go and you squeezed harder.', 'Hard wall, harder head. Beautiful.',
    'That crux chewed people up all day. Not you.', 'You read it, you believed it, you stuck it.', 'Forearms like concrete and you still pulled. Yes.', 'Remember that hold. It belongs to you now.'
  ],
  combo: [
    'Lift and run in one day. Two sports, zero mercy. Outstanding.', 'You lifted heavy and still had legs to run. Who does that? You do.', "Strength and engine on the same day. That's a serious athlete.",
    'Most people pick one. You ran the double.', 'Iron, then asphalt. What a day.', "Double session, closed out. That's rare air.", 'You emptied one tank, then found another.',
    "That's the double. Eat like you mean it.", 'Heavy and fast in the same day. Scary combination.', 'You went back out there. That second effort is the one that counts.'
  ],
  boss: [
    'Down. All week it stood there and all week you hit it.', 'It had a health bar. You had a habit. Not a fair fight.', "You didn't beat it today. You beat it every single day this week.", 'Look at it. Flat on its back. You did that.',
    'That thing looked huge on Monday.', 'Timber. What a finish.', 'It bet on you skipping a day. Bad bet.', 'You wore it down one honest hit at a time. Ruthless.',
    'Gone. Take the trophy and take the long breath.', 'Week conquered. On to the next one, and it should be nervous.', 'You kept coming back. It ran out of answers.'
  ],
  crit: [
    "Every class touched in one day. That's a full orbit.", 'Mechanics, E&M, chem, Russian. Four languages, one tired brain, all done. Good boy.', 'Cleared the board. Nobody made you do that.', 'Four for four. Your notes are a beautiful mess and you earned it.',
    'All of them. Even the one you were avoiding. I saw that.', 'You kept switching gears all day without stalling. Proud of you.', "That's a full day of being a student. An actual one.", 'Everything got some of you today. Go get some of you back.',
    'Full sweep. I had faith, and you still surprised me.', 'Whole course load, one day. Close the laptop like a villain.'
  ],
  bingo: [
    'You planned this one weeks ago. Look at it now, all filled in.', "That's a real memory with a checkbox on it.", 'Not homework, not a habit. Something you wanted, and you did it.', 'Another square you get to tell people about.',
    'Your life is bigger than a syllabus. Proof, right here.', 'You said 2027 would have this in it. Now it does.', 'Stamped. Go tell someone, they will want to know.', 'That was just an idea in January. Nicely done.',
    "One more square that's not about grades. Good.", "You made room for this. I'm glad you did."
  ],
  bingoLine: [
    "Five in a row. That's a whole year starting to show.", "A full line. You didn't luck into that.", 'Look at that row. Every one of those took a real day out of your life.', 'Line complete. This is what it looks like when plans happen.',
    'Five different things, all you. Stand back and admire it.', 'You connected the dots, literally.', 'A line this good deserves a dinner out.', 'That row was blank once. Remember?', "Five promises, kept. I'm proud of you.", "Bingo. Say it out loud, it's more fun."
  ],
  chest: [
    'This one was never luck. You levelled up, so it was always yours.', 'Good boy. Open it slowly, you worked for this.', "Look back a few weeks. You wouldn't have made it this far then.", 'All those small days added up to this box.',
    'A new level, and you are still you, just sturdier.', "You've earned nicer things than gold. Start with the gold.", "I knew you'd get here. Took you a minute to believe it too.", "Treasure is nice. The person who earned it's better.",
    'Somewhere in there is every morning you got up anyway.', 'No dice, no luck. Just you, showing up.'
  ],
  // Tier 3: gentle
  save: [
    'Hey. You actually did it. Good boy. Put it down for tonight, you earned the quiet.', "Good boy. You didn't have to be perfect today, you just had to show up. You can rest now.", "Stop checking what's left. You put in honest work. Let your shoulders drop.",
    'Proud of you. Really. Go drink some water and get some real sleep.', "The fire's lit. Nothing else needs you tonight.", "You gave today an honest shot. That's all anyone gets to give.", "Come sit. You've been carrying things since this morning.",
    'Good boy. The day is safe now, and so are you.', "Whatever didn't get done will still be there tomorrow. You are off duty.", "I had faith in you this morning. I've got more of it now.", 'You did well today. Let that be a whole sentence.',
    "Somebody believes in you. Hi. It's me. Now go rest.", "It's banked. You can stop holding your breath."
  ],
  hardSave: [
    'That was a heavy day and you still got home to the fire. Good boy.', 'You were running on fumes and you got here anyway. Rest now, no conditions.', 'Nobody saw how hard today was. I did. Come and sit down.',
    "Not your best day. Still your day, and you kept it. I'm proud of you.", 'Small or not, what you did today held. It was always going to.', "Good boy. You don't owe today anything else.", "Days like this are the ones that count double. You didn't quit on yourself.",
    'It hurt and you came back to it. Put it all down now.', 'You can be tired and still have done well. Both are true tonight.', 'That took everything, I know. Blanket, water, sleep. I believe in you.'
  ],
  rest: [
    "No training today. That's the plan, not a slip.", 'Good boy. Resting is hard for you and you are doing it.', 'Lie down. You have nothing to prove this weekend.', 'Muscles get built on days like this. So do people.',
    "Turn the alarm off. I'll watch the fire.", "You're allowed to do nothing and be liked anyway.", "Slow coffee, soft socks, no guilt. That's today.", "You've run hard for a while. Let it catch up with you gently.",
    'Rest counts here. It always did.', 'Stretch a little, wander a little, nap a lot.', 'Nobody is keeping score this weekend. Breathe.', "Good boy. Put the week down, it isn't going anywhere."
  ],
  stretched: [
    'You lifted hard, then you were kind to yourself. Good boy.', 'All stretched out. Let everything go heavy now.', 'Hard part first, soft part after. You did both. Proud of you.', "That's the bit most people skip. You stayed.",
    'Your muscles worked for you today and you said thank you.', 'Loose, warm and done. Go and eat something good.', 'Good boy. Nothing left to do but recover.', 'Breathe out. All the way. There.',
    'You finished the quiet half too. That matters.', 'Tomorrow is going to feel better because of these few minutes.'
  ],
  bedtime: [
    'Good boy. The day is over and you got through it.', 'You did enough. I mean it. Lights out.', 'Whatever is still on your mind can wait for daylight.', "Head down, shoulders soft. I'm proud of you.",
    'You gave it an honest shot today. Sleep like someone who did.', 'Nothing left to solve tonight.', "I've got faith in tomorrow's you. He just needs the sleep.", 'Phone across the room, blanket up. Goodnight.',
    'You were good today, even in the parts that were messy.', 'Rest now. The fire will still be here.', "The problem set won't get easier at 1 AM. You will, after sleep.", 'Good boy. Close your eyes, you are done.'
  ],
  // Trials, Overdrives and the curfew
  trial: [
    'Trial cleared. Nobody made you do that.', 'Your arms will have opinions tomorrow. Good.', 'That number used to sound like a lot.', 'Floor, sweat, done. Next.', 'The System asked. You answered.',
    'Weakest version of you would have skipped that one.', 'Rep by rep. That is the whole secret, sadly.', 'Cleared it on an ordinary day. Those are the ones that stack.', 'Logged. You are harder to stop than last week.', 'Solid. Shake it out and go eat.'
  ],
  redgate: [
    'The gate went red and you walked in anyway.', "That was a third more than you signed up for. You're still standing.", 'Most people turn around at the door.', 'Red Gate closed. Quiet in there now.', 'You got picked, and you made it look like a mistake to pick you.',
    'Lungs on fire, job done.', "That's going in the story.", 'It was supposed to hurt you. Look at that.', 'Came out the other side with the lights still on.', 'Nobody saw it. It happened anyway.'
  ],
  overdrive: [
    'Overdrive cleared. That lift belongs to you now.', "The slow ones don't lie. You held every second.", 'Extra work, same form. That is the hard part.', 'It got heavier and you got calmer.', 'You could have skipped it and nobody would know. You would.',
    'Good. That set is the one that changes things.', "That's a real one in the bank.", 'Bar moved because you told it to.', 'Ugly last rep, honest last rep.', 'Hit the surprise lift head-on. Respect.'
  ],
  curfew: [
    'Good boy. Screens off, the night can have itself back.', 'One more match was never going to be one more match. Goodnight.', 'You stopped while it was still fun. That is hard.', 'Tomorrow just got easier. Sleep.', "Lights out on time. I'm proud of you for that one.",
    'The queue will be there tomorrow. So will you, rested.', 'Good boy. Charger across the room, eyes shut.', 'That is how you win a morning. Now rest.', "Nothing good was left on that screen anyway.", 'Early enough to dream properly. Off you go.'
  ],
  feat: [
    'You cannot buy this one. That is the point.', 'The System noticed.', 'Wear it. You know what it cost.', 'That one came out of sweat, not gold.', 'Rare drop. You were the grind.',
    'Anyone who sees it will have to ask how.', 'Earned, not found.', 'That one has your name under it now.'
  ]
};
const PRAISE_TIERS = {
  1: ['small', 'morning', 'shrunk', 'stretch', 'warmup'],
  2: ['study', 'living', 'sprint', 'soft', 'core', 'run', 'climb', 'sport', 'trial', 'curfew'],
  3: ['redgate', 'overdrive', 'feat', 'workout', 'pr', 'reps', 'hardrun', 'hardclimb', 'combo', 'boss', 'crit', 'bingo', 'bingoLine', 'chest', 'save', 'hardSave', 'rest', 'stretched', 'bedtime']
};

/* Which voice answers a finished quest. Shrunk always gets the soft one. */
const QUEST_PRAISE = { 'pool-desk': 'study', 'pool-hard': 'study', 'pool-derive': 'study', 'pool-room': 'study', 'pool-body': 'sport', 'pool-weekend-reset': 'soft' };
const questPraise = q => q.shrunk ? 'shrunk' : q.trial ? (q.trial.family === 'focus' ? 'study' : q.trial.red ? 'redgate' : q.trial.family === 'mobility' ? 'soft' : 'trial') : q.tier === 'S' ? (q.phase === 'morning' ? 'morning' : 'small') :
  QUEST_PRAISE[q.core] || (['morning', 'evening'].includes(q.phase) ? 'soft' : 'core');
/* Runs and climbs at or past these get the big banner. */
const HARD = { miles: 5, minutes: 60, grades: ['V5', 'V6', 'V7', 'V8', 'V8+', '5.11', '5.12', '5.13'] };
const activityPraise = a => a.type === 'Core & Stretch' ? 'stretch' : a.type === 'WARMUP / COOLDOWN' ? 'warmup' :
  a.kind === 'run' && (a.miles >= HARD.miles || a.minutes >= HARD.minutes) ? 'hardrun' :
  a.kind === 'climb' && HARD.grades.includes(a.grade) ? 'hardclimb' : a.kind;

/* Picks a line that has not come up lately. recent maps bucket to the last few indices and is the caller's to keep. */
function pickPraise(bucket, recent = {}, random = Math.random) {
  const lines = PRAISE[bucket] || PRAISE.small;
  const seen = Array.isArray(recent[bucket]) ? recent[bucket] : [];
  const open = lines.map((_, i) => i).filter(i => !seen.includes(i));
  const index = open[Math.floor(random() * open.length)] ?? 0;
  recent[bucket] = [...seen, index].slice(-Math.floor(lines.length * 0.6));
  return lines[index];
}

const hold = (name, seconds, cue, perSide = true) => ({ name, seconds, cue, perSide });
const chest = hold('Doorway Chest Stretch', 45, 'Rest your forearm on the frame and gently turn away.');
const hip = hold('Kneeling Hip-Flexor / Couch Stretch', 45, 'Kneel on one knee, tuck hips under and ease forward.');
const hamstring = hold('Seated / Standing Hamstring Stretch', 45, 'Extend one heel and tip forward from the hips with a soft knee.');
const STRETCHES = {
  P: { minutes: 5, focus: 'Shoulders & Chest', moves: [chest,
    hold('Overhead Tricep Stretch', 30, 'Reach behind your head and gently guide the elbow back.'),
    { ...hold('Shoulder Pass-Through / Pull-Apart', 30, 'Hold a towel wide and slowly lift it overhead within a comfortable range.', false), reps: 10 }] },
  R: { minutes: 5, focus: 'Lats, Upper Back & Shoulders', moves: [
    hold('Dead Hang / Passive Bar Hang', 45, 'Hold the bar with feet supported as needed. Relax into a gentle stretch.', false),
    hold('Thread-the-Needle Upper Back Twist', 40, 'From hands and knees, slide one arm under the other and turn gently.'),
    hold('Wall Bicep / Chest Opener', 35, 'Place a palm on the wall behind you and turn your chest away.')] },
  L: { minutes: 7, focus: 'Hips, Hamstrings & Ankles', moves: [hip, hamstring,
    hold('Figure-4 / Pigeon Glute Stretch', 45, 'Lie back, cross one ankle over the other knee and draw the thigh in.'),
    hold('Wall Calf & Knee-to-Wall Ankle Stretch', 35, 'Keep heel down and gently bend the knee toward the wall.')] },
  H: { minutes: 4, focus: 'Full Body', moves: [chest, hip, { ...hamstring, name: 'Hamstring Fold' }].map(m => ({ ...m, seconds: 30 })) }
};
/* ---------- Daily Physical Trials ----------
 * {n} is the day's target: base + step * familyTier, then x1.25-1.35 on a Red Gate day.
 * The first muscle group is the one the 48-hour cooldown checks. equipment: 'src' = scheduled SRC gym days only, 'bands' = needs the Settings toggle. */
const FAMILIES = {
  push: { label: 'PUSH', base: 35, step: 5, wins: 3, unit: 'reps' },
  legs: { label: 'LEGS', base: 45, step: 5, wins: 2, unit: 'reps' },
  core: { label: 'CORE', base: 120, step: 15, wins: 2, unit: 'sec' },
  db_upper: { label: 'DB UPPER', base: 36, step: 4, wins: 3, unit: 'reps' },
  db_lower: { label: 'DB LOWER', base: 40, step: 4, wins: 2, unit: 'reps' },
  src_pull: { label: 'SRC PULL', base: 9, step: 2, wins: 3, unit: 'reps' }
};
const trial = (id, family, muscles, title, desc, o = {}) => {
  const f = FAMILIES[family];
  return { id, family, muscles, equipment: o.gear || [], title, desc, baseTarget: o.base ?? f?.base ?? 0, unit: o.unit || f?.unit || 'min', stepPerTier: o.step ?? f?.step ?? 0, isRedGateEligible: o.red ?? !!f, ...(o.lock && { lock: o.lock }) };
};
const DB = { gear: ['db15'] }, SRC = { gear: ['src'] }, BANDS = { gear: ['bands'] };
const TRIALS = [
  trial('push-classic', 'push', ['push', 'core'], '{n} push-ups before the day ends', 'Chest to the floor every rep. Sets of 6-8 with a minute between is plenty.'),
  trial('push-ladder', 'push', ['push', 'core'], 'Push-up ladder to {n} reps', 'Climb 2, 4, 6, 8, then start over until you get there.'),
  trial('push-tempo', 'push', ['push', 'core'], '{n} slow push-ups, 3 seconds down', 'Count the three seconds out loud. Your brain will try to cheat.', { base: 24, step: 3 }),
  trial('push-pike', 'push', ['push'], '{n} pike push-ups', 'Hips high, head between your hands. Shoulders do the work.', { base: 20, step: 3 }),
  trial('push-close', 'push', ['push'], '{n} close-grip push-ups', 'Hands under your chest, elbows brushing your ribs.', { base: 26, step: 4 }),
  trial('push-study', 'push', ['push', 'core'], '{n} push-ups, one set per study break', 'Every time you stand up from the desk, drop and do a set.'),
  trial('legs-squat', 'legs', ['legs'], '{n} bodyweight squats', 'Below parallel, heels down. Break it into three sets.'),
  trial('legs-lunge', 'legs', ['legs'], '{n} walking or reverse lunges', 'Count both legs. Back knee kisses the floor.'),
  trial('legs-split', 'legs', ['legs'], '{n} split squats, back foot on the couch', 'Count both legs. Hold the wall if balance is the problem.', { base: 32, step: 4 }),
  trial('legs-jump', 'legs', ['legs'], '{n} jump squats, soft landings', 'Sets of 8. If you can hear the landing, slow down.', { base: 30, step: 4 }),
  trial('legs-bridge', 'legs', ['legs'], '{n} single-leg glute bridges', 'Count both legs. Squeeze for a second at the top.'),
  trial('legs-wall', 'legs', ['legs'], 'Wall sit for {n} total', 'Thighs level with the floor. Rest whenever, the clock only counts sitting.', { base: 150, step: 15, unit: 'sec' }),
  trial('core-plank', 'core', ['core'], 'Plank for {n} total', 'Stop each hold before your hips sag.'),
  trial('core-side', 'core', ['core'], 'Side plank for {n} total', 'Split it evenly, left and right.'),
  trial('core-hollow', 'core', ['core'], 'Hollow hold for {n} total', 'Lower back glued to the floor. Bend your knees if it lifts.', { base: 90, step: 10 }),
  trial('core-climb', 'core', ['core'], 'Mountain climbers for {n} total', 'Steady, not frantic. Hands under shoulders.'),
  trial('core-bear', 'core', ['core', 'push'], 'Bear hold for {n} total', 'Hands and toes, knees an inch off the floor. It looks easy. It is not.'),
  trial('core-bug', 'core', ['core'], 'Dead bugs for {n} of work', 'Slow opposite arm and leg. Breathe out as they reach.'),
  trial('db-press', 'db_upper', ['push'], '{n} standing presses with the 15s', 'Glutes tight, no leaning back.', DB),
  trial('db-floor', 'db_upper', ['push'], '{n} floor presses with the 15s', 'Pause when your elbows touch down.', DB),
  trial('db-raise', 'db_upper', ['push'], '{n} lateral raises with the 15s', 'Stop at shoulder height. Lower slower than you lift.', { ...DB, base: 27, step: 3 }),
  trial('db-row', 'db_upper', ['pull'], '{n} bent-over rows with the 15s', 'Hold the top for a second. Three seconds down.', DB),
  trial('db-curl', 'db_upper', ['pull', 'forearms'], '{n} hammer curls with the 15s', 'Elbows pinned. No hips.', DB),
  trial('db-fly', 'db_upper', ['pull'], '{n} rear shoulder flies with the 15s', 'Hinge over, open wide, no swinging.', { ...DB, base: 27, step: 3 }),
  trial('db-goblet', 'db_lower', ['legs'], '{n} goblet squats with a 15', 'Hold it at your chest. Two-second pause at the bottom.', DB),
  trial('db-rdl', 'db_lower', ['legs'], '{n} Romanian deadlifts with the 15s', 'Push your hips back until your hamstrings complain.', DB),
  trial('db-lunge', 'db_lower', ['legs'], '{n} reverse lunges holding the 15s', 'Count both legs. Tall chest the whole way.', DB),
  trial('db-single', 'db_lower', ['legs'], '{n} single-leg deadlifts with a 15', 'Count both legs. Fingertips on a wall is fine.', { ...DB, base: 28, step: 4 }),
  trial('db-thruster', 'db_lower', ['legs', 'push'], '{n} thrusters with the 15s', 'Squat, stand, press, one motion. Your lungs will notice.', { ...DB, base: 30, step: 3 }),
  trial('db-calf', 'db_lower', ['legs'], '{n} slow calf raises holding the 15s', 'Off a step, full stretch at the bottom.', DB),
  trial('src-pull', 'src_pull', ['pull', 'forearms'], '{n} pull-ups at the SRC', 'Total for the visit. Singles and doubles are how this starts.', SRC),
  trial('src-chin', 'src_pull', ['pull', 'forearms'], '{n} chin-ups at the SRC', 'Palms facing you. Dead stop at the bottom.', SRC),
  trial('src-negative', 'src_pull', ['pull', 'forearms'], '{n} slow pull-up negatives at the SRC', 'Jump up, take five seconds down.', SRC),
  trial('src-assist', 'src_pull', ['pull'], '{n} assisted pull-ups at the SRC', 'Least help that still lets you own the lowering.', { ...SRC, base: 18, step: 3 }),
  trial('src-hang', 'src_pull', ['pull', 'forearms'], 'Dead hang for {n} total at the SRC', 'Shoulders switched on, not up by your ears.', { ...SRC, base: 90, step: 10, unit: 'sec' }),
  trial('band-row', 'db_upper', ['pull'], '{n} band rows', 'Anchor it at a door hinge. Squeeze for a beat.', { ...BANDS, base: 45, step: 5 }),
  trial('band-apart', 'db_upper', ['pull'], '{n} band pull-aparts', 'Straight arms, chest height.', { ...BANDS, base: 50, step: 5 }),
  trial('band-push', 'db_upper', ['push', 'core'], '{n} banded push-ups', 'Band across your back, ends under your palms.', { ...BANDS, base: 24, step: 3 }),
  trial('mob-hips', 'mobility', ['mobility'], '{n} min of hips and hamstrings', 'Couch stretch, pigeon, slow folds. Phone across the room.', { base: 10 }),
  trial('mob-spine', 'mobility', ['mobility'], '{n} min undoing the desk', 'Thread the needle, cat-cow, doorway chest stretch.', { base: 10 }),
  trial('mob-wrist', 'mobility', ['mobility'], '{n} min of wrists, forearms and shoulders', 'For climbers and people who type. You are both.', { base: 8 }),
  trial('lock-frog', 'focus', ['focus'], 'Eat the Frog: {n} min on {class} before anything easier', 'The one you have been avoiding. Timer on, easy work stays shut.', { base: 40, lock: 'frog' }),
  trial('lock-phone', 'focus', ['focus'], 'Phone banished: {n} min with it in another room', 'Not face down. Another room.', { base: 50, lock: 'phone' }),
  trial('lock-clock', 'focus', ['focus'], 'Clock lock: working within {n} min of getting to campus or your desk', 'No lap around the feeds first. Sit, open, start.', { base: 45, lock: 'clock' }),
  trial('lock-blank', 'focus', ['focus'], 'Blank page: {n} min of problems with the solutions closed', 'Stuck is allowed. Peeking is not.', { base: 45, lock: 'blank' }),
  trial('lock-recall', 'focus', ['focus'], 'Brain dump: {n} min writing {class} from memory', 'Notes shut. Then check what was missing.', { base: 30, lock: 'recall' }),
  trial('lock-tabs', 'focus', ['focus'], 'One tab, one task, {n} min', 'Close everything else. Yes, that one too.', { base: 45, lock: 'tabs' })
];
const TRIAL_RULES = { redChance: 0.18, red: [1.25, 1.35], shrink: 0.5, painDays: 7, shrunkFuel: 0.5, srcWeight: 3 };
/* Fine muscles to the five groups the cooldown uses */
const MUSCLE_GROUP = {
  Chest: 'push', 'Upper Chest': 'push', Shoulders: 'push', 'Side Shoulders': 'push', Triceps: 'push',
  Lats: 'pull', 'Upper Back': 'pull', 'Rear Shoulders': 'pull', Biceps: 'pull',
  Quads: 'legs', Glutes: 'legs', Hamstrings: 'legs', Calves: 'legs', 'Hip Flexors': 'legs', Abs: 'core', 'Side Abs': 'core', Forearms: 'forearms'
};

/* ---------- Overdrive: one lift per scheduled workout gets hit. 65% technique, 35% volume. ---------- */
const OVERDRIVE = {
  smart: 0.65, reps: [0.25, 0.4],
  mods: {
    tempo: { name: '3s LOWERING TEMPO', note: 'Every rep takes three full seconds on the way down.' },
    pause: { name: '2s BOTTOM PAUSE', note: 'Stop dead at the bottom for two seconds. No bounce.' },
    backoff: { name: '+1 BACK-OFF SET', note: 'One extra set with 10-15% less weight. Clean reps only.' },
    iso: { name: '30s ISOMETRIC FINISHER', note: 'After the last set, hold the hardest position for 30 seconds.' },
    reps: { name: 'REP SURGE', note: 'More reps per set. Drop the weight a little if your form goes.' },
    set: { name: '+1 WORKING SET', note: 'One more full set at your working weight.' }
  },
  smartMods: ['tempo', 'pause', 'backoff', 'iso'], volumeMods: ['reps', 'set'], safeGear: /MACHINE|CABLE/
};
/* Two minutes, right after the lift. Keyed by muscle group. */
const RECOVERY = {
  push: [['Doorway chest stretch', '30 sec each side'], ['Overhead tricep stretch', '30 sec each side']],
  pull: [['Supported lat stretch, hips back', '60 sec'], ['Wall bicep opener', '30 sec each side']],
  legs: [['Couch stretch', '30 sec each side'], ['Seated hamstring fold', '30 sec each side']],
  core: [['Cobra, easy breathing', '60 sec'], ['Child\'s pose', '60 sec']],
  forearms: [['Palm-up wrist stretch', '30 sec each side'], ['Palm-down wrist stretch', '30 sec each side']],
  fuel: 'Water now, 20-40 g of protein in the next couple of hours.'
};

/* Real starting maxes. Settings > Baseline Calibration overrides them. */
const BASELINE = { push: 12, pull: 3, squat: 30 };
const ACTIVITIES = {
  run: ['WARMUP / COOLDOWN', 'FULL RUN', 'NIGHT / FUN RUN', 'RUN CLUB'],
  climb: ['SRC', 'GYM', 'OUTDOOR'],
  sport: ['Tennis', 'Basketball', 'Badminton', 'Hike', 'Swim', 'Pickup Lift', 'Sports w/ Friends', 'Custom', 'Core & Stretch']
};

const once = (short, title, icon) => ({ type: 'once', short, title, icon });
const count = (short, title, target, icon) => ({ type: 'count', short, title, target, icon });
const proj = (short, title, icon, subs) => ({ type: 'project', short, title, icon, subs });
const BINGO = [
  count('RUN CLUB', 'Attend 10 running club meetings', 10, 'shoe'),
  once('HIKE CLUB', 'Attend 1 hiking club meeting', 'tent'),
  proj('JPL PAPER', 'Write JPL summer internship paper', 'scroll', ['Outline', 'Clean figures', 'Draft', 'Revise', 'Finalize']),
  once('10 PULL-UPS', 'Hit 10 strict pull-ups in one set', 'pullbar'),
  count('RU FILMS', 'Watch 6 Russian films with Russian subtitles', 6, 'russian'),
  once('30 PUSH-UPS', 'Hit 30 push-ups in one set', 'dumbbell'),
  count('OFFICE HRS', 'Go to 12 office hours', 12, 'phys130b'),
  count('SRC CLIMB', 'Climb at the SRC 40 times', 40, 'chalk'),
  once('RU CHAT', 'Hold a 10-minute conversation in Russian', 'russian'),
  count('BOOKS', 'Read 12 books for fun', 12, 'bookIcon'),
  once('5K', 'Run a 5K without stopping', 'shoe'),
  proj('RESEARCH', 'Line up a 2027 research position', 'phys135b', ['List 5 labs', 'Update resume', 'Send emails', 'Interview', 'Accept offer']),
  { type: 'free', short: '30 SAVES', title: 'FREE: 30 Saved Days', target: 30, icon: 'camp' },
  count('NEW TRAILS', 'Hike 8 different trails', 8, 'tent'),
  once('V4 SEND', 'Send a V4 boulder', 'chalk'),
  count('RU WORDS', 'Learn 500 Russian words (count by 50s: 10)', 10, 'russian'),
  once('A IN 130B', 'Earn an A in PHYS 130B', 'phys130b'),
  proj('SIDE BUILD', 'Ship one side project start to finish', 'gear', ['Pick one idea', 'Working prototype', 'Share with a friend', 'Polish', 'Publish']),
  count('COOK', 'Cook 20 real dinners at home', 20, 'chem'),
  once('CAMPOUT', 'Spend one night camping under dark skies', 'star'),
  once('A IN 135B', 'Earn an A in PHYS 135B', 'phys135b'),
  count('SOCIAL', 'Say yes to 10 plans with friends', 10, 'heart'),
  once('SAVINGS', 'Build a $500 emergency fund', 'coin'),
  proj('GRAD PLAN', 'Map out grad school or career path', 'crown', ['Talk to 2 mentors', 'List programs', 'Check requirements', 'Write a timeline']),
  count('PC CLOSED', 'Finish 50 study sessions in Living Room Mode', 50, 'potion')
];

const FLOORS = [
  [1, 'Stone Outpost'], [3, 'Meadow Gate'], [5, 'Misty Pine Forest'], [8, 'Blossom Terrace'],
  [11, 'Floating Lake Shrine'], [14, 'Starfall Ridge'], [18, 'Apex Sky Sanctuary']
].map(([level, name], i) => ({ level, name, id: i + 1 }));
const floorAt = level => FLOORS.filter(f => level >= f.level).length;
const decor = (id, name, cost, slot, category, desc) => ({ id, name, cost, slot, category, desc, icon: 'san_' + id });
const FEAT_HINT = {
  overdrives: n => `Clear ${n} Overdrive lifts`, redGates: n => `Beat ${n} Red Gate trials`,
  curfew: n => `Hold a ${n}-night curfew streak`, bosses: n => n === 1 ? 'Defeat a Floor Boss' : `Defeat ${n} Floor Bosses`, rank: r => `Reach ${r}-Rank`
};
const feat = (id, name, slot, category, kind, goal, desc) => ({ ...decor(id, name, 0, slot, category, desc), feat: { kind, goal, hint: FEAT_HINT[kind](goal) } });
const SHOP = [
  { id: 'tonic', name: 'Health Tonic', icon: 'potion', cost: 100, desc: 'Restores 35 HP.' },
  { id: 'shield', name: 'Defer Shield', icon: 'shield', cost: 450, desc: 'One relief pass for a trip, a midterm or a weekend with friends. One per two weeks, hold 3.' },
  { id: 'ward', name: 'Soul Ward', icon: 'lantern', cost: 500, desc: 'Takes the hit for one missed day. HP and streak stay put.' },
  { id: 'tint-cyan', name: 'Cyan Soulfire', icon: 'flame_cyan', cost: 150, tint: 'cyan', desc: 'Flame and camp banner tint.' },
  { id: 'tint-emerald', name: 'Emerald Flame', icon: 'flame_emerald', cost: 200, tint: 'emerald', desc: 'Flame and camp banner tint.' },
  { id: 'tint-ruby', name: 'Blood-Ruby Torch', icon: 'flame_ruby', cost: 250, tint: 'ruby', desc: 'Flame and camp banner tint.' },
  { id: 'tint-violet', name: 'Astral Violet Pyre', icon: 'flame_violet', cost: 320, tint: 'violet', desc: 'Star-bright violet fire.' },
  decor('tent', 'Canvas Tent', 180, 'shelter', 'CAMP', 'Warm canvas by the fire.'),
  decor('canopy', 'Study Canopy', 280, 'shelter', 'CAMP', 'An awning and a glowing book crate.'),
  decor('timber', 'Timber Shelter', 320, 'shelter', 'CAMP', 'An A-frame porch.'),
  decor('rug', 'Rug & Log Bench', 90, 'ground', 'CAMP', 'Woven wool and a log seat.'),
  decor('stone', 'Stone Lantern', 140, 'ground', 'CAMP', 'A mossy garden light.'),
  decor('paper', 'Paper Lanterns', 120, 'overhead', 'CAMP', 'Swaying strings of light.'),
  decor('chimes', 'Starlight Chimes', 130, 'overhead', 'CAMP', 'Hanging star talismans.'),
  decor('butterflies', 'Meadow Butterflies', 80, 'butterflies', 'LIFE', 'A flutter of jewel wings.'),
  decor('fireflies', 'Golden Fireflies', 110, 'fireflies', 'LIFE', 'Soft drifting lights.'),
  decor('cat', 'Sleepy Orange Cat', 240, 'pet', 'PETS', 'A tabby naps by the fire.'),
  decor('owl', 'Clockwork Owl', 260, 'pet', 'PETS', 'A brass sentinel with cyan eyes.'),
  decor('fox', 'Snow Fox Pup', 300, 'pet', 'PETS', 'A snow-white traveling friend.'),
  decor('wisp', 'Flame Wisp', 350, 'pet', 'PETS', 'A tiny orbiting spirit.'),
  decor('tea', 'Cast-Iron Tea Set', 95, 'props', 'PROPS', 'Tea for two.'),
  decor('bonsai', 'Potted Bonsai', 120, 'props', 'PROPS', 'A sculpted miniature pine.'),
  decor('rack', 'Training Rack', 160, 'props', 'PROPS', 'Dumbbells and chalk.'),
  decor('scope', 'Brass Telescope', 220, 'props', 'PROPS', 'Watch the stars.'),
  // Shadow collection: gold shop
  decor('circle', 'Summoning Circle', 200, 'ground', 'CAMP', 'Runes that wake up after dark.'),
  decor('banner', 'Shadow Banner', 250, 'props', 'PROPS', 'Your crest, torn at the edges.'),
  decor('ember-eyes', 'Ember Eyes', 300, 'eyes', 'AURA', 'Coals that never went out.'),
  decor('scarf', 'Tattered Shadow Scarf', 400, 'cloak', 'GEAR', 'It moves when there is no wind.'),
  decor('frost-wisp', 'Frost Wisp', 450, 'pet', 'PETS', 'Cold light that keeps its distance.'),
  decor('ashstorm', 'Ash Storm Sky', 550, 'sky', 'SKIES', 'Cinders from a gate that burned down.'),
  decor('brazier', 'Soulfire Brazier', 600, 'props', 'PROPS', 'Burns blue. Gives no warmth.'),
  decor('spear', 'Runic Spear', 700, 'weapon', 'GEAR', 'The writing gets brighter near trouble.'),
  decor('obelisk', 'Rune Obelisk', 800, 'props', 'PROPS', 'Older than the tower.'),
  decor('tendrils', 'Shadow Tendrils', 900, 'aura', 'AURA', 'The dark has started following you.'),
  decor('bloodmoon', 'Blood Moon Eclipse', 1000, 'sky', 'SKIES', 'A red ring around a black sun.'),
  decor('frost', 'Frost Monarch Mist', 1200, 'aura', 'AURA', 'The ground freezes where you stand.'),
  decor('greatsword', 'Obsidian Greatsword', 1500, 'weapon', 'GEAR', 'Too heavy for anyone else.'),
  decor('wolf', 'Shadow Wolf', 1800, 'pet', 'PETS', 'It picked you.'),
  // Shadow collection: feats. No price, only the deed.
  feat('daggers', 'Twin Shadow Daggers', 'weapon', 'GEAR', 'overdrives', 5, 'One for each hand, none for mercy.'),
  feat('sparks', 'Violet Storm Sparks', 'aura', 'AURA', 'overdrives', 10, 'Static off someone who keeps pushing.'),
  feat('mantle', "Monarch's Mantle", 'cloak', 'GEAR', 'overdrives', 20, 'Heavy cloth, violet lining.'),
  feat('crimson', 'Crimson Battle Aura', 'aura', 'AURA', 'redGates', 3, 'What walks out of a Red Gate.'),
  feat('rift', 'Shadow Gate Rift', 'sky', 'SKIES', 'redGates', 10, 'A door in the sky. It knows you.'),
  feat('raven', 'Obsidian Raven', 'pet', 'PETS', 'curfew', 7, 'Keeps the night watch so you can sleep.'),
  feat('violet-eyes', 'Violet Monarch Eyes', 'eyes', 'AURA', 'curfew', 14, 'Rested, and a little terrifying.'),
  feat('halo', 'Golden Runic Halo', 'aura', 'AURA', 'curfew', 30, 'Thirty quiet nights, written in gold.'),
  feat('keep', 'Shadow Keep Gate', 'shelter', 'CAMP', 'rank', 'B', 'Black stone and a violet door.'),
  feat('knight', 'Mini Iron Knight', 'pet', 'PETS', 'rank', 'A', 'Knee high. Fully serious.'),
  feat('abyss', 'Abyssal Flame Ring', 'aura', 'AURA', 'rank', 'S', 'The fire at the bottom of everything.'),
  feat('trophy-fang', 'Boss Trophy: Fang', 'props', 'TROPHIES', 'bosses', 1, 'Your first floor boss.'),
  feat('trophy-skull', 'Boss Trophy: Horned Skull', 'props', 'TROPHIES', 'bosses', 4, 'Four floors cleared.'),
  feat('trophy-crown', 'Boss Trophy: Broken Crown', 'props', 'TROPHIES', 'bosses', 8, 'Eight floors. They talk about you down there.')
];
const COSMETICS = SHOP.filter(it => it.slot || it.tint);
for (const it of COSMETICS) if (it.tint) { it.slot = 'flame'; it.category = 'FLAMES'; }
const SLOTS = [...new Set(COSMETICS.map(it => it.slot))];
const TILE_ICONS = ['star', 'shoe', 'tent', 'scroll', 'pullbar', 'dumbbell', 'chalk', 'russian', 'phys130b', 'phys135b', 'chem', 'bookIcon', 'gear', 'coin', 'heart', 'potion', 'crown', 'lantern'];

window.QDATA = { S_GATE, PASSES, SEASON, CURFEW, GYM_DAYS, FAMILIES, TRIALS, TRIAL_RULES, MUSCLE_GROUP, OVERDRIVE, RECOVERY, XP_CURVE, FUEL, CHEST, OLD_QUEST_TEXT, GUIDES, CUSTOM_GUIDE, guideFor, PRAISE, PRAISE_TIERS, questPraise, activityPraise, pickPraise, QUARTER, ENCOUNTERS, TRAINING_BOSS, ROAMING, RANKS, UNLOCKS, STREAK_TIERS, TIERS, REWARD, PENALTY, PHASES, QUESTS, WEEKEND, CLASSES, MEETINGS, WINDOWS, PLAN, SESSIONS, EXERCISES, STRETCHES, BASELINE, ACTIVITIES, BINGO, SHOP, COSMETICS, SLOTS, FLOORS, floorAt, TILE_ICONS };
})();
