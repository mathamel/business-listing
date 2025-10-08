import Container from "@/components/Container";
import { apiFetch } from "@/lib/api";

type Category = { id:number; attributes:{ name:string; slug?:string } };
async function getCategories(): Promise<{ data: Category[] }> {
  return apiFetch(`/api/categories?sort=name:asc`);
}

export default async function CategoriesPage() {
  let cats: Category[] = [];
  try { const res = await getCategories(); cats = res.data || []; } catch {}
  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">Categories</h1>
        <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
          {cats.length === 0 && <li className="text-gray-600">No categories yet.</li>}
          {cats.map(c => <li key={c.id} className="rounded-md border border-black/10 p-3">{c.attributes.name}</li>)}
        </ul>
      </Container>
    </main>
  );
}