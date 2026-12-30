import { useCountUp } from "./useCountUp";
import { useMounted } from "./motion";

// Real numbers, pulled from the job-fetcher Turso DB, resumedb, sites.json,
// and Pi's own session records (17 main sessions + 2,150 subagent transcripts)
// on 2026-08-19/20.
const ROWS = [
  { label: "postings ingested", target: 45419 },
  { label: "career sites wired up", target: 144 },
  { label: "eligible roles right now", target: 2394 },
  { label: "resumes written", target: 2078 },
  { label: "subagent runs", target: 2150 },
] as const;

function StatRow({ label, target, mounted }: { label: string; target: number; mounted: boolean }) {
  const value = useCountUp(target, mounted, 1100);
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-muted">{label}</span>
      <span className="tabular-nums text-ink">
        {Math.round(value).toLocaleString()}
      </span>
    </div>
  );
}

export default function RunStats() {
  const mounted = useMounted();
  const tokens = useCountUp(3.89, mounted, 1300);
  const cacheShare = useCountUp(95, mounted, 1300);

  return (
    <div className="my-8 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="mb-1 font-mono text-xs text-muted">
        The receipt
      </div>
      <p className="mb-6 text-xs leading-relaxed text-muted">
        August 14 to August 19. Five days, pulled straight from the run logs,
        not rounded for effect.
      </p>

      <div
        className="divide-y divide-dashed divide-line-strong font-mono text-xs transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
        style={{ opacity: mounted ? 1 : 0, transform: `translateY(${mounted ? 0 : 8}px)` }}
      >
        {ROWS.map((row) => (
          <StatRow key={row.label} label={row.label} target={row.target} mounted={mounted} />
        ))}
      </div>

      <div className="mt-4 rounded-lg bg-subtle p-4 font-mono sm:p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-ink">tokens burned</span>
          <span className="text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400 sm:text-3xl">
            {tokens.toFixed(2)}B
          </span>
        </div>
        <div className="mt-1.5 flex items-baseline justify-between text-xs">
          <span className="text-muted">of which cached context re-reads</span>
          <span className="tabular-nums text-muted">
            ~{Math.round(cacheShare)}%
          </span>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Across 17 main orchestrator sessions and 2,150 subagent runs. Almost
        all of it is cached context bought back at a steep discount, and lean
        agents (no inherited context, thinking off) keep most of the swarm off
        the expensive path entirely.
      </p>
    </div>
  );
}
