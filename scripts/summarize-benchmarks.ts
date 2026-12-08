// Usage: bun scripts/summarize-benchmarks.ts <collector.jsonl>
import { readFile } from 'node:fs/promises';

const engines = ['stylesheet', 'unistyles', 'uniwind'] as const;
type Engine = (typeof engines)[number];
type Sample = {
  engine: Engine;
  round: number;
  benchmark: string;
  lastMs: number;
  deviceModel: string;
  androidVersion: string;
  metricSource: 'js';
};

function summarize(values: number[]) {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return {
    median: sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid],
    min: sorted[0],
    max: sorted.at(-1),
  };
}

const file = process.argv[2];
if (!file) throw new Error('Provide the JSONL from one Android collector session.');

const groups = new Map<string, Sample[]>();
const contents = await readFile(file, 'utf8');
for (const line of contents.trim().split('\n')) {
  const sample: Sample = JSON.parse(line);
  if (
    sample.metricSource !== 'js' ||
    !sample.benchmark ||
    !sample.deviceModel ||
    !sample.androidVersion ||
    !engines.includes(sample.engine) ||
    !Number.isInteger(sample.round) ||
    sample.round < 0 ||
    sample.round > 6 ||
    !Number.isFinite(sample.lastMs) ||
    sample.lastMs < 0
  ) {
    throw new Error('Invalid JavaScript collector sample.');
  }
  if (sample.round === 0) continue;

  const key = JSON.stringify([sample.benchmark, sample.deviceModel, sample.androidVersion]);
  const group = groups.get(key) ?? [];
  group.push(sample);
  groups.set(key, group);
}

if (groups.size === 0) throw new Error('No measured rounds found.');

for (const group of groups.values()) {
  const rounds = Array.from({ length: 6 }, (_, index) => index + 1);
  const { benchmark, deviceModel, androidVersion } = group[0];
  if (group.length !== rounds.length * engines.length) {
    throw new Error(`Expected 18 measured runs for ${benchmark}, got ${group.length}.`);
  }
  const measurements = Object.fromEntries(
    engines.map((engine) => [
      engine,
      rounds.map((round) => {
        const matches = group.filter(
          (sample) => sample.engine === engine && sample.round === round,
        );
        if (matches.length !== 1)
          throw new Error(`Expected one sample for ${benchmark} ${engine} round ${round}.`);
        return matches[0].lastMs;
      }),
    ]),
  );
  const summaries = Object.fromEntries(
    engines.map((engine) => [engine, summarize(measurements[engine])]),
  );
  const pairedDeltas = Object.fromEntries(
    engines.flatMap((left, index) =>
      engines
        .slice(index + 1)
        .map((right) => [
          `${left} minus ${right}`,
          summarize(measurements[left].map((value, round) => value - measurements[right][round])),
        ]),
    ),
  );
  // oxlint-disable-next-line no-console -- JSONL summary
  console.log(
    JSON.stringify({
      benchmark,
      deviceModel,
      androidVersion,
      metric: 'last-update-to-react-layout-effect-ms',
      rounds,
      measurements,
      summaries,
      pairedDeltas,
    }),
  );
}
