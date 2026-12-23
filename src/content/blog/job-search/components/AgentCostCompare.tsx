import { useCountUp } from "./useCountUp";
import { useMounted } from "./motion";

const AGENTS = [
  {
    id: "heavy",
    title: "Heavy agent",
    subtitle: "verdict-writer",
    dot: "bg-red-500",
    rows: [
      ["Inherits project context", "yes"],
      ["Thinking", "high"],
      ["Context tax", "~29,000 tok / agent"],
    ],
  },
  {
    id: "lean",
    title: "Lean agent",
    subtitle: "review-writer / title-triage",
    dot: "bg-green-500",
    rows: [
      ["Inherits project context", "no"],
      ["Thinking", "low / off"],
      ["Context tax", "~0 tok / agent"],
    ],
  },
] as const;

const OVERHEAD_TOTAL = 1_100_000;

export default function AgentCostCompare() {
  const mounted = useMounted();
  const overhead = Math.round(useCountUp(OVERHEAD_TOTAL, mounted));

  return (
    <div className="my-8 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="mb-6 font-mono text-xs text-muted">Agent economics</div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {AGENTS.map((agent, i) => (
          <div
            key={agent.id}
            className="rounded-lg border border-line p-4 transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
            style={{
              opacity: mounted ? 1 : 0,
              transform: `translateY(${mounted ? 0 : 10}px)`,
              transitionDelay: `${i * 150}ms`,
            }}
          >
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${agent.dot}`} aria-hidden="true" />
              <span className="text-sm font-semibold text-ink">{agent.title}</span>
            </div>
            <span className="font-mono text-xs text-muted">{agent.subtitle}</span>

            <dl className="mt-3 space-y-1.5">
              {agent.rows.map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-x-3 text-xs">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-mono text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-lg bg-subtle p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
            {overhead.toLocaleString()}
          </span>
          <span className="font-mono text-xs text-muted">tokens of pure overhead</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          A 39-agent triage wave on heavy agents, before any of them did the
          actual job.
        </p>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full origin-left rounded-full bg-red-500 transition-transform duration-1000 ease-out-quart motion-reduce:transition-none"
            style={{ transform: `scaleX(${mounted ? 1 : 0})` }}
          />
        </div>
      </div>
    </div>
  );
}
