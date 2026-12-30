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
  { id: 'W1', week: 1, start: '2027-01-04', end: '2027-01-10', sprite: 'slime', name: 'STONE SLIME', hp: 400, taunt: 'It eats unmade plans.' },
  { id: 'W2', week: 2, start: '2027-01-11', end: '2027-01-17', sprite: 'golem', name: 'MOSS GOLEM', hp: 450, taunt: 'Slow, patient, made of backlog.' },
  { id: 'W3', week: 3, start: '2027-01-18', end: '2027-01-24', sprite: 'automaton', name: 'CLOCKWORK AUTOMATON', hp: 500, taunt: 'Every tick obeys a Lagrangian.' },
  { id: 'W4', week: 4, start: '2027-01-25', end: '2027-01-31', sprite: 'automaton', name: 'AUTOMATON PRIME', hp: 550, taunt: 'Its generalized coordinates are you.' },
  { id: 'W5', week: 5, start: '2027-02-01', end: '2027-02-07', sprite: 'wraith', name: 'STORM WRAITH', hp: 750, taunt: 'Midterm wave. Curl up or fight.' },
  { id: 'W6', week: 6, start: '2027-02-08', end: '2027-02-14', sprite: 'wraith', name: 'WRAITH TEMPEST', hp: 800, taunt: 'The second midterm front rolls in.' },
  { id: 'W7', week: 7, start: '2027-02-15', end: '2027-02-21', sprite: 'chimera', name: 'ALCHEMICAL CHIMERA', hp: 600, taunt: 'Three heads, one unbalanced equation.' },
  { id: 'W8', week: 8, start: '2027-02-22', end: '2027-02-28', sprite: 'chimera', name: 'CHIMERA CATALYST', hp: 650, taunt: 'It lowers the barrier to quitting.' },
  { id: 'W9', week: 9, start: '2027-03-01', end: '2027-03-07', sprite: 'chimera', name: 'CHIMERA SUPREME', hp: 700, taunt: 'Finish the lab report first.' },
  { id: 'W10', week: 10, start: '2027-03-08', end: '2027-03-12', sprite: 'lich', name: 'SYLLABUS LICH', hp: 800, taunt: 'Every topic you skipped, risen.' },
  { id: 'FINALS', week: 11, start: '2027-03-13', end: '2027-03-19', sprite: 'dragon', name: 'OBSIDIAN EXAM DRAGON', hp: 900, taunt: 'Finals Gauntlet. This is the one.' }
];
const TRAINING_BOSS = { sprite: 'slime', name: 'TRAINING SLIME', hp: 250, taunt: 'Harmless. Hit it all you want.' };
const ROAMING = [
  { sprite: 'golem', name: 'WANDERING GOLEM', hp: 500, taunt: 'Off-season sparring partner.' },
  { sprite: 'wraith', name: 'STRAY WRAITH', hp: 550, taunt: 'Lost on the way to a midterm.' },
  { sprite: 'automaton', name: 'RUSTED AUTOMATON', hp: 500, taunt: 'Still counting down to something.' },
  { sprite: 'chimera', name: 'FERAL CHIMERA', hp: 600, taunt: 'Escaped the lab over break.' }
];

const RANKS = [[20, 'LEGEND'], [15, 'SCHOLAR-KNIGHT'], [10, 'HIGHLANDER'], [5, 'APPRENTICE'], [1, 'NOVICE']];
const UNLOCKS = { 2: 'Lantern and backpack', 3: 'Physics tomes and alchemy bottle', 4: 'Climbing rope and chalk bag', 5: 'Hovering crystal beacon', 7: 'Stone banner and gilded chest' };
const STREAK_TIERS = [[21, 2, 'FLAME ASCENDED'], [14, 1.75, ''], [7, 1.5, ''], [3, 1.25, ''], [0, 1, '']];

