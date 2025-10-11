import Container from "@/components/Container";
import { apiFetch, buildStrapiQuery } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";

async function getListingBySlug(slug: string) {
  const q = buildStrapiQuery({
    "filters[slug][$eq]": slug,
    "populate[businessType][fields][0]": "name",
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
  const services = (a.services?.data || a.services || []).map((s: any) => s.attributes?.name || s.name).filter(Boolean);
  const featuredImage = a.featuredImage?.data?.attributes || a.featuredImage;
  const imgUrl = featuredImage?.formats?.large?.url || featuredImage?.formats?.medium?.url || featuredImage?.url;
  const absoluteImg = imgUrl ? (imgUrl.startsWith("http") ? imgUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${imgUrl}`) : undefined;

  return (
    <main className="pb-16">
      <div className="relative">
        {absoluteImg ? (
          <div className="relative h-80 md:h-96 w-full overflow-hidden">
            <Image src={absoluteImg} alt={title} fill className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent" />
          </div>
        ) : (
          <div className="h-40 bg-gradient-to-r from-purple-100 to-pink-100" />
        )}
      </div>

      <Container>
        <div className="-mt-16 md:-mt-20 relative z-10">
          <div className="bg-white rounded-3xl shadow-sm border border-black/5 p-6 md:p-8">
            {businessType && (
              <div className="mb-3"><span className="text-sm font-medium text-purple-600 bg-purple-100 px-3 py-1 rounded-full">{businessType}</span></div>
            )}
            <h1 className="text-4xl md:text-5xl font-bold ">{title}</h1>
            <div className="mt-3 flex items-center gap-3 text-sm text-gray-600">
              <span className="inline-flex items-center gap-1"><span className="text-yellow-500">★</span> 4.7</span>
              <span>145 reviews</span>
            </div>
            {summary && <p className="mt-6 text-gray-700 leading-7">{summary}</p>}

            {services?.length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold mb-3">Services Offered</h2>
                <div className="flex flex-wrap gap-2">
                  {services.map((s: string) => (
                    <span key={s} className="px-3 py-1 rounded-full text-sm bg-purple-50 text-purple-700 border border-purple-100">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="mt-6 md:mt-8">
          <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-5">
            <h3 className="font-semibold mb-4">Information</h3>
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
      </Container>
    </main>
  );
}
