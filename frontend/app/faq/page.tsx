import Container from "@/components/Container";
import { apiFetch } from "@/lib/api";
type Faq = { id:number; attributes:{ question:string; answer:string } };
async function getFaqs(): Promise<{ data: Faq[] }> { return apiFetch(`/api/faqs?sort=order:asc`); }

export default async function FaqPage() {
  let faqs: Faq[] = [];
  try { const res = await getFaqs(); faqs = res.data || []; } catch {}
  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">FAQ</h1>
        <div className="mt-6 divide-y divide-black/10">
          {faqs.length === 0 && <p className="text-gray-600">No FAQs yet.</p>}
          {faqs.map(f => (
            <details key={f.id} className="py-4">
              <summary className="cursor-pointer font-medium">{f.attributes.question}</summary>
              <p className="mt-2 text-gray-700">{f.attributes.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </main>
  );
}