/**
 * Module: ProfessionalChrome.tsx
 * Description: Shared navigation, footer, section frame, and contact links for the
 * professional home page and the project archive page.
 */
import type { ReactNode } from "react";
import { ArrowUpRight, FileText, Github, Linkedin, Mail, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { config } from "../../config";
import type { CopyStatus } from "../../hooks/useCopyEmail";
import type { ProfessionalTheme } from "../../hooks/useProfessionalTheme";

export type PortfolioRoute = "/" | "/professional" | "/projects" | "/room";

export const sectionOrder = [
  ["about", "About Me"],
  ["contact", "Contact"],
  ["resume", "Resume"],
  ["education", "Education"],
  ["experience", "Experience"],
  ["featured", "Featured Projects"],
  ["skills", "Skills"],
  ["projects-preview", "All Projects"],
  ["honors", "Leadership"],
] as const;

export type SectionId = (typeof sectionOrder)[number][0];

/**
 * Scrolls to an in-page section, honouring the reduced-motion preference.
 *
 * Parameters
 * ----------
 * id : string
 *     DOM id of the target section.
 */
export function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

export function ProfessionalNav({
  current,
  onNavigate,
  onToggleSound,
  onToggleTheme,
  soundEnabled = false,
  theme,
}: {
  current: "home" | "projects";
  onNavigate: (path: PortfolioRoute) => void;
  onToggleSound?: () => void;
  onToggleTheme: () => void;
  soundEnabled?: boolean;
  theme: ProfessionalTheme;
}) {
  return (
    <header className="pf-nav">
      <div className="pf-container pf-nav-inner">
        <button className="pf-brand" onClick={() => onNavigate("/")} type="button">Ayaan Khan</button>
        <nav className="pf-nav-links" aria-label="Primary">
          <button
            aria-current={current === "home" ? "page" : undefined}
            onClick={() => (current === "home" ? scrollToSection("about") : onNavigate("/professional"))}
            type="button"
          >
            Story
          </button>
          <button aria-current={current === "projects" ? "page" : undefined} onClick={() => onNavigate("/projects")} type="button">
            Projects
          </button>
        </nav>
        <div className="pf-nav-actions">
          <button
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="pf-icon-btn"
            onClick={onToggleTheme}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            type="button"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {onToggleSound ? (
            <button
              aria-label={soundEnabled ? "Turn sound off" : "Turn sound on"}
              aria-pressed={soundEnabled}
              className="pf-icon-btn"
              onClick={onToggleSound}
              title={soundEnabled ? "Sound on" : "Sound off"}
              type="button"
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          ) : null}
          <button className="pf-btn pf-btn-secondary pf-nav-cta" onClick={() => onNavigate("/room")} type="button">
            Enter Interactive Portfolio
          </button>
        </div>
      </div>
    </header>
  );
}

export function Section({ children, id, number, title }: { children: ReactNode; id: SectionId; number: string; title: string }) {
  return (
    <section aria-labelledby={`${id}-title`} className="pf-section" id={id}>
      <div className="pf-container pf-section-grid">
        <header className="pf-section-head">
          <span className="pf-index">{number}</span>
          <h2 className="pf-h2" id={`${id}-title`}>{title}</h2>
        </header>
        <div className="pf-section-body">{children}</div>
      </div>
    </section>
  );
}

/**
 * Contact links. The "inline" variant is a compact row; the "list" variant is a
 * full-width list with hairline separators used in the Contact section.
 */
export function SocialLinks({
  copyEmail,
  copyStatus,
  variant = "inline",
}: {
  copyEmail: () => void;
  copyStatus: CopyStatus;
  variant?: "inline" | "list";
}) {
  const trailing = variant === "list" ? <ArrowUpRight aria-hidden="true" className="pf-link-arrow" size={18} /> : null;
  return (
    <ul className={`pf-social pf-social-${variant}`}>
      <li>
        <a href={config.githubUrl} rel="noreferrer" target="_blank"><Github aria-hidden="true" size={16} /><span>GitHub</span>{trailing}</a>
      </li>
      <li>
        <a href={config.linkedinUrl} rel="noreferrer" target="_blank"><Linkedin aria-hidden="true" size={16} /><span>LinkedIn</span>{trailing}</a>
      </li>
      <li>
        <button onClick={copyEmail} type="button">
          <Mail aria-hidden="true" size={16} />
          <span>{config.emailAddress}</span>
          <small aria-live="polite" className="pf-copy-status">{copyStatus === "copied" ? "Copied" : ""}</small>
        </button>
      </li>
      <li>
        <a href={config.resumeFallbackUrl} rel="noreferrer" target="_blank"><FileText aria-hidden="true" size={16} /><span>Resume</span>{trailing}</a>
      </li>
    </ul>
  );
}

export function ProfessionalFooter({
  copyEmail,
  copyStatus,
  onNavigate,
  onSectionLink,
}: {
  copyEmail: () => void;
  copyStatus: CopyStatus;
  onNavigate: (path: PortfolioRoute) => void;
  onSectionLink?: (id: string) => void;
}) {
  const goToSection = (id: string) => (onSectionLink ? onSectionLink(id) : onNavigate("/professional"));

  return (
    <footer className="pf-footer">
      <div className="pf-container">
        <div className="pf-footer-grid">
          <div className="pf-footer-identity">
            <p className="pf-footer-name">Ayaan Khan</p>
            <p>AI & Software Engineer building production-ready intelligent systems.</p>
          </div>
          <nav aria-label="Footer" className="pf-footer-links">
            {sectionOrder.slice(0, 5).map(([id, label]) => (
              <button key={id} onClick={() => goToSection(id)} type="button">{label}</button>
            ))}
            <button onClick={() => onNavigate("/projects")} type="button">Projects</button>
            <button onClick={() => onNavigate("/room")} type="button">Interactive Portfolio</button>
          </nav>
          <SocialLinks copyEmail={copyEmail} copyStatus={copyStatus} />
        </div>
        <div className="pf-footer-bottom">
          <span>© {new Date().getFullYear()} Ayaan Khan</span>
          <span>React / GSAP / Anime.js</span>
        </div>
      </div>
    </footer>
  );
}
