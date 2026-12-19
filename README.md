# Everything OpenCode

Inspired by and ported from the
[everything-claude-code](https://github.com/worldflowai/everything-claude-code)
toolkit (agents, skills, hooks, commands, rules, MCP configs) to
**OpenCode V2**, for
people who live in OpenCode's `build`/`plan` agents and compose specialist
subagents on top.

This repo is a complete OpenCode configuration toolkit: always-on rules,
primary mode agents, specialist subagents, slash commands, on-demand skills,
native automation config, an optional plugin, and disabled-by-default MCP
servers — all expressed in OpenCode's native shapes (`opencode.jsonc`,
`.opencode/agents`, `.opencode/commands`, `.opencode/skills`).

## What's inside

```
everything-opencode/
|-- opencode.jsonc            # schema, instructions, formatter, compaction,
|                             # permissions, MCP servers (all disabled)
|-- AGENTS.md                 # always-on orientation: rules summary, agents, workflow
|-- rules/                    # 8 rule files, loaded via "instructions"
|-- .opencode/
|   |-- agents/               # 12 agents: 9 specialists (subagent) + dev/mode-review/mode-research (primary)
|   |-- commands/             # 15 slash commands
|   `-- skills/               # 11 skills (SKILL.md + supporting files)
|-- plugins/
|   `-- everything-hooks/     # OPTIONAL plugin: session-hygiene checks
|-- docs/workflow.md          # Workflow guide
`-- .gitignore
```

## How the context is layered

- **Always-on** (~3k tokens): `AGENTS.md` + the 8 `rules/` files, loaded after
  the repo instructions on every session. Kept lean on purpose — detail lives
  in skills, not here.
- **Primary agents**: `dev`, `mode-review`, `mode-research` are switchable
  modes. Review/research modes are read-only *by permission* (`edit`/`shell`
  denied), not just by prompt.
- **Subagents**: 9 specialists with least-privilege `permissions`. Planners
  and architects are fully read-only; reviewers deny `edit` and require
  approval (`ask`) for `shell`; implementers may edit and run shell, with
  `git push` always asking.
- **Skills**: loaded on demand by name or mention — workflow definitions and
  domain knowledge stay out of the always-on layer.
- **Commands**: thin routers. Most delegate to a specialist agent; `/plan`
  and `/tdd` run in-session (`subagent: false`) so planning stays in context.

## Agents

| Agent | Mode | Purpose |
|---|---|---|
| `planner` | subagent | Feature implementation planning (read-only) |
| `architect` | subagent | System design decisions (read-only) |
| `tdd-guide` | subagent | Test-driven development, tests first |
| `code-reviewer` | subagent | Quality/security review (read-only) |
| `security-reviewer` | subagent | Vulnerability analysis (read-only) |
| `build-error-resolver` | subagent | Build/type errors, minimal diffs |
| `e2e-runner` | subagent | Playwright E2E tests and artifacts |
| `refactor-cleaner` | subagent | Dead code detection and safe removal |
| `doc-updater` | subagent | Codemaps and documentation sync |
| `dev` | primary | Active implementation mode |
| `mode-review` | primary | PR review and code analysis (read-only) |
| `mode-research` | primary | Exploration without editing (read-only) |

Agents inherit the session model unless they set
`model: provider/model#variant` — short model aliases have no provider
meaning in OpenCode, so pick your deepest model for the session.

## Commands

| Command | Routes to |
|---|---|
| `/plan` | `planner` (in-session) |
| `/tdd` | `tdd-guide` (in-session) |
| `/build-fix` | `build-error-resolver` |
| `/code-review` | `code-reviewer` |
| `/e2e` | `e2e-runner` |
| `/refactor-clean` | `refactor-cleaner` |
| `/update-codemaps`, `/update-docs` | `doc-updater` |
| `/verify` | verification-loop skill (build, types, lint, tests, security, diff) |
| `/checkpoint` | create/verify/list named checkpoints (`.opencode/checkpoints.log`) |
| `/learn` | extract reusable patterns into learned skills |
| `/eval` | eval harness workflow (capability/regression evals, graders) |
| `/orchestrate` | sequential multi-agent workflow |
| `/setup-pm` | record the preferred package manager in `AGENTS.md` |
| `/test-coverage` | analyze coverage, generate missing tests |

