/**
 * Module: ProfessionalPortfolio.tsx
 * Description: Professional home page. Alternating dark, light, and gray bands with a
 * cinematic hero, a scroll-scaled showcase video, the Pose2Play layers that open on
 * scroll, and restrained reveal motion.
 */
import { useRef, useState } from "react";
import { Download } from "lucide-react";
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
import { PoseLayers } from "../components/professional/PoseLayers";
import { AutoVideo, FeaturedProjectTile, ProjectPreviewDialog, ProjectThumb, TagList } from "../components/professional/ProjectComponents";
import { ResumePaper } from "../components/professional/ResumePaper";
import { SmartImage } from "../components/professional/SmartImage";
import { config } from "../config";
import { certifications, education } from "../data/education";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import { useCopyEmail } from "../hooks/useCopyEmail";
import { prefersReducedMotion, useReveal, useScrollProgress } from "../hooks/useMotion";
import { displayText } from "../lib/projectFilters";
import { downloadResume } from "../services/api";
import { trackEvent } from "../services/analytics";
import { prefetchRoom } from "../services/roomLoader";
import type { Project } from "../types";

export type { PortfolioRoute } from "../components/professional/ProfessionalChrome";

const featuredIds = ["pose2play", "financial-sentiment-rag", "event-booking-microservices", "synthetic-music-detector"];
const showcaseId = "pose2play";
const ARCHIVE_PREVIEW_COUNT = 3;

// Three plain facts under the hero. Kept quiet on purpose: context, not a sales block.
const heroPoints = [
  "Building production software full time at Knowledge Systems & Practices",
  "Dean's List my last two semesters",
  `${projects.length} projects, from rehab VR to cloud deployments`,
];

type ExperienceDetail = {
  focus: string;
  impact: string[];
  location: string;
  tags: string[];
};

// Curated per-role detail, keyed by the role title in data/experience.ts.
const experienceDetails: Record<string, ExperienceDetail> = {
  "Software Engineer - Knowledge Systems & Practices": {
    focus: "Software engineering",
    impact: [
      "Implemented code fixes for 181 audit findings in the first month, including 95 across school finance and payroll workflows such as payment reconciliation, refunds, and reversals.",
      "Reduced median staff dashboard read latency by 55%, from 2.94 s to 1.31 s, by removing redundant database lookups (synthetic benchmark of 5,000 students over 12 months).",
      "Consolidated 153 duplicated web and API response definitions into shared contracts, with an automated check that prevents duplication from returning.",
      "Improved background-job reliability with bounded retries, overlap prevention, and database reconnection, plus error tracking and documented health checks for 15 scheduled jobs.",
      "Strengthened role- and campus-based access controls and implemented approval workflows for personal data export and anonymization.",
    ],
    location: "Islamabad, on-site",
    tags: ["Finance workflows", "Performance", "API contracts", "Background jobs", "Access control"],
  },
  "Project Associate - Kodifly": {
    focus: "Project management",
    impact: ["Structured Jira workflows, PRDs, UATs, and technical reports.", "Improved cross-team clarity across software and hardware requirements."],
    location: "Islamabad",
    tags: ["Jira", "PRDs", "UATs", "Project management"],
  },
  "Data Analyst Intern - sïParadigm Diagnostic Informatics": {
    focus: "Data automation",
    impact: ["Automated preprocessing for 200+ GB of medical PDFs.", "Applied spaCy NER with 90%+ record linkage accuracy.", "Built QA tooling that reduced manual review by about 70%."],
    location: "Remote",
    tags: ["Python", "PostgreSQL", "spaCy NER", "Pandas"],
  },
  "Agentic AI Intern - DreamAI Software": {
    focus: "Agentic AI",
    impact: ["Built a multi-agent weather chatbot with Google ADK and Gemini.", "Added evaluation loops with OpenAI Evals and Pydantic AI."],
    location: "Remote",
    tags: ["Google ADK", "Gemini API", "WeatherAPI", "OpenAI Evals"],
  },
  "Software Development Intern - Teresol Pvt. Ltd.": {
    focus: "Systems programming",
    impact: ["Developed and debugged C/C++ modules for embedded Linux.", "Automated engineering workflows with Bash scripting."],
    location: "Islamabad",
    tags: ["C/C++", "Embedded Linux", "Bash", "Automation"],
  },
};

