# OpenClaw TODO

Working backlog and product roadmap for improving OpenClaw for ourselves first.

## Goal

Make OpenClaw feel reliable, fast, understandable, and genuinely useful in daily use.

We are optimizing for:

- daily dogfooding
- fast path from install to value
- fewer mysterious failures
- stronger "AI that actually does things" behavior
- clearer defaults
- less config sprawl

## Product Principles

- Prioritize stability over breadth.
- Prefer recommended default paths over too many equal options.
- Fix daily pain before adding showcase features.
- Make failures obvious and actionable.
- Keep core generic; put optional capability in plugins when possible.
- Build for the workflows we actually use.
- Stay close enough to upstream projects that we can keep pulling improvements without constant merge pain.

## Success Criteria

We should be able to say yes to these:

- A fresh setup reaches a working personal assistant quickly.
- When OpenClaw does not reply, we can explain why within minutes.
- Our main channels reconnect and reply reliably.
- Our recurring personal automations run without babysitting.
- The agent can complete common real tasks end to end.
- The recommended setup is clear enough that we do not debate defaults every week.
- Users do not lose logins, configs, sessions, or other critical setup state during updates.

## What We Are Not Prioritizing Right Now

- adding more channels just to increase surface area
- large core feature additions without a real dogfood use case
- broad plugin ecosystem work before the golden path is solid
- fancy agent orchestration that does not improve daily utility
- duplicate ways to configure the same thing unless compatibility requires it
- deep long-lived fork drift from upstream OpenClaw, Paperclip, or OpenViking without a clear reason

## Hard Product Guarantees

These are not "nice to have" goals. These are product guarantees we should actively protect.

- Never wipe user config during normal upgrades.
- Never wipe user logins, credentials, or auth state during normal upgrades.
- Never wipe user sessions, memory, automations, or important runtime state without an explicit, reversible migration path.
- Never silently change config meaning in a way that breaks a working setup.
- Never force users to redo full onboarding after a normal update.
- Prefer preserving an old but working setup over "cleaning it up" in a risky way.

## Household Platform Direction

OpenClaw is expanding from a personal assistant into a broader household platform.

This is the active product direction:

- OpenClaw becomes a multi-domain household platform.
- Primary v1 identity: `Family OS`
- Primary audience: `familjer + power users`
- Primary client: `mobile first`
- App strategy: extend the existing OpenClaw mobile apps
- Cloud strategy: `local-first + optional paid cloud`
- Notifications strategy: `mobile push first`
- Smart-home strategy: `Home Assistant first`
- Smart-home control level: `safe routines first`
- Server strategy: `observability + SSH first`
- Server discovery strategy: `agent-managed discovery`
- Family privacy model: `single household, shared admin`
- Family v1 slice: `calendar + reminders first`

### Active Household Epics

Default owners below mean "who should lead by default", not "who is the only one allowed to touch it".

#### Family OS

Default owner: `Shared`

- [ ] Build Family OS as the primary v1 product core.
- [ ] Add household setup and shared household administration.
- [ ] Add member profiles for a single shared household.
- [ ] Add family calendar summary and day-at-a-glance views.
- [ ] Add school and activity reminders.
- [ ] Add notification rules for family-specific nudges and reminders.
- [ ] Add mobile push delivery for family notifications.
- [ ] Add shopping lists as the next slice after calendar and reminders.

#### Smart Home

Default owner: `Claude Code`

- [x] Build smart-home support as a Home Assistant-first module.
- [x] Add home status summaries and key household signals.
- [x] Add safe routines and approved actions first.
- [x] Keep broad device-vendor support out of v1.

#### Server Ops

Default owner: `Claude Code`

- [x] Build server management as an observability and SSH-first module.
- [x] Add server inventory and discovery through agent-managed discovery.
- [x] Add health checks, summaries, and alerting.
- [x] Add safe operational SSH actions and status checks.
- [x] Keep provisioning and OS installation out of v1.

#### Mobile App Expansion

Default owner: `Claude Code`

- [x] Extend the existing OpenClaw mobile apps for Family OS workflows.
- [x] Add family home screen, reminders, and list interactions to mobile.
- [x] Add strong mobile push support for household notifications.
- [x] Keep web as the admin and control surface for deeper setup.

#### Household Data Model

Default owner: `Codex`

- [x] Add first-class household data objects to the active roadmap.
- [x] Define household, member, reminder, shopping list, and notification-rule models.
- [ ] Keep household state durable across updates and migrations.

#### Household Notifications

Default owner: `Shared`

- [ ] Add household-aware notification routing and rule evaluation.
- [ ] Support family reminders, school/activity nudges, and household alerts.
- [ ] Make mobile push the primary delivery path.

#### Durability for Household State

Default owner: `Shared`

- [ ] Treat household data as durability-critical product data.
- [ ] Ensure household data survives upgrades.
- [ ] Ensure member data survives upgrades.
- [ ] Ensure reminders and shopping lists survive upgrades.
- [ ] Ensure mobile-device bindings and notification rules survive upgrades.

### Family OS V1 Deliverables

- [ ] household setup
- [ ] member profiles
- [ ] family calendar summary
- [ ] school and activity reminders
- [ ] notification rules
- [ ] mobile push delivery
- [ ] shopping lists as the next slice after calendar and reminders

### Household Platform Non-Goals

- [ ] Do not build a full smart-home replacement in v1.
- [ ] Do not build full server provisioning or OS installation in v1.
- [ ] Do not give equal weight to family, smart home, and server ops in v1.
- [ ] Do not build a separate family app in v1.
- [ ] Do not require a cloud account architecture in v1.

## Durability, Backup, and Upgrade Safety

- [ ] Treat user config, credentials, sessions, memory, and automation state as durable product data.
- [ ] Define exactly which files and stores are durability-critical.
- [ ] Build upgrades so they preserve durable data by default.
- [ ] Add pre-upgrade validation and post-upgrade validation for critical state.
- [ ] Add explicit restore and rollback paths when upgrades fail.

### Durability-Critical State

- [ ] config
- [ ] login credentials and auth tokens
- [ ] channel pairing and allowlist state
- [ ] sessions and recent conversation continuity where applicable
- [ ] memory data
- [ ] automations, cron jobs, hooks, and related metadata
- [ ] plugin or extension state needed to keep the user's setup working
- [ ] household data and member state
- [ ] reminders and shopping lists
- [ ] mobile-device bindings and notification rules

### Upgrade Safety Rules

- [ ] No release should require users to manually rebuild their setup unless the change is truly unavoidable.
- [ ] Any migration that touches durable state must be explicit, tested, and reversible where possible.
- [ ] If a migration is risky, fail closed and guide the user instead of half-migrating.
- [ ] Keep compatibility shims or doctor repair paths when removing legacy fields from the product surface.
- [ ] Preserve old values unless we are certain a transform is safe.
- [ ] Never delete secrets or credentials "for safety" unless the user explicitly asks or the security model absolutely requires it.

### Backup and Restore

- [ ] Define a supported export or backup path for critical OpenClaw state.
- [ ] Define a supported restore path.
- [ ] Add a simple user-facing backup recommendation before major upgrades where needed.
- [ ] Explore automatic local snapshotting before risky migrations.
- [ ] Ensure Docker and VPS installs have a clear persistent-volume story for durable state.

