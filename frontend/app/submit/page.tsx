"use client";
import Container from "@/components/Container";
import { useState } from "react";

export default function SubmitPage() {
  const [state, setState] = useState<"idle"|"submitting"|"success"|"error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(formData: FormData) {
    setState("submitting"); setMessage("");
    try {
      const res = await fetch("/api/submit-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.get("title"),
          summary: formData.get("summary"),
          website: formData.get("website"),
          email: formData.get("email"),
        })
      });
      if (!res.ok) throw new Error(await res.text());
      setState("success"); setMessage("Submitted. Pending review.");
    } catch (e:any) { setState("error"); setMessage(e?.message || "Failed"); }
  }

  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">Submit a Listing</h1>
        <form className="mt-6 space-y-4 max-w-xl" action={async (fd) => onSubmit(fd)}>
          <div>
            <label className="block text-sm font-medium">Title</label>
            <input name="title" required className="mt-1 w-full rounded-md border border-black/10 px-3 py-2" />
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