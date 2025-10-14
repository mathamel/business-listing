import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const title = formData.get("title");
    if (!title) return NextResponse.json({ error: "Title is required" }, { status: 400 });

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:1337";
    const token = process.env.STRAPI_SUBMIT_TOKEN || process.env.NEXT_PUBLIC_API_TOKEN;

    const res = await fetch(`${apiUrl}/api/submit-listing`, {
      method: "POST",
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData,
    });

    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: 500 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e:any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 500 });
  }
}