### Cloud Save

- [ ] Evaluate optional Cloud Save as a paid or premium feature, not a requirement for basic durability.
- [ ] Keep local-first durability as the default even if Cloud Save exists.
- [ ] Make Cloud Save opt-in, explicit, and privacy-aware.
- [ ] Decide exactly what Cloud Save is allowed to store: config, encrypted secrets, automations, memory metadata, or restore bundles.
- [ ] Require strong encryption and restore semantics if Cloud Save includes sensitive data.
- [ ] Avoid making users depend on Cloud Save just to survive ordinary updates.

### Safe Mode and Rollback

- [ ] Add a repair or safe mode if startup or migration fails after an update.
- [ ] Let the UI detect incomplete upgrades and guide recovery instead of crashing or blanking out.
- [ ] Keep a path to roll back to the previous working runtime when feasible.
- [ ] Ensure optional integrations such as Paperclip or OpenViking can fail without taking down the base setup.

## Locked Decisions We Need Early

- [ ] Lock the recommended personal stack.
- [ ] Lock the first-run VPS onboarding scope.
- [ ] Lock the `Simple` versus `Advanced` UI boundary.
- [ ] Lock the first OpenViking memory-plugin scope.
- [ ] Lock the first Paperclip-inspired orchestration scope.
- [ ] Lock `Family OS` as the primary v1 product identity.
- [ ] Lock the household admin UX for a single shared household.
- [ ] Lock mobile-first daily usage as the primary experience.
- [ ] Lock local-first durability for household and family state.

## Non-Goals Per Epic

Every major epic should state what it is not trying to solve in v1.

### Browser Onboarding Non-Goals

- [ ] Do not expose every advanced config option in the first browser onboarding release.
- [ ] Do not rebuild the entire Control UI before shipping setup improvements.
- [ ] Do not require browser onboarding for users who still prefer CLI setup.

### Paperclip Non-Goals

- [ ] Do not chase full Paperclip parity in v1.
- [ ] Do not import a foreign UI unchanged into OpenClaw.
- [ ] Do not let orchestration complexity block core reliability work.

### OpenViking Non-Goals

- [ ] Do not solve memory, resources, and skills all at once in v1.
- [ ] Do not make OpenViking a mandatory dependency for all OpenClaw users.
- [ ] Do not embed AGPL code into core by accident.

### UI Overhaul Non-Goals

- [ ] Do not focus only on visual polish while leaving navigation and comprehension broken.
- [ ] Do not make `Simple` mode so minimal that basic work becomes impossible.
- [ ] Do not break current power-user workflows without an equal or better advanced path.

## Architecture Decisions and ADR Work

- [ ] Decide where shared onboarding logic lives.
- [ ] Decide how `Simple` and `Advanced` visibility metadata is represented in the UI.
- [ ] Decide the first-class data objects for orchestration and memory.
- [ ] Decide what belongs in core, plugin, extension, or adapter for each major integration.
- [ ] Record important architecture choices in short ADR-style notes instead of relying on chat memory.

## First-Class Data Model Work

- [ ] Define the OpenClaw-native data model for task.
- [ ] Define the OpenClaw-native data model for run.
- [ ] Define the OpenClaw-native data model for approval.
- [ ] Define the OpenClaw-native data model for budget or cost tracking.
- [ ] Define the OpenClaw-native data model for memory item.
- [ ] Define the OpenClaw-native data model for retrieval trace.
- [ ] Decide which of these are core concepts and which are integration-owned concepts.

## Compatibility Matrix

After every major change and every upstream release sync, these paths should be checked.

- [ ] base OpenClaw startup still works
- [ ] existing user config still loads
- [ ] existing user logins still work
- [ ] existing channels still reconnect
- [ ] browser onboarding still works
- [ ] `Simple` mode still works
- [ ] `Advanced` mode still works
- [ ] normal chat still works
- [ ] automations still run
- [ ] memory path still works
- [ ] Paperclip integration still works when enabled
- [ ] OpenViking plugin still works when enabled
- [ ] disabled integrations do not break base OpenClaw behavior

## Release Sync Checklist

Use this whenever we adopt a new upstream release from OpenClaw, Paperclip, or OpenViking.

- [ ] Read release notes.
- [ ] Identify obvious breaking changes.
- [ ] Identify config, auth, memory, automation, and plugin-impacting changes.
- [ ] Sync the release into our branch or fork.
- [ ] Apply small compatibility fixes if needed.
- [ ] Run the compatibility matrix.
- [ ] Verify no durable user data was lost or invalidated.
- [ ] Document any local compatibility patch required for this release.

## First 5 Minutes Experience

Define the first five minutes of product experience explicitly.

- [ ] What the user sees on the first browser page
- [ ] What the primary call to action is
- [ ] What the first successful action is
- [ ] What the first visible "assistant is working" moment is
- [ ] What the user sees if something is broken immediately
- [ ] What the first post-setup recommendation is
- [ ] How the household admin creates the first household
- [ ] How the first member or family profile is added
- [ ] How the first mobile-first family reminder is delivered
- [ ] How local-first durability is explained during setup

## Design System and UX Patterns

- [ ] Define layout and spacing rules for the new UI shell.
- [ ] Define page-header patterns.
- [ ] Define status-card patterns.
- [ ] Define alert, warning, and repair-callout patterns.
- [ ] Define empty-state patterns.
- [ ] Define tooltip and inline-help patterns.
- [ ] Define `recommended`, `advanced`, `risky`, and `legacy` badge patterns.
- [ ] Define form density and grouping rules for config-heavy pages.

## Ownership and Execution

- [ ] Add owner fields for active epics.
- [ ] Add priority labels such as `now`, `next`, `later`, and `blocked`.
- [ ] Split large epics into real implementation tickets before starting build work.
- [ ] Mark architectural blockers early instead of discovering them mid-implementation.

## Codex and Claude Code Collaboration

Use this as the default split when Codex and Claude Code work from the same roadmap.

### Codex Default Ownership

- [ ] Product direction, roadmap shaping, and `TODO.md` / `FUTURE.md` curation
- [ ] Architecture decisions and cross-system tradeoff framing
- [ ] UI/UX information architecture, `Simple` / `Advanced` boundaries, and onboarding flow design
- [ ] Cross-cutting integration seams for Paperclip, OpenViking, Home Assistant, and Server Ops
- [ ] Durability, migration, backup, restore, and release-sync policy
- [ ] Review of scope cuts, acceptance criteria, and implementation direction before large work lands

### Claude Code Default Ownership

- [ ] Day-to-day implementation work for locked roadmap items
- [ ] Refactors and feature delivery inside the chosen architecture
- [ ] UI implementation work once navigation and product direction are locked
- [ ] Mobile app implementation for Family OS workflows
- [ ] Plugin and extension implementation for OpenViking, Home Assistant, Server Ops, and related integrations
- [ ] Targeted tests, compatibility fixes, and release-sync repair work after upstream updates

### Shared Ownership

