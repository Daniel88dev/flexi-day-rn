import { ThemeProvider } from "expo-router";
import * as SystemUI from "expo-system-ui";
import { useEffect, useMemo, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { useTone } from "@/components/ui/icon";
import { navigationTheme } from "@/lib/navigation/navigation-theme";

/**
 * iOS rounds a screen's corners while it slides, so the stack's container and the native window
 * under it show through. Both take the page background here.
 */
export function AppTheme({ children }: { children: ReactNode }) {
  const dark = useColorScheme() === "dark";
  const background = useTone("background");
  const card = useTone("card");
  const text = useTone("foreground");
  const border = useTone("border");
  const primary = useTone("primary");
  const notification = useTone("danger");

  const theme = useMemo(
    () => navigationTheme(dark, { background, card, text, border, primary, notification }),
    [dark, background, card, text, border, primary, notification]
  );

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(background).catch((error: unknown) =>
      console.error("The window background could not be set.", error)
    );
  }, [background]);

  return <ThemeProvider value={theme}>{children}</ThemeProvider>;
}
