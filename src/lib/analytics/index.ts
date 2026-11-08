import type { PostHog, Properties } from 'posthog-js';

const SITE_HOSTS = ['nandan.fyi', 'www.nandan.fyi'];
// Test builds run against localhost and expose captured events instead of relying on network timing.
const testMode = import.meta.env.PUBLIC_ANALYTICS_TEST_MODE === 'true' && ['localhost', '127.0.0.1'].includes(location.hostname);
let posthog: PostHog | undefined;
let queue: [string, Properties | undefined][] | undefined;
let trackedBody: HTMLElement | null = null;

// Events raised before PostHog loads are queued and flushed once it is ready.
export function capture(event: string, properties?: Properties) {
  if (posthog) posthog.capture(event, properties);
  else queue?.push([event, properties]);
}

function trackPage() {
  // astro:page-load fires once per settled page; the body check guards the initial-load race.
  if (trackedBody === document.body) return;
  trackedBody = document.body;
  const { pageType, contentType, contentId, contentTitle } = document.body.dataset;
  capture('$pageview', {
    // Pinned now, because a queued pageview may be sent after the visitor has moved on.
    $current_url: location.href,
    $pathname: location.pathname,
    title: document.title,
    page_type: pageType,
    ...(contentId && { content_type: contentType, content_id: contentId, content_title: contentTitle }),
  });
}

async function load(key: string) {
  const { default: client } = await import('posthog-js');
  client.init(key, {
    api_host: '/t', // Same-origin proxy in vercel.json
    ui_host: 'https://us.posthog.com',
    defaults: '2026-01-30',
    // Pageviews are sent on astro:page-load, after the destination title and DOM exist.
    capture_pageview: false,
    person_profiles: 'identified_only',
    respect_dnt: true,
    capture_exceptions: true,
    ...(testMode && {
      disable_session_recording: true,
      opt_out_useragent_filter: true, // Headless browsers are otherwise filtered as bots
      before_send: event => {
        if (event) window.dispatchEvent(new CustomEvent('portfolio:analytics', { detail: structuredClone(event) }));
        return event;
      },
    }),
  });
  posthog = client;
  for (const [event, properties] of queue!) client.capture(event, properties);
  queue = undefined;
}

export function initializeAnalytics() {
  const key = import.meta.env.PUBLIC_POSTHOG_KEY;
  // Only production hosts report, so local dev and preview deploys never pollute real data.
  const enabled = testMode || (import.meta.env.PROD && SITE_HOSTS.includes(location.hostname));
  if (queue || posthog || !key || !enabled) return;
  queue = [];

  document.addEventListener('astro:page-load', trackPage);
  // Back/forward cache restores a frozen page without firing astro:page-load.
  addEventListener('pageshow', event => {
    if (event.persisted) { trackedBody = null; trackPage(); }
  });
  // This module may run after the router's first astro:page-load has already fired.
  if (document.readyState === 'complete') trackPage();
  else addEventListener('load', trackPage, { once: true });

  // Keep the SDK off the critical path for first paint and transitions.
  const start = () => void load(key);
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 3000 });
  else setTimeout(start, 1500);
}
