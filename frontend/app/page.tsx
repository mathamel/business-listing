import type { Metadata } from "next";
import Container from "@/components/Container";
import ListingCard from "@/components/ListingCard";
import SearchBar from "@/components/SearchBar";
import { apiFetch, buildStrapiQuery } from "@/lib/api";

type Listing = { id:number; attributes?:{ title?:string; summary?:string; featured?:boolean; slug?:string } };
type Post = { id:number; attributes?:{ title?:string; excerpt?:string } };
type Faq = { id:number; attributes?:{ question?:string; answer?:string } };

function getFeaturedQuery() {
  return buildStrapiQuery({
    "filters[featured][$eq]": true,
    "populate[businessType][fields][0]": "name",
    "populate[featuredImage][fields][0]": "url",
    "pagination[pageSize]": 6,
    sort: "title:asc",
  });
}
function getAnyListingsQuery() {
  return buildStrapiQuery({
    "populate[businessType][fields][0]": "name",
    "populate[featuredImage][fields][0]": "url",
    "pagination[pageSize]": 6,
    sort: "createdAt:desc",
  });
}
async function getNew(): Promise<{ data: Listing[] }> {
  const q = buildStrapiQuery({
    "populate[businessType][fields][0]": "name",
    "populate[featuredImage][fields][0]": "url",
    "pagination[pageSize]": 6,
    sort: "createdAt:desc",
  });
  return apiFetch(`/api/listings${q}`);
}
async function getTrending(): Promise<{ data: Listing[] }> {
  const q = buildStrapiQuery({
    "filters[featured][$eq]": true,
    "populate[businessType][fields][0]": "name",
    "populate[featuredImage][fields][0]": "url",
    "pagination[pageSize]": 6,
    sort: "updatedAt:desc",
  });
  return apiFetch(`/api/listings${q}`);
}
async function getLatestPosts(): Promise<{ data: Post[] }> {
  const q = buildStrapiQuery({
    "populate[featuredImage][fields][0]": "url",
    "pagination[pageSize]": 3,
    sort: "publishedAt:desc",
  });
  return apiFetch(`/api/posts${q}`);
}
async function getFaqs(): Promise<{ data: Faq[] }> {
  const q = buildStrapiQuery({
    "fields[0]": "question",
    "fields[1]": "answer",
    sort: "order:asc",
    "pagination[pageSize]": 6,
  });
  return apiFetch(`/api/faqs${q}`);
}
export default async function Home() {
  let featured: Listing[] = [];
  let newest: Listing[] = [];
  let trending: Listing[] = [];
  let posts: Post[] = [];
  let faqs: Faq[] = [];
  let debug: { featuredUrl?: string; fallbackUrl?: string; } = {};
  try {
    const q = getFeaturedQuery();
    const url = `/api/listings${q}`;
    debug.featuredUrl = url;
    const resp = await apiFetch<{ data: Listing[] }>(url);
    featured = resp.data || [];
    // eslint-disable-next-line no-console
    console.log("FEATURED_COUNT", featured.length, url);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("FEATURED_ERROR", e);
  }
  if (!featured || featured.length === 0) {
    try {
      const q = getAnyListingsQuery();
      const url = `/api/listings${q}`;
      debug.fallbackUrl = url;
      const resp = await apiFetch<{ data: Listing[] }>(url);
      featured = resp.data || [];
      // eslint-disable-next-line no-console
      console.log("FALLBACK_COUNT", featured.length, url);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("FALLBACK_ERROR", e);
    }
  }
  try { const res = await getNew(); newest = res.data || []; } catch {}
  try { const res = await getTrending(); trending = res.data || []; } catch {}
  try { const res = await getLatestPosts(); posts = res.data || []; } catch {}
  try { const res = await getFaqs(); faqs = res.data || []; } catch {}
  return (
    <main className="pb-10">
      <Container>
        {/* JSON-LD: Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "BeautyHub",
              url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
            }),
          }}
        />
        <section className="text-center py-16 hero-gradient rounded-2xl mt-8">
          <div className="max-w-4xl mx-auto">

          <h1 className="text-5xl md:text-7xl font-bold mb-6 max-w-4xl mx-auto text-center">Discover Your Perfect Beauty Experience</h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-12">
            Find top-rated salons, hair dressers, and medical aesthetics clinics near you
          </p>
          <div className="mt-8">
            <SearchBar />
          </div>
          </div>
        
        </section>

        <section className="mt-16">
          {featured.length === 0 && (
            <div className="rounded-md border border-black/10 p-3 text-sm text-gray-700">
              <div className="font-semibold mb-1">Debug</div>
              <div>Featured URL: {(process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337") + (debug.featuredUrl || "")}</div>
              {debug.fallbackUrl && (
                <div>Fallback URL: {(process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337") + debug.fallbackUrl}</div>
              )}
              <div>No results from API; check the links above return data.</div>
            </div>
          )}
          <h2 className="text-3xl font-bold">Featured</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.length === 0 && <p className="text-gray-600">No featured items yet.</p>}
            {featured.map((l) => {
              const title = (l as any)?.attributes?.title ?? (l as any)?.title ?? "Untitled";
              const summary = (l as any)?.attributes?.summary ?? (l as any)?.summary ?? "";
              const slug = (l as any)?.attributes?.slug ?? (l as any)?.slug ?? title.toLowerCase().replace(/\s+/g, '-');
              const mediaAttr = (l as any)?.attributes?.featuredImage?.data?.attributes;
              const media = mediaAttr?.formats?.medium?.url || mediaAttr?.url;
              const fallback = (l as any)?.attributes?.imageUrl ?? (l as any)?.imageUrl;
              const imageUrl = media
                ? (media.startsWith("http") ? media : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${media}`)
                : fallback;
              const businessTypeName = (l as any)?.attributes?.businessType?.name ?? (l as any)?.attributes?.businessType?.data?.attributes?.name ?? (l as any)?.businessType?.name ?? undefined;
              const address = (l as any)?.attributes?.address ?? (l as any)?.address;
              const categoryName = (l as any)?.attributes?.category?.data?.attributes?.name ?? (l as any)?.category?.name;
              const categorySlug = (l as any)?.attributes?.category?.data?.attributes?.slug ?? (l as any)?.category?.slug;
              return (
                <div key={l.id} className="card rounded-xl">
                  <ListingCard title={title} summary={summary} location={address} featuredImage={(l as any)?.attributes?.featuredImage ?? (l as any)?.featuredImage} featuredImageUrl={imageUrl} businessTypeName={businessTypeName} category={categoryName} categoryHref={categorySlug ? `/categories/${encodeURIComponent(categorySlug)}` : undefined} href={`/listings/${encodeURIComponent(slug)}`} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-bold">New Listings</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {newest.map((l) => {
              const title = (l as any)?.attributes?.title ?? (l as any)?.title ?? "Untitled";
              const summary = (l as any)?.attributes?.summary ?? (l as any)?.summary ?? "";
              const slug = (l as any)?.attributes?.slug ?? (l as any)?.slug ?? title.toLowerCase().replace(/\s+/g, '-');
              const mediaAttr = (l as any)?.attributes?.featuredImage?.data?.attributes;
              const media = mediaAttr?.formats?.medium?.url || mediaAttr?.url;
              const fallback = (l as any)?.attributes?.imageUrl ?? (l as any)?.imageUrl;
              const imageUrl = media
                ? (media.startsWith("http") ? media : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${media}`)
                : fallback;
              const businessTypeName = (l as any)?.attributes?.businessType?.name ?? (l as any)?.attributes?.businessType?.data?.attributes?.name ?? (l as any)?.businessType?.name ?? undefined;
              const address = (l as any)?.attributes?.address ?? (l as any)?.address;
              const categoryName = (l as any)?.attributes?.category?.data?.attributes?.name ?? (l as any)?.category?.name;
              const categorySlug = (l as any)?.attributes?.category?.data?.attributes?.slug ?? (l as any)?.category?.slug;
              return (
                <div key={l.id} className="card rounded-xl">
                  <ListingCard title={title} summary={summary} location={address} featuredImage={(l as any)?.attributes?.featuredImage ?? (l as any)?.featuredImage} featuredImageUrl={imageUrl} businessTypeName={businessTypeName} category={categoryName} categoryHref={categorySlug ? `/categories/${encodeURIComponent(categorySlug)}` : undefined} href={`/listings/${encodeURIComponent(slug)}`} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-bold">Trending Listings</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trending.map((l) => {
              const title = (l as any)?.attributes?.title ?? (l as any)?.title ?? "Untitled";
              const summary = (l as any)?.attributes?.summary ?? (l as any)?.summary ?? "";
              const slug = (l as any)?.attributes?.slug ?? (l as any)?.slug ?? title.toLowerCase().replace(/\s+/g, '-');
              const mediaAttr = (l as any)?.attributes?.featuredImage?.data?.attributes;
              const media = mediaAttr?.formats?.medium?.url || mediaAttr?.url;
              const fallback = (l as any)?.attributes?.imageUrl ?? (l as any)?.imageUrl;
              const imageUrl = media
                ? (media.startsWith("http") ? media : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${media}`)
                : fallback;
              const businessTypeName = (l as any)?.attributes?.businessType?.name ?? (l as any)?.attributes?.businessType?.data?.attributes?.name ?? (l as any)?.businessType?.name ?? undefined;
              const address = (l as any)?.attributes?.address ?? (l as any)?.address;
              const categoryName = (l as any)?.attributes?.category?.data?.attributes?.name ?? (l as any)?.category?.name;
              const categorySlug = (l as any)?.attributes?.category?.data?.attributes?.slug ?? (l as any)?.category?.slug;
              return (
                <div key={l.id} className="card rounded-xl">
                  <ListingCard title={title} summary={summary} location={address} featuredImage={(l as any)?.attributes?.featuredImage ?? (l as any)?.featuredImage} featuredImageUrl={imageUrl} businessTypeName={businessTypeName} category={categoryName} categoryHref={categorySlug ? `/categories/${encodeURIComponent(categorySlug)}` : undefined} href={`/listings/${encodeURIComponent(slug)}`} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-bold">Latest Posts</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p) => {
              const title = (p as any)?.attributes?.title ?? (p as any)?.title ?? "Untitled";
              const excerpt = (p as any)?.attributes?.excerpt ?? (p as any)?.excerpt ?? "";
              const publishedAt = (p as any)?.attributes?.publishedAt ?? (p as any)?.publishedAt ?? null;
              const mediaAttr =
                (p as any)?.attributes?.featuredImage?.data?.attributes ||
                (p as any)?.attributes?.featuredImage ||
                (p as any)?.featuredImage?.data?.attributes ||
                (p as any)?.featuredImage;
              const mediaUrl = mediaAttr?.url || mediaAttr?.formats?.medium?.url || mediaAttr?.formats?.small?.url;
              const imageUrl = mediaUrl ? (mediaUrl.startsWith("http") ? mediaUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${mediaUrl}`) : undefined;
              return (
                <article key={p.id} className="card rounded-xl border border-black/10 overflow-hidden group">
                  {imageUrl && (
                    <div className="relative h-44 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl} alt={title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-medium">{title}</h3>
                    {publishedAt && (
                      <p className="text-xs text-gray-500 mt-1">{new Date(publishedAt).toLocaleDateString()}</p>
                    )}
                    {excerpt && <p className="text-sm text-gray-600 mt-2 line-clamp-3">{excerpt}</p>}
                  </div>
              </article>
              );
            })}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-4xl md:text-5xl font-bold ">Frequently Asked Questions</h2>
          <p className="text-center text-gray-600 mt-2">Everything you need to know about our directory</p>
          <div className="mt-8 space-y-4">
            {faqs.map((f, i) => {
              const q = (f as any)?.attributes?.question ?? (f as any)?.question ?? "";
              const a = (f as any)?.attributes?.answer ?? (f as any)?.answer ?? "";
              return (
                <details key={f.id} className="group bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden" open={i === 0}>
                  <summary className="flex items-center justify-between px-5 py-4 cursor-pointer select-none">
                    <span className="font-semibold text-gray-800">{q}</span>
                    <svg className="w-5 h-5 text-purple-600 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>
                  {a && (
                    <div className="px-5 pb-5 pt-0 text-gray-700">
                      <p>{a}</p>
                    </div>
                  )}
                </details>
              );
            })}
          </div>
        </section>
      </Container>
      <div className="h-24" />
    </main>
  );
}

export const metadata: Metadata = {
  title: "Discover Beauty Services Near You",
  description: "Find top-rated salons, hair dressers and medical aesthetics clinics near you.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "Discover Beauty Services Near You",
    description: "Find top-rated salons, hair dressers and medical aesthetics clinics near you.",
    url: "/",
  },
};

export const dynamic = "force-static";