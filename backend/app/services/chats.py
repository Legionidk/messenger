from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.models import Chat, ChatParticipant, Message, User


async def create_chat(
    db: AsyncSession,
    current_user_id: int,
    target_user_id: int,
) -> tuple[Chat, bool]:
    """
    Returns:
        (chat, created)
    """

    if current_user_id == target_user_id:
        raise ValueError("Cannot create a chat with yourself")

    target_user = await db.get(User, target_user_id)

    if target_user is None:
        raise LookupError("User not found")

    participant_count = (
        select(func.count(ChatParticipant.id))
        .where(ChatParticipant.chat_id == Chat.id)
        .scalar_subquery()
    )

    existing_chat_query = select(Chat).where(
        Chat.id.in_(
            select(ChatParticipant.chat_id).where(
                ChatParticipant.user_id == current_user_id
            )
        ),
        Chat.id.in_(
            select(ChatParticipant.chat_id).where(
                ChatParticipant.user_id == target_user_id
            )
        ),
        participant_count == 2,
    )

    result = await db.execute(existing_chat_query)
    existing_chat = result.scalar_one_or_none()

    if existing_chat is not None:
        return existing_chat, False

    chat = Chat()

    db.add(chat)
    await db.flush()

    db.add_all(
        [
            ChatParticipant(
                chat_id=chat.id,
                user_id=current_user_id,
            ),
            ChatParticipant(
                chat_id=chat.id,
                user_id=target_user_id,
            ),
        ]
    )

    await db.commit()
    await db.refresh(chat)

    return chat, True


async def get_user_chats(
    db: AsyncSession,
    current_user_id: int,
) -> list[dict]:
    latest_message = (
        select(Message.content)
        .where(Message.chat_id == Chat.id)
        .order_by(Message.created_at.desc(), Message.id.desc())
        .limit(1)
        .scalar_subquery()
    )

    unread_count = (
        select(func.count(Message.id))
        .where(
            Message.chat_id == Chat.id,
            Message.sender_id != current_user_id,
            Message.id
            > func.coalesce(
                ChatParticipant.last_read_message_id,
                0,
            ),
        )
        .correlate(Chat, ChatParticipant)
        .scalar_subquery()
    )

    query = (
        select(
            Chat,
            latest_message.label("last_message"),
            unread_count.label("unread_count"),
        )
        .join(ChatParticipant)
        .where(ChatParticipant.user_id == current_user_id)
        .options(selectinload(Chat.participants).joinedload(ChatParticipant.user))
        .order_by(
            Chat.last_message_at.desc().nullslast(),
            Chat.created_at.desc(),
        )
    )

    result = await db.execute(query)

    chats = []

    for chat, last_message, unread in result.all():
        other_participant = next(
            (
                participant.user
                for participant in chat.participants
                if participant.user_id != current_user_id
            ),
            None,
        )

        if other_participant is None:
            continue

        chats.append(
            {
                "id": chat.id,
                "created_at": chat.created_at,
                "last_message_at": chat.last_message_at,
                "participant": other_participant,
                "last_message": last_message,
                "unread_count": unread,
            }
        )

    return chats
