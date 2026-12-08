# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters and hiring managers screening candidates for AI and backend engineering roles, often skimming for under a minute on a laptop or phone between other applicants. They need role, education, graduation year, availability and proof of shipped work fast.

Secondary: engineers and engineering leads who follow a recruiter's link and read deeper to judge craft, depth and honesty of claims.

## Product Purpose

The personal portfolio of Ayaan Khan, a Computer Science graduate (FAST-NUCES, 2026) working as a Software Engineer at Knowledge Systems & Practices. It exists to get Ayaan shortlisted for AI and backend roles. Success: a recruiter leaves knowing who he is, what he has shipped, that he is available, and how to reach him or download the resume.

## Positioning

The site has two sides of one world: a playable 2D RPG room (`/room`) where visitors walk around and open portfolio sections through objects, and a professional page (`/professional`) for fast screening. No other candidate's portfolio is his room; the professional side should read as the same room, drawn for a recruiter.

## Operating Context

- Routes: `/` intro, `/professional`, `/projects` (all projects), `/room` (Phaser game).
- Room object map, shared by both sides: laptop = About, book = Skills, ticket = Featured projects, door = All projects, remote = Simulation console, piano/headphones = Media, watch = Experience, tag = Resume, phone = Contact.
- Resume download goes through an API with a static PDF fallback.

## Capabilities and Constraints

- Frontend: React 19, Vite, TypeScript, Tailwind, Phaser 3, Framer Motion, GSAP, anime.js. Hosted on Vercel; Supabase for analytics.
- Content is data-driven (`frontend/src/data/*`). Keep it that way.
- Analytics, audio, media and backend failures must degrade gracefully.
- First load was recently optimised; heavy assets (WebGL, video) must not block first paint.
- Keep dependencies minimal and common.

## Brand Commitments

- Name: Ayaan Khan. Role line: AI & Software Engineer.
- Availability (confirmed 2026-12-08): open to AI and backend roles, including relocation.
- The RPG room and its object map are the brand's signature.
- Voice: plain and factual (recent commits rewrote copy "in a plainer voice"). No slogans.

## Evidence on Hand

- Experience and metrics: `frontend/src/data/experience.ts` and the role details in `ProfessionalPortfolio.tsx` (181 audit findings, 55% latency cut from 2.94 s to 1.31 s, 153 API definitions consolidated, 15 jobs hardened).
- Education and certification: `frontend/src/data/education.ts` (CGPA 3.32, Dean's Honors List Spring 2026 3.93 and Fall 2025 3.80, AWS Certified Cloud Practitioner).
- 18 projects with summaries, tags, GitHub links and diagrams: `frontend/src/data/projects.ts`, `frontend/public/media/optimized/projects/`; Pose2Play demo video.
- Portrait: `frontend/public/media/portrait.jpg`. Honors photos: `frontend/public/media/optimized/honors/`.
- No testimonials or references exist; do not invent any.

## Product Principles

1. Recruiter facts first: role, education, year, availability, proof, contact within one screen of scrolling.
2. Prove, don't claim: every claim links to a role, project or document.
3. One world: the professional page and the room share objects and meaning.
4. Fast and resilient: nothing decorative blocks reading or first paint.

## Accessibility & Inclusion

WCAG 2.2 AA. All motion respects prefers-reduced-motion with content visible by default. Interactive drawing regions must be keyboard reachable and have text equivalents.
