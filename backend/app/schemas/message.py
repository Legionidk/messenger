from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_serializer

from app.schemas.user import UserSearchResponse
from app.core.time import to_utc


class MessageResponse(BaseModel):
    id: int
    content: str
    created_at: datetime
    sender: UserSearchResponse
    is_read: bool = False

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("created_at", when_used="json")
    def serialize_created_at(self, value: datetime) -> datetime:
        return to_utc(value)


class MessageCreate(BaseModel):
    content: str = Field(min_length=1, max_length=5000)
