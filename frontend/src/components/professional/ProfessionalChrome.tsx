/**
 * Module: ProfessionalChrome.tsx
 * Description: Shared navigation, footer, text links, and contact links for the
 * professional home page and the project archive page.
 */
import type { CSSProperties, ReactNode } from "react";
import { ChevronRight, FileText, Github, Linkedin, Mail } from "lucide-react";
import { config } from "../../config";
import type { CopyStatus } from "../../hooks/useCopyEmail";
import { prefersReducedMotion, useScrolled } from "../../hooks/useMotion";
import { prefetchRoom } from "../../services/roomLoader";

export type PortfolioRoute = "/" | "/professional" | "/projects" | "/room";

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
  target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

/** Reveal delay helper for staggered `[data-reveal]` children. */
export function revealDelay(index: number, stepMs = 90): CSSProperties {
  return { "--reveal-delay": `${index * stepMs}ms` } as CSSProperties;
}

export function ProfessionalNav({ current, onNavigate }: { current: "home" | "projects"; onNavigate: (path: PortfolioRoute) => void }) {
  const scrolled = useScrolled(12);
  return (
    <header className={`pf-nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="pf-container pf-nav-inner">
        <button className="pf-nav-brand" onClick={() => onNavigate("/")} type="button">Ayaan Khan</button>
        <nav aria-label="Primary" className="pf-nav-links">
          <button
            aria-current={current === "home" ? "page" : undefined}
            onClick={() => (current === "home" ? window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" }) : onNavigate("/professional"))}
            type="button"
          >
            Story
          </button>
          <button aria-current={current === "projects" ? "page" : undefined} onClick={() => onNavigate("/projects")} type="button">
            Projects
          </button>
          <a href={config.resumeFallbackUrl} rel="noreferrer" target="_blank">Resume</a>
        </nav>
        <button className="pf-nav-cta" onClick={() => onNavigate("/room")} onFocus={prefetchRoom} onPointerEnter={prefetchRoom} type="button">Interactive Portfolio</button>
      </div>
    </header>
  );
}

export function TextLink({ children, href, onClick }: { children: ReactNode; href?: string; onClick?: () => void }) {
  const content = <>{children}<ChevronRight aria-hidden="true" size={16} strokeWidth={2.25} /></>;
  if (href) {
    return <a className="pf-link" href={href} rel="noreferrer" target="_blank">{content}</a>;
  }
  return <button className="pf-link" onClick={onClick} type="button">{content}</button>;
}

/** Contact links: "inline" is a compact row, "list" is a full-width list with dividers. */
export function SocialLinks({ copyEmail, copyStatus, variant = "inline" }: { copyEmail: () => void; copyStatus: CopyStatus; variant?: "inline" | "list" }) {
  const trailing = variant === "list" ? <ChevronRight aria-hidden="true" className="pf-row-chevron" size={20} /> : null;
  return (
    <ul className={`pf-social pf-social-${variant}`}>
      <li>
        <a href={config.githubUrl} rel="noreferrer" target="_blank"><Github aria-hidden="true" size={18} /><span>GitHub</span>{trailing}</a>
      </li>
      <li>
        <a href={config.linkedinUrl} rel="noreferrer" target="_blank"><Linkedin aria-hidden="true" size={18} /><span>LinkedIn</span>{trailing}</a>
      </li>
      <li>
        <button onClick={copyEmail} type="button">
          <Mail aria-hidden="true" size={18} />
          <span className="pf-email">{config.emailAddress}</span>
          <small aria-live="polite" className="pf-copy-status">{copyStatus === "copied" ? "Copied" : variant === "list" ? "Copy" : ""}</small>
        </button>
      </li>
      <li>
        <a href={config.resumeFallbackUrl} rel="noreferrer" target="_blank"><FileText aria-hidden="true" size={18} /><span>Resume</span>{trailing}</a>
      </li>
    </ul>
  );
}

/** Footer: copyright and the three contact links. */
export function ProfessionalFooter() {
  return (
    <footer className="pf-footer pf-band-dark">
      <div className="pf-container pf-footer-inner">
        <span>Copyright © {new Date().getFullYear()} Ayaan Khan</span>
        <nav aria-label="Contact" className="pf-footer-links">
          <a href={config.githubUrl} rel="noreferrer" target="_blank">GitHub</a>
          <a href={config.linkedinUrl} rel="noreferrer" target="_blank">LinkedIn</a>
          <a href={`mailto:${config.emailAddress}`}>{config.emailAddress}</a>
        </nav>
      </div>
    </footer>
  );
}
