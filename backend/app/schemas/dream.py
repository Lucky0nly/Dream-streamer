from typing import Optional, List
import enum
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from uuid import UUID

class DreamBase(BaseModel):
    text_content: str
    is_public: bool = False

class JobStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class VideoJobResponse(BaseModel):
    id: int
    status: JobStatus
    video_url: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

class DreamCreate(DreamBase):
    pass

class DreamUpdate(BaseModel):
    text_content: Optional[str] = None
    is_public: Optional[bool] = None

class DreamResponse(DreamBase):
    id: UUID
    user_id: UUID
    
    # AI Enrichment
    mood: Optional[str] = None
    tags: List[str] = []
    
    # Generation Status
    gen_status: str = "pending"
    is_premium_loop: bool = False
    preview_img_url: Optional[str] = None
    video_url: Optional[str] = None
    
    created_at: datetime
    updated_at: Optional[datetime] = None
    video_job: Optional[VideoJobResponse] = None

    model_config = ConfigDict(from_attributes=True)
