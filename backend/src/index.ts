import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { jobs } from "./data/jobs";
import { calculateMatch } from "./match";
import { extractTextFromPdf } from "./pdf";
import type { MatchRequest } from "./types";

dotenv.config();

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/jobs", (_req, res) => {
  res.json(jobs);
});

app.get("/api/jobs/:id", (req, res) => {
  const job = jobs.find((item) => item.id === req.params.id);
  if (!job) {
    return res.status(404).json({ error: "Job not found" });
  }
  res.json(job);
});

app.post("/api/match", async (req, res) => {
  try {
    const payload = req.body as MatchRequest;
    if (!payload || !payload.jobId || !payload.resumeText) {
      return res.status(400).json({ error: "Missing jobId or resumeText" });
    }

    const result = await calculateMatch(payload);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to calculate match" });
  }
});

app.post("/api/match-pdf", upload.single("resume"), async (req, res) => {
  try {
    const jobId = req.body.jobId as string;
    if (!jobId || !req.file) {
      return res.status(400).json({ error: "Missing jobId or resume file" });
    }

    const resumeText = await extractTextFromPdf(req.file.buffer);
    const payload: MatchRequest = { jobId, resumeText };
    const result = await calculateMatch(payload);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to process PDF resume" });
  }
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
