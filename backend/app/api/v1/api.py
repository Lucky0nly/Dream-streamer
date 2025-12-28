from fastapi import APIRouter
from app.api.v1.endpoints import auth, dreams, mindmap

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(dreams.router, prefix="/dreams", tags=["dreams"])
api_router.include_router(mindmap.router, prefix="/mindmap", tags=["mindmap"])