- [ ] No user data loss during upgrades
- [ ] Compatibility validation after upstream release syncs
- [ ] Review of any migration that touches config, auth, memory, household state, or automations
- [ ] Review of any new core-versus-plugin boundary decision
- [ ] Coordination before broad UI restructures or multi-file architectural refactors

### Collaboration Rules

- [ ] `TODO.md` is the active plan-of-record for both Codex and Claude Code.
- [ ] `FUTURE.md` stores deferred options and should not quietly leak back into active implementation.
- [ ] Claude Code should default to implementing locked decisions, not reopening them.
- [ ] Codex should default to resolving ambiguity, guarding product direction, and tightening the plan when work spans multiple systems.
- [ ] Both should treat durability, backup safety, and upgrade compatibility as hard requirements.
- [ ] Both should prefer plugin or adapter seams over deep core coupling when integrating Paperclip, OpenViking, smart-home, or server features.

## Golden Path

Define and maintain one recommended personal setup:

- one recommended local setup
- one recommended remote setup
- one recommended model stack
- one recommended memory path
- one recommended primary channel setup
- one recommended automation path

Every improvement should either strengthen this path or clearly justify why it does not.

## Dogfood Scenarios

These are the scenarios we optimize first.

### Core Daily Scenarios

- Receive and reply in our primary messaging channel without manual recovery.
- Run a useful agent task from chat or CLI and get a clear result back.
- Use one scheduled automation every day without needing to inspect logs.

### Secondary Scenarios

- Triage inbox or notifications.
- Review or summarize PRs/issues from a channel.
- Run a browser-assisted task and receive a useful completion result.
- Use voice or mobile node flows when they provide real daily value.

## 12-Week Roadmap

The active roadmap now assumes:

- `Family OS` is the primary v1 product core.
- Household and family workflows are prioritized over equal-weight smart-home and server expansion.
- Smart-home and server capabilities remain active modules, but not the first product identity.

## Phase 1: Stabilize the Core

Target: Weeks 1-3

Outcome:

- OpenClaw is stable in our highest-frequency workflows.

### Work

- [ ] Write down the exact 3 primary dogfood scenarios.
- [ ] Choose the recommended personal stack and record it in this file.
- [ ] Audit onboarding failures from our recent real setups.
- [ ] Audit auth failure points across our most-used providers.
- [ ] Audit pairing failures in our most-used channels.
- [ ] Audit reply-back and routing failures in our most-used channels.
- [ ] Audit gateway reconnect behavior for our most-used channels and clients.
- [ ] Identify the top 10 daily frictions blocking regular use.
- [ ] Fix the top 3 stability issues that affect daily usage.
- [ ] Add missing tests around the top 3 stability issues.

### Deliverables

- [ ] Recommended personal stack documented.
- [ ] Top 10 friction list documented.
- [ ] Top 3 daily reliability issues fixed.

## Phase 2: Improve the First 30 Minutes

Target: Weeks 3-5

Outcome:

- A fresh or returning user gets to "it works" quickly and with fewer dead ends.

### Work

- [ ] Audit `openclaw onboard` step by step from a fresh setup perspective.
- [ ] Identify each point where setup can silently fail or confuse the user.
- [ ] Add or improve preflight checks before risky setup steps.
- [ ] Make setup errors explicit: what failed, why, and what to do next.
- [ ] Reduce docs-hunting during onboarding by surfacing the next action inline.
- [ ] Define a minimum viable personal setup path with the fewest required choices.
- [ ] Improve `openclaw doctor` guidance for common misconfigurations.
- [ ] Add `doctor --fix` coverage for safe and common repairs.
- [ ] Make recommended choices obvious in CLI and UI copy.

### Deliverables

- [ ] Faster path from install to first useful interaction.
- [ ] Fewer "nothing happened" failure modes.
- [ ] Better automatic or guided recovery from common setup mistakes.

## Phase 3: Make the Agent Useful Every Day

Target: Weeks 5-8

Outcome:

- OpenClaw reliably helps with repeated real tasks, not just demos.

### Work

- [ ] Pick 5 real personal use cases we want OpenClaw to own.
- [ ] Rank those 5 by weekly time saved.
- [ ] Define success for each use case in concrete terms.
- [ ] Improve task lifecycle visibility: started, running, waiting, failed, completed.
- [ ] Improve retry behavior for transient failures.
- [ ] Improve resume behavior after restart or reconnect.
- [ ] Ensure final results are clear and not buried in logs or partial output.
- [ ] Standardize result presentation across CLI, Web UI, and message channels.
- [ ] Improve browser or node task reliability for at least 2 real workflows.
- [ ] Add narrow tests for the chosen real workflows.

### Candidate Use Cases

- [ ] inbox triage
- [ ] PR review or summary from a messaging channel
- [ ] daily or weekly status summary
- [ ] standing reminders and recurring personal tasks
- [ ] browser task with a clear deliverable
- [ ] smart search or retrieval across our workspace

### Deliverables

- [ ] Five dogfood workflows documented.
- [ ] At least three workflows feel dependable enough for daily use.
- [ ] Task status and result handling are visibly better.

## Phase 4: Observability and Trust

Target: Weeks 8-10

Outcome:

- We can diagnose failure causes quickly without hunting through raw logs.

### Work

- [ ] Create a clear "why did this not reply?" troubleshooting path.
- [ ] Improve visibility into channel connection state.
- [ ] Improve visibility into provider auth state.
- [ ] Improve visibility into model selection and fallback state.
- [ ] Improve visibility into automation health and last-run status.
- [ ] Surface the latest actionable error in the UI and CLI.
- [ ] Make policy-based blocking visible and understandable.
- [ ] Add latency, cost, and success-rate visibility for common paths.
- [ ] Document the top recurring failure signatures and fixes.

### Deliverables

- [ ] Answering "why did it fail?" is fast and repeatable.
- [ ] Less time wasted spelunking in logs.
- [ ] Better confidence in whether the system is healthy right now.

## Phase 5: Productize Our Internal Standard

Target: Weeks 10-12

Outcome:

- OpenClaw has a coherent internal standard stack that feels intentionally designed.

### Work

- [ ] Write "how we run OpenClaw ourselves".
- [ ] Reduce duplicate or confusing default choices in our main paths.
- [ ] Move extension-specific behavior out of core where practical.
- [ ] Improve CLI/UI wording so recommended paths appear first.
- [ ] Tighten docs around the internal standard path.
- [ ] Document exceptions that are advanced or legacy.
- [ ] Turn recurring internal workflows into explicit checklists or automations.

### Deliverables

- [ ] Internal standard profile documented.
- [ ] Recommended defaults feel stable.
- [ ] Lower cognitive load for routine use and maintenance.

## Core Workstreams

These workstreams cut across phases and should stay active throughout the roadmap.

## 0. Upstream Sync and Fork Maintenance

- [ ] Keep our OpenClaw branch or fork maintainable against the upstream OpenClaw repository.
- [ ] Keep any Paperclip integration work maintainable against the upstream Paperclip repository.
- [ ] Keep any OpenViking plugin or extension work maintainable against the upstream OpenViking repository.
- [ ] Avoid unnecessary divergence that makes future upstream syncs painful.

