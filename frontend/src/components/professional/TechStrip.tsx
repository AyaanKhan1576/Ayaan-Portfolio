/**
 * Module: TechStrip.tsx
 * Description: The projects page's tech stack as two rolling rows of brand-coloured logos,
 * each with its name and no tile. Tools are ordered by how many projects use them and
 * dealt alternately into the rows, so both rows open with the most used tools.
 */
import { projects } from "../../data/projects";
import { techLogos } from "../../data/techStack";
import { dealIntoRows, rankTech } from "../../lib/techStack";
import { Marquee } from "../ui/Marquee";

const ROWS = dealIntoRows(rankTech(techLogos, projects), 2);
// Seconds per item, so both rows move at the same speed whatever their length.
const SECONDS_PER_ITEM = 4.6;

export function TechStrip() {
  return (
    <section aria-label="Tools used across the projects" className="pf-tech">
      <p className="pf-tech-label">Built with</p>
      {ROWS.map((row, index) => (
        <Marquee
          durationS={row.length * SECONDS_PER_ITEM}
          gapPx={52}
          key={index}
          label={index === 0 ? "Most used tools" : "More tools"}
          reverse={index % 2 === 1}
        >
          {row.map((tech) => (
            <li className={`pf-tech-item ${tech.darkInk ? "has-dark-ink" : ""}`} key={tech.name}>
              <img alt="" decoding="async" loading="lazy" src={tech.logo} />
              <span>{tech.name}</span>
            </li>
          ))}
        </Marquee>
      ))}
    </section>
  );
}
