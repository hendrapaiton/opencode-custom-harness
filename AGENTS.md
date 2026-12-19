# Everything OpenCode — Project Instructions

OpenCode V2 toolkit: agents, commands, skills, rules, hooks, MCP configs.
Full component reference and install instructions: [README.md](README.md).

## Always-on rules

The files in `rules/` are loaded on every session via the `instructions`
array in `opencode.jsonc`. If you copied only `.opencode/` into a project
without `opencode.jsonc`, treat these as mandatory anyway:

- **Immutability**: never mutate objects/arrays; return new values.
- **No `console.log`** in production code; no hardcoded secrets; validate inputs.
- **TDD**: write failing tests first; 80% minimum coverage.
- **Git**: conventional commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`); never commit to `main` directly.
- **File size**: many small files; 200–400 lines typical, 800 max.

## Agents (`.opencode/agents/`)

Launch independent subagents in parallel via the subagent tool:

| Agent | Mode | Access |
|---|---|---|
| `planner` | subagent | read-only (edit/shell/subagent denied) |
| `architect` | subagent | read-only (edit/shell/subagent denied) |
| `tdd-guide` | subagent | edit + shell (push asks) |
| `code-reviewer` | subagent | read-only review (edit denied, shell asks) |
| `security-reviewer` | subagent | read-only analysis (edit denied, shell asks) |
| `build-error-resolver` | subagent | edit + shell (push asks) |
| `e2e-runner` | subagent | edit + shell (push asks) |
| `refactor-cleaner` | subagent | edit + shell (push asks) |
| `doc-updater` | subagent | edit + shell (push asks) |
| `dev` | primary | implementation mode |
| `mode-review` | primary | review mode (edit/shell denied) |
| `mode-research` | primary | exploration mode (edit/shell denied) |

## Standard workflow for a new feature

1. `/plan` — planner restates requirements, surfaces risks, waits for confirmation
2. `/tdd` — interfaces + failing tests first (RED), minimal code (GREEN)
3. `/verify` — build, types, lint, tests+coverage, security scan, diff review
4. `/code-review` — review before PR
5. `/checkpoint` — save state so the next session can resume

Debugging a broken build: `/build-fix`. Extracting reusable patterns from a
session: `/learn`. Checkpoint state is logged to `.opencode/checkpoints.log`.

## Automation (native config, no shell hooks)

- Formatting on edit → `"formatter": true`
- Compaction → `"compaction"` config (automatic, keep-tail + buffer)
- `git push` and external directories → permission rules with `effect: ask`
- Optional session-hygiene plugin (tool-call counting + `console.log` check):
  `plugins/everything-hooks`, opt-in — see its README

## Skills (`.opencode/skills/`)

Load with the `skill` tool or by `@skill-id` mention when relevant:
`backend-patterns`, `frontend-patterns`, `coding-standards`, `tdd-workflow`,
`security-review`, `clickhouse-io`, `continuous-learning`, `strategic-compact`,
`verification-loop`, `eval-harness`, `project-guidelines-example`.

## Conventions for this template repo

- One component per file; keep `.opencode/` the single source of truth.
- New agents must declare `description`, `mode`, and least-privilege
  `permissions`; new skills must have `name` (matching the directory slug)
  + `description`; new commands must have `description`.
- Reviewer/research agents stay read-only by permission, not just by prompt.
- No real secrets in config: MCP credentials come from `{env:...}` references.
- Keep MCP servers disabled by default; enable fewer than 10 per project.
- OpenCode-native only — provenance lives solely in `README.md`.
