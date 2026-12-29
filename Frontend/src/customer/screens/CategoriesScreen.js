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
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Picture from '../components/Picture';
import { fetchCategories } from '../services/catalog';

const GREEN = '#1F8F3A';
const TOP_PADDING = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) + 8 : 54;
const SIDE = 16;
const GAP = 12;

// All categories in a 2-column grid, with a search box.
// onSelect(category) is optional: it runs when a category is tapped.
export default function CategoriesScreen({ onSelect }) {
  const { width } = useWindowDimensions();
  const cardWidth = (width - SIDE * 2 - GAP) / 2;

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      setCategories(await fetchCategories());
    } catch (e) {
      setError(e.message || 'Could not load categories');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const text = search.trim().toLowerCase();
  const visible = text ? categories.filter(c => c.name.toLowerCase().includes(text)) : categories;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <View style={styles.top}>
        <Text style={styles.title}>All Categories</Text>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={GREEN} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search categories..."
            placeholderTextColor="#7E8F84"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search ? (
            <Pressable hitSlop={8} onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#9AA8A0" />
            </Pressable>
          ) : null}
        </View>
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
          data={visible}
          numColumns={2}
          keyExtractor={item => item.id}
          columnWrapperStyle={{ gap: GAP }}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={GREEN} />}
          ListEmptyComponent={
            <Text style={[styles.message, { marginTop: 40 }]}>
              {text ? 'No category matches your search.' : 'No categories yet.'}
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.card, { width: cardWidth }, pressed && { opacity: 0.85 }]}
              onPress={() => onSelect?.(item)}
            >
              <View style={[styles.picture, { backgroundColor: item.bg || '#E8F6E3', height: cardWidth * 0.72 }]}>
                <Picture
                  path={item.image}
                  emoji={item.emoji}
                  imageStyle={styles.pictureImage}
                  emojiStyle={styles.pictureEmoji}
                />
              </View>
              <View style={styles.nameRow}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Ionicons name="chevron-forward" size={16} color="#1F3D2B" />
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
  top: { paddingTop: TOP_PADDING, paddingHorizontal: SIDE, paddingBottom: 10 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F3D2B', marginBottom: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#DCE6DF',
    backgroundColor: '#F6FAF4',
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: '#1A1A1A' },

  grid: { paddingHorizontal: SIDE, paddingTop: 6, paddingBottom: 28, rowGap: GAP },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EBE5',
  },
  picture: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  pictureImage: { width: '100%', height: '100%' },
  pictureEmoji: { fontSize: 52 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: '#EAF6E4',
  },
  name: { fontSize: 15, fontWeight: '800', color: '#1F3D2B', marginRight: 4, flexShrink: 1 },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { fontSize: 15, color: '#5B6B60', textAlign: 'center' },
  retry: { marginTop: 14, backgroundColor: GREEN, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 12 },
  retryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
