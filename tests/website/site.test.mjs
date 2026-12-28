// Website download logic and shared page chrome (website/, ADR 0029, 0035, 0001). Run: node --test tests/website/site.test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { pages as htmlPages, toMarkdown } from '../../tools/website-markdown.mjs';
import { BUTTONS, DISCORD_INVITE, DOWNLOADS, PLATFORMS, RELEASES_PAGE, detectOS, downloadOffer, downloadOffers, mailAddress, movedSection, newestRelease, pickAsset } from '../../website/site.js';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const pages = htmlPages(new URL('website/', root));

// The asset names the release job publishes: the dist/ files of `gh release create` in the game repository's
// build.yml (ADR 0001). RV2_BUILD_YML names a local copy instead, for offline runs.
const BUILD_YML = 'https://raw.githubusercontent.com/Hub-Tansky/RoboViolence2/main/.github/workflows/build.yml';
const releaseJob = process.env.RV2_BUILD_YML
  ? readFileSync(process.env.RV2_BUILD_YML, 'utf8')
  : await fetch(BUILD_YML).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${BUILD_YML}: HTTP ${r.status}`))));
const assetNames = [...releaseJob.matchAll(/dist\/(roboviolence2-[\w.${}-]+)/g)]
  .map((m) => m[1].replace('${GITHUB_REF_NAME}', 'v0.0.2'))
  .filter((name, i, all) => all.indexOf(name) === i);

const release = {
  tag_name: 'v0.0.2',
  draft: false,
  prerelease: true,
  assets: assetNames.map((name) => ({ name, size: 1048576, browser_download_url: `https://example.invalid/${name}` })),
};

test('the release job publishes exactly one installer per OS', () => {
  assert.ok(assetNames.length >= 4, `asset names from the game's build.yml: ${assetNames}`);
  for (const [os, { suffix }] of Object.entries(PLATFORMS)) {
    assert.equal(assetNames.filter((n) => n.endsWith(suffix)).length, 1, `${os}: ${suffix} in ${assetNames}`);
  }
  assert.equal(pickAsset(release, 'windows').name, 'roboviolence2-win-x64-msvc-setup.exe');
  assert.equal(pickAsset(release, 'macos').name, 'roboviolence2-macos-arm64.dmg');
  assert.equal(pickAsset(release, 'deb').name, 'roboviolence2-linux-x64.deb');
  assert.equal(pickAsset(release, 'tarGz').name, 'roboviolence2-linux-x64.tar.gz');
  for (const files of Object.values(BUTTONS)) for (const file of files) assert.ok(PLATFORMS[file], file);
});

