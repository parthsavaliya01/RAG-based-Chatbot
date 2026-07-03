from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.middleware.auth_middleware import get_current_user
from app.models.chat import Chat
from app.models.message import Message
from app.models.user import User
from app.schemas.chat import ChatCreate, ChatResponse, ChatUpdate
from app.services.vector_store import delete_chat_index


router = APIRouter(prefix="/api/v1/chats", tags=["chats"])


def _chat_response(chat: Chat, message_count: int = 0) -> ChatResponse:
    return ChatResponse(
        id=str(chat.id),
        title=chat.title,
        document_filename=chat.document_filename,
        document_indexed=chat.document_indexed,
        created_at=chat.created_at,
        updated_at=chat.updated_at,
        message_count=message_count,
    )


async def get_owned_chat(chat_id: UUID, user: User, db: AsyncSession) -> Chat:
    result = await db.execute(select(Chat).where(Chat.id == chat_id, Chat.user_id == user.id))
    chat = result.scalar_one_or_none()
    if not chat:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chat not found")
    return chat


async def get_message_count(chat_id: UUID, db: AsyncSession) -> int:
    result = await db.execute(select(func.count(Message.id)).where(Message.chat_id == chat_id))
    return int(result.scalar() or 0)


@router.get("/", response_model=list[ChatResponse])
async def list_chats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ChatResponse]:
    message_count = func.count(Message.id).label("message_count")
    result = await db.execute(
        select(Chat, message_count)
        .outerjoin(Message, Message.chat_id == Chat.id)
        .where(Chat.user_id == current_user.id)
        .group_by(Chat.id)
        .order_by(Chat.updated_at.desc())
    )
    return [_chat_response(chat, count) for chat, count in result.all()]


@router.post("/", response_model=ChatResponse)
async def create_chat(
    payload: ChatCreate = ChatCreate(),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    chat = Chat(user_id=current_user.id, title=payload.title or "New Chat")
    db.add(chat)
    await db.commit()
    await db.refresh(chat)
    return _chat_response(chat)


@router.get("/{chat_id}", response_model=ChatResponse)
async def get_chat(
    chat_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    chat = await get_owned_chat(chat_id, current_user, db)
    return _chat_response(chat, await get_message_count(chat.id, db))


@router.patch("/{chat_id}", response_model=ChatResponse)
async def update_chat(
    chat_id: UUID,
    payload: ChatUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    chat = await get_owned_chat(chat_id, current_user, db)
    chat.title = payload.title
    chat.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(chat)
    return _chat_response(chat, await get_message_count(chat.id, db))


@router.put("/{chat_id}", response_model=ChatResponse)
async def rename_chat(
    chat_id: UUID,
    payload: ChatUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    return await update_chat(chat_id, payload, db, current_user)


@router.delete("/{chat_id}")
async def delete_chat(
    chat_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    chat = await get_owned_chat(chat_id, current_user, db)
    await db.delete(chat)
    await db.commit()
    delete_chat_index(str(current_user.id), str(chat_id))
    return {"message": "Chat deleted"}
