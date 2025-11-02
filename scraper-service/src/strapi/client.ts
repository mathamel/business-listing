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

export async function uploadExternalImage(imageUrl: string, filenameHint?: string): Promise<number | undefined> {
  try {
    const resp = await fetch(imageUrl, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!resp.ok) return undefined;
    const contentType = resp.headers.get('content-type') || 'application/octet-stream';
    const ab = await resp.arrayBuffer();
    const urlObj = new URL(imageUrl);
    const pathName = urlObj.pathname.split('/').filter(Boolean).pop() || 'image';
    const inferredExt = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
    const fileName = (filenameHint || pathName).split('?')[0].split('#')[0];
    const finalName = /\.(png|jpe?g|webp)$/i.test(fileName) ? fileName : `${fileName}.${inferredExt}`;

    const fd = new FormData();
    const blob = new Blob([ab], { type: contentType });
    fd.append('files', blob, finalName);

    const up = await fetch(base + '/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd as any,
    });
    if (!up.ok) return undefined;
    const json = await up.json();
    const id = Array.isArray(json) ? json[0]?.id : json?.id;
    return typeof id === 'number' ? id : undefined;
  } catch {
    return undefined;
  }
}

// Utilities for maintenance scripts
export async function findUploadFilesByName(name: string): Promise<any[]> {
  const q = new URLSearchParams({ 'filters[name][$eq]': name, 'pagination[pageSize]': '100' });
  const r = await strapi(`/api/upload/files?${q.toString()}`) as any;
  return Array.isArray(r) ? r : (Array.isArray((r as any)?.results) ? (r as any).results : []);
}

export async function listListingsByFeaturedImageId(fileId: number): Promise<any[]> {
  const out: any[] = [];
  let page = 1;
  while (true) {
    const q = new URLSearchParams({ 'filters[featuredImage][id][$eq]': String(fileId), 'pagination[pageSize]': '100', 'pagination[page]': String(page) });
    const r = await strapi(`/api/listings?${q.toString()}`) as any;
    const batch = (r?.data || []).map((x: any) => ({ id: x.id, attributes: x.attributes }));
    out.push(...batch);
    const meta = r?.meta?.pagination; if (!meta || page >= (meta.pageCount || 1)) break; page++;
  }
  return out;
}

export async function updateListingFeaturedImage(listingId: number, mediaId: number | null): Promise<void> {
  await strapi(`/api/listings/${listingId}`, { method: 'PUT', body: JSON.stringify({ data: { featuredImage: mediaId as any } }) });
}


