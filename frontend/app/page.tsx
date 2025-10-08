import Container from "@/components/Container";

export default function Home() {
  return (
    <main className="py-10">
      <Container>
        <section className="text-center py-16">
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight">
            Discover the best beauty services near you
          </h1>
          <p className="mt-4 text-gray-600">
            Find salons, clinics, and beauty professionals. Submit your listing to be featured.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <a href="/listings" className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 hover:bg-black/85">
              Explore Listings
            </a>
            <a href="/submit" className="inline-flex items-center rounded-md border border-black/10 px-4 py-2 hover:bg-gray-50">
              Submit a Listing
            </a>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-semibold">Featured</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <article key={i} className="rounded-lg border border-black/10 p-4 hover:shadow-sm transition-shadow">
                <h3 className="font-medium">Sample Listing {i}</h3>
                <p className="text-sm text-gray-600 mt-1">Brief description of a featured beauty service.</p>
              </article>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}