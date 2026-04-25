# Audit Plugin for Cursor

A stop hook that periodically tells the agent to audit itself against project-specific `*.audit.md` documents.

## How it works

- Counts completed agent turns
- Every 10 turns, injects a followup message: *"Audit yourself. Follow the correct `*.audit.md` doc."*
- State is persisted in `.cursor/hooks/state/audit.json` within the workspace

## Requirements

- [Bun](https://bun.sh) runtime (`curl -fsSL https://bun.sh/install | bash`)

## Writing audit docs

Create `*.audit.md` files in your project to define what the agent should check. For example, `train_control.audit.md` might verify that the agent hasn't drifted from its assigned task, is following naming conventions, etc.

If no matching audit doc exists, the agent will improvise a self-audit.
