"use client";
import Container from "@/components/Container";
import { useState } from "react";

export default function SubmitPage() {
  const [state, setState] = useState<"idle"|"submitting"|"success"|"error">("idle");
  const [message, setMessage] = useState("");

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
        <h1 className="text-2xl font-semibold">Submit a Listing</h1>
        <form
          className="mt-6 space-y-4 max-w-2xl"
          onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget as HTMLFormElement); await onSubmit(fd); }}
          encType="multipart/form-data"
          autoComplete="off"
          data-lpignore="true"
          suppressHydrationWarning
        >
          <div>
            <label className="block text-sm font-medium">Title</label>
            <input name="title" required className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Featured Image</label>
            <input name="featuredImage" type="file" accept="image/*" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Summary</label>
            <textarea name="summary" rows={3} className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Website</label>
              <input name="website" type="url" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium">Email</label>
              <input name="email" type="email" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium">Phone</label>
              <input name="phone" type="tel" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium">Address</label>
            <input name="addressLine1" placeholder="Address line 1" className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
            <input name="addressLine2" placeholder="Address line 2 (optional)" className="mt-2 w-full rounded-md border border-black/10 px-3 py-2" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <input name="city" placeholder="City" className="w-full rounded-md border border-black/10 px-3 py-2" />
              <input name="district" placeholder="District" className="w-full rounded-md border border-black/10 px-3 py-2" />
              <input name="state" placeholder="State / Province" className="w-full rounded-md border border-black/10 px-3 py-2" />
              <input name="postalCode" placeholder="Postal code" className="w-full rounded-md border border-black/10 px-3 py-2" />
              <input name="country" placeholder="Country" className="w-full rounded-md border border-black/10 px-3 py-2" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input id="enableBooking" name="enableBooking" type="checkbox" className="h-4 w-4" />
            <label htmlFor="enableBooking" className="text-sm">Enable booking for this listing</label>
          </div>
          <button type="submit" disabled={state==="submitting"} className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 hover:bg-black/85 disabled:opacity-50">
            {state==="submitting" ? "Submitting..." : "Submit"}
          </button>
          {message && <p className="text-sm text-gray-700">{message}</p>}
        </form>
      </Container>
    </main>
  );
}