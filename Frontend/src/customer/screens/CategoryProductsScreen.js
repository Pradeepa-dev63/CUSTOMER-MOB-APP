import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Picture from '../components/Picture';
import { fetchProducts } from '../services/catalog';

const GREEN = '#1F8F3A';
const DARK_GREEN = '#0F7A2A';
const TOP_PADDING = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) + 8 : 54;
const SIDE = 16;
const GAP = 12;

// All products of one category. Tapping a product opens its details.
export default function CategoryProductsScreen({ category, onBack, onOpenProduct, onAddToCart }) {
  const { width } = useWindowDimensions();
  const cardWidth = (width - SIDE * 2 - GAP) / 2;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        setProducts(await fetchProducts(category.id));
      } catch (e) {
        setError(e.message || 'Could not load products');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [category.id]
  );

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Pressable hitSlop={10} onPress={onBack}>
          <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>{category.name}</Text>
        <View style={{ width: 26 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.message}>{error}</Text>
          <Pressable style={styles.retry} onPress={() => load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={products}
          numColumns={2}
          keyExtractor={item => item.id}
          columnWrapperStyle={{ gap: GAP }}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={GREEN} />}
          ListEmptyComponent={<Text style={[styles.message, { marginTop: 40 }]}>No products in this category yet.</Text>}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.card, { width: cardWidth }, pressed && { opacity: 0.9 }]}
              onPress={() => onOpenProduct(item)}
            >
              {item.off > 0 ? (
                <View style={styles.offBadge}>
                  <Text style={styles.offBadgeText}>{item.off}% OFF</Text>
                </View>
              ) : null}
              <View style={[styles.picture, { height: cardWidth * 0.8 }]}>
                <Picture path={item.image} emoji={item.emoji} imageStyle={styles.pictureImage} emojiStyle={styles.pictureEmoji} />
              </View>
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.unit}>{item.unit}</Text>
                <View style={styles.bottom}>
                  <View>
                    <Text style={styles.price}>₹{item.price}</Text>
                    {item.off > 0 ? <Text style={styles.mrp}>₹{item.mrp}</Text> : null}
                  </View>
                  <Pressable style={styles.addButton} onPress={() => onAddToCart(item, 1)}>
                    <Ionicons name="add" size={22} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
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
    paddingHorizontal: SIDE,
    backgroundColor: DARK_GREEN,
  },
  headerTitle: { flex: 1, textAlign: 'center', marginHorizontal: 8, fontSize: 20, fontWeight: '800', color: '#FFFFFF' },

  grid: { paddingHorizontal: SIDE, paddingTop: 14, paddingBottom: 28, rowGap: GAP },
  card: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EBE5',
  },
  offBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: GREEN,
  },
  offBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  picture: { backgroundColor: '#F1F8EE', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  pictureImage: { width: '100%', height: '100%' },
  pictureEmoji: { fontSize: 52 },
  info: { padding: 10 },
  name: { fontSize: 15, fontWeight: '700', color: '#1F3D2B' },
  unit: { marginTop: 1, fontSize: 12, color: '#7E8F84' },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  price: { fontSize: 17, fontWeight: '800', color: '#1A1A1A' },
  mrp: { fontSize: 11, color: '#9AA8A0', textDecorationLine: 'line-through' },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { fontSize: 15, color: '#5B6B60', textAlign: 'center' },
  retry: { marginTop: 14, backgroundColor: GREEN, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 12 },
  retryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
