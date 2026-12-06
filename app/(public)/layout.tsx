import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SubscribeModal } from "@/components/layout/subscribe-modal";
import { FiWidget } from "@/components/fi/fi-widget";
import { RevealObserver } from "@/components/layout/reveal-observer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <RevealObserver />
      <Navbar />
      <SubscribeModal />
      <main>{children}</main>
      <Footer />
      <FiWidget />
    </div>
  );
}
