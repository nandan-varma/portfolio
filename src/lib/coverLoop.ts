// Keyframe builders for cover loops (see DESIGN.md, Cover motion). Each returns CSS text for a
// drawing to inline. A loop's last frame must equal its first, so it plays like a video on repeat.
const pct = (fraction: number) => `${Math.min(Math.max(fraction, 0), 1) * 100}%`;

/**
 * Scroll a list up one step at a time, like a terminal or a log. Render the steps twice in a row
 * so the final position looks exactly like the first. `move` is the share of each step spent moving.
 */
export function ticker(name: string, steps: number, size: string, move = 0.3): string {
  let css = `@keyframes ${name} {`;
  for (let i = 0; i < steps; i++) {
    css += `${pct(i / steps)}, ${pct((i + 1 - move) / steps)} { transform: translateY(calc(${-i} * ${size})); }`;
  }
  return css + `100% { transform: translateY(calc(${-steps} * ${size})); } }`;
}

/**
 * Hold `on` from `from` to `to` (fractions of the loop) and `off` the rest of the time, with short
 * fades. If `from` > `to`, `on` wraps around the end of the loop.
 */
export function during(name: string, from: number, to: number, on: string, off: string, fade = 0.025): string {
  const frames =
    from < to
      ? [[0, off], [from - fade, off], [from, on], [to, on], [to + fade, off], [1, off]]
      : [[0, on], [to, on], [to + fade, off], [from - fade, off], [from, on], [1, on]];
  return `@keyframes ${name} {${frames.map(([at, style]) => `${pct(at as number)} { ${style} }`).join(" ")}}`;
}

/** Discrete values per step (a counter that follows a ticker): values[i] holds during step i. */
export function stepped(name: string, property: string, values: (string | number)[], move = 0.3): string {
  const n = values.length;
  let css = `@keyframes ${name} {`;
  values.forEach((value, i) => {
    const next = values[(i + 1) % n];
    css += `${pct(i / n)}, ${pct((i + 1 - move) / n)} { ${property}: ${value}; }`;
    css += `${pct((i + 1 - move / 2) / n)} { ${property}: ${next}; }`;
  });
  return css + `100% { ${property}: ${values[0]}; } }`;
}

/**
 * One element's part in a story that repeats every `loop` seconds: hidden (`from`) until `enter`,
 * shown (`on`) until `exit`, then leaving (`to`, default `from`) before the loop starts over.
 * Timing is baked into the keyframes rather than animation-delay, so staggered elements can leave
 * together or in order and none of them resets while the next run is already playing.
 * Name every animated property in all three states: a property missing from one is interpolated
 * across the gap, so an element meant to hold would fade for the whole loop.
 * Returns the keyframes and the rule that plays them on `.${name}`.
 */
export function beat(
  name: string,
  loop: number,
  [enter, exit]: [number, number],
  { from, on, to = from }: { from: string; on: string; to?: string },
  [moveIn, moveOut] = [0.5, 0.6],
): string {
  if (enter < 0 || enter + moveIn > exit || exit + moveOut > loop) {
    throw new Error(`beat ${name}: ${enter}s to ${exit}s does not fit a ${loop}s loop`);
  }
  const at = (s: number) => pct(s / loop);
  return (
    `@keyframes ${name} { 0%, ${at(enter)} { ${from} } ${at(enter + moveIn)}, ${at(exit)} { ${on} } ${at(exit + moveOut)}, 100% { ${to} } }` +
    `.${name} { animation: ${name} ${loop}s var(--ease-in-out-soft) infinite; }`
  );
}

/** Wrap loop CSS so it only exists for readers who allow motion. */
export const motionSafe = (css: string) => `<style>@media (prefers-reduced-motion: no-preference) {${css}}</style>`;
