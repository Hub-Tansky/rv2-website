// Extract the same messages the browser uses. Usage and review in docs/translations.md.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseHTML } from 'linkedom';
import { messages, validTranslation } from '../website/language.js';
import { PLATFORMS } from '../website/site.js';
import { pages } from './website-markdown.mjs';
import { build } from './build-docs.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const read = (file) => readFileSync(file, 'utf8');
const limits = { Download: 14, 'Find other players on Discord': 36, Docs: 14, About: 14, 'Play now': 18 };

// Catalog paths use lowercase BCP 47 tags, including explicit Latin scripts.
export const isLanguageCode = (code) => /^[a-z]{2,3}(?:-[a-z]{4})?(?:-[a-z]{2})?$/.test(code ?? '');

export function extract(vault) {
  const entries = new Map();
  function add(screen, context, source) {
    if (!entries.has(source)) entries.set(source, { screen, context, limit: limits[source] });
  }
  function page(file, screen) {
    const { document } = parseHTML(read(file));
    document.documentElement.normalize();
    const collect = (el, source, attr) => add(screen, [el.localName, el.id, attr].filter(Boolean).join(' '), source);
    for (const root of [document.documentElement, ...[...document.querySelectorAll('template')].map((t) => t.content.firstElementChild)]) {
      messages(root, (el, source, apply, attr) => collect(el, source, attr));
    }
  }
  for (const file of pages('website').sort()) page('website/' + file, file.replace('.html', ''));
  for (const source of ['Automatic', 'Site language: {language}', 'Coming soon', ...Object.values(PLATFORMS).map((p) => p.label)]) {
    add('index', 'Language picker or download button', source);
  }
  // Client validation, statuses and receipt labels, plus public errors the service returns.
  for (const file of ['website/submit-map.js', 'worker/src/bvm.js', 'worker/src/submit.js', 'worker/src/index.js']) {
    const lines = read(file).split('\n').filter((line) => !file.startsWith('worker/') || /errors(?:\.|\[)|error: |message: |turnstile: /.test(line));
    for (const [, value] of lines.join('\n').matchAll(/'((?:[^'\\\n]|\\.)+)'/g)) {
      if (/^(?:[A-Z]|\{\w+\}).* /.test(value) && !value.includes('<')) add('submit-map', 'Form message or receipt', value.replaceAll("\\'", "'"));
    }
  }

  const dir = mkdtempSync(join(tmpdir(), 'rv2-lang-'));
  try {
    for (const file of ['about.html', 'sitemap.xml', 'llms.txt']) cpSync('website/' + file, join(dir, file));
    build(null, dir);
    page(join(dir, 'docs.html'), 'docs');
    if (vault) {
      if (!existsSync(vault)) throw new Error('Missing 10-public folder');
      const articles = build(vault, dir);
      page(join(dir, 'docs.html'), 'docs');
      for (const { slug } of articles) page(join(dir, 'docs', slug + '.html'), slug);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return entries;
}

export function check(entries, catalog) {
  const errors = [];
  for (const [source, { screen, limit }] of entries) {
    const text = catalog[source];
    if (!validTranslation(source, text)) errors.push(screen + ': missing text, invalid placeholders, markup or changed numbers: ' + source);
    else if (text.length > limit) errors.push(screen + ': over ' + limit + ' characters: ' + text);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , language, vault] = process.argv;
  if (!isLanguageCode(language) || language === 'en') throw new Error('Expected language code, e.g. pl or sr-latn');
  const entries = extract(vault);
  const target = 'website/languages/' + language + '.json';
  const catalog = existsSync(target) ? JSON.parse(read(target)) : {};
  const out = '_site/translations';
  mkdirSync(out, { recursive: true });
  const json = (file, data) => writeFileSync(out + '/' + file, JSON.stringify(data, null, 2) + '\n');
  const blank = Object.fromEntries([...entries.keys()].map((key) => [key, '']));
  json('template.json', blank);
  json(language + '.json', Object.fromEntries([...entries.keys()].map((key) => [key, catalog[key] ?? ''])));
  json('context.json', Object.fromEntries(entries));
  console.log(entries.size + ' messages in ' + out + '/' + language + '.json');
  if (!existsSync(target)) {
    console.log('New catalog. Fill the empty values before adding it to the picker.');
    process.exit(0);
  }
  const errors = check(entries, catalog);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}
