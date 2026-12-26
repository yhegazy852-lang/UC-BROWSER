import React, { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore } from '../lib/store';
import { Chip, Empty, Row } from '../components/ui';
import { ORANGE, ROW } from '../lib/theme';
import type { Routes } from '../App';

export default function LibraryScreen({ navigation, route }: NativeStackScreenProps<Routes, 'Library'>) {
  const s = useStore();
  const { c } = s;
  const [tab, setTab] = useState(route.params.tab);
  const [refreshing, setRefreshing] = useState(false);
  const saved = tab === 'bookmarks';
  const data = saved ? s.bookmarks : s.history;

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={styles.tabs}>
        <Chip label="المفضلة" on={saved} onPress={() => setTab('bookmarks')} />
        <Chip label="السجل" on={!saved} onPress={() => setTab('history')} />
        <View style={{ flex: 1 }} />
        {!saved && data.length > 0 && (
          <Pressable onPress={s.clearHistory} hitSlop={10}>
            <Text style={{ color: ORANGE, fontWeight: '700' }}>مسح الكل</Text>
          </Pressable>
        )}
      </View>
      <FlatList
        data={data}
        keyExtractor={(p) => p.url}
        contentContainerStyle={{ padding: 16 }}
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
        ListEmptyComponent={
          <Empty icon={saved ? 'star-outline' : 'time-outline'} text={saved ? 'لا توجد صفحات محفوظة. احفظ صفحة من القائمة.' : 'السجل فارغ'} />
        }
        renderItem={({ item }) => (
          <Row
            icon={saved ? 'star' : 'globe-outline'}
            title={item.title}
            sub={item.url}
            onPress={() => {
              s.navigate(s.active.id, item.url);
              navigation.goBack();
            }}
            right={
              <Pressable accessibilityLabel="حذف" hitSlop={10} onPress={() => (saved ? s.toggleBookmark(item.url, item.title) : s.removeHistory(item.url))}>
                <Ionicons name="trash-outline" size={19} color={c.sub} />
              </Pressable>
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: ROW, alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 14 },
});
