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
    credentials: "include",
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: "Unexpected response from server",
  }));

  if (!response.ok) {
    if (response.status === 401 && unauthorizedHandler && (memoryToken || endpoint === "/auth/me")) {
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

async function download(endpoint: string): Promise<{ blob: Blob; contentType: string; contentDisposition: string }> {
  const headers = new Headers();
  if (memoryToken) headers.set("Authorization", `Bearer ${memoryToken}`);
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers,
      credentials: "include",
      signal: controller.signal,
    });
    const contentType = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() || "";
    if (response.redirected) {
      throw new ApiClientError(response.status, "The resume service redirected the request. Please try again later.");
    }
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      if (response.status === 401 && unauthorizedHandler && (memoryToken || endpoint === "/auth/me")) unauthorizedHandler();
      const messages: Record<number, string> = {
        401: "Your session has expired. Sign in again to download this resume.",
        403: "You do not have permission to download this resume.",
        404: "The requested resume file was not found.",
        500: "The server could not prepare the resume. Please try again later.",
        502: "Resume storage is temporarily unavailable. Please try again later.",
        503: "Resume storage is temporarily unavailable. Please try again later.",
      };
      throw new ApiClientError(response.status, payload?.message || messages[response.status] || `Resume download failed (${response.status}).`);
    }
    return { blob: await response.blob(), contentType, contentDisposition: response.headers.get("Content-Disposition") || "" };
  } catch (error) {
    if (error instanceof ApiClientError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiClientError(0, "Resume download timed out. Please try again.");
    }
    throw new ApiClientError(0, "Unable to reach the resume service. Check your connection and try again.");
  } finally {
    window.clearTimeout(timeout);
  }
}

export const api = {
  download,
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
