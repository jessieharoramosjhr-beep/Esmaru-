# Repository organization handoff

Purpose: Jessie asked to organize the files, prevent agents missing creative information and create living Game Bible, language, art, scripts and other briefs. The organization branch starts from the latest gameplay/first-light-landing commit 2205c61; main has not been changed.

Current approach: keep existing source, runtime, asset and detailed document paths, since many are referenced in code, tests, build/export tools and handoffs. Add a unified topic library, living briefs, searchable text companions for supplied binary briefs, per-document maintenance rules and full file catalog. Do not duplicate authoritative facts; sources remain linked, and original files remain unchanged. This is documentation only.

Next: verify original brief bytes, source modules and runtime assets are unchanged; confirm links and every pre-existing tracked file is in the catalog; validate local README instructions and the branch diff. Push each coherent checkpoint and verify remote ref. Do not publish main or claim a gameplay test from a documentation check.

## First checkpoint — living briefs and full library

Created a root README and creative index; ten living briefs (including decisions); seven searchable archival source companions; scoped instructions for major folders; per-document maintenance notes and complete role/action catalog covering 1,148 tracked paths including new documents. The original PDF/DOCX files and all code, runtime paths, binaries and generated data are untouched. A static check of the staged tree found zero missing local link targets and exact catalog/path equality; git diff --cached --check passed. The staged changes are exclusively Markdown/text, no removed or renamed original paths. No game regression was run because the work does not change game assets or code. The original supplied briefs were opened and inspected before writing the current versions.

## Follow-up — keep future indexes accurate

The first checkpoint is pushed as 351fd55 on docs/repository-organization. Added a read-only documentation integrity checker (tools/check-docs.py), and made it part of the root documentation workflow. New catalog total: 1,149 files.

Verification: checker passes on 1,149 staged paths. A temporarily staged uncataloged file was correctly rejected (exit 1), then removed; the clean check passed again. No runtime/gameplay files changed.
