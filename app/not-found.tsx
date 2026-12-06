import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { NotFoundContent } from "@/components/layout/not-found-content";

export const metadata = { title: "Page not found | The Technology Fiction", robots: { index: false, follow: true } };

export default function RootNotFound() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main><NotFoundContent /></main>
      <Footer />
    </div>
  );
}
