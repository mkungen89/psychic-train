# OpenClaw Future Options

Deferred options and non-selected alternatives from planning.

These are not rejected forever. They are intentionally deferred so `TODO.md` can stay focused on the active roadmap.

## Future Product Directions

### Home + Family

- Status: `Deferred`
- Description: Build family workflows and smart-home control as equal first-class pillars from the start.
- Why deferred: Too broad for the first product identity and would dilute `Family OS` v1.
- Revisit when: Family OS is stable and the Home Assistant module proves strong daily value.

### Home Lab OS

- Status: `Deferred`
- Description: Make OpenClaw primarily a server and homelab control plane before family workflows.
- Why deferred: Current direction prioritizes household and family experience first.
- Revisit when: Server Ops becomes a stronger standalone reason to use OpenClaw than Family OS.

### Allt-i-ett hushall

- Status: `Deferred`
- Description: Give family, smart home, and server operations equal product weight from day one.
- Why deferred: Too much concurrent surface area for a coherent v1.
- Revisit when: The core household model and mobile UX are stable enough to support broader parallel expansion.

## Future Family Variants

### Shopping + Tasks First

- Status: `Deferred`
- Description: Start the family product with shopping lists and household task management before calendar/reminders.
- Why deferred: Calendar and reminders were chosen as the clearest first value loop.
- Revisit when: Calendar/reminder workflows are stable and the next family slice is ready.

### All Three Together

- Status: `Deferred`
- Description: Launch calendar, reminders, and shopping lists as one combined first family release.
- Why deferred: Larger app and data-model scope than needed for v1.
- Revisit when: The first family data model and notification flows are already in place.

### Multi-Admin Household

- Status: `Deferred`
- Description: Support multiple adult administrators with equal control from the start.
- Why deferred: Shared-admin household is simpler for v1.
- Revisit when: Household permissions and conflict resolution are mature enough.

### Per-Person Isolated

- Status: `Deferred`
- Description: Give each family member more strongly isolated data and policy boundaries from day one.
- Why deferred: Adds significant identity, sharing, and privacy complexity to v1.
- Revisit when: Household identity and permission models are already working well in production.

## Future Smart Home Variants

### Native Device Mix

- Status: `Deferred`
- Description: Integrate directly with multiple brands and protocols instead of starting with Home Assistant.
- Why deferred: Home Assistant first is the cleaner and narrower integration strategy.
- Revisit when: The Home Assistant module is solid and there is demand for direct vendor integrations.

### Read-Only First

- Status: `Deferred`
- Description: Only show smart-home status and notifications, with no write actions in the first phase.
- Why deferred: `Safe routines first` gives more practical value while staying controlled.
- Revisit when: Write control proves too risky or too complex in early design review.

### Full Device Control

- Status: `Deferred`
- Description: Expose broad direct control over all available smart devices from the start.
- Why deferred: Too large and risky for the first smart-home slice.
- Revisit when: Safe routines, approvals, and device trust models are mature.

### Visibility Only

- Status: `Deferred`
- Description: Treat smart home purely as a monitoring surface with no active control.
- Why deferred: The chosen direction includes some safe control, not just read-only visibility.
- Revisit when: Users mainly want awareness and not actions.

### Wider Vendor-First Smart Home

- Status: `Deferred`
- Description: Expand smart-home support through many vendor-specific direct integrations early.
- Why deferred: Would create more maintenance and discovery surface than Home Assistant first.
- Revisit when: One or more device ecosystems justify a dedicated integration beyond Home Assistant.

## Future Server Ops Variants

### Full Homelab Control

- Status: `Deferred`
- Description: Include provisioning, lifecycle control, and deeper infrastructure management in the first server release.
- Why deferred: Observability and SSH first is a much tighter v1.
- Revisit when: Inventory, checks, and safe operations are already dependable.

### Monitoring Only

- Status: `Deferred`
- Description: Limit server support to inventory, status, and alerts with no active SSH actions.
- Why deferred: The chosen direction includes safe operational SSH actions for real utility.
- Revisit when: Active actions prove too risky for the first server module.