## Skills

| Skill | Purpose |
|---|---|
| `backend-patterns` | API, database, caching patterns (Node/Express/Next.js routes) |
| `frontend-patterns` | React/Next.js patterns, state, performance |
| `coding-standards` | Language best practices (TypeScript/JavaScript/React/Node) |
| `tdd-workflow` | TDD methodology with 80%+ coverage expectation |
| `security-review` | Security checklist for auth, input, secrets, APIs |
| `clickhouse-io` | ClickHouse query optimization and analytics patterns |
| `continuous-learning` | Extract patterns from sessions into learned skills (`/learn`) |
| `strategic-compact` | Compaction timing and session-state hygiene |
| `verification-loop` | Six-phase verification (build, types, lint, tests, security, diff) |
| `eval-harness` | Capability/regression evals, graders, pass@k metrics |
| `project-guidelines-example` | Example of encoding project conventions as a discoverable skill |

## Rules (always-on)

Eight files loaded via `"instructions"` in `opencode.jsonc`, in order:
`agents` (when to delegate, parallel execution), `security` (mandatory
checks, secret management), `coding-style` (immutability, file organization),
`testing` (TDD, 80% coverage), `git-workflow` (conventional commits, PRs),
`performance` (model tiers, context windows), `patterns` (API responses,
hooks, repository pattern), `hooks` (native automation + optional plugin).

## Automation

OpenCode has no shell-script hooks; automation is native config plus one
optional plugin:

| Concern | OpenCode mechanism |
|---|---|
| Format on edit | `"formatter": true` |
| Compaction | `"compaction"` config (auto, keep-tail + buffer) |
| Push / external-directory guardrails | `permissions` rules with `effect: ask` |
| Tool-call counting, `console.log` check | `plugins/everything-hooks` (opt-in, see its README) |

## Install

### Per project (recommended)

Copy into your project root:

```bash
cp -r everything-opencode/.opencode .
cp everything-opencode/AGENTS.md .
cp -r everything-opencode/rules .
# merge everything-opencode/opencode.jsonc into your opencode.jsonc
# (or copy it as-is if the project has none)
```

OpenCode watches config files and reloads agents/commands/skills on save —
no restart needed (`/reload` forces it).

### Global (every project)

Copy `.opencode/agents`, `.opencode/commands`, `.opencode/skills` into
`~/.config/opencode/` (same filenames), put the `rules/` files plus an
`AGENTS.md` there, and merge `opencode.jsonc` into
`~/.config/opencode/opencode.jsonc`. Project copies win over global ones
with the same name.

## Enable the extras

- **MCP servers**: set `"disabled": false` on the ones you need (fewer than
  10), export their keys as environment variables (`{env:...}` references —
  never paste real keys into config), then run `/mcps` and sign in for
  OAuth servers. All 15 servers ship disabled: GitHub, Firecrawl, Supabase,
  memory, sequential-thinking, Context7, Magic, Railway, filesystem (local);
  Vercel, Cloudflare Docs/Workers/Observability, ClickHouse (remote).
- **Hooks plugin**: see [`plugins/everything-hooks/README.md`](plugins/everything-hooks/README.md).
- **Team skills/catalogs**: add paths to the `skills` array in `opencode.jsonc`.

## Standard workflow

`/plan` → `/tdd` → `/verify` → `/code-review` → `/checkpoint`, with
`/build-fix` for broken builds, `/learn` for pattern extraction, and
`/orchestrate` for multi-agent sequences. Specialist subagents
(`planner`, `architect`, `tdd-guide`, `code-reviewer`, `security-reviewer`,
`build-error-resolver`, `e2e-runner`, `refactor-cleaner`, `doc-updater`)
can also be launched directly and in parallel.

See [`docs/workflow.md`](docs/workflow.md) for the workflow guide.

## Background

Source: the upstream toolkit,
https://github.com/worldflowai/everything-claude-code. This repo targets
OpenCode V2 per https://opencode.ai/docs/.

## License

[MIT](LICENSE) © 2026 Hendra Dwi Saputra
