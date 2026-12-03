export type SkillGroup = { title: string; items: string[] };

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "C#", "C", "SQL", "8086 Assembly"],
  },
  {
    title: "Web & Backend",
    items: ["Next.js", "React", "Node.js", "Express", "Django", "FastAPI", "Flask", "Tailwind CSS", "HTML & CSS"],
  },
  {
    title: "AI & Data",
    items: ["scikit-learn", "XGBoost", "PyTorch", "pandas", "Streamlit", "RAG / pgvector", "Gemini API"],
  },
  {
    title: "Databases",
    items: ["PostgreSQL", "MySQL", "SQLite", "Supabase", "Redis"],
  },
  {
    title: "DevOps & Testing",
    items: ["Docker", "Kubernetes", "GitHub Actions", "Jenkins", "Playwright", "JUnit", "SonarQube"],
  },
  {
    title: "Creative & Tools",
    items: ["After Effects", "Filmora", "CapCut", "Topaz", "Aikido (security)", "Git & GitHub"],
  },
];
