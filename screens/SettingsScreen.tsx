import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Engine, ENGINES, useStore } from '../lib/store';
import { Chip, IconName, Row } from '../components/ui';
import { ORANGE, RIGHT, ROW } from '../lib/theme';

export default function SettingsScreen() {
  const { c, settings, update, clearHistory, history } = useStore();
  const toggle = (key: 'night' | 'noImages' | 'adBlock' | 'desktop', icon: IconName, title: string, sub: string) => (
    <Row
      icon={icon}
      title={title}
      sub={sub}
      right={<Switch thumbColor="#fff" {...{ activeThumbColor: '#fff' }} value={settings[key]} onValueChange={(v) => update({ [key]: v })} trackColor={{ true: ORANGE, false: c.border }} />}
    />
  );
  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={[styles.label, { color: c.text }]}>محرك البحث</Text>
        <View style={styles.engines}>
          {(Object.keys(ENGINES) as Engine[]).map((e) => (
            <Chip key={e} label={ENGINES[e].label} on={settings.engine === e} onPress={() => update({ engine: e })} />
          ))}
        </View>
        <Text style={[styles.label, { color: c.text }]}>التصفح</Text>
        {toggle('night', 'moon-outline', 'الوضع الليلي', 'واجهة داكنة وتعتيم الصفحات')}
        {toggle('noImages', 'image-outline', 'إخفاء الصور', 'عرض أخف للقراءة (لا يضمن توفير البيانات)')}
        {toggle('adBlock', 'shield-checkmark-outline', 'إخفاء الإعلانات', 'يخفي حاويات الإعلانات الشائعة فقط')}
        {toggle('desktop', 'desktop-outline', 'وضع سطح المكتب', 'طلب نسخة الحاسوب من المواقع')}
        <Text style={[styles.label, { color: c.text, marginTop: 10 }]}>البيانات</Text>
        <Row icon="trash-outline" title="مسح سجل التصفح" sub={history.length ? `${history.length} صفحة` : 'السجل فارغ'} onPress={clearHistory} />
        <Text style={[styles.note, { color: c.sub }]}>
          سلاسل User Agent مولّدة من قوالب وليست ملتقطة من أجهزة حقيقية. بعض المواقع تتعرف على الجهاز بوسائل أخرى (مثل Client Hints) فلا يكفي تغيير UA.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '700', textAlign: RIGHT, marginBottom: 10 },
  engines: { flexDirection: ROW, gap: 8, marginBottom: 20 },
  note: { fontSize: 12, textAlign: RIGHT, marginTop: 8, lineHeight: 19 },
});
