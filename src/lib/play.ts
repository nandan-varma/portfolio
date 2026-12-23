// Cover loops play like a muted video: only while the cover is on screen (data-live), paused
// otherwise, so idle and off-screen covers cost nothing. The results band reveals once when it
// scrolls into view (data-play). Hover never starts or restarts anything; it is a CSS lift.
function whenVisible(element: Element, threshold: number, onChange: (visible: boolean) => void) {
  new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { threshold }).observe(element);
}

// A loop is live while its cover is on screen and its tab is in front.
const onScreen = new Set<Element>();
const sync = (cover: Element) => cover.toggleAttribute("data-live", onScreen.has(cover) && !document.hidden);
const covers = document.querySelectorAll("[data-loop]");
for (const cover of covers) {
  whenVisible(cover, 0.25, (visible) => {
    if (visible) onScreen.add(cover);
    else onScreen.delete(cover);
    sync(cover);
  });
}
document.addEventListener("visibilitychange", () => covers.forEach(sync));

for (const band of document.querySelectorAll("[data-reveal]")) {
  whenVisible(band, 0.35, (visible) => visible && band.setAttribute("data-play", ""));
}
