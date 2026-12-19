import { Plugin } from "@opencode/plugin"
import fs from "node:fs"

// Optional OpenCode plugin: session-hygiene checks that have no native
// config equivalent.
//
//   Tool-call counting      -> at the threshold (then every 25 calls) a
//     one-line instruction is injected into the system prompt of that model
//     call suggesting compaction at the current phase boundary. Counting
//     lives in plugin storage.
//   console.log check       -> execute.after hook below.
//   Formatting              -> native: `formatter: true` in opencode.jsonc
//     (no plugin needed, and no shell strings).
//   Type checking           -> NOT a per-edit hook (too slow); run via
//     /verify instead.
//   Session persistence     -> native `compaction` config + /checkpoint.
//   Package-manager choice  -> /setup-pm command.
//
// Deliberately NOT included: tmux-blocking checks. They assume a Unix
// shell and break Windows workflows.

const EDIT_TOOLS = new Set(["edit", "write", "patch"])
const SCRIPT_FILE = /\.(ts|tsx|js|jsx|mjs|cjs)$/

function editedPath(event) {
  const input = event.input ?? {}
  const metadata = event.result?.metadata ?? {}
  return input.path || input.filePath || input.file_path || metadata.path || metadata.filePath || null
}

export default Plugin.define({
  id: "everything-hooks",
  async setup(ctx) {
    const threshold = Number(ctx.options?.compactThreshold ?? 50)
    const countKey = (sessionID) => `tool-count/${sessionID || "default"}`

    await ctx.tool.hook("execute.before", async (event) => {
      const key = countKey(event.sessionID)
      const current = (await ctx.storage.get(key)) ?? 0
      await ctx.storage.set(key, current + 1)
    })

    await ctx.session.hook("context", async (event) => {
      const count = (await ctx.storage.get(countKey(event.sessionID))) ?? 0
      const atThreshold = count === threshold
      const atInterval = count > threshold && count % 25 === 0
      if (atThreshold || atInterval) {
        event.system.push({
          type: "text",
          text: `[everything-hooks] ${count} tool calls in this session. If you are at a phase boundary (exploration done, milestone complete), consider saving state with /checkpoint and compacting now rather than auto-compacting mid-task.`
        })
      }
    })

    await ctx.tool.hook("execute.after", async (event) => {
      if (event.status !== "completed" || !EDIT_TOOLS.has(event.tool)) return
      const filePath = editedPath(event)
      if (!filePath || !SCRIPT_FILE.test(filePath)) return
      try {
        if (!fs.existsSync(filePath)) return
        const lines = fs.readFileSync(filePath, "utf8").split("\n")
        const hits = []
        lines.forEach((line, index) => {
          if (line.includes("console.log")) hits.push(`${index + 1}: ${line.trim()}`)
        })
        if (hits.length > 0) {
          console.error(`[everything-hooks] console.log found in ${filePath} (remove before committing):`)
          for (const hit of hits.slice(0, 5)) console.error(`[everything-hooks] ${hit}`)
        }
      } catch {
        // Never let a check break the tool call.
      }
    })
  }
})
