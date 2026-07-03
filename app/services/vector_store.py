import json
from pathlib import Path

import faiss
import numpy as np

from app.config import get_settings


_index: faiss.IndexFlatIP | None = None
_chunks: list[str] = []
_dimension: int = 1024


def add_documents(chunks: list[str], embeddings: list[list[float]]) -> None:
    global _index, _chunks, _dimension

    if not chunks or not embeddings:
        return

    embeddings_array = np.asarray(embeddings, dtype=np.float32)
    if embeddings_array.ndim != 2:
        raise ValueError("embeddings must be a two-dimensional list")

    _dimension = embeddings_array.shape[1]
    if _index is None:
        _index = faiss.IndexFlatIP(_dimension)

    if _index.d != _dimension:
        raise ValueError(f"Embedding dimension mismatch: index uses {_index.d}, got {_dimension}")

    _index.add(embeddings_array)
    _chunks.extend(chunks)
    save_index()


def search(query_embedding: list[float], top_k: int = 5) -> list[str]:
    if _index is None or _index.ntotal == 0:
        return []

    query_array = np.asarray([query_embedding], dtype=np.float32)
    distances, indices = _index.search(query_array, top_k)

    results: list[str] = []
    for index in indices[0]:
        if index == -1:
            continue
        if 0 <= index < len(_chunks):
            results.append(_chunks[index])

    return results


def save_index(path: str | None = None) -> None:
    if _index is None:
        return

    index_path = Path(path or get_settings().FAISS_INDEX_PATH)
    index_path.mkdir(parents=True, exist_ok=True)

    faiss.write_index(_index, str(index_path / "index.faiss"))
    with open(index_path / "chunks.json", "w", encoding="utf-8") as file:
        json.dump(_chunks, file, ensure_ascii=False, indent=2)


def load_index(path: str) -> bool:
    global _index, _chunks, _dimension

    index_path = Path(path)
    faiss_file = index_path / "index.faiss"
    chunks_file = index_path / "chunks.json"

    if not faiss_file.exists() or not chunks_file.exists():
        return False

    _index = faiss.read_index(str(faiss_file))
    with open(chunks_file, "r", encoding="utf-8") as file:
        _chunks = json.load(file)

    _dimension = _index.d
    return True


def get_stats() -> dict:
    return {"total_chunks": len(_chunks), "index_size": _index.ntotal if _index else 0}
