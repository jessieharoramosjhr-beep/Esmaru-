# Complete repository file catalog

Every tracked file is indexed by domain with a role and maintenance instruction. Source order, runtime paths, binary content and original supplied briefs are preserved because dependencies and older branch handoffs refer to those paths. Briefs and the creative index provide subject navigation instead of duplicating or relocating files blindly.

- [Root](root.md): 14 files
- [Docs](docs.md): 137 files
- [Game](game.md): 424 files
- [Source](source.md): 239 files
- [Tools](tools.md): 40 files
- [Tests](tests.md): 105 files
- [Qa](qa.md): 195 files
- [Validation](validation.md): 31 files

Total cataloged paths: 1185.

Maintenance: for additions, moves and deletions, update the respective group and relevant README/brief in the same commit. For binary, generated, vendored, licensed or structured data do not insert stray instructions into the file: maintain neighboring scoped directions and this per-file entry. For hand-written creative documentation retain the inline update note. Do not edit evidence to imply different outcomes.

Run `python3 tools/check-docs.py` after staging any path or navigation change. It must pass before committing; fix missing/stale catalog rows, duplicate records and broken local links.
