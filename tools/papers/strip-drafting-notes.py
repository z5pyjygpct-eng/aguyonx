"""Strip internal drafting notes from the delegate/senator tax & energy papers, then re-render the PDFs.

The papers were built (outside this repo) from HTML by WeasyPrint. Some builder runs left
data-check notes in the printed text ("Do not invent an Abstain.", "This paper does not copy
Simonds ...", "Peers may have X ...", "Keep it as X."). Those are notes to the drafter, not findings.
This tool removes only those sentences/clauses. Votes, counts, bills and dates are left as written.

Usage: python3 tools/papers/strip-drafting-notes.py SRC_HTML OUT_PDF [--html OUT_HTML]
"""
import re, sys
from bs4 import BeautifulSoup, NavigableString, Comment

# Whole sentences that are notes to the drafter.
DROP = [
    r"^(Do not|Don't|Never|Keep)\b",
    r"\b(does|do|did) not (invent|copy|backfill)\b",
    r"\bnot (invented|copied)\b",
    r"\binvent(ed|s|ing)?\b",
    r"\bcop(y|ied|ying)\b.*\bonto\b",
    r"\bonto\b",
    r"\bpeers?\b",
    r"\b(un)?flatten(ed|ing)?\b",
    r"\bDo not publish\b",
    r"\btrap\b",
]
DROP_RE = [re.compile(p, re.I) for p in DROP]
# Clauses to trim before deciding whether to drop the whole sentence.
CLAUSES = [
    (re.compile(r"[—–-]\s*do not treat a concatenated title as a single-bill position", re.I),
     "— a combined title is not read as a single-bill position"),
    (re.compile(r",?\s*named and unflattened,?", re.I), ""),
    (re.compile(r",\s*not one Nay flattened", re.I), ""),
    (re.compile(r"\s*[—–-]\s*Keep [^.]*\.", re.I), "."),
    (re.compile(r"\s*;\s*[^;.]*\bnot (invented|copied|flattened)\b[^;.]*", re.I), ""),
    (re.compile(r",?\s*and (is|are) not (copied|flattened)\b[^;.]*", re.I), ""),
    (re.compile(r";\s*it does not invent [^;.]*", re.I), ""),
    (re.compile(r";\s*keep [^;.]*", re.I), ""),
]
SPLIT = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9(\"'“])")


def clean_text(t: str) -> str:
    if not t.strip():
        return t
    lead = t[: len(t) - len(t.lstrip())]
    trail = t[len(t.rstrip()):]
    out = []
    for s in SPLIT.split(t.strip()):
        for rx, rep in CLAUSES:
            s = rx.sub(rep, s)
        if any(rx.search(s) for rx in DROP_RE):
            continue
        out.append(s)
    body = " ".join(out)
    return (lead + body + trail) if body else (lead if lead else "")


def clean_html(src: str) -> str:
    soup = BeautifulSoup(src, "html.parser")
    for node in list(soup.find_all(string=True)):
        if isinstance(node, Comment) or node.parent.name in ("style", "script", "title"):
            continue
        new = clean_text(str(node))
        if new != str(node):
            node.replace_with(NavigableString(new))
    # Drop paragraphs / list items left empty.
    for el in soup.find_all(["p", "li"]):
        if not el.get_text(strip=True) and not el.find("img"):
            el.decompose()
    return str(soup)


if __name__ == "__main__":
    src, out_pdf = sys.argv[1], sys.argv[2]
    html = clean_html(open(src, encoding="utf-8").read())
    if "--html" in sys.argv:
        open(sys.argv[sys.argv.index("--html") + 1], "w", encoding="utf-8").write(html)
    from weasyprint import HTML
    import os
    HTML(string=html, base_url=os.path.dirname(os.path.abspath(src))).write_pdf(out_pdf)
