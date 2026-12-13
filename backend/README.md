# BriefReady API

FastAPI backend for BriefReady. It receives a client request, assembles the analysis prompt, sends it to Gemini, validates the response, and returns a typed JSON result to the frontend.

## Run locally

Requirements: Python 3.11+ and pip. From this `backend` directory, run in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `GEMINI_API_KEY` in `.env`, then start the server:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API documentation is at <http://127.0.0.1:8000/docs>. The frontend origin defaults to `http://localhost:5173` and `http://127.0.0.1:5173`; configure `FRONTEND_ORIGINS` in `.env` if needed.

## Deploy to Vercel

The `briefready-api` Vercel project is connected to the BriefReady GitHub repository with its **Root Directory** set to `backend`. Vercel detects the FastAPI application and installs dependencies from `requirements.txt` in that directory. Add `GEMINI_API_KEY` to this backend project's Vercel Environment Variables; `FRONTEND_ORIGINS` is configured for the deployed frontend domains. `.env` is only for local development. The separate frontend Vercel project must set `VITE_API_BASE_URL` to this backend deployment's HTTPS origin.

## API

`POST /api/analyze`

```json
{ "request": "The client's original project request" }
```

Successful responses use `app/schemas/response.py`. Request validation errors return HTTP 422; other errors use a safe, consistent error envelope.

## File map

- `app/main.py` — FastAPI app, CORS, request logging, and exception handlers
- `app/config.py` — environment settings loaded from `.env`
- `app/routes/analyze.py` — HTTP route
- `app/schemas/request.py` and `response.py` — API contracts
- `app/services/analyzer.py` — assembles the prompt and coordinates analysis
- `app/services/llm_service.py` — Gemini client communication
- `app/services/formatter.py` — extracts, parses, and validates Gemini output
- `app/prompts/analyze_prompt.py` — system/task/rules/schema/examples
- `app/utils/logger.py` — shared logging setup

The backend does not currently include authentication, persistence, or a database. Keep the Gemini key in `.env`; do not expose it through frontend configuration.
