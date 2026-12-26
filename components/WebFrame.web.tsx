import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ORANGE, ROW, RIGHT } from '../lib/theme';
import type { WebFrameProps, WebFrameHandle } from './types';

// Browser preview: an iframe cannot change the User-Agent and many sites refuse to be embedded.
const WebFrame = forwardRef<WebFrameHandle, WebFrameProps>(function WebFrame(p, ref) {
  const [reloads, setReloads] = useState(0);

  useImperativeHandle(ref, () => ({
    back: () => false,
    forward: () => false,
    reload: () => setReloads((n) => n + 1),
  }));

  useEffect(() => {
    p.onProgress(0.4);
    p.onPage(p.url, '', true);
  }, [p.url, p.nonce, reloads]);

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={styles.banner}>
        <Text style={styles.text}>
          معاينة الويب: لا يتغير User Agent هنا، وبعض المواقع ترفض العرض. جرّب على الهاتف.
        </Text>
        <Pressable style={styles.btn} onPress={() => Linking.openURL(p.url)}>
          <Text style={styles.btnText}>فتح خارجيًا</Text>
        </Pressable>
      </View>
      {React.createElement('iframe', {
        key: `${p.url}-${p.nonce}-${reloads}`,
        src: p.url,
        title: 'page',
        sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups',
        onLoad: () => p.onProgress(1),
        style: { flex: 1, border: 0, width: '100%', filter: p.night ? 'invert(0.9) hue-rotate(180deg)' : 'none' },
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  banner: { flexDirection: ROW, alignItems: 'center', gap: 8, padding: 10, backgroundColor: '#FFF1E3' },
  text: { flex: 1, fontSize: 12, color: '#7A3E00', textAlign: RIGHT },
  btn: { backgroundColor: ORANGE, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  btnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});

export default WebFrame;
