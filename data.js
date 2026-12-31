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
  quest('reset', 'evening', '2-min desk/room reset + 5 min stretch before bed', 'Clear just your workspace', 'S')
];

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
  1: ['Study straight after Russian → SRC Gym before 4 PM.', 'Light evening. Save by the fire.'],
  2: ['Study after Russian — swap with gym anytime.', 'Free time. Home treadmill or a night lift with friends. Running Club meets at 4 PM during Chem.'],
  3: ['ESCAPE ROOM: Leave right after Zoom → library study → SRC Gym before 4 PM.', 'Stacked night — light the campfire after lab. No extra studying.'],
  4: ['Snack / light review.', 'Lunch / reset.', 'Minimal studying or a light stretch or walk. Fried-brain day, zero guilt.'],
  5: ['Workout after Mechanics discussion; optional light homework.', 'Light evening. Leave overflow for the weekend.']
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
  { id: 'P', name: 'UPPER PUSH', focus: 'Chest / delts / triceps', note: 'Mon/Fri noon; skip Wed lab 6-9 PM.', order: ['push', 'incline', 'dip', 'raise', 'drop'] },
  { id: 'R', name: 'UPPER PULL', focus: 'Back / rear delts / biceps', note: 'Rest a day before climbing.', order: ['pull', 'row', 'lat', 'curl', 'face'], optional: 'face' },
  { id: 'L', name: 'LEGS & CORE', focus: 'Lower / posterior / abs', note: 'Fits weekends or Fri after class.', order: ['squat', 'rdl', 'extension', 'core', 'calf'], optional: 'calf' },
  { id: 'H', name: 'HOME / EXPRESS', focus: 'No gym / 15 lb DBs', note: 'Exam day or before Wed lab.', order: ['push', 'pull', 'ohp', 'plank'] }
];
const lift = (name, target, ...swaps) => ({ name, target, swaps });
const EXERCISES = {
  incline: lift('Incline DB Press', '6-10', 'Barbell Incline Bench', 'Hammer Strength Incline Press', 'Flat DB Bench'),
  push: lift('PUSH-UPS', '', 'Weighted Push-Ups', 'Assisted Dips', 'Full Dips'),
  dip: lift('Weighted / Machine Dip', '8-10', 'Cybex Chest Press', 'Flat DB Press', 'Pec Deck'),
  raise: lift('Cable Lateral Raise', '12-15', 'DB Lateral Raise', 'Machine Lateral Raise'),
  drop: lift('Mechanical Drop Set', '10-12', 'Tricep Rope Pushdown', 'Overhead Cable Extension', 'Close-Grip Bench'),
  pull: lift('PULL-UPS', '', 'Assisted Pull-Up Machine', 'Weighted Chin-Ups'),
  row: lift('Chest-Supported / Hammer Strength Row', '6-10', 'Seated Cable Row', 'Barbell Bent-Over Row'),
  lat: lift('Lat Pulldown', '8-12', 'Single-Arm Cable Pulldown', 'Straight-Arm Pulldown'),
  face: lift('Cable Face Pulls', '12-15', 'Rear Delt Pec Deck', 'Band Pull-Aparts'),
  curl: lift('Incline DB Curls', '10-12', 'Cable Curl', 'EZ-Bar Curl'),
  squat: lift('Barbell Rack Squat', '6-8', 'Hack Squat', 'Cybex Leg Press', 'Bulgarian Split Squat'),
  rdl: lift('Romanian Deadlift', '8-10', 'Seated Leg Curl', 'Lying Leg Curl', 'DB RDL'),
  extension: lift('Leg Extension / Walking Lunge', '10-12', 'Leg Press', 'Step-Ups'),
  calf: lift('Standing / Seated Calf Raise', '12-15', 'Leg Press Calf Press', 'DB Calf Raise'),
  core: lift('Hanging Knee / Leg Raise', '10-15', 'Cable Crunch', 'Progressive Plank', 'Weighted Plank'),
  // Keep partially logged v1.1 workouts finishable with their original movements.
  press: lift('Machine / DB Overhead Press', '8-10', 'Seated Barbell OHP', 'Cable Shoulder Press'),
  rope: lift('Tricep Rope Pushdown', '10-12', 'Overhead Cable Extension', 'Close-Grip Bench'),
  legs: lift('Seated Leg Curl / Walking Lunges', '10-12', 'Leg Extension Machine', 'Step-Ups'),
  ohp: lift('DB Overhead Press', '', 'Machine Shoulder Press', 'Seated Barbell OHP'),
  plank: lift('Plank', '', 'Weighted Plank', 'Side Plank')
};
const BASELINE = { push: 12, pull: 3 };
const ACTIVITIES = {
  run: ['WARMUP / COOLDOWN', 'FULL RUN', 'NIGHT / FUN RUN', 'RUN CLUB'],
  climb: ['SRC', 'GYM', 'OUTDOOR'],
  sport: ['Tennis', 'Basketball', 'Badminton', 'Hike', 'Swim', 'Pickup Lift', 'Sports w/ Friends', 'Custom']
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

const SHOP = [
  { id: 'tonic', name: 'Health Tonic', icon: 'potion', cost: 100, desc: 'Restores 35 HP.' },
  { id: 'shield', name: 'Emergency Defer Shield', icon: 'shield', cost: 220, desc: 'One extra Shield. Hold up to 4 total.' },
  { id: 'ward', name: 'Soul Ward', icon: 'lantern', cost: 300, desc: 'Absorbs one missed day automatically: no HP or streak loss.' },
  { id: 'tint-cyan', name: 'Cyan Soulfire', icon: 'flame_cyan', cost: 150, tint: 'cyan', desc: 'Flame and camp banner tint.' },
  { id: 'tint-emerald', name: 'Emerald Flame', icon: 'flame_emerald', cost: 200, tint: 'emerald', desc: 'Flame and camp banner tint.' },
  { id: 'tint-ruby', name: 'Blood-Ruby Torch', icon: 'flame_ruby', cost: 250, tint: 'ruby', desc: 'Flame and camp banner tint.' }
];
const TILE_ICONS = ['star', 'shoe', 'tent', 'scroll', 'pullbar', 'dumbbell', 'chalk', 'russian', 'phys130b', 'phys135b', 'chem', 'bookIcon', 'gear', 'coin', 'heart', 'potion', 'crown', 'lantern'];

window.QDATA = { QUARTER, ENCOUNTERS, TRAINING_BOSS, ROAMING, RANKS, UNLOCKS, STREAK_TIERS, TIERS, REWARD, PENALTY, PHASES, QUESTS, CLASSES, MEETINGS, WINDOWS, PLAN, SESSIONS, EXERCISES, BASELINE, ACTIVITIES, BINGO, SHOP, TILE_ICONS };
})();
