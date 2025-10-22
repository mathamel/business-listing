import type { Metadata } from "next";
import Container from "@/components/Container";
import ListingCard from "@/components/ListingCard";
import { apiFetch, buildStrapiQuery } from "@/lib/api";

async function getCategoryAndListings(slug: string) {
  const catQ = buildStrapiQuery({ "filters[slug][$eq]": slug, "fields[0]": "name" });
  const catRes = await apiFetch<{ data: any[] }>(`/api/categories${catQ}`);
  const category = Array.isArray(catRes.data) ? catRes.data[0] : null;
  const listQ = buildStrapiQuery({
    "filters[category][slug][$eq]": slug,
    "populate[businessType][fields][0]": "name",
    "populate[featuredImage][fields][0]": "url",
    "populate[category][fields][0]": "name",
    "populate[category][fields][1]": "slug",
    "pagination[pageSize]": 24,
    sort: "createdAt:desc",
  });
  const listings = await apiFetch<{ data: any[] }>(`/api/listings${listQ}`);
  return { category, listings: listings.data || [] };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const { category, listings } = await getCategoryAndListings(params.slug);
  const cat = (category as any)?.attributes || category;
  const title = cat?.name || "Category";

  return (
    <main className="pb-16">
      <Container>
        {/* JSON-LD: CollectionPage for Category */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: `${title} – Listings`,
              hasPart: (listings || []).slice(0, 24).map((l: any) => {
                const a = l?.attributes || l || {};
                const slug = a?.slug || (a?.title ? a.title.toLowerCase().replace(/\s+/g, '-') : '');
                return slug ? { "@type": "WebPage", url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/listings/${encodeURIComponent(slug)}` } : undefined;
              }).filter(Boolean),
            }),
          }}
        />
        <h1 className="text-4xl font-bold">{title}</h1>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((l: any) => {
            const a = l.attributes || l;
            const title = a.title || "Untitled";
            const slug = a.slug || title.toLowerCase().replace(/\s+/g, '-');
            const mediaAttr = a.featuredImage?.data?.attributes;
            const media = mediaAttr?.formats?.medium?.url || mediaAttr?.url;
            const img = media ? (media.startsWith("http") ? media : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${media}`) : a.imageUrl;
            const businessTypeName = a.businessType?.data?.attributes?.name || a.businessType?.name;
            const categoryName = a.category?.data?.attributes?.name || a.category?.name;
            const categorySlug = a.category?.data?.attributes?.slug || a.category?.slug;
            return (
              <ListingCard key={l.id} title={title} summary={a.summary} featuredImage={a.featuredImage} featuredImageUrl={img} businessTypeName={businessTypeName} category={categoryName} categoryHref={categorySlug ? `/categories/${encodeURIComponent(categorySlug)}` : undefined} href={`/listings/${encodeURIComponent(slug)}`} />
            );
          })}
        </div>
      </Container>
    </main>
  );
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
  const q = new URLSearchParams({ "filters[slug][$eq]": params.slug, "fields[0]": "name" }).toString();
  try {
    const res = await fetch(`${api}/api/categories?${q}`, { next: { revalidate: 300 } });
    const json = await res.json();
    const item = Array.isArray(json?.data) ? json.data[0] : null;
    const a = item?.attributes || item || {};
    const name = a?.name || "Category";
    const title = `${name} Salons & Services`;
    const description = `Explore ${name} providers near you on BeautyHub.`;
    return {
      title,
      description,
      alternates: { canonical: `/categories/${encodeURIComponent(params.slug)}` },
      openGraph: { title, description, url: `/categories/${encodeURIComponent(params.slug)}` },
      twitter: { title, description },
    };
  } catch {
    return { title: "Category", description: "Explore providers on BeautyHub." };
  }
}


