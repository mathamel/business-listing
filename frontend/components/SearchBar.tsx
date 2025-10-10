"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
      <div className="flex-1 relative">
        <input
          aria-label="Search listings"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for salons, treatments, or locations..."
          className="w-full pl-4 pr-4 py-3 rounded-full border border-black/10 bg-white/90 backdrop-blur placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
        />
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-500 to-blue-500 text-white px-6 py-3 font-medium hover:opacity-90"
      >
        Search
      </button>
    </form>
  );
}


