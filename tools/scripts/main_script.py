#!/usr/bin/env python3
"""The Main Script: every script of the game in one book, in the order it plays.

    python3 tools/scripts/main_script.py            build the Word file and the PDF
    python3 tools/scripts/main_script.py --check    read everything and check it against the sources, build nothing

What it reads (nothing is written back to any of these):
  docs/scripts/**/*Playable*.docx         the finished screenplays: only their Part I, the playable part
  tools/scripts/main-script/text/*.txt    scenes that only existed inside the code, copied out as plain text
  game/story/dialogue, game/story/quests  the fourteen people of the valley
  docs/plans/ISLAND-PEOPLE.md             how they talk to Lisuna (a draft)
The order, the cards and the cast are in tools/scripts/main-script/book.py.

How the page numbers get in: the book is laid out once, the PDF's own bookmarks say which page every heading landed on,
and the book is written again with those numbers. The number printed on a page is that page's number in the PDF.
Needs python-docx, pypdf and LibreOffice (soffice).
"""
import collections, copy, glob, json, os, re, shutil, subprocess, sys, tempfile, unicodedata
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.join(ROOT, "tools/scripts/main-script")
OUT = os.path.join(ROOT, "docs/scripts/main-script")
NAME = "Esmaru_Main_Script"
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import book  # noqa: E402

rel = lambda *p: os.path.join(ROOT, *p)
read = lambda p: open(rel(p), encoding="utf8").read()

# ---------------------------------------------------------------------------------------------------------------------
# Blocks. Everything is read into these, and only these are laid out.
#   ("scene", title) ("branch", title) ("dir", text) ("note", label, text) ("say", name, lang, how, words, english)
#   ("choice", text) ("told", text) ("callout", LABEL, text) ("table", rows) ("tag", "Decided|Proposed|Open", text)
# ---------------------------------------------------------------------------------------------------------------------

SKIP_NOTE = re.compile(r"contact sheet|Existing game captures|Frames from the existing opening film|^Captures? (of|from)", re.I)
VOICE = re.compile(r"^\s*Voices?:.*$", re.I)


def one(t):
    return re.sub(r"[ \t]+", " ", t.replace("\xa0", " ")).strip()


def docx_blocks(path):
    """The playable part of one screenplay, its opening words, and what the game remembers afterwards."""
    import docx
    from docx.table import Table
    from docx.text.paragraph import Paragraph
    d = docx.Document(path)
    front, blocks, after = collections.OrderedDict(), [], []
    where, last_h1, remember = "front", "", False
    for el in d.element.body:
        if el.tag.endswith("}tbl"):
            rows = [[one(c.text.replace("\n", " ")) for c in r.cells] for r in Table(el, d).rows]
            if where == "play":
                blocks.append(("table", rows))
            elif remember and not after:
                after = rows
            continue
        if not el.tag.endswith("}p"):
            continue
        p = Paragraph(el, d)
        t, st = p.text.strip(), p.style.name
        if not t:
            continue
        if st == "Section Kicker":
            if "PLAYABLE SCREENPLAY" in t:
                where = "play"
            elif where == "play":
                where = "rest"
            continue
        if where == "front":
            if st == "Title":
                front["title"] = t
            elif st == "Subtitle":
                front["subtitle"] = t
            elif st == "Normal":
                bold = "".join(r.text for r in p.runs if r.bold).strip()
                front[bold.rstrip(".") if bold else "about"] = one(t[len(bold):] if bold else t)
            continue
        if where == "rest":
            if st == "Heading 1":
                remember = "What the game remembers" in t
            continue
        if st == "Heading 1":
            blocks.append(("scene", re.sub(r"^\d+\.\s*", "", t), t))
        elif st == "Heading 2":
            blocks.append(("branch", t))
        elif st == "Direction":
            blocks.append(("dir", one(t)))
        elif st == "Small Note":
            if SKIP_NOTE.search(t):
                continue
            bold = "".join(r.text for r in p.runs if r.bold).strip()
            label, text = bold, one(t[len(bold):] if t.startswith(bold) else t)
            m = re.match(r"^(Implementation|Memory):\s*", text) if not label else None
            if m:
                label, text = m.group(1), text[m.end():]
                text = text[:1].upper() + text[1:]
            text = re.sub(r"[^.]*\bpregnan[^.]*\.\s*", "", text)  # kept out of this book on purpose; see "What was left out"
            label = re.sub(r"\s*\((?:storyboard|frame)[^)]*\)", "", label).strip(" —")
            blocks.append(("note", label, text))
        elif st == "Dialogue":
            head = "".join(r.text for r in p.runs if r.bold)
            rest = [r for r in p.runs if not r.bold]
            head, _, extra = head.partition("\n")
            m = re.match(r"^(.*?)(?:\s+—\s+(.*?))?(?:\s*\((.*)\))?\s*$", head.strip(), re.S)
            name, lang, how = m.group(1).strip(), (m.group(2) or "").strip(), (m.group(3) or "").strip()
            how = re.sub(r"^recorded; English captions$", "", how)
            words = extra + "".join(r.text for r in rest if not r.italic)
            words = "\n".join(l for l in words.split("\n") if l.strip() and not VOICE.match(l))
            eng = "".join(r.text for r in rest if r.italic)
            eng = "\n".join(l for l in eng.split("\n") if l.strip() and not VOICE.match(l))
            blocks.append(("say", name, lang, how, words.strip(), eng.strip()))
        elif st == "Normal":
            blocks.append(("told", one(t)))
        else:
            raise SystemExit(f"{path}: a style this tool does not know: {st}")
    return front, blocks, after


def slice_scenes(blocks, cut=None, take=None):
    """cut: leave one numbered scene out. take: keep only that one."""
    if not (cut or take):
        return blocks
    out, inside = [], False
    for b in blocks:
        if b[0] == "scene":
            inside = b[2] == (cut or take)
        if inside == bool(take):
            out.append(b)
    if take:
        assert out, f"no scene called {take}"
        out[0] = ("scene", re.sub(r"^Later:\s*", "", out[0][1]).capitalize(), out[0][2])
    return out


def text_blocks(name):
    """A scene copied out of the code. The marks are explained at the top of main-script/README.md."""
    lines = open(os.path.join(HERE, "text", name + ".txt"), encoding="utf8").read().split("\n")
    assert lines[0].startswith("source:"), name
    sources = [s.strip() for s in lines[0][7:].split(",") if s.strip()]
    out, table = [], None
    for n, l in enumerate(lines[1:], 2):
        l = l.rstrip()
        if not l.startswith("||"):
            table = None
        if not l:
            continue
        if l.startswith("== "):
            out.append(("scene", l[3:]))
        elif l.startswith("-- "):
            out.append(("branch", l[3:]))
        elif l.startswith("> "):
            out.append(("dir", l[2:]))
        elif l.startswith("@@ "):
            f = [x.strip() for x in l[3:].split("|")]
            assert len(f) == 5, f"{name}:{n}: {len(f)} fields"
            out.append(("say", f[0], f[1], f[2], f[3], f[4]))
        elif l.startswith("@ "):
            f = [x.strip() for x in l[2:].split("|")]
            assert len(f) in (2, 3), f"{name}:{n}: {len(f)} fields"
            out.append(("say", f[0], "", f[1] if len(f) == 3 else "", f[-1], ""))
        elif l.startswith("? "):
            out.append(("choice", l[2:]))
        elif l.startswith("~ "):
            a, _, b = l[2:].partition("|")
            out.append(("callout", a.strip(), b.strip()))
        elif l.startswith("||"):
            row = [x.strip() for x in l[2:].split("|")]
            if table is None:
                table = [row]
                out.append(("table", table))
            else:
                table.append(row)
        elif l[:2] in ("+ ", "* ", "o "):
            out.append(("tag", {"+": "Decided", "*": "Proposed", "o": "Open"}[l[0]], l[2:]))
        else:
            out.append(("told", l))
    return sources, out


