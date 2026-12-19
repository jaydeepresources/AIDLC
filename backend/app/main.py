"""FastAPI application entrypoint, lifespan startup, and error handling."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import get_settings
from app.database import SessionLocal, run_migrations
from app.routers import certifications, employees, health
from app.services.seed_service import seed_database_if_empty

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger(__name__)

FRONTEND_DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Run Alembic migrations and auto-seed on startup when DB is empty."""
    settings = get_settings()
    schema_version = run_migrations(settings.database_url)
    logger.info("Database schema ready at version=%s", schema_version)

    if settings.auto_seed:
        db = SessionLocal()
        try:
            seed_database_if_empty(db)
        finally:
            db.close()

    yield


app = FastAPI(
    title="Corporate Certification Tracker API",
    version="1.0.0",
    description="MVP REST API for employee and certification metadata.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    """Return a clean 500 JSON response for unhandled exceptions."""
    logger.exception("Unhandled server error: %s", exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"},
    )


app.include_router(health.router, prefix="/api/v1")
app.include_router(employees.router, prefix="/api/v1")
app.include_router(certifications.router, prefix="/api/v1")


def _mount_frontend(application: FastAPI, dist_dir: Path) -> None:
    """Mount built frontend static assets and SPA fallback when dist exists."""
    index_file = dist_dir / "index.html"
    if not dist_dir.is_dir() or not index_file.is_file():
        logger.info("Frontend dist not found at %s; skipping static mount.", dist_dir)
        return

    assets_dir = dist_dir / "assets"
    if assets_dir.is_dir():
        application.mount(
            "/assets",
            StaticFiles(directory=str(assets_dir)),
            name="frontend-assets",
        )

    resolved_dist = dist_dir.resolve()

    @application.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str) -> FileResponse:
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not Found")

        if full_path:
            candidate = (dist_dir / full_path).resolve()
            if candidate.is_relative_to(resolved_dist) and candidate.is_file():
                return FileResponse(candidate)

        return FileResponse(index_file)

    logger.info("Mounted frontend static assets from %s", dist_dir)


_mount_frontend(app, FRONTEND_DIST_DIR)
