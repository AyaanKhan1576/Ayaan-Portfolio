/**
 * Module: HonorsGallery.tsx
 * Description: Leadership and honors tiles with cross-fading image stepping and a preview dialog.
 */
import type { CSSProperties } from "react";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { mediaItems } from "../../data/media";
import type { MediaItem } from "../../types";
import { Dialog } from "./ProjectComponents";
import { SmartImage } from "./SmartImage";

type HonorPreview = {
  description: string;
  src: string;
  title: string;
};

export function HonorsGallery() {
  const [preview, setPreview] = useState<HonorPreview | null>(null);

  return (
    <>
      <div className="pf-honors">
        {mediaItems.map((item, index) => <HonorTile index={index} item={item} key={item.id} onPreview={setPreview} />)}
      </div>
      {preview ? (
        <Dialog label="Honor preview" media={<SmartImage alt={preview.title} fallback="Image unavailable" priority src={preview.src} />} onClose={() => setPreview(null)} title={preview.title}>
          <p className="pf-tile-text">{preview.description}</p>
        </Dialog>
      ) : null}
    </>
  );
}

function HonorTile({ index, item, onPreview }: { index: number; item: MediaItem; onPreview: (preview: HonorPreview) => void }) {
  const sources = item.gallery?.length ? item.gallery : item.url ? [item.url] : [];
  const [active, setActive] = useState(0);
  const count = sources.length;
  const step = (direction: -1 | 1) => setActive((current) => (current + direction + count) % count);

  return (
    <article className="pf-tile pf-honor" data-reveal="" style={{ "--reveal-delay": `${index * 110}ms` } as CSSProperties}>
      <div className="pf-honor-media">
        {sources.map((src, sourceIndex) => (
          <button
            aria-hidden={sourceIndex !== active}
            aria-label={`Open ${item.title} image ${sourceIndex + 1}`}
            className={`pf-honor-slide ${sourceIndex === active ? "is-active" : ""}`}
            key={src}
            onClick={() => onPreview({ description: item.description, src, title: item.title })}
            tabIndex={sourceIndex === active ? 0 : -1}
            type="button"
          >
            <SmartImage alt={item.title} fallback={item.title} src={src} />
          </button>
        ))}
        {count > 1 ? (
          <div className="pf-honor-controls">
            <button aria-label={`Previous image for ${item.title}`} onClick={() => step(-1)} type="button"><ChevronLeft size={18} /></button>
            <span aria-hidden="true" className="pf-dots">
              {sources.map((src, dotIndex) => <i className={dotIndex === active ? "is-active" : ""} key={src} />)}
            </span>
            <button aria-label={`Next image for ${item.title}`} onClick={() => step(1)} type="button"><ChevronRight size={18} /></button>
          </div>
        ) : null}
      </div>
      <div className="pf-honor-copy">
        <p className="pf-eyebrow">{item.type}</p>
        <h3 className="pf-title-md">{item.title}</h3>
        <p className="pf-tile-text">{item.description}</p>
      </div>
    </article>
  );
}