# The valley -----------------------------------------------------------------------------------------------------------
TALK = json.loads(read("game/story/dialogue/originals-m1.json"))
QUESTS = json.loads(read("game/story/quests/quests-v115.json"))
TAKEN = json.loads(read("game/story/quests/hostages-v115.json"))
PEOPLE = {p["id"]: p["name"] for p in json.loads(read("game/story/cast.json"))["people"]}
PEOPLE["pc.founder"] = "Mateo"
who = lambda i: PEOPLE[i].upper()
first = lambda i: PEOPLE[i].split()[0]


def phrases():
    src = read("source/main/011-phase-2c-v54-the-face-scan.js")
    seg = src[src.index("const KEILAN72="):]
    return {m[1]: (m[2], m[3]) for m in re.finditer(r'\{"id":"(\w+)","k":"([^"]*)","gloss":"[^"]*","en":"([^"]*)"', seg)}


PHRASE = phrases()


def spoken(l):
    t = l["text"]
    if l.get("keilanPhrase"):
        k, en = PHRASE[l["keilanPhrase"]]
        if t.strip() == k:
            return ("say", who(l["speaker"]), "Keilan", "", t, en)
        return [("say", who(l["speaker"]), "", "", t, ""), ("say", who(l["speaker"]), "Keilan", "then, in Keilan", k, en)]
    return ("say", who(l["speaker"]), "", "", t, "")


def exchange(s):
    out = []
    add = lambda x: out.extend(x if isinstance(x, list) else [x])
    for l in s["lines"]:
        add(spoken(l))
    for c in s["choices"]:
        out.append(("choice", "“" + c["text"] + "”"))
        for l in c["response"]:
            add(spoken(l))
        for b in c.get("callbacks", []):
            when = "later, if the promise is broken" if "broken" in b["when"] else "later, at the " + b["when"].replace("with", "if there are")
            add(("say", who(s.get("actorId") or s["talkTo"]), "", when, b["line"], ""))
        if c.get("effects", {}).get("toast"):
            out.append(("told", c["effects"]["toast"]))
    return out


def when_words(w):
    out = []
    if w.get("days"):
        out.append(f"at least {w['days']} days after the last step" if "met" not in w else f"{w['days']} days after they meet")
    if w.get("hour"):
        a, b = w["hour"]
        out.append(f"between {a}:00 and {b}:00")
    if w.get("regard"):
        out.append("once they think well enough of him")
    if w.get("popOrDays"):
        out.append(f"once {w['popOrDays'][0]} people live here, or after {w['popOrDays'][1]} days")
    if w.get("flag") == "linnetMet":
        out.append("once he has met Linnet")
    return ", ".join(out)


def quest_blocks(q):
    out = [("scene", q["title"]), ("dir", q["summary"])]
    for s in q["stages"]:
        w = when_words(s["when"])
        out.append(("branch", s["label"] + (f" ({w})" if w else "")))
        out += exchange(s)
    return out


def person_blocks(key):
    i = "orig." + key
    n = first(i)
    out = []
    for s in TALK["scenes"]:
        if s["actorId"] == i:
            out.append(("scene", {"intro": f"{n} and Mateo meet", "land": "About the land"}.get(s["kind"], s["kind"])))
            out += exchange(s)
    for q in QUESTS["quests"]:
        if q["owner"] == i:
            out += quest_blocks(q)
    r, me = TALK["reactions"][i], who(i)
    say = lambda how, t: ("say", me, "", how, t, "")
    out.append(("scene", "When he comes back"))
    out += [say(h, r["repeat"][k]) for k, h in (("low", "if they don't like him"), ("mid", "if they are getting used to him"), ("high", "if they trust him"))]
    out.append(say("if he broke a promise", r["promiseBroken"]))
    out.append(("scene", "As the town grows"))
    out += [say(f"at {k} people", r["growth"][k]) for k in ("60", "150", "300", "500")]
    out.append(("scene", "When somebody goes missing"))
    M = [("expect", "at dusk"), ("worried", "at nightfall"), ("checkWork", "after looking where they work"), ("searching", "going from door to door"),
         ("ask", "asking somebody"), ("askNo", "when nobody has seen anything"), ("askClue", "when somebody has"), ("suspect", "starting to suspect"),
         ("edge", "calling at the edge of the trees"), ("found", "if they are found"), ("known", "if they are dead"), ("confront", "to the one who did it"),
         ("unresolved", "if nobody ever finds out")]
    out += [say(h, r["missing"][k]) for k, h in M if k in r["missing"]]
    extra = set(r["missing"]) - {k for k, _ in M}
    assert not extra, extra
    out.append(("scene", "The law, and the years after"))
    out += [say({"abolition": "if nobody may own anybody", "marriage": "if a law is made about who may marry"}[k], v) for k, v in r["law"].items()]
    leg = r.get("legacy")
    out += [say("to his heir", leg)] if isinstance(leg, str) else []
    left = set(r) - {"repeat", "growth", "promiseBroken", "missing", "law", "legacy"}
    assert not left, left
    return out


def gil_blocks():
    q = next(q for q in QUESTS["quests"] if q["owner"] == "crew.gil")
    out = quest_blocks(q)
    return out + [("scene", "If he never pays"), ("told", QUESTS["gil"]["sold"]), ("scene", "If he pays it all"), ("told", QUESTS["gil"]["paid"])]


def promise_blocks():
    rows = [["To", "The promise", "Kept when", "Broken when"]]
    for p in TALK["promises"].values():
        rows.append([PEOPLE[p["owner"]], p["text"], p["keptWhen"], p["brokenWhen"]])
    out = [("scene", "The promises"), ("table", rows), ("scene", "A neighbour looks for somebody")]
    s = TALK["missingOthers"]["settler"]
    out.append(("dir", "The lines of anybody outside the fourteen, when one of theirs does not come home."))
    out += [("say", "A SETTLER", "", "", t, "") for t in s.values()]
    return out


def captive_blocks():
    out = []
    for i, h in TAKEN["hostages"].items():
        out.append(("scene", PEOPLE[i]))
        out += exchange(h)
    return out


def people_blocks():
    """docs/plans/ISLAND-PEOPLE.md, "Their lines": how each of the fourteen talks to Lisuna."""
    src = read("docs/plans/ISLAND-PEOPLE.md")
    src = src[src.index("## Their lines"):]
    out = [("callout", "HOW IT WORKS", one(src.split("\n\n")[1]))]
    how = {k: k.lower() for k in ("Warm", "Neutral", "Cold", "Hate", "Grudging", "Worried")}
    how["Day 3"] = "on the third day"
    for part in re.split(r"\n### ", src)[1:]:
        head, body = part.split("\n", 1)
        m = re.match(r"^(.*?) \((.*?)\)$", head.strip())
        name = m.group(1) if m.group(2) == m.group(1).split()[0] else f"{m.group(1)} ({m.group(2)})"
        me = (m.group(2)).upper()
        out.append(("scene", name))
        for l in body.split("\n"):
            if not l.strip():
                continue
            if l.startswith("## "):
                break
            m = re.match(r"^(\s*)- (?:\*\*(.+?):\*\*|(She .+?|[A-Z]\w+):)\s*(.*)$", l)
            assert m, l
            sub, label, lead, t = bool(m.group(1)), m.group(2), m.group(3), m.group(4)
            if label in how:
                out.append(("say", me, "", how[label], t, "") if re.search("[“”]", t) else ("dir", t))
            elif label == "Asks":
                out.append(("branch", "Something to help with"))
                out.append(("say", me, "", "asking", t, ""))
            elif label in ("Kind", "Sharp"):
                out.append(("branch", "If Lisuna is " + label.lower()))
                a, _, b = t.partition(": ")
                assert a == "Lisuna", l
                out.append(("say", "LISUNA", "", "", b, ""))
            elif sub and lead and lead.startswith("She "):
                out.append(("say", me, "", "if Lisuna" + lead[3:], t, "") if re.search("[“”]", t) else ("dir", t))
            elif sub and lead:
                out.append(("say", me, "", "", t, "") if re.search("[“”]", t) else ("dir", t))
            else:
                raise SystemExit("ISLAND-PEOPLE.md: " + l)
    return out


# ---------------------------------------------------------------------------------------------------------------------
# The book: parts, acts, chapters, scenes, with their numbers
# ---------------------------------------------------------------------------------------------------------------------

