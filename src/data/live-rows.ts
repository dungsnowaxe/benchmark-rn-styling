import type { StaticRowVariant } from './static-rows';

export type LiveRow = {
  id: string;
  symbol: string;
  price: number;
  changePct: number;
  variant: StaticRowVariant;
};

const SYMBOLS = [
  'BTC',
  'ETH',
  'SOL',
  'AVAX',
  'DOT',
  'MATIC',
  'LINK',
  'UNI',
  'ATOM',
  'XRP',
  'ADA',
  'DOGE',
  'LTC',
  'BCH',
  'NEAR',
  'APT',
  'ARB',
  'OP',
  'SUI',
  'INJ',
];

function seedPrice(i: number) {
  return 20 + (i % 7) * 173.42 + (i % 3) * 11.11;
}

export function makeLiveRows(count: number): LiveRow[] {
  const variants: StaticRowVariant[] = ['a', 'b', 'c'];
  const rows: LiveRow[] = [];
  for (let i = 0; i < count; i++) {
    const sym = SYMBOLS[i % SYMBOLS.length];
    const base = seedPrice(i);
    rows.push({
      id: `l-${i}`,
      symbol: `${sym}/USD`,
      price: base,
      changePct: ((i % 5) - 2) * 0.15,
      variant: variants[i % 3],
    });
  }
  return rows;
}

export function jitterRows(prev: LiveRow[], random = Math.random): LiveRow[] {
  return prev.map((r) => {
    const wiggle = 1 + (random() - 0.5) * 0.004;
    const nextPrice = Math.max(0.01, r.price * wiggle);
    const d = (random() - 0.5) * 0.08;
    return {
      ...r,
      price: nextPrice,
      changePct: r.changePct + d,
    };
  });
}

export function replayLiveRows(previous: LiveRow[], tick: number): LiveRow[] {
  let state = tick;
  return jitterRows(previous, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  });
}
