import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { ORANGE } from '../lib/theme';
import { pageScript } from '../lib/pageScript';
import type { WebFrameProps, WebFrameHandle } from './types';

const WebFrame = forwardRef<WebFrameHandle, WebFrameProps>(function WebFrame(p, ref) {
  const web = useRef<WebView>(null);
  const [initial] = useState(p.url);
  const firstNonce = useRef(p.nonce);
  const canBack = useRef(false);
  const canForward = useRef(false);
  const script = pageScript(p);

  useImperativeHandle(ref, () => ({
    back: () => (canBack.current ? (web.current?.goBack(), true) : false),
    forward: () => (canForward.current ? (web.current?.goForward(), true) : false),
    reload: () => web.current?.reload(),
  }));

  // Address-bar navigation inside the same WebView keeps its back history
  useEffect(() => {
    if (p.nonce !== firstNonce.current) {
      web.current?.injectJavaScript(`window.location.href=${JSON.stringify(p.url)};true;`);
    }
  }, [p.nonce]);

  useEffect(() => {
    web.current?.injectJavaScript(script);
  }, [script]);

  return (
    <WebView
      ref={web}
      source={{ uri: initial }}
      userAgent={p.ua}
      incognito={p.incognito}
      injectedJavaScript={script}
      startInLoadingState
      pullToRefreshEnabled
      allowsBackForwardNavigationGestures
      setSupportMultipleWindows={false}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={(r) => {
        if (/^(https?|about|data|blob):/i.test(r.url)) return true;
        if (/^(mailto|tel|sms):/i.test(r.url)) Linking.openURL(r.url).catch(() => {});
        return false; // block app-launch links such as intent://
      }}
      onLoadProgress={(e) => p.onProgress(e.nativeEvent.progress)}
      onMessage={() => {}}
      onNavigationStateChange={(n) => {
        canBack.current = n.canGoBack;
        canForward.current = n.canGoForward;
        if (/^https?:/i.test(n.url)) p.onPage(n.url, n.title, !n.loading);
      }}
      renderLoading={() => <ActivityIndicator style={StyleSheet.absoluteFill} size="large" color={ORANGE} />}
      renderError={(_d, _c, description) => (
        <View style={styles.error}>
          <Text style={styles.title}>تعذّر فتح الصفحة</Text>
          <Text style={styles.desc}>{description}</Text>
          <Pressable style={styles.btn} onPress={() => web.current?.reload()}>
            <Text style={styles.btnText}>إعادة المحاولة</Text>
          </Pressable>
        </View>
      )}
    />
  );
});

const styles = StyleSheet.create({
  error: { ...StyleSheet.absoluteFill, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  desc: { color: '#737885', textAlign: 'center', marginBottom: 20 },
  btn: { backgroundColor: ORANGE, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  btnText: { color: '#fff', fontWeight: '700' },
});

export default WebFrame;
