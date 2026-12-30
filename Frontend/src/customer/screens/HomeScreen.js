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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import BottomTabBar, { TABS } from '../components/BottomTabBar';
import AnimatedHeart from '../components/AnimatedHeart';
import Picture from '../components/Picture';
import { fetchHome, imageUrl } from '../services/catalog';
import CategoriesScreen from './CategoriesScreen';
import CategoryProductsScreen from './CategoryProductsScreen';
import ProductDetailScreen from './ProductDetailScreen';

const GREEN = '#1F8F3A';
const LOGO = require('../../All_img/logo_1.png');
const TOP_PADDING = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) + 8 : 54;
const SIDE = 16;
const WISHLIST_KEY = 'nearshop-wishlist-v1';

// Banner look (matches the reference image)
const BANNER_HEIGHT = 175;
const BANNER_CREAM = '#FBF6E9';
const BANNER_DARK_GREEN = '#0B4D2A';

// The four promises shown at the bottom of Home (same as the website)
const PROMISES = [
  { icon: 'leaf-outline', title: 'Freshness Guaranteed', text: 'Farm to your doorstep' },
  { icon: 'bicycle-outline', title: 'Fast, Reliable Delivery', text: 'On time, every time' },
  { icon: 'shield-checkmark-outline', title: 'Safe & Secure Payments', text: 'Checkout with confidence' },
  { icon: 'heart-outline', title: 'Support Local Farmers', text: 'A healthier community' },
];

// "30%" -> "UP TO 30% OFF"   |   "30% off" -> "UP TO 30% OFF"
function offerText(off) {
  if (!off) return '';
  const text = String(off).trim().toUpperCase();
  return text.includes('OFF') ? `UP TO ${text}` : `UP TO ${text} OFF`;
}

