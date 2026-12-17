from fastapi import APIRouter, HTTPException, Response, status

from app.api.deps import CurrentUser, DatabaseSession
from app.schemas.chat import ChatCreate, ChatListItem, ChatResponse
from app.services.chats import create_chat, get_user_chats

router = APIRouter(prefix="/chats", tags=["Chats"])


@router.post(
    "",
    response_model=ChatResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create(
    chat_data: ChatCreate,
    db: DatabaseSession,
    current_user: CurrentUser,
    response: Response,
):
    try:
        chat, created = await create_chat(
            db=db,
            current_user_id=current_user.id,
            target_user_id=chat_data.user_id,
        )

        if not created:
            response.status_code = status.HTTP_200_OK

        return chat

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.get(
    "",
    response_model=list[ChatListItem],
)
async def list_chats(
    db: DatabaseSession,
    current_user: CurrentUser,
):
    return await get_user_chats(
        db=db,
        current_user_id=current_user.id,
    )
