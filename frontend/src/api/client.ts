import { useAuthStore } from "@/store/authStore";
import type { ApiError } from "@/types";

const BASE_URL = import.meta.env.VITE_API_URL ?? "";

class HttpError extends Error {
  constructor(
    public status: number,
    public detail: string
  ) {
    super(detail);
    this.name = "HttpError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = useAuthStore.getState().token;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let detail = `Request failed: ${res.status}`;
    try {
      const err: ApiError = await res.json();
      detail = err.detail ?? detail;
    } catch {
      /* ignore parse error */
    }

    // Auto-logout on 401
    if (res.status === 401) {
      useAuthStore.getState().logout();
    }

    throw new HttpError(res.status, detail);
  }

  // 204 No Content
  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string, options?: RequestInit) =>
    request<T>(path, { method: "GET", ...options }),

  post: <T>(path: string, body?: unknown, options?: RequestInit) =>
    request<T>(path, {
      method: "POST",
      body:
        body === undefined
          ? undefined
          : body instanceof URLSearchParams || typeof body === "string"
          ? (body as BodyInit)
          : JSON.stringify(body),
      ...options,
    }),

  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),

  delete: <T>(path: string) =>
    request<T>(path, { method: "DELETE" }),
};

export { HttpError };
