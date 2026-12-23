// Shared by the client snippet (components/layout/PostHog.astro) and server-side capture
// (lib/resume.ts). Only production builds report (see astro.config.mjs), so local dev
// and preview URLs never pollute data.
export const POSTHOG_KEY: string | undefined = import.meta.env.PUBLIC_POSTHOG_KEY;
export const POSTHOG_ENABLED = Boolean(POSTHOG_KEY) && import.meta.env.ANALYTICS_ENABLED;
// Server-to-server ingestion; browsers go through the same-origin /t proxy in src/worker.ts.
export const POSTHOG_INGEST_HOST = "https://us.i.posthog.com";
