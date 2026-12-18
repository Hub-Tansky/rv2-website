// English HTML is the source. Only load a catalog from this site's allowlist.
export const languages = {
  "en": "English",
  "pl": "Polski",
  "af": "Afrikaans",
  "sq": "Shqip",
  "eu": "Euskara",
  "bs": "Bosanski",
  "kea": "Kabuverdianu",
  "ca": "Català",
  "ceb": "Cebuano",
  "hr": "Hrvatski",
  "cs": "Čeština",
  "da": "Dansk",
  "et": "Eesti",
  "fo": "Føroyskt",
  "fil": "Filipino",
  "fi": "Suomi",
  "fr": "Français",
  "gl": "Galego",
  "de": "Deutsch",
  "hi-latn": "Hindi (Latin)",
  "hu": "Magyar",
  "is": "Íslenska",
  "id": "Indonesia",
  "ia": "Interlingua",
  "ie": "Interlingue",
  "ga": "Gaeilge",
  "it": "Italiano",
  "jv": "Jawa",
  "ku": "Kurdî (kurmancî)",
  "lv": "Latviešu",
  "lt": "Lietuvių",
  "nds": "Neddersass’sch",
  "lb": "Lëtzebuergesch",
  "ms": "Melayu",
  "mi": "Māori",
  "nd": "IsiNdebele",
  "no": "Norsk",
  "nb": "Norsk bokmål",
  "nn": "Norsk nynorsk",
  "oc": "Occitan",
  "pt": "Português",
  "ro": "Română",
  "rm": "Rumantsch",
  "sr-latn": "Srpski (latinica)",
  "sl": "Slovenščina",
  "so": "Soomaali",
  "es": "Español",
  "sw": "Kiswahili",
  "sv": "Svenska",
  "gsw": "Schwiizertüütsch",
  "tr": "Türkçe",
  "sk": "Slovenčina"
};
const preference = 'rv2.language';
const supported = (tag) => Object.hasOwn(languages, tag);

export function preferredLanguage(saved, tags) {
  if (supported(saved)) return saved;
  for (const tag of tags) {
    if (!tag) continue;
    let locale = tag.toLowerCase().replaceAll('_', '-');
    // Keep an explicit script when dropping a region (sr-Latn-RS → sr-latn).
    // A bare sr or hi must never select a Latin-script-only translation.
    while (locale) {
      if (supported(locale)) return locale;
      const last = locale.lastIndexOf('-');
      locale = last === -1 ? '' : locale.slice(0, last);
    }
  }
  return 'en';
}

const tokens = (s) => s.match(/\{\w+\}/g) ?? [];
const numbers = (s) => (s.match(/\d+/g) ?? []).sort().join();
export function validTranslation(source, text) {
  return typeof text === 'string' && text.trim() !== '' && !/[<>]/.test(text)
    && tokens(source).join() === tokens(text).join() && numbers(source) === numbers(text)
    && !/[{}]/.test(text.replace(/\{\w+\}/g, ''));
}

let catalog = {};
export function translate(source, values = {}) {
  const text = Object.hasOwn(catalog, source) && validTranslation(source, catalog[source]) ? catalog[source] : source;
  return text.replace(/\{(\w+)\}/g, (token, key) => Object.hasOwn(values, key) ? values[key] : token);
}

// Re-render the original messages, never text typed by players or sent in the agreement.
const renderers = new WeakMap();
export function setMessage(element, source, values) {
  const render = () => { element.textContent = translate(source, values); };
  renderers.set(element, render);
  render();
}

// Keep a sentence together around links and emphasis. Tokens refer to the existing
// nodes. A translation can change the words, never the markup, URLs or file names.
function sentence(element, add) {
  const nodes = [...element.childNodes];
  const parts = [];
  let source = '';
  for (const node of nodes) {
    if (node.nodeType === 3) {
      source += node.data;
      continue;
    }
    if (node.nodeType !== 1) continue;
    const tag = node.localName;
    const literal = tag === 'code' || tag === 'br' || node.hasAttribute('data-mail') || !node.textContent || isLiteral(node.textContent);
    const name = (node.hasAttribute('data-mail') ? 'mail' : tag) + (parts.length + 1);
    source += '{' + name + '}';
    if (!literal) source += node.textContent + '{end' + name + '}';
    parts.push({ node, literal });
  }
  add(source, (text) => {
    const words = text.split(/\{\w+\}/);
    const children = [words.shift()];
    for (const { node, literal } of parts) {
      if (!literal) node.textContent = words.shift();
      children.push(node, words.shift());
    }
    element.replaceChildren(...children);
  });
}

