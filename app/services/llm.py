import inspect
import logging

from huggingface_hub import InferenceClient

from app.config import get_settings


logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a document-based question answering assistant.

You must answer ONLY based on the provided context from uploaded documents.

If the context does not contain enough information to answer the question, respond with exactly: "This is outside my knowledge base."

Do not use any external knowledge. Do not make up information. Be concise and accurate."""


def _create_inference_client(settings) -> InferenceClient:
    parameters = inspect.signature(InferenceClient).parameters

    if "provider" in parameters:
        return InferenceClient(provider=settings.HF_INFERENCE_PROVIDER, api_key=settings.HF_TOKEN)

    return InferenceClient(token=settings.HF_TOKEN)


def _create_chat_completion(client: InferenceClient, settings, messages: list[dict[str, str]]):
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


def generate_answer(question: str, context_chunks: list[str]) -> str:
    settings = get_settings()
    context = "\n\n---\n\n".join(context_chunks)
    user_message = f"""Context from documents:

{context}
User Question: {question}
Answer based strictly on the context above:"""

    try:
        client = _create_inference_client(settings)
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ]
        response = _create_chat_completion(client, settings, messages)
        return response.choices[0].message.content.strip()
    except Exception as exc:
        logger.exception("LLM generation failed: %s", exc)
        return "LLM service is currently unavailable. Please try again later."
