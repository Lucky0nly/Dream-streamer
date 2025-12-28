from sqlalchemy import Column, ForeignKey, Float, String
from sqlalchemy.dialects.postgresql import UUID
from app.db.base_class import Base

class DreamConnection(Base):
    __tablename__ = "dream_connections"

    source_dream_id = Column(UUID(as_uuid=True), ForeignKey("dreams.id", ondelete="CASCADE"), primary_key=True)
    target_dream_id = Column(UUID(as_uuid=True), ForeignKey("dreams.id", ondelete="CASCADE"), primary_key=True)
    
    similarity_score = Column(Float)
    connection_type = Column(String(30)) # e.g., "semantic", "motif", "manual"
