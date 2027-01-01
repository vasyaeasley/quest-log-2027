// The Jan 4 wipe pill, time locks, trials, Red Gates, Overdrive, passes and the bigger shop. Needs Chrome and Playwright.
const { chromium, open, clipped } = require('./campfire.browser.js');
const assert = require('node:assert/strict');

const base = { v: 2, seasonWipeId: 'winter2027_jan4', flags: { intro: true, armed: true }, settings: { reduced: true } };
const WED = (h, m = 0) => new Date(2027, 0, 6, h, m);

async function check(browser, width, height) {
  const size = `${width}x${height}`, errors = [];
  const visit = async (date, save) => {
    const page = await open(browser, width, height, date, { ...base, ...save });
    page.ok = async where => {
      const bad = await clipped(page), wide = await page.evaluate(() => [...document.querySelectorAll('html, #hud, #hud *, #dusk, .savebar, .savebar *')]
        .filter(el => el.getBoundingClientRect().right > innerWidth + 1 || (el.clientWidth && !el.children.length && !el.matches('.vh') && getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 1)).map(el => 'wide ' + (el.id || el.className || el.tagName)));
      bad.push(...wide);
      if (process.env.SOFT) { if (bad.length) console.log(size, where, bad); } else assert.deepEqual(bad, [], `${size} ${where}`);
      await page.shot(where);
    };
    page.esc = async () => { await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('#modals').children.length); };
    page.end = async () => { errors.push(...page.errors); await page.close(); };
    return page;
  };

  // Before the epoch the pill counts down and nothing is wiped.
  let page = await visit(new Date(2026, 11, 29, 15), { seasonWipeId: '', lastDay: '2026-12-29', hero: { level: 6, xp: 40, gold: 900, hp: 80 } });
  assert.match(await page.innerText('.season-pill'), /SAFE MODE — RESETS JAN 4 · 12:00 AM PST/);
  assert.match(await page.innerText('#hud'), /LEVEL 6/);
  await page.ok('safe'); await page.end();

  // A test save opened after it is a fresh start that keeps settings.
  page = await visit(WED(12), { seasonWipeId: '', lastDay: '2027-01-02', hero: { level: 6, xp: 40, gold: 900, hp: 80 }, settings: { reduced: true, ownsBands: true } });
  await page.waitForSelector('#modals .sheet, #banner.show');
  const wiped = await page.evaluate(() => ({ level: QuestEngine.S.hero.level, gold: QuestEngine.S.hero.gold, bands: QuestEngine.S.settings.ownsBands, tokens: QuestEngine.tokens(), shields: QuestEngine.shields(), id: QuestEngine.S.seasonWipeId }));
  assert.deepEqual(wiped, { level: 1, gold: 0, bands: true, tokens: 2, shields: 2, id: 'winter2027_jan4' });
  await page.shot('wiped'); await page.end();

  // A scheduled gym day: everything locked, then the workout opens gaming.
  page = await visit(WED(12), { lastDay: '2027-01-06', hero: { level: 4, xp: 30, gold: 460, hp: 74 } });
  assert.match(await page.innerText('#gaming'), /GAMING LOCKED — Log Workout/);
  const boxes = await page.evaluate(() => ['#passes', '#gaming', '#curfew'].map(s => document.querySelector(s).getBoundingClientRect().height));
  assert.ok(boxes.every(h => h >= 32), String(boxes));
  await page.click('#passes'); await page.ok('passes'); await page.esc();
  await page.click('#curfew'); await page.ok('curfew'); await page.esc();
  await page.click('#nav-train');
  assert.match(await page.innerText('.od-alert'), /OVERDRIVE/);
  assert.equal(await page.locator('.ex.hit').count(), 1);
  await page.ok('overdrive');
  await page.locator('.recovery summary').click();
  assert.equal(await page.locator('#recovery-pain').getAttribute('aria-disabled'), 'true', 'check in after a set, not before');
  await page.locator('.ex.hit .primary').click();
  for (const box of await page.locator('.ex.hit [data-act="set"]').all()) await box.click();
  await page.ok('overdrive-sets');
  await page.click('#od-clear'); assert.equal(await page.locator('#od-clear').getAttribute('aria-pressed'), 'true');
  await page.locator('.recovery').scrollIntoViewIfNeeded();
  await page.ok('recovery');
  await page.click('#recovery-pain');
  assert.ok(await page.evaluate(() => QuestEngine.painGroups(QuestEngine.S.lastDay).size > 0 || QuestEngine.painGroups(QuestEngine.S.lastDay).length > 0));
  await page.evaluate(() => { QuestEngine.logActivity({ kind: 'run', type: 'FULL RUN', miles: 3, minutes: 30 }); });
  await page.click('#nav-bingo'); await page.click('#nav-camp');
  await page.waitForFunction(() => /GAMING UNLOCKED/.test(document.querySelector('#gaming').innerText));
  await page.ok('unlocked');
  await page.click('#nav-stats'); await page.ok('stats');
  assert.match(await page.innerText('#tab-stats'), /S-RANK GATE[\s\S]*TRIAL TIERS/);
  await page.locator('.tier-list').scrollIntoViewIfNeeded(); await page.shot('tiers');
  await page.locator('[data-act="ranks"]').first().click(); await page.ok('ranks'); await page.esc();
  for (const cat of await page.locator('[data-act="category"]').evaluateAll(all => all.map(b => b.dataset.v))) {
    await page.click(`[data-act="category"][data-v="${cat}"]`);
    await page.locator('.shop').last().scrollIntoViewIfNeeded(); await page.ok('shop-' + cat);
  }
  assert.ok(await page.locator('.locked-feat .feat-hint').count());
  await page.click('#btn-gear'); await page.ok('settings');
  await page.locator('.week-days').scrollIntoViewIfNeeded(); await page.shot('gymdays');
  await page.click('#modals [data-act="calibrate"]'); await page.ok('calibrate');
  await page.end();

  // First Red Gate of the season, whichever date the seed gives it.
  page = await visit(WED(12), { lastDay: '2027-01-06', hero: { level: 1, hp: 100 } });
  const red = await page.evaluate(() => { for (let d = '2027-01-07'; d < '2027-03-12'; d = QuestEngine.addDays(d, 1)) if (!QuestEngine.isRest(d) && QuestEngine.rollTrial(d).red) return d; });
  await page.end();
  const [y, m, d] = red.split('-').map(Number);
  page = await visit(new Date(y, m - 1, d, 13), { lastDay: red, hero: { level: 8, xp: 30, gold: 460, hp: 74 } });
  await page.locator('.red-gate').scrollIntoViewIfNeeded();
  assert.match(await page.innerText('.red-gate'), /RED GATE/);
  await page.ok('redgate');
  const tokens = await page.evaluate(() => QuestEngine.tokens());
  await page.locator('.red-gate [data-act="q-shrink"]').click();
  const yes = page.locator('[data-act="answer"][data-v="yes"]'); if (await yes.count()) await yes.click();
  await page.waitForFunction(n => QuestEngine.tokens() === n - 1, tokens);
  await page.ok('redgate-shrunk'); await page.end();

  // Last Run warning, then past lights-out.
  page = await visit(WED(23, 40), { lastDay: '2027-01-06', hero: { level: 4, hp: 74 } });
  assert.match(await page.innerText('#curfew'), /LAST RUN/i);
  await page.ok('lastrun'); await page.end();
  page = await visit(new Date(2027, 0, 7, 0, 20), { lastDay: '2027-01-06', hero: { level: 4, hp: 74 } });
  await page.ok('lightsout'); await page.end();
  assert.deepEqual(errors, []);
  console.log(`${size}: season, locks, trials, Overdrive, feats OK`);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try { for (const [w, h] of [[375, 812], [1280, 720], [1440, 900]]) await check(browser, w, h); } finally { await browser.close(); }
})();
