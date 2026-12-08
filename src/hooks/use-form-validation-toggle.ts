import { useMemo } from 'react';

import { cycleFormValidationStates, makeFormValidationRows } from '../data/form-validation-rows';
import { useStressWorkload } from './use-stress-workload';

interface Config {
  fieldCount: number;
  updateInterval: number;
  enabled: boolean;
  engine: string;
  maxUpdates?: number;
}

export function useFormValidationToggle(config: Config) {
  const { fieldCount, updateInterval, enabled, engine, maxUpdates = 1000 } = config;
  const initialRows = useMemo(() => makeFormValidationRows(fieldCount), [fieldCount]);
  const updateRows = cycleFormValidationStates;
  const { rows, updateCount, startedAt } = useStressWorkload(
    initialRows,
    updateRows,
    engine,
    enabled,
    updateInterval,
    maxUpdates,
  );

  return { fields: rows, updateCount, startedAt, maxUpdates };
}
