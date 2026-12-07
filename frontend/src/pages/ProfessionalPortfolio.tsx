/**
 * Module: ProfessionalPortfolio.tsx
 * Description: Professional home page. A static, typographic single page with
 * About, Contact, Resume, Education, Experience, Featured Projects, Skills,
 * All Projects, and Leadership sections.
 */
import type { MouseEvent as ReactMouseEvent, PointerEvent } from "react";
import { useRef, useState } from "react";
import { ArrowRight, Download, Gamepad2 } from "lucide-react";
import {
  ProfessionalFooter,
  ProfessionalNav,
  Section,
  SocialLinks,
  scrollToSection,
  sectionOrder,
  type PortfolioRoute,
} from "../components/professional/ProfessionalChrome";
import { HonorsGallery } from "../components/professional/HonorsGallery";
import { FeaturedProjectCard, ProjectPreviewDialog } from "../components/professional/ProjectComponents";
import { config } from "../config";
import { education } from "../data/education";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import { useCopyEmail } from "../hooks/useCopyEmail";
import { useProfessionalSound } from "../hooks/useProfessionalSound";
import { useProfessionalTheme } from "../hooks/useProfessionalTheme";
import { displayText } from "../lib/projectFilters";
import { downloadResume } from "../services/api";
import { trackEvent } from "../services/analytics";
import type { Project } from "../types";

export type { PortfolioRoute } from "../components/professional/ProfessionalChrome";

const featuredIds = ["pose2play", "financial-sentiment-rag", "event-booking-microservices", "synthetic-music-detector"];
const previewIds = ["pose2play", "financial-sentiment-rag", "event-booking-microservices", "synthetic-music-detector"];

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

const sectionNumber = (id: (typeof sectionOrder)[number][0]) =>
  String(sectionOrder.findIndex(([sectionId]) => sectionId === id) + 1).padStart(2, "0");

