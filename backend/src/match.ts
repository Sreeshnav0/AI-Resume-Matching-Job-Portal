import type { Job, MatchRequest, MatchResult } from "./types";
import { jobs } from "./data/jobs";
import OpenAI from "openai";

const skillDictionary = [
  "react",
  "node.js",
  "node",
  "typescript",
  "javascript",
  "postgresql",
  "sql",
  "docker",
  "ci/cd",
  "kubernetes",
  "ai",
  "machine learning",
  "ml",
  "data analysis",
  "tableau",
  "excel",
  "analytics",
  "product management",
  "user research",
  "roadmapping",
  "dashboard",
  "rest",
  "api",
  "storytelling",
  "prompt engineering"
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return normalize(text).match(/[a-z0-9]+/g) ?? [];
}

function buildTermSet(text: string): Set<string> {
  return new Set(tokenize(text));
}

function jaroWinkler(a: string, b: string) {
  const m = Math.min(a.length, b.length);
  if (m === 0) return 0;
  const matchDistance = Math.floor(Math.max(a.length, b.length) / 2) - 1;
  const aMatches = new Array(a.length).fill(false);
  const bMatches = new Array(b.length).fill(false);
  let matches = 0;

  for (let i = 0; i < a.length; i++) {
    const start = Math.max(0, i - matchDistance);
    const end = Math.min(i + matchDistance + 1, b.length);
    for (let j = start; j < end; j++) {
      if (!bMatches[j] && a[i] === b[j]) {
        aMatches[i] = true;
        bMatches[j] = true;
        matches++;
        break;
      }
    }
  }

  if (matches === 0) return 0;

  let transpositions = 0;
  let k = 0;
  for (let i = 0; i < a.length; i++) {
    if (!aMatches[i]) continue;
    while (!bMatches[k]) {
      k++;
    }
    if (a[i] !== b[k]) transpositions++;
    k++;
  }

  const mFloat = matches;
  const t = transpositions / 2;
  const jaro = (mFloat / a.length + mFloat / b.length + (mFloat - t) / mFloat) / 3;
  const prefixLength = Math.min(4, Math.min(a.length, b.length));
  let prefix = 0;

  for (let i = 0; i < prefixLength; i++) {
    if (a[i] === b[i]) prefix++; else break;
  }

  return jaro + prefix * 0.1 * (1 - jaro);
}

function extractSkills(text: string, job: Job): string[] {
  const normalized = normalize(text);
  const searchTerms = new Set([...skillDictionary, ...job.skills.map((skill) => skill.toLowerCase())]);
  const found = new Set<string>();

  for (const skill of searchTerms) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(normalized)) {
      found.add(skill);
    }
  }

  const result = [...found].sort((a, b) => a.localeCompare(b));
  return result;
}

function computeCoverage(resumeText: string, job: Job) {
  const resumeTerms = buildTermSet(resumeText);
  const jobTerms = buildTermSet(`${job.title} ${job.description} ${job.skills.join(" ")}`);
  const commonTerms = [...jobTerms].filter((term) => resumeTerms.has(term));

  const keywordCoverage = jobTerms.size ? commonTerms.length / jobTerms.size : 0;
  const skillMatches = extractSkills(resumeText, job);
  const skillCoverage = job.skills.length ? skillMatches.filter((skill) => job.skills.map((s) => s.toLowerCase()).includes(skill.toLowerCase())).length / job.skills.length : 0;
  const semanticScore = Math.min(1, jaroWinkler(normalize(resumeText), normalize(job.description)));

  const matchedSkills = job.skills.filter((jobSkill) =>
    skillMatches.some((foundSkill) => foundSkill.toLowerCase() === jobSkill.toLowerCase())
  );
  const missingSkills = job.skills.filter(
    (skill) => !matchedSkills.some((matched) => matched.toLowerCase() === skill.toLowerCase())
  );

  return { keywordCoverage, skillCoverage, semanticScore, matchedSkills, missingSkills };
}

function buildMatchResult(request: MatchRequest): MatchResult {
  const job = jobs.find((item) => item.id === request.jobId);
  if (!job) {
    throw new Error("Job not found");
  }

  const { keywordCoverage, skillCoverage, semanticScore, matchedSkills, missingSkills } = computeCoverage(request.resumeText, job);
  const score = Math.round((skillCoverage * 55 + keywordCoverage * 25 + semanticScore * 20) * 100) / 100;

  const summary = `The resume matches ${Math.round(skillCoverage * 100)}% of the required skills for ${job.title} at ${job.company}. The candidate demonstrates proficiency in ${matchedSkills.join(", ")} and shows strong alignment with project requirements.`;
  const improvementTips = [
    `Add more examples of ${missingSkills.slice(0, 3).join(", ")} to your resume if you want to improve the match score.`,
    `Highlight relevant projects that mention ${job.skills.slice(0, 2).join(", ")} and how they impacted the business.`,
    `Use concrete metrics where possible in bullet points to improve resume clarity and relevance.`
  ].filter(Boolean);

  return {
    score: Math.min(100, Math.max(0, score)),
    matchPercentage: `${Math.round(score)}%`,
    matchedSkills,
    missingSkills,
    summary,
    improvementTips,
    details: {
      skillCoverage: Number((skillCoverage * 100).toFixed(1)),
      keywordCoverage: Number((keywordCoverage * 100).toFixed(1)),
      semanticScore: Number((semanticScore * 100).toFixed(1))
    },
    openAiUsed: false
  };
}

async function enhanceWithOpenAI(request: MatchRequest, baseResult: MatchResult): Promise<MatchResult> {
  if (!process.env.OPENAI_API_KEY) {
    return baseResult;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const job = jobs.find((item) => item.id === request.jobId);
  if (!job) {
    return baseResult;
  }

  const prompt = `You are an AI assistant for resume matching. A candidate submitted the resume text below and wants to know how well it fits the job posting. Provide a concise summary and three improvement tips.

Job Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Job Description: ${job.description}
Required Skills: ${job.skills.join(", ")}

Resume Text: ${request.resumeText}

Respond in JSON with keys: summary, tips (array of 3 strings).`; 

  const response = await client.responses.create({
    model: "gpt-4.1-mini",
    input: prompt,
    max_output_tokens: 300
  });

  const text = response.output_text?.trim() ?? "";
  const safeText = text.replace(/\n/g, " ");

  try {
    const parsed = JSON.parse(safeText);
    return {
      ...baseResult,
      summary: typeof parsed.summary === "string" ? parsed.summary : baseResult.summary,
      improvementTips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3) : baseResult.improvementTips,
      openAiUsed: true
    };
  } catch {
    return { ...baseResult, openAiUsed: true };
  }
}

export async function calculateMatch(request: MatchRequest): Promise<MatchResult> {
  const baseResult = buildMatchResult(request);
  return enhanceWithOpenAI(request, baseResult);
}
