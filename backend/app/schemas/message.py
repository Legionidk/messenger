from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.user import UserSearchResponse


class MessageResponse(BaseModel):
    id: int
    content: str
    created_at: datetime
    sender: UserSearchResponse
    is_read: bool = False

    model_config = ConfigDict(from_attributes=True)


class MessageCreate(BaseModel):
    content: str = Field(min_length=1, max_length=5000)
