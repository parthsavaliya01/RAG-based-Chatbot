from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ChatCreate(BaseModel):
    title: str = "New Chat"


class ChatResponse(BaseModel):
    id: str
    title: str
    document_filename: Optional[str]
    document_indexed: bool
    created_at: datetime
    updated_at: datetime
    message_count: int = 0

    class Config:
        from_attributes = True


class ChatDetailResponse(ChatResponse):
    pass


class ChatUpdate(BaseModel):
    title: str
