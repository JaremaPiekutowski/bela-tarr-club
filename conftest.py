"""Pytest configuration."""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

# Set DATABASE_URL before Django settings load (required for PostgreSQL)
if not os.environ.get("DATABASE_URL"):
    os.environ["DATABASE_URL"] = os.environ.get(
        "TEST_DATABASE_URL",
        "postgresql://localhost/bela_tarr_test",
    )
