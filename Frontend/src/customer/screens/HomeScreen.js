import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import BottomTabBar, { TABS } from '../components/BottomTabBar';
import Picture from '../components/Picture';
import { fetchHome } from '../services/catalog';
import CategoriesScreen from './CategoriesScreen';
import CategoryProductsScreen from './CategoryProductsScreen';
import ProductDetailScreen from './ProductDetailScreen';

const GREEN = '#1F8F3A';
const LOGO = require('../../All_img/logo_1.png');
const TOP_PADDING = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) + 8 : 54;
const SIDE = 16;

// ===========================================================================
// HOME TAB: header, search, banners, categories, popular products
// ===========================================================================
function HomeContent({ cartCount = 0, onCartPress, onAddToCart, onViewAllCategories, onSelectCategory, onOpenProduct }) {
  const { width } = useWindowDimensions();
  const bannerWidth = width - SIDE * 2;
  const categoryWidth = (width - SIDE * 2 - 12 * 2) / 3;

  const [data, setData] = useState({ banners: [], categories: [], products: [] });
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { banners, categories, products } = data;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await fetchHome());
      setLoaded(true);
    } catch (e) {
      setError(e.message || 'Could not connect to the server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const [search, setSearch] = useState('');
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerRef = useRef(null);
  const indexRef = useRef(0);

  // Slide the banner every 4 seconds
  useEffect(() => {
    if (banners.length < 2) return undefined;
    const timer = setInterval(() => {
      const next = (indexRef.current + 1) % banners.length;
      indexRef.current = next;
      setBannerIndex(next);
      bannerRef.current?.scrollToIndex({ index: next, animated: true });
    }, 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  function handleBannerScrollEnd(event) {
    const index = Math.round(event.nativeEvent.contentOffset.x / bannerWidth);
    indexRef.current = index;
    setBannerIndex(index);
  }

  if (!loaded) {
    return (
      <View style={[homeStyles.screen, homeStyles.center]}>
        <StatusBar style="dark" />
        {loading ? (
          <ActivityIndicator size="large" color={GREEN} />
        ) : (
          <>
            <Text style={homeStyles.errorText}>{error}</Text>
            <Pressable style={homeStyles.retryButton} onPress={load}>
              <Text style={homeStyles.retryText}>Try again</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  return (
    <View style={homeStyles.screen}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={homeStyles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={homeStyles.header}>
          <Image
            source={LOGO}
            style={homeStyles.brandImage}
            resizeMode="contain"
          />
          <View style={homeStyles.headerIcons}>
            <Pressable hitSlop={8} style={homeStyles.headerIcon}>
              <Ionicons name="location-outline" size={26} color="#1F3D2B" />
            </Pressable>
            <Pressable hitSlop={8} style={homeStyles.headerIcon}>
              <Ionicons name="heart-outline" size={26} color="#1F3D2B" />
            </Pressable>
            <Pressable hitSlop={8} style={homeStyles.headerIcon} onPress={onCartPress}>
              <Ionicons name="basket-outline" size={26} color="#1F3D2B" />
              {cartCount > 0 && (
                <View style={homeStyles.cartBadge}>
                  <Text style={homeStyles.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        {/* Search */}
        <View style={homeStyles.searchBox}>
          <TextInput
            style={homeStyles.searchInput}
            placeholder="Search for products, categories..."
            placeholderTextColor="#7E8F84"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          <Pressable style={homeStyles.searchButton}>
            <Ionicons name="search" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Banner carousel */}
        <FlatList
          ref={bannerRef}
          data={banners}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.id}
          style={homeStyles.bannerList}
          onMomentumScrollEnd={handleBannerScrollEnd}
          getItemLayout={(_, index) => ({ length: bannerWidth, offset: bannerWidth * index, index })}
          renderItem={({ item }) => (
            <LinearGradient
              colors={item.colors?.length === 2 ? item.colors : ['#EAF7DF', '#C9E9B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[homeStyles.banner, { width: bannerWidth }]}
            >
              <View style={homeStyles.bannerText}>
                <Text style={homeStyles.bannerKicker}>{item.kicker}</Text>
                <Text style={homeStyles.bannerTitle}>{item.title}</Text>
                <Text style={homeStyles.bannerOffer}>
                  Up to <Text style={homeStyles.bannerOfferBig}>{item.off}</Text>
                </Text>
                <Pressable style={homeStyles.bannerButton}>
                  <Text style={homeStyles.bannerButtonText}> Shop Now !</Text>
                  <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                </Pressable>
              </View>
              <Picture
                path={item.image}
                emoji={item.emoji}
                imageStyle={homeStyles.bannerImage}
                emojiStyle={homeStyles.bannerEmoji}
              />
            </LinearGradient>
          )}
        />

        <View style={homeStyles.dots}>
          {banners.map((banner, index) => (
            <View key={banner.id} style={[homeStyles.dot, index === bannerIndex && homeStyles.dotActive]} />
          ))}
        </View>

        {/* Shop by Category */}
        <View style={homeStyles.sectionHeader}>
          <Text style={homeStyles.sectionTitle}>Shop by Category</Text>
          <Pressable hitSlop={8} onPress={onViewAllCategories}>
            <Text style={homeStyles.viewAll}>View all →</Text>
          </Pressable>
        </View>

        <View style={homeStyles.categoryGrid}>
          {categories.slice(0, 6).map(item => (
            <Pressable key={item.id} style={{ width: categoryWidth }} onPress={() => onSelectCategory(item)}>
              <View style={[homeStyles.categoryCard, { backgroundColor: item.bg, height: categoryWidth }]}>
                <Picture
                  path={item.image}
                  emoji={item.emoji}
                  imageStyle={homeStyles.categoryImage}
                  emojiStyle={homeStyles.categoryEmoji}
                />
              </View>
              <Text style={homeStyles.categoryLabel}>{item.name}</Text>
            </Pressable>
          ))}
        </View>

        {/* Popular Products */}
        <View style={homeStyles.sectionHeader}>
          <Text style={homeStyles.sectionTitle}>Popular Products</Text>
          <Pressable>
            <Text style={homeStyles.viewAll}>View all →</Text>
          </Pressable>
        </View>

        <FlatList
          data={products}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.id}
          style={homeStyles.productList}
          contentContainerStyle={homeStyles.productListContent}
          renderItem={({ item }) => (
            <Pressable style={homeStyles.productCard} onPress={() => onOpenProduct(item)}>
              {item.off > 0 ? (
                <View style={homeStyles.offBadge}>
                  <Text style={homeStyles.offBadgeText}>{item.off}% OFF</Text>
                </View>
              ) : null}
              <View style={homeStyles.productImage}>
                <Picture
                  path={item.image}
                  emoji={item.emoji}
                  imageStyle={homeStyles.productPic}
                  emojiStyle={homeStyles.productEmoji}
                />
              </View>
              <Text style={homeStyles.productName} numberOfLines={1}>{item.name}</Text>
              <Text style={homeStyles.productUnit}>{item.unit}</Text>
              <View style={homeStyles.productBottom}>
                <View>
                  <Text style={homeStyles.productPrice}>₹{item.price}</Text>
                  {item.off > 0 ? <Text style={homeStyles.productMrp}>₹{item.mrp}</Text> : null}
                </View>
                <Pressable style={homeStyles.addButton} onPress={() => onAddToCart?.(item)}>
                  <Ionicons name="add" size={22} color="#FFFFFF" />
                </Pressable>
              </View>
            </Pressable>
          )}
        />
      </ScrollView>
    </View>
  );
}

// ===========================================================================
// OTHER TABS: placeholder and cart
// ===========================================================================
function Placeholder({ title, children }) {
  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderTitle}>{title}</Text>
      {children || <Text style={styles.placeholderText}>Coming soon</Text>}
    </View>
  );
}

function CartView({ cart, onChangeQty }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <View style={styles.cartScreen}>
      <Text style={styles.cartTitle}>Your Cart</Text>

      <FlatList
        data={cart}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListEmptyComponent={<Text style={styles.cartEmpty}>Your cart is empty.</Text>}
        renderItem={({ item }) => (
          <View style={styles.cartRow}>
            <Picture
              path={item.image}
              emoji={item.emoji}
              imageStyle={styles.cartImage}
              emojiStyle={styles.cartEmoji}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.cartName}>{item.name}</Text>
              <Text style={styles.cartUnit}>₹{item.price} × {item.qty}</Text>
            </View>
            <Pressable style={styles.qtyButton} onPress={() => onChangeQty(item.id, -1)}>
              <Text style={styles.qtyText}>−</Text>
            </Pressable>
            <Text style={styles.qtyValue}>{item.qty}</Text>
            <Pressable style={styles.qtyButton} onPress={() => onChangeQty(item.id, 1)}>
              <Text style={styles.qtyText}>+</Text>
            </Pressable>
          </View>
        )}
      />

      {cart.length > 0 && (
        <View style={styles.cartFooter}>
          <Text style={styles.cartTotal}>Total: ₹{total}</Text>
        </View>
      )}
    </View>
  );
}

// Holds the bottom tabs and the cart.
// Home and Cart work; the other tabs are placeholders for now.
export default function HomeScreen({ user, onLogout }) {
  const [tab, setTab] = useState('home');
  const [cart, setCart] = useState([]); // items: { id, name, emoji, price, qty }

  // Screens opened on top of the tabs: a category's products, or one product's details.
  // items: { type: 'category', category } or { type: 'product', product }
  const [stack, setStack] = useState([]);
  const top = stack[stack.length - 1];

  const openCategory = category => setStack(s => [...s, { type: 'category', category }]);
  const openProduct = product => setStack(s => [...s, { type: 'product', product }]);
  const goBack = () => setStack(s => s.slice(0, -1));

  // The phone's back button closes the top screen first
  useEffect(() => {
    if (stack.length === 0) return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setStack(s => s.slice(0, -1));
      return true;
    });
    return () => subscription.remove();
  }, [stack.length]);

  // Tapping a footer icon closes any open category/product screen and opens that tab
  function changeTab(key) {
    setStack([]);
    setTab(key);
  }

  function buyNow(product, qty) {
    addToCart(product, qty);
    setStack([]);
    setTab('cart');
  }

  const cartCount = cart.reduce((n, item) => n + item.qty, 0);

  function addToCart(product, qty = 1) {
    setCart(items => {
      const existing = items.find(item => item.id === product.id);
      if (existing) {
        return items.map(item => (item.id === product.id ? { ...item, qty: item.qty + qty } : item));
      }
      return [
        ...items,
        { id: product.id, name: product.name, emoji: product.emoji, image: product.image, price: product.price, qty },
      ];
    });
  }

  function changeQty(id, step) {
    setCart(items =>
      items
        .map(item => (item.id === id ? { ...item, qty: item.qty + step } : item))
        .filter(item => item.qty > 0)
    );
  }

  let content;

  if (tab === 'home') {
    content = (
      <HomeContent
        cartCount={cartCount}
        onCartPress={() => setTab('cart')}
        onAddToCart={addToCart}
        onViewAllCategories={() => setTab('categories')}
        onSelectCategory={openCategory}
        onOpenProduct={openProduct}
      />
    );
  } else if (tab === 'categories') {
    content = <CategoriesScreen onSelect={openCategory} />;
  } else if (tab === 'cart') {
    content = <CartView cart={cart} onChangeQty={changeQty} />;
  } else if (tab === 'profile') {
    content = (
      <Placeholder title="Profile">
        {user?.name ? <Text style={styles.profileName}>{user.name}</Text> : null}
        {user?.email ? <Text style={styles.placeholderText}>{user.email}</Text> : null}
        {user?.phone ? <Text style={styles.placeholderText}>{user.phone}</Text> : null}
        <Pressable style={styles.logout} onPress={onLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </Placeholder>
    );
  } else {
    const label = TABS.find(t => t.key === tab)?.label;
    content = <Placeholder title={label} />;
  }

  return (
    <View style={styles.screen}>
      <View style={styles.body}>
        {content}

      {top ? (
        <View style={StyleSheet.absoluteFill}>
          {top.type === 'category' ? (
            <CategoryProductsScreen
              key={top.category.id}
              category={top.category}
              onBack={goBack}
              onOpenProduct={openProduct}
              onAddToCart={addToCart}
            />
          ) : (
            <ProductDetailScreen
              key={top.product.id}
              product={top.product}
              onBack={goBack}
              onAddToCart={addToCart}
              onBuyNow={buyNow}
            />
          )}
        </View>
      ) : null}
      </View>
      <BottomTabBar active={tab} onChange={changeTab} cartCount={cartCount} />

    </View>
  );
}


// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const homeStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { paddingTop: TOP_PADDING, paddingBottom: 28 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIDE,
  },
  brand: { flexDirection: 'row', alignItems: 'center' },
  brandImage: {
    width: 130,
    height: 80,
  },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: { marginLeft: 16 },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -7,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#E53935',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    marginTop: -4,
    marginHorizontal: SIDE,
    paddingLeft: 16,
    paddingRight: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6DF',
    backgroundColor: '#FFFFFF',
  },
  searchInput: { flex: 1, fontSize: 15, color: '#1A1A1A' },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bannerList: { marginTop: 16, marginHorizontal: SIDE },
  banner: {
    height: 170,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    borderRadius: 18,
    overflow: 'hidden',
  },
  bannerText: { flex: 1 },
  bannerKicker: { fontSize: 15, fontWeight: '800', color: '#1F3D2B' },
  bannerTitle: { marginTop: 2, fontSize: 22, lineHeight: 26, fontWeight: '900', color: '#1F3D2B' },
  bannerOffer: { marginTop: 6, fontSize: 16, fontWeight: '700', color: '#1F3D2B' },
  bannerOfferBig: { fontSize: 22, fontWeight: '900', color: GREEN },
  bannerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: GREEN,
  },
  bannerButtonText: { marginRight: 6, color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  bannerEmoji: { fontSize: 54, marginLeft: 6 },
  bannerImage: { width: 110, height: 110, borderRadius: 14, marginLeft: 6 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { fontSize: 15, color: '#5B6B60', textAlign: 'center', marginBottom: 14 },
  retryButton: { backgroundColor: GREEN, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 12 },
  retryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  productPic: { width: '100%', height: '100%' },

  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
  dot: { width: 7, height: 7, borderRadius: 4, marginHorizontal: 3, backgroundColor: '#CFE0D3' },
  dotActive: { width: 20, backgroundColor: GREEN },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    paddingHorizontal: SIDE,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#1F3D2B' },
  viewAll: { fontSize: 14, fontWeight: '700', color: GREEN },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 14,
    paddingHorizontal: SIDE,
  },
  categoryCard: { borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  categoryImage: { width: '100%', height: '100%' },
  categoryEmoji: { fontSize: 46 },
  categoryLabel: { marginTop: 6, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#1F3D2B' },

  productList: { marginTop: 14 },
  productListContent: { paddingHorizontal: SIDE },
  productCard: {
    width: 138,
    marginRight: 12,
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EBE5',
  },
  offBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: GREEN,
  },
  offBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  productImage: {
    height: 92,
    borderRadius: 12,
    backgroundColor: '#F1F8EE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productEmoji: { fontSize: 50 },
  productName: { marginTop: 8, fontSize: 14, fontWeight: '700', color: '#1F3D2B' },
  productUnit: { marginTop: 1, fontSize: 12, color: '#7E8F84' },
  productBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  productPrice: { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  productMrp: { fontSize: 11, color: '#9AA8A0', textDecorationLine: 'line-through' },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  body: { flex: 1 },
  placeholder: { flex: 1, alignItems: 'center', paddingTop: TOP_PADDING + 40, paddingHorizontal: 24 },
  placeholderTitle: { fontSize: 26, fontWeight: '800', color: '#1F3D2B', marginBottom: 12 },
  placeholderText: { marginTop: 4, fontSize: 16, color: '#555555' },
  profileName: { fontSize: 20, fontWeight: '700', color: '#1A1A1A' },
  logout: {
    marginTop: 28,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GREEN,
  },
  logoutText: { color: GREEN, fontSize: 16, fontWeight: '700' },

  cartScreen: { flex: 1, paddingTop: TOP_PADDING },
  cartTitle: { fontSize: 26, fontWeight: '800', color: '#1F3D2B', paddingHorizontal: 16, marginBottom: 14 },
  cartEmpty: { marginTop: 40, textAlign: 'center', fontSize: 16, color: '#7E8F84' },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderRadius: 14,
    backgroundColor: '#F4F9F2',
  },
  cartEmoji: { fontSize: 34, marginRight: 12 },
  cartImage: { width: 44, height: 44, borderRadius: 10, marginRight: 12 },
  cartName: { fontSize: 16, fontWeight: '700', color: '#1F3D2B' },
  cartUnit: { marginTop: 2, fontSize: 13, color: '#7E8F84' },
  qtyButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', lineHeight: 22 },
  qtyValue: { marginHorizontal: 10, fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  cartFooter: { padding: 16, borderTopWidth: 1, borderTopColor: '#E6EEE8' },
  cartTotal: { fontSize: 20, fontWeight: '800', color: '#1F3D2B' },
});
