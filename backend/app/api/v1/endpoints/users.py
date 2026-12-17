from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser, DatabaseSession
from app.schemas.user import UserSearchResponse
from app.services.users import search_users

router = APIRouter(prefix="/users", tags=["Users"])


@router.get(
    "/search",
    response_model=list[UserSearchResponse],
)
async def search(
    db: DatabaseSession,
    current_user: CurrentUser,
    q: Annotated[str, Query(min_length=1, max_length=32)],
):
    query = q.strip()

    if not query:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Search query cannot be empty",
        )

    return await search_users(
        db=db,
        query=query,
        current_user_id=current_user.id,
    )
