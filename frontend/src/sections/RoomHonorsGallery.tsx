/**
 * Module: RoomHonorsGallery.tsx
 * Description: Leadership and honors gallery rendered inside the interactive
 * room's memory window, with a lightbox for each image.
 */
import type { MouseEvent as ReactMouseEvent } from "react";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Award, X } from "lucide-react";
import { mediaItems } from "../data/media";
import type { MediaItem } from "../types";

type HonorPreview = {
  description: string;
  src: string;
  title: string;
};

export function HonorsGallery() {
  const [preview, setPreview] = useState<HonorPreview | null>(null);

  return (
    <>
      <div className="mem-honors">
        {mediaItems.map((item) => (
          <HonorCard key={item.id} item={item} onPreview={setPreview} />
        ))}
      </div>
      <MediaPreviewOverlay onClose={() => setPreview(null)} preview={preview} />
    </>
  );
}

function HonorCard({ item, onPreview }: { item: MediaItem; onPreview: (preview: HonorPreview) => void }) {
  const mediaSources = item.gallery?.length ? item.gallery : item.url ? [item.url] : [];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (mediaSources.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % mediaSources.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [mediaSources.length]);

  useEffect(() => {
    if (activeIndex >= mediaSources.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, mediaSources.length]);

  const activeMedia = mediaSources[activeIndex];

  const goToPrevious = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!mediaSources.length) return;
    setActiveIndex((currentIndex) => (currentIndex - 1 + mediaSources.length) % mediaSources.length);
  };

  const goToNext = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!mediaSources.length) return;
    setActiveIndex((currentIndex) => (currentIndex + 1) % mediaSources.length);
  };

  return (
    <article className="mem-honor">
      {activeMedia ? (
        <div className="mem-honor-frame">
          <button className="mem-honor-open" onClick={() => onPreview({ description: item.description, src: activeMedia, title: item.title })} type="button">
            <img alt={item.title} loading="lazy" src={activeMedia} />
          </button>
          {mediaSources.length > 1 ? (
            <>
              <button className="mem-honor-nav prev" onClick={goToPrevious} type="button" aria-label={`Previous image for ${item.title}`}>
                <ArrowLeft size={15} strokeWidth={2.25} />
              </button>
              <button className="mem-honor-nav next" onClick={goToNext} type="button" aria-label={`Next image for ${item.title}`}>
                <ArrowRight size={15} strokeWidth={2.25} />
              </button>
              <span className="mem-honor-count">{activeIndex + 1}/{mediaSources.length}</span>
            </>
          ) : null}
        </div>
      ) : (
        <div className="mem-honor-frame empty">
          <Award size={24} />
          <b>{item.title}</b>
        </div>
      )}
      <div className="mem-honor-copy">
        <span className="mem-kicker">{item.type}</span>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </article>
  );
}

function MediaPreviewOverlay({ onClose, preview }: { onClose: () => void; preview: HonorPreview | null }) {
  if (!preview) return null;

  return (
    <div className="rpg-overlay mem-lightbox" onClick={onClose} role="presentation">
      <div className="rpg-window mem-window" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label={`${preview.title} preview`}>
        <div className="mem-window-inner">
          <header className="mem-window-header">
            <div className="mem-window-heading">
              <p className="mem-window-kicker"><span>Keepsake</span></p>
              <h2>{preview.title}</h2>
            </div>
            <button aria-label="Close preview" className="mem-close" onClick={onClose} type="button">
              <X aria-hidden="true" size={16} strokeWidth={2.25} />
            </button>
          </header>
          <div className="mem-window-body mem-stack">
            <img alt={preview.title} className="mem-lightbox-media" src={preview.src} />
            <p>{preview.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
