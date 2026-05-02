const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ??
  "http://localhost:4000/api/v1";

const ACCESS_TOKEN_KEY = "talent_scout.accessToken";
const REFRESH_TOKEN_KEY = "talent_scout.refreshToken";

export const tokenStorage = {
  getAccess: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  getRefresh: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
  }
}

const PUBLIC_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

const handleUnauthorized = (path: string) => {
  if (PUBLIC_PATHS.some((p) => path.includes(p))) return;
  tokenStorage.clear();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
};

type FetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

export const apiFetch = async <T = unknown>(
  path: string,
  options: FetchOptions = {}
): Promise<T> => {
  const { body, auth = true, headers, ...rest } = options;
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const finalHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string> | undefined),
  };
  if (auth) {
    const token = tokenStorage.getAccess();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...rest,
    headers: finalHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (response.status === 401) handleUnauthorized(path);
    const message =
      typeof payload === "object" && payload && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed with ${response.status}`;
    throw new ApiError(
      response.status,
      message,
      typeof payload === "object" ? (payload as { details?: unknown }).details : undefined
    );
  }

  return payload as T;
};

export const apiFormData = async <T = unknown>(
  path: string,
  formData: FormData,
  method: "POST" | "PATCH" | "PUT" = "POST"
): Promise<T> => {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const finalHeaders: Record<string, string> = {};
  const token = tokenStorage.getAccess();
  if (token) finalHeaders.Authorization = `Bearer ${token}`;

  const response = await fetch(url, {
    method,
    headers: finalHeaders,
    body: formData,
  });

  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (response.status === 401) handleUnauthorized(path);
    const message =
      typeof payload === "object" && payload && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed with ${response.status}`;
    throw new ApiError(
      response.status,
      message,
      typeof payload === "object" ? (payload as { details?: unknown }).details : undefined
    );
  }

  return payload as T;
};

export const apiFetchBlob = async (path: string): Promise<Blob> => {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const finalHeaders: Record<string, string> = {};
  const token = tokenStorage.getAccess();
  if (token) finalHeaders.Authorization = `Bearer ${token}`;

  const response = await fetch(url, { headers: finalHeaders });
  if (!response.ok) {
    if (response.status === 401) handleUnauthorized(path);
    let message = `Request failed with ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = String(body.error);
    } catch {
      // ignore
    }
    throw new ApiError(response.status, message);
  }
  return response.blob();
};

export const apiBaseUrl = API_BASE;

export const api = {
  get: <T>(path: string, opts?: FetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "GET" }),
  post: <T>(path: string, body?: unknown, opts?: FetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, opts?: FetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "PATCH", body }),
  delete: <T>(path: string, opts?: FetchOptions) =>
    apiFetch<T>(path, { ...opts, method: "DELETE" }),
};
