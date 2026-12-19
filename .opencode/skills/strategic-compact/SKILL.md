---
name: "strategic-compact"
description: "Suggests manual context compaction at logical intervals to preserve context through task phases rather than arbitrary auto-compaction."
---

# Strategic Compact Skill

Suggests manual `compaction` at strategic points in your workflow rather than relying on arbitrary auto-compaction.

## Why Strategic Compaction?

Auto-compaction triggers at arbitrary points:
- Often mid-task, losing important context
- No awareness of logical task boundaries
- Can interrupt complex multi-step operations

Strategic compaction at logical boundaries:
- **After exploration, before execution** - Compact research context, keep implementation plan
- **After completing a milestone** - Fresh start for next phase
- **Before major context shifts** - Clear exploration context before different task

## How It Works

OpenCode compacts automatically based on the `compaction` config in `opencode.jsonc`
(`auto`, `keep.tokens`, `buffer`). This template ships `keep.tokens: 15000` and
`buffer: "15%"`, which reserves the last portion of the context window for compaction.

For the original tool-call counting behavior, the optional plugin in
`plugins/everything-hooks/` counts tool calls per session in plugin storage and
injects a "consider compaction at this phase boundary" instruction into the
system prompt at the threshold (default: 50 calls, then every 25):

```jsonc
// opencode.jsonc
{
  "plugins": [
    { "package": "./plugins/everything-hooks", "options": { "compactThreshold": 50 } }
  ]
}
```

1. **Tracks tool calls** - Counts tool invocations per session
2. **Threshold detection** - Suggests at the configured threshold (default: 50 calls)
3. **Periodic reminders** - Reminds every 25 calls after the threshold

## Best Practices

1. **Compact after planning** - Once plan is finalized, compact to start fresh
2. **Compact after debugging** - Clear error-resolution context before continuing
3. **Don't compact mid-implementation** - Preserve context for related changes
4. **Read the suggestion** - The plugin tells you *when*, you decide *if*
5. **Save state first** - Run `/checkpoint` before a planned compaction so progress survives it

## Related

- `verify` and `checkpoint` commands - Verification state and session memory