### Manual Inventory First

- Status: `Deferred`
- Description: Require users to add servers manually before any automated discovery exists.
- Why deferred: Agent-managed discovery was chosen as the first discovery model.
- Revisit when: Discovery is too unreliable across real home networks.

### Network Scan First

- Status: `Deferred`
- Description: Make direct network scanning the primary way to discover servers on local networks.
- Why deferred: Agent-managed discovery is narrower and more controllable.
- Revisit when: There is a clear need for broader local discovery and a safe scanning model.

## Future Client/App Variants

### Web First

- Status: `Deferred`
- Description: Make the web Control UI the main product surface instead of mobile.
- Why deferred: Family OS and household notifications fit mobile-first better.
- Revisit when: Admin-heavy workflows dominate over day-to-day family interactions.

### Equal Web + Mobile

- Status: `Deferred`
- Description: Treat web and mobile as equally first-class from the first implementation phase.
- Why deferred: Doubles the polish and coordination burden for v1.
- Revisit when: The core household flows are stable enough to invest equally in both.

### Separat Family-app

- Status: `Deferred`
- Description: Build a separate family-focused app instead of extending the existing OpenClaw apps.
- Why deferred: Extending the current app base is the faster path with less product fragmentation.
- Revisit when: The family product identity clearly needs its own brand or distribution model.

### Chat first

- Status: `Deferred`
- Description: Deliver most family reminders through chat channels rather than mobile push.
- Why deferred: Mobile push was chosen as the default notification surface.
- Revisit when: A target audience already lives primarily inside chat channels.

### Mixed required

- Status: `Deferred`
- Description: Treat push, chat, and SMS as equally strong mandatory notification surfaces from the start.
- Why deferred: Too much delivery complexity for v1.
- Revisit when: The base notification engine already works reliably across one primary surface.

## Future Cloud Variants

### Cloud Account Required

- Status: `Deferred`
- Description: Make cloud accounts and cloud state central to the product from the beginning.
- Why deferred: Current direction is local-first with optional paid cloud.
- Revisit when: The product needs cross-device sync or hosted experiences that cannot be delivered locally first.

### Self-Hosted Only

- Status: `Deferred`
- Description: Avoid any cloud save or premium cloud features entirely.
- Why deferred: Optional paid cloud remains interesting as a premium backup/sync layer.
- Revisit when: Privacy, complexity, or business constraints make any cloud offering undesirable.

## Future Privacy/Account Variants

### Tekniska hem

- Status: `Deferred`
- Description: Position the whole platform primarily for homelab-heavy technical households.
- Why deferred: Current primary audience is broader: families plus power users.
- Revisit when: Product traction clearly skews toward technical household operators.

## Future Integration Variants

### Broader Paperclip Parity

- Status: `Deferred`
- Description: Chase much fuller Paperclip feature parity inside OpenClaw.
- Why deferred: The active plan is OpenClaw-native orchestration with focused compatibility, not parity-first.
- Revisit when: The first orchestration MVP is working and stronger Paperclip feature coverage is still desirable.

### OpenViking Resources and Skills

- Status: `Deferred`
- Description: Expand the OpenViking integration beyond memory into resources and skills.
- Why deferred: The current plugin direction is explicitly memory-first.
- Revisit when: The memory plugin is useful in production and the next context layer is clearly worth adding.

### More Aggressive Browser Onboarding

- Status: `Deferred`
- Description: Put a much broader setup and operational surface into the first browser onboarding experience.
- Why deferred: The chosen browser onboarding scope is intentionally narrow and guided.
- Revisit when: The core setup portal is proven and advanced setup paths need to move into web.

## Future UI/UX Variants

### Different Simplification Strategy Than Simple/Advanced

- Status: `Deferred`
- Description: Use a different simplification model than the chosen `Simple` and `Advanced` split.
- Why deferred: The active plan is a two-mode product with one shared backend and config model.
- Revisit when: The two-mode approach proves too confusing or too costly to maintain.
