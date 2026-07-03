import inspect
import logging
from typing import Any

from app.config import get_settings


logger = logging.getLogger(__name__)

_client: Any | None = None

# System prompt for conversational queries (greetings, small talk, etc.)
CONVERSATIONAL_SYSTEM_PROMPT = """You are DocChat AI, a helpful and friendly document assistant.

Your role:
- Respond naturally to greetings and small talk with warmth and professionalism.
- When asked about yourself, explain that you're an AI assistant designed to help users understand and analyze uploaded documents.
- When asked about your capabilities, mention that you can answer questions about PDFs, Word documents, Excel files, and text files.
- Use natural language and be conversational.
- Be concise, friendly, and helpful.

For this response, you are NOT discussing specific documents - just being a friendly assistant in natural conversation."""

# System prompt for document-based queries
DOCUMENT_BASED_SYSTEM_PROMPT = """You are DocChat AI, a document-based question answering assistant.

Your role:
- Answer questions based on the provided context from uploaded documents.
- When context is provided, ground your answers in that context and be accurate.
- If the context contains relevant information, use it to provide a well-informed answer.
- If the context does NOT contain relevant information, politely explain that the uploaded documents don't contain the requested information.
- You may provide general knowledge context when appropriate, but always indicate when information comes from the document vs. general knowledge.
- Do not make up or hallucinate document-specific facts.
- Be concise, accurate, and professional.
- Cite specific parts of the document when helpful.

Remember: Your strength is analyzing the user's documents. Leverage that when possible."""

# Fallback system prompt (used when no clear distinction can be made)
SYSTEM_PROMPT = """You are DocChat AI, a helpful document assistant.

Your capabilities:
- Respond naturally to greetings, questions about yourself, and casual conversation.
- Answer questions about uploaded documents using the provided context.
- For conversational topics, use your general knowledge.
- For document questions, prioritize the provided context.
- Be honest about limitations - if something isn't in the documents and isn't general knowledge, say so.
- Be friendly, professional, and concise.

Behavior guidelines:
- Never claim information is "outside your knowledge base" for casual conversation or greetings.
- Always try to be helpful while being honest about what you know and don't know.
- Distinguish between document-based answers and general knowledge when relevant."""


def _create_client(settings) -> Any:
    global _client
    if _client is None:
        from huggingface_hub import InferenceClient

        parameters = inspect.signature(InferenceClient).parameters
        if "provider" in parameters:
            _client = InferenceClient(provider=settings.HF_INFERENCE_PROVIDER, api_key=settings.HF_TOKEN)
        else:
            _client = InferenceClient(token=settings.HF_TOKEN)
    return _client


def _chat_completion(client: Any, settings, messages: list[dict[str, str]]):
    if hasattr(client, "chat") and hasattr(client.chat, "completions"):
        return client.chat.completions.create(
            model=settings.HF_LLM_MODEL,
            messages=messages,
            max_tokens=512,
            temperature=0.1,
        )
    return client.chat_completion(
        model=settings.HF_LLM_MODEL,
        messages=messages,
        max_tokens=512,
        temperature=0.1,
    )


def _format_history(history: list[dict[str, str]] | None) -> str:
    if not history:
        return "No previous messages in this chat."
    return "\n".join(f"{item['role'].title()}: {item['content']}" for item in history[-12:])


def generate_answer(
    question: str,
    context_chunks: list[str] | None = None,
    conversation_history: list[dict[str, str]] | None = None,
    query_type: str = "document_based",
) -> str:
    """
    Generate an answer using the LLM.
    
    Args:
        question: User's question
        context_chunks: Retrieved document chunks (optional, for document-based queries)
        conversation_history: Previous messages in this chat
        query_type: Type of query - 'conversational' or 'document_based'
        
    Returns:
        Generated answer as a string
    """
    settings = get_settings()
    history = _format_history(conversation_history)
    
    # Select appropriate system prompt based on query type
    if query_type == "conversational":
        system_prompt = CONVERSATIONAL_SYSTEM_PROMPT
        # For conversational queries, don't include document context
        if context_chunks:
            context = "\n\n---\n\n".join(context_chunks)
            user_message = f"""Conversation history:

{history}

User Question: {question}

Note: The user is having a casual conversation. Respond naturally and conversationally."""
        else:
            user_message = f"""Conversation history:

{history}

User Question: {question}"""
    else:  # document_based
        system_prompt = DOCUMENT_BASED_SYSTEM_PROMPT
        
        # Build context section if chunks are available
        if context_chunks:
            context = "\n\n---\n\n".join(context_chunks)
            user_message = f"""Context from uploaded documents:

{context}

Conversation history:

{history}

User Question: {question}

Provide an answer based on the document context above. If the context doesn't contain relevant information, let the user know."""
        else:
            # No context chunks found, but still treat as document-based query
            user_message = f"""Conversation history:

{history}

User Question: {question}

Note: I don't have document context for this question. Let the user know that the uploaded documents don't contain information about this topic, and offer general knowledge if appropriate."""

    try:
        client = _create_client(settings)
        response = _chat_completion(
            client,
            settings,
            [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
        )
        return response.choices[0].message.content.strip()
    except Exception as exc:
        logger.exception("LLM generation failed: %s", exc)
        return "LLM service is currently unavailable. Please try again later."
