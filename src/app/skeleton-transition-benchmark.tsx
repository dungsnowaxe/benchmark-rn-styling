import { memo, useCallback, useEffect, useMemo } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import {
  SkeletonTransitionRowRN,
  SkeletonTransitionRowUnistyles,
  SkeletonTransitionRowUniwind,
} from '../benchmark/skeleton-transition-row-views';
import { EngineRadioGroup } from '../components/engine-radio-group';
import { RenderTimeLabel } from '../components/render-time-label';
import type { SkeletonRow } from '../data/skeleton-rows';
import { useAutoBench } from '../hooks/use-auto-bench';
import { useBenchmarkReporter } from '../hooks/use-benchmark-reporter';
import { useFrameRateMonitor } from '../hooks/use-frame-rate-monitor';
import { useRenderMeasurement } from '../hooks/use-render-measurement';
import { useSkeletonTransition } from '../hooks/use-skeleton-transition';

const MetricsDisplay = memo(function MetricsDisplay({
  lastMs,
  fps,
  dropsPerMinute,
  updateCount,
  maxUpdates,
  stressEnabled,
  onToggleStress,
}: {
  lastMs: number | null;
  fps: number;
  dropsPerMinute: number;
  updateCount: number;
  maxUpdates: number;
  stressEnabled: boolean;
  onToggleStress: () => void;
}) {
  return (
    <View className="gap-2 border-b border-gray-200 px-4 pb-2 pt-2 dark:border-gray-800">
      <Text className="text-xs text-gray-500 dark:text-gray-400">
        100 rows cycling between skeleton (60px) and content (40-100px)
      </Text>
      <RenderTimeLabel lastMs={lastMs} />
      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-gray-600 dark:text-gray-300">
          JS FPS: {fps} | JS gaps: {dropsPerMinute}/min
        </Text>
        <Pressable
          onPress={onToggleStress}
          className={`rounded-lg px-3 py-1.5 ${
            stressEnabled ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-gray-800'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              stressEnabled ? 'text-red-700 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
            }`}
          >
            {stressEnabled ? 'Stop Stress' : 'Start Stress'} ({updateCount}/{maxUpdates})
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

export default function SkeletonTransitionBenchmarkScreen() {
  const {
    auto,
    runId,
    maxUpdates,
    stressEnabled,
    setStressEnabled,
    engine,
    setEngine,
    onStressComplete,
  } = useAutoBench({ defaultMaxUpdates: 100 });

  const { rows, updateCount, startedAt } = useSkeletonTransition({
    rowCount: 100,
    updateInterval: 300,
    updatePercentage: 0.25,
    enabled: stressEnabled,
    engine,
    maxUpdates,
  });

  const { lastMs, markStart, measuredUpdate } = useRenderMeasurement(
    engine,
    updateCount,
    startedAt,
  );
  const { fps, dropsPerMinute } = useFrameRateMonitor(stressEnabled);

  useBenchmarkReporter({
    runId,
    enabled: startedAt === measuredUpdate,
    benchmark: 'skeleton-transition',
    engine,
    lastMs,
    fps,
    dropsPerMinute,
    updateCount,
    maxUpdates,
    stressEnabled,
  });

  useEffect(() => {
    if (auto && stressEnabled && updateCount >= maxUpdates && startedAt === measuredUpdate) {
      onStressComplete();
    }
  }, [auto, stressEnabled, updateCount, maxUpdates, startedAt, measuredUpdate, onStressComplete]);

  const renderItem = useCallback(
    ({ item }: { item: SkeletonRow }) => {
      switch (engine) {
        case 'stylesheet':
          return <SkeletonTransitionRowRN item={item} />;
        case 'unistyles':
          return <SkeletonTransitionRowUnistyles item={item} />;
        case 'uniwind':
          return <SkeletonTransitionRowUniwind item={item} />;
        default: {
          const exhaustiveCheck: never = engine;
          return exhaustiveCheck;
        }
      }
    },
    [engine],
  );

  const rowsDisplay = useMemo(() => rows, [rows]);

  return (
    <View className="flex-1 bg-white dark:bg-black">
      <MetricsDisplay
        lastMs={lastMs}
        fps={fps}
        dropsPerMinute={dropsPerMinute}
        updateCount={updateCount}
        maxUpdates={maxUpdates}
        stressEnabled={stressEnabled}
        onToggleStress={() => {
          setStressEnabled((v) => !v);
        }}
      />
      <EngineRadioGroup
        value={engine}
        onChange={(next) => {
          markStart();
          setEngine(next);
        }}
      />
      <FlatList
        data={rowsDisplay}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        extraData={engine}
        initialNumToRender={14}
        windowSize={7}
      />
    </View>
  );
}
