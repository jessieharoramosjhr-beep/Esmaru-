# Documentation instructions

Follow root AGENTS.md and CLAUDE.md. For every creative and gameplay task, first read [INDEX.md](INDEX.md), [current briefs](briefs/current/README.md), [Decisions](briefs/current/DECISIONS.md), and the topic's specific detailed primary sources. Use the catalog to find any unindexed legacy path.

1. Keep one canonical location for each fact or asset. Living briefs are cross-topic summaries; exact scene lines, definitions, images, research and implementation evidence belong in their linked primary files.
2. Label author decisions, historical sources, inferences, code, test results and open questions separately. Add date/source and impacted files. Never promote a draft just because it exists.
3. Every hand-maintained documentation file should include its purpose/topic, canonical sources, cross-brief links and update instructions. New files belong in the relevant topic folder; index them before considering the work complete. Keep useful older records marked archive rather than deleting.
4. Keep original PDFs/DOCX, licensed art/audio, captured assets and generated dictionary unchanged by hand. Searchable text companions are generated reference copies; update the original/version and regenerate rather than editing the copy. See briefs/README.md.
5. Do not change source/build or runtime filenames simply to group documents. Many paths are referenced by code/tests and branch handoffs. For an intentional move update all callers and links, preserve backwards discovery and run the real affected tests.
6. For any subject change, update the applicable current brief and detailed source in the same commit, and Decisions for author-approved changes. If a file name changes, refresh docs/catalog and all inbound links. Keep the handoff current; push completed pieces on the current branch and verify. Never fast-forward main without Jessie explicitly asking.

Suggested new file header: **Topic / purpose • status • primary sources • affected briefs • maintenance instructions**. For binary files and syntax-sensitive/generated files, use a neighboring README and catalog entry rather than adding text that would corrupt the format.

After staging documentation or file-path changes, run `python3 tools/check-docs.py` from repo root. Fix every catalog and local navigation failure.
