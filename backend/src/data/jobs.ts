import type { Job } from "../types";

export const jobs: Job[] = [
  {
    id: "job-1",
    title: "Senior Full Stack Developer",
    company: "Prism Digital",
    location: "Remote",
    type: "Full-time",
    salary: "$110k - $140k",
    description:
      "Design and build scalable web applications with React, Node.js, and PostgreSQL. Partner with product and engineering teams to drive architecture decisions and maintain high quality standards.",
    skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "REST APIs", "CI/CD", "Docker"],
    tags: ["Engineering", "Web", "Remote"]
  },
  {
    id: "job-2",
    title: "AI Product Manager",
    company: "NexGen Labs",
    location: "San Francisco, CA",
    type: "Full-time",
    salary: "$125k - $155k",
    description:
      "Lead the roadmap for generative AI products, translate user research into requirements, and collaborate with ML engineers on prompt optimization, model evaluation, and deployment.",
    skills: ["Product Strategy", "AI", "Machine Learning", "User Research", "Data Analysis", "Roadmapping"],
    tags: ["Product", "AI", "Leadership"]
  },
  {
    id: "job-3",
    title: "Data Analyst - Talent Insights",
    company: "HireEdge",
    location: "Austin, TX",
    type: "Contract",
    salary: "$80k - $100k",
    description:
      "Analyze hiring funnels, build dashboards for talent acquisition, and surface insights from resume keywords, candidate pipelines, and historical hiring performance.",
    skills: ["SQL", "Excel", "Tableau", "Data Visualization", "Analytics", "Storytelling"],
    tags: ["Analytics", "Contract", "Data"]
  }
];
