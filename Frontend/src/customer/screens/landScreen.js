import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions, } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import BarSpinner from '../components/BarSpinner';
// import AnimatedText from '../components/AnimatedText';



const DURATION = 3000; // 3 seconds
const GREEN = '#2E9E4F';

export default function LandingScreen({ onFinish }) {
  const { width, height } = useWindowDimensions();

  const bgOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(20)).current;
  const float = useRef(new Animated.Value(0)).current;

  // Animations
  useEffect(() => {
    Animated.timing(bgOpacity, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(500),
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(textSlide, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ]).start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    floatLoop.start();

    return () => floatLoop.stop();
  }, []);

  // Move to the next screen after 3 seconds
  useEffect(() => {
    if (!onFinish) return undefined;
    const timer = setTimeout(onFinish, DURATION);
    return () => clearTimeout(timer);
  }, [onFinish]);

  const floatUp = float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const floatDown = float.interpolate({ inputRange: [0, 1], outputRange: [0, 10] });

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {/* Background */}
      <Animated.Image
        source={require('../../All_img/new_back_2.png')}
        style={[styles.backgroundImage, { opacity: bgOpacity }]}
        resizeMode="cover"
      />

      {/* Floating icons */}
      <Animated.View style={[styles.icon, { top: height * 0.07, left: 24, transform: [{ translateY: floatUp }] }]}>
        <Ionicons name="cart" size={34} color={GREEN} />
      </Animated.View>
      <Animated.View style={[styles.icon, { top: height * 0.12, right: 28, transform: [{ translateY: floatDown }] }]}>
        <Ionicons name="leaf" size={30} color={GREEN} />
      </Animated.View>
      <Animated.View style={[styles.icon, { top: height * 0.34, left: 18, transform: [{ translateY: floatDown }] }]}>
        <Ionicons name="bicycle" size={30} color={GREEN} />
      </Animated.View>
      <Animated.View style={[styles.icon, { top: height * 0.36, right: 22, transform: [{ translateY: floatUp }] }]}>
        <Ionicons name="basket" size={32} color={GREEN} />
      </Animated.View>

      {/* Logo, tagline and loader */}
      <View style={[styles.brand, { top: height * 0.14 }]}>
        <Animated.Image
          source={require('../../All_img/logo_1.png')}
          style={{
            width: width * 0.8,
            height: width * 0.5,
            opacity: logoOpacity,
            transform: [{ scale: logoScale }, { translateY: floatUp }],
          }}
          resizeMode="contain"
        />

{/* <AnimatedText
  text={'~ Your Local Best\nGrocery Marketplace ! ~'}
  style={styles.tagline}
  delay={100}
/> */}

        <Animated.Text
          style={[styles.tagline, { opacity: textOpacity, transform: [{ translateY: textSlide }] }]}
        >
          {'~ Your Local Best\nGrocery Marketplace ! ~'}
        </Animated.Text>

        <Animated.View style={[styles.loader, { opacity: textOpacity }]}>
          <BarSpinner size={36} color={GREEN} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  icon: {
    position: 'absolute',
    opacity: 0.7,
  },
  brand: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  tagline: {
    marginTop: 0,
    color: '#31543D',
    fontSize: 20,
    lineHeight: 29,
    textAlign: 'center',
    fontWeight: '700',
    fontStyle: 'italic',
  },
loader: {
  marginTop: 40, // moves it down; increase more if needed
  alignItems: 'center',
  transform: [{ scale: 1.4 }], // enlarges the indicator
},
});