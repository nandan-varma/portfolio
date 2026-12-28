// Turns a project's metrics into what the results band draws: plain numbers, and measured
// changes (a metric with `before`) as two bars on one scale plus how big the change was.
import type { CollectionEntry } from "astro:content";

export type Metric = NonNullable<CollectionEntry<"project">["data"]["metrics"]>[number];

const UNIT_SCALE: Record<string, number> = { "": 1, ms: 1, s: 1000, min: 60_000 };
const TIME_UNITS = new Set(["ms", "s", "min"]);

function quantity(text: string) {
  const match = text.trim().match(/^~?([\d,]*\.?\d+)\s*(ms|s|min)?$/);
  if (!match) throw new Error(`Metric value "${text}" can't be compared: use a number with an optional ms, s or min unit.`);
  const unit = match[2] ?? "";
  return { amount: Number.parseFloat(match[1].replace(/,/g, "")) * UNIT_SCALE[unit], isTime: TIME_UNITS.has(unit) };
}

export interface Comparison extends Metric {
  before: string;
  /** Bar lengths as a percentage of the larger of the two. */
  beforeWidth: number;
  afterWidth: number;
  /** "13× faster", "20× fewer", "21% faster", "2.1× higher" */
  change: string;
}

export function compare(metric: Metric & { before: string }): Comparison {
  const before = quantity(metric.before);
  const after = quantity(metric.value);
  if (before.isTime !== after.isTime) throw new Error(`Metric "${metric.label}" compares a time with a count.`);
  const largest = Math.max(before.amount, after.amount);
  const ratio = largest / Math.min(before.amount, after.amount);
  const word = after.amount > before.amount ? "higher" : before.isTime ? "faster" : "fewer";
  const size = ratio < 2 ? `${Math.round((1 - 1 / ratio) * 100)}%` : `${ratio >= 10 ? Math.round(ratio) : Math.round(ratio * 10) / 10}×`;
  return {
    ...metric,
    beforeWidth: Math.max((before.amount / largest) * 100, 1.5),
    afterWidth: Math.max((after.amount / largest) * 100, 1.5),
    change: `${size} ${word}`,
  };
}

export function splitMetrics(metrics: Metric[] = []) {
  return {
    comparisons: metrics.filter((m): m is Metric & { before: string } => Boolean(m.before)).map(compare),
    stats: metrics.filter((m) => !m.before),
  };
}
