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

// Booking helpers
export async function fetchBookableServices(listingId: number | string) {
  try {
    const r = await apiFetch<{ data: any[] }>(`/api/listings/${listingId}/bookable-services`);
    if (Array.isArray((r as any)?.data) && (r as any).data.length > 0) return r;
  } catch {}
  // Fallback to generic REST filter
  const q = buildStrapiQuery({
    "filters[listing][id][$eq]": String(listingId),
    "fields[0]": "name",
    "fields[1]": "slug",
    "fields[2]": "defaultPrice",
    "fields[3]": "defaultDurationMin",
    "pagination[pageSize]": 100,
  });
  const resp = await apiFetch<{ data: any[] }>(`/api/bookable-services${q}`);
  const data = (resp.data || []).map((s: any) => {
    const a = s.attributes || s;
    return { id: s.id || a.id, name: a.name, slug: a.slug, defaultPrice: a.defaultPrice, defaultDurationMin: a.defaultDurationMin, priceRange: null };
  });
  return { data } as any;
}

export async function fetchEmployeesForService(listingId: number | string, serviceId: number | string) {
  const query = buildStrapiQuery({ listingId, serviceId });
  return apiFetch<{ data: any[] }>(`/api/employees/by-service${query}`);
}

export async function fetchAvailability(employeeId: number | string, fromISO: string, toISO: string, durationMin: number) {
  const query = buildStrapiQuery({ employeeId, from: fromISO, to: toISO, durationMin });
  return apiFetch<{ data: { start: string; end: string }[] }>(`/api/availability/slots${query}`);
}

export async function createBooking(payload: {
  listing: number | string;
  employee: number | string;
  service: number | string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  start: string;
  end: string;
}) {
  return apiFetch<{ data: any }>(`/api/bookings`, { method: 'POST', body: JSON.stringify(payload) });
}