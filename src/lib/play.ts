// Plays the animated stories in cover drawings and the results band. CSS keys off two attributes:
//   data-engaged  while the reader is on it (hover or focus; on touch screens, while mostly on
//                 screen). Drives eased states such as cover-lift, which ease back on leave.
//   data-reset    for a moment before each run, while the parts that replay fade out.
//   data-play     while a sequence runs. Once started, a sequence always plays to the end, so
//                 nothing is cut off mid-motion, and it ends on the resting picture. Sequences
//                 play once per visit; a drawing that depicts something continuous opts into
//                 looping with an element carrying data-play-loop (and data-play-rest="<ms>").
//                 Ambient motion that should run only while engaged (Tallo's flowing postings)
//                 keys off data-engaged with animation-play-state instead.
//
//   data-play-on="hover"            covers on cards
//   data-play-on="hover view-once"  page hero covers: also play once when first in view
//   data-play-on="view-once"        the results band: play once when it scrolls into view
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const DEFAULT_REST_MS = 1800;
// Before each run the parts that replay fade out (data-reset), so a sequence never starts with a cut.
const RESET_MS = 260;

class Story {
  engaged = false;
  running = false;
  constructor(private element: HTMLElement) {}

  engage(on: boolean) {
    this.engaged = on;
    this.element.toggleAttribute("data-engaged", on);
    if (on) this.play();
  }

  play() {
    if (this.running || reducedMotion.matches) return;
    this.running = true;
    this.element.removeAttribute("data-play");
    this.element.setAttribute("data-reset", "");
    setTimeout(() => {
      // Restart from the first frame: a fresh data-play starts every CSS animation again.
      this.element.removeAttribute("data-reset");
      void this.element.offsetWidth;
      this.element.setAttribute("data-play", "");
      requestAnimationFrame(() => void this.finish());
    }, RESET_MS);
  }

  private async finish() {
    const animations = this.element
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSAnimation && Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)));
    await Promise.allSettled(animations.map((animation) => animation.finished));
    this.running = false;
    const loop = this.element.querySelector<HTMLElement>("[data-play-loop]");
    if (!this.engaged || !loop) return;
    const rest = Number(loop.dataset.playRest ?? DEFAULT_REST_MS);
    setTimeout(() => this.engaged && this.play(), rest);
  }
}

function watchView(element: HTMLElement, threshold: number, onChange: (visible: boolean) => void) {
  new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { threshold }).observe(element);
}

for (const element of document.querySelectorAll<HTMLElement>("[data-play-on]")) {
  const modes = new Set(element.dataset.playOn?.split(" "));
  if (modes.has("view-once") && !modes.has("hover")) {
    // Transition-driven (results band): reveal once and stay.
    watchView(element, 0.35, (visible) => visible && element.setAttribute("data-play", ""));
    continue;
  }
  const story = new Story(element);
  if (canHover) {
    const target = element.closest<HTMLElement>(".group") ?? element;
    target.addEventListener("pointerenter", () => story.engage(true));
    target.addEventListener("pointerleave", () => story.engage(false));
    target.addEventListener("focusin", () => story.engage(true));
    target.addEventListener("focusout", () => story.engage(false));
    if (modes.has("view-once")) {
      let seen = false;
      watchView(element, 0.35, (visible) => {
        if (visible && !seen) {
          seen = true;
          story.play();
        }
      });
    }
  } else {
    watchView(element, 0.6, (visible) => story.engage(visible));
  }
}
