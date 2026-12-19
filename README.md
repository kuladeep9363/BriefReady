# BriefReady

**Turn client requests into clear, reviewable project briefs.**

BriefReady turns a client request into a structured requirements analysis. It shows confirmed, unclear, and missing requirements, clarification questions, an editable brief, and a checklist. Signed-in users can revisit analyses in My Projects. Each successful analysis is saved automatically.

[Local setup](#run-locally) · [Project structure](#project-layout) · [Deployment](#build-and-deploy)

## How it works

The React app sends the request to the FastAPI backend. The backend assembles the prompt, calls Gemini, and validates the response. The frontend displays the result and saves a snapshot to Supabase for the signed-in user.

PDF export, brief search, email question links, and the complexity estimate run in the browser. Edits made after the snapshot is saved remain in the current session.

## Prerequisites

- Git, Node.js 22 or newer, and npm
- Python 3.11 or newer
- A Gemini API key with access to the model named in `backend/app/services/llm_service.py`
- An existing Supabase project with email/password sign-in, Google sign-in if used, and the `projects` table described below

## Run locally

Clone the repository and open its root folder.

```bash
git clone https://github.com/kuladeep9363/BriefReady.git
cd BriefReady
```

### 1. Configure the frontend

Create `.env.local` in the repository root with your Supabase project values. The API URL can be omitted when running the backend on port 8000.

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Install the frontend dependencies from the lockfile.

```bash
npm ci
```

### 2. Configure the backend

Copy `backend/.env.example` to `backend/.env` and set `GEMINI_API_KEY` in that file. The backend reads its environment file from the `backend` directory.

The default `FRONTEND_ORIGINS` value allows the local frontend on port 5173. If you use a different origin, set it to the matching URL. Multiple origins can be comma separated.

### 3. Start both services

Use two terminals. Run each command from the repository root unless the command changes directory.

**Windows PowerShell**

Backend terminal

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` as described above, then start the API in the same terminal.

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend terminal, from the repository root

```powershell
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

**macOS or Linux**

Backend terminal

```bash
cd backend
python3 -m venv .venv
./.venv/bin/python -m pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` as described above, then start the API.

```bash
./.venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend terminal, from the repository root

```bash
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [BriefReady locally](http://127.0.0.1:5173) and use the workspace to analyze a request. The [API documentation](http://127.0.0.1:8000/docs) is available while the backend runs. Stop either server with Ctrl+C.

## Supabase project data

The frontend uses the existing Supabase client for sign-in and project storage. The application expects a configured authentication provider and a `projects` table available to the signed-in user. The repository does not include a database migration.

The table uses these columns.

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | uuid | Primary key with a generated default |
| `user_id` | uuid | Signed-in user’s ID, referencing `auth.users.id` |
| `title` | text | Project title |
| `original_request` | text | Original client request |
| `confirmed_requirements` | jsonb | Confirmed requirement array |
| `unclear_requirements` | jsonb | Unclear requirement array |
| `missing_requirements` | jsonb | Missing requirement array |
| `client_questions` | jsonb | Question array |
| `checklist` | jsonb | Checklist array |
| `generated_brief` | jsonb | Object containing a `text` field |
| `created_at` | timestamp | Creation time with a default |
| `updated_at` | timestamp | Update time with a default |

The frontend reads older string values in `generated_brief` as well. Project data is mapped in `src/utils/projectMapping.js` and stored through `src/services/projectService.js`.

Requirement entries use `title` and `evidence` for confirmed and unclear items, with `description` for confirmed items and `reason` for unclear and missing items. Questions are strings. Checklist entries contain `title` and `completed`.

## Verify the app

1. Open the landing page and enter the workspace.
2. Sign in, then analyze a client request.
3. Check that the results show a project saved message.
4. Open My Projects and select the saved project.
5. Try the brief editor, PDF export, and clarification email action.

If the API cannot be reached, check that the backend is running on port 8000 and that the frontend API URL and backend frontend origins match the URLs in use. For project storage errors during development, the browser console includes the Supabase error code and message.

## Project layout

```text
src/
  main.jsx                     React entry point
  App.jsx                      Application shell
  routes/AppRoutes.jsx         Page routes
  pages/                       Landing, login, signup, dashboard, projects
  components/                  Shared UI, request composer, results
  context/AuthContext.jsx      Existing session state
  lib/supabase.js              Supabase client
  services/analysisApi.js      Backend requests
  services/projectService.js   Project storage
  utils/                       Mapping, complexity estimate, PDF export
  styles.css                   Shared workspace styles
  landing.css                  Landing page styles
backend/
  app/main.py                  FastAPI entry point
  app/config.py                Environment settings
  app/routes/analyze.py        Analysis endpoint
  app/schemas/                 Request and response models
  app/prompts/                 Prompt sections and examples
  app/services/                Analysis, Gemini calls, response formatting
  app/utils/logger.py          Logging
  requirements.txt             Python dependencies
```

The analysis endpoint is `POST /api/analyze` and accepts JSON with a `request` string. The response contract is in `backend/app/schemas/response.py`.

### Where to make changes

| Area | Start here |
| --- | --- |
| Landing page and workspace | `src/pages/` and `src/components/` |
| Visual styles | `src/landing.css` and `src/styles.css` |
| Analysis requests | `src/services/analysisApi.js` |
| Saved projects | `src/services/projectService.js` and `src/utils/projectMapping.js` |
| Prompt content | `backend/app/prompts/analyze_prompt.py` |
| Response validation | `backend/app/services/formatter.py` and `backend/app/schemas/` |

## Build and deploy

Build the frontend locally with

```bash
npm run build
```

For Vercel, deploy two projects from the repository.

- **Frontend** uses the repository root and the Vite build. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_BASE_URL` in its environment. The API URL is the backend deployment’s HTTPS origin.
- **Backend** uses `backend` as its root directory and the FastAPI framework. Set `GEMINI_API_KEY` and `FRONTEND_ORIGINS` in its environment. The origins should include the frontend deployment’s HTTPS origin.

Redeploy the affected project after changing environment values. The root `vercel.json` routes frontend page URLs to the React app.
