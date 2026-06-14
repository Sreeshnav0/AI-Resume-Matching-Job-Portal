import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import type { Job, MatchRequest, MatchResult } from "./types";
import "./styles.css";

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios.get<Job[]>("/api/jobs").then((response) => {
      setJobs(response.data);
      setSelectedJob(response.data[0] ?? null);
    });
  }, []);

  const selectedJobId = selectedJob?.id ?? "";

  const scoreClass = useMemo(() => {
    if (!matchResult) return "score-unknown";
    if (matchResult.score >= 80) return "score-high";
    if (matchResult.score >= 55) return "score-medium";
    return "score-low";
  }, [matchResult]);

  const handleSubmit = async () => {
    if (!selectedJob) return;
    if (!resumeText.trim() && !resumeFile) {
      setError("Please paste resume text or upload a PDF.");
      return;
    }

    setError(null);
    setLoading(true);
    setMatchResult(null);

    try {
      let response;

      if (resumeFile) {
        const formData = new FormData();
        formData.append("jobId", selectedJob.id);
        formData.append("resume", resumeFile);

        response = await axios.post<MatchResult>("/api/match-pdf", formData);
      } else {
        const payload: MatchRequest = { jobId: selectedJob.id, resumeText };
        response = await axios.post<MatchResult>("/api/match", payload);
      }

      setMatchResult(response.data);
    } catch (err) {
      setError("Unable to calculate match. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <aside className="job-list-panel">
        <div className="brand">Job Portal AI</div>
        <div className="job-list">
          {jobs.map((job) => (
            <button
              key={job.id}
              className={`job-card ${selectedJobId === job.id ? "active" : ""}`}
              onClick={() => {
                setSelectedJob(job);
                setMatchResult(null);
              }}
            >
              <h3>{job.title}</h3>
              <p>{job.company}</p>
              <small>{job.location}</small>
            </button>
          ))}
        </div>
      </aside>

      <main className="content-area">
        <section className="hero">
          <div>
            <h1>AI Resume Matching</h1>
            <p>Paste your resume, choose a job, and get an instant compatibility score with improvement tips.</p>
          </div>
          <div className="hero-stat">
            <p>Jobs</p>
            <strong>{jobs.length}</strong>
          </div>
        </section>

        {selectedJob ? (
          <div className="detail-grid">
            <article className="job-summary-card">
              <h2>{selectedJob.title}</h2>
              <p className="subtle">{selectedJob.company} · {selectedJob.location}</p>
              <p>{selectedJob.description}</p>
              <div className="tag-row">
                {selectedJob.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </article>

            <article className="resume-panel">
              <div className="panel-header">
                <h3>Resume Match</h3>
                <div className="job-meta">
                  <span>{selectedJob.type}</span>
                  <span>{selectedJob.salary}</span>
                </div>
              </div>

              <textarea
                placeholder="Paste your resume or relevant experience here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />

              <div className="file-upload-row">
                <label className="file-upload-label" htmlFor="resume-upload">
                  Upload PDF resume
                </label>
                <input
                  id="resume-upload"
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                />
                {resumeFile && <span className="file-name">{resumeFile.name}</span>}
              </div>

              <button className="match-button" onClick={handleSubmit} disabled={loading || (!resumeText.trim() && !resumeFile)}>
                {loading ? "Matching…" : "Run AI Match"}
              </button>

              {error && <div className="error-banner">{error}</div>}

              {matchResult && (
                <div className="match-result-card">
                  <div className="result-header">
                    <h4>Match Score</h4>
                    <span className={`score-badge ${scoreClass}`}>{matchResult.matchPercentage}</span>
                  </div>
                  <p>{matchResult.summary}</p>
                  <div className="result-metrics">
                    <div>
                      <strong>{matchResult.details.skillCoverage}%</strong>
                      <span>Skill Coverage</span>
                    </div>
                    <div>
                      <strong>{matchResult.details.keywordCoverage}%</strong>
                      <span>Keyword Coverage</span>
                    </div>
                    <div>
                      <strong>{matchResult.details.semanticScore}%</strong>
                      <span>Semantic Fit</span>
                    </div>
                  </div>

                  <div className="skill-columns">
                    <div>
                      <h5>Matched Skills</h5>
                      <ul>
                        {matchResult.matchedSkills.map((skill) => (
                          <li key={skill}>{skill}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5>Missing Skills</h5>
                      <ul>
                        {matchResult.missingSkills.map((skill) => (
                          <li key={skill}>{skill}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="tips-panel">
                    <h5>Improvement Tips</h5>
                    <ol>
                      {matchResult.improvementTips.map((tip, index) => (
                        <li key={index}>{tip}</li>
                      ))}
                    </ol>
                    {matchResult.openAiUsed && <small>Enhanced by OpenAI</small>}
                  </div>
                </div>
              )}
            </article>
          </div>
        ) : (
          <div className="empty-state">Select a job to begin matching your resume.</div>
        )}
      </main>
    </div>
  );
}

export default App;
