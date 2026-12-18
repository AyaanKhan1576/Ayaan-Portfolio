/**
 * Module: ProjectsPage.tsx
 * Description: Project archive page: a hero with rolling rows of the tools used, a
 * sticky category filter, and project tiles that expand in place.
 */
import type { CSSProperties } from "react";
import { useMemo, useRef, useState } from "react";
import { ChevronLeft, Plus } from "lucide-react";
import { ProfessionalFooter, ProfessionalNav, type PortfolioRoute } from "../components/professional/ProfessionalChrome";
import { ProjectLinks, ProjectMedia, ProjectPreviewDialog, TagList } from "../components/professional/ProjectComponents";
import { TechStrip } from "../components/professional/TechStrip";
import { projects } from "../data/projects";
import { prefersReducedMotion, useReveal } from "../hooks/useMotion";
import { projectFilters, projectMatches, type ProjectFilter } from "../lib/projectFilters";
import type { Project } from "../types";

export function ProjectsPage({ onNavigate }: { onNavigate: (path: PortfolioRoute) => void }) {
  const pageRef = useRef<HTMLElement | null>(null);
  const [motionEnabled] = useState(() => !prefersReducedMotion());
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>("All");
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const filteredProjects = useMemo(
    () => projects.filter((project) => projectMatches(project, projectFilter)),
    [projectFilter],
  );
  useReveal(pageRef, [projectFilter]);

  return (
    <main className={`pf ${motionEnabled ? "pf-motion" : ""}`} ref={pageRef}>
      <ProfessionalNav current="projects" onNavigate={onNavigate} />

      <section className="pf-band pf-band-dark pf-page-hero has-tech">
        <div className="pf-container">
          <button className="pf-back pf-enter" onClick={() => onNavigate("/professional")} type="button">
            <ChevronLeft aria-hidden="true" size={16} />
            Back to professional home
          </button>
          <div className="pf-page-hero-copy">
            <p className="pf-hero-eyebrow pf-enter" style={{ "--reveal-delay": "120ms" } as CSSProperties}>Project archive</p>
            <h1 className="pf-page-title pf-enter" style={{ "--reveal-delay": "220ms" } as CSSProperties}>Explore the systems behind the portfolio.</h1>
            <p className="pf-hero-lede pf-enter" style={{ "--reveal-delay": "320ms" } as CSSProperties}>
              A technical archive across AI/ML, computer vision, RAG, agentic workflows, backend engineering, DevOps,
              data science, and systems coursework.
            </p>
          </div>
          <div className="pf-enter" style={{ "--reveal-delay": "420ms" } as CSSProperties}>
            <TechStrip />
          </div>
        </div>
      </section>

      <div className="pf-filter-bar">
        <div className="pf-container pf-filter-inner">
          <div aria-label="Project filters" className="pf-segments" role="group">
            {projectFilters.map((filter) => (
              <button
                aria-pressed={projectFilter === filter}
                key={filter}
                onClick={() => {
                  setProjectFilter(filter);
                  setExpandedProject(null);
                }}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="pf-filter-count">
            {filteredProjects.length} projects visible / {projectFilter === "All" ? "all domains" : projectFilter}
          </p>
        </div>
      </div>

      <section aria-labelledby="archive-title" className="pf-band pf-band-gray pf-archive">
        <div className="pf-container">
          <header className="pf-section-header" data-reveal="">
            <p className="pf-kicker">Filter</p>
            <h2 className="pf-headline" id="archive-title">Find projects by engineering surface.</h2>
            <div className="pf-subhead">Cards expand in place so the archive stays scannable without hiding implementation detail.</div>
          </header>

          <div className="pf-archive-grid">
            {filteredProjects.map((project, index) => (
              <ArchiveTile
                expanded={expandedProject === project.id}
                index={index}
                key={`${projectFilter}-${project.id}`}
                onOpenPreview={() => setPreviewProject(project)}
                onToggle={() => setExpandedProject((current) => (current === project.id ? null : project.id))}
                project={project}
              />
            ))}
          </div>
        </div>
      </section>

      <ProfessionalFooter />
      <ProjectPreviewDialog onClose={() => setPreviewProject(null)} project={previewProject} />
    </main>
  );
}

function ArchiveTile({
  expanded,
  index,
  onOpenPreview,
  onToggle,
  project,
}: {
  expanded: boolean;
  index: number;
  onOpenPreview: () => void;
  onToggle: () => void;
  project: Project;
}) {
  const detailsId = `project-details-${project.id}`;
  return (
    <article className="pf-tile pf-archive-tile" data-reveal="" style={{ "--reveal-delay": `${(index % 3) * 90}ms` } as CSSProperties}>
      <button aria-label={`Open ${project.title} preview`} className="pf-media pf-archive-media" onClick={onOpenPreview} type="button">
        <ProjectMedia project={project} />
      </button>
      <div className="pf-archive-body">
        <p className="pf-eyebrow">
          <span className="pf-status">{project.status}</span>
          {project.tags.slice(0, 3).join(" / ")}
        </p>
        <h3 className="pf-title-md">{project.title}</h3>
        <p className="pf-tile-text">{project.summary}</p>
        <TagList items={project.tags.slice(0, 5)} />
        <button aria-controls={detailsId} aria-expanded={expanded} className="pf-expand" onClick={onToggle} type="button">
          <span>{expanded ? "Collapse details" : "Expand details"}</span>
          <span aria-hidden="true" className="pf-expand-icon"><Plus size={16} /></span>
        </button>
        <div className="pf-details" data-open={expanded} id={detailsId} inert={!expanded}>
          <div>
            <p className="pf-tile-text">{project.long_description}</p>
            <p className="pf-meta"><b>Role:</b> {project.role}</p>
            <TagList items={project.technologies} variant="text" />
            <ProjectLinks onPreview={onOpenPreview} project={project} />
          </div>
        </div>
      </div>
    </article>
  );
}
