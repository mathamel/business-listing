"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Option = { label: string; value: string };

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [typeOptions, setTypeOptions] = useState<Option[]>([]);
  const [selectedType, setSelectedType] = useState<Option | null>(null);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    async function loadTypes() {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
        const url = `${base}/api/business-types?fields[0]=name&fields[1]=slug&pagination[pageSize]=100`;
        const res = await fetch(url, { cache: "no-store" });
        const json = await res.json();
        const opts: Option[] = (json?.data || []).map((t: any) => ({
          label: t.attributes?.name || t.name,
          value: t.attributes?.slug || t.slug,
        }));
        setTypeOptions(opts);
      } catch {}
    }
    loadTypes();
  }, []);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (selectedType?.value) params.set("type", selectedType.value);
    const qs = params.toString();
    router.push(qs ? `/listings?${qs}` : "/listings");
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl mx-auto">
      <div className="flex items-center gap-2 bg-white/90 backdrop-blur rounded-full border border-black/10 shadow-sm px-2 py-1 overflow-visible">
        {/* Type dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button type="button" onClick={() => setOpen((v) => !v)} className="w-48 sm:w-56 text-left px-4 py-2 rounded-full hover:bg-white">
            {selectedType ? selectedType.label : "All business types"}
          </button>
          {open && (
            <div className="absolute left-0 mt-2 w-72 max-h-72 overflow-auto rounded-2xl border border-black/10 bg-white shadow-lg z-20">
              <button type="button" className="w-full text-left px-4 py-2 hover:bg-gray-50" onClick={() => { setSelectedType(null); setOpen(false); }}>
                All business types
              </button>
              <div className="divide-y divide-black/5">
                {typeOptions.map((opt) => (
                  <button key={opt.value} type="button" className="w-full text-left px-4 py-2 hover:bg-gray-50" onClick={() => { setSelectedType(opt); setOpen(false); }}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <span className="hidden sm:block h-6 w-px bg-black/10" />

        {/* Query input */}
        <input
          aria-label="Search listings"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for salons, treatments, or locations..."
          className="flex-1 bg-transparent border-0 outline-none px-2 py-2 placeholder-gray-400"
        />

        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-500 to-blue-500 text-white px-5 py-2 font-medium hover:opacity-90"
        >
          Search
        </button>
      </div>
    </form>
  );
}


