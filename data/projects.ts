/**
 * Generic animated poster for projects without a bespoke art scene: a themed
 * wordmark over one of the shared background effects (see ProjectArt).
 */
export type WordmarkArt = {
  title: string;
  tagline: string;
  effect: "streak" | "grid" | "ring";
  /** Background gradient: top → bottom. */
  bg: [string, string, string];
  titleColor: string;
  taglineColor: string;
};

export const categories = [
  "AI & Data",
  "Web Apps",
  "Systems & Tooling",
  "Games & Algorithms",
] as const;
export type ProjectCategory = (typeof categories)[number];

export type Project = {
  slug: string;
  title: string;
  index: string; // "01", "02" for the numbered list style
  category: ProjectCategory;
  summary: string;
  description: string; // longer text for the modal / detail view
  stack: string[];
  videoSrc?: string; // optional .mp4 demo clip — omit for projects with no video
  posterSrc?: string; // image shown on the card / detail view (and video poster)
  animation?: "flake" | "sdrmis" | "cdiem" | "ocean"; // custom animated poster
  art?: WordmarkArt; // generic animated poster (used when `animation` is unset)
  liveUrl?: string;
  repoUrl?: string;
};

/** Ordered from most to least complex. */
export const projects: Project[] = [
  {
    slug: "idea-generator",
    title: "Idea Generator — Go / No-Go",
    index: "01",
    category: "AI & Data",
    summary:
      "A multi-agent system that proposes and validates startup ideas, then returns an evidence-backed verdict.",
    description:
      "An interactive multi-agent system that helps a student choose a project. Scout agents collect startup ideas and products from public sources into a knowledge base of over 26,000 cards; an analyst maps niches and trends, idea generators propose ideas that fit the student's profile, and validators score them with cited evidence. A Skeptic raises objections, a critic keeps only the ones the evidence supports, and a plain-code verdict engine — no language model decides — returns GO, PIVOT, NO-GO or INSUFFICIENT EVIDENCE. Built as 13 Python/FastAPI services with a React UI, a LoRA-tuned Qwen2.5-1.5B scoring model, Docker Compose and Kubernetes deployment, and Jenkins plus GitHub Actions for delivery.",
    stack: ["Python", "FastAPI", "React", "Kubernetes", "Docker", "Jenkins", "PostgreSQL", "Redis"],
    art: {
      title: "Go / No-Go",
      tagline: "Multi-Agent Idea Validation",
      effect: "grid",
      bg: ["#12140a", "#0d0f08", "#080906"],
      titleColor: "#eef5c8",
      taglineColor: "#b5cc5a",
    },
    repoUrl: "https://github.com/Artfever/SCD_Project",
  },
  {
    slug: "fleetpulse-ai",
    title: "FleetPulse AI",
    index: "02",
    category: "AI & Data",
    summary:
      "Predicts the remaining useful life of turbofan engines with a range of machine learning models.",
    description:
      "FleetPulse AI is a Streamlit application for predicting the remaining useful life (RUL) of turbofan engines on NASA's C-MAPSS FD001 dataset. It engineers past-only features from sensor histories and trains a Decision Tree, Random Forest, XGBoost and a dense neural network (PyTorch), compared against a constant baseline on a held-out test set. Users can explore engine sensor histories, request a prediction for a chosen engine and cycle, and compare model results in a Model Laboratory. Saved models are checksum-verified before use, and the project runs with automated tests and CI.",
    stack: ["Python", "Streamlit", "scikit-learn", "XGBoost", "PyTorch", "Plotly"],
    art: {
      title: "FleetPulse",
      tagline: "Engine RUL Prediction",
      effect: "ring",
      bg: ["#1a0f08", "#130b07", "#0a0705"],
      titleColor: "#ffe3c9",
      taglineColor: "#f29a4a",
    },
    liveUrl: "https://fleetpulseai.streamlit.app",
    repoUrl: "https://github.com/Artfever/FleetpulseAI",
  },
  {
    slug: "reprolab",
    title: "ReproLab",
    index: "03",
    category: "Systems & Tooling",
    summary:
      "Brings legacy scientific software back to life by running it unchanged in locked-down containers.",
    description:
      "ReproLab lets researchers rerun analyses built on tools that no longer install on modern machines. It runs nine original engines — OpenBUGS 3.2.3, PyMC 2, Caffe, Theano, Chainer, QIIME 1, TopHat2, Cufflinks and NiftyNet — unchanged inside sandboxed Docker containers with no network, a read-only filesystem, one CPU and 1 GiB of memory. Every run is recorded with the real engine log, each output file's SHA-256 checksum and a manifest of settings and image. An optional AI assistant explains logs, shows only answers that cite retrieved passages, and declines to judge results. Built with a dependency-free Node.js server for the Kiroween 2026 hackathon (Resurrection category).",
    stack: ["Node.js", "Docker", "Python", "Gemini"],
    art: {
      title: "ReproLab",
      tagline: "Legacy Science, Re-Run",
      effect: "grid",
      bg: ["#140b1c", "#0e0814", "#08060b"],
      titleColor: "#ecdcff",
      taglineColor: "#a77ce6",
    },
    videoSrc: "/videos/Project-5.mp4",
    repoUrl: "https://github.com/Artfever/ReproLab",
  },
  {
    slug: "sabaq-ai",
    title: "Sabaq AI",
    index: "04",
    category: "AI & Data",
    summary:
      "A syllabus-grounded AI study companion for Pakistani board students.",
    description:
      "Sabaq AI answers students' questions strictly from their own board textbooks and past papers, citing the exact chapter and page — and refuses honestly when retrieval confidence is too low rather than guessing. Beyond grounded Q&A it offers tutoring chat with Urdu voice input, chapter-scoped quizzes graded server-side, per-chapter mastery tracking, and a deterministic revision plan built around the exam date. Built as a single Next.js app with Supabase (Postgres + pgvector) for retrieval, Jina embeddings, Google Gemini for generation, Whisper via Groq for speech, and a three.js subject explorer.",
    stack: ["Next.js", "TypeScript", "Supabase", "pgvector", "Gemini", "three.js"],
    art: {
      title: "Sabaq AI",
      tagline: "Grounded Study Companion",
      effect: "streak",
      bg: ["#08180f", "#07120c", "#050a07"],
      titleColor: "#d2f7e2",
      taglineColor: "#1bb56b",
    },
    liveUrl: "https://sabaq-ai-three.vercel.app",
    repoUrl: "https://github.com/TahaSohail-Goat/SabaqAI",
  },
  {
    slug: "smart-disaster-response",
    title: "Smart Disaster Response MIS",
    index: "05",
    category: "Web Apps",
    summary:
      "A management information system for coordinating disaster response in real time.",
    description:
      "A Smart Disaster Response Management Information System built to coordinate emergency operations. It centralizes incident reporting, resource allocation, and role-based access so response teams can act quickly and stay in sync. The interface is built with Next.js, React, and Framer Motion, backed by a Node.js and Express API, a MySQL database, and secure authentication using JSON Web Tokens with bcrypt password hashing.",
    stack: ["Next.js", "React", "Node.js", "Express", "MySQL", "JWT", "Framer Motion"],
    videoSrc: "/videos/Project-2.mp4",
    animation: "sdrmis",
    repoUrl: "https://github.com/TahaSohail-Goat/SmartDisasterResponseMIS",
  },
  {
    slug: "cat-connect",
    title: "Cat Connect",
    index: "06",
    category: "Web Apps",
    summary:
      "A cat welfare management platform for shelters — from intake to adoption.",
    description:
      "Cat Connect is a shelter management platform covering the full life of a rescued cat: registry, intake and discharge, medical records and vet appointments, adoption, fostering, lost & found with maps, donations, messaging and analytics. The backend is a Django REST API split into 18 apps with PostgreSQL, JWT authentication with token blacklisting, Celery and Redis for background jobs, and OpenAPI docs; the frontend is a React (Vite) single-page app with Tailwind CSS and Leaflet maps. It was later reworked into a multi-shelter interface, Shelter OS.",
    stack: ["Django", "DRF", "React", "PostgreSQL", "Celery", "Redis", "Tailwind", "Leaflet"],
    art: {
      title: "Cat Connect",
      tagline: "Shelter Management Platform",
      effect: "ring",
      bg: ["#1a0d0d", "#130a0a", "#0a0606"],
      titleColor: "#ffdcd4",
      taglineColor: "#f07a63",
    },
    repoUrl: "https://github.com/Abdullah-SE-bit/Cat_Connect",
  },
  {
    slug: "redline-racing",
    title: "REDLINE — Smart Racing",
    index: "07",
    category: "Games & Algorithms",
    summary:
      "A strategy racing game where real algorithms drive routes, resources and rivals.",
    description:
      "REDLINE is a keyboard-and-mouse strategy racing game built with Python and Pygame. Players read the circuit, choose a route, manage fuel and nitro, and race three deterministic rivals across a three-circuit championship. Under the hood it runs real algorithm implementations: BFS and DFS for reachability, Dijkstra and A* for routing, dynamic programming and greedy strategies for resource pickups, Kruskal's MST and backtracking for circuit generation, a min-heap for event scheduling, and merge, quick and heap sort for standings. An Algorithm Lab replays recorded traces step by step.",
    stack: ["Python", "Pygame", "Dijkstra / A*", "Dynamic Programming", "MST"],
    art: {
      title: "REDLINE",
      tagline: "Smart Racing Championship",
      effect: "streak",
      bg: ["#1c0808", "#140606", "#0b0505"],
      titleColor: "#ffd6d6",
      taglineColor: "#e5484d",
    },
    repoUrl: "https://github.com/TahaSohail-Goat/Smart-Racing-Championship",
  },
  {
    slug: "libris-quality-engineering",
    title: "Libris — Quality Engineering",
    index: "08",
    category: "Systems & Tooling",
    summary:
      "End-to-end quality engineering for an open-source Spring Boot library system.",
    description:
      "A software quality engineering project carried out on Libris, an open-source Spring Boot and MySQL library-management application. Our team wrote the test plan, test basis and traceability, then verified the circulation workflows with JUnit and Mockito unit tests, OpenAPI-driven API tests, and Playwright end-to-end tests. We added mutation testing gates with PIT and coverage with JaCoCo, performance tests with k6, security scanning with OWASP ZAP, accessibility checks with axe and Lighthouse, and SonarQube analysis in pull-request CI — and fixed the defects we found.",
    stack: ["Java", "Spring Boot", "JUnit", "Playwright", "PIT", "SonarQube", "k6", "OWASP ZAP"],
    art: {
      title: "Libris QE",
      tagline: "Test · Measure · Harden",
      effect: "grid",
      bg: ["#0c0d1c", "#090a14", "#06060b"],
      titleColor: "#dcdfff",
      taglineColor: "#7c83f0",
    },
    repoUrl: "https://github.com/Artfever/libris-SQE-Project",
  },
  {
    slug: "cdiem",
    title: "CDIEM",
    index: "09",
    category: "Systems & Tooling",
    summary:
      "A desktop system for managing criminal investigations and digital evidence.",
    description:
      "CDIEM (Criminal Digital Investigation & Evidence Management) is a desktop application for managing criminal investigations and the digital evidence tied to them. It centralizes case records, evidence tracking, and investigation workflows in one structured, organized system. Built with JavaFX and Java, backed by a MySQL database, with a CSS-styled interface.",
    stack: ["JavaFX", "Java", "MySQL", "CSS"],
    videoSrc: "/videos/Project-3.mp4",
    animation: "cdiem",
    repoUrl: "https://github.com/Artfever/CDIEM-Projct",
  },
  {
    slug: "flake",
    title: "Flake",
    index: "10",
    category: "Web Apps",
    summary: "An all-in-one student portal — my rework of FAST's Flex.",
    description:
      "Flake is an all-in-one student portal that reworks FAST's Flex, bringing the core functionality of Google Classroom, email, and Flex together in a single, unified interface. Built with HTML and CSS on the frontend and Python with the Flask framework on the backend.",
    stack: ["HTML", "CSS", "Python", "Flask"],
    animation: "flake",
    liveUrl: "https://student-portal-project-bice.vercel.app/",
    repoUrl: "https://github.com/Artfever/Student-Portal-Project",
  },
  {
    slug: "ocean-route-navigation",
    title: "Ocean Route Navigation",
    index: "11",
    category: "Games & Algorithms",
    summary:
      "Finds the shortest, lowest-cost sea routes between ports using graph algorithms.",
    description:
      "An Ocean Route Navigation System that computes the shortest and lowest-cost sea routes between ports. It models the ports and their connections as a graph and applies core pathfinding algorithms — A*, Dijkstra, BFS, and DFS — to find optimal, cost-efficient routes. Built in C++ with SFML for real-time visualization.",
    stack: ["C++", "SFML", "A* / Dijkstra", "BFS / DFS"],
    videoSrc: "/videos/Project-4.mp4",
    animation: "ocean",
    repoUrl: "https://github.com/Artfever/Ocean-Route-Navigation-Project",
  },
  {
    slug: "brick-breaker-8086",
    title: "Brick Breaker (8086 Assembly)",
    index: "12",
    category: "Games & Algorithms",
    summary:
      "A brick-breaker game written entirely in 8086 assembly for DOS.",
    description:
      "A complete Brick Breaker game written in x86 (8086) assembly, drawing directly to text-mode video memory. It includes an ASCII-art title screen, player name entry, a main menu, instructions, level selection across three levels, and a high-score screen. Gameplay features ball and paddle physics, tile collisions, three lives, a live score, falling power-ups — an extra life, a slower ball or a faster ball — and PC-speaker sound effects.",
    stack: ["8086 Assembly", "MASM / TASM", "DOS"],
    art: {
      title: "BRICK BREAKER",
      tagline: "8086 Assembly",
      effect: "streak",
      bg: ["#1a1406", "#120e05", "#0a0804"],
      titleColor: "#fff0c2",
      taglineColor: "#e9b23c",
    },
  },
  {
    slug: "my-bookstore",
    title: "My Bookstore",
    index: "13",
    category: "Web Apps",
    summary: "A multi-page bookstore website built with HTML and CSS.",
    description:
      "A static bookstore website with a home page, categories, book listings and detail pages, a shopping cart, a payment page, and login and sign-up screens — built with hand-written HTML and CSS as an introduction to web development.",
    stack: ["HTML", "CSS"],
    art: {
      title: "My Bookstore",
      tagline: "HTML · CSS Website",
      effect: "streak",
      bg: ["#16100a", "#100c08", "#090705"],
      titleColor: "#f7e6d0",
      taglineColor: "#c99a62",
    },
  },
  {
    slug: "egg-sales-predictor",
    title: "Egg Sales Predictor",
    index: "14",
    category: "AI & Data",
    summary:
      "Forecasts annual egg sales with linear regression and basic calculus.",
    description:
      "A Python program that fits a linear regression model to historical egg-sales data to predict sales for a chosen year. It applies calculus to the fitted line — the derivative as the rate of change and the definite integral as cumulative sales — and plots both the dataset and the regression line with matplotlib.",
    stack: ["Python", "pandas", "scikit-learn", "matplotlib"],
    art: {
      title: "Sales Predictor",
      tagline: "Linear Regression · Calculus",
      effect: "ring",
      bg: ["#0a1416", "#080f11", "#05090a"],
      titleColor: "#d3f1f4",
      taglineColor: "#4fc1cc",
    },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
