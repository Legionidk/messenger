from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.websockets.routes import router as websocket_router
from app.websockets.notification_routes import router as notification_router

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Realtime Messenger API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
app.include_router(websocket_router)
app.include_router(notification_router)


@app.get("/")
async def root():
    return {
        "message": "Messenger API is running",
    }


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
    }
