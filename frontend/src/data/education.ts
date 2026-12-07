export const education = {
  degree: "BS Computer Science",
  university: "National University of Computer and Emerging Sciences (FAST-NUCES)",
  location: "Islamabad",
  period: "August 2022 - June 2026",
  cgpa: { value: "3.32", scale: "4.00" },
  coursework: [
    "Deep Learning",
    "Generative AI",
    "DevOps",
    "Cloud Computing",
    "Software Design and Analysis",
    "Software Engineering",
    "Data Structures",
    "Computer Networks",
    "Operating Systems",
    "Database Systems",
  ],
  honors: [
    { title: "Dean's Honors List", term: "Spring 2026", semester: "Semester 8", gpa: "3.93", issued: "Jun 2026" },
    { title: "Dean's Honors List", term: "Fall 2025", semester: "Semester 7", gpa: "3.80", issued: "Jan 2026" },
  ],
  activities: [
    "Secretary General, FAST Debating Society",
    "Deputy Director General Internals, FAST Parliamentary and Debating Championship",
  ],
  highlights: [
    "CGPA 3.32/4.00",
    "Dean's Honors List - Spring 2026 (Semester 8, GPA 3.93)",
    "Dean's Honors List - Fall 2025 (Semester 7, GPA 3.80)",
  ],
  summary: "Computer Science graduate focused on AI engineering, backend systems, cloud workflows, and production-ready software.",
} as const;

export const certifications = [
  {
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services (AWS)",
    issued: "Jul 2026",
    expires: "Jul 2029",
    credentialId: "e5e925b7c0714dd79d6f7d7541ef4689",
  },
] as const;
