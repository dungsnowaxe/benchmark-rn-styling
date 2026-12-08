import { useCallback, useMemo } from 'react';

import { makeUserStatesRows, toggleUserStates } from '../data/user-states-rows';
import { useStressWorkload } from './use-stress-workload';

interface Config {
  rowCount: number;
  updateInterval: number;
  updatePercentage: number;
  enabled: boolean;
  engine: string;
  maxUpdates?: number;
}

export function useUserStatesToggle(config: Config) {
  const { rowCount, updateInterval, updatePercentage, enabled, engine, maxUpdates = 1000 } = config;
  const initialRows = useMemo(() => makeUserStatesRows(rowCount), [rowCount]);
  const updateRows = useCallback(
    (rows: ReturnType<typeof makeUserStatesRows>, tick: number) =>
      toggleUserStates(rows, updatePercentage, tick),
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
