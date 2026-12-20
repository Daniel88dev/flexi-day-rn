import Constants from "expo-constants";

import { deviceLocale, dictionaries } from "@/i18n";

const API_PORT = 8080;

const WEB_SITE_URL = "https://flexi-day.com";

function withoutTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

// An explicit URL wins. Without one, the backend is assumed to run on the machine serving Metro,
// so a phone on the LAN reaches the Mac without a .env file.
export function resolveApiUrl(envUrl: string | undefined, hostUri: string | undefined): string {
  if (envUrl) return withoutTrailingSlash(envUrl);
  const host = hostUri?.split(":")[0];
  return `http://${host || "localhost"}:${API_PORT}`;
}

export const API_URL = resolveApiUrl(
  process.env.EXPO_PUBLIC_API_URL,
  Constants.expoConfig?.hostUri
);

export function resolveWebUrl(envUrl: string | undefined): string {
  return withoutTrailingSlash(envUrl || WEB_SITE_URL);
}

export const WEB_URL = resolveWebUrl(process.env.EXPO_PUBLIC_WEB_URL);

export type ApiRequestInit = {
  signal?: AbortSignal;
  method?: string;
  headers?: Record<string, string>;
  body?: string;
};

export type ApiRequestConfig = ApiRequestInit & {
  headers: Record<string, string>;
  credentials: "omit";
};

export type ApiResponse = {
  status: number;
  json(): Promise<unknown>;
};

export type ApiFetch = (path: string, init?: ApiRequestInit) => Promise<ApiResponse>;

export type ApiFetchOptions = {
  baseUrl: string;
  clientHeaders: () => Record<string, string>;
  cookie: () => Promise<string>;
  onUnauthorized: () => void;
  fetchImpl?: (url: string, config: ApiRequestConfig) => Promise<ApiResponse>;
};

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

export type ServerFailure = {
  message: string | null;
  /** What the server made public about the failure, such as a 409's `conflictingDays`. */
  context?: Record<string, unknown>;
};

function contextOf(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

const PAYMENT_REQUIRED = 402;

/**
 * The backend answers a failure as `{ errors: [{ message, context }] }`; the first one is the one.
 * A body its validator refused never reaches that middleware and says
 * `{ error, details: [{ message }] }`.
 *
 * A 402's own message names the plan it needs, which App Review rejects in an app that sells
 * nothing (3.1.1(a)), so the app's own plan-free sentence stands in for it wherever a screen
 * falls back to the server's words.
 */
export async function serverFailure(response: ApiResponse): Promise<ServerFailure> {
  if (response.status === PAYMENT_REQUIRED) {
    const { context } = await readServerFailure(response);
    return { message: dictionaries[deviceLocale()].common.notAvailable, context };
  }
  return readServerFailure(response);
}

async function readServerFailure(response: ApiResponse): Promise<ServerFailure> {
  try {
    const body = (await response.json()) as {
      errors?: { message?: unknown; context?: unknown }[];
      details?: { message?: unknown }[];
      message?: unknown;
      error?: unknown;
    } | null;
    return {
      message:
        nonEmptyString(body?.errors?.[0]?.message) ??
        nonEmptyString(body?.details?.[0]?.message) ??
        nonEmptyString(body?.message) ??
        nonEmptyString(body?.error),
      context: contextOf(body?.errors?.[0]?.context),
    };
  } catch {
    return { message: null };
  }
}

export async function serverMessage(response: ApiResponse): Promise<string | null> {
  return (await serverFailure(response)).message;
}

const UNAUTHORIZED = 401;

/**
 * The one request every `/api/*` call goes through: it names the backend, identifies the phone,
 * carries the session cookie and hands a 401 over. Nothing else in the app builds a request.
 */
export function createApiFetch({
  baseUrl,
  clientHeaders,
  cookie,
  onUnauthorized,
  fetchImpl = fetch,
}: ApiFetchOptions): ApiFetch {
  return async (path, init = {}) => {
    const jar = await cookie();

    const response = await fetchImpl(`${baseUrl}${path}`, {
      ...init,
      // The client headers last: a caller cannot pass itself off as another phone.
      headers: { ...init.headers, ...(jar ? { Cookie: jar } : {}), ...clientHeaders() },
      // iOS keeps a cookie jar of its own; the auth client's is the only one that may answer.
      credentials: "omit",
    });

    if (response.status === UNAUTHORIZED) onUnauthorized();
    return response;
  };
}
