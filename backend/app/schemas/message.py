from datetime import datetime

from pydantic import BaseModel


class MessageCreate(BaseModel):
    content: str


class MessageResponse(BaseModel):
    id: str
    chat_id: str
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ChatAskRequest(BaseModel):
    question: str


class AskResponse(BaseModel):
    user_message: MessageResponse
    assistant_message: MessageResponse
