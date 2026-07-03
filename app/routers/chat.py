from fastapi import APIRouter, HTTPException

from app.config import get_settings
from app.models.schemas import ChatRequest, ChatResponse
from app.services.embedder import embed_query
from app.services.llm import generate_answer
from app.services.vector_store import get_stats, search


router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    settings = get_settings()
    question = request.question.strip()

    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    query_embedding = embed_query(question)
    context_chunks = search(query_embedding, top_k=settings.TOP_K_RESULTS)

    if not context_chunks:
        return ChatResponse(answer="This is outside my knowledge base.", sources_used=0)

    answer = generate_answer(question, context_chunks)
    return ChatResponse(answer=answer, sources_used=len(context_chunks))


@router.get("/stats")
async def stats() -> dict:
    return get_stats()
