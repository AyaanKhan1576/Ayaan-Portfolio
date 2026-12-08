/**
 * Module: PoseLayers.tsx
 * Description: Pose2Play's architecture as an exploded isometric stack. The four layers
 * start pressed together and lift apart one at a time as the section scrolls through the
 * viewport; the layer in focus turns blue. Reduced motion shows the finished stack with
 * the application layer in focus.
 */
import type { RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../hooks/useMotion";

type Layer = { name: string; detail: string; modules: number };

const LAYERS: Layer[] = [
  { name: "Client", detail: "VR headset (Unity), clinician dashboard, webcam", modules: 3 },
  { name: "Application", detail: "Pose detection, exercise analysis, adaptive difficulty, VR game, reports", modules: 5 },
  { name: "Data", detail: "Profiles, sessions and reps, form feedback, cloud storage", modules: 4 },
  { name: "Infrastructure", detail: "Adaptive learning, CV runtime, analytics, databases", modules: 4 },
];
const RESTING_FOCUS = 1;

// Isometric plate geometry in SVG units: centre x, half-extents and thickness.
const CX = 300;
const U = 150;
const V = 100;
const T = 8;
const OPEN_TOP = 135;
const OPEN_GAP = 128;
const CLOSED_GAP = 30;
const LABEL_X = 636;
const WRAP = 38;

const WIDE_BOX = "0 0 980 660";
const COMPACT_BOX = "30 0 540 660";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (value: number) => 1 - (1 - value) ** 3;

/** Projects plate coordinates (u, v, height z) to an SVG "x,y" pair. */
function iso(cy: number, u: number, v: number, z = 0): string {
  return `${(CX + 0.866 * (u - v)).toFixed(1)},${(cy + 0.5 * (u + v) - z).toFixed(1)}`;
}

function isoPoint(cy: number, u: number, v: number): [number, number] {
  return [CX + 0.866 * (u - v), cy + 0.5 * (u + v)];
}

function wrapWords(text: string, width: number): string[] {
  const lines: string[] = [];
  let current = "";
  text.split(" ").forEach((word) => {
    if (current && current.length + word.length + 1 > width) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  });
  if (current) lines.push(current);
  return lines;
}

/**
 * Tracks how far a section has travelled through the viewport, from 0 (its top at the
 * viewport's lower edge) to 1 (most of it scrolled past the middle).
 */
function useSectionProgress(ref: RefObject<HTMLElement | null>, enabled: boolean): number {
  const [progress, setProgress] = useState(enabled ? 0 : 1);
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const raw = (viewport * 0.9 - rect.top) / Math.max(rect.height * 0.85, 1);
      // Two-decimal steps keep React re-renders to what the eye can see.
      setProgress(Math.round(clamp01(raw) * 100) / 100);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, enabled]);
  return progress;
}

function useCompact(query = "(max-width: 640px)"): boolean {
  const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return compact;
}

function Plate({ cy, focused }: { cy: number; focused: boolean }) {
  const stroke = focused ? "rgba(41,151,255,0.9)" : "rgba(255,255,255,0.24)";
  const fill = focused ? "rgba(41,151,255,0.10)" : "rgba(255,255,255,0.045)";
  const edge = focused ? "rgba(41,151,255,0.30)" : "rgba(255,255,255,0.08)";
  return (
    <g className="pf-layers-plate">
      <polygon fill={edge} points={`${iso(cy, -U, V)} ${iso(cy, U, V)} ${iso(cy, U, V, -T)} ${iso(cy, -U, V, -T)}`} stroke={stroke} />
      <polygon fill={edge} points={`${iso(cy, U, V)} ${iso(cy, U, -V)} ${iso(cy, U, -V, -T)} ${iso(cy, U, V, -T)}`} stroke={stroke} />
      <polygon fill={fill} points={`${iso(cy, -U, -V)} ${iso(cy, U, -V)} ${iso(cy, U, V)} ${iso(cy, -U, V)}`} stroke={stroke} strokeWidth={1.2} />
    </g>
  );
}

