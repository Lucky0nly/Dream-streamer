import uuid
from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, DateTime, Float
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
# from pgvector.sqlalchemy import Vector # Disabled for local dev without extension

class Dream(Base):
    __tablename__ = "dreams"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    # Content
    text_content = Column(Text, nullable=False)
    mood = Column(String(50))
    tags = Column(JSONB, default=[]) # Tags as JSON array
    
    # Status & Media
    gen_status = Column(String(20), default="pending") # pending, image_ready, video_ready, failed
    is_premium_loop = Column(Boolean, default=False)
    preview_img_url = Column(Text)
    video_url = Column(Text)
    
    # Metadata
    is_public = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Vector
    # DEV WORKAROUND: generic-verification-worker does not have pgvector. 
    # Using ARRAY(Float) to simulate vector storage.
    # In PROD, use: embedding = Column(Vector(1536))
    embedding = Column(JSONB) # Using JSONB for maximum compatibility if ARRAY causes issues with alembic types on some dialects, but ARRAY is better for postgres.
    # Actually, SQLAlchemy ARRAY requires a type.
    # Let's use dialects.postgresql.ARRAY
    from sqlalchemy.dialects.postgresql import ARRAY
    embedding = Column(ARRAY(Float))
    
    # Relationships
    owner = relationship("User", back_populates="dreams")
    # VideoJob might need update or removal if merged into Dream status? 
    # Spec v2 says "gen_status" in Dream, so maybe VideoJob table is redundant or auxiliary. 
    # For now, let's keep it but make it optional/secondary.
    # Actually, keep it for job history if needed, but primary status is now on Dream.
    video_job = relationship("VideoJob", back_populates="dream", uselist=False)
    
    # Connections (Adjacency List for Mind Map)
    # We will define this via the "DreamConnection" association object/table logic.

