import { useEffect, useMemo } from 'react';

import { makeLiveRows, replayLiveRows } from '../data/live-rows';
import { useAutoBench } from './use-auto-bench';
import { useBenchmarkReporter } from './use-benchmark-reporter';
import { useFrameRateMonitor } from './use-frame-rate-monitor';
import { useRenderMeasurement } from './use-render-measurement';
import { useStressWorkload } from './use-stress-workload';

export function useRealtimeBenchmark(benchmark: string, manualEnabled = true) {
  const { auto, runId, engine, setEngine, stressEnabled, maxUpdates, onStressComplete } =
    useAutoBench();
  const initialRows = useMemo(() => makeLiveRows(40), []);
  const { rows, updateCount, startedAt } = useStressWorkload(
    initialRows,
    replayLiveRows,
    engine,
    auto ? stressEnabled : manualEnabled,
    280,
    auto ? maxUpdates : Infinity,
  );

  const { lastMs, markStart, measuredUpdate } = useRenderMeasurement(
    engine,
    updateCount,
    startedAt,
  );
  const { fps, dropsPerMinute } = useFrameRateMonitor(stressEnabled);
  const sampled = startedAt === measuredUpdate;

  useBenchmarkReporter({
    runId,
    enabled: auto && sampled,
    benchmark,
    engine,
    lastMs,
    fps,
    dropsPerMinute,
    updateCount,
    maxUpdates,
    stressEnabled,
  });

  useEffect(() => {
    if (auto && stressEnabled && sampled && updateCount >= maxUpdates) onStressComplete();
  }, [auto, stressEnabled, sampled, updateCount, maxUpdates, onStressComplete]);

  return { auto, rows, engine, setEngine, lastMs, markStart, stressEnabled };
}
