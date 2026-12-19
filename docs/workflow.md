# Everything OpenCode - Workflow Guide

Quick reference for using the everything-opencode toolkit with synapse and arbiter projects.

## Installed Components

Full inventory of this repo (see `README.md` for the upstream → OpenCode mapping):

| Type | Items |
|------|-------|
| **Agents** | architect, build-error-resolver, code-reviewer, doc-updater, e2e-runner, planner, refactor-cleaner, security-reviewer, tdd-guide (subagents); dev, mode-review, mode-research (primary) |
| **Commands** | /build-fix, /checkpoint, /code-review, /e2e, /eval, /learn, /orchestrate, /plan, /refactor-clean, /setup-pm, /tdd, /test-coverage, /update-codemaps, /update-docs, /verify |
| **Skills** | backend-patterns, clickhouse-io, coding-standards, continuous-learning, eval-harness, frontend-patterns, project-guidelines-example, security-review, strategic-compact, tdd-workflow, verification-loop |
| **Rules** | agents, coding-style, git-workflow, hooks, patterns, performance, security, testing |
| **Hooks** | Native config (`formatter`, `compaction`, permissions) + optional `plugins/everything-hooks` plugin (opt-in) |

## Quick Start Workflows

### Starting a New Feature

```
1. /plan              # Plan the implementation approach
2. /tdd               # Write tests first
3. /verify            # Validate changes work
4. /code-review       # Self-review before PR
5. /checkpoint        # Save progress state
```

### Debugging Build Errors (Synapse/Rust)

```
/build-fix            # Analyzes cargo errors and suggests fixes
```

### Code Quality Review

```
/code-review          # Comprehensive code review
/refactor-clean       # Identify refactoring opportunities
```

### Learning & Memory

```
/learn                # Extract reusable knowledge from current session
/checkpoint           # Save session state for later resumption
```

## Project-Specific Guidance

### Synapse (Rust Workspace)

**Best agents for synapse:**
- `build-error-resolver` - Rust compile errors can be cryptic
- `architect` - Multi-crate workspace decisions
- `security-reviewer` - LLM data handling requires scrutiny

**Typical workflow:**
```bash
# In synapse directory
opencode

# Plan feature
> /plan

# After implementation
> cargo build 2>&1 | head -50  # If errors...
> /build-fix

# Before PR
> /code-review
> cargo +nightly fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
```

**Key synapse patterns:**
- Use `parking_lot::{Mutex,RwLock}` not std
- Max 100 char line width
- Clippy pedantic + nursery enabled
- Conventional commits required

### Arbiter (ML/Python)

**Best agents for arbiter:**
- `tdd-guide` - ML code benefits from test-driven approach
- `architect` - Pipeline architecture decisions
- `eval-harness` - Model evaluation patterns

**Typical workflow:**
```bash
# In arbiter directory
opencode

# Plan experiment/feature
> /plan

# Test-driven development
> /tdd

# Validate
> /verify
```

**Key arbiter patterns:**
- Recall-focused metrics (safety critical)
- PII/Org sensitivity handling
- Model lifecycle management

## Automation (OpenCode native + optional plugin)

OpenCode has no shell-script hooks. Automation is native config
in `opencode.jsonc`, plus the optional `plugins/everything-hooks` plugin:

| Concern | OpenCode equivalent |
|------|------|
| PostToolUse (Prettier) | `"formatter": true` (native) |
| PreCompact + strategic-compact | `"compaction"` config (native, automatic) |
| Tool-call counting / suggest-compact | `plugins/everything-hooks` (opt-in): suggests `/checkpoint` at phase boundaries |
| PostToolUse console.log check | `plugins/everything-hooks` (opt-in): warns after JS/TS edits |
| SessionStart / Stop persistence | No hook — session lifecycle is OpenCode's job; use `/checkpoint` explicitly |
| tmux-blocking PreToolUse | Dropped (Unix-only) |

To enable the plugin, uncomment the `plugins` entry in `opencode.jsonc`
(see `plugins/everything-hooks/README.md`).

### Checkpoints (state persistence)

`/checkpoint create <name>` logs a named checkpoint (timestamp + git SHA) to
`.opencode/checkpoints.log`; `/checkpoint verify <name>` compares current
state against it, and `/checkpoint list` shows all checkpoints. Start a new
OpenCode session to resume — compaction keeps a recent tail automatically
(see `compaction` in `opencode.jsonc`).

### Strategic Compaction

Compaction is automatic in OpenCode (`compaction.auto: true`, keeping the
last 15000 tokens and reserving a 15% buffer). With the hooks plugin enabled,
after ~50 tool calls you will also see a suggestion to run `/checkpoint`
and compact at a phase boundary rather than mid-task.

## When to Use Each Agent

| Situation | Agent/Command |
|-----------|---------------|
| Planning new feature | `/plan` → planner agent |
| Designing system architecture | architect agent |
| Fixing Rust compile errors | `/build-fix` → build-error-resolver |
| Pre-PR quality check | `/code-review` → code-reviewer |
| Security-sensitive changes | security-reviewer agent |
| Writing tests first | `/tdd` → tdd-guide agent |
| Cleaning up code | `/refactor-clean` → refactor-cleaner |
| Validating changes | `/verify` → verification-loop skill |

## Updating

```bash
cd ../everything-opencode
git pull

# Copy updated components into the project (or global config), then merge
# opencode.jsonc changes. OpenCode reloads agents/commands/skills on save.
cp -r everything-opencode/.opencode .
cp everything-opencode/AGENTS.md .
cp -r everything-opencode/rules .
```

The hooks plugin is opt-in: if you enabled it, re-check the `plugins` entry
in `opencode.jsonc` after pulling (see `plugins/everything-hooks/README.md`).

## File Locations

```
../everything-opencode/   # Source repo
.opencode/agents/         # Project agents (or ~/.config/opencode/agents/ globally)
.opencode/commands/       # Project slash commands
.opencode/skills/         # Project skills
rules/                    # Always-on rules, loaded via "instructions" in opencode.jsonc
plugins/everything-hooks/ # Optional hooks plugin (opt-in, not auto-loaded)
.opencode/checkpoints.log # /checkpoint state log (created at runtime)
```

## Troubleshooting

**Commands/agents not appearing:**

OpenCode reloads config files on save; run `/reload` to force it. Check
that the files are under `.opencode/agents|commands|skills` in the project
root (or `~/.config/opencode/` globally) and that each agent/skill/command
has `description` frontmatter.

**Hooks plugin not firing:**

Verify the `plugins` entry is uncommented in `opencode.jsonc` and that
`plugins/everything-hooks/` exists (see its README). The plugin is opt-in
by design — native `formatter`/`compaction` work without it.

**To reset installation:**

```bash
rm -rf .opencode/agents .opencode/commands .opencode/skills rules
rm -f AGENTS.md .opencode/checkpoints.log
# Then re-run installation (see README.md)
```
