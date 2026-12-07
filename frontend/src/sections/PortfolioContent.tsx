/**
 * Module: PortfolioContent.tsx
 * Description: Content of each "memory page" window in the interactive room.
 * Layout primitives (mem-*) are styled in styles/room-sections.css.
 */
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, FileDown, Film, Github, Image as ImageIcon, Linkedin, Mail, Maximize2, X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { gsap } from "gsap";
import { config } from "../config";
import { education } from "../data/education";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import { downloadResume } from "../services/api";
import { trackEvent } from "../services/analytics";
import { HonorsGallery } from "./RoomHonorsGallery";
import type { Project, ProjectMedia, SectionId } from "../types";

export function PortfolioContent({ section, openSection }: { section: SectionId; openSection: (section: SectionId) => void }) {
  switch (section) {
    case "intro":
      return <Intro openSection={openSection} />;
    case "about":
      return <About />;
    case "skills":
      return <Skills />;
    case "featured":
      return <Projects onlyFeatured />;
    case "projects":
      return <Projects />;
    case "media":
      return <LeadershipAndHonors />;
    case "education":
      return <Education />;
    case "experience":
      return <ExperienceTimeline />;
    case "resume":
      return <Resume />;
    case "contact":
      return <Contact />;
    case "fluff":
      return <Fluff />;
  }
}

/** Small uppercase label followed by a dashed rule, used to open a group of content. */
function MemLabel({ children }: { children: ReactNode }) {
  return <p className="mem-label">{children}</p>;
}

