import { useCallback, useMemo } from 'react';

import { makeListItemStatesRows, toggleListItemStates } from '../data/list-item-states-rows';
import { useStressWorkload } from './use-stress-workload';

interface Config {
  itemCount: number;
  updateInterval: number;
  updatePercentage: number;
  enabled: boolean;
  engine: string;
  maxUpdates?: number;
}

export function useListItemStatesToggle(config: Config) {
  const {
    itemCount,
    updateInterval,
    updatePercentage,
    enabled,
    engine,
    maxUpdates = 1000,
  } = config;
  const initialRows = useMemo(() => makeListItemStatesRows(itemCount), [itemCount]);
  const updateRows = useCallback(
    (rows: ReturnType<typeof makeListItemStatesRows>, tick: number) =>
      toggleListItemStates(rows, updatePercentage, tick),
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

  return { items: rows, updateCount, startedAt, maxUpdates };
}
