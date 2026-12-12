// Captures Pixida screens for the video: full-page 2x textures + element boxes (layout.json).
// Needs Pixida running on :8000 and the demo account in ../.capture-account.json.
// PHONE=1 captures the app's phone layout (390 CSS px wide, rendered 1080 px wide) for the 9:16 phone cut.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const PHONE = !!process.env.PHONE;
const OUT = path.join(root, PHONE ? 'public/textures/phone' : 'public/textures');
const BASE = 'http://localhost:8000';
const account = JSON.parse(fs.readFileSync(path.join(root, '.capture-account.json'), 'utf8'));
const CHROME = path.join(root, 'node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--hide-scrollbars'] });
const page = await browser.newPage();
const VIEW = PHONE ? { width: 390, height: 844, deviceScaleFactor: 1080 / 390, isMobile: true } : { width: 1920, height: 1080, deviceScaleFactor: 2 };
await page.setViewport(VIEW);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const layout = {};

async function settle(ms = 900) {
  await page.evaluate(() => document.fonts.ready);
  await wait(ms);
}
async function boxes(name, map) {
  layout[name] = await page.evaluate((map) => {
    const out = { pageH: document.documentElement.scrollHeight };
    for (const [key, sel] of Object.entries(map)) {
      const els = [...document.querySelectorAll(sel)];
      const r = els.map((e) => { const b = e.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; });
      out[key] = r.length === 1 ? r[0] : r;
    }
    return out;
  }, map);
}
async function shot(name, fullPage = PHONE) {
  // phone: the floating chat / AI / translate buttons would sit on top of the content in a tall shot
  if (PHONE) await page.addStyleTag({ content: '.Chat-div, .Assistant-div, .translate-menu { display: none !important; }' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(400);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  console.log('captured', name);
}
// 0. Sign-up intro, logged out: the open suitcase packs one item per filled field. Never submitted, so no account is made.
await page.goto(BASE, { waitUntil: 'networkidle0' });
await settle(1500);
const authMap = { suitcase: '.og_page .suitcase', form: '.auth_form', fields: '.auth_field input', submit: '.Submit-btn', toggle: '.SignUp-btn' };
await boxes('login', authMap);
await shot('login');
await page.click('.SignUp-btn');
await settle(1200);
await boxes('signup', authMap);
await shot('signup-0');
const SIGNUP = ['elena@example.com', 'Elena', 'demo-only-pass', 'demo-only-pass'];
for (let i = 0; i < SIGNUP.length; i++) {
  const inputs = await page.$$('.auth_field input');
  await inputs[i].type(SIGNUP[i], { delay: 0 });
  await page.evaluate(() => document.activeElement?.blur());
  await settle(1300);
  await shot(`signup-${i + 1}`);
}

// Log in with the demo account
await page.goto(BASE, { waitUntil: 'networkidle0' });
await page.evaluate(async (a) => {
  const r = await fetch('/api/users/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: a.email, password: a.password }) });
  if (!r.ok) throw new Error('login failed ' + r.status);
}, account);

// 1. Home, empty search
await page.goto(`${BASE}/home`, { waitUntil: 'networkidle0' });
await settle(1500);
const homeMap = { from: '.search_form input[placeholder="City or airport"]', search: '.search_form button[type="submit"]', suitcase: '.search_div .suitcase', form: '.search_form', hero: '.hero_title', example: '.example' };
await boxes('home', homeMap);
await shot('home');

// 2. Fill Athens -> Amsterdam
async function pick(index, text, option) {
  const inputs = await page.$$('.search_form input[placeholder="City or airport"]');
  await inputs[index].click();
  await inputs[index].type(text, { delay: 40 });
  await page.waitForSelector('.suggestions li', { timeout: 15000 });
  await wait(600);
  const ok = await page.evaluate((option) => {
    const el = [...document.querySelectorAll('.suggestions li')].find((e) => e.querySelector('.suggestion-code')?.textContent === option);
    el?.click();
    return !!el;
  }, option);
  if (!ok) throw new Error('no option ' + option);
  await wait(500);
}
await pick(0, 'Athens', 'ATH');
await pick(1, 'Amsterdam', 'AMS');
async function setDate(label, value) {
  await page.evaluate((label, value) => {
    const input = document.querySelector(`input[aria-label="${label}"], input[type="date"][name="${label.toLowerCase()}"]`) || [...document.querySelectorAll('input[type="date"]')][label === 'Depart' ? 0 : 1];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, label, value);
}
await setDate('Depart', '2026-12-17');
await setDate('Return', '2026-12-21');
await page.evaluate(() => document.activeElement?.blur());
await page.keyboard.press('Escape');
await settle(1500);
await boxes('homeFilled', homeMap);
await shot('home-filled');

// 3. Search -> flights
await page.click('.search_form button[type="submit"]');
await page.waitForSelector('.flight-card', { timeout: 60000 });
await settle(6000);
await boxes('flights', { cards: '.flight-card', summary: '.trip_summary', tabs: '.view_tabs' });
await shot('flights', true);

// 4. Destination tab
await page.click('#tab-destination');
await settle(6000);
await boxes('destination', { weather: '.weather-panel', events: '.events-panel', sights: '.sites-panel', summary: '.trip_summary' });
await shot('destination', true);

// 5. Calendar and Reviews through the navbar (keeps the search)
async function nav(text) {
  await page.evaluate((text) => [...document.querySelectorAll('.navbar button')].find((a) => a.textContent.includes(text)).click(), text);
  await settle(3500);
}
await nav('Calendar');
await boxes('calendar', { calendar: '.calendar', upcoming: '.upcoming', dates: '.dates > *' });
await shot('calendar');
await nav('Reviews');
// Re-runnable: drop Elena's earlier Amsterdam review so the dialog can post it again
await page.evaluate(async () => {
  const list = await (await fetch('/api/reviews?country=' + encodeURIComponent('Netherlands (Kingdom of the)') + '&city=Amsterdam')).json();
  for (const r of list.filter((r) => r.username === 'Elena')) await fetch('/api/reviews/' + r._id, { method: 'DELETE' });
});
// Only the demo accounts' reviews: other users' names and texts stay out of the video
const DEMO = ['Elena', 'Marco', 'Sofia'];
const keepDemo = () => page.evaluate((demo) => document.querySelectorAll('.review').forEach((r) => {
  const who = r.querySelector('.review-bottom')?.textContent || '';
  // also leave out leftovers that aren't part of this video (v1's Abu Dhabi, an older "Netherlands (the)" one)
  if (!demo.some((n) => who.startsWith(n)) || /Abu Dhabi|Netherlands \(the\)/.test(r.textContent)) r.remove();
}), DEMO);
// Filter: country, then city (react-select)
async function select(nth, text, optionText) {
  const inputs = await page.$$('.reviews .place_picker input');
  await inputs[nth].click();
  await inputs[nth].type(text, { delay: 40 });
  await page.waitForFunction((t) => [...document.querySelectorAll('.rs__option')].some((o) => o.textContent === t), { timeout: 15000 }, optionText);
  await page.evaluate((t) => [...document.querySelectorAll('.rs__option')].find((o) => o.textContent === t).click(), optionText);
  await settle(1500);
}
await select(0, 'Netherlands', 'Netherlands (Kingdom of the)');
await select(1, 'Amsterdam', 'Amsterdam');
await keepDemo();
await settle(800);
await boxes('reviewsBefore', { panel: '.reviews', picker: '.reviews .place_picker', write: '.write_review', items: '.review' });
await shot('reviews-before');

// Write a review: the dialog opens with the filtered place already chosen
await page.click('.write_review');
await settle(1200);
await shot('review-dialog-empty', false);
await page.type('.review_dialog textarea', 'Cycled everywhere, ate stroopwafels daily. Do the canal cruise at night during the Light Festival!', { delay: 0 });
await page.evaluate(() => document.activeElement?.blur());
await settle(600);
const stars = () => page.evaluate(() => {
  const wrap = document.querySelector('.review_dialog textarea').previousElementSibling;
  return [...wrap.querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().width > 0).map((s) => { const b = s.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
});
layout.dialog = { pageH: VIEW.height, ...(await page.evaluate(() => {
  const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
  return { dialog: r('.review_dialog'), picker: r('.review_dialog .place_picker'), text: r('.review_dialog textarea'), submit: r('.review_submit') };
})), stars: (await stars()).slice(0, 5) };
const s5 = layout.dialog.stars[4];
// The rating widget picks its value from pointer moves, so glide across the stars before clicking
await page.mouse.move(s5.x - 120, s5.y + s5.h / 2);
await page.mouse.move(s5.x + s5.w * 0.8, s5.y + s5.h / 2, { steps: 12 });
await page.mouse.down();
await page.mouse.up();
await page.mouse.move(5, 5);
await settle(800);
await shot('review-dialog-5', false);

// Post it: the new review lands on top of the filtered list
await page.click('.review_submit');
await page.waitForFunction(() => !document.querySelector('.review_dialog[open]'), { timeout: 10000 });
await settle(2500);
await keepDemo();
await settle(600);
await boxes('reviews', { panel: '.reviews', picker: '.reviews .place_picker', items: '.review', deletes: '.review-bottom button' });
await shot('reviews');

// The same list with the filter cleared (demo reviews only)
await page.click('.reviews .place_picker .rs__clear-indicator');
await settle(2500);
await keepDemo();
await settle(600);
await boxes('reviewsAll', { panel: '.reviews', picker: '.reviews .place_picker', items: '.review' });
await shot('reviews-all');

fs.writeFileSync(path.join(root, PHONE ? 'src/layout-phone.json' : 'src/layout.json'), JSON.stringify(layout, null, 1));
await browser.close();
