"""Three-agent pipeline: Retriever → Reasoner → Critic.

Each agent posts events to a queue that the WebSocket endpoint drains in real
time so the frontend can show a live progress view. The actual LLM calls are
stubs here; drop in any client (OpenAI, Anthropic, local) in _call_llm.
"""

import asyncio
import time
from dataclasses import dataclass
from typing import AsyncIterator


@dataclass
class Event:
    agent: str
    status: str        # running | done | failed
    message: str


AGENTS = ["retriever", "reasoner", "critic"]


async def _call_llm(prompt: str, delay: float = 0.5) -> str:
    """Stub: replace with your actual LLM client."""
    await asyncio.sleep(delay)
    return f"[{prompt[:40]}...]"


async def run_pipeline(query: str) -> AsyncIterator[Event]:
    """Yields events as each agent works. Caller collects the full result."""

    # --- Retriever: gather evidence ---
    yield Event("retriever", "running", "Searching knowledge base...")
    context = await _call_llm(f"retrieve relevant facts for: {query}", delay=0.3)
    yield Event("retriever", "done", f"Retrieved {len(context)} chars of context")

    # --- Reasoner: generate answer ---
    yield Event("reasoner", "running", "Synthesizing answer...")
    draft = await _call_llm(f"Given context {context}, answer: {query}", delay=0.5)
    yield Event("reasoner", "done", f"Draft ready ({len(draft)} chars)")

    # --- Critic: verify and score ---
    yield Event("critic", "running", "Verifying answer...")
    verdict = await _call_llm(f"Critique this answer: {draft}", delay=0.3)
    confidence = 0.72          # a real critic would parse this from verdict
    yield Event("critic", "done", f"Confidence: {confidence:.0%}")

    # Yield a synthetic final result so the caller has something to persist.
    yield Event("__result__", "done", f"Answer: {draft} | Confidence: {confidence}")
