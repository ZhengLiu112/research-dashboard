import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.models.db import Base

DSN = os.environ.get("DATABASE_URL", "sqlite:///./dashboard.db")

engine = create_engine(DSN, connect_args={"check_same_thread": False} if DSN.startswith("sqlite") else {})
SessionLocal = sessionmaker(bind=engine)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
