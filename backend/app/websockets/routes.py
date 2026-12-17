import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import AsyncSessionLocal
from app.models.chat_participant import ChatParticipant
from app.schemas.message import MessageCreate
from app.services.messages import create_message
from app.websockets.auth import get_websocket_user
from app.websockets.manager import manager

logger = logging.getLogger(__name__)

router = APIRouter()


@router.websocket("/ws/chats/{chat_id}")
async def chat_websocket(websocket: WebSocket, chat_id: int):
    async with AsyncSessionLocal() as db:
        user = await get_websocket_user(websocket, db)

        if user is None:
            await websocket.close(code=1008, reason="Unauthorized")
            return

        result = await db.execute(
            select(ChatParticipant.id)
            .where(
                ChatParticipant.chat_id == chat_id,
                ChatParticipant.user_id == user.id,
            )
            .limit(1)
        )

        if result.scalar_one_or_none() is None:
            await websocket.close(code=1008, reason="Chat access denied")
            return

    await manager.connect(chat_id, websocket)

    try:
        while True:
            data = await websocket.receive_json()

            try:
                message_data = MessageCreate.model_validate(data)
            except Exception:
                await websocket.send_json(
                    {
                        "type": "error",
                        "detail": "Invalid message format",
                    }
                )
                continue

            async with AsyncSessionLocal() as db:
                message = await create_message(
                    db=db,
                    chat_id=chat_id,
                    sender_id=user.id,
                    content=message_data.content,
                )

                response = {
                    "type": "message",
                    "id": message.id,
                    "chat_id": message.chat_id,
                    "content": message.content,
                    "created_at": message.created_at.isoformat(),
                    "sender": {
                        "id": message.sender.id,
                        "username": message.sender.username,
                    },
                }

            await manager.broadcast(chat_id, response)

    except WebSocketDisconnect:
        manager.disconnect(chat_id, websocket)

    except Exception:
        logger.exception(
            "WebSocket error: chat_id=%s, user_id=%s",
            chat_id,
            user.id,
        )

        manager.disconnect(chat_id, websocket)

        try:
            await websocket.close(code=1011, reason="Internal server error")
        except Exception:
            pass
