from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.chat_participant import ChatParticipant
from app.models.message import Message


async def get_chat_messages(
    db: AsyncSession,
    chat_id: int,
    user_id: int,
    limit: int = 50,
    offset: int = 0,
) -> list[Message]:
    access_result = await db.execute(
        select(ChatParticipant.id)
        .where(
            ChatParticipant.chat_id == chat_id,
            ChatParticipant.user_id == user_id,
        )
        .limit(1)
    )

    if access_result.scalar_one_or_none() is None:
        raise LookupError("Chat not found")

    result = await db.execute(
        select(Message)
        .where(Message.chat_id == chat_id)
        .options(selectinload(Message.sender))
        .order_by(Message.created_at.asc(), Message.id.asc())
        .offset(offset)
        .limit(limit)
    )

    return list(result.scalars().all())