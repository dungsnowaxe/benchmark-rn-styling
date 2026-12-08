import { useEffect, useRef, useState } from 'react';
import type { FlatList } from 'react-native';

const offsets = [0, 240, 480, 720, 480, 240, 0];

export function useBenchmarkScroll<T>() {
  const listRef = useRef<FlatList<T>>(null);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    if (!scrolling) return;

    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    let step = 1;
    const id = setInterval(() => {
      if (step === offsets.length) {
        clearInterval(id);
        setScrolling(false);
        return;
      }
      listRef.current?.scrollToOffset({ offset: offsets[step++], animated: true });
    }, 750);

    return () => clearInterval(id);
  }, [scrolling]);

  return { listRef, scrolling, startScroll: () => setScrolling(true) };
}
