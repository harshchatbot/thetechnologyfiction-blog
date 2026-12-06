import { canonicalSiteUrl } from "@/lib/content/site-config";
export function formatDate(value?: string) {
  if (!value) return "Draft";

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function absoluteUrl(path = "/") {
  return new URL(path, canonicalSiteUrl()).toString();
}
