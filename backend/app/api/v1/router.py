from fastapi import APIRouter

from app.api.v1.endpoints import auth, users, chats, messages

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(chats.router)
api_router.include_router(messages.router)
