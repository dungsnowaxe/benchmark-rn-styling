import { StyleSheet, Text, useColorScheme, View } from 'react-native';
import { StyleSheet as UnistylesSheet } from 'react-native-unistyles';

import type { StaticRow } from '../data/static-rows';

import { darkTheme } from '../lib/unistyles';

const hairline = 1;

const rnStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: hairline,
    borderBottomColor: '#e5e7eb',
  },
  rowA: { backgroundColor: '#ffffff' },
  rowB: { backgroundColor: '#eff6ff' },
  rowC: {
    backgroundColor: '#f3f4f6',
    paddingLeft: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#2563eb',
  },
  labelBase: { flex: 1, marginRight: 8 },
  labelA: { fontSize: 14, fontWeight: '600', color: '#111827' },
  labelB: { fontSize: 15, fontWeight: '500', color: '#2563eb' },
  labelC: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3, color: '#6b7280' },
  valueBase: { fontVariant: ['tabular-nums'] },
  valueA: { fontSize: 14, color: '#6b7280' },
  valueB: { fontSize: 16, fontWeight: '600', color: '#2563eb' },
  valueC: { fontSize: 13, color: '#16a34a' },
});

const darkStyles = StyleSheet.create({
  border: { borderBottomColor: darkTheme.colors.border },
  rowA: { backgroundColor: darkTheme.colors.background },
  rowB: { backgroundColor: darkTheme.colors.rowBand },
  rowC: { backgroundColor: darkTheme.colors.surface, borderLeftColor: darkTheme.colors.accent },
  labelA: { color: darkTheme.colors.text },
  labelB: { color: darkTheme.colors.accent },
  labelC: { color: darkTheme.colors.textMuted },
  valueA: { color: darkTheme.colors.textMuted },
  valueB: { color: darkTheme.colors.accent },
  valueC: { color: darkTheme.colors.positive },
});

export function StaticRowRN({ item }: { item: StaticRow }) {
  const dark = useColorScheme() === 'dark';
  const rowStyle = [
    rnStyles.row,
    dark && darkStyles.border,
    item.variant === 'a' && rnStyles.rowA,
    dark && item.variant === 'a' && darkStyles.rowA,
    item.variant === 'b' && rnStyles.rowB,
    dark && item.variant === 'b' && darkStyles.rowB,
    item.variant === 'c' && rnStyles.rowC,
    dark && item.variant === 'c' && darkStyles.rowC,
  ];
  const labelStyle = [
    rnStyles.labelBase,
    item.variant === 'a' && rnStyles.labelA,
    dark && item.variant === 'a' && darkStyles.labelA,
    item.variant === 'b' && rnStyles.labelB,
    dark && item.variant === 'b' && darkStyles.labelB,
    item.variant === 'c' && rnStyles.labelC,
    dark && item.variant === 'c' && darkStyles.labelC,
  ];
  const valueStyle = [
    rnStyles.valueBase,
    item.variant === 'a' && rnStyles.valueA,
    dark && item.variant === 'a' && darkStyles.valueA,
    item.variant === 'b' && rnStyles.valueB,
    dark && item.variant === 'b' && darkStyles.valueB,
    item.variant === 'c' && rnStyles.valueC,
    dark && item.variant === 'c' && darkStyles.valueC,
  ];
  return (
    <View style={rowStyle}>
      <Text style={labelStyle}>{item.label}</Text>
      <Text style={valueStyle}>{item.value}</Text>
    </View>
  );
}

const uniStyles = UnistylesSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: hairline,
    borderBottomColor: theme.colors.border,
  },
  rowA: { backgroundColor: theme.colors.background },
  rowB: { backgroundColor: theme.colors.rowBand },
  rowC: {
    backgroundColor: theme.colors.surface,
    paddingLeft: 20,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.accent,
  },
  labelBase: { flex: 1, marginRight: 8 },
  labelA: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  labelB: { fontSize: 15, fontWeight: '500', color: theme.colors.accent },
  labelC: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: theme.colors.textMuted,
  },
  valueBase: { fontVariant: ['tabular-nums'] },
  valueA: { fontSize: 14, color: theme.colors.textMuted },
  valueB: { fontSize: 16, fontWeight: '600', color: theme.colors.accent },
  valueC: { fontSize: 13, color: theme.colors.positive },
}));

export function StaticRowUnistyles({ item }: { item: StaticRow }) {
  const rowStyle = [
    uniStyles.row,
    item.variant === 'a' && uniStyles.rowA,
    item.variant === 'b' && uniStyles.rowB,
    item.variant === 'c' && uniStyles.rowC,
  ];
  const labelStyle = [
    uniStyles.labelBase,
    item.variant === 'a' && uniStyles.labelA,
    item.variant === 'b' && uniStyles.labelB,
    item.variant === 'c' && uniStyles.labelC,
  ];
  const valueStyle = [
    uniStyles.valueBase,
    item.variant === 'a' && uniStyles.valueA,
    item.variant === 'b' && uniStyles.valueB,
    item.variant === 'c' && uniStyles.valueC,
  ];
  return (
    <View style={rowStyle}>
      <Text style={labelStyle}>{item.label}</Text>
      <Text style={valueStyle}>{item.value}</Text>
    </View>
  );
}

export function StaticRowUniwind({ item }: { item: StaticRow }) {
  const row =
    item.variant === 'b'
      ? 'bg-blue-50 dark:bg-[#1e3a5f] border-b border-gray-200 dark:border-gray-700'
      : item.variant === 'c'
        ? 'border-b border-gray-200 bg-[#f3f4f6] pl-5 border-l-[3px] border-l-[#2563eb] dark:border-gray-700 dark:border-l-[#60a5fa] dark:bg-[#0f172a]'
        : 'border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-black';

  const label =
    item.variant === 'a'
      ? 'flex-1 text-sm font-semibold text-gray-900 dark:text-gray-100'
      : item.variant === 'b'
        ? 'flex-1 text-[15px] font-medium text-[#2563eb] dark:text-[#60a5fa]'
        : 'flex-1 text-[13px] font-bold tracking-[0.3px] text-[#6b7280] dark:text-[#9ca3af]';

  const value =
    item.variant === 'a'
      ? 'tabular-nums text-sm text-[#6b7280] dark:text-[#9ca3af]'
      : item.variant === 'b'
        ? 'tabular-nums text-base font-semibold text-[#2563eb] dark:text-[#60a5fa]'
        : 'tabular-nums text-[13px] text-[#16a34a] dark:text-[#4ade80]';

  return (
    <View className={`flex-row items-center justify-between px-3 py-2.5 ${row}`}>
      <Text className={`mr-2 ${label}`}>{item.label}</Text>
      <Text className={value}>{item.value}</Text>
    </View>
  );
}
