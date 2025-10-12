import Container from "@/components/Container";
import { apiFetch, buildStrapiQuery } from "@/lib/api";
import Image from "next/image";

async function getPost(slug: string) {
  const q = buildStrapiQuery({
    "filters[slug][$eq]": slug,
    "populate[featuredImage][fields][0]": "url",
    "fields[0]": "title",
    "fields[1]": "excerpt",
    "fields[2]": "content",
    "fields[3]": "publishedAt",
  });
  const res = await apiFetch<{ data: any[] }>(`/api/posts${q}`);
  return Array.isArray(res.data) ? res.data[0] : null;
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) {
    return (
      <main className="py-10">
        <Container>
          <h1 className="text-2xl font-semibold">Post not found</h1>
        </Container>
      </main>
    );
  }
  const a = (post as any).attributes || post;
  const title = a.title || "Untitled";
  const mediaAttr = a.featuredImage?.data?.attributes || a.featuredImage;
  const mediaUrl = mediaAttr?.url || mediaAttr?.formats?.large?.url || mediaAttr?.formats?.medium?.url;
  const imageUrl = mediaUrl ? (mediaUrl.startsWith("http") ? mediaUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337"}${mediaUrl}`) : undefined;
  const content: string = typeof a?.content === "string" ? a.content : "";
  const isHtml = /<\s*\w+[^>]*>/i.test(content);
  function renderMarkdownToHtml(md: string): string {
    // escape basic HTML to avoid accidental tags, we'll add back known markdown as HTML
    let s = md
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    // images ![alt](src)
    s = s.replace(/!\[([^\]]*)\]\((https?:[^\s)]+)\)/g, '<img alt="$1" src="$2" class="my-4 rounded-lg" />');
    // bold **text**
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // italic *text*
    s = s.replace(/(^|[^*])\*(?!\*)([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
    // inline code `code`
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    // links [text](url)
    s = s.replace(/\[([^\]]+)\]\((https?:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
    // headings
    s = s.replace(/^######\s+(.+)$/gm, '<h6>$1</h6>')
         .replace(/^#####\s+(.+)$/gm, '<h5>$1</h5>')
         .replace(/^####\s+(.+)$/gm, '<h4>$1</h4>')
         .replace(/^###\s+(.+)$/gm, '<h3>$1</h3>')
         .replace(/^##\s+(.+)$/gm, '<h2>$1</h2>')
         .replace(/^#\s+(.+)$/gm, '<h1>$1</h1>');
    // paragraphs: split on blank lines (allowing spaces) and preserve single line breaks
    const parts = s
      .split(/\r?\n\s*\r?\n+/)
      .map(p => `<p>${p.trim().replace(/\r?\n/g, '<br/>')}</p>`);
    return parts.join('\n');
  }

  return (
    <main className="py-10">
      <Container>
        <h1 className="text-4xl font-bold">{title}</h1>
        {a?.publishedAt && (
          <p className="text-sm text-gray-500 mt-2">{new Date(a.publishedAt).toLocaleDateString()}</p>
        )}
        {imageUrl && (
          <div className="relative w-full h-64 md:h-96 mt-6 rounded-2xl overflow-hidden border border-black/5">
            <Image src={imageUrl} alt={title} fill className="object-cover" />
          </div>
        )}
        {content && (
          <article className="prose max-w-none mt-8">
            {isHtml ? (
              (() => {
                const hasBlocks = /<(p|h1|h2|h3|h4|h5|h6|ul|ol|li|div|br)\b/i.test(content);
                const html = hasBlocks
                  ? content
                  : `<p>${content.replace(/\n/g, "<br/>")}</p>`; // respect single line breaks for plain HTML strings
                return <div dangerouslySetInnerHTML={{ __html: html }} />;
              })()
            ) : (
              <div dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(content) }} />
            )}
          </article>
        )}
      </Container>
    </main>
  );
}


