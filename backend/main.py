import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from .db import engine
from .routers import author, books, reviews

app = FastAPI(title="Author Landing API", version="1.0.0")

# CORS
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:8000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[CORS_ORIGIN, "*"],  # для разработки можно оставить *, в проде сузить
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Маршруты API
app.include_router(author.router, prefix="/api")
app.include_router(books.router, prefix="/api")
app.include_router(reviews.router, prefix="/api")


@app.get("/api/health")
async def health_check():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception as exc:  # noqa: BLE001
        return {"status": "error", "database": "disconnected", "error": str(exc)}
