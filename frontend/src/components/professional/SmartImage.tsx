/**
 * Module: SmartImage.tsx
 * Description: Image that never renders as a broken icon. It loads the compressed copy
 * first, retries with the original file if that fails, fades in once decoded, and
 * finally shows a quiet text label when no source can be loaded.
 */
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { imageCandidates, imageSize } from "../../lib/imageSources";

type SmartImageProps = {
  alt: string;
  className?: string;
  /** Text shown in place of the image when every source fails. */
  fallback: ReactNode;
  /** Above-the-fold images load eagerly with high fetch priority. */
  priority?: boolean;
  src: string;
};

type LoadState = { attempt: number; loaded: boolean; src: string };

export function SmartImage({ alt, className, fallback, priority = false, src }: SmartImageProps) {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [state, setState] = useState<LoadState>({ attempt: 0, loaded: false, src });

  // Reset during render when the source changes so a stale attempt index is never used.
  const current = state.src === src ? state : { attempt: 0, loaded: false, src };
  if (current !== state) setState(current);

  const candidates = imageCandidates(src);
  const url = candidates[current.attempt];

  // An image served from cache can finish before the load listener matters; read its state directly.
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth > 0) {
      setState((previous) => (previous.src === src && !previous.loaded ? { ...previous, loaded: true } : previous));
    }
  }, [src, url]);

  if (!url) {
    return (
      <span aria-label={alt || undefined} className="pf-img-fallback" role={alt ? "img" : undefined}>
        <span>{fallback}</span>
      </span>
    );
  }

  const size = imageSize(src);
  return (
    <img
      alt={alt}
      className={className}
      data-loaded={current.loaded ? "true" : "false"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      height={size?.height}
      key={url}
      loading={priority ? "eager" : "lazy"}
      onError={() => setState((previous) => ({ ...previous, attempt: previous.attempt + 1, loaded: false }))}
      onLoad={() => setState((previous) => ({ ...previous, loaded: true }))}
      ref={imageRef}
      src={url}
      width={size?.width}
    />
  );
}
