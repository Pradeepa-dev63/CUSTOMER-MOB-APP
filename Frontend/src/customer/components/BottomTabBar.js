import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const GREEN = '#1F8F3A';

export const TABS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'categories', label: 'Categories', icon: 'grid' },
  { key: 'cart', label: 'Cart', icon: 'cart' },
  { key: 'orders', label: 'Orders', icon: 'receipt' },
  { key: 'profile', label: 'Profile', icon: 'person' },
];

export default function BottomTabBar({ active, onChange, cartCount = 0 }) {
  return (
    <View style={styles.bar}>
      {TABS.map(tab => {
        const on = tab.key === active;
        return (
          <Pressable key={tab.key} style={styles.tab} onPress={() => onChange(tab.key)}>
            <View>
              <Ionicons
                name={on ? tab.icon : `${tab.icon}-outline`}
                size={24}
                color={on ? GREEN : '#7A8A80'}
              />
              {tab.key === 'cart' && cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, on && styles.labelOn]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E6EEE8',
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 26 : 14,
    // soft shadow above the bar
    elevation: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 6,
    marginBottom: 10,
    fontSize: 11,
    color: '#7A8A80',
    fontWeight: '500',
  },
  labelOn: {
    color: GREEN,
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    right: -11,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 3,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    backgroundColor: '#E53935',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