test('detectOS maps desktop browsers and leaves phones to the list', () => {
  assert.equal(detectOS('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0'), 'windows');
  assert.equal(detectOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15'), 'macos');
  assert.equal(detectOS('Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Firefox/131.0'), 'linux');
  assert.equal(detectOS('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0', 'Linux'), 'linux');
  assert.equal(detectOS('Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:131.0) Firefox/131.0'), 'linux');
  assert.equal(detectOS('Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/130.0 Mobile'), null);
  assert.equal(detectOS('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'), null);
});

test('Linux gets two buttons: the .deb first, then the tar.gz', () => {
  assert.deepEqual(
    downloadOffers(release, 'linux').map(({ label, href }) => [label, href]),
    [
      ['Play now (.deb)', 'https://example.invalid/roboviolence2-linux-x64.deb'],
      ['Play now (.tar.gz)', 'https://example.invalid/roboviolence2-linux-x64.tar.gz'],
    ],
  );
  assert.equal(downloadOffers(release, 'windows').length, 1);
  assert.equal(downloadOffers(null, 'linux')[1].href, RELEASES_PAGE);
});

test('only the homepage has OS-specific download buttons, with a link for every offer', () => {
  const most = Math.max(...Object.values(BUTTONS).map((files) => files.length));
  for (const page of pages) {
    const buttons = read(`website/${page}`).match(/<a [^>]*data-download[^>]*>/g) ?? [];
    assert.equal(buttons.length, page === 'index.html' ? most : 0, page);
  }
});

test('newestRelease takes the first non-draft release, pre-releases included', () => {
  const draft = { ...release, tag_name: 'v0.0.3', draft: true };
  assert.equal(newestRelease([draft, release]).tag_name, 'v0.0.2');
  assert.equal(newestRelease([]), null);
});

test('downloadOffer: installer, releases page fallback, or the install guide list', () => {
  assert.deepEqual(downloadOffer(release, 'macos'), {
    label: 'Play now',
    href: 'https://example.invalid/roboviolence2-macos-arm64.dmg',
    note: 'v0.0.2 alpha, roboviolence2-macos-arm64.dmg, 1.0 MB. Apple Silicon (M1 or newer)',
  });
  assert.equal(downloadOffer(release, 'windows').note, 'v0.0.2 alpha, roboviolence2-win-x64-msvc-setup.exe, 1.0 MB');
  // No answer from the API (offline, rate limit) or no matching asset
  assert.equal(downloadOffer(null, 'tarGz').href, RELEASES_PAGE);
  assert.equal(downloadOffer({ ...release, assets: [] }, 'windows').href, RELEASES_PAGE);
  assert.deepEqual(downloadOffers(release, null).map((o) => o.href), [DOWNLOADS]);
});

// The source archive and the macOS server zip are left out: the guide is for players, and the server zip is
// covered by the Host game server docs page.
test('the install guide names the files the release job publishes', () => {
  const install = read('website/install.html');
  const playerFiles = assetNames.filter((n) => !n.endsWith('-source.tar.gz') && n !== 'roboviolence2-macos-arm64.zip');
  for (const name of playerFiles) assert.ok(install.includes(name), name);
});

test('old links to the install section of the landing page go to the install guide', () => {
  assert.equal(movedSection('#install'), 'install.html');
  assert.equal(movedSection('#features'), null);
  assert.equal(movedSection(''), null);
});

test('no page recommends the original BaboViolent 2 data or calls the art placeholder (game ADR ROBO-278)', () => {
  for (const file of [...pages, ...pages.map((page) => page.replace(/\.html$/, '.md')), 'llms.txt']) {
    const text = read(`website/${file}`).replace(/placeholder="[^"]*"/g, '');
    for (const old of [/Download and play/i, /placeholder art/i, /plays best with the original/i, /original game data/i, /BaboViolent2-master/i])
      assert.doesNotMatch(text, old, file);
  }
});

test('pages without download controls or a download list never call the API', async () => {
  let fetched = 0;
  globalThis.document = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
  globalThis.location = { hash: '' };
  globalThis.fetch = async () => fetched++;
  try {
    await import('../../website/site.js?page=about');
    await new Promise((resolve) => setTimeout(resolve, 0));
  } finally {
    delete globalThis.document;
    delete globalThis.location;
    delete globalThis.fetch;
  }
  assert.equal(fetched, 0);
});

test('the install page populates its download list without a Play now button', async () => {
  let items;
  const list = { replaceChildren: (...children) => { items = children; } };
  const tag = { hidden: true };
  globalThis.document = {
    getElementById: (id) => ({ 'download-list': list, 'release-tag': tag })[id] ?? null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ append() {} }),
  };
  globalThis.location = { hash: '' };
  globalThis.fetch = async () => ({ ok: true, json: async () => [release] });
  try {
    await import('../../website/site.js?page=install');
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(items.length, release.assets.length);
    assert.equal(tag.textContent, 'v0.0.2 (alpha)');
    assert.equal(tag.hidden, false);
  } finally {
    delete globalThis.document;
    delete globalThis.location;
    delete globalThis.fetch;
  }
});

