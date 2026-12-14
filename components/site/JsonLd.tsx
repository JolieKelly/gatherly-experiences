import { serializeJsonLd } from "@/lib/structured-data";

/** Structured data for search engines. Renders nothing when `data` is null. */
export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
