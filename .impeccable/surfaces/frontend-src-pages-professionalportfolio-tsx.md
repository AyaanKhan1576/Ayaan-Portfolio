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

Anti-goals: replacing the live look; paper or document styling; stat strips; count-ups; same-size card grids; slogans.

## Direction contract

THESIS: Keep the live page's identity and add one 3D object: Ayaan's room as a lit model under the hero, whose objects are hotspots into the page, plus one exploded-layers scroll moment for Pose2Play. Refuses a new visual world (user, 2026-12-08: the blueprint comp was 'completely off theme').

OWN-WORLD: The incumbent world, unchanged: black hero with silver gradient name, Inter, blue #0071e3 pill actions and #2997ff links, alternating dark / white / gray bands, 30 px rounded tiles. The 3D pieces are dark matte models with soft blue light from the laptop screen and frosted pill hotspots.

STORY: In one screen a recruiter learns name, role, availability and education; the room drawing shows what to explore; experience bullets carry the metrics; projects link to code; contact shows the address.

FIRST VIEWPORT: As live: eyebrow, gradient name, lede, three proof points, Download Resume pill and Get in touch link. Directly below, the 3D room with seven hotspots (About, Experience, Projects, Education, All projects, Resume, Contact). On phones the hotspots are numbered dots with a 2-column tappable list.

FORM: Product-page cinema: drag to turn the room, hover or focus lifts an object and shows its label, click scrolls to its section. Scroll moment: Pose2Play's four layers start stacked and separate one by one while the section pins for about one screen. seed: none (pinned) incumbent live style plus 3D room (user, 2026-12-08).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
