import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// A heart that "pops" when it is turned on
export default function AnimatedHeart({ active, size = 18, color = '#1F3D2B', activeColor = '#E53935' }) {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false; // no animation when the screen first opens
      return;
    }
    if (!active) return;
    scale.setValue(0.5);
    Animated.spring(scale, { toValue: 1, friction: 3, tension: 170, useNativeDriver: true }).start();
  }, [active, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Ionicons name={active ? 'heart' : 'heart-outline'} size={size} color={active ? activeColor : color} />
    </Animated.View>
  );
}