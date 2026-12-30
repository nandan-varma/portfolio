import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, useLoop, useMounted } from "./motion";

// Pill tints: translucent fill plus a text shade that clears 4.5:1 in both themes.
const PILL = "rounded-full px-2 py-0.5 font-mono text-xs";
const TOOL_META = {
  browser: { label: "+ browser", pill: "bg-orange-500/15 text-orange-800 dark:text-orange-300", fill: "bg-orange-500" },
  compile: { label: "+ bash", pill: "bg-teal-500/15 text-teal-800 dark:text-teal-300", fill: "bg-teal-500" },
  terminal: { label: "read/write", pill: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-300", fill: "bg-indigo-500" },
} as const;

const THINK_PILL = {
  off: "bg-subtle text-muted",
  low: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-300",
  high: "bg-red-500/15 text-red-800 dark:text-red-300",
} as const;
const CTX_PILL = {
  fresh: "bg-green-500/15 text-green-800 dark:text-green-300",
  inherited: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
} as const;

// Per-type instance counts, one column per animation frame. Hand-scripted
// from the real swarm budget: a browser wave (Chrome-bound, cap 2) never
// overlaps a judge wave (LLM-only, judges share a 5-slot budget), verdict-writer
// only spikes for the rare judgment-heavy stragglers, resume-builder trails
// last (xelatex, cap 3) — and the column sum never exceeds the hard ceiling
// of 6 in flight, same as a real run.
const AGENTS = [
  {
    id: "browser-sweeper",
    label: "browser-sweeper",
    task: "drives a real Chrome tab on Meta & Uber careers pages",
    thinking: "high",
    context: "inherited",
    tools: "browser",
    cap: 2,
    frames: [1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    id: "title-triage",
    label: "title-triage",
    task: "engineering yes/no across 500–1000 titles a pass",
    thinking: "off",
    context: "fresh",
    tools: "terminal",
    cap: 5,
    frames: [0, 0, 0, 0, 0, 1, 3, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    id: "review-writer",
    label: "review-writer",
    task: "CS-gate + eligibility + fit, one ~150-role chunk",
    thinking: "low",
    context: "fresh",
    tools: "terminal",
    cap: 5,
    frames: [0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    id: "verdict-writer",
    label: "verdict-writer",
    task: "judgment-heavy eligibility calls, full project context",
    thinking: "high",
    context: "inherited",
    tools: "terminal",
    cap: 2,
    frames: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    id: "resume-builder",
    label: "resume-builder",
    task: "profile + JD → .tex → xelatex → verified PDF",
    thinking: "low",
    context: "fresh",
    tools: "compile",
    cap: 3,
    frames: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 2, 2, 1, 1, 0, 0],
  },
] as const;

const FRAME_COUNT = AGENTS[0].frames.length;
const STEP_MS = 380;
// Frame shown to readers who prefer reduced motion: several types in flight at once.
const STATIC_FRAME = 10;

export default function AgentRoster() {
  const mounted = useMounted();
  const [frame, setFrame] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) setFrame(STATIC_FRAME);
  }, []);
  const live = useLoop(root, () => setFrame((f) => (f + 1) % FRAME_COUNT), STEP_MS);

  const counts = AGENTS.map((a) => a.frames[frame]);
  const totalInFlight = counts.reduce<number>((sum, count) => sum + count, 0);
  const activeAgents = AGENTS.filter((_, i) => counts[i] > 0);

  const hubLabel =
    activeAgents.length === 0
      ? "idle, nothing queued right now"
      : activeAgents
          .map((a) => `${a.label} ×${a.frames[frame]}`)
          .join("  ·  ");

  return (
    <div ref={root} data-live={live || undefined} className="my-8 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="mb-1 font-mono text-xs text-muted">The roster</div>
      <p className="mb-6 text-xs leading-relaxed text-muted">
        Not one worker type, and not one at a time. The orchestrator boots
        however many of whichever kind the backlog in front of it calls for,
        several types running at once, scaling each up or down independently.
      </p>

      <div
        className="mb-4 rounded-lg border border-line bg-subtle px-4 py-3 transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
        style={{ opacity: mounted ? 1 : 0, transform: `translateY(${mounted ? 0 : 8}px)` }}
      >
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {totalInFlight > 0 && (
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping motion-reduce:hidden" />
            )}
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${totalInFlight > 0 ? "bg-accent" : "bg-faint"}`}
            />
          </span>
          <span className="text-xs font-semibold text-ink">Orchestrator</span>
          <span className="ml-auto shrink-0 rounded-full bg-ink px-2 py-0.5 font-mono text-xs tabular-nums text-bg">
            {totalInFlight}/6 in flight
          </span>
        </div>
        {/* fixed-height, line-clamped: the label's length changes every frame,
            reserving 2 lines up front keeps the card from reflowing the grid below */}
        <p className="mt-1.5 line-clamp-2 min-h-[2.75rem] font-mono text-xs leading-snug text-muted">
          {hubLabel}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 min-[640px]:grid-cols-3">
        {AGENTS.map((agent, i) => {
          const count = counts[i];
          const isActive = count > 0;
          const tool = TOOL_META[agent.tools as keyof typeof TOOL_META];
          return (
            <div
              key={agent.id}
              className={`relative overflow-hidden rounded-lg border p-3 transition-[opacity,transform,border-color,background-color] duration-(--duration-base) ease-out-quart motion-reduce:transition-none ${
                isActive ? "border-accent bg-accent-soft" : "border-line bg-surface"
              }`}
              style={{
                opacity: mounted ? 1 : 0,
                transform: `translateY(${mounted ? 0 : 8}px)`,
                transitionDelay: mounted ? "0ms" : `${i * 90}ms`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium leading-tight text-ink">
                  {agent.label}
                </span>
                <span
                  key={count}
                  className={`ar-count-pop shrink-0 rounded-full px-2 font-mono text-xs tabular-nums ${
                    isActive ? "bg-accent text-bg" : "bg-subtle text-muted"
                  }`}
                >
                  {count}
                </span>
              </div>
              <div className="mt-1 text-xs leading-snug text-muted">{agent.task}</div>

              <div className="mt-2 flex flex-wrap gap-1">
                <span className={`${PILL} ${THINK_PILL[agent.thinking as keyof typeof THINK_PILL]}`}>
                  thinking: {agent.thinking}
                </span>
                <span className={`${PILL} ${CTX_PILL[agent.context as keyof typeof CTX_PILL]}`}>
                  {agent.context}
                </span>
                <span className={`${PILL} ${tool.pill}`}>{tool.label}</span>
              </div>

              <div className="mt-2.5 flex gap-1" aria-hidden="true">
                {Array.from({ length: agent.cap }).map((_, slot) => {
                  const filled = slot < count;
                  return (
                    <span
                      key={slot}
                      className={`h-2 flex-1 origin-bottom rounded-full transition-[transform,background-color] duration-(--duration-base) ease-out-quart motion-reduce:transition-none ${
                        filled ? tool.fill : "bg-line-strong"
                      }`}
                      style={{ transform: filled ? "scaleY(1)" : "scaleY(0.7)" }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
        Only <span className="font-mono text-ink">browser-sweeper</span>{" "}
        loads the CDP browser extension at all. Every other agent physically
        cannot open a tab. And it never runs alongside a judge wave: Chrome is
        RAM-bound, judges are token-bound, so the orchestrator keeps them off
        the clock at the same time on purpose.
      </p>

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .ar-count-pop { animation: ar-pop var(--duration-slow) var(--ease-out-quart); }
        }
        @keyframes ar-pop {
          0% { transform: scale(1.4); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
