import Container from "@/components/Container";
import ListingCard from "@/components/ListingCard";
import { apiFetch, buildStrapiQuery } from "@/lib/api";

type Listing = { id:number; attributes?:{ title?:string; summary?:string; featured?:boolean; slug?:string } };

async function getFeatured(): Promise<{ data: Listing[] }> {
  const q = buildStrapiQuery({
    "filters[featured][$eq]": true,
    "fields[0]": "title",
    "fields[1]": "summary",
    "pagination[pageSize]": 6,
    sort: "title:asc",
  });
  return apiFetch(`/api/listings${q}`);
}
export default async function Home() {
  let featured: Listing[] = [];
  try { const res = await getFeatured(); featured = res.data || []; } catch {}
  return (
    <main className="pb-10">
      <Container>
        <section className="text-center py-16 hero-gradient rounded-2xl mt-8">
          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight">
            Discover the best beauty services near you
          </h1>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            Find salons, clinics, and beauty professionals. Submit your listing to be featured.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <a href="/listings" className="inline-flex items-center rounded-md bg-gradient-to-r from-fuchsia-500 to-blue-500 text-white px-4 py-2 hover:opacity-90">
              Explore Listings
            </a>
            <a href="/submit" className="inline-flex items-center rounded-md border border-black/10 px-4 py-2 hover:bg-gray-50">
              Submit a Listing
            </a>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-semibold">Featured</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.length === 0 && <p className="text-gray-600">No featured items yet.</p>}
            {featured.map((l) => {
              const title = (l as any)?.attributes?.title ?? (l as any)?.title ?? "Untitled";
              const summary = (l as any)?.attributes?.summary ?? (l as any)?.summary ?? "";
              return (
                <div key={l.id} className="card rounded-xl">
                  <ListingCard title={title} summary={summary} />
                </div>
              );
            })}
          </div>
        </section>
      </Container>
    </main>
  );
}