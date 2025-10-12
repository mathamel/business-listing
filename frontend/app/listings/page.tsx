import Container from "@/components/Container";
import ListingCard from "@/components/ListingCard";
import { apiFetch, buildStrapiQuery } from "@/lib/api";

type Listing = { id:number; attributes?:{ title?:string; summary?:string; featured?:boolean; slug?:string } };
async function getListings(search?: string, type?: string, city?: string, state?: string): Promise<{ data: Listing[] }> {
  const params: Record<string, unknown> = {
    "populate[businessType][fields][0]": "name",
    "populate[category][fields][0]": "name",
    "populate[category][fields][1]": "slug",
    "populate[featuredImage][fields][0]": "url",
    "pagination[pageSize]": 24,
    sort: "createdAt:desc",
  };
  if (search) {
    params["filters[$or][0][title][$containsi]"] = search;
    params["filters[$or][1][summary][$containsi]"] = search;
  }
  if (type) {
    params["filters[businessType][slug][$eq]"] = type;
  }
  if (city) {
    params["filters[city][$containsi]"] = city;
  }
  if (state) {
    params["filters[state][$containsi]"] = state;
  }
  const query = buildStrapiQuery(params);
  return apiFetch(`/api/listings${query}`);
}

export default async function ListingsPage({ searchParams }: { searchParams?: { [key: string]: string | string[] | undefined } }) {
  const search = typeof searchParams?.search === "string" ? searchParams?.search : undefined;
  const type = typeof searchParams?.type === "string" ? searchParams?.type : undefined;
  const city = typeof searchParams?.city === "string" ? searchParams?.city : undefined;
  const state = typeof searchParams?.state === "string" ? searchParams?.state : undefined;
  let listings: Listing[] = [];
  try { const res = await getListings(search, type, city, state); listings = res.data || []; } catch {}

  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">{search ? `Results for "${search}"` : "All Listings"}</h1>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.length === 0 && <p className="text-gray-600">No listings found.</p>}
          {listings.map((l) => {
            const a = (l as any)?.attributes || (l as any);
            const title = a.title || "Untitled";
            const summary = a.summary || "";
            const slug = a.slug || title.toLowerCase().replace(/\s+/g, '-');
            const mediaAttr = a.featuredImage?.data?.attributes;
            const media = mediaAttr?.formats?.medium?.url || mediaAttr?.url;
            const imageUrl = media ? (media.startsWith("http") ? media : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${media}`) : a.imageUrl;
            const businessTypeName = a.businessType?.data?.attributes?.name || a.businessType?.name;
            const categoryName = a.category?.data?.attributes?.name || a.category?.name;
            const categorySlug = a.category?.data?.attributes?.slug || a.category?.slug;
            return (
              <ListingCard key={l.id} title={title} summary={summary} featuredImage={a.featuredImage} featuredImageUrl={imageUrl} businessTypeName={businessTypeName} category={categoryName} categoryHref={categorySlug ? `/categories/${encodeURIComponent(categorySlug)}` : undefined} href={`/listings/${encodeURIComponent(slug)}`} />
            );
          })}
        </div>
      </Container>
    </main>
  );
}