LEADS = {"Why it matters", "It changes every time", "One person at a time", "It is optional, and it is hers", "It is optional, and it can be missed",
         "She does nothing wrong", "What makes this one different", "What it is not", "What it is about", "The later part"}
MAKERS = {"Scene contract", "Language rule"}
KEEP_LANGUAGE = {"the-sisters", "two-steps-out", "the-sisters-free-on-paper", "what-did-he-say", "what-you-paid-for", "four-men", "the-names-on-the-list", "the-hungry-men"}


def load(ch):
    """Fill one chapter with its blocks."""
    k = ch["kind"]
    ch.setdefault("lead", [])
    if k == "docx":
        path, = [f for f in glob.glob(rel("docs/scripts", ch["file"], "*Playable*.docx"))]
        front, blocks, after = docx_blocks(path)
        ch["blocks"] = slice_scenes(blocks, ch.get("cut"), ch.get("take"))
        ch["after_table"] = after if not ch.get("take") else []
        ch["about"] = ch.get("about") or front["about"]
        ch["where"] = "docs/scripts/" + ch["file"]
        for key, v in front.items():
            if key in ("title", "subtitle", "about") or key in MAKERS and not (key == "Language rule" and ch["id"] in KEEP_LANGUAGE):
                continue
            if key in LEADS or key == "Language rule":
                ch["lead"].append((key, v))
            else:
                ch["cast"] = (v if key == "Who is in it" else f"{key}: {v}")
        if ch.get("take"):
            ch["lead"] = []
    elif k == "text":
        src, ch["blocks"] = text_blocks(ch["file"])
        ch["sources"] = src
        ch["where"] = ", ".join(src)
    elif k == "person":
        i = "orig." + ch["key"]
        ch["title"] = PEOPLE[i]
        cast = dict(x for _, g in book.CAST for x in g)
        ch["about"] = cast[PEOPLE[i]].split(". ", 1)[1] if re.match(r"\d+\. ", cast[PEOPLE[i]]) else cast[PEOPLE[i]]
        ch["blocks"] = person_blocks(ch["key"])
        ch["where"] = "game/story/dialogue/originals-m1.json, game/story/quests/quests-v115.json"
    elif k == "gil":
        ch["blocks"], ch["where"] = gil_blocks(), "game/story/quests/quests-v115.json"
    elif k == "promises":
        ch["blocks"], ch["where"] = promise_blocks(), "game/story/dialogue/originals-m1.json"
    elif k == "captives":
        ch["blocks"], ch["where"] = captive_blocks(), "game/story/quests/hostages-v115.json"
    elif k == "people":
        ch["blocks"], ch["where"] = people_blocks(), "docs/plans/ISLAND-PEOPLE.md"
    return ch


def assemble():
    b = copy.deepcopy(dict(story=book.STORY, unfinished=book.UNFINISHED, concepts=book.CONCEPTS))
    index, n = {}, 0
    for act in b["story"]:
        for ch in act["chapters"]:
            if ch["kind"] == "sign":
                continue
            n += 1
            ch["no"], ch["act"] = str(n), act
            index[ch["id"]] = load(ch)
    for key, letter in (("unfinished", "U"), ("concepts", "C")):
        n = 0
        for act in b[key]:
            for ch in act["chapters"]:
                n += 1
                ch["no"], ch["act"] = f"{letter}{n}", act
                index[ch["id"]] = load(ch)
    return b, index


# ---------------------------------------------------------------------------------------------------------------------
# Checks: nothing dropped, nothing invented
# ---------------------------------------------------------------------------------------------------------------------

def flat(t):
    t = unicodedata.normalize("NFC", t)
    t = re.sub(r"</?[a-z][a-z0-9]{0,9}(?:\s[^<>]{0,120})?/?>|\\u([0-9a-fA-F]{4})|\\n|\\", lambda m: chr(int(m[1], 16)) if m[1] else " ", t)
    return re.sub(r"[\W_]+", " ", t).strip().lower()


def check(index):
    """Every screenplay is in the book once and whole; every line copied out of the code is really in the code."""
    bad = 0
    want = {os.path.relpath(f, ROOT) for f in glob.glob(rel("docs/scripts/**/*Playable*.docx"), recursive=True)}
    have = collections.Counter(c["where"] for c in index.values() if c["kind"] == "docx")
    for f in sorted(want):
        if not have[os.path.dirname(f)]:
            print("NOT IN THE BOOK:", f)
            bad += 1
    for f in sorted(glob.glob(os.path.join(HERE, "text/*.txt"))):
        if os.path.basename(f)[:-4] not in {c.get("file") for c in index.values()}:
            print("NOT IN THE BOOK:", f)
            bad += 1
    cache, loose = {}, []
    for c in index.values():
        if c["kind"] != "text":
            continue
        for p in c["sources"]:
            if p not in cache:
                cache[p] = " " + flat(read(p)) + " "
        hay = " ".join(cache[p] for p in c["sources"])
        for b in c["blocks"]:
            words = {"say": [b[4], b[5]] if b[0] == "say" else [], "told": [b[1]], "choice": [b[1]]}.get(b[0], [])
            for t in words:
                for piece in re.split(r"[.!?…]+[”\"’]?\s+|\((?:the|a|name|The)[^)]*\)|\s/\s", t):
                    f = flat(piece)
                    if f and f" {f} " not in hay:
                        loose.append((c["file"], piece))
    for f, t in loose:
        print(f"not word for word in its source: {f}: {t}")
    print(f"{len(want)} screenplays, {len(glob.glob(os.path.join(HERE, 'text/*.txt')))} text files, {len(index)} chapters; "
          f"{bad} missing, {len(loose)} pieces not word for word")
    return bad, loose


# ---------------------------------------------------------------------------------------------------------------------
# Layout. Paragraphs are written straight as Word XML; the styles are made with python-docx.
# ---------------------------------------------------------------------------------------------------------------------

BODY, LABEL = "Cambria", "Calibri"
INK, SOFT, RED, BLUE, GREEN, OCHRE = "1E1B18", "6B645C", "8C2F1B", "2F5673", "3E6B4F", "8A6116"
PARTS = [("part1", "Part One", "The Story"), ("part2", "Part Two", "Unfinished Scripts"),
         ("part3", "Part Three", "Concepts for Later Story"), ("part4", "Part Four", "Find Anything")]
OPEN_LABELS = {"TO SETTLE", "TWO THINGS TO SETTLE", "OPEN FOR JESSIE", "JESSIE TO DECIDE", "CLASH", "BEFORE YOU READ"}


def smart(t):
    """Straight quotes to curly ones, for the lines that came out of code."""
    t = t.replace("{name}", "[Name]")
    t = re.sub(r"tell me the name and I.ll add the line", "the name has to be chosen and the line written", t)   # a note to Jessie, in a script
    t = re.sub(r"(^|[\s(\[“‘—–/])\"", r"\1“", t).replace('"', "”")
    t = re.sub(r"(^|[\s(\[“—–/])'(?=\w)", r"\1‘", t)
    return t.replace("'", "’")


def run(t, **f):
    """One run. b bold, i italic, c colour, z size in half points, f font, caps small capitals."""
    pr = ""
    if f.get("f"):
        pr += f'<w:rFonts w:ascii="{f["f"]}" w:hAnsi="{f["f"]}" w:cs="{f["f"]}"/>'
    if f.get("b"):
        pr += "<w:b/>"
    if f.get("i"):
        pr += "<w:i/>"
    if f.get("caps"):
        pr += "<w:smallCaps/>"
    if f.get("c"):
        pr += f'<w:color w:val="{f["c"]}"/>'
    if f.get("z"):
        pr += f'<w:sz w:val="{f["z"]}"/><w:szCs w:val="{f["z"]}"/>'
    pr = f"<w:rPr>{pr}</w:rPr>" if pr else ""
    body = "<w:br/>".join(f'<w:t xml:space="preserve">{escape(x)}</w:t>' if x else "" for x in t.split("\n"))
    return f"<w:r>{pr}{body.replace('<w:br/>', '</w:r><w:r>' + pr + '<w:br/>')}</w:r>"


