import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore } from '../lib/store';
import { ORANGE, RIGHT, ROW } from '../lib/theme';
import type { Routes } from '../App';

export default function TabsScreen({ navigation }: NativeStackScreenProps<Routes, 'Tabs'>) {
  const { c, tabs, active, selectTab, closeTab, addTab } = useStore();
  const add = (incognito: boolean) => {
    addTab(incognito);
    navigation.goBack();
  };
  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={tabs}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              selectTab(item.id);
              navigation.goBack();
            }}
            style={[styles.card, { backgroundColor: c.card, borderColor: item.id === active.id ? ORANGE : c.border }]}
          >
            <Ionicons name={item.incognito ? 'glasses' : item.url ? 'globe-outline' : 'home-outline'} size={26} color={ORANGE} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ color: c.text, fontWeight: '700', textAlign: RIGHT }}>
                {item.title || item.url || (item.incognito ? 'تبويب خفي' : 'الصفحة الرئيسية')}
              </Text>
              {!!item.url && <Text numberOfLines={1} style={{ color: c.sub, fontSize: 12, textAlign: RIGHT }}>{item.url}</Text>}
            </View>
            <Pressable accessibilityLabel="إغلاق التبويب" hitSlop={12} onPress={() => closeTab(item.id)}>
              <Ionicons name="close" size={22} color={c.sub} />
            </Pressable>
          </Pressable>
        )}
      />
      <View style={styles.bottom}>
        <Pressable style={[styles.btn, { backgroundColor: ORANGE }]} onPress={() => add(false)}>
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={{ color: '#fff', fontWeight: '700' }}>تبويب جديد</Text>
        </Pressable>
        <Pressable style={[styles.btn, { backgroundColor: c.card }]} onPress={() => add(true)}>
          <Ionicons name="glasses-outline" size={20} color={c.text} />
          <Text style={{ color: c.text, fontWeight: '700' }}>خفي</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: ROW, alignItems: 'center', gap: 12, borderWidth: 2, borderRadius: 18, padding: 18, marginBottom: 12 },
  bottom: { flexDirection: ROW, gap: 10, padding: 16 },
  btn: { flex: 1, flexDirection: ROW, gap: 6, alignItems: 'center', justifyContent: 'center', height: 50, borderRadius: 25 },
});
