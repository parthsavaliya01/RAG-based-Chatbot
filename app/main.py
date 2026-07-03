import logging
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import chat, upload
from app.services.vector_store import get_stats, load_index


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="RAG Chatbot API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event() -> None:
    settings = get_settings()
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    Path(settings.FAISS_INDEX_PATH).mkdir(parents=True, exist_ok=True)

    if load_index(settings.FAISS_INDEX_PATH):
        logger.info("Loaded existing FAISS index")
    else:
        logger.info("No FAISS index found; starting fresh")


app.include_router(upload.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")


@app.get("/")
async def root() -> dict:
    return {"status": "RAG Chatbot API is running", "version": "1.0.0"}


@app.get("/health")
async def health() -> dict:
    return {"status": "healthy", "indexed_chunks": get_stats()["total_chunks"]}
