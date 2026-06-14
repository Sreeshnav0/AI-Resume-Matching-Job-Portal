export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  skills: string[];
  tags: string[];
}

export interface MatchRequest {
  jobId: string;
  resumeText: string;
  candidateName?: string;
  candidateEmail?: string;
}

export interface MatchResult {
  score: number;
  matchPercentage: string;
  matchedSkills: string[];
  missingSkills: string[];
  summary: string;
  improvementTips: string[];
  details: {
    skillCoverage: number;
    keywordCoverage: number;
    semanticScore: number;
  };
  openAiUsed: boolean;
}
