/**
 * Module: experience.ts
 * Description: Work history shared by the professional page, the resume sheet and the
 * interactive room. `title` and `detail` are the short forms the room and resume use; the
 * remaining fields hold the full role text shown on the professional page.
 */

export type ExperienceItem = {
  period: string;
  /** "Role - Company", as the room and resume sheet display it. */
  title: string;
  /** One-paragraph summary for compact surfaces. */
  detail: string;
  company: string;
  role: string;
  employment: "Full-time" | "Part-time" | "Internship";
  location: string;
  /** Square logo file under /assets/logos. */
  logo: string;
  impact: string[];
  tags: string[];
};

export const experience: ExperienceItem[] = [
  {
    period: "Nov 2026 - Present",
    title: "Software Engineer - Knowledge Systems & Practices",
    detail: "Fixed 181 audit findings in the first month, including 95 across school finance and payroll workflows; cut median staff dashboard read latency by 55%; consolidated 153 duplicated API response definitions into shared contracts; hardened 15 scheduled background jobs; and strengthened role- and campus-based access controls.",
    company: "Knowledge Systems & Practices",
    role: "Software Engineer",
    employment: "Full-time",
    location: "Islamabad, on-site",
    logo: "/assets/logos/ksp.png",
    impact: [
      "Implemented code fixes for 181 audit findings in the first month, including 95 across school finance and payroll workflows such as payment reconciliation, refunds, and reversals.",
      "Reduced median staff dashboard read latency by 55%, from 2.94 s to 1.31 s, by removing redundant database lookups (synthetic benchmark of 5,000 students over 12 months).",
      "Consolidated 153 duplicated web and API response definitions into shared contracts, with an automated check that prevents duplication from returning.",
      "Improved background-job reliability with bounded retries, overlap prevention, and database reconnection, plus error tracking and documented health checks for 15 scheduled jobs.",
      "Strengthened role- and campus-based access controls and implemented approval workflows for personal data export and anonymization.",
    ],
    tags: ["Finance workflows", "Performance", "API contracts", "Background jobs", "Access control"],
  },
  {
    period: "Apr 2026 - Sep 2026",
    title: "Project Associate - Kodifly",
    detail: "Improved cross-team coordination through Jira workflow management, project documentation, PRDs, UATs, training manuals, technical reports, and structured software/hardware requirements.",
    company: "Kodifly",
    role: "Project Associate",
    employment: "Full-time",
    location: "Islamabad, on-site",
    logo: "/assets/logos/kodifly.png",
    impact: [
      "Supported delivery across multiple product and client workstreams by coordinating tasks, tracking dependencies, preparing deliverables, and maintaining clear stakeholder communication.",
      "Improved documentation consistency by contributing to 15+ delivery artifacts, including requirements documents, UAT materials, reports, manuals, logs, and handover plans.",
      "Initiated a Document Automation Platform that reduced repetitive documentation effort by an estimated 60%: identified the pain point, drafted requirements, built the MVP, and supported onboarding.",
      "Strengthened project execution visibility by managing Jira coordination, creating and updating tickets, tracking blockers, and following up on action items across teams.",
      "Supported QA and product reliability by testing product workflows, identifying bugs, raising actionable tickets, and validating fixes with technical team members.",
      "Enhanced internal operational visibility by contributing to internal tooling and reporting workflows that helped teams monitor priorities, performance, and active delivery risks.",
    ],
    tags: ["Software project management", "Software architectural design", "Jira", "UAT", "Document automation", "QA"],
  },
  {
    period: "Jul 2025 - Aug 2025",
    title: "Data Analyst Intern - sïParadigm Diagnostic Informatics",
    detail: "Automated preprocessing of 200+ GB of medical PDFs into AI-ready datasets, applied spaCy NER for 90%+ record linkage accuracy, and built Pandas/Excel QA tooling that reduced manual effort by about 70%.",
    company: "sïParadigm Diagnostic Informatics",
    role: "Data Analyst Intern",
    employment: "Internship",
    location: "Islamabad, on-site",
    logo: "/assets/logos/siparadigm.png",
    impact: [
      "Developed a Python pipeline that extracted, cleaned, and organized over 200 GB of medical records, preparing 5,000+ files for downstream AI applications.",
      "Applied NLP with spaCy Named Entity Recognition (NER) to match document content with database records, achieving over 90% metadata matching accuracy.",
      "Created versioning logic based on timestamps and text content, enabling precise final report selection across 500+ patient cases.",
      "Built QA utilities with pandas and Excel automation to remove duplicates and verify file-folder alignment, reducing manual effort by 70%.",
      "Used n8n to trigger Python-based data validation scripts, automating quality checks and consistent file system monitoring.",
      "Engineered a lightweight ETL pipeline to extract file info, transform PDF metadata, and load it into PostgreSQL for AI pipeline readiness.",
    ],
    tags: ["Python", "spaCy NER", "pandas", "PostgreSQL", "ETL", "n8n"],
  },
  {
    period: "Jul 2025 - Aug 2025",
    title: "Agentic AI Intern - DreamAI Software",
    detail: "Built a multi-agent weather chatbot with Google ADK, Gemini API, and WeatherAPI, plus evaluation loops with OpenAI Evals and Pydantic AI.",
    company: "DreamAI Software",
    role: "Agentic AI Intern",
    employment: "Part-time",
    location: "Islamabad, remote",
    logo: "/assets/logos/dreamai.png",
    impact: [
      "Designed and launched a multi-agent weather app that provided collaborative, conversational insights, using Google ADK, Gemini API, and WeatherAPI.",
      "Supported development of an AI-powered business document processor that made information extraction more efficient, by preparing structured datasets and implementing eval pipelines.",
      "Made AI agent evaluation more rigorous by researching and applying OpenAI Evals and Pydantic AI, leading to more reliable benchmarking results.",
      "Contributed to workflow automation and agent testing in real-world projects across the AI software development life cycle.",
    ],
    tags: ["Python", "Pydantic AI", "Google ADK", "Gemini API", "OpenAI Evals", "WeatherAPI"],
  },
  {
    period: "Jul 2023 - Aug 2023",
    title: "Software Development Intern - Teresol Pvt. Ltd.",
    detail: "Developed and debugged C/C++ modules for embedded Linux and automated workflows with Bash scripting.",
    company: "Teresol",
    role: "Software Development Intern",
    employment: "Internship",
    location: "Islamabad, on-site",
    logo: "/assets/logos/teresol.png",
    impact: [
      "Developed and debugged C/C++ modules for embedded systems in a Linux environment, improving hardware-level software performance.",
      "Automated routine tasks using Bash scripting, making the development workflow more efficient.",
      "Applied core operating system concepts to real-world projects, strengthening system-level integration and reliability.",
    ],
    tags: ["C/C++", "Embedded Linux", "Bash", "Operating systems"],
  },
];
