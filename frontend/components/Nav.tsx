"use client";
import Link from "next/link";
import Container from "@/components/Container";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
const SearchBar = dynamic(() => import("@/components/SearchBar"), { ssr: false });
import { usePathname } from "next/navigation";
import { Bars3Icon } from "@heroicons/react/24/outline";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-colors ${scrolled ? "bg-white/90 backdrop-blur border-b border-black/5" : "bg-transparent"}`}>
      <Container className="flex h-16 items-center justify-between gap-4">
      <Link href="/" aria-label="OliLii Hair and Beauty" className="flex items-center">
        <picture>
          <source srcSet="/logo-dark.svg" media="(prefers-color-scheme: dark)" />
          <img src="/logo.svg" alt="OliLii" className="h-6 md:h-8 w-auto" />
        </picture>
      </Link>
        {/* Center search bar (hidden on homepage) */}
        <div className="flex-1 max-w-2xl mx-4 hidden md:block">
          {pathname !== "/" && <SearchBar />}
        </div>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/submit" className="hidden sm:inline-flex items-center rounded-md bg-gradient-to-r from-fuchsia-500 to-blue-500 text-white px-3 py-1.5 hover:opacity-90">
            Get Listed
          </Link>
          <div className="relative" ref={menuRef}>
            <button aria-label="Menu" onClick={() => setMenuOpen((v) => !v)} className="h-9 w-9 rounded-md border border-black/10 flex items-center justify-center">
              <Bars3Icon className="w-5 h-5 text-gray-800" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-black/10 bg-white shadow-lg p-2">
                <Link href="/submit" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded hover:bg-gray-50">Get Listed</Link>
                <Link href="/blog" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded hover:bg-gray-50">Blog</Link>
                <Link href="/admin" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded hover:bg-gray-50">Login</Link>
              </div>
            )}
          </div>
        </nav>
      </Container>
    </header>
  );
}