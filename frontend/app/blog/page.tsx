import Container from "@/components/Container";
import { apiFetch, buildStrapiQuery } from "@/lib/api";
import Link from "next/link";
import type { Metadata } from "next";

type Post = { id:number; attributes?:{ title?:string; slug?:string; excerpt?:string } };
async function getPosts(): Promise<{ data: Post[] }> {
  const q = buildStrapiQuery({ "populate[featuredImage][fields][0]": "url", "pagination[pageSize]": 12, sort: "publishedAt:desc" });
  return apiFetch(`/api/posts${q}`);
}

export const metadata: Metadata = {
  title: "Latest Beauty Tips & News",
  description: "Read the latest posts from BeautyHub.",
  alternates: { canonical: "/blog" },
  openGraph: { title: "Latest Beauty Tips & News", description: "Read the latest posts from BeautyHub.", url: "/blog" },
  twitter: { title: "Latest Beauty Tips & News", description: "Read the latest posts from BeautyHub." },
};

export default async function BlogPage() {
  let posts: Post[] = [];
  try { const res = await getPosts(); posts = res.data || []; } catch {}
  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">Blog</h1>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.length === 0 && <p className="text-gray-600">No posts yet.</p>}
          {posts.map(p => {
            const a: any = p?.attributes || (p as any);
            const title = a?.title ?? "Untitled";
            const excerpt = a?.excerpt ?? "";
            const mediaAttr = a?.featuredImage?.data?.attributes || a?.featuredImage;
            const mediaUrl = mediaAttr?.url || mediaAttr?.formats?.medium?.url || mediaAttr?.formats?.small?.url;
            const imageUrl = mediaUrl ? (mediaUrl.startsWith("http") ? mediaUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${mediaUrl}`) : undefined;
            const slug = a?.slug || (a?.title ? a.title.toLowerCase().replace(/\s+/g, "-") : "post");
            return (
              <Link key={p.id} href={`/blog/${encodeURIComponent(slug)}`} className="card rounded-xl border border-black/10 overflow-hidden group block">
                {imageUrl && (
                  <div className="relative h-44 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt={title} loading="lazy" width={800} height={300} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="font-medium">{title}</h3>
                  {a?.publishedAt && (
                    <p className="text-xs text-gray-500 mt-1">{new Date(a.publishedAt).toLocaleDateString()}</p>
                  )}
                  {excerpt && <p className="text-sm text-gray-600 mt-2 line-clamp-3">{excerpt}</p>}
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </main>
  );
}