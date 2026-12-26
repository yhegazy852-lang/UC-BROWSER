import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildUA, DESKTOP_UA, DEVICES, Identity } from './devices';
import { darkColors, lightColors } from './theme';

export type Tab = { id: string; url: string; title: string; incognito: boolean; nonce: number; lastUrl?: string };
export type Page = { url: string; title: string; time: number };
export type Engine = 'google' | 'bing' | 'duckduckgo';

export const ENGINES: Record<Engine, { label: string; url: string }> = {
  google: { label: 'Google', url: 'https://www.google.com/search?q=' },
  bing: { label: 'Bing', url: 'https://www.bing.com/search?q=' },
  duckduckgo: { label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
};

type Settings = {
  deviceId: string;
  identity: Identity;
  customUA: string;
  useCustom: boolean;
  engine: Engine;
  night: boolean;
  noImages: boolean;
  adBlock: boolean;
  desktop: boolean;
};

const defaults: Settings = {
  deviceId: DEVICES[0].id,
  identity: 'uc',
  customUA: '',
  useCustom: false,
  engine: 'google',
  night: false,
  noImages: false,
  adBlock: true,
  desktop: false,
};

const newTab = (incognito = false): Tab => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  url: '',
  title: '',
  incognito,
  nonce: 0,
});

export function toUrl(input: string, engine: Engine): string {
  const t = input.trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  if (!/\s/.test(t) && /^[^/]+\.[a-z\u0600-\u06FF]{2,}(:\d+)?(\/.*)?$/i.test(t)) return `https://${t}`;
  return ENGINES[engine].url + encodeURIComponent(t);
}

function useStoreValue() {
  const system = useColorScheme();
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(defaults);
  const [tabs, setTabs] = useState<Tab[]>(() => [newTab()]);
  const [activeId, setActiveId] = useState<string>('');
  const [bookmarks, setBookmarks] = useState<Page[]>([]);
  const [history, setHistory] = useState<Page[]>([]);

  useEffect(() => {
    AsyncStorage.getItem('ua-browser-v1')
      .then((raw) => {
        if (!raw) return;
        const s = JSON.parse(raw);
        setSettings({ ...defaults, ...s.settings });
        setBookmarks(s.bookmarks ?? []);
        setHistory(s.history ?? []);
        if (s.tabs?.length) {
          setTabs(s.tabs);
          setActiveId(s.activeId);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const saved = { settings, bookmarks, history, activeId, tabs: tabs.filter((t) => !t.incognito) };
    AsyncStorage.setItem('ua-browser-v1', JSON.stringify(saved)).catch(() => {});
  }, [ready, settings, bookmarks, history, tabs, activeId]);

  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const device = DEVICES.find((d) => d.id === settings.deviceId) ?? DEVICES[0];
  const ua = settings.desktop
    ? DESKTOP_UA
    : settings.useCustom && settings.customUA
      ? settings.customUA
      : buildUA(device, settings.identity);
  const dark = settings.night || system === 'dark';

  const actions = useMemo(() => {
    const patch = (id: string, p: Partial<Tab>) => setTabs((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
    return {
      patch,
      update: (p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p })),
      navigate: (id: string, url: string) =>
        setTabs((ts) => ts.map((t) => (t.id === id ? { ...t, url, title: '', nonce: t.nonce + 1 } : t))),
      addTab: (incognito = false) => {
        const t = newTab(incognito);
        setTabs((ts) => [...ts, t]);
        setActiveId(t.id);
      },
      selectTab: setActiveId,
      closeTab: (id: string) =>
        setTabs((ts) => {
          const i = ts.findIndex((t) => t.id === id);
          const rest = ts.filter((t) => t.id !== id);
          if (!rest.length) rest.push(newTab());
          setActiveId((a) => (a === id || !a ? rest[Math.max(0, Math.min(i, rest.length - 1))].id : a));
          return rest;
        }),
      visit: (url: string, title: string) =>
        setHistory((h) => [{ url, title: title || url, time: Date.now() }, ...h.filter((p) => p.url !== url)].slice(0, 200)),
      toggleBookmark: (url: string, title: string) =>
        setBookmarks((b) =>
          b.some((p) => p.url === url) ? b.filter((p) => p.url !== url) : [{ url, title: title || url, time: Date.now() }, ...b],
        ),
      removeHistory: (url: string) => setHistory((h) => h.filter((p) => p.url !== url)),
      clearHistory: () => setHistory([]),
    };
  }, []);

  return { ready, settings, tabs, active, bookmarks, history, device, ua, dark, c: dark ? darkColors : lightColors, ...actions };
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx)!;
