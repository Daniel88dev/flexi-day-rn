import * as WebBrowser from "expo-web-browser";

import { WEB_URL } from "@/lib/api";

/** The pages of the web app the phone hands off to. */
export const WEB_PATHS = {
  signUp: "/sign-up/",
  forgotPassword: "/forgot-password/",
  groups: "/groups/",
  join: "/join/",
  privacy: "/privacy/",
  terms: "/terms/",
  settings: "/settings/",
  deleteAccount: "/settings/?delete-account",
} as const;

export function webJoinPath(token: string): string {
  return `${WEB_PATHS.join}?token=${encodeURIComponent(token)}`;
}

/**
 * The page's address with `app=ios`, which puts the web in app mode: no billing, no prices, no
 * Upgrade buttons, as App Review guideline 3.1.1(a) requires of anything the app opens.
 */
export function webPageUrl(path: string): string {
  return `${WEB_URL}${path}${path.includes("?") ? "&" : "?"}app=ios`;
}

/**
 * Opens a page of the web app in a sheet over the screen that asked for it. Sign-up, the password
 * reset and the legal pages live on the web only, and a sheet keeps the app where it was underneath.
 */
export async function openWebPage(path: string): Promise<void> {
  try {
    await WebBrowser.openBrowserAsync(webPageUrl(path), {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
    });
  } catch (error: unknown) {
    console.error("The web page could not be opened.", error);
  }
}
