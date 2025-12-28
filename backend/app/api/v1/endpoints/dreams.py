from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app import deps
from app.models.dream import Dream
from app.models.user import User
from app.models.video_job import VideoJob
from app.schemas.dream import DreamCreate, DreamResponse, DreamUpdate, VideoJobResponse
from app.tasks import generate_video_task

router = APIRouter()

@router.post("/", response_model=DreamResponse)
async def create_dream(
    *,
    db: AsyncSession = Depends(deps.get_db),
    dream_in: DreamCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new dream.
    """
    dream = Dream(
        text_content=dream_in.text_content,
        is_public=dream_in.is_public,
        user_id=current_user.id,
        # Default status is 'pending'
    )
    db.add(dream)
    await db.commit()
    await db.refresh(dream)
    
    # Trigger Orchestrator Task (Extraction -> Preview)
    from app.tasks import process_dream_entry
    # We pass UUID as string to Celery
    process_dream_entry.delay(str(dream.id))
    
    return dream

@router.get("/", response_model=List[DreamResponse])
async def read_dreams(
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve dreams.
    """
    if current_user.is_superuser:
        query = select(Dream).options(selectinload(Dream.video_job)).offset(skip).limit(limit)
    else:
        query = select(Dream).where(Dream.user_id == current_user.id).options(selectinload(Dream.video_job)).offset(skip).limit(limit)
    
    result = await db.execute(query)
    dreams = result.scalars().all()
    return dreams

@router.get("/{dream_id}", response_model=DreamResponse)
async def read_dream(
    *,
    db: AsyncSession = Depends(deps.get_db),
    dream_id: str, # UUID as string in path
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get dream by ID.
    """
    # Cast/Validate UUID? internal usage will handle it via SQLAlchemy or we can cast `uuid.UUID(dream_id)`
    # but strings usually work with UUID driver if formatted correctly.
    query = select(Dream).where(Dream.id == dream_id).options(selectinload(Dream.video_job))
    result = await db.execute(query)
    dream = result.scalars().first()
    
    if not dream:
        raise HTTPException(status_code=404, detail="Dream not found")
    if not current_user.is_superuser and (dream.user_id != current_user.id):
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return dream

@router.post("/{dream_id}/generate", response_model=VideoJobResponse)
async def generate_video(
    *,
    db: AsyncSession = Depends(deps.get_db),
    dream_id: str,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Trigger video generation for a dream.
    """
    result = await db.execute(select(Dream).where(Dream.id == dream_id).options(selectinload(Dream.video_job)))
    dream = result.scalars().first()

    if not dream:
         raise HTTPException(status_code=404, detail="Dream not found")
    
    if dream.user_id != current_user.id:
         raise HTTPException(status_code=400, detail="Not enough permissions")
         
    # Check existing job
    result_job = await db.execute(select(VideoJob).where(VideoJob.dream_id == dream.id)) # Use dream.id (UUID)
    existing_job = result_job.scalars().first()
    
    if existing_job:
        if existing_job.status in ["pending", "processing"]:
             return existing_job
        if existing_job.status == "completed":
             return existing_job
        # Retry failed
        existing_job.status = "pending"
        existing_job.error_message = None
        db.add(existing_job)
        await db.commit()
        await db.refresh(existing_job)
        # We invoke the task immediately
        generate_video_task.delay(existing_job.id)
        return existing_job

    video_job = VideoJob(dream_id=dream.id, status="pending")
    db.add(video_job)
    await db.commit()
    await db.refresh(video_job)
    
    generate_video_task.delay(video_job.id)
    return video_job
