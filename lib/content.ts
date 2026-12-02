// All site content lives here. Everything is taken from the CV; keep it that way so nothing is overstated.

export const profile = {
  name: "Parth Solanki",
  initials: "PS",
  role: "Software Engineer · Backend & AI",
  headline:
    "I enjoy the messy part of backend work: messages that arrive twice, events that turn up out of order, and bugs that only happen in production.",
  summary:
    "I'm a backend engineer in Vadodara. For the past three years I've been building event-driven services in Java, Quarkus, Spring Boot and NestJS that run on Google Cloud.",
  // Drop a square image at public/photo.jpg and set this to "/photo.jpg".
  photo: null as string | null,
  email: "solankiparth.sp198@gmail.com",
  linkedin: "https://www.linkedin.com/in/parthsolanki198",
  // Set your GitHub username to show the GitHub link and contribution graph.
  github: null as string | null,
  resume: "/Parth_Solanki_CV.pdf",
  location: "Vadodara, India",
  availability: "Looking for my next backend role",
};

// Hero diagram: what I build with (left) flows into me and out to the areas I work in (right).
export const skillMap = {
  inputs: [
    { id: "java", short: "JV", label: "Java 17", sub: "core language" },
    { id: "spring", short: "SB", label: "Spring Boot", sub: "REST · batch" },
    { id: "quarkus", short: "QK", label: "Quarkus", sub: "cloud-native" },
    { id: "nest", short: "NS", label: "NestJS", sub: "Node · TypeScript" },
  ],
  outputs: [
    { id: "events", short: "EV", label: "Event-driven", sub: "Kafka · Pub/Sub" },
    { id: "cloud", short: "GC", label: "Google Cloud", sub: "Cloud Run · GKE" },
    { id: "data", short: "DB", label: "Data", sub: "PostgreSQL · MongoDB" },
    { id: "ai", short: "AI", label: "AI tooling", sub: "MCP · agents" },
  ],
};

export const highlights = [
  { value: "3+", label: "Years of experience" },
  { value: "35+", label: "Production services" },
  { value: "2×", label: "Employee of the Month" },
];

export type Role = {
  title: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  points: string[];
  stack: string[];
};

export const experience: Role[] = [
  {
    title: "Software Engineer",
    company: "AV Devs Solutions",
    period: "Aug 2023 — Present",
    location: "Vadodara, India",
    summary: "Enterprise document-delivery platform for a national postal service.",
    points: [
      "Modernising document-processing services from Node.js to Java 17 and Quarkus on Cloud Run.",
      "Implemented idempotency in a NestJS/MongoDB API to prevent duplicate messages on retried uploads; optimised aggregation pipelines and indexes.",
      "Building event-driven workflows with Quarkus, PostgreSQL, Pub/Sub and CloudEvents, including handling and replay of out-of-order events.",
      "Maintain GKE deployments with Kustomize, Terraform and SOPS-managed secrets; strengthened Keycloak/JWT token verification.",
      "Own production issues end to end: investigation, root cause, fix and verification. Review teammates' pull requests.",
      "Built a Spring Boot batch job that moves undeliverable-mail reports from SFTP to Cloud Storage, with retries and tenant-token caching.",
    ],
    stack: ["Java 17", "Quarkus", "Spring Boot", "NestJS", "Kafka", "Pub/Sub", "MongoDB", "PostgreSQL", "Cloud Run", "GKE", "Terraform"],
  },
  {
    title: "Software Engineer Intern",
    company: "Simform Solutions",
    period: "Feb 2023 — Jul 2023",
    location: "Ahmedabad, India",
    summary: "Backend development in a product engineering team.",
    points: [
      "Built REST APIs and application features with Java, Spring Boot, Spring Data JPA and Hibernate on MySQL.",
      "Wrote and tested REST endpoints, working through code reviews and Git-based team workflows.",
    ],
    stack: ["Java", "Spring Boot", "Spring Data JPA", "Hibernate", "MySQL"],
  },
];

export type Project = {
  title: string;
  context: string;
  description: string;
  stack: string[];
  status?: "In progress";
};

export const projects: Project[] = [
  {
    title: "Moving PDF processing to Quarkus",
    context: "AV Devs Solutions",
    description:
      "Validation, merging, font embedding, QR scanning and digital delivery are moving from Node.js to Java 17 and Quarkus. Each step runs on Cloud Run and hands work to the next one over Pub/Sub.",
    stack: ["Java 17", "Quarkus", "Cloud Run", "Pub/Sub"],
  },
  {
    title: "Events for a workflow engine",
    context: "AV Devs Solutions",
    description:
      "The event layer of a new Quarkus and PostgreSQL workflow engine: publishing and consuming CloudEvents, and replaying the ones that turn up before the event they depend on.",
    stack: ["Quarkus", "PostgreSQL", "Pub/Sub", "CloudEvents"],
    status: "In progress",
  },
  {
    title: "Message diagnostics MCP server",
    context: "AV Devs Solutions",
    description:
      "Instead of digging through logs, engineers and support staff can ask an AI assistant why a message is stuck. The MCP server looks up the message's status and helps diagnose the workflow.",
    stack: ["MCP", "TypeScript", "AI agents"],
    status: "In progress",
  },
  {
    title: "Real-time bidding system",
    context: "Personal project · 2023",
    description:
      "An auction site I built in 2023 where every new bid shows up live for everyone watching, over WebSocket. Spring Boot, Spring Data JPA and Hibernate on MySQL underneath.",
    stack: ["Java", "Spring Boot", "WebSocket", "MySQL"],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Java 17", "TypeScript", "JavaScript", "SQL"] },
  { group: "Backend", items: ["Spring Boot", "Quarkus", "NestJS", "Node.js", "Hibernate", "REST APIs", "Microservices"] },
  { group: "Messaging", items: ["Apache Kafka", "Google Pub/Sub", "CloudEvents", "Event-driven architecture"] },
  { group: "Frontend", items: ["React", "Next.js", "TypeScript"] },
  { group: "Cloud & DevOps", items: ["Google Cloud", "Cloud Run", "GKE", "Kubernetes", "Docker", "Terraform", "Kustomize", "CI/CD"] },
  { group: "Data & Security", items: ["MongoDB", "PostgreSQL", "MySQL", "Keycloak", "OAuth2", "JWT"] },
  { group: "AI tooling", items: ["Model Context Protocol", "AI agents", "Claude Code", "Gemini", "Vertex AI"] },
];

export const education = {
  degree: "B.E. Computer Engineering",
  school: "Gujarat Technological University",
  period: "2019 — 2023",
  grade: "CGPA 8.04 / 10",
};

export const certifications = [
  "Prompt Design in Vertex AI — Google Cloud Skills Boost",
  "Build Real World AI Applications with Gemini and Imagen — Google Cloud Skills Boost",
  "Java (Basic) and SQL (Basic) — HackerRank",
];

export const awards = ["Employee of the Month, AV Devs Solutions — February 2024 and April 2024"];
