import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SubscribeModal } from "@/components/layout/subscribe-modal";
import { IraWidget } from "@/components/ira/ira-widget";
import { MotionProvider } from "@/features/home/motion-provider";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <MotionProvider />
      <Navbar />
      <SubscribeModal />
      <main>{children}</main>
      <Footer />
      <IraWidget />
    </div>
  );
}
