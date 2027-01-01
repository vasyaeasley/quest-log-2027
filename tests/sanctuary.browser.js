// Run with Chrome and Playwright available. No requests leave this browser context.
process.env.TZ = 'America/Los_Angeles'; // dates below and Chrome's clock both use it
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: width === 402 ? 874 : 800 },
    deviceScaleFactor: width === 402 ? 3 : 2, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost') return route.abort();
    return route.fulfill({ path: path.join(__dirname, '..', url.pathname) });
  });
  await page.clock.setFixedTime(new Date(2027, 0, 4, 10, 15));
  await page.addInitScript(() => localStorage.setItem('quest2027_rpg_v2', JSON.stringify({
    v: 2, seasonWipeId: 'winter2027_jan4', lastDay: '2027-01-04', hero: { level: 5, gold: 5000 }, flags: { intro: true, armed: true }
  })));
  const bounds = async () => assert.deepEqual(await page.evaluate(() =>
    [...document.querySelectorAll('html,#main,.tab:not([hidden]),.camp-scroll,.scene,.scene-head,#compass,.shop,.sheet,.sheet .body,.ranks,.preview-stage')]
      .filter(el => el.clientWidth && (el.scrollWidth > el.clientWidth + 1 ||
        el.getBoundingClientRect().left < -1 || el.getBoundingClientRect().right > innerWidth + 1))
      .map(el => el.className || el.id)), []);
  await page.goto('http://localhost/index.html');
  await page.waitForSelector('#scene-slot canvas');
  await bounds();
  assert.match(await page.innerText('.compass-head'), /RUSN 002/);
  const geometry = await page.evaluate(() => {
    const rect = sel => document.querySelector(sel).getBoundingClientRect();
    const canvas = document.querySelector('#scene-slot canvas');
    const scale = rect('#scene-slot canvas').width * devicePixelRatio / canvas.width;
    return {
      clear: rect('.scene-head').bottom <= rect('#scene-slot canvas').top + .1,
      pixelated: getComputedStyle(canvas).imageRendering === 'pixelated' && Math.abs(scale - Math.round(scale)) < .001,
      gap: rect('#btn-save').top - rect('.compass-head').bottom,
      clipped: rect('.compass-head').bottom > rect('#compass').bottom || rect('#compass').bottom > rect('#main').bottom
    };
  });
  assert.ok(geometry.clear && geometry.pixelated);
  assert.ok(!geometry.clipped && geometry.gap >= 12, JSON.stringify(geometry));
  await page.click('[data-act=teleport]');
  assert.ok(await page.isDisabled('[data-act=floor][data-v="4"]'));
  await page.click('[data-act=floor][data-v="2"]');
  await page.click('#nav-stats');
  await bounds();
  await page.click('[data-act=ranks]');
  assert.equal(await page.locator('.ranks .silhouette').count(), 3);
  await page.click('[data-act=rank-toggle]');
  await page.waitForFunction(() => [...document.querySelectorAll('.ranks canvas')].every(c =>
    c.getContext('2d').getImageData(0, 0, 36, 36).data.some(v => v)));
  assert.equal(await page.evaluate(() => new Set([...document.querySelectorAll('.ranks canvas')].map(c =>
    c.getContext('2d').getImageData(0, 0, 36, 36).data.filter((_, i) => i % 4 === 3).join(','))).size), 5);
  await bounds();
  await page.click('[data-act=close]');
  await page.click('[data-act=category][data-v=PETS]');
  await page.click('#buy-cat');
  assert.equal(await page.innerText('#buy-cat'), 'REMOVE');
  await page.click('#nav-camp');
  const state = () => page.evaluate(() => localStorage.getItem(QuestEngine.KEY));
  const before = await state();
  await page.click('#btn-gear');
  await page.click('[data-act=sandbox][data-v=sanctuary]');
  await page.click('[data-act=floor][data-v="7"]');
  await page.click('[data-act=try-item][data-v=paper]');
  await bounds();
  const result = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 56;
    const items = ['tent', 'rug', 'paper', 'cat', 'tea', 'scope', 'butterflies', 'fireflies'];
    const draw = (opts, time = 0) => {
      Sprites.Diorama.preview(c, { level: 18, boss: 'hydra', hour: 12, items, ...opts }, time, false);
      return c.getContext('2d').getImageData(0, 0, 96, 56).data;
    };
    const floors = QDATA.FLOORS.map(f => draw({ floor: f.id }).join(','));
    const hours = [6, 12, 18, 23].map(hour => draw({ hour }).join(','));
    const boss = draw({}), empty = draw({ bossDead: true });
    const bare = draw({ items: [] }), bareEmpty = draw({ items: [], bossDead: true });
    const pixels = (a, b) => a.filter((v, i) => v !== b[i]).length;
    // Compare the overhead and hero pixel masks across all idle poses, without lamp glow.
    for (const time of [0, .5, 1, 1.5]) {
      const base = draw({ items: [] }, time), chimes = draw({ items: ['chimes'] }, time);
      const novice = draw({ level: 1, items: [] }, time);
      for (let i = 0; i < 96 * 14 * 4; i++) {
        if (base[i] !== novice[i] && base[i] !== chimes[i]) throw Error('Overhead covers hero');
      }
      for (const item of ['paper', 'chimes']) {
        const gear = [...items.filter(x => x !== 'paper'), item];
        const withBoss = draw({ items: gear }, time), withoutBoss = draw({ items: gear, bossDead: true }, time);
        if (pixels(withBoss, withoutBoss) !== pixels(base, draw({ items: [], bossDead: true }, time))) throw Error('Obscured silhouette');
      }
    }
    return [new Set(floors).size, new Set(hours).size, pixels(boss, empty), pixels(bare, bareEmpty)];
  });
  assert.deepEqual(result.slice(0, 2), [7, 4]);
  assert.ok(result[2] > 100 && result[2] === result[3], JSON.stringify(result));
  assert.equal(await state(), before);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`${width}px: sanctuary, ranks, sandbox and compass OK`, geometry);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [402, 960, 1280, 1440]) await check(browser, width);
  } finally { await browser.close(); }
})();
