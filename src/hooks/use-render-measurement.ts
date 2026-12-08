import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/**
 * Approximate time from `markStart()` (call before setState) to after commit.
 * Initial mount is measured once automatically. Values are approximate — use the
 * same device/session when comparing engines.
 *
 * `engine` is only used as an effect dependency so switching engines
 * re-measures; it accepts any axis label (a `StylingEngine`, an
 * `AnimationEngine`, …) rather than being tied to the styling enum.
 */
export function useRenderMeasurement(engine: string, tick?: number, updateStartedAt?: number) {
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [measuredUpdate, setMeasuredUpdate] = useState<number>();
  const startRef = useRef<number | null>(null);
  const mountStartRef = useRef<number | null>(null);

  if (lastMs === null && mountStartRef.current === null) {
    mountStartRef.current = performance.now();
  }

  useLayoutEffect(() => {
    if (mountStartRef.current !== null) {
      const t0 = mountStartRef.current;
      mountStartRef.current = null;
      setLastMs(performance.now() - t0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount only
  }, []);

  const markStart = useCallback(() => {
    startRef.current = performance.now();
  }, []);

  useLayoutEffect(() => {
    const t0 = startRef.current ?? updateStartedAt;
    if (t0 == null) return;
    startRef.current = null;
    setLastMs(performance.now() - t0);
    setMeasuredUpdate(updateStartedAt);
  }, [engine, tick, updateStartedAt]);

  return { lastMs, markStart, measuredUpdate };
}
