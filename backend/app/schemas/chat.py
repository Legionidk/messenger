from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_serializer

from app.schemas.user import UserSearchResponse
from app.core.time import to_utc


class ChatCreate(BaseModel):
    user_id: int = Field(gt=0)


class ChatResponse(BaseModel):
    id: int
    created_at: datetime
    last_message_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("created_at", when_used="json")
    def serialize_created_at(self, value: datetime) -> datetime:
        return to_utc(value)

    @field_serializer("last_message_at", when_used="json")
    def serialize_last_message_at(
        self,
        value: datetime | None,
    ) -> datetime | None:
        return to_utc(value) if value is not None else None


class ChatListItem(BaseModel):
    id: int
    created_at: datetime
    last_message_at: datetime | None

    participant: UserSearchResponse
    last_message: str | None
    unread_count: int = 0

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("created_at", when_used="json")
    def serialize_created_at(self, value: datetime) -> datetime:
        return to_utc(value)

    @field_serializer("last_message_at", when_used="json")
    def serialize_last_message_at(
        self,
        value: datetime | None,
    ) -> datetime | None:
        return to_utc(value) if value is not None else None