test('the homepage loads the YouTube player only on play and keeps a direct link', async () => {
  const { parseHTML } = await import('linkedom');
  const html = read('website/index.html');
  const { document } = parseHTML(html);
  const section = document.getElementById('gameplay');
  const video = 'https://youtu.be/xFF0FHKRV0w';
  const caption = (section) => section.querySelector('.arena-caption').textContent.trim().replace(/\s+/g, ' ');
  assert.equal(caption(section), 'Gameplay YouTube');
  const thumbnail = section.querySelector('img').getAttribute('src');
  assert.equal(document.querySelector('link[rel="preload"][as="image"]').getAttribute('href'), thumbnail);
  assert.ok(existsSync(new URL('website/' + thumbnail, root)));
  assert.equal(section.querySelector('a').href, video);
  assert.ok(toMarkdown(html).includes(video));
  assert.equal(document.querySelector('iframe, [src*="youtube"], [src*="ytimg"]'), null);
  // Exercise just the homepage preview, without the download or language controls.
  globalThis.document = parseHTML('<html><body>' + section.outerHTML + '</body></html>').document;
  globalThis.location = { hash: '' };
  try {
    await import('../../website/site.js?page=gameplay');
    const preview = globalThis.document.getElementById('gameplay');
    const button = preview.querySelector('button');
    assert.equal(button.hidden, false);
    assert.equal(preview.querySelector('iframe'), null);
    button.click();
    const frame = preview.querySelector('iframe');
    assert.equal(frame.src, 'https://www.youtube-nocookie.com/embed/xFF0FHKRV0w?autoplay=1&playsinline=1');
    assert.equal(caption(preview), 'Gameplay YouTube');
    assert.equal(preview.querySelector('a').href, video);
    assert.equal(preview.querySelector('button, img'), null);
    assert.ok(read('website/privacy.html').includes('YouTube (Google)'));
  } finally {
    delete globalThis.document;
    delete globalThis.location;
  }
});

test('every page has the same menu and footer', () => {
  const chrome = (page) => {
    const html = read(`website/${page}`);
    const part = (tag) => html.slice(html.indexOf(`<${tag} `), html.indexOf(`</${tag}>`));
    return (part('header') + part('footer')).replace(' aria-current="page"', '');
  };
  assert.ok(chrome('index.html').includes('<nav '), 'index.html has the menu');
  for (const page of pages) assert.equal(chrome(page), chrome('index.html'), page);
});

test('every Discord link opens in a new tab', () => {
  for (const page of pages) {
    const links = read(`website/${page}`).match(/<a [^>]*data-discord[^>]*>/g) ?? [];
    assert.ok(links.length > 0, page);
    for (const link of links) assert.ok(link.includes('target="_blank" rel="noopener"'), `${page}: ${link}`);
  }
});

