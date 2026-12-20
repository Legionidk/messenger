from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status, Response
from sqlalchemy import select

from app.api.deps import CurrentUser, DatabaseSession
from app.models.chat_participant import ChatParticipant
from app.schemas.message import MessageResponse
from app.services.messages import get_chat_messages, mark_chat_read
from app.websockets.notification_manager import notification_manager

router = APIRouter(prefix="/chats", tags=["Messages"])


@router.get("/{chat_id}/messages", response_model=list[MessageResponse])
async def get_messages(
    chat_id: int,
    db: DatabaseSession,
    current_user: CurrentUser,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
    offset: Annotated[int, Query(ge=0)] = 0,
):
    try:
        return await get_chat_messages(
            db=db,
            chat_id=chat_id,
            user_id=current_user.id,
            limit=limit,
            offset=offset,
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.post("/{chat_id}/read", status_code=status.HTTP_204_NO_CONTENT)
async def read_chat(
    chat_id: int,
    db: DatabaseSession,
    current_user: CurrentUser,
):
    try:
        last_read_message_id = await mark_chat_read(
            db=db,
            chat_id=chat_id,
            user_id=current_user.id,
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    if last_read_message_id is not None:
        result = await db.execute(
            select(ChatParticipant.user_id).where(
                ChatParticipant.chat_id == chat_id,
                ChatParticipant.user_id != current_user.id,
            )
        )

        recipient_ids = list(result.scalars().all())

        await notification_manager.broadcast_to_users(
            recipient_ids,
            {
                "type": "read_receipt",
                "chat_id": chat_id,
                "user_id": current_user.id,
                "last_read_message_id": last_read_message_id,
            },
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)
