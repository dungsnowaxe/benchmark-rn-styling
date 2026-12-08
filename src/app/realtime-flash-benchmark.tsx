import { useCallback, useMemo } from 'react';
import { FlatList, Text, View } from 'react-native';

import {
  LiveRowFlashRN,
  LiveRowFlashUniwind,
  LiveRowFlashUnistyles,
} from '../benchmark/realtime-flash-row-views';
import { EngineRadioGroup } from '../components/engine-radio-group';
import { RenderTimeLabel } from '../components/render-time-label';
import type { LiveRow } from '../data/live-rows';
import { useBinanceBtcTicker } from '../hooks/use-binance-btc-ticker';
import { useRealtimeBenchmark } from '../hooks/use-realtime-benchmark';

export default function RealtimeFlashBenchmarkScreen() {
  const { auto, engine, setEngine, rows, lastMs, markStart } =
    useRealtimeBenchmark('realtime-flash');
  const { status, btcPrice } = useBinanceBtcTicker(!auto);

  const rowsDisplay = useMemo(() => {
    if (btcPrice == null || rows.length === 0) return rows;
    const next = [...rows];
    next[0] = { ...next[0], price: btcPrice };
    return next;
  }, [rows, btcPrice]);

  const renderItem = useCallback(
    ({ item }: { item: LiveRow }) => {
      switch (engine) {
        case 'stylesheet':
          return <LiveRowFlashRN item={item} />;
        case 'unistyles':
          return <LiveRowFlashUnistyles item={item} />;
        case 'uniwind':
          return <LiveRowFlashUniwind item={item} />;
      }
    },
    [engine],
  );

  const feedHint =
    status === 'live'
      ? 'Binance BTC (row 1 price) · directional flash on value text'
      : status === 'connecting'
        ? 'Connecting to Binance…'
        : status === 'error'
          ? 'Binance unavailable — mock data'
          : 'Mock data · green/red flash on price / % when value moves';

  return (
    <View className="flex-1 bg-white dark:bg-black">
      <View className="border-b border-gray-200 px-4 pb-2 pt-2 dark:border-gray-800">
        <Text className="mb-1 text-xs text-gray-500 dark:text-gray-400">{feedHint}</Text>
        <EngineRadioGroup
          value={engine}
          onChange={(next) => {
            markStart();
            setEngine(next);
          }}
        />
        <RenderTimeLabel lastMs={lastMs} />
      </View>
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
