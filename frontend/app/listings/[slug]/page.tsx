import type { Metadata } from "next";
import Container from "@/components/Container";
import { apiFetch, buildStrapiQuery } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";
import { MapPinIcon, GlobeAltIcon, ArrowTopRightOnSquareIcon, PhoneIcon } from "@heroicons/react/24/outline";
import ShareButton from "@/components/ShareButton";

async function getListingBySlug(slug: string) {
  const q = buildStrapiQuery({
    "filters[slug][$eq]": slug,
    "populate[businessType][fields][0]": "name",
    "populate[businessType][fields][1]": "slug",
    "populate[services][fields][0]": "name",
    "populate[featuredImage][fields][0]": "url",
    "populate[businessHours][fields][0]": "day",
    "populate[businessHours][fields][1]": "openTime",
    "populate[businessHours][fields][2]": "closeTime",
    "populate[businessHours][fields][3]": "isClosed",
    "fields[0]": "title",
    "fields[1]": "summary",
    "fields[2]": "website",
    "fields[3]": "email",
    "fields[4]": "featured",
    "fields[5]": "addressLine1",
    "fields[6]": "addressLine2",
    "fields[7]": "city",
    "fields[8]": "district",
    "fields[9]": "state",
    "fields[10]": "postalCode",
    "fields[11]": "country",
    "fields[12]": "phone",
    "fields[13]": "enableBooking",
    "fields[14]": "imageUrl",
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
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
  const absoluteImg = imgUrl ? (imgUrl.startsWith("http") ? imgUrl : `${apiBase}${imgUrl}`) : undefined;
  const rawImageUrl = a.imageUrl || undefined;
  const fallbackImg = rawImageUrl ? (rawImageUrl.startsWith("http") ? rawImageUrl : `${siteBase}${rawImageUrl}`) : undefined;
  const heroImg = absoluteImg || fallbackImg;
  const slug = a.slug || params.slug;
  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const shareUrl = `${siteBase}/listings/${encodeURIComponent(slug)}`;
  const enableBooking = Boolean(a.enableBooking);
  const addressLine1 = a.addressLine1 || "";
  const addressLine2 = a.addressLine2 || "";
  const city = a.city || "";
  const district = a.district || "";
  const state = a.state || "";
  const postalCode = a.postalCode || "";
  const country = a.country || "";
  const addressParts = [addressLine1, addressLine2].filter(Boolean);
  const localityParts = [city, district].filter(Boolean);
  const regionParts = [state, postalCode].filter(Boolean);
  const phone = a.phone || "";
  const hours = Array.isArray(a.businessHours) ? a.businessHours : [];
  const dayOrder: Record<string, number> = { monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6, sunday: 7 };
  const dayLabel: Record<string, string> = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday" };
  const sortedHours = [...hours].sort((a: any, b: any) => (dayOrder[a?.day || "monday"] || 0) - (dayOrder[b?.day || "monday"] || 0));
  const formatTime = (t?: string) => (typeof t === "string" && t.length >= 5 ? t.slice(0,5) : t || "");

  return (
    <main className="py-10">
      <Container>
        {/* JSON-LD: LocalBusiness */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              name: title,
              url: shareUrl,
              image: absoluteImg ? [absoluteImg] : undefined,
              address: {
                "@type": "PostalAddress",
                streetAddress: [addressLine1, addressLine2].filter(Boolean).join(', '),
                addressLocality: city || undefined,
                addressRegion: state || undefined,
                postalCode: postalCode || undefined,
                addressCountry: country || undefined,
              },
              telephone: phone || undefined,
            }),
          }}
        />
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
              <ShareButton url={shareUrl} title={title} className="text-purple-600 hover:underline" />
            </div>
          </div>
          {heroImg && (
            <div className="relative w-full h-56 md:h-72 mt-6 rounded-2xl overflow-hidden border border-black/5 shadow-sm">
              {heroImg.startsWith(apiBase) ? (
                <Image src={heroImg} alt={title} fill className="object-cover" priority={false} sizes="(max-width: 768px) 100vw, 800px" />
              ) : (
                <img src={heroImg} alt={title} className="w-full h-full object-cover" />
              )}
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
            {enableBooking && (
              <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                <h3 className="font-semibold mb-4">Booking Information</h3>
                <Link href={`/listings/${encodeURIComponent(slug)}/book`} className="mt-5 inline-flex w-full h-10 items-center justify-center rounded-md bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium">
                  Book an Appointment
                </Link>
              </div>
            )}

            {(addressLine1 || city || state || postalCode || country || a.website) && (
              <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                <h3 className="font-semibold mb-4">Information</h3>
                <div className="text-sm text-gray-700 space-y-6">
                  {a.website && (
                    <div className="flex items-center gap-2">
                      <GlobeAltIcon className="w-4 h-4 text-purple-600" />
                      <a href={a.website} target="_blank" rel="noreferrer" className="text-purple-600 hover:underline inline-flex items-center gap-1">
                        Website
                        <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                  {phone && (
                    <div className="flex items-center gap-2">
                      <PhoneIcon className="w-4 h-4 text-purple-600" />
                      <a href={`tel:${phone}`} className="text-purple-600 hover:underline">{phone}</a>
                    </div>
                  )}
                  {a.email && (
                    <div><span className="font-medium">Email: </span><a href={`mailto:${a.email}`} className="text-purple-600 hover:underline">{a.email}</a></div>
                  )}
                  {(addressParts.length > 0 || localityParts.length > 0 || regionParts.length > 0 || country) && (
                    <div className="space-y-3">
                      {addressParts.length > 0 && (
                        <div className="flex items-start gap-2">
                          <MapPinIcon className="w-4 h-4 mt-0.5 text-purple-600" />
                          <div>{addressParts.join(", ")}</div>
                        </div>
                      )}
                      {localityParts.length > 0 && <div className="ml-6">{localityParts.join(", ")}</div>}
                      {regionParts.length > 0 && <div className="ml-6">{regionParts.join(" ")}</div>}
                      {country && <div className="ml-6">{country}</div>}
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>

          {/* Business Hours */}
          {sortedHours.length > 0 && (
            <aside className="space-y-6 md:col-start-3">
              <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                <h3 className="font-semibold mb-4">Business Hours</h3>
                <div className="text-sm text-gray-700 divide-y divide-black/5">
                  {sortedHours.map((h: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between py-2">
                      <span>{dayLabel[h?.day || "monday"]}</span>
                      <span className="text-gray-600">
                        {h?.isClosed ? "Closed" : `${formatTime(h?.openTime)} – ${formatTime(h?.closeTime)}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </section>
      </Container>
    </main>
  );
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const q = new URLSearchParams({
    "filters[slug][$eq]": params.slug,
    "fields[0]": "title",
    "fields[1]": "summary",
  }).toString();
  try {
    const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
    const res = await fetch(`${api}/api/listings?${q}`, { next: { revalidate: 300 } });
    const json = await res.json();
    const item = Array.isArray(json?.data) ? json.data[0] : null;
    const a = item?.attributes || item || {};
    const title = a.title ? `${a.title}` : "Listing";
    const description = a.summary || "View listing details on BeautyHub";
    return {
      title,
      description,
      alternates: { canonical: `/listings/${encodeURIComponent(params.slug)}` },
      openGraph: { title, description, url: `/listings/${encodeURIComponent(params.slug)}` },
      twitter: { title, description },
    };
  } catch {
    return { title: "Listing", description: "View listing details on BeautyHub" };
  }
}
