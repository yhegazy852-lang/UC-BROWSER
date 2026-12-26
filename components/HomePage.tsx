import React from 'react';
import { Pressable, RefreshControl, FlatList, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../lib/store';
import { ORANGE, RIGHT, ROW } from '../lib/theme';
import { identityLabel } from '../lib/devices';
import { IconName, Row } from './ui';

const SITES: { name: string; url: string; icon: IconName; color: string }[] = [
  { name: 'Google', url: 'https://www.google.com', icon: 'logo-google', color: '#4285F4' },
  { name: 'YouTube', url: 'https://m.youtube.com', icon: 'logo-youtube', color: '#FF0033' },
  { name: 'Facebook', url: 'https://m.facebook.com', icon: 'logo-facebook', color: '#1877F2' },
  { name: 'X', url: 'https://x.com', icon: 'logo-twitter', color: '#111111' },
  { name: 'ويكيبيديا', url: 'https://ar.m.wikipedia.org', icon: 'book', color: '#555B66' },
  { name: 'أمازون', url: 'https://www.amazon.com', icon: 'logo-amazon', color: '#C77700' },
  { name: 'الأخبار', url: 'https://www.aljazeera.net', icon: 'newspaper', color: '#0E9F6E' },
  { name: 'فحص UA', url: 'https://httpbin.org/user-agent', icon: 'finger-print', color: '#7C3AED' },
];

export default function HomePage({ open, search, pickDevice }: { open: (url: string) => void; search: () => void; pickDevice: () => void }) {
  const { c, device, settings, history, active, ua } = useStore();
  const [refreshing, setRefreshing] = React.useState(false);
  const custom = settings.useCustom && !!settings.customUA;
  const title = settings.desktop ? 'وضع سطح المكتب' : custom ? 'User Agent مخصص' : `${device.brand} ${device.name}`;

  return (
    <FlatList
      style={{ backgroundColor: c.bg }}
      data={active.incognito ? [] : history.slice(0, 5)}
      keyExtractor={(p) => p.url}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={ORANGE}
          onRefresh={() => {
            setRefreshing(true);
            setTimeout(() => setRefreshing(false), 500);
          }}
        />
      }
      ListHeaderComponent={
        <View>
          <View style={styles.hero}>
            <Ionicons name={active.incognito ? 'glasses' : 'planet'} size={44} color="#fff" />
            <Text style={styles.brand}>{active.incognito ? 'التصفح الخفي' : 'UA Browser'}</Text>
            <Pressable style={styles.search} onPress={search}>
              <Ionicons name="search" size={20} color={ORANGE} />
              <Text style={styles.searchText}>ابحث أو اكتب عنوان موقع</Text>
            </Pressable>
          </View>

          <Pressable onPress={pickDevice} style={[styles.card, { backgroundColor: c.card }]}>
            <View style={{ flexDirection: ROW, alignItems: 'center', gap: 10 }}>
              <Ionicons name={settings.desktop ? 'desktop-outline' : 'phone-portrait-outline'} size={24} color={ORANGE} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontWeight: '700', textAlign: RIGHT }}>{title}</Text>
                <Text style={{ color: c.sub, fontSize: 12, textAlign: RIGHT }}>
                  {settings.desktop || custom ? 'اضغط للتغيير' : `يظهر للمواقع كـ ${identityLabel(device, settings.identity)}`}
                </Text>
              </View>
              <Text style={{ color: ORANGE, fontWeight: '700' }}>تغيير</Text>
            </View>
            <Text numberOfLines={2} style={[styles.ua, { color: c.sub, backgroundColor: c.bg }]}>{ua}</Text>
          </Pressable>

          <View style={[styles.grid, { backgroundColor: c.card }]}>
            {SITES.map((s) => (
              <Pressable key={s.name} style={styles.site} onPress={() => open(s.url)}>
                <View style={[styles.siteIcon, { backgroundColor: s.color }]}>
                  <Ionicons name={s.icon} size={24} color="#fff" />
                </View>
                <Text style={{ color: c.text, fontSize: 12 }}>{s.name}</Text>
              </Pressable>
            ))}
          </View>

          {!active.incognito && history.length > 0 && (
            <Text style={{ color: c.text, fontWeight: '700', fontSize: 16, marginBottom: 10, textAlign: RIGHT }}>زرتها مؤخرًا</Text>
          )}
        </View>
      }
      renderItem={({ item }) => <Row icon="time-outline" title={item.title} sub={item.url} onPress={() => open(item.url)} />}
    />
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: ORANGE, borderRadius: 24, padding: 20, alignItems: 'center', marginBottom: 14 },
  brand: { color: '#fff', fontSize: 24, fontWeight: '800', marginVertical: 8 },
  search: { flexDirection: ROW, alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 26, paddingHorizontal: 18, height: 50, alignSelf: 'stretch' },
  searchText: { flex: 1, color: '#737885', textAlign: RIGHT },
  card: { borderRadius: 18, padding: 14, marginBottom: 14 },
  ua: { fontSize: 11, marginTop: 10, padding: 10, borderRadius: 10, writingDirection: 'ltr', textAlign: 'center' },
  grid: { flexDirection: ROW, flexWrap: 'wrap', borderRadius: 18, paddingVertical: 8, marginBottom: 18 },
  site: { width: '25%', alignItems: 'center', paddingVertical: 10, gap: 6 },
  siteIcon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
