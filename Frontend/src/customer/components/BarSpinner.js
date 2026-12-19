import { useEffect, useState } from 'react';
import { View } from 'react-native';

export default function BarSpinner({ size = 40, color = '#2E9E4F', bars = 12, speed = 80 }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive(a => (a + 1) % bars), speed);
    return () => clearInterval(id);
  }, [bars, speed]);

  const barWidth = size * 0.1;
  const barHeight = size * 0.28;

  return (
    <View style={{ width: size, height: size }}>
      {Array.from({ length: bars }).map((_, i) => {
        const distance = (active - i + bars) % bars; // 0 = brightest, then fading behind it
        const opacity = 1 - (distance / bars) * 0.85;

        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: size,
              height: size,
              alignItems: 'center',
              transform: [{ rotate: `${(360 / bars) * i}deg` }],
            }}
          >
            <View
              style={{
                width: barWidth,
                height: barHeight,
                borderRadius: barWidth / 2,
                backgroundColor: color,
                opacity,
              }}
            />
          </View>
        );
      })}
    </View>
  );
}