### Upstream Sync Rules

- [ ] Prefer extension points, adapters, and plugins over patching upstream internals when possible.
- [ ] Keep local patches focused and easy to explain.
- [ ] Document every intentional fork-only deviation.
- [ ] Sync from upstream on tagged releases, not on arbitrary moving commits by default.
- [ ] Prefer stable upstream release tags over unreleased main-branch changes.
- [ ] Treat upstream sync work as release-based maintenance, not continuous commit chasing.

### OpenClaw Upstream Strategy

- [ ] Track upstream OpenClaw changes regularly.
- [ ] Keep our product changes grouped into clear areas: onboarding, UI, orchestration, plugins, and memory.
- [ ] Avoid rewriting large upstream areas unless we are prepared to own the merge cost.
- [ ] Prefer additive seams that could plausibly be upstreamed later.
- [ ] Identify which of our changes should stay private/local and which should be proposed upstream.

### Paperclip Upstream Strategy

- [ ] Keep Paperclip-related work in adapters, compatibility layers, or well-scoped integrations where possible.
- [ ] Avoid copying large chunks of Paperclip logic into OpenClaw without a maintenance plan.
- [ ] Track upstream Paperclip changes that affect orchestration, tasks, runs, budgets, and OpenClaw interoperability.
- [ ] Document what we are consuming from Paperclip versus what we are rebuilding natively in OpenClaw.

### OpenViking Upstream Strategy

- [ ] Keep OpenViking-related work in a plugin, extension, or separate service boundary.
- [ ] Avoid patching OpenViking internals unless strictly necessary.
- [ ] Track upstream OpenViking changes that affect memory APIs, retrieval behavior, packaging, and deployment.
- [ ] Keep our OpenViking integration thin enough that upstream updates remain realistic.

### Maintenance Workflow

- [ ] Add a release-watch cadence for upstream OpenClaw, Paperclip, and OpenViking.
- [ ] Review upstream tagged releases before syncing.
- [ ] Avoid pulling from upstream just because new commits exist.
- [ ] Keep a small compatibility note or changelog for integration-impacting upstream changes.
- [ ] Test our local integrations after every upstream release sync.
- [ ] Treat mergeability, release stability, and sync cost as part of design quality.

### Release Sync Policy

- [ ] Sync OpenClaw from upstream when there is a new upstream release we actually want to adopt.
- [ ] Sync Paperclip from upstream when there is a new upstream release relevant to our integration.
- [ ] Sync OpenViking from upstream when there is a new upstream release relevant to our memory plugin.
- [ ] Do not sync from upstream main branches by default.
- [ ] Review release notes and obvious breaking changes before starting a sync.
- [ ] Prefer one deliberate sync per release over many small catch-up syncs from unstable commits.
- [ ] Expect small compatibility fixes after some release syncs.
- [ ] Keep post-sync fixes as small and isolated as possible.
- [ ] Document release-specific compatibility fixes so the next sync is easier.
- [ ] Treat "sync plus small repair work" as the normal maintenance path when upstream changes affect our integrations.

## 1. Onboarding

- [ ] Audit every step in `openclaw onboard`.
- [ ] Remove dead ends and ambiguous prompts.
- [ ] Add more explicit next-step guidance.
- [ ] Make recommended choices the default.
- [ ] Validate that onboarding produces a working setup, not just a partial config.

## 2. Doctor and Recovery

- [ ] Expand `openclaw doctor` coverage for real-world failures.
- [ ] Prefer doctor-owned repair paths over hidden startup migrations.
- [ ] Make safe fixes automatic when possible.
- [ ] Separate actionable failures from informational warnings.
- [ ] Ensure recovery steps are channel-aware and provider-aware.

## 3. Channel Reliability

- [ ] Pick the top 2-3 channels we rely on most.
- [ ] Measure reconnect reliability and reply success.
- [ ] Improve pairing and allowlist clarity where needed.
- [ ] Improve media and attachment handling in the main channels.
- [ ] Reduce routing mistakes and reply-back inconsistencies.

## 4. Agent Execution

- [ ] Improve long-running task progress reporting.
- [ ] Improve recoverability after interruption or restart.
- [ ] Make end states explicit and easy to inspect.
- [ ] Reduce ambiguity between partial output and final result.
- [ ] Identify tasks that should require more explicit approval.

## 5. Observability

- [ ] Establish the minimum health view we want in CLI and UI.
- [ ] Add clear status for gateway, channels, providers, and automations.
- [ ] Surface the most recent actionable failure first.
- [ ] Reduce dependence on raw log-reading for common problems.

## 6. Golden Defaults

- [ ] Choose the default model setup we trust most.
- [ ] Choose the default memory path we trust most.
- [ ] Choose the default channel setup we trust most.
- [ ] Choose the default automation path we trust most.
- [ ] Mark advanced or legacy alternatives clearly.

## 7. Web Install and Browser Onboarding

Default owner: `Shared`

- [ ] Make OpenClaw installable on a VPS with a single Docker command.
- [ ] Make a fresh instance open a setup portal in the browser on first visit.
- [ ] Make browser onboarding the recommended VPS setup path.
- [ ] Keep CLI onboarding and browser onboarding on the same backend logic.

### Target User Flow

- [ ] Run one Docker command on a VPS.
- [ ] Visit the VPS IP address or domain in a browser.
- [ ] Land in a setup portal instead of the normal Control UI.
- [ ] Complete onboarding with guided steps, tooltips, and recommended defaults.
- [ ] Finish with a working OpenClaw instance and a clear next step.

### MVP Scope

- [ ] Start in bootstrap mode when config is missing or incomplete.
- [ ] Show a first-run setup portal at a dedicated route such as `/setup`.
- [ ] Require a bootstrap secret or one-time token before first configuration.
- [ ] Collect the minimum setup data needed for a working personal instance.
- [ ] Configure one recommended provider and model path.
- [ ] Configure one recommended workspace path.
- [ ] Configure one recommended primary channel path.
- [ ] Run health checks before marking setup complete.
- [ ] Lock or disable first-run setup after successful onboarding.
- [ ] Redirect users to the normal Control UI after setup is complete.

### Backend and Architecture

- [ ] Refactor onboarding logic so CLI and web use the same shared services.
- [ ] Avoid creating a second onboarding implementation with duplicated validation.
- [ ] Reuse doctor and preflight checks where possible.
- [ ] Keep advanced and rare options out of the first web onboarding release.
- [ ] Ensure bootstrap mode can transition cleanly into standard runtime mode.

### UX Requirements

- [ ] Add tooltips that explain terms, risks, and recommended choices.
- [ ] Add inline validation with clear remediation steps.
- [ ] Add "recommended" labels for default paths.
- [ ] Add progress indicators so users know where they are in setup.
- [ ] Add a final summary screen that explains what was configured.
- [ ] Add a first test step so the user can verify the instance works immediately.

### Security Requirements

- [ ] Do not expose an unauthenticated public setup portal.
- [ ] Require a bootstrap token, password, or equivalent first-run proof.
- [ ] Store provider secrets safely and avoid leaking them in UI or logs.
- [ ] Lock onboarding after first successful configuration unless explicitly reopened.
- [ ] Make remote exposure guidance explicit for IP-only and domain-based setups.
- [ ] Prefer secure domain or tunnel guidance for long-term use.

