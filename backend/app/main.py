import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, engine
from app.models import Chat, Message, User
from app.routers import auth, chats, messages, upload


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    Path(settings.FAISS_BASE_PATH).mkdir(parents=True, exist_ok=True)
    Path(settings.UPLOAD_BASE_PATH).mkdir(parents=True, exist_ok=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Application startup complete")
    yield


app = FastAPI(title="RAG Chatbot", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost", "http://frontend"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chats.router)
app.include_router(messages.router)
app.include_router(upload.router)


@app.get("/")
async def root() -> dict:
    return {"status": "RAG Chatbot API v2 running"}


@app.get("/health")
async def health() -> dict:
    return {"status": "healthy"}
