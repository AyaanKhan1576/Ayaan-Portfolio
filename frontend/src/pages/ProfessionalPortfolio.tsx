/**
 * Module: ProfessionalPortfolio.tsx
 * Description: Professional home page. Alternating dark, light, and gray bands with a
 * cinematic hero, a scroll-scaled showcase video, and restrained reveal motion.
 */
import { useRef, useState } from "react";
import { Download, Gamepad2 } from "lucide-react";
import {
  ProfessionalFooter,
  ProfessionalNav,
  SectionHeader,
  SocialLinks,
  TextLink,
  revealDelay,
  scrollToSection,
  type PortfolioRoute,
} from "../components/professional/ProfessionalChrome";
import { HonorsGallery } from "../components/professional/HonorsGallery";
import { AutoVideo, FeaturedProjectTile, ProjectPreviewDialog, ProjectThumb, TagList } from "../components/professional/ProjectComponents";
import { config } from "../config";
import { education } from "../data/education";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import { useCopyEmail } from "../hooks/useCopyEmail";
import { prefersReducedMotion, useReveal, useScrollProgress } from "../hooks/useMotion";
import { displayText } from "../lib/projectFilters";
import { downloadResume } from "../services/api";
import { trackEvent } from "../services/analytics";
import type { Project } from "../types";

export type { PortfolioRoute } from "../components/professional/ProfessionalChrome";

const featuredIds = ["pose2play", "financial-sentiment-rag", "event-booking-microservices", "synthetic-music-detector"];
const showcaseId = "pose2play";
const ARCHIVE_PREVIEW_COUNT = 6;

const oLevelSubjects = ["Mathematics", "Additional Mathematics", "Physics", "Chemistry", "Biology", "English", "Urdu", "Pakistan Studies", "Islamiat", "Global Perspectives"];
const aLevelSubjects = ["A*: Physics", "A*: Mathematics", "A*: Biology", "A: Chemistry", "SAT: 790 Math / 710 English"];

type ExperienceDetail = {
  focus: string;
  impact: string[];
  location: string;
  tags: string[];
};

// Curated per-role detail, indexed in the same order as data/experience.ts.
const experienceDetails: ExperienceDetail[] = [
  {
    focus: "Project management",
    impact: ["Structured Jira workflows, PRDs, UATs, and technical reports.", "Improved cross-team clarity across software and hardware requirements."],
    location: "Islamabad",
    tags: ["Jira", "PRDs", "UATs", "Project management"],
  },
  {
    focus: "Data automation",
    impact: ["Automated preprocessing for 200+ GB of medical PDFs.", "Applied spaCy NER with 90%+ record linkage accuracy.", "Built QA tooling that reduced manual review by about 70%."],
    location: "Remote",
    tags: ["Python", "PostgreSQL", "spaCy NER", "Pandas"],
  },
  {
    focus: "Agentic AI",
    impact: ["Built a multi-agent weather chatbot with Google ADK and Gemini.", "Added evaluation loops with OpenAI Evals and Pydantic AI."],
    location: "Remote",
    tags: ["Google ADK", "Gemini API", "WeatherAPI", "OpenAI Evals"],
  },
  {
    focus: "Systems programming",
    impact: ["Developed and debugged C/C++ modules for embedded Linux.", "Automated engineering workflows with Bash scripting."],
    location: "Islamabad",
    tags: ["C/C++", "Embedded Linux", "Bash", "Automation"],
  },
];

