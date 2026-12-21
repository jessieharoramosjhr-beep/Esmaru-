#!/usr/bin/env python3
"""Generate the navigable repository inventory from the staged Git index.

Use: python3 tools/catalog-repo.py [--check]
Optional --snapshot path reads a Git recursive-tree JSON export (for verification
without cloning binary assets). Generated inventory files are excluded.
"""
import argparse
import csv
import io
import json
import os
from pathlib import Path
from collections import defaultdict
import subprocess
from urllib.parse import quote

PREFIX = "docs/production/inventory/"
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / PREFIX

def from_index():
    rows = {}
    raw = subprocess.check_output(["git", "ls-files", "--stage", "-z"], cwd=ROOT)
    for line in raw.decode("utf-8").split("\0"):
        if not line:
            continue
        meta, path = line.split("\t", 1)
        mode, sha, stage = meta.split()
        if stage != "0":
            raise SystemExit("Resolve index conflicts before cataloging: " + path)
        if not path.startswith(PREFIX):
            rows[path] = (mode, sha)
    blobs = sorted({sha for mode, sha in rows.values() if mode != "160000"})
    sizes = {}
    if blobs:
        result = subprocess.run(
            ["git", "cat-file", "--batch-check=%(objectname) %(objectsize)"],
            cwd=ROOT, check=True, input="\n".join(blobs) + "\n",
            capture_output=True, text=True)
        for line in result.stdout.splitlines():
            sha, size = line.split()
            if not size.isdigit():
                raise SystemExit("Missing Git object: " + sha)
            sizes[sha] = int(size)
    return [(path, sizes.get(sha, 0), sha) for path, (mode, sha) in rows.items()]

def from_snapshot(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    if data.get("truncated"):
        raise SystemExit("Refusing truncated tree snapshot")
    return [(x["path"], x.get("size", 0), x["sha"]) for x in data["tree"]
            if x["type"] in ("blob", "commit") and not x["path"].startswith(PREFIX)]

def category(path):
    p = path.split("/")
    if len(p) == 1:
        return "root"
    if p[:2] == ["game", "audio"] and len(p) > 3:
        return "/".join(p[:3])
    if p[0] in ("docs", "source", "game", "tools") and len(p) > 2:
        return "/".join(p[:2])
    return p[0]

def render(rows):
    groups = defaultdict(list)
    for path, size, sha in sorted(rows):
        groups[category(path)].append((path, size, sha))
    index = ["# Complete tracked file inventory", "", "[Production library](../README.md)",
             "", "Generated from the Git index (or verified recursive tree). Every tracked path is listed except the generated inventory directory itself. Blob sizes are not packed Git storage sizes. Use the branch map for paths on other branches.",
             "", "[Machine-readable CSV](files.csv)", "",
             "| Folder | Files | Blob bytes |", "|---|---:|---:|"]
    outputs = {}
    for group, entries in sorted(groups.items()):
        slug = group.replace("/", "--") + ".md"
        index.append(f"| [{group}]({slug}) | {len(entries)} | {sum(x[1] for x in entries)} |")
        lines = ["# " + group, "", "[Inventory](README.md)", "",
                 "| Path | Bytes |", "|---|---:|"]
        for path, size, _ in entries:
            target = quote(os.path.relpath(ROOT / path, OUT), safe="/")
            label = path.replace("|", "\\|")
            lines.append(f"| [{label}]({target}) | {size} |")
        outputs[slug] = "\n".join(lines) + "\n"
    index.append(f"| **Total** | **{len(rows)}** | **{sum(x[1] for x in rows)}** |")
    outputs["README.md"] = "\n".join(index) + "\n"
    stream = io.StringIO(newline="")
    writer = csv.writer(stream, lineterminator="\n")
    writer.writerow(["path", "category", "blob_bytes", "git_object_sha"])
    for path, size, sha in sorted(rows):
        writer.writerow([path, category(path), size, sha])
    outputs["files.csv"] = stream.getvalue()
    return outputs

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--snapshot")
    args = parser.parse_args()
    rows = from_snapshot(args.snapshot) if args.snapshot else from_index()
    outputs = render(rows)
    old = {p.name for p in OUT.glob("*") if p.is_file()}
    if args.check:
        stale = sorted(old ^ set(outputs))
        stale += [name for name, value in outputs.items()
                  if name in old and (OUT / name).read_text(encoding="utf-8") != value]
        if stale:
            raise SystemExit("Catalog is stale: " + ", ".join(stale))
        print(f"OK: {len(rows)} tracked paths in {len(outputs)} catalog files")
        return
    OUT.mkdir(parents=True, exist_ok=True)
    for name in old - set(outputs):
        # This folder is reserved for generated inventory files only.
        if name.endswith(".md") or name == "files.csv":
            (OUT / name).unlink()
        else:
            raise SystemExit("Unexpected file in generated inventory: " + name)
    for name, value in outputs.items():
        (OUT / name).write_text(value, encoding="utf-8", newline="")
    print(f"Cataloged {len(rows)} tracked paths in {len(outputs)} files")

if __name__ == "__main__":
    main()
