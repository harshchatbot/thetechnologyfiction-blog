import Image from "next/image";
import Link from "next/link";

/** The Technology Fiction mark + wordmark. Used in the header and footer. */
export function BrandLogo({ size = 40, showName = true }: { size?: number; showName?: boolean }) {
  return (
    <Link href="/" className="ttf-logo" aria-label="The Technology Fiction, home">
      <Image src="/brand/ttf-logo-96.png" alt="" width={size} height={size} priority />
      {showName && (
        <span className="ttf-logo__name">
          The Technology <b>Fiction</b>
        </span>
      )}
    </Link>
  );
}
