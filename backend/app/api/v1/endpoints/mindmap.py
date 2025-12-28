from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app import deps
from app.models.dream import Dream
from app.models.dream_connection import DreamConnection
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=dict)
async def read_mindmap(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get mind map graph data (nodes and links) from pre-calculated DreamConnections.
    """
    try:
        # 1. Fetch Dreams (Nodes)
        query_dreams = select(Dream).where(Dream.user_id == current_user.id)
        result_dreams = await db.execute(query_dreams)
        dreams = result_dreams.scalars().all()
        
        nodes = []
        dream_ids = set()
        for dream in dreams:
            dream_ids.add(dream.id)
            nodes.append({
                "id": str(dream.id),
                "label": dream.mood or "Dream", # Use mood or text snippet
                "group": dream.mood or "neutral",
                "val": 1
            })
            
        # 2. Fetch Connections (Links)
        if not dream_ids:
            return {"nodes": [], "links": []}
            
        query_links = select(DreamConnection).where(DreamConnection.source_dream_id.in_(dream_ids))
        result_links = await db.execute(query_links)
        connections = result_links.scalars().all()
        
        links = []
        for conn in connections:
            links.append({
                "source": str(conn.source_dream_id),
                "target": str(conn.target_dream_id),
                "value": conn.similarity_score
            })
            
        return {"nodes": nodes, "links": links}

    except Exception as e:
        import traceback
        tb = traceback.format_exc()
        print(tb)
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")
