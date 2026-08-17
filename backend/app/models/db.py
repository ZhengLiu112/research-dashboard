"""SQLAlchemy models. SQLite for dev, Postgres for prod — only the DSN changes."""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Enum, Float, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase
import enum


class Base(DeclarativeBase):
    pass


class AgentStatus(str, enum.Enum):
    pending = "pending"
    running = "running"
    done = "done"
    failed = "failed"


class Run(Base):
    __tablename__ = "runs"

    id = Column(Integer, primary_key=True)
    query = Column(Text, nullable=False)
    status = Column(Enum(AgentStatus), default=AgentStatus.pending, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    finished_at = Column(DateTime, nullable=True)
    result = Column(Text, nullable=True)
    confidence = Column(Float, nullable=True)


class AgentEvent(Base):
    __tablename__ = "agent_events"

    id = Column(Integer, primary_key=True)
    run_id = Column(Integer, nullable=False)
    agent = Column(String(64), nullable=False)
    status = Column(Enum(AgentStatus), nullable=False)
    message = Column(Text, nullable=True)
    ts = Column(DateTime, default=lambda: datetime.now(timezone.utc))
