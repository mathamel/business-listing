import Container from "@/components/Container";
import BookingFlow from "@/components/booking/BookingFlow";

export default async function BookPage({ params }: { params: { slug: string } }) {
  return (
    <main className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold">Book a Service</h1>
        <p className="text-gray-600 mt-2">Select a service, an employee, and a time slot.</p>
        <div className="mt-6">
          <BookingFlow listingId={params.slug as unknown as any} />
        </div>
      </Container>
    </main>
  );
}


