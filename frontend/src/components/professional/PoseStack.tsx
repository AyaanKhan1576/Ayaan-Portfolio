/**
 * Module: PoseStack.tsx
 * Description: Pose2Play's architecture as a stack of four isometric plates with labels,
 * the application layer in blue. Hovering a plate lifts it. On narrow screens the drawing
 * is cropped to the plates and the layers are listed as text underneath, so the labels
 * stay readable.
 */
import { useEffect, useState } from "react";

type Layer = { name: string; detail: string; modules: number };

const LAYERS: Layer[] = [
  { name: "Client", detail: "VR headset (Unity), clinician dashboard, webcam", modules: 3 },
  { name: "Application", detail: "Pose detection, exercise analysis, adaptive difficulty, VR game, reports", modules: 5 },
  { name: "Data", detail: "Profiles, sessions and reps, form feedback, cloud storage", modules: 4 },
  { name: "Infrastructure", detail: "Adaptive learning, CV runtime, analytics, databases", modules: 4 },
];
const FOCUS = 1;

// Isometric geometry in SVG units: plate centre x, half-extents, thickness, label column.
const CX = 175;
const U = 115;
const V = 78;
const T = 7;
const LABEL_X = 370;
const PLATE_TOPS = [110, 205, 300, 395];
const WRAP_CHARS = 30;
const WIDE_BOX = "-6 34 640 460";
const NARROW_BOX = "-6 34 370 460";
const NARROW_QUERY = "(max-width: 860px)";

const BLUE = "#2997ff";

/** Projects plate coordinates (u, v, height z) to an SVG "x,y" pair. */
function iso(cy: number, u: number, v: number, z = 0): string {
  return `${(CX + 0.866 * (u - v)).toFixed(1)},${(cy + 0.5 * (u + v) - z).toFixed(1)}`;
}

function wrapWords(text: string, width: number): string[] {
  return text.split(" ").reduce<string[]>((lines, word) => {
    const last = lines[lines.length - 1];
    if (last && `${last} ${word}`.length <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
    return lines;
  }, []);
}

function useMatches(query: string): boolean {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const sync = () => setMatches(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [query]);
  return matches;
}

function Modules({ count, cy, focused }: { count: number; cy: number; focused: boolean }) {
  const width = 32;
  const depth = 24;
  const height = 13;
  return (
    <>
      {Array.from({ length: count }, (_, index) => {
        const u = -U + 30 + (index % 3) * 66;
        const v = -V + 28 + Math.floor(index / 3) * 62;
        const top = [iso(cy, u, v, height), iso(cy, u + width, v, height), iso(cy, u + width, v + depth, height), iso(cy, u, v + depth, height)].join(" ");
        const front = [iso(cy, u, v + depth, height), iso(cy, u + width, v + depth, height), iso(cy, u + width, v + depth, 0), iso(cy, u, v + depth, 0)].join(" ");
        const right = [iso(cy, u + width, v, height), iso(cy, u + width, v + depth, height), iso(cy, u + width, v + depth, 0), iso(cy, u + width, v, 0)].join(" ");
        return (
          <g key={index}>
            <polygon fill={focused ? "#0b3a6b" : "#1c1c1e"} points={front} />
            <polygon fill={focused ? "#0d4a8a" : "#242426"} points={right} />
            <polygon fill={focused ? BLUE : "#3a3a3c"} points={top} />
          </g>
        );
      })}
    </>
  );
}

export function PoseStack() {
  const narrow = useMatches(NARROW_QUERY);
  // Drawn bottom-up so upper plates overlap the ones below.
  const order = LAYERS.map((_, index) => index).reverse();

  return (
    <div className="pf-stack">
      <svg
        aria-label="Pose2Play architecture: client, application, data and infrastructure layers"
        role="img"
        viewBox={narrow ? NARROW_BOX : WIDE_BOX}
      >
        {order.map((index) => {
          const layer = LAYERS[index];
          const cy = PLATE_TOPS[index];
          const focused = index === FOCUS;
          const stroke = focused ? BLUE : "rgba(255,255,255,0.28)";
          const side = [iso(cy, -U, V), iso(cy, U, V), iso(cy, U, -V), iso(cy, U, -V, -T), iso(cy, U, V, -T), iso(cy, -U, V, -T)].join(" ");
          const face = [iso(cy, -U, -V), iso(cy, U, -V), iso(cy, U, V), iso(cy, -U, V)].join(" ");
          const [anchorX, anchorY] = iso(cy, U, -V).split(",").map(Number);
          return (
            <g className="pf-stack-plate" key={layer.name}>
              <polygon fill={focused ? "#0b3a6b" : "#111113"} points={side} stroke={stroke} strokeWidth={1} />
              <polygon fill={focused ? "rgba(41,151,255,0.16)" : "rgba(255,255,255,0.035)"} points={face} stroke={stroke} strokeWidth={1.2} />
              <Modules count={layer.modules} cy={cy} focused={focused} />
              <g className="pf-stack-label">
                <line stroke={focused ? BLUE : "rgba(255,255,255,0.25)"} strokeWidth={1} x1={anchorX + 6} x2={LABEL_X - 10} y1={anchorY} y2={cy - 2} />
                <circle cx={LABEL_X - 10} cy={cy - 2} fill={focused ? BLUE : "#86868b"} r={2.5} />
                <text fill={focused ? BLUE : "#f5f5f7"} fontSize={20} fontWeight={600} x={LABEL_X} y={cy + 2}>{layer.name}</text>
                {wrapWords(layer.detail, WRAP_CHARS).map((line, lineIndex) => (
                  <text fill="#a1a1a6" fontSize={16.5} key={line} x={LABEL_X} y={cy + 23 + lineIndex * 21}>{line}</text>
                ))}
              </g>
            </g>
          );
        })}
      </svg>
      <ul className="pf-stack-list">
        {LAYERS.map((layer, index) => (
          <li className={index === FOCUS ? "is-focused" : undefined} key={layer.name}>
            <b>{layer.name}</b>
            <span>{layer.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
