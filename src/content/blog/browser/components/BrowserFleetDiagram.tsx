import { useMounted } from "./motion";
import { BraveIcon, ChromeIcon, DiaIcon, PeekIcon } from "./BrowserIcons";

const NODES = [
  {
    id: "brave",
    icon: BraveIcon,
    tone: "stroke-[#FB542B] fill-[#FB542B]",
    title: "Brave",
    subtitle: "Personal profile",
    pos: { x: 140, y: 110 },
    path: "M320,200 Q180,200 140,110",
  },
  {
    id: "dia",
    icon: DiaIcon,
    tone: "stroke-muted fill-muted",
    title: "Dia",
    subtitle: "Work profile",
    pos: { x: 500, y: 110 },
    path: "M320,200 Q460,200 500,110",
  },
  {
    id: "chrome",
    icon: ChromeIcon,
    tone: "stroke-[#4285F4] fill-[#4285F4]",
    title: "Chrome",
    subtitle: "Logged out + MCP agents",
    pos: { x: 140, y: 290 },
    path: "M320,200 Q180,200 140,290",
  },
  {
    id: "peek",
    icon: PeekIcon,
    tone: "stroke-[#6366f1] fill-[#6366f1]",
    title: "Peek",
    subtitle: "Pinned & persistent",
    pos: { x: 500, y: 290 },
    path: "M320,200 Q460,200 500,290",
  },
] as const;

const VB_W = 640;
const VB_H = 400;

function pct(v: number, total: number) {
  return `${(v / total) * 100}%`;
}

export default function BrowserFleetDiagram() {
  const mounted = useMounted();

  return (
    <div className="my-8 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="mb-6 font-mono text-xs text-muted">The fleet</div>

      {/* Narrow screens: the hub on top, the four browsers in a 2x2 below. */}
      <div className="flex flex-col items-center sm:hidden">
        <Hub mounted={mounted} />
        <div className="h-6 w-px border-l border-dashed border-line-strong" aria-hidden="true" />
        <div className="grid w-full grid-cols-2 gap-x-3 gap-y-6">
          {NODES.map((node, i) => (
            <NodeLabel key={node.id} node={node} mounted={mounted} delay={150 + i * 100} />
          ))}
        </div>
      </div>

      <div
        className="relative hidden w-full sm:block"
        style={{ aspectRatio: `${VB_W} / ${VB_H}` }}
      >
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {NODES.map((node, i) => (
            <path
              key={node.id}
              d={node.path}
              fill="none"
              strokeOpacity={0.55}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray="1 9"
              className={`${node.tone.split(" ")[0]} transition-opacity duration-(--duration-slow) ease-out-quart motion-reduce:transition-none`}
              style={{
                opacity: mounted ? 1 : 0,
                transitionDelay: `${300 + i * 150}ms`,
              }}
            />
          ))}
          {NODES.map((node, i) => (
            <circle key={`${node.id}-dot`} r={3.4} className={`${node.tone.split(" ")[1]} motion-reduce:hidden`}>
              <animateMotion
                dur="3.4s"
                begin={`${i * 0.5}s`}
                repeatCount="indefinite"
                // Preact's SVG types omit animateMotion's `path` attribute; it renders as-is.
                {...{ path: node.path }}
              />
            </circle>
          ))}
        </svg>

        <div
          className="absolute transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
          style={{
            left: pct(320, VB_W),
            top: pct(200, VB_H),
            opacity: mounted ? 1 : 0,
            transform: `translate(-50%, -50%) scale(${mounted ? 1 : 0.9})`,
          }}
        >
          <Hub mounted />
        </div>

        {NODES.map((node, i) => (
          <div
            key={node.id}
            className="absolute w-32 transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
            style={{
              left: pct(node.pos.x, VB_W),
              top: pct(node.pos.y, VB_H),
              opacity: mounted ? 1 : 0,
              transform: `translate(-50%, -50%) translateY(${mounted ? 0 : 10}px)`,
              transitionDelay: `${450 + i * 150}ms`,
            }}
          >
            <NodeLabel node={node} mounted />
          </div>
        ))}
      </div>
    </div>
  );
}

function Hub({ mounted }: { mounted: boolean }) {
  return (
    <div
      className="flex flex-col items-center gap-1.5 transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
      style={{ opacity: mounted ? 1 : 0 }}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-subtle text-muted">
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 9h18" />
        </svg>
      </div>
      <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-center font-mono text-xs text-muted">
        Whatever I open
      </span>
    </div>
  );
}

function NodeLabel({
  node,
  mounted,
  delay = 0,
}: {
  node: (typeof NODES)[number];
  mounted: boolean;
  delay?: number;
}) {
  const Icon = node.icon;
  return (
    <div
      className="flex flex-col items-center gap-2 text-center transition-[opacity,transform] duration-(--duration-slow) ease-out-quart motion-reduce:transition-none"
      style={{
        opacity: mounted ? 1 : 0,
        transform: `translateY(${mounted ? 0 : 8}px)`,
        transitionDelay: `${delay}ms`,
      }}
    >
      <Icon className="h-12 w-12" />
      <div>
        <span className="block text-sm font-semibold leading-tight text-ink">{node.title}</span>
        <span className="mt-0.5 block text-xs leading-tight text-muted">{node.subtitle}</span>
      </div>
    </div>
  );
}
