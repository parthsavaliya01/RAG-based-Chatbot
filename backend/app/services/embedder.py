from typing import Any

from app.config import get_settings


_model: Any | None = None


def _get_model() -> Any:
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer

        settings = get_settings()
        try:
            _model = SentenceTransformer(settings.HF_EMBEDDING_MODEL)
        except Exception as exc:
            raise RuntimeError(f"Failed to load embedding model: {exc}") from exc
    return _model


def embed_texts(texts: list[str]) -> list[list[float]]:
    try:
        embeddings = _get_model().encode(texts, normalize_embeddings=True, show_progress_bar=False)
        return embeddings.tolist()
    except Exception as exc:
        raise RuntimeError(f"Failed to embed texts: {exc}") from exc


def embed_query(query: str) -> list[float]:
    try:
        prefixed_query = f"Represent this sentence for searching relevant passages: {query}"
        embedding = _get_model().encode(prefixed_query, normalize_embeddings=True, show_progress_bar=False)
        return embedding.tolist()
    except Exception as exc:
        raise RuntimeError(f"Failed to embed query: {exc}") from exc
