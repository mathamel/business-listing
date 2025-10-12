"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Option = { label: string; value: string };
type CityOption = { label: string; city: string; state?: string };

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [typeOptions, setTypeOptions] = useState<Option[]>([]);
  const [selectedType, setSelectedType] = useState<Option | null>(null);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [locationQuery, setLocationQuery] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const cityRef = useRef<HTMLDivElement | null>(null);
  const [selectedCity, setSelectedCity] = useState<CityOption | null>(null);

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
      const t = e.target as Node;
      if (!dropdownRef.current.contains(t)) setOpen(false);
      if (cityRef.current && !cityRef.current.contains(t)) setCityOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // Fetch city suggestions (dedup by city+state)
  useEffect(() => {
    const id = setTimeout(async () => {
      const q = locationQuery.trim();
      if (q.length < 2) { setCityOptions([]); return; }
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
        const url = `${base}/api/listings?filters[city][$containsi]=${encodeURIComponent(q)}&fields[0]=city&fields[1]=state&pagination[pageSize]=50`;
        const res = await fetch(url, { cache: "no-store" });
        const json = await res.json();
        const seen = new Set<string>();
        const opts: CityOption[] = (json?.data || [])
          .map((r: any) => ({ city: r.attributes?.city || r.city, state: r.attributes?.state || r.state }))
          .filter((r: any) => r.city)
          .map((r: any) => ({ label: r.state ? `${r.city}, ${r.state}` : r.city, city: r.city, state: r.state }))
          .filter((opt: CityOption) => {
            const key = `${opt.city}|${opt.state || ""}`.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .slice(0, 8);
        setCityOptions(opts);
        setCityOpen(true);
      } catch {
        setCityOptions([]);
      }
    }, 200);
    return () => clearTimeout(id);
  }, [locationQuery]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (selectedType?.value) params.set("type", selectedType.value);
    if (selectedCity?.city) params.set("city", selectedCity.city);
    if (selectedCity?.state) params.set("state", selectedCity.state);
    const qs = params.toString();
    router.push(qs ? `/listings?${qs}` : "/listings");
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex items-center gap-2 bg-white/90 backdrop-blur rounded-full border border-black/10 shadow-sm px-2 py-1 overflow-visible min-w-0">
        {/* Type dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button type="button" onClick={() => setOpen((v) => !v)} className="w-40 sm:w-44 text-left px-4 py-2 rounded-full hover:bg-white whitespace-nowrap truncate">
            {selectedType ? selectedType.label : "All types"}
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

        {/* City lookup */}
        <div className="relative" ref={cityRef}>
          <input
            aria-label="City"
            value={locationQuery}
            onChange={(e) => { setLocationQuery(e.target.value); setSelectedCity(null); }}
            onFocus={() => cityOptions.length > 0 && setCityOpen(true)}
            placeholder="City"
            className="w-36 sm:w-40 bg-transparent border-0 outline-none px-2 py-2 placeholder-gray-400"
          />
          {cityOpen && cityOptions.length > 0 && (
            <div className="absolute left-0 mt-2 w-64 max-h-64 overflow-auto rounded-2xl border border-black/10 bg-white shadow-lg z-20">
              {cityOptions.map((opt) => (
                <button key={`${opt.city}-${opt.state}`} type="button" className="w-full text-left px-4 py-2 hover:bg-gray-50" onClick={() => { setSelectedCity(opt); setLocationQuery(opt.label); setCityOpen(false); }}>
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <span className="hidden sm:block h-6 w-px bg-black/10" />

        {/* Query input */}
        <input
          aria-label="Search listings"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search salons, services, names..."
          className="flex-1 min-w-0 bg-transparent border-0 outline-none px-2 py-2 placeholder-gray-400"
        />

        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-500 to-blue-500 text-white px-7 py-2 font-medium hover:opacity-90"
        >
          Search
        </button>
      </div>
    </form>
  );
}


