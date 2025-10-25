import 'dotenv/config';

const base = process.env.STRAPI_API_URL || 'http://localhost:1337';
const token = process.env.STRAPI_API_TOKEN || '';

async function strapi(path: string, init: RequestInit = {}) {
  const res = await fetch(base + path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}

function is404(e: unknown) {
  return typeof e === 'object' && e !== null && String((e as any).message || '').startsWith('404:');
}

export async function ensureCategory(name: string): Promise<number | undefined> {
  const q = new URLSearchParams({ 'filters[name][$eq]': name, 'pagination[pageSize]': '1' });
  try {
    const r = await strapi(`/api/categories?${q.toString()}`) as any;
    const id = r?.data?.[0]?.id;
    if (id) return id;
  } catch (e) {
    if (is404(e)) return undefined; // categories CT not present
    throw e;
  }
  try {
    const c = await strapi('/api/categories', { method: 'POST', body: JSON.stringify({ data: { name } }) }) as any;
    return c.data.id;
  } catch (e) {
    if (is404(e)) return undefined;
    throw e;
  }
}

export async function upsertListing(data: any): Promise<any> {
  const q = new URLSearchParams({ 'filters[slug][$eq]': data.slug, 'pagination[pageSize]': '1' });
  const r = await strapi(`/api/listings?${q.toString()}`) as any;
  if (r?.data?.[0]) return r.data[0];
  return strapi('/api/listings', { method: 'POST', body: JSON.stringify({ data: { ...data, moderationStatus: 'pending', publishedAt: null } }) });
}