function isLiteral(text) {
  return /^(Robo Violence 2|Windows|macOS|Linux|Discord|github\.com\/\S+|uodo\.gov\.pl|https:\/\/)$/.test(text);
}

// Shared by the browser and the translation kit. Walk the English DOM once,
// before any network responses, including aria labels and image descriptions.
export function messages(root, visit) {
  function walk(element) {
    if (element.matches('script, style, svg, code, pre, template, .site-language, [translate="no"], [data-mail]')) return;
    function add(raw, apply, attribute) {
      const source = raw.replace(/\s+/g, ' ').trim();
      if (/[a-z]/i.test(source) && !isLiteral(source)) visit(element, source, apply, attribute);
    }
    for (const attribute of ['aria-label', 'alt', 'placeholder', 'title']) {
      if (element.hasAttribute(attribute)) add(element.getAttribute(attribute), (text) => element.setAttribute(attribute, text), attribute);
    }
    if (element.matches('meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[property="og:image:alt"]')) {
      add(element.getAttribute('content'), (text) => element.setAttribute('content', text), 'content');
    }
    if (element.children.length && [...element.children].every((n) => n.matches('a, strong, code, br, em') && !n.children.length)
        && [...element.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) {
      sentence(element, add);
      return;
    }
    for (const node of element.childNodes) {
      if (node.nodeType === 1) walk(node);
      if (node.nodeType === 3) {
        const original = node.data;
        add(original, (text) => { node.data = original.replace(/\S[\s\S]*\S|\S/, () => text); });
      }
    }
  }
  walk(root);
}

export function localize(root) {
  messages(root, (element, source, apply) => {
    const previous = renderers.get(element);
    renderers.set(element, () => {
      previous?.();
      apply(translate(source));
    });
  });
  render(root);
}

function render(root) {
  renderers.get(root)?.();
  for (const element of root.querySelectorAll('*')) renderers.get(element)?.();
}

export function setUpLanguage() {
  const picker = document.querySelector('.site-language');
  if (!picker) return;
  const summary = picker.querySelector('summary');
  const list = picker.querySelector('div');
  list.removeAttribute('lang');
  let saved;
  try { saved = localStorage.getItem(preference); } catch { /* Storage may be disabled. */ }
  let choice = supported(saved) ? saved : '';
  let request = 0;
  localize(document.documentElement);

  async function change() {
    const id = ++request;
    const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
    let language = preferredLanguage(choice, tags);
    let next = {};
    if (language !== 'en') {
      try {
        const response = await fetch(new URL('./languages/' + language + '.json', import.meta.url));
        if (!response.ok) throw new Error('Missing catalog');
        next = await response.json();
        if (!next || typeof next !== 'object' || Array.isArray(next)) throw new Error('Invalid catalog');
      } catch {
        language = 'en';
        next = {};
      }
    }
    if (id !== request) return;
    catalog = next;
    document.documentElement.lang = language;
    render(document.documentElement);
    showChoices(language);
    document.dispatchEvent(new Event('rv2-language'));
  }

  function showChoices(language) {
    summary.textContent = language.split('-')[0].toUpperCase();
    summary.setAttribute('aria-label', translate('Site language: {language}', { language: languages[language] }));
    list.replaceChildren();
    const sortedLanguages = Object.entries(languages).sort(([, a], [, b]) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    for (const [code, name] of [['', translate('Automatic')], ...sortedLanguages]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      if (code) button.lang = code;
      button.setAttribute('aria-pressed', String(choice === code));
      button.addEventListener('click', () => {
        choice = code;
        try {
          if (choice) localStorage.setItem(preference, choice);
          else localStorage.removeItem(preference);
        } catch { /* The choice still works for this page. */ }
        picker.open = false;
        summary.focus();
        change();
      });
      list.append(button);
    }
  }

  // Keep the picker usable even when the first catalog is slow.
  showChoices('en');
  window.addEventListener('languagechange', () => { if (!choice) change(); });
  document.addEventListener('click', (event) => { if (!picker.contains(event.target)) picker.open = false; });
  picker.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      picker.open = false;
      summary.focus();
    }
  });
  change();
}
