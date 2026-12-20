import { render, screen, waitFor } from "@testing-library/react-native";
import { useTheme } from "expo-router";
import * as SystemUI from "expo-system-ui";

import { AppTheme } from "@/components/shell/app-theme";
import { Text } from "@/components/ui/text";

jest.mock("expo-system-ui", () => ({ setBackgroundColorAsync: jest.fn(() => Promise.resolve()) }));

function Background() {
  return <Text>{String(useTheme().colors.background)}</Text>;
}

describe("AppTheme", () => {
  it("gives the navigators and the native window the same page background", async () => {
    await render(
      <AppTheme>
        <Background />
      </AppTheme>
    );
    const background = screen.getByText(/^#|^rgb|^oklch/).props.children as string;
    expect(background).not.toBe("rgb(242, 242, 242)");
    await waitFor(() => expect(SystemUI.setBackgroundColorAsync).toHaveBeenCalledWith(background));
  });
});
