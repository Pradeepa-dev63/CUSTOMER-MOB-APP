import { useEffect, useState } from 'react';
import { Text } from 'react-native';

export default function TypewriterText({
  text,
  style,
  delay = 600,            // wait before typing starts (ms)
  speed = 50,             // time per letter (ms)
  cursorColor = '#2E9E4F',
}) {
  const [count, setCount] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  const done = count >= text.length;

  // Typing
  useEffect(() => {
    let interval;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        setCount(c => {
          if (c >= text.length) {
            clearInterval(interval);
            return c;
          }
          return c + 1;
        });
      }, speed);
    }, delay);

    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, []);

  // Cursor blink
  useEffect(() => {
    const blink = setInterval(() => setShowCursor(s => !s), 450);
    return () => clearInterval(blink);
  }, []);

  return (
    <Text style={style}>
      {text.slice(0, count)}
      <Text style={{ color: !done && showCursor ? cursorColor : 'transparent' }}>|</Text>
      {/* The untyped part is invisible but still takes space, so the layout never shifts */}
      <Text style={{ color: 'transparent' }}>{text.slice(count)}</Text>
    </Text>
  );
}