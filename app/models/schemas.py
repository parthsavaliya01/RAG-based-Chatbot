from pydantic import BaseModel


class UploadResponse(BaseModel):
    message: str
    filename: str
    chunks_added: int


class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str
    sources_used: int
