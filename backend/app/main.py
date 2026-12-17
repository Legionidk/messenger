from fastapi import FastAPI

from app.api.v1.router import api_router
from app.core.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Realtime Messenger API",
)

app.include_router(api_router)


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
