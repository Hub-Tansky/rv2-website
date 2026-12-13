"""Exchange a website kit with RoboViolence2's ROBO-321 translator. No network calls."""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import shutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("game", type=Path, help="Checkout containing tools/lang-translate.py")
parser.add_argument("language")
parser.add_argument("--collect", action="store_true", help="Read non-fuzzy results into a draft JSON file")
args = parser.parse_args()
if not re.fullmatch(r"[a-z]{2,3}(-[a-z]{2})?", args.language):
    parser.error("Use a website language code such as pl or pt-br")

# Use the game's own PO reader, writer and plural forms on both sides.
spec = importlib.util.spec_from_file_location("translator", args.game / "tools/lang-translate.py")
tool = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tool)
folder = Path("_site/translations")
ll = args.language[:2] + "_" + args.language[-2:].upper() if "-" in args.language else args.language
kit = folder / ll
kit.mkdir(exist_ok=True)
target = kit / (ll + ".po")
context = json.loads((folder / "context.json").read_text(encoding="utf-8"))
catalog = json.loads((folder / (args.language + ".json")).read_text(encoding="utf-8"))
if set(context) != set(catalog):
    parser.error("Regenerate the website kit for this language first")

if args.collect:
    for entry in tool.check.read_po(target):
        source = tool.check.unescape(entry["msgid"])
        if source in catalog and "fuzzy" not in entry.get("flags", []) and entry["msgstr"][0]:
            catalog[source] = tool.check.unescape(entry["msgstr"][0])
    draft = kit / "draft.json"
    draft.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Review", draft)
else:
    game = args.game / "content/languages"
    shutil.copyfile(game / "glossary.csv", kit / "glossary.csv")
    brief = (game / "STYLE.md").read_text(encoding="utf-8")
    brief += """
Website overrides: Translate web pages about the game. Preserve every {token} in order.
Paired tokens enclose link text or emphasis. Single tokens stand for existing page elements or values.
Keep domains and product names. Preserve all facts, dates, durations and legal references.
Use plain, precise language for privacy, installation and the submission form. No jokes there.
"""
    (kit / "STYLE.md").write_text(brief, encoding="utf-8")
    header = r"Content-Type: text/plain; charset=UTF-8\n"
    english, existing, screens = {}, {}, []
    for source, info in context.items():
        key = "web_" + hashlib.sha256(source.encode()).hexdigest()[:16]
        screens.append(key + "\t" + info["screen"])
        english[key] = dict(msgctxt=key, msgid=tool.escape(source),
                            comments=[info["screen"] + " page, " + info["context"]],
                            flags=["max-length:" + str(info["limit"])] if "limit" in info else [])
        existing[key] = ([catalog[source]], False)
    (kit / "screens.tsv").write_text("\n".join(screens) + "\n", encoding="utf-8")
    tool.write_po(str(kit / "en.pot"), header, english, {})
    header += f"Language: {ll}\\nPlural-Forms: {tool.PLURAL_FORMS[ll]}\\n"
    tool.write_po(str(target), header, english, existing)
    print("Prepared", kit)
