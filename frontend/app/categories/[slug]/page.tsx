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


