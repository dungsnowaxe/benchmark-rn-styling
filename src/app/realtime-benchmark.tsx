import { useCallback, useMemo } from 'react';
import { useLocalSearchParams } from 'expo-router';

import { FlatList, Pressable, Text, View } from 'react-native';

import { LiveRowRN, LiveRowUniwind, LiveRowUnistyles } from '../benchmark/realtime-row-views';
import { EngineRadioGroup } from '../components/engine-radio-group';
import { RenderTimeLabel } from '../components/render-time-label';
import type { LiveRow } from '../data/live-rows';
import { useBenchmarkScroll } from '../hooks/use-benchmark-scroll';
import { useBinanceBtcTicker } from '../hooks/use-binance-btc-ticker';
import { useRealtimeBenchmark } from '../hooks/use-realtime-benchmark';

export default function RealtimeBenchmarkScreen() {
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const { listRef, scrolling, startScroll } = useBenchmarkScroll<LiveRow>();
  const { auto, engine, setEngine, rows, lastMs, markStart } = useRealtimeBenchmark(
    'realtime',
    replay !== '1' || scrolling,
  );
  const { status, btcPrice } = useBinanceBtcTicker(!auto && replay !== '1');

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
          return <LiveRowRN item={item} />;
        case 'unistyles':
          return <LiveRowUnistyles item={item} />;
        case 'uniwind':
          return <LiveRowUniwind item={item} />;
      }
    },
    [engine],
  );

  const feedHint =
    status === 'live'
      ? 'Binance BTC (row 1 price)'
      : status === 'connecting'
        ? 'Connecting to Binance…'
        : status === 'error'
          ? 'Binance unavailable — mock data'
          : 'Mock data';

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
        {replay === '1' && (
          <Pressable disabled={scrolling} onPress={startScroll} className="py-2">
            <Text className="text-blue-600 dark:text-blue-400">Run fixed scroll</Text>
          </Pressable>
        )}
      </View>
      <FlatList
        ref={listRef}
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
