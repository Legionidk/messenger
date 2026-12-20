from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status, Response

from app.api.deps import CurrentUser, DatabaseSession
from app.schemas.message import MessageResponse
from app.services.messages import get_chat_messages, mark_chat_read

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
        await mark_chat_read(
            db=db,
            chat_id=chat_id,
            user_id=current_user.id,
        )
    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    return Response(status_code=status.HTTP_204_NO_CONTENT)
