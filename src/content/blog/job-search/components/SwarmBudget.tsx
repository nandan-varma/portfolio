import { useMounted } from "./motion";

const BUDGET = [
  {
    id: "extract",
    label: "Extractors (API)",
    agents: 0,
    note: "no browser, no agents needed",
    bar: "bg-faint",
  },
  {
    id: "browser",
    label: "Browser sweeps",
    agents: 2,
    note: "each = a full Chrome; RAM-bound",
    bar: "bg-orange-500",
  },
  {
    id: "enrich",
    label: "Enrichers",
    agents: 3,
    note: "browser-bound (Chrome ×3)",
    bar: "bg-orange-500",
  },
  {
    id: "judge",
    label: "Judges",
    agents: 5,
    note: "LLM-only, long-running",
    bar: "bg-indigo-500",
  },
  {
    id: "resume",
    label: "Resume agents",
    agents: 3,
    note: "compile-heavy (xelatex)",
    bar: "bg-teal-500",
  },
] as const;

const TRACK_MAX = 8;
const CEILING = 6;

// Label column / count column widths; the ceiling overlay lines up with the track between them.
const ROW = "grid grid-cols-[5rem_1fr_1.25rem] items-center gap-3 sm:grid-cols-[8rem_1fr_1.25rem]";

export default function SwarmBudget() {
  const mounted = useMounted();

  return (
    <div className="my-8 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="mb-1 font-mono text-xs text-muted">Swarm budget</div>
      <p className="mb-8 text-xs text-muted">
        Concurrent subagents allowed per stage, RAM- and token-bound.
      </p>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-[5.75rem] right-8 sm:left-[8.75rem]" aria-hidden="true">
          <div
            className="absolute inset-y-0 border-l-2 border-dashed border-red-500/60 transition-opacity duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
            style={{
              left: `${(CEILING / TRACK_MAX) * 100}%`,
              opacity: mounted ? 1 : 0,
            }}
          >
            <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap font-mono text-xs text-red-700 dark:text-red-300">
              hard ceiling: {CEILING}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {BUDGET.map((row, i) => (
            <div key={row.id} className={ROW}>
              <div className="text-xs font-medium leading-tight text-ink">{row.label}</div>
              <div className="h-2.5 overflow-hidden rounded-full bg-subtle">
                <div
                  className={`h-full origin-left rounded-full transition-transform duration-(--duration-slow) ease-out-quart motion-reduce:transition-none ${row.bar}`}
                  style={{
                    width: `${(row.agents / TRACK_MAX) * 100}%`,
                    transform: `scaleX(${mounted ? 1 : 0})`,
                    transitionDelay: `${200 + i * 120}ms`,
                  }}
                />
              </div>
              <div className="text-right font-mono text-xs tabular-nums text-ink">{row.agents}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-1">
        {BUDGET.map((row) => (
          <p key={row.id} className="text-xs leading-relaxed text-muted">
            <span className="font-medium text-ink">{row.label}:</span> {row.note}
          </p>
        ))}
      </div>

      <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
        2026-08-14: a "fan out everything" wave OOM'd a 16 GB machine, since
        every browser-capable subagent owns an ephemeral Chrome (~0.5 to 1.5 GB each).
        Never overlap a browser wave with a full reviewer wave.
      </p>
    </div>
  );
}
