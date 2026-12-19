# Performance Optimization

## Model Selection Strategy

OpenCode agents inherit the session model unless an agent sets
`model: provider/model#variant` in its frontmatter. Short model aliases
have no meaning here — pick by capability tier:

**Light / fast models**:
- Lightweight agents with frequent invocation
- Pair programming and code generation
- Worker agents in multi-agent systems

**Main coding models**:
- Main development work
- Orchestrating multi-agent workflows
- Complex coding tasks

**Deep-reasoning models**:
- Complex architectural decisions
- Maximum reasoning requirements
- Research and analysis tasks

## Context Window Management

Avoid last 20% of context window for:
- Large-scale refactoring
- Feature implementation spanning multiple files
- Debugging complex interactions

Lower context sensitivity tasks:
- Single-file edits
- Independent utility creation
- Documentation updates
- Simple bug fixes

## Deep Reasoning + Plan Mode

For complex tasks requiring deep reasoning:
1. Switch to the `planner` subagent (or `/plan`) for a structured approach
2. "Rev the engine" with multiple critique rounds
3. Use split role sub-agents for diverse analysis

## Build Troubleshooting

If build fails:
1. Use **build-error-resolver** agent
2. Analyze error messages
3. Fix incrementally
4. Verify after each fix
