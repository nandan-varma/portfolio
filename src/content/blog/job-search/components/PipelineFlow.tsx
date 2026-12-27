import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, useLoop, useMounted } from "./motion";

const CAP = 5;
const INTERVAL_MS = 450;

// One lap of the rolling `while (queue.length) await Promise.race(active)`
// loop the orchestrator actually runs: climbs to the swarm-budget cap, holds
// there as finished agents get replaced by freshly-claimed chunks, then
// drains as the queue empties. Six drops per lap == six ingest events.
const CONCURRENCY = [0, 1, 2, 3, 4, 5, 5, 4, 5, 5, 4, 3, 4, 2, 1, 0];
const QUEUE = [22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 11, 9, 7, 5, 2, 0];
// Frame shown to readers who prefer reduced motion: the swarm at its cap.
const STATIC_TICK = 6;

function DbIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </svg>
  );
}

function Connector() {
  return (
    <>
      <div className="hidden shrink-0 items-center px-2 sm:flex" aria-hidden="true">
        <div className="relative h-[2px] w-8 bg-line-strong">
          <div className="pf-dot-h motion-reduce:hidden" />
        </div>
      </div>
      <div className="flex justify-center py-1 sm:hidden" aria-hidden="true">
        <div className="relative h-6 w-[2px] bg-line-strong">
          <div className="pf-dot-v motion-reduce:hidden" />
        </div>
      </div>
    </>
  );
}

export default function PipelineFlow() {
  const mounted = useMounted();
  const [tick, setTick] = useState(0);
  const [ingested, setIngested] = useState(36);
  const [flashKey, setFlashKey] = useState(0);
  const prevConcurrency = useRef(0);

  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) setTick(STATIC_TICK);
  }, []);
  const live = useLoop(root, () => setTick((t) => t + 1), INTERVAL_MS);

  const idx = tick % CONCURRENCY.length;
  const concurrency = CONCURRENCY[idx];
  const queue = QUEUE[idx];

  useEffect(() => {
    if (concurrency < prevConcurrency.current) {
      setIngested((n) => n + 1);
      setFlashKey((k) => k + 1);
    }
    prevConcurrency.current = concurrency;
  }, [concurrency]);

  return (
    <div ref={root} data-live={live || undefined} className="pf-root my-8 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-xs text-muted">Live swarm</span>
        <span className="flex items-center gap-1.5 font-mono text-xs text-emerald-700 dark:text-emerald-400">
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 motion-safe:animate-ping motion-reduce:hidden" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          running
        </span>
      </div>
      <p className="mb-6 text-xs leading-relaxed text-muted">
        No fixed worker count. The orchestrator runs one rolling loop,
        claiming the next chunk off the queue and launching a fresh judge the
        instant a slot opens, up to the swarm budget.
      </p>

      <div
        className="flex flex-col gap-1 transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none sm:flex-row sm:items-stretch"
        style={{ opacity: mounted ? 1 : 0, transform: `translateY(${mounted ? 0 : 10}px)` }}
      >
        <div className="flex flex-1 flex-col items-center gap-2.5 rounded-lg border border-line p-4">
          <span className="text-sm font-semibold text-ink">Orchestrator</span>
          <span className="text-xs text-muted">
            queue: <span className="font-mono tabular-nums text-ink">{queue}</span> chunks left
          </span>
          <div className="flex flex-wrap justify-center gap-1.5 py-1" aria-hidden="true">
            {Array.from({ length: CAP }).map((_, i) => {
              const active = i < concurrency;
              return (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-full transition-[transform,background-color,box-shadow] duration-(--duration-base) ease-out-quart motion-reduce:transition-none ${
                    active
                      ? "scale-100 bg-accent shadow-[0_0_0_3px_var(--color-accent-soft)]"
                      : "scale-80 border-[1.5px] border-line-strong"
                  }`}
                />
              );
            })}
          </div>
          <span className="font-mono text-xs text-accent-ink">
            {concurrency}/{CAP} judges in flight
          </span>
        </div>

        <Connector />

        <div className="flex flex-1 flex-col items-center gap-2 rounded-lg border border-line p-4">
          <span className="text-sm font-semibold text-ink">Ingest</span>
          <span className="text-xs text-muted">merge verdicts → upsert</span>
          <div
            key={flashKey}
            className="pf-db-flash flex h-9 w-9 items-center justify-center rounded-lg bg-subtle text-muted"
          >
            <DbIcon className="h-5 w-5" />
          </div>
          <span className="font-mono text-xs text-muted">ingest.py · idempotent</span>
        </div>

        <Connector />

        <div className="flex flex-1 flex-col items-center gap-1.5 rounded-lg border border-line p-4">
          <span className="text-sm font-semibold text-ink">Dashboard</span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
            {ingested}
          </span>
          <span className="text-xs text-muted">eligible roles, live</span>
          <span className="font-mono text-xs text-teal-700 dark:text-teal-400">
            reads Turso · ≤10s stale
          </span>
        </div>
      </div>

      <style>{`
        .pf-dot-h, .pf-dot-v {
          position: absolute; width: 6px; height: 6px;
          border-radius: 9999px; background: var(--color-accent);
          transform: translate(-50%, -50%);
        }
        .pf-dot-h { top: 50%; left: 0; }
        .pf-dot-v { left: 50%; top: 0; }
        .pf-root:not([data-live]) :is(.pf-dot-h, .pf-dot-v) { animation-play-state: paused; }
        @media (prefers-reduced-motion: no-preference) {
          .pf-dot-h { animation: pf-flow-x 1.8s linear infinite; }
          .pf-dot-v { animation: pf-flow-y 1.8s linear infinite; }
          .pf-db-flash { animation: pf-db-pulse 600ms var(--ease-out-quart); }
        }
        /* Transform, not left/top: the line lengths are w-8 (2rem) and h-6 (1.5rem). */
        @keyframes pf-flow-x {
          0% { transform: translate(-50%, -50%); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translate(calc(2rem - 50%), -50%); opacity: 0; }
        }
        @keyframes pf-flow-y {
          0% { transform: translate(-50%, -50%); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translate(-50%, calc(1.5rem - 50%)); opacity: 0; }
        }
        @keyframes pf-db-pulse {
          0% { background: var(--color-accent); color: var(--color-bg); transform: scale(1.18); }
          100% { background: var(--color-subtle); color: var(--color-muted); transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
