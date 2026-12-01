"use client";

export class ApiClientError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request<T = any>(method: string, url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
    signal,
  });
  let json: any = null;
  try {
    json = await res.json();
  } catch {
    // non-JSON (e.g. CSV)
    if (!res.ok) throw new ApiClientError(`Request failed (${res.status})`, res.status);
    return res as unknown as T;
  }
  if (!res.ok || json?.ok === false) {
    throw new ApiClientError(json?.error || `Request failed (${res.status})`, res.status, json);
  }
  return json.data as T;
}

export const api = {
  get: <T = any>(url: string, signal?: AbortSignal) => request<T>("GET", url, undefined, signal),
  post: <T = any>(url: string, body?: unknown) => request<T>("POST", url, body ?? {}),
  put: <T = any>(url: string, body?: unknown) => request<T>("PUT", url, body ?? {}),
  patch: <T = any>(url: string, body?: unknown) => request<T>("PATCH", url, body ?? {}),
  delete: <T = any>(url: string, body?: unknown) => request<T>("DELETE", url, body ?? {}),
};

export function qs(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "" && v !== "ALL") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** Download helper for CSV reports */
export function downloadUrl(url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