TAB = "<w:r><w:tab/></w:r>"


def par(style, *runs, extra=""):
    return f'<w:p><w:pPr><w:pStyle w:val="{style}"/>{extra}</w:pPr>{"".join(runs)}</w:p>'


class Book:
    def __init__(self, pages):
        self.pages, self.x, self.heads, self.mark = pages, [], [], 100
        self.saying, self.open = collections.OrderedDict(), []

    # -- headings and links
    def head(self, level, text, anchor=None, shown=None, extra=""):
        self.mark += 1
        anchor = anchor or f"h{self.mark}"
        self.heads.append((level, text, anchor))
        body = shown or run(text)
        self.x.append(par(f"Heading{level}", f'<w:bookmarkStart w:id="{self.mark}" w:name="{anchor}"/>', body, f'<w:bookmarkEnd w:id="{self.mark}"/>', extra=extra))
        return anchor

    def page(self, anchor):
        return str(self.pages.get(anchor, 888))

    def ref(self, anchor, **f):
        """The page number of a heading, as a live field that Word can refresh."""
        z = run("X", **f)
        pr = re.search(r"<w:rPr>.*?</w:rPr>", z)
        pr = pr.group(0) if pr else ""
        r = lambda x: f"<w:r>{pr}{x}</w:r>"
        return (r('<w:fldChar w:fldCharType="begin"/>') + r(f'<w:instrText xml:space="preserve"> PAGEREF {anchor} \\h </w:instrText>') +
                r('<w:fldChar w:fldCharType="separate"/>') + r(f"<w:t>{self.page(anchor)}</w:t>") + r('<w:fldChar w:fldCharType="end"/>'))

    def link(self, anchor, *runs):
        return f'<w:hyperlink w:anchor="{anchor}" w:history="1">{"".join(runs)}</w:hyperlink>'

    def add(self, style, *runs, **k):
        self.x.append(par(style, *runs, **k))

    def table(self, rows, widths, head=True, style="Cell", size=None, shade_first=False):
        """rows of cells; a cell is text, or ready runs, or a list of ready paragraphs."""
        total = sum(widths)
        line = lambda s: "".join(f'<w:{e} w:val="single" w:sz="4" w:space="0" w:color="{s}"/>' for e in ("top", "left", "bottom", "right", "insideH", "insideV"))
        o = [f'<w:tbl><w:tblPr><w:tblW w:w="{total}" w:type="dxa"/><w:tblBorders>{line("CFC8BE")}</w:tblBorders><w:tblLayout w:type="fixed"/>'
             '<w:tblCellMar><w:top w:w="50" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'
             + "".join(f'<w:gridCol w:w="{w}"/>' for w in widths) + "</w:tblGrid>"]
        for i, row in enumerate(rows):
            top = head and i == 0
            o.append("<w:tr><w:trPr><w:cantSplit/>" + ("<w:tblHeader/>" if top else "") + "</w:trPr>")
            for j, w in enumerate(widths):
                c = row[j] if j < len(row) else ""
                shade = "EDE6DB" if top else ("F7F3ED" if shade_first and j == 0 else "")
                pr = f'<w:tcW w:w="{w}" w:type="dxa"/>' + (f'<w:shd w:val="clear" w:color="auto" w:fill="{shade}"/>' if shade else "")
                if isinstance(c, list):
                    body = "".join(c)
                else:
                    ready = c.startswith("<w:")
                    body = par(style, c if ready else run(smart(c), b=top or (shade_first and j == 0)), extra="<w:keepNext/>" if top else "")
                o.append(f"<w:tc><w:tcPr>{pr}</w:tcPr>{body}</w:tc>")
            o.append("</w:tr>")
        o.append("</w:tbl>")
        self.x.append("".join(o))
        self.add("After")

    # -- the script itself
    def blocks(self, ch):
        n, before = 0, None
        for b in ch["blocks"]:
            k = b[0]
            again, before = k == "say" and before == b[1:3], b[1:3] if k == "say" else None
            if k == "scene":
                n += 1
                t = smart(b[1])
                self.head(4, f"{ch['no']}.{n}  {t}", shown=run(f"{ch['no']}.{n}", c=RED) + run("  " + t))
            elif k == "branch":
                self.head(5, smart(b[1]))
            elif k == "dir":
                self.add("Direction", run(smart(b[1])))
            elif k == "note":
                label = b[1]
                kind = "Cue"
                if label.startswith("DIRECTOR"):
                    kind = "Camera"
                m = re.match(r"^(GAMEPLAY CUE|DIRECTOR) (\w+)\s*(?:/\s*(.*))?$", label)
                if m:
                    label = ("Gameplay " if m[1][0] == "G" else "Camera ") + m[2] + (". " + m[3] if m[3] else "")
                elif label in ("Implementation", "Memory"):
                    label = {"Implementation": "Note", "Memory": "Remembered"}[label]
                self.add(kind, (run(label.rstrip(".:") + ".  ", b=True, c=GREEN if kind == "Cue" else BLUE) if label else "") + run(smart(b[2])))
                if b[1].startswith("Question for Jessie"):
                    self.open.append((ch, "Question", b[2]))
            elif k == "say":
                self.say(ch, *b[1:], again=again)
            elif k == "choice":
                self.add("Choice", run("▸  ", c=RED) + run(smart(b[1])))
            elif k == "told":
                self.add("Told", run(smart(b[1])))
            elif k == "callout":
                self.add("Callout", run(b[1].capitalize() + ".  ", b=True, c=OCHRE) + run(smart(b[2])))
                if b[1] in OPEN_LABELS:
                    self.open.append((ch, b[1].capitalize(), b[2]))
            elif k == "tag":
                c = {"Decided": GREEN, "Proposed": BLUE, "Open": RED}[b[1]]
                self.add("Tag", run(b[1], b=True, c=c) + TAB + run(smart(b[2])))
            elif k == "table":
                self.rows(b[1])

    def rows(self, rows):
        cols = max(len(r) for r in rows)
        cell = lambda r, j: r[j] if j < len(r) else ""
        weight = [min(60, max(len(cell(r, j)) for r in rows)) for j in range(cols)]
        least = [max(900, 260 + 105 * max((len(w) for r in rows for w in cell(r, j).split()), default=1)) for j in range(cols)]
        widths = least
        spare = 9360 - sum(least)
        if spare > 0:
            widths = [l + int(spare * w / sum(weight)) for l, w in zip(least, weight)]
        widths[-1] += 9360 - sum(widths)
        self.table(rows, widths)

    def say(self, ch, name, lang, how, words, eng, again=False):
        self.saying.setdefault(name, []).append(ch["id"])
        if re.match(r"^“[^“”]*”$", smart(words)):       # the script layout already says that it is spoken
            words = smart(words)[1:-1]
        if again and not how:
            self.add("Speech", run(smart(words)) + (run("\n" + smart(eng), i=True, c="4A443D") if eng else ""))
            return
        head = run(name, b=True, f=LABEL, z=19)
        tail = "  ".join(x for x in (lang, f"({how})" if how else "") if x)
        if tail:
            head += run("   " + smart(tail), f=LABEL, z=18, c=SOFT)
        body = ""
        if words:
            body += run("\n" + smart(words))
        if eng:
            body += run("\n" + smart(eng), i=True, c="4A443D")
        self.add("Speech", head, body)

    def card(self, ch, rows):
        w = [1500, 7860]
        self.table([(a, b) for a, b in rows if b], w, head=False, style="Card", shade_first=True)

    def chapter(self, ch, index):
        t = smart(ch["title"])
        self.head(3, f"{ch['no']}  {t}", anchor="c_" + ch["id"], shown=run(ch["no"], c=RED) + run("  " + t), extra="<w:pageBreakBefore/>")
        self.add("Logline", run(smart(ch["about"])))
        if ch.get("concept"):
            self.add("Source", run("From " + ch["where"]))
        else:
            rows = [("When", ch["when"]), ("You play", ch["play"]), ("Only if", ch["only"]), ("Status", ch["live"]), ("Voices", ch["voice"]),
                    ("Who is in it", ch.get("cast", "")), ("Belongs after", None), ("Still needs", ch.get("need", "")), ("Where it lives", ch["where"])]
            out = []
            for a, b in rows:
                if a == "Belongs after" and ch.get("after"):
                    o = index[ch["after"]]
                    b = self.link("c_" + o["id"], run(f"{o['no']}  {smart(o['title'])}, page ", c=BLUE), self.ref("c_" + o["id"], c=BLUE))
                out.append((a, b))
            self.card(ch, out)
        for a, b in ch["lead"]:
            self.add("Lead", run(a + ".  ", b=True) + run(smart(b)))
        self.blocks(ch)
        if ch.get("after_table"):
            self.head(5, "What this changes later")
            self.rows([["What you did", "What it changes"]] + ch["after_table"][1:])

    def sign(self, s, index):
        o = index[s["target"]]
        a = "c_" + o["id"]
        self.add("Sign", run("Not finished yet.  ", b=True, c=OCHRE) +
                 self.link(a, run(f"{o['no']}  {smart(o['title'])}", b=True, c=BLUE), run(", page ", c=BLUE), self.ref(a, c=BLUE)) + run("\n" + smart(s["text"])))

    def lines(self, items):
        """Contents lines: (style, "number  title", anchor, colour of the number)."""
        for style, text, anchor, colour in items:
            no, _, name = text.partition("  ")
            if name:
                self.add(style, self.link(anchor, run(no, c=colour), TAB, run(fold(style, name)), TAB, self.ref(anchor)))
            else:
                self.add(style, self.link(anchor, run(no), TAB, self.ref(anchor)))


