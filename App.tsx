import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from './lib/store';
import { ORANGE } from './lib/theme';
import BrowserScreen from './screens/BrowserScreen';
import DevicesScreen from './screens/DevicesScreen';
import TabsScreen from './screens/TabsScreen';
import LibraryScreen from './screens/LibraryScreen';
import SettingsScreen from './screens/SettingsScreen';

export type Routes = {
  Browser: undefined;
  Devices: undefined;
  Tabs: undefined;
  Library: { tab: 'bookmarks' | 'history' };
  Settings: undefined;
};

const Stack = createNativeStackNavigator<Routes>();

function Root() {
  const { ready, dark, c } = useStore();
  const [fontsLoaded] = useFonts({ ...Ionicons.font });
  if (!fontsLoaded || !ready) return null;
  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer theme={{ ...base, colors: { ...base.colors, primary: ORANGE, background: c.bg, card: c.card, text: c.text, border: c.border } }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerTitleAlign: 'center', presentation: 'modal' }}>
        <Stack.Screen name="Browser" component={BrowserScreen} options={{ headerShown: false, title: 'UA Browser' }} />
        <Stack.Screen name="Devices" component={DevicesScreen} options={{ title: 'أجهزة User Agent' }} />
        <Stack.Screen name="Tabs" component={TabsScreen} options={{ title: 'التبويبات' }} />
        <Stack.Screen name="Library" component={LibraryScreen} options={{ title: 'مكتبتي' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'الإعدادات' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
