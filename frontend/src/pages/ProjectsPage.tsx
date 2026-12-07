/**
 * Module: ProjectsPage.tsx
 * Description: Project archive page with category filters and in-place expandable project cards.
 */
import { useMemo, useState } from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { ProfessionalFooter, ProfessionalNav, type PortfolioRoute } from "../components/professional/ProfessionalChrome";
import { ProjectLinks, ProjectMedia, ProjectPreviewDialog, TagList } from "../components/professional/ProjectComponents";
import { projects } from "../data/projects";
import { useCopyEmail } from "../hooks/useCopyEmail";
import { useProfessionalTheme } from "../hooks/useProfessionalTheme";
import { projectFilters, projectMatches, type ProjectFilter } from "../lib/projectFilters";
import type { Project } from "../types";

export function ProjectsPage({ onNavigate }: { onNavigate: (path: PortfolioRoute) => void }) {
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>("All");
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const { copyEmail, copyStatus } = useCopyEmail();
  const { theme, toggleTheme } = useProfessionalTheme();
  const filteredProjects = useMemo(
    () => projects.filter((project) => projectMatches(project, projectFilter)),
    [projectFilter],
  );

  return (
    <main className="pf" data-theme={theme}>
      <ProfessionalNav current="projects" onNavigate={onNavigate} onToggleTheme={toggleTheme} theme={theme} />

      <section className="pf-page-head">
        <div className="pf-container">
          <button className="pf-back" onClick={() => onNavigate("/professional")} type="button">
            <ArrowLeft aria-hidden="true" size={16} />
            Back to professional home
          </button>
          <p className="pf-eyebrow">Project archive</p>
          <h1 className="pf-title">Explore the systems behind the portfolio.</h1>
          <p className="pf-lede">
            A technical archive across AI/ML, computer vision, RAG, agentic workflows, backend engineering, DevOps,
            data science, and systems coursework.
          </p>
        </div>
      </section>

      <section aria-labelledby="archive-title" className="pf-archive">
        <div className="pf-container">
          <div className="pf-archive-head">
            <p className="pf-eyebrow">Filter</p>
            <h2 className="pf-h2" id="archive-title">Find projects by engineering surface.</h2>
            <p className="pf-muted">Cards expand in place so the archive stays scannable without hiding implementation detail.</p>
          </div>

          <div className="pf-filter-bar">
            <div aria-label="Project filters" className="pf-chips" role="group">
              {projectFilters.map((filter) => (
                <button
                  aria-pressed={projectFilter === filter}
                  className="pf-chip"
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
            <p aria-live="polite" className="pf-muted pf-small">
              {filteredProjects.length} projects visible / {projectFilter === "All" ? "all domains" : projectFilter}
            </p>
          </div>

          <div className="pf-archive-grid">
            {filteredProjects.map((project) => (
              <ArchiveProjectCard
                expanded={expandedProject === project.id}
                key={project.id}
                onOpenPreview={() => setPreviewProject(project)}
                onToggle={() => setExpandedProject((current) => (current === project.id ? null : project.id))}
                project={project}
              />
            ))}
          </div>
        </div>
      </section>

      <ProfessionalFooter copyEmail={copyEmail} copyStatus={copyStatus} onNavigate={onNavigate} />
      <ProjectPreviewDialog onClose={() => setPreviewProject(null)} project={previewProject} />
    </main>
  );
}

function ArchiveProjectCard({
  expanded,
  onOpenPreview,
  onToggle,
  project,
}: {
  expanded: boolean;
  onOpenPreview: () => void;
  onToggle: () => void;
  project: Project;
}) {
  const detailsId = `project-details-${project.id}`;
  return (
    <article className="pf-card">
      <ProjectMedia onOpenPreview={onOpenPreview} project={project} />
      <div className="pf-card-body">
        <p className="pf-eyebrow">
          <span>{project.status}</span>
          <span aria-hidden="true"> / </span>
          <span>{project.tags.slice(0, 3).join(" / ")}</span>
        </p>
        <h3 className="pf-h3">{project.title}</h3>
        <p>{project.short_description}</p>
        <TagList items={project.tags.slice(0, 5)} />
        <button aria-controls={detailsId} aria-expanded={expanded} className="pf-expand" onClick={onToggle} type="button">
          {expanded ? "Collapse details" : "Expand details"}
          <ChevronDown aria-hidden="true" size={16} />
        </button>
        <div className="pf-card-details" hidden={!expanded} id={detailsId}>
          <p>{project.long_description}</p>
          <p><b>Role:</b> {project.role}</p>
          <TagList items={project.technologies} />
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}
