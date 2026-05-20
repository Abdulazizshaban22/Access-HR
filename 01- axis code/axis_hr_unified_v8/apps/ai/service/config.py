import os

class Config:
    API_BASE = os.getenv("API_BASE", "")             # optional Axis HR API base for pull
    DATABASE_URL = os.getenv("DATABASE_URL", "")     # optional direct PG access
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
    OPENAI_EMBED_MODEL = os.getenv("OPENAI_EMBED_MODEL", "text-embedding-3-large")
    PROM_PORT = int(os.getenv("PROM_PORT", "8001"))
    SCHED_ENABLED = os.getenv("SCHED_ENABLED", "1") == "1"
