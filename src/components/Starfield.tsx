import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

// Детерминированный фон из звёзд: одинаковый при каждом рендере.
export function Starfield({ count = 60 }: { count?: number }) {
  const stars = useMemo(() => {
    const out: { top: string; left: string; size: number; opacity: number }[] = [];
    let seed = 42;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < count; i++) {
      out.push({
        top: `${(rnd() * 100).toFixed(2)}%`,
        left: `${(rnd() * 100).toFixed(2)}%`,
        size: 1 + Math.floor(rnd() * 2),
        opacity: 0.3 + rnd() * 0.7,
      });
    }
    return out;
  }, [count]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map((s, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: s.top as any,
            left: s.left as any,
            width: s.size,
            height: s.size,
            borderRadius: s.size,
            backgroundColor: colors.star,
            opacity: s.opacity,
          }}
        />
      ))}
    </View>
  );
}
