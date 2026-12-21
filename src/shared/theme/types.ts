import type { TextStyle } from 'react-native';

import type { THEMES } from 'src/shared/constants';

export type ThemeName = (typeof THEMES)[number];

export interface Colors {
  background: {
    primary: string;
    secondary: string;
    card: string;
  };
  surface: string;
  accent: {
    primary: string;
    secondary: string;
    secondaryLight: string;
  };
  text: {
    primary: string;
    secondary: string;
    muted: string;
  };
  border: string;
  status: {
    success: string;
    error: string;
    warning: string;
  };
  overlay: {
    subtle: string;
    border: string;
    backdrop: string;
  };
  static: {
    white: string;
    black: string;
  };
  muscleGroup: {
    back: string;
    chest: string;
    core: string;
    arms: string;
    legs: string;
    shoulders: string;
    neck: string;
    fullBody: string;
  };
}

export interface Spacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  xxxl: number;
  huge: number;
  giant: number;
}

export interface Radius {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface TypographyToken {
  fontSize: number;
  fontWeight: TextStyle['fontWeight'];
  color?: string;
}

export interface Typography {
  heading: {
    xl: TypographyToken;
    lg: TypographyToken;
    md: TypographyToken;
    sm: TypographyToken;
    smHeavy: TypographyToken; // 20/800 — selectable options, primary button text
  };
  body: {
    lg: TypographyToken;
    md: TypographyToken;
    mdStrong: TypographyToken; // 16/600 — chips, compact titles
    mdBold: TypographyToken; // 16/700 — emphasised values
    sm: TypographyToken;
  };
  caption: TypographyToken; // 12/400 — metadata, fine print
  captionBold: TypographyToken; // 12/700 — progress step labels
  label: TypographyToken; // 12/600 — section headers, uppercase UI labels
  display: {
    sm: TypographyToken; // 20/700 — brand/logo text
    md: TypographyToken; // 24/500 — large interactive keys (numpad)
  };
}

export interface Theme {
  colors: Colors;
  spacing: Spacing;
  radius: Radius;
  typography: Typography;
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}
