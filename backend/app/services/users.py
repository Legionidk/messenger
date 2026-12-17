from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User


async def search_users(
    db: AsyncSession,
    query: str,
    current_user_id: int,
) -> list[User]:
    result = await db.execute(
        select(User)
        .where(
            User.username.ilike(f"%{query}%"),
            User.id != current_user_id,
        )
        .order_by(User.username)
        .limit(20)
    )

    return list(result.scalars().all())
