/**
 * Module: ResumePaper.tsx
 * Description: Typeset one-page resume summary, rendered in HTML so it is always crisp
 * and never depends on an image request. Built from the shared data files so it stays
 * in step with the experience and education sections. Uses spans only, so it remains
 * valid markup inside the landing page's card buttons.
 */
import { certifications } from "../../data/education";
import { experience } from "../../data/experience";
import { displayText } from "../../lib/projectFilters";

const SELECTED_SYSTEMS = "Pose2Play, Financial Sentiment RAG, Event Booking Microservices";

// Resume-style short company names; anything not listed is shown as written in the data.
const SHORT_COMPANY: Record<string, string> = {
  "sïParadigm Diagnostic Informatics": "sïParadigm",
  "Teresol Pvt. Ltd.": "Teresol",
};

/**
 * Renders the resume summary sheet.
 *
 * Parameters
 * ----------
 * compact : boolean
 *     Shows only the three most recent roles and the education line, for small previews.
 */
export function ResumePaper({ compact = false }: { compact?: boolean }) {
  const roles = experience.map((item) => {
    const [title, company = ""] = displayText(item.title).split(" - ");
    return { company: SHORT_COMPANY[company] ?? company, title };
  });
  const visibleRoles = compact ? roles.slice(0, 3) : roles;

  return (
    <span aria-label="Resume summary" role="group" className={`pf-paper ${compact ? "pf-paper-compact" : ""}`}>
      <span className="pf-paper-name">Ayaan Khan</span>
      <span>AI & Software Engineer</span>
      <span className="pf-paper-muted">LLMs / RAG / Computer Vision / AI Agents / Backend Systems</span>
      <span className="pf-paper-label">Experience</span>
      {visibleRoles.map((role) => <span key={`${role.company}-${role.title}`}>{role.company} — {role.title}</span>)}
      <span className="pf-paper-label">Education</span>
      <span>FAST-NUCES — BS Computer Science</span>
      {compact ? null : (
        <>
          <span className="pf-paper-label">Certification</span>
          {certifications.map((certification) => <span key={certification.name}>{certification.name}</span>)}
          <span className="pf-paper-label">Selected Systems</span>
          <span>{SELECTED_SYSTEMS}</span>
        </>
      )}
    </span>
  );
}
