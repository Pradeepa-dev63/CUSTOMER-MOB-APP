import { useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const GREEN = '#1F8F3A';

const slides = [
  {
    id: '1',
    image: require('../../All_img/delivery_01.png'),
    title: '~ Groceries at\nYour Doorstep...!',
    text: 'Fresh groceries, daily essentials and more in one app.',
  },
  {
    id: '2',
    image: require('../../All_img/delivery_02.png'),
    title: '~ Shop from\nLocal Stores...!',
    text: 'Discover nearby shops and support your neighbourhood sellers.',
  },
  {
    id: '3',
    image: require('../../All_img/delivery_03.png'),
    title: '~ Fast and\nEasy Ordering...!',
    text: 'Add to cart, place your order and track it in a few taps.',
  },
];

export default function OnboardingScreen({ onFinish }) {
  const { width } = useWindowDimensions();
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const isLast = index === slides.length - 1;

  function handleScrollEnd(event) {
    const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setIndex(newIndex);
  }

  function handleNext() {
    if (isLast) {
      onFinish?.();
      return;
    }

    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    setIndex(index + 1);
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {!isLast && (
        <Pressable style={styles.skip} onPress={onFinish}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      )}

      <FlatList
        ref={listRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={handleScrollEnd}
        getItemLayout={(_, itemIndex) => ({
          length: width,
          offset: width * itemIndex,
          index: itemIndex,
        })}

renderItem={({ item }) => (
  <View style={[styles.slide, { width }]}>
    <Image
      source={item.image}
      style={[styles.image, { width: width * 0.8, height: width * 0.8 }]}
      resizeMode="contain"
    />

    <Text style={styles.title}>{item.title}</Text>
    <Text style={styles.description}>{item.text}</Text>
  </View>
)}

      />

      <View style={styles.dots}>
        {slides.map((slide, dotIndex) => (
          <View
            key={slide.id}
            style={[styles.dot, dotIndex === index && styles.activeDot]}
          />
        ))}
      </View>

      <Pressable style={styles.button} onPress={handleNext}>
        <Text style={styles.buttonText}>{isLast ? 'Get Started' : 'Next'}</Text>
      </Pressable>
    </View>
  );
}


const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  skip: {
    position: 'absolute',
    top: 56,
    right: 24,
    zIndex: 2,
    padding: 8,
  },
  skipText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: '600',
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  image: {
    marginBottom: 24,
  },
  title: {
    color: '#254e35',
    fontSize: 34,
    lineHeight: 36,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    marginTop: 40,
    maxWidth: 300,
    color: '#555555',
    fontSize: 18,
    lineHeight: 31,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CFE8D2',
    marginHorizontal: 4,
  },
  activeDot: {
    width: 22,
    backgroundColor: GREEN,
  },
  button: {
    marginHorizontal: 24,
    marginBottom: 40,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: GREEN,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});