export function ProfessionalPortfolio({ onNavigate }: { onNavigate: (path: PortfolioRoute) => void }) {
  const pageRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const [motionEnabled] = useState(() => !prefersReducedMotion());
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const { copyEmail, copyStatus } = useCopyEmail();

  const featuredProjects = projects.filter((project) => featuredIds.includes(project.id));
  const showcase = projects.find((project) => project.id === showcaseId);
  const archivePreview = projects.filter((project) => !featuredIds.includes(project.id) && project.screenshots.length > 0).slice(0, ARCHIVE_PREVIEW_COUNT);

  useReveal(pageRef);
  useScrollProgress(heroRef, "leave", "--hero-progress");
  useScrollProgress(showcaseRef, "enter", "--showcase-progress");

  return (
    <main className={`pf ${motionEnabled ? "pf-motion" : ""}`} ref={pageRef}>
      <ProfessionalNav current="home" onNavigate={onNavigate} />

      <section className="pf-band pf-band-dark pf-hero" id="top" ref={heroRef}>
        <div className="pf-container pf-hero-inner">
          <p className="pf-hero-eyebrow pf-enter" style={revealDelay(1, 120)}>AI & Software Engineer</p>
          <h1 className="pf-display pf-enter" style={revealDelay(2, 120)}>Ayaan Khan</h1>
          <p className="pf-hero-lede pf-enter" style={revealDelay(3, 120)}>
            Building production-ready intelligent systems with LLMs, Computer Vision, RAG, AI Agents, and backend engineering.
          </p>
          <div className="pf-hero-actions pf-enter" style={revealDelay(4, 120)}>
            <button className="pf-btn" onClick={() => onNavigate("/room")} type="button">
              <Gamepad2 aria-hidden="true" size={18} /> Enter Interactive Portfolio
            </button>
            <TextLink onClick={() => scrollToSection("featured")}>Explore projects</TextLink>
          </div>
          <div className="pf-enter" style={revealDelay(5, 120)}>
            <SocialLinks copyEmail={copyEmail} copyStatus={copyStatus} />
          </div>
        </div>
      </section>

      {showcase?.demo_video_url ? (
        <section aria-label="Showcase" className="pf-band pf-band-dark pf-showcase">
          <div className="pf-container">
            <div className="pf-showcase-frame" ref={showcaseRef}>
              <AutoVideo label={`${showcase.title} demo`} src={showcase.demo_video_url} />
            </div>
            <div className="pf-showcase-caption" data-reveal="">
              <p className="pf-eyebrow">{showcase.tags.slice(0, 2).join(" / ")}</p>
              <h2 className="pf-title-lg">{showcase.title}</h2>
              <p className="pf-tile-text">{showcase.short_description}</p>
              <TextLink onClick={() => setPreviewProject(showcase)}>Watch the demo</TextLink>
            </div>
          </div>
        </section>
      ) : null}

      <section className="pf-band pf-band-light pf-section" id="about">
        <div className="pf-container">
          <p className="pf-kicker" data-reveal="">About Me</p>
          <p className="pf-statement" data-reveal="">
            I’m an AI & Software Engineer <span>interested in building intelligent systems that are practical, scalable, and production ready.</span>
          </p>
          <div className="pf-about-grid">
            <figure className="pf-portrait" data-reveal="">
              <img alt="Ayaan Khan" loading="lazy" src="/assets/media/portrait.jpg" />
            </figure>
            <div className="pf-about-copy" data-reveal="" style={revealDelay(1, 140)}>
              <p>Currently pursuing a BS in Computer Science at FAST NUCES, Class of 2026, I’ve worked on LLMs, RAG pipelines, AI agents, fullstack applications, cloud infrastructure, and real-time ML systems.</p>
              <p>I primarily work with Python and modern AI frameworks, with a strong C/C++ foundation and experience across Docker, Kubernetes, CI/CD, data pipelines, and backend system design.</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Contact and resume" className="pf-band pf-band-gray pf-section">
        <div className="pf-container pf-duo">
          <article className="pf-tile pf-contact-tile" data-reveal="" id="contact">
            <p className="pf-kicker">Contact</p>
            <h2 className="pf-tile-title">Get in touch.</h2>
            <SocialLinks copyEmail={copyEmail} copyStatus={copyStatus} variant="list" />
          </article>
          <article className="pf-tile pf-band-dark pf-resume-tile" data-reveal="" id="resume" style={revealDelay(1, 140)}>
            <p className="pf-kicker">Resume</p>
            <h2 className="pf-tile-title">One page, the full picture.</h2>
            <p className="pf-tile-text">View or download resume from here.</p>
            <div className="pf-button-row">
              <button
                className="pf-btn"
                onClick={() => {
                  void trackEvent({ eventType: "resume_download", metadata: { surface: "professional_editorial" } });
                  void downloadResume();
                }}
                type="button"
              >
                Download Resume <Download aria-hidden="true" size={17} />
              </button>
              <TextLink href={config.resumeFallbackUrl}>View Resume</TextLink>
            </div>
            <div aria-label="Resume summary" className="pf-paper">
              <p className="pf-paper-name">Ayaan Khan</p>
              <p>AI & Software Engineer</p>
              <p className="pf-paper-muted">LLMs / RAG / Computer Vision / AI Agents / Backend Systems</p>
              <p className="pf-paper-label">Experience</p>
              <p>Kodifly — Project Associate</p>
              <p>sïParadigm — Data Analyst Intern</p>
              <p>DreamAI Software — Agentic AI Intern</p>
              <p>Teresol — Software Development Intern</p>
              <p className="pf-paper-label">Education</p>
              <p>FAST-NUCES — BS Computer Science</p>
              <p className="pf-paper-label">Selected Systems</p>
              <p>Pose2Play, Financial Sentiment RAG, Event Booking Microservices</p>
            </div>
          </article>
        </div>
      </section>

      <section className="pf-band pf-band-light pf-section" id="education">
        <div className="pf-container">
          <SectionHeader kicker="Education" title="Computer science foundation." />
          <article className="pf-tile pf-edu-main" data-reveal="">
            <div className="pf-edu-head">
              <div>
                <p className="pf-eyebrow">University</p>
                <h3 className="pf-tile-title">{education.university}</h3>
                <p className="pf-tile-text">{education.degree} / {education.location}</p>
              </div>
              <p className="pf-edu-period">{education.period}</p>
            </div>
            <dl className="pf-stats">
              <div><dt>Standing</dt><dd><b>{education.highlights[0]}</b>Current academic progression in the BS Computer Science program.</dd></div>
              <div><dt>Recognition</dt><dd><b>{education.highlights[1]}</b>Academic recognition during the BS Computer Science program.</dd></div>
              <div><dt>Societies</dt><dd><b>Debating Society / FPDC</b>Secretary General Debating Society and Deputy Director General Internals, FAST Parliamentary Debating Championship.</dd></div>
            </dl>
            <TagList items={education.coursework} />
          </article>
          <div className="pf-duo pf-duo-tight">
            <article className="pf-tile pf-edu-school" data-reveal="">
              <p className="pf-eyebrow">A Levels</p>
              <p className="pf-big-figure">3A* and 1A</p>
              <p className="pf-figure-sub">SAT 1500</p>
              <h3 className="pf-title-md">Beaconhouse Potohar Campus</h3>
              <TagList items={aLevelSubjects} variant="text" />
            </article>
            <article className="pf-tile pf-edu-school" data-reveal="" style={revealDelay(1, 140)}>
              <p className="pf-eyebrow">GCSE O Levels</p>
              <p className="pf-big-figure">10A*s</p>
              <p className="pf-figure-sub">&nbsp;</p>
              <h3 className="pf-title-md">Beaconhouse Potohar Campus</h3>
              <TagList items={oLevelSubjects} variant="text" />
            </article>
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-dark pf-section" id="experience">
        <div className="pf-container">
          <SectionHeader kicker="Experience" title="Applied work in motion.">
            From embedded systems and automation into agentic AI, data pipelines, and production coordination.
          </SectionHeader>
          <ol className="pf-timeline">
            {experience.map((item, index) => {
              const [title, company] = displayText(item.title).split(" - ");
              const detail = experienceDetails[index];
              return (
                <li className="pf-role" data-reveal="" key={item.title}>
                  <div className="pf-role-when">
                    <span>{item.period}</span>
                    {detail ? <span>{detail.location}</span> : null}
                  </div>
                  <div className="pf-role-who">
                    {detail ? <p className="pf-eyebrow">{detail.focus}</p> : null}
                    <h3 className="pf-title-lg">{company ?? item.title}</h3>
                    <p className="pf-role-title">{title}</p>
                  </div>
                  <div className="pf-role-what">
                    <ul className="pf-bullets">
                      {(detail?.impact ?? [displayText(item.detail)]).map((impact) => <li key={impact}>{impact}</li>)}
                    </ul>
                    {detail ? <TagList items={detail.tags} variant="text" /> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="pf-band pf-band-gray pf-section" id="featured">
        <div className="pf-container">
          <SectionHeader kicker="Featured Projects" title="Production-facing case studies." />
          <div className="pf-feature-grid">
            {featuredProjects.map((project, index) => (
              <FeaturedProjectTile index={index} key={project.id} onOpenPreview={() => setPreviewProject(project)} project={project} />
            ))}
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-light pf-section" id="skills">
        <div className="pf-container">
          <SectionHeader kicker="Skills" title="Grouped capabilities." />
          <div className="pf-skill-grid">
            {skills.map((group, index) => (
              <article className="pf-skill" data-reveal="" key={group.category} style={revealDelay(index % 3)}>
                <h3 className="pf-title-md">{group.category}</h3>
                <TagList items={group.items} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-gray pf-section" id="projects-preview">
        <div className="pf-container">
          <SectionHeader kicker="All Projects" title="A catalog before the archive.">
            {projects.length} projects across AI/ML, computer vision, RAG, agentic workflows, backend engineering, DevOps, and data science.
          </SectionHeader>
          <div className="pf-thumb-grid">
            {archivePreview.map((project, index) => (
              <ProjectThumb index={index} key={project.id} onOpenPreview={() => setPreviewProject(project)} project={project} />
            ))}
          </div>
          <div className="pf-center" data-reveal="">
            <button className="pf-btn" onClick={() => onNavigate("/projects")} type="button">View All Projects</button>
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-dark pf-section" id="honors">
        <div className="pf-container">
          <SectionHeader kicker="Leadership and Honors" title="Signals beyond repositories." />
          <HonorsGallery />
        </div>
      </section>

      <ProfessionalFooter copyEmail={copyEmail} copyStatus={copyStatus} onNavigate={onNavigate} onSectionLink={scrollToSection} />
      <ProjectPreviewDialog onClose={() => setPreviewProject(null)} project={previewProject} />
    </main>
  );
}