function Chips({ items }: { items: readonly string[] }) {
  return (
    <ul className="mem-chips">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

function Intro({ openSection }: { openSection: (section: SectionId) => void }) {
  return (
    <div className="mem-stack">
      <p className="mem-lede">You wake up in a quiet little room. Each object keeps a piece of Ayaan Khan&apos;s professional story.</p>
      <p>Move with WASD or arrow keys. Stand near something and press E. Tapping objects works too.</p>
      <div className="mem-actions">
        <button className="mem-button" onClick={() => openSection("about")} type="button">
          Start at the desk <ArrowRight aria-hidden="true" size={15} strokeWidth={2.25} />
        </button>
        <button className="mem-button ghost" onClick={() => openSection("projects")} type="button">Open quest files</button>
      </div>
    </div>
  );
}

function About() {
  return (
    <div className="mem-stack">
      <p className="mem-role">AI &amp; Software Engineer building production-ready intelligent systems</p>
      <p className="mem-lede">
        I graduated in Computer Science from FAST NUCES in 2026 and now work as a Software Engineer at Knowledge
        Systems &amp; Practices. I build AI and backend systems, and I care most about making them reliable enough
        to ship. Python is my main language, with a solid grounding in C and C++ underneath.
      </p>
      <dl className="mem-rows">
        <div>
          <dt>Engineering focus</dt>
          <dd>Production-ready LLM, RAG, agentic AI, computer vision, and backend systems.</dd>
        </div>
        <div>
          <dt>Tooling</dt>
          <dd>Docker, Kubernetes, AWS, CI/CD, data pipelines, system design, PostgreSQL, and MongoDB.</dd>
        </div>
      </dl>
    </div>
  );
}

function Skills() {
  return (
    <dl className="mem-rows mem-rows-skills">
      {skills.map((group) => (
        <div key={group.category}>
          <dt>{group.category}</dt>
          <dd><Chips items={group.items} /></dd>
        </div>
      ))}
    </dl>
  );
}

function Projects({ onlyFeatured = false }: { onlyFeatured?: boolean }) {
  const shown = onlyFeatured ? projects.filter((project) => project.featured).slice(0, 4) : projects;
  const [selected, setSelected] = useState<Project | null>(null);

  if (selected) {
    const selectedMedia = getProjectMedia(selected);
    return (
      <div className="mem-stack">
        <button className="mem-back" onClick={() => setSelected(null)} type="button">
          <ArrowLeft aria-hidden="true" size={14} strokeWidth={2.25} /> Back to memories
        </button>
        <GameProjectArchive project={selected} media={selectedMedia} />
        <dl className="mem-rows">
          <div>
            <dt>Role</dt>
            <dd>{selected.role}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd><Chips items={selected.technologies} /></dd>
          </div>
        </dl>
        <div className="mem-actions">
          {selected.github_url ? (
            <a className="mem-button" href={selected.github_url} rel="noreferrer" target="_blank">
              <Github aria-hidden="true" size={15} /> Code
            </a>
          ) : null}
          {selected.live_demo_url ? (
            <a className="mem-button ghost" href={selected.live_demo_url} rel="noreferrer" target="_blank">
              Live demo <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          ) : null}
          {selected.demo_video_url ? (
            <a className="mem-button ghost" href={selected.demo_video_url} rel="noreferrer" target="_blank">
              <Film aria-hidden="true" size={15} /> Video
            </a>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="mem-projects">
      {shown.map((project) => (
        <article className="mem-project" key={project.id}>
          <button
            className="mem-project-main"
            onClick={() => {
              setSelected(project);
              void trackEvent({ eventType: "project_view", metadata: { projectId: project.id } });
            }}
            type="button"
          >
            <GameProjectThumbnail media={getProjectMedia(project)[0]} status={project.status} />
            <span className="mem-project-copy">
              <span className="mem-project-title">{project.title}</span>
              <span className="mem-project-text">{project.summary}</span>
              <span className="mem-project-cta">Open memory <ArrowRight aria-hidden="true" size={13} strokeWidth={2.25} /></span>
            </span>
          </button>
          {project.github_url ? (
            <a aria-label={`${project.title} on GitHub`} className="mem-project-link" href={project.github_url} rel="noreferrer" target="_blank" title="GitHub">
              <Github aria-hidden="true" size={15} />
            </a>
          ) : null}
        </article>
      ))}
    </div>
  );
}

function getProjectMedia(project: Project): ProjectMedia[] {
  const explicit = project.media ?? [];
  const screenshots = project.screenshots.map((src, index): ProjectMedia => {
    const extension = src.split(".").pop()?.toLowerCase();
    return {
      type: extension === "gif" ? "gif" : index === 0 ? "diagram" : "image",
      src,
      caption: index === 0 ? "Architecture / project visual" : `Project still ${index + 1}`,
      alt: `${project.title} ${index === 0 ? "architecture visual" : `screenshot ${index + 1}`}`,
    };
  });
  const video = project.demo_video_url
    ? [{
        type: "video" as const,
        src: project.demo_video_url,
        thumbnail: project.screenshots[0],
        caption: "Demo clip",
        alt: `${project.title} demo video`,
      }]
    : [];

  return [...explicit, ...screenshots, ...video].filter((item, index, items) => items.findIndex((candidate) => candidate.src === item.src) === index);
}

function GameProjectThumbnail({ media, status }: { media?: ProjectMedia; status: string }) {
  return (
    <span className="mem-project-thumb" aria-hidden="true">
      {!media ? (
        <ImageIcon size={18} />
      ) : media.type === "video" ? (
        <>
          {media.thumbnail ? <img alt="" loading="lazy" src={media.thumbnail} /> : null}
          <Film size={18} />
        </>
      ) : (
        <img alt="" loading="lazy" src={media.thumbnail ?? media.src} />
      )}
      <span className="mem-tag">{status}</span>
    </span>
  );
}

function GameProjectArchive({ media, project }: { media: ProjectMedia[]; project: Project }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const activeMedia = media[activeIndex];

  useEffect(() => {
    if (activeIndex >= media.length) setActiveIndex(0);
  }, [activeIndex, media.length]);

  return (
    <div className="mem-stack">
      <div className="mem-headline">
        <p className="mem-kicker">{project.status}</p>
        <h3 className="mem-heading">{project.title}</h3>
      </div>
      <p className="mem-lede">{project.summary}</p>
      <p>{project.long_description}</p>
      {media.length ? (
        <div className="memory-album" aria-label={`${project.title} media album`}>
          <button className="memory-album-stage" onClick={() => setViewerOpen(true)} type="button">
            <RenderProjectMedia media={activeMedia} mode="preview" />
            <span className="memory-album-open"><Maximize2 size={13} /> Enlarge</span>
          </button>
          <div className="memory-album-caption">
            <span>{activeIndex + 1}/{media.length}</span>
            <p>{activeMedia.caption ?? project.title}</p>
          </div>
          {media.length > 1 ? (
            <div className="memory-strip" aria-label="Project media thumbnails">
              {media.map((item, index) => (
                <button className={index === activeIndex ? "active" : ""} key={`${item.src}-${index}`} onClick={() => setActiveIndex(index)} type="button" aria-label={`View ${item.caption ?? item.alt}`}>
                  <RenderProjectMedia media={item} mode="thumb" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {viewerOpen ? (
        <GameMediaViewer
          media={media}
          onClose={() => setViewerOpen(false)}
          projectTitle={project.title}
          selectedIndex={activeIndex}
          setSelectedIndex={setActiveIndex}
        />
      ) : null}
    </div>
  );
}

function GameMediaViewer({
  media,
  onClose,
  projectTitle,
  selectedIndex,
  setSelectedIndex,
}: {
  media: ProjectMedia[];
  onClose: () => void;
  projectTitle: string;
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
}) {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<number | null>(null);
  const closingRef = useRef(false);
  const activeMedia = media[selectedIndex];
  const hasMany = media.length > 1;

  const next = () => setSelectedIndex((selectedIndex + 1) % media.length);
  const previous = () => setSelectedIndex((selectedIndex - 1 + media.length) % media.length);
  const closeWithAnimation = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    const root = viewerRef.current;
    if (!root) {
      onClose();
      return;
    }
    gsap.to(root.querySelector(".memory-viewer-window"), { opacity: 0, y: 18, scale: 0.97, duration: 0.2, ease: "power2.in" });
    gsap.to(root.querySelector(".memory-viewer-backdrop"), { opacity: 0, duration: 0.22, ease: "power2.in", onComplete: onClose });
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".memory-viewer-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.24, ease: "power2.out" });
      gsap.fromTo(".memory-viewer-window", { opacity: 0, y: 24, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" });
      gsap.fromTo(".memory-viewer-media", { opacity: 0, scale: 1.025 }, { opacity: 1, scale: 1, duration: 0.44, ease: "power2.out" });
    }, viewerRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeWithAnimation();
      }
      if (event.key === "ArrowRight" && hasMany) {
        event.preventDefault();
        next();
      }
      if (event.key === "ArrowLeft" && hasMany) {
        event.preventDefault();
        previous();
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [closeWithAnimation, hasMany, next, previous]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".memory-viewer-media", { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: 0.28, ease: "power2.out" });
      gsap.fromTo(".memory-viewer-caption", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" });
    }, viewerRef);
    return () => ctx.revert();
  }, [selectedIndex]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    touchStartRef.current = event.clientX;
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (touchStartRef.current === null || !hasMany) return;
    const distance = event.clientX - touchStartRef.current;
    touchStartRef.current = null;
    if (Math.abs(distance) < 44) return;
    if (distance < 0) next();
    else previous();
  }

  return (
    <div className="memory-viewer" ref={viewerRef}>
      <button className="memory-viewer-backdrop" onClick={closeWithAnimation} type="button" aria-label="Close media viewer" />
      <div className="memory-viewer-window" role="dialog" aria-modal="true" aria-label={`${projectTitle} media viewer`}>
        <div className="memory-viewer-top">
          <div>
            <p className="mem-kicker">Memory archive</p>
            <h4>{projectTitle}</h4>
          </div>
          <button className="mem-close inverse" onClick={closeWithAnimation} type="button" aria-label="Close media viewer">
            <kbd>Esc</kbd>
            <X aria-hidden="true" size={16} strokeWidth={2.25} />
          </button>
        </div>
        <div className="memory-viewer-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          {hasMany ? <button className="memory-viewer-arrow previous" onClick={previous} type="button" aria-label="Previous media"><ChevronLeft size={20} /></button> : null}
          <RenderProjectMedia media={activeMedia} mode="viewer" />
          {hasMany ? <button className="memory-viewer-arrow next" onClick={next} type="button" aria-label="Next media"><ChevronRight size={20} /></button> : null}
        </div>
        <div className="memory-viewer-caption">
          <span>{selectedIndex + 1}/{media.length}</span>
          <p>{activeMedia.caption ?? activeMedia.alt}</p>
          {activeMedia.type !== "video" ? <small><ZoomIn size={13} /> Open image in a new tab to inspect full size.</small> : null}
        </div>
      </div>
    </div>
  );
}

function RenderProjectMedia({ media, mode }: { media: ProjectMedia; mode: "preview" | "thumb" | "viewer" }) {
  const className = mode === "viewer" ? "memory-viewer-media" : mode === "thumb" ? "memory-thumb-media" : "memory-preview-media";

  if (media.type === "video") {
    if (mode === "thumb") {
      return media.thumbnail ? <img alt="" loading="lazy" src={media.thumbnail} /> : <Film size={16} />;
    }

    return (
      <video
        autoPlay={mode === "preview"}
        className={className}
        controls={mode === "viewer"}
        loop
        muted={mode !== "viewer"}
        poster={media.thumbnail}
        playsInline
        preload={mode === "viewer" ? "metadata" : "none"}
        src={media.src}
      />
    );
  }

  return <img alt={media.alt} className={className} loading={mode === "viewer" ? "eager" : "lazy"} src={media.thumbnail ?? media.src} />;
}

function LeadershipAndHonors() {
  return <HonorsGallery />;
}

function Education() {
  return (
    <div className="mem-stack">
      <div className="mem-headline">
        <h3 className="mem-heading">{education.degree}</h3>
        <p className="mem-subhead">{education.university}</p>
        <ul className="mem-meta">
          <li>{education.period}</li>
          <li>{education.location}</li>
        </ul>
      </div>
      <p className="mem-lede">{education.summary}</p>
      <section className="mem-group">
        <MemLabel>Highlights</MemLabel>
        <ul className="mem-list">
          {education.highlights.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
      <section className="mem-group">
        <MemLabel>Relevant coursework</MemLabel>
        <Chips items={education.coursework} />
      </section>
    </div>
  );
}

/** Splits "Role - Company" so the company can be set apart typographically. */
function splitRole(title: string): { role: string; company: string | null } {
  const separator = title.indexOf(" - ");
  if (separator < 0) return { role: title, company: null };
  return { role: title.slice(0, separator), company: title.slice(separator + 3) };
}

function ExperienceTimeline() {
  return (
    <ol className="mem-timeline">
      {experience.map((item, index) => {
        const { role, company } = splitRole(item.title);
        return (
          <li className={index === 0 ? "current" : ""} key={`${item.period}-${item.title}`}>
            <p className="mem-when">{item.period}</p>
            <h3>{role}</h3>
            {company ? <p className="mem-company">{company}</p> : null}
            <p className="mem-detail">{item.detail}</p>
          </li>
        );
      })}
    </ol>
  );
}

function Resume() {
  const [resumePreviewUrl, setResumePreviewUrl] = useState(config.resumeFallbackUrl);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    async function loadResumePreview() {
      try {
        const response = await fetch(config.resumeFallbackUrl);
        if (!response.ok) throw new Error("Resume preview failed.");
        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) setResumePreviewUrl(objectUrl);
      } catch {
        if (!cancelled) setResumePreviewUrl(config.resumeFallbackUrl);
      }
    }

    void loadResumePreview();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <div className="mem-stack mem-resume">
      <div className="mem-resume-bar">
        <p>View the full resume here, or download a copy without leaving the room.</p>
        <button className="mem-button" onClick={downloadResume} type="button">
          <FileDown aria-hidden="true" size={15} /> Download
        </button>
      </div>
      <embed className="mem-resume-frame" src={resumePreviewUrl} title="Ayaan Khan resume" type="application/pdf" />
    </div>
  );
}

function Contact() {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const links = [
    { label: "GitHub", href: config.githubUrl, icon: Github },
    { label: "LinkedIn", href: config.linkedinUrl, icon: Linkedin },
    { label: "Mail", href: `mailto:${config.emailAddress}`, icon: Mail },
  ];

  async function copyEmail() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API is unavailable.");
      await navigator.clipboard.writeText(config.emailAddress);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 1800);
    } catch {
      setCopyStatus("failed");
    }
  }

  const copyHint = copyStatus === "copied" ? "copied" : copyStatus === "failed" ? "copy unavailable; use mail" : "click to copy";

  return (
    <div className="mem-stack">
      <p className="mem-lede">Choose a signal.</p>
      <button className={`mem-signal mem-signal-email ${copyStatus}`} onClick={copyEmail} type="button">
        <span className="mem-signal-label">Email</span>
        <span className="mem-signal-value">{config.emailAddress}</span>
        <span className="mem-signal-hint" aria-live="polite">{copyHint}</span>
      </button>
      <ul className="mem-signals">
        {links.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <a className="mem-signal" href={href} rel="noreferrer" target={href.startsWith("mailto:") ? undefined : "_blank"}>
              <Icon aria-hidden="true" size={17} />
              <span className="mem-signal-value">{label}</span>
              <ArrowUpRight aria-hidden="true" className="mem-signal-arrow" size={16} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fluff() {
  return (
    <figure className="mem-polaroid">
      <img alt="Fluff" src="/assets/fluff.jpeg" />
      <figcaption>fluff</figcaption>
    </figure>
  );
}
