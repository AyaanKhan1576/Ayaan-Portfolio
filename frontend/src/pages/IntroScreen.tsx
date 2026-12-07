/**
 * Module: IntroScreen.tsx
 * Description: Landing page. Lets the visitor choose between the professional
 * portfolio and the interactive room.
 */
import type { CSSProperties } from "react";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { ResumePaper } from "../components/professional/ResumePaper";
import { SmartImage } from "../components/professional/SmartImage";
import { prefersReducedMotion } from "../hooks/useMotion";
import { prefetchRoom } from "../services/roomLoader";

type PortfolioRoute = "/" | "/professional" | "/room";
type PortfolioMode = "professional" | "room";

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

export function IntroScreen({
  lastMode,
  onNavigate,
}: {
  lastMode: PortfolioMode | null;
  onNavigate: (path: PortfolioRoute) => void;
}) {
  const [motionEnabled] = useState(() => !prefersReducedMotion());
  const continueLabel = lastMode === "room" ? "Continue Interactive Portfolio" : "Continue Professional Portfolio";
  const enterMode = (mode: PortfolioMode) => onNavigate(mode === "room" ? "/room" : "/professional");

  return (
    <main className={`pf pf-band pf-band-dark pf-gateway ${motionEnabled ? "pf-motion" : ""}`}>
      <section aria-labelledby="intro-title" className="pf-container pf-gateway-main">
        <div className="pf-gateway-heading">
          <p className="pf-hero-eyebrow pf-enter" style={delay(100)}>Ayaan Khan</p>
          <h1 className="pf-gateway-title pf-enter" id="intro-title" style={delay(200)}>AI & Software Engineer</h1>
          <p className="pf-hero-lede pf-enter" style={delay(300)}>There are two ways to explore this portfolio.</p>
        </div>

        <div aria-label="Choose portfolio experience" className="pf-gateway-options">
          <button className="pf-gateway-card pf-enter" onClick={() => enterMode("professional")} style={delay(420)} type="button">
            <span className="pf-gateway-copy">
              <span className="pf-eyebrow">The quick read</span>
              <span className="pf-gateway-card-title">Professional Portfolio</span>
              <span className="pf-gateway-card-text">Work, projects, and resume at a glance.</span>
              <span className="pf-link" aria-hidden="true">Enter<ChevronRight size={16} strokeWidth={2.25} /></span>
            </span>
            <span aria-hidden="true" className="pf-gateway-media pf-gateway-media-paper">
              <ResumePaper compact />
            </span>
          </button>

          <button className="pf-gateway-card pf-gateway-card-light pf-enter" onClick={() => enterMode("room")} onFocus={prefetchRoom} onPointerEnter={prefetchRoom} style={delay(540)} type="button">
            <span className="pf-gateway-copy">
              <span className="pf-eyebrow">The scenic route</span>
              <span className="pf-gateway-card-title">Interactive Portfolio</span>
              <span className="pf-gateway-card-text">Enter Ayaan&apos;s Room, the playable portfolio.</span>
              <span className="pf-link" aria-hidden="true">Play<ChevronRight size={16} strokeWidth={2.25} /></span>
            </span>
            <span className="pf-gateway-media pf-gateway-media-room">
              <SmartImage alt="" fallback="Ayaan's Room" priority src="/media/room-preview.png" />
            </span>
          </button>
        </div>

        {lastMode ? (
          <div className="pf-center pf-enter" style={delay(680)}>
            <button className="pf-link" onClick={() => enterMode(lastMode)} type="button">
              {continueLabel}<ChevronRight aria-hidden="true" size={16} strokeWidth={2.25} />
            </button>
          </div>
        ) : null}
      </section>
    </main>
  );
}
