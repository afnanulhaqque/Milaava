import { useState, type ImgHTMLAttributes } from "react";
import { cn } from "../lib/utils";

interface OptimizedImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Optional explicit WebP URL. Defaults to replacing .jpg/.jpeg/.png with .webp. */
  webpSrc?: string;
  /** Reserves space before image loads to prevent Cumulative Layout Shift (CLS). */
  aspectRatio?: string;
  containerClassName?: string;
  priority?: boolean;
}

function toWebpUrl(src: string): string | null {
  if (!src || src.endsWith(".webp") || src.startsWith("data:") || src.startsWith("http")) {
    return null;
  }
  return src.replace(/\.(jpe?g|png)$/i, ".webp");
}

export function OptimizedImage({
  src,
  alt,
  webpSrc,
  aspectRatio = "4 / 3",
  className,
  containerClassName,
  priority = false,
  onLoad,
  onError,
  ...props
}: OptimizedImageProps) {
  const [loaded, setLoaded] = useState(false);
  const resolvedWebp = webpSrc ?? toWebpUrl(src);

  return (
    <div
      className={cn("relative overflow-hidden bg-muted", containerClassName)}
      style={{ aspectRatio }}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0 bg-muted"
        />
      )}
      <picture>
        {resolvedWebp && <source srcSet={resolvedWebp} type="image/webp" />}
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          onLoad={(e) => {
            setLoaded(true);
            onLoad?.(e);
          }}
          onError={(e) => {
            setLoaded(true);
            onError?.(e);
          }}
          className={cn(
            "h-full w-full object-cover transition-opacity duration-300",
            loaded ? "opacity-100" : "opacity-0",
            className,
          )}
          {...props}
        />
      </picture>
    </div>
  );
}
