from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.db.database import AsyncSessionLocal
from app.websockets.auth import get_websocket_user
from app.websockets.notification_manager import notification_manager


router = APIRouter()


@router.websocket("/ws/notifications")
async def notification_websocket(websocket: WebSocket):
    async with AsyncSessionLocal() as db:
        user = await get_websocket_user(websocket, db)

        if user is None:
            await websocket.close(
                code=1008,
                reason="Unauthorized",
            )
            return

        user_id = user.id

    await notification_manager.connect(user_id, websocket)

    try:
        while True:
            await websocket.receive_text()

    except WebSocketDisconnect:
        notification_manager.disconnect(user_id, websocket)

    except Exception:
        notification_manager.disconnect(user_id, websocket)

        try:
            await websocket.close(
                code=1011,
                reason="Internal server error",
            )
        except Exception:
            pass