### Docker and Deployment

- [ ] Publish or standardize one official image path for VPS installs.
- [ ] Provide a single-command install path with persistent config and workspace volumes.
- [ ] Document the minimum env vars needed for first boot.
- [ ] Support a clean default path for `docker run`.
- [ ] Support a clean default path for `docker compose`.
- [ ] Make the container health state reflect whether setup is still pending.

### Nice-to-Have After MVP

- [ ] Add reverse proxy and TLS guidance in the setup portal.
- [ ] Add guided Tailscale or remote-access setup from the browser.
- [ ] Add provider-specific help content for common auth paths.
- [ ] Add channel-specific setup helpers where the backend can validate live.
- [ ] Add a recovery path for resuming an interrupted onboarding session.
- [ ] Add a way to reopen guided setup for selected sections later.

## 8. Paperclip Collaboration and OpenClaw-Native Orchestration

Default owner: `Codex`

- [ ] Make OpenClaw work seamlessly with Paperclip concepts and workflows.
- [ ] Bring the best parts of Paperclip into OpenClaw with OpenClaw's own design language.
- [ ] Avoid a bolt-on integration that feels like a different product inside OpenClaw.
- [ ] Keep the architecture compatible with OpenClaw's plugin and gateway boundaries.

### Product Goal

- [ ] Let OpenClaw act as a first-class execution runtime for Paperclip-style orchestration.
- [ ] Let OpenClaw users manage multi-agent work, tasks, and visibility without leaving OpenClaw.
- [ ] Preserve OpenClaw as the execution and device/channel layer while adding stronger control-plane features.

### What We Want to Borrow

- [ ] task and issue tracking for agents
- [ ] org-chart or role-based multi-agent coordination
- [ ] heartbeat-style execution scheduling where it improves reliability
- [ ] cost and budget visibility per agent or workflow
- [ ] better run history and operator visibility
- [ ] approval or governance checkpoints for risky work

### Integration Principles

- [ ] Keep OpenClaw's visual design, navigation, and terminology.
- [ ] Do not drop a foreign UI into OpenClaw unchanged.
- [ ] Reuse OpenClaw gateway and session concepts where possible.
- [ ] Avoid hardcoding Paperclip-specific assumptions deep in core.
- [ ] Prefer adapters, plugins, or clearly defined service seams over invasive coupling.
- [ ] Keep single-user and personal-use flows first-class even if we add team-style orchestration features.

### Architecture Exploration

- [ ] Evaluate whether we should embed selected Paperclip concepts natively instead of embedding the full product.
- [ ] Evaluate whether OpenClaw should expose a stronger execution API for external control planes.
- [ ] Evaluate whether a Paperclip compatibility plugin or bridge is the right first implementation.
- [ ] Define the boundary between OpenClaw as execution plane and orchestration as control plane.
- [ ] Decide which state belongs in OpenClaw and which state should remain external if interoperability is required.

### MVP Scope

- [ ] Support an OpenClaw-native task board for agents or workflows.
- [ ] Add a simple manager-worker workflow using existing agent capabilities.
- [ ] Add run history and execution status per task.
- [ ] Add cost visibility for those runs.
- [ ] Add a basic approval gate for sensitive workflows.
- [ ] Add one or two Paperclip-inspired orchestration views inside the OpenClaw UI.
- [ ] Keep the MVP usable for a single person running multiple agents.

### Compatibility and Interop

- [ ] Understand and document the current `openclaw_gateway` adapter behavior from Paperclip.
- [ ] Make sure OpenClaw can be a reliable execution target for that adapter or an improved successor.
- [ ] Define how auth, tokens, and invite or pairing flows should work in a stable integration.
- [ ] Decide whether we want one-way compatibility, two-way sync, or full OpenClaw-native replacement.
- [ ] Ensure integration does not break existing OpenClaw remote and gateway flows.

### UX Requirements

- [ ] Design orchestration views that look like OpenClaw, not a pasted-in admin panel.
- [ ] Keep views understandable for personal users, not only "AI company" metaphors.
- [ ] Make task, run, and cost state easy to scan at a glance.
- [ ] Add inline help for roles, budgets, approvals, and agent status.
- [ ] Make the orchestration layer feel optional when users only want a single assistant.

### Implementation Steps

- [ ] Audit Paperclip concepts and map them to existing OpenClaw surfaces.
- [ ] Identify which features fit best in core and which should start as plugins.
- [ ] Design the OpenClaw-native data model for tasks, runs, and budgets.
- [ ] Design the UI information architecture for orchestration features.
- [ ] Implement a narrow MVP before attempting full Paperclip feature parity.
- [ ] Dogfood the orchestration layer with our own OpenClaw workflows first.

### Risks to Watch

- [ ] turning OpenClaw into a second unrelated product
- [ ] duplicating Paperclip logic without a clear compatibility plan
- [ ] overfitting to "AI company" metaphors instead of personal assistant workflows
- [ ] adding too much orchestration complexity before core reliability is strong
- [ ] mixing execution-plane and control-plane state in a way that is hard to maintain

## 9. OpenViking Plugin or Extension Integration

Default owner: `Claude Code`

- [ ] Evaluate OpenViking as an OpenClaw plugin or extension, not as core code.
- [ ] Keep AGPL-licensed code isolated from OpenClaw core as much as practical.
- [ ] Use the integration to improve memory-first context handling for OpenClaw agents.
- [ ] Preserve OpenClaw's existing plugin and extension boundaries while exploring the fit.

### Product Goal

- [ ] Let OpenClaw use OpenViking as an optional context database for agent memory first.
- [ ] Make the integration feel native inside OpenClaw while remaining clearly optional.
- [ ] Improve long-running memory, retrieval, and context organization without forcing it on every user.

### Why Plugin or Extension First

- [ ] Keep OpenViking out of OpenClaw core unless there is a very strong reason otherwise.
- [ ] Reduce licensing and maintenance coupling between OpenClaw core and AGPL code.
- [ ] Make it possible to ship, enable, disable, and iterate independently.
- [ ] Keep a clean escape hatch if we later replace or narrow the integration.

### What We Want from OpenViking

- [ ] stronger structured memory for agents
- [ ] better long-running memory for tasks, sessions, and agent state
- [ ] hierarchical or filesystem-style context retrieval
- [ ] improved observability for retrieval behavior
- [ ] better long-running task context management

### Architecture Requirements

- [ ] Start with a plugin or extension seam, not direct core embedding.
- [ ] Define a narrow contract between OpenClaw and OpenViking.
- [ ] Avoid deep imports or hidden coupling across boundaries.
- [ ] Make the first version a memory plugin with retrieval support where needed.
- [ ] Keep resources and skills out of v1 unless memory absolutely requires them.
- [ ] Keep runtime failure of the plugin from degrading unrelated OpenClaw core behavior.

### Licensing and Packaging

