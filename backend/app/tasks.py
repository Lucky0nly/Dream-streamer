import time
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.sql import func
from app.worker import celery_app
from app.models.video_job import VideoJob, JobStatus
from app.core.config import settings

# Create Sync Engine for Celery
sync_engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SyncSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=sync_engine)

@celery_app.task(bind=True)
def generate_video_task(self, job_id: int):
    # We need a synchronous session for Celery
    db: Session = SyncSessionLocal()
    try:
        job = db.query(VideoJob).filter(VideoJob.id == job_id).first()
        if not job:
            return f"Job {job_id} not found"

        job.status = JobStatus.PROCESSING
        db.commit()

        # Simulate GPU work
        import time
        time.sleep(10) # 10 seconds simulation

        # Success simulation
        job.status = JobStatus.COMPLETED
        # Mock URL
        job.video_url = "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbDN4eXZ6eHdzbnV4eXZ6eHdzbnV4eXZ6eHdzbndh/3o7aD2saalBwwftBIY/giphy.mp4" 
        # (Just a random gif/mp4 as placeholder, or I can use a local asset if I had one)
        # Let's use a reliable placeholder service or just a string for now.
        # Actually random neon city gif:
        job.video_url = "https://cdn.pixabay.com/video/2019/04/20/22909-331627916_large.mp4" 
        
        job.completed_at = func.now()
        db.commit()
        
        return "Video Generated"

    except Exception as e:
        if job:
            job.status = JobStatus.FAILED
            job.error_message = str(e)
            db.commit()
        raise e
    finally:
        db.close()

@celery_app.task(bind=True)
def generate_embedding_task(self, dream_id: int):
    import random
    from app.models.dream import Dream
    from app.models.embedding import Embedding
    
    db: Session = SyncSessionLocal()
    try:
        dream = db.query(Dream).filter(Dream.id == dream_id).first()
        if not dream:
            return f"Dream {dream_id} not found"
            
        # Check if embedding exists
        existing = db.query(Embedding).filter(Embedding.dream_id == dream_id).first()
        if existing:
            return "Embedding already exists"
            
        # Mock Embedding: 1536 dimensions for text-embedding-ada-002 compatibility
        # In real world: call OpenAI API here
        vector = [random.random() for _ in range(1536)]
        
        embedding = Embedding(
            dream_id=dream_id,
            embedding=vector,
            model_version="mock-ada-002"
        )
        db.add(embedding)
        db.commit()
        return "Embedding generated"
        
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()
