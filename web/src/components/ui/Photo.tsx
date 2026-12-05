/* eslint-disable @next/next/no-img-element -- Unsplash photos are hot-linked with their own
   srcset (800/1600/2400), as in the prototype, rather than going through next/image. */

const widths = [800, 1600, 2400] as const;

/** Builds an Unsplash URL in the prototype's format. `id` is the part after "photo-". */
export function unsplashUrl(id: string, w: number) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
}

export function Photo({
  id,
  sizes,
  className,
  alt = "",
  priority = false,
}: {
  id: string;
  sizes: string;
  className?: string;
  alt?: string;
  priority?: boolean;
}) {
  return (
    <img
      className={className}
      src={unsplashUrl(id, 1600)}
      srcSet={widths.map((w) => `${unsplashUrl(id, w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
