/**
 * Module: ProfessionalChrome.tsx
 * Description: Shared navigation, footer, text links, and contact links for the
 * professional home page and the project archive page.
 */
import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronRight, FileText, Github, Linkedin, Mail } from "lucide-react";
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

/** True while the hero's large name is still visible below the navigation bar. */
function useHeroNameInView(heroNameRef?: RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(Boolean(heroNameRef));
  useEffect(() => {
    const name = heroNameRef?.current;
    if (!name || !("IntersectionObserver" in window)) {
      setInView(false);
      return undefined;
    }
    const navHeight = parseFloat(getComputedStyle(name).getPropertyValue("--nav-h")) || 52;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: `-${navHeight}px 0px 0px 0px` });
    observer.observe(name);
    return () => observer.disconnect();
  }, [heroNameRef]);
  return inView;
}

type ProfessionalNavProps = {
  current: "home" | "projects";
  /** The hero's own name; the bar leaves its copy out until this one has scrolled away. */
  heroNameRef?: RefObject<HTMLElement | null>;
  onNavigate: (path: PortfolioRoute) => void;
};

export function ProfessionalNav({ current, heroNameRef, onNavigate }: ProfessionalNavProps) {
  const scrolled = useScrolled(12);
  const heroNameInView = useHeroNameInView(heroNameRef);
  return (
    <header className={`pf-nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="pf-container pf-nav-inner">
        <button className={`pf-nav-brand ${heroNameInView ? "is-hidden" : ""}`} onClick={() => onNavigate("/")} type="button">Ayaan Khan</button>
        <nav aria-label="Primary" className="pf-nav-links">
          <button
            aria-current={current === "home" ? "page" : undefined}
            className="pf-nav-wide"
            onClick={() => (current === "home" ? window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" }) : onNavigate("/professional"))}
            type="button"
          >
            Home
          </button>
          <button aria-current={current === "projects" ? "page" : undefined} onClick={() => onNavigate("/projects")} type="button">
            Projects
          </button>
          <a className="pf-nav-wide" href={config.resumeFallbackUrl} rel="noreferrer" target="_blank">Resume</a>
        </nav>
        <button className="pf-nav-cta" onClick={() => onNavigate("/room")} onFocus={prefetchRoom} onPointerEnter={prefetchRoom} type="button">
          Interactive room<ArrowUpRight aria-hidden="true" size={15} strokeWidth={2.25} />
        </button>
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
