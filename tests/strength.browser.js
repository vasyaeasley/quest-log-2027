// Optional browser regression check with an existing Playwright + Chrome installation.
process.env.TZ = 'America/Los_Angeles'; // dates below and Chrome's clock both use it
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 850 }, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost') return route.abort();
    return route.fulfill({ path: path.join(__dirname, '..', url.pathname) });
  });
  await page.clock.setFixedTime(new Date(2027, 0, 6, 12));
  await page.addInitScript(() => {
    const lift = (name, lb) => ({ name, sets: [{ lb, reps: 8 }] });
    localStorage.setItem('quest2027_rpg_v2', JSON.stringify({
      v: 2, seasonWipeId: 'winter2027_jan4', flags: { intro: true, armed: true }, lastDay: '2027-01-06',
      workoutLog: [0, 1].map(i => ({ k: 'W1-P', d: `2027-01-0${4 + i}`, lifts: [
        lift('Incline DB Press', 15 + 3 * i), lift('Pec Deck', 90 + 18 * i),
        lift('VeryLongCustomMachineName'.repeat(2), 40 + i)
      ] }))
    }));
  });
  const bounds = async () => assert.deepEqual(await page.evaluate(() =>
    [...document.querySelectorAll('html, #main, .tab:not([hidden]), .ex, .legend, .legend button, .lift-score, .sheet, .sheet .body')]
      .filter(el => el.clientWidth && (el.scrollWidth > el.clientWidth + 1 ||
        el.getBoundingClientRect().left < -1 || el.getBoundingClientRect().right > innerWidth + 1))
      .map(el => el.className || el.id)), []);
  await page.goto('http://localhost/index.html');
  await page.click('#nav-train');
  for (let i = 0; i < 4; i++) {
    await page.click(`[data-act="split"][data-v="${i}"]`);
    const buttons = page.locator('.ex .primary');
    assert.equal(await buttons.count(), await page.locator('.ex').count());
    assert.ok(await buttons.evaluateAll(all => all.every(b => b.offsetHeight >= 44)));
    await buttons.first().click();
    await bounds();
  }
  await page.click('[data-act="split"][data-v="0"]');
  await page.click('.primary[data-e="incline"]');
  const weight = page.locator('[data-in="actual"][data-f="lb"]').first();
  assert.equal(await weight.getAttribute('placeholder'), '18');
  await weight.fill('23');
  await page.locator('[data-in="actual"][data-f="reps"]').first().fill('8');
  assert.match(await page.innerText('.lift-best'), /NEW BEST! \+5 lb/);
  await page.click('[data-act="swap"][data-e="incline"]');
  await page.click('[data-act="pick-swap"][data-v="Hammer Strength Incline Press"]');
  assert.equal(await weight.getAttribute('placeholder'), 'lb');
  assert.equal(await weight.inputValue(), '');
  assert.match(await page.innerText('.ex:has(.lift-best)'), /total bar\/plate/);
  await page.click('[data-act="machine"]');
  await bounds();
  await page.fill('#machine-name', 'Leg Press');
  await page.fill('#machine-lb', '120');
  await page.fill('#machine-reps', '10');
  await page.click('[data-act="save-machine"]');
  await page.click('#nav-stats');
  assert.match(await page.innerText('#strength'), /Leg Press/);
  await page.click('#strength [data-v="P"]');
  await bounds();
  const lines = await page.locator('.strength-plot polyline').evaluateAll(all =>
    all.map(line => [...line.points].map(p => p.y)));
  assert.equal(lines.length, 3);
  assert.deepEqual(lines[0], lines[1]);
  assert.ok(lines[0][1] < lines[0][0]);
  assert.ok(await page.locator('.legend button').evaluateAll(buttons =>
    buttons.every(b => parseFloat(getComputedStyle(b).fontSize) >= 12) &&
    new Set(buttons.map(b => Math.round(b.getBoundingClientRect().top))).size > 1));
  await page.locator('.strength-plot g').first().click();
  assert.match(await page.innerText('#strength-readout'), /15 lb × 8/);
  await page.locator('.legend button').nth(2).click();
  assert.equal(await page.locator('.strength-plot polyline').count(), 1);
  assert.match(await page.innerText('#strength'), /90 → 108 lb/);
  await page.locator('.lift-score').first().click();
  assert.equal(await page.innerText('#strength [data-f="mode"].on'), 'LBS');
  await page.click('#strength [data-v="max"]');
  await bounds();
  await page.click('.legend button');
  assert.equal(await page.innerText('#strength [data-f="mode"].on'), '% GAIN');
  await page.click('#strength [data-v="H"]');
  assert.match(await page.innerText('#strength'), /Leg Press/);
  assert.equal(await page.locator('.strength-plot g').count(), 1);
  await bounds();
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`${width}px: TRAIN and STATS passed`);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [402, 960, 1280]) await check(browser, width);
  } finally { await browser.close(); }
})();
