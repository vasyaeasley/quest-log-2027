// Fuel bar, form guide, level-up chest and clipping checks. Needs Chrome and Playwright, like the other browser tests.
process.env.TZ = 'America/Los_Angeles'; // dates below and Chrome's clock both use it
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const SHOTS = process.env.SHOTS;

async function open(browser, width, height, date, save) {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost') return route.abort();
    return route.fulfill({ path: path.join(__dirname, '..', url.pathname) });
  });
  await page.clock.setFixedTime(date);
  await page.addInitScript(s => localStorage.getItem('quest2027_rpg_v2') || localStorage.setItem('quest2027_rpg_v2', JSON.stringify(s)), save);
  await page.goto('http://localhost/index.html');
  page.shot = async name => SHOTS && await page.waitForTimeout(400).then(() => page.screenshot({ path: `${SHOTS}/${width}x${height}-${name}.png` }));
  return page;
}

// Anything wider than its box, or whose 3px bevel is cut by the nearest scrolling parent.
const clipped = page => page.evaluate(() => {
  const bad = [], root = document.querySelector('#modals').lastElementChild || document.querySelector('.tab:not([hidden])');
  for (const el of root.querySelectorAll('*')) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!r.width || cs.position === 'absolute' || el.closest('svg, .scene, .vh, details:not([open])')) continue;
    const name = `${el.tagName}.${el.className}#${el.id}`;
    if (!['inline', 'contents'].includes(cs.display) && el.scrollWidth > el.clientWidth + 1 && el.clientWidth) bad.push('wide ' + name);
    if (r.left < -1 || r.right > innerWidth + 1) bad.push('off screen ' + name);
    const bevel = /BUTTON|CANVAS/.test(el.tagName) || el.matches('.panel, .well, .alert') ? 3 : 0;
    const box = el.parentElement.closest('.camp-scroll, .pedestal, #compass, .sheet > .body');
    if (bevel && box && root.contains(box) && getComputedStyle(box).overflowY === 'auto') {
      const b = box.getBoundingClientRect(), edge = cs.boxShadow.replace(/rgba?\([^)]*\)/g, '').includes('-3px 0px') ? bevel : 0;
      if (r.left - edge < b.left - .5 || r.right + edge > b.left + box.clientLeft + box.clientWidth + .5) bad.push('cut ' + name);
    }
  }
  return [...new Set(bad)];
});

async function check(browser, width, height) {
  const size = `${width}x${height}`, save = { v: 2, seasonWipeId: 'winter2027_jan4', flags: { intro: true, armed: true }, lastDay: '2027-01-06', hero: { level: 4, xp: 20, gold: 5, hp: 70, pendingChests: [3, 4], claimedChests: [2] } };
  const page = await open(browser, width, height, new Date(2027, 0, 6, 12), save);
  const ok = async where => { const bad = await clipped(page); if (process.env.SOFT) { if (bad.length) console.log(size, where, bad); } else assert.deepEqual(bad, [], `${size} ${where}`); };
  const closed = async () => page.waitForFunction(() => !document.querySelector('#modals').children.length);
  await ok('camp'); await page.shot('camp');
  if (width >= 960) {
    const bar = await page.locator('.savebar').boundingBox(), nav = await page.locator('#main').boundingBox();
    assert.ok(bar.y + bar.height <= nav.y + nav.height + 1, `${size} save bar below the fold`);
  }
  assert.match(await page.innerText('#btn-fuel'), /0 \/ 6 FUEL/);

  await page.click('#btn-fuel'); await ok('fuel'); await page.shot('fuel');
  assert.equal(await page.locator('.fuel-rows li').count(), 12);
  await page.mouse.click(3, 3); await closed();

  await page.click('#open-chest'); await ok('chest'); await page.click('#chest-go');
  await page.waitForSelector('.chest-box.open'); await ok('chest open'); await page.shot('chest');
  await page.click('#chest-go'); await page.click('#chest-go'); await page.waitForSelector('.chest-box.open');
  await page.click('#chest-go'); await closed();
  assert.equal(await page.locator('.chest-pill, #open-chest').count(), 0);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem(QuestEngine.KEY)).hero.claimedChests), [2, 3, 4]);

  await page.click('#nav-train');
  const splits = await page.locator('[data-act="split"]').count();
  for (let i = 0; i < splits; i++) {
    await page.locator('[data-act="split"]').nth(i).click();
    const help = page.locator('.help');
    assert.equal(await help.count(), await page.locator('.ex').count());
    for (let k = 0; k < await help.count(); k++) {
      const box = await help.nth(k).boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44);
      await help.nth(k).click();
      assert.equal(await page.locator('.guide [role=dialog] .slot, .guide[role=dialog] .slot').count(), 4);
      assert.equal(await page.locator('.guide .amber').count(), 0, 'built-in lifts have their own guide');
      await ok('guide'); if (!i && !k) await page.shot('guide');
      await page.keyboard.press('Escape'); await closed();
    }
    await page.locator('.ex .primary').first().click(); await ok('train ' + i); if (!i) await page.shot('train');
  }
  await page.click('#nav-bingo'); await ok('bingo'); await page.shot('bingo');
  await page.click('#nav-stats'); await ok('stats'); await page.shot('stats');
  assert.deepEqual(page.errors, []);
  await page.close();
  console.log(`${size}: campfire, chests, guides and edges OK`);
}

