import { NotFoundContent } from "@/components/layout/not-found-content";

export const metadata = { title: "Page not found | The Technology Fiction", robots: { index: false, follow: true } };

export default function PublicNotFound() {
  return <NotFoundContent />;
}