test('the menu is Download, Find other players on Discord, Docs, About', () => {
  const menu = read('website/index.html').match(/<div class="menu"[\s\S]*?<\/div>/)[0];
  assert.deepEqual([...menu.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map((m) => m[1]), ['Download', 'Find other players on Discord', 'Docs', 'About']);
});

test('the privacy contact is assembled in the browser, never written in the page', () => {
  const privacy = read('website/privacy.html');
  const link = privacy.match(/<a data-mail data-user="([^"]+)" data-domain="([^"]+)"/);
  assert.ok(link, 'privacy.html has a data-mail link');
  const address = mailAddress(link[1], link[2]);
  assert.match(address, /^[^@\s]+@[^@\s]+\.[a-z]+$/);
  for (const page of pages) {
    assert.ok(!read(`website/${page}`).includes(address), `${page} holds the address in clear`);
    assert.ok(read(`website/${page}`).includes('href="privacy.html">Privacy policy</a>'), `${page} links the policy`);
  }
  for (const file of ['llms.txt', ...pages.map((p) => p.replace('.html', '.md'))]) {
    assert.ok(!read(`website/${file}`).includes(address), `${file} holds the address in clear`);
  }
  assert.equal(mailAddress('', 'example.org'), null);
});

test('every page loads the Tailwind CDN and the shared theme, and has its own canonical address', () => {
  assert.ok(!existsSync(new URL('website/style.css', root)), 'no stylesheet files: styles come from Tailwind');
  for (const page of pages) {
    const html = read(`website/${page}`);
    // Pinned: theme.js is written for the Tailwind 3 Play CDN (ADR 0035)
    const cdn = html.indexOf('<script src="https://cdn.tailwindcss.com/3.4.17"></script>');
    assert.ok(cdn > 0 && html.indexOf('<script src="theme.js"></script>') > cdn, `${page}: theme.js right after the CDN`);
    const canonical = page === 'index.html' ? 'https://roboviolence.com/' : `https://roboviolence.com/${page}`;
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`), `${page}: canonical`);
    assert.ok(html.includes(`<meta property="og:url" content="${canonical}">`), `${page}: og:url`);
    assert.ok(html.includes('<meta property="og:image" content="https://roboviolence.com/img/og.png">'), `${page}: og:image`);
  }
  assert.ok(existsSync(new URL('website/img/og.png', root)));
});

test('the sitemap lists every page and robots.txt points at it', () => {
  const sitemap = read('website/sitemap.xml');
  const listed = [...sitemap.matchAll(/<loc>https:\/\/roboviolence\.com\/([^<]*)<\/loc>/g)].map((m) => m[1] || 'index.html');
  assert.deepEqual(listed.toSorted(), pages.toSorted());
  assert.match(read('website/robots.txt'), /^Sitemap: https:\/\/roboviolence\.com\/sitemap\.xml$/m);
});

test('every robots.txt group declares the content signals and a rule', () => {
  const groups = read('website/robots.txt')
    .split(/\n\s*\n/)
    .map((g) => g.split('\n').filter((l) => !l.startsWith('#')))
    .filter((g) => g.some((l) => l.startsWith('User-agent:')));
  assert.ok(groups.length >= 2);
  for (const g of groups) {
    assert.ok(g.includes('Content-Signal: search=yes, ai-input=yes, ai-train=yes'), g[0]);
    assert.ok(g.some((l) => /^(Allow|Disallow): \//.test(l)), g[0]);
  }
});

test('every page has a current Markdown copy, linked from the page and from llms.txt', () => {
  const llms = read('website/llms.txt');
  for (const page of pages) {
    const md = page.replace('.html', '.md');
    assert.equal(read(`website/${md}`), toMarkdown(read(`website/${page}`)), `${md} is stale: run node tools/website-markdown.mjs`);
    assert.ok(read(`website/${page}`).includes(`<link rel="alternate" type="text/markdown" href="${md}">`), page);
    assert.ok(llms.includes(`(https://roboviolence.com/${md})`), `llms.txt links ${md}`);
  }
  assert.ok(llms.includes(`(${DISCORD_INVITE})`), 'llms.txt has the current Discord invite');
});

test('toMarkdown maps the pages\' HTML: own pages to .md, other sites unchanged', () => {
  const html = `<main>
  <div aria-hidden="true">decoration</div><section hidden>hook</section>
  <h2>Steps <span>now</span></h2>
  <p>Read <a href="install.html#data">the guide</a>, <a href="./">home</a>, <a href="https://www.gnu.org/licenses/gpl-3.0.html">GPL</a>,
    <a href="#top">top</a>, <a data-discord href="#">Discord</a>, <a>no link</a> and <strong>run</strong> <code>a &amp;&amp; b</code>.</p>
  <ol><li><span aria-hidden="true">1</span><div><h3>Get</h3><p>The file.</p></div></li></ol>
  <pre><code>tar -xzf x.tar.gz
cd x</code></pre>
  <a class="btn" href="server.html">Server</a>
</main>`;
  assert.equal(toMarkdown(html), [
    '## Steps now',
    'Read [the guide](https://roboviolence.com/install.md#data), [home](https://roboviolence.com/index.md), ' +
      '[GPL](https://www.gnu.org/licenses/gpl-3.0.html), [top](#top), ' + `[Discord](${DISCORD_INVITE}), no link and **run** \`a && b\`.`,
    '1. **Get** The file.',
    '```\ntar -xzf x.tar.gz\ncd x\n```',
    '[Server](https://roboviolence.com/server.md)',
  ].join('\n\n') + '\n');
});

test('the landing page describes the game as schema.org VideoGame data', () => {
  const json = read('website/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(json, 'index.html has JSON-LD');
  const data = JSON.parse(json[1]);
  assert.equal(data['@type'], 'VideoGame');
  assert.equal(data.offers.price, '0');
  assert.equal(data.url, 'https://roboviolence.com/');
  assert.ok(data.sameAs.includes(DISCORD_INVITE), 'JSON-LD has the current Discord invite');
});

test('the map form checks the file before upload with the service\'s limits', async () => {
  const { MAX_MAP_BYTES: serviceMap } = await import('../../worker/src/bvm.js');
  const { LIMITS } = await import('../../worker/src/submit.js');
  const { MAX_ASSETS, MAX_EVIDENCE_BYTES, MAX_MAP_BYTES, evidenceFileProblem, mapFileProblem } = await import('../../website/submit-map.js');
  assert.equal(MAX_MAP_BYTES, serviceMap);
  assert.equal(MAX_EVIDENCE_BYTES, LIMITS.evidenceBytes);
  assert.equal(MAX_ASSETS, LIMITS.assets);
  assert.equal(mapFileProblem({ name: 'CTF-Rock.bvm', size: 2409 }), '');
  assert.match(mapFileProblem({ name: 'CTF-Rock.zip', size: 2409 }), /\.bvm/);
  assert.match(mapFileProblem({ name: 'big.bvm', size: MAX_MAP_BYTES + 1 }), /256 kB/);
  assert.match(mapFileProblem(undefined), /Choose/);
  assert.equal(evidenceFileProblem({ name: 'permission.PDF', size: 1000 }), '');
  assert.match(evidenceFileProblem({ name: 'proof.exe', size: 1000 }), /PDF, PNG/);
});

test('the map form sends the fields the submission service reads', async () => {
  const { ASSET_FIELDS, FORM_FIELDS } = await import('../../worker/src/submit.js');
  const page = read('website/submit-map.html');
  const html = page.slice(page.indexOf('<form id="submit-form"'), page.indexOf('</form>'));
  const sent = [...html.matchAll(/\sname="([\w-]+)"/g)].map((m) => m[1]).concat('cf-turnstile-response'); // the widget adds the last
  assert.deepEqual([...new Set(sent)].toSorted(), FORM_FIELDS.toSorted());
  assert.deepEqual([...html.matchAll(/data-name="(\w+)"/g)].map((m) => m[1]).toSorted(), ASSET_FIELDS.toSorted());
});

test('the map form receipt lists the record fingerprint and flags missing evidence', async () => {
  const { receiptLines } = await import('../../website/submit-map.js');
  const receipt = { id: 'M-20261027-0a1b2c3d', received_at: '2026-10-27T13:00:00.000Z', map: { filename: 'a.bvm', size: 10, sha256: 'ab' }, agreement_version: '1.0', agreement_sha256: 'cd', third_party_count: 1, missing_evidence: 1, receipt_sha256: 'ef' };
  const lines = Object.fromEntries(receiptLines({ ...receipt, credit: 'Map Maker' }));
  assert.equal(lines['Record fingerprint (SHA-256)'], 'ef');
  assert.equal(lines['Credited as'], 'Map Maker');
  assert.match(lines['Assets without evidence'], /checked by hand/);
  assert.ok(!('Assets without evidence' in Object.fromEntries(receiptLines({ ...receipt, missing_evidence: 0 }))));
});

test('the map form says what the submit button waits for', async () => {
  const { submitHint } = await import('../../website/submit-map.js');
  assert.match(submitHint(false, true), /Fill in/);
  assert.match(submitHint(true, false), /check that you are human/);
  assert.match(submitHint(true, true), /Nothing is sent until you press the button/);
});

test('build-docs turns vault notes into docs pages with the site chrome (ADR 0004)', async () => {
  const { mkdtempSync, cpSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { build } = await import('../../tools/build-docs.mjs');
  const site = mkdtempSync(join(tmpdir(), 'rv2-site-'));
  try {
    cpSync(new URL('website/', root), site, { recursive: true });
    const articles = build(new URL('tests/website/docs-fixture/', root).pathname, site);
    assert.deepEqual(articles.map((a) => a.slug), ['console-commands', 'host-a-server'], 'ordered by `order`, drafts left out');
    const at = (p) => readFileSync(join(site, p), 'utf8');
    const docs = at('docs.html');
    assert.ok(docs.includes('<a class="nav-link" href="docs.html" aria-current="page">Docs</a>'));
    assert.ok(docs.includes('<a href="docs/host-a-server.html">Host a server</a>: Run your own game server.'));
    assert.ok(docs.includes('<link rel="canonical" href="https://roboviolence.com/docs.html">'));
    const article = at('docs/host-a-server.html');
    assert.ok(article.includes('<link rel="canonical" href="https://roboviolence.com/docs/host-a-server.html">'));
    assert.ok(article.includes('<script src="../theme.js"></script>') && article.includes('href="../privacy.html"'), 'chrome paths go up one level');
    assert.ok(article.includes('<a href="console-commands.html#a-user-commands">'), 'vault .md links point at pages');
    assert.ok(at('docs/console-commands.html').includes('<h2 id="a-user-commands">A) User commands</h2>'), 'heading ids');
    assert.ok(article.includes('<td>3333</td>'), 'tables render');
    assert.ok(article.includes('<link rel="alternate" type="text/markdown" href="host-a-server.md">'));
    assert.ok(at('docs/host-a-server.md').startsWith('# Host a server'), 'Markdown copy without frontmatter');
    assert.ok(existsSync(join(site, 'docs/_attachments/list.png')));
    assert.ok(at('sitemap.xml').includes('<loc>https://roboviolence.com/docs/host-a-server.html</loc>'));
    assert.ok(at('llms.txt').includes('(https://roboviolence.com/docs/console-commands.md)'));
    assert.ok(at('server.html').includes('url=docs/host-a-server.html'), 'the moved page redirects');
    // no source folder: the page still exists
    const empty = mkdtempSync(join(tmpdir(), 'rv2-site-'));
    cpSync(new URL('website/', root), empty, { recursive: true });
    assert.equal(build(join(empty, 'missing'), empty).length, 0);
    assert.ok(readFileSync(join(empty, 'docs.html'), 'utf8').includes('No articles yet.'));
    assert.ok(!existsSync(join(empty, 'server.html')), 'no redirect to a missing article');
    rmSync(empty, { recursive: true });
  } finally {
    rmSync(site, { recursive: true });
  }
});

test('language preference follows browser order, including English, unless explicitly overridden', async () => {
  const { preferredLanguage } = await import('../../website/language.js');
  assert.equal(preferredLanguage(null, ['xx', 'PL-pl', 'en']), 'pl');
  assert.equal(preferredLanguage(null, ['en-US', 'pl-PL']), 'en');
  assert.equal(preferredLanguage('en', ['pl']), 'en');
  assert.equal(preferredLanguage('pl', ['en']), 'pl');
  assert.equal(preferredLanguage('../untrusted', ['pl_PL']), 'pl');
  assert.equal(preferredLanguage(null, ['xx']), 'en');
  assert.equal(preferredLanguage(null, []), 'en');
  assert.equal(preferredLanguage(null, ['sk-SK', 'en']), 'sk');
  assert.equal(preferredLanguage('sk', ['en']), 'sk');
  assert.equal(preferredLanguage(null, ['nn-NO', 'nb-NO', 'en']), 'nn');
  assert.equal(preferredLanguage(null, ['nb-NO', 'nn-NO', 'en']), 'nb');
  assert.equal(preferredLanguage(null, ['no-NO', 'nn-NO', 'en']), 'no');
});

test('catalog codes accept explicit scripts and reject unsafe paths', async () => {
  const { isLanguageCode } = await import('../../tools/website-languages.mjs');
  for (const code of ['pl', 'asa', 'pt-br', 'sr-latn', 'hi-latn-in']) assert.ok(isLanguageCode(code), code);
  for (const code of ['', '../pl', 'sr-Latn', 'en/gb', 'en-us.json', 'hi-deva-in-extra']) assert.ok(!isLanguageCode(code), code);
});

test('language matching keeps explicit scripts without assuming them for a base language', async () => {
  const { languages, preferredLanguage } = await import('../../website/language.js');
  // Test negotiation even while a script-specific draft is waiting for review.
  const original = { ...languages };
  try {
    languages['sr-latn'] = 'srpski (latinica)';
    languages['hi-latn'] = 'Hindi (Latin)';
    assert.equal(preferredLanguage(null, ['sr-Latn-RS', 'en']), 'sr-latn');
    assert.equal(preferredLanguage(null, ['HI_latn_IN', 'en']), 'hi-latn');
    assert.equal(preferredLanguage(null, ['sr-RS', 'en']), 'en');
    assert.equal(preferredLanguage(null, ['hi-IN', 'en']), 'en');
    assert.equal(preferredLanguage(null, ['sr-Cyrl-RS', 'en']), 'en');
    assert.equal(preferredLanguage(null, ['hi-Deva-IN', 'en']), 'en');
    assert.equal(preferredLanguage('en', ['hi-Latn']), 'en');
  } finally {
    for (const code of Object.keys(languages)) if (!Object.hasOwn(original, code)) delete languages[code];
    Object.assign(languages, original);
  }
});

test('the translation review inventory ships complete catalogs and excludes deferred languages', async () => {
  const { languages, validTranslation } = await import('../../website/language.js');
  const { extract, check, isLanguageCode } = await import('../../tools/website-languages.mjs');
  const { catalogs, deferredCatalogs } = JSON.parse(read('docs/translation-review.json'));
  assert.equal(catalogs.length, 52, 'the owner selected 52 complete choices including English');
  assert.equal(catalogs.length + deferredCatalogs.length, 105, 'preserve the original request in the inventory');
  assert.equal(new Set([...catalogs, ...deferredCatalogs].map(({ code }) => code)).size, 105);
  assert.deepEqual(readdirSync(new URL('website/languages/', root)).filter((name) => name.endsWith('.json')).sort(), catalogs.filter(({ code }) => code !== 'en').map(({ code }) => code + '.json').sort());
  for (const { code, state } of deferredCatalogs) {
    assert.equal(state, 'deferred-by-owner', code);
    assert.ok(!Object.hasOwn(languages, code), code);
  }
  assert.deepEqual(catalogs.filter(({ enabled }) => enabled).map(({ code }) => code).sort(), Object.keys(languages).sort());
  const entries = extract();
  for (const item of catalogs) {
    const { code, enabled } = item;
    assert.ok(isLanguageCode(code), code);
    if (code === 'en') continue;
    const catalog = JSON.parse(read('website/languages/' + code + '.json'));
    const values = Object.values(catalog);
    const uncertain = values.filter((text) => text === '').length;
    assert.equal(item.total, values.length, code);
    assert.equal(item.uncertain, uncertain, code);
    assert.equal(item.translated, values.length - uncertain, code);
    assert.equal(item.invalid, 0, code);
    for (const [source, text] of Object.entries(catalog)) {
      assert.ok(text === '' || validTranslation(source, text), code + ': ' + source);
      if (code === 'hi-latn' || code === 'sr-latn') {
        assert.ok(!/[\p{Script=Devanagari}\p{Script=Cyrillic}]/u.test(text), code + ': explicit Latin script: ' + source);
      }
      // Polish predates this batch and must keep its existing translations.
      if (text && code !== 'pl') {
        for (const literal of ['Robo Violence 2', 'BaboViolent 2', 'Windows', 'macOS', 'Linux', 'Discord', 'GitHub', 'Cloudflare', 'Turnstile', 'netcup GmbH', 'Backblaze', 'Apple Silicon', 'SmartScreen', 'Docker', 'GPLv3', 'SHA-256', '.bvm', '.deb', '.tar.gz', 'MB', 'kB', 'KB/s', 'TCP', 'x64', 'amd64', 'arm64', 'glibc', 'Enter']) {
          if (source.includes(literal)) assert.ok(text.includes(literal), code + ': preserve ' + literal + ': ' + source);
        }
      }
    }
    assert.deepEqual(check(new Map([...entries].filter(([source]) => catalog[source])), catalog), [], code);
    if (enabled) {
      assert.equal(uncertain, 0, code);
      assert.deepEqual(check(entries, catalog), [], code);
      assert.equal(languages[code], item.name, code);
    } else {
      assert.ok((uncertain > 0 || item.state === 'needs-review') && item.reason, code);
    }
  }
});

test('each picker language covers current English and preserves placeholders, numbers and label limits', async () => {
  const { languages, validTranslation } = await import('../../website/language.js');
  const { extract, check } = await import('../../tools/website-languages.mjs');
  const entries = extract();
  for (const source of ['Play now (.tar.gz)', 'Remove this asset', 'Automatic', 'No articles yet.', 'Choose your .bvm map file.']) {
    assert.ok(entries.has(source), source);
  }
  assert.ok(![...entries.keys()].some((s) => /SELECT |INSERT |Contributor account identifier/.test(s)));
  for (const language of Object.keys(languages)) {
    if (language === 'en') continue;
    const catalog = JSON.parse(read('website/languages/' + language + '.json'));
    assert.deepEqual(check(entries, catalog), []);
    for (const [source, text] of Object.entries(catalog)) assert.ok(validTranslation(source, text), source);
  }
  assert.ok(!validTranslation('See {a1}guide{enda1}', 'See {a1}guide'));
  assert.ok(!validTranslation('{count} maps', '{count} {count}'));
  assert.ok(!validTranslation('Play', '<a>Play</a>'));
  assert.ok(!validTranslation('Play', ''));
  assert.ok(!validTranslation('Up to 4 MB', 'Do 5 MB'));
});

test('translations keep original nodes and ignore code, inputs and service records', async () => {
  const { parseHTML } = await import('linkedom');
  const { messages } = await import('../../website/language.js');
  const { document } = parseHTML('<main><p>Open <code>file.exe</code> with <a href="#help">Help</a>.</p><div translate="no">Unchanged</div><input value="Original"></main>');
  const main = document.querySelector('main');
  const link = main.querySelector('a');
  const sources = [];
  messages(main, (_, source, render) => {
    sources.push(source);
    render('Otwórz {code1} za pomocą {a2}pomocy{enda2}.');
  });
  assert.deepEqual(sources, ['Open {code1} with {a2}Help{enda2}.']);
  assert.equal(main.querySelector('a'), link);
  assert.equal(link.getAttribute('href'), '#help');
  assert.equal(main.querySelector('p').textContent, 'Otwórz file.exe za pomocą pomocy.');
  assert.equal(main.querySelector('div').textContent, 'Unchanged');
  assert.equal(main.querySelector('input').value, 'Original');
});
