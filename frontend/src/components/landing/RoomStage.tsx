/**
 * Module: RoomStage.tsx
 * Description: The landing page's split room. The 3D render (Professional) and the line
 * drawing (Interactive) share one canvas; a blue divider between them leans toward
 * whichever side the pointer is over. Choosing Professional flies the camera into the
 * laptop screen; choosing Interactive hands the whole stage to the drawing.
 *
 * On phones the divider sweeps by itself and the cards under the stage are the buttons.
 * Without WebGL the stage reports "fallback" and the page shows the cards instead.
 */
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { RoomScene, StagePoint } from "./roomScene";

export type StageStatus = "loading" | "ready" | "fallback";
type PortfolioMode = "professional" | "room";

const REST_SPLIT = 0.54;
// How far the divider leans away from the pointer, and the limits it can lean to.
const LEAN = 0.6;
const MIN_SPLIT = 0.3;
const MAX_SPLIT = 0.78;
const FOCUS_SPLIT = { professional: 0.7, room: 0.38 } as const;
// Seconds per full sweep when the divider moves by itself on touch screens.
const SWEEP_PERIOD = 9;
const LEAVE_FADE_MS = 260;
const FLIGHT_LIMIT_MS = 1600;
const ROOM_HANDOFF_MS = 520;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export function RoomStage({
  motionEnabled,
  onChoose,
  onPrefetchRoom,
  onStatus,
}: {
  motionEnabled: boolean;
  onChoose: (mode: PortfolioMode) => void;
  onPrefetchRoom: () => void;
  onStatus: (status: StageStatus) => void;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meRef = useRef<HTMLImageElement | null>(null);
  const catRef = useRef<HTMLImageElement | null>(null);
  const sceneRef = useRef<RoomScene | null>(null);
  const splitRef = useRef(REST_SPLIT);
  const targetRef = useRef(REST_SPLIT);
  const busyRef = useRef(false);
  const [status, setStatus] = useState<StageStatus>("loading");
  const [leaving, setLeaving] = useState<PortfolioMode | null>(null);

  // Load three.js and the scene only after the heading has painted.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let cancelled = false;
    const placeSprite = (element: HTMLImageElement | null, point: StagePoint) => {
      if (!element) return;
      element.style.left = `${(point.x * 100).toFixed(2)}%`;
      element.style.top = `${(point.y * 100).toFixed(2)}%`;
    };

    import("./roomScene")
      .then(({ createRoomScene }) => {
        if (cancelled) return;
        const scene = createRoomScene(canvas, {
          screenSrc: "/media/pose2play-screen.jpg",
          reducedMotion: !motionEnabled,
          onFrame: ({ me, cat }) => {
            placeSprite(meRef.current, me);
            placeSprite(catRef.current, cat);
          },
        });
        scene.setSplit(splitRef.current);
        sceneRef.current = scene;
        setStatus("ready");
      })
      .catch((error: unknown) => {
        // No WebGL, or the chunk failed to load: the cards below still work.
        console.warn("Landing room unavailable, showing the cards instead.", error);
        if (!cancelled) setStatus("fallback");
      });

    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [motionEnabled]);

  useEffect(() => onStatus(status), [onStatus, status]);

  // Ease the divider toward its target; on touch screens, sweep it slowly while visible.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || status !== "ready") return undefined;
    const sweeps = motionEnabled && window.matchMedia("(hover: none)").matches;
    let visible = true;
    let frame = 0;
    const started = performance.now();

    const tick = (now: number) => {
      frame = 0;
      if (sweeps && !busyRef.current) {
        const phase = ((now - started) / 1000 / SWEEP_PERIOD) * Math.PI * 2;
        targetRef.current = 0.5 + Math.sin(phase) * 0.2;
      }
      const current = splitRef.current;
      const next = motionEnabled ? current + (targetRef.current - current) * 0.14 : targetRef.current;
      if (Math.abs(next - current) > 0.0004) {
        splitRef.current = next;
        stage.style.setProperty("--split", next.toFixed(4));
        sceneRef.current?.setSplit(next);
      }
      if (visible && (sweeps || busyRef.current || Math.abs(targetRef.current - splitRef.current) > 0.0004)) {
        frame = window.requestAnimationFrame(tick);
      }
    };
    const wake = () => {
      if (!frame) frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    observer.observe(stage);
    stage.addEventListener("pf-stage-wake", wake);
    wake();
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener("pf-stage-wake", wake);
    };
  }, [motionEnabled, status]);

  const aim = useCallback((split: number) => {
    targetRef.current = split;
    stageRef.current?.dispatchEvent(new Event("pf-stage-wake"));
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (busyRef.current || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    aim(clamp(REST_SPLIT + (REST_SPLIT - x) * LEAN, MIN_SPLIT, MAX_SPLIT));
    sceneRef.current?.setPointer(x * 2 - 1, y * 2 - 1);
  };

  const handlePointerLeave = () => {
    if (busyRef.current) return;
    aim(REST_SPLIT);
    sceneRef.current?.setPointer(0, 0);
  };

  const choose = async (mode: PortfolioMode) => {
    if (busyRef.current) return;
    const scene = sceneRef.current;
    if (!scene || !motionEnabled) {
      onChoose(mode);
      return;
    }
    busyRef.current = true;
    if (mode === "professional") {
      aim(1);
      // Never strand the visitor: if the flight stalls (a hidden tab pauses animation), go anyway.
      await Promise.race([scene.flyToLaptop(), wait(FLIGHT_LIMIT_MS)]);
      setLeaving("professional");
      await wait(LEAVE_FADE_MS);
    } else {
      onPrefetchRoom();
      aim(0);
      setLeaving("room");
      await wait(ROOM_HANDOFF_MS);
    }
    onChoose(mode);
  };

  return (
    <div
      className={`pf-stage pf-enter ${leaving ? `is-leaving-${leaving}` : ""}`}
      data-status={status}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      ref={stageRef}
      style={{ "--split": REST_SPLIT, "--reveal-delay": "420ms" } as CSSProperties}
    >
      <canvas aria-hidden="true" className="pf-stage-canvas" ref={canvasRef} />

      <div aria-hidden="true" className="pf-stage-side pf-stage-side-render">
        <span className="pf-stage-copy">
          <span className="pf-stage-eyebrow">The quick read</span>
          <span className="pf-stage-title">Professional Portfolio</span>
          <span className="pf-stage-text">Work, projects, and resume at a glance.</span>
          <span className="pf-link">Enter<ChevronRight size={16} strokeWidth={2.25} /></span>
        </span>
      </div>

      <div aria-hidden="true" className="pf-stage-side pf-stage-side-drawing">
        <img alt="" className="pf-stage-sprite pf-stage-sprite-me" ref={meRef} src="/media/sprite-me.png" />
        <img alt="" className="pf-stage-sprite pf-stage-sprite-cat" ref={catRef} src="/media/sprite-cat.png" />
        <span className="pf-stage-copy pf-stage-copy-end">
          <span className="pf-stage-eyebrow">The scenic route</span>
          <span className="pf-stage-title">Interactive Portfolio</span>
          <span className="pf-stage-text">Enter Ayaan&apos;s Room, the playable portfolio.</span>
          <span className="pf-link">Play<ChevronRight size={16} strokeWidth={2.25} /></span>
        </span>
      </div>

      <div aria-hidden="true" className="pf-stage-divider">
        <span className="pf-stage-handle">
          <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 22 14" width="22">
            <path d="M7 2L2 7l5 5M15 2l5 5-5 5" />
          </svg>
        </span>
      </div>

      <button
        aria-label="Professional Portfolio: work, projects, and resume at a glance"
        className="pf-stage-hit pf-stage-hit-start"
        onBlur={() => aim(REST_SPLIT)}
        onClick={() => void choose("professional")}
        onFocus={() => aim(FOCUS_SPLIT.professional)}
        type="button"
      />
      <button
        aria-label="Interactive Portfolio: enter Ayaan's Room, the playable portfolio"
        className="pf-stage-hit pf-stage-hit-end"
        onBlur={() => aim(REST_SPLIT)}
        onClick={() => void choose("room")}
        onFocus={() => {
          aim(FOCUS_SPLIT.room);
          onPrefetchRoom();
        }}
        onPointerEnter={onPrefetchRoom}
        type="button"
      />
    </div>
  );
}
