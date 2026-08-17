# Research Dashboard

A full-stack application for running and auditing a multi-agent research
pipeline. The frontend shows each agent's progress in real time over WebSocket;
every run and its events are persisted for the audit history.

```
React (TypeScript + Tailwind)
    ↕ WebSocket + REST
FastAPI
    ↕ SQLAlchemy
SQLite (dev) / PostgreSQL (prod)
```

## Architecture

**Pipeline** (`backend/app/services/pipeline.py`) — three agents run in sequence:

| Agent | Role |
|---|---|
| Retriever | Searches a knowledge base and returns relevant context |
| Reasoner | Synthesizes an answer from the retrieved context |
| Critic | Verifies the answer and assigns a confidence score |

Each agent yields events (`running` → `done`) that stream to the frontend over
WebSocket so the UI updates as work happens, not just when it finishes. The
final result and confidence score are persisted to the database.

**WebSocket endpoint** (`/api/ws/run`) — receives a query, creates a `Run`
record, drives the pipeline, and writes each `AgentEvent` to the DB while
forwarding it to the client. If the client disconnects mid-run the run is
marked failed.

**REST endpoints** — `/api/runs` for paginated run history,
`/api/runs/{id}/events` for the full event log of a completed run.

**Frontend** — a `usePipeline` hook manages the WebSocket lifecycle. Three
`AgentCard` components show each agent's status. A `PipelineDAG` SVG
renders the dependency graph and highlights edges as agents complete. A
`RunHistory` table polls the REST API after each run.

## Running locally

**Without Docker:**

```bash
# backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# frontend (separate terminal)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to the backend.

**With Docker Compose:**

```bash
docker compose up
```

## Swapping in a real LLM

`backend/app/services/pipeline.py` has a `_call_llm` stub. Replace it with any
client:

```python
# Anthropic
import anthropic
client = anthropic.Anthropic()

async def _call_llm(prompt: str, delay: float = 0.0) -> str:
    msg = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )
    return msg.content[0].text
```

No other changes needed — the streaming and persistence layer is independent
of the LLM provider.

## Layout

```
backend/
  app/
    api/routes.py       REST + WebSocket endpoints
    core/database.py    SQLAlchemy session
    models/db.py        Run, AgentEvent
    services/pipeline.py  three-agent pipeline
  tests/
frontend/
  src/
    components/  AgentCard, PipelineDAG, RunHistory
    hooks/       usePipeline (WebSocket)
    lib/         api.ts (REST helpers)
    types/       TypeScript interfaces
docker-compose.yml
```
