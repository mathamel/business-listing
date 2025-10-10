"use client";
import Link from "next/link";
import Container from "@/components/Container";
import { useEffect, useState } from "react";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-colors ${scrolled ? "bg-white/90 backdrop-blur border-b border-black/5" : "bg-transparent"}`}>
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="font-semibold tracking-tight">BeautyHub</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/listings" className="hover:underline">Listings</Link>
          <Link href="/categories" className="hover:underline">Categories</Link>
          <Link href="/blog" className="hover:underline">Blog</Link>
          <Link href="/faq" className="hover:underline">FAQ</Link>
          <Link href="/submit" className="inline-flex items-center rounded-md bg-gradient-to-r from-fuchsia-500 to-blue-500 text-white px-3 py-1.5 hover:opacity-90">
            Submit
          </Link>
        </nav>
      </Container>
    </header>
  );
}