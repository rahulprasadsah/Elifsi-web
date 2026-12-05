// Content blocks shared by the service and audience detail pages.
export type SpecBlock = { label: string; heading: string; items: string[] };
export type FaqBlock = { label: string; heading: string; items: { q: string; a: string }[] };
export type PageCta = { label: string; stage: string | null; /** Overrides the default /contact?stage=… link. */ href?: string };
