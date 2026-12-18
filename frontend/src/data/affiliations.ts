/**
 * Module: affiliations.ts
 * Description: The organisations and domains used as proof of work: employers come from
 * experience.ts so roles and logos stay in one place; clients are organisations served
 * through those employers. Shown as rolling strips on the landing page and as the orbit
 * around the name on the professional page.
 */
import { experience } from "./experience";

export type Employer = {
  name: string;
  /** Short form for tight spaces such as the orbit. */
  shortName: string;
  role: string;
  logo: string;
};

export type Client = {
  name: string;
  logo: string;
  /**
   * How the logo is drawn: `wordmark` logos already spell the name; `emblem` logos need the
   * name beside them.
   */
  kind: "wordmark" | "emblem";
  /** Logos with near-black lettering are lightened on dark backgrounds, keeping their colours. */
  darkInk?: boolean;
};

const SHORT_NAMES: Record<string, string> = {
  "Knowledge Systems & Practices": "KSP",
  "sïParadigm Diagnostic Informatics": "sïParadigm",
};

export const employers: Employer[] = experience.map((item) => ({
  name: item.company,
  shortName: SHORT_NAMES[item.company] ?? item.company,
  role: item.role,
  logo: item.logo,
}));

export const clients: Client[] = [
  { name: "Central School International", logo: "/assets/logos/clients/csi.webp", kind: "wordmark" },
  { name: "MAAKSONS", logo: "/assets/logos/clients/maaksons.png", kind: "wordmark" },
  { name: "Arup", logo: "/assets/logos/clients/arup.png", kind: "wordmark" },
  { name: "CEDD", logo: "/assets/logos/clients/cedd.svg", kind: "wordmark", darkInk: true },
  { name: "EMSD", logo: "/assets/logos/clients/emsd.png", kind: "emblem" },
];

/** Areas of work, most prominent first; the first five ride the orbit's inner ring. */
export const domains: string[] = [
  "Generative AI",
  "Data Engineering",
  "Deep Learning",
  "Computer Vision",
  "Retrieval (RAG)",
  "Agentic AI",
  "NLP",
  "Backend Systems",
  "DevOps & Cloud",
  "Distributed ML",
];
