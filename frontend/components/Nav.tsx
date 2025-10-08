import Link from "next/link";
import Container from "@/components/Container";

export default function Nav() {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-black/5">
      <Container className="flex h-14 items-center justify-between">
        <Link href="/" className="font-semibold tracking-tight">BeautyHub</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/listings" className="hover:underline">Listings</Link>
          <Link href="/categories" className="hover:underline">Categories</Link>
          <Link href="/blog" className="hover:underline">Blog</Link>
          <Link href="/faq" className="hover:underline">FAQ</Link>
          <Link href="/submit" className="inline-flex items-center rounded-md bg-black text-white px-3 py-1.5 hover:bg-black/85">
            Submit
          </Link>
        </nav>
      </Container>
    </header>
  );
}