/**
 * Module: ProjectComponents.tsx
 * Description: Project media, tiles, links, and the preview dialog used by the
 * professional home page and the project archive page.
 */
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import { ExternalLink, Github, Play, X } from "lucide-react";
import { prefersReducedMotion } from "../../hooks/useMotion";
import type { Project } from "../../types";
import { TextLink } from "./ProfessionalChrome";
import { SmartImage } from "./SmartImage";

/**
 * Muted looping video that plays only while on screen and stays paused for users
 * who prefer reduced motion. `#t=0.1` makes browsers paint the first frame early.
 */
export function AutoVideo({ className, label, src }: { className?: string; label?: string; src: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // Autoplay can be refused (for example in data-saver mode); the first frame stays visible.
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return <video aria-label={label} className={className} loop muted playsInline preload="metadata" ref={ref} src={`${src}#t=0.1`} />;
}

export function projectImage(project: Project): string | undefined {
  return project.screenshots[0];
}

/** Media frame for a project. `prefer` chooses between the demo video and the screenshot. */
export function ProjectMedia({ prefer = "video", project }: { prefer?: "video" | "image"; project: Project }) {
  const image = projectImage(project);
  const video = project.demo_video_url;
  const useVideo = Boolean(video) && (prefer === "video" || !image);

  if (useVideo && video) return <AutoVideo className="pf-media-el pf-media-cover" label={`${project.title} demo`} src={video} />;
  if (image) return <SmartImage alt="" className="pf-media-el" fallback={project.title} src={image} />;
  return <span className="pf-media-empty">{project.title}</span>;
}

export function ProjectLinks({ onPreview, project }: { onPreview?: () => void; project: Project }) {
  return (
    <div className="pf-link-row">
      {onPreview ? <TextLink onClick={onPreview}>Preview</TextLink> : null}
      {project.github_url ? <TextLink href={project.github_url}>GitHub</TextLink> : null}
      {project.live_demo_url ? <TextLink href={project.live_demo_url}>Live</TextLink> : null}
      {project.demo_video_url ? <TextLink href={project.demo_video_url}>Demo</TextLink> : null}
    </div>
  );
}

// Cards show a few headline tools; the full stack stays in the expanded details and preview.
const CARD_TECH_LIMIT = 4;

/** Returns the first few technologies plus a "+N more" marker when the list is longer. */
export function capTechnologies(technologies: readonly string[], limit = CARD_TECH_LIMIT): string[] {
  if (technologies.length <= limit) return [...technologies];
  return [...technologies.slice(0, limit), `+${technologies.length - limit} more`];
}

export function TagList({ items, variant = "chip" }: { items: readonly string[]; variant?: "chip" | "text" }) {
  return (
    <ul className={variant === "chip" ? "pf-chips" : "pf-dot-list"}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export function FeaturedProjectTile({ index, onOpenPreview, project }: { index: number; onOpenPreview: () => void; project: Project }) {
  // The event platform is shown as a DevOps case study, so lead with its infrastructure tools.
  const technologies = project.id === "event-booking-microservices"
    ? ["AWS", "Docker", "Kubernetes", "Terraform"]
    : capTechnologies(project.technologies);

  return (
    <article className="pf-tile pf-feature-tile" data-reveal="" style={{ "--reveal-delay": `${(index % 2) * 120}ms` } as CSSProperties}>
      <div className="pf-feature-copy">
        <p className="pf-eyebrow">{project.tags.slice(0, 2).join(" / ")}</p>
        <h3 className="pf-tile-title">{project.title}</h3>
        <p className="pf-tile-text">{project.summary}</p>
        <p className="pf-meta">{project.role}</p>
        <TagList items={technologies} variant="text" />
        <ProjectLinks onPreview={onOpenPreview} project={project} />
      </div>
      <button aria-label={`Open ${project.title} preview`} className="pf-media pf-feature-media" onClick={onOpenPreview} type="button">
        <ProjectMedia prefer="image" project={project} />
      </button>
    </article>
  );
}

/** Compact clickable project thumbnail. */
export function ProjectThumb({ index, onOpenPreview, project }: { index: number; onOpenPreview: () => void; project: Project }) {
  return (
    <button className="pf-thumb" data-reveal="" onClick={onOpenPreview} style={{ "--reveal-delay": `${(index % 3) * 90}ms` } as CSSProperties} type="button">
      <span className="pf-media pf-thumb-media"><ProjectMedia prefer="image" project={project} /></span>
      <span className="pf-thumb-title">{project.title}</span>
      <span className="pf-thumb-meta">{project.tags.slice(0, 3).join(" / ")}</span>
    </button>
  );
}

/**
 * Modal dialog with backdrop click, Escape key, and close button dismissal.
 * Body scrolling is locked while it is open and focus returns afterwards.
 */
export function Dialog({ children, label, media, onClose, title }: { children: ReactNode; label: string; media?: ReactNode; onClose: () => void; title: string }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  // Parents pass inline callbacks; a ref keeps the mount effect from re-running on every render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className="pf-dialog-backdrop" onClick={onClose} role="presentation">
      <div aria-label={`${title} preview`} aria-modal="true" className="pf-dialog pf-band-light" onClick={(event) => event.stopPropagation()} role="dialog">
        <button aria-label="Close preview" className="pf-dialog-close" onClick={onClose} ref={closeRef} type="button">
          <X size={18} />
        </button>
        {media ? <div className="pf-dialog-media">{media}</div> : null}
        <div className="pf-dialog-body">
          <p className="pf-eyebrow">{label}</p>
          <h2 className="pf-tile-title">{title}</h2>
          {children}
        </div>
      </div>
    </div>
  );
}

export function ProjectPreviewDialog({ onClose, project }: { onClose: () => void; project: Project | null }) {
  if (!project) return null;
  const media = project.demo_video_url
    ? <video autoPlay controls loop muted playsInline preload="metadata" src={project.demo_video_url} />
    : project.screenshots[0]
      ? <SmartImage alt={project.title} fallback="Preview unavailable" priority src={project.screenshots[0]} />
      : null;

  return (
    <Dialog label="Project preview" media={media} onClose={onClose} title={project.title}>
      <p className="pf-tile-text">{project.summary}</p>
      <p className="pf-meta">{project.short_description}</p>
      <p className="pf-meta"><b>Role:</b> {project.role}</p>
      <TagList items={project.technologies} />
      <div className="pf-link-row">
        {project.github_url ? <a className="pf-link" href={project.github_url} rel="noreferrer" target="_blank"><Github aria-hidden="true" size={16} />GitHub</a> : null}
        {project.live_demo_url ? <a className="pf-link" href={project.live_demo_url} rel="noreferrer" target="_blank"><ExternalLink aria-hidden="true" size={16} />Live</a> : null}
        {project.demo_video_url ? <a className="pf-link" href={project.demo_video_url} rel="noreferrer" target="_blank"><Play aria-hidden="true" size={16} />Demo</a> : null}
      </div>
    </Dialog>
  );
}
