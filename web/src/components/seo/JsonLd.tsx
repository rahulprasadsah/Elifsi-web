import { jsonLdString } from "@/lib/structured-data";

/** One schema.org object as an inline JSON-LD script. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}
