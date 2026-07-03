import json
import shutil
from pathlib import Path
from typing import Any

import faiss
import numpy as np

from app.config import get_settings


def get_index_path(user_id: str, chat_id: str) -> str:
    settings = get_settings()
    return str(Path(settings.FAISS_BASE_PATH) / user_id / chat_id)


def _chunk_record(chat_id: str, chunk: str) -> dict[str, Any]:
    return {"text": chunk, "metadata": {"chat_id": chat_id}}


def _normalize_records(chat_id: str, chunks: list[Any]) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []
    for chunk in chunks:
        if isinstance(chunk, dict):
            text = str(chunk.get("text", ""))
            metadata = dict(chunk.get("metadata") or {})
            metadata["chat_id"] = str(metadata.get("chat_id") or chat_id)
            records.append({"text": text, "metadata": metadata})
        else:
            records.append(_chunk_record(chat_id, str(chunk)))
    return records


def load_index(user_id: str, chat_id: str) -> tuple[faiss.Index, list[dict[str, Any]]] | None:
    path = Path(get_index_path(user_id, chat_id))
    index_file = path / "index.faiss"
    chunks_file = path / "chunks.json"
    if not index_file.exists() or not chunks_file.exists():
        return None

    index = faiss.read_index(str(index_file))
    with open(chunks_file, "r", encoding="utf-8") as file:
        chunks = _normalize_records(chat_id, json.load(file))
    return index, chunks


def save_index(user_id: str, chat_id: str, index: faiss.Index, chunks: list[dict[str, Any]]) -> None:
    path = Path(get_index_path(user_id, chat_id))
    path.mkdir(parents=True, exist_ok=True)
    faiss.write_index(index, str(path / "index.faiss"))
    with open(path / "chunks.json", "w", encoding="utf-8") as file:
        json.dump(_normalize_records(chat_id, chunks), file, ensure_ascii=False, indent=2)


def add_documents(user_id: str, chat_id: str, chunks: list[str], embeddings: list[list[float]]) -> None:
    if not chunks or not embeddings:
        return

    embeddings_array = np.asarray(embeddings, dtype=np.float32)
    if embeddings_array.ndim != 2:
        raise ValueError("embeddings must be a two-dimensional list")

    loaded = load_index(user_id, chat_id)
    if loaded:
        index, stored_chunks = loaded
        if index.d != embeddings_array.shape[1]:
            raise ValueError(f"Embedding dimension mismatch: index uses {index.d}, got {embeddings_array.shape[1]}")
    else:
        index = faiss.IndexFlatIP(embeddings_array.shape[1])
        stored_chunks = []

    index.add(embeddings_array)
    stored_chunks.extend(_chunk_record(chat_id, chunk) for chunk in chunks)
    save_index(user_id, chat_id, index, stored_chunks)


def search(user_id: str, chat_id: str, query_embedding: list[float], top_k: int = 5) -> list[str]:
    loaded = load_index(user_id, chat_id)
    if not loaded:
        return []

    index, chunks = loaded
    if index.ntotal == 0:
        return []

    query_array = np.asarray([query_embedding], dtype=np.float32)
    _, indices = index.search(query_array, min(top_k * 4, max(top_k, index.ntotal)))

    results: list[str] = []
    for i in indices[0]:
        if i == -1 or not 0 <= i < len(chunks):
            continue
        record = chunks[i]
        if record.get("metadata", {}).get("chat_id") != chat_id:
            continue
        text = record.get("text", "").strip()
        if text:
            results.append(text)
        if len(results) >= top_k:
            break
    return results


def delete_chat_index(user_id: str, chat_id: str) -> None:
    path = Path(get_index_path(user_id, chat_id))
    if path.exists():
        shutil.rmtree(path)
