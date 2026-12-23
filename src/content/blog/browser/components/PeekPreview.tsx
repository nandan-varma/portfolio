import { useMounted } from "./motion";
import { PeekIcon } from "./BrowserIcons";

function FakeWindow({
  className = "",
  accent,
}: {
  className?: string;
  accent: string; // a background utility
}) {
  return (
    <div
      className={`rounded-lg border border-line bg-surface shadow-card ${className}`}
    >
      <div className="flex items-center gap-1.5 rounded-t-lg border-b border-line bg-subtle px-2.5 py-2">
        <span className="h-2 w-2 rounded-full bg-line-strong" />
        <span className="h-2 w-2 rounded-full bg-line-strong" />
        <span className="h-2 w-2 rounded-full bg-line-strong" />
      </div>
      <div className="space-y-2 p-3">
        <div className={`h-2 w-3/4 rounded-full ${accent}`} />
        <div className="h-2 w-1/2 rounded-full bg-line-strong" />
        <div className="h-2 w-2/3 rounded-full bg-line-strong" />
      </div>
    </div>
  );
}

export default function PeekPreview() {
  const mounted = useMounted();

  return (
    <div className="my-8 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="mb-4 font-mono text-xs text-muted">
        Peek, pinned on top
      </div>

      <div className="relative aspect-video overflow-hidden rounded-lg border border-line bg-subtle">
        <FakeWindow
          accent="bg-line-strong"
          className="absolute left-[5%] top-[10%] w-[44%] rotate-[-2deg] opacity-90"
        />
        <FakeWindow
          accent="bg-[#FB542B]/40"
          className="absolute left-[14%] top-[42%] w-[48%] rotate-[1.5deg]"
        />

        <div
          className="absolute right-[5%] top-1/2 flex w-[30%] min-w-36 flex-col overflow-hidden rounded-xl border border-indigo-500/30 bg-surface shadow-card transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
          style={{
            opacity: mounted ? 1 : 0,
            transform: `translateY(${mounted ? "-50%" : "calc(-50% + 18px)"}) scale(${mounted ? 1 : 0.94})`,
          }}
        >
          <div className="flex items-center justify-between gap-1 border-b border-line bg-indigo-500/10 px-2.5 py-2">
            <span className="flex items-center gap-1.5">
              <PeekIcon className="h-5 w-5 rounded-lg" />
              <span className="font-mono text-xs text-indigo-700 dark:text-indigo-300">
                Peek
              </span>
            </span>
            <span className="relative flex h-2.5 w-2.5 items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-50 motion-safe:animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-indigo-500" />
            </span>
          </div>
          <div className="space-y-2 p-3">
            <div className="h-2 w-4/5 rounded-full bg-indigo-500/30" />
            <div className="h-2 w-3/5 rounded-full bg-indigo-500/20" />
            <div className="mt-2.5 flex h-12 items-end gap-1 rounded-md bg-indigo-500/10 p-1.5">
              <span className="h-[40%] w-1/5 rounded-sm bg-indigo-500/40" />
              <span className="h-[70%] w-1/5 rounded-sm bg-indigo-500/70" />
              <span className="h-[50%] w-1/5 rounded-sm bg-indigo-500/40" />
              <span className="h-[90%] w-1/5 rounded-sm bg-indigo-500" />
              <span className="h-[65%] w-1/5 rounded-sm bg-indigo-500/70" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-line bg-indigo-500/5 px-2.5 py-1.5">
            <svg
              viewBox="0 0 24 24"
              className={`h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300 ${
                mounted ? "motion-safe:animate-[spin_5s_linear_infinite]" : ""
              }`}
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12a9 9 0 1 1-3-6.7" />
              <path d="M21 3v5h-5" />
            </svg>
            <span className="font-mono text-xs text-indigo-700 dark:text-indigo-300">
              always on top
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
