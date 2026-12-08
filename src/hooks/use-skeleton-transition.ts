import { useCallback, useMemo } from 'react';

import { cycleSkeletonTransitions, makeSkeletonRows } from '../data/skeleton-rows';
import { useStressWorkload } from './use-stress-workload';

interface Config {
  rowCount: number;
  updateInterval: number;
  updatePercentage: number;
  enabled: boolean;
  engine: string;
  maxUpdates?: number;
}

export function useSkeletonTransition(config: Config) {
  const { rowCount, updateInterval, updatePercentage, enabled, engine, maxUpdates = 1000 } = config;
  const initialRows = useMemo(() => makeSkeletonRows(rowCount), [rowCount]);
  const updateRows = useCallback(
    (rows: ReturnType<typeof makeSkeletonRows>, tick: number) =>
      cycleSkeletonTransitions(rows, updatePercentage, tick),
    [updatePercentage],
  );
  const { rows, updateCount, startedAt } = useStressWorkload(
    initialRows,
    updateRows,
    engine,
    enabled,
    updateInterval,
    maxUpdates,
  );

  return { rows, updateCount, startedAt, maxUpdates };
}
