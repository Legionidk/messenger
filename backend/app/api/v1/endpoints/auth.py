from fastapi import APIRouter, HTTPException, status

from app.api.deps import DatabaseSession, CurrentUser
from app.schemas.auth import AuthResponse, LoginRequest
from app.schemas.user import UserCreate, UserResponse
from app.services.auth import authenticate_user, register_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    user_data: UserCreate,
    db: DatabaseSession,
):
    try:
        return await register_user(db, user_data)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.post(
    "/login",
    response_model=AuthResponse,
)
async def login(
    user_data: LoginRequest,
    db: DatabaseSession,
):
    result = await authenticate_user(
        db,
        username=user_data.username,
        password=user_data.password,
    )

    if result is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user, access_token = result

    return AuthResponse(
        access_token=access_token,
        user=user,
    )


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: CurrentUser):
    return current_user
