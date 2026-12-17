from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)

from app.models.user import User
from app.schemas.user import UserCreate


async def register_user(
    db: AsyncSession,
    user_data: UserCreate,
) -> User:
    result = await db.execute(select(User).where(User.username == user_data.username))

    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise ValueError("Username already registered")

    user = User(
        username=user_data.username,
        password_hash=hash_password(user_data.password),
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user


async def authenticate_user(
    db: AsyncSession,
    username: str,
    password: str,
) -> tuple[User, str] | None:
    result = await db.execute(
        select(User).where(User.username == username)
    )

    user = result.scalar_one_or_none()

    if user is None:
        return None

    if not verify_password(password, user.password_hash):
        return None

    access_token = create_access_token(user.id)

    return user, access_token
