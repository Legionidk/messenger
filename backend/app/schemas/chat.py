from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.user import UserSearchResponse


class ChatCreate(BaseModel):
    user_id: int = Field(gt=0)


class ChatResponse(BaseModel):
    id: int
    created_at: datetime
    last_message_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class ChatListItem(BaseModel):
    id: int
    created_at: datetime
    last_message_at: datetime | None

    participant: UserSearchResponse
    last_message: str | None
    unread_count: int = 0

    model_config = ConfigDict(from_attributes=True)
