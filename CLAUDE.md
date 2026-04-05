# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Read [AGENTS.md](./AGENTS.md) first. It remains the main repository instruction file.

Use this file as the short operational layer on top of `AGENTS.md`.

## Commands

```bash
pnpm install          # Install dependencies
pnpm build            # Full build (outputs to dist/)
pnpm check            # Lint + format (run before commits)
pnpm tsgo             # Type-check only
pnpm lint             # Oxlint only
pnpm lint:fix         # Lint + format fix
pnpm test             # All tests
pnpm test:unit        # Unit tests only
pnpm test:extension <name>  # Test a specific extension
pnpm gateway:watch    # Dev loop with auto-reload
```

Run a single test file: `pnpm vitest run path/to/file.test.ts`

## Sources of Truth

- `AGENTS.md` = repository rules, architecture boundaries, docs conventions, and guardrails
- `TODO.md` = active roadmap and locked product direction
- `FUTURE.md` = deferred alternatives and parked options

Claude Code should implement from `TODO.md` by default and leave `FUTURE.md` items parked unless explicitly promoted.

## Architecture

OpenClaw is a local-first personal AI assistant platform: a WebSocket gateway (control plane) running on-device that routes messages across 30+ messaging channels to isolated AI agent workspaces, with 80+ LLM providers and a plugin/extension system.

```
Gateway (WebSocket)  ←→  Channels (Discord, Telegram, Slack, WhatsApp, Signal, ...)
        ↓
   Agent runtime (Pi)  ←→  Tools (browser, canvas, cron, MCP, ...)
        ↓
   Extensions/Plugins  ←→  Model providers (Anthropic, OpenAI, Groq, ...)
```

**Key source directories:**
- `src/gateway/` — main gateway server and event orchestration
- `src/channels/` — core channel implementations (behind plugin boundary)
- `src/agents/` — agent runtime, CLI runners, skills system
- `src/plugin-sdk/` — public plugin contract (what extensions may import)
- `src/plugins/` — plugin discovery, manifest validation, registry
- `src/cli/` + `src/commands/` — CLI wiring and command implementations
- `src/infra/` — logging, errors, env, paths
- `src/config/` — config loading, validation, schema
- `src/routing/` — agent routing and ingress dispatch
- `extensions/` — 80+ bundled channel/provider integrations (each is a plugin)

**Companion apps:** `apps/macos/` (Swift), `apps/ios/` (Swift), `apps/android/` (Kotlin)

## Current Product Direction

- OpenClaw is expanding into a broader household platform.
- `Family OS` is the primary v1 product core.
- `mobile first` is the primary daily experience for household workflows.
- `Simple` and `Advanced` remain the UI split.
- Smart home is `Home Assistant first`.
- Server management is `observability + SSH first`.
- OpenViking remains `memory-first` and plugin/extension scoped.
- Paperclip work should focus on compatibility and OpenClaw-native orchestration, not parity-first copying.

## Hard Requirements

- Do not ship changes that risk wiping user config, login state, credentials, automations, memory, or household state during normal updates.
- Prefer preserving a working setup over risky cleanup.
- Treat migrations, backup, restore, and rollback as first-class work.
- Sync upstream projects on tagged releases only by default, not arbitrary moving commits.
- Expect small compatibility fixes after some release syncs and keep them isolated and documented.

## Collaboration with Codex

Default split:

- Codex: roadmap, architecture, UI/UX direction, cross-system tradeoffs, durability policy, review
- Claude Code: implementation-heavy execution, refactors, feature delivery, plugins/extensions, tests, release-sync fixes

Use this split as the default, not a hard wall. If a task needs a different split, keep `TODO.md` as the plan-of-record.

## Key Patterns

**Anti-redundancy:** Always search for existing utilities before creating new ones.
- Time formatting → `src/infra/format-time`
- Terminal tables → `src/terminal/table.ts` (`renderTable`)
- Colors/themes → `src/terminal/theme.ts`
- Progress/spinners → `src/cli/progress.ts`

**Import conventions:**
- Use `.js` extension for cross-package ESM imports
- `import type { X }` for type-only imports
- No re-export wrapper files — import directly from the source

**Plugin boundary:** Extension production code imports only from `openclaw/plugin-sdk/*` and its own `api.ts` / `runtime-api.ts`. Never import from `src/**` or another extension's `src/**`.

**File size:** Keep files under ~700 LOC; extract helpers when larger.

**Tests:** Colocated `*.test.ts` next to source files. Extension-specific behavior stays in the owning extension's tests.

**Calver versioning:** `YYYY.M.D` format (e.g. `2026.4.4`).

## Implementation Guidance

- Prefer implementing locked decisions from `TODO.md` over reopening product debates.
- Keep deferred ideas in `FUTURE.md` unless explicitly promoted.
- Prefer plugin or adapter seams over deep core coupling for OpenViking, Paperclip, smart-home, and server features.
- If a change touches durable user state, be conservative and add verification.
- If a change affects setup or onboarding, make the simplest supported path clearer instead of exposing more raw options.
