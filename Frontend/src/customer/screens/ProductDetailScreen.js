import { useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AnimatedHeart from '../components/AnimatedHeart';
import Picture from '../components/Picture';

const GREEN = '#1F8F3A';
const DARK_GREEN = '#0F7A2A';
const TOP_PADDING = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) + 8 : 54;
const SIDE = 12;
const MAX_QTY = 20;

const SERVICES = [
  { icon: 'shield-checkmark-outline', label: 'Secure\nPayment' },
  { icon: 'refresh-outline', label: 'Easy\nReturns' },
  { icon: 'headset-outline', label: '24/7\nSupport' },
  { icon: 'bicycle-outline', label: 'Free\nDelivery' },
];

// Details of one product: pictures, price, quantity, Add to Cart and Buy Now.
export default function ProductDetailScreen({ product, onBack, onAddToCart, onBuyNow, liked = false, onToggleLike }) {
  const { width } = useWindowDimensions();
  const galleryWidth = width - SIDE * 2;

  const images = product.images?.length ? product.images : [product.image || ''];
  const [index, setIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const listRef = useRef(null);
  const timer = useRef(null);

  function goTo(i) {
    setIndex(i);
    listRef.current?.scrollToIndex({ index: i, animated: true });
  }

  function handleScrollEnd(event) {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / galleryWidth));
  }

  function addToCart() {
    onAddToCart(product, qty);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1500);
  }

  function share() {
    Share.share({ message: `${product.name} - ₹${product.price} (${product.unit})` }).catch(() => {});
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Pressable hitSlop={10} onPress={onBack}>
          <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Product Details</Text>
        <View style={styles.headerIcons}>
          <Pressable hitSlop={10} onPress={onToggleLike}>
            <AnimatedHeart active={liked} size={26} color="#FFFFFF" activeColor="#FF6B6B" />
          </Pressable>
          <Pressable hitSlop={10} onPress={share} style={{ marginLeft: 16 }}>
            <Ionicons name="share-social-outline" size={24} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Pictures */}
        <View style={[styles.gallery, { width: galleryWidth, height: galleryWidth * 0.78 }]}>
          <FlatList
            ref={listRef}
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item, i) => `${item}-${i}`}
            onMomentumScrollEnd={handleScrollEnd}
            getItemLayout={(_, i) => ({ length: galleryWidth, offset: galleryWidth * i, index: i })}
            renderItem={({ item }) => (
              <View style={[styles.slide, { width: galleryWidth, height: galleryWidth * 0.78 }]}>
                <Picture path={item} emoji={product.emoji} imageStyle={styles.slideImage} emojiStyle={styles.slideEmoji} />
              </View>
            )}
          />
          {images.length > 1 ? (
            <View style={styles.counter}>
              <Text style={styles.counterText}>{index + 1}/{images.length}</Text>
            </View>
          ) : null}
        </View>

        {images.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbs}
          >
            {images.map((img, i) => (
              <Pressable key={`${img}-${i}`} onPress={() => goTo(i)} style={[styles.thumb, i === index && styles.thumbActive]}>
                <Picture path={img} emoji={product.emoji} imageStyle={styles.thumbImage} emojiStyle={styles.thumbEmoji} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        {/* Name and price */}
        <View style={styles.body}>
          <Text style={styles.name}>{product.name}</Text>
          {product.unit ? <Text style={styles.unit}>{product.unit}</Text> : null}

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.off > 0 ? (
              <>
                <Text style={styles.mrp}>₹{product.mrp}</Text>
                <View style={styles.offPill}>
                  <Text style={styles.offText}>{product.off}% OFF</Text>
                </View>
              </>
            ) : null}
          </View>

          <View style={styles.badges}>
            <View style={styles.badge}>
              <Ionicons name="leaf" size={16} color={GREEN} />
              <Text style={styles.badgeText}>Fresh & Natural</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="bicycle" size={16} color={GREEN} />
              <Text style={styles.badgeText}>Fast Delivery</Text>
            </View>
          </View>

          {/* Quantity */}
          <View style={styles.qtyRow}>
            <Text style={styles.qtyLabel}>Quantity:</Text>
            <View style={styles.stepper}>
              <Pressable hitSlop={8} onPress={() => setQty(q => Math.max(1, q - 1))}>
                <Ionicons name="remove" size={22} color="#1F3D2B" />
              </Pressable>
              <Text style={styles.qtyValue}>{qty}</Text>
              <Pressable hitSlop={8} onPress={() => setQty(q => Math.min(MAX_QTY, q + 1))}>
                <Ionicons name="add" size={22} color="#1F3D2B" />
              </Pressable>
            </View>
          </View>

          {/* Buttons */}
          <Pressable style={[styles.addButton, added && styles.addButtonDone]} onPress={addToCart}>
            <Ionicons name={added ? 'checkmark-circle' : 'cart'} size={22} color="#FFFFFF" />
            <Text style={styles.addText}>{added ? 'Added to Cart' : 'Add to Cart'}</Text>
          </Pressable>

          <Pressable style={styles.buyButton} onPress={() => onBuyNow(product, qty)}>
            <Ionicons name="flash" size={20} color={GREEN} />
            <Text style={styles.buyText}>Buy Now</Text>
          </Pressable>

          {/* Services */}
          <View style={styles.services}>
            {SERVICES.map(s => (
              <View key={s.icon} style={styles.service}>
                <Ionicons name={s.icon} size={24} color={GREEN} />
                <Text style={styles.serviceText}>{s.label}</Text>
              </View>
            ))}
          </View>

          {product.description ? (
            <>
              <Text style={styles.descTitle}>Product Description</Text>
              <Text style={styles.descText}>{product.description}</Text>
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: TOP_PADDING,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: DARK_GREEN,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },

  content: { paddingBottom: 30 },
  gallery: { alignSelf: 'center', marginTop: 10, borderRadius: 18, overflow: 'hidden', backgroundColor: '#F1F8EE' },
  slide: { alignItems: 'center', justifyContent: 'center' },
  slideImage: { width: '100%', height: '100%' },
  slideEmoji: { fontSize: 110 },
  counter: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  counterText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

  thumbs: { paddingHorizontal: SIDE, paddingTop: 10 },
  thumb: {
    width: 70,
    height: 60,
    marginRight: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E3EBE5',
    overflow: 'hidden',
    backgroundColor: '#F1F8EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbActive: { borderColor: GREEN },
  thumbImage: { width: '100%', height: '100%' },
  thumbEmoji: { fontSize: 28 },

  body: { paddingHorizontal: 16, paddingTop: 14 },
  name: { fontSize: 26, fontWeight: '800', color: '#1A1A1A' },
  unit: { marginTop: 2, fontSize: 14, color: '#7E8F84' },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  price: { fontSize: 34, fontWeight: '900', color: GREEN },
  mrp: { marginLeft: 10, fontSize: 18, fontWeight: '700', color: '#7E8F84', textDecorationLine: 'line-through' },
  offPill: { marginLeft: 12, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, backgroundColor: '#FFE1E1' },
  offText: { fontSize: 15, fontWeight: '800', color: '#C62828' },

  badges: { flexDirection: 'row', marginTop: 12 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#EAF6E4',
  },
  badgeText: { marginLeft: 6, fontSize: 13, fontWeight: '700', color: '#1F3D2B' },

  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18 },
  qtyLabel: { fontSize: 16, fontWeight: '800', color: '#1A1A1A', marginRight: 14 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 140,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#DCE6DF',
  },
  qtyValue: { fontSize: 18, fontWeight: '800', color: '#1A1A1A' },

  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: DARK_GREEN,
  },
  addButtonDone: { backgroundColor: GREEN },
  addText: { marginLeft: 10, fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
  },
  buyText: { marginLeft: 8, fontSize: 18, fontWeight: '800', color: DARK_GREEN },

  services: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#EAF6E4',
  },
  service: { alignItems: 'center' },
  serviceText: { marginTop: 6, textAlign: 'center', fontSize: 12, fontWeight: '700', color: '#1F3D2B' },

  descTitle: { marginTop: 20, fontSize: 17, fontWeight: '800', color: '#1A1A1A' },
  descText: { marginTop: 6, fontSize: 15, lineHeight: 22, color: '#4A5A50' },
});