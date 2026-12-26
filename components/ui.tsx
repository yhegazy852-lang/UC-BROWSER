import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../lib/store';
import { ORANGE, RIGHT, ROW } from '../lib/theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const { c } = useStore();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, { backgroundColor: on ? ORANGE : c.card, borderColor: on ? ORANGE : c.border }]}
    >
      <Text style={{ color: on ? '#fff' : c.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Empty({ icon, text }: { icon: IconName; text: string }) {
  const { c } = useStore();
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={52} color={c.sub} />
      <Text style={{ color: c.sub, marginTop: 12, textAlign: 'center' }}>{text}</Text>
    </View>
  );
}

export function Row(props: { icon: IconName; title: string; sub?: string; onPress?: () => void; right?: React.ReactNode }) {
  const { c } = useStore();
  return (
    <Pressable onPress={props.onPress} style={[styles.row, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={[styles.icon, { backgroundColor: c.soft }]}>
        <Ionicons name={props.icon} size={20} color={ORANGE} />
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ color: c.text, fontSize: 15, fontWeight: '600', textAlign: RIGHT }}>
          {props.title}
        </Text>
        {!!props.sub && (
          <Text numberOfLines={2} style={{ color: c.sub, fontSize: 12, marginTop: 2, textAlign: RIGHT }}>
            {props.sub}
          </Text>
        )}
      </View>
      {props.right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  empty: { alignItems: 'center', padding: 48 },
  row: { flexDirection: ROW, alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
