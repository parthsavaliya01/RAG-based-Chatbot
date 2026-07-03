from functools import lru_cache
from pathlib import Path
from typing import Any

from pydantic_settings import BaseSettings, SettingsConfigDict


PROJECT_ROOT = Path(__file__).resolve().parents[2]


def _resolve_runtime_path(path: str) -> str:
    if path.startswith("/app/") and not Path("/app").exists():
        return str(PROJECT_ROOT / path.removeprefix("/app/"))
    return path


class Settings(BaseSettings):
    DATABASE_URL: str
    REDIS_URL: str = "redis://redis:6379"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    HF_TOKEN: str
    HF_EMBEDDING_MODEL: str = "BAAI/bge-m3"
    HF_LLM_MODEL: str = "meta-llama/Llama-3.1-8B-Instruct"
    HF_INFERENCE_PROVIDER: str = "novita"
    FAISS_BASE_PATH: str = "/app/data/faiss"
    UPLOAD_BASE_PATH: str = "/app/data/uploads"
    CHUNK_SIZE: int = 500
    CHUNK_OVERLAP: int = 50
    TOP_K_RESULTS: int = 5

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    def model_post_init(self, __context: Any) -> None:
        self.FAISS_BASE_PATH = _resolve_runtime_path(self.FAISS_BASE_PATH)
        self.UPLOAD_BASE_PATH = _resolve_runtime_path(self.UPLOAD_BASE_PATH)


@lru_cache
def get_settings() -> Settings:
    return Settings()