const TIERS = {
  S: { xp: 10, dmg: 8, gold: 2, label: 'MINOR' },
  M: { xp: 20, dmg: 15, gold: 3, label: 'STANDARD' },
  L: { xp: 35, dmg: 25, gold: 5, label: 'MAJOR' }
};
const REWARD = {
  learn: { xp: 30, dmg: 25, gold: 5 }, living: { xp: 25, dmg: 10 }, discipline: { hp: 10, gold: 30 },
  workout: { xp: 45, dmg: 40, gold: 10 }, pr: { xp: 120, dmg: 50, gold: 10 }, sprint: { xp: 20, dmg: 10, gold: 3 },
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
const ALL = [0, 1, 2, 3, 4, 5, 6], WK = [1, 2, 3, 4, 5], WE = [0, 6];
const QUESTS = [
  { id: 'q-water', title: 'Water, daylight, 5-minute stretch', shrink: 'One glass of water by a window', phase: 'morning', tier: 'S', days: ALL },
  { id: 'q-targets', title: "Write today's 3 targets on paper", shrink: 'Write one target', phase: 'morning', tier: 'S', days: ALL },
  { id: 'q-class', title: 'Show up to every class on time', shrink: 'Attend one and get notes for the rest', phase: 'campus', tier: 'M', days: WK },
  { id: 'q-library', title: '50-minute library block, phone in bag', shrink: '15 minutes, one problem', phase: 'campus', tier: 'L', days: WK },
  { id: 'q-outside', title: 'Get outside: hike, climb or long walk', shrink: '15-minute walk', phase: 'campus', tier: 'M', days: WE },
  { id: 'q-move', title: 'Move: SRC climb, run or strength session', shrink: 'One set of push-ups and pull-ups', phase: 'campus', tier: 'M', days: ALL },
  { id: 'q-pset', title: 'Problem set hour at the living room table', shrink: 'Open the set, solve one part', phase: 'living', tier: 'L', days: ALL },
  { id: 'q-pack', title: 'Pack bag and lay out tomorrow', shrink: 'Bag by the door', phase: 'evening', tier: 'S', days: ALL },
  { id: 'q-lights', title: 'Screens off, in bed on time', shrink: 'Phone charging across the room', phase: 'evening', tier: 'M', days: ALL }
];

const CLASSES = [
  { id: 'phys130b', code: 'PHYS 130B', name: 'Mechanics', icon: 'phys130b', color: '#7fb5ff', hint: 'e.g. Coupled oscillators' },
  { id: 'phys135b', code: 'PHYS 135B', name: 'E&M', icon: 'phys135b', color: '#ff7a6b', hint: 'e.g. Faraday induction' },
  { id: 'chem', code: 'CHEM 001B/01LB', name: 'Chemistry + Lab', icon: 'chem', color: '#b366ff', hint: 'e.g. Rate laws, lab prep' },
  { id: 'russian', code: 'RUSSIAN', name: 'Language', icon: 'russian', color: '#e3cf9f', hint: 'e.g. Verbs of motion, 20 new words' }
];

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
  { id: 'A', name: 'FORGE', note: 'Push first. Best on a non-climbing day.', order: ['push', 'pull', 'ohp', 'plank'] },
  { id: 'B', name: 'TOWER', note: 'Pull first, while your grip is fresh.', order: ['pull', 'push', 'ohp', 'plank'] },
  { id: 'C', name: 'SUMMIT', note: 'Core first. Fits after a short SRC climb.', order: ['plank', 'push', 'pull', 'ohp'] }
];
const EXERCISES = {
  push: { name: 'PUSH-UPS', icon: 'flame' }, pull: { name: 'PULL-UPS', icon: 'pullbar' },
  ohp: { name: 'DB OVERHEAD PRESS', icon: 'dumbbell' }, plank: { name: 'PLANK', icon: 'hourglass' }
};
const BASELINE = { push: 12, pull: 3 };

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

window.QDATA = { QUARTER, ENCOUNTERS, TRAINING_BOSS, ROAMING, RANKS, UNLOCKS, STREAK_TIERS, TIERS, REWARD, PENALTY, PHASES, QUESTS, CLASSES, PLAN, SESSIONS, EXERCISES, BASELINE, BINGO, SHOP, TILE_ICONS };
})();
