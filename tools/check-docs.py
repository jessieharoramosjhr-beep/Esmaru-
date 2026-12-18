"""Read-only documentation integrity check; run after staging path changes."""
from collections import Counter
from pathlib import Path
import posixpath
import re
import subprocess
import sys
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
GROUPS = ("root", "docs", "game", "source", "tools", "tests", "qa", "validation")
LINK = re.compile(r"\[[^\]]+\]\(([^)]+)\)")
ROW = re.compile(r"^\| \[([^\]]+)\]\(([^)]+)\) \| ([^|]+) \| ([^|]+) \|$")


def main():
    tracked = set(subprocess.check_output(
        ["git", "ls-files", "-z"], cwd=ROOT
    ).decode().rstrip("\0").split("\0"))
    directories = {str(parent) for file in tracked for parent in Path(file).parents}
    seen, problems = Counter(), []
    counts = {}
    for group in GROUPS:
        catalog = ROOT / "docs/catalog" / (group + ".md")
        if not catalog.is_file():
            problems.append(f"missing catalog: {catalog.relative_to(ROOT)}")
            continue
        count = 0
        for line in catalog.read_text(encoding="utf-8").splitlines():
            if not line.startswith("| ["):
                continue
            match = ROW.fullmatch(line)
            if not match:
                problems.append(f"invalid role/maintenance row in {group}: {line[:160]}")
                continue
            path, target, role, instruction = match.groups()
            seen[path] += 1
            count += 1
            expected_group = path.split("/")[0] if "/" in path and path.split("/")[0] in GROUPS[1:] else "root"
            if expected_group != group:
                problems.append(f"{path}: belongs in {expected_group}, not {group}")
            if posixpath.normpath(posixpath.join("docs/catalog", unquote(target))) != path:
                problems.append(f"{path}: catalog link points elsewhere")
            if not role.strip() or not instruction.strip():
                problems.append(f"{path}: missing role or maintenance instruction")
        counts[group] = count
    problems.extend("uncataloged path: " + x for x in sorted(tracked - set(seen)))
    problems.extend("stale catalog path: " + x for x in sorted(set(seen) - tracked))
    problems.extend("duplicate catalog path: " + x for x, n in seen.items() if n != 1)
    overview = (ROOT / "docs/catalog/README.md").read_text(encoding="utf-8")
    for group, n in counts.items():
        if f"({group}.md): {n} files" not in overview:
            problems.append(f"catalog overview count for {group} should be {n}")
    if f"Total cataloged paths: {len(tracked)}." not in overview:
        problems.append(f"catalog overview total should be {len(tracked)}")
    # Current navigation and guides. Archived transcripts may contain original historical links.
    for file in sorted(tracked):
        if not file.endswith(".md"):
            continue
        if not (file in {"README.md", "AGENTS.md", "docs/INDEX.md"} or
                file.startswith(("docs/briefs/current/", "docs/catalog/", "docs/handoffs/")) or
                file.endswith(("/README.md", "/AGENTS.md"))):
            continue
        if not (ROOT / file).is_file():
            continue  # sparse checkout: repository path is still checked in the catalog
        text = (ROOT / file).read_text(encoding="utf-8")
        for target in LINK.findall(text):
            if re.match(r"^[a-z][a-z0-9+.-]*:", target, re.I) or target.startswith("#"):
                continue
            target = unquote(target.split("#", 1)[0])
            if not target:
                continue
            resolved = posixpath.normpath(posixpath.join(posixpath.dirname(file), target))
            if resolved not in tracked and resolved not in directories:
                problems.append(f"{file}: unresolved local link {target}")
    if problems:
        print("\n".join(problems), file=sys.stderr)
        return 1
    print(f"Documentation integrity OK: {len(tracked)} tracked files, "
          f"{len(seen)} unique catalog rows; current navigation links resolved.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
