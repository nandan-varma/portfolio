import { Fragment, useEffect, useRef, useState } from "react";
import { prefersReducedMotion, useLoop } from "./motion";

const ICONS = {
  pin: (
    <path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  ),
  userCheck: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="m17 11 2 2 4-4" />
    </>
  ),
  ghost: (
    <path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v10.5a.5.5 0 0 0 .81.4L7 19l2 1.5 3-2 3 2 2-1.5 2.19 1.9a.5.5 0 0 0 .81-.4V10a8 8 0 0 0-8-8Z" />
  ),
  briefcase: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  lockOpen: (
    <>
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 7.75-1.5" />
    </>
  ),
} as const;

function Icon({
  path,
  className = "",
}: {
  path: keyof typeof ICONS;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {ICONS[path]}
    </svg>
  );
}

const CELLS = [
  {
    row: 0,
    col: 0,
    icon: "pin" as const,
    detail: "Always open, signed in.",
    examples: ["Work dashboard", "Personal inbox"],
  },
  {
    row: 0,
    col: 1,
    icon: "briefcase" as const,
    detail: "Open but idle, signed out.",
    examples: ["Docs I'm reading", "A reference tab"],
  },
  {
    row: 1,
    col: 0,
    icon: "userCheck" as const,
    detail: "Rare — a one-off, signed in.",
    examples: ["Quick approval", "A signed-in errand"],
  },
  {
    row: 1,
    col: 1,
    icon: "ghost" as const,
    detail: "Gone by tomorrow.",
    examples: ["A Google search", "A ChatGPT chat", "Weekend directions"],
  },
];

function RotatingLabel({ items, offset }: { items: string[]; offset: number }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const label = useRef<HTMLSpanElement>(null);
  const swap = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Fade out, swap the label, fade back in; only while the grid is on screen.
  useLoop(label, () => {
    if (items.length < 2) return;
    setVisible(false);
    swap.current = setTimeout(() => {
      setIndex((i) => (i + 1) % items.length);
      setVisible(true);
    }, 220);
  }, 2400 + offset);
  useEffect(() => () => clearTimeout(swap.current), []);

  return (
    <span
      ref={label}
      className={`block text-xs font-semibold leading-5 text-ink sm:text-sm transition-[opacity,transform] duration-(--duration-base) ease-out-quart ${
        visible ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
      }`}
    >
      {items[index]}
    </span>
  );
}

export default function BrowserGrid() {
  const [revealed, setRevealed] = useState<number>(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setRevealed(CELLS.length);
      return;
    }
    const timers = CELLS.map((_, i) =>
      setTimeout(() => setRevealed((r) => Math.max(r, i + 1)), 120 * (i + 1)),
    );
    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="my-8 rounded-xl border border-line bg-surface p-4 shadow-card sm:p-7">
      <div className="mb-6 font-mono text-xs text-muted">
        The 2x2
      </div>

      <div className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-x-1.5 gap-y-2 sm:gap-x-3 sm:gap-y-3">
        <div />
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-1.5 text-center font-mono text-xs text-muted">
          <Icon path="lock" className="h-3.5 w-3.5 shrink-0" />
          Logged in
        </div>
        <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-1.5 text-center font-mono text-xs text-muted">
          <Icon path="lockOpen" className="h-3.5 w-3.5 shrink-0" />
          Logged out
        </div>

        {[0, 1].map((row) => (
          <Fragment key={row}>
            <div className="flex items-center justify-end pr-1 text-right sm:pr-2 font-mono text-xs text-muted">
              {row === 0 ? "Ongoing" : "One-off"}
            </div>
            {CELLS.filter((c) => c.row === row).map((cell) => {
              const index = CELLS.indexOf(cell);
              const isVisible = revealed > index;
              return (
                <div
                  key={`${cell.row}-${cell.col}`}
                  className={`group rounded-lg border border-line bg-surface min-w-0 p-2.5 transition-[opacity,transform,border-color] duration-(--duration-slow) ease-out-quart hover:border-line-strong motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none sm:p-4 ${
                    isVisible
                      ? "translate-y-0 opacity-100"
                      : "translate-y-2 opacity-0"
                  }`}
                >
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-subtle text-muted transition-transform duration-(--duration-base) ease-out-quart motion-safe:group-hover:scale-110">
                    <Icon path={cell.icon} className="h-5 w-5" />
                  </div>
                  <div className="h-10 overflow-hidden sm:h-5 motion-reduce:hidden">
                    <RotatingLabel items={cell.examples} offset={index * 500} />
                  </div>
                  <ul className="hidden text-xs font-semibold leading-5 text-ink motion-reduce:block sm:text-sm">
                    {cell.examples.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">
                    {cell.detail}
                  </span>
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
