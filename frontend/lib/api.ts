export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const defaultHeaders: HeadersInit = { "Content-Type": "application/json" };

export async function apiFetch<T>(
  path: string,
  init?: RequestInit & { method?: HttpMethod }
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
  const url = path.startsWith("http") ? path : `${baseUrl}${path}`;
  const token = process.env.NEXT_PUBLIC_API_TOKEN;

  const headers: HeadersInit = { ...defaultHeaders, ...(init?.headers || {}) };
  if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, { ...init, headers, cache: "no-store" });
  if (!res.ok) throw new Error(`API ${init?.method || "GET"} ${url} failed: ${res.status}`);
  return res.json();
}

export function buildStrapiQuery(params: Record<string, unknown> = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    query.set(k, String(v));
  });
  return query.toString() ? `?${query.toString()}` : "";
}