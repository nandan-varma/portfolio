import type { APIContext } from "astro";
import { FILES_ORIGIN } from "@/consts";
import { POSTHOG_ENABLED, POSTHOG_INGEST_HOST, POSTHOG_KEY } from "@/lib/posthog";

const RESUMES: Record<string, string> = {
  // Stable keys in the R2 bucket; the resume builder publishes them with `--publish resume` (or resume/apple).
  "/cv": `${FILES_ORIGIN}/resume`,
  "/resume": `${FILES_ORIGIN}/resume`,
  "/resume/apple": `${FILES_ORIGIN}/resume/apple`,
};
// Each path has its own route file, so unknown variants fall through to the site 404 page.
// Link unfurlers and scanners open shared resume links without a person behind them.
const BOT_AGENT = /bot|crawl|spider|slurp|preview|scan|facebookexternalhit|embedly|whatsapp|telegram|discord|skype|curl|wget|python|go-http|headless|lighthouse/i;
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

// Redirects immediately; the PostHog event is sent after the response via waitUntil.
export function openResume(context: APIContext): Response {
  const variant = context.url.pathname.replace(/\/$/, "");
  const destination = RESUMES[variant];
  if (!destination) throw new Error(`No resume for ${variant}`);

  const userAgent = context.request.headers.get("user-agent") ?? "";
  // Do Not Track and Global Privacy Control opt out, matching the client SDK (see /privacy).
  const optedOut = context.request.headers.get("dnt") === "1" || context.request.headers.get("sec-gpc") === "1";
  // Browsers mark speculative loads (hover prefetch, prerender); nobody has opened the resume yet.
  const purpose = context.request.headers.get("sec-purpose") ?? context.request.headers.get("purpose") ?? "";
  const speculative = /prefetch|prerender/i.test(purpose);
  if (POSTHOG_KEY && POSTHOG_ENABLED && context.request.method === "GET" && !optedOut && !speculative && !BOT_AGENT.test(userAgent)) {
    context.locals.cfContext.waitUntil(captureResumeOpened(context, POSTHOG_KEY, variant, userAgent).catch((error) => console.error("resume_opened capture failed", error)));
  }
  return new Response(null, { status: 302, headers: { Location: destination, "Cache-Control": "no-store", ...(variant === "/resume" && { Vary: "Accept", Link: '</resume.md>; rel="alternate"; type="text/markdown"' }) } });
}

async function captureResumeOpened({ url, request, cookies, clientAddress }: APIContext, key: string, variant: string, userAgent: string) {
  // Visitors who came from the site keep their PostHog identity and session.
  let distinctId: string = crypto.randomUUID();
  let sessionId: string | undefined;
  try {
    const state = JSON.parse(cookies.get(`ph_${key}_posthog`)?.value ?? "{}");
    if (typeof state.distinct_id === "string") distinctId = state.distinct_id;
    const [lastActivity, id] = state.$sesid ?? [];
    if (typeof id === "string" && Date.now() - lastActivity < SESSION_TIMEOUT_MS) sessionId = id;
  } catch {
    // Malformed or missing cookie: count as a new anonymous visitor.
  }

  const referrer = request.headers.get("referer");
  const campaign = Object.fromEntries([...url.searchParams].filter(([name]) => name.startsWith("utm_") || name.endsWith("clid")));
  await fetch(`${POSTHOG_INGEST_HOST}/i/v0/e/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      api_key: key,
      event: "resume_opened",
      distinct_id: distinctId,
      timestamp: new Date().toISOString(),
      properties: {
        resume_variant: variant,
        $process_person_profile: false,
        $lib: "portfolio-server",
        $current_url: url.origin + url.pathname,
        $host: url.host,
        $pathname: url.pathname,
        $referrer: referrer ?? "$direct",
        $referring_domain: referringDomain(referrer),
        $raw_user_agent: userAgent,
        $ip: clientAddress,
        ...(sessionId && { $session_id: sessionId }),
        ...campaign,
      },
    }),
  });
}

function referringDomain(referrer: string | null): string {
  if (!referrer) return "$direct";
  try {
    return new URL(referrer).hostname;
  } catch {
    return "$direct"; // Malformed Referer header
  }
}