ROOM = {"TOC1": (1100, 11), "TOC3": (430, 9.5), "TOC4": (980, 8.5)}      # where the title starts, and its size


def fold(style, t):
    """Break a long title in the two-column contents before it runs into its page number."""
    if style not in ROOM:
        return t
    from PIL import ImageFont
    left, size = ROOM[style]
    face = subprocess.run(["fc-match", "-f", "%{file}", "Calibri" + (":bold" if style != "TOC4" else "")], capture_output=True, text=True).stdout if style not in FACE else FACE[style]
    FACE[style] = face
    f = ImageFont.truetype(face, 100)
    room = (4440 - left) / 20 - 26
    out, line = [], ""
    for w in t.split(" "):
        if line and f.getlength(line + " " + w) * size / 100 > room:
            out.append(line)
            line = w
        else:
            line = (line + " " + w).strip()
    return "\n".join(out + [line])


FACE = {}


# ---------------------------------------------------------------------------------------------------------------------
# Styles and page furniture
# ---------------------------------------------------------------------------------------------------------------------

def style_xml():
    bar = lambda c, w=12, gap=8: f'<w:pBdr><w:left w:val="single" w:sz="{w}" w:space="{gap}" w:color="{c}"/></w:pBdr>'
    out = []

    def st(id, name, font=BODY, size=21, before=0, after=100, ind="", ppr="", rpr="", line=264, based="Normal", nxt=None, order=""):
        out.append(
            f'<w:style xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:type="paragraph" {"w:default=" + chr(34) + "1" + chr(34) if id == "Normal" else ""} w:styleId="{id}">'
            f'<w:name w:val="{name}"/>' + (f'<w:basedOn w:val="{based}"/>' if id != "Normal" else "") + (f'<w:next w:val="{nxt}"/>' if nxt else "") + '<w:qFormat/>'
            f'<w:pPr>{ppr}<w:spacing w:before="{before}" w:after="{after}" w:line="{line}" w:lineRule="auto"/>{ind}{order}</w:pPr>'
            f'<w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}" w:eastAsia="{font}"/>{rpr}<w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:style>')
    col = lambda c: f'<w:color w:val="{c}"/>'
    keep = "<w:keepNext/><w:keepLines/>"
    ol = lambda n: f'<w:outlineLvl w:val="{n}"/>'
    st("Normal", "Normal", rpr=col(INK), ppr="<w:widowControl/>")
    st("Heading1", "heading 1", size=64, before=2600, after=160, ppr=keep, rpr="<w:b/>" + col(INK), line=240, order=ol(0), nxt="Normal")
    st("Heading2", "heading 2", size=50, before=2000, after=140, ppr=keep, rpr="<w:b/>" + col(RED), line=240, order=ol(1), nxt="Normal")
    st("Heading3", "heading 3", size=38, before=0, after=100, ppr=keep, rpr="<w:b/>" + col(INK), line=240, order=ol(2), nxt="Normal")
    st("Heading4", "heading 4", size=27, before=340, after=100, ppr=keep, rpr="<w:b/>" + col(INK), line=240, order=ol(3), nxt="Normal")
    st("Heading5", "heading 5", font=LABEL, size=22, before=220, after=80, ppr=keep, rpr="<w:b/>" + col(OCHRE), line=240, order=ol(4), nxt="Normal")
    st("Front", "Front Heading", size=40, before=0, after=160, ppr=keep, rpr="<w:b/>" + col(INK), line=240)
    st("FrontSmall", "Front Small Heading", font=LABEL, size=23, before=220, after=80, ppr=keep, rpr="<w:b/>" + col(OCHRE), line=240)
    st("CoverTitle", "Cover Title", size=112, before=3400, after=0, rpr="<w:b/>" + col(INK) + '<w:spacing w:val="60"/>', line=240)
    st("CoverSub", "Cover Subtitle", size=44, before=60, after=500, rpr=col(RED), line=240)
    st("CoverText", "Cover Text", size=25, after=80, rpr=col(SOFT))
    st("Logline", "Logline", size=23, after=160, rpr="<w:i/>" + col("3A342E"))
    st("Source", "Source", font=LABEL, size=17, after=160, rpr=col(SOFT))
    st("Lead", "Lead-in", after=110)
    st("Direction", "Direction", after=110)
    st("Speech", "Speech", after=120, ppr="<w:keepLines/>", ind='<w:ind w:left="720" w:right="560"/>')
    st("Choice", "Choice", font=LABEL, size=22, before=140, after=80, ppr="<w:keepNext/><w:keepLines/>", ind='<w:ind w:left="284" w:right="560" w:hanging="284"/>', rpr="<w:b/>")
    st("Told", "Words on the Screen", after=110, ppr="<w:keepLines/>" + bar("B9AF9F", 6, 10), ind='<w:ind w:left="284" w:right="280"/>')
    st("Cue", "Gameplay Cue", font=LABEL, size=18, after=100, ppr=bar(GREEN), ind='<w:ind w:left="284"/>', rpr=col("4A443D"), line=252)
    st("Camera", "Camera Note", font=LABEL, size=18, after=100, ppr=bar(BLUE), ind='<w:ind w:left="284"/>', rpr=col("4A443D"), line=252)
    fill = lambda c: f'<w:shd w:val="clear" w:color="auto" w:fill="{c}"/>'
    st("Callout", "Callout", font=LABEL, size=19, before=60, after=160, ppr="<w:keepLines/>" + bar(OCHRE, 18) + fill("FBF4E4"), ind='<w:ind w:left="200" w:right="120"/>', line=252)
    st("Sign", "Signpost", font=LABEL, size=20, before=80, after=120, ppr="<w:keepLines/>" + bar(OCHRE, 18) + fill("FBF4E4"), ind='<w:ind w:left="200" w:right="120"/>', line=264)
    st("Tag", "Tagged Idea", after=90, ppr='<w:keepLines/><w:tabs><w:tab w:val="left" w:pos="1180"/></w:tabs>', ind='<w:ind w:left="1180" w:hanging="1180"/>')
    st("Cell", "Table Cell", font=LABEL, size=18, after=0, line=245)
    st("Card", "Card Cell", font=LABEL, size=18, after=0, line=245)
    st("After", "After Table", size=8, after=60, line=240)
    tabs = lambda left, right: f'<w:tabs><w:tab w:val="left" w:pos="{left}"/><w:tab w:val="right" w:leader="dot" w:pos="{right}"/></w:tabs>'
    W = 4440
    st("TOC1", "toc 1", font=LABEL, size=22, before=240, after=60, ppr="<w:keepNext/>" + tabs(1100, W), rpr="<w:b/>" + col(RED), ind='<w:ind w:left="1100" w:right="420" w:hanging="1100"/>', line=240)
    st("TOC2", "toc 2", font=LABEL, size=19, before=130, after=30, ppr="<w:keepNext/>" + tabs(0, W), rpr="<w:b/>" + col(OCHRE), ind='<w:ind w:right="420"/>', line=240)
    st("TOC3", "toc 3", font=LABEL, size=19, before=50, after=14, ppr=tabs(430, W), rpr="<w:b/>", ind='<w:ind w:left="430" w:right="420" w:hanging="430"/>', line=240)
    st("TOC4", "toc 4", font=LABEL, size=17, after=6, ppr=tabs(980, W), rpr=col("4A443D"), ind='<w:ind w:left="980" w:right="420" w:hanging="550"/>', line=240)
    st("List3", "Act List", font=LABEL, size=22, before=40, after=40, ppr=tabs(600, 9360), ind='<w:ind w:left="600" w:right="600" w:hanging="600"/>', line=252)
    st("Header", "header", font=LABEL, size=16, after=0, rpr=col(SOFT), ppr='<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="CFC8BE"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9360"/></w:tabs>', line=240)
    st("Footer", "footer", font=LABEL, size=18, after=0, rpr=col(SOFT), ppr='<w:tabs><w:tab w:val="right" w:pos="9360"/></w:tabs>', line=240)
    return out


