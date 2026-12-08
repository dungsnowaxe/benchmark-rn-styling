import { useCallback, useMemo } from 'react';
import { Appearance, FlatList, Pressable, Text, View } from 'react-native';

import { StaticRowRN, StaticRowUniwind, StaticRowUnistyles } from '../benchmark/static-row-views';
import { EngineRadioGroup } from '../components/engine-radio-group';
import { RenderTimeLabel } from '../components/render-time-label';
import { useStylingEngine } from '../context/styling-engine-context';
import { buildStaticRows, type StaticRow } from '../data/static-rows';
import { useBenchmarkScroll } from '../hooks/use-benchmark-scroll';
import { UnistylesRuntime } from 'react-native-unistyles';
import { useRenderMeasurement } from '../hooks/use-render-measurement';

export default function StaticBenchmarkScreen() {
  const { engine, setEngine } = useStylingEngine();
  const { lastMs, markStart } = useRenderMeasurement(engine);
  const data = useMemo(() => buildStaticRows(96), []);

  const { listRef, scrolling, startScroll } = useBenchmarkScroll<StaticRow>();

  const renderItem = useCallback(
    ({ item }: { item: StaticRow }) => {
      switch (engine) {
        case 'stylesheet':
          return <StaticRowRN item={item} />;
        case 'unistyles':
          return <StaticRowUnistyles item={item} />;
        case 'uniwind':
          return <StaticRowUniwind item={item} />;
        default: {
          const exhaustiveCheck: never = engine;
          return exhaustiveCheck;
        }
      }
    },
    [engine],
  );

  return (
    <View className="flex-1 bg-white dark:bg-black">
      <View className="border-b border-gray-200 px-4 pb-2 pt-2 dark:border-gray-800">
        <EngineRadioGroup
          value={engine}
          onChange={(next) => {
            markStart();
            setEngine(next);
          }}
        />
        <RenderTimeLabel lastMs={lastMs} />
        <Pressable disabled={scrolling} onPress={startScroll} className="py-2">
          <Text className="text-blue-600 dark:text-blue-400">Run fixed scroll</Text>
        </Pressable>
        <Pressable
          disabled={scrolling}
          onPress={() => {
            const theme = Appearance.getColorScheme() === 'dark' ? 'light' : 'dark';
            Appearance.setColorScheme(theme);
            UnistylesRuntime.setTheme(theme);
          }}
          className="py-2"
        >
          <Text className="text-blue-600 dark:text-blue-400">Switch theme</Text>
        </Pressable>
      </View>
      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        extraData={engine}
        initialNumToRender={16}
        windowSize={7}
      />
    </View>
  );
}