function Modules({ count, cy, focused }: { count: number; cy: number; focused: boolean }) {
  const top = focused ? "rgba(90,184,255,0.55)" : "rgba(255,255,255,0.13)";
  const side = focused ? "rgba(41,151,255,0.35)" : "rgba(255,255,255,0.06)";
  const line = focused ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.18)";
  const width = 36;
  const depth = 56;
  const height = 12;
  const step = (2 * U - 40) / count;
  return (
    <g strokeWidth={0.8}>
      {Array.from({ length: count }, (_, index) => {
        const u0 = -U + 20 + index * step + (step - width) / 2;
        const u1 = u0 + width;
        const v0 = -depth / 2;
        const v1 = depth / 2;
        return (
          <g key={index}>
            <polygon fill={side} points={`${iso(cy, u0, v1)} ${iso(cy, u1, v1)} ${iso(cy, u1, v1, height)} ${iso(cy, u0, v1, height)}`} stroke={line} />
            <polygon fill={side} points={`${iso(cy, u1, v1)} ${iso(cy, u1, v0)} ${iso(cy, u1, v0, height)} ${iso(cy, u1, v1, height)}`} stroke={line} />
            <polygon fill={top} points={`${iso(cy, u0, v0, height)} ${iso(cy, u1, v0, height)} ${iso(cy, u1, v1, height)} ${iso(cy, u0, v1, height)}`} stroke={line} />
          </g>
        );
      })}
    </g>
  );
}

export function PoseLayers() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [motionEnabled] = useState(() => !prefersReducedMotion());
  const progress = useSectionProgress(rootRef, motionEnabled);
  const compact = useCompact();

  // Closed, the stack sits in the middle of the drawing; each layer then lifts or drops
  // to its open position in turn, top first.
  const middle = OPEN_TOP + ((LAYERS.length - 1) * OPEN_GAP) / 2;
  const centres = LAYERS.map((_, index) => {
    const closed = middle + (index - (LAYERS.length - 1) / 2) * CLOSED_GAP;
    const open = OPEN_TOP + index * OPEN_GAP;
    const lift = easeOut(clamp01((progress - index * 0.08) / 0.45));
    return closed + (open - closed) * lift;
  });
  const focus = motionEnabled ? Math.min(LAYERS.length - 1, Math.floor(clamp01((progress - 0.3) / 0.65) * LAYERS.length)) : RESTING_FOCUS;
  const labelsShown = !compact;
  const labelOpacity = clamp01((progress - 0.35) / 0.25);

  return (
    <div className="pf-layers" ref={rootRef}>
      <svg
        aria-label="Pose2Play architecture as four separated layers: client, application, data and infrastructure."
        className="pf-layers-svg"
        role="img"
        viewBox={labelsShown ? WIDE_BOX : COMPACT_BOX}
      >
        {[-100, 0, 100].map((u) => {
          const [x1, y1] = isoPoint(centres[0], u, 0);
          const [x2, y2] = isoPoint(centres[centres.length - 1], u, 0);
          return <line key={u} stroke="rgba(255,255,255,0.14)" strokeDasharray="3 5" x1={x1} x2={x2} y1={y1} y2={y2} />;
        })}
        {LAYERS.map((_, index) => index)
          .reverse()
          .map((index) => (
            <g key={LAYERS[index].name}>
              <Plate cy={centres[index]} focused={index === focus} />
              <Modules count={LAYERS[index].modules} cy={centres[index]} focused={index === focus} />
            </g>
          ))}
        {labelsShown
          ? LAYERS.map((layer, index) => {
              const focused = index === focus;
              const [x0, y0] = isoPoint(centres[index], U, -V / 2);
              const colour = focused ? "#2997ff" : "rgba(255,255,255,0.35)";
              return (
                <g key={layer.name} opacity={motionEnabled ? labelOpacity : 1}>
                  <polyline fill="none" points={`${x0.toFixed(1)},${y0.toFixed(1)} ${(LABEL_X - 16).toFixed(1)},${y0.toFixed(1)}`} stroke={colour} />
                  <circle cx={x0} cy={y0} fill={colour} r={3.5} />
                  <text fill={focused ? "#f5f5f7" : "#d2d2d7"} fontSize={22} fontWeight={700} letterSpacing={-0.4} x={LABEL_X} y={y0 - 4}>
                    {layer.name}
                  </text>
                  {wrapWords(layer.detail, WRAP).map((line, lineIndex) => (
                    <text fill="#a1a1a6" fontSize={15} key={line} x={LABEL_X} y={y0 + 20 + lineIndex * 20}>
                      {line}
                    </text>
                  ))}
                </g>
              );
            })
          : null}
      </svg>

      {compact ? (
        <ol className="pf-layers-list">
          {LAYERS.map((layer, index) => (
            <li className={index === focus ? "is-focused" : undefined} key={layer.name}>
              <h3>{layer.name}</h3>
              <p>{layer.detail}</p>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