// ===========================================================================
// HOME TAB: header, search, banners, categories, popular products
// ===========================================================================
function HomeContent({
  userName = '',
  onProfilePress,
  favorites = [],
  onToggleFavorite,
  onAddToCart,
  onViewAllCategories,
  onSelectCategory,
  onOpenProduct,
}) {
  const { width } = useWindowDimensions();
  const bannerWidth = width - SIDE * 2;
  const categoryWidth = (width - SIDE * 2 - 12 * 2) / 3;
  const productWidth = (width - SIDE * 2 - 12) / 2;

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

  // Arrow buttons on the banner (previous / next)
  function goToBanner(target) {
    if (banners.length < 2) return;
    const next = (target + banners.length) % banners.length;
    indexRef.current = next;
    setBannerIndex(next);
    bannerRef.current?.scrollToIndex({ index: next, animated: true });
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
          {/* Customer name: tap it to open the Profile tab */}
          <Pressable
            hitSlop={8}
            style={homeStyles.nameChip}
            onPress={onProfilePress}
          >
            <Ionicons
              name="person-circle-outline"
              style={homeStyles.profileIcon}
            />
            <Text style={homeStyles.nameText} numberOfLines={1}>
              {userName || 'Profile'}
            </Text>
          </Pressable>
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
        <View style={homeStyles.bannerList}>
          <FlatList
            ref={bannerRef}
            data={banners}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={item => item.id}
            onMomentumScrollEnd={handleBannerScrollEnd}
            getItemLayout={(_, index) => ({ length: bannerWidth, offset: bannerWidth * index, index })}
            renderItem={({ item }) => (
              <View style={[homeStyles.banner, { width: bannerWidth }]}>
                {/* 1. Background colour (shown when there is no picture) */}
                <LinearGradient
                  colors={item.colors?.length === 2 ? item.colors : [BANNER_CREAM, '#F3EAD0']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />

                {/* 2. The uploaded photo fills the whole banner */}
                <Picture
                  path={item.image}
                  emoji={item.emoji}
                  resizeMode="cover"
                  imageStyle={homeStyles.bannerImage}
                  emojiStyle={homeStyles.bannerEmoji}
                />

                {/* 3. Soft cream fade on the left so the text is easy to read */}
                {item.image ? (
                  <LinearGradient
                    pointerEvents="none"
                    colors={[
                      'rgba(251,246,233,0.97)',
                      'rgba(251,246,233,0.85)',
                      'rgba(251,246,233,0)',
                    ]}
                    locations={[0, 0.45, 0.85]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}

                {/* 4. Text */}
                <View style={homeStyles.bannerText}>
                  {item.kicker ? (
                    <View style={homeStyles.kickerPill}>
                      <Text style={homeStyles.bannerKicker}>{String(item.kicker).toUpperCase()}</Text>
                    </View>
                  ) : null}

                  {item.off ? (
                    <Text style={homeStyles.bannerOffer}>{offerText(item.off)}</Text>
                  ) : null}

                  {item.title ? (
                    <Text style={homeStyles.bannerTitle} numberOfLines={2}>{item.title}</Text>
                  ) : null}
                </View>
              </View>
            )}
          />

          {banners.length > 1 ? (
            <>
              <Pressable
                hitSlop={6}
                style={[homeStyles.arrow, homeStyles.arrowLeft]}
                onPress={() => goToBanner(indexRef.current - 1)}
              >
                <Ionicons name="chevron-back" size={18} color="#1F3D2B" />
              </Pressable>
              <Pressable
                hitSlop={6}
                style={[homeStyles.arrow, homeStyles.arrowRight]}
                onPress={() => goToBanner(indexRef.current + 1)}
              >
                <Ionicons name="chevron-forward" size={18} color="#1F3D2B" />
              </Pressable>

              {/* Dots sit on the bottom of the banner */}
              <View pointerEvents="none" style={homeStyles.dots}>
                {banners.map((banner, index) => (
                  <View
                    key={banner.id}
                    style={[homeStyles.dot, index === bannerIndex && homeStyles.dotActive]}
                  />
                ))}
              </View>
            </>
          ) : null}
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

        <View style={homeStyles.productGrid}>
          {products.map(item => {
            const isFavorite = favorites.some(f => f.id === item.id);
            return (
              <Pressable
                key={item.id}
                style={[homeStyles.productCard, { width: productWidth }]}
                onPress={() => onOpenProduct(item)}
              >
                <View style={[homeStyles.productImage, { height: productWidth * 0.78 }]}>
                  {item.off > 0 ? (
                    <View style={homeStyles.offBadge}>
                      <Text style={homeStyles.offBadgeText}>{item.off}% OFF</Text>
                    </View>
                  ) : null}

                  <Pressable hitSlop={8} style={homeStyles.heart} onPress={() => onToggleFavorite(item)}>
                    <AnimatedHeart active={isFavorite} size={18} />
                  </Pressable>

                  <Picture
                    path={item.image}
                    emoji={item.emoji}
                    imageStyle={homeStyles.productPic}
                    emojiStyle={homeStyles.productEmoji}
                  />
                </View>

                <Text style={homeStyles.productName} numberOfLines={1}>{item.name}</Text>

                <View style={homeStyles.priceRow}>
                  <Text style={homeStyles.productPrice}>₹{item.price}</Text>
                  {item.off > 0 ? <Text style={homeStyles.productMrp}>₹{item.mrp}</Text> : null}
                  <Text style={homeStyles.productUnit} numberOfLines={1}>{item.unit}</Text>
                </View>

                <Pressable style={homeStyles.addButton} onPress={() => onAddToCart?.(item)}>
                  <Ionicons name="cart" size={18} color="#FFFFFF" />
                  <Text style={homeStyles.addButtonText}>Add to Cart</Text>
                </Pressable>
              </Pressable>
            );
          })}
        </View>

        {/* Promises */}
        <View style={homeStyles.promises}>
          {PROMISES.map(item => (
            <View key={item.title} style={homeStyles.promise}>
              <View style={homeStyles.promiseIcon}>
                <Ionicons name={item.icon} size={22} color={GREEN} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={homeStyles.promiseTitle}>{item.title}</Text>
                <Text style={homeStyles.promiseText}>{item.text}</Text>
              </View>
            </View>
          ))}
        </View>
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

// Products the customer marked with the heart
function WishlistView({ favorites, onOpenProduct, onToggleFavorite, onAddToCart }) {
  return (
    <View style={styles.cartScreen}>
      <Text style={styles.cartTitle}>Wishlist</Text>

      <FlatList
        data={favorites}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListEmptyComponent={
          <Text style={styles.cartEmpty}>Your wishlist is empty.{'\n'}Tap the heart on a product to save it here.</Text>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.cartRow} onPress={() => onOpenProduct(item)}>
            <Picture
              path={item.image}
              emoji={item.emoji}
              imageStyle={styles.wishImage}
              emojiStyle={styles.cartEmoji}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.cartName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.cartUnit}>
                ₹{item.price}
                {item.off > 0 ? `  (${item.off}% OFF)` : ''}
                {item.unit ? `  ·  ${item.unit}` : ''}
              </Text>
            </View>
            <Pressable hitSlop={8} style={styles.wishButton} onPress={() => onAddToCart(item)}>
              <Ionicons name="cart" size={18} color="#FFFFFF" />
            </Pressable>
            <Pressable hitSlop={8} style={styles.wishRemove} onPress={() => onToggleFavorite(item)}>
              <Ionicons name="heart" size={22} color="#E53935" />
            </Pressable>
          </Pressable>
        )}
      />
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
  const [favorites, setFavorites] = useState([]); // products marked with the heart
  const [wishlistReady, setWishlistReady] = useState(false);

  // Load the saved wishlist once, then save it every time it changes
  useEffect(() => {
    AsyncStorage.getItem(WISHLIST_KEY)
      .then(raw => {
        const list = raw ? JSON.parse(raw) : [];
        if (Array.isArray(list)) setFavorites(list);
      })
      .catch(() => { })
      .finally(() => setWishlistReady(true));
  }, []);

  useEffect(() => {
    if (wishlistReady) AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(favorites)).catch(() => { });
  }, [favorites, wishlistReady]);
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

  const isFavorite = id => favorites.some(f => f.id === id);

  function toggleFavorite(product) {
    setFavorites(list =>
      list.some(f => f.id === product.id) ? list.filter(f => f.id !== product.id) : [...list, product]
    );
  }

  // Log out also clears the saved wishlist of this phone
  function handleLogout() {
    AsyncStorage.removeItem(WISHLIST_KEY).catch(() => { });
    setFavorites([]);
    onLogout?.();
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
        userName={user?.name}
        onProfilePress={() => changeTab('profile')}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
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
  } else if (tab === 'wishlist') {
    content = (
      <WishlistView
        favorites={favorites}
        onOpenProduct={openProduct}
        onToggleFavorite={toggleFavorite}
        onAddToCart={addToCart}
      />
    );
  } else if (tab === 'profile') {
    content = (
      <Placeholder title="Profile">
        {user?.name ? <Text style={styles.profileName}>{user.name}</Text> : null}
        {user?.email ? <Text style={styles.placeholderText}>{user.email}</Text> : null}
        {user?.phone ? <Text style={styles.placeholderText}>{user.phone}</Text> : null}
        <Pressable style={styles.logout} onPress={handleLogout}>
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
                liked={isFavorite(top.product.id)}
                onToggleLike={() => toggleFavorite(top.product)}
              />
            )}
          </View>
        ) : null}
      </View>
      <BottomTabBar active={tab} onChange={changeTab} cartCount={cartCount} wishlistCount={favorites.length} />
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
  nameChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderTopRightRadius: 25,
    borderBottomLeftRadius: 25,
    backgroundColor: '#edf7ec',
    borderWidth: 1,
    borderColor: '#ccd9ca',
    elevation: 2,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#245C36',
  },
  profileIcon: {
    fontSize: 22,
    color: '#1F8F3A',
  },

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

  // ---- Banner (full photo, cream fade, dark green text) ----
  bannerList: {
    height: BANNER_HEIGHT,
    marginTop: 16,
    marginHorizontal: SIDE,
    borderRadius: 18,
    overflow: 'hidden',
  },
  dots: {
    position: 'absolute',
    bottom: 9,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',    zIndex: 3,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 3,
    backgroundColor: 'rgba(186, 202, 188, 0.92)',
  },
  dotActive: { width: 22, backgroundColor: BANNER_DARK_GREEN },


  banner: {
    height: BANNER_HEIGHT,
    justifyContent: 'center',
    backgroundColor: BANNER_CREAM,
    overflow: 'hidden',
  },
  // the uploaded picture fills the whole banner, behind the text
  bannerImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  bannerEmoji: { position: 'absolute', right: 26, fontSize: 80 },
  bannerText: {
    maxWidth: '74%',
    paddingLeft: 39,
    paddingRight: 8,
    paddingBottom: 20,
  },
  kickerPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: '#b8d5a9',
    borderRadius: 9 ,
  },
  bannerKicker: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
    color: '#1F5C34',
  },
  bannerOffer: {
    marginTop: 14,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '900',
    color: BANNER_DARK_GREEN,
  },
  bannerTitle: {
    marginTop: 11,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    color: '#14532D',
  },
  arrow: {
    position: 'absolute',
    top: BANNER_HEIGHT / 2 - 18,
    width: 30,
    height: 30,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    zIndex: 3,
  },
  arrowLeft: { left: 6 },
  arrowRight: { right: 5 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { fontSize: 10, color: '#5B6B60', textAlign: 'center', marginBottom: 14 },
  retryButton: { backgroundColor: GREEN, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 12 },
  retryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 10 },
  productPic: { width: '100%', height: '100%' },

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

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginTop: 14,
    paddingHorizontal: SIDE,
  },
  productCard: {
    padding: 8,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EBE5',
  },
  productImage: {
    borderRadius: 12,
    backgroundColor: '#F1F8EE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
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
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productEmoji: { fontSize: 50 },
  productName: { marginTop: 8, fontSize: 15, fontWeight: '700', color: '#1F3D2B' },
  priceRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 4 },
  productPrice: { fontSize: 17, fontWeight: '800', color: '#1A1A1A' },
  productMrp: { marginLeft: 6, fontSize: 12, color: '#9AA8A0', textDecorationLine: 'line-through' },
  productUnit: { marginLeft: 6, fontSize: 12, color: '#7E8F84', flexShrink: 1 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: GREEN,
  },
  addButtonText: { marginLeft: 6, color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  promises: {
    marginTop: 24,
    marginHorizontal: SIDE,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#EAF6E4',
    rowGap: 14,
  },
  promise: { flexDirection: 'row', alignItems: 'center' },
  promiseIcon: {
    width: 42,
    height: 42,
    marginRight: 12,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promiseTitle: { fontSize: 15, fontWeight: '800', color: '#1F3D2B' },
  promiseText: { marginTop: 1, fontSize: 13, color: '#5B6B60' },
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
  wishImage: { width: 54, height: 54, borderRadius: 10, marginRight: 12 },
  wishButton: {
    width: 36,
    height: 36,
    marginRight: 8,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wishRemove: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  cartTotal: { fontSize: 20, fontWeight: '800', color: '#1F3D2B' },
});