- [ ] Keep AGPL-covered code in a separate plugin, extension, service, or repository boundary as appropriate.
- [ ] Document clearly what is bundled, what is optional, and what users install separately.
- [ ] Avoid accidental copying of AGPL implementation details into OpenClaw core.
- [ ] Review distribution strategy before bundling binaries, images, or source snapshots.
- [ ] Treat licensing review as a required gate before shipping this integration broadly.

### MVP Scope

- [ ] Build a minimal OpenClaw plugin or extension that can talk to OpenViking.
- [ ] Support one concrete memory workflow end to end.
- [ ] Persist and retrieve useful long-term memory for one dogfood agent.
- [ ] Make memory writes, reads, and summarization observable.
- [ ] Make the plugin configurable through normal OpenClaw config surfaces.
- [ ] Expose health and status so users can tell when the plugin is working.
- [ ] Test the integration in one real dogfood workflow before expanding scope.

### UX Requirements

- [ ] Present OpenViking as an optional advanced capability in OpenClaw.
- [ ] Use OpenClaw terminology and UI patterns around setup and status.
- [ ] Make setup guidance explicit if OpenViking needs its own service or runtime.
- [ ] Show when context came from OpenViking and when it did not.
- [ ] Keep the default OpenClaw path simple for users who do not need this plugin.

### Implementation Steps

- [ ] Read and map OpenViking concepts to OpenClaw memory surfaces first.
- [ ] Treat the first version explicitly as a memory plugin.
- [ ] Design the plugin contract and config shape.
- [ ] Prototype a thin adapter instead of a large first integration.
- [ ] Dogfood the integration on one OpenClaw workflow that benefits from richer context memory.
- [ ] Expand only after the memory workflow proves useful.

### Risks to Watch

- [ ] licensing confusion between core and plugin code
- [ ] too-tight coupling between OpenClaw and OpenViking internals
- [ ] turning an optional capability into a core dependency
- [ ] adding retrieval complexity that is hard to debug
- [ ] trying to solve memory, resources, and skills all at once in v1

## 10. Control UI and Navigation Overhaul

Default owner: `Shared`

- [ ] Make the OpenClaw UI easier to understand for a new user.
- [ ] Reduce how heavy, dense, and "expert-only" the current interface feels.
- [ ] Rework navigation so people can find the right area without already knowing the config model.
- [ ] Make the UI feel like a guided product, not a raw control surface.

### Current Problems to Fix

- [ ] Left navigation is overloaded and hard to prioritize for first-time users.
- [ ] The difference between Overview, Config, Automation, Infrastructure, and other sections is not obvious.
- [ ] Config pages feel too dense and expose too many advanced fields at once.
- [ ] Important actions and states are visually buried.
- [ ] The UI assumes the user already understands OpenClaw's architecture.
- [ ] Pages feel more like internal admin forms than a guided assistant product.
- [ ] New users are not clearly shown what to do first, next, or never touch.

### Product Goal

- [ ] Give OpenClaw a clearer first-run and everyday control experience.
- [ ] Make the UI feel approachable without removing power-user depth.
- [ ] Separate beginner paths from advanced operational surfaces.
- [ ] Make it obvious how to get from "just installed" to "assistant is working".

### UX Principles

- [ ] Show the most important actions first.
- [ ] Hide or collapse advanced settings until they are needed.
- [ ] Use clearer grouping based on user goals, not only internal system boundaries.
- [ ] Prefer guided flows over giant settings surfaces.
- [ ] Make the health, status, and next recommended action impossible to miss.
- [ ] Use plain language where we can instead of infrastructure-heavy wording.

### Simple and Advanced Modes

- [ ] Add a clear UI mode split: `Simple` and `Advanced`.
- [ ] Make `Simple` the default for new users.
- [ ] Make `Advanced` available for power users and debugging without degrading the beginner experience.
- [ ] Keep both modes in one product with shared data and shared backend behavior.

### Simple Mode Goals

- [ ] Focus on setup, chat, channels, agents, memory, and everyday automations.
- [ ] Show only the safest and most common controls by default.
- [ ] Prefer guided flows, summaries, toggles, and recommended presets over raw schema editing.
- [ ] Explain what each area is for in plain language.
- [ ] Show a strong "what should I do next?" path at all times.

### Advanced Mode Goals

- [ ] Expose the full operational and configuration surface needed by power users.
- [ ] Keep raw config, infrastructure, diagnostics, logs, advanced automation, and expert controls available.
- [ ] Make advanced capabilities easier to discover once the user explicitly opts into them.
- [ ] Preserve deep control without forcing it onto new users.

### Navigation Rules for UI Modes

- [ ] In `Simple` mode, keep the sidebar short and task-oriented.
- [ ] In `Simple` mode, group pages by user goals instead of internal architecture.
- [ ] In `Advanced` mode, expose the fuller system map and expert navigation tree.
- [ ] Keep page URLs and backend behavior compatible across both modes where possible.
- [ ] Make switching between modes obvious and reversible.

### Concrete Page Map: Simple Mode

`Simple` mode should contain only the surfaces most users need to get OpenClaw working and keep it useful day to day.

#### 1. Home

Purpose:

- Show whether OpenClaw is healthy.
- Show whether setup is complete.
- Show the next recommended action.
- Show the most important alerts.

Should include:

- [ ] gateway status
- [ ] model/provider status
- [ ] primary channel status
- [ ] memory status
- [ ] automation summary
- [ ] recent activity summary
- [ ] prominent "next step" actions
- [ ] warnings that need attention

Should not include:

- [ ] raw event logs by default
- [ ] low-level infrastructure fields
- [ ] dense stats that do not change user decisions

#### 2. Setup

Purpose:

- Guide the user through initial or partial setup.
- Make onboarding resumable.
- Offer recommended defaults and inline help.

Should include:

- [ ] provider and model setup
- [ ] workspace setup
- [ ] primary channel setup
- [ ] memory setup
- [ ] first automation setup
- [ ] test connection and health checks
- [ ] guided repair steps when setup is incomplete

Should not include:

- [ ] raw schema editing
- [ ] obscure compatibility toggles
- [ ] expert networking or sandbox fields unless required

#### 3. Chat

Purpose:

- Talk to the assistant directly.
- View the current active conversation and simple session history.

Should include:

- [ ] current chat surface
- [ ] recent conversations
- [ ] session picker in a simplified form
- [ ] send test message actions where relevant

Should not include:

- [ ] internal session-key mechanics unless the user opts in
- [ ] advanced routing internals

#### 4. Channels

Purpose:

- Connect and manage the main messaging surfaces.
- Make it obvious which channels are working and which are broken.

Should include:

- [ ] primary channel connection status
- [ ] add channel flow for recommended channels
- [ ] reconnect and repair actions
- [ ] basic allowlist or pairing guidance
- [ ] send test / verify channel actions

Should not include:

- [ ] advanced channel-specific edge-case settings by default
- [ ] long lists of internal identifiers unless necessary

#### 5. Agents

Purpose:

- Manage the main assistant and a small number of additional agents.
- Keep agent setup understandable.

Should include:

- [ ] primary agent overview
- [ ] create agent flow
- [ ] agent purpose / workspace / model summary
- [ ] basic active/inactive state
- [ ] recent run or task summary

