# 05. Workers & AI Specifications

This document outlines the architecture for the asynchronous worker system and the specific AI integration logic for video generation and mind mapping.

## 1. Worker System Architecture

We use **Celery** with **Redis** as the broker and result backend. This decoupling ensures the API remains responsive while heavy GPU/AI tasks run in the background.

```mermaid
graph LR
    API[FastAPI] -- Push Task --> Redis
    Redis -- Pop Task --> Worker[Celery Worker]
    Worker -- 1. Prompt Eng --> LLM[LLM Service]
    Worker -- 2. Generate --> VideoAI[Video Gen Model]
    Worker -- 3. Upload --> S3
    Worker -- 4. Update --> DB
```

### 1.1 Tasks
1.  `generate_dream_video`: Main orchestration task.
2.  `generate_embedding`: Computes vector for text.
3.  `process_notifications`: Sends push/email on completion.

## 2. Dream-to-Video Pipeline

### Step 1: Prompt Engineering (LLM)
Raw dream text is often too verbose or abstract for video models. We first pass it through an LLM.
*   **Input**: User's dream description + mood.
*   **Prompt**: "Summarize this dream into a vivid, visual image prompt for stable diffusion. Focus on scenery, lighting, and style. Mood: {mood}. Style: Surrealist, 4k, cinematic."
*   **Output**: Optimized prompt (e.g., "A flying turtle in a neon city, cyberpunk style, gloom lighting, 8k resolution").

### Step 2: Video Generation
*   **Model**: Stable Video Diffusion (SVD-XT) 1.1 or similar API (Replicate/StabilityAI).
*   **Parameters**:
    *   `image`: Generated initial frame (optional, for better control) or text-to-video.
    *   `motion_bucket_id`: 127 (medium motion).
    *   `fps`: 25.
    *   `decoding_t`: 2 (number of frames).
*   **Looping**: SVD generates short clips. To loop:
    *   Cross-fade the last 1s with the first 1s using `ffmpeg`.
    *   Or use models that support looping natively.

### Step 3: Post-Processing
*   **Thumbnail**: Extract frame 0.
*   **Preview GIF**: Convert MP4 to optimzed GIF for UI previews.
*   **Upload**: Stream content to S3 (bucket: `dream-stream-assets`).

## 3. Worker Code Structure

```python
# backend/app/worker/tasks.py

@celery_app.task(bind=True, max_retries=3)
def generate_dream_video(self, dream_id: UUID):
    db = SessionLocal()
    dream = db.query(Dream).get(dream_id)
    job = db.query(VideoJob).filter_by(dream_id=dream_id).first()
    
    try:
        job.status = 'processing'
        db.commit()

        # 1. Optimize Prompt
        detailed_prompt = llm_service.optimize_prompt(dream.description, dream.mood)

        # 2. Generate Video
        video_bytes = svd_service.generate(detailed_prompt)
        
        # 3. Upload
        video_url = s3_service.upload(video_bytes, f"dreams/{dream_id}.mp4")
        
        # 4. Success
        dream.video_url = video_url
        job.status = 'completed'
        job.completed_at = datetime.utcnow()
        db.commit()

    except Exception as e:
        job.status = 'failed'
        job.error_message = str(e)
        db.commit()
        # Exponential backoff
        raise self.retry(exc=e, countdown=2 ** self.request.retries)
    finally:
        db.close()
```

## 4. Mind Map & Embeddings

### 4.1 Embedding Generation
*   **Trigger**: On Dream creation/update.
*   **Model**: OpenAI `text-embedding-ada-002` (cheap, high quality).
*   **Storage**: Store the 1536-dim vector in `dreams` table (or separate `embeddings` table).

### 4.2 Graph Construction
The Mind Map visualizes connections. We build a graph where:
*   **Nodes**: Dreams.
*   **Edges**: Created if Cosine Similarity > Threshold (e.g., 0.8).

**SQL Query for Edges:**
```sql
SELECT 
    a.dream_id as source, 
    b.dream_id as target, 
    1 - (a.embedding <=> b.embedding) as similarity
FROM embeddings a
JOIN embeddings b ON a.dream_id != b.dream_id
WHERE 1 - (a.embedding <=> b.embedding) > 0.8
AND a.dream_id = :current_dream_id
ORDER BY similarity DESC
LIMIT 10;
```

### 4.3 Clustering
To show "themes" (e.g., "Nightmares", "Flying"), we can run K-Means clustering on the vectors periodically and assign a `cluster_id` to dreams for color-coding the nodes.
