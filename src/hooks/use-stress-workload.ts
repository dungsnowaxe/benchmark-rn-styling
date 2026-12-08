import { useEffect, useMemo, useState } from 'react';

type Workload<T> = {
  rows: T[];
  updateCount: number;
  startedAt?: number;
  engine: string;
};

export function useStressWorkload<T>(
  initialRows: T[],
  updateRows: (rows: T[], tick: number) => T[],
  engine: string,
  enabled: boolean,
  intervalMs: number,
  limit: number,
) {
  const initial = useMemo<Workload<T>>(
    () => ({ rows: initialRows, updateCount: 0, engine }),
    [initialRows, engine],
  );
  const [workload, setWorkload] = useState<Workload<T>>(initial);

  useEffect(() => {
    if (!enabled) return;

    setWorkload(initial);
    let tick = 0;
    const id = setInterval(() => {
      const updateCount = ++tick;
      const startedAt = performance.now();
      setWorkload((previous) => ({
        rows: updateRows(previous.rows, updateCount),
        updateCount,
        startedAt,
        engine,
      }));
      if (updateCount === limit) clearInterval(id);
    }, intervalMs);

    return () => clearInterval(id);
  }, [engine, enabled, initial, intervalMs, limit, updateRows]);

  return workload.engine === engine ? workload : initial;
}
