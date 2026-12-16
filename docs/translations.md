# Translating the Robo Violence 2 website

## What to send back

For Polish corrections, edit [pl.json](../website/languages/pl.json). For another language, start with the blank `template.json` in the translation kit. Send back one UTF-8 JSON file named after the language, such as `pl.json` or `pt-br.json`, and the language name as it should appear in the menu, such as Polski or Português (Brasil). You can also send a partial file for review. Keep the English keys exactly as supplied.

The [review inventory](translation-review.json) records 52 complete production choices, including English, and 53 languages deferred by the owner on 2026-12-16. The original request covered the 104 entries in the vault's “Available with the current fonts” list plus Slovak. Only completed, enabled catalogs are kept in `website/languages/` and deployed. Unfinished drafts were archived locally outside the deployment directory. English is the source; existing Polish translations are retained. The inventory retains selected English back-translations and review findings, so the review evidence remains available without the generated kit. Complete catalogs are machine drafts, pending native-speaker review. See [ADR 0009](decisions/0009-enable-complete-catalogs-and-preserve-explicit-scripts.md).

Use lowercase script tags in file names: `sr-latn.json` and `hi-latn.json`. Their picker labels must identify Latin script. A browser preference such as `sr-Latn-RS` can match `sr-latn`; bare `sr` or `hi` does not assume Latin script. Slovak's uppercase Ľ falls back from Teko to the bundled Barlow font. New catalogs retain the kit's older About key for compatibility and also translate the current three-mode sentence; the English page remains the source.

```json
{
  "Play now": "Zagraj teraz",
  "Site language: {language}": "Język strony: {language}",
  "Follow the {a1}install guide{enda1} for Windows, macOS or Linux.": "Skorzystaj z {a1}instrukcji instalacji{enda1} na Windows, macOS lub Linux."
}
```

Look up a key in `context.json` to see its page, element and any character limit. For example, `index` refers to `en/1366/index.png` on desktop and `en/360/index.png` on mobile. Shared strings have one representative page. Some statuses, metadata and accessibility labels only appear in the catalog.

## Prompt for a translation model

> Translate the values of this JSON object from the English keys into the requested language for the Robo Violence 2 website. Return only valid JSON with exactly the original keys. Fill empty values and keep existing translations unless asked to revise them. Use the context file, screenshots and game glossary.
>
> Address one player informally (Polish *ty*). Use short, natural verbs for actions. Keep the game pages energetic, the guides direct and the privacy and submission text precise. Keep every condition, negation, age, duration and legal reference. Keep product names, domains, file extensions, keys, commands, units and digits. Use normal capitalization. The site uppercases headings itself.
>
> Copy every brace token exactly once per occurrence, in the same order. Translate the words between paired tokens, such as `{a1}text{enda1}` for links or `{strong1}text{endstrong1}` for emphasis. Single tokens like `{code1}`, `{a1}`, `{mail2}` and `{br1}` stand for fixed content or line breaks. `{language}` is the language name, `{size}` is a byte count and `{count}` is a number. Rephrase to avoid inflecting a word after a count if needed. Never add HTML. Respect the character limits in the context. Leave an uncertain value empty and flag it for review separately.

Use the [game glossary](https://github.com/Hub-Tansky/RoboViolence2/blob/0d3eb829d010d9ed5563b03b58a5333c6cf811e2/content/languages/glossary.csv) and [register guide](https://github.com/Hub-Tansky/RoboViolence2/blob/0d3eb829d010d9ed5563b03b58a5333c6cf811e2/content/languages/STYLE.md). For Polish, use **Przejmij flagę**, **Team Deathmatch**, **Każdy na każdego**, **Złomowy pokład** and **edytor map**. Keep **Robo Violence 2**, **BaboViolent 2**, **CTF**, **TDM** and **FFA** unchanged.

## Prepare and check a kit

From the website repository, run these commands with Node 22 and Chrome. Set `VAULT` to the current public notes directory. Omitting that argument produces only the core site and empty docs index. Keep existing article translations when working without the vault.

```sh
npm ci
VAULT=../Robo2-docs/10-public
node tools/website-languages.mjs pl "$VAULT"
node tools/website-language-fit.mjs "$VAULT"
```

The first tool writes `_site/translations/template.json`, `context.json` and an editable `pl.json` with matching translations filled in. It reports missing or invalid values in an existing catalog. Replace `pl` with another code for a new language. The second tool captures pages in English, each picker language and a bracketed test language (`qps`) stretched by about 40%. It checks four widths and saves phone and desktop screenshots under `_site/translations/<language>/<width>/`. The form runs with mock data. The test language is never offered to visitors.

Screenshots taller than 8192 px are saved in consecutive parts: `<page>.png`, `<page>-2.png`, and so on. Review all parts, especially the console reference. Each part captures one viewport to avoid repeated sections in Chrome's tiled full-page output.

A successful run writes `_site/translations/fit-result.json` with the checked languages, pages, widths and completion time. Recheck any catalog changed after that run before deployment.

For an incremental review, supply comma-separated picker codes after the vault path, for example `node tools/website-language-fit.mjs "$VAULT" ga,oc`. The default checks every enabled language; the stretched test language is also checked in either mode.

For an independent review, give a second model the translated values and context without English source text, then compare its English back-translation with the original. Check meaning, tone, links, numbers and legal scope. Ask a native speaker to spot-check the screenshots, the picker, installation steps, privacy policy and submission form. Record the reviewer, date, pages checked and corrections in the PR. The initial Polish catalog is a machine-translated test draft.

To add a language, save the reviewed catalog in `website/languages/` and register its lowercase code and native name in `languages` in `website/language.js`. Run both tools again and `node --test tests/website/site.test.mjs`. Serve with `python3 -m http.server -d _site/preview` to try the built docs. Changed English automatically falls back to English until translated. Keep generated kits and screenshots out of Git. The original agreement and its acceptance record stay with the submission service.

Before enabling a catalog, check it with the current `10-public/` directory, including every guide, and update its review entry. A complete catalog must pass the extractor's character limits and preserve placeholders and digits even for retained older keys. Never fill gaps by copying English or another language. The optional game adapter below still uses the game's own supported language and plural-rule set; website script-tag support does not extend that set.

## Optional game pipeline

The [ROBO-321 branch](https://github.com/Hub-Tansky/RoboViolence2/tree/0d3eb829d010d9ed5563b03b58a5333c6cf811e2) supports a separate language directory. After preparing a kit, use a checkout containing those tools and GNU gettext. The adapter reuses the game's PO reader and writer, glossary, style guide and grouping by screenshot. It creates a working PO from the website JSON each time. Collect edits before preparing again.

```sh
GAME=../RoboViolence2-main
KIT=_site/translations
python3 -B tools/game-translation.py "$GAME" pl
python3 -B "$GAME/tools/lang-translate.py" pl --lang-dir "$KIT/pl" --screens "$KIT/en/1366" --report "$KIT/pl/report.md" --dry-run
```

The dry run counts new and changed strings without calling a model. For an actual model run, use the game's documented SDK and credentials and remove `--dry-run`. That sends the public text and screenshots to the configured provider and can incur charges. Check its model settings and review report. Run `python3 -B tools/game-translation.py "$GAME" pl --collect` to produce `_site/translations/pl/draft.json`. Flagged PO entries stay untranslated. Review the draft before copying it into the site. No game checkout, provider key or translation service is required by the deployed website.
