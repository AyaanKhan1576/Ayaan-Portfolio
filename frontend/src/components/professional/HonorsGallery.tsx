/**
 * Module: HonorsGallery.tsx
 * Description: Leadership and honors cards with manual image stepping and a preview dialog.
 */
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { mediaItems } from "../../data/media";
import type { MediaItem } from "../../types";
import { Dialog } from "./ProjectComponents";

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
        {mediaItems.map((item) => <HonorCard item={item} key={item.id} onPreview={setPreview} />)}
      </div>
      {preview ? (
        <Dialog label="Honor preview" onClose={() => setPreview(null)} title={preview.title}>
          <img alt={preview.title} className="pf-dialog-media" src={preview.src} />
          <p>{preview.description}</p>
        </Dialog>
      ) : null}
    </>
  );
}

function HonorCard({ item, onPreview }: { item: MediaItem; onPreview: (preview: HonorPreview) => void }) {
  const mediaSources = item.gallery?.length ? item.gallery : item.url ? [item.url] : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const count = mediaSources.length;
  const activeMedia = mediaSources[activeIndex % Math.max(count, 1)];
  const step = (direction: -1 | 1) => setActiveIndex((current) => (current + direction + count) % count);

  return (
    <article className="pf-honor">
      <div className="pf-honor-frame">
        {activeMedia ? (
          <button
            aria-label={`Open ${item.title} image`}
            className="pf-media pf-media-contain"
            onClick={() => onPreview({ description: item.description, src: activeMedia, title: item.title })}
            type="button"
          >
            <img alt={item.title} loading="lazy" src={activeMedia} />
          </button>
        ) : (
          <div className="pf-media pf-media-empty" aria-hidden="true"><span>{item.title}</span></div>
        )}
      </div>
      {count > 1 ? (
        <div className="pf-honor-controls">
          <span className="pf-muted pf-small">{activeIndex + 1} / {count}</span>
          <div>
            <button aria-label={`Previous image for ${item.title}`} className="pf-icon-btn" onClick={() => step(-1)} type="button"><ArrowLeft size={16} /></button>
            <button aria-label={`Next image for ${item.title}`} className="pf-icon-btn" onClick={() => step(1)} type="button"><ArrowRight size={16} /></button>
          </div>
        </div>
      ) : null}
      <p className="pf-eyebrow">{item.type}</p>
      <h3 className="pf-h3">{item.title}</h3>
      <p className="pf-muted">{item.description}</p>
    </article>
  );
}
