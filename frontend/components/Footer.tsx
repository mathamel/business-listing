import Container from "@/components/Container";

export default function Footer() {
  return (
    <footer className="border-t border-black/5 py-8 mt-16">
      <Container className="text-sm text-gray-600 flex items-center justify-between">
        <p>© {new Date().getFullYear()} BeautyHub. All rights reserved.</p>
        <div className="flex gap-4">
          <a href="/privacy" className="hover:underline">Privacy</a>
          <a href="/terms" className="hover:underline">Terms</a>
        </div>
      </Container>
    </footer>
  );
}