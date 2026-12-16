import type { Colors } from './types';

export const darkColors: Colors = {
  background: {
    primary: '#0C0C0E',
    secondary: '#1E1E22',
    card: '#161618',
  },
  surface: '#2A2A2F',
  accent: {
    primary: '#C8FF00',
    secondary: '#A8D900',
    secondaryLight: 'rgba(168, 217, 0, 0.4)',
  },
  text: {
    primary: '#F0F0F2',
    secondary: '#888896',
    muted: '#555560',
  },
  border: 'rgba(255, 255, 255, 0.08)',
  status: {
    success: '#4CAF50',
    error: '#FF3B5C',
    warning: '#FF9800',
  },
  overlay: {
    subtle: 'rgba(255,255,255,0.06)',
    border: 'rgba(255,255,255,0.2)',
  },
  static: {
    white: '#FFFFFF',
    black: '#000000',
  },
};

export const lightColors: Colors = {
  background: {
    primary: '#F5F5F5',
    secondary: '#FFFFFF',
    card: '#FFFFFF',
  },
  surface: '#EFEFEF',
  accent: {
    primary: '#C8FF00',
    secondary: '#A8D900',
    secondaryLight: 'rgba(168, 217, 0, 0.4)',
  },
  text: {
    primary: '#0D0D0D',
    secondary: '#555555',
    muted: '#999999',
  },
  border: '#E0E0E0',
  status: {
    success: '#4CAF50',
    error: '#FF3B5C',
    warning: '#FF9800',
  },
  overlay: {
    subtle: 'rgba(0,0,0,0.04)',
    border: 'rgba(0,0,0,0.15)',
  },
  static: {
    white: '#FFFFFF',
    black: '#000000',
  },
};

export const testColors = {
  background: '#0C0C0E',
  foreground: '#F0F0F2',
  card: '#161618',
  cardForeground: '#F0F0F2',
  popover: '#1E1E22',
  popoverForeground: '#F0F0F2',
  primary: '#C8FF00',
  primaryForeground: '#0C0C0E',
  secondary: '#1E1E22',
  secondaryForeground: '#F0F0F2',
  muted: '#2A2A2F',
  mutedForeground: '#888896',
  accent: '#C8FF00',
  accentForeground: '#0C0C0E',
  destructive: '#FF3B5C',
  destructiveForeground: '#ffffff',
  border: 'rgba(255, 255, 255, 0.08)',
  input: 'transparent',
  inputBackground: '#1E1E22',
  switchBackground: '#3A3A42',
  ring: '#C8FF00',
  fontWeightMedium: 500,
  fontWeightNormal: 400,
  chart1: '#C8FF00',
  chart2: '#00E5FF',
  chart3: '#FF6B35',
  chart4: '#A855F7',
  chart5: '#F59E0B',
  sidebar: '#0C0C0E',
  sidebarForeground: '#F0F0F2',
  sidebarPrimary: '#C8FF00',
  sidebarPrimaryForeground: '#0C0C0E',
  sidebarAccent: '#1E1E22',
  sidebarAccentForeground: '#F0F0F2',
  sidebarBorder: 'rgba(255, 255, 255, 0.08)',
  sidebarRing: '#C8FF00',
} as const;
