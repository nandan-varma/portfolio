This is a personal portfolio. There are no ads, no accounts, and nothing is sold or shared for marketing.

## Analytics

The site uses [PostHog](https://posthog.com) (US cloud), loaded through this site's own domain, to see which pages and projects people read. On production pages it records:

- Page views, clicks on links and cards, scroll and click heatmaps, and JavaScript errors.
- Session replays of how pages are navigated. Every form input is masked and nothing you type is recorded.
- An anonymous, random visitor ID kept in a first-party cookie and local storage, so repeat visits count once. No profile is created unless you identify yourself, which this site never asks you to do.
- Opening a resume link (`/resume`, `/cv`) is counted on the server with the page you came from, your browser's user agent and IP address, before you are redirected to the PDF.

If your browser sends **Do Not Track** or **Global Privacy Control**, none of this runs. Blocking `/t/` in your content blocker has the same effect.

## Hosting

The site is served by [Cloudflare](https://www.cloudflare.com/privacypolicy/), which processes request logs (IP address, user agent, URL) to deliver and protect the site. [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) also counts page views and load performance in aggregate, without cookies or any per-visitor identifier.

## Contact

Questions or deletion requests: [contact@nandan.fyi](mailto:contact@nandan.fyi).
