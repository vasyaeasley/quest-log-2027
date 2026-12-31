/* QUEST LOG 2027 - data.js
 * All tunable content lives here: calendar, bosses, training plan, bingo tiles, shop, quests. */
(() => {
'use strict';

const QUARTER = {
  start: '2027-01-04', instructionEnd: '2027-03-12', finalsStart: '2027-03-13', end: '2027-03-19',
  /* Zero-penalty holidays. Add more dates here (YYYY-MM-DD) if you want them. */
  restDays: { '2027-01-18': 'MLK DAY' },
  milestones: [
    { date: '2027-01-04', name: 'Quarter Start', note: 'Week 1. Hardcore stakes arm.' },
    { date: '2027-01-18', name: 'MLK Rest Shrine', note: 'No missed-day penalty.' },
    { date: '2027-02-01', name: 'Midterm Boss Wave', note: 'Weeks 5 and 6.' },
    { date: '2027-03-12', name: 'Last Day of Instruction', note: 'The Lich strikes tonight.' },
    { date: '2027-03-13', name: 'Finals Gauntlet', note: 'Final boss. Exams Mar 13 and 15-19.' },
    { date: '2027-03-19', name: 'Quarter Clear', note: 'Grand Chest opens.' }
  ]
};

/* One encounter per week. A living boss strikes when its end date rolls over. */
const ENCOUNTERS = [
  { id: 'W1', week: 1, start: '2027-01-04', end: '2027-01-10', sprite: 'slime', name: 'CRYPT SENTINEL', hp: 400, taunt: 'It hunts the hours you lose.' },
  { id: 'W2', week: 2, start: '2027-01-11', end: '2027-01-17', sprite: 'golem', name: 'MOSS COLOSSUS', hp: 450, taunt: 'Slow, patient, made of backlog.' },
  { id: 'W3', week: 3, start: '2027-01-18', end: '2027-01-24', sprite: 'automaton', name: 'CLOCKWORK REAPER', hp: 500, taunt: 'Every tick obeys a Lagrangian.' },
  { id: 'W4', week: 4, start: '2027-01-25', end: '2027-01-31', sprite: 'juggernaut', name: 'PENDULUM JUGGERNAUT', hp: 550, taunt: 'Every minute swings back harder.' },
  { id: 'W5', week: 5, start: '2027-02-01', end: '2027-02-07', sprite: 'wraith', name: 'STORM WRAITH', hp: 750, taunt: 'Midterm wave. Curl up or fight.' },
  { id: 'W6', week: 6, start: '2027-02-08', end: '2027-02-14', sprite: 'serpent', name: 'VOLTAIC ARC-SERPENT', hp: 800, taunt: 'A closed loop of unfinished work.' },
  { id: 'W7', week: 7, start: '2027-02-15', end: '2027-02-21', sprite: 'chimera', name: 'ALCHEMICAL CHIMERA', hp: 600, taunt: 'Three heads, one unbalanced equation.' },
  { id: 'W8', week: 8, start: '2027-02-22', end: '2027-02-28', sprite: 'hydra', name: 'CATALYST HYDRA', hp: 650, taunt: 'It lowers the barrier to quitting.' },
  { id: 'W9', week: 9, start: '2027-03-01', end: '2027-03-07', sprite: 'furnace', name: 'CRUCIBLE FURNACE-TITAN', hp: 700, taunt: 'Finish the lab report first.' },
  { id: 'W10', week: 10, start: '2027-03-08', end: '2027-03-12', sprite: 'lich', name: 'SYLLABUS LICH', hp: 800, taunt: 'Every topic you skipped, risen.' },
  { id: 'FINALS', week: 11, start: '2027-03-13', end: '2027-03-19', sprite: 'dragon', name: 'OBSIDIAN EXAM DRAGON', hp: 900, taunt: 'Finals Gauntlet. This is the one.' }
];
const TRAINING_BOSS = { sprite: 'slime', name: 'CRYPT SENTINEL', hp: 250, taunt: 'Harmless. Hit it all you want.' };
const ROAMING = [
  { sprite: 'golem', name: 'WANDERING GOLEM', hp: 500, taunt: 'Off-season sparring partner.' },
  { sprite: 'wraith', name: 'STRAY WRAITH', hp: 550, taunt: 'Lost on the way to a midterm.' },
  { sprite: 'automaton', name: 'RUSTED AUTOMATON', hp: 500, taunt: 'Still counting down to something.' },
  { sprite: 'chimera', name: 'FERAL CHIMERA', hp: 600, taunt: 'Escaped the lab over break.' }
];

const RANKS = [[18, 'S-RANK MONARCH'], [13, 'A-RANK VANGUARD'], [8, 'B-RANK KNIGHT'], [4, 'C-RANK FIGHTER'], [1, 'E-RANK NOVICE']];
const UNLOCKS = { 2: 'Lantern and backpack', 3: 'Physics tomes and alchemy bottle', 4: 'Climbing rope and chalk bag', 5: 'Hovering crystal beacon', 7: 'Stone banner and gilded chest' };
const STREAK_TIERS = [[21, 2, 'FLAME ASCENDED'], [14, 1.75, ''], [7, 1.5, ''], [3, 1.25, ''], [0, 1, '']];

const TIERS = {
  S: { xp: 10, dmg: 8, gold: 2, label: 'MINOR' },
  M: { xp: 20, dmg: 15, gold: 3, label: 'STANDARD' },
  L: { xp: 35, dmg: 25, gold: 5, label: 'MAJOR' }
};
const REWARD = {
  learn: { xp: 30, dmg: 25, gold: 5 }, living: { xp: 25, dmg: 10 }, discipline: { hp: 10, gold: 30 },
  workout: { xp: 55, dmg: 50, gold: 12 }, pr: { xp: 120, dmg: 50, gold: 10 }, sprint: { xp: 20, dmg: 10, gold: 3 },
  warmup: { xp: 10, dmg: 5, gold: 1 }, run: { xp: 25, dmg: 18, gold: 4 }, climb: { xp: 30, dmg: 22, gold: 5 },
  combo: { xp: 25, dmg: 20, gold: 5 },
  stretch: { xp: 10, dmg: 5, gold: 2 },
  fullClear: { xp: 60, gold: 30, hp: 15 }, boss: { xp: 100, gold: 75, hp: 15 },
  tile: { xp: 100, gold: 50 }, line: { xp: 300, gold: 150 }, quarter: { xp: 250, gold: 200 }
};
const PENALTY = { missHp: 25, soulDrop: 0.4, soulReclaim: 0.75, curse: 0.75, shieldHp: 15, shieldXp: 20, bossHp: 15, bossXp: 50, trialDays: 2, trialHp: 60 };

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
  quest('alarm', 'morning', 'Feet on floor within 5 min of alarm (no bed scrolling)', 'Sit upright & drop feet off bed before opening any app'),
  quest('thanks', 'morning', "Name 3 things you're grateful for today", 'Name 1 genuine thing', 'S'),
  quest('daylight', 'morning', 'Sunlight + big glass of water before phone apps', '1 glass of water by the window', 'S'),
  quest('bed', 'morning', "Make bed immediately so you don't crawl back in", 'Pull blanket flat', 'S'),
  quest('desk', 'campus', 'Start library/desk block with phone zipped in bag (no 30m scroll)', '15 min, phone face-down across table', 'L'),
  quest('hard', 'campus', 'Open the hard problem FIRST before checking texts/feeds', 'Read & copy problem #1'),
  quest('away', 'campus', 'Attend scheduled classes with phone silent & away', 'Stay phone-free for the first 30 min'),
  quest('derive', 'campus', 'Ask 1 question or solve 1 derivation from scratch (no peeking)', 'Write out the starting equation alone', 'L'),
  quest('room', 'living', 'Study 45 min in living room before walking near bedroom PC', '15 min living room start', 'L'),
  quest('steam', 'living', 'Zero Steam/game launches until daily Learn + Movement hit', 'Wait 15 min & solve 1 step first'),
  quest('body', 'living', 'Active body check: climb, run, lift, or sport w/ friends', '10 push-ups + 2 strict pull-ups'),
  quest('park', 'evening', 'Park phone charger across the room before midnight', 'Flip phone grayscale & put out of reach'),
  quest('bag', 'evening', 'Pack gym shoes/chalk bag + water bottle for tomorrow', 'Shoes by the door', 'S'),
  quest('reset', 'evening', '2-min desk/room reset + 5 min stretch before bed', 'Clear just your workspace', 'S'),
  { ...quest('weekend-wake', 'morning', 'Up within 1 hr of weekday wake time + sunlight', 'Open the curtains and drink water', 'S'), days: [6, 0] },
  { ...quest('weekend-bingo', 'living', 'Complete 1 Bingo tile step (or log toward a counter)', 'Choose the next tiny step', 'S'), days: [6, 0] },
  { ...quest('weekend-reset', 'living', '20-min apartment/room/laundry reset or grocery/meal prep', 'Put away five things'), days: [6, 0] },
  { ...quest('weekend-pack', 'evening', '5-min Sunday pack: bag, gym shoes & water bottle ready for Monday', 'Put your bag by the door', 'S'), days: [0] }
];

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
  2: ['Study after Russian — swap with gym anytime.', 'Free time — optional treadmill run or gym with friends. Running Club meets at 4 PM during Chem.'],
  3: ['ESCAPE ROOM: Leave after Zoom → library study → SRC Gym: {muscles} before 4 PM.', 'Stacked night — light the campfire after lab. No extra studying.'],
  4: ['Snack / light review.', 'Lunch / reset.', 'Low energy — Core & Shoulder/Leg Stretching (optional). Rest with zero guilt.'],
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
  { id: 'H', name: 'HOME / EXPRESS', focus: 'Full Body: Chest, Back, Shoulders & Core', note: 'Exam day or before Wed lab.', order: ['push', 'pull', 'ohp', 'plank'] }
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
const BASELINE = { push: 12, pull: 3 };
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
const SHOP = [
  { id: 'tonic', name: 'Health Tonic', icon: 'potion', cost: 100, desc: 'Restores 35 HP.' },
  { id: 'shield', name: 'Emergency Defer Shield', icon: 'shield', cost: 220, desc: 'One extra Shield. Hold up to 4 total.' },
  { id: 'ward', name: 'Soul Ward', icon: 'lantern', cost: 300, desc: 'Absorbs one missed day automatically: no HP or streak loss.' },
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
  decor('scope', 'Brass Telescope', 220, 'props', 'PROPS', 'Watch the stars.')
];
const COSMETICS = SHOP.filter(it => it.slot || it.tint);
for (const it of COSMETICS) if (it.tint) { it.slot = 'flame'; it.category = 'FLAMES'; }
const SLOTS = [...new Set(COSMETICS.map(it => it.slot))];
const TILE_ICONS = ['star', 'shoe', 'tent', 'scroll', 'pullbar', 'dumbbell', 'chalk', 'russian', 'phys130b', 'phys135b', 'chem', 'bookIcon', 'gear', 'coin', 'heart', 'potion', 'crown', 'lantern'];

window.QDATA = { QUARTER, ENCOUNTERS, TRAINING_BOSS, ROAMING, RANKS, UNLOCKS, STREAK_TIERS, TIERS, REWARD, PENALTY, PHASES, QUESTS, WEEKEND, CLASSES, MEETINGS, WINDOWS, PLAN, SESSIONS, EXERCISES, STRETCHES, BASELINE, ACTIVITIES, BINGO, SHOP, COSMETICS, SLOTS, FLOORS, floorAt, TILE_ICONS };
})();
