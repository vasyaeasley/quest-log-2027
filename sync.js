/* QUEST LOG 2027 - record reconciliation and optional GitHub Gist transport. */
(() => {
'use strict';
const KEY = 'quest2027_sync_v1', BASE = 'quest2027_sync_base_v1';
const FILE = 'quest-log-2027-sync.json', DESCRIPTION = 'Quest Log 2027 Sync';
const clone = value => JSON.parse(JSON.stringify(value));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const stamp = u => Number.isSafeInteger(u) && u > 0 && u < 8640000000000000 ? u : 0;
const newer = (a, b) => !b || a && stamp(a.u) > stamp(b.u) ? a : b;
const keys = (a, b) => new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
const maxFields = (out, a, b, list) => { for (const k of list) out[k] = Math.max(a[k] || 0, b[k] || 0); };
const orFields = (out, a, b, list) => { for (const k of list) out[k] = !!(a[k] || b[k]); };
const lists = ['workoutLog', 'machineLog', 'prs', 'trophies', 'templates', 'queue', 'passes'];
const id = item => item.id;
const wiped = s => s.seasonWipeId === window.QDATA.SEASON.id;
const questId = q => q.core ? `daily:${q.core}` : q.id;

function receipts(...sources) {
  const out = {};
  for (const source of sources) for (const [key, time] of Object.entries(source || {})) {
    if (/^[a-z0-9-]{1,50}$/i.test(key) && stamp(time)) out[key] = Math.max(stamp(out[key]), time);
  }
  return out;
}

function prune(tombstones, now = Date.now()) {
  const keep = {};
  for (const [key, value] of Object.entries(tombstones || {})) {
    const t = typeof value === 'string' && Date.parse(value);
    if (t && t >= now - 30 * 864e5 && key.length <= 160 && key.includes(':')) keep[key] = new Date(t).toISOString();
  }
  return keep;
}

// The engine whitelists game fields. Copy clocks separately, never arbitrary remote properties.
function restoreMetadata(s, raw) {
  const meta = raw.syncMeta || {};
  const device = typeof meta.deviceId === 'string' && meta.deviceId.replace(/[^\w-]/g, '').slice(0, 50);
  s.syncMeta = { deviceId: device || s.syncMeta.deviceId,
    updatedAt: stamp(meta.updatedAt), tombstones: prune(meta.tombstones), receipts: receipts(meta.receipts) };
  const copy = (to, from) => { if (stamp(from?.u)) to.u = from.u; };
  const copyList = (items, source) => {
    if (!Array.isArray(source)) return;
    const byId = new Map(source.filter(Boolean).map(x => [x.id, x]));
    for (const x of items) copy(x, byId.get(x.id));
  };
  for (const k of ['settings', 'schedule', 'topics', 'shop', 'hero', 'tower']) copy(s[k], raw[k]);
  for (const slot of window.QDATA.SLOTS) copy(s.shop.equipped[slot], raw.shop?.equipped?.[slot] || (slot === 'flame' && raw.shop));
  for (const key of Object.keys(s.settings.weekend)) copy(s.settings.weekend[key], raw.settings?.weekend?.[key]);
  copy(s.bingo.focus, raw.bingo?.focus);
  s.bingo.tiles.forEach((tile, i) => copy(tile, raw.bingo?.tiles?.[i]));
  for (const k of lists) copyList(s[k], raw[k]);
  for (const [d, day] of Object.entries(s.days)) {
    const old = raw.days[d];
    copy(day, old);
    if (day.weekendRest) copy(day.weekendRest, old.weekendRest);
    if (day.stretchBonus) copy(day.stretchBonus, old.stretchBonus);
    for (const [key, check] of Object.entries(day.stretches)) copy(check, old.stretches?.[key]);
    for (const [cid, l] of Object.entries(day.learn)) copy(l, old.learn?.[cid]);
    for (const k of ['activities', 'quests', 'hits']) copyList(day[k], old[k]);
  }
  for (const [k, x] of Object.entries(s.sessions)) {
    copy(x, raw.sessions[k]);
    if (x.od) copy(x.od, raw.sessions[k].od);
    for (const [e, sets] of Object.entries(x.actual)) sets.forEach((set, i) => copy(set, raw.sessions[k].actual?.[e]?.[i]));
  }
}

function records(s) {
  const map = new Map();
  function list(prefix, items, key = id) {
    items?.forEach(x => map.set(`${prefix}:${key(x)}`, x));
  }
  for (const k of lists) list(k, s[k]);
  for (const [date, d] of Object.entries(s.days)) {
    list(`quests:${date}`, d.quests, questId);
    list(`activities:${date}`, d.activities);
    list(`hits:${date}`, d.hits);
    if (d.weekendRest) map.set(`weekendRest:${date}`, d.weekendRest);
    if (d.stretchBonus) map.set(`stretch:${date}`, d.stretchBonus);
    for (const [key, check] of Object.entries(d.stretches)) map.set(`hold:${date}:${key}`, check);
    for (const [cid, l] of Object.entries(d.learn)) map.set(`learn:${date}:${cid}`, l);
  }
  return map;
}

// Stamp edits at persistence time, including undo and removals from bounded lists.
function track(s, previous, now = Date.now()) {
  const meta = s.syncMeta;
  const time = Math.max(now, meta.updatedAt + 1);
  meta.tombstones = prune(meta.tombstones, now);
  if (!previous) { meta.updatedAt = time; return true; }
  if (same({ ...s, timer: null }, { ...previous, timer: null })) return false;
  const mark = (key) => { meta.tombstones[key] = new Date(time).toISOString(); };
  const before = records(previous);
  for (const [key, item] of records(s)) {
    const old = before.get(key);
    const generated = !old && (key.startsWith('quests:') && (item.core || item.trial) && !item.done && !item.shrunk && !item.deferred ||
      key.startsWith('learn:') && !item.done && !item.note && !item.topic && !item.living);
    if (!generated && !same(old, item)) {
      item.u = time;
      if (key.startsWith('learn:') && old?.done && !item.done) mark(key);
    }
    before.delete(key);
  }
  for (const key of before.keys()) mark(key);
  const touch = (x, old) => { if (!same(x, old)) x.u = time; };
  for (const k of ['schedule', 'topics', 'shop', 'hero', 'tower']) touch(s[k], previous[k]);
  for (const slot of window.QDATA.SLOTS) touch(s.shop.equipped[slot], previous.shop.equipped[slot]);
  for (const key of Object.keys(s.settings.weekend)) touch(s.settings.weekend[key], previous.settings.weekend[key]);
  if (!same({ ...s.settings, weekend: null }, { ...previous.settings, weekend: null })) s.settings.u = time;
  for (const [date, day] of Object.entries(s.days)) touch(day, previous.days[date]);
  touch(s.bingo.focus, previous.bingo.focus);
  s.bingo.tiles.forEach((tile, i) => {
    const old = previous.bingo.tiles[i];
    touch(tile, old);
    if (tile.count < old.count) mark('count:' + i);
  });
  for (const [key, x] of Object.entries(s.sessions)) {
    const prev = previous.sessions[key];
    if (same(x, prev)) continue;
    x.u = time;
    if (x.od && prev?.od) touch(x.od, prev.od); // only a tick, never the roll itself
    for (const [e, sets] of Object.entries(x.actual)) sets.forEach((set, i) => {
      const old = prev?.actual[e]?.[i];
      if (old ? !same(set, old) || x.sets[e][i] !== prev.sets[e][i] || x.swaps[e] !== prev.swaps[e] :
        set.lb !== null || set.reps || x.sets[e][i] || x.swaps[e]) set.u = time;
    });
  }
  meta.updatedAt = time;
  return true;
}

function mergeSession(a, b) {
  const latest = newer(a, b);
  if (Math.abs(a.times - b.times) > 1 || a.times !== b.times && a.done && b.done) return a.times > b.times ? a : b;
  if (a.times === b.times && !!a.done !== !!b.done) {
    const cleared = a.done ? a : b;
    if (cleared.times && latest !== cleared) return latest; // explicit repeat
  }
  const out = clone(a.times === b.times ? latest : a.times > b.times ? a : b);
  out.u = latest.u;
  out.times = Math.max(a.times, b.times);
  out.done = a.done > b.done ? a.done : b.done;
  if (a.od && b.od && a.od.d === b.od.d && a.od.e === b.od.e) out.od = newer(a.od, b.od);
  for (const e of Object.keys(out.sets)) {
    const clock = x => Math.max(0, ...(x.actual[e] || []).map(set => stamp(set.u)));
    const local = clock(a) > clock(b) ? a : b;
    if ((a.swaps[e] || '') !== (b.swaps[e] || '') || a.sets[e]?.length !== b.sets[e]?.length) {
      if (local.sets[e]) {
        out.swaps[e] = local.swaps[e] || '';
        out.sets[e] = local.sets[e]; out.actual[e] = local.actual[e];
      }
      continue;
    }
    out.sets[e].forEach((_, i) => {
      const l = a.actual[e]?.[i], r = b.actual[e]?.[i];
      const lu = stamp(l?.u), ru = stamp(r?.u);
      out.sets[e][i] = lu === ru ? a.sets[e][i] || b.sets[e][i] : (lu > ru ? a : b).sets[e][i];
      const set = lu === ru && l?.reps && !r?.reps ? l : newer(l, r);
      if (set) out.actual[e][i] = set;
    });
  }
  return out;
}

// The season wipe beats anything from before it. The old side is wiped too, which leaves only its
// preferences, quest templates and tile text, and those merge as usual.
function mergeSeason(a, b) {
  const won = wiped(a) ? a : b, old = window.QuestEngine.seasonReset(won === a ? b : a, won.lastDay);
  for (const tile of old.bingo.tiles) if (tile.u) tile.u = Math.min(tile.u, window.QDATA.SEASON.at);
  const out = won === a ? merge(a, old) : merge(old, b);
  for (const k of ['week', 'maxes', 'baseline']) out.settings[k] = clone(won.settings[k]);
  return out;
}

function merge(local, remote, base) {
  if (wiped(local) !== wiped(remote)) return mergeSeason(local, remote);
  const a = clone(local), b = clone(remote);
  const metaA = a.syncMeta, metaB = b.syncMeta;
  const latest = metaA.updatedAt > metaB.updatedAt ? a : b;
  const out = clone(latest), tombstones = prune(metaA.tombstones);
  for (const [k, date] of Object.entries(prune(metaB.tombstones))) {
    if (!tombstones[k] || date > tombstones[k]) tombstones[k] = date;
  }
  out.syncMeta = { deviceId: metaA.deviceId, updatedAt: Math.max(metaA.updatedAt, metaB.updatedAt), tombstones,
    receipts: receipts(metaA.receipts, metaB.receipts) };
  out.created = a.created < b.created ? a.created : b.created;
  out.lastDay = a.lastDay > b.lastDay ? a.lastDay : b.lastDay;
  const removed = (key, item) => Date.parse(tombstones[key]) >= stamp(item?.u);
  function union(prefix, left = [], right = [], key = id) {
    const map = new Map();
    for (const items of [right, left]) items.forEach(item => {
      const k = key(item);
      if (removed(`${prefix}:${k}`, item)) return;
      const old = map.get(k);
      const pick = newer(item, old);
      if ((old?.award?.banked || item.award?.banked) && pick.award) pick.award.banked = true;
      map.set(k, pick);
    });
    return [...map.values()];
  }
  for (const k of lists) if (a[k] || b[k]) out[k] = union(k, a[k], b[k]);
  for (const k of ['workoutLog', 'machineLog', 'prs']) out[k].sort((x, y) => x.d.localeCompare(y.d) || (x.u || 0) - (y.u || 0));
  const lastGym = out.workoutLog.filter(w => /-[PRL]$/.test(w.k)).at(-1);
  if (lastGym) {
    out.lastGym = lastGym.k.slice(-1);
    out.nextGym = (a.workoutLog.some(w => w.id === lastGym.id) ? a : b).nextGym;
  }
  const choose = (x, y, prev) => same(x, prev) ? y : same(y, prev) ? x : newer(x, y);
  for (const k of ['schedule', 'topics']) out[k] = choose(a[k], b[k], base?.[k]);
  out.shop = clone(choose(a.shop, b.shop, base?.shop));
  for (const slot of window.QDATA.SLOTS) {
    out.shop.equipped[slot] = choose(a.shop.equipped[slot], b.shop.equipped[slot], base?.shop.equipped?.[slot]);
  }
  out.shop.tint = out.shop.equipped.flame.ids[0] || 'amber';
  out.tower = { ...choose(a.tower, b.tower, base?.tower), unlocked: Math.max(a.tower.unlocked, b.tower.unlocked) };
  const general = settings => ({ ...settings, weekend: null });
  out.settings = choose(general(a.settings), general(b.settings), base && general(base.settings));
  out.settings.weekend = {};
  for (const key of keys(a.settings.weekend, b.settings.weekend)) {
    const x = a.settings.weekend[key], y = b.settings.weekend[key], prev = base?.settings.weekend[key];
    const hours = out.settings.weekend[key] = { ...choose(x, y, prev) };
    if (prev) {
      if (x.wake === prev.wake || y.wake === prev.wake) hours.wake = x.wake === prev.wake ? y.wake : x.wake;
      const changedHours = v => v.open !== prev.open || v.close !== prev.close;
      if (changedHours(x) !== changedHours(y)) {
        const source = changedHours(x) ? x : y;
        hours.open = source.open; hours.close = source.close;
      }
    }
  }
  out.shop.owned = [...new Set([...a.shop.owned, ...b.shop.owned])];
  for (const key in out.flags) out.flags[key] = a.flags[key] || b.flags[key];
  out.curfew = { ...a.curfew, ...b.curfew };
  for (const [d, x] of Object.entries(a.curfew)) if (x.r === 'miss') out.curfew[d] = x;
  out.timer = a.timer;
  out.queue = out.queue.filter(q => ![a, b].some(s => s.days[q.due]?.quests.some(item => item.id === q.id)));
  for (const date of keys(a.days, b.days)) {
    const l = a.days[date], r = b.days[date];
    const d = out.days[date] = { ...newer(l, r) };
    if (l?.weekendRest || r?.weekendRest) d.weekendRest = newer(l?.weekendRest, r?.weekendRest);
    if (d.weekendRest?.on && date < out.lastDay) {
      if (!d.saved) d.status = 'rest';
      delete d.weekendLoss;
    }
    d.quests = union(`quests:${date}`, l?.quests, r?.quests, questId);
    d.activities = union(`activities:${date}`, l?.activities, r?.activities);
    d.stretches = {};
    for (const k of keys(l?.stretches, r?.stretches)) d.stretches[k] = newer(l?.stretches[k], r?.stretches[k]);
    const bonuses = [l?.stretchBonus, r?.stretchBonus].filter(Boolean);
    const bonus = bonuses.find(x => x.award.banked) || newer(l?.stretchBonus, r?.stretchBonus);
    d.stretchBonus = bonus && (bonus.award.banked || !removed(`stretch:${date}`, bonus)) ? bonus : null;
    for (const x of bonuses) {
      if (x.award.hitId && x.award.hitId !== d.stretchBonus?.award.hitId) {
        const key = `hits:${date}:${x.award.hitId}`;
        tombstones[key] = new Date(out.syncMeta.updatedAt).toISOString();
      }
    }
    d.hits = union(`hits:${date}`, l?.hits, r?.hits).sort((x, y) => (y.u || 0) - (x.u || 0)).slice(0, 12);
    if (!l || !r) continue;
    orFields(d, l, r, ['saved', 'chest', 'made', 'rerolled']);
    maxFields(d, l, r, ['sprints', 'deep', 'workouts', 'xp', 'dmg', 'cut']);
    d.recovery = { ...l.recovery, ...r.recovery };
    for (const [k, x] of Object.entries(l.recovery)) if (x.check === 'pain') d.recovery[k] = x;
    d.workouts = Math.max(d.workouts, out.workoutLog.filter(w => w.d === date).length);
    if (d.saved) d.status = 'saved';
    d.recap = l.recap?.banked === r.recap?.banked ? newer(l, r).recap :
      (l.recap?.banked || 0) > (r.recap?.banked || 0) ? l.recap : r.recap || l.recap;
    d.combo = d.activities.length ? l.combo || r.combo : null;
    d.linkedRewards = union('bingo:' + date, l.linkedRewards, r.linkedRewards, x => `${x.line}:${x.i}`);
    d.learn = {};
    for (const cid of keys(l.learn, r.learn)) {
      const x = l.learn[cid], y = r.learn[cid], latestLearn = newer(x, y);
      const completed = [x, y].filter(z => z?.done && !removed(`learn:${date}:${cid}`, z));
      const award = completed.find(z => z.award?.banked)?.award || completed[0]?.award || null;
      d.learn[cid] = { ...latestLearn, done: !!completed.length, award };
    }
  }
  for (const key of keys(a.sessions, b.sessions)) {
    const l = a.sessions[key], r = b.sessions[key];
    out.sessions[key] = l && r ? mergeSession(l, r) : l || r;
  }
  for (const key of keys(a.bosses, b.bosses)) {
    const l = a.bosses[key], r = b.bosses[key];
    out.bosses[key] = l && r ? { ...(l.hp < r.hp ? l : r), hp: Math.min(l.hp, r.hp),
      dead: l.dead || r.dead, struck: l.struck || r.struck, bounty: l.bounty || r.bounty } : l || r;
    if (out.days[out.bosses[key].end]?.weekendRest?.on) out.bosses[key].struck = false;
  }
  out.bingo.tiles = a.bingo.tiles.map((x, i) => {
    const y = b.bingo.tiles[i], tile = { ...choose(x, y, base?.bingo.tiles[i]) };
    tile.paid = x.paid || y.paid;
    const high = x.count > y.count ? x : y;
    tile.count = removed('count:' + i, high) ? Math.min(x.count, y.count) : high.count;
    return tile;
  });
  out.bingo.lines = [...new Set([...a.bingo.lines, ...b.bingo.lines])];
  out.bingo.focus = newer(a.bingo.focus, b.bingo.focus);
  const opened = base && liftChests(a, b, base);
  const h = out.hero = { ...newer(a.hero, b.hero) };
  const delta = (l, r, prev) => Math.max(0, l + r - prev);
  if (base) {
    for (const k of Object.keys(h)) {
      if (same(a.hero[k], base.hero[k])) h[k] = b.hero[k];
      else if (same(b.hero[k], base.hero[k])) h[k] = a.hero[k];
    }
    // Banked XP crosses level boundaries; add progress in lifetime level coordinates.
    const banked = hero => window.QuestEngine.totalXpForLevel(hero.level) + hero.xp;
    // Offline rollover may have penalized a day saved or protected on the other device.
    const resting = out.days[base.lastDay]?.weekendRest?.on;
    const missed = (x, y) => x.lastDay === window.QuestEngine.addDays(base.lastDay, 1) &&
      (resting && x.days[base.lastDay]?.weekendLoss || ['missed', 'ward'].includes(x.days[base.lastDay]?.status) && y.days[base.lastDay]?.saved);
    const stale = missed(a, b) ? a : missed(b, a) ? b : null;
    if (stale) {
      const saved = stale === a ? b : a;
      for (const k of ['hp', 'streak', 'cursed', 'soul', 'hollow', 'missRun', 'wards']) h[k] = saved.hero[k];
      const loss = stale.days[base.lastDay]?.weekendLoss;
      if (resting && loss) {
        stale.hero.loose += loss.loose;
        stale.hero.xp += loss.xp;
        stale.hero.level += loss.levels;
      } else if (stale.hero.soul?.from === base.lastDay) stale.hero.loose += stale.hero.soul.xp;
    }
    const bothBanked = banked(a.hero) > banked(base.hero) && banked(b.hero) > banked(base.hero) && a.lastDay === b.lastDay;
    let progress = delta(banked(a.hero), banked(b.hero), banked(base.hero));
    if (bothBanked) progress = Math.max(0, progress - Math.round(base.hero.loose * (out.days[a.lastDay]?.recap?.mult || 1)));
    for (const k of ['gold', 'loose']) h[k] = delta(a.hero[k], b.hero[k], base.hero[k]);
    // A permanent unlock bought offline on both devices only costs gold once.
    const duplicate = window.QDATA.COSMETICS.filter(it => {
      const id = it.tint || it.id;
      return !base.shop.owned.includes(id) && a.shop.owned.includes(id) && b.shop.owned.includes(id);
    });
    if (duplicate.length) h.gold = Math.max(0, a.hero.gold + b.hero.gold - base.hero.gold + duplicate.reduce((n, it) => n + it.cost, 0));
    for (const k in out.cat) out.cat[k] = delta(a.cat[k], b.cat[k], base.cat[k]);
    // Two devices that both rolled past a full token forge paid the same burst twice.
    const burst = window.QDATA.REWARD.forgeBurst;
    for (const p of out.passes) {
      if (p.why !== 'forge' || base.passes.some(x => x.id === p.id)) continue;
      const paid = [a, b].filter(s => s.passes.some(x => x.id === p.id && !x.n)).length - (p.n ? 0 : 1);
      if (paid < 1) continue;
      h.loose = Math.max(0, h.loose - burst.xp * paid); h.gold = Math.max(0, h.gold - burst.gold * paid);
      out.cat.chest = Math.max(0, out.cat.chest - burst.xp * paid);
    }
    // A class or quest completed independently on both devices still pays only once.
    const left = records(a), right = records(b), before = records(base);
    for (const [key, item] of records(out)) {
      if (!item.award || before.get(key)?.award || !left.get(key)?.award || !right.get(key)?.award) continue;
      const category = key.split(':')[0];
      const cat = { quests: 'quest', learn: 'learn', activities: 'train', prs: 'train', stretch: 'train' }[category];
      if (!cat) continue;
      const l = left.get(key).award, r = right.get(key).award;
      const extra = item.award.hitId === l.hitId ? r : l;
      h.gold = Math.max(0, h.gold - extra.gold);
      out.cat[cat] = Math.max(0, out.cat[cat] - extra.xp);
      if (extra.banked) progress = Math.max(0, progress - Math.round(extra.xp * (out.days[key.split(':')[1]]?.recap?.mult || 1)));
      else h.loose = Math.max(0, h.loose - extra.xp);
    }
    h.level = 1;
    while (h.level < 999 && progress >= window.QuestEngine.need(h.level)) progress -= window.QuestEngine.need(h.level++);
    h.xp = progress;
    mergeChests(h, a, b, base, opened, out.passes);
  } else {
    if (!a.hero.u && !b.hero.u && a.hero.life > b.hero.life) Object.assign(h, a.hero);
    for (const k in out.cat) out.cat[k] = Math.max(a.cat[k], b.cat[k]);
    // Without a common save the newer hero wins whole, but it may only have assumed these were opened.
    wait(h, [...a.hero.pendingChests, ...b.hero.pendingChests].filter(l => assumed(h, l)));
  }
  maxFields(h, a.hero, b.hero, ['best', 'life', 'saves']);
  const floor = window.QDATA.floorAt(h.level);
  if (floor > out.tower.unlocked) out.tower = { floor, unlocked: floor, u: out.syncMeta.updatedAt };
  return out;
}

// An opened chest always has a payout on record. Without one, the level was only assumed
// claimed because that device levelled up before chests existed, so a waiting chest wins.
const reallyOpened = hero => hero.claimedChests.filter(l => hero.chestPaid[l]);
const assumed = (hero, l) => hero.claimedChests.includes(l) && !hero.chestPaid[l];
const ascending = set => [...new Set(set)].sort((x, y) => x - y);
function wait(h, levels) {
  h.pendingChests = ascending([...h.pendingChests, ...levels]);
  h.claimedChests = h.claimedChests.filter(l => !levels.includes(l));
}
// Take chest wards off each side so the rest can merge. mergeChests puts them back once. Shields live in the pass ledger.
function liftChests(a, b, base) {
  const Q = window.QuestEngine, had = new Set(reallyOpened(base.hero)), opened = new Map();
  for (const { hero } of [a, b]) for (const l of reallyOpened(hero)) {
    if (had.has(l)) continue;
    const paid = hero.chestPaid[l], ward = Q.chestBonus(l).wards && gaveWard(paid, l);
    if (ward) hero.wards--;
    opened.set(l, [...opened.get(l) || [], { paid, ward }]);
  }
  return opened;
}
// A chest opened on both devices pays once, and an unopened one is never lost.
function mergeChests(h, a, b, base, opened, passes) {
  const Q = window.QuestEngine, C = window.QDATA.CHEST;
  h.chestPaid = { ...base.hero.chestPaid };
  for (const l of ascending(opened.keys())) {
    const copies = opened.get(l), single = copies.length === 1;
    let paid = single ? copies[0].paid : Q.chestGold(l);
    const shield = passes.find(p => p.id === 'chest-' + l), lost = shield?.n > 0 && Q.passes('shield', { passes }, shield.id) >= window.QDATA.PASSES.cap;
    if (lost) shield.n = 0; // both devices filled the last slot
    if (lost || !single && shield && !shield.n) paid += C.overflow.shield;
    if (Q.chestBonus(l).wards) {
      if (!copies.some(c => c.ward)) { if (!single) paid += C.overflow.wards; }
      else if (h.wards < C.maxWards) h.wards++;
      else paid += C.overflow.wards;
    }
    h.gold += paid - copies.reduce((n, c) => n + c.paid, 0);
    h.chestPaid[l] = paid;
  }
  for (const key of ['gold', 'wards']) h[key] = Math.max(0, h[key]);
  const sides = [a.hero, b.hero, base.hero], done = new Set(Object.keys(h.chestPaid).map(Number));
  const pending = new Set(sides.flatMap(x => x.pendingChests).filter(l => !done.has(l)));
  for (const l of sides.flatMap(x => x.claimedChests)) if (!pending.has(l)) done.add(l);
  for (let l = 2; l <= h.level; l++) if (!done.has(l)) pending.add(l);
  h.claimedChests = ascending(done);
  h.pendingChests = ascending(pending);
}
// True when that chest handed over the ward itself instead of its overflow gold.
function gaveWard(paid, level) {
  const over = window.QDATA.CHEST.overflow, extra = paid - window.QuestEngine.chestGold(level);
  return extra !== over.wards && extra !== over.shield + over.wards;
}

class SyncError extends Error {}
// A v1.5 device drops the chest fields when it writes, and assumes every chest was opened once it upgrades.
// Put back what the other copy knows, or waiting chests would vanish.
function recoverChests(state, known, ancestor) {
  const h = state.hero, k = known?.hero;
  if (!k) return state;
  for (const l of reallyOpened(k)) if (assumed(h, l) || ancestor && h.pendingChests.includes(l)) {
    h.chestPaid[l] = k.chestPaid[l];
    h.pendingChests = h.pendingChests.filter(x => x !== l);
    h.claimedChests = ascending([...h.claimedChests, l]);
  }
  wait(h, h.claimedChests.filter(l => assumed(h, l) && (k.pendingChests.includes(l) || ancestor && l > k.level && !k.claimedChests.includes(l))));
  return state;
}
function readFile(gist) {
  const file = gist?.files?.[FILE];
  if (gist?.public !== false) throw new SyncError('Choose a secret Gist. Public Gists cannot be used.');
  if (file?.truncated) throw new SyncError('GitHub truncated the sync file (1 MB limit). No data was overwritten.');
  if (!file?.content) throw new SyncError(`Missing ${FILE}. Check the Gist ID.`);
  let state;
  try { state = JSON.parse(file.content); }
  catch { throw new SyncError('Invalid Gist JSON. Remote save left untouched.'); }
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  if (state?.v !== 2 || !Number.isInteger(state.hero?.level) || !Number.isInteger(state.hero?.xp) ||
      !['days', 'cat', 'bosses', 'sessions', 'settings', 'schedule', 'shop'].every(k => record(state[k])) ||
      !['workoutLog', 'prs', 'trophies', 'templates'].every(k => Array.isArray(state[k])) ||
      !Array.isArray(state.bingo?.tiles) || state.bingo.tiles.length !== 25 || !state.bingo.tiles.every(record) ||
      !Object.values(state.days).every(d => record(d?.learn) && Array.isArray(d.quests))) {
    throw new SyncError('Not a complete Quest Log v2 save. Remote save left untouched.');
  }
  return state;
}
function payload(state) {
  const content = JSON.stringify(state);
  if (new TextEncoder().encode(content).length >= 1024 * 1024) throw new SyncError('Save exceeds the Gist 1 MB sync limit. Export a backup.');
  return { description: DESCRIPTION, public: false, files: { [FILE]: { content } } };
}
function create(engine, storage, notify, request = fetch) {
  let config = null, status = 'OFFLINE', error = '', busy = false, lastPull = 0, timer, controller;
  let dirty = false, generation = 0;
  const validId = value => typeof value === 'string' && /^[a-f0-9]{1,64}$/i.test(value);
  function read(key) {
    try { return JSON.parse(storage.getItem(key)); }
    catch { throw new SyncError('Cannot read local sync storage. Check browser storage settings.'); }
  }
  function write(key, value) {
    try { storage.setItem(key, JSON.stringify(value)); }
    catch { throw new SyncError('Sync storage is full or blocked. Export a backup before continuing.'); }
  }
  function report(next, message = '') { status = next; error = message; notify(); }
  function fail(e) {
    if (e instanceof SyncError) report('SYNC ERR', e.message);
    else if (e instanceof TypeError || e.name === 'AbortError') report('OFFLINE', 'GitHub is unreachable. Your edits are local; retry when online.');
    else report('SYNC ERR', 'Sync could not finish. Your local save was retained.');
  }
  function readConfig() {
    const saved = read(KEY);
    return typeof saved?.token === 'string' && saved.token && validId(saved.gistId) ? saved : null;
  }
  try { config = readConfig(); }
  catch (e) { status = 'SYNC ERR'; error = e.message; }
  const snapshot = state => {
    const s = engine.normalize(state, engine.gameDay());
    s.timer = null; // Focus clocks belong to this browser, not the cloud.
    s.syncMeta.deviceId = engine.S.syncMeta.deviceId;
    return s;
  };
  // v1.6 drops the settings it doesn't know. Missing means "no opinion", not "back to default".
  const incoming = file => {
    const settings = { ...file.settings };
    for (const k of ['gymDays', 'ownsBands', 'curfewTz', 'maxes', 'baseline']) if (!(k in settings)) settings[k] = clone(engine.S.settings[k]);
    return snapshot({ ...file, settings });
  };
  // Both sides started over, so their common ancestor is the same save after the wipe.
  const sameSeason = (base, state) => base && wiped(state) && !wiped(base) ? snapshot(engine.seasonReset(base)) : base;
  function changed() {
    dirty = true;
    if (!config) return;
    clearTimeout(timer);
    if (config.auto) timer = setTimeout(() => sync(), 2000);
    if (!busy && !error) report('OFFLINE', config.auto ? '' : 'Local changes waiting for Sync Now.');
  }
  async function api(token, path, method = 'GET', body) {
    const current = controller = new AbortController();
    const limit = setTimeout(() => current.abort(), 12000);
    try {
      const res = await request('https://api.github.com/gists' + path, {
        method, signal: current.signal, cache: 'no-store', credentials: 'omit', redirect: 'error',
        headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2026-03-10', ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body && JSON.stringify(body)
      });
      if (!res.ok) {
        const messages = { 401: 'Token rejected. Reconnect with a valid token.', 403: 'Check Gist permissions or GitHub rate limits.',
          404: 'Gist not found. Check the ID and token access.', 429: 'Rate limited. Wait before retrying.' };
        throw new SyncError(`GitHub ${res.status}: ${messages[res.status] || 'Sync failed. Retry later.'}`);
      }
      return await res.json();
    } finally { clearTimeout(limit); }
  }
  async function discover(token) {
    const epoch = generation;
    for (let page = 1; ; page++) {
      const gists = await api(token, '?per_page=100' + (page > 1 ? '&page=' + page : ''));
      if (epoch !== generation) throw new SyncError('Disconnected.');
      if (!Array.isArray(gists)) throw new SyncError('Invalid Gist listing. Setup stopped.');
      const match = gists.find(g => !g.public && g.description === DESCRIPTION && g.files?.[FILE]);
      if (match) return match.id;
      if (gists.length < 100) return '';
    }
  }
  function reconcile(local, remote, base) {
    if (wiped(local) !== wiped(remote)) {
      // A new install adopts an old Gist, minus the season that ended.
      if (wiped(local) && !base && !local.syncMeta.updatedAt) return snapshot(engine.seasonReset(remote));
      return snapshot(merge(local, remote));
    }
    base = sameSeason(base, local);
    if (same(local, remote) || base && same(local, base)) return remote;
    if (base && same(remote, base)) return local;
    // A new installation's generated day and empty cards are not intentional edits.
    if (!base && !local.syncMeta.updatedAt) return remote;
    return snapshot(merge(local, remote, base));
  }
  async function sync(setup) {
    if (busy || !setup && !config) return false;
    busy = true; clearTimeout(timer);
    const epoch = generation;
    const check = () => { if (generation !== epoch) throw new SyncError('Disconnected.'); };
    const token = setup ? setup.token.trim() : config.token;
    let gistId = setup ? setup.gistId.trim() : config.gistId;
    report('SYNCING');
    lastPull = Date.now();
    try {
      engine.checkSeason();
      if (!token || /\s/.test(token)) throw new SyncError('Paste a GitHub token with read/write Gists permission.');
      if (engine.memoryOnly) throw new SyncError('Local storage is blocked. Export a backup before syncing.');
      if (!gistId) gistId = await discover(token);
      check();
      let remote, submitted, result;
      if (!gistId) {
        submitted = result = snapshot(engine.S);
        remote = await api(token, '', 'POST', payload(result));
        gistId = remote.id;
        if (!validId(gistId)) throw new SyncError('GitHub did not return a Gist ID.');
      } else {
        if (!validId(gistId)) throw new SyncError('Enter only the hexadecimal Gist ID, not its URL.');
        const path = '/' + gistId;
        remote = await api(token, path);
        check();
        const file = readFile(remote);
        const original = incoming(file);
        const saved = read(BASE);
        submitted = snapshot(engine.S);
        const device = submitted.syncMeta.deviceId;
        // A PATCH may have reached GitHub even if its response never arrived.
        // Only advance the common ancestor when the remote acknowledges this edit.
        const previous = saved?.gistId === gistId ? saved : null;
        const acknowledged = previous?.pending && original.syncMeta.receipts[device] === previous.receipt;
        const ancestor = acknowledged ? previous.pending : previous?.state;
        const base = ancestor ? sameSeason(snapshot(ancestor), submitted) : null;
        const fetched = snapshot(file);
        if (wiped(original) === wiped(submitted)) recoverChests(original, base || submitted, !!base);
        const unchanged = config?.gistId === gistId && remote.updated_at === config.lastRemoteUpdated && !dirty && base && same(submitted, base) &&
          wiped(submitted) === wiped(original);
        result = unchanged ? original : reconcile(submitted, original, base);
        if (!same(result, fetched)) { // Recovered chests are worth a push on their own.
          // Gists have no atomic compare-and-swap. Detect intervening revisions
          // from PATCH history and reconcile their changes against the GET.
          const version = remote.history?.[0]?.version;
          const receipt = Math.max(Date.now(), (result.syncMeta.receipts[device] || 0) + 1);
          result = { ...result, syncMeta: { ...result.syncMeta, receipts: { ...result.syncMeta.receipts, [device]: receipt } } };
          const { files } = payload(result);
          if (!config || config.gistId === gistId) write(BASE, { gistId, state: base, pending: submitted, receipt });
          remote = await api(token, path, 'PATCH', { files });
          check();
          const parent = remote.history?.[1]?.version;
          if (version && parent && parent !== version && /^[0-9a-f]+$/i.test(parent)) {
            const missed = await api(token, path + '/' + parent);
            check();
            const between = readFile(missed), concurrent = incoming(between);
            if (wiped(concurrent) === wiped(original)) recoverChests(concurrent, original, true);
            const current = await api(token, path);
            check();
            result = reconcile(incoming(readFile(current)), concurrent, original);
            remote = await api(token, path, 'PATCH', { files: payload(result).files });
          }
        }
      }
      check();
      // A gesture during PATCH is another local branch, not permission to replace it.
      const live = snapshot(engine.S);
      const final = reconcile(live, result, submitted);
      const next = { token, gistId, lastSyncAt: new Date().toISOString(), lastRemoteUpdated: remote.updated_at,
        auto: setup ? true : config.auto };
      if (!same(live, final)) engine.applySync(final, same({ ...live, syncMeta: final.syncMeta }, final));
      engine.checkSeason();
      if (engine.memoryOnly) throw new SyncError('Local storage is full. Export a backup before closing.');
      write(BASE, { gistId, state: result });
      write(KEY, next);
      config = next;
      dirty = !same(final, result);
      lastPull = Date.now();
      report(dirty ? 'OFFLINE' : 'SYNCED');
      return true;
    } catch (e) {
      if (generation === epoch) fail(e);
      return false;
    } finally {
      if (generation === epoch) {
        busy = false;
        if (dirty && config?.auto && !error) changed();
      }
    }
  }
  function cancel() {
    generation++; controller?.abort(); clearTimeout(timer);
    busy = dirty = false; config = null; lastPull = 0;
  }
  function disconnect() {
    cancel();
    try { storage.removeItem(KEY); storage.removeItem(BASE); report('OFFLINE'); }
    catch { report('SYNC ERR', 'Storage blocked. Clear the token in browser settings.'); }
  }
  function storageChanged(key) {
    if (key !== KEY && key !== null) return;
    try {
      const next = readConfig();
      if (next?.token !== config?.token || next?.gistId !== config?.gistId) cancel();
      config = next;
      if (!config?.auto) clearTimeout(timer);
      if (!busy) report(config && !dirty ? 'SYNCED' : 'OFFLINE');
    } catch (e) { fail(e); }
  }
  function auto() {
    if (!config) return;
    try {
      const next = { ...config, auto: !config.auto };
      write(KEY, next); config = next; clearTimeout(timer); notify();
      if (config.auto) sync();
    } catch (e) { fail(e); }
  }
  function pull() {
    if (!config?.auto || busy || Date.now() - lastPull < 20000) return;
    lastPull = Date.now();
    return sync();
  }
  function offline() {
    if (config) report('OFFLINE', 'No connection. Edits stay on this device until sync resumes.');
  }
  return { sync, changed, disconnect, auto, pull, offline, storageChanged, get info() {
    return { connected: !!config, auto: !!config?.auto, gistId: config?.gistId, lastSyncAt: config?.lastSyncAt, status, error };
  } };
}

window.QuestSync = { restoreMetadata, track, merge, create, readFile, payload };
})();
