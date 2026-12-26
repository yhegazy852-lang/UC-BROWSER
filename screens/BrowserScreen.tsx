import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Modal, Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { SlideInDown } from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import WebFrame from '../components/WebFrame';
import type { WebFrameHandle } from '../components/types';
import HomePage from '../components/HomePage';
import { IconName } from '../components/ui';
import { toUrl, useStore } from '../lib/store';
import { ORANGE, ROW } from '../lib/theme';
import type { Routes } from '../App';

export default function BrowserScreen({ navigation }: NativeStackScreenProps<Routes, 'Browser'>) {
  const s = useStore();
  const { c, active, tabs, settings, ua } = s;
  const frames = useRef<Record<string, WebFrameHandle | null>>({});
  const input = useRef<TextInput>(null);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const [progress, setProgress] = useState(1);
  const [menu, setMenu] = useState(false);
  // Tabs are only loaded once opened, then stay alive
  const [opened, setOpened] = useState<string[]>([]);

  useEffect(() => {
    setOpened((o) => (o.includes(active.id) ? o : [...o, active.id]));
    setProgress(1);
  }, [active.id]);

  const open = (url: string) => s.navigate(active.id, url);
  const submit = () => {
    const url = toUrl(text, settings.engine);
    if (url) open(url);
  };
  const goHome = () => s.patch(active.id, { url: '', title: '', lastUrl: active.url || active.lastUrl });
  const back = () => {
    if (!active.url) return false;
    if (!frames.current[active.id]?.back()) goHome();
    return true;
  };
  const forward = () => {
    if (active.url) frames.current[active.id]?.forward();
    else if (active.lastUrl) open(active.lastUrl);
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => (navigation.isFocused() ? back() : false));
    return () => sub.remove();
  });

  const bookmarked = s.bookmarks.some((b) => b.url === active.url);
  const run = (fn: () => void) => () => {
    setMenu(false);
    fn();
  };

  const items: { icon: IconName; label: string; on?: boolean; off?: boolean; press: () => void }[] = [
    { icon: 'phone-portrait-outline', label: 'User Agent', press: run(() => navigation.navigate('Devices')) },
    { icon: 'star-outline', label: 'المفضلة', press: run(() => navigation.navigate('Library', { tab: 'bookmarks' })) },
    { icon: 'time-outline', label: 'السجل', press: run(() => navigation.navigate('Library', { tab: 'history' })) },
    { icon: bookmarked ? 'bookmark' : 'bookmark-outline', label: bookmarked ? 'محفوظة' : 'حفظ الصفحة', on: bookmarked, off: !active.url, press: run(() => s.toggleBookmark(active.url, active.title)) },
    { icon: 'moon-outline', label: 'الوضع الليلي', on: settings.night, press: run(() => s.update({ night: !settings.night })) },
    { icon: 'image-outline', label: 'إخفاء الصور', on: settings.noImages, press: run(() => s.update({ noImages: !settings.noImages })) },
    { icon: 'desktop-outline', label: 'سطح المكتب', on: settings.desktop, press: run(() => s.update({ desktop: !settings.desktop })) },
    { icon: 'glasses-outline', label: 'تبويب خفي', press: run(() => s.addTab(true)) },
    { icon: 'share-social-outline', label: 'مشاركة', off: !active.url, press: run(() => { Share.share({ message: active.url }).catch(() => {}); }) },
    { icon: 'settings-outline', label: 'الإعدادات', press: run(() => navigation.navigate('Settings')) },
  ];

  const tool = (icon: IconName, label: string, press: () => void, disabled = false) => (
    <Pressable accessibilityLabel={label} style={styles.tool} onPress={press} disabled={disabled}>
      <Ionicons name={icon} size={25} color={disabled ? c.border : c.text} />
    </Pressable>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.card }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.top, { borderColor: c.border }]}>
          <View style={[styles.bar, { backgroundColor: c.bg, borderColor: editing ? ORANGE : c.bg }]}>
            <Ionicons name={active.incognito ? 'glasses' : active.url.startsWith('https') ? 'lock-closed' : 'search'} size={17} color={c.sub} />
            <TextInput
              ref={input}
              style={[styles.input, { color: c.text }]}
              value={editing ? text : active.title || active.url}
              onChangeText={setText}
              onFocus={() => {
                setText(active.url);
                setEditing(true);
              }}
              onBlur={() => setEditing(false)}
              onSubmitEditing={submit}
              placeholder="ابحث أو اكتب عنوانًا"
              placeholderTextColor={c.sub}
              keyboardType={Platform.OS === 'ios' ? 'web-search' : 'default'}
              returnKeyType="go"
              autoCapitalize="none"
              autoCorrect={false}
              selectTextOnFocus
            />
            {!!active.url && !editing && (
              <Pressable accessibilityLabel="تحديث" hitSlop={10} onPress={() => frames.current[active.id]?.reload()}>
                <Ionicons name="refresh" size={19} color={c.sub} />
              </Pressable>
            )}
          </View>
          <Pressable accessibilityLabel="اختيار الجهاز" style={[styles.uaBtn, { backgroundColor: c.soft }]} onPress={() => navigation.navigate('Devices')}>
            <Text style={{ color: ORANGE, fontWeight: '800', fontSize: 13 }}>UA</Text>
          </Pressable>
        </View>
        <View style={{ height: 2 }}>
          {!!active.url && progress < 1 && <View style={{ height: 2, width: `${progress * 100}%`, backgroundColor: ORANGE }} />}
        </View>

        <View style={{ flex: 1, backgroundColor: c.bg }}>
          {tabs
            .filter((t) => t.url && (t.id === active.id || opened.includes(t.id)))
            .map((t) => (
              // A new User-Agent recreates the page so it is requested again with it
              <View key={`${t.id}-${ua}`} style={[StyleSheet.absoluteFill, t.id !== active.id && { display: 'none' }]}>
                <WebFrame
                  ref={(r) => {
                    frames.current[t.id] = r;
                  }}
                  url={t.url}
                  nonce={t.nonce}
                  ua={ua}
                  incognito={t.incognito}
                  night={settings.night}
                  noImages={settings.noImages}
                  adBlock={settings.adBlock}
                  desktop={settings.desktop}
                  onProgress={(p) => t.id === active.id && setProgress(p)}
                  onPage={(url, title, done) => {
                    // Keep the tab in sync without triggering a new navigation
                    s.patch(t.id, { url, title });
                    if (done && !t.incognito) s.visit(url, title);
                  }}
                />
              </View>
            ))}
          {!active.url && <HomePage open={open} search={() => input.current?.focus()} pickDevice={() => navigation.navigate('Devices')} />}
        </View>

        <View style={[styles.toolbar, { borderColor: c.border }]}>
          {tool('chevron-back', 'رجوع', back, !active.url)}
          {tool('chevron-forward', 'تقدم', forward, !active.url && !active.lastUrl)}
          {tool('menu', 'القائمة', () => setMenu(true))}
          <Pressable accessibilityLabel="التبويبات" style={styles.tool} onPress={() => navigation.navigate('Tabs')}>
            <View style={[styles.count, { borderColor: c.text }]}>
              <Text style={{ color: c.text, fontSize: 12, fontWeight: '800' }}>{tabs.length}</Text>
            </View>
          </Pressable>
          {tool('home-outline', 'الرئيسية', goHome)}
        </View>
      </KeyboardAvoidingView>

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMenu(false)}>
          <Animated.View entering={SlideInDown.duration(220)}>
            <Pressable style={[styles.sheet, { backgroundColor: c.card }]}>
              <View style={[styles.handle, { backgroundColor: c.border }]} />
              <View style={styles.menuGrid}>
                {items.map((i) => (
                  <Pressable key={i.label} style={[styles.menuItem, i.off && { opacity: 0.35 }]} disabled={i.off} onPress={i.press}>
                    <View style={[styles.menuIcon, { backgroundColor: i.on ? ORANGE : c.bg }]}>
                      <Ionicons name={i.icon} size={23} color={i.on ? '#fff' : c.text} />
                    </View>
                    <Text style={{ color: c.text, fontSize: 11, textAlign: 'center' }}>{i.label}</Text>
                  </Pressable>
                ))}
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: ROW, alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  bar: { flex: 1, flexDirection: ROW, alignItems: 'center', gap: 8, borderRadius: 22, paddingHorizontal: 14, height: 44, borderWidth: 1.5 },
  input: { flex: 1, minWidth: 0, fontSize: 15, textAlign: 'center', height: 40 },
  uaBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  toolbar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, height: 54 },
  tool: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  count: { width: 23, height: 23, borderWidth: 2, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 8, paddingTop: 10, paddingBottom: 28 },
  handle: { width: 42, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 10 },
  menuGrid: { flexDirection: ROW, flexWrap: 'wrap' },
  menuItem: { width: '20%', alignItems: 'center', gap: 6, paddingVertical: 10 },
  menuIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
