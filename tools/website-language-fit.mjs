// Run from the repository root with Chrome installed. No live submissions or user data.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { languages } from '../website/language.js';
import { pages } from './website-markdown.mjs';
import { build } from './build-docs.mjs';

const dir = '_site/preview';
cpSync('website', dir, { recursive: true });
const articles = build(process.argv[2], dir);
const paths = [...pages('website'), 'docs.html', ...articles.map((a) => 'docs/' + a.slug + '.html')];
// Optional comma-separated codes let a review batch check newly completed
// catalogs while the default still checks every picker language.
const selected = process.argv[3] ? [...new Set(process.argv[3].split(','))] : Object.keys(languages);
for (const code of selected) assert.ok(Object.hasOwn(languages, code), 'Unknown picker language: ' + code);
const origin = 'https://roboviolence.com';
const browser = await chromium.launch({ channel: 'chrome' });
const failures = [];
try {
  const page = await browser.newPage({ locale: 'pl-PL' });
  page.on('pageerror', (error) => failures.push(error.message));
  let stretch = false;
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) {
      const path = dir + url.pathname;
      if (stretch && path.endsWith('.json')) {
        const keys = Object.keys(JSON.parse(readFileSync(path, 'utf8')));
        const expand = (s) => '[' + s.replace(/\{\w+\}|[a-z]+/gi, (word) =>
          word.startsWith('{') ? word : word + 'ä'.repeat(Math.round(word.length * 0.4))) + ']';
        return route.fulfill({ json: Object.fromEntries(keys.map((k) => [k, expand(k)])) });
      }
      return route.fulfill({ path });
    }
    if (['cdn.tailwindcss.com', 'cdn.jsdelivr.net', 'img.shields.io'].includes(url.hostname)) return route.continue();
    if (url.hostname === 'submit.roboviolence.com') {
      const json = url.pathname === '/api/me' ? { signed_in: true, id: '0', username: 'Test' } : { version: 'test', confirmations: [] };
      return route.fulfill({ json, headers: { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' } });
    }
    return route.abort();
  });
  const pick = async (label) => {
    await page.locator('.site-language summary').click();
    await page.getByRole('button', { name: label, exact: true }).click();
  };
  const capture = async (path) => {
    const viewport = page.viewportSize();
    const style = await page.addStyleTag({ content: '.site-header { position: static !important }' });
    try {
      // Capture one surface: Chrome's fullPage tiling can repeat the initial
      // viewport instead of showing the lower sections of these pages.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      // Long reference tables exceed Chrome's surface limit. Save consecutive
      // parts rather than cropping the guide or relying on tiled capture.
      for (let top = 0, part = 1; top < height; top += 8192, part++) {
        await page.setViewportSize({ width: viewport.width, height: Math.min(8192, height - top) });
        await page.evaluate((y) => window.scrollTo(0, y), top);
        await page.screenshot({ path: part === 1 ? path : path.replace(/\.png$/, '-' + part + '.png'), fullPage: false });
      }
    } finally {
      await style.evaluate((el) => el.remove());
      await page.setViewportSize(viewport);
    }
  };
  const wait = (code) => page.waitForSelector('html[lang="' + code + '"] .site-language button', { state: 'attached', timeout: 5000 });
  for (const path of paths) {
    await page.goto(origin + '/' + path);
    await wait('pl');
    if (path === 'submit-map.html') {
      await page.fill('input[name=title]', 'Play now');
      await page.check('[name=third_party][value=yes]');
      await page.fill('[name=asset_name_0]', 'Download');
    }
    if (path === 'index.html') {
      await pick('English');
      await page.reload();
      await wait('en');
      await pick('Automatic');
      await wait('pl');
      assert.equal(await page.locator('[data-label]').first().textContent(), 'Zagraj teraz');
    }
    await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' });
    for (const code of [...selected, 'qps']) {
      stretch = code === 'qps';
      const lang = stretch ? 'pl' : code;
      await pick(languages[lang]);
      await wait(lang);
      await page.waitForFunction((pseudo) => document.querySelector('.nav-cta').textContent.startsWith('[') === pseudo, stretch);
      assert.equal(await page.locator('.site-header').evaluate((el) => getComputedStyle(el).position), 'sticky', 'Tailwind did not load');
      if (path === 'submit-map.html') {
        assert.equal(await page.inputValue('input[name=title]'), 'Play now');
        assert.equal(await page.inputValue('[name=asset_name_0]'), 'Download');
      }
      const file = path.split('/').pop().replace('.html', '');
      for (const width of [360, 768, 1024, 1366]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(async () => {
          await document.fonts.ready;
          return [...document.querySelectorAll('html, nav, .menu, .nav-link, .btn-primary, .btn-secondary, h1, h2, h3, .card, .plate')]
            .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
            .map((el) => el.className || el.localName);
        });
        if (overflow.length) failures.push([file, code, width, ...overflow].join(' '));
        if (width === 1366 || width === 360) {
          const folder = '_site/translations/' + code + '/' + width;
          mkdirSync(folder, { recursive: true });
          await capture(folder + '/' + file + '.png');
        }
      }
    }
    console.log(path, 'checked');
    stretch = false;
    await pick(languages.pl);
    await page.waitForFunction(() => !document.querySelector('.nav-cta').textContent.startsWith('['));
  }
  // A fresh visitor with blocked storage can still switch, even after a failed catalog request.
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
  });
  await page.route('**/languages/pl.json', (route) => route.abort(), { times: 1 });
  await page.goto(origin + '/about.html');
  await wait('en');
  await pick(languages.pl);
  await wait('pl');
  await page.locator('.site-language summary').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.site-language').getAttribute('open'), null);
  assert.deepEqual(failures, []);
  writeFileSync('_site/translations/fit-result.json', JSON.stringify({
    completedAt: new Date().toISOString(), languages: selected,
    pages: paths, widths: [360, 768, 1024, 1366],
  }, null, 2) + '\n');
} finally {
  await browser.close();
}