def field(code, shown="", **f):
    r = run("X", **f)
    pr = re.search(r"<w:rPr>.*?</w:rPr>", r)
    pr = pr.group(0) if pr else ""
    q = lambda x: f"<w:r>{pr}{x}</w:r>"
    return (q('<w:fldChar w:fldCharType="begin"/>') + q(f'<w:instrText xml:space="preserve"> {escape(code)} </w:instrText>') +
            q('<w:fldChar w:fldCharType="separate"/>') + q(f'<w:t xml:space="preserve">{escape(shown)}</w:t>') + q('<w:fldChar w:fldCharType="end"/>'))


# ---------------------------------------------------------------------------------------------------------------------
# The whole book
# ---------------------------------------------------------------------------------------------------------------------

ALIAS = {"THE FRIAR": ["FRAY TOMÁS"], "ÁLVARO": ["MATEO ARNAL"], "MATEO": ["MATEO ARNAL"], "RALENA": ["RALENA REED, WHO IS MIRA VALE"], "MIRA": ["RALENA REED, WHO IS MIRA VALE"],
         "MIRA VALE": ["RALENA REED, WHO IS MIRA VALE"], "WENNA": ["WENNA MOSS"], "ELIN": ["ELIN VALE"], "CORRAN": ["CORRAN FEN"], "OSWIN": ["OSWIN REED"],
         "LINNET": ["LINNET MOSS"], "NALI": ["NALI BI-SOMU"], "LISUNA": ["LISUNA REED"], "HESA OR TAVI": ["HESA", "TAVI"], "HESA AND TAVI": ["HESA", "TAVI"],
         "SOREN OR TOBIN": ["SOREN MOSS", "TOBIN MOSS"]}
for _i in list(PEOPLE):
    if _i.startswith("orig.") and _i != "orig.mira-vale":
        ALIAS[first(_i).upper()] = [PEOPLE[_i].upper()]
NAMELESS = re.compile(r"^(A|AN|ANY|ONE|THE|HER|KEILAN|SOMEONE|SOMEBODY|SOMEONE|CREWMAN|MAN|MASTER|SAILOR|SETTLER|KIN,|YOU|ANYONE)\b")


def proper(n):
    if n == "NALI BI-SOMU":
        return "Nali bi-Somu"
    small = {"DE", "WHO", "IS", "OF"}
    return " ".join(w.lower() if w.strip(",") in small else "-".join(x[:1] + x[1:].lower() for x in w.split("-")) for w in n.split())


