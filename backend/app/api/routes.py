"""API routes: REST for run history, WebSocket for live agent progress."""

import asyncio
from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.db import AgentEvent, AgentStatus, Run
from app.services.pipeline import run_pipeline

router = APIRouter()
Db = Annotated[Session, Depends(get_db)]


@router.get("/runs")
def list_runs(db: Db, limit: int = 50):
    runs = db.query(Run).order_by(Run.created_at.desc()).limit(limit).all()
    return [
        {
            "id": r.id,
            "query": r.query,
            "status": r.status,
            "created_at": r.created_at.isoformat(),
            "confidence": r.confidence,
        }
        for r in runs
    ]


@router.get("/runs/{run_id}/events")
def run_events(run_id: int, db: Db):
    events = (db.query(AgentEvent)
              .filter(AgentEvent.run_id == run_id)
              .order_by(AgentEvent.ts)
              .all())
    return [
        {"agent": e.agent, "status": e.status, "message": e.message,
         "ts": e.ts.isoformat()}
        for e in events
    ]


@router.websocket("/ws/run")
async def run_ws(websocket: WebSocket, db: Annotated[Session, Depends(get_db)]):
    await websocket.accept()
    data = await websocket.receive_json()
    query = data.get("query", "").strip()
    if not query:
        await websocket.send_json({"error": "empty query"})
        await websocket.close()
        return

    run = Run(query=query, status=AgentStatus.running)
    db.add(run)
    db.commit()
    db.refresh(run)
    await websocket.send_json({"run_id": run.id})

    result_text = None
    confidence = None
    try:
        async for event in run_pipeline(query):
            if event.agent == "__result__":
                result_text = event.message
                # Parse confidence out of the message (real version: structured output)
                for part in event.message.split("|"):
                    if "Confidence" in part:
                        try:
                            confidence = float(part.split(":")[1].strip().rstrip("%")) / 100
                        except ValueError:
                            pass
                continue

            db_event = AgentEvent(run_id=run.id, agent=event.agent,
                                  status=event.status, message=event.message)
            db.add(db_event)
            db.commit()

            await websocket.send_json({
                "agent": event.agent,
                "status": event.status,
                "message": event.message,
            })

        run.status = AgentStatus.done
        run.finished_at = datetime.now(timezone.utc)
        run.result = result_text
        run.confidence = confidence
        db.commit()
        await websocket.send_json({"done": True, "result": result_text})

    except WebSocketDisconnect:
        run.status = AgentStatus.failed
        db.commit()
