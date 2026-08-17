"""Tests for pipeline logic and DB models. No HTTP server needed."""

import asyncio

import pytest

from app.services.pipeline import AGENTS, Event, run_pipeline


def collect(coro):
    return asyncio.get_event_loop().run_until_complete(coro)


async def gather_events(query):
    return [e async for e in run_pipeline(query)]


def test_pipeline_emits_running_then_done_for_each_agent():
    events = collect(gather_events("test query"))
    agent_events = [e for e in events if e.agent in AGENTS]
    for agent in AGENTS:
        statuses = [e.status for e in agent_events if e.agent == agent]
        assert statuses == ["running", "done"]


def test_pipeline_emits_result_event():
    events = collect(gather_events("test query"))
    results = [e for e in events if e.agent == "__result__"]
    assert len(results) == 1
    assert "Answer" in results[0].message


def test_pipeline_total_event_count():
    events = collect(gather_events("test query"))
    # 3 agents × 2 events + 1 result
    assert len(events) == 7


def test_event_dataclass_fields():
    e = Event(agent="retriever", status="running", message="Searching...")
    assert e.agent == "retriever"
    assert e.status == "running"
