# DataSense – Agent Context

## What this project is
A web app for students to upload datasets (CSV, Excel, JSON, XML),
get automated EDA insights, AI-powered ML suggestions, and download a PDF report.

## Stack
- Backend: FastAPI (Python), runs on port 8000
- Frontend: React + Vite + TailwindCSS, runs on port 5173
- EDA: ydata-profiling + DuckDB
- AI: Anthropic Claude API (claude-sonnet-4-20250514)
- PDF: WeasyPrint

## Folder structure
datasense/
  backend/   → FastAPI app
  frontend/  → React + Vite app

## Rules
- All API calls from frontend go to http://localhost:8000
- Backend uses python-dotenv to load ANTHROPIC_API_KEY from .env
- Never hardcode API keys
- Use functional React components with hooks only
- Use TailwindCSS for all styling, no inline styles
- DuckDB is used for fast aggregations, pandas for data manipulation
- ydata-profiling runs in minimal=True mode for files over 50k rows

## Current phase
Phase 1 – File upload, parsing, DuckDB key insights, data preview table