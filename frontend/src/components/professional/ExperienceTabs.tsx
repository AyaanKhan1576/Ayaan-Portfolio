/**
 * Module: ExperienceTabs.tsx
 * Description: Work history as a list of company logos beside the selected role. The list
 * is a tablist (arrow keys move between companies); on phones it becomes a horizontal,
 * snap-scrolling row above the panel.
 */
import type { KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { experience } from "../../data/experience";
import { prefersReducedMotion } from "../../hooks/useMotion";
import { hapticPulse, navSound } from "../../lib/navFeedback";
import { TagList } from "./ProjectComponents";

const SWAP_MS = 150;

export function ExperienceTabs() {
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const select = (index: number, moveFocus = false) => {
    if (moveFocus) tabRefs.current[index]?.focus();
    if (index === selected) return;
    setSelected(index);
    navSound.select();
    hapticPulse(10, true);
    // The panel fades out, swaps content, then fades back in.
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setShown(index), prefersReducedMotion() ? 0 : SWAP_MS);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const move = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[event.key];
    if (!move) return;
    event.preventDefault();
    select((selected + move + experience.length) % experience.length, true);
  };

  const item = experience[shown];

  return (
    <div className="pf-xp">
      <ul aria-label="Companies" className="pf-xp-list" onKeyDown={onKeyDown} role="tablist">
        {experience.map((entry, index) => (
          <li key={entry.title} role="presentation">
            <button
              aria-controls="pf-xp-panel"
              aria-selected={index === selected}
              className="pf-xp-tab"
              id={`pf-xp-tab-${index}`}
              onClick={() => select(index)}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              role="tab"
              tabIndex={index === selected ? 0 : -1}
              type="button"
            >
              <span className="pf-logo"><img alt="" decoding="async" loading="lazy" src={entry.logo} /></span>
              <span>
                <b>{entry.company}</b>
                <small>{entry.role} · {entry.period}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div aria-labelledby={`pf-xp-tab-${selected}`} className="pf-xp-panel" id="pf-xp-panel" role="tabpanel">
        <div className={`pf-xp-body ${shown === selected ? "" : "is-swapping"}`}>
          <div className="pf-xp-top">
            <span className="pf-logo pf-logo-lg"><img alt={`${item.company} logo`} decoding="async" src={item.logo} /></span>
            <div>
              <h3 className="pf-title-lg">{item.company}</h3>
              <p className="pf-xp-role">{item.role} · {item.employment}</p>
            </div>
          </div>
          <p className="pf-meta pf-xp-meta">{item.period} · {item.location}</p>
          <ul className="pf-xp-bullets">
            {item.impact.map((line) => <li key={line}>{line}</li>)}
          </ul>
          <TagList items={item.tags} />
        </div>
      </div>
    </div>
  );
}