async function flow(browser) {
  const save = { v: 2, seasonWipeId: 'winter2027_jan4', flags: { intro: true, armed: true }, settings: { reduced: true }, lastDay: '2027-01-09', hero: { level: 3, xp: 0, hp: 80 } };
  const page = await open(browser, 375, 812, new Date(2027, 0, 9, 12), save);
  assert.match(await page.innerText('#btn-fuel'), /QUESTS[\s\S]*MOVE/);
  await page.click('[data-act="weekend-rest"]');
  await page.click('[data-act="rest-checkin"]');
  assert.match(await page.innerText('#btn-fuel'), /RECOVER/);
  await page.shot('rest');
  assert.equal(await page.locator('#btn-save').getAttribute('aria-disabled'), 'true');
  while (await page.evaluate(() => !QuestEngine.gate().ok)) await page.locator('[data-act="q-done"]').first().click();
  assert.equal(await page.locator('.toast').count() > 0, true);
  await page.shot('ready');
  await page.click('#btn-save');
  await page.click('[data-act="answer"][data-v="yes"]');
  await page.waitForSelector('#banner .praise'); await page.waitForTimeout(300); await page.shot('saved');
  assert.deepEqual(page.errors, []);
  await page.close();

  // One finished workout and some quests: the breakdown should point at the last move.
  const near = await open(browser, 375, 812, new Date(2027, 0, 6, 12), { ...save, lastDay: '2027-01-06' });
  await near.evaluate(() => { QuestEngine.logActivity({ kind: 'run', type: 'FULL RUN', miles: 3, minutes: 30 }); QuestEngine.logActivity({ kind: 'sport', type: 'Tennis', minutes: 15 }); QuestEngine.finishTimer(); });
  await near.click('#nav-train'); await near.click('#nav-camp');
  assert.match(await near.innerText('#btn-fuel'), /3\.5 \/ 6 FUEL/);
  await near.click('#btn-fuel'); await near.shot('near');
  assert.match(await near.innerText('#modals'), /STUDY[\s\S]*OPEN[\s\S]*TRIAL[\s\S]*OPEN/);
  await near.keyboard.press('Escape');
  await near.evaluate(() => { const E = QuestEngine, t = E.today().quests.find(q => q.trial); E.completeQuest(t.id); });
  await near.click('#nav-train'); await near.click('#nav-camp'); await near.click('#btn-fuel');
  assert.ok(await near.locator('.lights').count());
  await near.keyboard.press('Escape');
  await near.click('#nav-train');
  await near.click('.ex [data-act="swap"] >> nth=1');
  await near.fill('#swap-name', 'My <odd> machine');
  await near.click('[data-act="pick-swap"]:not([data-v])');
  await near.locator('.help').nth(1).click(); await near.shot('custom');
  assert.match(await near.innerText('.guide'), /My <odd> machine[\s\S]*Custom swap/i);
  assert.equal(await near.locator('.slot li').count() > 3, true);
  assert.deepEqual(near.errors, []);
  await near.close();
  console.log('weekend rest save, fuel breakdown and custom guide OK');
}

module.exports = { chromium, open, clipped };

if (require.main === module) (async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [w, h] of [[375, 812], [960, 720], [1024, 768], [1150, 800], [1280, 720], [1366, 768], [1440, 900]]) await check(browser, w, h);
    await flow(browser);
  } finally { await browser.close(); }
})();
