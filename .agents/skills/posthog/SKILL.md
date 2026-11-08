---
name: posthog
description: Query and manage this portfolio's PostHog analytics using posthog-cli.
---

Use `posthog-cli api` for PostHog tasks; no MCP server is needed.

- Before the first PostHog API operation in a session, run `posthog-cli api --agent-help` for current usage and discovery guidance.
- Discover only relevant tools with `posthog-cli api search <terms>`, then inspect `posthog-cli api info <tool>` and drill into schemas as needed. Prefer bounded queries and compact JSON output.
- For task-specific workflows, consult `posthog-cli api skill list`; read a matching workflow only when needed. Keep any installed skills project-local.
- Use `posthog-cli api call --dry-run <tool> '<json>'` to preview mutations. Execute only changes authorized by the user's request; destructive tools require `--confirm`.
- If authentication is missing, ask the user to run `posthog-cli login`. Never print or commit credentials. Confirm the intended project before querying or changing data.
