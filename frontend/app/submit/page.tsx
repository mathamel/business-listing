"use client";
import Container from "@/components/Container";
import { useEffect, useState } from "react";

export default function SubmitPage() {
  const [state, setState] = useState<"idle"|"submitting"|"success"|"error">("idle");
  const [message, setMessage] = useState("");
  const [businessTypes, setBusinessTypes] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
    Promise.all([
      fetch(`${base}/api/business-types?fields[0]=name&sort=name:asc&pagination[pageSize]=100`).then(r => r.json()).catch(() => ({ data: [] })),
      fetch(`${base}/api/services?fields[0]=name&sort=name:asc&pagination[pageSize]=200`).then(r => r.json()).catch(() => ({ data: [] })),
    ]).then(([bt, sv]) => {
      setBusinessTypes(bt?.data || []);
      setServices(sv?.data || []);
    });
  }, []);

  async function onSubmit(formData: FormData) {
    setState("submitting"); setMessage("");
    try {
      const res = await fetch("/api/submit-listing", { method: "POST", body: formData });
      if (!res.ok) throw new Error(await res.text());
      setState("success"); setMessage("Submitted. Pending review.");
    } catch (e:any) { setState("error"); setMessage(e?.message || "Failed"); }
  }

  return (
    <main className="py-10">
      <Container>
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold ">Submit Your Business</h1>
          <p className="text-gray-600 mt-2">Join our directory and reach thousands of potential customers</p>
        </div>
        <form
          className="mt-8 max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-black/5 p-6 md:p-8 space-y-6"
          onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget as HTMLFormElement); await onSubmit(fd); }}
          encType="multipart/form-data"
          autoComplete="off"
          data-lpignore="true"
          suppressHydrationWarning
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Business Name *</label>
              <input name="title" placeholder="Your Business Name" required className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
            </div>
            <div>
              <label className="block text-sm font-medium">Featured Image</label>
              <input name="featuredImage" type="file" accept="image/*" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium">Business Type</label>
              <select name="businessTypeId" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400">
                <option value="">Select a business type</option>
                {businessTypes.map((bt: any) => {
                  const id = bt.id ?? bt.documentId;
                  const name = bt.name ?? bt.attributes?.name ?? "Untitled";
                  return <option key={id} value={bt.id}>{name}</option>;
                })}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Services Offered</label>
              <div className="mt-2 grid grid-cols-2 gap-2 max-h-40 overflow-auto rounded-xl border border-black/10 p-3">
                {services.map((sv: any) => {
                  const id = sv.id;
                  const name = sv.name ?? sv.attributes?.name ?? "Untitled";
                  return (
                    <label key={id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="serviceIds[]" value={id} className="h-4 w-4" />
                      <span>{name}</span>
                    </label>
                  );
                })}
                {services.length === 0 && (
                  <span className="text-xs text-gray-500">No services available</span>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium">Website</label>
              <input name="website" type="url" placeholder="www.yourbusiness.com" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
            </div>
            <div>
              <label className="block text-sm font-medium">Email</label>
              <input name="email" type="email" placeholder="your@email.com" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
            </div>
            <div>
              <label className="block text-sm font-medium">Phone</label>
              <input name="phone" type="tel" placeholder="(555) 123-4567" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium">Business Description</label>
            <textarea name="summary" rows={4} placeholder="Tell us about your business…" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
          </div>
          <div>
            <label className="block text-sm font-medium">Address *</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
              <div className="md:col-span-2">
                <label className="block text-xs text-gray-600">Address line 1</label>
                <input name="addressLine1" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-gray-600">Address line 2 (optional)</label>
                <input name="addressLine2" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-600">City</label>
                <input name="city" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-600">District</label>
                <input name="district" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-600">State / Province</label>
                <input name="state" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-600">Postal code</label>
                <input name="postalCode" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-gray-600">Country</label>
                <input name="country" className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input id="enableBooking" name="enableBooking" type="checkbox" className="h-4 w-4" />
            <label htmlFor="enableBooking" className="text-sm">Enable booking for this listing</label>
          </div>
          <button type="submit" disabled={state==="submitting"} className="inline-flex w-full md:w-auto items-center justify-center rounded-md bg-gradient-to-r from-purple-600 to-pink-600 text-white px-5 py-2 font-medium hover:opacity-90 disabled:opacity-50">
            {state==="submitting" ? "Submitting..." : "Submit Listing"}
          </button>
          {message && <p className={`text-sm ${state === "success" ? "text-green-600" : state === "error" ? "text-red-600" : "text-gray-700"}`}>{message}</p>}
        </form>
      </Container>
    </main>
  );
}