Should not include:

- [ ] advanced routing trees
- [ ] raw contract-level agent configuration

#### 6. Automations

Purpose:

- Create and manage the most common recurring tasks.

Should include:

- [ ] recurring tasks and schedules
- [ ] recent runs
- [ ] success/failure summary
- [ ] create automation flow from simple templates
- [ ] basic approvals if needed

Should not include:

- [ ] full hooks, bindings, and advanced forwarding structures by default
- [ ] low-level cron and integration internals unless the user opts in

#### 7. Memory

Purpose:

- Show whether memory is enabled and working.
- Let users manage simple memory behavior.

Should include:

- [ ] current memory provider or plugin
- [ ] memory health and status
- [ ] clear explanation of what memory does
- [ ] basic enable/disable and recommended settings
- [ ] simple inspect or clear actions where safe

Should not include:

- [ ] advanced retrieval tuning
- [ ] low-level storage knobs by default

#### 8. Help

Purpose:

- Give users one obvious place to recover when confused.

Should include:

- [ ] health explanation
- [ ] common fixes
- [ ] docs links
- [ ] doctor or repair entry points
- [ ] support / troubleshooting guidance

### Concrete Page Map: Advanced Mode

`Advanced` mode should expose the full OpenClaw surface, including everything already available today plus future expert-only sections.

#### 1. Overview

Should include:

- [ ] status
- [ ] health
- [ ] snapshot
- [ ] recent sessions
- [ ] usage and cost summaries
- [ ] alerts
- [ ] event and gateway log summaries

#### 2. Chat

Should include:

- [ ] full chat and session tooling
- [ ] deeper session switching and inspection
- [ ] debug-friendly conversation state where available

#### 3. Channels

Should include:

- [ ] all supported built-in and extension channels
- [ ] advanced channel configuration
- [ ] pairing, allowlists, group behavior, and channel-specific controls
- [ ] diagnostics and repair tools for channels

#### 4. Instances

Should include:

- [ ] instance management surfaces
- [ ] runtime instance status and controls

#### 5. Sessions

Should include:

- [ ] full session inventory
- [ ] internal session details
- [ ] routing-related session context
- [ ] deeper inspection tools

#### 6. Usage

Should include:

- [ ] token usage
- [ ] cost tracking
- [ ] rate or quota related visibility
- [ ] historical usage analysis where available

#### 7. Cron Jobs

Should include:

- [ ] cron job inventory
- [ ] detailed schedules
- [ ] run history
- [ ] failure and retry visibility

#### 8. Agents

Should include:

- [ ] full agent configuration
- [ ] agent routing and behavior controls
- [ ] model and workspace depth
- [ ] advanced execution options

#### 9. Skills

Should include:

- [ ] full skills inventory
- [ ] install/enable/disable paths
- [ ] dependency and health visibility
- [ ] advanced management surfaces

#### 10. Nodes

Should include:

- [ ] node connectivity
- [ ] node capabilities
- [ ] device and runtime controls

#### 11. Config

Should include:

- [ ] all existing OpenClaw settings
- [ ] current full config form and raw views
- [ ] schema-driven sections
- [ ] expert-only fields
- [ ] risky and legacy settings with explicit labels

#### 12. Communications

Should include:

- [ ] all communication-related settings currently available
- [ ] advanced policy and routing controls where applicable

#### 13. Appearance

Should include:

- [ ] all UI appearance settings currently available

#### 14. Automation

Should include:

- [ ] commands
- [ ] hooks
- [ ] bindings
- [ ] cron
- [ ] approvals
- [ ] plugins
- [ ] all advanced automation settings currently available

#### 15. Infrastructure

Should include:

- [ ] gateway settings
- [ ] web settings
- [ ] browser settings
- [ ] node host settings
- [ ] canvas host settings
- [ ] discovery settings
- [ ] media settings
- [ ] app settings
- [ ] MCP settings
- [ ] all expert networking and runtime controls

#### 16. All Agents

Should include:

- [ ] the full multi-agent inventory and management surfaces

#### 17. Debug

Should include:

- [ ] debugging surfaces
- [ ] internal diagnostics
- [ ] developer-focused inspection tools

#### 18. Logs

Should include:

- [ ] full logs access
- [ ] gateway logs
- [ ] event logs
- [ ] diagnostic log views

#### 19. Plugins and Extensions

Should include:

- [ ] plugin inventory
- [ ] extension inventory
- [ ] plugin health
- [ ] advanced enablement and config surfaces

### Concrete Settings Rules by Mode

#### Simple Mode Should Show

- [ ] provider choice
- [ ] recommended model choice
- [ ] primary channel connect and repair
- [ ] agent name, purpose, and workspace basics
- [ ] memory on/off and recommended memory choice
- [ ] simple automations and schedules
- [ ] essential auth and connection status
- [ ] clear warnings and recommended fixes

#### Simple Mode Should Hide by Default

- [ ] raw config editors
- [ ] legacy options
- [ ] risky auth and network controls
- [ ] advanced routing and forwarding rules
- [ ] approval forwarding internals
- [ ] environment import tuning
- [ ] rate-limit internals
- [ ] deep media/browser/discovery/MCP knobs
- [ ] debug and log-heavy operational screens

#### Advanced Mode Should Show

- [ ] every setting OpenClaw already supports
- [ ] raw and schema-driven config surfaces
- [ ] expert infrastructure and networking controls
- [ ] detailed automation and approval controls
- [ ] diagnostics, logs, and developer tools
- [ ] plugin and extension management depth

### Migration Rule for Existing UI

- [ ] Treat the current UI roughly as the base for `Advanced` mode.
- [ ] Build `Simple` mode as a curated layer above the same backend and config model.
- [ ] Do not delete advanced capability just to make `Simple` mode cleaner.
- [ ] Do not expose advanced capability in `Simple` mode unless it is absolutely necessary for success.

### Page Strategy for UI Modes

- [ ] `Overview` should have a simple summary-first version and a richer operational version.
- [ ] `Config` should show guided settings in `Simple` mode and full config structure in `Advanced` mode.
- [ ] `Automation` should show common flows in `Simple` mode and full hooks/bindings/approvals depth in `Advanced` mode.
- [ ] `Infrastructure` should be hidden or heavily simplified in `Simple` mode.
- [ ] `Logs`, `Debug`, and similar expert surfaces should live primarily in `Advanced` mode.
- [ ] New plugin and extension pages should declare whether they support `Simple`, `Advanced`, or both.

### Config UX Rules for UI Modes

- [ ] Tag settings as `simple`, `advanced`, `risky`, or `legacy`.
- [ ] Hide advanced and risky settings from `Simple` mode by default.
- [ ] Avoid showing raw schema structure to `Simple` users unless no better abstraction exists.
- [ ] Keep the same source of truth for settings across both modes.
- [ ] Ensure edits made in `Simple` mode remain valid and visible in `Advanced` mode.
- [ ] Ensure advanced edits do not silently break the simplified views.

### Empty States and Guidance

