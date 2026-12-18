/**
 * Module: IntroScreen.tsx
 * Description: Landing page. One room seen two ways: the 3D render leads to the
 * professional portfolio, the line drawing to the interactive room. The cards under the
 * stage are the buttons on phones and the whole page when WebGL is unavailable. Under
 * them, rolling strips show the companies Ayaan built for and worked with.
 */
import type { CSSProperties } from "react";
import { useCallback, useState } from "react";
import { ChevronRight } from "lucide-react";
import { CompanyStrips } from "../components/landing/CompanyStrips";
import { RoomStage, type StageStatus } from "../components/landing/RoomStage";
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
  const [stageStatus, setStageStatus] = useState<StageStatus>("loading");
  const continueLabel = lastMode === "room" ? "Continue Interactive Portfolio" : "Continue Professional Portfolio";
  const enterMode = useCallback((mode: PortfolioMode) => onNavigate(mode === "room" ? "/room" : "/professional"), [onNavigate]);
  const hasStage = stageStatus !== "fallback";

  return (
    <main className={`pf pf-band pf-band-dark pf-gateway ${motionEnabled ? "pf-motion" : ""} ${hasStage ? "pf-gateway-has-stage" : ""}`}>
      <section aria-labelledby="intro-title" className="pf-container pf-gateway-main">
        <div className="pf-gateway-heading">
          <p className="pf-hero-eyebrow pf-enter" style={delay(100)}>Ayaan Khan</p>
          <h1 className="pf-gateway-title pf-enter" id="intro-title" style={delay(200)}>AI & Software Engineer</h1>
          <p className="pf-hero-lede pf-enter" style={delay(300)}>There are two ways to explore this portfolio.</p>
        </div>

        {hasStage ? (
          <RoomStage motionEnabled={motionEnabled} onChoose={enterMode} onPrefetchRoom={prefetchRoom} onStatus={setStageStatus} />
        ) : null}

        <div aria-label="Choose portfolio experience" className="pf-gateway-options">
          <button className="pf-gateway-card pf-enter" onClick={() => enterMode("professional")} style={delay(520)} type="button">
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

          <button className="pf-gateway-card pf-gateway-card-light pf-enter" onClick={() => enterMode("room")} onFocus={prefetchRoom} onPointerEnter={prefetchRoom} style={delay(600)} type="button">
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

        {hasStage || lastMode ? (
          <p className="pf-gateway-foot pf-enter" style={delay(680)}>
            {hasStage ? <span className="pf-gateway-hint">Move across the room to see both sides. </span> : null}
            {lastMode ? (
              <>
                Your last choice is remembered:{" "}
                <button className="pf-link" onClick={() => enterMode(lastMode)} type="button">
                  {continueLabel}<ChevronRight aria-hidden="true" size={16} strokeWidth={2.25} />
                </button>
              </>
            ) : null}
          </p>
        ) : null}
      </section>

      <div className="pf-container pf-enter" style={delay(760)}>
        <CompanyStrips />
      </div>
    </main>
  );
}
