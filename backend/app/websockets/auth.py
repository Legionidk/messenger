from fastapi import WebSocket
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import decode_access_token
from app.models.user import User


async def get_websocket_user(
    websocket: WebSocket,
    db: AsyncSession,
) -> User | None:
    token = websocket.query_params.get("token")

    if not token:
        return None

    user_id = decode_access_token(token)

    if user_id is None:
        return None

    return await db.get(User, user_id)