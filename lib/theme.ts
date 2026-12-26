import { I18nManager } from 'react-native';

export const ORANGE = '#FF7A00';

export const lightColors = {
  bg: '#F4F5F7',
  card: '#FFFFFF',
  text: '#1B1D22',
  sub: '#737885',
  border: '#E6E8EC',
  soft: '#FFF1E3',
};

export const darkColors: typeof lightColors = {
  bg: '#101115',
  card: '#1B1D23',
  text: '#F2F3F5',
  sub: '#989DAA',
  border: '#2B2E36',
  soft: '#3A2814',
};

// Arabic layout that stays right-to-left whether or not the OS already mirrors the UI
export const ROW = I18nManager.isRTL ? ('row' as const) : ('row-reverse' as const);
export const RIGHT = I18nManager.isRTL ? ('left' as const) : ('right' as const);
