from app.db.base_class import Base

# Import all models here for Alembic to detect them
from app.models.user import User  # noqa
from app.models.dream import Dream  # noqa
from app.models.video_job import VideoJob  # noqa
from app.models.dream_connection import DreamConnection  # noqa
