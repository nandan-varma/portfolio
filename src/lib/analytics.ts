// Event tracking for PostHog. The snippet in components/layout/PostHog.astro defines
// window.posthog as a queueing stub, so calls made before the SDK loads still send.
//
// Markup declares events instead of per-page scripts:
//   <body data-analytics-page-event="project_opened" data-analytics-props='{"project_id":"mars"}'>
//   <a data-analytics-event="project_card_clicked" data-analytics-props='{"project_id":"mars"}'>
//   <div data-analytics-read-end></div>   end of an article: sends article_finished once
// Any other link to another site is captured as outbound_link_clicked.

type Properties = Record<string, unknown>;

declare global {
  interface Window {
    posthog?: { capture(event: string, properties?: Properties, options?: { timestamp?: Date }): void };
  }
}

const SITE_HOSTS = new Set([location.hostname, "nandan.fyi", "www.nandan.fyi"]);

export function capture(event: string, properties?: Properties) {
  // Pin the time and page now; a queued call is replayed after the SDK loads.
  window.posthog?.capture(event, { $current_url: location.href, $pathname: location.pathname, ...properties }, { timestamp: new Date() });
}

function readProps(element: HTMLElement): Properties {
  try {
    return JSON.parse(element.dataset.analyticsProps || "{}");
  } catch {
    return {};
  }
}

function trackPage() {
  capture("$pageview", { title: document.title });
  const event = document.body.dataset.analyticsPageEvent;
  if (event) capture(event, { referrer: document.referrer || null, ...readProps(document.body) });
}

function trackClick(event: MouseEvent) {
  if (event.button > 1) return; // Primary and middle clicks only
  const target = event.target instanceof Element ? event.target : null;
  const element = target?.closest<HTMLElement>("[data-analytics-event], a[href]");
  if (!element || element.closest(".ph-no-capture")) return;

  if (element.dataset.analyticsEvent) {
    capture(element.dataset.analyticsEvent, readProps(element));
  } else if (element instanceof HTMLAnchorElement && /^https?:$/.test(element.protocol) && !SITE_HOSTS.has(element.hostname)) {
    capture("outbound_link_clicked", {
      link_url: element.origin + element.pathname,
      link_domain: element.hostname,
      link_text: element.textContent?.trim().replace(/\s+/g, " ").slice(0, 100),
    });
  }
}

// Reading to the end of an article is the strongest signal that a page worked. The end has to
// stay on screen for a while: briefly after scrolling to it, longer when the whole article fit
// on the first screen (or the visitor landed below it), so a glance is never counted as a read.
const DWELL_AFTER_SCROLL_MS = 3000;
const DWELL_WITHOUT_SCROLL_MS = 20000;

function trackReadEnd() {
  const end = document.querySelector("[data-analytics-read-end]");
  if (!end) return;
  const started = performance.now();
  const startY = scrollY;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const observer = new IntersectionObserver((entries) => {
    clearTimeout(timer);
    if (!entries.some((entry) => entry.isIntersecting)) return;
    const scrolled = Math.abs(scrollY - startY) > innerHeight / 2;
    timer = setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      observer.disconnect();
      capture("article_finished", { ...readProps(document.body), seconds_on_page: Math.round((performance.now() - started) / 1000) });
    }, scrolled ? DWELL_AFTER_SCROLL_MS : DWELL_WITHOUT_SCROLL_MS);
  });
  observer.observe(end);
}

export function initializeAnalytics() {
  if (!window.posthog) return;
  trackPage();
  trackReadEnd();
  // A back/forward cache restore shows a frozen page without reloading it.
  addEventListener("pageshow", (event) => {
    if (event.persisted) trackPage();
  });
  document.addEventListener("click", trackClick, { capture: true });
  document.addEventListener("auxclick", trackClick, { capture: true });
}