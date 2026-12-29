import { useState } from 'react';
import { Image, Text } from 'react-native';
import { imageUrl } from '../services/catalog';

// Shows the picture uploaded by the admin.
// If there is no picture, or it fails to load, it shows the emoji instead.
export default function Picture({ path, emoji, imageStyle, emojiStyle }) {
  const [failed, setFailed] = useState(false);
  const uri = imageUrl(path);

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={imageStyle}
        resizeMode="cover"
        onError={e => {
          console.log('IMAGE FAILED:', uri, e.nativeEvent?.error);
          setFailed(true);
        }}
      />
    );
  }
  return <Text style={emojiStyle}>{emoji || '🛒'}</Text>;
}
