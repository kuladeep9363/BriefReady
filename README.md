# BriefReady

BriefReady turns client project requests into a source-grounded requirements analysis. It separates confirmed details, unclear wording, and missing decisions, then presents clarification questions and an editable project brief. The browser sends the request to the FastAPI backend, which calls Gemini and validates the structured response before returning it.

## Project map

```text
BriefReady/
├── src/                         React + Vite frontend
│   ├── App.jsx                  App state, API call flow, errors, result scrolling
│   ├── main.jsx                 React entry point
│   ├── styles.css               Responsive visual system and component styles
│   ├── services/
│   │   └── analysisApi.js       POST client requests to the backend
│   ├── data/
│   │   └── sampleRequest.js     Text for the “Load sample” action
│   └── components/
│       ├── Hero.jsx             Request composer, sample action, loading state
│       ├── Results.jsx          Results page and its analysis sections
│       ├── Ui.jsx               Shared navigation, cards, loader, and footer
│       └── ui/button.jsx        Reusable animated button
├── backend/
│   ├── app/main.py              FastAPI setup, CORS, and error responses
│   ├── app/config.py            Environment-backed settings
│   ├── app/routes/analyze.py    POST /api/analyze endpoint
│   ├── app/schemas/             Request, response, and error models
│   ├── app/services/
│   │   ├── analyzer.py          Prompt orchestration and analysis workflow
│   │   ├── llm_service.py       Gemini communication
│   │   └── formatter.py         Parse and validate the model response
│   ├── app/prompts/             Analysis instructions and output schema
│   ├── app/utils/logger.py      Shared application logging
│   ├── requirements.txt         Python dependencies
│   └── .env.example             Safe configuration template
├── index.html                   Vite HTML shell (React UI lives in src/)
├── package.json                 Frontend scripts and dependencies
└── vite.config.js               Vite configuration
```

### Where to make common changes

- Hero copy, input placeholder, sample button: `src/components/Hero.jsx`
- Results labels and explanatory text: `src/components/Results.jsx`
- Shared UI, requirement cards, checklist, loading copy: `src/components/Ui.jsx`
- Colors, spacing, responsive behavior: `src/styles.css`
- Sample request text: `src/data/sampleRequest.js`
- Backend URL or request handling: `src/services/analysisApi.js`
- API contract: `backend/app/schemas/`
- Analysis prompt: `backend/app/prompts/analyze_prompt.py`

## Run locally

Start the backend and frontend in separate terminals. Use Node.js 18+ and Python 3.11+.

### 1. Configure and start the backend

In PowerShell:

```powershell
cd C:\Users\write\BriefReady\backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set `GEMINI_API_KEY` to your key. Keep the key in this backend-only environment file; do not put it in frontend code or a `VITE_` variable.

Then start the API:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API and interactive documentation are available at:

- API: <http://127.0.0.1:8000>
- API docs: <http://127.0.0.1:8000/docs>

### 2. Start the frontend

In a second PowerShell terminal:

```powershell
cd C:\Users\write\BriefReady
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually <http://localhost:5173>. The frontend uses `http://127.0.0.1:8000` by default. To use a different backend URL, create a root `.env.local` file containing:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## API flow

The frontend sends the exact textarea value as JSON:

```http
POST /api/analyze
Content-Type: application/json
```

```json
{ "request": "The client's original project request" }
```

The backend returns the validated response model in `backend/app/schemas/response.py`. It includes the original request, confirmed/unclear/missing requirements, clarification questions, an editable brief, and checklist items. Backend errors use a consistent `error` object, which the frontend displays as a readable message.

## Deploying the frontend and backend to Vercel

The frontend and FastAPI backend are separate Vercel projects connected to this repository. The existing frontend project is `brief-ready`; the backend project is `briefready-api` with `backend/` as its Root Directory:

1. The frontend project uses the repository root and builds the Vite app.
2. The backend project uses `backend/` as its Root Directory and detects the FastAPI app.
3. Set `GEMINI_API_KEY` in the **backend project's** Vercel Environment Variables for Production (and Preview if required). A key configured on the frontend project is not shared with the backend project.
4. Set `FRONTEND_ORIGINS` in the backend project to the deployed frontend origin(s), comma-separated.
5. Set `VITE_API_BASE_URL` in the frontend project's Vercel Environment Variables to the backend project's HTTPS origin, then redeploy the frontend.

Vercel environment variables are injected into the running build or function; Vercel does not need to find a local `.env` file. Keep `.env` for local development only. The browser-side `VITE_API_BASE_URL` is public configuration; never prefix a Gemini key with `VITE_`.

## Current boundaries

- Gemini analysis runs through the backend; the browser does not receive the API key.
- There is no authentication, database, or request history.
- Brief edits exist in the current page session only. Copy Brief and Export PDF are UI controls without export behavior yet.
- The coffee shop sample only fills the request composer; its analysis is generated by the backend like any other request.
