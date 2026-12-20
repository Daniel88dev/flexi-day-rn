import { DarkTheme, DefaultTheme } from "expo-router";

import { navigationTheme, type ThemeColors } from "@/lib/navigation/navigation-theme";

const colors: ThemeColors = {
  background: "#121118",
  card: "#1b1a22",
  text: "#f1f1f5",
  border: "#2c2b34",
  primary: "#8e86f1",
  notification: "#e1786f",
};

describe("navigationTheme", () => {
  it("returns the app's colours on the dark base", () => {
    const theme = navigationTheme(true, colors);
    expect(theme.dark).toBe(true);
    expect(theme.colors).toEqual(colors);
    expect(theme.fonts).toBe(DarkTheme.fonts);
  });

  it("returns the app's colours on the light base", () => {
    const theme = navigationTheme(false, colors);
    expect(theme.dark).toBe(false);
    expect(theme.colors.background).toBe("#121118");
    expect(theme.fonts).toBe(DefaultTheme.fonts);
  });
});
