import Container from "@/components/Container";
import SearchBar from "@/components/SearchBar";
import { apiFetch, buildStrapiQuery } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";

async function getListingBySlug(slug: string) {
  const q = buildStrapiQuery({
    "filters[slug][$eq]": slug,
    "populate[businessType][fields][0]": "name",
    "populate[businessType][fields][1]": "slug",
    "populate[services][fields][0]": "name",
    "populate[featuredImage][fields][0]": "url",
    "fields[0]": "title",
    "fields[1]": "summary",
    "fields[2]": "website",
    "fields[3]": "email",
    "fields[4]": "featured",
  });
  const data = await apiFetch<{ data: any[] }>(`/api/listings${q}`);
  return Array.isArray(data.data) ? data.data[0] : null;
}

export default async function ListingPage({ params }: { params: { slug: string } }) {
  const listing = await getListingBySlug(params.slug);
  if (!listing) return (
    <Container>
      <div className="py-24 text-center">
        <h1 className="text-3xl font-bold">Listing not found</h1>
        <p className="mt-2 text-gray-600">The listing you are looking for doesn&apos;t exist.</p>
        <Link href="/listings" className="inline-block mt-6 text-purple-600 hover:underline">Back to listings</Link>
      </div>
    </Container>
  );

  const a = (listing as any).attributes || listing;
  const title = a.title || "Untitled";
  const summary = a.summary || "";
  const businessType = a.businessType?.data?.attributes?.name || a.businessType?.name || undefined;
  const businessTypeSlug = a.businessType?.data?.attributes?.slug || a.businessType?.slug || undefined;
  const services = (a.services?.data || a.services || []).map((s: any) => s.attributes?.name || s.name).filter(Boolean);
  const featuredImage = a.featuredImage?.data?.attributes || a.featuredImage;
  const imgUrl = featuredImage?.formats?.large?.url || featuredImage?.formats?.medium?.url || featuredImage?.url;
  const absoluteImg = imgUrl ? (imgUrl.startsWith("http") ? imgUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${imgUrl}`) : undefined;
  const slug = a.slug || params.slug;
  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const shareUrl = `${siteBase}/listings/${encodeURIComponent(slug)}`;

  return (
    <main className="py-10">
      <Container>
        <div className="hero-gradient rounded-2xl p-6 mb-6">
          <SearchBar />
        </div>
        {/* Header */}
        <section>
          {businessType && (
            <div className="mb-2">
              {businessTypeSlug ? (
                <Link href={`/types/${encodeURIComponent(businessTypeSlug)}`} className="text-xs font-medium text-purple-600 bg-purple-100 px-3 py-1 rounded-full hover:bg-purple-200">{businessType}</Link>
              ) : (
                <span className="text-xs font-medium text-purple-600 bg-purple-100 px-3 py-1 rounded-full">{businessType}</span>
              )}
            </div>
          )}
          {a.category?.data?.attributes?.name && (
            <div className="mb-2">
              <Link href={`/categories/${encodeURIComponent(a.category?.data?.attributes?.slug || a.category?.slug || "")}`} className="text-xs font-medium text-purple-700 bg-purple-100 px-3 py-1 rounded-full hover:bg-purple-200">
                {a.category?.data?.attributes?.name || a.category?.name}
              </Link>
            </div>
          )}
          <h1 className="text-4xl md:text-5xl font-bold ">{title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-600">
            <span className="inline-flex items-center gap-1"><span className="text-yellow-500">★</span> 4.7 • 145 reviews</span>
            <div className="flex items-center gap-3">
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer" className="text-purple-600 hover:underline">Share</a>
              <a href={shareUrl} className="text-gray-500 hover:underline" target="_blank" rel="noreferrer">Open</a>
            </div>
          </div>
          {absoluteImg && (
            <div className="relative w-full h-56 md:h-72 mt-6 rounded-2xl overflow-hidden border border-black/5 shadow-sm">
              <Image src={absoluteImg} alt={title} fill className="object-cover" />
            </div>
          )}
        </section>

        {/* Main content */}
        <section className="mt-10 grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
              <h2 className="text-xl font-semibold">About</h2>
              {summary ? (
                <p className="mt-3 text-gray-700 leading-7">{summary}</p>
              ) : (
                <p className="mt-3 text-gray-500">No description provided.</p>
              )}
            </div>
            {services?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                <h2 className="text-xl font-semibold">Services Offered</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {services.map((s: string) => (
                    <span key={s} className="px-3 py-1 rounded-full text-sm bg-purple-50 text-purple-700 border border-purple-100">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
              <h3 className="font-semibold mb-4">Booking Information</h3>
              <div className="space-y-3 text-sm text-gray-700">
                {a.website && (
                  <div><span className="font-medium">Website: </span><a href={a.website} target="_blank" rel="noreferrer" className="text-purple-600 hover:underline">{a.website}</a></div>
                )}
                {a.email && (
                  <div><span className="font-medium">Email: </span><a href={`mailto:${a.email}`} className="text-purple-600 hover:underline">{a.email}</a></div>
                )}
                <div><span className="font-medium">Hours: </span>Mon–Sat: 9AM–8PM</div>
              </div>
              <button className="mt-5 w-full h-10 rounded-md bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium">Book an Appointment</button>
            </div>
          </aside>
        </section>
      </Container>
    </main>
  );
}