export function ProfessionalPortfolio({ onNavigate }: { onNavigate: (path: PortfolioRoute) => void }) {
  const lastSoundTargetRef = useRef<Element | null>(null);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const { copyEmail, copyStatus } = useCopyEmail();
  const sound = useProfessionalSound();
  const { theme, toggleTheme } = useProfessionalTheme();
  const featuredProjects = projects.filter((project) => featuredIds.includes(project.id));
  const previewProjects = projects.filter((project) => previewIds.includes(project.id));

  function handlePointerOver(event: PointerEvent<HTMLElement>) {
    const interactive = (event.target as HTMLElement).closest("a, button");
    if (!interactive || interactive === lastSoundTargetRef.current) return;
    lastSoundTargetRef.current = interactive;
    sound.play("hover");
  }

  function handleInteractionClick(event: ReactMouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a, button")) sound.play("select");
  }

  return (
    <main className="pf" data-theme={theme} onClickCapture={handleInteractionClick} onPointerOverCapture={handlePointerOver}>
      <ProfessionalNav
        current="home"
        onNavigate={onNavigate}
        onToggleSound={sound.toggle}
        onToggleTheme={toggleTheme}
        soundEnabled={sound.enabled}
        theme={theme}
      />

      <section className="pf-hero" id="top">
        <div className="pf-container pf-hero-grid">
          <div className="pf-hero-copy">
            <p className="pf-eyebrow">AI & Software Engineer</p>
            <h1 className="pf-display">Ayaan Khan</h1>
            <p className="pf-lede">Building production-ready intelligent systems with LLMs, Computer Vision, RAG, AI Agents, and backend engineering.</p>
            <div className="pf-actions">
              <button className="pf-btn pf-btn-primary" onClick={() => onNavigate("/room")} type="button">
                <Gamepad2 aria-hidden="true" size={17} /> Enter Interactive Portfolio
              </button>
            </div>
            <SocialLinks copyEmail={copyEmail} copyStatus={copyStatus} />
          </div>
          <nav aria-label="Page sections" className="pf-hero-index">
            <ol>
              {sectionOrder.map(([id, label], index) => (
                <li key={id}>
                  <button onClick={() => scrollToSection(id)} type="button">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {label}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>

      <Section id="about" number={sectionNumber("about")} title="About Me">
        <div className="pf-prose">
          <p className="pf-lead">I’m an AI & Software Engineer interested in building intelligent systems that are practical, scalable, and production ready.</p>
          <p>Currently pursuing a BS in Computer Science at FAST NUCES, Class of 2026, I’ve worked on LLMs, RAG pipelines, AI agents, fullstack applications, cloud infrastructure, and real-time ML systems.</p>
          <p>I primarily work with Python and modern AI frameworks, with a strong C/C++ foundation and experience across Docker, Kubernetes, CI/CD, data pipelines, and backend system design.</p>
        </div>
      </Section>

      <Section id="contact" number={sectionNumber("contact")} title="Contact">
        <SocialLinks copyEmail={copyEmail} copyStatus={copyStatus} variant="list" />
      </Section>

      <Section id="resume" number={sectionNumber("resume")} title="Resume">
        <div className="pf-resume">
          <div aria-label="Resume summary" className="pf-resume-doc">
            <p className="pf-resume-name">Ayaan Khan</p>
            <p>AI & Software Engineer</p>
            <p className="pf-muted">LLMs / RAG / Computer Vision / AI Agents / Backend Systems</p>
            <hr />
            <p className="pf-resume-label">Experience</p>
            <p>Kodifly — Project Associate</p>
            <p>sïParadigm — Data Analyst Intern</p>
            <p>DreamAI Software — Agentic AI Intern</p>
            <p>Teresol — Software Development Intern</p>
            <p className="pf-resume-label">Education</p>
            <p>FAST-NUCES — BS Computer Science</p>
            <p className="pf-resume-label">Selected Systems</p>
            <p>Pose2Play, Financial Sentiment RAG, Event Booking Microservices</p>
          </div>
          <div className="pf-resume-actions">
            <p>View or download resume from here.</p>
            <div className="pf-actions">
              <a className="pf-btn pf-btn-secondary" href={config.resumeFallbackUrl} rel="noreferrer" target="_blank">View Resume</a>
              <button
                className="pf-btn pf-btn-primary"
                onClick={() => {
                  void trackEvent({ eventType: "resume_download", metadata: { surface: "professional_editorial" } });
                  void downloadResume();
                }}
                type="button"
              >
                Download Resume <Download aria-hidden="true" size={17} />
              </button>
            </div>
          </div>
        </div>
      </Section>

      <Section id="education" number={sectionNumber("education")} title="Education">
        <div className="pf-entries">
          <article className="pf-entry">
            <div className="pf-entry-meta">
              <span>University</span>
              <span>{education.period}</span>
            </div>
            <div className="pf-entry-main">
              <h3 className="pf-h3">{education.university}</h3>
              <p className="pf-muted">{education.degree} / {education.location}</p>
              <dl className="pf-facts">
                <div><dt>Standing</dt><dd><b>{education.highlights[0]}</b>Current academic progression in the BS Computer Science program.</dd></div>
                <div><dt>Recognition</dt><dd><b>{education.highlights[1]}</b>Academic recognition during the BS Computer Science program.</dd></div>
                <div><dt>Societies</dt><dd><b>Debating Society / FPDC</b>Secretary General Debating Society and Deputy Director General Internals, FAST Parliamentary Debating Championship.</dd></div>
              </dl>
              <ul className="pf-tags">{education.coursework.map((course) => <li key={course}>{course}</li>)}</ul>
            </div>
          </article>
          <article className="pf-entry">
            <div className="pf-entry-meta"><span>A Levels</span></div>
            <div className="pf-entry-main">
              <h3 className="pf-h3">Beaconhouse Potohar Campus</h3>
              <p className="pf-strong">3A* and 1A / SAT 1500</p>
              <ul className="pf-inline-list">{aLevelSubjects.map((subject) => <li key={subject}>{subject}</li>)}</ul>
            </div>
          </article>
          <article className="pf-entry">
            <div className="pf-entry-meta"><span>GCSE O Levels</span></div>
            <div className="pf-entry-main">
              <h3 className="pf-h3">Beaconhouse Potohar Campus</h3>
              <p className="pf-strong">10A*s</p>
              <ul className="pf-inline-list">{oLevelSubjects.map((subject) => <li key={subject}>{subject}</li>)}</ul>
            </div>
          </article>
        </div>
      </Section>

      <Section id="experience" number={sectionNumber("experience")} title="Experience">
        <p className="pf-lead pf-section-intro">From embedded systems and automation into agentic AI, data pipelines, and production coordination.</p>
        <div className="pf-entries">
          {experience.map((item, index) => {
            const [title, company] = displayText(item.title).split(" - ");
            const detail = experienceDetails[index];
            return (
              <article className="pf-entry" key={item.title}>
                <div className="pf-entry-meta">
                  <span>{item.period}</span>
                  {detail ? <span>{detail.location}</span> : null}
                </div>
                <div className="pf-entry-main">
                  {detail ? <p className="pf-eyebrow">{detail.focus}</p> : null}
                  <h3 className="pf-h3">{company ?? item.title}</h3>
                  <p className="pf-strong">{title}</p>
                  <ul className="pf-bullets">
                    {(detail?.impact ?? [displayText(item.detail)]).map((impact) => <li key={impact}>{impact}</li>)}
                  </ul>
                  {detail ? <ul className="pf-inline-list pf-muted">{detail.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul> : null}
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="featured" number={sectionNumber("featured")} title="Featured Projects">
        <div className="pf-card-grid">
          {featuredProjects.map((project) => (
            <FeaturedProjectCard key={project.id} onOpenPreview={() => setPreviewProject(project)} project={project} />
          ))}
        </div>
      </Section>

      <Section id="skills" number={sectionNumber("skills")} title="Skills">
        <dl className="pf-skills">
          {skills.map((group) => (
            <div key={group.category}>
              <dt>{group.category}</dt>
              <dd><ul className="pf-inline-list">{group.items.map((item) => <li key={item}>{item}</li>)}</ul></dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="projects-preview" number={sectionNumber("projects-preview")} title="All Projects">
        <ul className="pf-rows">
          {previewProjects.map((project) => (
            <li key={project.id}>
              <button onClick={() => setPreviewProject(project)} type="button">
                <span className="pf-row-title">{project.title}</span>
                <span className="pf-row-meta">{project.tags.slice(0, 3).join(" / ")}</span>
                <ArrowRight aria-hidden="true" className="pf-link-arrow" size={18} />
              </button>
            </li>
          ))}
        </ul>
        <div className="pf-actions">
          <button className="pf-btn pf-btn-primary" onClick={() => onNavigate("/projects")} type="button">
            View All Projects <ArrowRight aria-hidden="true" size={17} />
          </button>
        </div>
      </Section>

      <Section id="honors" number={sectionNumber("honors")} title="Leadership and Honors">
        <HonorsGallery />
      </Section>

      <ProfessionalFooter copyEmail={copyEmail} copyStatus={copyStatus} onNavigate={onNavigate} onSectionLink={scrollToSection} />
      <ProjectPreviewDialog onClose={() => setPreviewProject(null)} project={previewProject} />
    </main>
  );
}
