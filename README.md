# Job Portal with AI Resume Matching

A full-stack job portal built with React, Vite, and Express. It includes an AI-style resume matching engine that analyzes candidate resumes against job descriptions, computes match scores, and offers improvement tips.

## Features

- Job listing dashboard with rich job details
- Resume paste/upload support
- AI resume matching engine with skills extraction and semantic scoring
- Match summary, score, skill coverage, and improvement tips
- Optional OpenAI integration when `OPENAI_API_KEY` is provided

## Structure

- `frontend/` - React + Vite application
- `backend/` - Express API server and matching engine

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the app in development mode:
   ```bash
   npm run dev
   ```

3. Open the frontend at `http://localhost:5173`.

## API

- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/match`

## Notes

- You can upload a PDF resume in addition to pasting resume text.
- If you set `OPENAI_API_KEY` in `backend/.env`, the server will use OpenAI to generate enhanced match tips and summaries.
- This project uses local scoring when the key is not available.
