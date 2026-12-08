---
version: 1
slug: "frontend-src-pages-professionalportfolio-tsx"
primary_target: "frontend/src/pages/ProfessionalPortfolio.tsx"
related_targets: []
---

# Professional page

Scope: `/professional` (ProfessionalPortfolio.tsx). Mode: Persuade (recruiter screening) with an Experience signature moment.

Audience and job: recruiters skimming for AI/backend fit; engineers reading deeper. Primary action: download resume; secondary: email. Proof: KSP metrics, Dean's List, AWS, 18 projects with repos.

Constraints: React/Vite, data-driven content, WebGL lazy-loaded below first paint, reduced motion keeps everything visible. Critique 2026-12-08 top fixes in scope: F1 concept, F4 recruiter content, F2/F3 hero, F5/F7 stack moment, F6/F16 phone.

Anti-goals: dark SaaS hero, stat strip, count-ups, same-size card grids, eyebrows, slogans, Apple tokens, Inter.

## Direction contract

THESIS: The page is Ayaan's room drawn as an architect's axonometric line drawing; every object is a labelled door to the evidence behind it. Refuses the dark hero, metric strip and card grid.

OWN-WORLD: Drafting vellum ground (#F1F2EE) with a faint 24 px grid, graphite ink (#1E2227), one blueprint-blue accent (#1F4FB5) used only for links, the active object and the primary focus. Hairline 1 px rules, square 6 px corners, no shadows, no fills except paper white planes. Schibsted Grotesk for text, IBM Plex Mono (the room's face) only for drawing annotations and dates.

STORY: In one screen a recruiter learns name, role, availability and education; the room drawing shows what to explore; experience bullets carry the metrics; projects link to code; contact shows the address.

FIRST VIEWPORT: One drawing sheet fills the viewport: 1 px ink border on the gridded vellum, the line-art room as the navigation, every object labelled by a leader line (laptop About, watch Experience, ticket Featured projects, book Skills & education, door All projects, tag Resume, phone Contact). The sheet's title block sits in the bottom-right corner: name at ~60 px, role, then Now / Education / Based in / Availability cells, filled ink "Download resume" and the email address. Under ~900 px the title block stacks above the drawing; on phones it comes first and the room switches to numbered callouts with a tappable legend.

FORM: Annotated technical drawing; signature interaction: pointing at or focusing an object highlights it in blue and its label; clicking scrolls to its section. Motion grammar: on scroll the active object lifts along its leader line once. seed: none (pinned) "Your room, line-art" + "Warm blueprint" (user, 2026-12-08).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
