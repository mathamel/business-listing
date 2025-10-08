import Container from "@/components/Container";
import { apiFetch, buildStrapiQuery } from "@/lib/api";

type Listing = { id:number; attributes?:{ title?:string; summary?:string; featured?:boolean; slug?:string } };
async function getListings(): Promise<{ data: Listing[] }> {
  const query = buildStrapiQuery({
    "fields[0]": "title",
    "fields[1]": "summary",
    "pagination[pageSize]": 24,
    sort: "title:asc",
  });
  return apiFetch(`/api/listings${query}`);
}

export default async function ListingsPage() {
  let listings: Listing[] = [];
  try { const res = await getListings(); listings = res.data || []; } catch {}

  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">All Listings</h1>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.length === 0 && <p className="text-gray-600">No listings yet.</p>}
          {listings.map(l => {
            const title = (l as any)?.attributes?.title ?? (l as any)?.title ?? "Untitled";
            const summary = (l as any)?.attributes?.summary ?? (l as any)?.summary ?? "";
            return (
            <article key={l.id} className="rounded-lg border border-black/10 p-4">
              <h3 className="font-medium">{title}</h3>
              {summary && <p className="text-sm text-gray-600 mt-1">{summary}</p>}
            </article>
            );
          })}
        </div>
      </Container>
    </main>
  );
}