export function ProfessionalPortfolio({ onNavigate }: { onNavigate: (path: PortfolioRoute) => void }) {
  const pageRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const [motionEnabled] = useState(() => !prefersReducedMotion());
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const { copyEmail, copyStatus } = useCopyEmail();

  const featuredProjects = projects.filter((project) => featuredIds.includes(project.id));
  const showcase = projects.find((project) => project.id === showcaseId);
  const handleResumeDownload = (surface: string) => {
    void trackEvent({ eventType: "resume_download", metadata: { surface } });
    void downloadResume();
  };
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
            I build AI features and the backend systems behind them, from computer vision to document search and chat assistants.
          </p>
          <ul className="pf-hero-points pf-enter" style={revealDelay(4, 120)}>
            {heroPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <div className="pf-hero-actions pf-enter" style={revealDelay(5, 120)}>
            <button className="pf-btn" onClick={() => handleResumeDownload("professional_hero")} type="button">
              Download Resume <Download aria-hidden="true" size={17} />
            </button>
            <TextLink onClick={() => scrollToSection("contact")}>Get in touch</TextLink>
          </div>
          <div className="pf-enter" style={revealDelay(6, 120)}>
            <SocialLinks copyEmail={copyEmail} copyStatus={copyStatus} />
            <p className="pf-hero-alt">
              Prefer something playful?{" "}
              <button onClick={() => onNavigate("/room")} onFocus={prefetchRoom} onPointerEnter={prefetchRoom} type="button">
                Walk through the interactive room
              </button>
            </p>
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
              <p className="pf-tile-text">{showcase.summary}</p>
              <TextLink onClick={() => setPreviewProject(showcase)}>Watch the demo</TextLink>
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="pose-layers-title" className="pf-band pf-band-dark pf-section pf-layers-section">
        <div className="pf-container">
          <header className="pf-section-header" data-reveal="">
            <p className="pf-kicker">Inside Pose2Play</p>
            <h2 className="pf-headline" id="pose-layers-title">Four layers, each free to change on its own.</h2>
            <div className="pf-subhead">
              Computer vision, game logic and the VR interface are separated, so I could rework the pose model without touching the headset app.
            </div>
          </header>
          <PoseLayers />
        </div>
      </section>

      <section className="pf-band pf-band-light pf-section" id="about">
        <div className="pf-container">
          <p className="pf-kicker" data-reveal="">About Me</p>
          <p className="pf-statement" data-reveal="">
            I build AI and backend systems, <span>and I care most about the part after the demo: making them reliable enough to ship.</span>
          </p>
          <div className="pf-about-grid">
            <figure className="pf-portrait" data-reveal="">
              <SmartImage alt="Ayaan Khan" fallback="Ayaan Khan" src="/media/portrait.jpg" />
            </figure>
            <div className="pf-about-copy" data-reveal="" style={revealDelay(1, 140)}>
              <p>I graduated in Computer Science from FAST NUCES in 2026 and now work as a Software Engineer at Knowledge Systems &amp; Practices. Along the way I’ve built LLM and RAG pipelines, AI agents, fullstack apps, cloud infrastructure, and real-time ML systems.</p>
              <p>Python is my main language, with a solid grounding in C and C++ underneath. I’m comfortable working across Docker, Kubernetes, CI/CD, data pipelines, and backend design.</p>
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
            <h2 className="pf-tile-title">The short version.</h2>
            <p className="pf-tile-text">Everything on one page. Read it here or download a copy.</p>
            <div className="pf-button-row">
              <button
                className="pf-btn"
                onClick={() => handleResumeDownload("professional_editorial")}
                type="button"
              >
                Download Resume <Download aria-hidden="true" size={17} />
              </button>
              <TextLink href={config.resumeFallbackUrl}>View Resume</TextLink>
            </div>
            <ResumePaper />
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
              {education.honors.map((honor) => (
                <div key={honor.term}>
                  <dt>{honor.title}, {honor.term}</dt>
                  <dd><b className="pf-stat-figure">{honor.gpa}</b>{honor.semester} GPA, out of {education.cgpa.scale}.</dd>
                </div>
              ))}
              <div className="pf-stat-quiet">
                <dt>Cumulative GPA</dt>
                <dd><b>{education.cgpa.value}</b>Out of {education.cgpa.scale}, {education.degree}.</dd>
              </div>
            </dl>
            <div className="pf-edu-foot">
              <div>
                <p className="pf-eyebrow">Activities and societies</p>
                <ul className="pf-plain-list">
                  {education.activities.map((activity) => <li key={activity}>{activity}</li>)}
                </ul>
              </div>
              <div>
                <p className="pf-eyebrow">Relevant coursework</p>
                <TagList items={education.coursework} />
              </div>
            </div>
            <p className="pf-edu-school-line">
              Before university: A Levels (3A*, 1A) and O Levels (10A*) at Beaconhouse, SAT 1500.
            </p>
          </article>
          {certifications.map((certification) => (
            <article className="pf-tile pf-cert pf-cert-wide" data-reveal="" key={certification.credentialId}>
              <div>
                <p className="pf-eyebrow">Certification</p>
                <p className="pf-big-figure">AWS</p>
                <p className="pf-figure-sub">Certified Cloud Practitioner</p>
              </div>
              <div>
                <h3 className="pf-title-md">{certification.issuer}</h3>
                <p className="pf-meta">Issued {certification.issued} / Expires {certification.expires}</p>
                <p className="pf-meta pf-credential"><span>Credential ID</span><span>{certification.credentialId}</span></p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="pf-band pf-band-dark pf-section" id="experience">
        <div className="pf-container">
          <SectionHeader kicker="Experience" title="Where I’ve worked.">
            I started out writing C/C++ for embedded Linux, moved through data and agentic AI internships, and now build production software full time.
          </SectionHeader>
          <ol className="pf-timeline">
            {experience.map((item) => {
              const [title, company] = displayText(item.title).split(" - ");
              const detail = experienceDetails[displayText(item.title)];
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

      <section className="pf-band pf-band-gray pf-section" id="work">
        <div className="pf-container">
          <SectionHeader kicker="Projects and Skills" title="Things I’ve built.">
            {projects.length} projects so far, from computer vision and RAG to AI agents, backend services, DevOps, and data science.
          </SectionHeader>
          <div className="pf-feature-grid">
            {featuredProjects.map((project, index) => (
              <FeaturedProjectTile index={index} key={project.id} onOpenPreview={() => setPreviewProject(project)} project={project} />
            ))}
          </div>

          <div className="pf-subsection-head" data-reveal="">
            <h3 className="pf-title-lg">More from the archive.</h3>
            <TextLink onClick={() => onNavigate("/projects")}>View all {projects.length} projects</TextLink>
          </div>
          <div className="pf-thumb-grid">
            {archivePreview.map((project, index) => (
              <ProjectThumb index={index} key={project.id} onOpenPreview={() => setPreviewProject(project)} project={project} />
            ))}
          </div>

          <div className="pf-subsection-head" data-reveal="" id="skills">
            <h3 className="pf-title-lg">Grouped capabilities.</h3>
          </div>
          <div className="pf-tile pf-skills-tile" data-reveal="">
            <div className="pf-skill-grid">
              {skills.map((group) => (
                <div className="pf-skill" key={group.category}>
                  <h4 className="pf-title-md">{group.category}</h4>
                  <TagList items={group.items} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-dark pf-section" id="honors">
        <div className="pf-container">
          <SectionHeader kicker="Leadership and Honors" title="Outside of code." />
          <HonorsGallery />
        </div>
      </section>

      <ProfessionalFooter copyEmail={copyEmail} copyStatus={copyStatus} onNavigate={onNavigate} onSectionLink={scrollToSection} />
      <ProjectPreviewDialog onClose={() => setPreviewProject(null)} project={previewProject} />
    </main>
  );
}
