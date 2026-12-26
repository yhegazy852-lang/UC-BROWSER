import React, { useMemo, useState } from 'react';
import { FlatList, I18nManager, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BRANDS, buildUA, Device, DEVICES, IDENTITIES, identityLabel } from '../lib/devices';
import { useStore } from '../lib/store';
import { Chip, Empty } from '../components/ui';
import { ORANGE, RIGHT, ROW } from '../lib/theme';

export default function DevicesScreen() {
  const { c, settings, update, ua } = useStore();
  const [brand, setBrand] = useState('الكل');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');
  const [draft, setDraft] = useState(settings.customUA);
  const custom = settings.useCustom && !!settings.customUA;

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEVICES.filter(
      (d) => (brand === 'الكل' || d.brand === brand) && `${d.brand} ${d.name} ${d.model}`.toLowerCase().includes(q),
    );
  }, [brand, query]);

  const copy = async (key: string, value: string) => {
    try {
      await Clipboard.setStringAsync(value);
      setCopied(key);
    } catch {
      setCopied(`fail-${key}`);
    }
    setTimeout(() => setCopied(''), 1500);
  };
  const copyLabel = (key: string) => (copied === key ? 'تم النسخ ✓' : copied === `fail-${key}` ? 'تعذّر النسخ' : 'نسخ');

  const select = (d: Device) => update({ deviceId: d.id, useCustom: false, desktop: false });

  const header = (
    <View>
      <View style={styles.current}>
        <Text style={styles.currentTitle}>المستخدم الآن</Text>
        <Text selectable style={styles.currentUA}>{ua}</Text>
        <Pressable onPress={() => copy('current', ua)} style={styles.copyWhite}>
          <Text style={{ color: ORANGE, fontWeight: '700' }}>{copyLabel('current')}</Text>
        </Pressable>
      </View>

      <Text style={[styles.label, { color: c.text }]}>هوية المتصفح</Text>
      <View style={styles.wrap}>
        {IDENTITIES.map((i) => (
          <Chip key={i.id} label={i.label} on={settings.identity === i.id} onPress={() => update({ identity: i.id, useCustom: false, desktop: false })} />
        ))}
      </View>
      <Text style={[styles.hint, { color: c.sub }]}>
        {'\u200Fإذا لم تكن الهوية متاحة على الجهاز المختار يُستخدم البديل المناسب تلقائيًا.\n\u200Fالهوية المختصرة لا تذكر طراز الجهاز.'}
      </Text>

      <View style={[styles.search, { backgroundColor: c.card, borderColor: c.border }]}>
        <Ionicons name="search" size={18} color={c.sub} />
        <TextInput
          style={[styles.searchInput, { color: c.text }]}
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث عن جهاز أو طراز"
          placeholderTextColor={c.sub}
          returnKeyType="search"
          autoCorrect={false}
        />
      </View>
      <FlatList
        horizontal
        inverted={!I18nManager.isRTL}
        data={['الكل', ...BRANDS]}
        keyExtractor={(b) => b}
        showsHorizontalScrollIndicator={false}
        style={styles.brands}
        ItemSeparatorComponent={() => <View style={{ width: 8 }} />}
        renderItem={({ item }) => <Chip label={item} on={brand === item} onPress={() => setBrand(item)} />}
      />
      <Text style={[styles.label, { color: c.text }]}>الأجهزة ({data.length})</Text>
    </View>
  );

  const footer = (
    <View style={[styles.item, { backgroundColor: c.card, borderColor: custom && !settings.desktop ? ORANGE : c.border, marginTop: 8 }]}>
      <Text style={{ color: c.text, fontWeight: '700', textAlign: RIGHT }}>User Agent مخصص</Text>
      <TextInput
        style={[styles.custom, { color: c.text, backgroundColor: c.bg }]}
        value={draft}
        onChangeText={setDraft}
        placeholder="Mozilla/5.0 (...)"
        placeholderTextColor={c.sub}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Pressable
        disabled={!draft.trim()}
        style={[styles.apply, !draft.trim() && { opacity: 0.4 }]}
        onPress={() => update({ customUA: draft.replace(/[\r\n]+/g, ' ').trim(), useCustom: true, desktop: false })}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>{custom && settings.customUA === draft.trim() ? 'مُطبَّق ✓' : 'تطبيق'}</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: c.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <FlatList
          data={data}
          keyExtractor={(d) => d.id}
          contentContainerStyle={{ padding: 16 }}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={header}
          ListFooterComponent={footer}
          ListEmptyComponent={<Empty icon="phone-portrait-outline" text="لا يوجد جهاز مطابق" />}
          renderItem={({ item }) => {
            const on = !custom && !settings.desktop && settings.deviceId === item.id;
            const value = buildUA(item, settings.identity);
            return (
              <Pressable onPress={() => select(item)} style={[styles.item, { backgroundColor: c.card, borderColor: on ? ORANGE : c.border }]}>
                <View style={{ flexDirection: ROW, alignItems: 'center', gap: 10 }}>
                  <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? ORANGE : c.sub} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontWeight: '700', textAlign: RIGHT }}>{item.name}</Text>
                    <Text style={{ color: c.sub, fontSize: 12, textAlign: RIGHT }}>
                      {item.brand} • {identityLabel(item, settings.identity)}
                    </Text>
                  </View>
                  <Pressable hitSlop={8} onPress={() => copy(item.id, value)}>
                    <Text style={{ color: ORANGE, fontWeight: '700', fontSize: 12 }}>{copyLabel(item.id)}</Text>
                  </Pressable>
                </View>
                <Text numberOfLines={on ? undefined : 2} style={[styles.ua, { color: c.sub }]}>{value}</Text>
              </Pressable>
            );
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  current: { backgroundColor: ORANGE, borderRadius: 18, padding: 16, marginBottom: 18 },
  currentTitle: { color: '#fff', fontWeight: '800', textAlign: RIGHT, marginBottom: 6 },
  currentUA: { color: '#fff', fontSize: 12, writingDirection: 'ltr', textAlign: 'left' },
  copyWhite: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 7, alignSelf: 'center', marginTop: 12 },
  label: { fontSize: 16, fontWeight: '700', textAlign: RIGHT, marginBottom: 10 },
  wrap: { flexDirection: ROW, flexWrap: 'wrap', gap: 8 },
  hint: { fontSize: 12, textAlign: RIGHT, writingDirection: 'rtl', marginTop: 8, marginBottom: 16 },
  search: { flexDirection: ROW, alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, height: 46 },
  searchInput: { flex: 1, minWidth: 0, textAlign: RIGHT, height: 44 },
  brands: { marginVertical: 14 },
  item: { borderWidth: 1.5, borderRadius: 16, padding: 14, marginBottom: 10 },
  ua: { fontSize: 11, marginTop: 8, writingDirection: 'ltr', textAlign: 'left' },
  custom: { minHeight: 80, borderRadius: 12, padding: 12, marginVertical: 10, textAlign: 'left', writingDirection: 'ltr', textAlignVertical: 'top' },
  apply: { backgroundColor: ORANGE, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
});
