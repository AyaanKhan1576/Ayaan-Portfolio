/**
 * Module: ProfessionalPortfolio.tsx
 * Description: Professional home page, built for a quick skim. Alternating dark, light and
 * gray bands; a centred hero; the Pose2Play demo video with its architecture stack beside
 * the explanation; About, Experience, Education, Projects and Honors laid out side by side
 * where they can be; and contact and resume tiles at the end. A to-scale section ruler on
 * the left (a strip under the nav on phones) tracks progress and jumps between sections.
 */
import { useRef, useState } from "react";
import { Download } from "lucide-react";
import { ExperienceTabs } from "../components/professional/ExperienceTabs";
import { HeroOrbit } from "../components/professional/HeroOrbit";
import { HonorsGallery } from "../components/professional/HonorsGallery";
import { PoseStack } from "../components/professional/PoseStack";
import {
  ProfessionalFooter,
  ProfessionalNav,
  SocialLinks,
  TextLink,
  revealDelay,
  scrollToSection,
  type PortfolioRoute,
} from "../components/professional/ProfessionalChrome";
import { AutoVideo, ProjectBentoTile, ProjectPreviewDialog, TagList } from "../components/professional/ProjectComponents";
import { ResumePaper } from "../components/professional/ResumePaper";
import { SectionRuler } from "../components/professional/SectionRuler";
import { SmartImage } from "../components/professional/SmartImage";
import { config } from "../config";
import { certifications, education } from "../data/education";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import { useCopyEmail } from "../hooks/useCopyEmail";
import { prefersReducedMotion, useReveal, useScrollProgress } from "../hooks/useMotion";
import { downloadResume } from "../services/api";
import { trackEvent } from "../services/analytics";
import { prefetchRoom } from "../services/roomLoader";
import type { Project } from "../types";

export type { PortfolioRoute } from "../components/professional/ProfessionalChrome";

const showcaseId = "pose2play";
// Project grid: one large tile, two regular tiles and one wide tile, in this order.
const gridProjects: Array<{ id: string; size: "large" | "regular" | "wide" }> = [
  { id: "financial-sentiment-rag", size: "large" },
  { id: "event-booking-microservices", size: "regular" },
  { id: "synthetic-music-detector", size: "regular" },
  { id: "multimodal-pdf-rag", size: "wide" },
];

