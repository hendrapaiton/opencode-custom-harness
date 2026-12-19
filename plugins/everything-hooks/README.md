# everything-hooks (optional plugin)

Optional OpenCode plugin providing the deterministic session-hygiene
checks that have no native config equivalent. Not loaded by default —
`.opencode/plugins/` auto-loads, so this directory intentionally lives
outside it until you opt in.

## Enable

From your project root (`opencode.jsonc`):

```jsonc
{
  "plugins": [
    { "package": "./plugins/everything-hooks", "options": { "compactThreshold": 50 } }
  ]
}
```

Requires the `@opencode/plugin` package (`npm install` in this directory, or
let OpenCode resolve it from the project's `node_modules`). Config changes
apply live — no restart needed; `/reload` forces a full reload.

## What it does

| Check | Implementation |
|---|---|
| Compaction suggestion | `execute.before` counts tool calls per session in plugin storage; `context` hook injects a suggestion at the threshold and every 25 calls after |
| `console.log` warning | `execute.after` scans edited `.ts/.tsx/.js/.jsx` files and logs findings |
| Formatting | Native: `"formatter": true` in `opencode.jsonc` (no plugin needed) |
| State saving before compaction | Native `compaction` config + `/checkpoint` command |
| Session persistence | OpenCode manages sessions; `/checkpoint` + `continuous-learning` skill carry the pattern |
| tmux dev-server block | **Not included** — Unix-only, breaks Windows |

The TypeScript check hook is also dropped as a per-edit hook (too slow);
run it through `/verify`.