- [ ] In `Simple` mode, every major page should explain what the page is for.
- [ ] In `Simple` mode, every empty state should suggest the next action.
- [ ] In `Simple` mode, every broken state should suggest the most likely fix.
- [ ] In `Advanced` mode, guidance can be lighter but should still exist for dangerous or complex sections.

### Mode Switching Requirements

- [ ] Let users switch between `Simple` and `Advanced` from a persistent global control.
- [ ] Remember the chosen mode per user or browser session.
- [ ] Let onboarding start users in `Simple` mode automatically.
- [ ] Allow specific deep links or pages to suggest switching to `Advanced` when needed.
- [ ] Never auto-switch a user into `Advanced` just because a feature is complex.

### Safety and Product Rules

- [ ] `Simple` mode must not hide critical health warnings or broken states.
- [ ] `Simple` mode must still surface dangerous configuration consequences in plain language.
- [ ] `Advanced` mode must not become the only place where basic tasks actually work.
- [ ] Do not fork the product into two disconnected experiences with separate logic.
- [ ] Keep one shared backend and one shared config model.

### Implementation Work for UI Modes

- [ ] Define the top-level page inventory for `Simple` mode.
- [ ] Define the top-level page inventory for `Advanced` mode.
- [ ] Define the shared layout shell and the mode switch behavior.
- [ ] Add metadata to pages, sections, and config fields for mode visibility.
- [ ] Build the shell, Overview, and Config around the new mode system first.
- [ ] Validate the mode split with a real first-time user flow.
- [ ] Validate that power-user tasks remain possible without awkward workarounds.

### Information Architecture Work

- [ ] Audit the current sidebar and top-level page structure.
- [ ] Redesign navigation around user tasks such as setup, chat, channels, agents, automations, and system health.
- [ ] Decide which areas should be first-class in navigation and which should move under advanced settings.
- [ ] Separate first-run setup surfaces from ongoing operations surfaces.
- [ ] Add a clear home/dashboard page that answers: is OpenClaw healthy, what needs attention, and what should I do next.

### Config UX Work

- [ ] Split beginner-safe settings from expert-only settings.
- [ ] Collapse advanced sections by default.
- [ ] Add stronger labels such as recommended, advanced, risky, and legacy.
- [ ] Reduce form density and improve spacing, grouping, and scanability.
- [ ] Add contextual explanations and examples next to confusing settings.
- [ ] Design task-oriented setup views instead of dumping raw config categories.

### First-Run UX Work

- [ ] Make the first-run browser onboarding the primary new-user experience for VPS installs.
- [ ] Ensure the normal Control UI does not overwhelm users before setup is complete.
- [ ] Add clearer post-onboarding guidance once the instance is configured.
- [ ] Create a guided "what to do next" panel after successful setup.

### Observability UX Work

- [ ] Surface alerts, broken dependencies, and health warnings more clearly.
- [ ] Make logs and debug views secondary, not the first thing users need to parse.
- [ ] Show the current state of channels, providers, automations, and agents in a simpler summary view.
- [ ] Make blocked or misconfigured states actionable with one obvious next step.

### MVP Scope

- [ ] Redesign the sidebar and top-level navigation.
- [ ] Simplify the Overview page so it is more of a command center and less of a dump.
- [ ] Rework Config so the first layer is task-based and advanced fields are tucked away.
- [ ] Rework Automation and Infrastructure pages so they do not read like raw schema editors.
- [ ] Add empty states, inline guidance, and next-step prompts across key pages.
- [ ] Validate the redesign on a new-user flow, not just with existing OpenClaw knowledge.

### Design Direction

- [ ] Keep OpenClaw's own visual identity, but make it warmer and more directed.
- [ ] Increase hierarchy and contrast around important actions and status.
- [ ] Reduce visual monotony from too many similar dark panels.
- [ ] Use more intentional spacing and stronger page structure.
- [ ] Make the product feel more alive and less like a hidden admin backend.

### Implementation Steps

- [ ] Audit current UI pain points with screenshots and page-by-page notes.
- [ ] Define the new navigation model before changing components ad hoc.
- [ ] Identify the smallest set of shared layout primitives that need redesign.
- [ ] Prototype the new shell and overview before redesigning every detail page.
- [ ] Move the highest-friction pages first: Overview, Config, Automation, and Infrastructure.
- [ ] Dogfood the new UI with someone who does not already know the current layout.

### Risks to Watch

- [ ] polishing visuals without fixing navigation and comprehension
- [ ] hiding necessary power-user features too deeply
- [ ] redesigning page chrome without improving the setup journey
- [ ] preserving current config taxonomy even when it is confusing for users

## Backlog: First 10 Issues to Open or Track

- [ ] Define the recommended personal stack.
- [ ] Audit `openclaw onboard`.
- [ ] Audit `openclaw doctor`.
- [ ] Build a clear "no reply" troubleshooting path.
- [ ] Standardize task status and result handling.
- [ ] Turn 3 personal automations into first-class flows.
- [ ] Improve reconnect reliability in our main channels.
- [ ] Improve provider/model auth health visibility.
- [ ] Reduce memory setup ambiguity to one recommended path.
- [ ] Make recommended choices clearly visible in CLI and UI.

## Week 1 Plan

This is the default starting point unless we explicitly re-prioritize.

- [ ] Define the 3 primary dogfood scenarios.
- [ ] Define the recommended personal stack.
- [ ] Run a focused audit of `openclaw onboard`.
- [ ] Run a focused audit of `openclaw doctor`.
- [ ] Create a top 10 friction list from our recent real usage.
- [ ] Pick the first 3 issues to fix immediately.
- [ ] Scope the browser onboarding MVP for VPS installs.
- [ ] Scope the Paperclip-inspired OpenClaw orchestration MVP.
- [ ] Scope the OpenViking plugin or extension MVP.
- [ ] Audit Control UI navigation and first-run comprehension.

## Decision Rules

When choosing between tasks, use this order:

1. Fix things that block daily use.
2. Fix things that are hard to diagnose.
3. Fix things that save us time every week.
4. Improve the golden path.
5. Add new capability only when it directly strengthens the above.

## Scope Rules

- One issue or PR should stay focused on one problem.
- Do not hide compatibility fixes in unrelated refactors.
- If a fix is extension-specific, prefer the plugin-owned seam over a new core special case.
- If a config behavior is legacy, prefer doctor-owned repair paths over new runtime migration logic.
- If a change affects published surfaces, compatibility matters more than local convenience.

## Notes

Use this file as the operating backlog.

As we learn more, we should:

- add links to issues or PRs beside checklist items
- mark owners for active tasks
- split large items into smaller scoped work
- remove ideas that do not support daily dogfooding

## Recommended Personal Stack

Fill this in first.

- Primary channel: [ ]
- Backup channel: [ ]
- Primary model provider: [ ]
- Preferred model: [ ]
- Fallback model: [ ]
- Memory path: [ ]
- Local or remote default: [ ]
- Primary automation path: [ ]
- Primary client surface: [ ]
- Family OS first: [mobile-first household platform]
- Household admin UX: [single household, shared admin]
- Smart-home default: [Home Assistant first]
- Server ops default: [observability + SSH first]
- Household notifications default: [mobile push first]
- Cloud durability default: [local-first with optional paid cloud later]