export function ProfessionalPortfolio({ onNavigate }: { onNavigate: (path: PortfolioRoute) => void }) {
  const pageRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const nameRef = useRef<HTMLHeadingElement | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const [motionEnabled] = useState(() => !prefersReducedMotion());
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const { copyEmail, copyStatus } = useCopyEmail();

  const showcase = projects.find((project) => project.id === showcaseId);
  const grid = gridProjects.flatMap(({ id, size }) => {
    const project = projects.find((candidate) => candidate.id === id);
    return project ? [{ project, size }] : [];
  });
  const handleResumeDownload = (surface: string) => {
    void trackEvent({ eventType: "resume_download", metadata: { surface } });
    void downloadResume();
  };

  useReveal(pageRef);
  useScrollProgress(heroRef, "leave", "--hero-progress");
  useScrollProgress(showcaseRef, "enter", "--showcase-progress");

  return (
    <main className={`pf pf-home ${motionEnabled ? "pf-motion" : ""}`} ref={pageRef}>
      <ProfessionalNav current="home" onNavigate={onNavigate} />
      <SectionRuler />

      <section className="pf-band pf-band-dark pf-hero pf-hero-orbit" data-stop="Start" id="top" ref={heroRef}>
        <HeroOrbit anchorRef={nameRef} />
        <div className="pf-container pf-hero-inner">
          <p className="pf-hero-eyebrow pf-enter" style={revealDelay(1, 120)}>AI & Software Engineer</p>
          <h1 className="pf-display pf-enter" ref={nameRef} style={revealDelay(2, 120)}>Ayaan Khan</h1>
          <p className="pf-hero-lede pf-enter" style={revealDelay(3, 120)}>
            I build AI features and the backend systems behind them, from computer vision to document search and chat assistants.
          </p>
          <div className="pf-hero-actions pf-enter" style={revealDelay(4, 120)}>
            <button className="pf-btn" onClick={() => handleResumeDownload("professional_hero")} type="button">
              Download Resume <Download aria-hidden="true" size={17} />
            </button>
            <TextLink onClick={() => scrollToSection("contact")}>Get in touch</TextLink>
          </div>
          <div className="pf-enter" style={revealDelay(5, 120)}>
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
        <section aria-label={showcase.title} className="pf-band pf-band-dark pf-showcase" data-stop="Pose2Play" id="pose2play">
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

      <section aria-labelledby="pose-layers-title" className="pf-band pf-band-dark pf-section pf-inside-section">
        <div className="pf-container pf-inside">
          <div data-reveal="">
            <h2 className="pf-h2" id="pose-layers-title">Four layers, each free to change on its own.</h2>
            <p className="pf-sub">
              Computer vision, game logic and the VR interface are separated, so I could rework the pose model without touching the headset app.
            </p>
          </div>
          <div data-reveal="" style={revealDelay(1, 140)}>
            <PoseStack />
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-light pf-section" data-stop="About" id="about">
        <div className="pf-container pf-about">
          <div className="pf-about-pics" data-reveal="">
            <figure className="pf-about-portrait">
              <SmartImage alt="Ayaan Khan" fallback="Ayaan Khan" src="/media/portrait.jpg" />
            </figure>
            <figure className="pf-about-fluff">
              <SmartImage alt="Fluff the cat stretched out on a red chair" fallback="Fluff" src="/assets/fluff.jpeg" />
              <figcaption>Fluff</figcaption>
            </figure>
          </div>
          <div data-reveal="" style={revealDelay(1, 140)}>
            <p className="pf-statement">
              I build AI and backend systems, and I care most about the part after the demo: making them reliable enough to ship.
            </p>
            <p className="pf-about-text">
              I graduated in Computer Science from FAST NUCES in 2026 and now work as a Software Engineer at Knowledge Systems &amp; Practices. Along the way I’ve built LLM and RAG pipelines, AI agents, fullstack apps, cloud infrastructure, and real-time ML systems.
            </p>
            <p className="pf-about-text">
              Python is my main language, with a solid grounding in C and C++ underneath. I’m comfortable working across Docker, Kubernetes, CI/CD, data pipelines, and backend design.
            </p>
            <dl className="pf-about-skills" id="skills">
              {skills.map((group) => (
                <div key={group.category}>
                  <dt>{group.category}</dt>
                  <dd>{group.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-dark pf-section" data-stop="Experience" id="experience">
        <div className="pf-container">
          <h2 className="pf-h2 pf-section-title" data-reveal="">Where I’ve worked.</h2>
          <div data-reveal="" style={revealDelay(1, 120)}>
            <ExperienceTabs />
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-light pf-section" data-stop="Education" id="education">
        <div className="pf-container pf-edu">
          <div data-reveal="">
            <h2 className="pf-h2">Education.</h2>
            <p className="pf-sub">
              {education.degree}, FAST-NUCES {education.location}. {education.period.replace(" - ", " to ")}.
            </p>
            <ul className="pf-edu-facts">
              {education.honors.map((honor) => (
                <li key={honor.term}>
                  <span className="pf-edu-figure">{honor.gpa}</span>
                  <span><b>{honor.title}, {honor.term}.</b> {honor.semester} GPA, out of {education.cgpa.scale}.</span>
                </li>
              ))}
              <li>
                <span className="pf-edu-figure is-quiet">{education.cgpa.value}</span>
                <span><b>Cumulative GPA</b>, out of {education.cgpa.scale}.</span>
              </li>
            </ul>
          </div>
          <div className="pf-edu-side" data-reveal="" style={revealDelay(1, 140)}>
            {certifications.map((certification) => (
              <div className="pf-cert-card" key={certification.credentialId}>
                <img alt="AWS Certified Cloud Practitioner badge" decoding="async" loading="lazy" src="/assets/logos/aws-certified-cloud-practitioner.png" />
                <div>
                  <h3 className="pf-cert-name">{certification.name}</h3>
                  <p className="pf-meta">Issued {certification.issued} / Expires {certification.expires}</p>
                  <p className="pf-meta pf-credential">Credential {certification.credentialId}</p>
                </div>
              </div>
            ))}
            <h3 className="pf-edu-label">Activities and societies</h3>
            <ul className="pf-edu-list">
              {education.activities.map((activity) => <li key={activity}>{activity}</li>)}
            </ul>
            <h3 className="pf-edu-label">Relevant coursework</h3>
            <TagList items={education.coursework} />
            <p className="pf-meta pf-edu-school">Before university: A Levels (3A*, 1A) and O Levels (10A*) at Beaconhouse, SAT 1500.</p>
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-gray pf-section" data-stop="Projects" id="projects">
        <div className="pf-container">
          <div className="pf-section-head" data-reveal="">
            <h2 className="pf-h2">Things I’ve built.</h2>
            <TextLink onClick={() => onNavigate("/projects")}>View all {projects.length} projects</TextLink>
          </div>
          <div className="pf-bento">
            {grid.map(({ project, size }, index) => (
              <ProjectBentoTile index={index} key={project.id} onOpenPreview={() => setPreviewProject(project)} project={project} size={size} />
            ))}
          </div>
        </div>
      </section>

      <section className="pf-band pf-band-dark pf-section" data-stop="Honors" id="honors">
        <div className="pf-container">
          <h2 className="pf-h2 pf-section-title" data-reveal="">Outside of code.</h2>
          <HonorsGallery />
        </div>
      </section>

      <section aria-label="Contact and resume" className="pf-band pf-band-gray pf-section" data-stop="Contact" id="contact">
        <div className="pf-container pf-duo">
          <article className="pf-tile pf-contact-tile" data-reveal="">
            <p className="pf-kicker">Contact</p>
            <h2 className="pf-tile-title">Get in touch.</h2>
            <SocialLinks copyEmail={copyEmail} copyStatus={copyStatus} variant="list" />
          </article>
          <article className="pf-tile pf-band-dark pf-resume-tile" data-reveal="" id="resume" style={revealDelay(1, 140)}>
            <p className="pf-kicker">Resume</p>
            <h2 className="pf-tile-title">The short version.</h2>
            <p className="pf-tile-text">Everything on one page. Read it here or download a copy.</p>
            <div className="pf-button-row">
              <button className="pf-btn" onClick={() => handleResumeDownload("professional_editorial")} type="button">
                Download Resume <Download aria-hidden="true" size={17} />
              </button>
              <TextLink href={config.resumeFallbackUrl}>View Resume</TextLink>
            </div>
            <ResumePaper />
          </article>
        </div>
      </section>

      <ProfessionalFooter />
      <ProjectPreviewDialog onClose={() => setPreviewProject(null)} project={previewProject} />
    </main>
  );
}