def write_body(pages, sect):
    b, index = assemble()
    k = Book(pages)
    count = dict(ch=sum(1 for a in b["story"] for c in a["chapters"] if c["kind"] != "sign"),
                 un=sum(len(a["chapters"]) for a in b["unfinished"]), co=sum(len(a["chapters"]) for a in b["concepts"]))
    end = lambda s: k.x.append(f"<w:p><w:pPr><w:pStyle w:val=\"After\"/>{sect[s]}</w:pPr></w:p>")

    # The body is written first, so the front pages can point into it.
    front, k.x = k.x, []

    def part(i, about, lists):
        a, kick, title = PARTS[i]
        k.head(1, f"{kick}  {title}", anchor=a, shown=run(kick, f=LABEL, z=26, c=RED) + run("\n" + title))
        k.add("Logline", run(about))
        lists()
        end("plain")

    def act_list(chapters):
        for c in chapters:
            if c["kind"] == "sign":
                continue
            k.lines([("List3", f"{c['no']}  {smart(c['title'])}", "c_" + c["id"], RED)])

    def story_list():
        for i, a in enumerate(b["story"], 1):
            k.lines([("List3", f"{i}  {smart(a['title'])}", "a_" + a["id"], RED)])
    part(0, "Everything that is written and in the game, in the order it plays. Where an unfinished script belongs, a signpost says so and gives its page.", story_list)
    for i, a in enumerate(b["story"], 1):
        k.head(2, f"Act {i}  {smart(a['title'])}", anchor="a_" + a["id"], shown=run(f"Act {i}", f=LABEL, z=26, c=RED) + run("\n" + smart(a["title"]), c=INK))
        k.add("Logline", run(smart(a["about"])))
        k.add("Lead", run("You play:  ", b=True) + run(smart(a["play"])))
        act_list(a["chapters"])
        end("plain")
        fresh = True
        for c in a["chapters"]:
            if c["kind"] == "sign":
                k.sign(c, index)
                continue
            k.chapter(c, index)
            if fresh:  # the section break has already turned the page
                j = max(i for i, x in enumerate(k.x) if 'w:val="Heading3"' in x)
                k.x[j] = k.x[j].replace("<w:pageBreakBefore/>", "", 1)
                fresh = False
        end("body")

    def group(which, letter):
        for g in b[which]:
            k.add("FrontSmall", run(smart(g["title"])))
            act_list(g["chapters"])
    for i, which, about in ((1, "unfinished", "Scripts that are written but not in the game yet, or not agreed yet. Each one opens with where it belongs in the story and what it still needs."),
                            (2, "concepts", "Ideas for the parts of the story that are not written. Every line says whether it is decided, proposed or still open. Decided is what Jessie has said yes to. Proposed is somebody's suggestion, and nobody has said yes to it.")):
        part(i, about, lambda: group(which, ""))
        fresh = True
        for g in b[which]:
            for c in g["chapters"]:
                k.chapter(c, index)
                if fresh:
                    j = max(i for i, x in enumerate(k.x) if 'w:val="Heading3"' in x)
                    k.x[j] = k.x[j].replace("<w:pageBreakBefore/>", "", 1)
                    fresh = False
        end("body")

    # Part Four
    back = [("f_who", "Who Speaks Where"), ("f_stand", "Where Every Script Stands"), ("f_settle", "Still to Settle"), ("f_out", "What Was Left Out")]
    part(3, "Look something up.", lambda: [k.lines([("List3", t, a, RED)]) for a, t in back])
    saying = k.saying
    k.head(3, back[0][1], anchor="f_who")
    k.add("Lead", run("Everybody with a name, and every chapter they speak in. The numbers after a chapter are pages. People without a name (a settler, a neighbour, one of the Keilan) are not listed."))
    people = collections.OrderedDict()
    for name, chapters in saying.items():
        base = re.sub(r"\s*\(.*?\)$", "", name)
        if NAMELESS.match(base) and base not in ALIAS:
            continue
        for n in ALIAS.get(base, [base]):
            for c in chapters:
                people.setdefault(n, collections.Counter())[c] += 1
    order = {c: i for i, c in enumerate(index)}
    rows = [["Name", "Lines", "Chapters"]]
    for n in sorted(people, key=lambda n: unicodedata.normalize("NFD", n)):
        cell = ""
        for c in sorted(people[n], key=order.get):
            o = index[c]
            cell += self_sep(cell) + k.link("c_" + c, run(f"{o['no']} {smart(o['title'])} ", c=INK), k.ref("c_" + c, c=RED))
        rows.append([run(proper(n), b=True), str(sum(people[n].values())), cell])
    k.table(rows, [2000, 700, 6660])

    k.head(3, back[1][1], anchor="f_stand", extra="<w:pageBreakBefore/>")
    rows = [["No.", "Script", "In the game", "Voices", "Page"]]
    for o in index.values():
        if o.get("concept"):
            continue
        rows.append([o["no"], k.link("c_" + o["id"], run(smart(o["title"]), b=True, c=INK)), o["live"], o["voice"], k.link("c_" + o["id"], k.ref("c_" + o["id"], c=BLUE))])
    k.table(rows, [640, 2700, 2900, 2420, 700])

    k.head(3, back[2][1], anchor="f_settle", extra="<w:pageBreakBefore/>")
    k.add("Lead", run("Places where two scripts disagree, or where a scene is waiting for a decision. The larger questions about the late story are in "),
          k.link("c_c-open", run(f"{index['c-open']['no']}, page ", c=BLUE), k.ref("c_c-open", c=BLUE)), run("."))
    rows = [["Chapter", "What", "Page"]]
    for o, label, t in k.open:
        rows.append([k.link("c_" + o["id"], run(f"{o['no']} {smart(o['title'])}", b=True, c=INK)), t, k.link("c_" + o["id"], k.ref("c_" + o["id"], c=BLUE))])
    k.table(rows, [2300, 6360, 700])

    k.head(3, back[3][1], anchor="f_out", extra="<w:pageBreakBefore/>")
    k.table([["What", "Where it is, and why it is not here"]] + [list(x) for x in book.LEFT_OUT], [1900, 7460])
    end("body")
    body, k.x = k.x, front

    # The front pages
    k.add("CoverTitle", run("ESMARU"))
    k.add("CoverSub", run("The Main Script"))
    k.add("CoverText", run("Every script in one book, in the order it plays."))
    k.add("CoverText", run(f"{count['ch']} chapters in the story  ·  {count['un']} unfinished scripts  ·  {count['co']} concepts for later"))
    k.add("CoverText", run(book.DATE))
    end("cover")

    k.add("Front", run("How to Use This Book"))
    k.add("FrontSmall", run("Finding things"))
    j = lambda a, t: k.link(a, run(t + ", page ", c=BLUE), k.ref(a, c=BLUE))
    for t, r in (("One chapter", run("The contents start on page 3: first every chapter, then every scene inside it. Every line is a link.")),
                 ("One person", run("The cast is on page ") + k.ref("x_cast", c=BLUE) + run(". ") + j("f_who", "Who Speaks Where") + run(" lists every chapter each of them speaks in.")),
                 ("One choice", run("The choices that move the most story are on page ") + k.ref("x_cross", c=BLUE) + run(".")),
                 ("What isn’t finished", j("part2", "Part Two") + run(". What is built and recorded: ") + j("f_stand", "Where Every Script Stands") + run(".")),
                 ("Ideas for later", j("part3", "Part Three") + run(".")),
                 ("What still clashes", j("f_settle", "Still to Settle") + run("."))):
        k.x.append(par("Tag", run(t, b=True), TAB, r, extra='<w:tabs><w:tab w:val="clear" w:pos="1180"/><w:tab w:val="left" w:pos="2100"/></w:tabs><w:ind w:left="2100" w:hanging="2100"/>'))
    k.add("Lead", run("The number at the bottom of a page is also its page in the PDF. A scene is numbered by its chapter: 12.3 is the third scene of chapter 12. In the PDF, open the bookmarks for the same list at the side. In Word, use View, Navigation Pane; if you change the text, press Ctrl+A and then F9 and the page numbers catch up."))
    k.add("FrontSmall", run("Reading a scene"))
    demo = lambda style, *r: [par(style, *r)]
    rows = [["It looks like this", "What it is"],
            [demo("Direction", run("What somebody does, or what is there.")), "What you see and hear. Nobody reads it out."],
            [demo("Speech", run("ASHA", b=True, f=LABEL, z=19) + run("   Keilan  (how she says it)", f=LABEL, z=18, c=SOFT), run("\nWhat is spoken, in the language it is spoken in."), run("\nWhat it means. This is the caption.", i=True, c="4A443D")),
             "Somebody speaks. When a scene is only written in English so far, there is one line. “Keilan gloss” means the Keilan still has to be written."],
            [demo("Choice", run("▸  ", c=RED) + run("Something the player can say or do")), "A choice. What follows it, up to the next choice, is what happens if you take it."],
            [demo("Heading5", run("If she kept his secret")).copy(), "A branch: this only happens if that is true."],
            [demo("Told", run("“Bark at my back.”")), "Words on the screen, or a note about when something plays."],
            [demo("Cue", run("Gameplay B01.  ", b=True, c=GREEN) + run("When it starts, and what the player can do.")), "How it plays. The codes match the ones in the scene’s own script."],
            [demo("Camera", run("Camera C01.  ", b=True, c=BLUE) + run("What the picture does.")), "How it is shot, and how it sounds."],
            [demo("Sign", run("Not finished yet.  ", b=True, c=OCHRE) + run("U1  The Sisters: Free on Paper", b=True, c=BLUE)), "An unfinished script belongs here. The page is where to read it."]]
    rows[4][0] = [re.sub(r'w:val="Heading5"', 'w:val="FrontSmall"', rows[4][0][0])]
    k.table(rows, [5000, 4360])
    k.add("Lead", run("Small marks in some scripts: [S Jessie] is something Jessie asked for, [P] is a proposal, [S] has a source, and [G] is a guess from sourced facts. [Name] is whoever it is about; the game fills it in."))
    k.add("Lead", run("The words are the scripts’ own and nothing in the story was changed to make this book. When a script changes, the book is made again from it."))
    end("front")

    k.add("Front", run("The Chapters"))
    end("front_open")
    for lvl, text, a in k.heads:
        if lvl <= 3 and not (lvl == 3 and a.startswith("x_")):
            k.lines([(f"TOC{lvl}", re.sub(r"^Act (\d+)  ", r"Act \1. ", text), a, RED)])
    end("two")

    k.add("Front", run("Every Scene"))
    k.lines([(f"TOC{l}", re.sub(r"^Act (\d+)  ", r"Act \1. ", t), a, SOFT if l == 4 else RED) for l, t, a in k.heads if l <= 4])
    end("two_page")

    k.mark += 1
    k.add("Front", f'<w:bookmarkStart w:id="{k.mark}" w:name="x_map"/>', run("The Story on One Page"), f'<w:bookmarkEnd w:id="{k.mark}"/>')
    rows = [["Act", "You play", "What happens", "Page"]]
    for i, a in enumerate(b["story"], 1):
        rows.append([k.link("a_" + a["id"], run(f"{i}. {smart(a['title'])}", b=True, c=INK)), a["play"], a["about"], k.link("a_" + a["id"], k.ref("a_" + a["id"], c=BLUE))])
    k.table(rows, [2250, 1500, 4910, 700])
    k.mark += 1
    k.x.append(par("Front", f'<w:bookmarkStart w:id="{k.mark}" w:name="x_cross"/>', run("The Choices That Move the Story"), f'<w:bookmarkEnd w:id="{k.mark}"/>', extra="<w:pageBreakBefore/>"))
    k.add("Lead", run("There are several hundred choices in these pages. These are the ones that change which scenes you get."))
    rows = [["The choice", "Where", "What it decides", "Felt again in"]]
    for c, t, what, later in book.CROSSROADS:
        o = index[c]
        cell = ""
        for l in later:
            cell += self_sep(cell) + k.link("c_" + l, run(f"{index[l]['no']} {smart(index[l]['title'])} "), k.ref("c_" + l, c=RED))
        rows.append([run(smart(t), b=True), k.link("c_" + c, run(f"{o['no']} {smart(o['title'])} "), k.ref("c_" + c, c=RED)), what, cell])
    k.table(rows, [2250, 1700, 2500, 2910])
    k.mark += 1
    k.x.append(par("Front", f'<w:bookmarkStart w:id="{k.mark}" w:name="x_cast"/>', run("The Cast"), f'<w:bookmarkEnd w:id="{k.mark}"/>', extra="<w:pageBreakBefore/>"))
    k.add("Lead", run("The page is where each of them first speaks. No page means they never speak in these scripts, or are only talked about."))
    for title, g in book.CAST:
        k.add("FrontSmall", run(smart(title)))
        rows = [["Name", "Who they are", "Page"]]
        for name, about in g:
            keys = [x for n in re.split(r" and ", name) for x in ALIAS.get(n.upper(), [n.upper()])]
            if name == "Mira Vale" or name == "Ralena Reed":
                keys = ["RALENA REED, WHO IS MIRA VALE"]
            if " and " in name:
                last = name.split()[-1]
                keys += [f"{n} {last}".upper() for n in name.rsplit(" ", 1)[0].split(" and ")]
            cs = [c for x in keys for c in people.get(x, ())]
            if name == "Mira Vale":
                cs = [c for c in cs if index[c]["act"]["id"] not in ("day1", "day2", "day3")]
            p = min(cs, key=order.get) if cs else None
            rows.append([run(smart(name), b=True), about, k.link("c_" + p, k.ref("c_" + p, c=BLUE)) if p else ""])
        k.table(rows, [2400, 6260, 700])
    end("front")
    k.x += body
    return k, index


