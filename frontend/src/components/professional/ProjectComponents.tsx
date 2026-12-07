/**
 * Module: ProjectComponents.tsx
 * Description: Project media, links, cards, and the preview dialog used by the
 * professional home page and the project archive page.
 */
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { ExternalLink, Github, X } from "lucide-react";
import type { Project } from "../../types";

export function ProjectLinks({ project }: { project: Project }) {
  if (!project.github_url && !project.live_demo_url && !project.demo_video_url) return null;
  return (
    <div className="pf-project-links">
      {project.github_url ? <a href={project.github_url} rel="noreferrer" target="_blank"><Github aria-hidden="true" size={15} />GitHub</a> : null}
      {project.live_demo_url ? <a href={project.live_demo_url} rel="noreferrer" target="_blank"><ExternalLink aria-hidden="true" size={15} />Live</a> : null}
      {project.demo_video_url ? <a href={project.demo_video_url} rel="noreferrer" target="_blank"><ExternalLink aria-hidden="true" size={15} />Demo</a> : null}
    </div>
  );
}

export function TagList({ items }: { items: readonly string[] }) {
  return (
    <ul className="pf-tags">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

/** Project thumbnail. Clicking it opens the preview dialog. */
export function ProjectMedia({ onOpenPreview, project }: { onOpenPreview: () => void; project: Project }) {
  const mediaSrc = project.demo_video_url || project.screenshots[0];
  if (!mediaSrc) {
    return (
      <div className="pf-media pf-media-empty" aria-hidden="true">
        <span>{project.title}</span>
      </div>
    );
  }
  return (
    <button aria-label={`Open ${project.title} preview`} className="pf-media" onClick={onOpenPreview} type="button">
      {project.demo_video_url ? (
        <video autoPlay loop muted playsInline preload="metadata" src={mediaSrc} />
      ) : (
        <img alt="" loading="lazy" src={mediaSrc} />
      )}
    </button>
  );
}

export function FeaturedProjectCard({ onOpenPreview, project }: { onOpenPreview: () => void; project: Project }) {
  const isDevOpsCaseStudy = project.id === "event-booking-microservices";
  const description = isDevOpsCaseStudy
    ? "DevOps-focused AWS event platform covering service containerization, cloud deployment, Kubernetes delivery, GitOps automation, infrastructure provisioning, and observability."
    : project.short_description;
  const technologies = isDevOpsCaseStudy
    ? ["AWS", "Docker", "Kubernetes", "Terraform", "Argo CD", "GitHub Actions"]
    : project.technologies.slice(0, 6);

  return (
    <article className="pf-card">
      <ProjectMedia onOpenPreview={onOpenPreview} project={project} />
      <div className="pf-card-body">
        <p className="pf-eyebrow">{project.tags.slice(0, 2).join(" / ")}</p>
        <h3 className="pf-h3">{project.title}</h3>
        <p>{description}</p>
        <p className="pf-muted pf-small">{project.role}</p>
        <TagList items={technologies} />
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

/**
 * Modal dialog with backdrop click, Escape key, and close button dismissal.
 * Body scrolling is locked while it is open.
 */
export function Dialog({ children, label, onClose, title }: { children: ReactNode; label: string; onClose: () => void; title: string }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  // Parents pass inline callbacks; a ref keeps the mount effect from re-running on every render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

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
      <div aria-label={`${title} preview`} aria-modal="true" className="pf-dialog" onClick={(event) => event.stopPropagation()} role="dialog">
        <header className="pf-dialog-head">
          <div>
            <p className="pf-eyebrow">{label}</p>
            <h2 className="pf-h3">{title}</h2>
          </div>
          <button aria-label="Close preview" className="pf-icon-btn" onClick={onClose} ref={closeRef} type="button">
            <X size={18} />
          </button>
        </header>
        <div className="pf-dialog-body">{children}</div>
      </div>
    </div>
  );
}

export function ProjectPreviewDialog({ onClose, project }: { onClose: () => void; project: Project | null }) {
  if (!project) return null;
  const mediaSrc = project.demo_video_url || project.screenshots[0];

  return (
    <Dialog label="Project preview" onClose={onClose} title={project.title}>
      {mediaSrc ? (
        project.demo_video_url ? (
          <video autoPlay className="pf-dialog-media" controls loop muted playsInline preload="metadata" src={mediaSrc} />
        ) : (
          <img alt={project.title} className="pf-dialog-media" src={mediaSrc} />
        )
      ) : null}
      <p>{project.short_description}</p>
      <p><b>Role:</b> {project.role}</p>
      <TagList items={project.technologies} />
      <ProjectLinks project={project} />
    </Dialog>
  );
}
