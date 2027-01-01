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
  // Start each loop at the moment its story is complete (the drawing's data-start, in seconds),
  // so a cover waiting off screen, or caught mid-navigation, shows the whole story, not a blank
  // first frame. Playback continues from there.
  const start = Number(cover.querySelector<SVGElement>("svg.cv")?.dataset.start ?? 0) * 1000;
  if (start) for (const animation of cover.getAnimations({ subtree: true })) animation.currentTime = start;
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