def self_sep(cell):
    return run("  ·  ", c=SOFT) if cell else ""


def write_docx(pages, path):
    import docx
    from docx.oxml import parse_xml
    from docx.shared import Inches
    from lxml import etree
    d = docx.Document()
    for z in d.settings.element.findall(docx.oxml.ns.qn("w:zoom")):
        z.set(docx.oxml.ns.qn("w:percent"), "100")
    d.core_properties.title = "Esmaru: The Main Script"
    d.core_properties.author = "Esmaru"
    d.core_properties.comments = ""
    styles = d.styles.element
    mine = [parse_xml(x) for x in style_xml()]
    ids = {m.get(docx.oxml.ns.qn("w:styleId")) for m in mine}
    for s in list(styles.findall(docx.oxml.ns.qn("w:style"))):
        if s.get(docx.oxml.ns.qn("w:styleId")) in ids or s.get(docx.oxml.ns.qn("w:type")) == "paragraph":
            styles.remove(s)
    styles.extend(mine)

    kinds = ["cover", "plain", "front", "body"]
    for _ in kinds[1:]:
        d.add_section()
    secs = list(d.sections)
    W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
    fill = lambda part, xml: (part._element.clear_content() if hasattr(part._element, "clear_content") else None, [part._element.remove(c) for c in list(part._element)], part._element.append(parse_xml(xml)))
    sect = {}
    for kind, s in zip(kinds, secs):
        s.page_width, s.page_height = Inches(8.5), Inches(11)
        s.left_margin = s.right_margin = Inches(1)
        s.top_margin, s.bottom_margin = Inches(1), Inches(.9)
        s.header_distance, s.footer_distance = Inches(.5), Inches(.45)
        s.header.is_linked_to_previous = s.footer.is_linked_to_previous = False
        if kind in ("cover", "plain"):
            fill(s.header, f'<w:p {W}><w:pPr><w:pStyle w:val="Footer"/></w:pPr></w:p>')
        else:
            left, right = (run("Esmaru: The Main Script"), field('STYLEREF "Heading 3"')) if kind == "body" else (run("Esmaru"), run("The Main Script"))
            fill(s.header, f'<w:p {W}><w:pPr><w:pStyle w:val="Header"/></w:pPr>{left}{TAB}{right}</w:p>')
        fill(s.footer, f'<w:p {W}><w:pPr><w:pStyle w:val="Footer"/></w:pPr>{"" if kind == "cover" else TAB + field("PAGE", "1")}</w:p>')
        x = etree.tostring(s._sectPr, encoding="unicode")
        x = re.sub(r'\sxmlns:\w+="[^"]+"', "", x)
        sect[kind] = re.sub(r"<w:type [^>]*/>", "", x)
    turn = lambda x, t: re.sub(r"(<w:pgSz)", f'<w:type w:val="{t}"/>\\1', x, count=1)
    cols = lambda x: re.sub(r"<w:cols[^>]*/>", '<w:cols w:num="2" w:space="480"/>', x)
    f = sect["front"]
    sect = {"cover": turn(sect["cover"], "nextPage"), "plain": turn(sect["plain"], "nextPage"), "body": turn(sect["body"], "nextPage"),
            "front": turn(f, "nextPage"), "front_open": turn(f, "nextPage"), "two": turn(cols(f), "continuous"), "two_page": turn(cols(f), "nextPage")}
    k, index = write_body(pages, sect)
    ns = " ".join(f'xmlns:{p}="{u}"' for p, u in d.element.nsmap.items() if p in ("w", "r"))
    body = d.element.body
    for el in list(body):
        body.remove(el)
    last = k.x.pop()                       # the last section belongs to the body itself
    tree = etree.fromstring(f"<x {ns}>" + "".join(k.x) + re.search(r"<w:sectPr.*</w:sectPr>", last, re.S).group(0) + "</x>", etree.XMLParser(huge_tree=True))
    body.extend(list(tree))
    d.save(path)
    # drop the zip's folder entries, if any
    subprocess.run(["zip", "-qd", path, "*/"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return k, index


def to_pdf(path, out):
    opt = {"ExportBookmarks": {"type": "boolean", "value": "true"}, "OpenBookmarkLevels": {"type": "long", "value": "2"},
           "InitialView": {"type": "long", "value": "1"}, "ExportBookmarksToPDFDestination": {"type": "boolean", "value": "false"}}
    with tempfile.TemporaryDirectory() as home:
        subprocess.run(["soffice", f"-env:UserInstallation=file://{home}", "--headless", "--convert-to", "pdf:writer_pdf_Export:" + json.dumps(opt), "--outdir", out, path],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)


def outline(pdf):
    from pypdf import PdfReader
    r = PdfReader(pdf)
    num = {p.indirect_reference.idnum: i + 1 for i, p in enumerate(r.pages)}
    out = []

    def walk(x):
        for i in x:
            if isinstance(i, list):
                walk(i)
            else:
                out.append((i.title.replace("\n", " "), num[i.page.idnum]))
    walk(r.outline)
    return out, len(r.pages)


def pages_of(k, pdf):
    got, n = outline(pdf)
    squash = lambda t: re.sub(r"[\W_]+", "", t).lower()
    assert len(got) == len(k.heads), (len(got), len(k.heads))
    pages = {}
    for (l, t, a), (g, p) in zip(k.heads, got):
        assert squash(g)[-9:] == squash(t)[-9:], (g, t)
        pages[a] = p
    return pages, n


def front_pages(pdf, pages):
    """The three front pages that are not headings."""
    from pypdf import PdfReader
    r = PdfReader(pdf)
    for i in range(min(40, len(r.pages))):
        t = r.pages[i].extract_text()[:300]
        for a, w in (("x_map", "The Story on One Page"), ("x_cross", "The Choices That Move the Story"), ("x_cast", "The Cast")):
            if w in t and a not in pages:
                pages[a] = i + 1
    return pages


def build():
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        doc, pdf = os.path.join(tmp, NAME + ".docx"), os.path.join(tmp, NAME + ".pdf")
        pages = {}
        for turn in range(1, 5):
            k, index = write_docx(pages, doc)
            to_pdf(doc, tmp)
            now, n = pages_of(k, pdf)
            now = front_pages(pdf, now)
            print(f"pass {turn}: {n} pages, {len(k.heads)} headings")
            if now == pages:
                break
            pages = now
        else:
            raise SystemExit("the page numbers did not settle")
        for f in (doc, pdf):
            shutil.copy(f, OUT)
    return k, index, pages, n


if __name__ == "__main__":
    if "--check" in sys.argv:
        bad, loose = check(assemble()[1])
        raise SystemExit(1 if bad else 0)
    build()
