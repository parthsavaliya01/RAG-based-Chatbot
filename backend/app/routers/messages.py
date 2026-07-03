from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.middleware.auth_middleware import get_current_user
from app.models.chat import Chat
from app.models.message import Message
from app.models.user import User
from app.schemas.message import AskResponse, ChatAskRequest, MessageCreate, MessageResponse
from app.services.embedder import embed_query
from app.services.llm import generate_answer
from app.services.query_classifier import classify_query, QueryType
from app.services.vector_store import search


router = APIRouter(prefix="/api/v1/chats/{chat_id}/messages", tags=["messages"])


def _message_response(message: Message) -> MessageResponse:
    return MessageResponse(
        id=str(message.id),
        chat_id=str(message.chat_id),
        role=message.role,
        content=message.content,
        created_at=message.created_at,
    )


async def get_owned_chat(chat_id: UUID, user: User, db: AsyncSession) -> Chat:
    result = await db.execute(select(Chat).where(Chat.id == chat_id, Chat.user_id == user.id))
    chat = result.scalar_one_or_none()
    if not chat:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chat not found")
    return chat


@router.get("/", response_model=list[MessageResponse])
async def list_messages(
    chat_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[MessageResponse]:
    await get_owned_chat(chat_id, current_user, db)
    result = await db.execute(select(Message).where(Message.chat_id == chat_id).order_by(Message.created_at.asc()))
    return [_message_response(message) for message in result.scalars().all()]


async def _send_message(
    chat_id: UUID,
    question: str,
    db: AsyncSession,
    current_user: User,
) -> AskResponse:
    settings = get_settings()
    question = question.strip()
    if not question:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Message cannot be empty")

    chat = await get_owned_chat(chat_id, current_user, db)
    query_type = classify_query(question)

    history_result = await db.execute(
        select(Message).where(Message.chat_id == chat.id).order_by(Message.created_at.asc())
    )
    history = [
        {"role": message.role, "content": message.content}
        for message in history_result.scalars().all()
    ]

    user_message = Message(chat_id=chat.id, role="user", content=question)
    db.add(user_message)
    await db.flush()

    # Initialize context_chunks
    context_chunks = None

    # For document-based queries, require indexed documents and perform similarity search
    if query_type == QueryType.DOCUMENT_BASED:
        if not chat.document_indexed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please upload a document to this chat first.",
            )
        query_embedding = embed_query(question)
        context_chunks = search(str(current_user.id), str(chat.id), query_embedding, settings.TOP_K_RESULTS)
    
    # Generate answer with appropriate handling based on query type
    answer = generate_answer(
        question=question,
        context_chunks=context_chunks,
        conversation_history=history + [{"role": "user", "content": question}],
        query_type=query_type.value,  # Pass "conversational" or "document_based"
    )

    assistant_message = Message(chat_id=chat.id, role="assistant", content=answer)
    db.add(assistant_message)
    chat.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(user_message)
    await db.refresh(assistant_message)

    return AskResponse(
        user_message=_message_response(user_message),
        assistant_message=_message_response(assistant_message),
    )


@router.post("/", response_model=AskResponse)
async def create_message(
    chat_id: UUID,
    payload: MessageCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AskResponse:
    return await _send_message(chat_id, payload.content, db, current_user)


@router.post("/ask", response_model=AskResponse)
async def ask(
    chat_id: UUID,
    payload: ChatAskRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AskResponse:
    return await _send_message(chat_id, payload.question, db, current_user)


@router.delete("/{message_id}")
async def delete_message(
    chat_id: UUID,
    message_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    await get_owned_chat(chat_id, current_user, db)
    result = await db.execute(select(Message).where(Message.id == message_id, Message.chat_id == chat_id))
    message = result.scalar_one_or_none()
    if not message:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    await db.delete(message)
    await db.commit()
    return {"message": "Message deleted"}
