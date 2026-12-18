/**
 * Module: Marquee.tsx
 * Description: A row of items that rolls sideways without end. The list is rendered twice
 * and the track slides by one copy's width, so the loop has no seam; the second copy is
 * hidden from assistive technology. The row pauses on hover and keyboard focus, and with
 * reduced motion it stops and wraps into a static, centred list (see styles/proof.css).
 */
import type { CSSProperties, ReactNode } from "react";

export function Marquee({
  children,
  className = "",
  durationS,
  gapPx,
  label,
  reverse = false,
}: {
  /** `<li>` elements. */
  children: ReactNode;
  className?: string;
  /** Seconds for one copy to pass; longer for longer lists so the speed stays even. */
  durationS: number;
  gapPx: number;
  label: string;
  reverse?: boolean;
}) {
  const style = { "--marquee-duration": `${durationS}s`, "--marquee-gap": `${gapPx}px` } as CSSProperties;
  return (
    <div className={`pf-marquee ${reverse ? "is-reverse" : ""} ${className}`} style={style}>
      <div className="pf-marquee-track">
        <ul aria-label={label} className="pf-marquee-list">{children}</ul>
        <ul aria-hidden="true" className="pf-marquee-list pf-marquee-copy">{children}</ul>
      </div>
    </div>
  );
}
