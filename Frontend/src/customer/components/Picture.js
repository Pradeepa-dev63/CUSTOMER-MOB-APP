import { useState } from 'react';
import { Image, Text } from 'react-native';
import { imageUrl } from '../services/catalog';

export default function Picture({
  path,
  emoji,
  imageStyle,
  emojiStyle,
  resizeMode = 'contain',
}) {
  const [failed, setFailed] = useState(false);
  const uri = imageUrl(path);

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={imageStyle}
        resizeMode={resizeMode}
        onError={event => {
          console.log('IMAGE FAILED:', uri, event.nativeEvent?.error);
          setFailed(true);
        }}
      />
    );
  }

  return <Text style={emojiStyle}>{emoji || '🛒'}</Text>;
}