# Hooks System (OpenCode V2)

OpenCode has no shell-script hooks. Automation is native config plus,
optionally, a plugin:

## Native equivalents (in `opencode.jsonc`)

- **Prettier / auto-format after edit** → `"formatter": true` (built in, no shell string)
- **PreCompact / strategic compaction** → `"compaction": { "auto": true, "keep": ..., "buffer": ... }`
- **git push review** → permission rule: `shell` + `git push *` → `effect: ask`
- **External directory access** → permission rule: `external_directory: *` → `effect: ask`

## Optional plugin (`plugins/everything-hooks`, opt-in)

Enable by uncommenting the `plugins` entry in `opencode.jsonc`. It provides:

- **Tool-call counting** — suggests `/checkpoint` + compaction at phase
  boundaries
- **console.log warning** — after an edit to a JS/TS file, reports any
  `console.log` lines

Deliberately NOT included: tmux-blocking checks (Unix-only, break Windows) and
per-edit `tsc --noEmit` (too slow; run it via `/verify` instead). There is no
session-end hook — session lifecycle is OpenCode's job; use `/checkpoint`
to persist state explicitly.

## Permissions

Least-privilege, declared per agent in `.opencode/agents/*.md` frontmatter
(`permissions:`) and globally in `opencode.jsonc`:

- Enable broad permissions only for trusted, well-defined plans
- Keep exploratory/research agents read-only (`edit`/`shell` denied)
- Never bypass the `ask` rules for `git push` and external directories

## todowrite Best Practices

Use the todowrite tool to:
- Track progress on multi-step tasks
- Verify understanding of instructions
- Enable real-time steering
- Show granular implementation steps

Todo list reveals:
- Out of order steps
- Missing items
- Extra unnecessary items
- Wrong granularity
- Misinterpreted requirements
