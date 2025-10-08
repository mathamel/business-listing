import Container from "@/components/Container";
import { apiFetch, buildStrapiQuery } from "@/lib/api";

type Post = { id:number; attributes?:{ title?:string; slug?:string; excerpt?:string } };
async function getPosts(): Promise<{ data: Post[] }> {
  const q = buildStrapiQuery({ "pagination[pageSize]": 10, sort: "publishedAt:desc" });
  return apiFetch(`/api/posts${q}`);
}

export default async function BlogPage() {
  let posts: Post[] = [];
  try { const res = await getPosts(); posts = res.data || []; } catch {}
  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">Blog</h1>
        <div className="mt-6 space-y-6">
          {posts.length === 0 && <p className="text-gray-600">No posts yet.</p>}
          {posts.map(p => {
            const title = p?.attributes?.title ?? "Untitled";
            const excerpt = p?.attributes?.excerpt ?? "";
            return (
              <article key={p.id} className="border border-black/10 rounded-md p-4">
                <h3 className="font-medium">{title}</h3>
                {excerpt && <p className="text-sm text-gray-600 mt-1">{excerpt}</p>}
              </article>
            );
          })}
        </div>
      </Container>
    </main>
  );
}