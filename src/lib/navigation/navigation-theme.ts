import { DarkTheme, DefaultTheme, type Theme } from "expo-router";

export type ThemeColors = {
  background: string;
  card: string;
  text: string;
  border: string;
  primary: string;
  notification: string;
};

/** React Navigation's theme in the app's colours, so nothing behind a screen falls back to white. */
export function navigationTheme(dark: boolean, colors: ThemeColors): Theme {
  const base = dark ? DarkTheme : DefaultTheme;
  return { ...base, dark, colors: { ...base.colors, ...colors } };
}
