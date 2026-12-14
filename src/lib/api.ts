const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "/api/v1";

// Keep auth token strictly in JS memory rather than localStorage/sessionStorage
let memoryToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export function onUnauthorized(cb: (() => void) | null): void {
  unauthorizedHandler = cb;
}

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  isFormData = false
): Promise<{ data: T; message: string; meta?: { page: number; limit: number; total: number; totalPages: number } }> {
  const headers = new Headers(options.headers || {});
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (memoryToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${memoryToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: "Unexpected response from server",
  }));

  if (!response.ok) {
    if (response.status === 401 && memoryToken && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiClientError(
      response.status,
      payload?.message || "Request failed",
      payload?.details
    );
  }

  return {
    data: payload.data as T,
    message: payload.message || "Success",
    meta: payload.meta,
  };
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: "GET" }),
  post: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: "DELETE" }),
  upload: <T>(endpoint: string, formData: FormData) =>
    request<T>(
      endpoint,
      {
        method: "POST",
        body: formData,
      },
      true
    ),
};
