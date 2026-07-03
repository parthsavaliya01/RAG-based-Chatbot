import asyncio
import logging
import shutil
import time
from datetime import datetime
from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.middleware.auth_middleware import get_current_user
from app.models.chat import Chat
from app.models.user import User
from app.services.document_parser import extract_and_chunk
from app.services.embedder import embed_texts
from app.services.vector_store import add_documents


router = APIRouter(prefix="/api/v1/chats/{chat_id}/upload", tags=["upload"])
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".xlsx", ".txt"}
logger = logging.getLogger(__name__)


def _save_upload_stream(source_file, destination_path: Path) -> None:
    source_file.seek(0)
    with destination_path.open("wb") as destination:
        shutil.copyfileobj(source_file, destination, length=1024 * 1024)


async def get_owned_chat(chat_id: UUID, user: User, db: AsyncSession) -> Chat:
    result = await db.execute(select(Chat).where(Chat.id == chat_id, Chat.user_id == user.id))
    chat = result.scalar_one_or_none()
    if not chat:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chat not found")
    return chat


@router.post("/")
async def upload_document(
    chat_id: UUID,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    settings = get_settings()
    chat = await get_owned_chat(chat_id, current_user, db)
    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type")

    upload_dir = Path(settings.UPLOAD_BASE_PATH) / str(current_user.id) / str(chat.id)
    upload_dir.mkdir(parents=True, exist_ok=True)
    file_path = upload_dir / filename

    started_at = time.perf_counter()
    try:
        logger.info("Upload started: chat_id=%s filename=%s", chat.id, filename)
        await asyncio.to_thread(_save_upload_stream, file.file, file_path)
        logger.info("Upload saved in %.2fs: chat_id=%s filename=%s", time.perf_counter() - started_at, chat.id, filename)

        chunks = await asyncio.to_thread(
            extract_and_chunk,
            str(file_path),
            filename,
            settings.CHUNK_SIZE,
            settings.CHUNK_OVERLAP,
        )
        if not chunks:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No text could be extracted from this document.",
            )
        logger.info("Parsing and chunking completed in %.2fs: chat_id=%s chunks=%s", time.perf_counter() - started_at, chat.id, len(chunks))

        embeddings = await asyncio.to_thread(embed_texts, chunks)
        logger.info("Embeddings completed in %.2fs: chat_id=%s", time.perf_counter() - started_at, chat.id)

        await asyncio.to_thread(add_documents, str(current_user.id), str(chat.id), chunks, embeddings)
        logger.info("Vector insertion completed in %.2fs: chat_id=%s", time.perf_counter() - started_at, chat.id)

        chat.document_filename = filename
        chat.document_indexed = True
        chat.title = Path(filename).stem
        chat.updated_at = datetime.utcnow()
        await db.commit()
        logger.info("Upload completed in %.2fs: chat_id=%s filename=%s chunks=%s", time.perf_counter() - started_at, chat.id, filename, len(chunks))

        return {"message": "Document indexed", "filename": filename, "chunks_added": len(chunks)}
    except HTTPException:
        await db.rollback()
        if file_path.exists():
            file_path.unlink(missing_ok=True)
        raise
    except Exception as exc:
        await db.rollback()
        if file_path.exists():
            file_path.unlink(missing_ok=True)
        logger.exception("Upload failed at stage for chat_id=%s filename=%s: %s", chat.id, filename, exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Upload failed during processing: {exc}",
        ) from exc
