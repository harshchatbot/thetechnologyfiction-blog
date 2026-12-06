import Image from "next/image";

type ExternalImageProps = {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  loading?: "lazy" | "eager";
  sizes?: string;
};

/**
 * Remote post images (Firebase Storage) served through next/image, so readers
 * arriving from LinkedIn get a resized AVIF/WebP instead of the original upload.
 * "eager" marks the above-the-fold hero image as the LCP priority.
 */
export function ExternalImage({ src, alt, className, wrapperClassName, loading = "lazy", sizes = "(max-width: 768px) 100vw, 760px" }: ExternalImageProps) {
  const fills = Boolean(className?.includes("h-full"));
  const unoptimized = /\.svg(\?|$)/i.test(src) || src.startsWith("data:");
  return (
    <div className={wrapperClassName ?? (fills ? "h-full w-full" : undefined)}>
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={675}
        sizes={sizes}
        priority={loading === "eager"}
        loading={loading === "eager" ? undefined : "lazy"}
        unoptimized={unoptimized}
        referrerPolicy="no-referrer"
        className={className}
        style={fills ? undefined : { height: "auto" }}
      />
    </div>
  );
}
