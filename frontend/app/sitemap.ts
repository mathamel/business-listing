import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:1337';
  const entries: MetadataRoute.Sitemap = [
    { url: `${site}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${site}/listings`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${site}/blog`, changeFrequency: 'weekly', priority: 0.6 },
  ];
  try {
    const [listingsRes, postsRes, typesRes, categoriesRes] = await Promise.all([
      fetch(`${api}/api/listings?fields[0]=slug&pagination[pageSize]=500`),
      fetch(`${api}/api/posts?fields[0]=slug&pagination[pageSize]=500`),
      fetch(`${api}/api/business-types?fields[0]=slug&pagination[pageSize]=500`),
      fetch(`${api}/api/categories?fields[0]=slug&pagination[pageSize]=500`),
    ]);
    const listingsJson = await listingsRes.json();
    const postsJson = await postsRes.json();
    const typesJson = await typesRes.json();
    const listings = Array.isArray(listingsJson?.data) ? listingsJson.data : [];
    const posts = Array.isArray(postsJson?.data) ? postsJson.data : [];
    const types = Array.isArray(typesJson?.data) ? typesJson.data : [];
    const categories = Array.isArray(categoriesRes?.ok ? (await categoriesRes.json())?.data : []) ? (await categoriesRes.json()).data : [];
    listings.forEach((l: any) => {
      const slug = l?.attributes?.slug || l?.slug;
      if (slug) entries.push({ url: `${site}/listings/${encodeURIComponent(slug)}`, changeFrequency: 'weekly', priority: 0.7 });
    });
    posts.forEach((p: any) => {
      const slug = p?.attributes?.slug || p?.slug;
      if (slug) entries.push({ url: `${site}/blog/${encodeURIComponent(slug)}`, changeFrequency: 'weekly', priority: 0.5 });
    });
    types.forEach((t: any) => {
      const slug = t?.attributes?.slug || t?.slug;
      if (slug) entries.push({ url: `${site}/types/${encodeURIComponent(slug)}`, changeFrequency: 'weekly', priority: 0.6 });
    });
    categories.forEach((c: any) => {
      const slug = c?.attributes?.slug || c?.slug;
      if (slug) entries.push({ url: `${site}/categories/${encodeURIComponent(slug)}`, changeFrequency: 'weekly', priority: 0.6 });
    });
  } catch {}
  return entries;
}


 