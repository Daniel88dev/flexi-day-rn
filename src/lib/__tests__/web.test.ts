import * as WebBrowser from "expo-web-browser";

import { openWebPage, WEB_PATHS, webJoinPath, webPageUrl } from "@/lib/web";

jest.mock("@/lib/api", () => ({ WEB_URL: "https://web.test" }));

jest.mock("expo-web-browser", () => ({
  openBrowserAsync: jest.fn(),
  WebBrowserPresentationStyle: { PAGE_SHEET: "pageSheet" },
}));

const openBrowserAsync = WebBrowser.openBrowserAsync as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  openBrowserAsync.mockResolvedValue({ type: "dismiss" });
});

describe("openWebPage", () => {
  it("opens the path on the web app in a sheet the person can swipe away", async () => {
    await openWebPage("/sign-up/");

    expect(openBrowserAsync).toHaveBeenCalledWith("https://web.test/sign-up/?app=ios", {
      presentationStyle: "pageSheet",
    });
  });

  it("returns without throwing when the browser refuses to open", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    openBrowserAsync.mockRejectedValue(new Error("Another browser is already open."));

    await expect(openWebPage("/sign-up/")).resolves.toBeUndefined();
  });
});

describe("webPageUrl", () => {
  it("returns the page in app mode", () => {
    expect(webPageUrl(WEB_PATHS.groups)).toBe("https://web.test/groups/?app=ios");
  });

  it("keeps a query the path already carries", () => {
    expect(webPageUrl(WEB_PATHS.deleteAccount)).toBe(
      "https://web.test/settings/?delete-account&app=ios"
    );
    expect(webPageUrl(webJoinPath("abc"))).toBe("https://web.test/join/?token=abc&app=ios");
  });
});

describe("WEB_PATHS", () => {
  it("returns the web's Settings page, where a provider is connected", () => {
    expect(WEB_PATHS.settings).toBe("/settings/");
  });
});

describe("webJoinPath", () => {
  it("returns the web's Join page for the invite's token", () => {
    expect(webJoinPath("dev-alice-support-00000000000000000")).toBe(
      "/join/?token=dev-alice-support-00000000000000000"
    );
  });

  it("encodes a token that carries characters a query cannot", () => {
    expect(webJoinPath("a+b/c=d&e")).toBe("/join/?token=a%2Bb%2Fc%3Dd%26e");
  });
});
