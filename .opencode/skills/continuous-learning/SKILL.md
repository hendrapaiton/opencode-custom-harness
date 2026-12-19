---
name: "continuous-learning"
description: "Automatically extract reusable patterns from OpenCode sessions and save them as learned skills for future use."
---

# Continuous Learning Skill

Extracts reusable patterns from OpenCode sessions and saves them as learned skills.

OpenCode has no Stop/session-end hook, so this does **not** run automatically.
Run it manually at session end (or mid-session) via `/learn`, or evaluate a
transcript file directly:

```
node evaluate-session.mjs <transcript-path>
```

The evaluator prints guidance when a session is long enough; the pattern
extraction itself is done by the model (see `/learn`).

## How It Works

1. **Session Evaluation**: Checks if session has enough messages (default: 10+)
2. **Pattern Detection**: Identifies extractable patterns from the session
3. **Skill Extraction**: Saves useful patterns to `~/.config/opencode/skills/learned/`

## Configuration

Edit `config.json` to customize:

```json
{
  "min_session_length": 10,
  "extraction_threshold": "medium",
  "auto_approve": false,
  "learned_skills_path": "~/.config/opencode/skills/learned/",
  "patterns_to_detect": [
    "error_resolution",
    "user_corrections",
    "workarounds",
    "debugging_techniques",
    "project_specific"
  ],
  "ignore_patterns": [
    "simple_typos",
    "one_time_fixes",
    "external_api_issues"
  ]
}
```

## Pattern Types

| Pattern | Description |
|---------|-------------|
| `error_resolution` | How specific errors were resolved |
| `user_corrections` | Patterns from user corrections |
| `workarounds` | Solutions to framework/library quirks |
| `debugging_techniques` | Effective debugging approaches |
| `project_specific` | Project-specific conventions |


## Why Manual?

- **Lightweight**: Runs once, when you choose
- **Non-blocking**: Doesn't add latency to every message
- **Complete context**: Has access to full session transcript

## Related

- `/learn` command - Manual pattern extraction mid-session
