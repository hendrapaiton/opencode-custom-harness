---
description: "Configure your preferred package manager (npm/pnpm/yarn/bun)"
---

# Package Manager Setup

OpenCode has no built-in package-manager preference, so this command records the
choice where every agent in this project will actually read it: `AGENTS.md`.

## Task

$ARGUMENTS

If no argument was given, detect the current package manager and report it.

## Detection priority

1. **Existing note** in `AGENTS.md` under `## Package manager`
2. **Environment variable** `OPENCODE_PACKAGE_MANAGER` (if set)
3. **package.json** `packageManager` field (e.g. `"pnpm@8.6.0"`)
4. **Lock file** in the project root: `pnpm-lock.yaml`, `bun.lockb`, `yarn.lock`, `package-lock.json`
5. **Fallback**: first manager found on PATH in the order pnpm > bun > yarn > npm

## What to do

1. Detect using the priority above and state which source won.
2. If `$ARGUMENTS` names a manager (npm, pnpm, yarn, or bun), use that instead.
3. Verify it exists (`Get-Command <pm>` on Windows, `which <pm>` on macOS/Linux).
4. Record or update the choice in `AGENTS.md`:

   ```markdown
   ## Package manager

   Use `pnpm` for install/run/test/build in this project.
   ```

5. Confirm the resulting canonical commands, e.g. for pnpm:
   `pnpm install`, `pnpm test`, `pnpm build`, `pnpm dlx <bin>`.
