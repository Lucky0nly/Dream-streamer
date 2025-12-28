import sys
import os

# Add the parent directory (backend) to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.models.dream import Dream
from app.models.user import User # Required for relationship registry
from app.models.embedding import Embedding # Required for relationship registry
from app.models.video_job import VideoJob # Required for relationship registry
from app.tasks import generate_embedding_task

# Setup Sync Session
# We must ensure we are connecting to the same DB as the settings
print(f"Connecting to DB: {settings.DATABASE_URL}")
engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

try:
    dreams = db.query(Dream).all()
    print(f"Found {len(dreams)} dreams.")
    for dream in dreams:
        print(f"Triggering embedding for Dream {dream.id}")
        generate_embedding_task.delay(dream.id)
finally:
    db.close()
